// ---------- La Guardia: la capital también se juega de fondo, en la barra del computador y en la notificación del celular ----------
// Una batalla pequeña que nunca se acaba: llegan oleadas al puente, tu guardia las recibe sola y tú ayudas con un toque cuando quieras.
const guardiaNueva=()=>({ola:1,niv:0,max:1,paz:0});
const Guardia={
  de(){return G.guardia||(G.guardia=guardiaNueva())},
  costo(g){return[Math.round(24*Math.pow(1.3,g.niv)),Math.round(16*Math.pow(1.28,g.niv))]},
  subir(g,c){const [o,f]=this.costo(g);if(c.r.oro<o||c.r.fza<f)return false;c.r.oro-=o;c.r.fza-=f;g.niv++;return true},
  razon(g){return(1+g.ola*.055)/(1+g.niv*.13)},
  opc(g,c,s,L){const r=this.razon(g);return{s,ep:c.ep,nivel:50,largo:L,auto:true,duo:false,rival:lim(.62*r,.45,1.5),fuerza:lim(.8*r,.6,2.4),dano:lim(.85*r,.6,2),pide:2}},
  premio(ola,como){return{oro:Math.round((8+ola*3)*(como==='parla'?1.5:1)),pan:Math.round(5+ola*1.6),saber:Math.round(2+ola*.8),fza:Math.round(3+ola*.9)}},
  /** Fin de una oleada. Ganar hablando paga más; perder solo te devuelve dos. */
  fin(g,c,como){if(como==='pierde'){g.ola=Math.max(1,g.ola-2);return null}const p=this.premio(g.ola,como);for(const k in p)c.r[k]+=p[k];if(como==='parla')g.paz++;g.ola++;g.max=Math.max(g.max,g.ola);return p},
  /** Lo que la guardia aguanta sola: ahí se queda si no la mejoras. */
  tope(g){return Math.max(1,Math.floor(((1+g.niv*.13)*1.08-1)/.055)+1)},
  ausente(g,c,seg){let n=Math.floor(Math.min(seg,43200)/150);const s={oro:0,pan:0,saber:0,fza:0};let q=0;for(;n>0;n--){const p=this.premio(Math.min(g.ola,this.tope(g)),'');for(const k in s)s[k]+=p[k]*.5;if(g.ola<this.tope(g)){g.ola++;q++}}g.max=Math.max(g.max,g.ola);for(const k in s){s[k]=Math.round(s[k]);c.r[k]+=s[k]}return{...s,olas:q}},
  /** Un dilema corto para decidir sin abrir el juego. */
  consulta(c,s){const r=azar(s),l=DILEMAS.filter(d=>c.ep>=d[1]&&c.ep<=d[2]&&!d[6]),d=uno(l,r),v=r()<.5?0:1,lu=uno(LUGARES[c.ep],r),P=x=>ponDilema(x,c.ep,v,L('la capital|the capital'),L(lu));return{id:d[0],t:P(d[4]),op:d[5].slice(0,2).map(o=>P(o[0])),ef:d[5].slice(0,2).map(o=>o[1])}},
  decide(c,q,i){const e=efD(q.ef[i]),k=1+Ciudad.total(c)*.12,n={oro:e.oro,pan:e.pan,fza:e.fza,saber:Math.round(e.fe*.5-e.pol*.6)};for(const x in n)c.r[x]=Math.max(0,c.r[x]+n[x]*k);return n}
};
const puedeBarra=()=>'documentPictureInPicture' in window||!!window.polBarra;
/** Modo barra: una tira siempre visible sobre el escritorio (ventana flotante en Chrome y Edge; ventana sin marco, pegada a la barra de tareas, en la app de PC). */
async function abrirBarra(){guardar(true);if(window.polBarra){window.polBarra();return}try{const w=await documentPictureInPicture.requestWindow({width:820,height:132});w.document.head.append($('style').cloneNode(true));w.document.documentElement.style.cssText=document.documentElement.style.cssText;w.document.body.className='enbarra';barra(w,w.document.body,()=>G.ciudad)}catch(e){brindis(String(e.message||e))}}
function barra(w,caja,dame){let c=dame(),t0=0,ref=9,gt=0,j=null,pausa=2,aviso='',avT=0,q=null,qT=25;const g_=()=>Guardia.de(),cv=w.document.createElement('canvas');cv.className='lz';const E_=(s,a,...h)=>{const e=el(s,a,...h);return w.document.adoptNode?w.document.adoptNode(e):e};
  const bG=E_('button',{onclick:()=>{if(Guardia.subir(g_(),c)){sfx('obra');dice('⚔ '+T('guardia')+' '+(g_().niv+1))}else{const [o,f]=Guardia.costo(g_());dice(T('oro')+' '+o+' · '+T('fza')+' '+f);sfx('no')}pin()}}),bX=window.polBarra||w===window?E_('button.xx',{'aria-label':T('volver'),onclick:()=>{guardarCiudad(c);if(window.polCierra)window.polCierra();else w.close()}},'×'):null,pre=E_('div.pre'),lado=E_('div.bl',{},bG,bX);
  caja.append(cv,pre,lado);const Z=lienzo(cv);const dice=t=>{aviso=t;avT=2.6};
  const pin=()=>{const [o,f]=Guardia.costo(g_());bG.textContent='⚔ '+(g_().niv+1)+' ▲';bG.title=T('guardia')+' · '+T('oro')+' '+o+' · '+T('fza')+' '+f;bG.classList.toggle('lista',c.r.oro>=o&&c.r.fza>=f)};
  const pregunta=()=>{q=Guardia.consulta(c,Math.random()*1e9|0);const cie=()=>{pre.replaceChildren();q=null;qT=70+Math.random()*60};pre.replaceChildren(E_('p',{},q.t),...q.op.map((t,i)=>E_('button',{onclick:()=>{const n=Guardia.decide(c,q,i);sfx('palabra');dice(Object.keys(n).filter(k=>n[k]).map(k=>T(k)+' '+(n[k]>0?'+':'')+n[k]).join(' · '));cie()}},t)),E_('button.xx',{'aria-label':T('no'),onclick:cie},'×'))};
  const Y=f=>Z.h*(.84+f*.045),S=()=>Math.min(46,Z.h*.36),K=()=>Z.w/j.L;
  cv.onpointerdown=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(j){let m=null,d0=30;for(const h of j.her){const d=Math.hypot(h.x*K()-x,Y(h.f)-S()*.5-y);if(d<d0){d0=d;m=h}}if(m){j.en[0]+=2;if(j.rescatar(m)){sfx('rescate');G.stats.rescates++;dice(T('gracias'))}return}}
    if(window.polMueve&&y<Z.h*.45){window.polMueve();return}const g=4+Ciudad.total(c);c.r.oro+=g;c.r.pan+=g*.5;sfx('moneda');dice('+'+g)};
  const f=x=>{if(w.closed)return;const dt=t0?Math.min(2,(x-t0)/1000):0;if(!t0||x-t0>38){t0=x;c=dame();Ciudad.paso(c,dt);c.visto=Date.now();if((ref+=dt)>1){ref=0;pin();consejo(c);if(c.r.saber>=Ciudad.metaEpoca(c)&&c.ep<9){const r=c.r;Object.assign(c,ciudadNueva(c.ep+1,{oro:60+r.oro*.15,pan:60+r.pan*.15,fza:r.fza}));j=null}if(++gt%10===0)guardarCiudad(c)}
      if(!q&&(qT-=dt)<=0)pregunta();
      if(!j&&(pausa-=dt)<=0)j=new BatallaJuego(Guardia.opc(g_(),c,Math.random()*1e9|0,lim(Z.w*.95,460,1000)));
      if(j){for(let i=0,n=Math.ceil(dt/.05);i<n&&!j.fin;i++)j.paso(dt/n);j.ev=[];if(j.fin){const p=Guardia.fin(g_(),c,j.fin);dice(p?(j.fin==='parla'?'☮ ':'⚔ ')+T('oleada',g_().ola)+' · +'+p.oro+' '+T('oro'):T('oleada',g_().ola));j=null;pausa=3.5;guardarCiudad(c)}}
      Z.medir();const g=Z.g;dibujarCiudad(g,Z.w,Z.h,c,x/1000,{compacta:true});
      if(j){const s=S(),k=K();for(const h of j.her){g.save();g.translate(h.x*k,Y(h.f));g.rotate(h.b?-1.45:1.45);soldado(g,0,0,s*.8,h.b?-1:1,0,c.ep,polo(h.b?0:1),1,0,false,h.id);g.restore();g.fillStyle='#fff';g.fillRect(h.x*k-2,Y(h.f)-s*.72,4,12);g.fillRect(h.x*k-6,Y(h.f)-s*.72+4,12,4)}
        for(const u of j.u.slice().sort((a,b)=>a.f-b.f))soldado(g,u.x*k,Y(u.f),s,u.dr,u.t,c.ep,polo(u.b?0:1),u.a,u.g,u.mv,u.id);for(const z of j.tiros){g.strokeStyle=c.ep>2?'#fff6c0':'#0c0a10';g.lineWidth=1.5;g.beginPath();g.moveTo(z.x*k,Y(z.f)-s*.7);g.lineTo(z.x2*k,Y(z.f2)-s*.6);g.stroke()}
        for(const b of [0,1]){g.fillStyle='#0c0a10';g.fillRect(b?Z.w-86:6,40,80,7);g.fillStyle=polo(b?0:1);const v=78*lim(j.an[b]/100,0,1);g.fillRect(b?Z.w-7-v:7,41,v,5)}}
      g.textBaseline='middle';g.textAlign='left';let X=8;const tx=(t,x,y,n=12)=>{g.font=`800 ${n}px Texto,sans-serif`;g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='#0c0a10';g.strokeText(t,x,y);g.fillStyle='#fff';g.fillText(t,x,y);return g.measureText(t).width};for(const k of REC){icono(g,k,X+8,14,7);X+=30+tx(num(Math.floor(c.r[k])),X+19,15)}tx('⚔ '+T('oleada',g_().ola),X+4,15);if((avT-=dt)>0){g.textAlign='center';tx(aviso,Z.w/2,Z.h*.4,14)}
      const m=lim(c.r.saber/Ciudad.metaEpoca(c),0,1);g.fillStyle='#0c0a10';g.fillRect(0,Z.h-5,Z.w,5);g.fillStyle=EPOCAS[c.ep].ac;g.fillRect(0,Z.h-4,Z.w*m,3)}w.requestAnimationFrame(f)};w.requestAnimationFrame(f)}
