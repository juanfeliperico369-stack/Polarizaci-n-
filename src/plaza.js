// ---------- La Plaza: opiniones que se atraen y se repelen (modelo de confianza acotada) ----------
// Cada persona tiene una opinión entre -1 y 1. Una palabra mueve a quien está cerca del foco y aleja a quien está muy lejos.
// [id, nombre, frase, alcance, fuerza, rechazo, fuerza del rechazo]
const PALABRAS=[
['pregunta','Pregunta|Question','«¿Tú qué harías?»|“What would you do?”',1.3,.13,9,0],
['puente','Puente|Bridge','«Los dos bebemos del mismo río»|“We both drink from the same river”',.75,.3,1.35,.05],
['promesa','Promesa|Promise','«A los míos no les va a faltar nada»|“My people will lack nothing”',.5,.46,1.1,.12],
['relato','Relato|Story','«Les voy a contar de una señora de aquí»|“Let me tell you about a woman from here”',9,.17,9,0],
['silencio','Silencio|Silence','(Te quedas callado. Hablan entre ellos.)|(You say nothing. They talk among themselves.)',0,0,9,0],
['grito','Grito|Shout','«¡Ya basta!»|“Enough!”',.38,.72,.8,.16],
['culpa','Señalar|Blame','«Ustedes saben quiénes fueron»|“You all know who did it”',.8,.5,.8,.3],
['verdad','Verdad|Truth','«Esto también es culpa mía»|“This is my fault too”',9,.1,9,0]
];
class PlazaJuego{
  constructor(o){this.o=o;const r=this.r=azar(o.s||1);this.n=o.n||150;this.quedan=o.palabras||8;this.g=[];const sep=o.sep??.6,ses=o.sesgo||0;
    for(let i=0;i<this.n;i++){const l=r()<.5+ses?-1:1,c=r()<(o.centro??.2);const q=c?(r()-.5)*.7:l*sep+(r()+r()-1)*.42;this.g.push({o:lim(q,-1,1),x:r(),y:r(),f:r(),v:0})}
    this.repartir()}
  repartir(){const m=this.o.meta.m,base=m==='unir'?[0,1,3,4,7,1,3,5]:m==='encender'?[6,5,2,6,4,1,2,6]:m==='duelo'?[2,1,3,0,5,7,2,1,3]:[2,1,3,0,5,2,7,4];const l=base.slice(),h=[];while(h.length<4){const i=Math.floor(this.r()*l.length),x=l.splice(i,1)[0];if(!h.includes(x))h.push(x);if(!l.length)break}this.mano=h}
  static medir(g){let a=0,b=0,sa=0,sb=0,mio=0,suyo=0;for(const p of g){if(p.o<-.2){a++;sa-=p.o}else if(p.o>.2){b++;sb+=p.o}if(p.o>.12)mio++;else if(p.o<-.12)suyo++}const n=g.length,d=((a?sa/a:0)+(b?sb/b:0))/2;return{pol:Math.round(lim(200*Math.sqrt(a*b)/n*d*1.12,0,100)),mio:Math.round(100*mio/n),suyo:Math.round(100*suyo/n),a:Math.round(100*a/n),b:Math.round(100*b/n)}}
  efecto(p,c,f){const [id,,,al,fu,re,fr]=PALABRAS[c],d=f-p.o,ad=Math.abs(d);
    if(id==='relato')return Math.abs(p.o)>.35?-p.o*fu*1.3:0;if(id==='verdad')return -p.o*fu*1.5;if(id==='silencio')return 0;
    if(id==='culpa'){const l=f>=0?1:-1;return p.o*l>-.15?(l-p.o)*fu*.7:(-l-p.o)*fr}
    if(ad<al)return d*fu*(1-.4*ad/al);if(ad>re)return -Math.sign(d)*fr*(1-Math.abs(p.o)*.6);return 0}
  murmullo(k=2){const g=this.g,r=this.r;for(let q=0;q<k;q++)for(const p of g){for(let j=0;j<3;j++){const h=g[Math.floor(r()*g.length)],d=h.o-p.o,a=Math.abs(d);if(a<.4)p.o+=d*.11;else if(a>1.15)p.o-=Math.sign(d)*.022}p.o=lim(p.o,-1,1)}}
  decir(i,f){const c=this.mano[i];for(const p of this.g)p.o=lim(p.o+this.efecto(p,c,f)*(.8+p.f*.4),-1,1);this.murmullo(PALABRAS[c][0]==='silencio'?5:2);this.quedan--;this.repartir();return this.fin()}
  prever(i,f){const c=this.mano[i],g=this.g.map(p=>({o:lim(p.o+this.efecto(p,c,f),-1,1)}));return PlazaJuego.medir(g)}
  cumple(){const m=PlazaJuego.medir(this.g),t=this.o.meta;return t.m==='unir'?m.pol<=t.x:t.m==='encender'?m.pol>=t.x:m.mio>=t.x&&m.pol<=t.y}
  /** De a dos: turnos alternos. Si la plaza se parte, pierden los dos; si se junta, ganan los dos; si no, manda quien tenga más gente. */
  finDuo(){const m=PlazaJuego.medir(this.g),t=this.o.meta;if(m.pol>=t.y)return 'parte';if(m.pol<=t.x)return 'junta';return this.quedan>0?null:m.suyo===m.mio?'junta':m.suyo>m.mio?0:1}
  fin(){if(this.o.meta.m==='duelo')return this.finDuo();if(this.cumple())return 'gana';return this.quedan<=0?'pierde':null}
}
function metaPlaza(tipo,niv){const d=niv/100;return tipo==='Pu'?{m:'unir',x:Math.round(mez(34,20,d))}:tipo==='Pe'?{m:'encender',x:Math.round(mez(62,76,d))}:{m:'ganar',x:Math.round(mez(54,62,d)),y:Math.round(mez(54,44,d))}}
const objPlaza=t=>t.m==='duelo'?T('plazaDuelo',t.x,t.y):t.m==='unir'?T('plazaUnir',t.x):t.m==='encender'?T('plazaEncender',t.x):T('plazaGanar',t.x,t.y);
function opcPlaza(tipo,niv,s){const d=niv/100;return{meta:metaPlaza(tipo,niv),s,n:150,palabras:tipo==='Pe'?7:9-Math.round(d),sep:tipo==='Pe'?.22:mez(.56,.72,d),centro:tipo==='Pe'?.55:mez(.26,.14,d),sesgo:tipo==='Pg'?mez(.04,.1,d):0,ep:Math.min(9,Math.floor((niv-1)/10))}}

