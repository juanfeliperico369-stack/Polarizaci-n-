// Vecinos de tierra y de mar creíbles, y nadie aislado.
import fs from 'node:fs';const M=new Function(fs.readFileSync('src/mapa.js','utf8')+';return MAPA')();let e=0;const P=M.prov,N=P.length,ad=P.map(()=>new Set());
const d=(a,b)=>{const r=Math.PI/180,[x,y,u,v]=[P[a][2]*r,P[a][3]*r,P[b][2]*r,P[b][3]*r];return 6371*Math.acos(Math.min(1,Math.sin(y)*Math.sin(v)+Math.cos(y)*Math.cos(v)*Math.cos(x-u)))};
const t=[],m=[];P.forEach((p,i)=>p[6].forEach(j=>{t.push([d(i,j),p[1],P[j][1]]);ad[i].add(j);ad[j].add(i)}));M.mar.forEach(([a,b])=>{m.push([d(a,b),P[a][1],P[b][1]]);ad[a].add(b);ad[b].add(a)});for(const l of [t,m])l.sort((a,b)=>b[0]-a[0]);
const vis=new Set([0]),q=[0];while(q.length)for(const j of ad[q.pop()])if(!vis.has(j)){vis.add(j);q.push(j)}if(vis.size!==N){e++;console.log('MAL aisladas',N-vis.size)}
const L=m.filter(x=>x[0]>4500).length;if(t[0][0]>4500){e++;console.log('MAL vecinos de tierra lejanos',t.slice(0,5))}if(L>25){e++;console.log('MAL mar lejano',L,m.slice(0,8))}
const pa=(a,b)=>P.some((p,i)=>M.paises[p[0]][0]===a&&[...ad[i]].some(j=>M.paises[P[j][0]][0]===b));for(const [a,b,s] of [['COL','VEN',1],['ESP','PRT',1],['FRA','DEU',1],['GBR','FRA',1],['CHN','ALB',0],['ITA','DOM',0],['ZAF','LSO',1],['ESP','MAR',1],['JPN','KOR',1],['USA','RUS',1],['BGR','THA',0]])if(pa(a,b)!==!!s){e++;console.log('MAL par',a,b,!s)}
for(const [a,n] of [['FRA','le-de-France'],['COL','undinamarca|ogot'],['ESP','Madrid'],['GBR','London'],['CHN','Pek|Beij|Pequ|Hebei'],['USA','Virginia|Maryland|Columbia'],['BRA','Distrito|Goi'],['RUS','Mosc']]){const c=M.paises.find(p=>p[0]===a)[5],nm=c<0?'—':P[c][1];if(!new RegExp(n,'i').test(nm)){console.log('ojo capital',a,nm)}}
const sin=M.paises.filter(p=>p[5]<0).map(p=>p[0]);console.log('sin capital:',sin.join(' ')||'ninguno');
console.log('mapa:',N,'provincias',t.length,'fronteras (máx',Math.round(t[0][0]),'km)',m.length,'cruces de mar (máx',Math.round(m[0][0]),'km)',e?e+' ERRORES':'· bien');process.exit(e?1:0);
