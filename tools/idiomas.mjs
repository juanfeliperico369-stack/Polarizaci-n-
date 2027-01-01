// Historia en los idiomas que no son es ni en. Cada idioma es src/idiomas/<xx>.txt: «huella<tab>texto», una frase por línea.
//   node tools/idiomas.mjs            → qué falta y qué sobra en cada idioma
//   node tools/idiomas.mjs xx         → lista de lo que le falta a xx: huella, español e inglés
// La huella sale de «español|inglés»: si alguien cambia el original, la traducción vieja deja de usarse y aquí se ve.
import fs from 'node:fs';
export const huella=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)};
const F=['epocas','historia-1','historia-2','dilemas','plaza','decretos','ciudad','mundo-datos','mundo','mundo-ui','taller','pantallas','dibujo'];
export function cadenas(){const v=new Map();for(const f of F){const t=fs.readFileSync(`src/${f}.js`,'utf8');for(const m of t.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)){let s=m[1];if(!s.includes('|'))continue;const n=s.match(/^[A-Z0-9_]{3}:([^:]+):/);if(n)s=n[1];if(/^CLAVE|=>/.test(s)||s.split('|').length!==2||!/\p{L}{2}/u.test(s)||/^[|]|[|]$| $|^[a-z]+\|[a-z]+$/.test(s)&&f==='taller')continue;v.set(huella(s),s)}}return v}
export const lee=l=>{const p=`src/idiomas/${l}.txt`;return fs.existsSync(p)?new Map(fs.readFileSync(p,'utf8').split('\n').filter(Boolean).map(x=>{const i=x.indexOf('\t');return[x.slice(0,i),x.slice(i+1)]})):new Map()};
export const LISTOS=['fr','pt','it','ru','ja','zh','hi'].filter(l=>fs.existsSync(`src/idiomas/${l}.txt`));
if(process.argv[1]&&process.argv[1].endsWith('idiomas.mjs')){const C=cadenas(),x=process.argv[2];if(x){const T=lee(x);for(const [h,s] of C)if(!T.has(h))console.log(h+'\t'+s)}
  else{let mal=0;for(const l of LISTOS){const T=lee(l),fal=[...C.keys()].filter(h=>!T.has(h)).length,sob=[...T.keys()].filter(h=>!C.has(h)).length,roto=[...T].filter(([h,t])=>{const s=C.get(h);return s&&(!t.trim()||(s.split('|')[0].match(/\{\w+\}/g)||[]).some(q=>!t.includes(q)))}).map(q=>q[0]);if(fal||sob||roto.length)mal++;console.log(l,T.size,'de',C.size,fal?'faltan '+fal:'',sob?'sobran '+sob:'',roto.length?'mal '+roto.slice(0,5):'')}console.log(mal?mal+' idiomas con avisos':'idiomas: bien');process.exit(mal?1:0)}}
