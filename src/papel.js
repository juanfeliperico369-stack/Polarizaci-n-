// ---------- Teatro de papel: el mundo 3D del juego ----------
// Una sola escena mezcla cinco lenguajes: terreno y casas en geometría 3D, gente dibujada a tinta puesta de pie, piezas vectoriales extruidas,
// pixel art (árboles, fuego, flores, aves) y texto dentro del mundo. La cámara es una y tiene límites: por eso los recortes planos siempre se ven bien.
// Las reglas del juego no viven aquí: esto solo mira el estado y lo dibuja. Sin WebGL 2, o con la maqueta apagada, queda la vista plana de siempre.
const M4={per(f,a,n,l){const t=1/Math.tan(f/2),k=1/(n-l);return[t/a,0,0,0,0,t,0,0,0,0,(l+n)*k,-1,0,0,2*l*n*k,0]},
  por(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}};
const rgb01=c=>hex(c).map(v=>v/255);
const GLP_COM=`#version 300 es
precision highp float;
uniform mat4 uVP;uniform vec3 uCam,uSol,uSolC,uAmb,uNie;uniform vec2 uNd;uniform float uT;
vec3 niebla(vec3 c,vec3 p){float d=length(p-uCam);return mix(c,uNie,clamp((d-uNd.x)/uNd.y,0.,.92));}
float rnd(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1,0)),f.x),mix(rnd(i+vec2(0,1)),rnd(i+vec2(1,1)),f.x),f.y);}
/* trama de puntos anclada a la superficie; se disuelve antes de titilar */
float trama(vec2 p,float k){vec2 q=fract(p)-.5;float w=fwidth(p.x)+fwidth(p.y),r=sqrt(max(k,0.))*.62;return mix(1.-smoothstep(r-w*.6,r+w*.6,length(q)),clamp(k,0.,1.),smoothstep(.35,.8,w));}
`;
const GLP_P={
suelo:[`in vec4 aP;uniform vec4 uCr[14];uniform vec4 uGri;out vec3 w;out float m;out float cr;
float eje(float z){return sin(z*.9)*.35+sin(z*2.3)*.14;}
void main(){vec3 p=vec3(aP.x,aP.y,aP.z);m=aP.w;cr=0.;if(m<1.5){float ho=0.,bo=0.;for(int i=0;i<14;i++){float r=uCr[i].z;if(r>0.){float d=distance(p.xz,uCr[i].xy)/r;ho=max(ho,uCr[i].w*(1.-smoothstep(.15,.85,d)));bo=max(bo,uCr[i].w*.38*smoothstep(.65,1.,d)*(1.-smoothstep(1.,1.5,d)));cr=max(cr,1.-smoothstep(.5,1.35,d));}}p.y+=bo*(1.-min(1.,ho*4.))-ho;}
if(uGri.x>0.&&m<1.5){float d=abs(p.x-eje(p.z)),g=uGri.x*(1.+.25*sin(p.z*3.1));float s=1.-smoothstep(g*.72,g,d);p.y=mix(p.y,min(p.y,-uGri.y),s*step(uGri.z,length((p.xz-vec2(0.,uGri.w)))));}
w=p;gl_Position=uVP*vec4(p,1.);}`,
`in vec3 w;in float m;in float cr;out vec4 o;uniform vec3 uA,uB,uC,uTin,uFilC,uFilD;uniform vec4 uFil;uniform float uNev,uCap,uHum;
void main(){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(n.y<0.)n=-n;
if(m>2.5){float a=rui(w.xz*vec2(.8,2.6)+vec2(uT*.12,uT*.5)),l=smoothstep(.0,.04,abs(fract(a*3.+w.z*.6-uT*.08)-.5)-.44);vec3 c=mix(uC,uSolC,.18+.25*a);c=mix(c,vec3(1.),l*.5);o=vec4(niebla(c*(uAmb+.55*uSolC),w),1.);return;}
float l=max(dot(n,uSol),0.),pa=rui(w.xz*9.)*.5+rui(w.xz*31.)*.5;
float h=w.y*uCap+.5,ni=floor(h),fw=fwidth(h);float tinta=(1.-smoothstep(.0,1.4,min(fract(h),1.-fract(h))/max(fw,1e-4)))*smoothstep(.02,.14,1.-n.y);
vec3 c=mix(uA,uB,clamp(.5+ni*.16+(rui(w.xz*.55)-.5)*.5,0.,1.));if(w.y<-.55)c=mix(uB*.8,uTin,.35+.35*mod(ni,2.));
c=mix(c,uTin,cr*.55);c=mix(c,vec3(.93,.95,1.),uNev*smoothstep(.72,.9,n.y)*(1.-cr*.9)*(.75+.25*pa));c*=1.-uHum*.14;
float lu=.25+.75*l;vec3 col=c*(uAmb+uSolC*lu);col=mix(col,col*.55,trama(w.xz*4.6,clamp(.62-lu,0.,1.)*.8));col*=.92+.16*pa;
float f1=1.-smoothstep(uFil.y-.04,uFil.y,abs(w.z-uFil.x)),f2=1.-smoothstep(uFil.y-.04,uFil.y,abs(w.z-uFil.z));
if(m<1.5){if(uFil.w>1.5){col=mix(col,uFilC,.2*f1*step(w.x,0.));col=mix(col,uFilD,.2*f2*step(0.,w.x));}else if(uFil.w>.5)col=mix(col,uFilC,.17*f1);}
if(m>1.5){float s=fract(w.y*3.2);col=mix(uB,uTin,.25+.5*step(.5,s))*(uAmb+uSolC*lu);tinta=1.-smoothstep(0.,1.3,min(s,1.-s)/max(fwidth(w.y*3.2),1e-4));}
col=mix(col,uTin,tinta*.62);o=vec4(niebla(col,w),1.);}`],
casa:[`in vec4 aP;in vec3 aN;in vec3 aC;in vec4 aE;in vec2 aV;uniform float uSom;out vec3 w,n,c;out vec4 e;out vec2 v;
void main(){vec3 p=aP.xyz;p.y+=aP.w;if(uSom>.5){p.xz-=uSol.xz/max(uSol.y,.28)*aP.y;p.y=aP.w+.03;}w=p;n=aN;c=aC;e=aE;v=aV;gl_Position=uVP*vec4(p,1.);}`,
`in vec3 w,n,c;in vec4 e;in vec2 v;out vec4 o;uniform float uSom,uNoc,uNev;uniform vec3 uTin,uVen;
void main(){if(uSom>.5){o=vec4(uTin*.5,.42);return;}
float l=max(dot(n,uSol),0.);vec3 k=c;vec2 u=vec2(e.x/(e.x+e.y),e.z/(e.z+e.w));
if(v.x>0.){vec2 g=u*v,q=fract(g),i=floor(g);float s=step(.24,q.x)*step(q.x,.76)*step(.2,q.y)*step(q.y,.74);float on=step(.5-uNoc*.28,rnd(i+floor(c.xy*97.)));vec3 ve=mix(uTin,uVen,on*(.35+.65*uNoc));float at=1.-smoothstep(.3,.6,fwidth(g.x)+fwidth(g.y));k=mix(k,ve,s*at);if(s>.5&&on>.5&&uNoc>.5){o=vec4(niebla(mix(k,uVen,.5),w),1.);return;}}
k=mix(k,vec3(.95,.97,1.),uNev*smoothstep(.45,.8,n.y));
float lu=.2+.8*l;vec3 col=k*(uAmb+uSolC*lu);vec2 p2=abs(n.y)>.6?w.xz:abs(n.x)>.6?w.zy:w.xy;col=mix(col,col*.5,trama(p2*7.,clamp(.5-lu,0.,1.)));col*=.94+.12*rui(p2*14.);
vec4 fe=max(fwidth(e),1e-5);float d=min(min(e.x/fe.x,e.y/fe.y),min(e.z/fe.z,e.w/fe.w));col=mix(uTin,col,smoothstep(.7,1.7,d));o=vec4(niebla(col,w),1.);}`],
recorte:[`layout(location=0) in vec2 aQ;layout(location=1) in vec3 iP;layout(location=2) in vec2 iS;layout(location=3) in vec4 iU;layout(location=4) in vec4 iC;layout(location=5) in vec4 iX;uniform vec3 uDer,uArr;uniform float uSom;out vec2 u;out vec4 c;out vec4 x;out vec3 w;out vec2 q;
void main(){float a=iX.x,co=cos(a),si=sin(a);vec2 k=vec2(aQ.x*iS.x,aQ.y*iS.y);k=vec2(k.x*co-k.y*si,k.x*si+k.y*co);vec3 p;if(uSom>.5){vec2 s=uSol.xz/max(uSol.y,.28);p=iP+uDer*k.x;p.xz-=s*max(k.y,0.)*.8;p.y=iP.y+.035;}else p=iP+uDer*k.x+uArr*k.y;
w=p;q=aQ;u=vec2(mix(iU.x,iU.z,aQ.x+.5),mix(iU.w,iU.y,aQ.y));c=iC;x=iX;gl_Position=uVP*vec4(p,1.);}`,
`in vec2 u,q;in vec4 c,x;in vec3 w;out vec4 o;uniform sampler2D uAt;uniform float uSom,uMez;uniform vec2 uBor;uniform vec3 uTin;
void main(){vec4 t=texture(uAt,u);if(uSom>.5){if(t.a<.5)discard;o=vec4(uTin*.5,.4);return;}
if(uMez>.5){float a=t.a*x.w;if(a<.02)discard;vec3 k=t.rgb/max(t.a,.01)*c.rgb;o=vec4(niebla(k,w)*a,a);return;}
if(t.a<.45)discard;vec3 k=t.rgb/t.a;k=mix(k,c.rgb,c.a);
float fi=texture(uAt,u+uBor).a;k*=mix(uAmb+uSolC*.95,vec3(1.),x.z);k+=uSolC*(1.-step(.45,fi))*.34*(1.-x.z);k=mix(k,vec3(1.),x.y);k*=.82+.18*smoothstep(0.,.22,q.y);o=vec4(niebla(k,w),1.);}`],
cielo:[`in vec2 aQ;out vec2 v;void main(){v=aQ;gl_Position=vec4(aQ,.9999,1.);}`,
`in vec2 v;out vec4 o;uniform vec3 uE0,uE1,uE2,uE3,uDer,uFre,uArr2,uSolV,uTin;uniform vec2 uFov;uniform vec3 uPie;uniform float uNoc,uBase;
void main(){vec3 d=normalize(uFre+uDer*v.x*uFov.x+uArr2*v.y*uFov.y);float y=d.y,az=atan(d.x,-d.z);
float b=floor(clamp(y*2.6,0.,.999)*7.+rui(vec2(az*3.,y*9.))*.7)/7.;vec3 c=mix(uE0,uE1,b);
float s=distance(d,uSolV);c=mix(c,uE2,.55*trama(gl_FragCoord.xy/9.,clamp(.62-s*1.5,0.,1.)));c=mix(c,uE2,1.-smoothstep(.115,.12,s));
if(uNoc>.4&&y>.05){vec2 g=vec2(az,y)*26.;float e=rnd(floor(g));c+=step(.965,e)*(1.-smoothstep(.05,.16,length(fract(g)-.5)))*.8*uNoc;}
float nu=rui(vec2(az*2.6+uT*.008,y*11.))+.5*rui(vec2(az*7.-uT*.012,y*23.));float q=smoothstep(.95,.98,nu)*smoothstep(.06,.2,y);c=mix(c,mix(uE1,vec3(1.),.45),q*.55);
for(int i=0;i<3;i++){float f=float(i),k=az*(3.2+f*1.7)+f*4.1,h=(.15-f*.045)*(abs(sin(k))*.6+abs(sin(k*2.3+1.))*.4)+.012*rui(vec2(k*9.,f))-f*.012;float t=smoothstep(h+.002,h,y);vec3 mo=mix(uE3,uE0,.62-f*.27);mo=mix(mo,mo*.72,trama(gl_FragCoord.xy/6.5,step(0.,sin(k*2.+1.2))*.35));c=mix(c,mo,t);c=mix(c,uTin,(1.-smoothstep(.0012,.0032,abs(y-h)))*.7*step(-.02,y));}
if(y<0.){/* la maqueta descansa sobre un mapa: curvas de nivel, costa, cuadrícula y una ruta punteada */
float t=(uBase-uCam.y)/min(y,-.01);vec2 p=(uCam+d*t).xz;float hh=rui(p*.045+3.)*.7+rui(p*.12)*.3,q=hh*16.,f=fwidth(q),li=1.-smoothstep(0.,1.3,min(fract(q),1.-fract(q))/max(f,1e-3));li*=1.-smoothstep(.25,.6,f);float mar=smoothstep(.43,.435,hh);
vec3 pa=mix(mix(uE0,uE3,.55),mix(uE0,vec3(.96,.92,.84)*(1.-.6*uNoc),.45),mar);pa*=.86+.1*rui(p*1.7);vec2 g=abs(fract(p/8.+.5)-.5)*8.,fg=fwidth(p);float cu=1.-smoothstep(0.,1.2,min(g.x/fg.x,g.y/fg.y));pa=mix(pa,uTin,max(li*(.2+.25*mar),cu*.16)*(1.-smoothstep(40.,90.,t)));
float so=1.-smoothstep(uPie.z*.4,uPie.z,length(max(abs(p+vec2(1.2,-.4))-uPie.xy,0.)));pa*=1.-so*.55;c=mix(pa,uNie,smoothstep(34.,95.,t));}o=vec4(c,1.);}`]
};
const Papel={ok:null,cv:null,gl:null,pr:{},esc:1,ms:16,n:0,bus:0,
  activa(){if(G.aj.maqueta===false||Luz.modo()==='no')return false;if(this.ok===null)this.abrir();return this.ok},
  abrir(){const c=this.cv=el('canvas.tresd',{'aria-hidden':true});let g=null;try{g=c.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:Luz.modo()!=='alta'})}catch(e){}
    if(!g){this.ok=false;return}this.gl=g;c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.ok=false});c.addEventListener('webglcontextrestored',()=>{this.pr={};this.gen=(this.gen||0)+1;try{this.montar();this.ok=true}catch(x){this.ok=false}});
    try{this.montar();this.ok=true}catch(e){console.warn('maqueta',e.message);this.ok=false}},
  otra(){const x=this.gl&&this.gl.getExtension('WEBGL_lose_context');if(this.cv)this.cv.remove();this.gl=null;this.cv=null;this.ok=null;this.pr={};this.esc=1;this.gen=(this.gen||0)+1;if(x)x.loseContext()},
  montar(){const g=this.gl;for(const k in GLP_P){const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,GLP_P[k][0]],[g.FRAGMENT_SHADER,GLP_P[k][1]]]){const h=g.createShader(t);g.shaderSource(h,GLP_COM.replace(t===g.VERTEX_SHADER?/float trama[^\n]*\n/:/$^/,'')+s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(k+': '+g.getShaderInfoLog(h));g.attachShader(p,h)}
      g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error(k+': '+g.getProgramInfoLog(p));const u={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=g.getActiveUniform(p,i).name.replace('[0]','');u[n]=g.getUniformLocation(p,n)}this.pr[k]={p,u}}
    this.vQ=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.vQ);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-.5,0,.5,0,-.5,1,.5,1]),g.STATIC_DRAW);
    this.vT=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.vT);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
    this.aT=g.createVertexArray();g.bindVertexArray(this.aT);const l=g.getAttribLocation(this.pr.cielo.p,'aQ');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);g.bindVertexArray(null)}
};
/** Una maqueta: terreno, casas, recortes y cámara. o: ep, ancho, fondo, alt(x,z), agua, cam, clima, noche */
class Maqueta{
  constructor(caja,o){this.o=o;this.E=EPOCAS[o.ep];this.rec=[];this.hum=[];this.cra=[];this.gri=[0,0,0,0];this.fil=[0,0,0,0];this.gen=Papel.gen;
    this.cam={yaw:0,pit:.62,dis:26,x:0,y:.6,z:0,...o.cam};this.meta={...this.cam};this.lim={yaw:[-.95,.95],pit:[.3,1.15],dis:[9,60],x:[-o.ancho/2,o.ancho/2],z:[-o.fondo/2,o.fondo/2],...o.lim};this.casas=[];
    if(Papel.viva)Papel.viva.soltar();Papel.viva=this;caja.prepend(Papel.cv);this.luz(o.hora??.35);this.terreno();this.cargar()}
  /** hora: 0 amanecer, .5 tarde, 1 noche */
  luz(h){const E=this.E,no=lim((h-.62)/.3,0,1),a=mez(.85,.32,Math.abs(h-.3)*1.6),az=mez(-1.1,1.05,h);this.no=no;const s=[Math.sin(az)*Math.cos(a),Math.sin(a),-Math.cos(az)*Math.cos(a)*.55+.28],q=Math.hypot(...s);this.sol=s.map(v=>v/q);
    const cs=rgb01(E.sol).map(v=>mez(1,v,.45));this.solC=cs.map((v,i)=>v*mez(1.12,[.34,.42,.7][i],no));this.amb=rgb01(E.cielo[1]).map((v,i)=>mez(mez(.5,v,.35)*.9,[.2,.22,.36][i],no));}
  alt(x,z){return this.o.alt?this.o.alt(x,z):0}
  /** Altura real, con cráteres: para poner cosas encima. */
  piso(x,z){let ho=0,bo=0;for(const c of this.cra){const d=Math.hypot(x-c[0],z-c[1])/c[2];if(d<1.5){const s=(a,b,v)=>{v=lim((v-a)/(b-a),0,1);return v*v*(3-2*v)};ho=Math.max(ho,c[3]*(1-s(.15,.85,d)));bo=Math.max(bo,c[3]*.38*s(.65,1,d)*(1-s(1,1.5,d)))}}return this.alt(x,z)+bo*(1-Math.min(1,ho*4))-ho}
  terreno(){const o=this.o,W=o.ancho,F=o.fondo,p=o.paso||.24,nx=Math.ceil(W/p),nz=Math.ceil(F/p),v=[],ix=[];const X=i=>-W/2+W*i/nx,Zz=j=>-F/2+F*j/nz,bor=(i,j)=>o.redondo?null:0;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let x=X(i),z=Zz(j);if(o.redondo){const u=x/(W/2),w=z/(F/2);x=u*Math.sqrt(1-w*w/2)*W/2;z=w*Math.sqrt(1-u*u/2)*F/2}v.push(x,this.alt(x,z),z,0)}
    const n=nx+1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*n+i;ix.push(a,a+n,a+1,a+1,a+n,a+n+1)}
    // el canto de la maqueta: capas de papel apiladas
    const can=(a,b)=>{const q=v.length/4,h=o.canto||1.6;for(const k of [a,b]){v.push(v[k*4],v[k*4+1],v[k*4+2],2);v.push(v[k*4],-h,v[k*4+2],2)}ix.push(q,q+1,q+2,q+2,q+1,q+3)};
    for(let i=0;i<nx;i++){can(nz*n+i,nz*n+i+1);can(i+1,i)}for(let j=0;j<nz;j++){can(j*n,(j+1)*n);can((j+1)*n+nx,j*n+nx)}
    for(const a of o.agua||[]){const q=v.length/4;v.push(a[0],a[4],a[1],3,a[2],a[4],a[1],3,a[0],a[4],a[3],3,a[2],a[4],a[3],3);ix.push(q,q+2,q+1,q+1,q+2,q+3)}
    this.dS=[new Float32Array(v),new Uint32Array(ix)]}
  /** Levanta en 3D la misma receta con la que se dibuja el edificio plano. */
  casa(x,z,w,tipo,ep,o={}){const E=EPOCAS[ep],mu=rgb01(o.muro||E.muro),te=rgb01(o.techo||E.techo),lu=rgb01(E.ac),h=w*(o.alto||1.15),y0=this.alt(x,z)-.04,L=this.casas,osc=(c,k)=>c.map(v=>v*k);
    const cara=(p,n,c,ve)=>{const A=p[0],B=p[1],D=p[p.length-1],lar=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);const W=lar(A,B),H=lar(A,D);const e=p.length===4?[[0,W,0,H],[W,0,0,H],[W,0,H,0],[0,W,H,0]]:[[W,0,0,9],[0,W,0,9],[0,0,H,9]];for(const i of p.length===4?[0,1,2,0,2,3]:[0,1,2])L.push(p[i][0],p[i][1],p[i][2],y0,...n,...c,...e[i],...(ve||[0,0]))};
    const caja=(X,Y,W,H,Pr,c,ve,cz=0)=>{const a=x+X,b=a+W,d=z+cz-Pr/2,f=d+Pr,t=Y+H,vl=ve?[Math.max(1,Math.round(ve[0]*Pr/W)),ve[1]]:null;cara([[a,Y,f],[b,Y,f],[b,t,f],[a,t,f]],[0,0,1],c,ve);cara([[b,Y,d],[a,Y,d],[a,t,d],[b,t,d]],[0,0,-1],c,ve);cara([[b,Y,f],[b,Y,d],[b,t,d],[b,t,f]],[1,0,0],c,vl);cara([[a,Y,d],[a,Y,f],[a,t,f],[a,t,d]],[-1,0,0],c,vl);cara([[a,t,f],[b,t,f],[b,t,d],[a,t,d]],[0,1,0],osc(c,1.05))};
    const pz=ED[ep][tipo].split(' ').map(s=>[s[0],...s.slice(1).split(',').map(Number)]),ven=(X,Y,W,H)=>{for(const q of pz)if(q[0]==='V'&&q[1]>=X-1&&q[1]+q[3]<=X+W+1&&q[2]<Y+H&&q[2]+q[4]>Y)return[Math.max(2,Math.round(W/16)),Math.max(1,Math.round(H/13))]};
    for(const [k,a,c,d,e] of pz){const X=(a/100-.5)*w,Y=c*h/100,W=d*w/100,H=e*h/100,P=Math.max(w*.06,Math.min(w*.62,W*.8));
      if(k==='C'||k==='D')caja(X,Y,W,H,P,k==='D'?osc(te,.8):mu,ven(a,c,d,e));
      else if(k==='A'){caja(X,Y,W,H*.9,P,mu,ven(a,c,d,e));for(let i=0;i<4;i++){const q=W/7;for(const s of [-1,1])caja(X+i*2*q,Y+H*.9,q,H*.1+.02,q,mu,null,s*(P/2-q/2))}}
      else if(k==='T'||k==='E'){const x0=x+X,x1=x0+W,m=(x0+x1)/2,g=P/2+w*.03,t=Y+H,zf=z+g,zd=z-g,q=Math.hypot(H,W/2),nx=H/q,ny=W/2/q;if(k==='E'){const s=[m,t,z],b=[[x0,Y,zf],[x1,Y,zf],[x1,Y,zd],[x0,Y,zd]];cara([b[0],b[1],s],[0,.6,.8],te);cara([b[1],b[2],s],[nx,ny,0],te);cara([b[2],b[3],s],[0,.6,-.8],te);cara([b[3],b[0],s],[-nx,ny,0],te)}
        else{cara([[x1,Y,zf],[x1,Y,zd],[m,t,zd],[m,t,zf]],[nx,ny,0],te);cara([[x0,Y,zd],[x0,Y,zf],[m,t,zf],[m,t,zd]],[-nx,ny,0],te);cara([[x0,Y,zf],[x1,Y,zf],[m,t,zf]],[0,0,1],mu);cara([[x1,Y,zd],[x0,Y,zd],[m,t,zd]],[0,0,-1],mu)}}
      else if(k==='K'||k==='R'){const N=8,M=k==='R'?4:3,cx=x+X+W/2;for(let j=0;j<M;j++)for(let i=0;i<N;i++){const f=(i,j)=>{const an=i/N*TAU,r=k==='R'?Math.sqrt(1-j/M)*.98+.02:Math.cos(j/M*Math.PI/2),yy=k==='R'?j/M:Math.sin(j/M*Math.PI/2);return[cx+Math.cos(an)*r*W/2,Y+yy*H,z+Math.sin(an)*r*P/2]};const am=(i+.5)/N*TAU,s=(j+.5)/M;cara([f(i+1,j),f(i,j),f(i,j+1),f(i+1,j+1)],[Math.cos(am)*(1-s*.7),s*.9,Math.sin(am)*(1-s*.7)],k==='R'?mu:te)}}
      else if(k==='P'){caja(X,Y,W,H,P*.6,osc(mu,.5));for(let i=0;i<5;i++)for(const s of [-1,1])caja(X+W*i/4*.9,Y,W*.1,H,W*.1,mu,null,s*P*.45)}
      else if(k==='H'||k==='S')caja(X,Y,W,H,Math.min(P,W),k==='H'&&ep>4?rgb01('#6b625a'):mu);
      else if(k==='N')caja(X-w*.008,Y,w*.018,H,w*.018,rgb01(E.tin));
      else if(k==='L')caja(X,Y,W,H,P*1.04,lu);
      else if(k==='F'){for(let i=0;i<4;i++)for(let j=0;j<3;j++)caja(X+W*(i+.15)/4,Y,W*.17,w*(.09+.05*((i*3+j*5)%4)/4),w*.09,rgb01(ep===8?'#cfd8a0':mezcla('#5f8f3a',E.ac,.3)),null,(j-1)*w*.2)}
      else if(k==='B'){caja(X,Y,w*.02,H,w*.02,rgb01(E.tin));caja(X+w*.02,Y+H*.55,W*2.2||w*.2,H*.22,w*.012,rgb01(polo(1)));caja(X+w*.02,Y+H*.78,W*2.2||w*.2,H*.22,w*.012,rgb01(polo(0)))}
      else if(k==='O')caja(X-W/2,Y-W/2,W,W,w*.05,lu)}
    this.nC=-1}
  /** Una caja suelta: tablones, muros, sacos. */
  bloque(x,y,z,w,h,p,c){const L=this.casas,k=rgb01(c),q=(P,n,W,H)=>{const e=[[0,W,0,H],[W,0,0,H],[W,0,H,0],[0,W,H,0]];for(const i of [0,1,2,0,2,3])L.push(P[i][0],P[i][1]-y,P[i][2],y,...n,...k,...e[i],0,0)};const a=x-w/2,b=x+w/2,d=z-p/2,f=z+p/2,t=y+h;q([[a,y,f],[b,y,f],[b,t,f],[a,t,f]],[0,0,1],w,h);q([[b,y,d],[a,y,d],[a,t,d],[b,t,d]],[0,0,-1],w,h);q([[b,y,f],[b,y,d],[b,t,d],[b,t,f]],[1,0,0],p,h);q([[a,y,d],[a,y,f],[a,t,f],[a,t,d]],[-1,0,0],p,h);q([[a,t,f],[b,t,f],[b,t,d],[a,t,d]],[0,1,0],w,p);this.nC=-1}
  cargar(){const g=Papel.gl;this.gen=Papel.gen;const buf=(t,d,u)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,u||g.STATIC_DRAW);return b};
    this.aS=g.createVertexArray();g.bindVertexArray(this.aS);this.bS=buf(g.ARRAY_BUFFER,this.dS[0]);const l=g.getAttribLocation(Papel.pr.suelo.p,'aP');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,0,0);this.iS=buf(g.ELEMENT_ARRAY_BUFFER,this.dS[1]);
    this.aC=g.createVertexArray();g.bindVertexArray(this.aC);this.bC=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.bC);let of=0;for(const [n,k] of [['aP',4],['aN',3],['aC',3],['aE',4],['aV',2]]){const q=g.getAttribLocation(Papel.pr.casa.p,n);if(q>=0){g.enableVertexAttribArray(q);g.vertexAttribPointer(q,k,g.FLOAT,false,64,of)}of+=k*4}this.nC=-1;
    this.aR=g.createVertexArray();g.bindVertexArray(this.aR);g.bindBuffer(g.ARRAY_BUFFER,Papel.vQ);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);this.bR=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.bR);of=0;[3,2,4,4,4].forEach((k,i)=>{g.enableVertexAttribArray(i+1);g.vertexAttribPointer(i+1,k,g.FLOAT,false,68,of);g.vertexAttribDivisor(i+1,1);of+=k*4});g.bindVertexArray(null);
    if(this.at)this.lamina(this.at)}
  /** La lámina de recortes: todo lo dibujado a mano que se pone de pie. */
  lamina(cv){const g=Papel.gl;this.at=cv;if(this.tA)g.deleteTexture(this.tA);this.tA=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.tA);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);g.generateMipmap(g.TEXTURE_2D);for(const [a,b] of [[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MAX_LOD,3]])g.texParameteri(g.TEXTURE_2D,a,b)}
  /** Pone un recorte de pie. c: casilla [x,y] de la lámina; esp: espejo; luz 1 = brilla solo */
  pon(x,y,z,w,h,c,{esp,rot=0,col=[1,1,1],mez:k=0,fl=0,luz=0,al=1,hum}={}){const n=this.o.cas||128,W=this.at.width,H=this.at.height,m=.5,a=(c[0]*n+m)/W,b=((c[0]+1)*n-m)/W,u0=esp?b:a,u1=esp?a:b;(hum?this.hum:this.rec).push([x,y,z,w,h,u0,(c[1]*n+m)/H,u1,((c[1]+1)*n-m)/H,...col,k,rot,fl,luz,al])}
  mover(dt){const c=this.cam,m=this.meta,L=this.lim;for(const k in L)m[k]=lim(m[k],L[k][0],L[k][1]);const v=G.aj.calma?1:1-Math.exp(-dt*9);for(const k in m)c[k]+=(m[k]-c[k])*v}
  matriz(w,h){const c=this.cam,cp=Math.cos(c.pit),sp=Math.sin(c.pit),cy=Math.cos(c.yaw),sy=Math.sin(c.yaw);const f=[-sy*cp,-sp,-cy*cp],r=[cy,0,-sy],u=[-sy*sp,cp,-cy*sp];const e=[c.x-f[0]*c.dis,c.y-f[1]*c.dis,c.z-f[2]*c.dis];this.f=f;this.r=r;this.u=u;this.e=e;this.w=w;this.h=h;this.tf=Math.tan(.31);const d=(a,b)=>-(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]);
    this.VP=M4.por(M4.per(.62,w/h,.5,140),[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,d(r,e),d(u,e),-d(f,e),1])}
  /** Del mundo a la pantalla: [x, y, píxeles por unidad] */
  ver(x,y,z){const m=this.VP,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5*this.w+this.w/2,this.h/2-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5*this.h,this.h/2/this.tf/w]}
  /** De la pantalla al terreno. */
  toca(X,Y){const a=(X/this.w*2-1)*this.tf*this.w/this.h,b=(1-Y/this.h*2)*this.tf,d=[0,1,2].map(i=>this.f[i]+this.r[i]*a+this.u[i]*b),e=this.e;let y=0,x=0,z=0;for(let k=0;k<3;k++){const t=(y-e[1])/Math.min(d[1],-.02);x=e[0]+d[0]*t;z=e[2]+d[2]*t;y=this.piso(x,z)}return[x,z]}
  pintar(w,h,t,dt){const P=Papel,g=P.gl,E=this.E;if(!P.ok||g.isContextLost())return false;if(this.gen!==P.gen)this.cargar();
    // se ajusta solo: si el aparato no alcanza, baja la nitidez antes que la fluidez; y si ni así, vuelve a la vista plana
    P.ms+=(dt*1000-P.ms)*.05;if(++P.n>70&&Luz.modo()!=='alta'){if(P.ms>25&&P.esc>.45){P.esc*=.8;P.n=0;P.ms=17}else if(P.ms>44){P.ok=false;return false}}
    const d=Math.min(devicePixelRatio||1,Luz.modo()==='ligera'?1:1.75)*P.esc,W=Math.max(2,w*d|0),H=Math.max(2,h*d|0),cv=P.cv;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}this.matriz(w,h);g.viewport(0,0,W,H);g.clear(g.DEPTH_BUFFER_BIT|g.STENCIL_BUFFER_BIT);
    const us=k=>{const {p,u}=P.pr[k];g.useProgram(p);const v3=(n,v)=>u[n]&&g.uniform3f(u[n],v[0],v[1],v[2]);if(u.uVP)g.uniformMatrix4fv(u.uVP,false,this.VP);v3('uCam',this.e);v3('uSol',this.sol);v3('uSolC',this.solC);v3('uAmb',this.amb);v3('uNie',this.nie);v3('uTin',this.tin);if(u.uNd)g.uniform2f(u.uNd,this.cam.dis*(this.o.densa?.75:1.15),this.o.densa?24:70);if(u.uT)g.uniform1f(u.uT,G.aj.calma?0:t);if(u.uNev)g.uniform1f(u.uNev,this.o.nieve||0);if(u.uNoc)g.uniform1f(u.uNoc,this.no);return[u,v3]};
    const no=c=>rgb01(c).map((v,i)=>v*mez(1,[.2,.24,.42][i],this.no));this.nie=no(mezcla(E.cielo[1],E.cielo[0],.5));if(this.o.densa)this.nie=this.nie.map(v=>mez(v,.8,.5));this.tin=rgb01(E.tin);
    g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.STENCIL_TEST);g.disable(g.CULL_FACE);
    let [u,v3]=us('cielo');v3('uE0',no(E.cielo[1]));v3('uE1',no(E.cielo[0]));v3('uE2',this.no>.5?[.93,.93,1]:rgb01(E.sol));v3('uE3',no(E.lej));v3('uDer',this.r);v3('uFre',this.f);v3('uArr2',this.u);g.uniform2f(u.uFov,this.tf*w/h,this.tf);g.uniform1f(u.uBase,-(this.o.canto||1.6));g.uniform3f(u.uPie,this.o.ancho/2-(this.o.redondo?this.o.ancho*.17:0),this.o.fondo/2-(this.o.redondo?this.o.fondo*.17:0),this.o.redondo?this.o.ancho*.24:2.6);{const a=this.o.solAz??.55,q=[Math.sin(a),.3,-Math.cos(a)],n=Math.hypot(...q);v3('uSolV',q.map(v=>v/n))}g.bindVertexArray(P.aT);g.drawArrays(g.TRIANGLES,0,3);
    g.enable(g.DEPTH_TEST);[u,v3]=us('suelo');v3('uA',rgb01(E.sue));v3('uB',rgb01(mezcla(E.muro,E.sue,.45)));v3('uC',no(mezcla(E.cielo[1],E.lej,.35)));g.uniform1f(u.uCap,this.o.capas||2.4);g.uniform1f(u.uHum,this.o.mojado||0);const cr=new Float32Array(56);this.cra.slice(-14).forEach((c,i)=>cr.set(c,i*4));g.uniform4fv(u.uCr,cr);g.uniform4f(u.uGri,...this.gri);g.uniform4f(u.uFil,...this.fil);v3('uFilC',this.filC||[1,1,1]);v3('uFilD',this.filD||[1,1,1]);g.bindVertexArray(this.aS);g.drawElements(g.TRIANGLES,this.dS[1].length,g.UNSIGNED_INT,0);
    if(this.nC<0){this.nC=this.casas.length/16;g.bindBuffer(g.ARRAY_BUFFER,this.bC);g.bufferData(g.ARRAY_BUFFER,new Float32Array(this.casas),g.STATIC_DRAW)}
    const eje=this.f;this.rec.sort((a,b)=>(a[0]*eje[0]+a[2]*eje[2])-(b[0]*eje[0]+b[2]*eje[2]));this.hum.sort((a,b)=>(b[0]*eje[0]+b[2]*eje[2])-(a[0]*eje[0]+a[2]*eje[2]));const R=this.rec.length,N=R+this.hum.length;if(!this.fR||this.fR.length<N*17)this.fR=new Float32Array((N+120)*17);let q=0;for(const l of [this.rec,this.hum])for(const x of l){this.fR.set(x,q);q+=17}g.bindBuffer(g.ARRAY_BUFFER,this.bR);g.bufferData(g.ARRAY_BUFFER,this.fR.subarray(0,q),g.DYNAMIC_DRAW);
    const le=.3,ar=[this.u[0]*le,mez(1,this.u[1],le),this.u[2]*le];const recs=()=>{const x=us('recorte');x[1]('uDer',this.r);x[1]('uArr',ar);const a=this.sol[0]*this.r[0]+this.sol[2]*this.r[2];g.uniform2f(x[0].uBor,Math.sign(a)*3.2/this.at.width,-3.2/this.at.height);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.tA);g.uniform1i(x[0].uAt,0);g.bindVertexArray(this.aR);return x[0]};
    // sombras: cada píxel del suelo se oscurece una sola vez
    if(Luz.modo()!=='ligera'){g.enable(g.STENCIL_TEST);g.stencilFunc(g.EQUAL,0,255);g.stencilOp(g.KEEP,g.KEEP,g.INCR);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);if(this.nC){[u]=us('casa');g.uniform1f(u.uSom,1);g.bindVertexArray(this.aC);g.drawArrays(g.TRIANGLES,0,this.nC)}if(R){u=recs();g.uniform1f(u.uSom,1);g.uniform1f(u.uMez,0);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,R)}g.depthMask(true);g.disable(g.BLEND);g.disable(g.STENCIL_TEST)}
    if(this.nC){[u,v3]=us('casa');g.uniform1f(u.uSom,0);v3('uVen',rgb01(this.o.ep>=7?E.ac:'#ffd98a'));g.bindVertexArray(this.aC);g.drawArrays(g.TRIANGLES,0,this.nC)}
    if(N){u=recs();g.uniform1f(u.uSom,0);g.uniform1f(u.uMez,0);if(R)g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,R);if(N>R){g.uniform1f(u.uMez,1);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);const of=R*68;g.bindBuffer(g.ARRAY_BUFFER,this.bR);let o2=of;[3,2,4,4,4].forEach((k,i)=>{g.vertexAttribPointer(i+1,k,g.FLOAT,false,68,o2);o2+=k*4});g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,N-R);o2=0;[3,2,4,4,4].forEach((k,i)=>{g.vertexAttribPointer(i+1,k,g.FLOAT,false,68,o2);o2+=k*4});g.depthMask(true);g.disable(g.BLEND)}}
    g.bindVertexArray(null);this.rec=[];this.hum=[];return true}
  soltar(){const g=Papel.gl;if(g&&this.gen===Papel.gen){for(const b of [this.bS,this.iS,this.bC,this.bR])g.deleteBuffer(b);for(const a of [this.aS,this.aC,this.aR])g.deleteVertexArray(a);g.deleteTexture(this.tA)}}
}
// ---------- Pixel art propio: letra = color, punto = vacío ----------
const PIX={
  arbol:['.....oo.....','....ovvo....','...ovvcvo...','..ovvccvvo..','.ovvvcvvvvo.','.ovdvvvvdvo.','..odvvvddo..','.ovvvcvvvvo.','ovvvccvvvdvo','odvvvvvvddvo','.oddddddddo.','..oootmooo..','....otmo....','....otmo....','...ottmmo...'],
  pino:['.....oo.....','....occo....','....ovvo....','...ovcvvo...','...ovvvdo...','..ovcvvvdo..','..oovvddoo..','..ovcvvvdo..','.ovvcvvvvdo.','.ooovvvdooo.','..ovcvvvdo..','.ovvcvvvvdo.','oovvvvvvdddo','.oooootmoooo','....otmo....'],
  seco:['..o......o..','..to..o.to..','...to.oto...','...otooto...','.o..ottmo...','.to.otmo....','..tootmo.oo.','...otttmoto.','....ottmto..','.....otmo...','.....otmo...','.....otmo...','.....otmo...','....ottmmo..','...ooooooo..'],
  flor:['.............','.............','.............','.............','.............','.............','.....rr......','....rRRr.....','....rooR.....','....rRRr.....','.....vr......','......v......','.....vv......','......v......','......v......'],
  fuego0:['............','.....a......','.....aa.....','....aaa..a..','..a.aba.aa..','..aaabbaaa..','.aabbbbbaa..','.aabbwbbbaa.','.abbwwwbbba.','.abbwwwwbba.','..abwwwwba..','...abwwba...','..oomttmoo..','.oomttmttoo.'],
  fuego1:['......a.....','......aa....','..a..aaa....','..aa.aba....','...aaabba.a.','.a.abbbbaaa.','.aabbbbbbaa.','.abbbwwbbba.','.abbwwwwbba.','..abwwwwbba.','..abwwwwba..','...abwwba...','..oomttmoo..','.oomttmttoo.'],
  ave0:['............','............','............','.o........o.','.oo......oo.','..ooo..ooo..','...oooooo...','.....oo.....'],
  ave1:['............','............','............','............','.....oo.....','...oooooo...','..ooo..ooo..','.oo......oo.','.o........o.'],
  cruz:['............','............','............','............','.....oo.....','....owwo....','....owwo....','..oowwwwoo..','..owwwwwwo..','..oowwwwoo..','....owwo....','....owgo....','....owgo....','....owgo....','...oggggo...']};
