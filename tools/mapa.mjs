// Arma src/mapa.js (provincias del mundo) con Natural Earth, que es de dominio público.
//   NE=<carpeta con los .geojson y node_modules de topojson-*, d3-geo> node tools/mapa.mjs
// Solo se corre si cambia el mapa; el resultado se guarda en el repositorio.
import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module';
const NE=process.env.NE, req=createRequire(path.join(NE,'x.js'));
const {topology}=req('topojson-server'), tc=req('topojson-client'), ts=req('topojson-simplify'), d3=req('d3-geo');
const lee=f=>JSON.parse(fs.readFileSync(path.join(NE,f+'.geojson'),'utf8')).features;
const LENG=['es','en','fr','pt','it','ru','ja','zh','hi'];
const paises={}; for(const f of lee('ne_50m_admin_0_countries')) paises[f.properties.ADM0_A3]=f.properties;
const CHICOS=new Set(['SGP','BHR','MLT','LUX','HKG']);
let fs1=lee('ne_10m_admin_1_states_provinces').filter(f=>f.geometry&&f.properties.adm0_a3!=='ATA'&&f.properties.adm0_a3!=='ATF'&&!/Paracel|Spratly/i.test(f.properties.name_en||f.properties.name||'')&&paises[f.properties.adm0_a3]);
const areaPais={};
for(const f of fs1){ // Crimea y Sebastopol: con Ucrania, como los reconoce la ONU
  if(['UA-43','UA-40'].includes(f.properties.iso_3166_2)) f.properties.adm0_a3='UKR';
  // fuera islas diminutas de cada unidad
  let a=d3.geoArea(f)*40589641; if(a>2.55e8) a=5.1e8-a; f.area=a; areaPais[f.properties.adm0_a3]=(areaPais[f.properties.adm0_a3]||0)+a;
}
fs1=fs1.filter(f=>areaPais[f.properties.adm0_a3]>600||CHICOS.has(f.properties.adm0_a3));
let topo=topology({p:{type:'FeatureCollection',features:fs1.map(f=>({type:'Feature',properties:{},geometry:f.geometry}))}},1e6);
const G=topo.objects.p.geometries, vec=tc.neighbors(G), cen=fs1.map(f=>d3.geoCentroid(f));
const porPais={}; fs1.forEach((f,i)=>(porPais[f.properties.adm0_a3]??=[]).push(i));
const grupos=[];
for(const [a3,ids] of Object.entries(porPais)){
  const P=paises[a3], A=areaPais[a3], pop=(P.POP_EST||1e5)/1e6;
  let k=Math.round(Math.sqrt(A/1e4)*.42+Math.sqrt(pop)*.62); k=Math.max(1,Math.min(46,k,ids.length)); if(A<9000)k=1;
  let gs=ids.map(i=>({m:[i],a:fs1[i].area,v:new Set(vec[i].filter(j=>fs1[j].properties.adm0_a3===a3)),c:cen[i]}));
  const peso=g=>g.a/(1+3*Math.min(...g.m.map(i=>1/(fs1[i].properties.labelrank||9))));
  while(gs.length>k){
    gs.sort((x,y)=>x.a-y.a); const g=gs.shift();
    let c=gs.filter(h=>h.m.some(i=>g.v.has(i))); if(!c.length)c=gs;
    c.sort((x,y)=>(d3.geoDistance(g.c,x.c)*(1+Math.sqrt(x.a/A)*3))-(d3.geoDistance(g.c,y.c)*(1+Math.sqrt(y.a/A)*3)));
    const h=c[0]; h.c=[h.c,g.c].map((q,i)=>q)[h.a>=g.a?0:1]; h.m.push(...g.m); g.v.forEach(x=>h.v.add(x)); h.a+=g.a;
  }
  for(const g of gs) grupos.push({a3,...g});
}
topo.objects.g={type:'GeometryCollection',geometries:grupos.map((g,i)=>({...tc.mergeArcs(topo,g.m.map(i=>G[i])),id:i}))}; delete topo.objects.p;
topo=ts.presimplify(topo); topo=ts.simplify(topo,+process.env.MIN||.045);
topo=ts.filter(topo,ts.filterWeight(topo,.03)); 
const Q=16, GG=topo.objects.g.geometries, veci=(()=>{ // vecinos: los que comparten al menos un arco (tc.neighbors falla después de filtrar la topología)
  const de=new Map(),v=GG.map(()=>new Set());GG.forEach((g,i)=>(g.arcs||[]).flat(3).forEach(a=>{const k=a<0?~a:a;if(!de.has(k))de.set(k,new Set());de.get(k).add(i)}));for(const s of de.values())for(const a of s)for(const b of s)if(a!==b)v[a].add(b);return v.map(x=>[...x].sort((a,b)=>a-b))})();
