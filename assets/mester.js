/* Spørgsmålet med to svar, hvor "Ja" altid flytter sig.
   Den viger for musen og hopper væk, når man trykker. Rammer man den alligevel, tæller det ikke. */
(()=>{
// Linjen under knapperne: en ny for hvert forsøg, i denne rækkefølge. Bagefter kommer de blandet. {n} = antal forsøg
const DRILLERI=tr([
 'Den nåede væk.',
 'Ligesom titlen.',
 'Tæt på. Det siger United også.',
 'VAR har kigget på det. Det var et nej.',
 'Knappen presser højere end midtbanen.',
 '{n} forsøg. Du har samme form som angrebet.',
 'Prøv den anden. Den står helt stille.',
 'Den så dig komme. Det gør forsvarene også.',
 'Du rammer lige så præcist som angriberne.',
 '{n} forsøg. Den kommer ikke tættere på.',
 'Dommeren lægger fem minutter til. Det hjælper ikke.',
 'Offside.',
 'Træneren beder om mere tid.',
 'Stolpe ud.',
 '{n} forsøg. Du er meget loyal. Det er ikke altid godt.',
 'Knappen er hurtigere end hele forsvaret.',
 'Vi kalder det en genopbygningsfase.',
 'Det var bedre i 1999.',
 'Din finger har brug for en udskiftning.',
 '{n} forsøg. Point: 0.',
 'Nej-knappen begynder at føle sig overset.',
 'Der er stadig håb. Ikke her, men et sted.',
 'Bestyrelsen har fuld tillid til dig. Pas på.',
 'Knappen har skiftet klub.',
 '{n} forsøg. Prøv igen næste år. Det plejer United at sige.',
 'Du skulle have brugt venstre finger.',
 'Selv en målmand havde ramt den nu.',
 'Taktikken er den samme som sidst. Resultatet er også.',
 'Vi beundrer din tro. Vi deler den ikke.',
 '{n} forsøg. Vi har ringet til din familie.'
]);
const SVAR=tr('Korrekt.'),FOERSTE=tr('Og du tøvede ikke engang.'),EFTER=tr('Du prøvede kun at svare ja {n} gange først.'),EN_GANG=tr('Du prøvede kun at svare ja én gang først.');
const DEL=tr('Bliver United mestre i år? Prøv at trykke på "Ja".');

const $=id=>document.getElementById(id),bane=$('mBane'),ja=$('mJa'),nej=$('mNej');let n=0,x=0,y=0,sidst=0;
const sted=()=>{ja.style.transform='translate('+x+'px,'+y+'px)'};
function plan(){ // Udgangspunkt: ved siden af "Nej"
 const b=bane.clientWidth;x=b/2-ja.offsetWidth-8;y=(bane.clientHeight-ja.offsetHeight)/2;sted();
}
// Find et sted langt fra (px,py), som ikke dækker "Nej"
function flyt(px,py){
 const w=ja.offsetWidth,h=ja.offsetHeight,W=bane.clientWidth-w,H=bane.clientHeight-h,L=nej.offsetLeft,T=nej.offsetTop,m=10;let bedst=-1,nx=x,ny=y;
 for(let i=0;i<60;i++){
  const a=Math.random()*W,b=Math.random()*H;
  if(a+w+m>L&&a<L+nej.offsetWidth+m&&b+h+m>T&&b<T+nej.offsetHeight+m)continue;
  // Væk fra fingeren først, men helst ikke hele banen hver gang
  const d=Math.hypot(a+w/2-px,b+h/2-py),p=Math.min(d,190)+Math.random()*50;
  if(p>bedst){bedst=p;nx=a;ny=b}
 }
 x=nx;y=ny;sted();
}
function forsoeg(px,py,pause=450){
 flyt(px,py);const nu=performance.now();if(nu-sidst<pause)return;sidst=nu;n++;
 $('mTekst').textContent=drilleri().replace('{n}',n);
}
// De første gange i rækkefølge, derefter blandet, så alle kommer én gang, før nogen kommer igen
let bunke=[],forrige='';
function drilleri(){
 if(n<=DRILLERI.length)return forrige=DRILLERI[n-1];
 if(!bunke.length){bunke=[...DRILLERI];for(let i=bunke.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bunke[i],bunke[j]]=[bunke[j],bunke[i]]}if(bunke.at(-1)===forrige)bunke.unshift(bunke.pop())}
 return forrige=bunke.pop();
}
const punkt=e=>{const r=bane.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const afstand=(px,py)=>Math.hypot(Math.max(x-px,0,px-x-ja.offsetWidth),Math.max(y-py,0,py-y-ja.offsetHeight));
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||bane.hidden)return;const p=punkt(e);if(afstand(...p)<46)forsoeg(...p,900)},{passive:true});
// Fingertryk: flyt den, før trykket er færdigt. Et tryk lige ved siden af tæller også
bane.addEventListener('pointerdown',e=>{if(e.target.closest('#mNej'))return;const p=punkt(e);if(e.target===ja||afstand(...p)<24)forsoeg(...p)});
// Tastatur og skærmlæsere kan heller ikke
ja.addEventListener('click',e=>{if(e.detail&&performance.now()-sidst<900)return;sidst=0;forsoeg(x+ja.offsetWidth/2,y+ja.offsetHeight/2)});
nej.onclick=()=>{bane.hidden=$('mTekst').hidden=true;$('mSvar').hidden=false;$('mUnder').textContent=n>1?EFTER.replace('{n}',n):n?EN_GANG:FOERSTE;$('mIgen').focus({preventScroll:true})};
$('mIgen').onclick=()=>{n=0;bunke=[];$('mSvar').hidden=true;bane.hidden=$('mTekst').hidden=false;$('mTekst').textContent='';plan();nej.focus({preventScroll:true})};
$('mDel').onclick=async()=>{const url=location.origin+location.pathname+'#mester';
 if(navigator.share){try{await navigator.share({text:DEL,url})}catch(e){}}else try{await navigator.clipboard.writeText(DEL+' '+url);toast(tr('Teksten er kopieret.'))}catch(e){prompt(tr('Kopiér teksten:'),DEL+' '+url)}};
$('mKorrekt').textContent=SVAR;
let bredde=0;new ResizeObserver(()=>{if(bane.clientWidth&&bane.clientWidth!==bredde){bredde=bane.clientWidth;plan()}}).observe(bane);
})();
