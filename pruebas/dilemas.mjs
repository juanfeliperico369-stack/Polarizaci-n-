import fs from 'node:fs';const D=new Function(fs.readFileSync('src/dilemas.js','utf8')+';return DILEMAS')();let e=0;const mal=(...a)=>{e++;console.log('MAL',...a)};
const dos=(s,d)=>{const p=s.split('|');if(p.length!==2)return mal(d,s);for(const k of ['{A}','{B}','{N}','{P}'])if(p[0].includes(k)!==p[1].includes(k))mal('hueco',d,k)};
const M=new Set(D.flatMap(d=>d[5].map(o=>o[2]).filter(Boolean)));
for(const d of D){dos(d[4],d[0]);if(d[6]&&!M.has(d[6]))mal('marca',d[0]);for(const o of d[5]){dos(o[0],d[0]);for(const x of o[1].split(' '))if(!/^(oro|pan|fe|fza|pol|saber|inq|rel|reloj)[+-]\d+$/.test(x))mal('efecto',d[0],x)}}
for(let ep=0;ep<10;ep++){const n=D.filter(d=>ep>=d[1]&&ep<=d[2]&&!d[6]).length;if(n<10)mal('pocos',ep,n)}
console.log('dilemas:',D.length,e?e+' ERRORES':'· bien');process.exit(e?1:0);
