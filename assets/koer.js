/* Køresimulatoren /koer/. Destinationer, km og køretid kommer fra RUTE i rutekort.js.
   Et sekund i spillet er et sekund i virkeligheden. Hvor langt man er nået, står kun i adressen (#cardiff/12.3/900), så man kan genindlæse uden at miste turen. Intet bliver gemt eller sendt. */
const SNAK=tr([ // Passagererne. Der kommer en ny cirka hvert halve minut
 'Er vi der snart?','Skal vi ikke bare vende om?','Er det her Europa?','Hvem har spist min madpakke?','Jeg troede, vi skulle flyve.','Kan du køre lidt langsommere? Vi har ikke travlt.',
 'Sidste gang sad jeg også på bænken.','Træneren siger, det er en proces.','Må man tage undskyldninger med i håndbagagen?','Jeg skal tisse.','Jeg skal stadig tisse.','Der var en rasteplads. Nu er den væk.',
 'Kan vi få VAR til at se på den afkørsel?','GPS\'en siger, vi skal ned. Den mener ligaen.','Vi har haft bolden i bilen 80 % af tiden.','Er der wifi i Championship?','Jeg har glemt mine støvler. Det gør ingen forskel.','Dommeren kører bag os. Han griner.',
 'Hvem valgte musikken? Nå, der er ingen.','Kan vi lade, som om vi er forsinkede?','Jeg så et skilt med Champions League. Det var på en café.','Sig til, når det bliver sjovt.','Bilen har mere fremdrift end angrebet.','Vi blev lige overhalet af en traktor. Den lå nummer 12.','Regn. Så er alt, som det plejer.','Viskerne arbejder hårdere end midtbanen.','Det er ikke regn. Det er fans, der græder.']);
