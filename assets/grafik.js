/* Det, man ser i /koer/: himmel, huse, hække, træer, biler og bilens forende. koer.js bestemmer, hvor tingene står, og kalder funktionerne her.
   Husene er rigtige kasser i rummet med facaden mod vejen. Alt falmer mod disen, jo længere væk det er, og alt følger bilens affjedring (krop). */
/* ---------- Farver ---------- */
const hex=c=>{const n=parseInt(c.length===4?c.slice(1).replace(/./g,'$&$&'):c.slice(1),16);return[n>>16,n>>8&255,n&255]},bland=(a,b,u)=>{const p=hex(a),q=hex(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*u).toString(16).padStart(2,'0')).join('')};
const toner={};
function tone(c,z=0){ // en farve i afstanden z: mørkere om natten og blegere ude i disen
 const s=Math.round(12*(1-Math.exp(-z/(nat?120:190)))),n=c+s+nat;return toner[n]??=bland(nat?bland(c,'#0b1c2b',.7):c,nat?'#0e2536':'#a9babf',s/12*.85)}
/* ---------- Bilens vægt: næsen dykker ved bremsning, karrosseriet krænger i sving ---------- */
const krop={dyk:0,dv:0,kraeng:0,kv:0,pend:0,pv:0,ryk:0,v0:0,t:0};
function affjedring(t){
 const dt=klem(t-krop.t,0,.05);krop.t=t;if(!dt||!R)return;if(rolig.matches){krop.dyk=krop.kraeng=krop.pend=0;return}
 const a=klem((v-krop.v0)/dt,-7,4);krop.v0=v;krop.ryk+=(a-krop.ryk)*Math.min(1,dt*8);
 const side=klem(v*v*ved(R.kr,m),-3.2,3.2),bump=Math.min(1,v/16)*(Math.sin(t*5.3)*.5+Math.sin(t*8.9+1)*.35+Math.sin(t*13.1)*.25)*(ude?5:.55);
 const fj=(p,v,maal,w,z)=>{krop[v]+=(w*w*(maal-krop[p])-2*z*w*krop[v])*dt;krop[p]+=krop[v]*dt};
 fj('dyk','dv',-krop.ryk*.55+bump,8,.34);fj('kraeng','kv',side*.4,6,.4);fj('pend','pv',-side*.13+krop.kraeng*.03,7.5,.09)}
/* ---------- Kasser i rummet ---------- */
const rum=d=>{const t=ved(R.th,d),c=Math.cos(t),s=Math.sin(t),a=ved(R.x,d),b=ved(R.y,d);return(l,u,h=0)=>{const q=cam(a+l*c+u*s,b-l*s+u*c);return[q[0],q[1],h]}}; // l = meter til højre for vejen, u = meter fremad, h = højde
function plade(l,f){const o=[];for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];if(a[1]>=.9)o.push(a);if((a[1]>=.9)!==(b[1]>=.9)){const u=(.9-a[1])/(b[1]-a[1]);o.push([a[0]+(b[0]-a[0])*u,.9,a[2]+(b[2]-a[2])*u])}}
 if(o.length<3)return;x.fillStyle=f;x.beginPath();for(const[r,g,h]of o)x.lineTo(cx+r*F/g,hor+(HOEJ-h)*F/g);x.fill()}
const MURE=['#a8503c','#96483a','#b4664a','#e8dfcc','#d9cfba','#a8503c'],DOERE=['#d5121e','#1d3f6e','#1f5a41','#3a2a2c','#d5121e'];
function hus(d,side,front,n,F1){ // et dobbelthus. side: -1 venstre, 1 højre. front = facadens afstand fra vejens midte
 const P=rum(d),z=Math.max(0,d-m),L=12.5,D=7.5,h=4.9+hash(n)*.5,rh=2.5,Q=(l,u,hh)=>P(side*l,u,hh),mur=MURE[hash(n+5)*6|0],taet=z<75,A=front,B=front+D,tag='#4a4247';
 const flad=(u0,u1,h0,h1,f,l=A)=>plade([Q(l,u0,h0),Q(l,u1,h0),Q(l,u1,h1),Q(l,u0,h1)],f);
 plade([Q(A-1.2,-.5),Q(A-1.2,L+.5),Q(A,L+.5),Q(A,-.5)],tone(nat?'#40604a':'#3b7d50',z)); // skyggen foran huset
 plade([Q(A,0,0),Q(B,0,0),Q(B,0,h),Q((A+B)/2,0,h+rh),Q(A,0,h)],tone(bland(mur,'#1b0508',.3),z)); // gavlen
 flad(0,L,0,h,tone(mur,z));
 plade([Q(A-.35,-.3,h-.12),Q(A-.35,L+.3,h-.12),Q((A+B)/2,L+.3,h+rh),Q((A+B)/2,-.3,h+rh)],tone(tag,z));
 if(taet){flad(-.3,L+.3,h-.25,h-.05,tone('#f2efe6',z),A-.36);plade([Q(A-.35,-.3,h-.12),Q((A+B)/2,-.3,h+rh),Q((A+B)/2,-.3,h+rh-.28),Q(A-.1,-.3,h-.3)],tone('#f2efe6',z))}
 // Skorstenen på rygningen
 const s0=L/2-.6,s1=L/2+.6,sm=(A+B)/2;plade([Q(sm-.45,s0,h+rh-.5),Q(sm+.45,s0,h+rh-.5),Q(sm+.45,s0,h+rh+1.1),Q(sm-.45,s0,h+rh+1.1)],tone('#6d3429',z));flad(s0,s1,h+rh-.5,h+rh+1.1,tone('#8d4536',z),sm-.45);
 if(z>150)return;
 // To boliger med dør, karnap og vinduer ovenpå
 const rude2=(u0,u1,h0,h1,i,l=A)=>{const lys=nat?hash(n*7+i)>.38:hash(n*7+i)>.8,glas=lys?(nat?'#ffcf4d':'#ffe6a3'):nat?'#14293a':tone('#5d7480',z);if(taet)flad(u0-.12,u1+.12,h0-.14,h1+.12,tone('#f4f1e8',z),l-.01);flad(u0,u1,h0,h1,lys&&nat?bland(glas,'#0e2536',Math.min(.5,z/240)):glas,l-.02);if(z<42){const um=(u0+u1)/2;flad(um-.05,um+.05,h0,h1,tone('#f4f1e8',z),l-.03);flad(u0,u1,h1-.48,h1-.4,tone('#f4f1e8',z),l-.03)}};
 for(const e of[0,1]){const q=u=>e?L-u:u,par=(a,b)=>e?[q(b),q(a)]:[a,b],[d0,d1]=par(4.55,5.5);
  flad(d0,d1,.1,2.2,tone(DOERE[hash(n+e+2)*5|0],z));if(taet){flad(d0-.25,d1+.25,2.3,2.48,tone('#f4f1e8',z),A-.5);if(z<42)flad(d0+.22,d1-.22,1.35,1.95,nat?'#ffcf4d':tone('#bcd0d6',z),A-.02)}
  const[k0,k1]=par(.9,3.5);if(taet){plade([Q(A,k0,0),Q(A-.7,k0+.35,0),Q(A-.7,k0+.35,2.5),Q(A,k0,2.5)],tone(bland(mur,'#1b0508',.22),z));flad(k0+.35,k1-.35,0,2.5,tone(mur,z),A-.7);plade([Q(A,k0-.1,2.9),Q(A,k1+.1,2.9),Q(A-.85,k1-.2,2.45),Q(A-.85,k0+.2,2.45)],tone(tag,z));rude2(k0+.5,k1-.5,.85,2.2,e,A-.7)}else rude2(k0,k1,.85,2.2,e);
  const[a,b]=par(1.2,3.1),[a2,b2]=par(4.3,5.6);rude2(a,b,3.15,4.4,e+2);rude2(a2,b2,3.3,4.4,e+4)}}
