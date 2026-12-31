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
const ANP=7.4;
/** La plaza como maqueta: un disco de papel, la silla en su pilar y una grieta que se abre con la polarización. */
function maquetaPlaza(caja,o){const R=azar(o.s||2),m=new Maqueta(caja,{ep:o.ep,ancho:24,fondo:21,redondo:1,paso:.24,canto:3,capas:3,hora:[.2,.45,.32,.56][(o.s||1)%4],lim:{x:[-6,6],z:[-3,5],dis:[12,60]},alt:(x,z)=>{const r=Math.hypot(x,z);return r<1.7?.75*Math.min(1,(1.7-r)*4):r<2.1?0:r>9.3?.3+(r-9.3)*.16:.05*Math.sin(x*.8)*Math.sin(z*.7)}});
  for(let i=0;i<9;i++){const a=Math.PI*(1.06+.88*i/8),x=Math.cos(a)*10.3,z=Math.sin(a)*8.9;m.casa(x,z,2.1+R()*.9,[3,0,2,4,0][i===4?0:1+(R()*4|0)],o.ep,{alto:1+R()*.45})}
  m.arb=[];for(let i=0;i<14;i++){const a=R()*TAU,z=Math.sin(a)*9.4;m.arb.push([Math.cos(a)*10.6,z,z>0?1.2:2+R(),R()<.6?10:11])}m.lamina(laminaGente(o.ep));return m}
