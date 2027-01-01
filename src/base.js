// ---------- Base: utilidades, idiomas, ajustes y guardado ----------
const VERSION='__VERSION__', CANAL='__CANAL__'; // web · tienda · premium · pc
const LENGUAS=['es','en','fr','pt','it','ru','ja','zh','hi'];
const LENG_NOM=['Español','English','Français','Português','Italiano','Русский','日本語','中文','हिन्दी'];
const $=(s,r=document)=>r.querySelector(s);
const lim=(v,a,b)=>v<a?a:v>b?b:v, mez=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
function azar(s){s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const huella=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0};
const uno=(l,r=Math.random)=>l[Math.floor(r()*l.length)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/** Crea un elemento: el('button.btn',{onclick},hijos…) */
function el(s,a,...h){const [t,...c]=s.split('.'),e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');
  for(const k in a||{}){let v=a[k];if(k.startsWith('aria-')&&typeof v==='boolean')v=String(v);if(v==null||v===false)continue;if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='html')e.innerHTML=v;else if(k==='css')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}
  for(const x of h.flat(3))if(x!=null&&x!==false)e.append(x.nodeType?x:document.createTextNode(x));return e}

// los hijos nulos o falsos se ignoran, para escribir condiciones sin escribir «null» en pantalla
if(typeof Element!=='undefined')for(const k of ['append','prepend','replaceChildren']){const f=Element.prototype[k];Element.prototype[k]=function(...h){return f.apply(this,h.filter(x=>x!=null&&x!==false))}}
const NUEVO=()=>({v:1,idioma:null,creada:Date.now(),
  aj:{musica:.5,efectos:.7,texto:1,contraste:false,calma:false,daltonico:0,lector:false,autobatalla:false,vibrar:true,zurdo:false,ritmo:1,avisar:true,luz:'auto',maqueta:true,segundo:false,teclas:{}},
  perfil:{xp:0,sellos:0,todo:false,mios:{},puesto:{tinta:'imprenta',silla:'piedra',bandera:'corte',marco:'recto'},logros:{},cuaderno:{}},
  cam:{nivel:1,ras:{u:0,d:0,p:0,f:0,v:0,m:0},marcas:{},hecho:{},final:null,vueltas:0},
  ciudad:null,mundo:null,reto:{ult:0,est:0,racha:0,mejor:0},duelos:{a:0,b:0,paz:0},guardia:null,trato:'',segundo:null,cronicas:[],stats:{batallas:0,parlamentos:0,plazas:0,muertes:0,rescates:0,unidos:0,encendidos:0}});
const CLAVE='polarizacion.v1'; let G=NUEVO(), sinDisco=false;
function fusion(b,g){for(const k in b)if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&g[k]&&typeof g[k]==='object')fusion(b[k],g[k]);else if(!(k in g))g[k]=b[k];return g}
function cargar(){try{const t=localStorage.getItem(CLAVE)||localStorage.getItem(CLAVE+'.copia');if(t){const g=JSON.parse(t);if(g&&g.v===1)G=fusion(NUEVO(),g)}}catch(e){sinDisco=true}}
let guardarT=0;
function guardar(ya){clearTimeout(guardarT);const f=()=>{try{if(typeof Mundo!=='undefined'&&Mundo.w)G.mundo=Mundo.empacar();G.visto=Date.now();const t=JSON.stringify(G),a=localStorage.getItem(CLAVE);if(a)localStorage.setItem(CLAVE+'.copia',a);localStorage.setItem(CLAVE,t);sinDisco=false}catch(e){try{localStorage.removeItem(CLAVE+'.copia');localStorage.setItem(CLAVE,JSON.stringify(G))}catch(e2){sinDisco=true}}};ya?f():guardarT=setTimeout(f,600)}
/** Partida como texto, para llevarla a otro equipo. Nada sale del aparato. */
const partidaTexto=()=>{guardar(true);return 'POL1.'+btoa(unescape(encodeURIComponent(JSON.stringify(G))))};
function traerPartida(t){t=t.trim();if(!t.startsWith('POL1.'))return false;try{const g=JSON.parse(decodeURIComponent(escape(atob(t.slice(5)))));if(!g||g.v!==1||!g.aj||!g.cam||!g.perfil)return false;G=fusion(NUEVO(),g);localStorage.setItem(CLAVE,JSON.stringify(G));return true}catch(e){return false}}

