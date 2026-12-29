// ---------- Dibujo: tinta, trama de puntos, edificios, retratos, la Silla y los paisajes ----------
const POLOS=[['#ff6b2c','#17b3a3'],['#ffc21a','#3f6fff'],['#ff4f8b','#b9e34a']];
const polo=i=>POLOS[G.aj.daltonico][i];
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mzc={};
function mezcla(a,b,t){t=Math.round(t*32)/32;const k=a+b+t;if(mzc[k])return mzc[k];const x=hex(a),y=hex(b);return mzc[k]='#'+x.map((v,i)=>Math.round(mez(v,y[i],t)).toString(16).padStart(2,'0')).join('')}
const oscuro=(c,t=.45)=>{const r=mezcla(c,'#0a0a10',t);if(t>.3)OSC.add(r);return r}, claro=(c,t=.35)=>mezcla(c,'#ffffff',t);
const tramas={};
/** Trama de puntos de imprenta, en diagonal. */
function trama(g,c,paso=6,r=1.5){const k=c+paso+'/'+r;if(!tramas[k]){const q=document.createElement('canvas');q.width=q.height=paso*2;const h=q.getContext('2d');h.fillStyle=c;for(const [x,y] of [[0,0],[paso*2,0],[0,paso*2],[paso*2,paso*2],[paso,paso]]){h.beginPath();h.arc(x,y,r,0,TAU);h.fill()}tramas[k]=q}return g.createPattern(tramas[k],'repeat')}
function poli(g,p,f,s,w){g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.lineJoin='round';g.stroke()}}
const disco=(g,x,y,r,f)=>{g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fillStyle=f;g.fill()};

/* Edificios por piezas, en unidades de 0 a 100 desde el piso:
   C caja · D caja oscura · T techo de dos aguas · K cúpula · A almenas · P columnas · V ventanas · H chimenea · R choza · N mástil · L luz · S silo · F surcos · B bandera · O disco · E punta */
