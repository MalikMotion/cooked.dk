/* Menuen øverst til højre på alle sider.
   Teksterne står i FUNKTIONER, FORSIDE og SKAB. Et punkt er [navn, joke, link].
   #test, #guide, #rute, #krammer og #chat åbner boksene på forsiden. */
(()=>{
const TITEL='Hvor gør det ondt?',HER='Du er her. Desværre.';
const FUNKTIONER=[
 ['Undskyldnings\u00adgeneratoren','Det var dommerens skyld.','undskyldning/'],
 ['Fornægtelses\u00adtesten','Du har ikke brug for den, vel?','#test'],
 ['Hold United oppe','Nogen skal jo gøre det.','spil/'],
 ['Flyv fra ansvaret','Holdet har øvet sig hele sæsonen.','flyv/'],
 ['Dengang-maskinen','Alt var bedre. Vi har tallene.','dengang/'],
 ['Overlevelses\u00adguiden','Virker også om mandagen.','#guide'],
 ['Find vej til næste sæson','Husk madpakke. Det er langt.','#rute'],
 ['Send en krammer','Point er desværre udsolgt.','#krammer'],
 ['Hybris\u00adbeviset','Gælder indtil næste kamp.','hybris/']];
const FORSIDE=[
 ['Forsiden','Tilbage til gerningsstedet.','#top'],
 ['Næste kamp','Så kan du nå at lave andre planer.','#kamp'],
 ['Stillingen','Læses bedst nedefra.','#stilling'],
 ['Kampen mod de 38 point','En graf med højdeskræk.','#pointgraf'],
 ['Bliver United mestre?','Prøv at trykke ja.','#mester'],
 ['Dage siden sidst','Tag en lommeregner med.','#numbers'],
 ['Live chat','Har du prøvet at slukke og tænde?','#chat']];
const SKAB=['Lukket for rengøring.','Stadig lukket.','Der er kun støv herinde.','Støvet vil gerne være alene.','Okay. Der står også en kop kaffe.'];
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
.mn-top .back{display:none}
.hero .mn-top{text-align:left;padding-right:calc(var(--gut) + 134px)}
.mn{position:fixed;inset:0 0 0 auto;margin:0;width:min(780px,100vw);max-width:none;height:100dvh;max-height:none;border:0;border-radius:0;padding:24px clamp(20px,4vw,40px) 32px;background:#fff;color:#1b0508;font:500 16px/1.3 Archivo,Arial,sans-serif;overflow-y:auto;overscroll-behavior:contain}
.mn::backdrop{background:rgba(27,5,8,.6)}
.mn-hoved{display:flex;justify-content:space-between;align-items:center;gap:16px}
.mn h2{margin:0;font-weight:900;font-stretch:118%;font-size:clamp(27px,5vw,42px);line-height:.95;letter-spacing:-.04em}
.mn .mn-luk{background:#1b0508;color:#fff;box-shadow:none}.mn .mn-luk:hover{background:#4a1118}
.mn-to{display:grid;grid-template-columns:1fr 1fr;gap:0 32px;margin-top:22px}
.mn h3{margin:0 0 6px;font-weight:850;font-size:16px;line-height:1.2;letter-spacing:0;color:#14663a}
.mn ul{list-style:none;margin:0;padding:0}
.mn li{border-top:2px solid #e6dfdf}
.mn li>*{display:block;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;text-decoration:none;padding:10px 0;cursor:pointer;transition:padding .15s,background .15s}
.mn li>:hover{background:#ffd21f;padding-inline:12px}
.mn li b{display:block;font-weight:850;font-size:19px;line-height:1.2}
.mn li span{display:block;margin-top:2px;color:#5b4a4c}
.mn li>:hover span{color:#1b0508}
.mn [aria-current] b{color:#d5121e}
.mn :focus-visible{outline:4px solid #1b0508;outline-offset:2px}
@media(max-width:640px){.mn-to{grid-template-columns:1fr;gap:26px}.mn-knap{padding:11px 15px;font-size:17px}}
@media(prefers-reduced-motion:no-preference){.mn[open]{animation:mn-ind .24s cubic-bezier(.2,.8,.3,1)}.mn[open]::backdrop{animation:mn-toning .24s}}
@keyframes mn-ind{from{transform:translateX(60px);opacity:0}}
@keyframes mn-toning{from{opacity:0}}
</style>`);

const knap=document.createElement('button');
knap.type='button';knap.className='mn-knap'+(forside?' mn-fast':'');knap.setAttribute('aria-haspopup','dialog');
knap.innerHTML='<i aria-hidden="true"></i>Menu';
top.classList.add('mn-top');(forside?document.body:top).append(knap);

const punkt=([navn,joke,link])=>{
 const url=new URL(link==='#top'?'./':link,rod),her=!forside&&url.pathname===location.pathname;
 return `<li><a href="${forside&&link[0]==='#'?link:url.href}"${her?' aria-current="page"':''}><b>${navn}</b><span>${her?HER:joke}</span></a></li>`};
const d=document.createElement('dialog');
d.className='mn';d.setAttribute('aria-labelledby','mnT');
d.innerHTML=`<div class="mn-hoved"><h2 id="mnT">${TITEL}</h2><button type="button" class="mn-knap mn-luk">Luk</button></div>
<div class="mn-to"><div><h3>Funktioner</h3><ul>${FUNKTIONER.map(punkt).join('')}</ul></div>
<div><h3>På forsiden</h3><ul>${FORSIDE.map(punkt).join('')}<li><button type="button" class="mn-skab"><b>Trofæskabet</b><span aria-live="polite">${SKAB[0]}</span></button></li></ul></div></div>`;
document.body.append(d);
const ro=matchMedia('(prefers-reduced-motion:reduce)');

knap.onclick=()=>{
 // Næste kamp er skjult, når der ikke er nogen kamp at vise
 d.querySelectorAll('a[href="#kamp"]').forEach(a=>a.parentNode.hidden=document.getElementById('kamp').hidden);
 d.showModal();d.scrollTop=0};
d.querySelector('.mn-luk').onclick=()=>d.close();
let nr=0;
d.addEventListener('click',e=>{
 if(e.target===d){const k=d.getBoundingClientRect();if(e.clientX<k.left)d.close();return}
 const skab=e.target.closest('.mn-skab');
 if(skab){const s=skab.querySelector('span');nr=(nr+1)%SKAB.length;s.textContent=SKAB[nr];
  if(!ro.matches){skab.animate([{transform:'none'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],{duration:220});s.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220})}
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
 if(BOKSE[id]||id==='chat'||FORSIDE.some(p=>p[2]==='#'+id))addEventListener('load',()=>{
  let roert=false;for(const n of ['wheel','touchstart','keydown','pointerdown'])addEventListener(n,()=>roert=true,{once:true,passive:true});
  gaaTil(id);if(!BOKSE[id]&&id!=='chat')[400,1200].forEach(t=>setTimeout(()=>roert||gaaTil(id),t));
 });
}
})();