const PIXC=E=>({o:E.tin,v:mezcla('#4f8a3c',E.ac,.22),c:mezcla('#8dbb52',E.sol,.3),d:mezcla('#2c5a34',E.tin,.25),t:'#7a5334',m:'#4a3020',r:'#b3202c',R:'#e8404a',a:'#f0622c',b:'#ffb52e',w:'#fff3cf',g:'#b8b2a4'});
/** Dibuja un sprite de píxeles en una casilla, apoyado abajo. */
function pixel(g,x,y,n,filas,col){const k=Math.floor(n/16),w=filas[0].length;filas.forEach((f,j)=>[...f].forEach((c,i)=>{if(col[c]){g.fillStyle=col[c];g.fillRect(x+n/2+(i-w/2)*k|0,y+n-(filas.length-j)*k-1,k,k)}}))}
/** Nube de humo a plumilla. */
function nubeTinta(g,x,y,n,s){const r=azar(s),c=[];for(let i=0;i<9;i++)c.push([x+n*(.5+(r()-.5)*.44),y+n*(.52+(r()-.5)*.34),n*(.12+r()*.1)]);for(const q of c)disco(g,q[0],q[1],q[2]+n*.022,'#3a3440');for(const q of c)disco(g,q[0],q[1],q[2],'#cfc8c6');for(const q of c)disco(g,q[0]-q[2]*.18,q[1]-q[2]*.22,q[2]*.76,'#f5f0ea');g.strokeStyle='#3a3440';g.lineWidth=n*.016;for(const q of c.slice(0,4)){g.beginPath();g.arc(q[0],q[1],q[2]*.55,.3,2.2);g.stroke()}}
/** Un dedo o el ratón da órdenes; dos dedos, el botón derecho o la rueda mueven la cámara. h: baja, mueve, suelta, toca, manten */
function gestos(cv,mq,h){const P=new Map();let modo=null,x0=0,y0=0,t0=0,dis=0,mx=0,my=0,id=0;const pt=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},vivo=()=>mq()&&Papel.ok;
  const par=()=>{const [a,b]=[...P.values()];return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2,(a[1]+b[1])/2]};
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}const p=pt(e);P.set(e.pointerId,p);clearTimeout(id);if(P.size===2&&vivo()){if(modo==='orden')h.anula&&h.anula();[dis,mx,my]=par();modo='camara';return}if(P.size>1)return;[x0,y0]=p;t0=performance.now();if(e.button===2||e.button===1){modo='gira';return}modo=h.baja(p[0],p[1])?'orden':'duda';if(modo==='duda'&&h.manten)id=setTimeout(()=>{if(modo==='duda'&&h.manten(x0,y0))modo='orden'},330)};
  cv.onpointermove=e=>{if(!P.has(e.pointerId)){if(h.pasa)h.pasa(...pt(e));return}const p=pt(e),a=P.get(e.pointerId);P.set(e.pointerId,p);const m=vivo()?mq().meta:null;if(modo==='camara'&&P.size===2&&m){const [d,x,y]=par();m.dis*=dis/Math.max(20,d);m.yaw-=(x-mx)*.006;m.pit+=(y-my)*.004;dis=d;mx=x;my=y}else if(modo==='gira'&&m){m.yaw-=(p[0]-a[0])*.006;m.pit+=(p[1]-a[1])*.004}else if(modo==='orden')h.mueve(p[0],p[1]);else if(modo==='duda'&&Math.hypot(p[0]-x0,p[1]-y0)>12){clearTimeout(id);modo=m?'gira':'nada'}};
  const fin=e=>{if(!P.has(e.pointerId))return;const p=pt(e);P.delete(e.pointerId);clearTimeout(id);if(modo==='orden')e.type==='pointercancel'?h.anula&&h.anula():h.suelta(p[0],p[1]);else if(modo==='duda'&&e.type!=='pointercancel')h.toca(p[0],p[1]);if(P.size===0)modo=null;else modo='nada'};cv.onpointerup=cv.onpointercancel=fin;cv.oncontextmenu=e=>e.preventDefault();
  cv.addEventListener('wheel',e=>{if(!vivo())return;e.preventDefault();mq().meta.dis*=Math.exp(lim(e.deltaY,-120,120)*.0014)},{passive:false})}
