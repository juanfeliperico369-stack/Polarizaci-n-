// Arma el juego en un solo HTML por canal: dist/web, dist/tienda, dist/premium, dist/pc. Uso: node tools/build.mjs [canal]
import fs from 'node:fs';import {createHash} from 'node:crypto';import path from 'node:path';import vm from 'node:vm';
const R=path.resolve(import.meta.dirname,'..');process.chdir(R);const lee=f=>fs.readFileSync(f,'utf8');
export const ORDEN=['base','textos-ui','epocas','historia-1','historia-2','dilemas','dibujo','luz','papel','sonido','mando','plaza','batalla','ciudad','mapa','mundo-datos','mundo','mundo-ui','decretos','taller','campana','pantallas','guardia','duelo','arranque'];
const V=JSON.parse(lee('package.json')).version,conf=JSON.parse(lee('publicar.json'));
const f64=f=>fs.readFileSync('src/letras/'+f).toString('base64'),cara=(n,f,p,u)=>`@font-face{font-family:${n};src:url(data:font/woff2;base64,${f64(f)}) format('woff2');font-weight:${p};font-display:swap;unicode-range:${u}}`;
const LAT='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212',CIR='U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';
const css=[cara('Titulo','sofia-sans-extra-condensed-latin-900-normal.woff2','900',LAT),cara('Titulo','sofia-sans-extra-condensed-cyrillic-900-normal.woff2','900',CIR),cara('Texto','sofia-sans-latin-wght-normal.woff2','1 1000',LAT),cara('Texto','sofia-sans-cyrillic-wght-normal.woff2','1 1000',CIR)].join('')+lee('src/estilo.css');
const IDI_LISTOS=['fr','pt','it','ru','ja','zh','hi'].filter(l=>fs.existsSync(`src/idiomas/${l}.txt`));
const js=("'use strict';\n"+ORDEN.map(f=>lee(`src/${f}.js`)).join('\n')).split('/*IDIOMAS*/').join(IDI_LISTOS.map(l=>l+':'+JSON.stringify(lee(`src/idiomas/${l}.txt`).trim())).join(','));
export function armar(canal,cabeza=''){const c=js.split('__VERSION__').join(V).split('__CANAL__').join(canal).split('__DONAR__').join(conf.donacion||'').replace(/<\/script/g,'<\\/script');new vm.Script(c);
  const h=createHash('sha256').update(c).digest('base64');
  // Solo corre el código del juego (por su huella) y no se puede conectar a ningún otro sitio
  const csp=`<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'sha256-${h}';style-src 'unsafe-inline';img-src 'self' data: blob:;font-src data:;connect-src 'self';manifest-src 'self';worker-src 'self';base-uri 'none';form-action 'none'">`;
  return lee('src/plantilla.html').replace('<!--CABEZA-->',()=>csp+cabeza).replace('/*ESTILO*/',()=>css).replace('/*CODIGO*/',()=>c)}
const pedido=process.argv[1]&&process.argv[1].endsWith('build.mjs')?process.argv[2]:'nada';
if(pedido!=='nada')for(const c of pedido?[pedido]:['web','tienda','premium','pc']){fs.mkdirSync('dist/'+c,{recursive:true});const h=armar(c);fs.writeFileSync(`dist/${c}/index.html`,h);console.log(c,(h.length/1024).toFixed(0)+' KB')}
