/* Chaufførens øjne i bakspejlet, set fra bagsædet i /koer/.
   SPIL er manuskriptet: [sekund, {kanal: mål}]. Hver kanal følger sit mål som en fjeder med sit eget tempo. Blikket springer først, øjenlågene følger efter,
   og brynene og hovedet kommer til sidst og svinger lidt over. Kanaler: lo = øvre låg (0 lukket, 1 åbent), un = nedre låg, px/py = blikket, ps = pupillen,
   bi/bo = brynet inderst/yderst (op er plus), sk = ét bryn højere end det andet, hy = hovedet ned, hx = hovedet til siden, st = stræk. Blikket (.45, -.1) er vejen, og (0, .12) er dig på bagsædet. */
const FJEDER={lo:[24,.72],un:[18,.8],px:[46,.85],py:[46,.85],ps:[12,.8],bi:[15,.52],bo:[12.5,.52],sk:[13,.6],hy:[9,.5],hx:[21,.6],st:[17,.42]};
const VEJEN={px:.45,py:-.1},DIG={px:0,py:.12},RUNDE=41;
const VAAGN=31.17; // her springer øjnene op
const SPIL=[
 // Sur: stirrer på vejen, og så på dig
 [0,{lo:.66,un:.2,ps:.9,bi:-.85,bo:.3,sk:0,hy:0,hx:0,st:1,...VEJEN}],[2.3,{...DIG,lo:.56,un:.32,bi:-1.1}],[4.5,{...VEJEN,lo:.66,un:.2,bi:-.85}],[6.1,{px:-.6,py:-.05}],[6.75,VEJEN],[8,{...DIG,lo:.48,un:.36,bi:-1.15,bo:.5,hy:.04}],
 // Det sure smelter. Brynene giver efter før øjnene
 [9.7,{bi:-.2,bo:.1}],[10.2,{lo:.6,un:.15,px:.1,py:.55,hy:.08}],[10.8,{bi:1,bo:-.45,ps:1.15}],[11.7,{px:.35,py:-.6,lo:.95,un:.42,hy:-.03}],[13.4,{...DIG,lo:.74,un:.46,bi:1.15,bo:-.55,hy:.05}],[14.6,{px:-.15,py:.6,lo:.62,hy:.1}],
 // Snøfter og tager sig sammen
 [16.3,{hy:-.1,st:1.07,un:.5,lo:.55,bi:.8}],[16.65,{hy:.06,st:.97,un:.2}],[17.2,{...VEJEN,lo:.84,un:.06,ps:1,bi:.1,bo:.08,hy:0,st:1}],
 // Normal: holder øje med vejen og løfter et bryn ad dig
 [19.2,{px:-.65,py:0}],[19.9,VEJEN],[21.6,{...DIG,lo:.8,sk:.85}],[23.3,{...VEJEN,sk:0}],
 // Kæmper mod søvnen. Brynene løfter, men lågene vil ned
 [24.6,{lo:.58,bi:.25,bo:.3}],[25.7,{lo:.4,bi:.5,bo:.55,hy:.06}],[26.7,{lo:.12,py:.25,hy:.16,bi:.3}],[27.4,{lo:.66,py:-.1,hy:0,bi:.75,bo:.7}],[28.2,{lo:.34,bi:.45,bo:.4,hy:.1}],[28.9,{lo:.1,px:.2,py:.4,hy:.22,bi:.1,bo:0}],[29.5,{lo:.3,hy:.15}],[30,{lo:0,un:.05,hy:.34,bi:-.05,bo:-.15}],
 // Lukker kun øjnene et øjeblik. Springer op, stivner, blinker to gange og kigger sig omkring. Ingen hovedrysten (Tobias' ønske)
 [31,{un:.35,bi:-.6,st:.88,hy:.4}],[VAAGN,{lo:1.28,un:-.08,px:0,py:-.05,ps:.45,bi:1,bo:.8,hy:-.06,st:1.13}],[31.5,{st:1}],
 [32.2,{lo:1.12,un:0,ps:.65,bi:.75,bo:.5,sk:.6,...VEJEN}],[33.35,{px:-.7}],[33.65,{px:.7}],[33.95,{...VEJEN,lo:1,ps:.8,bi:.6,sk:0,hy:0}],
 // Kigger på dig for at se, om du opdagede det
 [35.3,{...DIG,lo:.92,bi:.75,bo:.1}],[36.2,{px:-.6,py:-.35}],[37.3,{...VEJEN,lo:.8,un:.06,ps:1,bi:.1,bo:.1}],[39.7,{bi:-.4,lo:.72}]];
