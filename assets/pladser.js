/* De tre pladser i /koer/: fører, forsæde (handskerum og radio) og bagsæde (spørgsmål til chaufføren).
   På de to sidste kører chaufføren selv. Sangene laves af scripts/radio/lav.py og hentes først, når man trykker på en kanal. */
/* ---------- Tegningen ---------- */
function rudeForan(b){x.moveTo(W*.17,H*.1);x.lineTo(W*.83,H*.1);x.quadraticCurveTo(W*.86,H*.1,W*.865,H*.13);x.lineTo(W*.92,b+H*.012);x.lineTo(W*.08,b+H*.012);x.lineTo(W*.135,H*.13);x.quadraticCurveTo(W*.14,H*.1,W*.17,H*.1);x.closePath()}
let svarTid=0,spurgt=0; // chaufføren kigger i bakspejlet, mens der bliver svaret
const streg=(l,f,b)=>{x.strokeStyle=f;x.lineWidth=b;x.lineCap=x.lineJoin='round';x.beginPath();l.forEach(q=>x.lineTo(q[0],q[1]));x.stroke()};
const arm=(a,b,c1,w)=>{streg([a,b,c1],'#1b0508',w+5);streg([a,b,c1],'#d5121e',w);x.fillStyle='#1b0508';x.beginPath();x.arc(c1[0],c1[1],w*.58+2.5,0,7);x.fill();x.fillStyle='#ffd21f';x.beginPath();x.arc(c1[0],c1[1],w*.58,0,7);x.fill()};
const kasse=(a,b,w,h,r,f)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill();x.strokeStyle='#1b0508';x.lineWidth=3.5;x.stroke()};
inde=(t,bund)=>{plads==='b'?bagsaede(t,bund):forsaede(t,bund)};
const ryst=t=>rolig.matches?0:Math.sin(t*7)*Math.min(1,v/15)*.9;
function forsaede(t,bund){ // rattet og chaufføren til højre
 const r=Math.min(H*.17,W*.2),X1=W-Math.min(r*.95,W*.1),y=bund+H*.1,hr=Math.min(H*.12,W*.15),hx=W-hr*.5,hy=bund-H*.2+ryst(t);
 x.fillStyle='#1b0508';x.beginPath();x.roundRect(hx-hr*.2,hy+hr*.2,hr*2,H,hr*.5);x.fill();x.fillStyle='#d5121e';x.beginPath();x.roundRect(hx-hr*.1,hy+hr*.95,hr*2,H,hr*.5);x.fill();
 x.save();x.translate(X1,y);x.rotate(-.18);x.scale(.5,1);x.lineWidth=r*.2;x.strokeStyle='#55555c';x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.rotate(rat);x.lineWidth=r*.15;x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.moveTo(0,0);x.lineTo(0,r);x.stroke();x.restore();
 const a=-2.5+rat*.5;arm([hx+hr*.3,hy+hr*1.7],[hx-hr*.5,hy+hr*2.3],[X1+Math.cos(a)*r*.5,y+Math.sin(a)*r],hr*.5);
 x.save();x.translate(hx,hy);x.fillStyle='#1b0508';x.beginPath();x.arc(0,0,hr+3,0,7);x.fill();x.fillStyle='#ffd21f';x.beginPath();x.arc(0,0,hr,0,7);x.fill();
 x.fillStyle='#1b0508';x.beginPath();x.arc(0,0,hr+2,3.5,6.4);x.fill();x.beginPath();x.roundRect(-hr*1.35,-hr*.46,hr*1.2,hr*.18,hr*.09);x.fill(); // kasketten
 x.strokeStyle='#1b0508';x.lineWidth=hr*.13;x.lineCap='round';x.beginPath();if(t%4.1<.13){x.moveTo(-hr*.72,-hr*.08);x.lineTo(-hr*.48,-hr*.08)}else{x.moveTo(-hr*.6,-hr*.2);x.lineTo(-hr*.6,hr*.06)}x.moveTo(-hr*.78,hr*.56);x.quadraticCurveTo(-hr*.5,hr*.3,-hr*.16,hr*.5);x.stroke();x.restore()}