// arcos cuantizados
const usados=new Map(), arcos=[]; const cuenta={};
const dec=i=>{const a=topo.arcs[i<0?~i:i].map(p=>[Math.round(p[0]*Q),Math.round(p[1]*Q)]).filter((p,j,l)=>!j||p[0]!==l[j-1][0]||p[1]!==l[j-1][1]);return a};
const idArco=i=>{const b=i<0?~i:i; if(!usados.has(b)){usados.set(b,arcos.length);arcos.push(dec(b))} cuenta[usados.get(b)]=(cuenta[usados.get(b)]||0)+1; const n=usados.get(b); return i<0?~n:n};
const prov=[]; const respaldo=lee('ne_10m_admin_1_states_provinces');
if(GG.some(g=>g.id==null))throw Error('geometría sin id');
GG.forEach((g,i)=>{
  let polis=g.type==='Polygon'?[g.arcs]:g.type==='MultiPolygon'?g.arcs:[];
  const ar=r=>{const p=[];r.forEach(a=>{let q=dec(a<0?~a:a);if(a<0)q=q.slice().reverse();p.push(...q)});let s=0;for(let j=0;j<p.length;j++){const u=p[j],v=p[(j+1)%p.length];s+=u[0]*v[1]-v[0]*u[1]}return Math.abs(s/2)};
  polis=polis.map(p=>[p[0],ar(p[0])]).sort((a,b)=>b[1]-a[1]); const may=polis[0]?.[1]||0;
  polis=polis.filter((p,j)=>j===0||(p[1]>8&&p[1]>may*.004)).slice(0,14);
  prov.push({g:grupos[g.id], /* el filtro borra las geometrías diminutas: el número de orden ya no sirve */r:polis.map(p=>p[0].map(idArco)),vac:may<1});
});
// capital real de cada país: la provincia que la contiene (o la más cercana del mismo país)
const caps={};for(const c of lee('pp')){const q=c.properties;if(q.adm0cap!==1||(caps[q.adm0_a3]&&caps[q.adm0_a3].w>q.pop_max))continue;const pt=c.geometry.coordinates;let k=-1,m=9,f=-1;prov.forEach((p,i)=>{if(p.g.a3!==q.adm0_a3)return;for(const j of p.g.m){const d=d3.geoContains(fs1[j],pt)?-1:d3.geoDistance(cen[j],pt);if(d<m){m=d;k=i;f=j}}});if(k>=0)caps[q.adm0_a3]={w:q.pop_max,k,f}}
const REG=new Set(['FRA','ITA','ESP','GBR','GRC','PHL']), yaReg=new Set();
const nom=(g,i)=>{const cc=caps[g.a3],l=cc&&cc.k===i&&cc.f>=0?[fs1[cc.f]]:g.m.map(i=>fs1[i]).sort((a,b)=>b.area-a.area);const p=l[0].properties;const n=grupos.filter(x=>x.a3===g.a3).length===1?null:p;
  const li=s=>/Federal/.test(s||'')?s:(s||'').replace(/^(Departamento de(l)?|Provincia de(l)?|Estado de(l)?|Región de(l)?|Óblast de|Gobernación de|Prefectura de|Condado de|Distrito de(l)?|Región|Provincia) /,'').replace(/ (Department|Province|State|Region|Oblast|Governorate|Prefecture|County|District)$/,'');
  if(n&&REG.has(g.a3)&&p.region&&!yaReg.has(g.a3+p.region)){yaReg.add(g.a3+p.region);return [p.region,p.region]}
  return n?[li(p.name_es||p.name),li(p.name_en||p.name)]:[paises[g.a3].NAME_ES,paises[g.a3].NAME_EN]};
