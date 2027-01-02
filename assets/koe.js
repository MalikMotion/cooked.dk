/* Kø ved lyskrydsene i /koer/, og det føreren gør ved det. Indlæses før koer.js.
   Nogle gange opdager den forreste ikke, at der er blevet grønt. Så dytter føreren, bander i symboler og fægter med armene.
   Hvert lys har q.koe = antal biler foran, q.sov = sekunder fra grønt, til køen er væk foran os, og q.drys = den forreste er faldet i staver.
   Det hele ligger inden for q.vent, så turen tager stadig den rigtige tid. */
let foran=[],udbrud=null;
const roedt=q=>q.roed&&q.holdt<q.vent-q.sov; // lyser der rødt? q.roed betyder, at vi stadig holder
function saetKoe(q,n,a){ // n = lysets nummer, a = byen
 if(!q.roed)return q;q.koe=n?hash(n*5+a)<.85?1+(hash(n*7+a)*3|0):0:2;q.drys=q.koe>0&&(!n||hash(n*11+a)<.62);
 q.sov=q.drys?6.6+hash(n*13+a)*2.8:q.koe?q.koe*.9+.4:0;if(q.drys)q.vent+=4;return q}
function nulstilKoe(){foran=[];udbrud=null}
function flytKoe(dt){
 for(const q of lys)if(q.roed&&q.koe&&!q.sat&&q.m-m<245&&q.m-m>18+q.koe*6.6){q.sat=true;const s=q.m-4.6;
  if(!foran.some(b=>b.d>s-q.koe*6.6-4&&b.d<q.m+40))for(let i=0;i<q.koe;i++)foran.push({d:s-i*6.6,v:0,br:true,f:vaelg(['#f2f2ee','#1d5fa8','#8a8f86','#ffd21f','#46b262','#5b2d7a','#2b2b31'])})}
 foran.sort((a,b)=>b.d-a.d);
 foran.forEach((b,i)=>{const l=lys.find(q=>q.roed&&q.m-4.6>b.d-.6&&q.holdt<q.vent-(foran.length-i)*.9),s=Math.min(l?l.m-4.6:1e9,i?foran[i-1].d-6.6:1e9),maks=Math.min(ved(R.vm,b.d)*1.25,Math.sqrt(4.4*Math.max(0,s-b.d-.05)));
  b.br=maks<b.v-.05||maks<.3;b.v=b.v<maks?Math.min(maks,b.v+2.5*dt):Math.max(maks,b.v-6*dt);b.d+=b.v*dt});
 foran=foran.filter(b=>b.d-m<235&&b.d>m+1&&b.d<R.slut+55)}
/* ---------- Udbruddet ---------- */
const HORN=[[[0,.16]],[[0,.13],[.24,.15]],[[0,.9]],[[0,.12],[.2,.12],[.4,.55]]]; // [start, længde] i sekunder. Lydene laves af scripts/radio/dyt.py
// Armbevægelserne. b(t) giver [x, y, drejning] i håndstørrelser. Plus er udad og nedad. to = begge arme, og dem bruges ikke fra forsædet, hvor man kun ser den venstre arm
const sin=Math.sin,GESTIK={
 hvad:{h:'aaben',b:t=>[.15*sin(t*4.5),-.35*Math.abs(sin(t*8)),.5+.16*sin(t*8)]}, // hvad laver du?
 kom:{h:'flad',b:t=>[.5*sin(t*8.5),.18*Math.cos(t*17),.7*sin(t*8.5-.5)]}, // kom så, kom så
 peg:{h:'peg',b:t=>{const j=Math.max(0,sin(t*7.5))**2;return[-.55*j,-.7*j,-.38-.1*j]}}, // der er GRØNT
 knyt:{h:'knyt',b:t=>[.3*sin(t*19),.14*Math.cos(t*19),.24*sin(t*19-.6)]},
 vaersgo:{h:'flad',b:t=>{const j=.5-.5*Math.cos(t*4.6);return[-.9+1.9*j,-.35*sin(j*3.1),-.75+1.6*j]}}, // værsgo, efter dig
 begge:{h:'aaben',to:true,b:t=>[.12*sin(t*5),-.45*Math.abs(sin(t*5)),.38+.12*sin(t*10)]}, // det er løgn!
 klap:{h:'flad',to:true,ind:true,b:t=>{const j=Math.abs(sin(t*4.6))**.6;return[.95*j,.1*j,-.08+.3*j]}}}; // langsomt klapsalve
