// La luz: compila todos los sombreadores, recorre las pantallas con luz, y comprueba el respaldo plano (sin WebGL y al perder la GPU).
import {createRequire} from 'node:module';const pw=createRequire('/')('playwright');import path from 'node:path';
const url='file://'+path.resolve('dist/web/index.html'),mal=[];
const vuelta=async(args,modo,f)=>{const b=await pw.chromium.launch({args});const p=await b.newPage({viewport:{width:412,height:760}});p.on('pageerror',e=>mal.push(modo+': '+e.message));p.on('console',m=>{if(/^luz|JSHandle@error/.test(m.text())||m.type()==='error')mal.push(modo+': '+m.text())});await p.goto(url);await p.waitForTimeout(300);await p.evaluate(m=>{G.vistoA={plaza:1,batalla:1,obra:1,decreto:1,mundo:1,ciudad:1};G.visto1=1;G.aj.luz=m;Luz.otra()},modo);try{await f(p)}catch(e){mal.push(modo+': '+e.message)}await b.close()};
const PASOS={historia:'jugarNivel(3)',decretos:'partida(3)',plaza:'partida(1)',obra:'partida(2)',batalla:'partida(54)',mapa:'cerrarHoja();Mundo.nuevo("e2026",7);Mundo.w.yo=7;entrarMundo()',inicio:'irInicio()'};
const va=async(p,n)=>{await p.evaluate(f=>{document.querySelectorAll('.velo').forEach(v=>v.remove());(0,eval)(f)},PASOS[n]);await p.waitForTimeout(900)};
// variación de color del lienzo: si es casi cero, quedó en blanco o en negro
const vivo=(p,n)=>p.evaluate(()=>{const c=document.querySelector('canvas.lz,.mapa');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const s=new Set();for(let i=0;i<d.length;i+=4*97)s.add((d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4));return s.size}).then(k=>{if(k<12)mal.push(n+': lienzo casi vacío ('+k+')')});
await Promise.all([
  vuelta(['--enable-unsafe-swiftshader'],'alta',async p=>{for(const n in PASOS){await va(p,n);await vivo(p,n);if(!await p.evaluate(()=>Luz.ok))mal.push(n+': la luz se apagó')}
    await va(p,'plaza');await p.evaluate(()=>Luz.gl.getExtension('WEBGL_lose_context').loseContext());await p.waitForTimeout(400);if(await p.evaluate(()=>Luz.activa()))mal.push('no vio que se perdió la GPU');await vivo(p,'plaza sin GPU')}),
  vuelta(['--disable-gpu','--disable-3d-apis'],'auto',async p=>{for(const n of ['historia','batalla','decretos','inicio']){await va(p,n);await vivo(p,n+' plano');if(await p.evaluate(()=>Luz.activa()))mal.push(n+': dice que hay luz sin WebGL')}})]);
console.log(mal.length?'luz: MAL\n'+[...new Set(mal)].join('\n'):'luz: bien');process.exit(mal.length?1:0);
