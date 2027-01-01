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
function forsaede(t,bund){ // rattet til højre og kun førerens arme og hænder. Tobias vil ikke have resten af chaufføren med her
 const r=Math.min(H*.17,W*.2),X1=W-Math.min(r*.95,W*.13),y=bund+H*.1,ry=ryst(t)*2,w=r*.3;
 const p=a=>{const u=Math.cos(a)*r*.5,o=Math.sin(a)*r;return[X1+u*Math.cos(.18)+o*Math.sin(.18),y-u*Math.sin(.18)+o*Math.cos(.18)]}; // et sted på ratkransen
 const d=klem(rat*.55,-.6,.6),fj=p(-.75+d),na=p(Math.PI+.12+d);
 const aerme=(a,b,e,s)=>{x.lineCap='round';x.lineJoin='round';const vej=()=>{x.beginPath();x.moveTo(...a);x.quadraticCurveTo(b[0],b[1],e[0],e[1]);x.stroke()};x.strokeStyle='#1b0508';x.lineWidth=s+6;vej();x.strokeStyle='#d5121e';x.lineWidth=s;vej()};
 const haand=(e,fra,s)=>{const g=Math.atan2(e[1]-fra[1],e[0]-fra[0]);x.save();x.translate(...e);x.rotate(g);x.fillStyle='#fff';x.strokeStyle='#1b0508';x.lineWidth=3;x.beginPath();x.roundRect(-s*1.5,-s*.66,s*.5,s*1.32,s*.14);x.fill();x.stroke(); // manchetten
  x.fillStyle='#ffd21f';x.beginPath();x.roundRect(-s*1.05,-s*.56,s*1.35,s*1.12,s*.45);x.fill();x.stroke();x.beginPath();x.roundRect(-s*.12,-s*.62,s*.66,s*1.24,s*.28);x.fill();x.stroke();x.lineWidth=2;x.beginPath();for(const i of[-.31,0,.31]){x.moveTo(-s*.02,i*s);x.lineTo(s*.5,i*s)}x.stroke();x.restore()};
 // Den fjerne arm ligger bag rattet, den nære foran
 const f0=[W+w*2,y+r*.25+ry],f1=[W+w*.4,y-r*.1+ry],n0=[W+w*1.6,y+r*1.05+ry],n1=[X1+r*.1,y+r*.95+ry],ind=(e,b,s)=>{const q=Math.hypot(e[0]-b[0],e[1]-b[1])||1;return[e[0]-(e[0]-b[0])/q*s,e[1]-(e[1]-b[1])/q*s]};
 aerme(f0,f1,ind(fj,f1,w*1.1),w*.95);
 x.save();x.translate(X1,y);x.rotate(-.18);x.scale(.5,1);x.lineWidth=r*.2;x.strokeStyle='#55555c';x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.rotate(rat);x.lineWidth=r*.15;x.beginPath();x.moveTo(-r,0);x.lineTo(r,0);x.moveTo(0,0);x.lineTo(0,r);x.stroke();x.restore();
 haand(fj,f1,w*.72);aerme(n0,n1,ind(na,n1,w*1.2),w*1.15);haand(na,n1,w*.86)}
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
 const h=humoer(t),ser=performance.now()<svarTid,sover=ser?0:h.luk,sur=Math.min(1,h.sur+spurgt/12),blink=!h.vaagner&&t%3.7<.13;
 for(const s of[-1,1]){const ex=cx+s*sw*.18,ey=cy+sh*.08,aaben=blink?.04:Math.max(.035,(h.vaagner?.33:.25-.07*sur)*(1-sover));
  if(aaben<.06)streg([[ex-sh*.28,ey-sh*.02],[ex,ey+sh*.06],[ex+sh*.28,ey-sh*.02]],'#1b0508',sh*.07);
  else{x.fillStyle='#fff';x.beginPath();x.ellipse(ex,ey,sh*.3,sh*aaben,0,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=2.5;x.stroke();x.save();x.clip();x.fillStyle='#1b0508';x.beginPath();x.arc(ex+(ser||h.vaagner?0:sh*.1),cy+sh*(ser?.1:-.01+.16*sover),sh*(h.vaagner?.08:.11),0,7);x.fill();x.restore()}
  const op=h.vaagner?sh*.1:0,ned=h.graed*.2; // brynene: skrå indad, når chaufføren er sur, og skrå udad ved gråd
  streg([[ex-s*sh*.34,cy-sh*(.3-.14*sur+ned)-op],[ex+s*sh*.34,cy-sh*(.3+.06*sur-ned)-op]],'#1b0508',sh*.1)}
 if(h.taare>=0){const q=h.taare,d=sh*.1*Math.min(1,q*4),X2=cx+sw*.18+sh*.12,Y2=cy+sh*(.3+.27*Math.max(0,q-.25)/.75);x.fillStyle='#5fc3f5';x.strokeStyle='#1b0508';x.lineWidth=2;x.beginPath();x.moveTo(X2,Y2-d*1.9);x.quadraticCurveTo(X2+d*1.3,Y2-d*.2,X2+d*.9,Y2+d*.35);x.arc(X2,Y2+d*.2,d*.92,.1,Math.PI-.1);x.quadraticCurveTo(X2-d*1.3,Y2-d*.2,X2,Y2-d*1.9);x.fill();x.stroke()}
 x.restore()}
