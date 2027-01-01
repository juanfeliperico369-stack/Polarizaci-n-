// ---------- Dos jugadores en un aparato, el reto del día y la lámina para compartir ----------
let duel={t:'B',e:0};
const orillaT=i=>L(i?'Orilla baja|Low bank':'Orilla alta|High bank'); // 0 alta, 1 baja: el mismo orden de polo()
function irDuelo(){const c=pantalla('arcade',T('duelo')),D=G.duelos,cv=el('canvas');const g=(k,l)=>el('div.pest',{},...l.map(([v,t])=>el('button',{'aria-pressed':duel[k]===v,onclick:()=>{duel[k]=v;sfx('toque');irDuelo()}},t)));
  c.append(el('div.vi',{},cv),el('p.nota',{},T('dueloD')),g('t',[['B',T('batalla')],['P',T('plaza')]]),el('p',{},T(duel.t==='B'?'dueloB':'dueloP')),el('h2',{},T('escogeMomento')),g('e',EPOCAS.map((E,i)=>[i,L(E.n)])),
    D.a+D.b+D.paz?el('p.marcador',{},el('b',{css:'color:'+claro(polo(0),.2)},orillaT(0)+' '+D.a),el('b',{css:'color:'+claro(polo(1),.2)},orillaT(1)+' '+D.b),el('b',{},T('ganaronDos')+' '+D.paz)):null,
    el('button.gran',{onclick:jugarDuelo},T('jugar')));
  requestAnimationFrame(()=>{const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*2;cv.height=H*2;const q=cv.getContext('2d');q.scale(2,2);paisaje(q,W,H,duel.e,{t:1,silla:true,caps:3,quieto:true})})}
function jugarDuelo(){const e=duel.e,s=Math.floor(Math.random()*1e9),bat=duel.t==='B';Musica.pon(e,bat?.8:.35);const c=pantalla('juego',T('duelo')+' · '+L(EPOCAS[e].n),irDuelo);
  if(bat)jugarBatalla(c,{duo:true,s,ep:e,nivel:50,rival:1,fuerza:1,dano:1,pide:3,clima:climaDe(50,s)},r=>finDuelo(e,r.gana===2?2:1-r.gana,T('gente')+': '+r.resc[0]+' + '+r.resc[1]+' ✚ · '+(r.muertos[0]+r.muertos[1])+' †'));
  else jugarPlaza(c,{ep:e,...opcDuelo(s)},r=>finDuelo(e,r.gana,r.suyo+' : '+r.mio+' · '+T('polarizacion')+' '+r.pol))}
/** q: 0 gana la alta, 1 la baja, 2 los dos, -1 ninguno. */
function finDuelo(e,q,x){const D=G.duelos;if(q===2){D.paz++;logro('dosPaz')}else if(q===0)D.a++;else if(q===1)D.b++;ganarXP(q===2?14:8);if(q>=0)G.perfil.sellos+=q===2?3:1;guardar();
  hojaFin(q>=0,e,q===2?T('ganaronDos'):q<0?T('perdieronDos'):T('ganaOrilla',orillaT(q)),x,null,[[T('revancha'),jugarDuelo],[T('volver'),irDuelo]])}
