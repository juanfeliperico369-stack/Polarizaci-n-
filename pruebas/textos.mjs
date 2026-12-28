// Cada clave de interfaz tiene nueve idiomas y toda clave usada en el código existe.
import fs from 'node:fs';const s=fs.readFileSync('src/textos-ui.js','utf8')+fs.readFileSync('src/campana.js','utf8').split('\n').filter(l=>l.startsWith('TX.')).join('\n');
const TX=new Function(s+';return TX')();let e=0;for(const k in TX){const p=TX[k].split('|');if(p.length!==9){e++;console.log('MAL idiomas',k,p.length)}if(k!=='soloIngles'&&p.some(x=>!x.trim())){e++;console.log('MAL vacío',k)}}
const usa=new Set();for(const f of fs.readdirSync('src'))if(f.endsWith('.js'))for(const m of fs.readFileSync('src/'+f,'utf8').matchAll(/\bT\('([a-zA-Z_]+)'/g))usa.add(m[1]);for(const k of usa)if(!(k in TX)){e++;console.log('MAL falta',k)}
console.log('textos:',Object.keys(TX).length,'claves',usa.size,'usadas',e?e+' ERRORES':'· bien');process.exit(e?1:0);
