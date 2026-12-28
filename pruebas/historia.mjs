// Forma de la historia: cien niveles, textos en dos idiomas, marcas que existen y sin separadores perdidos.
import fs from 'node:fs';
const [H,F]=new Function(fs.readFileSync('src/historia-1.js','utf8')+fs.readFileSync('src/historia-2.js','utf8')+';return [HIST,FINALES]')();
let e=0;const mal=(...a)=>{e++;console.log('MAL',...a)},dos=(s,d)=>{if(s.split('|').length!==2||s.split('|').some(x=>!x.trim()))mal('idiomas',d,s.slice(0,60))};
const marcas=new Set(),usadas=new Set();if(H.length!==10)mal('épocas',H.length);
H.forEach((ep,i)=>{if(ep.length!==10)mal('niveles',i,ep.length);ep.forEach((n,j)=>{const d=`${i+1}.${j+1}`;if(!/^(D|O|B|BB|P[ueg])$/.test(n[0]))mal('tipo',d);dos(n[1],d);dos(n[3],d);
  n[4].forEach(o=>{dos(o[0],d);dos(o[1],d);if(!/^([udpfvm]\d ?)+$/.test(o[2]))mal('rasgos',d,o[2]);if(o[3]){if(marcas.has(o[3]))mal('marca repetida',o[3]);marcas.add(o[3])}});
  for(const k in n[5]||{}){if(!marcas.has(k))mal('eco sin marca previa',d,k);dos(n[5][k],d);usadas.add(k)}})});
F.forEach(f=>{dos(f.t,f.id);dos(f.x,f.id)});
const P=H.flat().map(n=>n[0]);console.log('historia:',P.length,'niveles',JSON.stringify(P.reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{})),marcas.size,'marcas',usadas.size,'con eco',e?e+' ERRORES':'· bien');process.exit(e?1:0);