// El reto del día: sale de la fecha del aparato, así que es el mismo para todos sin preguntarle a ningún servidor.
const diaN=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const retoHecho=()=>G.reto.ult===diaN()&&G.reto.est>0;
function retoDe(n){const h=huella('reto'+n);return{t:['Pu','B','D','Pg','BB','O','Pe'][((n%7)+7)%7],e:h%10,niv:30+(h>>>8)%50,s:(h>>>3)%1e9}}
const rachaDe=n=>G.reto.ult>=n-1?G.reto.racha:0;
function irReto(){const n=diaN(),R=retoDe(n),c=pantalla('arcade reto',T('reto')),cv=el('canvas'),fecha=new Date().toLocaleDateString(G.idioma,{weekday:'long',day:'numeric',month:'long'}),tipo=T({P:'plaza',B:'batalla',D:'decreto',O:'obra'}[R.t[0]]),cl=R.t[0]==='B'?climaDe(R.niv,R.s):'claro',hoy=G.reto.ult===n?G.reto.est:0;
  c.append(el('div.vi',{},cv),el('h2',{},fecha),el('p',{},el('b',{},tipo+' · '+L(EPOCAS[R.e].n)),R.t[0]==='P'?' · '+objPlaza(metaPlaza(R.t,R.niv)):cl!=='claro'?' · '+climaT(cl)+': '+climaTD(cl):''),el('p.nota',{},T('retoD')),
    el('p.marcador',{},el('b',{},T('racha',rachaDe(n))),el('b',{},T('rachaMejor',G.reto.mejor)),hoy?el('b',{},estrellasT(hoy)):null),
    el('div.fila',{},el('button.gran',{onclick:()=>jugarReto(n,R)},T(hoy?'repetir':'jugar')),hoy?el('button.chip',{onclick:()=>copiar(retoTexto(n))},T('copiarRes')):null));
  requestAnimationFrame(()=>{const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*2;cv.height=H*2;const q=cv.getContext('2d');q.scale(2,2);paisaje(q,W,H,R.e,{t:3,silla:true,caps:3,quieto:true})})}
const retoTexto=n=>`${T('titulo')} · ${T('reto')} ${new Date(n*864e5).toISOString().slice(0,10)}\n${estrellasT(G.reto.est)} · ${T('racha',G.reto.racha)}`;
/** Anota un reto ganado. Repetirlo el mismo día solo mejora las estrellas. Devuelve los sellos ganados. */
function anotaReto(n,est){const R=G.reto;if(R.ult===n){const m=est>R.est;R.est=Math.max(R.est,est);return m?1:0}R.racha=R.ult===n-1?R.racha+1:1;R.ult=n;R.est=est;R.mejor=Math.max(R.mejor,R.racha);if(R.racha>=7)logro('reto7');return 4+Math.min(6,R.racha)}
function jugarReto(n,R){Musica.pon(R.e,R.t[0]==='B'?.8:.3);abrirJuego(R.t,R.niv,R.s,R.e,T('reto'),r=>{let x='';if(r.gana){const s=anotaReto(n,r.estrellas);if(s){G.perfil.sellos+=s;ganarXP(s*3);x='✦ +'+s+' · '}x+=T('racha',G.reto.racha);guardar()}
    hojaFin(r.gana,R.e,T(r.gana?'ganaste':'perdiste'),x,r.estrellas||0,[...(r.gana?[[T('copiarRes'),()=>copiar(retoTexto(n))]]:[]),[T('repetir'),()=>jugarReto(n,R)],[T('volver'),irInicio]])},irReto,{clima:climaDe(R.niv,R.s)})}
