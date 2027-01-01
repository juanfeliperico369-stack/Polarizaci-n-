// ---------- La ciudad de dos orillas: Obra (campaña) y La Capital (crece sola, también en modo barra) ----------
// Edificios: 0 casa · 1 campo · 2 taller · 3 casa del saber · 4 cuartel · 5 puente. Si una orilla crece más que la otra, sube la polarización y todo rinde menos.
const REC=['oro','pan','saber','fza'];
const BASE=[{oro:.5,pan:-.18},{pan:.9},{oro:1.15,pan:-.1},{saber:.7,oro:-.1},{fza:.6,oro:-.15},{}],COSTO=[[14,10],[10,4],[26,14],[34,18],[30,24],[50,30]];
const ciudadNueva=(ep,o={})=>({ep,v:0,ed:[[1,1,0,0,0,0],[1,1,0,0,0,0]],p:0,r:{oro:40,pan:40,saber:0,fza:0,...o},t:0});
const Ciudad={
  suma(c,l){return c.ed[l].slice(0,5).reduce((a,b)=>a+b,0)},total(c){return this.suma(c,0)+this.suma(c,1)+c.p},
  pol(c){const a=this.suma(c,0),b=this.suma(c,1);return Math.round(lim(Math.abs(a-b)/Math.max(3,a+b)*220-c.p*4,0,100))},
  costo(c,l,i){const n=i===5?c.p:c.ed[l][i],k=Math.pow(1.36,n);return[Math.round(COSTO[i][0]*k),Math.round(COSTO[i][1]*k)]},
  rinde(c){const s={oro:0,pan:0,saber:0,fza:0};for(const l of [0,1])for(let i=0;i<5;i++){const n=c.ed[l][i];if(n)for(const k in BASE[i])s[k]+=BASE[i][k]*(BASE[i][k]>0?Math.pow(n,1.12):n)}
    const f=(1-this.pol(c)*.006)*(1+c.p*.07)*(1+c.v*.25);for(const k in s)if(s[k]>0)s[k]*=f;if(c.r.pan<=0&&s.pan<0){s.oro*=.5;s.saber*=.5}return s},
  paso(c,dt){const s=this.rinde(c);for(const k of REC)c.r[k]=Math.max(0,c.r[k]+s[k]*dt);c.t+=dt},
  mejorar(c,l,i){const [o,p]=this.costo(c,l,i);if(c.r.oro<o||c.r.pan<p)return false;c.r.oro-=o;c.r.pan-=p;if(i===5)c.p++;else c.ed[l][i]++;return true},
  /** Lo que creció mientras no estabas: hasta 12 horas, a la mitad del ritmo. */
  ausencia(c,seg){seg=Math.min(seg,43200);const a={...c.r},n=60;for(let i=0;i<n;i++)this.paso(c,seg*.5/n);const d={};for(const k of REC)d[k]=Math.round(c.r[k]-a[k]);return d},
  metaEpoca(c){return Math.round(400*Math.pow(1.9,c.ep)*(1+c.v))}
};
/** Vista panorámica de la ciudad. compacta: la tira del modo barra. */
function dibujarCiudad(g,w,h,c,t,o={}){
  const E=EPOCAS[c.ep],cx=w/2,suelo=h*(o.compacta?.86:.8),rio=Math.min(w*.16,h*.75),alto=!o.compacta&&h>w*.62,u=alto?Math.min((w-rio)/2/3.05,h*.3):Math.min((w-rio)/2/5.1,h*(o.compacta?.75:.4)),terr=suelo-u*1.02; // en pantallas altas la ciudad sube a una terraza y todo crece
  const noche=(Math.sin(t*.02)+1)/2*.35;if(!o.luz)for(let i=0;i<5;i++){g.fillStyle=mezcla(mezcla(E.cielo[1],E.cielo[0],i/4),'#0a0a18',noche);g.fillRect(0,suelo*i/5,w,suelo/5+1)}
  const sx=(t*6)%(w*1.3)-w*.15;if(!o.luz){g.globalAlpha=.5;disco(g,sx,h*.26,h*.17,trama(g,E.sol,6,1.4));g.globalAlpha=1;disco(g,sx,h*.26,h*.09,E.sol)}capa(g,.86,'casa');if(c.ep===9){disco(g,cx,h*.2,h*.13,E.tin);disco(g,cx,h*.2,h*.08,E.ac)}
  capa(g,.72,'monte');for(const l of [-1,1]){const p=[cx+l*rio*.3,suelo];for(let i=0;i<8;i++)p.push(cx+l*(rio*.4+i*w*.075),suelo-h*(.12+.12*Math.abs(Math.sin(i*2.1+l*3+c.ep))));p.push(l<0?-9:w+9,suelo);poli(g,p,mezcla(E.lej,E.cielo[0],.25))}
  capa(g,.3,'agua');g.fillStyle=mezcla(E.cielo[1],E.cielo[0],.4);g.fillRect(cx-rio/2,suelo+(o.luz?0:h*.03),rio,h);for(let i=0;i<7;i++){const y=suelo+h*.05+((i*17+t*6)%Math.max(8,h-suelo-4));g.globalAlpha=.5;g.fillStyle=E.sol;g.fillRect(cx-rio*.35+(i*29%60)/60*rio*.6,y,rio*.14,2);g.globalAlpha=1}
  const zonas=[];
  for(const l of [0,1]){const d=l?1:-1,x0=cx+d*rio/2;capa(g,.4,'suelo');if(alto)poli(g,[x0+d*u*.3,terr,l?w+9:-9,terr-u*.1,l?w+9:-9,suelo+4,x0,suelo+4],mezcla(E.sue,E.lej,.45),E.tin,2);capa(g,.27,'suelo');poli(g,[x0,suelo,l?w+9:-9,suelo,l?w+9:-9,h+9,x0-d*rio*.12,h+9],E.sue,E.tin,2);
    (alto?[3,2,0,1,4]:[3,0,2,1,4]).forEach((i,k)=>{const n=c.ed[l][i],e=u*.94,q0=alto?(k<2?k+.75:k-2):k,x=l?x0+u*(.08+q0):x0-u*(.08+q0)-e;const y=alto&&k<2?terr+u*.02:suelo;capa(g,alto&&k<2?.42:.26,'casa');if(n){const f=Math.min(1,.62+n*.05),cop=Math.min(3,1+Math.floor(n/5));for(let q=cop-1;q>=0;q--){const ee=e*f*(1-q*.14);edificio(g,x+(e-ee)/2+(q?(q%2?-1:1)*e*.2:0),y,ee,ee*(i===1?.55:1.2),i,c.ep,{t:q?null:t,s:n+q,techo:i===0?polo(l):E.techo,muro:q?oscuro(E.muro,.25):E.muro})}}
      else if(!o.compacta){g.setLineDash([5,5]);g.strokeStyle=E.sol;g.globalAlpha=.5;g.lineWidth=1.5;g.strokeRect(x+e*.12,y-e*.6,e*.76,e*.6);g.setLineDash([]);g.globalAlpha=1}
      zonas.push({l,i,x,y:y-u*1.3,w:e,h:u*1.3+20})})}
  capa(g,.22,'casa');puenteDib(g,cx-rio/2,cx+rio/2,suelo,Math.min(h*.45,rio*1.1),c.ep,c.p,t);zonas.push({l:0,i:5,x:cx-rio/2,y:suelo-u,w:rio,h:u+30});
  // gente
  capa(g,.16,'piel');  const nn=Math.min(o.compacta?14:22,3+Ciudad.total(c)),gs=Math.max(9,h*(o.compacta?.17:.055));for(let i=0;i<nn;i++){const l=i%2,sp=(5+i%5*3)*(i%3?1:-1),an=(w-rio)/2-20;let q=((i*97+t*sp)%an+an)%an;const x=l?cx+rio/2+10+q:q+8;const y=suelo+h*(o.compacta?.05:.035)+(i%4)*h*.028,b=Math.abs(Math.sin(t*5+i))*1.6;g.fillStyle='#0c0a10';g.fillRect(x-gs*.17,y-gs*.55-b,gs*.34,gs*.6);g.fillStyle=polo(l);g.fillRect(x-gs*.12,y-gs*.5-b,gs*.24,gs*.36);disco(g,x,y-gs*.68-b,gs*.17,'#0c0a10');disco(g,x,y-gs*.68-b,gs*.12,'#d9a07a')}
  return zonas;
}
const recTira=(r,s)=>REC.map(k=>el('span.rec.'+k,{title:T(k)},el('i'),num(Math.floor(r[k])),s?el('small',{},(s[k]>=0?'+':'')+s[k].toFixed(1)):null));
/** La ciudad como maqueta: dos orillas, el río y un puente que se ensancha. */
const LUGE=[[3.6,2.6],[8.6,3],[6.1,-1.9],[3.4,-2.4],[9,-2.2]]; // casa, campo, taller, casa del saber, cuartel
function maquetaCiudad(caja,c){const R=azar(c.ep*7+3),m=new Maqueta(caja,{ep:c.ep,ancho:25,fondo:15,paso:.24,canto:2.2,capas:3,hora:.3,agua:[[-2.4,-7.5,2.4,7.5,-.42]],lim:{x:[-8,8],z:[-3,4],dis:[11,62]},alt:(x,z)=>{const b=Math.abs(x+Math.sin(z*.6)*.35)-1.75;return b<0?-.95:Math.min(.12,b*1.6-.6)+(z<-4.6?Math.min(2.4,(-4.6-z)*.75*(1+.5*Math.sin(x*.8))):0)+.05*Math.sin(x)*Math.sin(z)}});
  m.arb=[];for(let i=0;i<26;i++){const s=R()<.5?-1:1,x=s*(2.8+R()*9),z=i<18?-5.2-R()*1.8:6+R()*1;m.arb.push([x,z,(z>0?1.1:1.8)+R()*.7,R()<.6?10:11])}m.lamina(laminaGente(c.ep));m.fi='';
  m.pone=c=>{const f=JSON.stringify(c.ed)+c.p;if(f===m.fi)return false;const antes=m.fi;m.fi=f;m.casas=[];const E=EPOCAS[c.ep];for(const l of [0,1])LUGE.forEach(([X,z],i)=>{const n=c.ed[l][i],s=l?1:-1;if(!n)return;const cop=Math.min(6,1+Math.floor(n/2)),w=i===1?2.5:1.95+Math.min(.55,n*.05);for(let q=0;q<cop;q++){const a=q*2.4,r=q?1.05+q*.09:0;m.casa(s*X+Math.cos(a)*r*1.05,z+Math.sin(a)*r*.75,w*(q?.62:1),i,c.ep,{alto:i===1?.55:1.05+Math.min(.5,n*.03),techo:i===0?polo(l):null})}});
    const an=.5+Math.min(6,c.p)*.22,k=E.muro;if(c.p){m.bloque(0,.12,.3,4.6,.16,an,k);for(const z of [-1,1])m.bloque(0,.28,.3+z*an/2,4.6,.22,.09,oscuro(k,.2));for(const x of [-1,1])m.bloque(x*1.05,-1,.3,.35,1.15,an*.8,oscuro(k,.25))}else for(const s of [-1,1])m.bloque(s*2,.1,.3,.9,.14,.5,oscuro(k,.2));return antes!==''};return m}
