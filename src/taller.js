// ---------- Taller, logros, rangos y las tres maneras de pagar (o de no pagar) ----------
// Todo se consigue jugando. En la web, en la versión paga y en la de PC viene todo abierto.
const ABIERTO=()=>CANAL!=='tienda'||G.perfil.todo;
// Tintas: cambian el papel, el color de la interfaz y la forma de imprimir los dibujos.
const TINTAS=[
['imprenta','Imprenta|Letterpress',0,'','#0c0a10','#eef0f2',''],
['carbon','Carbón|Charcoal',25,'','#101010','#e8e8e8','grayscale(1) contrast(1.25)'],
['cartel','Cartel|Poster',30,'','#1a0710','#fff1df','saturate(1.75) contrast(1.12)'],
['periodico','Periódico|Newspaper',30,'','#171513','#dcd9d0','grayscale(.72) sepia(.28) contrast(1.08)'],
['lluvia','Lluvia|Rain',35,'','#0a1219','#dfe9ee','saturate(.62) brightness(.96) contrast(1.1)'],
['xilografia','Xilografía|Woodcut',45,'','#000000','#ffffff','grayscale(1) contrast(2.3)'],
['tarde','Tarde|Late afternoon',45,'','#1c0d16','#ffe9d6','sepia(.35) saturate(1.5) contrast(1.04)'],
['fosforo','Fósforo|Phosphor',60,'ep8','#04110b','#d6ffe4','grayscale(1) sepia(1) hue-rotate(70deg) saturate(2.6)'],
['negativo','Negativo|Negative',70,'ep9','#f4f2ee','#121016','invert(1) hue-rotate(180deg)'],
['ternura','Ternura|Tenderness',50,'final','#2b1a2c','#fff0f4','saturate(.85) brightness(1.13) contrast(.92)']];
const MARCOS=[['recto','Recto|Straight',0,''],['oblicuo','Oblicuo|Slanted',20,''],['roto','Roto|Torn',30,''],['grueso','Grueso|Heavy',25,''],['doble','Doble|Double',30,''],['suave','Suave|Soft',30,''],['grapa','Grapa|Staple',40,''],['fuga','Fuga|Vanishing',50,'ep5']];
const BAND_NOM=['Corte|Cut','Orillas|Banks','Sol|Sun','Rayo|Bolt','Puente|Bridge','Ojo|Eye','Laurel|Laurel','Red|Net','Colmena|Hive','Eclipse|Eclipse'];
// objeto común: tipo, id, nombre, precio en sellos, condición de historia
const OBJ={tinta:TINTAS.map(t=>[t[0],t[1],t[2],t[3]]),silla:SILLAS.map((s,i)=>[s,SILLA_NOM[i],i?20+i*5:0,i?'ep'+(i+1):'']),bandera:BAND.map((b,i)=>[b,BAND_NOM[i],i?15+i*5:0,'']),marco:MARCOS};
const epHecha=e=>{for(let i=1;i<=10;i++)if(!G.cam.hecho[(e-1)*10+i])return false;return true};
const cond=c=>!c?false:c==='final'?!!G.cam.final:epHecha(+c.slice(2));
const condT=c=>c==='final'?T('final'):T('temporada',c.slice(2))+' · '+L(EPOCAS[+c.slice(2)-1].n);
const tiene=(k,o)=>ABIERTO()||!o[2]||G.perfil.mios[k+':'+o[0]]||cond(o[3]);
const tintaDe=()=>TINTAS.find(t=>t[0]===G.perfil.puesto.tinta)||TINTAS[0];
const sillaPuesta=ep=>{const i=SILLAS.indexOf(G.perfil.puesto.silla);return G.perfil.sillaFija?i:ep};
function vestir(){const t=tintaDe(),r=document.documentElement,s=r.style;s.setProperty('--tinta',t[4]);s.setProperty('--papel',t[5]);s.setProperty('--filtro',t[6]||'none');s.setProperty('--a',polo(0));s.setProperty('--b',polo(1));s.setProperty('--tam',G.aj.texto);
  r.className=['m-'+G.perfil.puesto.marco,G.aj.contraste?'contraste':'',G.aj.calma?'calma':'',G.aj.zurdo?'zurdo':'',t[0]==='negativo'?'claro':''].join(' ').trim();for(const k in tramas)delete tramas[k];volumen()}