/** Parte un texto en renglones que quepan. El japonés y el chino no llevan espacios: se parten por letra. */
function renglones(g,t,w,max=9){const cjk=/[\u3040-\u30ff\u4e00-\u9fff]/.test(t),p=cjk?[...t]:t.split(/\s+/),o=[];let a='';for(const x of p){const b=a?a+(cjk?'':' ')+x:x;if(g.measureText(b).width>w&&a){o.push(a);a=x}else a=b}if(a)o.push(a);if(o.length>max){o.length=max;o[max-1]=o[max-1].replace(/.{1,2}$/u,'')+'…'}return o}
/** Lámina de 1080 × 1350: el paisaje de la época con su luz, el panel cortado en diagonal y el texto. */
function lamina(o){const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),W=432,H=540,E=EPOCAS[o.ep],tin='#0c0a10',f=(n,p,s)=>g.font=`${n} ${p}px ${s},"Noto Sans CJK JP","Noto Sans CJK SC","Noto Sans Devanagari",sans-serif`;g.scale(2.5,2.5);
  g.save();g.beginPath();g.rect(0,0,W,300);g.clip();paisaje(g,W,300,o.ep,{t:o.ep*7+4,silla:sillaPuesta(o.ep),caps:3,quieto:true,clave:'lamina'});g.restore();
  poli(g,[-4,268,W+4,226,W+4,H+4,-4,H+4],'#eef0f2',tin,5);poli(g,[-4,268,W+4,226,W+4,238,-4,281],E.ac,tin,2);
  g.fillStyle=tin;g.textBaseline='alphabetic';let p=o.t.length>22?36:46;f(900,p,'Titulo');let l=renglones(g,o.t.toUpperCase(),W-44,2),y=300+p*.62;for(const x of l){g.fillText(x,22,y);y+=p*.92}y-=p*.36;
  if(o.sub){f(750,15,'Texto');y+=1;for(const x of renglones(g,o.sub,W-44,2)){g.fillText(x,22,y);y+=18}}y+=5;
  for(const [a,t] of o.li){if(y>482)break;let x0=22;if(a){f(800,13.5,'Texto');g.fillText(a,22,y);x0=22+Math.max(46,g.measureText(a).width+9)}f(500,13.5,'Texto');for(const x of renglones(g,t,W-22-x0,Math.max(1,Math.min(3,Math.floor((496-y)/17)+1)))){g.fillText(x,x0,y);y+=17}y+=3}
  g.fillStyle=tin;g.fillRect(0,H-32,W,32);f(900,24,'Titulo');const m=T('titulo'),mw=g.measureText(m).width;for(const i of [0,1]){g.save();g.beginPath();const q=22+mw*.5;i?poli_(g,[q+3,H-32,W,H-32,W,H,q-5,H]):poli_(g,[0,H-32,q,H-32,q-8,H,0,H]);g.clip();g.fillStyle=polo(i);g.fillText(m,22,H-8);g.restore()}
  f(600,10.5,'Texto');g.fillStyle='#eef0f2';g.textAlign='right';g.fillText('OneZero · Infinite Tree',W-16,H-12);return c}
const poli_=(g,p)=>{g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()};
/** Muestra la lámina y deja guardarla: en Android por el puente, en celulares con «compartir» y en computador como descarga. */
async function verLamina(o,nom){try{await document.fonts.load('900 40px Titulo','Aя')}catch(e){}const c=lamina(o),u=c.toDataURL('image/png'),img=el('img.lamina',{src:u,alt:o.t+'. '+(o.sub||'')});
  const guarda=async()=>{sfx('toque');if(window.PolArchivo){brindis(PolArchivo.imagen(u.slice(u.indexOf(',')+1))?T('guardada'):T('mantenImg'));return}
    const b=await new Promise(r=>c.toBlob(r,'image/png')),a=new File([b],nom+'.png',{type:'image/png'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare&&navigator.canShare({files:[a]}))try{await navigator.share({files:[a]});return}catch(e){if(e.name==='AbortError')return}
    const w=URL.createObjectURL(b);el('a',{href:w,download:nom+'.png'}).click();setTimeout(()=>URL.revokeObjectURL(w),9e3)};
  abrirHoja(T('imagen'),[img,el('button.gran',{onclick:guarda},T('guardarImg')),window.PolArchivo?null:el('p',{},T('mantenImg'))])}
function laminaCronica(n,a,cron,fin){const l=cron.filter(x=>x&&x[1]!==fin),p=l.length>6?[l[0],...l.slice(-5)]:l;verLamina({ep:epocaDe(a),t:n,sub:añoT(l.length?l[0][0]:a)+' – '+añoT(a)+(fin?' · '+L(fin):''),li:p.map(([y,t])=>[añoT(y),L(t)])},'polarizacion-'+Math.abs(Math.floor(a)))}
