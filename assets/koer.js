/* Køresimulatoren /koer/. Destinationer og køretid kommer fra RUTE i rutekort.js.
   Ruterne i koer/ruter/ er de rigtige veje fra OpenStreetMap (via Overture Maps): sving, rundkørsler, lyskryds, vejnavne og fartgrænser. scripts/ruter/ laver dem.
   Et sekund i spillet er et sekund i virkeligheden. Hvor langt man er nået, står kun i adressen (#cardiff/12.3/900), så man kan genindlæse uden at miste turen. Intet bliver gemt eller sendt. */
const $=id=>document.getElementById(id),c=$('c'),x=c.getContext('2d'),rolig=matchMedia('(prefers-reduced-motion:reduce)');
const byer=RUTE.slice(1).map(([navn,km,,,,,min])=>({navn,km,min,id:BYNR(navn)}));
$('byer').innerHTML=byer.map((b,i)=>`<label><input type="radio" name="by" value="${i}"${i?'':' checked'}>${b.navn}<span>${kmTekst(b.km)}</span><span>${tidTekst(b.min)}</span></label>`).join('');
const STREG=4.5; // meter fra øjet til stopstregen, når bilen holder
const TAB=4; // sekunder, det koster at bremse og komme i gang igen
let lys=[],W=0,H=0,by=byer[0],trafik=1,tilstand='start',m=0,sek=0,v=0,X=0,styr=0,rat=0,biler=[],naesteBil=4,taleTid=0,sidst=0,taelTid=0,ude=0,dyt=0,laas=null;
const taster={v:false,h:false};
let rumAaben=false,lukRum=()=>{}; // handskerum.js
let plads='f',inde=()=>{},lyd=()=>{},radioAaben=false,lukRadio=()=>{}; // pladser.js. plads: f = fører, p = forsædet, b = bagsædet
const klem=(a,b,c)=>Math.max(b,Math.min(c,a)),vaelg=l=>l[Math.random()*l.length|0],hash=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
/* ---------- Ruten ---------- */
const DS=2; // et punkt for hver 2 meter
let R=null; // den hentede rute: x, y = meter fra Old Trafford, th = retning, kr = krumning, hb = vejens højre kant, vb = nødspor, ty = vejtype, vm = fart, tid = sekunder fra start
const hentet={};
async function hent(b){return hentet[b.id]??=fetch('ruter/'+b.id+'.json').then(q=>{if(!q.ok)throw q.status;return q.json()}).catch(e=>{delete hentet[b.id];throw e})}
function glat(a,n){const o=new Float64Array(a.length);let s=0;const N=a.length,g=i=>a[Math.max(0,Math.min(N-1,i))];for(let i=-n;i<=n;i++)s+=g(i);for(let i=0;i<N;i++){o[i]=s/(2*n+1);s+=g(i+n+1)-g(i-n)}return o}
const par=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i],l[i+1]]);return o};
function plan(b,d){
 by=b;$('snitT').textContent=tr('Snit (bil {fart})',{fart:fartTekst(b.km/b.min*60)});
 // Punkterne er gemt som forskelle i decimeter
 const P=[[0,0]];for(let i=0,a=0,c=0;i<d.p.length;i+=2)P.push([(a+=d.p[i])/10,(c+=d.p[i+1])/10]);
 const N=Math.ceil(d.km*1000/DS)+1,x0=new Float64Array(N),y0=new Float64Array(N);let k=0,s=0,l=Math.hypot(P[1][0],P[1][1]),alt=0;for(let i=1;i<P.length;i++)alt+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);const skala=alt/((N-1)*DS);
 for(let i=0;i<N;i++){const t=i*DS*skala;while(k<P.length-2&&s+l<t){s+=l;k++;l=Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])}const u=l?Math.min(1,(t-s)/l):0;x0[i]=P[k][0]+(P[k+1][0]-P[k][0])*u;y0[i]=P[k][1]+(P[k+1][1]-P[k][1])*u}
 const x=glat(glat(x0,3),2),y=glat(glat(y0,3),2),th=new Float64Array(N);
 for(let i=0;i<N;i++){const a=Math.max(0,i-1),e=Math.min(N-1,i+1),q=Math.atan2(x[e]-x[a],y[e]-y[a]);if(!i)th[0]=q;else{let f=q-th[i-1];f-=2*Math.PI*Math.round(f/2/Math.PI);th[i]=th[i-1]+f}}
 const kr=glat(th.map((q,i)=>(th[Math.min(N-1,i+1)]-th[Math.max(0,i-1)])/(2*DS)),2);
 let ty=new Uint8Array(N),hb=new Float64Array(N),vb=new Float64Array(N),gr=new Float64Array(N);
 d.veje.forEach((q,n)=>{const e=Math.min(N,Math.ceil((d.veje[n+1]?.[0]??1e9)/DS));for(let i=Math.floor(q[0]/DS);i<e;i++){ty[i]=q[1];gr[i]=q[2]*.44704;hb[i]=[9.13,9.13,5.48,5.48,2.5][q[1]];vb[i]=q[1]?0:3}});
 for(const q of d.rund)for(let i=Math.max(0,Math.floor(q[0]/DS)-4);i<=Math.min(N-1,q[1]/DS+4);i++)hb[i]=2.5;
 hb=glat(hb,8);vb=glat(vb,20);
 // Skarpe sving uden for rundkørsler er vejkryds: de gamle veje fortsætter ligeud og bagud
 const sving=[],iRund=m=>d.rund.some(q=>m>q[0]-25&&m<q[1]+25);for(let i=12;i<N-12;i++){const f=Math.abs(th[i+10]-th[i-10]);if(f>.85&&ty[i]>1&&!iRund(i*DS)){let n=i;while(n<Math.min(N-12,i+20)&&Math.abs(kr[n+1])>=Math.abs(kr[n]))n++;sving.push(n*DS);i=n+25}}
 // Lyskryds. Placeringen er rigtig, men hvilke der er røde, og hvor længe, er opdigtet. Ventetiden er en del af den rigtige køretid
 lys=d.lys.filter(q=>q<d.km*1000-40).map((p,n)=>({m:p,roed:!n||hash(n+b.km)<.6,vent:10+hash(n*3+b.km)*14,holdt:0,sov:0})).map((q,n)=>saetKoe(q,n,b.km));
 const vent=lys.reduce((s,q)=>s+(q.roed?q.vent+TAB:0),0),vm=new Float64Array(N),tid=new Float64Array(N);
 // Farten: fartgrænsen gange trafikken, langsommere i sving, og bilen bremser i god tid
 const regnUd=f=>{for(let i=0;i<N;i++)vm[i]=Math.min(gr[i]*f,Math.max(4,Math.sqrt(2.4/Math.max(1e-5,Math.abs(kr[i])))));vm[0]=Math.min(vm[0],2);for(let i=N-2;i>=0;i--)vm[i]=Math.min(vm[i],Math.sqrt(vm[i+1]**2+2*1.7*DS));for(let i=1;i<N;i++){vm[i]=Math.min(vm[i],Math.sqrt(vm[i-1]**2+2*1.6*DS));tid[i]=tid[i-1]+DS/((vm[i]+vm[i-1])/2)}return tid[N-1]};
 let a=.4,e=1;for(let i=0;i<14;i++){trafik=(a+e)/2;regnUd(trafik)>b.min*60-vent?a=trafik:e=trafik}regnUd(trafik);
 // Kan bilen ikke nå det lovligt, bliver nogle af lysene grønne
 for(let n=lys.length-1,o=tid[N-1]+vent-b.min*60;n>0&&o>15;n--)if(lys[n].roed){lys[n].roed=false;o-=lys[n].vent+TAB}
 R={d,N,x,y,th,kr,ty,hb,vb,gr,vm,tid,sving,rund:d.rund.map(q=>({a:q[0],b:q[1],x:q[2],y:q[3],r:q[4],ude:par(q[5]),oe:par(q[6])})),slut:b.km*1000};
}
const ved=(a,d)=>{const q=klem(d/DS,0,R.N-1.001),i=q|0;return a[i]+(a[i+1]-a[i])*(q-i)},type=d=>R?R.ty[klem(Math.round(d/DS),0,R.N-1)]:2,iRing=(d,k=0)=>R.rund.find(q=>d>q.a-k&&d<q.b+k),vej=d=>{let o=R.d.veje[0];for(const q of R.d.veje)if(q[0]<=d)o=q;else break;return o};
function maal(){const d=Math.min(devicePixelRatio||1,2);W=$('bane').clientWidth;H=$('bane').clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0)}
const time=()=>{const q=new URLSearchParams(location.search).get('time');return q!==null?+q:+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/London'}).format()};
let nat=false;const FARVER=()=>nat?{himmel:'#0b2033',graes:['#0d3d22','#0b361e'],bakke:'#0a2c1b',vej:'#2a2a30',rabat:'#26352a',streg:'#d8d8d0',tree:'#0a2a18',hus:'#3b1014',lys:'#ffd21f'}:{himmel:'#a3b5bd',graes:['#4f9f68','#479460'],bakke:'#3f8a56',vej:'#44454d',rabat:'#757b74',streg:'#eef1f1',tree:'#1a5238',hus:'#8d352c',lys:'#ffe28a'};

/* ---------- Tegningen ---------- */
let hor=0,F=0,cx=0,kam={x:0,y:0,c:1,s:0,t:0},zmaks=250;const HOEJ=1.5; // øjenhøjde i meter
const Z=[];for(let z=1.2;z<260;z*=z<14?1.16:1.075)Z.push(z);let ZN=Z;
// Fra kortet til ruden. r = meter til højre for bilen, f = meter fremad
const cam=(X1,Y1)=>{const a=X1-kam.x,b=Y1-kam.y;return[a*kam.c-b*kam.s,a*kam.s+b*kam.c]};
const sted=(X0,z)=>{const d=m+z,t=ved(R.th,d);return cam(ved(R.x,d)+X0*Math.cos(t),ved(R.y,d)-X0*Math.sin(t))};
const pt=(X0,z)=>{const[r,f]=sted(X0,z);return f<.8||z>zmaks?null:{x:cx+r*F/f,y:hor+HOEJ*F/f,k:F/f}};
const py=f=>hor+HOEJ*F/f;
function flade(l,farve){ // en flade på jorden, klippet ved kofangeren
 const o=[];for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];if(a[1]>=.9)o.push(a);if((a[1]>=.9)!==(b[1]>=.9)){const u=(.9-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*u,.9])}}
 if(o.length<3)return;x.fillStyle=farve;x.beginPath();for(const[r,f]of o)x.lineTo(cx+r*F/f,hor+HOEJ*F/f);x.fill()}
