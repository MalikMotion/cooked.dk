/* Fornægtelsestesten på forsiden. Spørgsmål, svar og domme står her, så de er nemme at rette.
   Et svar er [tekst, point]: 0 = ser sandheden i øjnene, 3 = dyb fornægtelse. Procenten er pointene ud af det højest mulige.
   Nye spørgsmål kan bare tilføjes. {p} = Uniteds plads i tabellen lige nu. Intet bliver gemt eller sendt. */
const FTEST=tr([
 {q:'United er nummer {p}. Hvad ser du?',s:[['Et hold i krise.',0],['Et hold i proces.',1],['Et hold, der bare skal i gang.',2],['Champions League lige om hjørnet.',3]]},
 {q:'Hvornår vandt United sidst ligaen?',s:[['Det føles som i går.',2],['I 2013. Det er længe siden.',0],['Vi vinder den i år, så spørg igen til maj.',3],['Det er vist et par år siden.',1]]},
 {q:'United taber 0-3. Hvad siger du?',s:[['Dommeren ødelagde kampen.',2],['Det er en del af planen. Vi er i proces.',3],['Vi havde da bolden meget.',1],['Det var fortjent.',0]]},
 {q:'Hvor ender United til maj?',s:[['Midt i tabellen. Det er også pænt.',1],['Top 4. Det kan stadig nås.',2],['Nummer 17, hvis vi er heldige.',0],['Som mestre. Bare vent.',3]]}]);
// Den første dom, hvor procenten er høj nok, bliver brugt
const FDOM=tr([
 {fra:100,n:'Kronisk fornægtelse',t:'Tillykke. Du er klar til et job i Uniteds ledelse.'},
 {fra:67,n:'Svær fornægtelse',t:'Du har allerede bestilt tid til guldfesten. Vi lader dig sove lidt endnu.'},
 {fra:34,n:'Moderat fornægtelse',t:'Du kan sige "vi er i en genopbygningsfase" uden at blinke.'},
 {fra:1,n:'Let fornægtelse',t:'Du kender sandheden. Du kigger bare væk, når den spiller.'},
 {fra:0,n:'Ingen fornægtelse',t:'Du ser klart, og det gør ondt. Tag en krammer med på vejen.'}]);
let fSvar=[],fPlads=17;
// Bindet glider ned over øjnene, og munden bliver gladere, jo mere man fornægter. f går fra 0 til 1
const fAnsigt=f=>{const k=116+f*52,e=142-f*16;return'<svg class="ft-a" viewBox="0 0 200 200" aria-hidden="true"><clipPath id="ftK"><circle cx="100" cy="100" r="82"/></clipPath><circle cx="100" cy="100" r="82" fill="#ffd21f"/><path d="M76 78V94M124 78V94" stroke="#1b0508" stroke-width="11" stroke-linecap="round"/><path class="ft-m" style="d:path(\'M66 '+e+'Q100 '+k+' 134 '+e+'\')" d="M66 '+e+'Q100 '+k+' 134 '+e+'" fill="none" stroke="#1b0508" stroke-width="11" stroke-linecap="round"/><g clip-path="url(#ftK)"><path class="ft-b" style="transform:translateY('+(f*50-50)+'px)" fill="#d5121e" d="M0 68Q100 52 200 68V108Q100 94 0 108Z"/></g></svg>'};
const fSum=()=>fSvar.reduce((a,b)=>a+b,0)/(3*FTEST.length);
function fSaet(f){ // flytter bind og mund på det ansigt, der allerede står der, så det glider
 const n=document.createElement('div'),a=$('ftA');n.innerHTML=fAnsigt(f);
 if(!a.firstChild){a.innerHTML=n.innerHTML;return}
 const til=q=>n.querySelector(q);a.querySelector('.ft-b').style.transform=til('.ft-b').style.transform;const m=a.querySelector('.ft-m');m.setAttribute('d',til('.ft-m').getAttribute('d'));m.style.cssText=til('.ft-m').style.cssText}
function fStart(plads){if(plads)fPlads=plads;fSvar=[];
 $('modalContent').innerHTML='<div class="ft"><div id="ftA"></div><ol class="ft-p" aria-hidden="true">'+FTEST.map(()=>'<li></li>').join('')+'</ol></div><div id="ftI"></div>';fVis()}
function fVis(){
 const i=fSvar.length,q=FTEST[i],boks=$('ftI');document.querySelectorAll('.ft-p li').forEach((l,n)=>l.className=n<i?'ja':n===i?'nu':'');fSaet(fSum());
 if(!q)return fResultat();
 boks.innerHTML='<p class="ft-nr">'+tr('Spørgsmål {i} af {n}',{i:i+1,n:FTEST.length})+'</p><h4 id="ftQ" tabindex="-1">'+q.q.replace('{p}',fPlads)+'</h4><div class="ft-s" role="group" aria-labelledby="ftQ">'+q.s.map(s=>'<button type="button">'+s[0]+'</button>').join('')+'</div>'+(i?'<button type="button" class="ft-t">'+tr('Tilbage')+'</button>':'');
 boks.querySelectorAll('.ft-s button').forEach((b,n)=>b.onclick=()=>{if(fSvar.length!==i)return;b.classList.add('valgt');fSvar.push(q.s[n][1]);setTimeout(()=>{if($('ftI')===boks&&fSvar.length===i+1)fVis()},260)});
 const t=boks.querySelector('.ft-t');if(t)t.onclick=()=>{if(fSvar.length!==i)return;fSvar.pop();fVis()};
 if(i||boks.dataset.igen)$('ftQ').focus({preventScroll:true});boks.dataset.igen=1;$('modal').scrollTop=0}
function fResultat(){
 const p=Math.round(fSum()*100),d=FDOM.find(x=>p>=x.fra),boks=$('ftI');
 boks.innerHTML='<div class="ft-r" id="ftR" tabindex="-1"><p class="ft-tal" aria-hidden="true"><b>0</b> %</p><p class="sr">'+tr('Du er {p} % i fornægtelse.',{p})+'</p><div class="ft-m2" aria-hidden="true"><i></i></div><h4>'+d.n+'</h4><p>'+d.t+'</p></div><div class="acts"><button class="btn" type="button">'+tr('Send resultatet')+'</button><button class="btn alt" type="button">'+tr('Tag testen igen')+'</button></div>';
 const[send,igen]=boks.querySelectorAll('.acts button');igen.onclick=()=>fStart();
 send.onclick=()=>shareText(tr('Jeg er {p} % i fornægtelse om Manchester United. Dom: {n}. Hvad er du?',{p,n:d.n}),'#test');
 const tal=boks.querySelector('.ft-tal b'),soejle=boks.querySelector('.ft-m2 i'),ro=matchMedia('(prefers-reduced-motion:reduce)').matches,t0=performance.now();
 const trin=t=>{const k=ro?1:Math.min(1,Math.max(0,(t-t0)/900)),e=1-(1-k)**3;tal.textContent=Math.round(p*e);soejle.style.transform='scaleX('+p*e/100+')';if(k<1&&tal.isConnected)requestAnimationFrame(trin)};trin(t0);
 $('ftR').focus({preventScroll:true});$('modal').scrollTop=0}
