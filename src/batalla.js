// ---------- Batalla panorámica: tres franjas, trincheras y heridos de los dos lados ----------
// Se gana quebrando el ánimo del otro o parlamentando: quien rescata heridos de los dos bandos gana el derecho a que lo escuchen.
const CLASES=[ // linea, tirador, choque, apoyo
 {v:100,d:11,al:34,c:.8,vel:27,k:3},{v:62,d:13,al:235,c:1.15,vel:22,k:4},{v:200,d:25,al:38,c:1,vel:50,k:6},{v:75,d:40,al:380,c:3.4,vel:15,k:7}];
class BatallaJuego{
  constructor(o){this.o=o;this.r=azar(o.s||1);this.L=o.largo||760;this.u=[];this.her=[];this.tiros=[];this.t=0;this.en=[7,6];this.an=[o.animo0||100,o.animo1||100];this.orden=0;this.resc=[0,0];this.muertos=[0,0];this.ritmo=[1.05,(o.rival||.8)*1.05];this.fin=null;this.n=0;this.aiT=2;this.autoT=1;
    this.tr=[0,1,2].map(()=>{const l=[];for(let i=1;i<=4;i++)l.push(this.L*(i/5)+(this.r()-.5)*50);return l});this.pide=o.pide||3}
  poner(b,t,f){const C=CLASES[t];if(this.en[b]<C.k||this.fin)return false;this.en[b]-=C.k;const dr=b?-1:1;this.u.push({b,t,f,x:b?this.L+10:-10,v:C.v*(b?this.o.fuerza||1:1),m:C.v*(b?this.o.fuerza||1:1),c:0,id:++this.n,dr,a:this.r()*9,cub:false,g:0});return true}
  cubierto(u){return this.tr[u.f].some(x=>Math.abs(x-u.x)<13)}
  paso(dt){
    if(this.fin)return;this.t+=dt;const cans=this.t>100?(this.t-100)*.012:0;
    for(const b of [0,1]){this.en[b]=Math.min(12,this.en[b]+dt*this.ritmo[b]);this.an[b]-=dt*cans}
    if((this.aiT-=dt)<=0){this.aiT=.7+this.r()*.9;this.pensar(1)}
    if(this.o.auto&&(this.autoT-=dt)<=0){this.autoT=.5;this.pensar(0);const h=this.her.find(h=>h.b===0||this.en[0]>4);if(h)this.rescatar(h);if(this.puedeParlar())this.parlamentar()}
    const cura=EPOCAS[this.o.ep].tr[3].startsWith('Curandera');
    for(const u of this.u){const C=CLASES[u.t];u.c-=dt;u.g=Math.max(0,u.g-dt*4);let ob=null,md=1e9;
      const al=u.t===3&&cura?90:C.al;
      if(u.t===3&&cura){for(const v of this.u)if(v.b===u.b&&v!==u&&v.v<v.m&&Math.abs(v.x-u.x)<al&&Math.abs(v.f-u.f)<2){ob=v;break}if(ob&&u.c<=0){ob.v=Math.min(ob.m,ob.v+26);u.c=1.1;u.g=1;this.tiros.push({x:u.x,f:u.f,x2:ob.x,f2:ob.f,t:.25,k:4})}}
      else for(const v of this.u)if(v.b!==u.b){const df=Math.abs(v.f-u.f);if(df>(u.t===1||u.t===3?2:0))continue;const d=Math.abs(v.x-u.x)+df*40;if(d<md){md=d;ob=v}}
      const enRango=ob&&(u.t===3&&cura||md<=al);u.cub=this.cubierto(u);
      if(enRango&&!(u.t===3&&cura)&&u.c<=0){u.c=C.c*(.9+this.r()*.2);u.g=1;const dan=(v,k)=>{let d=C.d*(u.b?this.o.dano||1:1)*k;if(v.cub&&u.t!==3)d*=u.t===1?.42:.7;if(u.t===0&&v.t===2)d*=1.7;if(u.t===2&&v.t===1)d*=1.6;v.v-=d};
        if(u.t===3)for(const v of this.u){if(v.b!==u.b&&Math.abs(v.x-ob.x)<42&&Math.abs(v.f-ob.f)<1)dan(v,1)}else dan(ob,1);this.tiros.push({x:u.x,f:u.f,x2:ob.x,f2:ob.f,t:u.t===3?.5:.14,k:u.t})}
      let va=!enRango||(u.t===3&&cura);
      if(u.b===0&&this.orden===1||u.b===1&&this.ordenE){if(u.cub&&u.t!==2)va=false;else if(u.t===2)va=va&&(u.b?u.x>this.L*.62:u.x<this.L*.38)}
      if(u.t===3&&(u.b?u.x<this.L*.8:u.x>this.L*.2))va=false;
      if(va){const de=this.u.some(v=>v!==u&&v.b===u.b&&v.f===u.f&&(v.x-u.x)*u.dr>0&&(v.x-u.x)*u.dr<17&&v.t!==3);u.x+=u.dr*C.vel*dt*(de?.25:1);u.a+=dt*C.vel*.28;u.mv=true}else u.mv=false}
    this.u=this.u.filter(u=>{if(u.v<=0){this.an[u.b]-=CLASES[u.t].k*1.35;if(u.t!==2&&this.r()<.7)this.her.push({b:u.b,f:u.f,x:u.x,t:9,id:u.id});else this.muertos[u.b]++;return false}
      if(u.b===0&&u.x>this.L+6){this.an[1]-=13;this.en[0]=Math.min(12,this.en[0]+2);return false}if(u.b===1&&u.x<-6){this.an[0]-=13;return false}return true});
    this.her=this.her.filter(h=>{h.t-=dt;if(h.t<=0){this.muertos[h.b]++;this.an[h.b]-=1;return false}return true});
    this.tiros=this.tiros.filter(q=>(q.t-=dt)>0);
    if(this.an[1]<=0)this.fin='fuerza';else if(this.an[0]<=0)this.fin='pierde';
  }
  rescatar(h){const cu=h.b?2:1;if(!this.her.includes(h)||this.en[0]<cu)return false;this.en[0]-=cu;this.her=this.her.filter(x=>x!==h);this.resc[h.b]++;if(h.b===0){this.en[0]=Math.min(12,this.en[0]+2);this.an[0]=Math.min(110,this.an[0]+3)}else this.an[1]-=2.5;return true}
  puedeParlar(){return this.resc[0]+this.resc[1]>=this.pide&&this.resc[1]>0&&this.an[1]<62&&!this.fin}
  parlamentar(){if(this.puedeParlar())this.fin='parla'}
  pensar(b){const en=this.en[b],m=this.u.filter(u=>u.b===b),r=this.r,cu=f=>this.u.filter(u=>u.b!==b&&u.f===f).length-m.filter(u=>u.f===f).length*.8;
    let f=0,q=-9;for(let i=0;i<3;i++){const v=cu(i)+r()*1.5;if(v>q){q=v;f=i}}const n=k=>m.filter(u=>u.t===k).length;
    let t=0;if(n(1)<n(0)*.7)t=1;if(r()<.25)t=2;if(n(3)<1&&m.length>3&&r()<.5)t=3;if(b===1&&(this.o.nivel||50)<12&&t>1)t=0;
    if(en>=CLASES[t].k+(r()<.4?1:0))this.poner(b,t,f);if(b===1)this.ordenE=this.an[1]<45&&r()<.5;else if(this.o.auto)this.orden=0}
}
function opcBatalla(tipo,niv,s){const d=niv/100,j=tipo==='BB';return{s,ep:Math.min(9,Math.floor((niv-1)/10)),nivel:niv,rival:mez(.62,.9,d)+(j?.06:0),fuerza:mez(.85,1.05,d),dano:mez(.85,1.03,d),animo1:j?125:100,pide:j?8:5}}
/** Soldado de tinta. u: unidad; s: alto en píxeles */
function soldado(g,x,y,s,dr,t,ep,col,a,q,mv){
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
  // a pie
  lin([-.05,.42,-.1-pa,0],.1);lin([.05,.42,.1+pa,0],.1);P([-.15,.38,.15,.38,.17,.78,-.13,.8],col);P([.03,.38,.15,.38,.17,.78,.05,.79],oscuro(col,.5),0);
  disco(g,x+.03*s*dr,y-.92*s,s*.15,k);disco(g,x+.03*s*dr,y-.92*s,s*.12,['#c98a5b','#e0a676','#8a5333'][Math.floor(a)%3|0]);
  const cas=[null,'#b98a3a','#9aa2a6','#8f979b','#24324f','#5d6b45','#4d6043','#2a2f3a','#6b7a5c','#cfd2ff'][ep];if(cas){if(ep===4)P([-.14,.98,.18,.98,.15,1.22,-.1,1.22],cas);else P([-.15,.95,.21,.95,.14,1.08,-.02,1.12,-.12,1.06],cas)}
  if(t===0){if(ep<4){lin([-.2,.5,.75+rt*3,.72],.045,'#d8c8a0');P([.72+rt*3,.66,.92+rt*3,.74,.7+rt*3,.78],'#e8e4d8');if(ep===1)P([.1,.36,.3,.36,.3,.82,.1,.82],polo(0));}else{lin([-.08,.6,.55-rt*2,.7],.07);if(ep===4||ep===5)lin([.55-rt*2,.7,.78-rt*2,.72],.03,'#e8e4d8')}}
  else if(ep===0){lin([.1,.72,.3,1+q*.1],.04);disco(g,x+.3*s*dr,y-(1.05+q*.1)*s,s*.05,'#9a8a78')}
  else if(ep===1){g.strokeStyle=k;g.lineWidth=s*.05;g.beginPath();g.arc(x+.12*s*dr,y-.68*s,s*.34,dr>0?-1.2:Math.PI-1.2,dr>0?1.2:Math.PI+1.2);g.stroke()}
  else if(ep===2||ep===8){lin([0,.66,.5,.7],.06);lin([.42,.5,.48,.88],.045)}
  else if(ep===7){const Y=1.45+Math.sin(a+x*.05)*.04;P([-.28,Y,.28,Y,.2,Y+.1,-.2,Y+.1],col);lin([-.36,Y+.14,-.14,Y+.14],.03);lin([.14,Y+.14,.36,Y+.14],.03)}
  else lin([-.1,.62,.78-rt*3,.72],ep===5?.12:.06);
}
function jugarBatalla(caja,o,fin){
  const E=EPOCAS[o.ep];let j,sel=0,fila=1,acab=false,pau=false;const R=azar(o.s||3);
  const c=el('canvas.lz',{tabindex:0,role:'img','aria-label':T('batalla')}),barra=el('div.mano.tropas'),ord=el('div.ordenes'),info=el('div.obj');
  caja.append(el('div.zona',{},c,info,ord),barra);const Z=lienzo(c);o.largo=lim(Z.w*1.15,440,1000);o.auto=G.aj.autobatalla;j=new BatallaJuego(o);
  const cam=()=>({esc:Z.w/j.L,hz:Z.h*.42,y:f=>Z.h*(.6+f*.155),s:f=>Math.min(Z.h*.125,Z.w*.135)*(.86+f*.14)});
  const bt=E.tr.map((n,i)=>el('button.carta.tropa',{onclick:()=>{sel=i;echa(fila)}},(()=>{const q=el('canvas',{width:96,height:84}),g=q.getContext('2d');g.lineJoin='round';soldado(g,46,76,i===2?46:52,1,i,o.ep,polo(1),1,0,false);return q})(),el('b',{},L(n)),el('small',{},CLASES[i].k)));barra.append(...bt);
  const echa=f=>{if(j.poner(0,sel,f)){sfx('paso');fila=f}else sfx('no')};
  const bO=el('button.chip',{onclick:()=>{j.orden=1-j.orden;sfx('toque');pin()}}),bP=el('button.chip.parla',{onclick:()=>{if(j.puedeParlar()){j.parlamentar();sfx('gana')}else{info.textContent=T('parlaD');inf=4}}});ord.append(bO,bP);
  const pin=()=>{bO.textContent=j.orden?'⛨ '+T('cubrirse'):'▶ '+T('avanzar')};pin();let inf=o.nivel<=4?7:0,ult='';if(inf)info.textContent=T('parlaD');
  c.onpointerdown=e=>{const b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,K=cam();let m=null,md=34;for(const h of j.her){const d=Math.hypot(h.x*K.esc-x,K.y(h.f)-12-y);if(d<md){md=d;m=h}}if(m){if(j.rescatar(m)){sfx('rescate');vibra(20)}else sfx('no');return}
    let f=1,q=1e9;for(let i=0;i<3;i++){const d=Math.abs(K.y(i)-14-y);if(d<q){q=d;f=i}}fila=f;echa(f)};
  c.onkeydown=e=>{const k=e.key;if(k>='1'&&k<='4'){sel=+k-1;echa(fila)}else if(k==='ArrowUp')fila=Math.max(0,fila-1);else if(k==='ArrowDown')fila=Math.min(2,fila+1);else if(k===' ')bO.click();else if(k==='r'||k==='R'){const h=j.her[0];if(h&&j.rescatar(h))sfx('rescate')}else if(k==='p'||k==='P')bP.click();else return;e.preventDefault()};c.focus({preventScroll:true});
  let fondo=null;const hacerFondo=()=>{fondo=document.createElement('canvas');fondo.width=Z.w*Z.dpr;fondo.height=Z.h*Z.dpr;const g=fondo.getContext('2d');g.scale(Z.dpr,Z.dpr);campo(g)};
  const campo=(g,luz)=>{const w=Z.w,h=Z.h,K=cam(),R=azar(o.s||3);if(!luz)for(let i=0;i<5;i++){g.fillStyle=mezcla(E.cielo[1],E.cielo[0],i/4);g.fillRect(0,h*.5*i/5,w,h*.11)}
      if(!luz){g.globalAlpha=.5;disco(g,w*.7,h*.2,h*.2,trama(g,E.sol,7,1.7));g.globalAlpha=1;disco(g,w*.7,h*.2,h*.11,E.sol)}
      if(luz){capa(g,.82,'monte');const p=[-9,h*.5];for(let i=0;i<=14;i++)p.push(w*i/14,h*(.44-.09*Math.abs(Math.sin(i*1.9+o.ep))-.03*(i%2)));p.push(w+9,h*.5);poli(g,p,mezcla(E.lej,E.cielo[0],.4))}capa(g,.6,'casa');
      let x=-20;while(x<w){const e=h*(.1+R()*.1);if(R()<.6)edificio(g,x,h*.5,e,e*1.1,[0,2,3,4][Math.floor(R()*4)],o.ep,{s:x|0,techo:mezcla(E.techo,E.lej,.6),muro:mezcla(E.muro,E.lej,.6)});x+=e*(1.1+R()*1.3)}
      capa(g,.55,'suelo');g.fillStyle=E.lej;g.fillRect(0,h*.49,w,h);capa(g,.36,'suelo');g.fillStyle=mezcla(E.lej,E.sue,.6);g.fillRect(0,h*.62,w,h);capa(g,.24,'suelo');g.fillStyle=E.sue;g.fillRect(0,h*.78,w,h);g.fillStyle=trama(g,oscuro(E.sue,.55),8,1.8);g.fillRect(0,h*.82,w,h);
      for(let f=0;f<3;f++)for(const tx of j.tr[f]){capa(g,.34-f*.07,'casa');const X=tx*K.esc,Y=K.y(f),s=K.s(f);if(o.ep===5||o.ep===6||o.ep===7){for(let i=-2;i<3;i++){g.beginPath();g.ellipse(X+i*s*.2,Y-s*.02-(i%2?s*.12:0),s*.15,s*.1,0,0,TAU);g.fillStyle='#b9a77a';g.fill();g.strokeStyle=E.tin;g.lineWidth=1.2;g.stroke()}}else if(o.ep<3)poli(g,[X-s*.4,Y+s*.06,X-s*.3,Y-s*.2,X-s*.02,Y-s*.32,X+s*.3,Y-s*.18,X+s*.42,Y+s*.06],mezcla(E.muro,E.sue,.5),E.tin,1.5);else{poli(g,[X-s*.42,Y+s*.05,X-s*.36,Y-s*.3,X+s*.34,Y-s*.26,X+s*.42,Y+s*.05],mezcla(E.muro,E.sue,.35),E.tin,1.5)}}};
  Bucle.poner((dt,t)=>{Z.medir();const g=Z.g,w=Z.w,h=Z.h,K=cam(),lz=Luz.pinta(g,w,h,{ep:o.ep,t,hz:.49,cx:.6,clave:'batalla'+(o.s||3)+o.nivel,cada:9e9,fps:30,quieto:G.aj.calma,entra:true,dib:q=>campo(q,1)});if(!lz&&(Z.nuevo||!fondo)){Z.nuevo=false;hacerFondo()}const v=G.aj.ritmo*(o.auto?1.8:1);if(!pau)for(let i=0;i<(v>1?2:1);i++)j.paso(dt*v/(v>1?2:1));
    if(!lz){g.setTransform(1,0,0,1,0,0);g.drawImage(fondo,0,0);g.setTransform(Z.dpr,0,0,Z.dpr,0,0)}const sombra=(X,y,s)=>{if(!lz)return;const S=Luz.sol,q=S.el>-.04?S.sol[0]:S.luna[0],in_=lim((X/w-q)*1.6,-1.1,1.1);g.save();g.transform(1,0,-in_,.26,X,y);const G_=g.createLinearGradient(0,-s,0,0);G_.addColorStop(0,'rgba(8,6,14,0)');G_.addColorStop(1,'rgba(8,6,14,.5)');g.fillStyle=G_;g.beginPath();g.ellipse(0,-s*.42,s*.24,s*.6,0,0,TAU);g.fill();g.restore()};
    g.globalAlpha=.13;g.fillStyle='#fff';g.fillRect(0,K.y(fila)-K.s(fila)*.5,w,K.s(fila)*.62);g.globalAlpha=1;
    for(let f=0;f<3;f++){const y=K.y(f),s=K.s(f);
      for(const q of j.her)if(q.f===f){const X=q.x*K.esc;g.save();g.translate(X,y);g.rotate(q.b?-1.45:1.45);soldado(g,0,s*.1,s*.7,q.b?-1:1,0,o.ep,polo(q.b?0:1),1,0,false);g.restore();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(X,y-s*.55,s*.2,-Math.PI/2,-Math.PI/2+TAU*q.t/9);g.stroke();g.fillStyle='#fff';g.fillRect(X-s*.03,y-s*.66,s*.06,s*.22);g.fillRect(X-s*.11,y-s*.58,s*.22,s*.06)}
      for(const u of j.u)if(u.f===f){const X=u.x*K.esc;sombra(X,y+s*.02,s);soldado(g,X,y,s,u.dr,u.t,o.ep,polo(u.b?0:1),u.a,u.g,u.mv);if(u.v<u.m){g.fillStyle='#0c0a10';g.fillRect(X-s*.24,y-s*1.36,s*.48,4);g.fillStyle=u.b?polo(0):polo(1);g.fillRect(X-s*.24,y-s*1.36,s*.48*u.v/u.m,4)}}}
    for(const q of j.tiros){const a=[q.x*K.esc,K.y(q.f)-K.s(q.f)*.7],b=[q.x2*K.esc,K.y(q.f2)-K.s(q.f2)*.6];if(q.k===3){const p=1-q.t/.5,X=mez(a[0],b[0],p),Y=mez(a[1],b[1],p)-Math.sin(p*Math.PI)*h*.2;if(p<.75)disco(g,X,Y,4,'#0c0a10');else{disco(g,b[0],b[1]+10,(p-.7)*w*.09,E.ac);disco(g,b[0],b[1]+10,(p-.75)*w*.06,'#fff')}}else if(q.k===4){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}else if(q.k===1){g.strokeStyle=o.ep>2&&o.ep!==8?'#fff6c0':'#0c0a10';g.lineWidth=1.6;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}else{disco(g,b[0],b[1],5,'#fff')}}
    // ánimos y energía
    const bw=w*.4;for(const b of [0,1]){const X=b?w-12-bw:12,m=b?(o.animo1||100):100,k=lim(j.an[b]/m,0,1);g.fillStyle='#0c0a10';g.fillRect(X-2,12,bw+4,16);g.fillStyle=polo(b?0:1);g.fillRect(b?X+bw*(1-k):X,14,bw*k,12)}
    g.fillStyle='#0c0a10';g.fillRect(12,h-14,w-24,8);g.fillStyle='#fff';g.fillRect(13,h-13,(w-26)*j.en[0]/12,6);g.fillStyle='#0c0a10';for(let i=1;i<12;i++)g.fillRect(12+(w-24)*i/12,h-14,1.5,8);
    bt.forEach((b,i)=>b.classList.toggle('no',j.en[0]<CLASES[i].k));const pt=T('parlamentar')+' '+Math.min(j.pide,j.resc[0]+j.resc[1])+'/'+j.pide;if(pt!==ult){ult=pt;bP.textContent=pt}bP.classList.toggle('lista',j.puedeParlar());if(inf>0&&(inf-=dt)<=0)info.textContent='';
    if(j.fin&&!acab){acab=true;const gana=j.fin!=='pierde';G.stats.rescates+=j.resc[0]+j.resc[1];G.stats.muertes+=j.muertos[0]+j.muertos[1];if(j.fin==='parla')G.stats.parlamentos++;sfx(gana?'gana':'pierde');setTimeout(()=>fin({gana,como:j.fin,resc:j.resc[0]+j.resc[1],estrellas:gana?1+(j.fin==='parla')+(j.an[0]>50):0}),900)}
  });
  return{pausa:v=>pau=v,juego:()=>j};
}