const BLINK=[2.25,4.5,6.72,10.1,13.3,14.55,16.9,17.25,19.9,21.55,23.3,32.25,32.47,34.5,35.25,37.25,39.6];
const TAARE=[12.2,14.62,15.9]; // vokser, slipper, er væk
/* Mimikken til svarene. Hver sætning i et svar har sin egen: [sekunder efter at sætningen begynder, mål]. n.blink = blink undervejs */
const NEUTRAL={lo:.82,un:.08,ps:1,bi:.1,bo:.1,sk:0,hy:0,hx:0,st:1,...DIG};
const MIMIK={
 nej:[[0,{...DIG,lo:.64,un:.2,bi:-.45,bo:.05,hx:-.3}],[.17,{hx:.3}],[.36,{hx:-.22}],[.54,{hx:.12}],[.7,{hx:0}]],
 sur:[[0,{...DIG,lo:.5,un:.36,bi:-1.15,bo:.45,hy:.05}]],
 flad:[[0,{...DIG,lo:.5,un:.16,bi:-.12,bo:-.15}]],
 smil:[[0,{...DIG,lo:.7,un:.44,bi:.05,bo:.35,sk:.95,st:1.03}]],
 haab:[[0,{px:-.1,py:-.25,lo:1.02,un:.2,bi:.7,bo:.75,hy:-.08,ps:1.15}],[.5,DIG]],
 trist:[[0,{bi:.95,bo:-.45,lo:.72}],[.3,{px:-.1,py:.6,lo:.6,hy:.16}]],
 suk:[[0,{px:.1,py:-.55,lo:.95,bi:.6,bo:.2,hy:-.09,st:1.05}],[.65,{...DIG,py:.3,lo:.44,bi:.55,bo:-.35,hy:.17,st:.96}]],
 himmel:[[0,{px:-.5,py:-.35,lo:.95,bi:.3,bo:.5}],[.18,{px:0,py:-.8}],[.38,{px:.55,py:-.35}],[.6,{...DIG,lo:.56,bi:-.1,bo:.1}]],
 skyldig:[[0,{...DIG,lo:.9,bi:.8,bo:.1}],[.45,{px:-.7,py:-.1,hx:-.1}],[1.15,{...DIG,hx:0}]],
 taenk:[[0,{px:-.45,py:-.62,lo:.9,bi:.15,bo:.3,sk:.7,hx:.08}],[.55,{px:-.1}],[.9,{px:.3}]],
 ur:[[0,{px:.12,py:.72,lo:.62,bi:.1,bo:.2,hy:.06}],[.75,{...DIG,lo:.82,hy:0}]],
 vej:[[0,{px:.65,py:-.1,lo:.7,un:.24,bi:-.25,hx:.1}],[.75,{...DIG,lo:.8,un:.1,bi:.1,hx:0}]],
 raser:[[0,{...VEJEN,lo:.95,un:.34,bi:-1.35,bo:.7,ps:.7,hy:-.06}],[.8,{px:.2,hy:.03}],[1.3,{lo:.62}]],
 maaber:[[0,{...VEJEN,lo:1.25,un:-.05,ps:.55,bi:1,bo:.95,hy:-.08,st:1.07}],[.9,{lo:.68,un:.3,bi:-1.2,bo:.5,hy:.03,st:1}]],
 traet:[[0,{...DIG,lo:.55,bi:.3,bo:.25}],[.6,{lo:.14,hy:.16}],[1.15,{lo:.72,hy:0,bi:.65,bo:.6}]],
 chok:[[0,{...DIG,lo:1.22,un:-.05,ps:.6,bi:1,bo:.95,hy:-.07,st:1.08}],[.3,{st:1}],[.75,{px:.5,py:.5}],[1.2,{...DIG,lo:.95,bi:.6}]]};