const TEGNENE=['#','@','?','%','&','*','$','spiral','lyn','stjerne','kranie'],VARER=2.7;
const poser={};function traek(navn,l){const p=poser[navn]??={b:[],s:null};if(!p.b.length){p.b=l.slice().sort(()=>Math.random()-.5);if(p.b.at(-1)===p.s)p.b.unshift(p.b.pop())}return p.s=p.b.pop()} // aldrig det samme to gange i træk
function eksploder(){const h=traek('horn',HORN.map((_,i)=>i)),n=4+(Math.random()*2|0),s=[];for(let i=0;i<n;i++)s.push(traek('tegn',TEGNENE));s.push(...vaelg([['!'],['!','?'],['!','!']]));
 udbrud={fra:krop.t,g:plads==='p'?traek('enarm',Object.keys(GESTIK).filter(g=>!GESTIK[g].to)):traek('gestik',Object.keys(GESTIK)),h,s,sk:s.map(()=>Math.random()-.5)};if(!rolig.matches)krop.dv+=14;dytLyd(h);vaagenTil=krop.t+15;
 if(plads==='b'&&!svar)svarOejne(['.'.repeat(32)],[vaelg(['raser','maaber'])])}
function utaalmodig(q){if(q.drys&&!roedt(q))vaagenTil=Math.max(vaagenTil,krop.t+4);if(q.drys&&q.holdt>=(q.naeste??=q.vent-q.sov+1.1)&&q.holdt<q.vent-foran.length*.9-.6){q.naeste+=VARER+.35+Math.random()*.3;eksploder()}}
let hornEl=null;
addEventListener('click',()=>{hornEl=new Audio('../assets/radio/dyt1.mp3');hornEl.muted=true;const f=()=>{hornEl.pause();hornEl.currentTime=0;hornEl.muted=false};hornEl.play().then(f,()=>hornEl.muted=false)},{once:true}); // telefoner tillader kun lyd, der er låst op med et tryk
function dytLyd(i){if(!hornEl||!lydTil)return;hornEl.src=`../assets/radio/dyt${i+1}.mp3`;hornEl.volume=.6;hornEl.play().catch(()=>{})}
const hornTid=h=>{const q=HORN[h].at(-1);return q[0]+q[1]},trykker=t=>udbrud&&HORN[udbrud.h].some(([s,d])=>t>=s+.06&&t<s+d+.06);
const loeft=(t,d)=>{if(rolig.matches)return 1;if(t<.1)return-.09*sin(t/.1*Math.PI/2);if(t<d-.34){const u=t-.1;return 1-Math.exp(-u*11)*(1.09*Math.cos(u*15))}const u=klem((d-t)/.34,0,1);return u*u*(3-2*u)}; // tager tilløb, skyder forbi og falder på plads
/* En arm med hånd. o: e = grebet på rattet, fra/elb = skulder og albue, w = ærmets bredde, hs/side = haand(), nav = hornet,
   op = hvor hånden ender, op0/op1 = skulder og albue, når armen er løftet, s = håndens størrelse, pov = håndens hældning, når det er ens egne hænder, ud = 1 hvis udad er mod højre, midt = hvor to hænder mødes */
function arm(hoved,o){
 const u=udbrud,t=u?krop.t-u.fra:0,mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
 const h0=o.pov===undefined?o.e:[o.e[0]-sin(o.pov)*o.hs,o.e[1]+Math.cos(o.pov)*o.hs],forlaeng=(a,b)=>{const g=Math.atan2(b[1]-a[1],b[0]-a[0]);return[b[0]+Math.cos(g)*o.w*.8,b[1]+sin(g)*o.w*.8]}; // h0 = håndleddet
 if(u){const G=GESTIK[u.g],start=G.to||plads==='p'?Math.min(.7,hornTid(u.h)+.12):hoved?.12:9,tg=t-start;
  if((hoved||G.to)&&tg>0&&tg<VARER-start){const l=loeft(tg,VARER-start),b=rolig.matches?G.b(.35):G.b(Math.max(0,tg-.3)),pg=G.h==='peg'&&plads!=='f'?-1:1,k=klem(l,0,1)*klem((tg-.15)/.3,0,1),maal=G.ind?[o.midt[0]+o.ud*o.s*.5,o.midt[1]]:o.op,
    p=mix(h0,[maal[0]+o.ud*pg*b[0]*o.s*k,maal[1]+b[1]*o.s*k],l),f=mix(o.fra,o.op0,klem(l,0,1)),e=mix(o.elb,o.op1,klem(l,0,1)),g=Math.atan2(p[1]-e[1],p[0]-e[0]),c0=Math.cos(g)*o.w*.8,s0=sin(g)*o.w*.8;
   aermet(f,e,[p[0]+c0,p[1]+s0],o.w);x.save();x.translate(...p);x.rotate((g+Math.PI/2)*.45+o.ud*pg*b[2]*k);x.scale(o.ud,1);gesthaand(o.s*(.8+.2*klem(l,0,1.1)),G.h);x.restore();return}
  const slut=hornTid(u.h)+.2;if((!hoved||plads==='p')&&t<slut&&!rolig.matches){const a=klem(t/.07,0,1)*klem((slut-t)/.13,0,1),ned=trykker(t),p=mix(h0,o.nav,a*(ned?1:.86));if(o.pov!==undefined){const z=ned?1:1.12;aermet(o.fra,o.elb,forlaeng(o.elb,p),o.w);x.save();x.translate(...p);x.rotate(o.pov*(1-a*.3));x.scale(o.side*z,z*(1-.2*a));gesthaand(o.hs*1.15,'flad');x.restore();return}aermet(o.fra,o.elb,p,o.w);haand(p,o.elb,o.hs*(ned?1:1.14),o.side);return}}
 if(o.pov!==undefined){aermet(o.fra,o.elb,forlaeng(o.elb,h0),o.w);x.save();x.translate(...o.e);greb(o.hs,o.side,o.pov);x.restore();return}
 aermet(o.fra,o.elb,o.e,o.w);haand(o.e,o.fra,o.hs,o.side)}
