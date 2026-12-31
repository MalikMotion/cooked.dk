/* Spørgsmålet med to svar, hvor "Ja" altid flytter sig.
   Den viger for musen og hopper væk, når man trykker. Rammer man den alligevel, tæller det ikke. */
(()=>{
// Linjen under knapperne: den sidste, hvor tallet er nået. {n} = antal forsøg
const DRILLERI=[
 [1,'Den nåede væk.'],
 [3,'Ligesom titlen.'],
 [6,'{n} forsøg. Du har samme form som angrebet.'],
 [10,'{n} forsøg. Den kommer ikke tættere på.'],
 [15,'{n} forsøg. Du er meget loyal. Det er ikke altid godt.'],
 [25,'{n} forsøg. Prøv igen næste år. Det plejer United at sige.'],
 [40,'{n} forsøg. Vi har ringet til din familie.']
];
const SVAR='Korrekt.',FOERSTE='Og du tøvede ikke engang.',EFTER='Du prøvede kun at svare ja {n} gange først.',EN='Du prøvede kun at svare ja én gang først.';
const DEL='Bliver United mestre i år? Prøv at trykke på "Ja".';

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
function forsoeg(px,py){
 flyt(px,py);const nu=performance.now();if(nu-sidst<450)return;sidst=nu;n++;
 $('mTekst').textContent=(DRILLERI.filter(d=>n>=d[0]).pop()||DRILLERI[0])[1].replace('{n}',n);
}
const punkt=e=>{const r=bane.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
const afstand=(px,py)=>Math.hypot(Math.max(x-px,0,px-x-ja.offsetWidth),Math.max(y-py,0,py-y-ja.offsetHeight));
addEventListener('pointermove',e=>{if(e.pointerType==='touch'||bane.hidden)return;const p=punkt(e);if(afstand(...p)<46)forsoeg(...p)},{passive:true});
// Fingertryk: flyt den, før trykket er færdigt. Et tryk lige ved siden af tæller også
bane.addEventListener('pointerdown',e=>{if(e.target.closest('#mNej'))return;const p=punkt(e);if(e.target===ja||afstand(...p)<24)forsoeg(...p)});
// Tastatur og skærmlæsere kan heller ikke
ja.addEventListener('click',e=>{if(e.detail&&performance.now()-sidst<900)return;sidst=0;forsoeg(x+ja.offsetWidth/2,y+ja.offsetHeight/2)});
nej.onclick=()=>{bane.hidden=$('mTekst').hidden=true;$('mSvar').hidden=false;$('mUnder').textContent=n>1?EFTER.replace('{n}',n):n?EN:FOERSTE;$('mIgen').focus({preventScroll:true})};
$('mIgen').onclick=()=>{n=0;$('mSvar').hidden=true;bane.hidden=$('mTekst').hidden=false;$('mTekst').textContent='';plan();nej.focus({preventScroll:true})};
$('mDel').onclick=async()=>{const url=location.origin+location.pathname+'#mester';
 if(navigator.share){try{await navigator.share({text:DEL,url})}catch(e){}}else try{await navigator.clipboard.writeText(DEL+' '+url);toast('Teksten er kopieret.')}catch(e){prompt('Kopiér teksten:',DEL+' '+url)}};
$('mKorrekt').textContent=SVAR;
let bredde=0;new ResizeObserver(()=>{if(bane.clientWidth&&bane.clientWidth!==bredde){bredde=bane.clientWidth;plan()}}).observe(bane);
})();