let svar=null; // {fra, slut, n:[[sekund, mimik], …], blink:[…], vaekket}
// Føreren kigger op i spejlet, før der bliver svaret. Giver tiderne, hvor hver sætning skal vises
function svarOejne(saetninger,mimik){
 const t=performance.now()/1000,igang=svar&&t<svar.slut,vaekket=!igang&&!rolig.matches&&oje.lo.p<.3&&((t-ojeFra)%RUNDE)>26;
 let d=igang?.12:vaekket?.95:.38;const tider=[],n=[],blink=vaekket?[.62]:igang?[]:[.04];
 saetninger.forEach((s,i)=>{const navn=mimik[Math.min(i,mimik.length-1)];tider.push(d);n.push([d-.07,navn]);const l=.55+s.length*.042;if(l>1.5)blink.push(d+l-.25);d+=Math.max(navn==='nej'?.95:1.15,l)});
 if(!igang)ojeStop=t; // manuskriptet venter, mens der bliver svaret
 svar={fra:t,slut:t+d+1.1,n,blink,vaekket};return tider}
const oje={};let ojeT=-1,ojeFra=0,ojeStop=0,sidstTryk=0,blundEfter=null,vaagenTil=0; // vaagenTil: indtil da kan føreren ikke sove. Sættes af koe.js, når der er grønt, eller der bliver dyttet
for(const e of['pointerdown','keydown'])addEventListener(e,()=>{sidstTryk=performance.now()/1000},{passive:true});
for(const k in FJEDER)oje[k]={p:SPIL[0][1][k],v:0};
const blink=d=>d<0||d>.34?1:d<.07?1-d/.07:d<.11?0:1-Math.pow(1-(d-.11)/.23,2); // hurtigt i, langsommere op
function oejne(t){ // flytter alle kanaler frem til tiden t
 if(svar&&t>=svar.slut){ // tilbage til manuskriptet. Er føreren blevet vækket, sover det ikke videre
  const q0=(ojeStop-ojeFra)%RUNDE;ojeFra=t-(q0>24?36.2:q0);svar=null;if(q0>24&&blundEfter!==null){ojeFra=t-blundEfter;blundEfter=null}}
 // Trykker ingen på noget, blunder føreren mellem hvert humør
 if(!svar&&t<vaagenTil){const q2=((t-ojeFra)%RUNDE+RUNDE)%RUNDE;if(q2>24.2&&q2<VAAGN)ojeFra=t-(oje.lo.p<.45?VAAGN:37.3)}
 if(!svar){const q1=((t-ojeFra)%RUNDE+RUNDE)%RUNDE;if(blundEfter!==null){if(q1>=37.3||q1<24){ojeFra=t-blundEfter;blundEfter=null}}else if(t-sidstTryk>7&&t>=vaagenTil)for(const g of[9.6,17.1])if(q1>=g&&q1<g+.4){blundEfter=g+.5;ojeFra=t-24.2;break}}
 const ser=!!svar,q=(((ser?ojeStop:t)-ojeFra)%RUNDE+RUNDE)%RUNDE,M={},sd=ser?t-svar.fra:0;
 if(ser){Object.assign(M,NEUTRAL,{bi:.3,bo:.35});if(svar.vaekket&&sd<.55)Object.assign(M,SPIL.find(s=>s[0]===VAAGN)[1]);
  for(const[d,navn]of svar.n)if(sd>=d){Object.assign(M,NEUTRAL);for(const[s,o]of MIMIK[navn])if(sd-d>=s||rolig.matches)Object.assign(M,o)}
  if(sd>svar.slut-svar.fra-.45)Object.assign(M,VEJEN,{hx:0})}
 else for(const[s,o]of SPIL)if(s<=q)Object.assign(M,o);else break;
 M.px-=M.hx*.5; // øjnene holder fast i dig, når hovedet ryster
 M.bi-=Math.min(.45,spurgt/22);M.lo-=Math.min(.12,spurgt/80);
 const sover=!ser&&q>30.3&&q<31;
 if(!rolig.matches){const n=Math.floor(t/.7);M.px+=(hash(n)-.5)*.07+klem(rat*.13,-.2,.2)*(ser||sover?0:1);M.py+=(hash(n+50)-.5)*.05; // øjne står aldrig helt stille
  if(!ser&&q>11.6&&q<16){const s=Math.sin(t*31)*.5+Math.sin(t*47)*.5;M.un+=s*.05;M.bi+=s*.07} // det dirrer, lige før tåren kommer
  if(sover)M.hy+=Math.sin((q-30.3)*2.9)*.05}
 const dt=klem(t-ojeT,0,.1),hop=rolig.matches||ojeT<0||t-ojeT>1||t<ojeT;ojeT=t;
 for(const k in FJEDER){const o=oje[k],[w,z]=FJEDER[k];if(hop){o.p=M[k];o.v=0;continue}const n=Math.ceil(dt/.008)||1,h=dt/n;for(let i=0;i<n;i++){o.v+=(w*w*(M[k]-o.p)-2*z*w*o.v)*h;o.p+=o.v*h}}
 let b=1;if(!rolig.matches){for(const s of ser?svar.blink:BLINK)b=Math.min(b,blink((ser?sd:q)-s));if(ser)b=Math.min(b,blink(t-svar.slut+.45))}
 return{q,b,ser,taare:!ser&&q>TAARE[0]&&q<TAARE[2]}}
