/* De tre pladser i /koer/: fører, forsæde (handskerum og radio) og bagsæde (spørgsmål til chaufføren).
   På de to sidste kører chaufføren selv. Sangene laves af scripts/radio/lav.py og hentes først, når man trykker på en kanal. */
/* ---------- Tegningen ---------- */
function rudeForan(b){x.moveTo(W*.17,H*.1);x.lineTo(W*.83,H*.1);x.quadraticCurveTo(W*.86,H*.1,W*.865,H*.13);x.lineTo(W*.92,b+H*.012);x.lineTo(W*.08,b+H*.012);x.lineTo(W*.135,H*.13);x.quadraticCurveTo(W*.14,H*.1,W*.17,H*.1);x.closePath()}
let spurgt=0;
inde=(t,bund)=>{plads==='b'?bagsaede(t,bund):forsaede(t,bund)};
const ryst=t=>rolig.matches?0:Math.sin(t*7)*Math.min(1,v/15)*.9;
function forsaede(t,bund){ // man kigger lige frem. Rattet sidder i samme plan som instrumentbrættet, og kun førerens venstre arm er med (Tobias' ønske)
 const r=Math.min(H*.2,W*.25),k=.9,X1=W+r*.1,y=bund+H*.13,ry=ryst(t)*2,w=r*.32,my=H*.6;
 // Skærmen over instrumenterne
 x.fillStyle=nat?'#1c1317':'#2b2125';x.beginPath();x.moveTo(X1-r*1.16,H+9);x.bezierCurveTo(X1-r*1.1,y-r*.72,X1-r*.66,y-r*.86,X1,y-r*.86);x.lineTo(W+9,y-r*.86);x.lineTo(W+9,H+9);x.fill();x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.stroke();
 x.save();x.translate(X1,y);x.scale(k,1);x.rotate(rat);krans(r);eger(r);x.restore();
 const a=Math.PI+.42+klem(rat*.55,-.5,.5),e=[X1+Math.cos(a)*r*k,y+Math.sin(a)*r+ry*.3];
 arm(true,{e,fra:[W+w*1.1,H+w*1.2],elb:[W-r*.28,H-w*.1+ry],w,hs:r*.25,side:-1,nav:[X1-r*.16,y],op:[Math.min(W-r*1.45,W*.74),my],op0:[W+w*.6,H+w*1.6],op1:[W-r*.72,H*.93],s:r*.37,ud:-1,midt:[W-r*1.3,my]})}
function bagsaede(t,bund){
 // Kabinen med forrude og to sideruder
 x.beginPath();x.rect(0,0,W,H);rudeForan(bund);for(const s of[0,1]){const q=a=>s?W-a*W:a*W;x.moveTo(q(0),H*.17);x.lineTo(q(.085),H*.14);x.lineTo(q(.028),bund-H*.01);x.lineTo(q(0),bund);x.closePath()}
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,nat?'#1f161a':'#4a3d43');g.addColorStop(.16,nat?'#251b20':'#3b2f34');g.addColorStop(1,'#150a0d');x.fillStyle=g;x.fill('evenodd');x.strokeStyle='#1b0508';x.lineWidth=4;x.stroke();
 x.save();x.beginPath();x.moveTo(W*.05,H);x.lineTo(W*.07,bund+H*.03);x.quadraticCurveTo(W/2,bund-H*.02,W*.93,bund+H*.03);x.lineTo(W*.95,H);x.clip();pude(bund-H*.02);x.restore();
 // Dørene med håndtag og armlæn
 for(const s of[-1,1]){const q=a=>s<0?a*W:W-a*W;x.fillStyle=nat?'#1b1216':'#33282d';x.beginPath();x.moveTo(q(0),bund+H*.03);x.lineTo(q(.06),bund+H*.035);x.lineTo(q(.075),H);x.lineTo(q(0),H);x.fill();x.fillStyle=nat?'#2a1f24':'#4c3f45';x.beginPath();x.moveTo(q(0),H*.8);x.lineTo(q(.07),H*.77);x.lineTo(q(.075),H*.81);x.lineTo(q(0),H*.86);x.fill()}
 // Chaufføren sidder til højre, som i England. Det meste af kroppen er skjult bag sædet
 const u=Math.min(W*.385,H*.54),a=W/2+Math.min(W*.23,u*.72),b=W-a,y0=H*.7;
 konsol(bund,u);chauffoer(a,u,y0,t);saede(b,u,y0,true);saede(a,u,y0);
 // Bakspejlet med chaufførens øjne (spejl.js)
 const sw=Math.min(W*.54,270,H*.62),sh=sw*.3,sy=Math.max(6,H*.045),cy=sy+sh*.52;x.fillStyle='#17171a';x.beginPath();x.moveTo(cx-9,-9);x.lineTo(cx+9,-9);x.lineTo(cx+14,sy);x.lineTo(cx-14,sy);x.fill();
 x.fillStyle=metal(cy,sh*.6,'#4a3f44','#1b0f13');x.beginPath();x.roundRect(cx-sw/2-6,sy-6,sw+12,sh+12,sh*.27);x.fill();x.strokeStyle='#1b0508';x.lineWidth=2.5;x.stroke();x.save();x.beginPath();x.roundRect(cx-sw/2,sy,sw,sh,sh*.2);x.clip();
 const hg=x.createLinearGradient(cx-sw/2,0,cx+sw/2,0);hg.addColorStop(0,'#e0a90a');hg.addColorStop(.2,'#ffd21f');hg.addColorStop(.8,'#ffd21f');hg.addColorStop(1,'#e0a90a');x.fillStyle=hg;x.fillRect(cx-sw/2,sy,sw,sh);
 tegnOejne(t,cx,cy,sw,sh);x.restore()}
