/* GPS'ens stemme i /koer/: siger sving, rundkørsler og afkørsler i god tid og igen lige før, og fortæller en joke, når der er langt til næste sving.
   Teksten vises i taleboblen. Stemmen er enhedens egen (speechSynthesis), og kun stemmer, der ligger på enheden, bliver brugt, så intet bliver sendt. Mangler der en, står der bare tekst.
   Udkørslens nummer er 8. felt i "rund" og talt på de rigtige veje af scripts/ruter/8-udkoersler.py. 0 = ukendt, og så siges retningen. */
const GPSJOKES=tr(['Vend om, når det er muligt. Undskyld, det var til bestyrelsen.','Jeg har fundet en genvej til Championship. Vi kører på den.','Jeg beregner en ny rute. Til Europa findes der ingen.','Du er på rette vej. Det har holdet ikke hørt længe.','Jeg har mistet signalet. Det har midtbanen også.','Der er kø forude. Det er tidligere trænere.','Mit batteri er næsten tomt. Jeg føler mig som en midtstopper i 90. minut.','Jeg kan finde alt. Undtagen mål.','Bliv i venstre bane. Vi overhaler alligevel ingen i år.','Hold afstand til bilen foran. Vi holder også afstand til toppen.','Tid til en pause? Forsvaret er allerede gået i gang.','Satellitten kan se dig. Den kan ikke se en plan.','Du kører for langsomt til top fire.','Ruten er opdateret. Ambitionerne er justeret ned.','Trafikken glider bedre end vores pasninger.','Skal jeg finde den nærmeste pokal? Den er ret langt væk.','Jeg taler roligt. Det er der jo nogen, der skal.','Fortsæt ligeud. Ned er også en retning.']);
const GPSEFTER={rund:tr(['Flot. Holdet kører stadig rundt derinde.','Ude igen. Ligesom i pokalen.']),drej:tr(['Flot sving. Nu mangler sæsonen bare et.','Godt drejet. Ingen mistede bolden.']),af:tr(['Ned ad rampen. Det går, som det plejer.']),motor:tr(['Nu går det stærkt. Nyd det, det er ikke en kamp.'])};
let gR=null,gL=[],gI=0,gJoke=0,gEfter=null,gSagt=-99,lydTil=true,gTaler=false;
function anvisninger(){ // alle sving på ruten i rækkefølge
 const dr=(a,b)=>ved(R.th,Math.min(R.slut,b))-ved(R.th,Math.max(0,a)),l=[{m:R.slut,t:'maal'}];
 for(const s of R.sving){const d=dr(s-90,s+90);if(Math.abs(d)>.45)l.push({m:s,t:'drej',d})}
 R.d.rund.forEach(q=>{let d=dr(q[0]-60,q[1]+60);d-=2*Math.PI*Math.round(d/2/Math.PI);l.push({m:q[0],slut:q[1],t:'rund',d,n:q[7]||0})});
 R.d.veje.forEach((q,i,a)=>{const f=a[i-1];if(f&&q[1]===4&&f[1]<2)l.push({m:q[0],t:'af'});else if(f&&q[1]===0&&f[1]!==0)l.push({m:q[0],t:'motor',vej:q[3]})});
 return l.sort((a,b)=>a.m-b.m)}
function langt(d){ // afstanden, som man siger den
 if(ENGELSK){const mi=d/1609.344;return mi<.2?Math.max(50,Math.round(d*1.0936/50)*50)+' yards':mi<.38?'a quarter of a mile':mi<.63?'half a mile':mi<.88?'three quarters of a mile':mi<1.25?'1 mile':mi.toFixed(1)+' miles'}
 return d<950?Math.max(50,Math.round(d/50)*50)+' meter':(Math.round(d/500)/2+' kilometer').replace('.',',')}
