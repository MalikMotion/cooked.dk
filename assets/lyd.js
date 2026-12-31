/* Lydeffekter til Flyv fra ansvaret. Alt bliver lavet med browserens egen lydmotor, så der er ingen lydfiler at hente.
   LYD.spil('hop') spiller en lyd. LYD.til=false slår dem fra. Browseren tillader først lyd, når man har trykket på noget. */
const LYD=(()=>{
 const STYRKE=1;
 let a=null,ud=null,stoej=null;const sidst={};
 function klar(ctx){
  a=ctx;const k=a.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;ud=a.createGain();ud.gain.value=STYRKE;ud.connect(k).connect(a.destination);
  stoej=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=stoej.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 // Styrke op og ned, så lyden aldrig klikker
 function kurve(t,l,v,ind=.008){const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+ind);g.gain.exponentialRampToValueAtTime(v*.06,t+l);g.gain.linearRampToValueAtTime(0,t+l+.02);g.connect(ud);return g}
 // En tone, der glider fra f til f2
 function tone(t,l,f,f2,v,type='triangle',ind){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+l);o.connect(kurve(t,l,v,ind));o.start(t);o.stop(t+l+.02);return o}
 // Filtreret støj: net, luft, publikum og brag
 function sus(t,l,f,f2,v,q=1,ind,type='bandpass'){const s=a.createBufferSource(),b=a.createBiquadFilter();s.buffer=stoej;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+l);s.connect(b).connect(kurve(t,l,v,ind));s.start(t,Math.random());s.stop(t+l+.02)}
 function floejt(t,l,v=.12){for(const f of[2350,2490]){const o=tone(t,l,f,f,v,'sine',.012),m=a.createOscillator(),g=a.createGain();m.frequency.value=34;g.gain.value=70;m.connect(g).connect(o.frequency);m.start(t);m.stop(t+l)}sus(t,l,2600,2500,v*.6,6)}
 // Trompet med en dæmper, der åbner og lukker
 function wah(t,l,f,f2,v){const o=a.createOscillator(),b=a.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f2,t+l);b.type='lowpass';b.Q.value=5;b.frequency.setValueAtTime(350,t);b.frequency.linearRampToValueAtTime(1500,t+l*.35);b.frequency.linearRampToValueAtTime(400,t+l);o.connect(b).connect(kurve(t,l,v,.03));o.start(t);o.stop(t+l+.02);return o}
 const TRIN=[523,587,659,784,1047];
 const LYDE={
  hop(t,n=0){tone(t,.11,250+n*28,470+n*45,.7);sus(t,.09,900,500,.25,.8)},
  maal(t,n=0){const f=TRIN[n%5];sus(t,.22,2600,1100,.3,.9);tone(t+.03,.16,f,f,.3);tone(t+.1,.3,f*1.5,f*1.5,.26)},
  yeah(t){sus(t,.42,500,2600,.3,2,.12);tone(t,.4,330,990,.2,'triangle',.05);[784,988,1175].forEach((f,i)=>tone(t+.42+i*.05,.3,f,f,.22))},
  fart(t){floejt(t,.14);floejt(t+.2,.38);sus(t+.1,2.2,700,900,.55,.7,.5);sus(t+.1,2,1500,1900,.22,1,.6)},
  brag(t){sus(t,.5,900,120,1,.6,.004,'lowpass')},
  ramt(t){tone(t,.2,190,55,.7,'sine',.003);for(const f of[812,1260,1990])tone(t,.32,f,f*.99,.12,'sine',.002);sus(t+.08,1.1,900,380,.5,1.1,.18)},
  bund(t){tone(t,.25,140,45,.7,'sine',.003);sus(t+.05,1.1,900,380,.5,1.1,.18)},
  ned(t){[[311,.26],[294,.26],[277,.26]].forEach(([f,l],i)=>wah(t+i*.3,l,f,f*.985,.34));const o=wah(t+.9,1.1,262,247,.38),m=a.createOscillator(),g=a.createGain();m.frequency.value=5.5;g.gain.value=7;m.connect(g).connect(o.frequency);m.start(t+1.1);m.stop(t+2)},
  godkendt(t){floejt(t,.12);tone(t+.16,.14,659,659,.25);tone(t+.27,.28,880,880,.25)},
  tavle(t){[523,659,784,1047].forEach((f,i)=>tone(t+i*.09,i===3?.5:.14,f,f,.28))}
 };
 // iPhone slukker ellers lyden fra spil på nettet, når telefonen står på lydløs
 function session(){try{if(navigator.audioSession)navigator.audioSession.type=L.til?'playback':'auto'}catch(e){}}
 const L={til:true,LYDE,klar,
  // Skal kaldes, mens man trykker, ellers holder telefonen lyden slukket
  vaek(){try{
   if(!L.til)return;
   if(!a){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;session();klar(new C())}
   if(a.state!=='running'&&!document.hidden){a.resume().catch(()=>{});const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,a.sampleRate);s.connect(a.destination);s.start()}
  }catch(e){}},
  spil(navn,n){if(!L.til||!a||a.state!=='running')return;const t=a.currentTime;if(t-(sidst[navn]??-1)<.05)return;sidst[navn]=t;try{LYDE[navn](t+.005,n)}catch(e){}},
  stille(v){L.til=!v;session();if(ud){ud.gain.cancelScheduledValues(0);ud.gain.value=v?0:STYRKE}}
 };
 // Telefonen kan slukke lydmotoren undervejs, for eksempel ved et opkald. Næste tryk vækker den igen.
 for(const h of['touchend','click','keydown'])document.addEventListener(h,()=>{if(a)L.vaek()},{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(a)document.hidden?a.suspend().catch(()=>{}):a.resume().catch(()=>{})});
 return L;
})();