const LOGROS={
primera:'La piedra tibia|The warm stone',ep1:'Cinco mil años de cuerda|Five thousand years of rope',ep2:'Río sin dios|River without a god',ep3:'Los que quedaron|Those who remained',ep4:'La otra orilla del mar|The far bank of the sea',ep5:'Firmado con tinta|Signed in ink',ep6:'A las once en punto|At eleven sharp',ep7:'Era el sol en las nubes|It was sunlight on clouds',ep8:'Apagar el espejo|Turn off the mirror',ep9:'Hablar bajito|Speak softly',ep10:'Ambas mitades|Both halves',
parla5:'Cinco treguas|Five truces',parla25:'La costumbre de parar|The habit of stopping',resc50:'Cincuenta de vuelta|Fifty brought back',resc300:'Nadie se queda|No one is left behind',tres30:'Treinta niveles impecables|Thirty flawless levels',cuad:'Leyó el cuaderno entero|Read the whole notebook',
fin_conquista:'Un solo color|A single colour',fin_concordia:'Hacer las cosas bien|Doing things well',fin_union:'La mesa larga|The long table',fin_caida:'Sin suelo|Without ground',sino:'Sobrevivió a un fin del mundo|Survived an end of the world',capital9:'De la choza a la colmena|From hut to hive',puente10:'Diez veces puente|Ten times a bridge',dosPaz:'Los dos bajaron la mano|Both lowered their hands',reto7:'Siete días seguidos|Seven days in a row',lata:'La lata de galletas|The biscuit tin'};
function logro(k){if(G.perfil.logros[k]||!LOGROS[k])return;G.perfil.logros[k]=Date.now();G.perfil.sellos+=8;brindis('✦ '+L(LOGROS[k]),'logro');sfx('gana');guardar()}
const RANGOS=['Alguien cansado|Someone tired','Vecino|Neighbour','Cuidador de la cuerda|Rope minder','Vocero|Spokesperson','Alcalde|Mayor','Gobernador|Governor','Ministro|Minister','Jefe de Estado|Head of state','Leyenda|Legend','Quien se levanta|The one who stands up'];
const rango=()=>Math.min(9,Math.floor(Math.sqrt(G.perfil.xp/110)));
function ganarXP(n){const a=rango();G.perfil.xp+=n;if(rango()>a)brindis('▲ '+L(RANGOS[rango()]),'logro')}
/** Anuncio: uno por nivel, solo en el canal de tienda y sin haber comprado. La app pone el suyo por el puente nativo; si no hay, sale una hoja del cuaderno. */
function anuncio(sigue){if(ABIERTO())return sigue();const N=window.PolNativo;if(N&&N.anuncio){let ya=false;window.PolTrasAnuncio=()=>{if(ya)return;ya=true;despertar();sigue()};try{if(N.anuncio()){setTimeout(()=>window.PolTrasAnuncio(),60000);return}ya=true}catch(e){}}
  const f=uno(CUADERNO.flat()),b=el('button.gran',{disabled:true,onclick:()=>{o.remove();sigue()}},'3');const o=el('div.velo',{},el('div.hoja.aviso',{},el('small.cu',{},T('anuncio')),el('p.hecho',{},L(f)),b));document.body.append(o);let s=3;const i=setInterval(()=>{s--;if(s>0)b.textContent=s;else{clearInterval(i);b.disabled=false;b.textContent=T('continuar');b.focus()}},1000)}
/** Compra: la responde la tienda por el puente nativo. Aquí no hay precios escondidos ni datos de pago. */
const PRECIO={todo:'US$ 5'};
window.PolTienda={precios(p){Object.assign(PRECIO,p);if($('.taller'))irTaller()},entregar(id){if(id==='todo')G.perfil.todo=true;else if(/^donar_/.test(id))brindis('♥ '+T('donar'),'logro');else if(/^(tinta|silla|bandera|marco)_/.test(id))G.perfil.mios[id.replace('_',':')]=1;else return false;guardar(true);vestir();if($('.taller'))irTaller();return true},
  vigentes(l){if(G.perfil.todo&&!l.includes('todo')){/* un reembolso retira la compra, nunca lo ganado jugando */G.perfil.todo=false;guardar(true)}},aviso(q){brindis({error:'×',pendiente:'…',restaurado:'✓',nada:'—'}[q]||q)}};