/** Arrastrar una carta hasta el mundo. Si no se arrastra, sigue siendo un botón. */
function cartaAlMundo(b,cv,o){let x0=0,y0=0,va=false,id=null,f=null;const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};const quita=()=>{if(f)f.remove();f=null};b.style.touchAction='none';
  b.addEventListener('pointerdown',e=>{if(e.button)return;id=e.pointerId;x0=e.clientX;y0=e.clientY;va=false;try{b.setPointerCapture(id)}catch(x){}});
  b.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(!va&&Math.hypot(e.clientX-x0,e.clientY-y0)>14&&o.puede()){va=true;try{b.setPointerCapture(id)}catch(x){}f=el('div.fantasma');const s=b.querySelector('canvas');if(s){const c=el('canvas',{width:s.width,height:s.height});c.getContext('2d').drawImage(s,0,0);f.append(c)}else f.textContent=b.querySelector('b,span')?.textContent||'';document.body.append(f);sfx('toque')}if(va){f.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;o.pasa(...pt(e))}});
  const fin=e=>{if(e.pointerId!==id)return;id=null;quita();if(va){const p=pt(e),r=cv.getBoundingClientRect();if(e.type==='pointerup'&&p[0]>=0&&p[0]<=r.width&&p[1]>=0&&p[1]<=r.height)o.suelta(...p);else o.anula&&o.anula();b.dataset.arr=1;setTimeout(()=>delete b.dataset.arr,60)}va=false};b.addEventListener('pointerup',fin);b.addEventListener('pointercancel',fin);b.addEventListener('lostpointercapture',()=>{if(va){quita();va=false;id=null;o.anula&&o.anula()}});
  b.addEventListener('click',e=>{if(b.dataset.arr){e.stopImmediatePropagation();e.preventDefault()}},true)}