function gesthaand(s,h){ // håndleddet er (0,0), og fingrene peger op. Tommelen er til venstre
 const hud=nat?'#d9ae1c':'#ffd21f',sk=nat?'#b98f12':'#eab30c',k=Math.max(2,s*.11),led=[];x.lineCap=x.lineJoin='round';
 const finger=(a,b,v,l,br)=>led.push([a*s,b*s,(a+sin(v)*l)*s,(b-Math.cos(v)*l)*s,br*s]),aaben=h==='aaben',ben=[.78,.92,.86,.66];
 for(let i=0;i<4;i++){const a=-.45+i*.3,v=aaben?(i-1.5)*.24:(i-1.5)*.035;if(h==='aaben'||h==='flad'||h==='peg'&&!i)finger(a,-1.08,v,ben[i]+(h==='peg'?.12:0),.27)}
 if(aaben||h==='flad')finger(-.5,-.42,aaben?-1.05:-.5,.72,.31);
 x.fillStyle=nat?'#b9bcc0':'#fff';x.strokeStyle='#1b0508';x.lineWidth=k;x.beginPath();x.roundRect(-s*.52,-s*.12,s*1.04,s*.46,s*.14);x.fill();x.stroke();
 const flade=()=>{x.beginPath();x.moveTo(-s*.42,0);x.bezierCurveTo(-s*.6,-s*.3,-s*.66,-s*.7,-s*.6,-s*1.12);x.quadraticCurveTo(0,-s*1.32,s*.6,-s*1.1);x.bezierCurveTo(s*.66,-s*.7,s*.56,-s*.3,s*.42,0);x.closePath()};
 const streg=(f,d)=>{x.strokeStyle=f;for(const[a,b,c2,d2,br]of led){x.lineWidth=br+d;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d2);x.stroke()}};
 streg('#1b0508',k*2);flade();x.lineWidth=k*2;x.strokeStyle='#1b0508';x.stroke();streg(hud,0);x.fillStyle=hud;flade();x.fill();
 x.lineWidth=k*.75;x.strokeStyle='#1b0508';
 if(h==='knyt'||h==='peg'){for(let i=h==='peg'?1:0;i<4;i++){x.fillStyle=hud;x.beginPath();x.roundRect((-.63+i*.315)*s,-s*(1.36-Math.abs(i-1.4)*.05),s*.315,s*.66,s*.15);x.fill();x.stroke()}
  x.fillStyle=sk;x.save();x.translate(-s*.6,-s*.72);x.rotate(.16);x.beginPath();x.roundRect(-s*.16,-s*.42,s*.32,s*.78,s*.16);x.fill();x.stroke();x.restore()}
 else{x.strokeStyle='rgba(120,80,0,.55)';x.beginPath();for(let i=0;i<4;i++){const a=(-.45+i*.3)*s;x.moveTo(a-s*.08,-s*1.02);x.quadraticCurveTo(a,-s*1.1,a+s*.08,-s*1.02)}x.stroke()}} // knoerne. Man ser hånden bagfra
