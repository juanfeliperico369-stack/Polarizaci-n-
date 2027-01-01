// ---------- Mando: teclado que se puede reasignar, control de consola y la pantalla de controles ----------
// Toda acción tiene un nombre; el teclado, el control y los botones de la pantalla piden lo mismo.
const TECLAS={batalla:{t1:'1',t2:'2',t3:'3',t4:'4',sube:'arrowup',baja:'arrowdown',orden:' ',socorre:'r',habla:'p',humo:'h',reune:'g',giraI:'q',giraD:'e',acerca:'+',aleja:'-'},
  duo:{t1:'1',t2:'2',t3:'3',t4:'4',sube:'w',baja:'s',orden:'e',socorre:'r',habla:'t',u1:'7',u2:'8',u3:'9',u4:'0',sube2:'arrowup',baja2:'arrowdown',orden2:'i',socorre2:'o',habla2:'p'},
  plaza:{t1:'1',t2:'2',t3:'3',t4:'4',izq:'arrowleft',der:'arrowright',decir:'enter',giraI:'q',giraD:'e',acerca:'+',aleja:'-'}};
/** Control estándar: los cuatro botones de la derecha son las cuatro cartas. */
const BOTON={0:'t1',1:'t2',2:'t3',3:'t4',4:'socorre',5:'orden',6:'reune',7:'humo',9:'habla',12:'sube',13:'baja',14:'izq',15:'der'};
const Mando={c:null,ctx:'',f:null,cam:null,an:{},hay:false,id:0,rep:0,
  tecla(ctx,a){return(G.aj.teclas&&G.aj.teclas[ctx+'.'+a])||TECLAS[ctx][a]},
  pon(c,ctx,f,cam){this.c=c;this.ctx=ctx;this.f=f;this.cam=cam;if(!this.mapa||this.mapa.ctx!==ctx)this.rehacer()},
  rehacer(){this.mapa={ctx:this.ctx,k:{}};for(const a in TECLAS[this.ctx]||{})this.mapa.k[this.tecla(this.ctx,a)]=a},
  vivo(){return this.c&&this.c.isConnected&&!document.querySelector('.velo,.mesa')},
  baja(e){if(!this.vivo()||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;const k=e.key.toLowerCase(),a=this.mapa.k[k]||(k==='='&&this.mapa.k['+']);if(!a)return;if((k===' '||k==='enter')&&e.target.closest&&e.target.closest('button'))return;e.preventDefault();this.f(a)},
  /** Lee el control en cada cuadro solo si hay uno conectado. */
  lee(){this.id=0;const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(Boolean);if(!g){this.hay=false;return}this.id=requestAnimationFrame(()=>this.lee());const eje=(i)=>Math.abs(g.axes[i]||0)>.22?g.axes[i]:0,ap=i=>!!(g.buttons[i]&&g.buttons[i].pressed);
    const now=performance.now(),dir={12:ap(12)||eje(1)<-.6,13:ap(13)||eje(1)>.6,14:ap(14)||eje(0)<-.6,15:ap(15)||eje(0)>.6},v=this.vivo();
    for(let i=0;i<16;i++){const p=i in dir?dir[i]:ap(i);if(p&&(!this.an[i]||i>11&&now>this.rep)){this.rep=now+(this.an[i]?110:340);if(v&&BOTON[i])this.f(BOTON[i]);else if(!v)this.menu(i)}else if(i===8&&p&&!this.an[i])retro();this.an[i]=p}
    if(v&&this.cam){const x=eje(2),y=eje(3);if(x||y)this.cam(x,y)}else if(!v&&eje(3)){const m=document.querySelector('.velo .hd,main');if(m)m.scrollTop+=eje(3)*14}},
  /** En los menús, la cruceta salta al botón más cercano en esa dirección. */
  menu(i){if(i===0){const a=document.activeElement;if(a&&a!==document.body)a.click();return}if(i===1){retro();return}const d={12:[0,-1],13:[0,1],14:[-1,0],15:[1,0]}[i];if(!d)return;const raiz=[...document.querySelectorAll('.velo,.mesa')].pop()||document,l=[...raiz.querySelectorAll('button,a,select,input')].filter(b=>!b.disabled&&b.offsetParent);if(!l.length)return;const a=document.activeElement;if(!l.includes(a)){l[0].focus();return}
    const c=b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},p=c(a);let m=null,q=1e9;for(const b of l){if(b===a)continue;const r=c(b),u=(r[0]-p[0])*d[0]+(r[1]-p[1])*d[1],w=Math.abs((r[0]-p[0])*d[1])+Math.abs((r[1]-p[1])*d[0]);if(u<4)continue;const s=u+w*2.4;if(s<q){q=s;m=b}}if(m){m.focus();m.scrollIntoView({block:'nearest'});sfx('toque')}}
};
document.addEventListener('keydown',e=>Mando.baja(e));
window.addEventListener('gamepadconnected',()=>{Mando.hay=true;document.body.classList.add('conmando');if(!Mando.id)Mando.lee()});
const nomTecla=k=>({' ':'␣',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',enter:'↵'})[k]||k.toUpperCase();
const nomAccion=a=>({t1:T('carta',1),t2:T('carta',2),t3:T('carta',3),t4:T('carta',4),sube:T('filaSube'),baja:T('filaBaja'),orden:T('avanzar')+' / '+T('cubrirse'),socorre:T('rescatar'),habla:T('parlamentar'),humo:T('humo'),reune:T('reunir'),giraI:T('giraI'),giraD:T('giraD'),acerca:T('acerca'),aleja:T('aleja'),izq:T('apuntaI'),der:T('apuntaD'),decir:T('decir')})[a];
/** Los gestos, dibujados: se ven en movimiento, no hay que leerlos. */
function dibujaGesto(g,w,h,k,t){g.clearRect(0,0,w,h);const y0=h*.72,q=(t*.6)%1.5,p=Math.min(1,q),dedo=(x,y,r=10)=>{disco(g,x,y,r+3,'#0c0a10');disco(g,x,y,r,'#ffd23c')},sol=(x,y,s,b=0)=>soldado(g,x,y,s,b?-1:1,0,5,polo(b?0:1),t*6,0,true,b);
  g.fillStyle='#3a3142';g.beginPath();g.ellipse(w/2,y0,w*.46,h*.2,0,0,TAU);g.fill();g.lineCap='round';const l=(a,b,c,d,n)=>{g.strokeStyle='#fff';g.lineWidth=n||3;g.setLineDash([2,7]);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.setLineDash([])};
  if(k==='trazo'){const x=mez(w*.24,w*.76,p);sol(w*.24+(q>1?(q-1)*w*.9:0),y0,h*.4);l(w*.24,y0-h*.1,x,y0-h*.1);dedo(x,y0-h*.1)}
  else if(k==='carta'){const x=mez(w*.5,w*.62,p),y=mez(h*.94,y0-h*.14,p);g.fillStyle='#f4efe6';g.fillRect(x-15,y-20,30,36);soldado(g,x-3,y+12,24,1,1,5,polo(1),1,0,false);dedo(x+9,y+12,7)}
  else if(k==='rueda'){const n=Math.floor(t*1.2)%4;['▶','☁','⛨','⚑'].forEach((c,i)=>{const a=-Math.PI/2+i*Math.PI/2;disco(g,w/2+Math.cos(a)*h*.33,h*.5+Math.sin(a)*h*.33,h*.13,i===n?'#ffd23c':'#f4efe6');g.fillStyle='#0c0a10';g.font=`800 ${h*.14}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(c,w/2+Math.cos(a)*h*.33,h*.5+Math.sin(a)*h*.33)});dedo(w/2+Math.cos(-Math.PI/2+n*Math.PI/2)*h*.14,h*.5+Math.sin(-Math.PI/2+n*Math.PI/2)*h*.14,8)}
  else if(k==='rescate'){g.save();g.translate(w*.5,y0);g.rotate(1.45);soldado(g,0,0,h*.36,1,0,5,polo(0),1,0,false,2);g.restore();g.fillStyle='#fff';g.fillRect(w*.5-3,h*.2,6,20);g.fillRect(w*.5-10,h*.2+7,20,6);if(q>.4&&q<.9)dedo(w*.55,y0-h*.16,12)}
  else if(k==='camara'){const s=mez(.1,.24,.5+.5*Math.sin(t*2));sol(w*.5,y0,h*(.2+s));dedo(w*(.5-s),h*(.5+s*.6),8);dedo(w*(.5+s),h*(.5-s*.6),8)}
  else{const x=w*(.5+.24*Math.sin(t*1.6));sol(w*.5,y0,h*.4);dedo(x,h*.3,9);l(w*.26,h*.3,w*.74,h*.3)}}
function irControles(){const c=pantalla('texto.controles',T('controles'),irAjustes),A=G.aj;let ctx='batalla';const cvs=[];
  const gs=[['trazo',T('g_trazo'),T('g_trazoD')],['carta',T('g_carta'),T('g_cartaD')],['rueda',T('g_rueda'),T('g_ruedaD')],['rescate',T('g_rescate'),T('g_rescateD')],['camara',T('g_camara'),T('g_camaraD')],['gira',T('g_gira'),T('g_giraD')]];
  c.append(el('p.nota',{},T('controlesD')),el('div.gestos',{},...gs.map(([k,n,d])=>{const v=el('canvas',{width:240,height:150});cvs.push([v,k]);return el('div.gesto',{},v,el('b',{},n),el('span',{},d))})));
  const tab=el('div.teclas'),sel=el('div.pest');const pin=()=>{sel.replaceChildren(...[['batalla',T('batalla')],['duo',T('duelo')],['plaza',T('plaza')]].map(([k,n])=>el('button',{'aria-pressed':ctx===k,onclick:()=>{ctx=k;pin()}},n)));
    tab.replaceChildren(...Object.keys(TECLAS[ctx]).map(a=>{const b=el('button.tecla',{onclick:()=>{b.textContent='…';b.classList.add('esp');const f=e=>{e.preventDefault();e.stopPropagation();document.removeEventListener('keydown',f,true);const k=e.key.toLowerCase();if(k!=='escape'&&k!=='tab'){A.teclas=A.teclas||{};const otra=Object.keys(TECLAS[ctx]).find(x=>x!==a&&Mando.tecla(ctx,x)===k);if(otra)A.teclas[ctx+'.'+otra]=Mando.tecla(ctx,a);A.teclas[ctx+'.'+a]=k;Mando.mapa=null;guardar()}pin()};document.addEventListener('keydown',f,true)}},nomTecla(Mando.tecla(ctx,a)));const d=/^u\d$|[a-z]2$/.test(a)&&a!=='t2',base=!d?a:a[0]==='u'?'t'+a.slice(1):a.slice(0,-1);return el('label',{},el('span',{},(ctx==='duo'?(d?'▶ ':'◀ '):'')+nomAccion(base)),b)}))};pin();
  c.append(el('h2',{},T('teclado')),sel,tab,el('button.chip',{onclick:()=>{A.teclas={};Mando.mapa=null;guardar();pin();sfx('toque')}},T('deFabrica')),el('h2',{},T('mandoC')),el('p',{},T('mandoD')));
  Bucle.poner((dt,t)=>{for(const [v,k] of cvs){const g=v.getContext('2d');g.lineJoin='round';dibujaGesto(g,240,150,k,G.aj.calma?.8:t)}})}