/** Plaza de a dos: siete palabras para cada uno. */
/** Orden de habla: uno, dos, dos, uno… Quién empieza sale de la semilla. Así nadie lleva ventaja. */
const turnoDuo=(dichas,empieza)=>(((dichas+1)>>1)+empieza)%2;
const opcDuelo=s=>({meta:{m:'duelo',x:10,y:82},s,n:150,empieza:s%2,palabras:14,sep:.5,centro:.34,sesgo:0});

/** Pantalla de la plaza: la multitud vista desde arriba y, abajo, el eje de opiniones con el foco. */
function jugarPlaza(caja,o,fin){
  const j=new PlazaJuego(o),E=EPOCAS[o.ep];const duo=o.meta.m==='duelo',orilla=b=>L(b?'Orilla baja|Low bank':'Orilla alta|High bank');let turno=duo?o.empieza:0;let foco=o.meta.m==='ganar'?.4:duo?turno?.4:-.4:0,sel=0,acab=false,onda=0,frase='',prev=null;
  const c=el('canvas.lz',{tabindex:0,role:'img','aria-label':T('plaza')}),info=el('div.obj'),mano=el('div.mano'),dicho=el('div.dicho',{'aria-live':'polite'});
  caja.append(el('div.zona',{},c,info,dicho),mano);const Z=lienzo(c);
  for(const p of j.g){p.px=p.o;p.a=p.f*TAU}
  const pinta=()=>{const m=PlazaJuego.medir(j.g);prev=j.prever(sel,foco);const fl=(a,b)=>b===a?'':b>a?' ▲':' ▼';
    info.replaceChildren(el('b',{},objPlaza(o.meta)),el('span',{},T('polarizacion')+' ',el('strong',{},m.pol),' → '+prev.pol+fl(m.pol,prev.pol)),o.meta.m==='ganar'?el('span',{css:'color:'+claro(polo(1),.3)},m.mio+'/100 → '+prev.mio+fl(m.mio,prev.mio)):null,duo?el('span',{},el('strong',{css:'color:'+claro(polo(0),.3)},m.suyo+fl(m.suyo,prev.suyo)),' : ',el('strong',{css:'color:'+claro(polo(1),.3)},m.mio+fl(m.mio,prev.mio))):null,el('span',{},T('quedan',j.quedan)),duo?el('b.turno',{css:'--c:'+polo(turno)},(turno?'':'◀ ')+T('turnoDe',orilla(turno))+(turno?' ▶':'')):null);if(duo)mano.style.cssText='box-shadow:inset 0 6px 0 '+polo(turno);
    mano.replaceChildren(...j.mano.map((k,i)=>el('button.carta'+(i===sel?'.sel':''),{onclick:()=>{if(sel===i)decir();else{sel=i;sfx('toque');pinta()}},'aria-pressed':i===sel},el('b',{},L(PALABRAS[k][1])),el('small',{},L(PALABRAS[k][2])),i===sel?el('i',{},'▶'):null)))};
  const decir=()=>{if(acab)return;frase=L(PALABRAS[j.mano[sel]][2]);dicho.textContent=frase;onda=1;sfx(j.mano[sel]===6||j.mano[sel]===5?'golpe':'palabra');const f=j.decir(sel,foco);sel=0;if(duo&&f==null){turno=turnoDuo(o.palabras-j.quedan,o.empieza);foco=turno?.4:-.4}pinta();if(duo&&f!=null){acab=true;setTimeout(()=>{sfx(f==='junta'?'gana':f==='parte'?'pierde':'golpe');fin({gana:f==='junta'?2:f==='parte'?-1:f,...PlazaJuego.medir(j.g)})},1100);return}if(f){acab=true;setTimeout(()=>{sfx(f==='gana'?'gana':'pierde');fin({gana:f==='gana',...PlazaJuego.medir(j.g),estrellas:f==='gana'?1+(j.quedan>0)+(j.quedan>2):0})},1100)}};
  const eje=()=>({x0:Z.w*.07,x1:Z.w*.93,y:Z.h-34});
  const mueve=e=>{const b=c.getBoundingClientRect(),a=eje();foco=lim(((e.clientX-b.left)-a.x0)/(a.x1-a.x0)*2-1,-1,1);pinta()};
  let baja=false;c.onpointerdown=e=>{baja=true;c.setPointerCapture(e.pointerId);mueve(e)};c.onpointermove=e=>baja&&mueve(e);c.onpointerup=c.onpointercancel=()=>baja=false;
  c.onkeydown=e=>{const k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){foco=lim(foco+(k==='ArrowLeft'?-.08:.08),-1,1);pinta()}else if(k>='1'&&k<='4'){sel=Math.min(j.mano.length-1,+k-1);pinta()}else if(k==='Enter'||k===' ')decir();else return;e.preventDefault()};
  pinta();c.focus({preventScroll:true});
  Bucle.poner((dt,t)=>{Z.medir();const g=Z.g,w=Z.w,h=Z.h,a=eje(),hp=h-104,cx=w/2,cy=hp*.52,q=G.aj.calma?0:1;
    const m=PlazaJuego.medir(j.g),piso=g=>{capa(g,.5,'suelo');
    g.fillStyle=mezcla(E.sue,E.cielo[0],.22);g.fillRect(0,0,w,h);
    // piso de la plaza con la grieta que se abre
    capa(g,.44,'suelo');g.save();g.beginPath();g.ellipse(cx,cy,w*.47,hp*.46,0,0,TAU);g.fillStyle=mezcla(E.muro,E.sue,.35);g.fill();g.clip();g.fillStyle=trama(g,oscuro(E.sue,.2),10,1.6);g.fillRect(0,0,w,hp);
    const gr=m.pol/100*w*.09;const p=[];for(let i=0;i<=8;i++)p.push(cx+Math.sin(i*2.3)*w*.018-gr*(.6+.4*Math.sin(i*1.7)),hp*i/8);for(let i=8;i>=0;i--)p.push(cx+Math.sin(i*2.3)*w*.018+gr*(.6+.4*Math.cos(i*1.3)),hp*i/8);capa(g,.6,'suelo');poli(g,p,oscuro(E.sue,.6));g.restore();
    // la tarima con la silla
    capa(g,.2,'silla');sillaDib(g,cx,cy+hp*.09,hp*.17,o.ep,t)};if(!Luz.pinta(g,w,h,{ep:o.ep,t,hz:.02,cx:.5,piso:1,clave:'plaza',cada:.2,fps:30,quieto:G.aj.calma,dib:piso}))piso(g);
    if(onda>0){onda-=dt*1.1;g.globalAlpha=Math.max(0,onda)*.7;g.strokeStyle=mezcla(polo(0),polo(1),lim((foco+1)/2,0,1));g.lineWidth=8;g.beginPath();g.ellipse(cx,cy,(1-onda)*w*.5,(1-onda)*hp*.48,0,0,TAU);g.stroke();g.globalAlpha=1}
    const R=Math.max(3.6,Math.min(w,hp*1.3)*.0135);
    const orden=j.orden||(j.orden=j.g.slice().sort((x,y)=>x.y-y.y));
    for(const p of orden){p.px+=(p.o-p.px)*Math.min(1,dt*3);const lado=p.px,ang=(p.y-.5)*2.5,rad=.42+.55*p.x,X=cx+lado*w*.36*Math.abs(Math.cos(ang*.7))+(p.x-.5)*w*.2,Y=cy+Math.sin(ang)*hp*.4*rad+hp*.03,s=Math.sin(t*(2+Math.abs(p.o)*5)+p.a)*q*Math.abs(p.px)*2.4;
      const dx=(X-cx)/(w*.09),dy=(Y-cy)/(hp*.12),dd=dx*dx+dy*dy,e=dd<1?1/Math.sqrt(dd+.05):1,xx=cx+(X-cx)*Math.min(e,2.4),yy=Y-Math.abs(s);
      const col=mezcla(mezcla(polo(0),'#efeae0',1-Math.max(0,-p.px)),polo(1),Math.max(0,p.px));g.fillStyle='#0c0a10';g.beginPath();g.ellipse(xx,yy+R*1.1,R*1.35,R*1.15,0,0,TAU);g.fill();disco(g,xx,yy,R+1.2,'#0c0a10');disco(g,xx,yy,R,col)}
    // eje de opiniones
    const nb=41,bins=Array(nb).fill(0);for(const p of j.g)bins[Math.round((p.px+1)/2*(nb-1))]++;const mx=Math.max(8,...bins),bw=(a.x1-a.x0)/nb;g.fillStyle='rgba(8,7,12,.82)';g.fillRect(0,h-104,w,104);
    const k=PALABRAS[j.mano[sel]];for(let i=0;i<nb;i++){const op=i/(nb-1)*2-1,ef=j.efecto({o:op,f:.5},j.mano[sel],foco),H=bins[i]/mx*52;g.fillStyle=mezcla(mezcla(polo(0),'#efeae0',1-Math.max(0,-op)),polo(1),Math.max(0,op));g.fillRect(a.x0+i*bw+1,a.y-H,bw-2,H);if(Math.abs(ef)>.02){g.globalAlpha=lim(Math.abs(ef)*2.4,.18,.95);g.fillStyle='#fff';const X=a.x0+(i+.5)*bw,s=Math.sign(ef)*bw*.36;poli(g,[X-s,a.y+7,X+s,a.y+12,X-s,a.y+17],'#fff');g.globalAlpha=1}}
    g.fillStyle='#fff';g.fillRect(a.x0,a.y,a.x1-a.x0,1.5);const fx=a.x0+(foco+1)/2*(a.x1-a.x0);poli(g,[fx-9,a.y-66,fx+9,a.y-66,fx,a.y-52],'#fff','#0c0a10',2);g.globalAlpha=.5;g.fillRect(fx-1,a.y-54,2,54);g.globalAlpha=1;
  });
}
