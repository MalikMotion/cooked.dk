/* Afstemningen "Er United cooked?" på forsiden.
   Stemmerne tælles i en lille database hos Supabase (scripts/afstemning.sql). Den gemmer kun, hvor mange der har svaret ja og nej pr. dag.
   Siden husker ikke, hvem der har stemt, så man kan stemme igen ved næste besøg. Nøglen herunder er offentlig og kan kun stemme og læse resultatet. */
(()=>{
const DB='https://qxwkheltezzkdjsavqxh.supabase.co',NOEGLE='sb_publishable_S7Q7n16mKS4AhNzht7044Q_onhXsmIS';
const TITEL=tr('Er United cooked?'),JA=tr('Ja, de er færdige'),NEJ=tr('Nej, ikke endnu');
// Dommen: den første linje, hvor højst så mange procent har svaret ja
const DOMME=tr([
 [20,'Helt rå','Folk har stadig håb. Det går nok over.'],
 [45,'Rød i midten','Der er liv endnu. Vend dem lige en gang.'],
 [55,'Medium','Folket er delt. Ligesom omklædningsrummet.'],
 [80,'Gennemstegt','De skulle have været taget af panden i august.'],
 [100,'Cooked','Skrab dem af panden, og sæt den i blød.']]);
const TAK={ja:tr('Du stemte ja. Kokken er enig.'),nej:tr('Du stemte nej. Vi beundrer din tro.')};
const FEJL=tr('Stemmeboksen er gået i stykker. Det passer godt til sæsonen. Prøv igen om lidt.');
const boks=document.getElementById('afstemning');if(!boks||!DB)return;
document.head.insertAdjacentHTML('beforeend',`<style>
#afstemning{background:#fff;color:var(--ink);text-align:center}
#afstemning .band{padding-block:clamp(40px,5vw,72px)}
#afstemning h2{font-size:clamp(38px,6.6vw,88px)}
.af-pande{display:block;width:min(320px,72vw);margin:0 auto 18px}
.af-damp{fill:none;stroke:#1b0508;stroke-width:7;stroke-linecap:round}
@media(prefers-reduced-motion:no-preference){.af-damp{animation:afdamp 2.6s ease-in-out infinite}.af-damp:nth-child(2){animation-delay:-.9s}.af-damp:nth-child(3){animation-delay:-1.8s}@keyframes afdamp{0%{transform:translateY(12px);opacity:0}40%{opacity:1}100%{transform:translateY(-12px);opacity:0}}
.af-bold{animation:afhop .5s ease-in-out infinite alternate;transform-origin:150px 150px}@keyframes afhop{to{transform:translateY(-4px) rotate(3deg)}}
.af-soejle i{transition:width .9s cubic-bezier(.2,.8,.3,1)}}
#afstemning .acts{justify-content:center;margin-top:28px}
#afstemning .btn{min-width:min(250px,100%)}
#afstemning .btn.ja{background:var(--red);color:#fff}
#afstemning .btn.nej{background:var(--mid);color:#fff}
#afstemning .btn:disabled{opacity:.55;cursor:default}
.af-note{margin-top:18px;font-size:16px}
.af-svar{max-width:680px;margin:28px auto 0;text-align:left}
.af-soejle{margin-top:14px}
.af-soejle p{display:flex;justify-content:space-between;gap:16px;font-weight:850;font-size:20px;line-height:1.25}
.af-soejle div{height:30px;margin-top:6px;border-radius:9px;background:#ece6e6;overflow:hidden}
.af-soejle i{display:block;height:100%;width:0;background:var(--red)}
.af-soejle.nej i{background:var(--mid)}
.af-dom{margin-top:26px;text-align:center}
.af-dom b{display:block;font-weight:900;font-stretch:118%;font-size:clamp(34px,6vw,64px);line-height:1;letter-spacing:-.04em;color:var(--red)}
.af-dom p{font-weight:750;font-size:20px;line-height:1.35;margin-top:10px;text-wrap:balance}
</style>`);
const FEM='M150 128 171 143 163 167H137L129 143Z';
boks.innerHTML=`<div class="in band"><svg class="af-pande" viewBox="0 0 420 262" aria-hidden="true"><g><path class="af-damp" d="M100 66Q86 52 100 38T100 10"/><path class="af-damp" d="M150 58Q136 44 150 30T150 2"/><path class="af-damp" d="M200 66Q186 52 200 38T200 10"/></g>
<g class="af-bold"><circle cx="150" cy="150" r="58" fill="#fff" stroke="#1b0508" stroke-width="8"/><path d="${FEM}" fill="#1b0508"/><path d="M150 128V96M171 143 202 133M163 167 182 194M137 167 118 194M129 143 98 133" stroke="#1b0508" stroke-width="6"/></g>
<path fill="#1b0508" d="M22 176H278L256 226Q252 236 240 236H60Q48 236 44 226ZM268 182H396Q412 182 412 196T396 210H258Z"/><path fill="#d5121e" d="M86 262Q64 262 72 240 82 254 96 240 104 262 86 262ZM150 262Q128 262 136 240 146 254 160 240 168 262 150 262ZM214 262Q192 262 200 240 210 254 224 240 232 262 214 262Z"/></svg>
<h2 id="afT">${TITEL}</h2>
<div class="af-valg"><div class="acts"><button class="btn ja" type="button">${JA}</button><button class="btn nej" type="button">${NEJ}</button></div><p class="af-note">${tr('Én stemme pr. besøg. Vi gemmer kun svaret, ikke hvem du er.')}</p></div>
<div class="af-ud" aria-live="polite"></div></div>`;
boks.setAttribute('aria-labelledby','afT');boks.hidden=false;
const q=s=>boks.querySelector(s),ud=q('.af-ud'),knapper=boks.querySelectorAll('.af-valg .btn');
const tal=n=>n.toLocaleString(SPROGKODE),ro=matchMedia('(prefers-reduced-motion:reduce)');
async function kald(navn,data){
 const r=await fetch(DB+'/rest/v1/rpc/'+navn,{method:'POST',headers:{apikey:NOEGLE,'Content-Type':'application/json'},body:JSON.stringify(data)});
 if(!r.ok)throw new Error(r.status);return r.json();
}
function vis(d,valg){
 const alle=d.ja+d.nej,p=Math.round(d.ja/alle*100),dom=DOMME.find(x=>p<=x[0]);
 q('.af-valg').remove();
 const soejle=(kl,navn,pct,n)=>`<div class="af-soejle ${kl}"><p><span>${navn}</span><span>${pct}${ENGELSK?'':' '}%</span></p><div><i data-b="${pct}"></i></div></div>`;
 ud.innerHTML=`<div class="af-svar">${soejle('ja',JA,p)}${soejle('nej',NEJ,100-p)}</div><div class="af-dom"><b>${dom[1]}</b><p>${dom[2]}</p></div><p class="af-note">${TAK[valg]} ${tr(alle===1?'1 stemme i alt.':'{n} stemmer i alt.',{n:tal(alle)})}</p><div class="acts"><button class="btn" type="button">${tr('Spørg en ven')}</button></div>`;
 ud.offsetWidth;for(const i of ud.querySelectorAll('i'))i.style.width=i.dataset.b+'%';
 if(!ro.matches)ud.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'});
 q('.af-ud .btn').onclick=()=>del(p);
}
async function del(p){
 const t=tr('{p} % siger, at United er cooked. Hvad siger du?',{p}),url=location.origin+location.pathname+'#afstemning';
 if(navigator.share){try{await navigator.share({text:t,url})}catch(e){}}else try{await navigator.clipboard.writeText(t+' '+url);toast(tr('Teksten er kopieret.'))}catch(e){prompt(tr('Kopiér teksten:'),t+' '+url)}
}
async function stem(ja){
 knapper.forEach(k=>k.disabled=true);ud.textContent='';
 try{vis(await kald('stem',{ja}),ja?'ja':'nej')}
 catch(e){knapper.forEach(k=>k.disabled=false);ud.innerHTML='<p class="af-note"></p>';ud.firstChild.textContent=FEJL}
}
knapper[0].onclick=()=>stem(true);knapper[1].onclick=()=>stem(false);
})();