function raekke(d,laengde,l0,hoejde,bredde,f,top,ujaevn){ // en mur eller en hæk langs vejen. l0(d) = afstanden fra vejens midte
 const z=Math.max(0,d-m),n=z<70?4:2,ned=[],op=[],bag=[];for(let i=0;i<=n;i++){const e=Math.min(R.slut+60,d+laengde*i/n),P=rum(e),l=l0(e),s=Math.sign(l),h=hoejde*(1+(ujaevn?(hash(Math.round(e)+.7)-.5)*ujaevn:0));ned.push(P(l,0,0));op.unshift(P(l,0,h));bag.push(P(l+s*bredde,0,h))}
 plade([...ned,...op],tone(f,z));plade([...op.slice().reverse(),...bag.slice().reverse()],tone(top,z));const P=rum(d),l=l0(d),s=Math.sign(l);plade([P(l,0,0),P(l+s*bredde,0,0),P(l+s*bredde,0,hoejde),P(l,0,hoejde)],tone(bland(f,'#1b0508',.25),z))}
function skygge(X1,y,r,a=.28){x.fillStyle=`rgba(10,12,14,${a})`;x.beginPath();x.ellipse(X1,y,r,Math.max(1,r*.16),0,0,7);x.fill()}
function skaer(X1,y,w,h,f){if(h<2)return;const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,f);g.addColorStop(1,f[0]==='#'?f.slice(0,7)+'00':f.replace(/[\d.]+\)$/,'0)'));x.save();x.translate(X1,y+h*.35);x.scale(w*.9,h*.75);x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()} // genskin i den våde vej
function trae(X0,z,h,F1,n=0){const q0=pt(X0,z);if(!q0)return;const k=q0.k,X1=q0.x,y=q0.y,sv=rolig.matches?0:Math.sin(krop.t*1.1+n)*.05*h*k*.3,hk=h*k;
 skygge(X1,y,hk*.32);x.fillStyle=tone('#4b3a33',z);x.beginPath();x.moveTo(X1-hk*.045,y);x.quadraticCurveTo(X1-hk*.02,y-hk*.3,X1-hk*.02+sv*.4,y-hk*.6);x.lineTo(X1+hk*.02+sv*.4,y-hk*.6);x.quadraticCurveTo(X1+hk*.02,y-hk*.3,X1+hk*.05,y);x.fill();
 if(hk>50){x.strokeStyle=tone('#4b3a33',z);x.lineWidth=hk*.02;x.beginPath();x.moveTo(X1,y-hk*.33);x.lineTo(X1+hk*.14+sv*.4,y-hk*.52);x.moveTo(X1,y-hk*.4);x.lineTo(X1-hk*.13+sv*.4,y-hk*.56);x.stroke()}
 const B=[[-.21,.52,.17],[.22,.54,.16],[0,.5,.17],[-.13,.7,.19],[.14,.71,.18],[.01,.84,.16]];
 for(const[f,dx,dy,s]of[['#1c4a33',0,0,1],['#2a6644',-.025,.035,.8],['#3f8257',-.055,.075,.46]]){if(s<.5&&hk<26)break;x.fillStyle=tone(f,z);x.beginPath();B.forEach(([a,b,r],i)=>{const R1=r*s*(.88+hash(n+i)*.28)*hk,u=X1+(a+dx)*hk+sv*b,o=y-(b+dy)*hk;x.moveTo(u+R1,o);x.arc(u,o,R1,0,7)});x.fill()}}