const ED=[
['R10,0,80,72','F0,0,100,16 F0,18,100,14','R22,0,56,52 H46,46,10,20','D30,0,40,14 D36,14,28,60 L44,26,12,6 L44,40,12,6 L44,54,12,6','E0,0,14,60 E14,0,14,66 E28,0,14,58 E42,0,14,68 E56,0,14,60 E70,0,14,66 E84,0,14,58'],
['C5,0,90,42 T0,42,100,18 V14,10,70,20','F0,0,100,16 K10,14,24,26 K40,14,24,30 K68,14,24,24','C10,0,60,40 T5,40,70,16 H76,0,16,56','D0,0,100,8 P8,8,84,44 T0,52,100,26','A5,0,90,40 A0,0,22,62 A78,0,22,62 B46,40,8,34'],
['C12,0,76,50 T4,50,92,42 V20,12,60,26','C34,0,32,56 T28,56,44,22 O50,60,44,0','C8,0,84,52 T2,52,96,26 V16,8,68,34 L42,6,16,20','C28,0,44,58 E28,58,20,42 E52,58,20,42 O50,42,14,0 E6,0,18,50 E76,0,18,50','A14,0,72,46 A0,0,24,74 A76,0,24,74 B8,74,8,22'],
['C10,0,80,58 T4,58,92,18 V18,8,64,42 D18,28,64,5','F0,0,100,14 C24,12,52,34 T18,46,64,18','C0,0,46,38 T0,38,46,18 N64,0,4,92 E54,40,32,46','C10,0,80,48 K28,48,44,30 V18,10,64,28','A0,0,100,36 A34,36,32,34 K40,70,20,18 B46,84,8,14'],
['C6,0,88,52 T0,52,100,20 V14,10,72,30 L42,0,16,22','F0,0,100,16 F0,18,100,12 C60,28,34,24 T56,52,42,16','C8,0,64,42 T2,42,76,18 H78,0,16,82','C4,0,92,46 P30,0,40,46 T26,46,48,20 B46,64,8,30','C0,0,100,40 A34,40,32,26 V8,10,84,18 B46,64,8,30'],
['C14,0,72,88 V20,8,60,74 D14,88,72,5','S6,0,26,76 S36,0,26,88 S66,0,26,70','C0,0,62,46 E0,46,20,18 E20,46,20,18 E40,46,20,18 V6,8,50,26 H68,0,12,100 H84,0,12,86','C2,0,96,50 V8,8,84,34 C40,50,20,38 E38,88,24,12 O50,70,12,0','D0,0,100,44 K8,44,38,20 K54,44,38,20 V8,10,84,16'],
['C20,0,60,96 V26,6,48,84','K6,0,40,44 K52,0,40,36 F0,0,100,8','S4,0,24,52 S32,0,24,64 H64,0,8,100 H78,0,8,80 L60,20,34,5','C6,0,88,34 K34,34,34,32 V12,8,76,16 N50,60,3,36','D10,0,80,18 S38,18,24,66 E38,84,24,16 L42,48,16,5'],
['C24,0,52,100 V30,4,40,92 L24,97,52,3','K4,0,92,50 V14,6,72,24','D4,0,92,58 V10,8,80,42 L4,55,92,3 N20,58,2,16 N78,58,2,24','C0,0,40,52 C44,0,54,34 V6,8,28,38 V50,8,42,18 O78,46,26,0 L0,50,40,3','D8,0,84,24 L8,22,84,3 O28,42,20,0 O72,42,20,0 N50,24,3,48'],
['C10,0,80,34 D16,34,60,16 E62,34,26,22 V20,6,50,18','D0,0,100,12 K8,12,18,22 K32,12,22,32 K62,12,28,26','D0,0,44,30 D22,30,44,20 D50,0,46,34 H80,34,8,34','C8,0,84,44 L44,14,12,20 L36,21,28,6 D8,44,84,6','E0,0,20,44 E16,0,20,58 E36,0,20,40 E56,0,20,60 E78,0,20,44 D0,18,100,5'],
['K10,0,80,60 K30,40,40,54 V24,8,52,34 L48,20,6,60','S8,0,20,80 S38,0,20,94 S68,0,20,74 L8,40,20,4 L38,52,20,4 L68,36,20,4','D20,0,60,26 O50,64,62,0 L46,26,8,20','C14,0,72,30 K16,30,68,46 L47,40,8,50','D30,0,40,20 K4,20,92,70 L48,20,5,68']
];
function edificio(g,x,b,w,h,tipo,ep,o={}){
  const E=EPOCAS[ep],mu=o.muro||E.muro,te=o.techo||E.techo,ti=E.tin,lu=ep>=7?E.ac:'#ffd98a',lw=Math.max(1,w/42),noche=ep===7||ep===9||ep===8;
  const caja=(X,Y,W,H,c)=>{g.fillStyle=c;g.fillRect(X,Y,W,H);g.fillStyle=oscuro(c,.38);g.fillRect(X+W*.62,Y,W*.38,H);g.strokeRect(X,Y,W,H)};
  g.lineWidth=lw;g.strokeStyle=ti;g.lineJoin='round';
  for(const pz of ED[ep][tipo].split(' ')){const [a,c,d,e]=pz.slice(1).split(',').map(Number),X=x+a*w/100,W=d*w/100,H=e*h/100,Y=b-c*h/100-H;
    switch(pz[0]){
    case 'C':caja(X,Y,W,H,mu);break;case 'D':caja(X,Y,W,H,oscuro(te,.2));break;
    case 'T':poli(g,[X,Y+H,X+W*.5,Y,X+W,Y+H],te,ti,lw);poli(g,[X+W*.5,Y,X+W,Y+H,X+W*.6,Y+H],oscuro(te,.4));break;
    case 'E':poli(g,[X,Y+H,X+W*.5,Y,X+W,Y+H],te,ti,lw);poli(g,[X+W*.5,Y,X+W,Y+H,X+W*.55,Y+H],oscuro(te,.45));break;
    case 'K':g.beginPath();g.ellipse(X+W/2,Y+H,W/2,H,0,Math.PI,TAU);g.closePath();g.fillStyle=te;g.fill();g.stroke();g.beginPath();g.ellipse(X+W/2,Y+H,W/2,H,0,-Math.PI*.38,0);g.lineTo(X+W*.6,Y+H);g.fillStyle=oscuro(te,.4);g.fill();break;
    case 'A':{caja(X,Y+H*.1,W,H*.9,mu);const n=Math.max(3,Math.round(W/(w*.09)))|1,q=W/n;for(let i=0;i<n;i+=2){g.fillStyle=mu;g.fillRect(X+i*q,Y,q,H*.12);g.strokeRect(X+i*q,Y,q,H*.12)}break}
    case 'P':{const n=5;g.fillStyle=oscuro(mu,.5);g.fillRect(X,Y,W,H);for(let i=0;i<n;i++)caja(X+W*(i/(n-1))*.9,Y,W*.1,H,mu);break}
    case 'V':{const nx=Math.max(2,Math.round(W/(w*.16))),ny=Math.max(1,Math.round(H/(h*.13))),q=W/nx,r=H/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const on=((i*7+j*13+(o.s||0))%5)<(noche?3:2);g.fillStyle=on?lu:oscuro(mu,.65);g.fillRect(X+i*q+q*.22,Y+j*r+r*.2,q*.5,r*.58)}break}
    case 'H':caja(X,Y,W,H,ep>4?'#6b625a':mu);if(o.t!=null)for(let i=0;i<4;i++){const f=(o.t*.18+i/4)%1;g.globalAlpha=(1-f)*.5;disco(g,X+W/2+Math.sin(f*5+i)*w*.05+f*w*.18,Y-f*h*.5,w*(.04+f*.09),ep>4?'#2b2620':'#e8e0d0')}g.globalAlpha=1;break;
    case 'R':g.beginPath();g.moveTo(X,Y+H);g.quadraticCurveTo(X+W*.08,Y+H*.4,X+W/2,Y);g.quadraticCurveTo(X+W*.92,Y+H*.4,X+W,Y+H);g.closePath();g.fillStyle=mu;g.fill();g.stroke();g.beginPath();g.moveTo(X+W/2,Y);g.quadraticCurveTo(X+W*.92,Y+H*.4,X+W,Y+H);g.lineTo(X+W*.66,Y+H);g.closePath();g.fillStyle=te;g.fill();poli(g,[X+W*.36,Y+H,X+W*.4,Y+H*.58,X+W*.56,Y+H*.58,X+W*.6,Y+H],ti);break;
    case 'N':g.fillStyle=ti;g.fillRect(X,Y,Math.max(1.5,W),H);if(ep>5)disco(g,X+W/2,Y,w*.025,E.ac);break;
    case 'L':g.fillStyle=lu;g.fillRect(X,Y,W,H);break;
    case 'S':g.beginPath();g.moveTo(X,Y+H);g.lineTo(X,Y+W/2);g.arc(X+W/2,Y+W/2,W/2,Math.PI,0);g.lineTo(X+W,Y+H);g.closePath();g.fillStyle=mu;g.fill();g.stroke();g.fillStyle=oscuro(mu,.4);g.fillRect(X+W*.6,Y+W*.4,W*.38,H-W*.4);break;
    case 'F':{g.fillStyle=oscuro(E.sue,.1);g.fillRect(X,Y,W,H);for(let i=0;i<9;i++){const q=X+W*(i+.5)/9;poli(g,[q-w*.035,Y+H,q,Y+H*.05-h*.03,q+w*.035,Y+H],ep===8?'#cfd8a0':mezcla('#5f8f3a',E.ac,.3))}break}
    case 'B':{g.fillStyle=ti;g.fillRect(X,Y,Math.max(1.5,w*.02),H);const o2=o.t!=null?Math.sin(o.t*3)*H*.06:0;g.fillStyle=polo(0);g.fillRect(X+w*.02,Y+o2,W*2.2,H*.22);g.fillStyle=polo(1);g.fillRect(X+w*.02,Y+H*.22+o2,W*2.2,H*.22);break}
    case 'O':{const R=W/2,cx=X,cy=b-c*h/100;if(ep===2&&tipo===1){g.save();g.translate(cx,cy);g.rotate((o.t||0)*.5);for(let i=0;i<4;i++){g.rotate(Math.PI/2);poli(g,[0,-w*.02,R,-w*.09,R,w*.02,0,w*.02],'#efe6d0',ti,lw*.7)}g.restore()}
      else if(ep===9){disco(g,cx,cy,R,'#fff');disco(g,cx,cy,R*.8,te);g.beginPath();g.arc(cx,cy,R,0,TAU);g.stroke()}else{disco(g,cx,cy,R,lu);g.beginPath();g.arc(cx,cy,R,0,TAU);g.stroke();g.beginPath();g.moveTo(cx-R,cy);g.lineTo(cx+R,cy);g.moveTo(cx,cy-R);g.lineTo(cx,cy+R);g.stroke()}}
    }}
}
/** El puente entre orillas, según la época. */
function puenteDib(g,x1,x2,y,h,ep,niv,t){const ti=EPOCAS[ep].tin,m=EPOCAS[ep].muro,W=x2-x1,lw=Math.max(1.5,h*.03);g.strokeStyle=ti;g.lineWidth=lw;
  if(!niv){g.setLineDash([4,6]);g.globalAlpha=.5;g.beginPath();g.moveTo(x1,y);g.lineTo(x2,y);g.stroke();g.setLineDash([]);g.globalAlpha=1;return}
  const comba=(d,c,w)=>{g.beginPath();g.moveTo(x1,y);g.quadraticCurveTo((x1+x2)/2,y+d,x2,y);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  if(ep===0||ep===4||ep===7){const s=Math.sin(t*1.3)*h*.03;comba(h*.16+s,ti,lw*2.4);comba(h*.16+s,ep===7?EPOCAS[7].ac:ep===4?'#e08a4a':'#e8cf9a',lw*1.3);if(ep===7){const f=(t*.5)%1,q=x1+W*f;disco(g,q,y+4*(h*.08+s/2)*f*(1-f),lw*1.8,'#fff')}
    if(ep===4)for(const q of [x1,x2]){g.fillStyle=ti;g.fillRect(q-lw,y-h*.25,lw*2,h*.4)}if(niv>2)comba(h*.24+s,ti,lw)}
  else if(ep<=2){g.fillStyle=m;g.fillRect(x1-4,y-h*.05,W+8,h*.13);g.strokeRect(x1-4,y-h*.05,W+8,h*.13);const n=3;for(let i=0;i<=n;i++){const q=x1+W*i/n;g.fillStyle=oscuro(m,.25);g.fillRect(q-W*.045,y+h*.08,W*.09,h*.36);g.strokeRect(q-W*.045,y+h*.08,W*.09,h*.36)}if(ep===2)edificio(g,(x1+x2)/2-h*.14,y,h*.28,h*.5,4,2,{t})}
  else if(ep===3){for(let i=0;i<5;i++){const q=x1+W*(i+.5)/5,o=Math.sin(t*2+i)*h*.02;poli(g,[q-W*.09,y+h*.05+o,q+W*.09,y+h*.05+o,q+W*.06,y+h*.16+o,q-W*.06,y+h*.16+o],'#8a5a34',ti,lw)}g.fillStyle='#c79a63';g.fillRect(x1,y-h*.01,W,h*.05)}
  else if(ep===5||ep===6){g.fillStyle=oscuro(m,.2);g.fillRect(x1-4,y-h*.02,W+8,h*.07);g.strokeRect(x1-4,y-h*.02,W+8,h*.07);const a=h*.5;for(const q of [x1+W*.2,x1+W*.8]){g.fillStyle=ti;g.fillRect(q-lw*1.5,y-a,lw*3,a+h*.3)}g.beginPath();g.moveTo(x1,y);g.quadraticCurveTo(x1+W*.12,y-a*.6,x1+W*.2,y-a);g.quadraticCurveTo(x1+W*.5,y+a*.5,x1+W*.8,y-a);g.quadraticCurveTo(x1+W*.88,y-a*.6,x2,y);g.strokeStyle=ti;g.lineWidth=lw;g.stroke();if(ep===5)for(let i=0;i<8;i++){g.beginPath();g.moveTo(x1+W*i/8,y);g.lineTo(x1+W*(i+.5)/8,y+h*.12);g.lineTo(x1+W*(i+1)/8,y);g.stroke()}}
  else if(ep===8){comba(h*.1,ti,lw*4);comba(h*.1,'#b9c79a',lw*2.6);for(let i=1;i<9;i++){const q=x1+W*i/9;poli(g,[q-W*.03,y+h*.06,q+W*.03,y+h*.06,q,y+h*(.15+.02*Math.sin(t*2+i))],i%2?polo(0):polo(1))}}
  else{const a=.6+.3*Math.sin(t*2);g.globalAlpha=a;g.fillStyle='#fff';g.fillRect(x1,y-h*.02,W,h*.03);g.globalAlpha=a*.5;g.fillStyle=EPOCAS[9].ac;g.fillRect(x1,y-h*.05,W,h*.09);g.globalAlpha=1}}
/** Paisaje de cada época: dos orillas y un río que las parte. o: {t,s,silla,caps} */
function escena(g,w,h,ep,o={}){
  const E=EPOCAS[ep],t=o.t||0,r=azar((o.s||1)*77+ep*13),hz=h*.56,cx=w*(o.cx||.5),u=Math.min(w,h*1.4);
  if(!o.luz)for(let i=0;i<6;i++){g.fillStyle=mezcla(E.cielo[1],E.cielo[0],i/5);g.fillRect(0,hz*i/6,w,hz/6+1)}
  const sx=cx+w*.17*(ep%2?1:-1),sy=hz*.42,sr=u*.12;
  if(ep===9&&!o.luz){for(let i=0;i<70;i++){g.globalAlpha=.4+.6*Math.abs(Math.sin(t+i));g.fillStyle='#fff';g.fillRect(r()*w,r()*hz*.9,1.6,1.6)}g.globalAlpha=1}
  if(!o.luz){g.save();g.globalAlpha=.55;disco(g,sx,sy,sr*1.75,trama(g,E.sol,7,1.7));g.restore()}
  capa(g,.86,'casa');  if(ep===9){const y=sy+Math.sin(t*.5)*4;disco(g,cx,y,u*.17,E.tin);g.save();g.beginPath();g.arc(cx,y,u*.17,-Math.PI/2,Math.PI/2);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(cx,y,u*.115,0,TAU);g.fillStyle=E.ac;g.fill();g.beginPath();g.arc(cx,y,u*.115,-Math.PI/2,Math.PI/2);g.fillStyle=E.tin;g.fill();g.restore();disco(g,cx,y,u*.05,'#fff')}
  else if(!o.luz)disco(g,sx,sy,sr,E.sol);
  // montañas de las dos orillas
  for(const l of [-1,1]){for(let k=0;k<2;k++){capa(g,k?.7:.84,'monte');const c=k?E.lej:mezcla(E.lej,E.cielo[0],.45),p=[cx+l*w*(.03+k*.02),hz];let x=cx+l*w*(.06+k*.02);while(l<0?x>-40:x<w+40){p.push(x,hz-h*(.05+r()*.15)*(k?.7:1.15));x+=l*w*(.05+r()*.08)}p.push(l<0?-40:w+40,hz);poli(g,p,c)}}
  // caserío
  const N=o.caps??3;for(let c=0;c<N;c++){const f=c/Math.max(1,N-1||1),zz=.56-f*.2;capa(g,zz,'casa');const by=hz+h*(.01+f*.13),es=u*(.07+f*.1);for(const l of [-1,1]){let x=cx+l*(w*.05+f*w*.12+es*.2);let n=0;while((l<0?x>-es:x<w+es)&&n++<14){const tp=[0,0,2,3,0,1,4][Math.floor(r()*7)],e=es*(.7+r()*.5);edificio(g,l<0?x-e:x,by,e,e*(tp===1?.6:1.15),tp,ep,{t:c===N-1?t:null,s:n,techo:n%3===1?polo(l<0?0:1):E.techo});x+=l*(e*1.08+r()*es*.3)}}
    capa(g,zz-.02,'suelo');g.fillStyle=mezcla(E.lej,E.sue,.4+f*.6);g.fillRect(0,by,w,h*.16)}
  capa(g,.3,'suelo');g.fillStyle=E.sue;g.fillRect(0,hz+h*.14,w,h);
  g.fillStyle=trama(g,oscuro(E.sue,.5),8,2);g.fillRect(0,hz+h*.3,w,h);
  // río
  capa(g,.29,'agua');  const agua=mezcla(E.cielo[1],E.cielo[0],.35);poli(g,[cx-w*.012,hz,cx+w*.012,hz,cx+w*.05,hz+h*.16,cx+w*.2,h+4,cx-w*.2,h+4,cx-w*.05,hz+h*.16],agua,E.tin,2);
  for(let i=0;i<16;i++){const f=((i/16+t*.05)%1),y=hz+(h-hz)*f*f,a=w*.17*f*f+2;g.globalAlpha=.55;g.fillStyle=i%3?E.cielo[0]:E.sol;g.fillRect(cx-a*.7+a*1.1*((i*37%10)/10),y,a*.35,1+f*3)}g.globalAlpha=1;
  capa(g,.27,'casa');puenteDib(g,cx-w*.062,cx+w*.062,hz+h*.17,h*.16,ep,2,t);
  capa(g,.16,'silla');if(o.silla)sillaDib(g,cx,h*.97,u*.34,o.silla===true?ep:o.silla,t);
}
/** La Silla: diez cuerpos, uno por época. (x,y) es el piso, s la altura. */
const SILLAS=['piedra','altar','trono','cubierta','estudio5','caoba','giro','aro','remiendo','fragmento'];
const SILLA_NOM=['La piedra|The stone','El altar|The altar','El trono|The throne','La de cubierta|The deck chair','La republicana|The republican','La de caoba|The mahogany','La que gira|The swivel','La del aro|The ring light','La remendada|The mended','Los fragmentos|The fragments'];
function sillaDib(g,x,y,s,v,t=0){const L=Math.max(1.5,s*.016),k='#0c0a10',P=(p,c)=>poli(g,p.map((q,i)=>i%2?y-q*s:x+q*s),c,k,L),R=(a,b,c,d,q)=>P([a,b,a+c,b,a+c,b+d,a,b+d],q);
  const A=polo(0),B=polo(1);g.save();g.globalAlpha=.35;g.beginPath();g.ellipse(x,y,s*.42,s*.06,0,0,TAU);g.fillStyle=k;g.fill();g.restore();
  switch(v){
  case 0:P([-.36,0,-.4,.2,-.28,.32,.24,.34,.38,.22,.34,0],'#a88a72');P([.02,0,.06,.33,.24,.34,.38,.22,.34,0],'#4a352e');P([-.28,.32,.24,.34,.1,.27,-.2,.26],'#d8bfa0');break;
  case 1:R(-.34,0,.68,.08,'#7d7466');R(-.28,.08,.56,.26,'#efe2c4');R(.04,.08,.24,.26,'#8a7c62');P([-.26,.34,.26,.34,.2,.92,0,1,-.2,.92],'#efe2c4');P([0,.34,.26,.34,.2,.92,0,1],'#8a7c62');disco(g,x,y-s*.72,s*.08,'#e9c14b');break;
  case 2:R(-.3,0,.08,.42,'#c9a03a');R(.22,0,.08,.42,'#6d4e14');R(-.3,.3,.6,.14,'#a01f35');P([-.28,.44,.28,.44,.3,.98,.14,.9,0,1.12,-.14,.9,-.3,.98],'#c9a03a');P([-.2,.46,.2,.46,.2,.84,0,.96,-.2,.84],'#a01f35');P([0,.46,.2,.46,.2,.84,0,.96],'#4a0d1a');disco(g,x-s*.27,y-s*.98,s*.045,'#efe9c8');disco(g,x+s*.27,y-s*.98,s*.045,'#efe9c8');break;
  case 3:R(-.36,0,.72,.05,'#5a3a22');P([-.28,.05,-.2,.05,.22,.4,.14,.4],'#8a5a34');P([.28,.05,.2,.05,-.22,.4,-.14,.4],'#5a3a22');P([-.26,.38,.22,.38,.3,.98,-.06,.98],'#e8d3a6');P([.04,.38,.22,.38,.3,.98,.14,.98],'#b4552d');for(const q of [-.32,.32])disco(g,x+q*s,y-s*.03,s*.02,'#d9dde0');break;
  case 4:R(-.26,0,.06,.4,'#7b3b2a');R(.2,0,.06,.4,'#3e1c18');R(-.28,.36,.56,.08,'#d9b45a');R(-.26,.44,.52,.5,'#7b3b2a');R(-.2,.5,.2,.38,A);R(0,.5,.2,.38,B);P([-.3,.92,.3,.92,0,1.08],'#d9b45a');break;
  case 5:P([-.3,0,.3,0,.05,.12,.05,.3,-.05,.3,-.05,.12],'#2b2620');R(-.3,.3,.6,.12,'#6e2f1d');P([-.3,.42,.3,.42,.26,.94,-.26,.94],'#8c4a2f');P([0,.42,.3,.42,.26,.94,0,.94],'#40180e');for(let i=0;i<9;i++)disco(g,x+s*(-.16+(i%3)*.16),y-s*(.54+Math.floor(i/3)*.13),s*.014,'#e6c229');R(-.38,.42,.1,.16,'#6e2f1d');R(.28,.42,.1,.16,'#40180e');break;
  case 6:P([-.24,0,.24,0,.04,.08,.04,.28,-.04,.28,-.04,.08],'#d5dbd6');g.beginPath();g.ellipse(x,y-s*.62,s*.36,s*.38,0,0,TAU);g.fillStyle='#e9ede4';g.fill();g.strokeStyle=k;g.lineWidth=L;g.stroke();g.beginPath();g.ellipse(x+s*.02,y-s*.6,s*.27,s*.3,0,0,TAU);g.fillStyle='#ff6a3d';g.fill();g.stroke();g.beginPath();g.ellipse(x+s*.02,y-s*.6,s*.27,s*.3,0,-Math.PI/2,Math.PI/2);g.fillStyle='#8a2d16';g.fill();break;
  case 7:g.beginPath();g.arc(x,y-s*.78,s*.36,0,TAU);g.strokeStyle='#fff';g.lineWidth=s*.05;g.globalAlpha=.85+.15*Math.sin(t*4);g.stroke();g.globalAlpha=1;P([-.3,0,-.02,.1,-.02,.3,.02,.3,.02,.1,.3,0,0,.05],'#1a1430');R(-.26,.3,.52,.12,'#3d2f6b');P([-.22,.42,.22,.42,.26,.96,.12,1.04,-.12,1.04,-.26,.96],'#3d2f6b');P([0,.42,.22,.42,.26,.96,.12,1.04,0,1.04],'#140d2c');R(-.2,.5,.05,.4,A);R(.15,.5,.05,.4,B);break;
  case 8:R(-.28,0,.07,.4,'#6b7a5c');R(.21,0,.07,.44,'#3a4534');P([-.32,.36,.3,.4,.3,.5,-.32,.46],'#93a65b');P([-.28,.48,.2,.5,.26,.9,-.06,1,-.26,.86],'#4b5a4a');P([-.2,.54,.02,.55,0,.76,-.2,.74],A);P([.02,.6,.2,.58,.2,.82,.04,.86],B);g.strokeStyle='#efe9c8';g.lineWidth=L;g.setLineDash([L*2,L*2]);g.beginPath();g.moveTo(x-s*.22,y-s*.5);g.lineTo(x+s*.22,y-s*.88);g.stroke();g.setLineDash([]);break;
  case 9:{const f=i=>Math.sin(t*1.2+i)*.025;[[-.34,.1,-.12,.06,-.1,.24,-.32,.28],[-.06,.12,.3,.08,.32,.28,-.04,.3],[-.28,.36,-.02,.34,-.04,.64,-.24,.7],[.04,.36,.26,.38,.24,.72,.02,.62],[-.2,.76,-.02,.7,0,1.02,-.16,.98],[.04,.7,.22,.8,.16,1.04,.05,1]].forEach((p,i)=>P(p.map((q,j)=>j%2?q+f(i):q),i%2?'#4a4390':'#cfd2ff'));disco(g,x,y-s*(.5+f(9)),s*.05,EPOCAS[9].ac)}
  }}
/** Retrato de novela gráfica: media cara en luz, media en tinta. */
const PIEL=['#f0c39a','#c98a5b','#8a5333','#e0a676','#5e3823','#d9a07a'];
/** Gesto del retrato: h habla (0 o 1), c ceño (-1 aliviado, 1 bravo). */
const GESTO={h:0,c:0};
function retrato(g,x,y,s,voz,ep,t=0){
  capa(g,.03,'piel');const E=EPOCAS[ep],k='#0b0910',l=Math.max(1.5,s*.012),P=(p,c,w)=>poli(g,p.map((q,i)=>i%2?y+q*s:x+q*s),c,w===0?null:k,w||l);
  if(voz==='silla'){capa(g,.03,'silla');sillaDib(g,x,y+s*.5,s*.86,ep,t);return}
  if(voz==='maquina'){P([-.36,-.42,.36,-.42,.36,.3,-.36,.3],'#0e0a1c');for(let i=0;i<9;i++){const a=.26*Math.abs(Math.sin(t*2+i*.7));g.fillStyle=i%2?polo(0):polo(1);g.fillRect(x+s*(-.28+i*.065),y-s*(.06+a/2),s*.04,s*a+2)}P([-.1,.3,.1,.3,.2,.5,-.2,.5],'#2a2344');return}
  if(voz==='visitante'){const r=s*.36,b=y+Math.sin(t)*s*.02;disco(g,x,b,r,k);g.beginPath();g.arc(x,b,r,-Math.PI/2,Math.PI/2);g.fillStyle='#fff';g.fill();disco(g,x,b,r*.66,E.ac);g.beginPath();g.arc(x,b,r*.66,-Math.PI/2,Math.PI/2);g.fillStyle=k;g.fill();disco(g,x,b,r*.26,'#fff');return}
  const id=huella(voz),pl=voz==='brasco'?'#d99a72':voz==='ilda'?'#b87850':PIEL[(id+ep*5)%6],os=oscuro(pl,.86);
  const ropa={ilda:'#e9dcc0',brasco:polo(0),sacerdote:'#f1ead8',general:'#4c5d3a',medico:'#e8f0ee',ingeniero:'#e0a83a',periodista:'#4b6f9a'}[voz];
  // hombros
  P([-.5,.5,-.42,.26,-.14,.16,.14,.16,.42,.26,.5,.5],ropa);P([.02,.16,.14,.16,.42,.26,.5,.5,.06,.5],oscuro(ropa,.72),0);
  if(voz==='sacerdote')P([-.08,.17,.08,.17,.05,.5,-.05,.5],E.ac);if(voz==='general'){P([-.42,.26,-.2,.19,-.22,.27,-.42,.33],'#e6c229');disco(g,x-s*.22,y+s*.38,s*.035,'#e6c229')}
  if(voz==='brasco')P([-.16,.17,0,.3,.16,.17,.08,.34,-.08,.34],k);if(voz==='ilda'){g.strokeStyle=polo(1);g.lineWidth=l*2;g.beginPath();g.moveTo(x-s*.36,y+s*.27);g.quadraticCurveTo(x,y+s*.52,x+s*.3,y+s*.24);g.stroke()}
  if(voz==='medico'&&ep===2){P([-.3,.16,-.3,-.36,.3,-.36,.3,.16],'#2a2320');P([-.18,-.2,.02,-.2,.02,.02,-.4,.2,-.18,0],'#d9cdb0');disco(g,x-s*.07,y-s*.13,s*.05,'#7e1f28');disco(g,x-s*.07,y-s*.13,s*.022,'#fff');P([-.42,-.34,.42,-.34,.26,-.44,-.26,-.44],k);return}
  // cuello, pelo de atrás y cara. La cabeza respira y se ladea un poco
  const vivo=!(typeof G!=='undefined'&&G.aj.calma);if(vivo){y+=Math.sin(t*1.7)*s*.006;x+=Math.sin(t*.6+id%7)*s*.006}
  P([-.09,.02,.09,.02,.11,.2,0,.27,-.11,.2],pl);P([.0,.02,.09,.02,.11,.2,0,.27],os,0);
  if(voz==='ilda'||voz==='ingeniero')P(voz==='ilda'?[-.25,-.2,-.16,-.42,.14,-.44,.27,-.22,.28,.22,.16,.12,-.17,.12,-.27,.2]:[-.22,-.3,.22,-.32,.26,-.02,-.24,0],voz==='ilda'?'#2a1a18':'#6b2f1f');
  P([-.17,-.3,.13,-.32,.2,-.12,.16,.04,.04,.14,-.07,.13,-.17,.02,-.21,-.12],pl);
  P([.01,-.32,.13,-.32,.2,-.12,.16,.04,.04,.14,-.01,.135,.05,.04,-.01,-.02,.03,-.12],os,0);
  // ojos, ceja, nariz, boca
  const parp=(t%4.2)<.12;P([-.14,-.115,-.045,-.105,-.05,-.085,-.13,-.09],parp?pl:'#fff',0);if(!parp)disco(g,x-s*.085,y-s*.098,s*.014,k);if(!parp)P([.055,-.108,.125,-.115,.115,-.09,.06,-.086],voz==='brasco'?polo(0):'#fff',0);
  g.strokeStyle=k;g.lineWidth=l*2.2;g.lineCap='round';g.beginPath();const c=(voz==='brasco'?.03:voz==='general'?.015:0)+GESTO.c*.016,al=GESTO.h&&vivo?Math.max(0,Math.sin(t*3.1))*.012:0;g.moveTo(x-s*.15,y-s*(.15+c+al));g.lineTo(x-s*.04,y-s*(.145-c+al));g.stroke();
  g.lineWidth=l;g.beginPath();g.moveTo(x-s*.02,y-s*.09);g.lineTo(x-s*.045,y+s*.005);g.lineTo(x-s*.01,y+s*.012);g.stroke();
  if(voz!=='brasco'&&GESTO.h&&vivo){const a=.008+.026*Math.abs(Math.sin(t*8.3)*Math.sin(t*3.7+1));P([-.07,.05,.03,.05,.015,.058+a,-.055,.06+a],'#4a1218',Math.max(1,l*.7))}else if(voz==='brasco'){const a=.02+.025*Math.abs(Math.sin(t*7));P([-.075,.04,.05,.035,.03,.05+a,-.05,.055+a],'#5a0f14')}else{g.lineWidth=l*1.6;g.beginPath();g.moveTo(x-s*.07,y+s*.06);g.lineTo(x+s*.03,y+s*(voz==='ilda'?.052:.062));g.stroke()}
  // tocado
  const q=[ [-.2,-.24,-.12,-.36,.12,-.38,.21,-.22,.1,-.27,-.1,-.25] ][0];
  if(voz==='ilda'){P([-.2,-.16,-.19,-.32,-.06,-.4,.12,-.39,.22,-.26,.21,-.14,.1,-.28,-.06,-.29],'#2a1a18');P([-.2,-.27,.22,-.29,.22,-.25,-.2,-.23],polo(0))}
  else if(voz==='general'){if(ep<1)P(q,'#4a2f20');else if(ep<4)P([-.23,-.14,-.22,-.34,0,-.48,.22,-.34,.23,-.14,.17,-.2,.12,-.24,-.12,-.24,-.17,-.2],'#aeb6b8');else if(ep<5)P([-.34,-.24,-.1,-.5,.14,-.5,.36,-.26,.1,-.3],'#24324f');else if(ep<7)P([-.25,-.2,-.24,-.32,-.12,-.42,.12,-.43,.24,-.32,.27,-.2,.16,-.25,-.14,-.24],'#5d6b45');else P([-.22,-.24,-.18,-.4,.16,-.42,.24,-.3,.3,-.22],'#3a4730')}
  else if(voz==='brasco'){P([-.2,-.2,-.17,-.36,-.02,-.44,.17,-.38,.2,-.2,.12,-.3,-.08,-.27],'#1c1210');P([-.17,0,-.06,.02,.03,.02,.16,0,.12,.12,.03,.19,-.08,.17,-.16,.08],'#1c1210');P([-.07,.045,.045,.04,.03,.075,-.05,.08],'#7a1a1e')}
  else if(voz==='sacerdote'){if(ep<2)P([-.2,-.24,-.24,-.42,0,-.36,.24,-.44,.21,-.24],E.ac);else P([-.18,-.25,-.14,-.5,.02,-.56,.17,-.5,.2,-.25],'#f1ead8')}
  else if(voz==='ingeniero'){if(ep>=5)P([-.24,-.22,-.2,-.38,0,-.44,.2,-.38,.26,-.22],'#ffd23f');else P([-.2,-.2,-.16,-.36,.1,-.4,.21,-.28,.2,-.18,.06,-.3],'#6b2f1f');g.strokeStyle=k;g.lineWidth=l*1.4;for(const a of [-.09,.09]){g.beginPath();g.arc(x+a*s,y-s*.1,s*.055,0,TAU);g.stroke()}}
  else if(voz==='periodista'){P([-.2,-.16,-.17,-.34,.02,-.41,.19,-.32,.2,-.16,.08,-.29,-.1,-.26],'#3a2a22');P([-.26,-.27,.27,-.3,.2,-.36,-.18,-.34],'#7a6a4a')}
  else{P([-.19,-.2,-.15,-.35,.06,-.39,.19,-.3,.2,-.18,.08,-.28],'#cfd4d4');if(ep>4)P([-.17,.0,.0,.03,.16,0,.1,.12,-.05,.13,-.15,.07],'#e8f0ee')}
}
/** Banderas: campo partido, con motivo. Se arman solas con una semilla o con los dos polos. */
const BAND=['corte','orillas','sol','rayo','puente','ojo','laurel','red','colmena','eclipse'];
function banderaDib(g,x,y,w,h,m,a,b){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=a;g.fillRect(x,y,w,h);const k='#0c0a10',cx=x+w/2,cy=y+h/2,r=h*.28;
  switch(m){case 0:poli(g,[x+w*.6,y,x+w,y,x+w,y+h,x+w*.4,y+h],b);break;case 1:g.fillStyle=b;g.fillRect(x,y+h*.62,w,h);g.fillStyle='#fff';g.fillRect(x,y+h*.46,w,h*.1);break;case 2:g.fillStyle=b;g.fillRect(x,cy,w,h);disco(g,cx,cy,r,'#fff');break;
  case 3:poli(g,[x+w*.55,y,x+w*.35,y+h*.55,x+w*.5,y+h*.5,x+w*.4,y+h,x+w*.68,y+h*.4,x+w*.52,y+h*.44,x+w*.7,y],b);break;case 4:g.strokeStyle=b;g.lineWidth=h*.13;g.beginPath();g.moveTo(x,y+h*.75);g.quadraticCurveTo(cx,y-h*.1,x+w,y+h*.75);g.stroke();g.fillStyle=b;g.fillRect(x,y+h*.72,w,h*.13);break;
  case 5:g.beginPath();g.ellipse(cx,cy,w*.34,h*.24,0,0,TAU);g.fillStyle='#fff';g.fill();disco(g,cx,cy,h*.18,b);disco(g,cx,cy,h*.08,k);break;case 6:g.strokeStyle=b;g.lineWidth=h*.08;for(const s of [-1,1]){g.beginPath();g.arc(cx,cy,r*1.1,s>0?-1:Math.PI-1,s>0?1.2:Math.PI+1.2);g.stroke()}disco(g,cx,cy,h*.08,'#fff');break;
  case 7:g.strokeStyle=b;g.lineWidth=h*.05;for(let i=-4;i<9;i++){g.beginPath();g.moveTo(x+i*w*.14,y);g.lineTo(x+i*w*.14+h,y+h);g.moveTo(x+i*w*.14+h,y);g.lineTo(x+i*w*.14,y+h);g.stroke()}break;
  case 8:for(let i=0;i<7;i++){const q=i?TAU*i/6:0,R=i?r*.95:0,X=cx+Math.cos(q)*R,Y=cy+Math.sin(q)*R,p=[];for(let j=0;j<6;j++)p.push(X+Math.cos(j*TAU/6+.52)*r*.5,Y+Math.sin(j*TAU/6+.52)*r*.5);poli(g,p,i%2?b:'#fff')}break;
  default:disco(g,cx,cy,r*1.2,'#fff');disco(g,cx+r*.35,cy,r*1.1,b)}g.restore();g.strokeStyle=k;g.lineWidth=1.5;g.strokeRect(x,y,w,h)}
