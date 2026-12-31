/* Menuen øverst til højre på alle sider.
   Teksterne står i PUNKTER og SKAB. Et punkt er [navn, link]. SKAB er det, der står, når man trykker på Trofæskabet.
   #test, #guide, #rute, #krammer og #chat åbner boksene på forsiden. */
(()=>{
const TITEL=tr('Hvor gør det ondt?');
const PUNKTER=tr([
 ['Forsiden','#top'],
 ['Er United cooked?','#afstemning'],
 ['Undskyldnings\u00adgeneratoren','undskyldning/'],
 ['Fornægtelses\u00adtesten','#test'],
 ['Hold United oppe','spil/'],
 ['Flyv fra ansvaret','flyv/'],
 ['Kør turen selv','koer/'],
 ['Dengang-maskinen','dengang/'],
 ['Kogebogen','kogebog/'],
 ['Overlevelses\u00adguiden','#guide'],
 ['Find vej til næste sæson','#rute'],
 ['Send en krammer','#krammer'],
 ['Hybris\u00adbeviset','hybris/'],
 ['Sidekort','sidekort/'],
 ['Støt siden','#stoet']]);
const SKAB=tr(['Trofæskabet','Lukket for rengøring.','Stadig lukket.','Der er kun støv herinde.','Støvet vil være alene.','Okay. Og en kop kaffe.']);
const STEDER=['top','kamp','stilling','pointgraf','afstemning','mester','numbers','stoet','chat']; // steder på forsiden, man kan linke til
const BOKSE={test:'denial',guide:'survival',rute:'route',krammer:'hug'};

const rod=new URL('..',document.currentScript.src),forside=location.pathname===rod.pathname||location.pathname===rod.pathname+'index.html';
const top=document.querySelector('.top');if(!top)return;
document.head.insertAdjacentHTML('beforeend',`<style>
.mn-knap{flex:none;display:flex;align-items:center;gap:10px;border:0;border-radius:12px;background:#fff;color:#1b0508;box-shadow:0 0 0 4px #1b0508;padding:12px 18px;font:850 18px/1.2 Archivo,Arial,sans-serif;cursor:pointer;transition:background .15s}
.mn-knap:hover{background:#ffd21f}
.mn-knap i{box-sizing:border-box;width:20px;height:17px;border-block:3px solid currentColor;position:relative}
.mn-knap i:after{content:"";position:absolute;inset:4px 0 auto;height:3px;background:currentColor;transition:transform .2s}
.mn-knap:hover i:after{transform:scaleX(.5)}
.mn-fast{position:fixed;z-index:19;top:16px;right:max(var(--gut),calc((100vw - 1240px)/2 + var(--gut)))}
.mn-hoejre{flex:none;display:flex;align-items:center;gap:14px}
.mn-sprog{display:flex;border-radius:12px;background:#1b0508;box-shadow:0 0 0 4px #1b0508;overflow:hidden}
.mn-flag{display:none;width:28px;height:20px;border-radius:3px;flex:none}
.mn-sprog [aria-current] .mn-flag{display:block}
.mn-sprog a{background:#fff;display:flex;gap:8px;align-items:center;justify-content:center;min-width:48px;padding:12px 10px;box-sizing:border-box;font:850 18px/1.2 Archivo,Arial,sans-serif;color:#1b0508;text-decoration:none;transition:background .15s}
.mn-sprog a:hover{background:#ffd21f}
.mn-sprog [aria-current],.mn-sprog [aria-current]:hover{background:#1b0508;color:#fff;cursor:default}
.mn-sprog a:focus-visible{outline:4px solid #d5121e;outline-offset:-4px}
.mn-top .back{display:none}
.hero .mn-top{text-align:left;padding-right:calc(var(--gut) + 288px)}
.mn{position:fixed;inset:0 0 0 auto;margin:0;width:min(420px,100vw);max-width:none;height:100dvh;max-height:none;border:0;border-radius:0;padding:20px clamp(20px,5vw,32px) 28px;background:#fff;color:#1b0508;font:850 21px/1.2 Archivo,Arial,sans-serif;overflow-y:auto;overscroll-behavior:contain}
.mn::backdrop{background:rgba(27,5,8,.6)}
.mn-hoved{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px}
.mn h2{margin:0;font-weight:750;font-stretch:100%;font-size:17px;line-height:1.2;letter-spacing:0;color:#5b4a4c;outline:0}
.mn-luk{flex:none;width:48px;height:48px;margin-right:-14px;border:0;background:none;color:inherit;cursor:pointer;padding:14px}
.mn-luk svg{display:block;width:20px;height:20px}
.mn ul{list-style:none;margin:0;padding:0}
.mn li>*{display:block;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none;padding:11px 0;cursor:pointer}
.mn [aria-current]{color:#d5121e}
@media(hover:hover){.mn li>:hover{color:#d5121e}}
.mn :focus-visible{outline:4px solid #1b0508;outline-offset:2px;border-radius:4px}
@media(max-width:640px){.mn-knap{padding:11px 15px;font-size:17px}.mn-hoejre{gap:12px}.mn-sprog a{padding:11px 9px;font-size:17px}.mn-sprog [aria-current],.mn-sprog a span{display:none}.mn-sprog a .mn-flag{display:block}.hero .mn-top{padding-right:calc(var(--gut) + 186px)}}
@media(max-width:360px){.hero .mn-top{font-size:15px}}
@media(prefers-reduced-motion:no-preference){.mn[open]{animation:mn-ind .24s cubic-bezier(.2,.8,.3,1)}.mn[open]::backdrop{animation:mn-toning .24s}}
@keyframes mn-ind{from{transform:translateX(60px);opacity:0}}
@keyframes mn-toning{from{opacity:0}}
</style>`);

const knap=document.createElement('button');
knap.type='button';knap.className='mn-knap';knap.setAttribute('aria-haspopup','dialog');
knap.innerHTML='<i aria-hidden="true"></i>Menu';
// Sprogvælgeren ved siden af menuknappen. Selve valget sker i sprog.js
const FLAG={
 da:'<svg class="mn-flag" viewBox="0 0 28 20" aria-hidden="true"><path fill="#d5121e" d="M0 0H28V20H0Z"/><path fill="#fff" d="M8 0H12V20H8ZM0 8H28V12H0Z"/></svg>',
 en:'<svg class="mn-flag" viewBox="0 0 28 20" aria-hidden="true"><path fill="#1d2f6f" d="M0 0H28V20H0Z"/><path stroke="#fff" stroke-width="4" d="M0 0 28 20M28 0 0 20"/><path stroke="#d5121e" stroke-width="1.6" d="M0 0 28 20M28 0 0 20"/><path fill="#fff" d="M10.5 0H17.5V20H10.5ZM0 6.5H28V13.5H0Z"/><path fill="#d5121e" d="M12 0H16V20H12ZM0 8H28V12H0Z"/></svg>'};
const vaelger=document.createElement('nav');vaelger.className='mn-sprog';vaelger.setAttribute('aria-label',ENGELSK?'Language':'Sprog');
for(const [kode,navn,kort] of [['da','Dansk','DA'],['en','English','EN']]){
 const a=document.createElement('a');a.hreflang=a.lang=kode;a.innerHTML=FLAG[ENGELSK?'en':'da']+'<span>'+kort+'</span>'; // flaget er altid det nuværende sprog
 a.setAttribute('aria-label',navn);
 if((kode==='en')===ENGELSK)a.setAttribute('aria-current','true');
 const adresse=()=>{const u=new URL(location.href);u.searchParams.set('lang',kode);return u.href};a.href=adresse();
 a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey){a.href=adresse();return}e.preventDefault();if(!a.hasAttribute('aria-current')){const ny=adresse();location.href=ny}};
 vaelger.append(a);
}
const hoejre=document.createElement('div');hoejre.className='mn-hoejre'+(forside?' mn-fast':'');hoejre.append(vaelger,knap);
top.classList.add('mn-top');(forside?document.body:top).append(hoejre);