// Chaufføren er sur, fælder en tåre, er normal, falder i søvn og vågner brat. Runden begynder forfra efter 40 sekunder
let humoerFra=0;
function humoer(t){const q=(t-humoerFra)%40,bl=(a,b)=>klem((q-a)/(b-a),0,1),o={sur:1-bl(10,11),graed:bl(10,11)-bl(17,18),taare:-1,luk:0,vaagner:false};
 if(q>11.5&&q<16.5)o.taare=rolig.matches?.6:(q-11.5)/5;
 if(q>27&&q<32.6)o.luk=q<30.5?klem((q-27)/3.2+(rolig.matches?0:Math.sin(q*3.5)*.12),0,1):1; // øjnene glider i
 if(q>=32.6&&q<34.4)o.vaagner=true;return o}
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
function saetPlads(p){if(p===plads)return;lukRum();lukRadio();plads=p;humoerFra=performance.now()/1000;taster.v=taster.h=false;$('ramme').dataset.plads=p;$('tale').classList.remove('vis');for(const b of $('saeder').children)b.setAttribute('aria-pressed',b.dataset.p===p);c.setAttribute('aria-label',tr(NAVNE[p]));maal();tegn(performance.now()/1000);if(!rolig.matches)c.animate([{opacity:0,transform:`scale(${p==='b'?1.12:.94})`},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});chip()}
for(const b of $('saeder').children)b.onclick=()=>saetPlads(b.dataset.p);
/* ---------- Radioen ---------- */
const KANALER=[['87.6','Nedtur FM','Sørgemarch','Chopin. Spilles ved hvert mål imod.','soergemarch'],['91.3','Regn FM','Måneskinssonaten','Beethoven. Til aftenkampe, der trækker ud.','maaneskin'],['95.8','Radio Frit Fald','Præludium i e-mol','Chopin. Akkorderne falder hele vejen. Ligesom os.','praeludium'],['99.9','Radio Dengang','Skuld gammel venskab','Til minde om de gode gamle dage.','nytaar'],['103.8','Bænk FM','Bænkebluesen','Skrevet på bænken. Fremført fra bænken.','baenk']];
const rEl=$('radio'),rKnap=$('radioKnap');let kanal=-1,afsp=null;const frek=f=>ENGELSK?f:f.replace('.',',');
function skaerm(){const k=KANALER[kanal];$('rTekst').textContent=k?frek(k[0])+' '+tr(k[1])+'. '+tr(k[2])+'. '+tr(k[3]):tr('Slukket')+'. '+tr('Vælg en kanal. De spiller alle sammen noget trist.'); // til skærmlæsere. Selve skærmen tegnes i radioskaerm.js
 [...$('rKan').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===kanal));$('rSluk').disabled=!k;rul=0;chip()}
function chip(){$('sluk').hidden=!(kanal>=0&&plads!=='p')}
function spil(i){kanal=i;if(!afsp){afsp=new Audio();afsp.loop=true}afsp.src='../assets/radio/'+KANALER[i][4]+'.mp3';const a=i;afsp.play().catch(e=>{if(e.name!=='AbortError'&&kanal===a){sluk();toast(tr('Radioen kunne ikke spille. Prøv igen.'))}});skaerm();stoej=rolig.matches?0:performance.now()+280}
function sluk(){kanal=-1;afsp?.pause();skaerm()}
lyd=til=>{if(!afsp||kanal<0)return;til?afsp.play().catch(()=>{}):afsp.pause()};
KANALER.forEach((k,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.setAttribute('aria-label',frek(k[0])+' '+tr(k[1]));b.onclick=()=>spil(i);$('rKan').append(b)});
$('rSluk').onclick=$('sluk').onclick=sluk;
rKnap.onclick=()=>{if(tilstand!=='koerer')return;lukRum();radioAaben=true;rEl.hidden=false;tegnRadio();rKnap.setAttribute('aria-expanded','true');$('tale').classList.remove('vis');if(!rolig.matches)rEl.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:240,easing:'ease-out'});$('rKan').children[Math.max(0,kanal)].focus({preventScroll:true})};
lukRadio=()=>{if(!radioAaben)return;radioAaben=false;rKnap.setAttribute('aria-expanded','false');const f=()=>{if(!radioAaben)rEl.hidden=true};if(rolig.matches)f();else rEl.animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:200,easing:'ease-in'}).onfinish=f;if(tilstand==='koerer')c.focus({preventScroll:true})};
$('rLuk').onclick=()=>lukRadio();skaerm();