/* ---------- Bandeordene ---------- */
function bandetegn(c0,s){ // et tegn i feltet omkring (0,0), s = højden
 const r=s*.42;x.lineCap=x.lineJoin='round';
 if(c0==='spiral'){x.lineWidth=s*.13;x.beginPath();for(let i=0;i<=40;i++){const a=i*.37,q=r*i/40;x.lineTo(Math.cos(a)*q,sin(a)*q)}x.stroke()}
 else if(c0==='lyn'){x.beginPath();for(const[a,b]of[[.25,-1],[-.55,.12],[-.05,.12],[-.3,1],[.58,-.22],[.08,-.22]])x.lineTo(a*r,b*r);x.fill()}
 else if(c0==='stjerne'){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r*1.05;x.lineTo(Math.cos(a)*q,sin(a)*q)}x.fill()}
 else if(c0==='kranie'){const f=x.fillStyle;x.beginPath();x.arc(0,-r*.2,r*.82,0,7);x.fill();x.beginPath();x.roundRect(-r*.45,r*.2,r*.9,r*.75,r*.15);x.fill();x.fillStyle='#fff';for(const a of[-1,1]){x.beginPath();x.arc(a*r*.34,-r*.12,r*.22,0,7);x.fill()}for(const a of[-.16,.1])x.fillRect(a*r,r*.55,r*.08,r*.4);x.fillStyle=f}
 else{x.font=`900 ${s}px Archivo`;x.textAlign='center';x.textBaseline='middle';x.fillText(c0,0,s*.05)}}
function tegnUdbrud(t){
 const u=udbrud;if(!u)return;const d=t-u.fra;if(d>VARER||d<0){udbrud=null;return}
 const ro=rolig.matches,bw=Math.min(W*.58,360,H*.95),n=u.s.length,s=Math.min(bw/(n*.8+1.9),H*.13),bh=s*1.95,[X0,Y0,tx,ty]=plads==='f'?[W*.62,H*.31,W*.56,H*.58]:plads==='p'?[W*.67,H*.34,W*1.01,H*.55]:[Math.min(W*.68,W-bw*.56),H*.37,W/2+Math.min(W*.23,Math.min(W*.385,H*.54)*.72),H*.49];
 const op=ro?1:d<.22?klem(d/.12,0,1)*(1+.14*sin(klem((d-.1)/.12,0,1)*Math.PI)):d>VARER-.18?klem((VARER-d)/.18,0,1):1,ryst2=ro||d>1.5?0:(1.5-d)*1.6;
 if(op>.02){x.save();x.translate(X0+sin(t*61)*ryst2,Y0+sin(t*47)*ryst2);x.scale(op,op);
  // Takket boble med en spids ned mod føreren
  const N=28,kant=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2-Math.PI/2,q=i%2?.84:1.02+.1*hash(i+u.fra|0);kant.push([Math.cos(a)*bw/2*q,sin(a)*bh/2*q])}
  const v2=Math.atan2((ty-Y0)/bh,(tx-X0)/bw),j=((Math.round((v2+Math.PI/2)/(2*Math.PI)*N)%N)+N)%N,le=Math.hypot(tx-X0,ty-Y0);kant[j]=[(tx-X0)*Math.min(1,bh*1.05/le),(ty-Y0)*Math.min(1,bh*1.05/le)];
  x.lineJoin='round';x.beginPath();for(const q of kant)x.lineTo(...q);x.closePath();x.strokeStyle='#1b0508';x.lineWidth=7;x.stroke();x.fillStyle='#fff';x.fill();
  u.s.forEach((c0,i)=>{const e=ro?1:klem((d-.12-i*.055)/.13,0,1);if(!e)return;x.save();x.translate((i-(n-1)/2)*s*.8,u.sk[i]*s*.34);x.rotate(u.sk[i]*.5+(ro?0:sin(t*17+i*2)*.05));const z=e<1?e*1.25:1;x.scale(z,z);x.fillStyle=x.strokeStyle=i%2?'#1b0508':'#d5121e';bandetegn(c0,s);x.restore()});x.restore()}
 // DYT! hopper, hver gang der trykkes på hornet
 const q=HORN[u.h].findLast(([a])=>d>=a+.05)??[0,.2],dd=d-q[0]-.05,sl=q[1]+.3;if(dd>=0&&dd<(ro?1.2:sl)){const[a,b]=plads==='f'?[W*.5,H*.69]:plads==='p'?[W*.24,H*.52]:[W*.25,H*.43],z=ro?1:(.75+.35*Math.min(1,dd/.07)+(dd<q[1]?.05*sin(t*70):0))*klem((sl-dd)/.12,0,1),f=Math.min(W*.12,H*.13,64);
  x.save();x.translate(a,b);x.rotate(-.1);x.scale(z,z);x.font=`900 ${f}px Archivo`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#1b0508';x.lineWidth=f*.24;const T=tr('DYT!');x.strokeText(T,0,0);x.fillStyle='#ffd21f';x.fillText(T,0,0);
  const w=x.measureText(T).width/2+f*.35;x.lineWidth=f*.09;x.lineCap='round';x.strokeStyle='#fff';x.beginPath();for(const e of[-1,1])for(const g of[-.5,0,.5]){x.moveTo(e*w,g*f*.6);x.lineTo(e*(w+f*.3),g*f)}x.stroke();x.restore()}}