// costas y enlaces de mar
const puntos=prov.map(p=>{const s=[];p.r.flat().forEach(a=>{const n=a<0?~a:a;if(cuenta[n]===1)arcos[n].forEach(q=>s.push(q))});return s});
const N=prov.length, padre=[...Array(N).keys()], raiz=i=>padre[i]===i?i:(padre[i]=raiz(padre[i]));
veci.forEach((v,i)=>v.forEach(j=>padre[raiz(i)]=raiz(j)));
const dist=(i,j)=>{let m=1e9;const kc=Math.cos(prov[i].g.c[1]*Math.PI/180);for(const p of puntos[i])for(const q of puntos[j]){let dx=Math.abs(p[0]-q[0]);if(dx>180*Q)dx=360*Q-dx;dx*=kc;const dy=p[1]-q[1],d=dx*dx+dy*dy;if(d<m)m=d}return Math.sqrt(m)/Q};
const mar=[];const pares=[];
for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){ if(!puntos[i].length||!puntos[j].length||veci[i].includes(j))continue; const gd=d3.geoDistance(prov[i].g.c,prov[j].g.c)*57.3; if(gd>75)continue; const d=dist(i,j); pares.push([d,i,j]);}
pares.sort((a,b)=>a[0]-b[0]); const nm=Array(N).fill(0);
for(const [d,i,j] of pares){ if(raiz(i)!==raiz(j)){mar.push([i,j]);nm[i]++;nm[j]++;padre[raiz(i)]=raiz(j)} else if(d<4.2&&d>.3&&nm[i]<4&&nm[j]<4&&prov[i].g.a3!==prov[j].g.a3){mar.push([i,j]);nm[i]++;nm[j]++} }
// salida
const a3s=[...new Set(prov.map(p=>p.g.a3))];
const cod=a=>{let s='',x=0,y=0;const e=v=>{v=v<0?-v*2-1:v*2;let o='';do{let d=v%46;v=Math.floor(v/46);if(v)d+=46;o+=String.fromCharCode(d<57?d+35:d+36)}while(v);return o};for(const p of a){s+=e(p[0]-x)+e(p[1]-y);x=p[0];y=p[1]}return s};
const CONT={Africa:'AF',Asia:'AS',Europe:'EU','North America':'NA','South America':'SA',Oceania:'OC'};
const out={q:Q,arcos:arcos.map(cod),
 paises:a3s.map(a=>{const p=paises[a];return [a,LENG.map(l=>p['NAME_'+l.toUpperCase()]||p.NAME_EN),+((p.POP_EST||1e5)/1e6).toFixed(2),Math.round((p.GDP_MD||500)/1000*10)/10,CONT[p.CONTINENT]||'OC',caps[a]?.k??-1]}),
 prov:prov.map((p,i)=>{const [a,b]=nom(p.g,i);return [a3s.indexOf(p.g.a3),a===b?a:a+'|'+b,Math.round(p.g.c[0]*10)/10,Math.round(p.g.c[1]*10)/10,Math.round(p.g.a/1000),p.r,veci[i].filter(j=>j>i)]}),mar};
const js='// Generado por tools/mapa.mjs con Natural Earth (dominio público). No se edita a mano.\nconst MAPA='+JSON.stringify(out)+';\n';
fs.writeFileSync('src/mapa.js',js); console.log('provincias',N,'países',a3s.length,'arcos',arcos.length,'puntos',arcos.reduce((s,a)=>s+a.length,0),'KB',js.length>>10,'mar',mar.length,'vacías',prov.filter(p=>p.vac).length);
