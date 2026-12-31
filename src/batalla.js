// ---------- Batalla panorámica: tres franjas, trincheras y heridos de los dos lados ----------
// Se gana quebrando el ánimo del otro o parlamentando: quien rescata heridos de los dos bandos gana el derecho a que lo escuchen.
const CLASES=[ // linea, tirador, choque, apoyo
 {v:100,d:11,al:34,c:.8,vel:27,k:3},{v:62,d:13,al:235,c:1.15,vel:22,k:4},{v:200,d:25,al:38,c:1,vel:50,k:6},{v:75,d:40,al:380,c:3.4,vel:15,k:7}];
// El clima cambia las reglas para los dos lados: v velocidad (a pie, tirador, choque, apoyo), al alcance, c espera entre tiros, h segundos que aguanta un herido.
const CLIMAS={claro:{v:[1,1,1,1],al:[1,1,1,1],c:[1,1,1,1],h:9},lluvia:{v:[.95,.95,.62,.7],al:[1,1,1,1],c:[1,1,1,1.15],h:9},niebla:{v:[1,1,1,1],al:[1,.5,1,.55],c:[1,1,1,1],h:9},nieve:{v:[.75,.75,.75,.75],al:[1,1,1,1],c:[1,1,1,1],h:6},viento:{v:[1,1,1,1],al:[1,.85,1,.9],c:[1,1.3,1,1.4],h:9}};
/** En la campaña el clima lo fija el nivel (nunca antes del 15); en lo demás, la semilla. */
const CLIMA_N={15:'nieve',19:'viento',20:'niebla',24:'lluvia',29:'viento',30:'lluvia',34:'viento',39:'niebla',40:'viento',42:'niebla',50:'lluvia',54:'lluvia',60:'niebla',64:'nieve',69:'lluvia',75:'viento',80:'nieve',87:'viento',90:'niebla',94:'nieve',99:'lluvia'};
const climaDe=(niv,s)=>s==null?CLIMA_N[niv]||'claro':['claro','lluvia','niebla','nieve','viento'][huella('clima'+s)%5];
const climaT=c=>({lluvia:T('cl_lluvia'),niebla:T('cl_niebla'),nieve:T('cl_nieve'),viento:T('cl_viento')})[c],climaTD=c=>({lluvia:T('cl_lluvia_d'),niebla:T('cl_niebla_d'),nieve:T('cl_nieve_d'),viento:T('cl_viento_d')})[c];
class BatallaJuego{
  constructor(o){this.o=o;this.r=azar(o.s||1);this.L=o.largo||760;this.u=[];this.her=[];this.tiros=[];this.t=0;this.en=[7,6];this.an=[o.animo0||100,o.animo1||100];this.orden=0;this.sal=[[0,0],[0,0]];this.resc=this.sal[0];this.mano=[false,false];this.cl=CLIMAS[o.clima]||CLIMAS.claro;this.muertos=[0,0];this.ritmo=[1.05,(o.rival||.8)*1.05];this.fin=null;this.n=0;this.aiT=2;this.autoT=1;
    this.tr=[0,1,2].map(()=>{const l=[];for(let i=1;i<=4;i++)l.push(this.L*(i/5)+(this.r()-.5)*50);return l});this.pide=o.pide||3;this.cr=[];this.hu=[];this.ev=[]}
  poner(b,t,f){const C=CLASES[t];if(this.en[b]<C.k||this.fin)return false;this.en[b]-=C.k;const dr=b?-1:1;this.u.push({b,t,f,x:b?this.L+10:-10,v:C.v*(b?this.o.fuerza||1:1),m:C.v*(b?this.o.fuerza||1:1),c:0,id:++this.n,dr,a:this.r()*9,cub:false,g:0});return true}
  /** A cubierto: en una trinchera o en el hueco que dejó una explosión. */
  cubierto(u){const f=Math.round(u.f);return Math.abs(f-u.f)<.3&&this.tr[f].some(x=>Math.abs(x-u.x)<13)||this.cr.some(c=>Math.abs(c.x-u.x)<15&&Math.abs(c.f-u.f)<.35)}
  /** Orden directa: esas tropas van a ese punto y lo sostienen. */
  mandar(us,x,f){us.forEach((u,i)=>u.o={x:lim(x+((i%4)-(Math.min(4,us.length)-1)/2)*16,8,this.L-8),f:lim(f+(i>3?.22:0),0,2),ya:false})}
  soltar(b){for(const u of this.u)if(u.b===b)u.o=null}
  /** Humo: cinco segundos y medio en los que nadie apunta a través de la nube. Sirve para rescatar y para cruzar. */
  humo(b,x,f){if(this.en[b]<3||this.fin)return false;this.en[b]-=3;this.hu.push({x,f,t:5.5});this.ev.push({k:'humo',x,f});return true}
  tapado(u,v){for(const h of this.hu){const d=(p)=>Math.abs(p.x-h.x)<58&&Math.abs(p.f-h.f)<.8;if(d(u)||d(v))return true;const a=Math.min(u.x,v.x),b=Math.max(u.x,v.x);if(h.x>a&&h.x<b){const k=(h.x-u.x)/(v.x-u.x||1);if(Math.abs(mez(u.f,v.f,k)-h.f)<.7)return true}}return false}
  paso(dt){
    if(this.fin)return;this.t+=dt;const cans=this.t>100?(this.t-100)*.012:0;
    for(const b of [0,1]){this.en[b]=Math.min(12,this.en[b]+dt*this.ritmo[b]);this.an[b]-=dt*cans}
    if(!this.o.duo&&(this.aiT-=dt)<=0){this.aiT=.7+this.r()*.9;this.pensar(1)}
    if(this.o.auto&&(this.autoT-=dt)<=0){this.autoT=.5;this.pensar(0);const h=this.her.find(h=>h.b===0||this.en[0]>4);if(h)this.rescatar(h);if(this.puedeParlar())this.parlamentar()}
    this.hu=this.hu.filter(h=>(h.t-=dt)>0);const cura=EPOCAS[this.o.ep].tr[3].startsWith('Curandera');
    for(const u of this.u){const C=CLASES[u.t],W=this.cl;u.c-=dt;u.g=Math.max(0,u.g-dt*4);let ob=null,md=1e9;
      const al=u.t===3&&cura?90:C.al*W.al[u.t];
      if(u.t===3&&cura){for(const v of this.u)if(v.b===u.b&&v!==u&&v.v<v.m&&Math.abs(v.x-u.x)<al&&Math.abs(v.f-u.f)<2){ob=v;break}if(ob&&u.c<=0){ob.v=Math.min(ob.m,ob.v+26);u.c=1.1;u.g=1;this.tiros.push({x:u.x,f:u.f,x2:ob.x,f2:ob.f,t:.25,k:4})}}
      else for(const v of this.u)if(v.b!==u.b){const df=Math.abs(v.f-u.f);if(df>(u.t===1||u.t===3?2:.5)||this.hu.length&&(u.t===1||u.t===3)&&Math.abs(v.x-u.x)>50&&this.tapado(u,v))continue;const d=Math.abs(v.x-u.x)+df*40;if(d<md){md=d;ob=v}}
      const enRango=ob&&(u.t===3&&cura||md<=al);u.cub=this.cubierto(u);
      if(enRango&&!(u.t===3&&cura)&&u.c<=0){u.c=C.c*W.c[u.t]*(.9+this.r()*.2);u.g=1;const dan=(v,k)=>{let d=C.d*(u.b?this.o.dano||1:1)*k;if(v.cub&&u.t!==3)d*=u.t===1?.42:.7;if(u.t===0&&v.t===2)d*=1.7;if(u.t===2&&v.t===1)d*=1.6;v.v-=d};
        if(u.t===3)for(const v of this.u){if(v.b!==u.b&&Math.abs(v.x-ob.x)<42&&Math.abs(v.f-ob.f)<.9)dan(v,1);const cx=ob.x+(this.r()-.5)*10;this.cr=this.cr.filter(c=>Math.abs(c.x-cx)>16||Math.abs(c.f-ob.f)>.4);this.cr.push({x:cx,f:ob.f});if(this.cr.length>10)this.cr.shift();this.ev.push({k:'boom',x:ob.x,f:ob.f})}else dan(ob,1);this.tiros.push({x:u.x,f:u.f,x2:ob.x,f2:ob.f,t:u.t===3?.5:.14,k:u.t})}
      let va=!enRango||(u.t===3&&cura);
      if(u.b===0&&this.orden===1||u.b===1&&this.ordenE){if(u.cub&&u.t!==2)va=false;else if(u.t===2)va=va&&(u.b?u.x>this.L*.62:u.x<this.L*.38)}
      if(u.t===3&&!u.o&&(u.b?u.x<this.L*.8:u.x>this.L*.2))va=false;
      if(u.o){const dx=u.o.x-u.x,df=u.o.f-u.f;if(Math.abs(dx)<4&&Math.abs(df)<.04)u.o.ya=true;if(u.o.ya||enRango&&md<=60&&u.t!==3){u.mv=false;continue}const q=C.vel*W.v[u.t]*dt*1.25,n=Math.hypot(dx,df*55)||1;u.x+=dx/n*Math.min(q,n);u.f+=df*55/n*Math.min(q,n)/55;u.a+=q*.24;u.mv=true;u.mira=dx<-4?-u.dr:0;continue}
      u.mira=0;if(u.f!==Math.round(u.f)){const f=Math.round(u.f),k=dt*.5;u.f=Math.abs(f-u.f)<=k?f:u.f+Math.sign(f-u.f)*k}
      if(va){const de=this.u.some(v=>v!==u&&v.b===u.b&&Math.abs(v.f-u.f)<.4&&(v.x-u.x)*u.dr>0&&(v.x-u.x)*u.dr<17&&v.t!==3);u.x+=u.dr*C.vel*W.v[u.t]*dt*(de?.25:1);u.a+=dt*C.vel*W.v[u.t]*.28;u.mv=true}else u.mv=false}
    this.u=this.u.filter(u=>{if(u.v<=0){this.an[u.b]-=CLASES[u.t].k*1.35;if(u.t!==2&&this.r()<.7)this.her.push({b:u.b,f:u.f,x:u.x,t:this.cl.h,id:u.id});else{this.muertos[u.b]++;this.ev.push({k:'muere',x:u.x,f:u.f,b:u.b})}return false}
      if(u.b===0&&u.x>this.L+6){this.an[1]-=13;this.en[0]=Math.min(12,this.en[0]+2);return false}if(u.b===1&&u.x<-6){this.an[0]-=13;if(this.o.duo)this.en[1]=Math.min(12,this.en[1]+2);return false}return true});
    this.her=this.her.filter(h=>{h.t-=dt;if(h.t<=0){this.muertos[h.b]++;this.ev.push({k:'muere',x:h.x,f:h.f,b:h.b});this.an[h.b]-=1;return false}return true});
    this.tiros=this.tiros.filter(q=>(q.t-=dt)>0);
    if(this.o.duo){for(const b of [0,1])if(!this.puedeParlar(b))this.mano[b]=false;if(this.mano[0]&&this.mano[1])this.fin='parla';else if(this.an[0]<=0||this.an[1]<=0)this.fin=this.an[1]<=this.an[0]?'fuerza':'pierde'}
    else if(this.an[1]<=0)this.fin='fuerza';else if(this.an[0]<=0)this.fin='pierde';
  }
  /** b es quien rescata. Al propio le devuelve ánimo; al del otro lado le quita ganas de pelear. */
  rescatar(h,b=0){const mio=h.b===b,cu=mio?1:2;if(!this.her.includes(h)||this.en[b]<cu)return false;this.en[b]-=cu;this.her=this.her.filter(x=>x!==h);this.sal[b][h.b]++;this.ev.push({k:'salva',x:h.x,f:h.f,b,de:h.b});if(mio){this.en[b]=Math.min(12,this.en[b]+2);this.an[b]=Math.min(110,this.an[b]+3)}else this.an[1-b]-=this.o.duo?0:2.5;return true}
  puedeParlar(b=0){const q=this.sal[b];return q[0]+q[1]>=this.pide&&q[1-b]>0&&(this.o.duo||this.an[1]<62)&&!this.fin}
  parlamentar(){if(this.puedeParlar())this.fin='parla'}
  pensar(b){const en=this.en[b],m=this.u.filter(u=>u.b===b),r=this.r,cu=f=>this.u.filter(u=>u.b!==b&&u.f===f).length-m.filter(u=>u.f===f).length*.8;
    let f=0,q=-9;for(let i=0;i<3;i++){const v=cu(i)+r()*1.5;if(v>q){q=v;f=i}}if(this.ev.length>40)this.ev.length=0;const n=k=>m.filter(u=>u.t===k).length;
    let t=0;if(n(1)<n(0)*.7)t=1;if(r()<.25)t=2;if(n(3)<1&&m.length>3&&r()<.5)t=3;if(b===1&&(this.o.nivel||50)<12&&t>1)t=0;
    if(en>=CLASES[t].k+(r()<.4?1:0))this.poner(b,t,f);if(b===1)this.ordenE=this.an[1]<45&&r()<.5;else if(this.o.auto)this.orden=0}
}
function opcBatalla(tipo,niv,s){const d=niv/100,j=tipo==='BB';return{s,clima:climaDe(niv),ep:Math.min(9,Math.floor((niv-1)/10)),nivel:niv,rival:mez(.62,.9,d)+(j?.06:0),fuerza:mez(.85,1.05,d),dano:mez(.85,1.03,d),animo1:j?125:100,pide:j?8:5}}
/** Soldado de tinta. u: unidad; s: alto en píxeles */
function soldado(g,x,y,s,dr,t,ep,col,a,q,mv,tono=0){
  const k='#0c0a10',P=(p,c,w)=>poli(g,p.map((v,i)=>i%2?y-v*s:x+v*s*dr),c,w===0?null:k,w||Math.max(1,s*.035)),pa=mv?Math.sin(a)*.14:.05,rt=q*.05;
  const lin=(p,w,c)=>{g.strokeStyle=c||k;g.lineWidth=s*w;g.lineCap='round';g.beginPath();g.moveTo(x+p[0]*s*dr,y-p[1]*s);for(let i=2;i<p.length;i+=2)g.lineTo(x+p[i]*s*dr,y-p[i+1]*s);g.stroke()};
  if(t===2&&ep>=5&&ep!==8){ // máquina
    if(ep===9){lin([-.1,.55,-.35-pa,.28,-.25,0],.08);lin([.1,.55,.35+pa,.28,.25,0],.08);P([-.38,.5,.38,.5,.5,.8,.1,1.05,-.4,.9],col);disco(g,x+.2*s*dr,y-.78*s,s*.07,EPOCAS[9].ac)}
    else{P([-.62,.06,.62,.06,.72,.22,.6,.36,-.62,.36,-.72,.22],k);for(let i=0;i<5;i++)disco(g,x+(-.48+i*.24)*s,y-.19*s,s*.085,'#6b665c');if(ep===5)P([-.7,.3,.2,.34,.75,.6,.3,.78,-.6,.68],col);else{P([-.62,.34,.66,.34,.5,.54,-.56,.54],col);P([-.32,.54,.26,.54,.16,.76,-.26,.76],col)}lin([.2,.62,.95-rt*3,.66],.07)}return}
  if(t===2){ // montado
    const v='#5b3a26',b=ep===0?'#7a5334':ep===8?'#39443a':v;if(ep===8){disco(g,x-.36*s*dr,y-.17*s,s*.17,k);disco(g,x+.4*s*dr,y-.17*s,s*.17,k);P([-.4,.2,.42,.2,.5,.5,.2,.4,-.45,.46],b)}
    else{for(const [q2,o] of [[-.36,0],[-.26,2],[.24,1],[.34,3]])lin([q2,.34,q2+(mv?Math.sin(a*1.3+o)*.16:0),0],.075,b);P([-.48,.3,.38,.3,.5,.52,.44,.62,-.42,.62],b);if(ep===0){P([.38,.4,.66,.36,.68,.56,.44,.64],b);lin([.62,.58,.78,.74],.05,'#efe0c0')}else P([.34,.5,.52,.92,.76,.8,.7,.7,.56,.72,.5,.44],b)}
    P([-.14,.58,.12,.58,.14,.96,-.12,.96],col);disco(g,x+.02*s*dr,y-1.07*s,s*.115,ep===2||ep===8?'#9aa2a6':'#d9a07a');if(ep===2)P([-.1,1.16,.04,1.42,.1,1.16],polo(0));lin(ep===0?[0,.8,.3,1.0]:[-.35,.68,1.0+rt,.9],.045,ep===0?k:'#d8d2c0');return}
  if(t===3){ // apoyo
    if(ep===0){P([-.16,0,.16,0,.12,.7,-.12,.7],col);disco(g,x,y-.8*s,s*.13,'#b87850');lin([.2,0,.24,1],.05,'#d8c090');disco(g,x+.24*s*dr,y-1*s,s*.08,q>0?'#fff':'#9fd06a');return}
    if(ep===6||ep===9||ep===7&&false){const Y=1.1+Math.sin(a*.3+x)*.05;if(ep===9){for(let i=0;i<7;i++){const w=i*TAU/7+a*.1+q;P([Math.cos(w)*.4,Y+Math.sin(w)*.25,Math.cos(w)*.4+.12,Y+.05+Math.sin(w)*.25,Math.cos(w)*.4,Y+.12+Math.sin(w)*.25],col)}return}
      P([-.3,Y-.1,.4,Y-.1,.5,Y+.1,.2,Y+.24,-.25,Y+.2],col);lin([-.28,Y+.05,-.95,Y+.12],.07);lin([-.6,Y+.36,.75,Y+.36],.035);lin([.05,Y+.2,.05,Y+.36],.04);return}
    if(ep===8){const Y=1.2+Math.sin(x*.02)*.05;P([-.8,Y,.15,Y+.12,.5,Y-.02,.1,Y-.06],col);return}
    disco(g,x-.24*s,y-.2*s,s*.2,k);disco(g,x+.24*s,y-.2*s,s*.2,k);disco(g,x-.24*s,y-.2*s,s*.09,'#a88a60');disco(g,x+.24*s,y-.2*s,s*.09,'#a88a60');P([-.45,.2,.45,.2,.4,.38,-.4,.38],col);
    if(ep===1||ep===2)lin([0,.36,ep===2?(q>0?.4:-.6):.55,ep===2?1.05:.6],.08,'#7a5334');else{lin([-.25,.42,.8-rt*4,.74],.15);lin([-.25,.42,.76-rt*4,.72],.08,'#8a8478')}return}
  // a pie: dos piernas con rodilla, en fases opuestas, y el cuerpo que sube y baja
  if(mv){const paso=(f,w)=>{const c=Math.sin(a+f),l=Math.max(0,Math.cos(a+f));lin([0,.42,.09+c*.13,.22+l*.06,c*.22-.03,l*.1],w)};y-=Math.abs(Math.cos(a))*s*.035;paso(Math.PI,.1);paso(0,.1)}else{lin([-.05,.42,-.13,0],.1);lin([.05,.42,.13,0],.1)}
  P([-.15,.38,.15,.38,.17,.78,-.13,.8],col);P([.03,.38,.15,.38,.17,.78,.05,.79],oscuro(col,.5),0);
  disco(g,x+.03*s*dr,y-.92*s,s*.15,k);disco(g,x+.03*s*dr,y-.92*s,s*.12,['#c98a5b','#e0a676','#8a5333'][tono%3]);
  const cas=[null,'#b98a3a','#9aa2a6','#8f979b','#24324f','#5d6b45','#4d6043','#2a2f3a','#6b7a5c','#cfd2ff'][ep];if(cas){if(ep===4)P([-.14,.98,.18,.98,.15,1.22,-.1,1.22],cas);else P([-.15,.95,.21,.95,.14,1.08,-.02,1.12,-.12,1.06],cas)}
  if(t===0){if(ep<4){lin([-.2,.5,.75+rt*3,.72],.045,'#d8c8a0');P([.72+rt*3,.66,.92+rt*3,.74,.7+rt*3,.78],'#e8e4d8');if(ep===1)P([.1,.36,.3,.36,.3,.82,.1,.82],polo(0));}else{lin([-.08,.6,.55-rt*2,.7],.07);if(ep===4||ep===5)lin([.55-rt*2,.7,.78-rt*2,.72],.03,'#e8e4d8')}}
  else if(ep===0){lin([.1,.72,.3,1+q*.1],.04);disco(g,x+.3*s*dr,y-(1.05+q*.1)*s,s*.05,'#9a8a78')}
  else if(ep===1){g.strokeStyle=k;g.lineWidth=s*.05;g.beginPath();g.arc(x+.12*s*dr,y-.68*s,s*.34,dr>0?-1.2:Math.PI-1.2,dr>0?1.2:Math.PI+1.2);g.stroke()}
  else if(ep===2||ep===8){lin([0,.66,.5,.7],.06);lin([.42,.5,.48,.88],.045)}
  else if(ep===7){const Y=1.45+Math.sin(a+x*.05)*.04;P([-.28,Y,.28,Y,.2,Y+.1,-.2,Y+.1],col);lin([-.36,Y+.14,-.14,Y+.14],.03);lin([.14,Y+.14,.36,Y+.14],.03)}
  else lin([-.1,.62,.78-rt*3,.72],ep===5?.12:.06);
}
/** La lámina de recortes de una batalla: filas 0 a 3 la orilla baja, 4 a 7 la alta; ocho pasos, quieto y tirando. A la derecha, la utilería. */
function laminaBatalla(ep){const n=128,c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),E=EPOCAS[ep],P=PIXC(E);g.lineJoin='round';
  for(let b=0;b<2;b++)for(let t=0;t<4;t++)for(let k=0;k<10;k++){g.save();g.beginPath();g.rect(k*n,(b*4+t)*n,n,n);g.clip();soldado(g,k*n+(t===3||t===2?58:52),(b*4+t+1)*n-10,t===2?56:62,1,t,ep,polo(b?0:1),k<8?k/8*TAU:0,k===9?1:0,k<8,(t+b)%3);g.restore()}
  [['arbol'],['pino'],['seco'],['flor'],['fuego0'],['fuego1'],['ave0'],['ave1'],['cruz']].forEach(([k],i)=>pixel(g,(10+i%6)*n,(i/6|0)*n,n,PIX[k],P));for(let i=0;i<4;i++)nubeTinta(g,(10+i)*n,2*n,n,i*31+7);
  for(let b=0;b<2;b++){g.save();g.translate((14+b)*n,2*n);g.fillStyle=E.tin;g.fillRect(58,8,7,118);poli(g,[65,12,116,26,65,58],polo(b?0:1),E.tin,4);g.restore()}
  sillaDib(g,10.5*n,4*n-8,96,ep);return c}