/** meta: {total,pol} en la campaña; sin meta es La Capital. */
function jugarCiudad(caja,c,o,fin){
  const cv=el('canvas.lz',{role:'img','aria-label':T(o.meta?'obra':'ciudad')}),info=el('div.obj'),recs=el('div.recs'),tira=el('div.obras');let burb=[],bT=3,z=[],acab=false,ref=0,ini=performance.now();
  const zona=el('div.zona',{},cv,info,recs);caja.append(zona,tira);const Z=lienzo(cv),E=EPOCAS[c.ep];let m3=null,sube=[],guia=null;
  const encuadra=()=>{const a=Z.w/Math.max(1,Z.h),q=m3.meta;q.dis=lim(Math.max((a<1.15?12.6:10.4)/(Math.tan(.31)*a),24),20,60);q.pit=a<1.15?.72:.52;q.yaw=a<1.15?.16:.12;q.z=.4;Object.assign(m3.cam,q,G.aj.calma?{}:{dis:q.dis*1.4,pit:1.12})};const en3=()=>{if(!Papel.activa()){if(m3){m3=null;Papel.cv&&Papel.cv.remove()}return null}if(!m3){m3=maquetaCiudad(zona,c);encuadra()}return m3};
  const escena3=(dt,t)=>{const M=m3;M.mover(dt);const no=(Math.sin((G.aj.calma?c.t*.2:c.t+t)*.02)+1)/2;M.luz(.22+no*.62);if(M.pone(c))sube.push(.5);
    for(const a of M.arb)M.pon(a[0],M.piso(a[0],a[1])-.03,a[1],a[2],a[2],[a[3],0],{rot:G.aj.calma?0:Math.sin(t+a[0])*.02});
    const n=Math.min(34,5+Ciudad.total(c));for(let i=0;i<n;i++){const v=.35+(i%5)*.12,cr=c.p>0&&i%4===0,l=i%2?1:-1;let x,z,d;if(cr){const q=(t*v+i*3.7)%28,h=q<14?q:28-q;x=h-7;z=.3+((i%3)-1)*.14*Math.min(3,c.p);d=q<14?1:-1}else{const q=(t*v+i*2.9)%16,h=q<8?q:16-q;x=l*(2.7+h);z=.55+(i%4)*.35;d=(q<8?1:-1)*l}const y=Math.abs(x)<2.35?.28:M.piso(x,z);M.pon(x,y-.03+Math.abs(Math.sin(t*5+i))*.05,z,.95,.95,[l<0?0:4,i%4],{esp:d<0})}
    for(const l of [0,1])if(c.ed[l][2])for(let i=0;i<3;i++){const f=(t*.25+i/3)%1;M.pon((l?1:-1)*LUGE[2][0]+f*.6,1.7+f*1.9,LUGE[2][1],.5+f*.9,.5+f*.8,[12+i,2],{hum:1,al:(1-f)*.7})}
    for(let i=0;i<4;i++){const q=((t*.7+i*6.1)%30)-15;M.pon(q,4.6+i*.4,-5+i*1.6,.8,.8,[(t*5+i|0)%2?13:14,0])}
    const ok=M.pintar(Z.w,Z.h,t,dt);if(ok){z=[];for(const l of [0,1])LUGE.forEach(([X,Zz],i)=>{const p=M.ver((l?1:-1)*X,M.piso((l?1:-1)*X,Zz)+.6,Zz),r=p[2]*1.35;z.push({l,i,x:p[0]-r,y:p[1]-r,w:2*r,h:1.7*r,X:(l?1:-1)*X,Z:Zz})});const p=M.ver(0,.2,.3);z.push({l:0,i:5,x:p[0]-p[2]*1.6,y:p[1]-p[2],w:p[2]*3.2,h:p[2]*2,X:0,Z:.3})}return ok};
  const encima=g=>{const M=m3;for(const q of z){const n=q.i===5?c.p:c.ed[q.l][q.i],[a,b]=Ciudad.costo(c,q.l,q.i),puede=c.r.oro>=a&&c.r.pan>=b,ac=guia&&guia.i===q.i&&(q.i===5||guia.l===q.l);if(n&&!ac)continue;g.strokeStyle=ac?'#ffd23c':puede?'#fff':'rgba(255,255,255,.45)';g.lineWidth=ac?4:2;g.setLineDash(ac?[]:[6,5]);const R=q.i===5?[2.3,.7]:[1.15,.95];g.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],i)=>{const X=q.X+x*R[0],Zz=q.Z+y*R[1],p=M.ver(X,q.i===5?.25:M.piso(X,Zz)+.05,Zz);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.closePath();g.stroke();g.setLineDash([]);if(!n){const p=M.ver(q.X,.2,q.Z);g.fillStyle=g.strokeStyle;g.fillRect(p[0]-7,p[1]-1.5,14,3);g.fillRect(p[0]-1.5,p[1]-7,3,14)}}};
  const fila=l=>el('div.orilla',{css:'--c:'+polo(l)},el('b',{},L(l?'Orilla baja|Low bank':'Orilla alta|High bank')),el('div.lista',{},...[0,1,2,3,4].map(i=>boton(l,i))));
  const bs=[];const boton=(l,i)=>{const n=el('small'),p=el('em'),b=el('button.obrabt',{onclick:()=>{if(Ciudad.mejorar(c,l,i)){sfx('obra');burb.push({x:-1,l,i,t:1});pin(true);revisa()}else sfx('no')}},el('span',{},L(E.ed[i])),n,p);bs.push({b,n,p,l,i});return b};
  tira.append(fila(0),el('div.orilla.centro',{},el('b',{},L(E.ed[5])),el('div.lista',{},boton(0,5))),fila(1));
  const revisa=()=>{if(o.meta&&!acab&&Ciudad.total(c)>=o.meta.total&&Ciudad.pol(c)<=o.meta.pol){acab=true;sfx('gana');const s=(performance.now()-ini)/1000;setTimeout(()=>fin({gana:true,estrellas:s<75?3:s<140?2:1}),900)}};
  const pin=()=>{const s=Ciudad.rinde(c),p=Ciudad.pol(c);recs.replaceChildren(...recTira(c.r,s));
    info.replaceChildren(...(o.meta?[el('b',{},T('obra')+': '+Ciudad.total(c)+' / '+o.meta.total),el('span',{},T('polarizacion')+' ',el('strong',{},p),' ≤ '+o.meta.pol)]:[el('b',{},L(E.n)),el('span',{},T('polarizacion')+' ',el('strong',{},p)),el('span',{},T('saber')+' '+num(Math.floor(c.r.saber))+' / '+num(Ciudad.metaEpoca(c)))]));
    for(const x of bs){const n=x.i===5?c.p:c.ed[x.l][x.i],[a,b]=Ciudad.costo(c,x.l,x.i);x.n.textContent=n?'× '+n:'—';x.p.textContent=a+' · '+b;x.b.classList.toggle('no',c.r.oro<a||c.r.pan<b)}if(o.cada)o.cada()};pin();
  for(const b of bs)cartaAlMundo(b.b,cv,{puede:()=>!acab,pasa:(X,Y)=>{guia={i:b.i,l:m3?m3.toca(X,Y)[0]>0?1:0:X>Z.w/2?1:0}},suelta:()=>{const q=guia;guia=null;if(q&&Ciudad.mejorar(c,q.l,q.i)){sfx('obra');vibra(12);pin();revisa()}else sfx('no')},anula:()=>guia=null});
  gestos(cv,()=>m3,{baja:()=>false,mueve(){},suelta(){},toca(x,y){const b=burb.find(b=>b.x>=0&&Math.hypot(b.x-x,b.y-y)<30);if(b){burb=burb.filter(q=>q!==b);const g=6+Ciudad.total(c)*1.6;c.r[b.k]+=g;sfx('moneda');vibra(12);pin();return}const q=z.filter(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h).sort((a,b)=>Math.hypot(a.x+a.w/2-x,a.y+a.h/2-y)-Math.hypot(b.x+b.w/2-x,b.y+b.h/2-y))[0];if(q){if(Ciudad.mejorar(c,q.l,q.i)){sfx('obra');pin();revisa()}else sfx('no')}}});
  Bucle.poner((dt,t)=>{Z.medir();if(!acab)Ciudad.paso(c,dt*(o.meta?2.2:1)*(o.meta?G.aj.ritmo:1));if(en3()&&Z.nuevo){Z.nuevo=false;if(m3.tam&&Math.abs(m3.tam-Z.w/Z.h)>.15)encuadra();m3.tam=Z.w/Z.h}let tres=false;if(m3){tres=escena3(dt,t);if(!tres&&!Papel.ok){m3=null;Papel.cv.remove()}}if(tres){const g=Z.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(Z.dpr,0,0,Z.dpr,0,0);encima(g)}else{const tt=G.aj.calma?c.t*.2:c.t+t,su=.8;if(!Luz.pinta(Z.g,Z.w,Z.h,{ep:c.ep,t:tt,hz:su,cx:.5,clave:'ciudad',cada:.05,quieto:G.aj.calma,dib:q=>{z=dibujarCiudad(q,Z.w,Z.h,c,tt,{luz:1})}}))z=dibujarCiudad(Z.g,Z.w,Z.h,c,tt)}const g=Z.g;
    if((bT-=dt)<=0&&burb.filter(b=>b.x>=0).length<4){bT=2.4+Math.random()*3;const q=z[Math.floor(Math.random()*10)];if(q)burb.push({x:q.x+q.w/2,y:q.y-4+Math.random()*20,k:Math.random()<.55?'oro':'pan',t:9})}
    burb=burb.filter(b=>(b.t-=dt)>0);for(const b of burb)if(b.x>=0){const y=b.y+Math.sin(t*3+b.x)*3;poli(g,[b.x-15,y-13,b.x+15,y-13,b.x+15,y+9,b.x+4,y+9,b.x,y+17,b.x-4,y+9,b.x-15,y+9],'#fff','#0c0a10',2);icono(g,b.k,b.x,y-2,8)}
    if((ref+=dt)>.4){ref=0;pin();revisa()}});
}
/** Íconos propios de los recursos, dibujados en el lienzo y en CSS con los mismos trazos. */
function icono(g,k,x,y,r){const n='#0c0a10';switch(k){case 'oro':disco(g,x,y,r,n);disco(g,x,y,r*.78,'#ffc93c');g.fillStyle=n;g.fillRect(x-r*.12,y-r*.45,r*.24,r*.9);break;case 'pan':g.beginPath();g.ellipse(x,y,r*1.15,r*.75,-.3,0,TAU);g.fillStyle=n;g.fill();g.beginPath();g.ellipse(x,y,r*.95,r*.55,-.3,0,TAU);g.fillStyle='#d98f45';g.fill();break;case 'saber':poli(g,[x-r,y-r*.7,x,y-r*.35,x+r,y-r*.7,x+r,y+r*.6,x,y+r*.9,x-r,y+r*.6],'#8fd3ff',n,1.6);break;default:poli(g,[x-r*.8,y-r*.8,x+r*.8,y-r*.8,x+r*.7,y+r*.3,x,y+r,x-r*.7,y+r*.3],'#ff7a6b',n,1.6)}}
const metaObra=niv=>{const e=Math.floor((niv-1)/10);return{total:Math.round(13+niv*.11+(niv%10)*.5),pol:Math.max(18,34-e*2)}};
