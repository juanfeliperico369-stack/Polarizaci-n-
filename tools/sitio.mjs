// Arma la página oficial en dist/sitio: portada, juego (jugar.html), privacidad, sin conexión y las descargas que haya en dist/descargas.
import fs from 'node:fs';import {armar} from './build.mjs';
const V=JSON.parse(fs.readFileSync('package.json','utf8')).version,conf=JSON.parse(fs.readFileSync('publicar.json','utf8')),S='dist/sitio';
fs.rmSync(S,{recursive:true,force:true});fs.cpSync('web',S,{recursive:true});fs.mkdirSync(S+'/letras',{recursive:true});fs.mkdirSync(S+'/descargas',{recursive:true});
const E=new Function(fs.readFileSync('src/mundo-datos.js','utf8')+';return ESCENARIOS')();
fs.writeFileSync(S+'/jugar.html',armar('web','<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono-32.png"><link rel="apple-touch-icon" href="icono-180.png">'));
const N={'Windows-64bits':['Windows','64 bits (casi todos)|64-bit (most PCs)'],'Windows-32bits':['Windows','32 bits|32-bit'],'Windows-ARM':['Windows','ARM|ARM'],Mac:['Mac','Intel y Apple, macOS 11 o más|Intel and Apple, macOS 11+'],'Linux-x64':['Linux','64 bits|64-bit'],'Linux-arm64':['Linux','ARM de 64 bits|64-bit ARM']};
const baja=[];if(fs.existsSync('dist/descargas'))for(const f of fs.readdirSync('dist/descargas')){if(!f.includes(V)||f.includes('Completo'))continue;const k=Object.keys(N).find(k=>f.includes('-'+k+'.')),q=k?N[k]:/\.apk$/.test(f)?['Android',f.includes('prueba')?'APK de prueba, Android 7 o más|Test APK, Android 7+':'APK, Android 7 o más|APK, Android 7+']:null;if(!q)continue;fs.copyFileSync('dist/descargas/'+f,`${S}/descargas/${f}`);baja.push([...q,f,(fs.statSync('dist/descargas/'+f).size/1048576).toFixed(1)+' MB'])}
const orden=['Android','Windows','Mac','Linux'];baja.sort((a,b)=>orden.indexOf(a[0])-orden.indexOf(b[0])||(/^64/.test(b[1])-/^64/.test(a[1])));
const d={v:V,donacion:conf.donacion||'',baja,epocas:E.map(e=>[e.n,e.d])};
fs.writeFileSync(S+'/index.html',fs.readFileSync('web/index.html','utf8').replace('/*DATOS*/','window.POL_SITIO='+JSON.stringify(d).replace(/</g,'\\u003c')));
fs.writeFileSync(S+'/sw.js',fs.readFileSync('web/sw.js','utf8').replace('__VERSION__',V));fs.writeFileSync(S+'/.nojekyll','');
for(const [a,b] of Object.entries(JSON.parse(fs.readFileSync('tools/letras.json','utf8'))))fs.copyFileSync('src/letras/'+b,S+'/letras/'+a);
console.log('sitio',V,baja.length,'descargas');