const CAS={arbol:[10,0],pino:[11,0],seco:[12,0],flor:[13,0],fuego0:[14,0],fuego1:[15,0],ave0:[10,1],ave1:[11,1],cruz:[12,1],silla:[10,3]};
/** El campo de batalla como maqueta: relieve, trincheras cavadas, casas de la época, árboles y banderas. */
function maquetaBatalla(caja,o,j){const AN=18,R=azar(o.s||3),cl=o.clima||'claro',zf=f=>(f-1)*2.7,xw=x=>(x/j.L-.5)*AN;
  const tr=[];j.tr.forEach((l,f)=>l.forEach(x=>tr.push([xw(x),zf(f)])));const g1=(d,a)=>Math.exp(-d*d/a);
  const alt=(x,z)=>{let y=.12*Math.sin(x*.7+z*.3)+.08*Math.sin(z*1.3-x*.4);const e=Math.max(0,(Math.abs(x)-9.6)*.5)+Math.max(0,-z-4.3)*.42;y+=Math.min(1.5,e*(1+.4*Math.sin(x*1.1+z)));for(const q of tr){const dx=x-q[0],dz=z-q[1];if(Math.abs(dx)<1.6&&Math.abs(dz)<1.5){const k=g1(dz,.75);y-=.42*g1(dx,.11)*k;y+=.3*g1(Math.abs(dx)-.68,.05)*k}}return y};
  const m=new Maqueta(caja,{ep:o.ep,ancho:25,fondo:15,alt,paso:.21,capas:3.2,canto:2.2,hora:o.ep===7||o.ep===9?.95:[.2,.42,.55,.3][(o.s||1)%4],nieve:cl==='nieve'?1:0,mojado:cl==='lluvia'?1:0,densa:cl==='niebla',lim:{x:[-8,8],z:[-3,3],dis:[11,44]}});
  let x=-11.5;while(x<11.5){const w=1.7+R()*1.1;if(R()<.62)m.casa(x+w/2,-6.1-R()*.6,w,[0,2,3,4,0][R()*5|0],o.ep,{techo:mezcla(EPOCAS[o.ep].techo,EPOCAS[o.ep].lej,.3),muro:mezcla(EPOCAS[o.ep].muro,EPOCAS[o.ep].lej,.25)});x+=w*(1.1+R()*.7)}
  m.arb=[];const cu=o.ep===8||o.ep===5?['seco','seco','pino']:cl==='nieve'?['pino','pino','seco']:['arbol','pino','arbol'];const sa=o.ep>3&&o.ep!==8?'#b9a374':mezcla('#8d8a86',EPOCAS[o.ep].sue,.35);for(const q of tr)for(const s of [-1,1])for(let i=0;i<4;i++)m.bloque(q[0]+s*(.62+R()*.08),alt(q[0]+s*.66,q[1]+(i-1.5)*.42)-.05,q[1]+(i-1.5)*.42,.3,.2+R()*.12,.38,sa);
  for(let i=0;i<30;i++){const de=i>22,x=(R()-.5)*24,z=de?5.9+R()*1.2:-5-R()*2;m.arb.push([x,z,(de?1:1.7)+R()*(de?.5:1.2),cu[i%3]])}
  m.o.cas=128;m.lamina(laminaBatalla(o.ep));m.AN=AN;m.zf=zf;m.xw=xw;m.flo=[];m.hu=[];m.cam3=[];m.ras=[];m.sac=0;return m}
