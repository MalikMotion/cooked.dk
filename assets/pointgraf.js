/* Pointgrafen på forsiden: Uniteds point kamp for kamp mod ét point pr. kamp, som ender på 38.
   Får tallene fra stilling.json (saeson.forloeb) via pointgraf(saeson). */
(()=>{
const TITEL='Kampen mod de 38 point';
const Y_AKSE='Point',X_AKSE='Kampe';
const BAG='{n} point bagud.',PAA='Præcis på kursen.',FORAN='{n} point foran kursen.',NAAET='De nåede det. Øv.';
const boks=document.getElementById('pointgraf');
const stil=document.createElement('style');
stil.textContent=`
#pointgraf{background:#fff;color:var(--ink);border-radius:22px;padding:clamp(20px,3.4vw,40px);margin-top:clamp(36px,5vw,64px)}
.pg-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 32px}
.pg-top h2{font-size:clamp(28px,4vw,50px)}
.pg-top p{font-weight:850;font-size:clamp(19px,2vw,24px)}
.pg-graf{position:relative;margin-top:20px;touch-action:pan-y;cursor:crosshair}
.pg-graf svg{display:block;width:100%;overflow:visible;font:750 16px Archivo,Arial,sans-serif}
.pg-bane{position:relative;height:52px;margin-top:8px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}
.pg-bane.drag{cursor:grabbing}
.pg-bane input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;pointer-events:none}
.pg-bane:before,.pg-bane i{content:"";position:absolute;left:30px;right:14px;top:20px;height:12px;border-radius:6px;background:#e6e0e0}
.pg-bane i{right:auto;width:var(--x,0);background:var(--red)}
.pg-bold{position:absolute;left:6px;top:2px;width:48px;height:48px;border-radius:50%;transform:translateX(var(--x,0))}
.pg-bold svg{display:block;width:100%;height:100%;transform:rotate(var(--r,0rad))}
.pg-bane:has(input:focus-visible) .pg-bold{outline:4px solid var(--ink);outline-offset:3px}
@media(prefers-reduced-motion:no-preference){.pg-bold,.pg-bold svg{transition:transform .3s cubic-bezier(.2,.8,.3,1)}.pg-bane i{transition:width .3s cubic-bezier(.2,.8,.3,1)}.drag .pg-bold,.drag .pg-bold svg,.drag i{transition:none}}
.pg-kamp{font-weight:750;font-size:18px;line-height:1.35;margin-top:14px;min-height:2.7em}
@media(min-width:700px){.pg-kamp{min-height:1.35em}}
@media(prefers-reduced-motion:no-preference){.pg-tegn{stroke-dasharray:1;animation:pgtegn 1.4s cubic-bezier(.4,0,.2,1) both}@keyframes pgtegn{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}`;
document.head.append(stil);
const BOLD='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff"/><path d="M50.0 33.0 66.2 44.7 60.0 63.8 40.0 63.8 33.8 44.7Z" fill="#1b0508"/><path d="M50.0 33.0L50.0 17.0M66.2 44.7L81.4 39.8M60.0 63.8L69.4 76.7M40.0 63.8L30.6 76.7M33.8 44.7L18.6 39.8" stroke="#1b0508" stroke-width="5"/><path d="M50.0 17.0 60.7 12.5 63.4 6.0 50.0 4.0 36.6 6.0 39.3 12.5ZM81.4 39.8 89.0 48.6 96.0 49.2 93.7 35.8 87.7 23.6 82.3 28.2ZM69.4 76.7 63.3 86.6 65.0 93.5 77.0 87.2 86.7 77.7 80.7 74.0ZM30.6 76.7 19.3 74.0 13.3 77.7 23.0 87.2 35.0 93.5 36.7 86.6ZM18.6 39.8 17.7 28.2 12.3 23.6 6.3 35.8 4.0 49.2 11.0 48.6Z" fill="#1b0508"/><circle cx="50" cy="50" r="46" fill="none" stroke="#1b0508" stroke-width="7"/></svg>';
let L=null,valgt=0,fast=0,traek=null,vist=false,W=0;
const n=x=>Math.round(x*10)/10;
window.pointgraf=saeson=>{
 const f=saeson?.forloeb;
 if(!Array.isArray(f)||!f.length){boks.hidden=true;return}
 let p=0;const ny=[{p:0},...f.map(k=>({...k,p:p+=k.f>k.i?3:k.f===k.i?1:0}))];
 if(L&&JSON.stringify(L)===JSON.stringify(ny))return;
 L=ny;valgt=fast=L.length-1;W=0;
 if(!boks.firstChild){
  boks.innerHTML='<div class="pg-top"><h2></h2><p></p></div><div class="pg-graf"><svg role="img"></svg></div><div class="pg-bane"><i></i><span class="pg-bold" aria-hidden="true">'+BOLD+'</span><input type="range" min="1" aria-label="Kamp"></div><p class="pg-kamp"></p>';
  const g=boks.querySelector('.pg-graf'),bane=boks.querySelector('.pg-bane'),r=bane.querySelector('input');
  const peg=e=>{const x=e.clientX-g.getBoundingClientRect().left;vaelg(Math.round((x-V())/((W-V()-H())/38)))};
  g.addEventListener('pointermove',peg);g.addEventListener('pointerdown',peg);
  g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')vaelg(fast)});
  r.oninput=()=>vaelg(fast=+r.value);
  // Bolden følger fingeren og lander på den nærmeste kamp. Den kan ikke trækkes længere end til den seneste.
  const skub=e=>{const x=Math.max(X(1),Math.min(X(L.length-1),e.clientX-bane.getBoundingClientRect().left));vaelg(Math.round((x-X(0))/(X(1)-X(0))));rul(x-X(0))};
  bane.addEventListener('pointerdown',e=>{if(e.button||traek||!X)return;traek={id:e.pointerId,fra:valgt};bane.setPointerCapture(e.pointerId);skub(e)});
  bane.addEventListener('pointermove',e=>{if(traek?.id!==e.pointerId)return;bane.classList.add('drag');skub(e)});
  const slip=e=>{if(traek?.id!==e.pointerId)return;const fra=traek.fra;traek=null;bane.classList.remove('drag');vaelg(fast=e.type==='pointercancel'?fra:valgt)};
  bane.addEventListener('pointerup',slip);bane.addEventListener('pointercancel',slip);
  new ResizeObserver(()=>{const w=g.clientWidth;if(w&&w!==W)tegn(w)}).observe(g);
  new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){vist=true;o.disconnect();tegn(g.clientWidth)}},{threshold:.35}).observe(g);
 }
 boks.hidden=false;
 const k=L.length-1,d=L[k].p-k;
 boks.querySelector('h2').textContent=TITEL;
 boks.querySelector('.pg-top p').textContent=(L[k].p>=38?NAAET:d<0?BAG:d>0?FORAN:PAA).replace('{n}',Math.abs(d));
 const r=boks.querySelector('input');r.max=k;r.value=k;
 const w=boks.querySelector('.pg-graf').clientWidth;if(w)tegn(w);
};
const V=()=>30,H=()=>14;
let X,Y;
const rul=x=>{const s=boks.querySelector('.pg-bane').style;s.setProperty('--x',x+'px');s.setProperty('--r',x/24+'rad')};
function tegn(w){
 W=w;
 const h=Math.round(Math.max(290,Math.min(430,w*.4))),k=L.length-1,slut=L[k].p,top=Math.max(42,Math.ceil(slut/10)*10+2);
 X=i=>n(V()+i*(w-V()-H())/38);Y=p=>n(h-58-p*(h-88)/top);
 const smal=w<520,sti=L.map((q,i)=>(i?'L':'M')+X(i)+' '+Y(q.p)).join('');
 const svg=boks.querySelector('svg');svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('height',h);
 svg.setAttribute('aria-label','United har '+slut+' point efter '+k+' kampe. Med ét point pr. kamp skulle de have haft '+k+'.');
 let s='';
 for(let p=0;p<=top;p+=10)s+='<path d="M'+X(0)+' '+Y(p)+'H'+X(38)+'" stroke="#e6e0e0" stroke-width="'+(p?1.5:3)+'"/><text x="0" y="'+(Y(p)+5)+'" fill="#5c4a4d">'+p+'</text>';
 for(const i of smal?[1,19,38]:[1,10,19,28,38])s+='<text x="'+X(i)+'" y="'+(h-32)+'" text-anchor="middle" fill="#5c4a4d">'+i+'</text>';
 s+='<text x="0" y="14" fill="#1b0508" font-weight="850">'+Y_AKSE+'</text><text x="'+X(19)+'" y="'+(h-5)+'" text-anchor="middle" fill="#1b0508" font-weight="850">'+X_AKSE+'</text>';
 s+='<path d="M'+X(0)+' '+Y(0)+'L'+X(38)+' '+Y(38)+'" stroke="#1b0508" stroke-width="4" stroke-dasharray="12 8" fill="none"/>';
 s+='<text x="'+(X(38)-2)+'" y="'+(Y(38)-14)+'" text-anchor="end" fill="#1b0508" font-weight="850" stroke="#fff" stroke-width="8" stroke-linejoin="round" paint-order="stroke">Benchmark: 38 point</text>';
 if(vist)s+='<path class="pg-tegn" pathLength="1" d="'+sti+'" stroke="#d5121e" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
 s+='<g id="pgPunkt"><circle r="11" fill="#d5121e" stroke="#fff" stroke-width="4"/></g><text id="pgTal" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" fill="#c20f1a" font-weight="900" font-size="'+(smal?20:24)+'"></text>';
 svg.innerHTML=s;vaelg(valgt);
}
function vaelg(i){
 if(!X)return;
 i=Math.max(1,Math.min(L.length-1,i));valgt=i;const q=L[i],d=q.p-i;
 boks.querySelector('#pgPunkt').setAttribute('transform','translate('+X(i)+' '+Y(q.p)+')');
 const t=boks.querySelector('#pgTal');t.textContent=q.p+' point';
 // Tallet står under linjen, når der er plads, ellers til venstre over begge linjer
 const under=d<=0&&Y(q.p)<Y(0)-44,x=under?X(i)+14:Math.max(X(i)-8,X(0)+84),j=Math.min(L.length-1,Math.ceil((x-X(0))/(X(1)-X(0))));
 t.setAttribute('x',x);t.setAttribute('y',under?Y(q.p)+26:Math.min(Y(Math.max(j,...L.slice(0,j+1).map(z=>z.p)))-12,Y(q.p)-20));t.setAttribute('text-anchor',under?'start':'end');
 const r=boks.querySelector('input');r.value=i;
 const res='Kamp '+i+': '+(q.h?'United '+q.f+'-'+q.i+' '+q.m:q.m+' '+q.i+'-'+q.f+' United')+'.';
 const s=res+' '+q.p+' point, '+(d<0?-d+' bagud.':d>0?d+' foran kursen.':'præcis på kursen.');
 boks.querySelector('.pg-kamp').textContent=s;r.setAttribute('aria-valuetext',s);rul(X(i)-X(0));
}
if(window.saesonData)pointgraf(window.saesonData);
})();
