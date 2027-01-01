/* Den gamle grønne pixelskærm i bilradioen på /koer/. Tegnes prik for prik med sin egen 5 x 7-skrift.
   Med 5 til 12 sekunders mellemrum flimrer lyset, eller billedet hopper. Højst to dyk pr. gang. Slået fra ved prefers-reduced-motion. */
const PRIKKER={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11111915131111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'1111111515150A',X:'11110A040A1111',Y:'1111110A040404',Z:'1F01020408101F',Æ:'0F14141F141417',Ø:'0D121515150916',Å:'040A040E111F11',0:'0E11111111110E',1:'040C040404040E',2:'0E11010204081F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C','.':'00000000000C0C',',':'000000000C0408','-':'0000001F000000',"'":'0C040800000000'};
function skriv(S,s,a,b,k=1){for(const g of s.toUpperCase()){const q=PRIKKER[g];if(q)for(let r=0;r<7;r++){const n=parseInt(q.substr(r*2,2),16);for(let i=0;i<5;i++)if(n>>4-i&1)for(let u=0;u<k;u++)for(let w=0;w<k;w++)S(a+i*k+u,b+r*k+w)}a+=(/[.,']/.test(g)?4:6)*k}return a}
const bredde=s=>[...s].reduce((n,g)=>n+(/[.,']/.test(g)?4:6),0);
const fejl={til:0,naeste:performance.now()+5000,type:0};
function fejlNu(t){if(rolig.matches)return 0;if(t>fejl.naeste){fejl.type=1+Math.random()*4|0;fejl.fra=t;fejl.til=t+(fejl.type===1?520:220+Math.random()*260);fejl.naeste=fejl.til+5000+Math.random()*7000}return t<fejl.til?fejl.type:0}
function matrix(el,cols,rows,mal,lys=1){ // mal(S) tænder prikkerne
 const d=Math.min(devicePixelRatio||1,3),w=el.clientWidth,celle=Math.max(1,Math.round(w*d/cols));if(el.width!==celle*cols||el.height!==celle*rows){el.width=celle*cols;el.height=celle*rows}
 const g=el.getContext('2d'),t=performance.now(),f=fejlNu(t),p=celle-Math.max(1,Math.round(celle*.22)),B=new Uint8Array(cols*rows);
 mal((a,b)=>{if(a>=0&&b>=0&&a<cols&&b<rows)B[b*cols+a]=1});
 if(f===1){const u=(t-fejl.fra)/520;lys*=u<.22||u>.55&&u<.75?.28:1} // lyset dykker to gange
 const skub=[0,0,0];if(f===2)for(let i=0;i<3;i++)skub[i]=Math.round((Math.random()-.5)*14);
 const doed=f===3?Math.random()*rows|0:-1;
 g.fillStyle='#0b2413';g.fillRect(0,0,el.width,el.height);g.fillStyle='#123a1e';for(let b=0;b<rows;b++)for(let a=0;a<cols;a++)g.fillRect(a*celle,b*celle,p,p);
 g.globalAlpha=lys;g.fillStyle='#6dff86';
 for(let b=0;b<rows;b++){if(doed>=0&&b>=doed&&b<doed+4)continue;const s=skub[b*3/rows|0];for(let a=0;a<cols;a++){const q=a-s;let til=q>=0&&q<cols&&B[b*cols+q];if(f===4&&Math.random()<.07)til=!til;if(til)g.fillRect(a*celle,b*celle,p,p)}}
 g.globalAlpha=1}
const KOL=116,RAE=40;let rul=0,stoej=0;const soejler=[2,3,4,3,2,3,4,2];
function tegnRadio(){
 if(tilstand!=='koerer'||plads!=='p'||document.hidden)return;
 const k=KANALER[kanal],fr=k?frek(k[0]):ENGELSK?'--.-':'--,-',t=performance.now();
 if(!radioAaben){ // den lille radio: kanalens navn på en eller to linjer, alt efter hvad der giver de største bogstaver
  const e=$('mini'),w=e.clientWidth,h=e.clientHeight,navn=k?tr(k[1]):'RADIO',[o,...u]=navn.split(' ');
  const[celle,l]=[[navn],[o,u.join(' ')]].slice(0,u.length?2:1).map(l=>[Math.min(w/(Math.max(...l.map(bredde))+3),h/(l.length*9+1),4),l]).sort((a,b)=>b[0]-a[0])[0];
  const n=Math.floor(w/celle),r=Math.floor(h/celle),top=Math.round((r-l.length*9+2)/2);
  return matrix(e,n,r,S=>l.forEach((q,i)=>skriv(S,q,Math.round((n-bredde(q)+1)/2),top+i*9)),k?1:.7)}
 const navn=k?tr(k[1]):tr('Slukket'),sang=k?tr(k[2])+'. '+tr(k[3]):tr('Vælg en kanal. De spiller alle sammen noget trist.'),L=bredde(sang)+24;
 matrix($('rSkaerm'),KOL,RAE,S=>{
  if(t<stoej){for(let i=0;i<900;i++)S(Math.random()*KOL|0,Math.random()*RAE|0);return}
  const e=skriv(S,fr,2,2,2);if(k)skriv(S,'FM',e+2,9);
  if(k)for(let i=0;i<8;i++){if(!rolig.matches)soejler[i]=Math.max(1,Math.min(7,soejler[i]+(Math.random()*3|0)-1));for(let h=0;h<soejler[i];h++)for(let a=0;a<2;a++)S(KOL-25+i*3+a,15-h*2)}
  skriv(S,navn,2,20);
  if(rolig.matches){const ord=sang.split(' '),sider=[''];for(const o of ord){const n=sider.length-1;if(bredde(sider[n]+' '+o)>KOL-2)sider.push(o);else sider[n]+=(sider[n]?' ':'')+o}skriv(S,sider[(t/3500|0)%sider.length],2,31)}
  else{rul=(rul+1.4)%L;const a=Math.round(KOL*.35-rul);for(let q=a;q<KOL;q+=L)skriv(S,sang,q,31)}},k?1:.6)}
setInterval(tegnRadio,70);