/** Pantalla de batalla. Las reglas están en BatallaJuego; aquí hay dos vistas de lo mismo: la maqueta 3D y la plana. */
function jugarBatalla(caja,o,fin){
  const E=EPOCAS[o.ep];const duo=!!o.duo;G.vistoA=G.vistoA||{};let j;const sel=[0,0],fila=[1,1];let acab=false,pau=false,elegidos=[],trazo=null,rueda=null,humoYa=false,fant=null,lento=1,gri=[],tG=0;
  const c=el('canvas.lz',{tabindex:0,role:'img','aria-label':T('batalla')}),barra=el('div.mano.tropas'+(duo?'.duo':'')),ord=el('div.ordenes'),info=el('div.obj'+(duo?'.baja':''));
  const zona=el('div.zona',{},c,info,ord);caja.append(zona,barra);const Z=lienzo(c);o.largo=lim(Z.w*1.15,440,1000);o.auto=!duo&&G.aj.autobatalla;j=new BatallaJuego(o);
  if(o.trato==='b')j.en[0]=10;if(o.trato==='c')j.pide=Math.max(2,j.pide-1);
  let m3=null;const en3=()=>{if(!Papel.activa()){if(m3){m3=null;Papel.cv&&Papel.cv.remove()}return null}if(!m3){m3=maquetaBatalla(zona,o,j);encuadra()}return m3};
  const encuadra=()=>{const a=Z.w/Math.max(1,Z.h),q=m3.meta;q.dis=Math.max(duo?21:20,10.1/(Math.tan(.31)*a)*(a<1&&!duo?.8:1));q.yaw=duo?0:a<1?.62:.16;q.pit=a<1?.62:.5;q.z=a<1?.2:-.5;Object.assign(m3.cam,q,G.aj.calma?{}:{dis:q.dis*1.5,pit:1.1})};
  const cam=()=>({esc:Z.w/j.L,hz:Z.h*.42,y:f=>Z.h*(.6+f*.155),s:f=>Math.min(Z.h*.125,Z.w*.135)*(.86+f*.14)});
  /** Un punto del campo en la pantalla: [x, y, alto de un soldado]. Y al revés. */
  const pos=(x,f,y=0)=>{if(m3){const X=m3.xw(x),zz=m3.zf(f),p=m3.ver(X,m3.piso(X,zz)+y*2,zz);return[p[0],p[1],p[2]*2]}const K=cam(),s=K.s(f);return[x*K.esc,K.y(f)-y*s,s]};
  const suelo=(x,y)=>{if(m3){const [X,z]=m3.toca(x,y);return{x:lim((X/m3.AN+.5)*j.L,0,j.L),f:lim(z/2.7+1,0,2)}}const K=cam();return{x:lim(x/K.esc,0,j.L),f:lim((y+14-Z.h*.6)/(Z.h*.155),0,2)}};
  const lados=duo?[0,1]:[0],bts=lados.map(b=>E.tr.map((n,i)=>el('button.carta.tropa',{'aria-label':(duo?L(b?'Orilla alta|High bank':'Orilla baja|Low bank')+' · ':'')+L(n)+' · '+CLASES[i].k,onclick:()=>{sel[b]=i;echa(b,fila[b])}},(()=>{const q=el('canvas',{width:96,height:84}),g=q.getContext('2d');g.lineJoin='round';soldado(g,b?50:46,76,i===2?46:52,b?-1:1,i,o.ep,polo(b?0:1),1,0,false,(i+b)%3);return q})(),duo?null:el('b',{},L(n)),el('small',{},CLASES[i].k))));if(duo)barra.append(...bts.map((l,b)=>el('div.lado',{css:'--c:'+polo(b?0:1)},...l)));else barra.append(...bts[0]);
  const echa=(b,f,x)=>{f=Math.round(f);fila[b]=f;if(!j.poner(b,sel[b],f)){sfx('no');return false}if(x!=null)j.u[j.u.length-1].o={x:b?Math.max(x,j.L*.42):Math.min(x,j.L*.58),f,ya:false};sfx('paso');return true},salva=(h,b)=>{if(j.rescatar(h,b)){sfx('rescate');vibra(20)}else sfx('no')};
  const orden=(b,v)=>{if(b)j.ordenE=v;else j.orden=v?1:0;if(!v)j.soltar(b);sfx('toque');pin()};
  const mandar=(us,x,f)=>{us=us.filter(u=>j.u.includes(u));if(!us.length)return;j.mandar(us,x,f);elegidos=[];sfx('paso');vibra(8);G.vistoA.trazo=1};
  const humea=(x,f)=>{humoYa=false;if(j.humo(0,x,f)){sfx('golpe');vibra(15)}else sfx('no');pin()};
  const grupo=u=>j.u.filter(v=>v.b===u.b&&Math.abs(v.x-u.x)<62&&Math.abs(v.f-u.f)<.6);
  const bO=lados.map(b=>el('button.chip',{onclick:()=>orden(b,!(b?j.ordenE:j.orden))})),bH=el('button.chip',{onclick:()=>{humoYa=!humoYa;sfx('toque');pin()}}),bP=lados.map(b=>el('button.chip.parla',{onclick:()=>{if(!j.puedeParlar(b)){info.textContent=T(duo?'treguaD':'parlaD');inf=4;return}if(duo){j.mano[b]=!j.mano[b];sfx(j.mano[b]?'palabra':'toque')}else mesa()}}));if(duo){ord.remove();[...barra.children].forEach((l,b)=>l.prepend(bO[b],bP[b]))}else ord.append(bO[0],bH,bP[0]);
  const pin=()=>{lados.forEach(b=>bO[b].textContent=(b?j.ordenE:j.orden)?'⛨ '+T('cubrirse'):(b?'◀ ':'▶ ')+T('avanzar'));bH.textContent='☁ '+T('humo')+' · 3';bH.classList.toggle('lista',humoYa)};pin();const cli=o.clima&&o.clima!=='claro'?o.clima:null;let inf=duo||cli||o.nivel<=4||o.trato?8:0;const ult=['',''];if(inf)info.textContent=[o.trato==='a'?T('trato_a'):o.trato==='b'?T('trato_b'):o.trato==='c'?T('trato_c'):'',cli?climaT(cli)+': '+climaTD(cli):'',duo?T('treguaD'):o.nivel<=4?T('parlaD'):''].filter(Boolean).join(' · ');
  /** La mesa: lo que hiciste en el campo decide cuál palabra sirve. */
  const mesa=()=>{pau=true;const suyos=j.resc[1],mu=j.muertos,q=j.an[1]/(o.animo1||100),op=[['a',T('mesa_a'),suyos>=2],['b',T('mesa_b'),q<.45],['c',T('mesa_c'),mu[0]>=mu[1]||mu[0]+mu[1]<=5]];
    const caj=el('div.mesa',{role:'dialog','aria-label':T('mesa')},el('h2',{},T('mesa')),el('p',{},T('mesaD',suyos,mu[0],mu[1])+' '+(q<.45?T('mesaQ'):T('mesaF'))),...op.map(([k,t,ok])=>el('button.op',{onclick:()=>{caj.remove();pau=false;if(ok){G.trato=k;if(k==='a')j.an[0]=Math.min(110,j.an[0]+18);G.stats.mesas=(G.stats.mesas||0)+1;info.textContent=T('mesaSi');inf=3;sfx('gana');j.parlamentar()}else{j.pide++;j.an[0]-=6;info.textContent=T('mesaNo');inf=6;sfx('pierde')}c.focus({preventScroll:true})}},el('b',{},t))),el('button.chip.cerrar',{onclick:()=>{caj.remove();pau=false;c.focus({preventScroll:true})}},T('volver')));zona.append(caj);caj.querySelector('.op').focus();sfx('palabra')};
  // ---- El trazo: arrastra desde tu gente para mandarla; mantén el dedo para abrir la rueda ----
  const cerca=(x,y,l,r,al=.6)=>{let m=null,d0=r;for(const q of l){const p=pos(q.x,q.f,al),d=Math.hypot(p[0]-x,p[1]-y);if(d<d0){d0=d;m=q}}return m};
  const RU=[['▶',()=>T('avanzar'),()=>orden(0,false)],['☁',()=>T('humo'),r=>humea(r.x,r.f)],['⛨',()=>T('cubrirse'),()=>orden(0,true)],['⚑',()=>T('reunir'),r=>mandar(j.u.filter(u=>u.b===0),r.x,r.f)]];
  const abreRueda=(x,y)=>{if(duo||o.auto)return false;const s=suelo(x,y),w=Z.w,h=Z.h,X=lim(x,92,w-92),Y=lim(y,92,h-92);const d=el('div.rueda',{css:`left:${X}px;top:${Y}px`},...RU.map((r,i)=>el('span',{css:`--a:${i}`},el('i',{},r[0]),r[1]())));zona.append(d);rueda={d,X,Y,...s,i:-1};vibra(12);sfx('toque');return true};
  gestos(c,()=>m3,{
    baja(x,y){if(o.auto||duo||humoYa)return false;if(cerca(x,y,j.her,30))return false;const u=cerca(x,y,j.u.filter(u=>u.b===0),34);if(!u)return false;trazo={us:grupo(u),u,x,y,p:[[x,y]],va:false};return true},
    mueve(x,y){if(rueda){const dx=x-rueda.X,dy=y-rueda.Y;rueda.i=Math.hypot(dx,dy)<26?-1:Math.abs(dy)>Math.abs(dx)?(dy<0?0:2):dx>0?1:3;[...rueda.d.children].forEach((s,i)=>s.classList.toggle('si',i===rueda.i));return}
      if(!trazo)return;if(!trazo.va&&Math.hypot(x-trazo.x,y-trazo.y)>12){trazo.va=true;lento=.3}const q=trazo.p[trazo.p.length-1];if(Math.hypot(q[0]-x,q[1]-y)>6)trazo.p.push([x,y])},
    suelta(x,y){lento=1;if(rueda){const r=rueda;rueda=null;r.d.remove();if(r.i>=0)RU[r.i][2](r);return}const q=trazo;trazo=null;if(!q)return;if(q.va){const s=suelo(x,y);mandar(q.us,s.x,s.f)}else{const ya=elegidos.includes(q.u);elegidos=ya?[]:q.us;sfx('toque')}},
    anula(){lento=1;trazo=null;if(rueda){rueda.d.remove();rueda=null}},
    manten(x,y){return abreRueda(x,y)},
    toca(x,y){const L0=duo&&x>Z.w/2?1:0,s=suelo(x,y);if(humoYa){humea(s.x,s.f);return}const h=cerca(x,y,j.her,36);if(h){salva(h,L0);return}if(elegidos.length){mandar(elegidos,s.x,s.f);return}echa(L0,s.f)},
    pasa(){}});
  lados.forEach(b=>bts[b].forEach((x,i)=>cartaAlMundo(x,c,{puede:()=>!o.auto&&!pau,pasa:(X,Y)=>{sel[b]=i;const s=suelo(X,Y);fant={b,x:s.x,f:Math.round(s.f),t:i};fila[b]=fant.f;if(!duo)lento=.45},suelta:(X,Y)=>{lento=1;fant=null;const s=suelo(X,Y);if(echa(b,s.f,s.x))G.vistoA.trazo=1},anula:()=>{lento=1;fant=null}})));
  // ---- Teclado y mando: las mismas órdenes ----
  const mueve=(b,d)=>fila[b]=lim(fila[b]+d,0,2),socorro=b=>{const h=j.her.find(h=>h.b!==b&&j.sal[b][1-b]<1)||j.her[0];if(h)salva(h,b)};
  const frente=()=>{const l=j.u.filter(u=>u.b===0&&Math.abs(u.f-fila[0])<.5);return l.length?Math.max(...l.map(u=>u.x)):j.L*.3};
  const ACC={t1:()=>{sel[0]=0;echa(0,fila[0])},t2:()=>{sel[0]=1;echa(0,fila[0])},t3:()=>{sel[0]=2;echa(0,fila[0])},t4:()=>{sel[0]=3;echa(0,fila[0])},sube:()=>mueve(0,-1),baja:()=>mueve(0,1),orden:()=>bO[0].click(),socorre:()=>socorro(0),habla:()=>bP[0].click(),humo:()=>humea(frente()+40,fila[0]),reune:()=>mandar(j.u.filter(u=>u.b===0),frente(),fila[0]),
    giraI:()=>{if(m3)m3.meta.yaw-=.22},giraD:()=>{if(m3)m3.meta.yaw+=.22},acerca:()=>{if(m3)m3.meta.dis*=.86},aleja:()=>{if(m3)m3.meta.dis*=1.16},
    u1:()=>{sel[1]=0;echa(1,fila[1])},u2:()=>{sel[1]=1;echa(1,fila[1])},u3:()=>{sel[1]=2;echa(1,fila[1])},u4:()=>{sel[1]=3;echa(1,fila[1])},sube2:()=>mueve(1,-1),baja2:()=>mueve(1,1),orden2:()=>bO[1].click(),socorre2:()=>socorro(1),habla2:()=>bP[1].click()};
  Mando.pon(c,duo?'duo':'batalla',a=>{if(pau||acab)return;if(ACC[a])ACC[a]()},(dx,dy)=>{if(m3){m3.meta.yaw+=dx*.035;m3.meta.pit+=dy*.025}});c.focus({preventScroll:true});
  const gotas=Array.from({length:90},()=>[Math.random(),Math.random(),.5+Math.random()*.5]);
  /** El clima se dibuja encima de todo, en tinta, igual con luz o sin ella. */
  const pintaClima=(g,w,h,t)=>{if(!cli)return;const q=G.aj.calma?0:t;g.save();
    if(cli==='lluvia'){g.strokeStyle='rgba(225,238,248,.5)';g.lineWidth=1.3;g.beginPath();for(const [a,b,k] of gotas){const y=(b+q*1.5*k)%1*h*1.1,x=(a*1.2-(y/h)*.12)*w,l=h*.035*k;g.moveTo(x,y);g.lineTo(x-l*.22,y+l)}g.stroke();g.fillStyle='rgba(20,30,48,.16)';g.fillRect(0,0,w,h)}
    else if(cli==='nieve'){g.fillStyle='rgba(255,255,255,.85)';for(const [a,b,k] of gotas){const y=(b+q*.12*k)%1*h,x=((a+Math.sin(q*.5+a*30)*.02+1)%1)*w;g.beginPath();g.arc(x,y,1+k*2,0,TAU);g.fill()}g.fillStyle='rgba(235,242,250,.13)';g.fillRect(0,h*.49,w,h)}
    else if(cli==='niebla'){for(let i=0;i<4;i++){const y=h*(.44+i*.13),x=((i*.37+q*.012*(i%2?1:-1))%1+1)%1*w,G_=g.createRadialGradient(x,0,0,x,0,w*.75);G_.addColorStop(0,'rgba(226,230,232,.5)');G_.addColorStop(1,'rgba(226,230,232,.12)');g.save();g.translate(0,y);g.scale(1,.12);g.fillStyle=G_;g.fillRect(-w,-w,w*3,w*2);g.restore()}}
    else{g.strokeStyle='rgba(255,250,235,.42)';g.lineWidth=1.6;g.beginPath();for(const [a,b,k] of gotas.slice(0,34)){const x=((a+q*.55*k)%1.2-.1)*w,y=b*h,l=w*.09*k;g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y-5,x+l,y+Math.sin(b*40)*4)}g.stroke()}
    g.restore()};
  let fondo=null;const hacerFondo=()=>{fondo=document.createElement('canvas');fondo.width=Z.w*Z.dpr;fondo.height=Z.h*Z.dpr;const g=fondo.getContext('2d');g.scale(Z.dpr,Z.dpr);campo(g)};
  const campo=(g,luz)=>{const w=Z.w,h=Z.h,K=cam(),R=azar(o.s||3);if(!luz)for(let i=0;i<5;i++){g.fillStyle=mezcla(E.cielo[1],E.cielo[0],i/4);g.fillRect(0,h*.5*i/5,w,h*.11)}
      if(!luz){g.globalAlpha=.5;disco(g,w*.7,h*.2,h*.2,trama(g,E.sol,7,1.7));g.globalAlpha=1;disco(g,w*.7,h*.2,h*.11,E.sol)}
      if(luz){capa(g,.82,'monte');const p=[-9,h*.5];for(let i=0;i<=14;i++)p.push(w*i/14,h*(.44-.09*Math.abs(Math.sin(i*1.9+o.ep))-.03*(i%2)));p.push(w+9,h*.5);poli(g,p,mezcla(E.lej,E.cielo[0],.4))}capa(g,.6,'casa');
      let x=-20;while(x<w){const e=h*(.1+R()*.1);if(R()<.6)edificio(g,x,h*.5,e,e*1.1,[0,2,3,4][Math.floor(R()*4)],o.ep,{s:x|0,techo:mezcla(E.techo,E.lej,.6),muro:mezcla(E.muro,E.lej,.6)});x+=e*(1.1+R()*1.3)}
      capa(g,.55,'suelo');g.fillStyle=E.lej;g.fillRect(0,h*.49,w,h);capa(g,.36,'suelo');g.fillStyle=mezcla(E.lej,E.sue,.6);g.fillRect(0,h*.62,w,h);capa(g,.24,'suelo');g.fillStyle=E.sue;g.fillRect(0,h*.78,w,h);g.fillStyle=trama(g,oscuro(E.sue,.55),8,1.8);g.fillRect(0,h*.82,w,h);
      for(let f=0;f<3;f++)for(const tx of j.tr[f]){capa(g,.34-f*.07,'casa');const X=tx*K.esc,Y=K.y(f),s=K.s(f);if(o.ep===5||o.ep===6||o.ep===7){for(let i=-2;i<3;i++){g.beginPath();g.ellipse(X+i*s*.2,Y-s*.02-(i%2?s*.12:0),s*.15,s*.1,0,0,TAU);g.fillStyle='#b9a77a';g.fill();g.strokeStyle=E.tin;g.lineWidth=1.2;g.stroke()}}else if(o.ep<3)poli(g,[X-s*.4,Y+s*.06,X-s*.3,Y-s*.2,X-s*.02,Y-s*.32,X+s*.3,Y-s*.18,X+s*.42,Y+s*.06],mezcla(E.muro,E.sue,.5),E.tin,1.5);else{poli(g,[X-s*.42,Y+s*.05,X-s*.36,Y-s*.3,X+s*.34,Y-s*.26,X+s*.42,Y+s*.05],mezcla(E.muro,E.sue,.35),E.tin,1.5)}}};
  /** Lo que pasó en las reglas se vuelve humo, flores, camilleros y gritos. */
  const GR=T('gritos').split('/');const sucesos=()=>{for(const e of j.ev){if(m3){const X=m3.xw(e.x),z=m3.zf(e.f);if(e.k==='boom'){m3.sac=.35;for(let i=0;i<4;i++)m3.hu.push({x:X+(Math.random()-.5)*1.2,z:z+(Math.random()-.5)*.8,y:.2,v:1+Math.random(),s:.9+Math.random(),t:1.5,T:1.5,i:i%4,o:i<2?[.35,.3,.28]:[.8,.74,.66]});m3.hu.push({x:X,z,y:.1,v:.2,s:1.5,t:.4,T:.4,fu:1})}else if(e.k==='muere'){m3.flo.push([X,z]);if(m3.flo.length>40)m3.flo.shift()}else if(e.k==='salva')m3.cam3.push({x:X,z,b:e.b,de:e.de,t:0})}
      if(e.k==='salva')gri.push({x:e.x,f:e.f,t:1.6,s:T('gracias'),b:e.de});else if(e.k==='boom'&&Math.random()<.3)gri.push({x:e.x,f:e.f,t:.8,s:uno(['BUM','PAM','CRAC']),b:-1})}j.ev=[];
    if((tG+=1)>150&&j.her.length){tG=0;const h=uno(j.her);gri.push({x:h.x,f:h.f,t:2,s:uno(GR),b:h.b,h})}};
  const escena3=(dt,t)=>{const m=m3,cr=j.cr;m.mover(dt);m.cra=cr.map(q=>[m.xw(q.x),m.zf(q.f),.95,.42]);m.fil=duo?[m.zf(fila[0]),1.05,m.zf(fila[1]),2]:[m.zf(fila[0]),1.05,0,G.vistoA.trazo&&!fant?0:1];if(duo){m.filC=rgb01(polo(1));m.filD=rgb01(polo(0))}
    const S=4.13,P=(X,z)=>m.piso(X,z);if(m.sac>0&&!G.aj.calma){m.sac-=dt;m.cam.x+=(Math.random()-.5)*m.sac*.5;m.cam.y+=(Math.random()-.5)*m.sac*.4}
    for(const a of m.arb)m.pon(a[0],P(a[0],a[1])-.03,a[1],a[2],a[2],CAS[a[3]],{rot:G.aj.calma?0:Math.sin(t*(cli==='viento'?4:1.2)+a[0])*(cli==='viento'?.07:.02)});for(const q of m.flo)m.pon(q[0],P(...q)-.02,q[1],1.5,1.5,CAS.flor);
    for(const b of [0,1]){const X=(b?1:-1)*(m.AN/2+.7);m.pon(X,P(X,-3.6),-3.6,2.6,2.6,[14+b,2],{esp:!!b})}
    for(let i=0;i<4;i++){const q=((t*.6+i*7.3)%34)-17;m.pon(q,5.6+i*.5+Math.sin(t+i)*.3,-6+i*1.3,.9,.9,CAS[(t*5+i|0)%2?'ave0':'ave1'])}
    for(const h of j.her){const X=m.xw(h.x),z=m.zf(h.f);m.pon(X,P(X,z)+.3,z,S*.8,S*.8,[8,h.b*4],{esp:!!h.b,rot:h.b?-1.4:1.4})}
    for(const u of j.u){const X=m.xw(u.x),z=m.zf(u.f)+((u.id*37)%5-2)*.07,k=u.g>.55?9:u.mv?(u.a/TAU*8|0)%8:8,d=u.mira||u.dr,es=(u.b&&u.t===0?1.04:1)*(u.t===2?1.08:1);m.pon(X,P(X,z)-.3*es,z,S*es,S*es,[k,u.b*4+u.t],{esp:d<0,fl:elegidos.includes(u)?.18+.12*Math.sin(t*7):0})}
    // camilleros: arrastran al herido a su orilla y queda el rastro
    m.cam3=m.cam3.filter(q=>{q.t+=dt*(pau?0:1);const d=q.b?1:-1;q.x+=d*dt*(pau?0:2.2);const y=P(q.x,q.z);m.pon(q.x,y-.3,q.z,S,S,[(q.t*9|0)%8,q.b*4],{esp:d<0});m.pon(q.x-d*1.15,y+.22,q.z,S*.75,S*.75,[8,q.de*4],{esp:d>0,rot:d>0?1.45:-1.45});m.pon(q.x,y+2.3,q.z,.95,.95,CAS.cruz,{luz:.6});if(!m.ras.length||Math.hypot(m.ras[m.ras.length-1][0]-q.x,m.ras[m.ras.length-1][1]-q.z)>.35){m.ras.push([q.x-d*1.6,q.z+.05,30]);if(m.ras.length>90)m.ras.shift()}return Math.abs(q.x)<m.AN/2+1.6});
    for(const h of j.hu)for(let i=0;i<9;i++){const a=i*2.4,r=.35+i*.17,v=lim(h.t*1.2,0,1)*lim((5.5-h.t)*2.5,0,1),X=m.xw(h.x)+Math.cos(a+t*.1)*r*1.1,z=m.zf(h.f)+Math.sin(a+t*.1)*r*.8;m.pon(X,P(X,z)-.35+Math.sin(t*.8+i)*.12,z,2.5*v,2.2*v,[10+i%4,2],{hum:1,al:.93})}
    m.hu=m.hu.filter(q=>{q.t-=pau?0:dt;const k=1-q.t/q.T;if(q.fu)m.pon(q.x,P(q.x,q.z)-.1,q.z,q.s*1.6,q.s*1.6,CAS[k<.5?'fuego0':'fuego1'],{luz:1});else m.pon(q.x,P(q.x,q.z)+q.y+k*q.v*1.6-.3,q.z,q.s*(1+k*1.3),q.s*(1+k),[10+q.i,2],{hum:1,al:(1-k)*.9,col:q.o});return q.t>0});
    if(o.ep>=5&&o.ep!==9){for(const [i,x] of [[0,-7.7],[1,7.2]])m.pon(x,P(x,-5.2)-.05,-5.2,1.1,1.1,CAS[(t*6+i|0)%2?'fuego0':'fuego1'],{luz:1})}
    if(fant){const X=m.xw(fant.x),z=m.zf(fant.f);m.pon(X,P(X,z)-.3,z,S,S,[8,fant.b*4+fant.t],{esp:!!fant.b,hum:1,al:.6})}
    return m.pintar(Z.w,Z.h,t,dt)};
  Bucle.poner((dt,t)=>{Z.medir();const g=Z.g,w=Z.w,h=Z.h,K=cam();if(en3()&&Z.nuevo){Z.nuevo=false;if(m3.tam&&Math.abs(m3.tam-w/h)>.15)encuadra();m3.tam=w/h}const v=G.aj.ritmo*(o.auto?1.8:1)*lento;if(!pau&&!document.querySelector('.velo'))for(let i=0;i<(v>1?2:1);i++)j.paso(dt*v/(v>1?2:1));
    let tres=false;if(m3)tres=escena3(dt,t);if(m3&&!tres&&!Papel.ok){m3=null;Papel.cv.remove();Z.nuevo=true}sucesos();
    let lz=false;if(tres){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(Z.dpr,0,0,Z.dpr,0,0)}
    else{lz=Luz.pinta(g,w,h,{ep:o.ep,t,hz:.49,cx:.6,clave:'batalla'+(o.s||3)+o.nivel,cada:9e9,fps:30,quieto:G.aj.calma,entra:true,sat:cli?.85:0,dib:q=>campo(q,1)});if(!lz&&(Z.nuevo||!fondo)){Z.nuevo=false;hacerFondo()}
      if(!lz){g.setTransform(1,0,0,1,0,0);g.drawImage(fondo,0,0);g.setTransform(Z.dpr,0,0,Z.dpr,0,0)}const sombra=(X,y,s)=>{if(!lz)return;const S=Luz.sol,q=S.el>-.04?S.sol[0]:S.luna[0],in_=lim((X/w-q)*1.6,-1.1,1.1);g.save();g.transform(1,0,-in_,.26,X,y);const G_=g.createLinearGradient(0,-s,0,0);G_.addColorStop(0,'rgba(8,6,14,0)');G_.addColorStop(1,'rgba(8,6,14,.5)');g.fillStyle=G_;g.beginPath();g.ellipse(0,-s*.42,s*.24,s*.6,0,0,TAU);g.fill();g.restore()};
      g.globalAlpha=duo?.2:.13;for(const b of lados){g.fillStyle=duo?polo(b?0:1):'#fff';g.fillRect(duo&&b?w/2:0,K.y(fila[b])-K.s(fila[b])*.5,duo?w/2:w,K.s(fila[b])*.62)}g.globalAlpha=1;
      for(const q of j.cr){const p=pos(q.x,q.f);g.globalAlpha=.6;g.fillStyle='#0c0a10';g.beginPath();g.ellipse(p[0],p[1],p[2]*.34,p[2]*.09,0,0,TAU);g.fill();g.globalAlpha=1}
      for(let f=0;f<3;f++){const y0=K.y(f),s=K.s(f);
        for(const q of j.her)if(q.f===f||Math.round(q.f)===f){const X=q.x*K.esc;g.save();g.translate(X,K.y(q.f));g.rotate(q.b?-1.45:1.45);soldado(g,0,s*.1,s*.7,q.b?-1:1,0,o.ep,polo(q.b?0:1),1,0,false,q.id);g.restore()}
        for(const u of j.u)if(Math.round(u.f)===f){const X=u.x*K.esc,y=K.y(u.f);sombra(X,y+s*.02,s);soldado(g,X,y,s,u.mira||u.dr,u.t,o.ep,polo(u.b?0:1),u.a,u.g,u.mv,u.id)}}
      for(const q of j.hu){const p=pos(q.x,q.f,.4),k=lim(q.t,0,1);for(let i=0;i<7;i++)disco(g,p[0]+Math.cos(i*2.4+t*.2)*p[2]*.6,p[1]+Math.sin(i*2.4)*p[2]*.3,p[2]*.42*k,i%2?'#f5f0ea':'#d8d2ce')}
      if(fant){const p=pos(fant.x,fant.f);g.globalAlpha=.6;soldado(g,p[0],p[1],p[2],fant.b?-1:1,fant.t,o.ep,polo(fant.b?0:1),1,0,false);g.globalAlpha=1}}
    // encima del mundo: rastros, órdenes, heridos y vidas
    if(tres)for(const q of m3.ras){q[2]-=dt;const p=m3.ver(q[0],m3.piso(q[0],q[1])+.05,q[1]);g.globalAlpha=lim(q[2]/20,0,.55);g.fillStyle='#8c1f2a';g.beginPath();g.ellipse(p[0],p[1],p[2]*.13,p[2]*.055,0,0,TAU);g.fill()}g.globalAlpha=1;
    for(const u of j.u)if(u.b===0&&u.o&&!u.o.ya){const a=pos(u.x,u.f),b=pos(u.o.x,u.o.f);g.setLineDash([3,6]);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();g.setLineDash([])}
    for(const u of elegidos){if(!j.u.includes(u))continue;const p=pos(u.x,u.f);g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.ellipse(p[0],p[1],p[2]*.36,p[2]*.13,0,0,TAU);g.stroke()}elegidos=elegidos.filter(u=>j.u.includes(u));
    for(const q of j.her){const p=pos(q.x,q.f,.72),s=lim(p[2],34,70);g.strokeStyle='rgba(12,10,16,.65)';g.lineWidth=6;g.beginPath();g.arc(p[0],p[1],s*.2,0,TAU);g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],s*.2,-Math.PI/2,-Math.PI/2+TAU*q.t/j.cl.h);g.stroke();g.fillStyle='#fff';g.fillRect(p[0]-s*.03,p[1]-s*.11,s*.06,s*.22);g.fillRect(p[0]-s*.11,p[1]-s*.03,s*.22,s*.06)}
    for(const u of j.u)if(u.v<u.m){const p=pos(u.x,u.f,1.32),s=p[2];g.fillStyle='#0c0a10';g.fillRect(p[0]-s*.24,p[1],s*.48,4);g.fillStyle=polo(u.b?0:1);g.fillRect(p[0]-s*.24,p[1],s*.48*u.v/u.m,4)}
    for(const q of j.tiros){const a=pos(q.x,q.f,.7),b=pos(q.x2,q.f2,.6);if(q.k===3){const p=1-q.t/.5,X=mez(a[0],b[0],p),Y=mez(a[1],b[1],p)-Math.sin(p*Math.PI)*h*.2;if(p<.75)disco(g,X,Y,4,'#0c0a10');else if(!tres){disco(g,b[0],b[1]+10,(p-.7)*w*.09,E.ac);disco(g,b[0],b[1]+10,(p-.75)*w*.06,'#fff')}}else if(q.k===4){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}else if(q.k===1){g.strokeStyle=o.ep>2&&o.ep!==8?'#fff6c0':'#0c0a10';g.lineWidth=1.8;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();if(o.ep>2&&o.ep!==8)disco(g,a[0]+(b[0]>a[0]?1:-1)*a[2]*.4,a[1],a[2]*.07,'#fff')}else{const R=a[2]*.13;for(let i=0;i<5;i++){const A=i*TAU/5+q.x;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(b[0]+Math.cos(A)*R*.5,b[1]+Math.sin(A)*R*.5);g.lineTo(b[0]+Math.cos(A)*R*1.5,b[1]+Math.sin(A)*R*1.5);g.stroke()}}}
    if(!(tres&&cli==='niebla'))pintaClima(g,w,h,t);
    gri=gri.filter(q=>{q.t-=dt;if(q.h&&!j.her.includes(q.h))return false;const p=pos(q.x,q.f,q.b<0?1.4:1.25);letrero(g,lim(p[0],50,w-50),Math.max(60,p[1]),q.s,q.b,q.t,lim(p[2]*.32,14,q.b<0?30:20));return q.t>0});
    if(trazo&&trazo.va){flecha(g,trazo.p,polo(1),6);const s=suelo(...trazo.p[trazo.p.length-1]);const p=pos(s.x,s.f);g.strokeStyle='#fff';g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.ellipse(p[0],p[1],p[2]*.6,p[2]*.24,0,0,TAU);g.stroke();g.setLineDash([])}
    // la primera vez, una mano dibuja el trazo
    if(!duo&&!o.auto&&!G.vistoA.trazo&&!trazo&&!pau){const u=j.u.find(u=>u.b===0&&u.x>30);if(u){const k=(t*.55)%1.35,q=Math.min(1,k),a=pos(u.x,u.f,.5),b=pos(Math.min(j.L*.55,u.x+150),u.f<1?1.4:.4),p=[];for(let i=0;i<=12*q;i++){const f=i/12;p.push([mez(a[0],b[0],f),mez(a[1],b[1],f)-Math.sin(f*Math.PI)*22])}g.globalAlpha=.8;flecha(g,p,'#fff',4);if(p.length){const z=p[p.length-1];disco(g,z[0],z[1]+4,15,'#0c0a10');disco(g,z[0],z[1]+4,12,'#ffd23c')}g.globalAlpha=1}}
    // ánimos y energía
    const bw=w*.4;for(const b of [0,1]){const X=b?w-12-bw:12,m=b?(o.animo1||100):100,k=lim(j.an[b]/m,0,1);g.fillStyle='#0c0a10';g.fillRect(X-2,12,bw+4,16);g.fillStyle=polo(b?0:1);g.fillRect(b?X+bw*(1-k):X,14,bw*k,12)}
    for(const b of lados){const A=duo?w/2-18:w-24,X=b?w-12-A:12;g.fillStyle='#0c0a10';g.fillRect(X,h-14,A,8);g.fillStyle=duo?claro(polo(b?0:1),.45):'#fff';const l=(A-2)*j.en[b]/12;g.fillRect(b?X+A-1-l:X+1,h-13,l,6);g.fillStyle='#0c0a10';for(let i=1;i<12;i++)g.fillRect(X+A*i/12,h-14,1.5,8);
      bts[b].forEach((x,i)=>x.classList.toggle('no',j.en[b]<CLASES[i].k));const n=j.sal[b][0]+j.sal[b][1],pt=duo&&j.puedeParlar(b)?(j.mano[b]?'✓ ':'')+T('tregua'):T(duo?'tregua':'parlamentar')+' '+Math.min(j.pide,n)+'/'+j.pide;if(pt!==ult[b]){ult[b]=pt;bP[b].textContent=pt}bP[b].classList.toggle('lista',j.puedeParlar(b));if(duo)bP[b].classList.toggle('dada',j.mano[b])}bH.classList.toggle('no',j.en[0]<3);
    if(duo&&(j.mano[0]!==j.mano[1])){const b=j.mano[0]?0:1;info.textContent=T('ofrece',L(b?'Orilla alta|High bank':'Orilla baja|Low bank'));inf=.4}if(inf>0&&(inf-=dt)<=0)info.textContent='';
    if(j.fin&&!acab&&duo){acab=true;G.stats.rescates+=j.sal.flat().reduce((a,b)=>a+b,0);G.stats.muertes+=j.muertos[0]+j.muertos[1];sfx(j.fin==='parla'?'gana':'golpe');setTimeout(()=>fin({como:j.fin,gana:j.fin==='parla'?2:j.fin==='fuerza'?0:1,resc:j.sal.map(q=>q[0]+q[1]),muertos:j.muertos}),900)}
    if(j.fin&&!acab){acab=true;const gana=j.fin!=='pierde';G.stats.rescates+=j.resc[0]+j.resc[1];G.stats.muertes+=j.muertos[0]+j.muertos[1];if(j.fin==='parla')G.stats.parlamentos++;sfx(gana?'gana':'pierde');setTimeout(()=>fin({gana,como:j.fin,resc:j.resc[0]+j.resc[1],estrellas:gana?1+(j.fin==='parla')+(j.an[0]>50):0}),900)}
  });
  return{pausa:v=>pau=v,juego:()=>j,maq:()=>m3};
}
