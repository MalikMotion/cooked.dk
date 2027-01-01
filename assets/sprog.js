/* Sprog: dansk eller engelsk. Hentes som det første på alle sider.
   Valget: ?lang=da eller ?lang=en i adressen vinder. Ellers dansk, når enhedens tidszone er dansk, og engelsk i resten af verden.
   Intet bliver gemt eller sendt: tidszonen læses kun i browseren, og et valg følger med i linkene på siden.
   De danske tekster står i koden. De engelske står i en.js med den danske tekst som nøgle.
   tr(tekst) oversætter en tekst eller en hel liste. fyld() sætter tal og navne ind: {n}, og {n|goal|goals} for ental og flertal. */
const SPROGVALG=(v=>v==='da'||v==='en'?v:null)(new URLSearchParams(location.search).get('lang'));
const ENGELSK=SPROGVALG?SPROGVALG==='en':(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone!=='Europe/Copenhagen'}catch(e){return false}})();
const SPROGKODE=ENGELSK?'en-GB':'da-DK',TIDSZONE=ENGELSK?{}:{timeZone:'Europe/Copenhagen'}; // på engelsk vises tider i læserens egen tidszone
const fyld=(s,v)=>s.replace(/\{(\w+)\|([^|}]*)\|([^}]*)\}/g,(_,k,en,fl)=>+v[k]===1?en:fl).replace(/\{(\w+)\}/g,(a,k)=>k in v?v[k]:a);
const sprogRens=s=>s.replace(/\u00ad/g,'').replace(/\s+/g,' ').trim();
const sprogMangler=new Set(); // danske tekster uden oversættelse, til kontrol
function tr(s,v,felt){
 if(Array.isArray(s))return s.map(x=>tr(x));
 if(s&&typeof s==='object')return Object.fromEntries(Object.entries(s).map(([k,x])=>[k,k==='id'?x:tr(x,undefined,k)]));
 if(typeof s!=='string')return s;
 if(ENGELSK){const n=sprogRens(s),o=EN[felt+':'+n]??EN[n];if(o!==undefined)s=o;else if(/[a-zæøå]{2}/i.test(n))sprogMangler.add(n)}
 return v?fyld(s,v):s;
}
// Oversætter den tekst, der allerede står på siden
function sprogSide(rod=document.body){
 if(ENGELSK){
  const w=document.createTreeWalker(rod,NodeFilter.SHOW_TEXT,n=>/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)?2:1);
  while(w.nextNode()){const n=w.currentNode,t=n.data;if(t.trim()){const o=tr(t);if(o!==t)n.data=t.match(/^\s*/)[0]+o+t.match(/\s*$/)[0]}}
  for(const a of ['aria-label','placeholder'])for(const e of rod.querySelectorAll('['+a+']'))e.setAttribute(a,tr(e.getAttribute(a)));
  if(rod===document.body)document.title=tr(document.title);
 }
 document.documentElement.classList.remove('sprog-vent');
}
// Adressen uden sprogvalget, så den, der får et delt link, ser sit eget sprog
const deleLink=()=>{const u=new URL(location.href);u.searchParams.delete('lang');return u.href};
if(ENGELSK){
 document.documentElement.lang='en';document.documentElement.classList.add('sprog-vent');
 document.write('<style>.sprog-vent body{visibility:hidden}</style><script src="'+new URL('en.js?v=30',document.currentScript.src).href+'"><\/script>');
}
if(SPROGVALG)document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]');if(!a||a.hreflang||a.getAttribute('href')[0]==='#')return;
 const u=new URL(a.href);if(u.origin===location.origin&&!u.searchParams.has('lang')){u.searchParams.set('lang',SPROGVALG);a.href=u.href}
},true);