function jugarPlaza(caja,o,fin){
  const j=new PlazaJuego(o),E=EPOCAS[o.ep];const duo=o.meta.m==='duelo',orilla=b=>L(b?'Orilla baja|Low bank':'Orilla alta|High bank');let turno=duo?o.empieza:0;let foco=o.meta.m==='ganar'?.4:duo?turno?.4:-.4:0,sel=0,acab=false,onda=0,frase='',prev=null;
  const c=el('canvas.lz',{tabindex:0,role:'img','aria-label':T('plaza')}),info=el('div.obj'),mano=el('div.mano'),dicho=el('div.dicho',{'aria-live':'polite'});
  const zona=el('div.zona',{},c,info,dicho);caja.append(zona,mano);const Z=lienzo(c);
  for(const p of j.g){p.px=p.o;p.a=p.f*TAU}
  let m3=null;const en3=()=>{if(!Papel.activa()){if(m3){m3=null;Papel.cv&&Papel.cv.remove()}return null}if(!m3){m3=maquetaPlaza(zona,o);encuadra()}return m3},encuadra=()=>{const a=Z.w/Math.max(1,Z.h),q=m3.meta;q.dis=lim(Math.max(9.4/(Math.tan(.31)*a),26),20,58);q.pit=a<1?.74:.6;q.z=a<1?1.6:1.9;Object.assign(m3.cam,q,G.aj.calma?{}:{dis:q.dis*1.4,pit:1.12})};
  const pinta=(solo)=>{const m=PlazaJuego.medir(j.g);prev=j.prever(sel,foco);const fl=(a,b)=>b===a?'':b>a?' ▲':' ▼';
    info.replaceChildren(el('b',{},objPlaza(o.meta)),el('span',{},T('polarizacion')+' ',el('strong',{},m.pol),' → '+prev.pol+fl(m.pol,prev.pol)),o.meta.m==='ganar'?el('span',{css:'color:'+claro(polo(1),.3)},m.mio+'/100 → '+prev.mio+fl(m.mio,prev.mio)):null,duo?el('span',{},el('strong',{css:'color:'+claro(polo(0),.3)},m.suyo+fl(m.suyo,prev.suyo)),' : ',el('strong',{css:'color:'+claro(polo(1),.3)},m.mio+fl(m.mio,prev.mio))):null,el('span',{},T('quedan',j.quedan)),duo?el('b.turno',{css:'--c:'+polo(turno)},(turno?'':'◀ ')+T('turnoDe',orilla(turno))+(turno?' ▶':'')):null);if(duo)mano.style.cssText='box-shadow:inset 0 6px 0 '+polo(turno);if(solo===true)return;
    mano.replaceChildren(...j.mano.map((k,i)=>el('button.carta'+(i===sel?'.sel':''),{onclick:()=>{if(sel===i)decir();else{sel=i;sfx('toque');pinta()}},'aria-pressed':i===sel},el('b',{},L(PALABRAS[k][1])),el('small',{},L(PALABRAS[k][2])),i===sel?el('i',{},'▶'):null)));[...mano.children].forEach((b,i)=>cartaAlMundo(b,c,{puede:()=>!acab,pasa:(X,Y)=>{sel=i;apunta(X,Y)},suelta:(X,Y)=>{sel=i;apunta(X,Y);G.vistoA.palabra=1;decir()},anula:()=>pinta()}))};
  const decir=()=>{if(acab)return;frase=L(PALABRAS[j.mano[sel]][2]);dicho.textContent=frase;onda=1;sfx(j.mano[sel]===6||j.mano[sel]===5?'golpe':'palabra');const f=j.decir(sel,foco);sel=0;if(duo&&f==null){turno=turnoDuo(o.palabras-j.quedan,o.empieza);foco=turno?.4:-.4}pinta();if(duo&&f!=null){acab=true;setTimeout(()=>{sfx(f==='junta'?'gana':f==='parte'?'pierde':'golpe');fin({gana:f==='junta'?2:f==='parte'?-1:f,...PlazaJuego.medir(j.g)})},1100);return}if(f){acab=true;setTimeout(()=>{sfx(f==='gana'?'gana':'pierde');fin({gana:f==='gana',...PlazaJuego.medir(j.g),estrellas:f==='gana'?1+(j.quedan>0)+(j.quedan>2):0})},1100)}};
  const eje=()=>({x0:Z.w*.07,x1:Z.w*.93,y:Z.h-34});
  /** Apuntar: sobre el eje de abajo o directamente sobre la gente. */
  const apunta=(x,y)=>{const a=eje();foco=lim(m3&&y<Z.h-104?m3.toca(x,y)[0]/ANP:(x-a.x0)/(a.x1-a.x0)*2-1,-1,1);pinta(true)};
  gestos(c,()=>m3,{baja(x,y){if(!m3||y>Z.h-104||Math.abs(m3.toca(x,y)[0]/ANP-foco)<.16){apunta(x,y);return true}return false},mueve:apunta,suelta(){},toca:apunta});
  const ACC={izq:()=>{foco=lim(foco-.08,-1,1);pinta(true)},der:()=>{foco=lim(foco+.08,-1,1);pinta(true)},decir,giraI:()=>{if(m3)m3.meta.yaw-=.22},giraD:()=>{if(m3)m3.meta.yaw+=.22},acerca:()=>{if(m3)m3.meta.dis*=.86},aleja:()=>{if(m3)m3.meta.dis*=1.16}};
  Mando.pon(c,'plaza',a=>{if(acab)return;if(ACC[a])ACC[a]();else if(a[0]==='t'){const i=+a[1]-1;if(i>=j.mano.length)return;if(i===sel)decir();else{sel=i;pinta()}}},(dx,dy)=>{if(m3){m3.meta.yaw+=dx*.035;m3.meta.pit+=dy*.025}});
  pinta();c.focus({preventScroll:true});
  const D0=azar(o.s||1),sit=j.g.map(p=>{const ang=(p.y-.5)*2.6,rad=.4+.6*p.x;return{a:Math.abs(Math.cos(ang*.62)),d:(p.x-.5)*4.6,z:Math.sin(ang)*7*rad+.6,t:D0()*4|0,s:1.75+D0()*.45}});let gri=0;
  const escena3=(m,dt,t)=>{const M=m3,k=PALABRAS[j.mano[sel]];M.mover(dt);gri+=(m.pol/100-gri)*Math.min(1,dt*1.6);const gap=.12+gri*1.75;M.gri=[gap,.5+gri*2.6,1.75,0];
    const eje=z=>Math.sin(z*.9)*.35+Math.sin(z*2.3)*.14;M.pon(0,M.piso(0,0)-.08,.02,3.6,3.6,[10,3]);
    j.g.forEach((p,i)=>{const s=sit[i];p.px+=(p.o-p.px)*Math.min(1,dt*3);let x=p.px*ANP*s.a+s.d,z=s.z;const e=eje(z),L=gap+.35,q=x-e;if(Math.abs(q)<L)x=e+(q<0?-1:1)*(L+Math.abs(q)*.2);const r=Math.hypot(x,z);if(r<2.5){x*=2.5/Math.max(r,.2);z*=2.5/Math.max(r,.2)}const R=Math.hypot(x,z);if(R>9){x*=9/R;z*=9/R}
      const f=Math.abs(p.px),y=M.piso(x,z)+(G.aj.calma?0:Math.abs(Math.sin(t*(2+f*5)+p.a))*f*f*.32),n=Math.round(lim(p.px*2.4,-2,2))+2,al=f>.55&&Math.sin(t*1.3+p.a*2)>-.3;s.X=x;s.Y=y+s.s;s.Z=z;M.pon(x,y-.05,z,s.s,s.s,[(al?5:0)+n,s.t],{esp:x>0,rot:G.aj.calma?0:Math.sin(t*3+p.a)*.05*f,fl:onda>0&&Math.abs(p.px-foco)<k[3]?onda*.35:0})});
    for(const a of M.arb)M.pon(a[0],M.piso(a[0],a[1])-.03,a[1],a[2],a[2],[a[3],0],{rot:Math.sin(t+a[0])*(G.aj.calma?0:.02)});for(let i=0;i<5;i++){const q=((t*.7+i*6.1)%30)-15;M.pon(q,5+i*.4+Math.sin(t+i)*.3,-5+i*1.6,.8,.8,[(t*5+i|0)%2?13:14,0])}
    if(gri>.62)for(const [i,x] of [[0,-6.6],[1,6.4],[2,-3.2]])M.pon(x,M.piso(x,-6.6),-6.6,1.3,1.3,[15,(t*6+i|0)%2],{luz:1});
    return M.pintar(Z.w,Z.h,t,dt)};
  const encima=(g,w,h,m,dt,t)=>{const M=m3,k=PALABRAS[j.mano[sel]],al=lim(k[3]||.5,.12,1.2),X=foco*ANP,aro=(r,rz,l)=>{g.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,x=lim(X+Math.cos(a)*r,-10,10),z=Math.sin(a)*rz+.4,p=M.ver(x,M.alt(x,z)+.05,z);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}g.lineWidth=l;g.stroke()};
    const col=claro(mezcla(polo(0),polo(1),lim((foco+1)/2,0,1)),.35);g.strokeStyle=col;g.setLineDash([10,7]);g.lineDashOffset=G.aj.calma?0:-t*14;aro(al*ANP,8,3);g.setLineDash([]);if(onda>0){onda-=dt*.8;g.globalAlpha=lim(onda,0,1);g.strokeStyle='#fff';aro((1-onda)*al*ANP*1.2,(1-onda)*9,7);g.globalAlpha=1}
    // hacia dónde se movería cada quien
    j.g.forEach((p,i)=>{const e=j.efecto(p,j.mano[sel],foco);if(Math.abs(e)<.05||acab)return;const s=sit[i],q=M.ver(s.X,s.Y+.12,s.Z),d=Math.sign(e)*lim(q[2]*.16,3,6)*(1+Math.min(1,Math.abs(e)*1.6));poli(g,[q[0]-d*.7,q[1]-4,q[0]+d,q[1],q[0]-d*.7,q[1]+4],e*p.o<0?'#fff':claro(polo(e<0?0:1),.15),'#0c0a10',1.4)});
    if(!G.vistoA.palabra&&!duo&&!acab&&onda<=0){const f=(t*.5)%1.3,q=Math.min(1,f),a=[w*.13+sel*w*.25,h+10],b=[w*.62,h*.4],p=[];for(let i=0;i<=12*q;i++){const z=i/12;p.push([mez(a[0],b[0],z)+Math.sin(z*Math.PI)*24,mez(a[1],b[1],z)])}flecha(g,p,'#fff',4);const z=p[p.length-1];disco(g,z[0],z[1],15,'#0c0a10');disco(g,z[0],z[1],12,'#ffd23c')}
    if(onda>0&&frase){const p=M.ver(0,M.piso(0,0)+3.7,0),n=lim(w/18,17,30);letrero(g,w/2+(p[0]-w/2)*.3,Math.max(96,p[1]),frase.length>30?frase.slice(0,frase.lastIndexOf(' ',30))+'…':frase,duo?turno:foco<0?0:1,onda*2,Math.min(n,w*1.9/Math.min(31,frase.length)))}};
  Bucle.poner((dt,t)=>{Z.medir();const g=Z.g,w=Z.w,h=Z.h,a=eje(),hp=h-104,cx=w/2,cy=hp*.52,q=G.aj.calma?0:1;
    if(en3()&&Z.nuevo){Z.nuevo=false;if(m3.tam&&Math.abs(m3.tam-w/h)>.15)encuadra();m3.tam=w/h}
    const m=PlazaJuego.medir(j.g);let tres=false;if(m3){tres=escena3(m,dt,t);if(!tres&&!Papel.ok){m3=null;Papel.cv.remove()}}if(tres){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(Z.dpr,0,0,Z.dpr,0,0);encima(g,w,h,m,dt,t)}else{const piso=g=>{capa(g,.5,'suelo');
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
      const col=mezcla(mezcla(polo(0),'#efeae0',1-Math.max(0,-p.px)),polo(1),Math.max(0,p.px));g.fillStyle='#0c0a10';g.beginPath();g.ellipse(xx,yy+R*1.1,R*1.35,R*1.15,0,0,TAU);g.fill();disco(g,xx,yy,R+1.2,'#0c0a10');disco(g,xx,yy,R,col)}}
    // eje de opiniones
    const nb=41,bins=Array(nb).fill(0);for(const p of j.g)bins[Math.round((p.px+1)/2*(nb-1))]++;const mx=Math.max(8,...bins),bw=(a.x1-a.x0)/nb;g.fillStyle='rgba(8,7,12,.82)';g.fillRect(0,h-104,w,104);
    const k=PALABRAS[j.mano[sel]];for(let i=0;i<nb;i++){const op=i/(nb-1)*2-1,ef=j.efecto({o:op,f:.5},j.mano[sel],foco),H=bins[i]/mx*52;g.fillStyle=mezcla(mezcla(polo(0),'#efeae0',1-Math.max(0,-op)),polo(1),Math.max(0,op));g.fillRect(a.x0+i*bw+1,a.y-H,bw-2,H);if(Math.abs(ef)>.02){g.globalAlpha=lim(Math.abs(ef)*2.4,.18,.95);g.fillStyle='#fff';const X=a.x0+(i+.5)*bw,s=Math.sign(ef)*bw*.36;poli(g,[X-s,a.y+7,X+s,a.y+12,X-s,a.y+17],'#fff');g.globalAlpha=1}}
    g.fillStyle='#fff';g.fillRect(a.x0,a.y,a.x1-a.x0,1.5);const fx=a.x0+(foco+1)/2*(a.x1-a.x0);poli(g,[fx-9,a.y-66,fx+9,a.y-66,fx,a.y-52],'#fff','#0c0a10',2);g.globalAlpha=.5;g.fillRect(fx-1,a.y-54,2,54);g.globalAlpha=1;
  });
}