/** La barra y la ventana grande comparten partida: cada una escribe solo su ciudad sobre lo último guardado. */
function guardarCiudad(c){try{const g=JSON.parse(localStorage.getItem(CLAVE)||'null');if(g&&g.v===1&&location.hash==='#barra'){g.ciudad=c;g.guardia=G.guardia;localStorage.setItem(CLAVE,JSON.stringify(g))}else guardar()}catch(e){}}
window.addEventListener('storage',e=>{if(e.key!==CLAVE||!e.newValue)return;try{const g=JSON.parse(e.newValue);if(G.ciudad&&g.ciudad)Object.assign(G.ciudad,g.ciudad);else if(g.ciudad)G.ciudad=g.ciudad;if(g.guardia)G.guardia=g.guardia}catch(e2){}});
// ---- Celular: al salir del juego queda una notificación con la que se sigue jugando. El puente PolSegundo lo pone Android ----
const Segundo={hay:()=>!!window.PolSegundo,q:null,
  /** Al salir se le entrega a Android todo lo que necesita: la imagen, lo que rinde y seis consultas ya escritas en el idioma de quien juega. */
  sale(){if(!this.hay()||!G.aj.segundo||!G.ciudad||G.segundo)return;try{const c=G.ciudad,g=Guardia.de(),s=Ciudad.rinde(c),h=Date.now(),qs=[];for(let i=0;i<6;i++)qs.push(Guardia.consulta(c,(h/1000|0)+i*7919));const v=document.createElement('canvas');v.width=640;v.height=185;const x=v.getContext('2d');x.scale(640/900,640/900);dibujarCiudad(x,900,260,c,3,{compacta:true});for(let i=0;i<5;i++)soldado(x,250+i*42,232+i%2*8,78,1,i%4===2?1:i%2,c.ep,polo(1),i,0,true,i);for(let i=0;i<4;i++)soldado(x,680+i*42,232+i%2*8,78,-1,i%2,c.ep,polo(0),i,0,true,i);
      G.segundo={t:h,qs:qs.map(q=>({id:q.id,ef:q.ef}))};c.visto=h;guardar(true);PolSegundo.sale(JSON.stringify({t:h,tit:T('ciudad')+' · '+L(EPOCAS[c.ep].n),lin:T('oro')+' {o} · '+T('pan')+' {p} · '+T('saber')+' {s}',o:c.r.oro,p:c.r.pan,s:c.r.saber,ro:s.oro*.5,rp:s.pan*.5,rs:s.saber*.5,ola:T('oleada','{n}'),n:g.ola,tope:Guardia.tope(g),rec:T('recoger'),abre:T('jugar'),fin:T('segFin'),canal:T('segundo'),qs:qs.map(q=>({t:q.t,a:q.op[0],b:q.op[1]})),img:v.toDataURL('image/jpeg',.82).split(',')[1]}))}catch(e){console.warn('segundo',e)}},
  /** Al volver, las decisiones tomadas en la notificación se vuelven de verdad. */
  vuelve(){if(!this.hay())return null;let r=null;try{r=JSON.parse(PolSegundo.vuelve()||'null')}catch(e){}const s=G.segundo;G.segundo=null;if(!r||!s||r.t!==s.t||!G.ciudad)return null;return this.aplica(r,s,G.ciudad)},
  aplica(r,s,c){const n=Math.min(12,Math.max(0,r.rec|0)),g=n*(8+Ciudad.total(c)*2);c.r.oro+=g;c.r.pan+=g*.5;let d=0;(r.el||[]).slice(0,s.qs.length).forEach((i,k)=>{if(i===0||i===1){Guardia.decide(c,s.qs[k],i);d++}});guardar();return{rec:g,dec:d}}};