/* ---------- Bagsædet: det eneste, man kan, er at spørge ---------- */
const SPORG=[
 ['Er vi der snart?',tr(['Nej.','Nej. Du spurgte lige.','Nej. Der er {km} endnu.','Snart. Det siger vi også om mesterskabet.','Hvis du spørger igen, vender vi om.','Vi er tættere på nu. Det er mere, end holdet kan sige.','Nej. Prøv at tælle røde trøjer. Dem er der nok af.','Spørg igen i maj.'])],
 ['Hvornår er vi der?',tr(['Kl. {kl}. Medmindre vi møder modstand.','Om {tid}. Plus tillægstid.','Kl. {kl}. Det er det eneste, vi når til tiden.','Når vi kommer frem. Det er en proces.','Om {tid}. Du kan nå at sove til anden halvleg.'])],
 ['Hvor er vi?',tr(['På {vej}. Der er {km} tilbage.','Mellem Old Trafford og {by}. Altså på vej ned.','På {vej}. Det er i det mindste fremad.','Spørg GPS\'en. Den siger "vend om".'])],
 ['Kan vi vende om?',tr(['Nej. Træneren siger, det er planen.','Det skulle vi have gjort for ti år siden.','Nej. Vi kører endelig fremad.','Vi vender om, når vi har vundet. Så nej.'])]];
// Mimikken til hvert svar, én pr. sætning (MIMIK i spejl.js). Samme rækkefølge som i SPORG
const SPILLET=[[['nej'],['nej','sur'],['nej','ur'],['haab','flad'],['sur'],['haab','trist'],['nej','taenk','smil'],['himmel']],[['ur','skyldig'],['ur','flad'],['ur','smil'],['himmel','flad'],['ur','traet']],[['vej','flad'],['vej','trist'],['vej','haab'],['ur','chok']],[['nej','himmel'],['suk'],['nej','haab'],['taenk','nej']]];
const DEL=/(?<=[.?!])\s+(?=[A-ZÆØÅ"]|\{km\})/g;let svarUr=[];
function svarNu(s,mimik){ // teksten kommer sætning for sætning, i takt med ansigtet
 svarUr.forEach(clearTimeout);const l=s.split('\n'),tider=svarOejne(l,mimik),el=$('tale');el.classList.remove('vis');
 svarUr=tider.map((d,i)=>setTimeout(()=>{if(tilstand!=='koerer'||plads!=='b')return;
  if(!i){sig(l.join(' '),tider.at(-1)-d+1.6+l.at(-1).length*.05);if(l.length>1){el.textContent='';l.forEach((q,j)=>{const b=document.createElement('span');b.textContent=(j?' ':'')+q;b.hidden=j>0;el.append(b)})}if(!rolig.matches)el.animate([{transform:'translateX(-50%) scale(.85)'},{transform:'translateX(-50%) scale(1)'}],{duration:220,easing:'cubic-bezier(.3,1.5,.5,1)'})}
  else{const b=el.children[i];if(!b)return;b.hidden=false;if(!rolig.matches)b.animate([{opacity:0},{opacity:1}],{duration:160})}},d*1000))}
{let sidste=[];const bk=$('sporg');
 SPORG.forEach(([q,l],n)=>{const b=document.createElement('button');b.type='button';b.textContent=tr(q);let bunke=[];b.onclick=()=>{if(tilstand!=='koerer')return;spurgt++;
  if(!bunke.length){bunke=l.map((_,i)=>i).sort(()=>Math.random()-.5);if(sidste[n]===undefined)bunke=[0,...bunke.filter(i=>i)];else if(bunke[0]===sidste[n])bunke.push(bunke.shift())}
  let i=sidste[n]=bunke.shift();const navn=vej(m)[3],tid=tidTekst(Math.max(1,Math.round(rest()/60))).replace(/\.$/,'');
  if(!navn&&l[i].includes('{vej}'))i=1; // vejen har intet navn
  const s=spurgt%10===0?tr('Det var spørgsmål nummer {n}. Jeg tæller.').replace(DEL,'\n').replace('{n}',spurgt):l[i].replace(DEL,'\n').replace('{km}',$('igen').textContent).replace('{kl}',kl(Date.now()+rest()*1000)).replace('{tid}',tid).replace('{vej}',navn).replace('{by}',by.navn);
  svarNu(s,spurgt%10===0?['flad','sur']:SPILLET[n][i])};bk.append(b)})}
/* ---------- Skift plads ---------- */
const NAVNE={f:'Udsigten fra førersædet. Styr med piletasterne eller knapperne.',p:'Udsigten fra forsædet. Chaufføren kører.',b:'Udsigten fra bagsædet. Chaufføren kører.'};
function saetPlads(p){if(p===plads)return;lukRum();lukRadio();plads=p;startOejne();taster.v=taster.h=false;$('ramme').dataset.plads=p;$('tale').classList.remove('vis');for(const b of $('saeder').children)b.setAttribute('aria-pressed',b.dataset.p===p);c.setAttribute('aria-label',tr(NAVNE[p]));maal();tegn(performance.now()/1000);if(!rolig.matches)c.animate([{opacity:0,transform:`scale(${p==='b'?1.12:.94})`},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});chip()}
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
