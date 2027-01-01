/* Telefonen med kort hos føreren i /koer/. Ruten kommer fra R (koer.js), og sidevejene er de rigtige fra OpenStreetMap i koer/ruter/<by>-kort.json.
   Filen er en liste af veje sorteret efter, hvor på ruten de ligger: [meter fra start, vægt 0-3, x, y, og så forskelle i hele meter]. scripts/ruter/7-sideveje.py laver den.
   Batteriet går fra 9 til 1 procent på turen. */
const tlf=$('tlf'),gEl=$('gps'),sidekort={};let zoom=0;
function sideveje(b){const s=sidekort[b.id];if(s)return s.l;const o=sidekort[b.id]={l:[]};
 fetch('ruter/'+b.id+'-kort.json').then(q=>{if(!q.ok)throw q.status;return q.json()}).then(d=>{o.l=d.map(q=>{let a=0,c=0;const p=[];for(let i=2;i<q.length;i+=2)p.push(a+=q[i],c+=q[i+1]);return{m:q[0],w:q[1],p}})}).catch(()=>{});return o.l} // uden sideveje viser kortet bare ruten
/* Det næste, føreren skal: drej, rundkørsel, afkørsel eller fremme. d = hvor mange radianer vejen drejer */
function naeste(){
 const dr=(a,b)=>ved(R.th,Math.min(R.slut,b))-ved(R.th,Math.max(0,a)),l=[{m:R.slut,t:'maal',d:0}];
 const s=R.sving.find(q=>q>m-4&&Math.abs(dr(q-90,q+90))>.45);if(s!==undefined)l.push({m:s,t:'drej',d:dr(s-90,s+90)}); // et slag frem og tilbage er ikke et sving
 const r=R.rund.find(q=>q.b>m);if(r)l.push({m:r.a,efter:r.b,t:'rund',d:dr(r.a-60,r.b+60)-2*Math.PI*Math.round(dr(r.a-60,r.b+60)/2/Math.PI)});
 const v0=R.d.veje,a=v0.findIndex((q,i)=>i&&q[0]>m&&q[1]===4&&v0[i-1][1]<2);if(a>0)l.push({m:v0[a][0],t:'af',d:-.6}); // i England ligger afkørslen til venstre
 return l.reduce((a,b)=>b.m<a.m?b:a)}
const metre=d=>{d=Math.max(0,d);if(ENGELSK){const y=d*1.0936;return y<400?Math.round(y/10)*10+' yd':(d/1609.344).toFixed(d<16093?1:0)+' mi'}return d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(d<10000?1:0).replace('.',',')+' km'};
function pil(g,n,X0,Y0,s){ // pilen i det grønne felt
 g.save();g.translate(X0,Y0);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=s*.16;g.lineCap=g.lineJoin='round';g.beginPath();
 if(n.t==='maal'){g.moveTo(-s*.25,s*.45);g.lineTo(-s*.25,-s*.42);g.lineTo(s*.35,-s*.18);g.lineTo(-s*.25,s*.06);g.stroke();return g.restore()}
 let ex=0,ey=-s*.02;const d=klem(n.d,-2.1,2.1);
 if(n.t==='rund'){const r=s*.2;ey=s*.1;g.moveTo(0,s*.48);g.lineTo(0,ey+r);g.stroke();g.beginPath();g.arc(0,ey,r,0,7);g.stroke();ex=Math.sin(d)*r;ey-=Math.cos(d)*r;g.beginPath()}else{g.moveTo(0,s*.48);g.lineTo(0,ey)}
 const q=n.t==='rund'?s*.24:s*.42,a=ex+Math.sin(d)*q,b=ey-Math.cos(d)*q;g.moveTo(ex,ey);g.lineTo(a,b);g.stroke();
 g.translate(a,b);g.rotate(d);g.beginPath();g.moveTo(-s*.2,s*.05);g.lineTo(0,-s*.17);g.lineTo(s*.2,s*.05);g.stroke();g.restore()}