function startOejne(){svar=null;blundEfter=null;ojeFra=performance.now()/1000;ojeT=-1}
function tegnOejne(t,X0,Y0,w,h){ // X0,Y0 = midten af spejlet
 const o=oejne(t),e=k=>oje[k].p,st=klem(e('st'),.8,1.25),HUD='#ffd21f',LAAG='#f0b90f',SORT='#1b0508',rx=h*.33,ry=h*.255;
 x.save();x.translate(X0+e('hx')*h*.4,Y0+e('hy')*h*.5+h*.09);x.scale(1/Math.sqrt(st),st);x.lineCap=x.lineJoin='round';
 x.strokeStyle='rgba(150,100,0,.55)';x.lineWidth=h*.035;x.beginPath();x.moveTo(-h*.1,h*.02);x.quadraticCurveTo(-h*.17,h*.3,-h*.2,h*.62);x.moveTo(h*.1,h*.02);x.quadraticCurveTo(h*.17,h*.3,h*.2,h*.62);x.stroke(); // næseryggen
 for(const s of[-1,1]){const a=s*w*.185,lo=klem((e('lo')-e('py')*.14)*o.b,0,1.3),un=klem(e('un')+(1-o.b)*.12,-.1,.6),stor=1+Math.max(0,lo-1)*.55;
  x.save();x.translate(a,0);x.save();x.beginPath();x.ellipse(0,0,rx*(1+(stor-1)*.4),ry*stor,0,0,7);x.fillStyle='#fff';x.fill();x.clip();
  const px=e('px')*rx*.55,py=e('py')*ry*.55,pr=h*.118;x.fillStyle=SORT;x.beginPath();x.ellipse(px,py,pr*(.55+.45*e('ps')),pr*(.55+.45*e('ps')),0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(px-pr*.3,py-pr*.38,pr*.28,0,7);x.fill();
  if(o.taare){const u=klem((o.q-TAARE[0])/1.6,0,1);x.fillStyle='rgba(95,195,245,.75)';x.beginPath();x.ellipse(0,ry*(1.02-un*.9),rx,ry*.24*u*(o.q>TAARE[1]?Math.max(.35,1-(o.q-TAARE[1])*2):1),0,0,7);x.fill()} // øjet løber i vand
  // Lågene er hud, der glider ned over øjet. Kanten buer opad, når øjet er åbent, og nedad, når det er lukket
  const R2=ry*stor*1.15,top=ry*.28-(ry*.28+R2*.96)*Math.min(1.1,lo),bue=ry*(.5-1.05*Math.min(1,lo)),ind=-s*e('bi')*ry*.16*Math.min(1,lo*2);
  const kant=()=>{x.moveTo(-rx*1.15,top-ind);x.quadraticCurveTo(0,top+bue,rx*1.15,top+ind)};
  x.fillStyle=LAAG;if(lo<.12)x.fillRect(-rx*1.2,-h,rx*2.4,h*2);x.beginPath();kant();x.lineTo(rx*1.2,-h);x.lineTo(-rx*1.2,-h);x.fill();x.strokeStyle=SORT;x.lineWidth=h*.055;x.beginPath();kant();x.stroke();
  if(un>.02&&lo>=.12){const y=ry*stor*(1.1-un*1.05);x.fillStyle=LAAG;x.beginPath();x.moveTo(-rx*1.15,y+ry*.12);x.quadraticCurveTo(0,y-ry*.16,rx*1.15,y+ry*.12);x.lineTo(rx*1.2,h);x.lineTo(-rx*1.2,h);x.fill();x.lineWidth=h*.03;x.beginPath();x.moveTo(-rx*1.15,y+ry*.12);x.quadraticCurveTo(0,y-ry*.16,rx*1.15,y+ry*.12);x.stroke()}
  x.restore();x.strokeStyle=SORT;x.lineWidth=h*.045;x.beginPath();x.ellipse(0,0,rx*(1+(stor-1)*.4),ry*stor,0,0,7);x.stroke();
  // Brynet er tykkest inderst og bøjer, når det løftes
  const br=s>0?e('sk'):-e('sk')*.25,bb=(1-o.b)*.1,yi=-h*(.37+(e('bi')+br*.5)*.1-bb*.5),yo=-h*(.35+(e('bo')+br)*.1-bb*.5),xi=-s*rx*.98,xo=s*rx*1.12,ym=(yi+yo)/2-h*(.05+Math.max(0,e('bo')+br)*.035),ty=h*.065;
  x.fillStyle=SORT;x.beginPath();x.moveTo(xi,yi-ty);x.quadraticCurveTo(s*rx*.1,ym-ty*1.1,xo,yo-ty*.25);x.quadraticCurveTo(xo+s*ty*.5,yo+ty*.2,xo,yo+ty*.35);x.quadraticCurveTo(s*rx*.1,ym+ty*.9,xi,yi+ty);x.quadraticCurveTo(xi-s*ty*1.1,yi,xi,yi-ty);x.fill();
  // Tåren samler sig i kanten, hænger et øjeblik og falder så hurtigere og hurtigere
  if(o.taare&&s>0){const hang=klem((o.q-TAARE[0]-.9)/1.4,0,1),f=Math.max(0,o.q-TAARE[1]),d=h*.085*hang,strk=1+Math.min(.7,f*1.5),y=ry*(1.06-un*.35)+hang*h*.04+h*.42*f*f*1.3+h*.05*f;if(hang>.02){x.fillStyle='#5fc3f5';x.strokeStyle=SORT;x.lineWidth=Math.min(2,d*.5);x.beginPath();x.moveTo(rx*.2,y-d*1.3*strk);x.bezierCurveTo(rx*.2+d*.5,y-d*.5,rx*.2+d*1.05,y,rx*.2+d*.95,y+d*.4);x.arc(rx*.2,y+d*.4,d*.95,0,Math.PI);x.bezierCurveTo(rx*.2-d*1.05,y,rx*.2-d*.5,y-d*.5,rx*.2,y-d*1.3*strk);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(rx*.2-d*.3,y+d*.3,d*.25,0,7);x.fill()}}
  x.restore()}
 x.restore()}
