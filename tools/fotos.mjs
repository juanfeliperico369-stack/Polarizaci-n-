// Fotos del juego para la página y las tiendas (nada dibujado aparte: es el juego). Necesita Playwright y dist/web.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';let pw;try{pw=createRequire(import.meta.url)('playwright')}catch(e){pw=createRequire('/')('playwright')}
const b=await pw.chromium.launch(),L=process.argv[2]||'es',dir=process.argv[3]||'web/fotos';fs.mkdirSync(dir,{recursive:true});
const toma=async(n,w,h,js,ms)=>{const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w>600?1.5:2});await p.goto('file://'+path.resolve('dist/web/index.html'));await p.evaluate(([i,js])=>{ponerIdioma(i);G.vistoA={plaza:1,batalla:1,obra:1,decreto:1,mundo:1,ciudad:1};G.visto1=1;irInicio();(0,eval)(js)},[L,js]);await p.waitForTimeout(ms);await p.screenshot({path:`${dir}/${n}.jpg`,type:'jpeg',quality:80});await p.close()};
const W=[1200,720],M=[412,860];
await Promise.all([toma('mapa',...W,'Mundo.nuevo("e2026",7);Mundo.w.yo=Mundo.w.nac.findIndex(n=>n.id==="COL");entrarMundo()',2200),
 toma('mapa-1914',...W,'Mundo.nuevo("e1914",7);Mundo.w.yo=Mundo.w.nac.findIndex(n=>n.id==="FRA");entrarMundo()',2200),
 toma('plaza',...M,'partida(1)',5500),toma('batalla',...M,'partida(42);let bk=0;setInterval(()=>{const l=[...document.querySelectorAll("button")].filter(b=>b.getBoundingClientRect().top>730&&!b.disabled);if(l.length)l[bk++%l.length].click()},260)',11000),toma('capital',...M,'G.ciudad=null;irCapital();G.ciudad.oro=1e6',2500),toma('decretos',...M,'partida(3)',1200),toma('historia',...M,'jugarNivel(3)',4500),toma('inicio',...M,'0',1600)]);
await b.close();
