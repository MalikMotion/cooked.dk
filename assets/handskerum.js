/* Handskerummet i /koer/. Hver gang det åbnes, ligger der fire nye ting. Alle ting kommer, før nogen kommer igen.
   Bilen holder sig selv på vejen imens (rumAaben i koer.js). Intet bliver gemt. */
(()=>{
const R='#d5121e',G='#ffd21f',K='#1b0508',V='#fff',B='#8a8f86',M='#46b262',S='#1d5fa8',T='#e9b872';
const p=(d,f='none',s=K,w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,o=(a,b,r,f,w=3)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${w}"/>`,t=(a,b,s,q,f=K)=>`<text x="${a}" y="${b}" font-size="${s}" font-weight="900" text-anchor="middle" fill="${f}">${q}</text>`;
const TING=[ // [navn, tekst, tegning i 64 x 64]
 ['Tudekiks','Pakken er næsten tom. Sæsonen er ikke.',o(32,32,22,T)+o(24,27,2.5,K,0)+o(40,27,2.5,K,0)+p('M24 43q8-8 16 0')+p('M42 33q5 7 0 9q-5-2 0-9',S,S,1)],
 ['Lommetørklæder','Til at græde i. Der går en pakke pr. halvleg.',p('M20 30Q16 14 28 16Q32 6 38 15Q50 12 45 30Z',V)+p('M9 29H55V54H9Z',S)+p('M22 30q10 7 20 0',V)+t(32,48.5,11.5,'SNØFT',V)],
 ['Notesbog med undskyldninger','Skrevet helt fuld. Det er bind 7.',p('M14 8H50V56H14Z',R)+p('M21 8V56')+p('M28 18H43V29H28Z',V)+t(35.5,28,11,'7')+p('M9 18H18M9 32H18M9 46H18')],
 ['Redningsvest','Til når vi går ned.',p('M17 8Q20 22 32 24Q44 22 47 8L55 16V56H9V16Z',G)+p('M32 24V56M9 34H55M9 45H55')+p('M27 31H37V37H27ZM27 42H37V48H27Z',V)],
 ['Lommeregner','Den siger, at det stadig er muligt. Batteriet er fladt.',p('M14 6H50V58H14Z',B)+p('M20 12H44V24H20Z','#cfe8c9')+t(32,22.5,11,'38?')+[22,32,42].map(a=>[33,42,51].map(b=>o(a,b,3,a===42?R:V,2)).join('')).join('')],
 ['Kompas','Nålen peger altid mod Championship.',o(32,34,22,V)+o(32,8,4,G)+p('M32 34L25 30L32 50L39 30Z',R)+p('M25 30L32 18L39 30Z',B)+o(32,31,2,K,0)],
 ['Kort over Championship','Vejen er allerede tegnet ind.',p('M8 16L24 10L40 16L56 10V48L40 54L24 48L8 54Z','#a6e0a9')+p('M24 10V48M40 16V54')+p('M14 44Q22 24 32 34T47 24','none',R,3.5)+p('M44 20L51 28M51 20L44 28','none',R,3.5)],
 ['Pokal','Den er fra dengang. Støvet er originalt.',p('M18 12H8Q8 28 21 30M46 12H56Q56 28 43 30')+p('M17 8H47Q47 36 32 38Q17 36 17 8Z',G)+p('M32 38V48M20 56H44V48H20Z',B)+p('M17 9L34 22M17 20L30 9M17 15Q24 16 24 9','none',V,1.5)],
 ['Hvidt flag','Ligger øverst, så det er let at få fat i.',p('M14 6V58')+p('M14 10Q25 4 34 10T54 10V36Q44 42 34 36T14 36Z',V)],
 ['Målmandshandsker','De passer perfekt i et handskerum. Helt ubrugte.',p('M12 56V38L6 28Q8 22 14 28V14Q17 8 20 14V10Q24 5 27 11V15Q32 11 33 18V40L30 56Z',M)+p('M36 56L35 42V30Q37 24 41 27Q44 22 47 27Q51 24 53 30V38L59 34Q62 40 54 48V56Z',R)+p('M12 47H31M36 49H54')],
 ['Kikkert','Til at se toppen af tabellen.',p('M14 14H26V26H38V14H50L57 42H7Z',B)+o(18,44,12,K)+o(46,44,12,K)+o(18,44,6,'#a6c8e0',0)+o(46,44,6,'#a6c8e0',0)],
 ['Plaster','Til forsvaret. Der skal bruges flere.',`<g transform="rotate(-35 32 32)">${p('M12 22H52Q60 32 52 42H12Q4 32 12 22Z',T)+p('M23 22H41V42H23Z',V)+[28,36].map(a=>[28,36].map(b=>o(a,b,1.5,K,0)).join('')).join('')}</g>`],
 ['Dommerfløjte','Nogen leder stadig efter den.',p('M28 20H58V32H43A17 17 0 1 1 28 20Z',R)+o(26,38,7,K)+p('M40 20V13H48V20',B)+p('M8 14L13 19M18 8L20 14M4 24L9 26')],
 ['Reservepoint','Må kun bruges i nødstilfælde.',p('M18 14Q10 20 10 28V52Q10 58 16 58H48Q54 58 54 52V28Q54 20 46 14Z','#d7ecf5')+p('M16 6H48V14H16Z',R)+t(32,49,30,'1')],
 ['Parkeringsbøde','For at parkere bussen foran målet.',p('M14 6H50V58L44 53L38 58L32 53L26 58L20 53L14 58Z',G)+o(32,21,10,S)+t(32,27,16,'P',V)+p('M22 39H42M22 46H36')],
 ['Sovemaske','Til anden halvleg.',p('M12 24Q2 30 10 36M52 24Q62 30 54 36')+p('M10 22Q32 14 54 22Q58 46 42 46Q34 46 32 37Q30 46 22 46Q6 46 10 22Z',S)+p('M17 31q5 5 10 0M37 31q5 5 10 0','none',V)+t(50,14,13,'Z')]];
const knap=$('rumKnap'),rum=$('rum'),hylde=$('hylde'),tekst=$('rumT');let bunke=[],tidl=[];
knap.textContent=tr('Handskerum').replace('skerum','ske\u00adrum');
const bevaeg=(e,f,v)=>rolig.matches?null:e.animate(f,v);
function sig(navn,l){tekst.innerHTML='';if(navn){const b=document.createElement('b');b.textContent=navn;tekst.append(b,' ')}tekst.append(l);bevaeg(tekst,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'})}
function aabn(){
 if(tilstand!=='koerer')return;
 if(bunke.length<4)bunke=TING.map((_,i)=>i).filter(i=>!tidl.includes(i)).sort(()=>Math.random()-.5);
 tidl=bunke.splice(0,4);if(!bunke.length)bunke=[];
 hylde.innerHTML='';const skub=(a,b)=>a+Math.random()*(b-a);tidl.forEach((i,n)=>{const[navn,l,svg]=TING[i],b=document.createElement('button');b.type='button';b.setAttribute('aria-label',tr(navn));b.setAttribute('aria-pressed','false');b.innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true">${svg.replace('SNØFT',tr('SNØFT'))}</svg>`;
  b.style.cssText=`--l:${[2,25,49,71][n]+skub(-2,2)}%;--b:${n%2?skub(13,19):skub(3,7)}%;--r:${skub(7,20)*(Math.random()<.5?-1:1)}deg;z-index:${n%2?0:1}`; // tingene ligger og roder, to bagest og to forrest
  b.onclick=()=>{for(const q of hylde.children)q.setAttribute('aria-pressed',q===b);sig(tr(navn)+'.',tr(l))};
  hylde.append(b);bevaeg(b,[{transform:'translateY(-14px) rotate(8deg)'},{transform:'translateY(3px) rotate(-3deg)'},{transform:'none'}],{duration:380,delay:120+n*50,easing:'ease-out',fill:'backwards'})});
 rum.hidden=false;rumAaben=true;knap.setAttribute('aria-expanded','true');$('tale').classList.remove('vis');sig('',tr('Tryk på en ting.'));
 bevaeg(rum,[{transform:'translateY(100%)'},{transform:'none'}],{duration:220,easing:'ease-out'});bevaeg($('laage'),[{transform:'rotateX(88deg)'},{transform:'rotateX(-8deg)',offset:.75},{transform:'none'}],{duration:420,delay:120,easing:'ease-out',fill:'backwards'});hylde.firstChild.focus({preventScroll:true})}
lukRum=()=>{if(!rumAaben)return;rumAaben=false;knap.setAttribute('aria-expanded','false');const a=bevaeg(rum,[{transform:'none'},{transform:'translateY(100%)'}],{duration:200,easing:'ease-in'}),faerdig=()=>{if(!rumAaben)rum.hidden=true};if(a)a.onfinish=faerdig;else faerdig();if(tilstand==='koerer')c.focus({preventScroll:true})};
knap.onclick=()=>rumAaben?lukRum():aabn();$('rumLuk').onclick=()=>lukRum();
})();