/** Texto dentro del mundo: globo de habla de una orilla (b 0 o 1) o golpe de historieta (b -1). */
const letrero=(g,x,y,s,b,k,n)=>{g.save();g.translate(x,y);g.rotate(b<0?-.09:b?.03:-.03);g.font=`900 ${n}px Barlow Condensed,var(--tit),sans-serif`;g.font='900 '+n+'px '+(getComputedStyle(document.body).getPropertyValue('--tit')||'sans-serif');g.textAlign='center';g.globalAlpha=lim(k*2,0,1);const w=g.measureText(s).width;if(b<0){g.lineWidth=n*.28;g.strokeStyle='#0c0a10';g.lineJoin='round';g.strokeText(s,0,0);g.fillStyle='#ffd23c';g.fillText(s,0,0)}else{poli(g,[-w/2-8,-n*.95,w/2+8,-n*.95,w/2+8,n*.32,7,n*.32,0,n*.75,-5,n*.32,-w/2-8,n*.32],'#fff',polo(b?0:1),2.5);g.fillStyle='#0c0a10';g.fillText(s,0,0)}g.restore()};
/** Un civil a tinta. n: de -2 (orilla alta) a 2 (orilla baja); y: la ropa y el sombrero cambian con la época. */
function vecino(g,x,y,s,ep,n,tipo,alza){const k='#0c0a10',L=s*.035,col=n===0?'#e6dfd2':mezcla('#e6dfd2',polo(n<0?0:1),Math.abs(n)===2?1:.6),osc=oscuro(col,.28),piel=['#d9a07a','#8a5a3c','#f0c39c','#5f3d2a'][tipo%4],P=(p,c)=>poli(g,p.map((q,i)=>i%2?y-q*s:x+q*s),c,k,L);
  const falda=ep<3||tipo%2;P([-.09,.16,-.02,.16,-.02,0,-.11,0],k);P([.02,.16,.09,.16,.11,0,.02,0],k);
  P(falda?[-.1,.62,.1,.62,.19,.13,-.19,.13]:[-.12,.62,.12,.62,.13,.3,.1,.14,-.1,.14,-.13,.3],col);P(falda?[.0,.62,.1,.62,.19,.13,.03,.13]:[.01,.62,.12,.62,.13,.3,.1,.14,.02,.14],osc);
  if(alza){P([-.1,.6,-.2,.86,-.14,.89,-.05,.62],col);P([.1,.6,.2,.84,.14,.88,.05,.62],osc);disco(g,x-s*.17,y-s*.9,s*.04,piel);disco(g,x+s*.17,y-s*.88,s*.04,piel);if(tipo===2)P([.1,1.0,.36,1.0,.36,.8,.1,.8],'#fff')}else{P([-.11,.6,-.17,.34,-.11,.32,-.05,.58],col);P([.11,.6,.17,.34,.11,.32,.05,.58],osc)}
  disco(g,x,y-s*.73,s*.125,k);disco(g,x,y-s*.73,s*.095,piel);
  if(tipo===1)P([-.12,.72,-.13,.86,0,.9,.13,.86,.12,.72,.08,.8,-.08,.8],ep<3?'#efe6d2':osc);else if(tipo===3)P([-.11,.76,-.1,.88,.1,.88,.11,.76,.06,.82,-.06,.82],'#2a2028');else if(ep<2)P([-.11,.79,.11,.79,.09,.84,-.09,.84],'#d8b04a');else if(ep<4)P([-.18,.79,.18,.79,.09,.83,.06,.93,-.06,.93,-.09,.83],'#4a3527');else if(ep<8)P([-.15,.79,.15,.79,.1,.82,.09,.9,-.09,.9,-.1,.82],oscuro(E_ropa(ep),.1));else P([-.12,.78,.18,.78,.11,.82,.08,.89,-.09,.88],osc)}