const punkt=([navn,link])=>{
 const url=new URL(link==='#top'?'./':link,rod),her=!forside&&url.pathname===location.pathname&&!url.hash;
 return `<li><a href="${forside&&link[0]==='#'?link:url.href}"${her?' aria-current="page"':''}>${navn}</a></li>`};
const d=document.createElement('dialog');
d.className='mn';d.setAttribute('aria-labelledby','mnT');
d.innerHTML=`<div class="mn-hoved"><h2 id="mnT" tabindex="-1" autofocus>${TITEL}</h2><button type="button" class="mn-luk" aria-label="${tr('Luk')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2 18 18M18 2 2 18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></button></div>
<ul>${PUNKTER.map(punkt).join('')}<li><button type="button" class="mn-skab" aria-live="polite">${SKAB[0]}</button></li></ul>`;
document.body.append(d);
const ro=matchMedia('(prefers-reduced-motion:reduce)');

knap.onclick=()=>{d.showModal();d.scrollTop=0};
d.querySelector('.mn-luk').onclick=()=>d.close();
let nr=0;
d.addEventListener('click',e=>{
 if(e.target===d){const k=d.getBoundingClientRect();if(e.clientX<k.left)d.close();return}
 const skab=e.target.closest('.mn-skab');
 if(skab){nr=nr%(SKAB.length-1)+1;skab.textContent=SKAB[nr];
  if(!ro.matches)skab.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220});
  return}
 const a=e.target.closest('a');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const h=a.getAttribute('href');
 if(a.hasAttribute('aria-current')){e.preventDefault();d.close();return}
 if(h[0]==='#'){e.preventDefault();d.close();gaaTil(h.slice(1),true)}
});

function gaaTil(id,blidt){
 if(BOKSE[id])return openModal(BOKSE[id]);
 if(id==='chat'){document.querySelector('.tk')?.remove();document.documentElement.classList.remove('tk-aaben');const c=document.querySelector('.lc-aabn');if(c&&c.getAttribute('aria-expanded')!=='true')c.click();return}
 const el=document.getElementById(id);
 if(id!=='top'&&!el)return;
 const y=id==='top'?0:el.getBoundingClientRect().top+scrollY-(el.matches('section')?0:80);
 scrollTo({top:y,behavior:blidt&&!ro.matches?'smooth':'instant'});
}
// Link fra en underside, fx /#guide. Vent, til tallene er hentet, så siden ikke flytter sig bagefter.
if(forside&&location.hash.length>1){
 const id=location.hash.slice(1);
 if(BOKSE[id]||STEDER.includes(id))addEventListener('load',()=>{
  let roert=false;for(const n of ['wheel','touchstart','keydown','pointerdown'])addEventListener(n,()=>roert=true,{once:true,passive:true});
  gaaTil(id);if(!BOKSE[id]&&id!=='chat')[400,1200].forEach(t=>setTimeout(()=>roert||gaaTil(id),t));
 });
}
})();
