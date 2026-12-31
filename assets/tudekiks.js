/* Tudekiks-boksen. Siden sætter ingen cookies. Når man svarer eller lukker, husker browseren kun,
   at boksen er set (localStorage 'tudekiks'), ikke hvad man svarede. Det bliver aldrig sendt.
   Den vises, når man kommer til forsiden udefra, men ikke når man går tilbage fra en underside. */
(()=>{
const TITEL=tr('Denne side bruger ikke cookies.'),TEKST=tr('Kun tudekiks. Vil du fortsætte?');
const SVAR=tr([
 {knap:'Ja, giv mig en tudekiks',svar:'Værsgo. Den er lidt blød af tårer.',kiks:1},
 {knap:'Nej, jeg holder med United',svar:'Så får du to.',kiks:2}
]);
try{if(localStorage.getItem('tudekiks'))return}catch(e){}
const husk=()=>{try{localStorage.setItem('tudekiks','set')}catch(e){}};
let indefra=false;try{indefra=new URL(document.referrer).host===location.host}catch(e){}
if(indefra||performance.getEntriesByType('navigation')[0]?.type==='back_forward')return;
const KIKS='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffd21f"><circle cx="50" cy="50" r="42"/>'+Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;return '<circle cx="'+(50+41*Math.cos(a)).toFixed(1)+'" cy="'+(50+41*Math.sin(a)).toFixed(1)+'" r="8"/>'}).join('')+'</g><g fill="#1b0508"><circle cx="50" cy="20" r="3.5"/><circle cx="24" cy="32" r="3.5"/><circle cx="76" cy="32" r="3.5"/><circle cx="50" cy="83" r="3.5"/></g><path d="M36 42V52M64 42V52M36 72Q50 58 64 72" fill="none" stroke="#1b0508" stroke-width="7" stroke-linecap="round"/><path class="tk-taare" fill="#fff" stroke="#1b0508" stroke-width="3" d="M70 56Q80 68 70 73 60 68 70 56Z"/></svg>';
const stil=document.createElement('style');
stil.textContent=`
.tk{position:fixed;z-index:30;left:20px;bottom:20px;width:min(480px,calc(100vw - 24px));background:#fff;color:#1b0508;border-radius:20px;box-shadow:0 0 0 4px #1b0508;padding:22px;font:500 17px/1.4 Archivo,Arial,sans-serif;display:grid;grid-template-columns:auto 1fr;gap:16px 18px;align-items:center;animation:tkop .45s .5s cubic-bezier(.2,1.3,.4,1) backwards}
@keyframes tkop{from{transform:translateY(130%)}}
.tk svg{width:84px;height:84px;display:block}
.tk-k{display:flex}.tk-k svg+svg{margin-left:4px}
.tk b{display:block;font-weight:900;font-stretch:112%;font-size:22px;line-height:1.08;letter-spacing:-.02em;margin-bottom:6px;text-wrap:balance}
.tk p{margin:0}
.tk>div:nth-child(2){padding-right:34px}
.tk button.tk-x{position:absolute;top:6px;right:6px;width:44px;height:44px;padding:13px;background:none;border-radius:14px}
.tk button.tk-x:hover{background:#f1e9ea}.tk .tk-x svg{width:18px;height:18px}
.tk-v{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px}
.tk button{flex:1 1 190px;border:0;border-radius:12px;padding:14px 14px;font:inherit;font-weight:850;font-size:16px;line-height:1.2;cursor:pointer;background:#d5121e;color:#fff}
.tk button:hover{background:#a90b15}
.tk button+button{background:#1b0508}.tk button+button:hover{background:#4a1118}
.tk :focus-visible{outline:4px solid #1b0508;outline-offset:3px}
.tk-taare{animation:tkt 1.8s ease-in infinite}
@keyframes tkt{0%{transform:translateY(-4px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(15px);opacity:0}}
.tk-aaben .lc-aabn{visibility:hidden}
@media(max-width:500px){.tk{left:12px;bottom:12px;padding:18px;gap:14px}.tk svg{width:70px;height:70px}.tk b{font-size:20px}}
@media(prefers-reduced-motion:reduce){.tk,.tk *{animation:none!important}}`;
document.head.append(stil);
const tk=document.createElement('section');tk.className='tk';tk.setAttribute('aria-label',tr('Tudekiks'));
tk.innerHTML='<div class="tk-k">'+KIKS+'</div><div aria-live="polite"><b></b><p></p></div><div class="tk-v"></div><button type="button" class="tk-x"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2 16 16M16 2 2 16" stroke="#1b0508" stroke-width="3.5" stroke-linecap="round"/></svg></button>';
const b=tk.querySelector('b'),p=tk.querySelector('p'),v=tk.querySelector('.tk-v');b.textContent=TITEL;p.textContent=TEKST;
const ro=matchMedia('(prefers-reduced-motion:reduce)').matches||!tk.animate;
// Boksen glider roligt ned og toner ud, og bagefter toner chatknappen frem på samme plads
let lukker=false;
const luk=()=>{
 if(lukker)return;lukker=true;
 const vaek=()=>{if(!tk.isConnected)return;tk.remove();document.documentElement.classList.remove('tk-aaben');if(!ro)document.querySelector('.lc-aabn')?.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'})};
 if(ro)return vaek();
 tk.style.pointerEvents='none';
 tk.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(36px)'}],{duration:1100,easing:'cubic-bezier(.45,0,.35,1)',fill:'forwards'}).onfinish=vaek;
};
// Når der er svaret, toner svaret ind, mens boksen falder til den nye højde
const svar=s=>{
 husk();
 const foer=tk.offsetHeight;b.textContent=s.svar;p.remove();v.remove();tk.querySelector('.tk-k').innerHTML=KIKS.repeat(s.kiks);
 if(!ro){
  tk.style.overflow='hidden';tk.style.alignContent='start';
  tk.animate([{height:foer+'px'},{height:tk.offsetHeight+'px'}],{duration:650,easing:'cubic-bezier(.45,0,.2,1)'});
  for(const e of tk.children)e.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease-out'});
 }
 setTimeout(luk,3000);
};
for(const s of SVAR){const k=document.createElement('button');k.type='button';k.textContent=s.knap;k.onclick=()=>svar(s);v.append(k)}
const x=tk.querySelector('.tk-x');x.setAttribute('aria-label',tr('Luk'));x.onclick=()=>{husk();luk()};
document.documentElement.classList.add('tk-aaben');document.body.append(tk);
})();
