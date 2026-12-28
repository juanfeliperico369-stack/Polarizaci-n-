// ---------- Sonido: todo se sintetiza aquí; no hay archivos de audio ----------
let AC=null,salE,salM;
function audio(){if(AC)return AC;try{AC=new (window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.connect(AC.destination);salE=AC.createGain();salM=AC.createGain();salE.connect(c);salM.connect(c);volumen()}catch(e){AC=null}return AC}
function volumen(){if(!AC)return;salE.gain.value=G.aj.efectos*.6;salM.gain.value=G.aj.musica*.34}
function nota(f,d,o={}){const t=AC.currentTime+(o.en||0),q=AC.createOscillator(),g=AC.createGain();q.type=o.w||'triangle';q.frequency.setValueAtTime(f,t);if(o.a)q.frequency.exponentialRampToValueAtTime(Math.max(20,o.a),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v||.3,t+(o.at||.006));g.gain.exponentialRampToValueAtTime(.0008,t+d);q.connect(g);g.connect(o.sal||salE);q.start(t);q.stop(t+d+.03)}
let ruidoB=null;
function ruido(d,o={}){if(!ruidoB){ruidoB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const b=ruidoB.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}const t=AC.currentTime+(o.en||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=ruidoB;s.loop=true;f.type=o.tipo||'lowpass';f.frequency.setValueAtTime(o.f||900,t);if(o.a)f.frequency.exponentialRampToValueAtTime(o.a,t+d);g.gain.setValueAtTime(o.v||.3,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(o.sal||salE);s.start(t);s.stop(t+d+.02)}
const SFX={
toque:()=>nota(520,.06,{v:.12,w:'square'}),no:()=>{nota(170,.13,{v:.2,w:'square',a:110})},palabra:()=>{[330,392,370].forEach((f,i)=>nota(f,.09,{en:i*.06,v:.16}))},
golpe:()=>{ruido(.22,{f:420,a:80,v:.5});nota(90,.3,{a:40,v:.5,w:'sine'})},paso:()=>{ruido(.05,{f:1500,v:.18});ruido(.05,{f:1200,v:.15,en:.09})},
obra:()=>{ruido(.06,{f:2600,v:.25});nota(196,.12,{v:.22});nota(294,.16,{en:.07,v:.2})},moneda:()=>{nota(988,.07,{v:.16,w:'square'});nota(1319,.2,{en:.06,v:.14,w:'square'})},
rescate:()=>{nota(440,.12,{v:.2});nota(660,.24,{en:.09,v:.2})},alerta:()=>{nota(233,.2,{v:.2,w:'sawtooth'});nota(220,.3,{en:.18,v:.2,w:'sawtooth'})},
gana:()=>[262,330,392,523].forEach((f,i)=>nota(f,.42,{en:i*.1,v:.2})),pierde:()=>[294,277,220,147].forEach((f,i)=>nota(f,.45,{en:i*.15,v:.18,w:'sawtooth'})),
guerra:()=>{for(let i=0;i<5;i++)ruido(.14,{f:260,a:70,v:.5,en:i*.16});nota(110,.9,{v:.22,w:'sawtooth',a:104,en:.1})},bomba:()=>{nota(1800,1,{a:220,v:.1,w:'sine'});ruido(2.4,{f:700,a:40,v:.8,en:1});nota(48,2.4,{a:24,v:.7,w:'sine',en:1})}
};
const ultimo={};function sfx(k){if(!G.aj.efectos||!AC||!SFX[k])return;const t=AC.currentTime;if(t-(ultimo[k]??-1)<.05)return;ultimo[k]=t;try{SFX[k]()}catch(e){}}
/** Música generativa: cada época tiene su escala, su pulso y su timbre. La tensión (0 a 1) sube el tambor y baja la melodía. */
const MODOS=[[0,3,5,7,10],[0,2,3,7,9],[0,2,3,5,7,8,10],[0,1,4,5,7,8,10],[0,2,4,5,7,9,11],[0,2,3,5,7,8,11],[0,3,5,6,7,10],[0,2,3,7,8],[0,5,7,10],[0,2,4,6,8,10]];
const TIMBRE=['triangle','triangle','sine','triangle','triangle','square','sawtooth','sawtooth','sine','sine'],BPM=[74,68,60,82,86,92,96,104,54,66];
const Musica={ep:0,tension:.2,sig:0,i:0,id:0,r:azar(5),frase:[],
  pon(ep,t=.2){this.tension=t;if(ep!==this.ep||!this.frase.length){this.ep=ep;this.nueva()}},
  nueva(){const m=MODOS[this.ep];let p=Math.floor(this.r()*4)+3;this.frase=Array.from({length:16},(_,i)=>{if(this.r()<(i%4?.52:.12))return null;p=lim(p+Math.floor(this.r()*5)-2,0,m.length*2-1);return p})},
  arrancar(){if(this.id||!audio())return;this.sig=AC.currentTime+.1;this.id=setInterval(()=>this.tic(),90)},
  tic(){if(!G.aj.musica||document.hidden||AC.state!=='running'){this.sig=AC.currentTime+.1;return}const m=MODOS[this.ep],pas=60/BPM[this.ep]/2,raiz=[110,98,82.4,110,130.8,98,110,92.5,87.3,103.8][this.ep];
    while(this.sig<AC.currentTime+.25){const en=this.sig-AC.currentTime,i=this.i++%16;if(i===0&&this.r()<.4)this.nueva();const q=this.frase[i],o={sal:salM,en};if(q!=null&&this.r()>this.tension*.4){const f=raiz*2*Math.pow(2,(m[q%m.length]+12*Math.floor(q/m.length))/12);nota(f,pas*3.2,{...o,v:TIMBRE[this.ep]==='sawtooth'||TIMBRE[this.ep]==='square'?.09:.2,w:TIMBRE[this.ep],at:.02});if(this.ep===7||this.ep===9)nota(f*1.005,pas*2.5,{...o,v:.06,en:en+pas*.75,at:.02})}
      if(i%8===0){nota(raiz/2*(i&&this.r()<.5?1.5:1),pas*7,{...o,v:.3,w:'sine',at:.08});nota(raiz*Math.pow(2,m[2]/12),pas*7,{...o,v:.08,w:'triangle',at:.3})}
      if(this.r()<.2+this.tension*.8&&i%2===0)ruido(.12,{...o,f:i%8?320:160,a:60,v:.12+this.tension*.3});this.sig+=pas}}
};
const despertar=()=>{if(!audio())return;if(AC.state==='suspended')AC.resume();Musica.arrancar()};