const E_ropa=ep=>EPOCAS[ep].techo;
/** Lámina de civiles: columnas = cinco opiniones, quietas y con los brazos arriba; filas = cuatro personas. */
function laminaGente(ep){const n=128,c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),P=PIXC(EPOCAS[ep]);g.lineJoin='round';for(let t=0;t<4;t++)for(let a=0;a<2;a++)for(let q=0;q<5;q++)vecino(g,(a*5+q+.5)*n,(t+1)*n-4,112,ep,q-2,t,a);
  [['arbol',10,0],['pino',11,0],['flor',12,0],['ave0',13,0],['ave1',14,0],['fuego0',15,0],['fuego1',15,1]].forEach(([k,x,y])=>pixel(g,x*n,y*n,n,PIX[k],P));
  g.save();g.beginPath();g.rect(10*n,2*n,2*n,2*n);sillaDib(g,10.5*n,4*n-4,104,ep);g.restore();for(let i=0;i<3;i++)nubeTinta(g,(12+i)*n,2*n,n,i*17+5);return c}
/** El trazo de una orden: tinta con punta. */
const flecha=(g,p,col,an)=>{if(p.length<2)return;g.lineJoin=g.lineCap='round';for(const [w,k] of [[an+5,'#0c0a10'],[an,col]]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(...p[0]);for(const q of p)g.lineTo(...q);g.stroke()}const n=p.length-1,a=p[n],b=p[Math.max(0,n-3)],q=Math.atan2(a[1]-b[1],a[0]-b[0]),s=an*2.6;poli(g,[a[0]+Math.cos(q)*s,a[1]+Math.sin(q)*s,a[0]+Math.cos(q+2.3)*s,a[1]+Math.sin(q+2.3)*s,a[0]+Math.cos(q-2.3)*s,a[1]+Math.sin(q-2.3)*s],col,'#0c0a10',2.5)};