const UDE=tr(['Vi kører på græsset! Endelig noget, vi kender.','Af vejen er også en taktik.','Rabatten har klaget over os.']),DYT=tr(['Dyt! Det var en bil.','Den kørte imod os. Det gør alle.','Han dyttede. Vi vinkede.']);
const ROEDT=tr(['Rødt. Ligesom trøjen.','Vi holder stille. Det er vi gode til.','Endelig noget, vi kan holde.','Kan VAR tjekke, om det var rødt?','De andre kører. Vi kigger på.','Rødt lys. Det får vi også karantæne for.','Det er ikke os, der er langsomme. Det er lyset.']);
const GRAENSE={by:48,land:96,motor:112}; // km/t for biler: 30, 60 og 70 mph (gov.uk/speed-limits)
const VEJE={blackburn:[4,10],derby:[3,69],wolves:[2,11],'west-brom':[2,12],cardiff:[3,150],'west-ham':[6,20],southampton:[3,80]}; // skøn: km by i hver ende, km landevej. Resten er motorvej
const $=id=>document.getElementById(id),c=$('c'),x=c.getContext('2d'),rolig=matchMedia('(prefers-reduced-motion:reduce)');
const byer=RUTE.slice(1).map(([navn,km,,,,,min])=>({navn,km,min,id:BYNR(navn)}));
$('byer').innerHTML=byer.map((b,i)=>`<label><input type="radio" name="by" value="${i}"${i?'':' checked'}>${b.navn}<span>${kmTekst(b.km)}</span><span>${tidTekst(b.min)}</span></label>`).join('');
const STREG=4.5; // meter fra øjet til stopstregen, når bilen holder
const TAB=4; // sekunder, det koster at bremse og komme i gang igen
let lys=[],W=0,H=0,by=byer[0],dele=[],trafik=1,tilstand='start',m=0,sek=0,v=0,X=0,styr=0,rat=0,biler=[],naesteBil=4,snakTid=6,snakket=[],taleTid=0,sidst=0,taelTid=0,ude=0,dyt=0,laas=null;
const taster={v:false,h:false};
const klem=(a,b,c)=>Math.max(b,Math.min(c,a)),vaelg=l=>l[Math.random()*l.length|0],hash=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
// Turen: by, landevej, motorvej, landevej, by. Trafikken bliver sat, så en god tur tager lige så lang tid som den rigtige
function plan(b){
 by=b;$('snitT').textContent=tr('Snit (bil {fart})',{fart:fartTekst(b.km/b.min*60)});const[t,l]=VEJE[b.id],mo=b.km-2*t-l;dele=[];let s=0;for(const[type,km]of[['by',t],['land',l/2],['motor',mo],['land',l/2],['by',t]]){dele.push({type,fra:s,til:s+=km*1000})}
 // Lyskryds i byerne. To ud af tre er røde, og bilen holder 10 til 24 sekunder. Ventetiden er en del af den rigtige køretid
 lys=[];for(const q of dele)if(q.type==='by')for(let p=q.fra+300;p<q.til-200;p+=620){const n=lys.length;lys.push({m:p,roed:!n||hash(n+b.km)<.66,vent:10+hash(n*3+b.km)*14,holdt:0})}
 const vent=lys.reduce((s,q)=>s+(q.roed?q.vent+TAB:0),0);
 trafik=Math.min(1,(2*t/GRAENSE.by+l/GRAENSE.land+mo/GRAENSE.motor)/((b.min*60-vent)/3600));
}
const del=d=>dele.find(q=>d<q.til)||dele[dele.length-1];
// Vejens svinget og retningen, bjergene skal flytte sig efter
const krum=d=>.0010*Math.sin(d/410)+.0006*Math.sin(d/173+1),retning=d=>-.41*Math.cos(d/410)-.1038*Math.cos(d/173+1);
const bred=d=>{const q=del(d),i=dele.indexOf(q),b=t=>t==='motor'?1:0,a=b(q.type),n=i+1<dele.length?b(dele[i+1].type):a,k=klem((d-q.til+200)/200,0,1);return a+(n-a)*k}; // 0 = to spor, 1 = motorvej
function maal(){const d=Math.min(devicePixelRatio||1,2);W=$('bane').clientWidth;H=$('bane').clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
const time=()=>{const q=new URLSearchParams(location.search).get('time');return q!==null?+q:+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/London'}).format()};
let nat=false;const FARVER=()=>nat?{himmel:'#0b2033',graes:['#0d3d22','#0b361e'],bakke:'#0a2c1b',vej:'#2a2a30',rabat:'#26352a',streg:'#d8d8d0',tree:'#0a2a18',hus:'#3b1014',lys:'#ffd21f'}:{himmel:'#a3b5bd',graes:['#4f9f68','#479460'],bakke:'#3f8a56',vej:'#44454d',rabat:'#757b74',streg:'#eef1f1',tree:'#1a5238',hus:'#8d352c',lys:'#ffe28a'};

/* ---------- Tegningen ---------- */
let hor=0,F=0,cx=0;const HOEJ=1.5; // øjenhøjde i meter
const py=z=>hor+HOEJ*F/z,px=(X0,z)=>cx+(X0-X-.4)*F/z+krum(m+z*.5)*z*z*.5*F/z,yh=(h,z)=>hor+(HOEJ-h)*F/z;
const Z=[260,200,155,120,94,74,58,46,37,30,24,19,15,12,9.6,7.6,6,4.8,3.8,3,2.3,1.6];
function baand(a,b,farve,z0=1.6,z1=260){x.fillStyle=farve;x.beginPath();const l=Z.filter(z=>z<=z1&&z>=z0);l.forEach((z,i)=>i?x.lineTo(px(a(z),z),py(z)):x.moveTo(px(a(z),z),py(z)));for(const z of [...l].reverse())x.lineTo(px(b(z),z),py(z));x.fill()}
function streger(X0,f,vis){ // stiplet: 2 meter streg og 7 meter luft
 x.fillStyle=f;for(let s=Math.ceil((m+1.6)/9)*9-9;s<m+130;s+=9){const a=Math.max(1.6,s-m),b=s+2.6-m;if(b<=a||!vis(s))continue;x.beginPath();x.moveTo(px(X0-.08,a),py(a));x.lineTo(px(X0+.08,a),py(a));x.lineTo(px(X0+.08,b),py(b));x.lineTo(px(X0-.08,b),py(b));x.fill()}}
function trae(X0,z,h,F1){const k=F/z,X1=px(X0,z),y=py(z);x.fillStyle='#1b0508';x.fillRect(X1-.18*k,y-h*.4*k,.36*k,h*.4*k);x.fillStyle=F1.tree;x.beginPath();x.arc(X1,y-h*.68*k,h*.34*k,0,7);x.fill()}
function hus(X0,z,n,F1){const k=F/z,X1=px(X0,z),y=py(z),w=6*k,h=(4.6+hash(n)*1.6)*k;x.fillStyle=hash(n+5)>.5?F1.hus:nat?'#33302c':'#e9dcc6';x.fillRect(X1-w/2,y-h,w,h);x.fillStyle='#1b0508';x.beginPath();x.moveTo(X1-w*.56,y-h);x.lineTo(X1,y-h*1.42);x.lineTo(X1+w*.56,y-h);x.fill();x.fillStyle=F1.lys;for(const[a,b]of[[-.3,.78],[.12,.78],[.12,.36]])x.fillRect(X1+a*w,y-b*h,w*.18,h*.2);x.fillStyle='#d5121e';x.fillRect(X1-.3*w,y-.42*h,w*.17,h*.42)}
function faar(X0,z){const k=F/z,X1=px(X0,z),y=py(z);x.fillStyle='#1b0508';x.fillRect(X1-.4*k,y-.4*k,.1*k,.4*k);x.fillRect(X1+.25*k,y-.4*k,.1*k,.4*k);x.fillStyle='#fff';x.beginPath();x.ellipse(X1,y-.65*k,.62*k,.38*k,0,0,7);x.fill();x.fillStyle='#1b0508';x.beginPath();x.arc(X1-.6*k,y-.8*k,.2*k,0,7);x.fill()}
function lampe(X0,z,F1){const k=F/z,X1=px(X0,z),y=py(z);x.fillStyle='#1b0508';x.fillRect(X1-.07*k,y-6*k,.14*k,6*k);x.fillRect(X1,y-6*k,1.1*k,.14*k);x.fillStyle=nat?'#ffd21f':'#fff';x.fillRect(X1+.7*k,y-5.9*k,.6*k,.18*k)}
function skilt(X0,z,l1,l2,f){const k=F/z;if(k<4)return;const X1=px(X0,z),y=py(z),w=4.6*k,h=1.9*k,o=y-4.3*k;x.fillStyle='#1b0508';x.fillRect(X1-w*.36,o,.14*k,4.3*k);x.fillRect(X1+w*.33,o,.14*k,4.3*k);x.fillStyle='#fff';x.fillRect(X1-w/2-.1*k,o-.1*k,w+.2*k,h+.2*k);x.fillStyle=f;x.fillRect(X1-w/2,o,w,h);if(k<9)return;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';for(const[t,yy]of[[l1,.3],[l2,.72]]){let s=.62*k;x.font='850 '+s+'px Archivo';const b=x.measureText(t).width;if(b>w*.92){s*=w*.92/b;x.font='850 '+s+'px Archivo'}x.fillText(t,X1,o+h*yy)}}
function signal(X0,z,q){const k=F/z;if(k<3)return;const X1=px(X0,z),y=py(z),h=2.7*k,w=.62*k,gul=q.roed&&q.vent-q.holdt<1.3;x.fillStyle='#1b0508';x.fillRect(X1-.07*k,y-h,.14*k,h);x.fillRect(X1-w/2,y-h-1.5*k,w,1.7*k);for(const[n,f,paa]of[[0,'#ff3b2f',q.roed],[1,'#ffd21f',gul],[2,'#4be07a',!q.roed]]){x.fillStyle=paa?f:'#4a3034';x.beginPath();x.arc(X1,y-h-1.2*k+n*.54*k,.21*k,0,7);x.fill()}}
// En bil fra siden, der kører tværs over krydset
function tvaer(X0,z,f,ret){const k=F/z,X1=px(X0,z),y=py(z);x.save();x.translate(X1,y);x.scale(ret*k,k);x.fillStyle=f;x.beginPath();x.moveTo(-2.1,-.3);x.lineTo(-2.1,-.85);x.lineTo(-1.5,-.95);x.lineTo(-.95,-1.45);x.lineTo(.45,-1.45);x.lineTo(1.05,-.92);x.lineTo(2,-.8);x.lineTo(2.1,-.3);x.fill();x.fillStyle=nat?'#12344b':'#dff0f7';x.fillRect(-.85,-1.33,.6,.4);x.fillRect(-.12,-1.33,.6,.4);x.fillStyle='#1b0508';for(const a of[-1.25,1.25]){x.beginPath();x.arc(a,-.32,.34,0,7);x.fill()}x.restore()}
const TVAER=['#1d5fa8','#fff','#ffd21f','#8a8f86','#1b0508'];
function bil(q,F1){const k=F/q.z,X1=px(q.x,q.z),y=py(q.z),w=(q.stor?2.3:1.75)*k,h=(q.stor?2.9:1.35)*k;
 x.fillStyle='#1b0508';x.fillRect(X1-w*.42,y-.3*k,w*.2,.3*k);x.fillRect(X1+w*.22,y-.3*k,w*.2,.3*k);x.fillStyle=q.f;x.fillRect(X1-w/2,y-h*(q.stor?1:.62),w,h*(q.stor?.92:.5));if(!q.stor){x.beginPath();x.moveTo(X1-w*.46,y-h*.6);x.lineTo(X1-w*.33,y-h);x.lineTo(X1+w*.33,y-h);x.lineTo(X1+w*.46,y-h*.6);x.fill()}
 x.fillStyle=nat?'#12344b':'#dff0f7';q.stor?x.fillRect(X1-w*.4,y-h*.86,w*.8,h*(q.mod?.34:.06)):(x.beginPath(),x.moveTo(X1-w*.36,y-h*.63),x.lineTo(X1-w*.27,y-h*.93),x.lineTo(X1+w*.27,y-h*.93),x.lineTo(X1+w*.36,y-h*.63),x.fill());
 x.fillStyle=q.mod?'#fff6c4':'#ff5a4d';for(const s of[-1,1])x.fillRect(X1+s*w*.4-w*.08,y-h*(q.stor?.2:.45),w*.16,h*(q.stor?.07:.12))}
function ansigt(X1,y,r,i,t){x.fillStyle='#1b0508';x.beginPath();x.arc(X1,y,r+2.5,0,7);x.fill();x.fillStyle='#ffd21f';x.beginPath();x.arc(X1,y,r,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=r*.15;x.lineCap='round';const sover=i===2,blink=sover||(t+i*1.7)%4.3<.13;x.beginPath();for(const s of[-1,1]){if(blink){x.moveTo(X1+s*r*.36-r*.14,y-r*.12);x.lineTo(X1+s*r*.36+r*.14,y-r*.12)}else{x.moveTo(X1+s*r*.36,y-r*.3);x.lineTo(X1+s*r*.36,y)}}x.moveTo(X1-r*.36,y+r*.52);x.quadraticCurveTo(X1,y+r*(sover?.5:.16),X1+r*.36,y+r*.52);x.stroke()}
function tegn(t){
 const F1=FARVER(),bund=H*.8;hor=H*.43+(v>1&&!rolig.matches?Math.sin(t*9)*Math.min(1,v/20)*(ude?2.5:.5):0);F=Math.min(W*.95,H*1.05);cx=W/2;
 x.fillStyle=F1.himmel;x.fillRect(0,0,W,H);
 {x.fillStyle=nat?'#15304a':'#8698a1';for(let i=0;i<9;i++){const s=H*(.045+hash(i+9)*.035),X1=((hash(i+3)*W*1.6-retning(m)*F*.6-t*2)%(W*1.4)+W*1.4)%(W*1.4)-W*.2,y=hor*(.04+hash(i+20)*.4);x.beginPath();x.arc(X1,y,s,0,7);x.arc(X1+s*1.1,y-s*.35,s*1.15,0,7);x.arc(X1+s*2.3,y,s*.9,0,7);x.fill()}}
 x.fillStyle=F1.bakke;x.beginPath();x.moveTo(0,hor+2);for(let i=0;i<=W+12;i+=12){const a=i/F+retning(m);x.lineTo(i,hor-H*(.035+.028*Math.sin(a*5)+.017*Math.sin(a*11+2)))}x.lineTo(W+12,hor+2);x.fill();
 x.fillStyle=F1.graes[0];x.fillRect(0,hor,W,H-hor);x.fillStyle=F1.graes[1];
 for(let s=Math.floor(m/24)*24-24;s<m+260;s+=24){const a=Math.max(1.6,s-m),b=Math.min(260,s+12-m);if(b>a)x.fillRect(0,py(b),W,py(a)-py(b))}
 const hoej=z=>5.48+3.65*bred(m+z);
 const kryds=lys.filter(q=>q.m+11>m+1.6&&q.m<m+250);
 for(const q of kryds){const a=Math.max(1.6,q.m+1.5-m),b=q.m+10.5-m;x.fillStyle=F1.rabat;x.fillRect(0,py(b+.6),W,py(Math.max(1.6,a-.6))-py(b+.6));x.fillStyle=F1.vej;x.fillRect(0,py(b),W,py(a)-py(b))}
 baand(z=>-2.4-3*bred(m+z),z=>hoej(z)+.7,F1.rabat);baand(z=>-1.83-3*bred(m+z),z=>hoej(z)+.1,F1.vej);
 baand(()=>-1.9,()=>-1.76,F1.streg);baand(z=>hoej(z)-.07,z=>hoej(z)+.07,F1.streg);streger(1.83,F1.streg,()=>true);streger(5.48,F1.streg,s=>bred(s)>.97);
 for(const q of kryds){const a=Math.max(1.6,q.m+1.5-m),b=q.m+10.5-m;x.fillStyle=F1.vej;x.fillRect(0,py(b),W,py(a)-py(b));if(q.m-m>1.6){const z=q.m-m;x.fillStyle=F1.streg;x.beginPath();x.moveTo(px(-1.76,z),py(z));x.lineTo(px(1.75,z),py(z));x.lineTo(px(1.75,z+.45),py(z+.45));x.lineTo(px(-1.76,z+.45),py(z+.45));x.fill()}}
 // Ting langs vejen og biler, bagfra og frem
 const ting=[];
 for(let n=Math.ceil((m+3)/17);n*17<m+250;n++){const d=n*17,z=d-m,type=del(d).type,a=hash(n),b=hash(n+.5);
  const ve=-5.5-3*bred(d),ho=hoej(z)+4;
  if(d>by.km*1000+40||kryds.some(q=>d>q.m-5&&d<q.m+17))continue;
  if(type==='by'){ting.push([z,()=>hus(ve-3.4,z,n,F1)],[z+.1,()=>hus(ho+3.4,z,n+.3,F1)]);if(n%3===0)ting.push([z-.1,()=>lampe(-3.1,z,F1)])}
  else{if(a>.42)ting.push([z,()=>trae(ve-a*9,z,4+b*4,F1)]);if(b>.42)ting.push([z,()=>trae(ho+b*10,z,4+a*4,F1)]);if(type==='land'&&hash(n+.2)>.86)ting.push([z,()=>faar(ve-2-a*5,z)]);if(type==='motor')ting.push([z,()=>{const k=F/z,X1=px(hoej(z)+1.1,z);x.fillStyle='#c9ccc9';x.fillRect(X1-.06*k,py(z)-.8*k,.12*k,.8*k)}])}}
 for(const s of skilte)if(s.m>m+3&&s.m<m+240)ting.push([s.m-m,()=>skilt(-5.6-3*bred(s.m),s.m-m,s.a,s.b,s.f)]);
 for(const q of kryds){const z=q.m-m;if(z+12>2)ting.push([z+12,()=>{signal(-2.9,z+12,q);signal(6.6,z+12,q)}]);
  if(q.roed)for(let i=0;i*2.6<q.vent-6;i++){const ret=i%2?-1:1,X0=ret*(-34+13*(q.holdt-i*2.6)),zz=z+(ret>0?8:4.2);if(q.holdt>i*2.6&&Math.abs(X0)<40&&zz>2)ting.push([zz,()=>tvaer(X0,zz,TVAER[i%5],ret)])}}
 for(const q of biler)if(q.z>1.8&&q.z<250)ting.push([q.z,()=>bil(q,F1)]);
 if(bred(m+20)>.9)baand(z=>hoej(z)+1.02,z=>hoej(z)+1.2,'#c9ccc9');
 ting.sort((a,b)=>b[0]-a[0]).forEach(q=>q[1]());
 if(nat){const g=x.createLinearGradient(0,bund,0,hor);g.addColorStop(0,'rgba(255,240,170,.3)');g.addColorStop(1,'rgba(255,240,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(cx-W*.42,bund);x.lineTo(cx-W*.05,hor);x.lineTo(cx+W*.05,hor);x.lineTo(cx+W*.42,bund);x.fill()}
 regn(t,bund);
 // Bilen indefra, med motorhjelmen i rødt
 x.fillStyle='#1b0508';x.beginPath();x.moveTo(0,0);x.lineTo(W*.035,0);x.lineTo(0,H*.5);x.fill();x.beginPath();x.moveTo(W,0);x.lineTo(W*.965,0);x.lineTo(W,H*.5);x.fill();
 x.fillStyle='#1b0508';x.beginPath();x.moveTo(W*.02,H);x.lineTo(W*.05,bund+H*.01);x.quadraticCurveTo(W*.14,bund-H*.065,W/2,bund-H*.07);x.quadraticCurveTo(W*.86,bund-H*.065,W*.95,bund+H*.01);x.lineTo(W*.98,H);x.fill();
 x.fillStyle='#d5121e';x.beginPath();x.moveTo(W*.03,H);x.lineTo(W*.06,bund+H*.014);x.quadraticCurveTo(W*.15,bund-H*.055,W/2,bund-H*.06);x.quadraticCurveTo(W*.85,bund-H*.055,W*.94,bund+H*.014);x.lineTo(W*.97,H);x.fill();
 x.strokeStyle='#a90b15';x.lineWidth=Math.max(2,H*.006);x.beginPath();x.moveTo(W*.3,bund+H*.06);x.lineTo(W*.36,bund-H*.05);x.moveTo(W*.7,bund+H*.06);x.lineTo(W*.64,bund-H*.05);x.stroke();
 rude(t,bund);
 x.fillStyle='#1b0508';x.beginPath();x.moveTo(0,H);x.lineTo(0,bund+H*.05);x.quadraticCurveTo(W/2,bund-H*.01,W,bund+H*.05);x.lineTo(W,H);x.fill();
 const R=Math.min(H*.2,W*.25),ry=H+R*.28;x.save();x.translate(cx,ry);x.rotate(rat);x.lineWidth=R*.2;x.strokeStyle='#55555c';x.beginPath();x.arc(0,0,R,0,7);x.stroke();x.lineWidth=R*.15;x.beginPath();for(const a of[-2.8,-.34]){x.moveTo(0,0);x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.moveTo(0,0);x.lineTo(0,R);x.stroke();x.fillStyle='#ffd21f';x.beginPath();x.arc(0,-R*.06,R*.27,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=R*.045;x.lineCap='round';x.beginPath();for(const s of[-1,1]){x.moveTo(s*R*.09,-R*.15);x.lineTo(s*R*.09,-R*.07)}x.moveTo(-R*.11,R*.08);x.quadraticCurveTo(0,-R*.01,R*.11,R*.08);x.stroke();x.restore();
 // Bakspejlet med holdet
 const sw=Math.min(W*.5,250),sh=sw*.26,sy=8;x.fillStyle='#1b0508';x.beginPath();x.roundRect(cx-sw/2-4,sy-4,sw+8,sh+8,12);x.fill();x.save();x.beginPath();x.roundRect(cx-sw/2,sy,sw,sh,9);x.clip();x.fillStyle=nat?'#3a2a2c':'#e9eef3';x.fillRect(cx-sw/2,sy,sw,sh);for(let i=0;i<3;i++){const X1=cx+(i-1)*sw*.29,hop=rolig.matches?0:Math.sin(t*7+i*2)*Math.min(1,v/15)*(ude?3:.8);x.fillStyle='#d5121e';x.beginPath();x.roundRect(X1-sh*.42,sy+sh*.76+hop,sh*.84,sh*.5,6);x.fill();ansigt(X1,sy+sh*.5+hop,sh*.29,i,t)}x.restore();
}

/* ---------- Regnen ---------- */
let draaber=[],visk=0;
const VISKERE=[.33,.66]; // hvor viskerne sidder i bredden
function regn(t,bund){ // regnen udenfor
 const fald=rolig.matches?0:t*2.1;x.strokeStyle=nat?'rgba(190,210,225,.35)':'rgba(255,255,255,.5)';x.lineWidth=1.4;x.beginPath();
 for(let i=0;i<90;i++){const X1=hash(i)*W,y=((hash(i+200)+fald*(.8+hash(i+7)*.5))%1)*bund,l=H*(.025+hash(i+31)*.03),sk=(X1-cx)/W*v*.055;x.moveTo(X1,y);x.lineTo(X1+l*(sk-.12),y+l)}x.stroke()}
function rude(t,bund){ // dråberne på ruden og viskerne, der tørrer dem af
 const L=Math.min(H*.5,W*.42),fase=rolig.matches?0:(t%2.6)/1.7,vink=.05*Math.PI+(fase<1?Math.sin(Math.PI*fase)**2:0)*.66*Math.PI,py0=bund+H*.03;
 if(draaber.length<95)draaber.push({a:Math.random(),b:Math.random(),r:1.5+Math.random()*2.6,t:t-Math.random()*2});
 const lav=Math.min(vink,visk),hoej=Math.max(vink,visk);visk=vink;
 for(const d of draaber){const X1=d.a*W,y=d.b*bund*.98;
  if(!rolig.matches)for(const vx of VISKERE){const dx=vx*W-X1,dy=py0-y,q=Math.atan2(dy,dx);if(q>=lav-.03&&q<=hoej+.03&&dx*dx+dy*dy<L*L&&t-d.t>.05){d.a=Math.random();d.b=Math.random();d.t=t+Math.random()*1.2}}
  const alder=t-d.t;if(alder<0)continue;const R=d.r*Math.min(1,.4+alder)*Math.max(1,H/480);x.fillStyle=nat?'rgba(170,195,215,.42)':'rgba(255,255,255,.58)';x.beginPath();x.ellipse(X1,y,R*.85,R*1.15,0,0,7);x.fill()}
 x.strokeStyle='#1b0508';x.lineCap='round';for(const vx of VISKERE){const X1=vx*W,cs=-Math.cos(vink),sn=-Math.sin(vink);x.lineWidth=Math.max(2.5,H*.007);x.beginPath();x.moveTo(X1,py0);x.lineTo(X1+cs*L*.6,py0+sn*L*.6);x.stroke();x.lineWidth=Math.max(4,H*.012);x.beginPath();x.moveTo(X1+cs*L*.28,py0+sn*L*.28);x.lineTo(X1+cs*L,py0+sn*L);x.stroke()}}

/* ---------- Kørslen ---------- */
let skilte=[];
function saetSkilte(){skilte=[];const f=km=>km>by.km-VEJE[by.id][0]?'#d5121e':del(km*1000).type==='motor'?'#1d5fa8':'#14663a';
 skilte.push({m:120,a:'Old Trafford',b:tr('Farvel'),f:'#14663a'});for(let km=3;km<by.km-1;km+=km<10?3:6)skilte.push({m:km*1000,a:by.navn,b:kmTekst(by.km-km),f:f(km)});
 for(let i=0,km=5;km<by.km-3;km+=11,i++)skilte.push({m:km*1000-400,...[{a:'Championship',b:tr('Lige ud')},{a:'Europa',b:tr('Forkert vej')},{a:tr('Rasteplads'),b:tr('Undskyldninger')}][i%3],f:'#d5121e'})}
function sig(t,tid=5,lav=false){$('tale').classList.toggle('lav',lav);$('tale').textContent=t;$('tale').classList.add('vis');taleTid=tid}
function adresse(){history.replaceState(null,'',location.pathname+location.search+'#'+by.id+(m>50?'/'+(m/1000).toFixed(2)+'/'+Math.round(sek):''))}
const kl=ms=>new Date(ms).toLocaleTimeString(SPROGKODE,{hour:'2-digit',minute:'2-digit'});
// Hvor mange sekunder resten af turen tager i den fart, trafikken har
const rest=()=>dele.reduce((s,q)=>s+Math.max(0,q.til-Math.max(m,q.fra))/(GRAENSE[q.type]*trafik/3.6),0)+lys.reduce((s,q)=>s+(q.roed&&q.m>m?q.vent-q.holdt+TAB:0),0);
function tal(){$('fart').textContent=fartTekst(v*3.6);$('snit').textContent=sek>5?fartTekst(m/sek*3.6):fartTekst(0);const r=by.km-m/1000;$('igen').textContent=r<1?(ENGELSK?Math.round(r*1093.6/10)*10+' yards':Math.round(r*100)*10+' m'):r<10?(ENGELSK?(r/1.609344).toFixed(1)+' miles':r.toFixed(1).replace('.',',')+' km'):kmTekst(r);$('fremme').textContent=kl(Date.now()+rest()*1000);$('vejen').style.width=m/by.km/10+'%'}
async function vaagen(til){try{if(til&&!laas&&navigator.wakeLock){laas=await navigator.wakeLock.request('screen');laas.onrelease=()=>laas=null}else if(!til&&laas){await laas.release();laas=null}}catch(e){laas=null}}
function vis(k){for(const id of['start','pause','slut'])$(id).hidden=id!==k}
function afsted(b,m0=0,s0=0){plan(b);m=m0;sek=s0;v=0;X=0;styr=rat=0;biler=[];naesteBil=4;snakTid=8;snakket=[];ude=dyt=0;saetSkilte();nat=(h=>h<8||h>=16)(time());tilstand='koerer';vis('');vaagen(true);c.focus({preventScroll:true});scrollTo(0,0);tal();adresse();sig(m0?tr('Vi kører videre. Desværre.'):tr('Næste stop: {by}. Vi er der kl. {kl}.',{by:b.navn,kl:kl(Date.now()+rest()*1000)}),6)}
function pause(){if(tilstand!=='koerer')return;$('tale').classList.remove('vis');tilstand='pause';v=0;taster.v=taster.h=false;adresse();vaagen(false);$('pauseT').textContent=tr('Du er kørt {km} og mangler {rest}. Turen kører ikke videre uden dig.',{km:kmTekst(m/1000),rest:kmTekst(by.km-m/1000)});vis('pause');$('videre').focus({preventScroll:true})}
function videre(){if(tilstand!=='pause')return;tilstand='koerer';vis('');vaagen(true);c.focus({preventScroll:true})}
function hjem(){tilstand='start';vis('start');m=sek=v=0;vaagen(false);history.replaceState(null,'',location.pathname+location.search);tal()}
function fremme(){tilstand='slut';v=0;tal();$('tale').classList.remove('vis');vaagen(false);const min=sek/60,forskel=Math.round(min-by.min),s=fartTekst(m/sek*3.6);
 $('slutH').textContent=tr('Du nåede {by}.',{by:by.navn});$('slutT').textContent=tr('Du kørte {km} på {tid}. Det er {fart} i snit.',{km:kmTekst(by.km),tid:tidTekst(Math.round(min)).replace(/\.$/,''),fart:s})+' '+(forskel>1?tr('En bil gør det {n} min. hurtigere.',{n:forskel}):tr('Det er lige så hurtigt som en bil.'));
 $('slutJ').textContent=tr('Kampen er først i næste sæson. Holdet bliver siddende i bilen.');history.replaceState(null,'',location.pathname+location.search+'#'+by.id);vis('slut');$('ny').focus({preventScroll:true})}
function trin(dt){
 sek+=dt;const type=del(m).type,maks=GRAENSE[type]*trafik/3.6*(ude?.35:1);
 v+=v<maks?Math.min(maks-v,(v<14?2.4:1.4)*dt):-Math.min(v-maks,(ude?5:1.6)*dt);
 // Rødt lys: bilen bremser selv og holder ved stregen, til der bliver grønt
 const rl=lys.find(q=>q.roed&&q.m-STREG>m-1);let holder=false;
 if(rl){const d=rl.m-STREG-m;if(d<.5){v=0;holder=true}else v=Math.min(v,Math.max(.6,Math.sqrt(5*d)));if(d<3&&v<1){if(!rl.holdt){sig(vaelg(ROEDT),6,true);snakTid=Math.max(snakTid,rl.vent+6)}rl.holdt+=dt;if(rl.holdt>=rl.vent)rl.roed=false}}
 const maal=(taster.h?1:0)-(taster.v?1:0);styr+=(maal-styr)*Math.min(1,dt*5);const f=Math.min(1,v/11);
 // Bilen trækker til siden, og svingene skubber lidt til den
 const traek=.17*Math.sin(m/190)+.12*Math.sin(m/67+1)-krum(m)*170*Math.min(1,v/25)*Math.min(1,v/25);
 X=klem(X+(styr*1.9+traek)*f*dt,-3.4,5.6);rat+=(styr*.75-traek*.25*f-rat)*Math.min(1,dt*7);m+=v*dt;
 const var_=X<-1.7-1.5*bred(m)||X>5;if(var_&&!ude)sig(vaelg(UDE),4);ude=var_?1:0;
 // Biler
 if(!holder)naesteBil-=dt;if(naesteBil<0){const mo=bred(m)>.95,f0=vaelg(['#fff','#1b0508','#1d5fa8','#8a8f86','#ffd21f','#46b262']),stor=hash(sek)>.82;naesteBil=3+Math.random()*9;if(!mo)biler.push({x:3.65,z:249,v:-(GRAENSE[type]/3.6)*.9,mod:true,f:f0,stor});else if(v>10)biler.push({x:Math.random()>.35?3.65:7.3,z:1.8,v:v+3+Math.random()*6,f:f0,stor:false})}
 for(const q of biler){const venter=q.mod&&rl&&m+q.z>rl.m+13&&m+q.z<rl.m+20;q.z+=((venter?0:q.v)-v)*dt;if(q.x<4&&X>1.35&&q.z>2&&q.z<9&&!q.dyt){q.dyt=true;v*=.55;sig(vaelg(DYT),4)}}
 biler=biler.filter(q=>q.z>1.7&&q.z<251&&!(q.mod&&bred(m+q.z)>.6));
 snakTid-=dt;if(snakTid<0){const l=SNAK.filter(t=>!snakket.includes(t)),t=vaelg(l.length?l:SNAK);if(!l.length)snakket=[];snakket.push(t);sig(t,5.5);snakTid=24+Math.random()*16}
 if(m>=by.km*1000){m=by.km*1000;fremme()}
}
const dialog=()=>document.querySelector('dialog[open]');
function loekke(t){const dt=Math.min((t-sidst)/1000||0,.25);sidst=t;
 if(tilstand==='koerer'&&!dialog()){for(let r=dt;r>0;r-=.05)if(tilstand==='koerer')trin(Math.min(.05,r));taelTid-=dt;if(taelTid<0){taelTid=.25;tal()}if(Math.floor(sek/10)!==Math.floor((sek-dt)/10))adresse()}
 if(taleTid>0&&(taleTid-=dt)<=0)$('tale').classList.remove('vis');tegn(t/1000);requestAnimationFrame(loekke)}
for(const[id,k]of[['v','v'],['h','h']]){const b=$(id),ned=n=>{taster[k]=n;b.classList.toggle('nede',n)};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(f){}ned(true)});for(const h of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(h,()=>ned(false));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();ned(true)}});b.addEventListener('keyup',()=>ned(false))}
// Man kan også holde fingeren på venstre eller højre side af ruden
c.addEventListener('pointerdown',e=>{if(tilstand!=='koerer')return;e.preventDefault();const k=e.offsetX<W/2?'v':'h';taster.v=taster.h=false;taster[k]=true;try{c.setPointerCapture(e.pointerId)}catch(f){}});
for(const h of['pointerup','pointercancel'])c.addEventListener(h,()=>taster.v=taster.h=false);
addEventListener('keydown',e=>{if(tilstand!=='koerer'||dialog())return;const k={ArrowLeft:'v',a:'v',ArrowRight:'h',d:'h'}[e.key];if(k){e.preventDefault();taster[k]=true}else if(e.key==='Escape')pause()});
addEventListener('keyup',e=>{const k={ArrowLeft:'v',a:'v',ArrowRight:'h',d:'h'}[e.key];if(k)taster[k]=false});
$('afsted').onclick=()=>afsted(byer[+document.querySelector('[name=by]:checked').value]);$('videre').onclick=()=>sek?videre():0;$('stigaf').onclick=$('ny').onclick=hjem;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let tt;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3200)};
$('del').onclick=async()=>{const t=tr('Jeg har kørt fra Old Trafford til {by} i rigtig tid. Det tog {tid}. Nu er det din tur.',{by:by.navn,tid:tidTekst(Math.round(sek/60)).replace(/\.$/,'')})+' '+location.origin+location.pathname+'#'+by.id;if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else try{await navigator.clipboard.writeText(t);toast(tr('Udfordringen er kopieret.'))}catch(e){prompt(tr('Kopiér teksten:'),t)}};
// Adressen husker destinationen og hvor langt man er
{const[id,km,s]=location.hash.slice(1).split('/'),i=byer.findIndex(b=>b.id===id);plan(byer[Math.max(0,i)]);nat=(h=>h<8||h>=16)(time());saetSkilte();if(i>=0){document.querySelectorAll('[name=by]')[i].checked=true;const k=+km,t=+s;if(k>0&&t>0&&k<by.km){m=k*1000;sek=t;tilstand='koerer';pause()}}}
new ResizeObserver(maal).observe($('bane'));maal();tal();document.fonts.load('850 20px Archivo');requestAnimationFrame(loekke);