function kamera(){
 const t=ved(R.th,m+3),C=X+.4-(plads==='p'?.7:0);kam={t,c:Math.cos(t),s:Math.sin(t),x:ved(R.x,m)+C*Math.cos(t),y:ved(R.y,m)-C*Math.sin(t)};
 zmaks=250;for(const z of Z)if(Math.abs(ved(R.th,m+z)-t)>1.75){zmaks=z;break}ZN=Z.filter(z=>z<=zmaks&&m+z<R.slut+60)}
function baand(a,b,farve){flade([...ZN.map(z=>sted(a(m+z),z)),...ZN.map(z=>sted(b(m+z),z)).reverse()],farve)}
function streger(X0,f,fra){ // stiplet: 2 meter streg og 7 meter luft
 for(let s=Math.floor(m/9)*9;s<m+130;s+=9){const a=Math.max(1.2,s-m),b=s+2.6-m;if(b<=a||b>zmaks||ved(R.hb,s)<fra)continue;flade([sted(X0-.08,a),sted(X0+.08,a),sted(X0+.08,b),sted(X0-.08,b)],f)}}
const paaJord=l=>l.map(q=>cam(q[0],q[1]));
function skilt(X0,z,l1,l2,f){const q0=pt(X0,z);if(!q0||q0.k<4)return;const k=q0.k,X1=q0.x,y=q0.y,w=4.6*k,h=1.9*k,o=y-4.3*k;x.fillStyle='#1b0508';x.fillRect(X1-w*.36,o,.14*k,4.3*k);x.fillRect(X1+w*.33,o,.14*k,4.3*k);x.fillStyle='#fff';x.fillRect(X1-w/2-.1*k,o-.1*k,w+.2*k,h+.2*k);x.fillStyle=f;x.fillRect(X1-w/2,o,w,h);if(k<9)return;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';for(const[t,yy]of[[l1,.3],[l2,.72]]){let s=.62*k;x.font='850 '+s+'px Archivo';const b=x.measureText(t).width;if(b>w*.92){s*=w*.92/b;x.font='850 '+s+'px Archivo'}x.fillText(t,X1,o+h*yy)}}
const TVAER=['#1d5fa8','#fff','#ffd21f','#8a8f86','#1b0508'];
function ansigt(X1,y,r,i,t){x.fillStyle='#1b0508';x.beginPath();x.arc(X1,y,r+2.5,0,7);x.fill();x.fillStyle='#ffd21f';x.beginPath();x.arc(X1,y,r,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=r*.15;x.lineCap='round';const sover=i===2,blink=sover||(t+i*1.7)%4.3<.13;x.beginPath();for(const s of[-1,1]){if(blink){x.moveTo(X1+s*r*.36-r*.14,y-r*.12);x.lineTo(X1+s*r*.36+r*.14,y-r*.12)}else{x.moveTo(X1+s*r*.36,y-r*.3);x.lineTo(X1+s*r*.36,y)}}x.moveTo(X1-r*.36,y+r*.52);x.quadraticCurveTo(X1,y+r*(sover?.5:.16),X1+r*.36,y+r*.52);x.stroke()}
function landskab(F1){
 const ringe=R.rund.filter(q=>q.b>m-60&&q.a<m+250),kryds=lys.filter(q=>q.m+11>m+1.6&&q.m<m+zmaks),retMod=z=>Math.abs(ved(R.th,m+z)-kam.t)<.5;
 // Sidevejene i skarpe sving: ligeud ad den gamle vej og bagud ad den nye
 for(const s of R.sving)if(s>m-30&&s<m+230)for(const[d,ret]of[[s-14,1],[s+14,-1]]){const t=ved(R.th,d),X1=ved(R.x,d),Y1=ved(R.y,d),h=(w,l)=>cam(X1+Math.sin(t)*l*ret+Math.cos(t)*w,Y1+Math.cos(t)*l*ret-Math.sin(t)*w);flade([h(-2.4,0),h(6.1,0),h(6.1,240),h(-2.4,240)],F1.rabat);flade([h(-1.9,0),h(5.6,0),h(5.6,240),h(-1.9,240)],F1.vej)}
 // Rundkørsler: asfalt rundt om en grøn ø
 
 const lige=kryds.filter(q=>q.m-m>-9&&retMod(q.m-m+6)&&!iRing(q.m+6,4)),tvaers=(a,b,f)=>{a=Math.max(1.2,a);if(b>a){x.fillStyle=f;x.fillRect(0,py(b),W,py(a)-py(b))}};
 for(const q of lige){const z=q.m-m;tvaers(z+.9,z+11.1,F1.rabat);tvaers(z+1.5,z+10.5,F1.vej)}
 for(const q of ringe){flade(paaJord(q.ude),F1.vej);flade(paaJord(q.oe),F1.bakke)}
 const h=d=>ved(R.hb,d),v0=d=>ved(R.vb,d),byen=d=>type(d)===3?1:0;
 baand(d=>-2.4-v0(d),d=>h(d)+.7,F1.rabat);baand(d=>-1.83-v0(d),d=>h(d)+.1,F1.vej);
 // Dækspor og himlens genskin på den våde asfalt, og fortovene i byen
 for(const l of[-.78,.78,2.9,4.4])baand(d=>l-.24,d=>h(d)>l+.5?l+.24:l-.24,nat?'rgba(0,0,0,.2)':'rgba(20,22,28,.17)');baand(d=>-1.83-v0(d),d=>h(d)+.1,glans());
 baand(d=>-2.5-v0(d)-1.9*byen(d),d=>-2.5-v0(d)+.45*byen(d),nat?'#33383c':'#a3a39c');baand(d=>h(d)+.6,d=>h(d)+.6+1.9*byen(d),nat?'#33383c':'#a3a39c');baand(d=>-2.08-v0(d),d=>-2.08-v0(d)+.15*byen(d),nat?'#565c60':'#cfcfc8');baand(d=>h(d)+.45,d=>h(d)+.45+.15*byen(d),nat?'#565c60':'#cfcfc8');
 baand(()=>-1.9,()=>-1.76,F1.streg);baand(d=>h(d)-.07,d=>h(d)+.07,F1.streg);streger(1.83,F1.streg,4.6);streger(5.48,F1.streg,8.8);
 for(const q of lige){const z=q.m-m;tvaers(z+1.5,z+10.5,F1.vej);tvaers(z+1.5,z+10.5,glans())}
 for(const q of kryds){const z=q.m-m;if(z>1.2&&z<zmaks)flade([sted(-1.76,z),sted(Math.min(1.75,h(q.m)),z),sted(Math.min(1.75,h(q.m)),z+.45),sted(-1.76,z+.45)],F1.streg)}
 // Ting langs vejen og biler, bagfra og frem
 const ting=[],naer=z=>z>1.6&&z<zmaks;
 for(let n=Math.ceil((m-15)/17);n*17<m+zmaks;n++){const d=n*17,z=d-m,ty=type(d),a=hash(n),b=hash(n+.5);
  if(d>R.slut+40||iRing(d,16)||Math.abs(ved(R.kr,d))>.02||kryds.some(q=>d>q.m-5&&d<q.m+17)||R.sving.some(q=>Math.abs(q-d)<24))continue;
  const ve=-5.5-v0(d),ho=h(d)+4;
  const fri=![0,17].some(e=>iRing(d+e,16)||kryds.some(q=>d+e>q.m-5&&d+e<q.m+17)||R.sving.some(q=>Math.abs(q-d-e)<24));
  if(ty===3){ting.push([z+.3,()=>hus(d,-1,7.6+v0(d),n,F1)],[z+.3,()=>hus(d,1,h(d)+5.6,n+.3,F1)]);if(z>4&&n%2)ting.push([z-.1,()=>lampe(-2.5,z,F1)]);
   if(fri)for(const[l,i]of[[e=>-4.5-v0(e),0],[e=>h(e)+2.6,.3]])ting.push([z+.1,()=>hash(n+i+.6)>.45?raekke(d+.6,12,l,.85,.25,'#9a5a48','#c9bfae',0):raekke(d+.6,12,l,1.15,.7,'#2b6344','#417f58',.22)])}
  else{if(ty===2&&fri)for(const l of[e=>-3.9-v0(e),e=>h(e)+2.3])if(hash(n+(l(d)>0?.9:.4))>.25)ting.push([z+.1,()=>raekke(d,17.2,l,1.25,1,'#2f6a49','#4b8a61',.35)]);if(a>.42)ting.push([z,()=>trae(ve-1-a*9,z,5.5+b*5,F1,n)]);if(b>.42)ting.push([z,()=>trae(ho+1+b*10,z,5.5+a*5,F1,n+.5)]);if(ty===2&&hash(n+.2)>.8||ty===1&&hash(n+.2)>.93)ting.push([z,()=>faar(ve-2-a*5,z)]);if(ty<2&&z>2)ting.push([z,()=>{const q=pt(h(d)+1.1,z);if(q){x.fillStyle='#c9ccc9';x.fillRect(q.x-.06*q.k,q.y-.8*q.k,.12*q.k,.8*q.k)}}])}}
 for(const s of skilte)if(naer(s.m-m)&&!iRing(s.m,12))ting.push([s.m-m,()=>skilt(-5.6-v0(s.m),s.m-m,s.a,s.b,s.f)]);
 for(const q of ringe){const z0=q.a-38-m;if(naer(z0))ting.push([z0,()=>rundtavle(-3.4,z0)]);const e0=ved(R.x,q.a),e1=ved(R.y,q.a),l=Math.hypot(q.x-e0,q.y-e1),n=Math.min(6.5,l);for(let i=0;i<3;i++){const d=i?q.a+i*22:q.a;if(i&&d>q.b-8||q.r<14&&i)break;const X1=ved(R.x,d),Y1=ved(R.y,d),L=Math.hypot(q.x-X1,q.y-Y1)||1,[r2,f2]=cam(X1+(q.x-X1)/L*n,Y1+(q.y-Y1)/L*n);if(f2>2.5&&f2<200)ting.push([f2,()=>pile(r2,f2)])}
  const[r1,f1]=cam(q.x,q.y);if(f1>3&&f1<200)ting.push([f1,()=>{const k0=F/f1,X1=cx+r1*k0,y=hor+HOEJ*k0,k=k0*(q.r>25?2.2:1);x.fillStyle='#d9dcd4';x.fillRect(X1-.8*k,y-1.5*k,1.6*k,1.5*k);x.fillRect(X1-1.05*k,y-1.75*k,2.1*k,.3*k);x.fillStyle='#1b0508';if(k>14){x.font='800 '+.3*k+'px Archivo';x.textAlign='center';x.textBaseline='middle';x.fillText(tr('Pokal'),X1,y-1*k);x.fillText(tr('mangler'),X1,y-.6*k)}}])}
 for(const q of kryds){const z=q.m-m,l=lige.includes(q);if(naer(z+12)&&l)ting.push([z+12,()=>{signal(-2.9,z+12,q);signal(Math.max(3.6,h(q.m)+1.1),z+12,q)}]);else if(naer(z+7))ting.push([z+7,()=>signal(-2.9,z+7,q)]);
  if(q.roed&&l)for(let i=0;i*2.6<q.vent-q.sov-6;i++){const ret=i%2?-1:1,X0=ret*(-34+13*(q.holdt-i*2.6)),zz=z+(ret>0?8:4.2);if(q.holdt>i*2.6&&Math.abs(X0)<40&&zz>2)ting.push([zz,()=>tvaer(X0,zz,TVAER[i%5],ret)])}}
 for(const q of biler)if(naer(q.z))ting.push([q.z,()=>bil(q,F1)]);
 for(const q of foran){const z=q.d-m;if(naer(z))ting.push([z,()=>bil({x:0,z,f:q.f,br:q.br},F1)])}
 if(ved(R.hb,m+20)>8)baand(d=>h(d)+1.02,d=>h(d)+1.2,'#c9ccc9');
 ting.sort((a,b)=>b[0]-a[0]).forEach(q=>q[1]())}
// Hvid tavle med tre pile til venstre på øen, og det blå skilt før rundkørslen
function pile(r1,f1){const k=F/f1,X1=cx+r1*k,y=hor+HOEJ*k;x.fillStyle='#1b0508';x.fillRect(X1-1.9*k,y-1.6*k,3.8*k,1.2*k);x.strokeStyle='#fff';x.lineWidth=.24*k;x.lineCap='butt';x.lineJoin='miter';x.beginPath();for(const a of[-1.1,0,1.1]){x.moveTo(X1+(a+.3)*k,y-1.45*k);x.lineTo(X1+(a-.3)*k,y-1*k);x.lineTo(X1+(a+.3)*k,y-.55*k)}x.stroke()}
function rundtavle(X0,z){const q=pt(X0,z);if(!q||q.k<4)return;const k=q.k,y=q.y-2.7*k;x.fillStyle='#1b0508';x.fillRect(q.x-.06*k,y,.12*k,2.7*k);x.fillStyle='#1d5fa8';x.beginPath();x.arc(q.x,y,.62*k,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=.13*k;x.lineCap='butt';for(let i=0;i<3;i++){const a=i*2.094;x.beginPath();x.arc(q.x,y,.34*k,a,a+1.35);x.stroke();const b=a+1.5,c=Math.cos(b),d=Math.sin(b);x.fillStyle='#fff';x.beginPath();x.moveTo(q.x+(c*.34-d*.2)*k,y+(d*.34+c*.2)*k);x.lineTo(q.x+c*.52*k,y+d*.52*k);x.lineTo(q.x+c*.16*k,y+d*.16*k);x.fill()}}
function tegn(t){
 const F1=FARVER(),bund=H*(plads==='b'?.62:plads==='p'?.74:.8);hor=H*(plads==='b'?.37:plads==='p'?.4:.43)+krop.dyk*H*.0035;F=Math.min(W*.95,H*1.05);cx=W/2;if(R)kamera();
 affjedring(t);const sk=plads==='f'?-W*.1:plads==='p'?W*.1:0;x.save();x.translate(cx,hor);x.scale(1.04,1.04);x.rotate(-krop.kraeng*.011);x.translate(-cx,-hor);
 himmel(t);jord(F1);x.fillStyle=nat?'rgba(0,10,8,.14)':'rgba(20,70,40,.09)';
 for(let s=Math.floor(m/24)*24-24;s<m+120;s+=24){const a=Math.max(1.2,s-m),b=Math.min(260,s+12-m);if(b>a)x.fillRect(-60,py(b),W+120,py(a)-py(b))}
 if(R)landskab(F1);
 if(nat){const g=x.createLinearGradient(0,bund,0,hor);g.addColorStop(0,'rgba(255,240,170,.3)');g.addColorStop(1,'rgba(255,240,170,0)');x.fillStyle=g;x.beginPath();x.moveTo(cx-W*.42,bund);x.lineTo(cx-W*.05,hor);x.lineTo(cx+W*.05,hor);x.lineTo(cx+W*.42,bund);x.fill()}
 x.restore();
 regn(t,bund);
 // Bilen indefra, med motorhjelmen i rødt. Selve grafikken ligger i grafik.js
 if(plads==='b'){x.save();x.beginPath();rudeForan(bund);x.clip();x.translate(cx,0);x.scale(.84,1);x.translate(-cx,0)}
 forende(bund-krop.dyk*.6,sk);rude(t,bund);if(plads==='b'){x.restore();inde(t,bund);return tegnUdbrud(t)}
 pude(bund);stolper(bund,plads==='f'?1:-1);spejlet(t,cx+sk*.75);plads==='p'?inde(t,bund):foererplads(t,bund);tegnUdbrud(t)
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
function saetSkilte(){skilte=[];const f=km=>type(km*1000)===3?'#d5121e':type(km*1000)?'#14663a':'#1d5fa8';
 skilte.push({m:150,a:'Old Trafford',b:tr('Farvel'),f:'#14663a'});for(let km=3;km<by.km-1;km+=km<10?3:6)skilte.push({m:km*1000,a:by.navn,b:kmTekst(by.km-km),f:f(km)});
 for(let i=0,km=5;km<by.km-3;km+=11,i++)skilte.push({m:km*1000-400,...[{a:'Championship',b:tr('Lige ud')},{a:'Europa',b:tr('Forkert vej')},{a:tr('Rasteplads'),b:tr('Undskyldninger')}][i%3],f:'#d5121e'})}
function sig(t,tid=5){$('tale').textContent=t;$('tale').classList.remove('gps');$('tale').classList.add('vis');taleTid=tid}
function adresse(){history.replaceState(null,'',location.pathname+location.search+'#'+by.id+(m>50?'/'+(m/1000).toFixed(2)+'/'+Math.round(sek):''))}
const kl=ms=>new Date(ms).toLocaleTimeString(SPROGKODE,{hour:'2-digit',minute:'2-digit'});
// Hvor mange sekunder resten af turen tager i den fart, trafikken har
const rest=()=>R?R.tid[R.N-1]-ved(R.tid,m)+lys.reduce((s,q)=>s+(q.roed&&q.m>m?q.vent-q.holdt+TAB:0),0):by.min*60;
function tal(){$('fart').textContent=fartTekst(v*3.6);$('snit').textContent=sek>5?fartTekst(m/sek*3.6):fartTekst(0);const r=by.km-m/1000;$('igen').textContent=r<1?(ENGELSK?Math.round(r*1093.6/10)*10+' yards':Math.round(r*100)*10+' m'):r<10?(ENGELSK?(r/1.609344).toFixed(1)+' miles':r.toFixed(1).replace('.',',')+' km'):kmTekst(r);$('fremme').textContent=kl(Date.now()+rest()*1000);$('vejen').style.width=m/by.km/10+'%';if(R){const q=vej(m),n=iRing(m)?tr('Rundkørsel'):q[3]||tr(q[1]===4?'Rampe':'Vej uden navn');$('vejnavn').textContent=n;$('vejnavn').className=q[1]===0?'motor':/^A\d/.test(n)?'a':'';$('graense').textContent=q[2];$('graense').title=tr('Fartgrænse i mph')}}
async function vaagen(til){try{if(til&&!laas&&navigator.wakeLock){laas=await navigator.wakeLock.request('screen');laas.onrelease=()=>laas=null}else if(!til&&laas){await laas.release();laas=null}}catch(e){laas=null}}
function vis(k){for(const id of['start','pause','slut'])$(id).hidden=id!==k}
async function afsted(b,m0=0,s0=0){
 let d;try{d=await hent(b)}catch(e){return toast(tr('Vejen kunne ikke hentes. Prøv igen.'))}plan(b,d);lukRum();lukRadio();lyd(true);m=m0;sek=s0;v=0;X=0;styr=rat=0;biler=[];nulstilKoe();naesteBil=4;ude=dyt=0;for(const q of lys)if(q.m<m+5)q.roed=false;saetSkilte();nat=(h=>h<8||h>=16)(time());tilstand='koerer';vis('');vaagen(true);c.focus({preventScroll:true});scrollTo(0,0);tal();adresse();sig(tr('Næste stop: {by}. Vi er der kl. {kl}.',{by:b.navn,kl:kl(Date.now()+rest()*1000)}),6)}
function pause(){if(tilstand!=='koerer')return;$('tale').classList.remove('vis');tilstand='pause';v=0;lyd(false);taster.v=taster.h=false;adresse();vaagen(false);$('pauseT').textContent=tr('Du er kørt {km} og mangler {rest}. Turen kører ikke videre uden dig.',{km:kmTekst(m/1000),rest:kmTekst(by.km-m/1000)});vis('pause');$('videre').focus({preventScroll:true})}
function videre(){if(tilstand!=='pause')return;tilstand='koerer';vis('');lyd(true);vaagen(true);c.focus({preventScroll:true})}
function hjem(){tilstand='start';lyd(false);vis('start');m=sek=v=0;vaagen(false);history.replaceState(null,'',location.pathname+location.search);tal()}
function fremme(){tilstand='slut';v=0;lyd(false);tal();$('tale').classList.remove('vis');vaagen(false);const min=sek/60,forskel=Math.round(min-by.min),s=fartTekst(m/sek*3.6);
 $('slutH').textContent=tr('Du nåede {by}.',{by:by.navn});$('slutT').textContent=tr('Du kørte {km} på {tid}. Det er {fart} i snit.',{km:kmTekst(by.km),tid:tidTekst(Math.round(min)).replace(/\.$/,''),fart:s})+' '+(forskel>1?tr('En bil gør det {n} min. hurtigere.',{n:forskel}):tr('Det er lige så hurtigt som en bil.'));
 $('slutJ').textContent=tr('Kampen er først i næste sæson. Holdet bliver siddende i bilen.');history.replaceState(null,'',location.pathname+location.search+'#'+by.id);vis('slut');$('ny').focus({preventScroll:true})}
function trin(dt){
 sek+=dt;const ty=type(m),maks=ved(R.vm,m+v*.4)*(ude?.35:1),kr=ved(R.kr,m);
 v+=v<maks?Math.min(maks-v,(v<14?2.4:1.6)*dt):-Math.min(v-maks,6*dt);
 // Rødt lys: bilen bremser selv og holder ved stregen eller bag køen, til der er grønt, og køen kører (koe.js)
 flytKoe(dt);const bag=foran.at(-1);if(bag)v=Math.min(v,Math.max(0,bag.v+(bag.d-5.6-m)*.5));
 const rl=lys.find(q=>q.roed&&q.m-STREG>m-1);let holder=false;
 if(rl){const d=(bag&&bag.d<rl.m?Math.min(bag.d-5.6,rl.m-STREG):rl.m-STREG)-m;if(d<.5||rl.holdt){v=0;holder=true;rl.holdt+=dt;utaalmodig(rl);if(rl.holdt>=rl.vent)rl.roed=false}else v=Math.min(v,Math.max(.6,Math.sqrt(5*d)))}
 const maal=plads==='f'?(taster.h?1:0)-(taster.v?1:0):0;styr+=(maal-styr)*Math.min(1,dt*5);const f=Math.min(1,v/11);
 // Bilen trækker til siden, og svingene skubber lidt til den
 const traek=.17*Math.sin(m/190)+.12*Math.sin(m/67+1)-klem(v*v*kr,-2.6,2.6)*.22;
 X=klem(X+(styr*1.9+traek)*f*dt,-3.4,Math.max(3.2,ved(R.hb,m)));if(plads!=='f')X-=X*Math.min(1,dt*2);rat+=(styr*.6+klem(kr*14,-1.7,1.7)-rat)*Math.min(1,dt*7);m+=v*dt;
 ude=X<-1.7-.5*ved(R.vb,m)||X>ved(R.hb,m)-.4?1:0;
 // Biler
 if(!holder)naesteBil-=dt;if(naesteBil<0){const mo=ty<2,f0=vaelg(['#fff','#1b0508','#1d5fa8','#8a8f86','#ffd21f','#46b262']),stor=hash(sek)>.82;naesteBil=3+Math.random()*9;if(ty===4||iRing(m,40));else if(!mo)biler.push({x:3.65,z:249,v:-R.gr[Math.round(m/DS)]*.8,mod:true,f:f0,stor});else if(v>10)biler.push({x:Math.random()>.35?3.65:7.3,z:1.8,v:v+3+Math.random()*6,f:f0,stor:false})}
 for(const q of biler){const venter=q.mod&&rl&&roedt(rl)&&m+q.z>rl.m+13&&m+q.z<rl.m+20;q.z+=((venter?0:q.v)-v)*dt;if(q.x<4&&X>1.35&&q.z>2&&q.z<9&&!q.dyt){q.dyt=true;v*=.55}}
 biler=biler.filter(q=>q.z>1.7&&q.z<251&&!(q.mod&&(ved(R.hb,m+q.z)>7||ved(R.hb,m+q.z)<4.4))&&(q.mod||ved(R.hb,m+q.z)>7));
 if(m>=by.km*1000){m=by.km*1000;fremme()}
}
const dialog=()=>document.querySelector('dialog[open]');
function loekke(t){const dt=Math.min((t-sidst)/1000||0,.25);sidst=t;
 if(tilstand==='koerer'&&!dialog()){for(let r=dt;r>0;r-=.05)if(tilstand==='koerer')trin(Math.min(.05,r));taelTid-=dt;if(taelTid<0){taelTid=.25;tal()}if(Math.floor(sek/10)!==Math.floor((sek-dt)/10))adresse()}
 if(taleTid>0&&(taleTid-=dt)<=0)$('tale').classList.remove('vis');tegn(t/1000);requestAnimationFrame(loekke)}
for(const[id,k]of[['v','v'],['h','h']]){const b=$(id),ned=n=>{taster[k]=n;b.classList.toggle('nede',n)};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(f){}ned(true)});for(const h of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(h,()=>ned(false));b.addEventListener('contextmenu',e=>e.preventDefault());b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();ned(true)}});b.addEventListener('keyup',()=>ned(false))}
// Man kan også holde fingeren på venstre eller højre side af ruden
c.addEventListener('pointerdown',e=>{if(tilstand!=='koerer'||plads!=='f')return;e.preventDefault();const k=e.offsetX<W/2?'v':'h';taster.v=taster.h=false;taster[k]=true;try{c.setPointerCapture(e.pointerId)}catch(f){}});
for(const h of['pointerup','pointercancel'])c.addEventListener(h,()=>taster.v=taster.h=false);
addEventListener('keydown',e=>{if(tilstand!=='koerer'||dialog())return;const k={ArrowLeft:'v',a:'v',ArrowRight:'h',d:'h'}[e.key];if(k){e.preventDefault();taster[k]=true}else if(e.key==='Escape')rumAaben?lukRum():radioAaben?lukRadio():pause()});
addEventListener('keyup',e=>{const k={ArrowLeft:'v',a:'v',ArrowRight:'h',d:'h'}[e.key];if(k)taster[k]=false});
$('afsted').onclick=()=>afsted(byer[+document.querySelector('[name=by]:checked').value]);$('videre').onclick=()=>sek?videre():0;$('stigaf').onclick=$('ny').onclick=hjem;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let tt;const toast=t=>{$('toast').textContent=t;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,3200)};
$('del').onclick=async()=>{const t=tr('Jeg har kørt fra Old Trafford til {by} i rigtig tid. Det tog {tid}. Nu er det din tur.',{by:by.navn,tid:tidTekst(Math.round(sek/60)).replace(/\.$/,'')})+' '+location.origin+location.pathname+'#'+by.id;if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else try{await navigator.clipboard.writeText(t);toast(tr('Udfordringen er kopieret.'))}catch(e){prompt(tr('Kopiér teksten:'),t)}};
// Adressen husker destinationen og hvor langt man er
{const[id,km,s]=location.hash.slice(1).split('/'),i=byer.findIndex(b=>b.id===id),b=byer[Math.max(0,i)];by=b;nat=(h=>h<8||h>=16)(time());$('snitT').textContent=tr('Snit (bil {fart})',{fart:fartTekst(b.km/b.min*60)});if(i>=0)document.querySelectorAll('[name=by]')[i].checked=true;
 const k=+km,t=+s,igen=i>=0&&k>0&&t>0&&k<b.km;if(igen)vis('');hent(b).then(d=>{if(tilstand!=='start')return;plan(b,d);saetSkilte();if(igen){m=k*1000;sek=t;for(const q of lys)if(q.m<m+5)q.roed=false;tilstand='koerer';pause();tal()}}).catch(()=>vis('start'))}
new ResizeObserver(maal).observe($('bane'));maal();tal();document.fonts.load('850 20px Archivo');requestAnimationFrame(loekke);
