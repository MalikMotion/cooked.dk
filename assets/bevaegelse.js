/* Små bevægelser, når en tekst skifter. Bruges på alle sider.
   Tilføj et element ved at skrive dets id i en af listerne. */
(()=>{
const SAET='#joke,#res,#kampT,#naar,#sejrT,#retT,#urTekst,#mTekst,#tip,#hugText,#result,#forskel,#slutning,#fakta,#pt,#dom,#ramte,#fork,#u,.tk b,.toast'; // toner ind og glider op
const TAL='#nD,#nT,#nM,#saeson,#dp,#np,#p'; // hopper kort uden at tone
const FREM='#mSvar,#besked,#start,#slut,.toast'; // kommer frem
const ro=matchMedia('(prefers-reduced-motion:reduce)');
if(!Element.prototype.animate||!window.ResizeObserver)return;
const huske=new WeakMap(),nu=e=>huske.get(e)||huske.set(e,{sidst:0,t:e.textContent}).get(e);
const maal=new ResizeObserver(l=>{for(const x of l)nu(x.target).h=x.target.getBoundingClientRect().height});
const foelg=rod=>{for(const e of [rod,...rod.querySelectorAll(SAET+','+TAL)])if(e.matches?.(SAET+','+TAL)&&!huske.has(e)){nu(e);maal.observe(e)}};
const ind=(e,ned,fra=0)=>e.animate([{opacity:fra,translate:'0 '+ned},{opacity:1,translate:'0 0'}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'});
function skift(e){
 const m=nu(e),t=e.textContent,tid=performance.now(),hurtigt=tid-m.sidst<140;
 if(t===m.t)return;
 m.t=t;m.sidst=tid;
 for(const a of m.a||[])a.cancel();m.a=[];
 // De første tal kommer lige efter indlæsning, og hurtige skift skal kunne læses undervejs
 if(ro.matches||hurtigt||tid<1200||!t)return;
 if(e.matches(TAL)){m.a.push(e.animate([{translate:'0 .14em'},{translate:'0 0'}],{duration:220,easing:'cubic-bezier(.2,.8,.3,1)'}));return}
 m.a.push(ind(e,'.45em'));
 const h=e.getBoundingClientRect().height;
 if(m.h&&h&&Math.abs(h-m.h)>1&&!e.matches('.toast'))m.a.push(e.animate([{height:m.h+'px',minHeight:0},{height:h+'px',minHeight:0}],{duration:260,easing:'ease-out'}));
}
new MutationObserver(l=>{
 const ramt=new Set();
 for(const x of l){
  const e=x.target.nodeType===1?x.target:x.target.parentElement;
  if(x.type==='attributes'){if(!e.hidden&&e.matches(FREM)&&!ro.matches&&performance.now()>1200)ind(e,'12px');continue}
  for(const n of x.addedNodes)if(n.nodeType===1){
   if(n.matches('.lc-b')&&!ro.matches)ind(n,'10px');
   foelg(n);
  }
  const s=e&&e.closest(SAET+','+TAL);if(s)ramt.add(s);
 }
 ramt.forEach(skift);
}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
foelg(document);
})();
