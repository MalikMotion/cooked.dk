/* Handskerummet i /koer/. De seks ting i TING ligger der altid, samme sted. Tobias har valgt dem.
   Bilen holder sig selv på vejen imens (rumAaben i koer.js). Intet bliver gemt. */
(()=>{
const R='#d5121e',G='#ffd21f',K='#1b0508',V='#fff',B='#8a8f86',M='#46b262',S='#1d5fa8',T='#e9b872';
const p=(d,f='none',s=K,w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,o=(a,b,r,f,w=3)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`,t=(a,b,s,q,f=K)=>`<text x="${a}" y="${b}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${f}">${q}</text>`;
const TING=[ // [navn, tekst, tegning i 64 x 64]
 ['Tudekiks','Pakken er næsten tom. Sæsonen er ikke.',o(32,32,22,T)+o(24,27,2.5,K,0)+o(40,27,2.5,K,0)+p('M24 43q8-8 16 0')+p('M42 33q5 7 0 9q-5-2 0-9',S,S,1)],
 ['Kikkert','Til at se toppen af tabellen.',p('M14 14H26V26H38V14H50L57 42H7Z',B)+o(18,44,12,K)+o(46,44,12,K)+o(18,44,6,'#a6c8e0',0)+o(46,44,6,'#a6c8e0',0)],
 ['Lommetørklæder','Til at græde i. Der går en pakke pr. halvleg.',p('M20 30Q16 14 28 16Q32 6 38 15Q50 12 45 30Z',V)+p('M9 29H55V54H9Z',S)+p('M22 30q10 7 20 0',V)+t(32,48.5,11.5,'SNØFT',V)],
 ['Sovemaske','Til anden halvleg.',p('M12 24Q2 30 10 36M52 24Q62 30 54 36')+p('M10 22Q32 14 54 22Q58 46 42 46Q34 46 32 37Q30 46 22 46Q6 46 10 22Z',S)+p('M17 31q5 5 10 0M37 31q5 5 10 0','none',V)+t(50,14,13,'Z')],
 ['Målmandshandsker','De passer perfekt i et handskerum. Helt ubrugte.',p('M12 56V38L6 28Q8 22 14 28V14Q17 8 20 14V10Q24 5 27 11V15Q32 11 33 18V40L30 56Z',M)+p('M36 56L35 42V30Q37 24 41 27Q44 22 47 27Q51 24 53 30V38L59 34Q62 40 54 48V56Z',R)+p('M12 47H31M36 49H54')],
 ['Parkeringsbøde','For at parkere bussen foran målet.',p('M14 6H50V58L44 53L38 58L32 53L26 58L20 53L14 58Z',G)+o(32,21,10,S)+t(32,27,16,'P',V)+p('M22 39H42M22 46H36')]];
const knap=$('rumKnap'),rum=$('rum'),hylde=$('hylde'),tekst=$('rumT');
knap.textContent=tr('Handskerum').replace('skerum','ske\u00adrum');
const bevaeg=(e,f,v)=>rolig.matches?null:e.animate(f,v);
function sig(navn,l){tekst.innerHTML='';if(navn){const b=document.createElement('b');b.textContent=navn;tekst.append(b,' ')}tekst.append(l);bevaeg(tekst,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})}
function aabn(){
 if(tilstand!=='koerer')return;
 hylde.innerHTML='';TING.forEach(([navn,l,svg],n)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',tr(navn));b.setAttribute('aria-pressed','false');b.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${svg.replace('SNØFT',tr('SNØFT'))}</svg>`;
  b.style.cssText=`--l:${[2,17,32,46,59,74][n]}%;--b:${[3,27,5,30,3,20][n]}%;--r:${[-9,7,-6,-8,6,11][n]}deg;z-index:${n%2?0:1}`; // tingene ligger og roder, tre bagest og tre forrest
  b.vaelg=()=>{for(const q of hylde.children)q.setAttribute('aria-pressed',q===b);sig(tr(navn)+'.',tr(l))};
  hylde.append(b);});
 rum.hidden=false;rumAaben=true;knap.setAttribute('aria-expanded','true');$('tale').classList.remove('vis');sig('',tr('Tryk på en ting.'));
 bevaeg(rum,[{transform:'translateY(100%)'},{transform:'none'}],{duration:220,easing:'ease-out'});bevaeg($('laage'),[{transform:'rotateX(88deg)'},{transform:'rotateX(-8deg)',offset:.75},{transform:'none'}],{duration:420,delay:120,easing:'ease-out',fill:'backwards'});hylde.firstChild.focus({preventScroll:true})}
lukRum=()=>{if(!rumAaben)return;rumAaben=false;knap.setAttribute('aria-expanded','false');const a=bevaeg(rum,[{transform:'none'},{transform:'translateY(100%)'}],{duration:200,easing:'ease-in'}),faerdig=()=>{if(!rumAaben)rum.hidden=true};if(a)a.onfinish=faerdig;else faerdig();if(tilstand==='koerer')c.focus({preventScroll:true})};
// Tingene ligger oven i hinanden, så et tryk vælger den ting, hvis midte er nærmest
hylde.onclick=e=>{const a=e.target.closest('button');if(!a)return;let n=a,bedst=1/0;if(e.detail)for(const q of hylde.children){const k=q.getBoundingClientRect(),d=Math.hypot(e.clientX-k.x-k.width/2,e.clientY-k.y-k.height*.55);if(d<bedst){bedst=d;n=q}}n.vaelg()};
knap.onclick=()=>rumAaben?lukRum():aabn();$('rumLuk').onclick=()=>lukRum();
})();
