/* Falsk live chat. De foreslåede spørgsmål har hver sit faste svar (FORSLAG).
   Skriver man selv, er første svar altid FOERST. Derefter kommer SVAR i tilfældig rækkefølge,
   og ingen bliver gentaget, før alle har været brugt.
   Fra anden besked kan man vælge at tale med en rigtig AI (supabase/functions/chat). Intet bliver sendt,
   før man har sagt ja. Siger man nej, eller svarer AI'en ikke, tager de faste svar over.
   Siden gemmer ingen beskeder: de findes kun i browseren, til siden lukkes. */
(()=>{
const AI='https://qxwkheltezzkdjsavqxh.supabase.co/functions/v1/chat',NOEGLE='sb_publishable_S7Q7n16mKS4AhNzht7044Q_onhXsmIS';
const FOERST=tr('Har du prøvet at slukke og tænde igen?');
const SVAR=tr([
 'Tak for din besked. Vi er midt i en proces og beder dig have tålmodighed.',
 'Du er nummer {plads} i køen. Det er United også.',
 'Jeg stiller dig videre til en kollega. Han holder desværre med Liverpool.',
 'Det kan jeg godt forstå. Det kan alle vi andre også.',
 'Jeg har kigget på din sag. Den ligner de sidste mange sæsoner.',
 'Din henvendelse er vigtig for os. Forsvaret er ikke.',
 'Vi kan desværre ikke refundere en sæson, der allerede er åbnet.',
 'Beklager, jeg faldt lige i staver. Jeg sad og så kampen.',
 'Jeg har sendt dit spørgsmål til VAR. Regn med svar til foråret.',
 'Har du overvejet håndbold?',
 'Det problem kender vi godt. Det spiller hver weekend.',
 'Kan du beskrive fejlen? Skriv gerne alle elleve navne.',
 'Garantien udløb i 2013.',
 'Vil du vurdere samtalen fra 1 til 5? United fik 0.',
 'Jeg er kun en robot, men det gør faktisk også ondt på mig.'
]);
const FORSLAG=tr([
 {spm:'Rykker vi ned?',svar:'Nej da. Vi skifter bare til en liga med flere kampe.'},
 {spm:'Hvornår bliver det bedre?',svar:'I 1999. Du er lidt sent på den.'},
 {spm:'Må jeg tale med et menneske?',svar:'Alle vores mennesker er gået hjem. De gik ved 0-2.'}
]);

const stil=document.createElement('style');
stil.textContent=`
.lc{position:fixed;z-index:20;right:20px;bottom:20px;font:500 16px/1.4 Archivo,Arial,sans-serif;color:#1b0508}
.lc *{box-sizing:border-box}
.lc button{font:inherit;cursor:pointer;border:0}
.lc :focus-visible{outline:4px solid #1b0508;outline-offset:2px}
.lc-aabn{display:flex;align-items:center;gap:10px;background:#ffd21f;color:#1b0508;font-weight:850!important;font-size:18px!important;padding:16px 22px;border-radius:14px;box-shadow:0 0 0 4px #1b0508}
.lc-aabn:hover{background:#fff}
.lc-prik{width:12px;height:12px;border-radius:50%;background:#14663a;flex:none}
.lc-boks{display:flex;flex-direction:column;width:min(370px,calc(100vw - 24px));height:min(540px,calc(100dvh - 40px));background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 0 0 4px #1b0508}
.lc [hidden],.lc[hidden]{display:none!important}
.lc-top{display:flex;align-items:center;gap:12px;background:#d5121e;color:#fff;padding:14px 14px 14px 18px}
.lc-top svg{width:44px;height:44px;flex:none}
.lc-top b{display:block;font-weight:900;font-size:19px;line-height:1.15}
.lc-top span{font-size:15px;line-height:1.25;display:block;margin-top:2px}
.lc-luk{margin-left:auto;width:44px;height:44px;border-radius:10px;background:#1b0508;color:#fff;font-size:24px!important;line-height:1!important;flex:none}
.lc-top :focus-visible{outline-color:#fff}
.lc-log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:18px;display:flex;flex-direction:column;gap:10px;background:#f1f7f2}
.lc-log>:first-child{margin-top:auto}
.lc-b{max-width:84%;padding:11px 15px;border-radius:16px;overflow-wrap:anywhere;margin:0}
.lc-bot{align-self:flex-start;background:#fff;border-bottom-left-radius:4px;box-shadow:inset 0 0 0 2px #1b0508}
.lc-mig{align-self:flex-end;background:#14663a;color:#fff;border-bottom-right-radius:4px}
.lc-skriver{display:flex;gap:5px;padding:16px 15px}
.lc-skriver i{width:8px;height:8px;border-radius:50%;background:#1b0508;animation:lcp 1s infinite}
.lc-skriver i:nth-child(2){animation-delay:.15s}.lc-skriver i:nth-child(3){animation-delay:.3s}
@keyframes lcp{0%,60%,100%{opacity:.25}30%{opacity:1}}
.lc-forslag{display:flex;flex-wrap:wrap;gap:8px;padding:0 18px 14px;background:#f1f7f2}
.lc-forslag button{background:#a6e0a9;color:#1b0508;font-weight:750;padding:11px 14px;border-radius:12px}
.lc-forslag button:hover{background:#ffd21f}
.lc-skriv{display:flex;gap:8px;padding:12px 12px 6px}
.lc-skriv input{flex:1;min-width:0;border:2px solid #1b0508;border-radius:12px;padding:11px 13px;font:inherit;color:inherit;background:#fff}
.lc-skriv button{background:#d5121e;color:#fff;font-weight:850;border-radius:12px;padding:11px 18px}
.lc-skriv button:hover{background:#a90b15}
.lc-smaat{margin:0;padding:0 14px 12px;font-size:14px;color:#5a4548}
.lc-ja{align-self:flex-start;display:flex;flex-wrap:wrap;gap:8px}
.lc-ja button{background:#ffd21f;color:#1b0508;font-weight:750;padding:11px 14px;border-radius:12px}
.lc-ja button+button{background:#fff;box-shadow:inset 0 0 0 2px #1b0508}
.lc-ja button:hover{background:#a6e0a9}
@media(max-width:500px){.lc{right:12px;bottom:12px}.lc-aabn{padding:14px 18px;font-size:17px!important}}
@media(prefers-reduced-motion:reduce){.lc *{animation:none!important}}`;
document.head.append(stil);

const lc=document.createElement('div');lc.className='lc';
lc.innerHTML=`<button class="lc-aabn" type="button" aria-expanded="false"><span class="lc-prik"></span>Live chat</button>
<section class="lc-boks" role="dialog" aria-label="Live chat" hidden>
 <div class="lc-top"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffd21f"/><path d="M36 36V48M64 36V48M30 70Q50 54 70 70" fill="none" stroke="#1b0508" stroke-width="7" stroke-linecap="round"/><path d="M8 48A42 42 0 0 1 92 48" fill="none" stroke="#1b0508" stroke-width="7"/><rect x="1" y="42" width="15" height="26" rx="7" fill="#1b0508"/><rect x="84" y="42" width="15" height="26" rx="7" fill="#1b0508"/></svg>
  <div><b>Fan-support</b><span>Svarer altid. Hjælper aldrig.</span></div><button class="lc-luk" type="button" aria-label="Luk chatten">×</button></div>
 <div class="lc-log" role="log" aria-live="polite" tabindex="0" aria-label="Samtalen"></div>
 <div class="lc-forslag"></div>
 <form class="lc-skriv"><input type="text" maxlength="300" placeholder="Skriv dit spørgsmål" aria-label="Skriv dit spørgsmål" autocomplete="off" enterkeyhint="send"><button>Send</button></form>
 <p class="lc-smaat">Satire. Ingen læser med, og intet bliver gemt.</p>
</section>`;
sprogSide(lc);document.body.append(lc);
const q=s=>lc.querySelector(s),aabn=q('.lc-aabn'),boks=q('.lc-boks'),log=q('.lc-log'),felt=q('input'),forslag=q('.lc-forslag');
let koe=[],igang=false,ai=null,samtale=[],bunke=[],sidste=FOERST,startet=false;
function naeste(){
 if(!startet){startet=true;return FOERST}
 if(!bunke.length){
  bunke=[...(sidste===FOERST?[]:[FOERST]),...SVAR];
  for(let i=bunke.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bunke[i],bunke[j]]=[bunke[j],bunke[i]]}
  if(bunke.at(-1)===sidste)bunke.unshift(bunke.pop()); // heller ikke to ens i overgangen
 }
 return sidste=bunke.pop();
}
// Uniteds placering læses fra tabellen på siden, så svaret følger stillingen
const plads=()=>document.querySelector('.row.me span')?.textContent||'17';
const ned=()=>{log.scrollTop=log.scrollHeight};
const boble=(tekst,hvem)=>{const p=document.createElement('p');p.className='lc-b lc-'+hvem;p.textContent=tekst;log.append(p);ned()};
const vent=ms=>new Promise(r=>setTimeout(r,ms));
// Spørger kun én gang. Beskeden bliver først sendt, når man har sagt ja.
function spoerg(){
 boble(tr('Vil du tale med en rigtig AI? Så sender vi det, du skriver her, til en AI hos Cloudflare. Ingen gemmer det, men skriv ikke noget privat.'),'bot');
 return new Promise(r=>{
  const d=document.createElement('div');d.className='lc-ja';
  for(const [t,v] of [['Ja, send det',true],['Nej, giv mig den falske',false]]){const b=document.createElement('button');b.type='button';b.textContent=tr(t);b.onclick=()=>{d.remove();if(matchMedia('(hover:hover)').matches)felt.focus({preventScroll:true});r(v)};d.append(b)}
  log.append(d);ned();
 });
}
async function spoergAI(tekst){
 samtale.push(tekst);
 try{
  const r=await fetch(AI,{method:'POST',headers:{apikey:NOEGLE,'Content-Type':'application/json'},body:JSON.stringify({sprog:ENGELSK?'en':'da',beskeder:samtale.slice(-7)}),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw 0;const {svar}=await r.json();samtale.push(svar);return svar;
 }catch(e){samtale.pop();return null}
}
async function svar(){
 if(igang||!koe.length)return;igang=true;const {tekst,fast}=koe.shift();
 await vent(350);
 // Første svar er altid FOERST. Derefter bliver man spurgt, om man vil have den rigtige AI.
 if(!fast&&startet&&ai===null){ai=await spoerg();if(ai)q('.lc-smaat').textContent=tr('Satire. Svarene kommer fra en AI og kan være forkerte.')}
 const s=document.createElement('div');s.className='lc-b lc-bot lc-skriver';s.setAttribute('aria-hidden','true');s.innerHTML='<i></i><i></i><i></i>';log.append(s);ned();
 const [t]=await Promise.all([!fast&&startet&&ai?spoergAI(tekst):null,vent(1200)]);
 s.remove();boble(t||(fast||naeste()).replace('{plads}',plads()),'bot');igang=false;svar();
}
function send(tekst,fast){tekst=tekst.trim();if(!tekst)return;boble(tekst,'mig');koe.push({tekst,fast});svar()}
function vis(aaben){boks.hidden=!aaben;aabn.hidden=aaben;aabn.setAttribute('aria-expanded',aaben);if(aaben){ned();if(matchMedia('(hover:hover)').matches)felt.focus();else q('.lc-luk').focus({preventScroll:true})}else aabn.focus({preventScroll:true})}
for(const t of FORSLAG){const b=document.createElement('button');b.type='button';b.textContent=t.spm;b.onclick=()=>{b.remove();if(!forslag.children.length)forslag.hidden=true;send(t.spm,t.svar)};forslag.append(b)}
q('form').onsubmit=e=>{e.preventDefault();send(felt.value);felt.value=''};
aabn.onclick=()=>vis(true);q('.lc-luk').onclick=()=>vis(false);
boks.addEventListener('keydown',e=>{if(e.key==='Escape')vis(false)});
})();
