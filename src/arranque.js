// ---------- Arranque ----------
window.PolBordes=(t,r,b,l)=>{const s=document.documentElement.style;s.setProperty('--st',t+'px');s.setProperty('--sr',r+'px');s.setProperty('--sb',b+'px');s.setProperty('--sl',l+'px')};
window.PolVuelve=()=>{const r=Segundo.vuelve();if(r&&(r.rec||r.dec))brindis(T('segVuelve',r.rec,r.dec),'logro')};
(()=>{cargar();if(CANAL==='tienda'&&window.PolNativo&&PolNativo.preparar&&!G.perfil.todo)PolNativo.preparar();const n=(navigator.language||'es').slice(0,2);ponerIdioma(G.idioma||(LENGUAS.includes(n)?n:'en'));vestir();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches&&!G.vistoM){G.aj.calma=true;G.vistoM=1;vestir()}
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(retro())e.preventDefault()}});document.addEventListener('pointerdown',despertar,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){guardar(true);Segundo.sale();if(AC)AC.suspend()}else{PolVuelve();if(AC)AC.resume()}});window.addEventListener('pagehide',()=>{guardar(true);Segundo.sale()});
  if(location.hash==='#barra'){document.body.className='enbarra';if(!G.ciudad)G.ciudad=ciudadNueva(0);barra(window,document.body,()=>G.ciudad);return}
  const sv=Segundo.vuelve();const va=()=>{irInicio();if(sv&&(sv.rec||sv.dec))brindis(T('segVuelve',sv.rec,sv.dec),'logro')};document.fonts&&document.fonts.ready?Promise.race([document.fonts.load('900 40px Titulo'),new Promise(r=>setTimeout(r,900))]).then(va,va):va();
  if('serviceWorker' in navigator&&location.protocol==='https:'&&document.querySelector('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{})})();