const hayTienda=()=>!!(window.PolNativo&&window.PolNativo.comprar);
const DONAR='__DONAR__';
let tallerK='tinta';
function irTaller(){const c=pantalla('taller',T('taller'));const pinta=()=>{const l=el('div.rejilla');
    for(const o of OBJ[tallerK]){const mio=tiene(tallerK,o),pu=G.perfil.puesto[tallerK]===o[0]&&(tallerK!=='silla'||G.perfil.sillaFija);const cv=el('canvas',{width:240,height:150}),g=cv.getContext('2d');
      if(tallerK==='tinta'){const t=TINTAS.find(t=>t[0]===o[0]);escena(g,240,150,(TINTAS.indexOf(t)*3+1)%10,{t:1,silla:true,caps:2});if(t[6])cv.style.filter=t[6]}
      else if(tallerK==='silla'){const i=SILLAS.indexOf(o[0]);g.fillStyle=EPOCAS[i].cielo[1];g.fillRect(0,0,240,150);disco(g,120,80,62,trama(g,EPOCAS[i].sol,7,1.8));sillaDib(g,120,140,112,i,1)}
      else if(tallerK==='bandera')banderaDib(g,0,0,240,150,BAND.indexOf(o[0]),polo(0),polo(1));else{g.fillStyle=EPOCAS[7].cielo[1];g.fillRect(0,0,240,150);g.fillStyle=trama(g,EPOCAS[7].cielo[0],9,3);g.fillRect(0,0,240,150)}
      l.append(el('div.pieza'+(pu?'.puesta':'')+(tallerK==='marco'?'.m-'+o[0]:''),{},el('div.vi',{},cv),el('b',{},L(o[1])),
        mio?el('button.acc',{'aria-pressed':pu,onclick:()=>{G.perfil.puesto[tallerK]=o[0];if(tallerK==='silla')G.perfil.sillaFija=!pu;guardar();vestir();sfx('toque');pinta()}},T(pu?'puesto':'usar')):
        el('div.compra',{},el('button.acc'+(G.perfil.sellos<o[2]?'.no':''),{onclick:()=>{if(G.perfil.sellos<o[2]){sfx('no');return}G.perfil.sellos-=o[2];G.perfil.mios[tallerK+':'+o[0]]=1;guardar();sfx('gana');pinta()}},'✦ '+o[2]),hayTienda()?el('button.acc',{onclick:()=>PolNativo.comprar(tallerK+'_'+o[0])},PRECIO[tallerK+'_'+o[0]]||'US$ 0,99'):null,o[3]?el('small',{},T('seGana',condT(o[3]))):null)))}
    c.replaceChildren(el('div.fila',{},el('span.sello',{},'✦ '+G.perfil.sellos+' '+T('sellos')),el('span.sello',{},L(RANGOS[rango()])+' · '+G.perfil.xp)),
      el('div.pest',{role:'tablist'},...[['tinta','tintas'],['silla','sillas'],['bandera','banderas'],['marco','marcos'],['logro','logros']].map(([k,t])=>el('button',{role:'tab','aria-selected':k===tallerK,onclick:()=>{tallerK=k;sfx('toque');k==='logro'?pintaL():pinta()}},T(t)))),l,pagos())};
  const pintaL=()=>{pintaBase(el('div.logros',{},...Object.entries(LOGROS).map(([k,t])=>el('p'+(G.perfil.logros[k]?'.ya':''),{},(G.perfil.logros[k]?'✦ ':'· '),L(t)))))};
  const pintaB0=()=>{const k=tallerK;tallerK='tinta';pinta();tallerK=k};const pintaBase=n=>{pintaB0();c.querySelector('.rejilla').replaceWith(n);c.querySelectorAll('.pest button').forEach((b,i)=>b.setAttribute('aria-selected',i===4))};
  tallerK==='logro'?pintaL():pinta()}
function pagos(){const h=[];if(CANAL==='tienda'&&!G.perfil.todo&&hayTienda())h.push(el('div.pago',{},el('h3',{},T('todoAbierto')),el('p',{},T('todoAbiertoD')),el('button.gran',{onclick:()=>PolNativo.comprar('todo')},PRECIO.todo),PolNativo.restaurar?el('button.chip',{onclick:()=>PolNativo.restaurar()},T('restaurar')):null));if(/^https:/.test(DONAR)&&CANAL!=='premium')h.push(el('a.gran',{href:DONAR,target:'_blank',rel:'noopener'},T('donar')));return h}