function tegnGps(){
 if(!R||plads!=='f'||tilstand==='start'||document.hidden||!tlf.clientWidth)return;
 const w=gEl.clientWidth,h=gEl.clientHeight,k=Math.min(devicePixelRatio||1,3);if(!w||!h)return;if(gEl.width!==Math.round(w*k)||gEl.height!==Math.round(h*k)){gEl.width=Math.round(w*k);gEl.height=Math.round(h*k)}
 const g=gEl.getContext('2d'),stor=tlf.classList.contains('stor'),top=stor?24:18,felt=stor?Math.min(62,h*.34):31,n=naeste(),F2=nat?{land:'#1b2b33',vej:'#4a5d68',bag:'#4a5d68',kant:'#1b2b33'}:{land:'#e3ecdf',vej:'#fff',kant:'#b6c2b4'};
 g.setTransform(k,0,0,k,0,0);g.font='900 12px Archivo,sans-serif';
 // Kortet vender, så bilen altid kører opad. Jo hurtigere, jo længere ser man frem
 const maal2=(h-top-felt)*.72/(type(m)<2?900:260);zoom=zoom&&Math.abs(Math.log(zoom/maal2))<2?zoom+(maal2-zoom)*(rolig.matches?1:.04):maal2;
 const X0=w/2,Y0=top+felt+(h-top-felt)*.76,a=ved(R.th,m+4),co=Math.cos(a)*zoom,si=Math.sin(a)*zoom,px=ved(R.x,m),py1=ved(R.y,m),P=(u,o)=>{u-=px;o-=py1;g.lineTo(X0+u*co-o*si,Y0-u*si-o*co)};
 g.fillStyle=F2.land;g.fillRect(0,0,w,h);g.lineCap=g.lineJoin='round';
 const ud=h/zoom+400,l=sideveje(by),vis=[];let i=0,j=l.length;while(i<j){const q=i+j>>1;l[q].m<m-ud?i=q+1:j=q}for(;i<l.length&&l[i].m<m+ud;i++)vis.push(l[i]);
 const br=q=>Math.max([1.6,2.4,3.2,4.2][q.w]*(stor?1.25:.9),[5,7,9,14][q.w]*zoom);
 for(const kant of[1,0]){g.strokeStyle=kant?F2.kant:F2.vej;for(const s of[0,1,2,3]){const e=vis.filter(q=>q.w===s);if(!e.length)continue;g.lineWidth=br(e[0])+(kant?1.6:0);g.beginPath();for(const q of e){g.moveTo(X0+(q.p[0]-px)*co-(q.p[1]-py1)*si,Y0-(q.p[0]-px)*si-(q.p[1]-py1)*co);for(let z=2;z<q.p.length;z+=2)P(q.p[z],q.p[z+1])}g.stroke()}}
 const rute=(fra,til)=>{g.beginPath();const t=Math.max(1,Math.round(1.5/zoom/DS));P(ved(R.x,fra),ved(R.y,fra));for(let q=Math.ceil(fra/DS);q<til/DS;q+=q*DS-m<60?1:t)P(R.x[q],R.y[q]);P(ved(R.x,til),ved(R.y,til));g.stroke()};
 const b=stor?8:5.5,frem=Math.min(R.slut-1,m+ud),bag=Math.max(0,m-ud*.6);
 g.strokeStyle='#8fa3b5';g.lineWidth=b;rute(bag,m);g.strokeStyle='#1b0508';g.lineWidth=b+2.4;rute(m,frem);g.strokeStyle='#2f8cff';g.lineWidth=b;rute(m,frem);
 if(frem>=R.slut-1){const u=ved(R.x,R.slut)-px,o=ved(R.y,R.slut)-py1;g.fillStyle='#d5121e';g.strokeStyle='#1b0508';g.lineWidth=2;g.beginPath();g.arc(X0+u*co-o*si,Y0-u*si-o*co,b,0,7);g.fill();g.stroke()}
 const s=stor?15:10;g.fillStyle='#d5121e';g.strokeStyle='#fff';g.lineWidth=stor?3:2;g.beginPath();g.moveTo(X0,Y0-s);g.lineTo(X0+s*.78,Y0+s*.8);g.lineTo(X0,Y0+s*.4);g.lineTo(X0-s*.78,Y0+s*.8);g.closePath();g.fill();g.stroke();
 // Det grønne felt med næste sving
 const inden=n.t==='rund'&&m>n.m,tekst=inden?tr('Ud nu'):metre(n.m-m);g.fillStyle='#14663a';g.fillRect(0,top,w,felt);const ps=felt*.72;pil(g,n,felt*.5+1,top+felt*.5,ps);
 g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';const fx=felt+(stor?2:0),plads2=w-fx-4,skriv2=(q,y,st,v2=900)=>{g.font=`${v2} ${st}px Archivo,sans-serif`;const f=g.measureText(q).width;if(f>plads2){if(st*plads2/f>=12)g.font=`${v2} ${st*plads2/f}px Archivo,sans-serif`;else{while(q.length>3&&g.measureText(q+'…').width>plads2)q=q.slice(0,-1);q+='…'}}g.fillText(q,fx,y)};
 if(stor){const navn=n.t==='maal'?by.navn:vej((n.efter??n.m)+45)[3]||tr(n.t==='rund'?'Rundkørsel':n.t==='af'?'Rampe':'Vej uden navn');skriv2(tekst,top+felt*.33,24);skriv2(navn,top+felt*.73,16,700)}else skriv2(tekst,top+felt*.53,16);
 // Statuslinjen med det lave batteri
 g.fillStyle='#1b0508';g.fillRect(0,0,w,top);const pct=Math.max(1,Math.round(9-8*m/R.slut)),bh=stor?13:11,bw=stor?26:22,bx=w-bw-(stor?12:9),y=(top-bh)/2+.5,taendt=rolig.matches||performance.now()%1600<1100;
 g.fillStyle='#fff';g.font=`800 ${stor?14:12}px Archivo,sans-serif`;if(w>130)g.fillText(kl(Date.now()),10,top/2+1);g.textAlign='right';g.fillStyle='#ff6a5e';g.fillText(pct+(ENGELSK?'%':' %'),bx-4,top/2+1);
 g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.roundRect(bx,y,bw,bh,3);g.stroke();g.fillStyle='#fff';g.fillRect(bx+bw+1.5,y+bh*.3,2,bh*.4);g.fillStyle=taendt?'#ff2b38':'#7d1a22';{g.fillRect(bx+2.5,y+2.5,Math.max(3,(bw-5)*.2),bh-5)}
}
tlf.onclick=()=>{const s=!tlf.classList.contains('stor');tlf.classList.toggle('stor',s);tlf.setAttribute('aria-expanded',s);zoom=0;tegnGps();if(!rolig.matches)tlf.animate([{transform:`scale(${s?.6:1.5})`,transformOrigin:'0 100%'},{transform:'none',transformOrigin:'0 100%'}],{duration:220,easing:'ease-out'});if(tilstand==='koerer')c.focus({preventScroll:true})};
setInterval(tegnGps,60);