function faar(X0,z){const q0=pt(X0,z);if(!q0)return;const k=q0.k,X1=q0.x,y=q0.y,S=tone('#2a2024',z);skygge(X1,y,.75*k,.22);x.fillStyle=S;for(const a of[-.38,-.22,.2,.36])x.fillRect(X1+a*k,y-.4*k,.08*k,.4*k);x.fillStyle=tone('#e9e6da',z);x.beginPath();for(const[a,b,r]of[[-.34,.62,.27],[-.1,.72,.3],[.18,.7,.3],[.4,.6,.25],[0,.52,.3]]){x.moveTo(X1+(a+r)*k,y-b*k);x.arc(X1+a*k,y-b*k,r*k,0,7)}x.fill();x.fillStyle=S;x.beginPath();x.ellipse(X1-.62*k,y-.66*k,.14*k,.21*k,.5,0,7);x.fill();x.beginPath();x.ellipse(X1-.47*k,y-.8*k,.12*k,.05*k,-.3,0,7);x.fill()}
function lampe(X0,z,F1){const q0=pt(X0,z);if(!q0)return;const k=q0.k,X1=q0.x,y=q0.y,h=7.2*k;x.strokeStyle=tone('#55585c',z);x.lineCap='round';x.lineWidth=Math.max(1,.15*k);x.beginPath();x.moveTo(X1,y);x.lineTo(X1,y-h*.9);x.quadraticCurveTo(X1,y-h,X1+.5*k,y-h);x.lineTo(X1+1.5*k,y-h-.05*k);x.stroke();x.lineWidth=Math.max(1,.24*k);x.beginPath();x.moveTo(X1,y);x.lineTo(X1,y-1.1*k);x.stroke();const a=X1+1.7*k,b=y-h;
 if(nat){const r=Math.max(5,2.3*k),g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'rgba(255,205,110,.75)');g.addColorStop(1,'rgba(255,205,110,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r);skaer(a+.3*k,y,1.1*k,2.4*k,'rgba(255,205,110,.2)')}
 x.fillStyle=nat?'#ffe3a0':tone('#e8eceb',z);x.beginPath();x.ellipse(a,b,.42*k,.13*k,0,0,7);x.fill()}
function signal(X0,z,q){const q0=pt(X0,z);if(!q0||q0.k<3)return;const k=q0.k,X1=q0.x,y=q0.y,h=2.5*k,w=.62*k,rod=roedt(q),gul=rod&&q.vent-q.sov-q.holdt<1.3,o=y-h-1.55*k;skygge(X1,y,.35*k);x.fillStyle=tone('#3a3a40',z);x.fillRect(X1-.07*k,y-h,.14*k,h);
 x.fillStyle=tone('#f2efe6',z*.5);x.beginPath();x.roundRect(X1-w*.72,o-.12*k,w*1.44,1.94*k,.12*k);x.fill();x.fillStyle='#17171a';x.beginPath();x.roundRect(X1-w*.6,o,w*1.2,1.7*k,.1*k);x.fill();
 for(const[n,f,paa]of[[0,'#ff3b2f',rod],[1,'#ffb61f',gul],[2,'#4be07a',!rod]]){const Y=o+(.3+n*.55)*k,r=.2*k;if(paa){const g=x.createRadialGradient(X1,Y,r*.6,X1,Y,r*(nat?6:3.6));g.addColorStop(0,f+'99');g.addColorStop(1,f+'00');x.fillStyle=g;x.fillRect(X1-r*6,Y-r*6,r*12,r*12);skaer(X1,y,.5*k,1.8*k,f+(nat?'55':'2e'))}
  x.fillStyle=paa?f:'#35302f';x.beginPath();x.arc(X1,Y,r,0,7);x.fill();if(paa&&k>12){x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(X1-r*.25,Y-r*.25,r*.35,0,7);x.fill()}x.strokeStyle='#050506';x.lineWidth=Math.max(1,.07*k);x.beginPath();x.arc(X1,Y,r*1.12,Math.PI*1.02,-.06);x.stroke()}}
/* ---------- Andre biler ---------- */
function tvaer(X0,z,f,ret){const q0=pt(X0,z);if(!q0)return;const k=q0.k,X1=q0.x,y=q0.y;skygge(X1,y,2.4*k);x.save();x.translate(X1,y);x.scale(ret*k,k);const K=tone(f,z);
 x.fillStyle=K;x.beginPath();x.moveTo(-2.1,-.28);x.quadraticCurveTo(-2.18,-.8,-1.95,-.92);x.quadraticCurveTo(-1.5,-.98,-1.25,-1.02);x.quadraticCurveTo(-.8,-1.48,-.35,-1.5);x.quadraticCurveTo(.5,-1.52,.72,-1.34);x.lineTo(1.15,-.96);x.quadraticCurveTo(1.95,-.88,2.08,-.66);x.lineTo(2.12,-.28);x.closePath();x.fill();
 x.fillStyle='rgba(0,0,0,.16)';x.fillRect(-2.1,-.5,4.2,.22);x.fillStyle=nat?'#16303f':'#3c4f5a';x.beginPath();x.moveTo(-1.05,-1);x.quadraticCurveTo(-.72,-1.38,-.35,-1.4);x.lineTo(-.05,-1.4);x.lineTo(-.05,-1);x.fill();x.beginPath();x.moveTo(.05,-1.4);x.quadraticCurveTo(.5,-1.42,.62,-1.3);x.lineTo(.95,-1);x.lineTo(.05,-1);x.fill();
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.03;x.beginPath();x.moveTo(0,-1);x.lineTo(.02,-.4);x.stroke();x.fillStyle='#fff3c0';x.fillRect(1.92,-.76,.17,.14);x.fillStyle='#ff4438';x.fillRect(-2.12,-.82,.1,.2);
 const dr=(krop.t*9)%6.283;for(const a of[-1.28,1.3]){x.fillStyle='#141416';x.beginPath();x.arc(a,-.33,.35,0,7);x.fill();x.fillStyle='#9a9da1';x.beginPath();x.arc(a,-.33,.2,0,7);x.fill();x.strokeStyle='#141416';x.lineWidth=.05;x.beginPath();for(let i=0;i<5;i++){const u=dr+i*1.257;x.moveTo(a,-.33);x.lineTo(a+Math.cos(u)*.2,-.33+Math.sin(u)*.2)}x.stroke()}x.restore()}
function bil(q,F1){const q0=pt(q.x,q.z);if(!q0)return;const k=q0.k,X1=q0.x,y=q0.y,S=q.stor,w=(S?2.35:1.78)*k,h=(S?3:1.46)*k,z=q.z,lg=S?7:4,u=z/(z+lg),K=tone(q.f,z),moerk=tone(bland(q.f,'#1b0508',.34),z),x2=a=>cx+(a-cx)*u,y2=b=>hor+(b-hor)*u,hop=rolig.matches?0:Math.sin(krop.t*8+q.x+h*0)*.012*k;
 skygge(X1,y,w*.66,.42);
 // Siden, man kan se, går ind mod forsvindingspunktet
 const s=X1>cx?-1:1,e=X1+s*w*.49,S4=(l,f)=>{x.fillStyle=f;x.beginPath();for(const[a,b]of l)x.lineTo(a,b);x.fill()},top=y-h+hop;
 if(Math.abs(x2(e)-e)>1.5){if(S)S4([[e,y-.35*k],[e,top],[x2(e),y2(top)],[x2(e),y2(y-.35*k)]],moerk);else{const sk=y-h*.6,t2=u+(1-u)*.3,t3=u+(1-u)*.78,M=(a,b,g)=>[cx+(a-cx)*g,hor+(b-hor)*g],ti=X1+s*w*.38;S4([[e,y-.28*k],[e,sk],M(e,y-h*.56,u),M(e,y-.28*k,u)],moerk);S4([M(e,sk,.985),M(ti,top+h*.04,t3+.12),M(ti,top+h*.06,t2+.1),M(e,sk,t2)],nat?'#122836':tone('#34454f',z))}
  x.fillStyle='#101012';for(const g of[u+(1-u)*.82,u+(1-u)*.2]){const a=cx+(e-cx)*g,b=hor+(y-hor)*g,r=.33*k*g;x.beginPath();x.ellipse(a,b-r,Math.max(1,r*Math.min(.8,Math.abs(x2(e)-e)/(lg*k*.5))),r,0,0,7);x.fill()}}
 x.fillStyle='#101012';for(const a of[-1,1]){x.beginPath();x.roundRect(X1+a*w*.36-w*.1,y-.46*k,w*.2,.46*k,.06*k);x.fill()}
 if(S){x.fillStyle=K;x.beginPath();x.roundRect(X1-w/2,top,w,h-.34*k,.1*k);x.fill();x.fillStyle=nat?'#16303f':tone('#3c4f5a',z);x.beginPath();x.roundRect(X1-w*.42,top+h*(q.mod?.14:.08),w*.84,h*(q.mod?.36:.1),.08*k);x.fill();if(q.mod){x.fillStyle='rgba(255,255,255,.14)';x.beginPath();x.moveTo(X1-w*.3,top+h*.14);x.lineTo(X1-w*.05,top+h*.14);x.lineTo(X1-w*.2,top+h*.5);x.lineTo(X1-w*.42,top+h*.5);x.fill();x.fillStyle=tone('#2a2a2f',z);x.fillRect(X1-w*.3,y-h*.34,w*.6,h*.1);for(const a of[-1,1])x.fillRect(X1+a*w*.56-w*.035,top+h*.2,w*.07,h*.16)}else{x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=Math.max(1,.04*k);x.beginPath();x.moveTo(X1,top+h*.2);x.lineTo(X1,y-.5*k);x.stroke()}}
 else{const sk=y-h*.6+hop;x.fillStyle=K;x.beginPath();x.moveTo(X1-w*.44,sk+h*.02);x.quadraticCurveTo(X1-w*.36,top,X1-w*.27,top);x.lineTo(X1+w*.27,top);x.quadraticCurveTo(X1+w*.36,top,X1+w*.44,sk+h*.02);x.fill();
  x.fillStyle=nat?'#16303f':tone('#3c4f5a',z);x.beginPath();x.moveTo(X1-w*.39,sk);x.lineTo(X1-w*.28,top+h*.07);x.lineTo(X1+w*.28,top+h*.07);x.lineTo(X1+w*.39,sk);x.fill();if(!nat){x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.moveTo(X1-w*.24,top+h*.07);x.lineTo(X1-w*.04,top+h*.07);x.lineTo(X1-w*.18,sk);x.lineTo(X1-w*.36,sk);x.fill()}
  if(q.mod&&k>14){x.fillStyle='#0f1519';for(const a of[-.17,.17]){x.beginPath();x.arc(X1+a*w,sk-h*.13,h*.085,0,7);x.fill();x.fillRect(X1+a*w-h*.12,sk-h*.07,h*.24,h*.07)}}
  x.fillStyle=K;x.beginPath();x.moveTo(X1-w*.47,sk);x.lineTo(X1+w*.47,sk);x.quadraticCurveTo(X1+w*.52,y-h*.4,X1+w*.5,y-.27*k);x.lineTo(X1-w*.5,y-.27*k);x.quadraticCurveTo(X1-w*.52,y-h*.4,X1-w*.47,sk);x.fill();x.fillStyle='rgba(255,255,255,.2)';x.fillRect(X1-w*.45,sk,w*.9,Math.max(1,.035*k));
  x.fillStyle=moerk;x.beginPath();x.roundRect(X1-w*.49,y-h*.33,w*.98,h*.15,.05*k);x.fill();if(q.mod){x.fillStyle='#17171a';x.beginPath();x.roundRect(X1-w*.24,y-h*.47,w*.48,h*.12,.04*k);x.fill()}x.fillStyle=K;for(const a of[-1,1]){x.beginPath();x.ellipse(X1+a*w*.56,sk-h*.02,w*.075,h*.06,0,0,7);x.fill()}}
 const ly=S?y-h*.2:y-h*.45+hop;for(const a of[-1,1]){const lx=X1+a*w*.39;x.fillStyle=q.mod?'#fff6d2':q.br?'#ff4a38':'#e5281e';x.beginPath();x.ellipse(lx,ly,w*(S?.06:.085),h*(S?.03:q.mod?.065:.055),a*(q.mod?.25:0),0,7);x.fill();if(nat||q.mod||q.br){const r=(q.mod?nat?1.05:.45:q.br?(nat?.75:.42):.5)*k,g=x.createRadialGradient(lx,ly,0,lx,ly,r);g.addColorStop(0,q.mod?'rgba(255,246,205,.8)':nat?'rgba(255,60,45,.6)':'rgba(255,60,45,.42)');g.addColorStop(1,q.mod?'rgba(255,246,205,0)':'rgba(255,60,45,0)');x.fillStyle=g;x.fillRect(lx-r,ly-r,2*r,2*r)}skaer(lx,y,w*.15,(nat?1.9:.9)*k,q.mod?`rgba(255,246,205,${nat?.4:.2})`:`rgba(255,60,45,${nat?.35:.16})`)}
 if(k>9){x.fillStyle=q.mod?'#f6f6f0':'#ffd21f';x.fillRect(X1-.26*k,y-(S?.62:.52)*k,.52*k,.12*k)} // engelske nummerplader: hvid foran, gul bagpå
 if(v>6||q.mod){x.fillStyle=nat?'rgba(150,170,185,.07)':'rgba(235,240,242,.11)';for(const a of[-1,1]){x.beginPath();x.ellipse(X1+a*w*.52,y-.12*k,w*.26,.24*k,0,0,7);x.fill()}}} // vandet, hjulene kaster op
/* ---------- Himlen og horisonten ---------- */
function himmel(t){
 const g=x.createLinearGradient(0,0,0,hor);if(nat){g.addColorStop(0,'#071523');g.addColorStop(1,'#173247')}else{g.addColorStop(0,'#7d919b');g.addColorStop(.6,'#a5b6bd');g.addColorStop(1,'#cbd5d5')}x.fillStyle=g;x.fillRect(-60,-60,W+120,H+120);
 for(const[lag,f,fart]of[[0,nat?'#10283b':'#93a5ad',.5],[1,nat?'#1a3850':'#b7c4c9',.62]]){x.fillStyle=f;for(let i=0;i<7;i++){const n=i+lag*31,s=H*(.05+hash(n+9)*.05),B=W*1.5+s*8,X1=((hash(n+3)*B-kam.t*F*fart-t*(2+lag*2))%B+B)%B-s*4,y=hor*(.1+lag*.16+hash(n+20)*.42);x.beginPath();x.ellipse(X1+s*1.5,y+s*.3,s*3.2,s*.42,0,0,7);for(let j=0;j<5;j++){const r=s*(.5+hash(n+j*3)*.55),a=X1+j*s*.8;x.moveTo(a+r,y);x.arc(a,y-r*.15,r,0,7)}x.fill()}}
 const bakke=(f,a,b,w,p)=>{x.fillStyle=f;x.beginPath();x.moveTo(-60,hor+3);for(let i=-60;i<=W+72;i+=12){const q=i/F+kam.t;x.lineTo(i,hor-H*(a+b*Math.sin(q*w+p)+b*.5*Math.sin(q*w*2.3+p*2)))}x.lineTo(W+72,hor+3);x.fill()};
 bakke(nat?'#122c3d':'#9fb2b3',.05,.022,3.1,1);bakke(nat?'#0e2832':'#7fa08f',.03,.014,5.2,3);bakke(nat?'#0b2529':'#5f8f74',.012,.006,13,.5)}
function jord(F1){const g=x.createLinearGradient(0,hor,0,H*.8),f=F1.graes[0];g.addColorStop(0,nat?'#12303a':'#8fb09c');g.addColorStop(.12,bland(f,nat?'#12303a':'#8fb09c',.45));g.addColorStop(.45,f);x.fillStyle=g;x.fillRect(-60,hor,W+120,H-hor+60)}
function glans(){const g=x.createLinearGradient(0,hor,0,hor+(H-hor)*.75);g.addColorStop(0,nat?'rgba(40,70,92,.75)':'rgba(203,213,213,.75)');g.addColorStop(.25,nat?'rgba(40,70,92,.3)':'rgba(190,203,206,.34)');g.addColorStop(1,'rgba(120,140,150,.05)');return g} // den våde vej spejler himlen
/* ---------- Bilen set indefra ---------- */
function forende(bund,sk){ // motorhjelmen. Man sidder ikke midt i bilen, så den er forskudt til den anden side
 x.save();x.translate(sk,0);const b=bund,g=x.createLinearGradient(0,b-H*.065,0,b+H*.04);g.addColorStop(0,nat?'#8d0c16':'#f0454c');g.addColorStop(.22,nat?'#7d0b14':'#d9141f');g.addColorStop(1,nat?'#45070d':'#96091a');
 const kant=()=>{x.beginPath();x.moveTo(W*-.03,H);x.lineTo(0,b+H*.03);x.bezierCurveTo(W*.04,b-H*.03,W*.14,b-H*.052,W*.26,b-H*.058);x.quadraticCurveTo(W*.5,b-H*.07,W*.74,b-H*.058);x.bezierCurveTo(W*.86,b-H*.052,W*.96,b-H*.03,W,b+H*.03);x.lineTo(W*1.03,H);x.closePath()};
 kant();x.fillStyle=g;x.fill();x.strokeStyle='#1b0508';x.lineWidth=3;x.stroke();
 x.save();kant();x.clip();for(const s of[-1,1]){const q=a=>W/2+s*W*a;x.fillStyle='rgba(30,0,5,.22)';x.beginPath();x.moveTo(q(.235),b-H*.07);x.quadraticCurveTo(q(.3),b-H*.02,q(.37),b+H*.06);x.lineTo(q(.345),b+H*.06);x.quadraticCurveTo(q(.28),b-H*.02,q(.222),b-H*.07);x.fill();x.fillStyle=nat?'rgba(255,255,255,.05)':'rgba(255,255,255,.2)';x.beginPath();x.moveTo(q(.212),b-H*.07);x.quadraticCurveTo(q(.265),b-H*.02,q(.33),b+H*.06);x.lineTo(q(.3),b+H*.06);x.quadraticCurveTo(q(.245),b-H*.02,q(.205),b-H*.07);x.fill()}
 x.fillStyle=nat?'rgba(255,255,255,.05)':'rgba(255,255,255,.16)';x.beginPath();x.ellipse(W*.5,b-H*.052,W*.19,H*.009,0,0,7);x.fill();x.restore();x.restore()}
function pude(bund,f0='#3a2f33',f1='#150a0d'){ // instrumentbrættets polstrede top
 const y=bund+H*.035,g=x.createLinearGradient(0,y-H*.03,0,H);g.addColorStop(0,nat?'#241b20':f0);g.addColorStop(.3,nat?'#150d11':'#241a1e');g.addColorStop(1,f1);x.fillStyle=g;x.beginPath();x.moveTo(-9,H+9);x.lineTo(-9,y+H*.015);x.quadraticCurveTo(W/2,y-H*.045,W+9,y+H*.015);x.lineTo(W+9,H+9);x.fill();x.strokeStyle=nat?'rgba(255,255,255,.07)':'rgba(255,255,255,.16)';x.lineWidth=2;x.beginPath();x.moveTo(-9,y+H*.017);x.quadraticCurveTo(W/2,y-H*.043,W+9,y+H*.017);x.stroke();
 x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;x.beginPath();x.moveTo(-9,y+H*.05);x.quadraticCurveTo(W/2,y-H*.005,W+9,y+H*.05);x.stroke()}
function stolper(bund,s){ // taget og stolperne. Den nærmeste er bred, den fjerne smal. s: 1 = den nære er til højre
 const q=a=>s>0?a*W:W-a*W,st=(l,f)=>{x.fillStyle=f;x.beginPath();for(const[a,b]of l)x.lineTo(q(a),b);x.fill()};
 st([[1.02,-9],[.9,-9],[.915,0],[.99,bund+H*.06],[1.02,bund+H*.06]],'#1b0508');st([[1.02,-9],[.925,-9],[1.005,bund+H*.06],[1.02,bund+H*.06]],nat?'#241b20':'#40343a');
 st([[-.02,-9],[.055,-9],[.045,0],[-.01,bund*.86],[-.02,bund*.86]],'#1b0508');st([[-.02,-9],[.035,-9],[-.02,bund*.6]],nat?'#241b20':'#40343a');
 x.fillStyle=nat?'#1c1418':'#33282d';x.beginPath();x.moveTo(0,-9);x.lineTo(0,H*.022);x.quadraticCurveTo(W/2,H*.004,W,H*.022);x.lineTo(W,-9);x.fill()}
const metal=(y,r,a,b)=>{const g=x.createLinearGradient(0,y-r,0,y+r);g.addColorStop(0,a);g.addColorStop(1,b);return g};
function urskive(X1,y,r,andel,tekst){x.fillStyle='#0c0c0f';x.beginPath();x.arc(X1,y,r,0,7);x.fill();x.strokeStyle=nat?'#7d8b94':'#6b6b74';x.lineWidth=r*.07;x.stroke();x.strokeStyle=nat?'#ffb08a':'#e9e9ea';x.lineWidth=Math.max(1,r*.05);x.lineCap='butt';x.beginPath();for(let i=0;i<=8;i++){const a=2.5+i/8*4.42,l=i%2?.8:.72;x.moveTo(X1+Math.cos(a)*r*.9,y+Math.sin(a)*r*.9);x.lineTo(X1+Math.cos(a)*r*l,y+Math.sin(a)*r*l)}x.stroke();const a=2.5+klem(andel,0,1)*4.42;x.strokeStyle='#ff2b38';x.lineCap='round';x.lineWidth=r*.08;x.beginPath();x.moveTo(X1-Math.cos(a)*r*.15,y-Math.sin(a)*r*.15);x.lineTo(X1+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74);x.stroke();x.fillStyle='#2b2b30';x.beginPath();x.arc(X1,y,r*.14,0,7);x.fill()}
function krans(r,f=1){ // selve ratkransen i et felt, hvor midten er (0,0)
 x.lineWidth=r*.2;x.strokeStyle='#17171a';x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.lineWidth=r*.145;x.strokeStyle='#3d3d45';x.stroke();x.lineWidth=r*.05;x.strokeStyle='#5f5f69';x.beginPath();x.arc(0,0,r*1.03,0,7);x.stroke()}
function eger(r){ // tre eger og navet
 x.fillStyle='#2b2b31';x.strokeStyle='#17171a';x.lineWidth=r*.03;for(const a of[Math.PI+.16,-.16,Math.PI/2]){x.save();x.rotate(a);x.beginPath();x.moveTo(r*.2,-r*.17);x.quadraticCurveTo(r*.5,-r*.07,r*.93,-r*.1);x.lineTo(r*.93,r*.1);x.quadraticCurveTo(r*.5,r*.07,r*.2,r*.17);x.closePath();x.fill();x.stroke();x.restore()}
 x.fillStyle=metal(0,r*.34,'#4a4a53','#26262b');x.beginPath();x.roundRect(-r*.38,-r*.3,r*.76,r*.58,r*.2);x.fill();x.stroke()}
function foererplads(t,bund){ // instrumenter, rat og dine egne hænder
 const rr=Math.min(H*.215,W*.27),ry=H+rr*.06,h=krop.dyk*.5;
 x.fillStyle=nat?'#1c1317':'#2b2125';x.beginPath();x.moveTo(cx-rr*1.12,H+9);x.bezierCurveTo(cx-rr*1.02,ry-rr*1.06,cx-rr*.6,ry-rr*1.13,cx,ry-rr*1.13);x.bezierCurveTo(cx+rr*.6,ry-rr*1.13,cx+rr*1.02,ry-rr*1.06,cx+rr*1.12,H+9);x.fill();x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=2;x.stroke();
 const top=ry-rr*.5;urskive(cx-rr*.4,top,rr*.3,v*2.237/120);urskive(cx+rr*.4,top,rr*.3,v<.5?.11:.2+((v%9)/9)*.38);
 // Ventilen i højre side
 const vx=W-Math.min(W*.085,70),vy=bund+H*.1,vr=Math.min(H*.032,W*.045);x.fillStyle='#0f0f12';x.beginPath();x.ellipse(vx,vy,vr*1.15,vr,0,0,7);x.fill();x.strokeStyle='#4f4f58';x.lineWidth=2.5;x.stroke();x.lineWidth=1.5;x.beginPath();for(const a of[-.45,0,.45]){x.moveTo(vx-vr*.9,vy+a*vr);x.lineTo(vx+vr*.9,vy+a*vr)}x.stroke();
 x.save();x.translate(cx,ry+h);x.save();x.rotate(rat);krans(rr);eger(rr);
 x.fillStyle='#ffd21f';x.beginPath();x.arc(0,-rr*.02,rr*.2,0,7);x.fill();x.strokeStyle='#1b0508';x.lineWidth=rr*.035;x.stroke();x.lineCap='round';x.beginPath();for(const s of[-1,1]){x.moveTo(s*rr*.07,-rr*.09);x.lineTo(s*rr*.07,-rr*.03)}x.moveTo(-rr*.085,rr*.085);x.quadraticCurveTo(0,rr*.01,rr*.085,rr*.085);x.stroke();x.restore();
 // Hænderne følger rattet et stykke og glider så tilbage i kransen
 const d=klem(rat*.7,-.55,.55),gs=rr*.37,tlf=8+klem(H*.42,140,230)*.66+gs;for(const s of[-1,1]){const a=-Math.PI/2+s*.86+d,e=[Math.cos(a)*rr*1.03,Math.sin(a)*rr*1.03],gx=s<0?Math.max(-rr*1.4,tlf-cx):Math.min(rr*1.4,W-cx-gs*1.2);
  arm(s>0,{pov:-s*.3+d*.6,e,fra:[s*rr*1.75,rr*1.5],elb:[s*rr*1.42,rr*.45],w:rr*.34,hs:rr*.27,side:s,nav:[s*rr*.1,rr*.16],op:[gx,H*.66-ry],op0:[gx+s*rr*.7,rr*.9],op1:[gx+s*rr*.5,-rr*.05],s:gs,ud:s,midt:[rr*.2,H*.66-ry]})}
 x.restore()}
function aermet(a,b,e,w){const q=Math.hypot(e[0]-b[0],e[1]-b[1])||1,u=[e[0]-(e[0]-b[0])/q*w*.95,e[1]-(e[1]-b[1])/q*w*.95],vej=()=>{x.beginPath();x.moveTo(...a);x.quadraticCurveTo(b[0],b[1],u[0],u[1]);x.stroke()};x.lineCap='round';x.strokeStyle='#1b0508';x.lineWidth=w+5;vej();x.strokeStyle=nat?'#8f0e18':'#b90e19';x.lineWidth=w;vej();x.save();x.translate(-w*.1,-w*.12);x.strokeStyle=nat?'#a8121d':'#d5121e';x.lineWidth=w*.66;vej();x.restore()}
function haand(e,fra,s,side=-1){ // set fra håndryggen: manchet, håndryg, fire fingre om kransen og en tommel
 const g=Math.atan2(e[1]-fra[1],e[0]-fra[0]),hud=nat?'#d9ae1c':'#ffd21f',sk=nat?'#b98f12':'#eab30c';x.save();x.translate(...e);x.rotate(g);x.scale(1,side);x.strokeStyle='#1b0508';x.lineJoin='round';x.lineWidth=Math.max(2,s*.1);
 x.fillStyle=nat?'#b9bcc0':'#fff';x.beginPath();x.roundRect(-s*1.62,-s*.64,s*.46,s*1.28,s*.16);x.fill();x.stroke();
 x.fillStyle=sk;x.beginPath();x.ellipse(-s*.12,s*.62,s*.5,s*.2,-.5,0,7);x.fill();x.stroke();
 x.fillStyle=hud;x.beginPath();x.moveTo(-s*1.2,-s*.46);x.quadraticCurveTo(-s*.5,-s*.72,s*.1,-s*.62);x.lineTo(s*.1,s*.56);x.quadraticCurveTo(-s*.6,s*.66,-s*1.2,s*.46);x.closePath();x.fill();x.stroke();
 for(let i=0;i<4;i++){const y=(-.62+i*.3)*s,l=[.36,.44,.42,.32][i]*s;x.beginPath();x.roundRect(-s*.1,y,l,s*.31,s*.15);x.fill();x.stroke()}x.fillRect(-s*.2,-s*.53,s*.2,s*1);x.restore()}
function greb(s,side,v){ // en hånd om rattet, set af den, der selv kører. (0,0) er kransen, op er væk fra én selv. Fingrene går over kransen og om bag den, tommelen ligger på indersiden
 const hud=nat?'#d9ae1c':'#ffd21f',sk=nat?'#b98f12':'#eab30c',k=Math.max(2,s*.1);x.save();x.rotate(v);x.scale(side,1);x.strokeStyle='#1b0508';x.lineWidth=k;x.lineJoin=x.lineCap='round';
 x.fillStyle=nat?'#b9bcc0':'#fff';x.beginPath();x.roundRect(-s*.56,s*.92,s*1.16,s*.42,s*.14);x.fill();x.stroke();
 x.fillStyle=sk;for(let i=0;i<4;i++){const a=(-.5+i*.36)*s,y=[-.66,-.74,-.68,-.5][i]*s;x.beginPath();x.roundRect(a-s*.19,y,s*.38,s*.7,s*.17);x.fill();x.stroke()}
 x.fillStyle=hud;x.beginPath();x.moveTo(-s*.46,s*1.02);x.bezierCurveTo(-s*.5,s*.66,-s*.74,s*.4,-s*.7,-s*.12);x.quadraticCurveTo(-s*.66,-s*.4,-s*.42,-s*.38);x.quadraticCurveTo(-s*.1,-s*.5,s*.2,-s*.4);x.quadraticCurveTo(s*.66,-s*.36,s*.76,-s*.08);x.bezierCurveTo(s*.78,s*.4,s*.58,s*.7,s*.5,s*1.02);x.closePath();x.fill();x.stroke();
 x.lineWidth=k*.7;x.strokeStyle='rgba(120,80,0,.6)';x.beginPath();for(let i=0;i<4;i++){const a=(-.5+i*.36)*s,y=[-.16,-.22,-.18,-.04][i]*s;x.moveTo(a-s*.1,y);x.quadraticCurveTo(a,y-s*.09,a+s*.1,y)}x.stroke();
 x.lineWidth=k;x.strokeStyle='#1b0508';x.fillStyle=hud;x.beginPath();x.moveTo(-s*.5,s*.66);x.bezierCurveTo(-s*.86,s*.56,-s*1.08,s*.22,-s*1.16,-s*.16);x.bezierCurveTo(-s*1.2,-s*.44,-s*.86,-s*.48,-s*.8,-s*.2);x.bezierCurveTo(-s*.76,s*0,-s*.66,s*.12,-s*.44,s*.22);x.stroke();x.fill();x.restore()}
function spejlet(t,X0){ // bakspejlet med holdet på bagsædet
 const sw=Math.min(W*.47,250,H*.72),sh=sw*.27,sy=Math.max(11,H*.03)+krop.dyk*.3,y0=sy+sh;x.fillStyle='#17171a';x.beginPath();x.moveTo(X0-7,-9);x.lineTo(X0+7,-9);x.lineTo(X0+11,sy+4);x.lineTo(X0-11,sy+4);x.fill();
 x.fillStyle=metal(sy+sh/2,sh*.6,'#4a3f44','#1b0f13');x.beginPath();x.roundRect(X0-sw/2-5,sy-5,sw+10,sh+10,sh*.3);x.fill();x.strokeStyle='#1b0508';x.lineWidth=2.5;x.stroke();
 x.save();x.beginPath();x.roundRect(X0-sw/2,sy,sw,sh,sh*.22);x.clip();x.fillStyle=nat?'#1d1418':'#4b3d42';x.fillRect(X0-sw/2,sy,sw,sh);
 const g=x.createLinearGradient(0,sy,0,y0);g.addColorStop(0,nat?'#173247':'#c3ced0');g.addColorStop(1,nat?'#0e2536':'#93a5a8');x.fillStyle=g;x.beginPath();x.moveTo(X0-sw*.4,sy+sh*.06);x.lineTo(X0+sw*.4,sy+sh*.06);x.lineTo(X0+sw*.455,sy+sh*.66);x.lineTo(X0-sw*.455,sy+sh*.66);x.fill(); // bagruden
 x.fillStyle=nat?'#2a1d22':'#63545a';x.beginPath();x.roundRect(X0-sw*.49,sy+sh*.7,sw*.98,sh*.6,sh*.1);x.fill();
 for(const i of[1,0,2]){const r=sh*(i===1?.235:.265),hop=rolig.matches?0:Math.sin(t*7+i*2)*Math.min(1,v/15)*(ude?3:.7),X1=X0+(i-1)*sw*.3-krop.kraeng*sh*.07*(i===2?1.5:1),y=sy+sh*(i===1?.46:.48)+hop-krop.dyk*.4,bx=X0+(i-1)*sw*.3;
  x.fillStyle=nat?'#7d0c15':'#c9111c';x.strokeStyle='#1b0508';x.lineWidth=2;x.beginPath();x.moveTo(bx-r*1.75,y0+9);x.bezierCurveTo(bx-r*1.7,y+r*1.35,bx-r*.9,y+r*1.05,bx,y+r*1.02);x.bezierCurveTo(bx+r*.9,y+r*1.05,bx+r*1.7,y+r*1.35,bx+r*1.75,y0+9);x.fill();x.stroke();x.fillStyle=nat?'#a8861a':'#e5b517';x.fillRect((X1+bx)/2-r*.3,y+r*.7,r*.6,r*.5);x.save();x.translate(X1,y);x.rotate(-krop.kraeng*.06+(i===2?.16:0));ansigt(0,0,r,i,t);x.restore()}
 x.fillStyle='rgba(255,255,255,.09)';x.beginPath();x.moveTo(X0-sw*.34,sy);x.lineTo(X0-sw*.12,sy);x.lineTo(X0-sw*.26,y0);x.lineTo(X0-sw*.48,y0);x.fill();x.restore();
 duftgran(X0+sw*.3,y0+4,Math.min(H*.05,26))}
function duftgran(X0,y,s){ // hænger i spejlet og svinger med i sving
 x.save();x.translate(X0,y);x.rotate(klem(krop.pend,-.8,.8));x.strokeStyle='#e9e6da';x.lineWidth=1.2;x.beginPath();x.moveTo(0,0);x.lineTo(0,s*.75);x.stroke();x.translate(0,s*.7);x.fillStyle=nat?'#1b5136':'#2f8a57';x.strokeStyle='#1b0508';x.lineWidth=1.6;x.lineJoin='round';x.beginPath();x.moveTo(0,0);for(const[a,b]of[[.34,.48],[.17,.46],[.46,.88],[.2,.85],[.56,1.3],[.12,1.3],[.12,1.5],[-.12,1.5],[-.12,1.3],[-.56,1.3],[-.2,.85],[-.46,.88],[-.17,.46],[-.34,.48]])x.lineTo(a*s,b*s);x.closePath();x.fill();x.stroke();x.restore()}

/* ---------- Bagsædet: sæder, chauffør og midterkonsol ---------- */
function saede(q,u,y0,tom){ // et forsæde set bagfra. q = midten, y0 = ryglænets top
 const b=u*.47,B=u*.54,h=H-y0,top=nat?'#3a3a42':'#686872',bund=nat?'#1d1d22':'#37373e';
 const ny=y0-u*.33,nb=u*.25;x.strokeStyle=nat?'#5b5f66':'#a7aab0';x.lineCap='butt';x.lineWidth=u*.035;x.beginPath();for(const s of[-1,1]){x.moveTo(q+s*u*.1,y0+4);x.lineTo(q+s*u*.1,y0-u*.1)}x.stroke();
 let g=x.createLinearGradient(0,ny,0,ny+u*.27);g.addColorStop(0,top);g.addColorStop(1,bund);x.fillStyle=g;x.strokeStyle='#1b0508';x.lineWidth=3;x.beginPath();x.moveTo(q-nb*.86,ny+u*.04);x.quadraticCurveTo(q,ny-u*.035,q+nb*.86,ny+u*.04);x.quadraticCurveTo(q+nb*1.06,ny+u*.13,q+nb*.9,ny+u*.25);x.quadraticCurveTo(q,ny+u*.29,q-nb*.9,ny+u*.25);x.quadraticCurveTo(q-nb*1.06,ny+u*.13,q-nb*.86,ny+u*.04);x.fill();x.stroke();
 g=x.createLinearGradient(q-B,0,q+B,0);g.addColorStop(0,bund);g.addColorStop(.18,top);g.addColorStop(.5,nat?'#33333a':'#5b5b65');g.addColorStop(.82,top);g.addColorStop(1,bund);x.fillStyle=g;x.beginPath();x.moveTo(q-b*.66,y0);x.quadraticCurveTo(q,y0-u*.045,q+b*.66,y0);x.bezierCurveTo(q+b*.98,y0+u*.02,q+b*1.02,y0+u*.2,q+b,y0+h*.35);x.quadraticCurveTo(q+B*1.02,y0+h*.7,q+B,H+9);x.lineTo(q-B,H+9);x.quadraticCurveTo(q-B*1.02,y0+h*.7,q-b,y0+h*.35);x.bezierCurveTo(q-b*1.02,y0+u*.2,q-b*.98,y0+u*.02,q-b*.66,y0);x.fill();x.stroke();
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;x.beginPath();for(const s of[-1,1]){x.moveTo(q+s*b*.6,y0+u*.03);x.quadraticCurveTo(q+s*b*.82,y0+h*.4,q+s*b*.78,H)}x.stroke();
 const ly=y0+h*.42;x.fillStyle=nat?'#26262b':'#47474f';x.beginPath();x.moveTo(q-b*.7,ly);x.quadraticCurveTo(q,ly+u*.05,q+b*.7,ly);x.lineTo(q+b*.72,H+9);x.lineTo(q-b*.72,H+9);x.fill();x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=2;x.beginPath();x.moveTo(q-b*.7,ly);x.quadraticCurveTo(q,ly+u*.05,q+b*.7,ly);x.stroke(); // lommen på ryggen
 if(tom){x.fillStyle='#e9e6da';x.save();x.translate(q-b*.22,ly+u*.02);x.rotate(-.07);x.fillRect(-u*.11,-u*.13,u*.24,u*.2);x.fillStyle='#d5121e';x.fillRect(-u*.11,-u*.13,u*.24,u*.045);x.restore();x.fillStyle=nat?'#26262b':'#47474f';x.beginPath();x.moveTo(q-b*.66,ly+2);x.quadraticCurveTo(q,ly+u*.05,q+b*.1,ly+u*.045);x.lineTo(q+b*.1,ly+u*.12);x.lineTo(q-b*.66,ly+u*.12);x.fill()}}
function konsol(bund,u){ // midten af instrumentbrættet: luft, radio og gearstang
 const w=Math.min(W*.13,u*.3),y=bund+H*.055;x.fillStyle=metal(y+H*.1,H*.12,nat?'#26262b':'#45454d','#17171a');x.beginPath();x.moveTo(cx-w,y);x.lineTo(cx+w,y);x.lineTo(cx+w*.86,H+9);x.lineTo(cx-w*.86,H+9);x.fill();x.strokeStyle='#0c0c0e';x.lineWidth=2;x.stroke();
 for(const s of[-1,1]){x.fillStyle='#0c0c0f';x.beginPath();x.roundRect(cx+s*w*.46-w*.38,y+H*.014,w*.76,H*.026,3);x.fill()}
 x.fillStyle=kanal>=0?'#1f6b39':'#0b2413';x.beginPath();x.roundRect(cx-w*.78,y+H*.055,w*1.56,H*.042,3);x.fill();if(kanal>=0){x.fillStyle='#6dff86';for(let i=0;i<7;i++){const a=rolig.matches?.5:.25+.6*Math.abs(Math.sin(krop.t*(3+i*.7)+i*2));x.fillRect(cx-w*.62+i*w*.19,y+H*(.091-.03*a),w*.11,H*.03*a)}}
 for(const s of[-1,1]){x.fillStyle='#8a8d93';x.beginPath();x.arc(cx+s*w*.5,y+H*.125,Math.max(3,H*.012),0,7);x.fill();x.strokeStyle='#17171a';x.lineWidth=2;x.stroke()}
 const gy=H*.9,ry2=rolig.matches?0:Math.sin(krop.t*31)*Math.min(1,v/20)*.6;x.strokeStyle='#8a8d93';x.lineWidth=5;x.lineCap='round';x.beginPath();x.moveTo(cx,H+9);x.lineTo(cx+ry2,gy);x.stroke();x.fillStyle=metal(gy,H*.03,'#4a4a53','#101012');x.beginPath();x.ellipse(cx+ry2,gy,H*.02,H*.026,0,0,7);x.fill();x.strokeStyle='#0c0c0e';x.lineWidth=2;x.stroke()}
function chauffoer(a,u,y0,t){ // ryg, arme og hoved. Hovedet følger øjnene i spejlet: det synker, når øjnene glider i
 const bund=H*.62,r=u*.37,ry=bund+H*.13,hud=nat?'#d9ae1c':'#ffd21f',sk=nat?'#b98f12':'#eab30c',hop=ryst(t);
 x.save();x.translate(a,ry);x.scale(1,.9);x.save();x.rotate(rat);krans(r);eger(r);x.restore();x.restore();
 const d=klem(rat*.6,-.5,.5);for(const s of[-1,1]){const g=-Math.PI/2+s*1.02+d,e=[a+Math.cos(g)*r,ry+Math.sin(g)*r*.9],al=[a+s*u*.66,H*.86];gx=s<0?a-u*.68:Math.min(a+u*.62,W-u*.16);arm(s<0,{e,fra:[a+s*u*.55,H*.8],elb:al,w:u*.16,hs:u*.1,side:s,nav:[a+s*r*.1,ry],op:[gx,H*.63],op0:[a+s*u*.5,H*.95],op1:[gx+s*u*.06,H*.85],s:u*.15,ud:s,midt:[a-u*.62,H*.6]})}
 const hy=klem(oje.hy.p,-.2,.6),hx=klem(oje.hx.p,-.5,.5),sy=y0+u*.02+hop,g=x.createLinearGradient(0,sy-u*.1,0,H);g.addColorStop(0,nat?'#9c101a':'#e0141f');g.addColorStop(1,nat?'#4f080f':'#8f0a15');
 x.fillStyle=g;x.strokeStyle='#1b0508';x.lineWidth=3;x.beginPath();x.moveTo(a-u*.14,sy-u*.13);x.bezierCurveTo(a-u*.3,sy-u*.03,a-u*.52,sy-u*.02,a-u*.62,sy+u*.16);x.quadraticCurveTo(a-u*.72,sy+u*.36,a-u*.7,H+9);x.lineTo(a+u*.7,H+9);x.quadraticCurveTo(a+u*.72,sy+u*.36,a+u*.62,sy+u*.16);x.bezierCurveTo(a+u*.52,sy-u*.02,a+u*.3,sy-u*.03,a+u*.14,sy-u*.13);x.closePath();x.fill();x.stroke();
 const hr=u*.215,kx=a+hx*hr*.5-krop.kraeng*hr*.05,ky=sy-u*.42+hy*hr*.55;
 x.fillStyle=sk;x.beginPath();x.moveTo(a-hr*.56,sy-u*.07);x.quadraticCurveTo(a-hr*.48,sy-u*.2,kx-hr*.5,ky+hr*.5);x.lineTo(kx+hr*.5,ky+hr*.5);x.quadraticCurveTo(a+hr*.48,sy-u*.2,a+hr*.56,sy-u*.07);x.fill();x.stroke();
 x.save();x.translate(kx,ky);x.rotate(hx*.18-krop.kraeng*.03+hy*.16);x.lineWidth=3;
 for(const s of[-1,1]){x.fillStyle=hud;x.beginPath();x.ellipse(s*hr*.98,hr*.18,hr*.15,hr*.25,s*.15,0,7);x.fill();x.stroke();x.fillStyle=sk;x.beginPath();x.ellipse(s*hr*.99,hr*.2,hr*.06,hr*.13,s*.15,0,7);x.fill()}
 x.fillStyle=hud;x.beginPath();x.moveTo(-hr*.94,-hr*.1);x.bezierCurveTo(-hr*.98,hr*.6,-hr*.62,hr*.98,0,hr);x.bezierCurveTo(hr*.62,hr*.98,hr*.98,hr*.6,hr*.94,-hr*.1);x.closePath();x.fill();x.stroke();
 x.fillStyle=nat?'#2c1a14':'#4a2b20';x.beginPath();x.moveTo(-hr*.93,-hr*.05);x.lineTo(hr*.93,-hr*.05);x.quadraticCurveTo(hr*.86,hr*.5,hr*.6,hr*.58);for(let i=0;i<5;i++)x.lineTo(hr*(.5-i*.24),hr*(i%2?.56:.7));x.quadraticCurveTo(-hr*.86,hr*.5,-hr*.93,-hr*.05);x.fill();
 const k=x.createLinearGradient(-hr,-hr,hr,hr*.2);k.addColorStop(0,nat?'#2b2b31':'#4a4a53');k.addColorStop(.5,'#232328');k.addColorStop(1,'#111114');x.fillStyle=k;x.beginPath();x.moveTo(-hr*1.02,hr*.12);x.bezierCurveTo(-hr*1.1,-hr*1.38,hr*1.1,-hr*1.38,hr*1.02,hr*.12);x.quadraticCurveTo(0,hr*.34,-hr*1.02,hr*.12);x.fill();x.stroke();
 x.strokeStyle='rgba(255,255,255,.13)';x.lineWidth=1.5;x.beginPath();x.moveTo(0,-hr*.93);x.lineTo(0,-hr*.25);x.moveTo(0,-hr*.93);x.quadraticCurveTo(-hr*.6,-hr*.7,-hr*.7,hr*.15);x.moveTo(0,-hr*.93);x.quadraticCurveTo(hr*.6,-hr*.7,hr*.7,hr*.15);x.stroke();
 x.fillStyle=nat?'#2c1a14':'#4a2b20';x.strokeStyle='#0c0c0e';x.lineWidth=2;x.beginPath();x.moveTo(-hr*.34,hr*.2);x.quadraticCurveTo(-hr*.34,-hr*.24,0,-hr*.24);x.quadraticCurveTo(hr*.34,-hr*.24,hr*.34,hr*.2);x.fill();x.stroke();x.fillStyle='#d5121e';x.beginPath();x.roundRect(-hr*.38,hr*.1,hr*.76,hr*.14,hr*.05);x.fill();x.fillStyle='#232328';x.beginPath();x.arc(0,-hr*.94,hr*.07,0,7);x.fill();x.restore()}
