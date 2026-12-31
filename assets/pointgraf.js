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
.pg-graf input{position:absolute;inset:auto 0 0;width:100%;height:24px;margin:0;opacity:0;pointer-events:none}
.pg-graf:has(input:focus-visible){outline:4px solid var(--ink);outline-offset:6px;border-radius:6px}
.pg-kamp{font-weight:750;font-size:18px;line-height:1.35;margin-top:14px;min-height:2.7em}
@media(min-width:700px){.pg-kamp{min-height:1.35em}}
@media(prefers-reduced-motion:no-preference){.pg-tegn{stroke-dasharray:1;animation:pgtegn 1.4s cubic-bezier(.4,0,.2,1) both}@keyframes pgtegn{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}}`;
document.head.append(stil);
let L=null,valgt=0,vist=false,W=0;
const n=x=>Math.round(x*10)/10;
window.pointgraf=saeson=>{
 const f=saeson?.forloeb;
 if(!Array.isArray(f)||!f.length){boks.hidden=true;return}
 let p=0;const ny=[{p:0},...f.map(k=>({...k,p:p+=k.f>k.i?3:k.f===k.i?1:0}))];
 if(L&&JSON.stringify(L)===JSON.stringify(ny))return;
 L=ny;valgt=L.length-1;W=0;
 if(!boks.firstChild){
  boks.innerHTML='<div class="pg-top"><h2></h2><p></p></div><div class="pg-graf"><svg role="img"></svg><input type="range" min="1" aria-label="Kamp"></div><p class="pg-kamp"></p>';
  const g=boks.querySelector('.pg-graf'),r=g.querySelector('input');
  const peg=e=>{const x=e.clientX-g.getBoundingClientRect().left;vaelg(Math.round((x-V())/((W-V()-H())/38)))};
  g.addEventListener('pointermove',peg);g.addEventListener('pointerdown',peg);
  g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')vaelg(L.length-1)});
  r.oninput=()=>vaelg(+r.value);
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
 // Tallet står under linjen, når United er bagud, og over, når de er foran
 const under=d<=0&&Y(q.p)<Y(0)-44;t.setAttribute('x',X(i)+(under?14:-14));t.setAttribute('y',Y(q.p)+(under?26:-16));t.setAttribute('text-anchor',under||X(i)<130?'start':'end');
 const r=boks.querySelector('input');r.value=i;
 const res='Kamp '+i+': '+(q.h?'United '+q.f+'-'+q.i+' '+q.m:q.m+' '+q.i+'-'+q.f+' United')+'.';
 const s=res+' '+q.p+' point, '+(d<0?-d+' bagud.':d>0?d+' foran kursen.':'præcis på kursen.');
 boks.querySelector('.pg-kamp').textContent=s;r.setAttribute('aria-valuetext',s);
}
if(window.saesonData)pointgraf(window.saesonData);
})();