function anvis(q,d){ // d = afstanden, eller 0 for "nu"
 const o={d:langt(d),by:by.navn,vej:q.vej,n:ENGELSK?q.n+(['','st','nd','rd'][q.n]||'th'):q.n+'.'},ret=q.d>.6?2:q.d<-.6?1:0;
 if(q.t==='drej')return q.d>0?d?tr('Drej til højre om {d}.',o):tr('Drej til højre nu.'):d?tr('Drej til venstre om {d}.',o):tr('Drej til venstre nu.');
 if(q.t==='rund')return d?tr('Rundkørsel om {d}.',o)+' '+(q.n?tr('Tag {n} udkørsel.',o):tr(['Kør ligeud.','Kør til venstre.','Kør til højre.'])[ret]):q.n?tr('I rundkørslen skal du tage {n} udkørsel.',o):tr(['Kør ligeud i rundkørslen.','Kør til venstre i rundkørslen.','Kør til højre i rundkørslen.'])[ret];
 if(q.t==='af')return d?tr('Tag afkørslen til venstre om {d}.',o):tr('Tag afkørslen nu.');
 if(q.t==='motor')return/^[AM]\d/.test(q.vej||'')?tr('Kør ind på {vej}.',o):tr('Kør ind på motorvejen.');
 return d?tr('Om {d} er du fremme i {by}.',o):tr('Du er fremme. Desværre.')}
const SS=window.speechSynthesis,KODE=ENGELSK?'en':'da';
function stemme(){const l=(SS?.getVoices()||[]).filter(q=>q.localService&&q.lang.toLowerCase().startsWith(KODE));return l.find(q=>/en[-_]gb/i.test(q.lang))||l[0]}
function tie(){gTaler=false;SS?.cancel();if(afsp)afsp.volume=1}
function gpsSig(t,vigtig){
 const el=$('tale'),optaget=rumAaben||radioAaben||svar||(!vigtig&&el.classList.contains('vis'));
 if(!optaget){sig(t,2+t.length*.06);el.classList.add('gps')}
 gSagt=sek;const s=lydTil&&stemme();if(!s)return;SS.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\bM(\d)/g,'M $1'));u.voice=s;u.lang=s.lang;u.rate=1;if(afsp)afsp.volume=.35;gTaler=u;u.onend=u.onerror=()=>{if(gTaler===u){gTaler=false;if(afsp)afsp.volume=1}};SS.speak(u)}
function gpsTrin(){
 if(tilstand!=='koerer'||!R){if(gTaler&&tilstand!=='slut')tie();return}
 if(gR!==R){gR=R;gL=anvisninger();gI=0;gJoke=sek+40;gEfter=null;gSagt=-99;while(gI<gL.length-1&&gL[gI].m<m+5)gI++}
 if(dialog())return;
 let q=gL[gI];while(gI<gL.length-1&&m>(q.slut??q.m)+4){if(Math.random()<.4)gEfter={t:q.t,sek:sek+2};q=gL[++gI]}
 const d=q.m-m,naer=q.t==='motor'?v*4+30:v*4.5+22,fjern=klem(v*24,260,1700),fri=sek-gSagt>4.5,starter=taleTid>0&&!$('tale').classList.contains('gps');
 if(q.slut&&m>q.m){if(!q.ud&&q.slut-m<v*1.6+6&&q.slut-q.m>45){q.ud=true;gpsSig(tr('Kør ud af rundkørslen nu.'),true)}return}
 if(!q.naer&&d<=naer){q.naer=q.fjern=true;return gpsSig(anvis(q,0),true)}
 if(q.t!=='motor'&&!q.fjern&&d<=fjern&&v>2&&fri&&!starter){q.fjern=true;if(d>naer+v*5)return gpsSig(anvis(q,d),true)}
 // En joke, når der er tid til det
 if(d<Math.max(naer+120,v*17)||!q.fjern&&d<fjern+v*9||!fri||v<3||udbrud||svar||performance.now()/1000<vaagenTil||$('tale').classList.contains('vis'))return;
 if(gEfter){if(sek<gEfter.sek)return;const l=GPSEFTER[gEfter.t],ny=sek-gEfter.sek<12;gEfter=null;if(l&&ny&&sek>gJoke-90){gJoke=Math.max(gJoke,sek+70);return gpsSig(vaelg(l))}}
 if(sek>=gJoke){gJoke=sek+110+Math.random()*80;gpsSig(traek('gps',GPSJOKES))}}
setInterval(gpsTrin,200);
const lydK=$('lydKnap');lydK.onclick=()=>{lydTil=!lydTil;if(!lydTil){tie();hornEl?.pause()}lydK.setAttribute('aria-pressed',lydTil);if(tilstand==='koerer')c.focus({preventScroll:true})};
addEventListener('click',()=>{if(!SS)return;SS.getVoices();const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)},{once:true}); // telefoner tillader først stemmen efter et tryk
addEventListener('pagehide',()=>SS?.cancel());