function bagsaede(t,bund){
 // Kabinen med forrude og to sideruder
 x.beginPath();x.rect(0,0,W,H);rudeForan(bund);for(const s of[0,1]){const q=a=>s?W-a*W:a*W;x.moveTo(q(0),H*.17);x.lineTo(q(.085),H*.14);x.lineTo(q(.028),bund-H*.01);x.lineTo(q(0),bund);x.closePath()}
 x.fillStyle='#2b2024';x.fill('evenodd');x.strokeStyle='#1b0508';x.lineWidth=4;x.stroke();
 x.fillStyle='#1b0508';x.beginPath();x.moveTo(W*.05,H);x.lineTo(W*.07,bund+H*.03);x.quadraticCurveTo(W/2,bund-H*.02,W*.93,bund+H*.03);x.lineTo(W*.95,H);x.fill();
 // Chaufføren sidder til højre, som i England
 const u=Math.min(W*.4,H*.5),a=W/2+Math.min(W*.24,u*.85),b=W-a,hr=u*.25,hy=H*.53+ryst(t),r=u*.34,ry=bund+H*.07;
 x.strokeStyle='#55555c';x.lineWidth=r*.2;x.beginPath();x.arc(a,ry,r,0,7);x.stroke();
 const k=(s)=>{const g=(s<0?Math.PI+.25:-.25)+rat*.5;return[a+Math.cos(g)*r,ry+Math.sin(g)*r]};
 x.fillStyle='#1b0508';x.beginPath();x.roundRect(a-u*.5-3,H*.69-3,u+6,H,u*.2);x.fill();x.fillStyle='#d5121e';x.beginPath();x.roundRect(a-u*.5,H*.69,u,H,u*.2);x.fill();
 for(const s of[-1,1])arm([a+s*u*.42,H*.76],[a+s*u*.5,H*.7],k(s),u*.13);
 x.fillStyle='#1b0508';x.beginPath();x.arc(a,hy,hr+3,0,7);x.fill();x.fillStyle='#ffd21f';for(const s of[-1,1]){x.beginPath();x.arc(a+s*hr,hy+hr*.12,hr*.2,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=2.5;x.stroke()}x.beginPath();x.arc(a,hy,hr,0,7);x.fill();
 x.fillStyle='#1b0508';x.beginPath();x.arc(a,hy,hr+2,Math.PI-.12,.12);x.quadraticCurveTo(a,hy+hr*.3,a-hr,hy);x.fill();x.strokeStyle='#ffd21f';x.lineWidth=hr*.09;x.beginPath();x.arc(a,hy+hr*.02,hr*.32,Math.PI,0);x.stroke(); // kasketten bagfra
 for(const q of[b,a]){const ty=H*.69;streg([[q-u*.1,ty],[q-u*.1,ty-H*.05]],'#1b0508',6);streg([[q+u*.1,ty],[q+u*.1,ty-H*.05]],'#1b0508',6);kasse(q-u*.23,H*.585,u*.46,H*.085,u*.07,'#6b6b74');kasse(q-u*.4,ty,u*.8,H*.5,u*.12,'#55555c');kasse(q-u*.27,ty+H*.1,u*.54,H*.3,u*.05,'#6b6b74')}
 // Bakspejlet med chaufførens øjne
 const sw=Math.min(W*.44,230,H*.6),sh=sw*.27,sy=Math.max(6,H*.045),cy=sy+sh*.52;kasse(cx-sw/2-3,sy-3,sw+6,sh+6,11,'#1b0508');x.save();x.beginPath();x.roundRect(cx-sw/2,sy,sw,sh,9);x.clip();x.fillStyle='#ffd21f';x.fillRect(cx-sw/2,sy,sw,sh);
 const sur=Math.min(1,spurgt/8),ser=performance.now()<svarTid;for(const s of[-1,1]){const ex=cx+s*sw*.18;x.fillStyle='#fff';x.beginPath();x.ellipse(ex,cy+sh*.08,sh*.3,sh*(t%3.7<.13?.04:.25-.07*sur),0,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=2.5;x.stroke();if(t%3.7>=.13){x.fillStyle='#1b0508';x.beginPath();x.arc(ex+(ser?0:sh*.1),cy+sh*(ser?.1:-.01),sh*.11,0,7);x.fill()}streg([[ex-s*sh*.34,cy-sh*(.3-.14*sur)],[ex+s*sh*.34,cy-sh*(.3+.06*sur)]],'#1b0508',sh*.1)}x.restore()}
/* ---------- Bagsædet: det eneste, man kan, er at spørge ---------- */
const SPORG=[
 ['Er vi der snart?',tr(['Nej.','Nej. Du spurgte lige.','Nej. Der er {km} endnu.','Snart. Det siger vi også om mesterskabet.','Hvis du spørger igen, vender vi om.','Vi er tættere på nu. Det er mere, end holdet kan sige.','Nej. Prøv at tælle røde trøjer. Dem er der nok af.','Spørg igen i maj.'])],
 ['Hvornår er vi der?',tr(['Kl. {kl}. Medmindre vi møder modstand.','Om {tid}. Plus tillægstid.','Kl. {kl}. Det er det eneste, vi når til tiden.','Når vi kommer frem. Det er en proces.','Om {tid}. Du kan nå at sove til anden halvleg.'])],
 ['Hvor er vi?',tr(['På {vej}. Der er {km} tilbage.','Mellem Old Trafford og {by}. Altså på vej ned.','På {vej}. Det er i det mindste fremad.','Spørg GPS\'en. Den siger "vend om".'])],
 ['Kan vi vende om?',tr(['Nej. Træneren siger, det er planen.','Det skulle vi have gjort for ti år siden.','Nej. Vi kører endelig fremad.','Vi vender om, når vi har vundet. Så nej.'])]];
{let sidste=[];const bk=$('sporg');
 SPORG.forEach(([q,l],n)=>{const b=document.createElement('button');b.type='button';b.textContent=tr(q);let bunke=[];b.onclick=()=>{if(tilstand!=='koerer')return;spurgt++;
  if(!bunke.length){bunke=l.map((_,i)=>i).sort(()=>Math.random()-.5);if(sidste[n]===undefined)bunke=[0,...bunke.filter(i=>i)];else if(bunke[0]===sidste[n])bunke.push(bunke.shift())}
  let i=sidste[n]=bunke.shift();const navn=vej(m)[3],tid=tidTekst(Math.max(1,Math.round(rest()/60))).replace(/\.$/,'');
  if(!navn&&l[i].includes('{vej}'))i=1; // vejen har intet navn
  const s=spurgt%10===0?tr('Det var spørgsmål nummer {n}. Jeg tæller.',{n:spurgt}):l[i].replace('{km}',$('igen').textContent).replace('{kl}',kl(Date.now()+rest()*1000)).replace('{tid}',tid).replace('{vej}',navn).replace('{by}',by.navn);
  sig(s,5);svarTid=performance.now()+5000;if(!rolig.matches)$('tale').animate([{transform:'translateX(-50%) scale(.85)'},{transform:'translateX(-50%) scale(1)'}],{duration:220,easing:'cubic-bezier(.3,1.5,.5,1)'})};bk.append(b)})}
/* ---------- Skift plads ---------- */
const NAVNE={f:'Udsigten fra førersædet. Styr med piletasterne eller knapperne.',p:'Udsigten fra forsædet. Chaufføren kører.',b:'Udsigten fra bagsædet. Chaufføren kører.'};
function saetPlads(p){if(p===plads)return;lukRum();lukRadio();plads=p;taster.v=taster.h=false;$('ramme').dataset.plads=p;$('tale').classList.remove('vis');for(const b of $('saeder').children)b.setAttribute('aria-pressed',b.dataset.p===p);c.setAttribute('aria-label',tr(NAVNE[p]));maal();tegn(performance.now()/1000);if(!rolig.matches)c.animate([{opacity:0,transform:`scale(${p==='b'?1.12:.94})`},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});chip()}
for(const b of $('saeder').children)b.onclick=()=>saetPlads(b.dataset.p);
/* ---------- Radioen ---------- */
const KANALER=[['87.6','Nedtur FM','Sørgemarch','Chopin. Spilles ved hvert mål imod.','soergemarch'],['91.3','Regn FM','Måneskinssonaten','Beethoven. Til aftenkampe, der trækker ud.','maaneskin'],['95.8','Radio Frit Fald','Præludium i e-mol','Chopin. Akkorderne falder hele vejen. Ligesom os.','praeludium'],['99.9','Radio Dengang','Skuld gammel venskab','Til minde om de gode gamle dage.','nytaar'],['103.8','Bænk FM','Bænkebluesen','Skrevet på bænken. Fremført fra bænken.','baenk']];
const rEl=$('radio'),rKnap=$('radioKnap');let kanal=-1,afsp=null;const frek=f=>ENGELSK?f:f.replace('.',',');
function skaerm(){const k=KANALER[kanal];$('rFrek').textContent=k?frek(k[0]):'--,-'.replace(',',ENGELSK?'.':',');$('rNavn').textContent=k?tr(k[1]):tr('Slukket');$('rSang').textContent=k?tr(k[2])+'. '+tr(k[3]):tr('Vælg en kanal. De spiller alle sammen noget trist.');
 [...$('rKan').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===kanal));$('rSluk').disabled=!k;rEl.classList.toggle('on',!!k);rKnap.classList.toggle('on',!!k);rKnap.lastChild.textContent=k?frek(k[0]):'Radio';chip()}
function chip(){$('sluk').hidden=!(kanal>=0&&plads!=='p')}
function spil(i){kanal=i;if(!afsp){afsp=new Audio();afsp.loop=true}afsp.src='../assets/radio/'+KANALER[i][4]+'.mp3';const a=i;afsp.play().catch(e=>{if(e.name!=='AbortError'&&kanal===a){sluk();toast(tr('Radioen kunne ikke spille. Prøv igen.'))}});skaerm();if(!rolig.matches)$('rSang').animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})}
function sluk(){kanal=-1;afsp?.pause();skaerm()}
lyd=til=>{if(!afsp||kanal<0)return;til?afsp.play().catch(()=>{}):afsp.pause()};
KANALER.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.setAttribute('aria-label',frek(k[0])+' '+tr(k[1]));b.onclick=()=>spil(i);$('rKan').append(b)});
$('rSluk').onclick=$('sluk').onclick=sluk;
rKnap.onclick=()=>{if(tilstand!=='koerer')return;lukRum();radioAaben=true;rEl.hidden=false;rKnap.setAttribute('aria-expanded','true');$('tale').classList.remove('vis');if(!rolig.matches)rEl.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:240,easing:'ease-out'});$('rKan').children[Math.max(0,kanal)].focus({preventScroll:true})};
lukRadio=()=>{if(!radioAaben)return;radioAaben=false;rKnap.setAttribute('aria-expanded','false');const f=()=>{if(!radioAaben)rEl.hidden=true};if(rolig.matches)f();else rEl.animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:200,easing:'ease-in'}).onfinish=f;if(tilstand==='koerer')c.focus({preventScroll:true})};
$('rLuk').onclick=()=>lukRadio();skaerm();
