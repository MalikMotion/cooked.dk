/* Kampdag: forsiden skifter udseende på dage, hvor United spiller i Premier League.
   Den følger kun uret og kender ikke målene. Når resultatet er hentet, skifter den til "efter".
   Kaldes hvert sekund fra tik() i index.html. Prøv den på en anden dag med cooked.dk/?kampdag=foer
   (foer, lige, under, pause, venter, efter). {m} = modstander. */
(()=>{
// To linjer i den store overskrift
const TITLER={foer:['Match day.','Stay calm.'],lige:['Too late','to hide.'],under:["Don't",'look now.'],pause:['Half time.','Breathe.'],venter:['Is it','over yet?'],
 sejr:['They won.','Sorry.'],uafgjort:['One point.','Hooray.'],nederlag:['Exactly','as planned.']};
// Overskriften ved nedtællingen
const RUBRIK=tr({foer:'Kampdag. Nedtur om',lige:'Sidste chance for at flygte',under:'Det sker lige nu.',pause:'Der er nok pause nu.',venter:'Vi venter på dommen.'});
// Kommentarer. Der kommer en ny hvert 12. sekund
const KOMMENTARER=tr({
 foer:['Din United-ven har allerede trøjen på.','I dag er dagen. Det var den også sidst.','United har ikke lukket et eneste mål ind i dag. Endnu.','Lige nu er alt muligt. Det går over.','{m} har set tabellen. De glæder sig.','Skriv "held og lykke" til din United-ven. Det irriterer mest.'],
 lige:['Holdet varmer op. Håbet gør også.','Der er stadig tid til en gåtur. En lang en.','Find tæppet frem. Det skal bruges til at gemme sig under.','{m} er klar. Det er mere, end man kan sige om os andre.','Nogen siger "i dag vender det". Lad dem.'],
 under:['Din United-ven går rundt i stuen lige nu.','Der bliver råbt ad et fjernsyn et sted i Danmark.','Nogen har lige sagt: "Vi er faktisk godt med."','Træneren peger på noget. Ingen ved hvad.','Et indkast. Stemningen stiger.','En ekspert siger, at de skal ville det mere.','Bolden er rund. Det er ikke altid nok.','Der er stadig tid. Det er det, der er problemet.','Hold øje med din United-vens puls.','Skriv ikke til din United-ven nu. Vent til bagefter.'],
 pause:['Sæt vand over. Det hjælper ikke, men det er noget at lave.','Træneren leder efter de rigtige ord. Det kan tage hele pausen.','Femten minutter uden modgang. Nyd dem.','Eksperterne tegner pile på en skærm. Ingen af dem peger opad.'],
 venter:['Resultatet er på vej. Øv ansigtet imens.','Vi tæller efter en ekstra gang.','Din United-ven svarer ikke. Det kan betyde alt.','Resultatet kommer her, så snart vi har det.']
});
// Kampdagens program: minutter fra kampstart, og hvad der sker. Alle tider undtagen kampstart er cirka
const PROGRAM=tr([[-180,'Håbet vågner.'],[-75,'Holdet bliver offentliggjort. Håbet sætter sig ned.'],[0,'Kampen går i gang. Skru ned for lyden.'],[47,'Pause. Drik et glas vand.'],[62,'Anden halvleg. Samme bekymringer.'],[112,'Slut. Find en undskyldning.']]);
// Sedlen på tøjsnoren, mens der spilles. Tøjet er jo i brug. Der kommer en ny hvert sjette minut
const SEDLER=tr([
 'Tøjet er i brug. Det bliver hængt til tørre senere.',
 'Lånt ud til kampen. Vi forventer det beskidt retur.',
 'Trøjen er på banen. Spillerne er på vej.',
 'Kommer tilbage efter kampen. Måske uden point.',
 'Vaskes ved 40 grader. Skammen går ikke af.',
 'Alt tøjet er til kamp. Målmanden glemte handskerne.',
 'Snoren er tom. Det er pokalskabet også.',
 'Hold snoren fri. Der bliver brug for mange lommetørklæder.']);
const FORBEHOLD=tr('Vi følger uret, ikke målene. Resultatet kommer her bagefter.');

const MIN=6e4,TZ=TIDSZONE,$=id=>document.getElementById(id);
const dag=t=>new Date(t).toLocaleDateString(SPROGKODE,TZ),kl=t=>new Date(t).toLocaleTimeString(SPROGKODE,{hour:'2-digit',minute:'2-digit',...TZ});
document.head.insertAdjacentHTML('beforeend',`<style>
.kampdag .hero{background:var(--yellow)}
.kampdag .hero svg [fill="#ffd21f"]{fill:#fff}
.kd-baand{display:none}
.kampdag .kd-baand{display:block;position:relative;z-index:2;width:104%;margin:0 -2%;transform:rotate(-1.2deg);background:var(--ink);color:var(--yellow);overflow:hidden;white-space:nowrap;font-weight:900;font-stretch:118%;font-size:clamp(18px,2vw,24px);line-height:1;padding-block:14px}
.kd-baand div{display:inline-flex}
.kd-baand span{padding-right:2.2em}
@media(prefers-reduced-motion:no-preference){.kd-baand div{animation:kdrul 38s linear infinite}@keyframes kdrul{to{transform:translateX(-50%)}}}
.kampdag .hero .copy{padding-top:36px}
@media(max-width:430px){.kampdag .hero h1{font-size:min(11.7vw,46px)}}
.kd-program{background:var(--yellow);color:var(--ink);border-radius:20px;padding:clamp(22px,3vw,34px)}
.kd-program h3{margin:0 0 12px;font-weight:900;font-stretch:112%;font-size:clamp(23px,2.3vw,29px);line-height:1.05;letter-spacing:-.025em}
.kd-program ol{list-style:none;margin:0;padding:0}
.kd-program li{display:grid;grid-template-columns:5.1em 1fr;gap:10px;padding:9px 12px;margin-inline:-12px;border-radius:10px;font-weight:750;line-height:1.3}
.kd-program li.gjort{opacity:.62}
.kd-program li.nu{background:var(--ink);color:#fff}
.kd-program p{margin:14px 0 0;font-size:16px}
/* Tøjsnoren er tom under kampen. Kun sedlen hænger der */
.kd-seddel{display:none}
.kd-spiller .wash svg>.sw,.kd-spiller .wash svg>rect{display:none}
.kd-spiller .wash svg>.kd-seddel{display:block;transform-origin:850px 30px}
.kd-seddel text{font-weight:900;font-stretch:112%;letter-spacing:-.02em;text-anchor:middle}
.kampdag .naar{min-height:3em;text-wrap:balance}
.kampdag .naar.stor{font-weight:750;font-size:clamp(20px,2vw,25px);line-height:1.3;min-height:3.9em;margin-top:14px}
</style>`);
const baand=document.createElement('div');baand.className='kd-baand';baand.setAttribute('aria-hidden','true');
document.querySelector('.hero .copy').before(baand);
const snor=document.querySelector('.wash svg');
snor.insertAdjacentHTML('beforeend','<g class="sw kd-seddel"><g transform="rotate(-2 850 30)"><path fill="#fff" d="M596 26H1104V262L1062 304H596Z"/><path fill="#d9cfcf" d="M1104 262H1062V304Z"/><g fill="#1b0508"></g><rect x="640" y="4" width="16" height="50" rx="5" fill="#d5121e"/><rect x="1044" y="4" width="16" height="50" rx="5" fill="#d5121e"/></g></g>');
const seddel=snor.querySelector('.kd-seddel g g');let paaSeddel='';
// Teksten bliver mindre, til den kan være på papiret. Hver sætning får sin egen linje, og ord står helst ikke alene
function skrivSeddel(t){
 if(t===paaSeddel)return;paaSeddel=t;
 const maal=document.createElementNS('http://www.w3.org/2000/svg','text');let st=62,l,alene;
 do{st-=2;maal.setAttribute('font-size',st);seddel.replaceChildren(maal);l=[];alene=false;
  for(const s of t.split(/(?<=\.) /)){let n='',ord=s.split(' ');
   for(const o of ord){const p=(n+' '+o).trim();maal.textContent=p;if(maal.getComputedTextLength()<=440)n=p;else{l.push(n);n=o}}
   l.push(n);alene||=ord.length>1&&!n.includes(' ')}
 }while(st>36&&(alene||l.length*st*1.12>205));
 seddel.replaceChildren(...l.map((x,i)=>{const e=maal.cloneNode();e.textContent=x;e.setAttribute('x',850);e.setAttribute('y',170-l.length*st*1.12/2+st*.88+i*st*1.12);return e}));
}
// I brede, lave vinduer er der kun lidt plads under snoren. Så bliver sedlen mindre
new ResizeObserver(()=>{const k=Math.max(.5,Math.min(1,(snor.clientHeight*Math.min(1700/snor.clientWidth,420/snor.clientHeight)-58)/285));seddel.parentNode.setAttribute('transform','translate(850 30) scale('+k.toFixed(3)+') rotate(-2) translate(-850 -30)')}).observe(snor.parentNode);
document.fonts?.ready.then(()=>{const t=paaSeddel;paaSeddel='';if(t)skrivSeddel(t)});
const program=document.createElement('div');program.className='kd-program';program.hidden=true;$('dom').after(program);

const proeve=new URLSearchParams(location.search).get('kampdag');let skub=null;
// Tiden, som siden regner med. Ved prøvevisning flyttes uret til det valgte sted på kampdagen
window.kampdagTid=kampe=>{
 if(!proeve)return Date.now();
 if(skub===null){const n=kampe.naeste[0],s=kampe.seneste,m={foer:-200,lige:-30,under:20,pause:52,venter:140}[proeve];
  const maal=proeve==='efter'&&s?Date.parse(s.start)+150*MIN:n&&m!==undefined?Date.parse(n.start)+m*MIN:0;
  skub=maal?maal-Date.now():0}
 return Date.now()+skub;
};
let sidst='',baandTekst='';
const saet=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
// k = næste kamp, s = seneste spillede. Giver tekster til nedtællingen tilbage, eller null når det ikke er kampdag
window.kampdag=(k,s,nu)=>{
 let fase=null,kamp=null;
 if(k&&k.fast){const m=(nu-Date.parse(k.start))/MIN;
  if(dag(k.start)===dag(nu)||m>0&&m<300){kamp=k;fase=m<-60?'foer':m<0?'lige':m<47?'under':m<62?'pause':m<112?'under':'venter'}}
 if(!fase&&s&&nu>=Date.parse(s.start)&&(dag(s.start)===dag(nu)||nu-Date.parse(s.start)<300*MIN)){kamp=s;fase=s.for>s.imod?'sejr':s.for<s.imod?'nederlag':'uafgjort'}
 document.documentElement.classList.toggle('kampdag',!!fase);
 const spiller=fase==='under'||fase==='pause';document.documentElement.classList.toggle('kd-spiller',spiller);
 if(spiller)skrivSeddel(SEDLER[Math.floor(nu/(6*MIN))%SEDLER.length]);
 if(!fase){if(sidst){sidst='';program.hidden=true;$('naar').classList.remove('stor');$('dom').hidden=!s;hentStilling()}return null}
 const faerdig=!RUBRIK[fase],hold=kamp.hjemme?['Man. United',kamp.modstander]:[kamp.modstander,'Man. United'],start=Date.parse(kamp.start);
 saet('t1',TITLER[fase][0]);saet('t2',TITLER[fase][1]);
 const maal=kamp.hjemme?[kamp.for,kamp.imod]:[kamp.imod,kamp.for];
 saet('under',faerdig?hold[0]+' '+maal.join('-')+' '+hold[1]:hold.join(' – ')+(ENGELSK?', ':', kl.\u00a0')+kl(start));
 const ord=[tr(proeve?'Prøvevisning':'Kampdag'),$('under').textContent,tr(faerdig?'Slut':'Træk vejret'),tr('Hold afstand til United-fans')];
 if(ord.join()!==baandTekst){baandTekst=ord.join();const d=document.createElement('div');for(let i=0;i<8;i++)for(const o of ord){const e=document.createElement('span');e.textContent=o;d.append(e)}baand.replaceChildren(d)}
 $('dom').hidden=!faerdig;program.hidden=faerdig;
 if(!faerdig){
  const min=(nu-start)/MIN;let her=-1;PROGRAM.forEach((p,i)=>{if(min>=p[0])her=i});
  const n=kamp.start+her;
  if(program.dataset.n!==n){program.dataset.n=n;
   program.innerHTML='<h3>'+tr('Kampdagens program')+'</h3><ol></ol><p></p>';program.lastChild.textContent=FORBEHOLD;
   PROGRAM.forEach(([m,t],i)=>{const li=document.createElement('li');if(i<her)li.className='gjort';if(i===her){li.className='nu';li.setAttribute('aria-current','step')}
    for(const v of [(ENGELSK?(m?'c. ':''):m?'Ca. ':'Kl. ')+kl(m?Math.floor((start+m*MIN)/(5*MIN))*5*MIN:start),t]){const e=document.createElement('span');e.textContent=v;li.append(e)}program.children[1].append(li)})}
 }
 sidst=fase;
 $('naar').classList.toggle('stor',!faerdig);
 if(faerdig)return null;
 const l=KOMMENTARER[fase];
 return {kampT:RUBRIK[fase],naar:l[Math.floor(nu/12e3)%l.length].replace('{m}',kamp.modstander)};
};
})();