let IDI=0;
function ponerIdioma(c){IDI=Math.max(0,LENGUAS.indexOf(c));G.idioma=LENGUAS[IDI];document.documentElement.lang=G.idioma;abrirDic()}
/** Texto de interfaz por clave, en los nueve idiomas; {0},{1}… se reemplazan. */
function T(k,...a){const l=TX[k];if(!l)return k;const p=l.split('|');let s=p[IDI]||p[1]||p[0];a.forEach((v,i)=>s=s.split('{'+i+'}').join(v));return s}
/** Traducciones de la historia: src/idiomas/<xx>.txt entra aquí al compilar, y se abre solo la del idioma en uso. */
const DICS={/*IDIOMAS*/};let DIC=null;const TRC=new Map();
function abrirDic(){TRC.clear();DIC=null;const t=DICS[LENGUAS[IDI]];if(t){DIC=new Map();for(const l of t.split('\n')){const i=l.indexOf('\t');if(i>0)DIC.set(l.slice(0,i),l.slice(i+1))}}}
/** Texto de historia «español|english». En otro idioma busca su traducción; si falta, sale el inglés. Con nueve partes es un país de hoy. */
function TR(s){let r=TRC.get(s);if(r!=null)return r;const p=s.split('|');r=p.length>2?p[IDI]||p[1]:p.length<2?s:IDI===0?p[0]:(DIC&&DIC.get(claveTx(s)))||p[1];if(TRC.size>4000)TRC.clear();TRC.set(s,r);return r}
/** Una frase armada: FR('Paz con {0}.|Peace with {0}.',nombre) guarda la plantilla y los nombres, y L la arma en el idioma de quien lee. */
const FR=(t,...a)=>['',t,...a].join('§');
function L(s){if(!s)return '';const q=s[0];if(q==='@')return cronDilema(s.slice(1).split('§'));if(q==='§'||q==='¶'||q==='‡'){const a=s.slice(1).split(q);return a.slice(1).reduce((t,v,i)=>t.split('{'+i+'}').join(L(v)),TR(a[0]))}return TR(s)}
const claveTx=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const num=n=>{const a=Math.abs(n);return a>=1e9?(n/1e9).toFixed(1)+' G':a>=1e6?(n/1e6).toFixed(1)+' M':a>=1e4?(n/1e3).toFixed(a>=1e5?0:1)+' k':a>=100||Number.isInteger(n)?Math.round(n).toString():n.toFixed(1)};
const añoT=a=>{a=Math.floor(a);return a<0?-a+' '+T('ac'):''+a};
function leerVoz(t){if(!G.aj.lector||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=IDI&&!DIC?'en-US':['es-CO','en-US','fr-FR','pt-BR','it-IT','ru-RU','ja-JP','zh-CN','hi-IN'][IDI];speechSynthesis.speak(u)}
const vibra=p=>{if(G.aj.vibrar&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
/** Bucle de dibujo único: cada pantalla registra uno y al salir se apaga. */
const Bucle={f:null,id:0,t:0,poner(f){this.f=f;this.t=0;if(!this.id)this.id=requestAnimationFrame(x=>this.paso(x))},quitar(){this.f=null},
  paso(x){this.id=0;const f=this.f;if(!f)return;const dt=this.t?Math.min(.05,(x-this.t)/1000):.016;this.t=x;try{f(dt,x/1000)}catch(e){console.error(e);if(++this.fallas>30)this.f=null}this.id=requestAnimationFrame(y=>this.paso(y))},fallas:0};
/** Lienzo que sigue el tamaño de su caja, con nitidez limitada para celulares modestos. */
function lienzo(c){const g=c.getContext('2d');const o={c,g,w:0,h:0,dpr:1,nuevo:true,medir(){const w=c.clientWidth,h=c.clientHeight,d=Math.min(window.devicePixelRatio||1,w*h>9e5?1.5:2);if(w!==o.w||h!==o.h||d!==o.dpr){o.w=w;o.h=h;o.dpr=d;c.width=Math.max(1,w*d);c.height=Math.max(1,h*d);o.nuevo=true}g.setTransform(d,0,0,d,0,0);return o}};return o.medir()}
