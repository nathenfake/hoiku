const $=i=>document.getElementById(i),V=$('v'),VG=V.getContext('2d'),LO=document.createElement('canvas'),G=LO.getContext('2d');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let save={found:{},eye:0};try{save={...save,...JSON.parse(localStorage.getItem('ren-v2-hoiku')||'{}')}}catch(e){}save.eye=0;
// 前の版（ren-hoiku）の図鑑を、初回に一度だけ引き継ぐ。前の版のセーブは消さない
if(!save.from1)try{const o=JSON.parse(localStorage.getItem('ren-hoiku')||'{}').found;if(o&&typeof o=='object')for(const r of RARE)if(typeof o[r[0]]=='string'&&!save.found[r[0]])save.found[r[0]]=o[r[0]];save.from1=1;localStorage.setItem('ren-v2-hoiku',JSON.stringify(save))}catch(e){}
let dbh=null;const keep=()=>{try{localStorage.setItem('ren-v2-hoiku',JSON.stringify(save))}catch(e){$('closetBtn').textContent='保存失敗'}if(dbh)dbh.doc('save/v2').set(save).catch(()=>{})};
let S=2,cx=24,cy=150,follow=false,tagOn=true,hits=[],renPos=null,bgKey='',furnM=0;
let mob=innerWidth<=1110;try{const v=localStorage.getItem('ren-v2-hoiku-view')||localStorage.getItem('ren-hoiku-view');if(v)mob=v=='1'}catch(e){}
const small=()=>mob||innerWidth<=760,pad=()=>small()?0:181*(devicePixelRatio||1)/S;
function dayChanged(){if(furnM!=day.m){furnM=day.m;rebuildFurniture(day.m)}uiKey=''}
function size(){const d=devicePixelRatio||1;V.width=innerWidth*d|0;V.height=innerHeight*d|0}
function home(){const d=devicePixelRatio||1;if(small()){S=Math.max(1,Math.round(Math.min(innerWidth,780)/390*d*(mob?1.35:.8)))}else S=Math.max(1,Math.round(Math.min((innerWidth-370)*d/545,innerHeight*d/370)));cx=34+pad();cy=118}
addEventListener('resize',size);
// ---- light ----
function dark(){const h=tod(T)/60,[a,b]=SUN[day.m-1];const n=h<a-.7||h>b+.7?1:h<a+.5?(a+.5-h)/1.2:h>b-.5?(h-b+.5)/1.2:0;const dusk=Math.max(0,1-Math.abs(h-b)/.9,.6-Math.abs(h-a)/.9);return{n,dusk}}
const lightsOn=()=>{const m=tod(T);return!day.closed&&m>=465&&m<1095};
// ---- people ----
function playProp(a){
 if(a.item)return ({kuma:'bear',rappa:'horn',milk:'milk',banana:'banana',ehon:'book',tsumiki:'blocks'})[a.item.art];
 if(a.path.length&&a.rest>0)return;
 const text=a.txt||'';
 for(const [word,prop] of [['ガラガラ','rattle'],['ぬいぐるみ','bear'],['人形','doll'],['おままごと','pan'],['どうぞ','apple'],['おえかき','pen'],['シール','sticker']])if(text.includes(word))return prop
}
// れんの目：いつもは まんまる(0)。場面で てん(1)・にこにこ(4)・ねむそう(5)
function renEye(a){const m=tod(T),p=a.pose,ph=phase(m);
 if(a.laugh>mt||a.pk)return 4;
 if(a.st=='visit')return m>900?4:1;
 if(a.path.length&&a.rest>0)return a.rest<2.5?5:1;
 if((a.item&&!a.path.length)||['eat','pool','cheer','slide'].includes(p))return 4;
 if(p=='support')return a.u>1.5&&a.u%9<5?4:0;
 if((m>=735&&m<day.nap+12)||(m>=day.napEnd-5&&m<day.napEnd+25))return 5;
 if(a.path.length)return 0;
 if(p=='look'||ph=='meet'||/じーっ|見てる/.test(a.txt||''))return 1;
 if(m>=1035&&mt%12<4)return 5;
 return mt%13<4?4:0}
function look(a){const o={...a.o};if(a.ren)o.eye=renEye(a);if(a.kind=='kid'&&inYard(a)&&!o.hat)o.hat='sun';let p=a.pose,f=a.f|0;if(a.laugh>mt&&!a.ren&&a.age!==0&&!a.path.length&&(p=='sit'||p=='stand'))p='cheer';let pose='stand',icon=null,dz=0;const kid=a.kind=='kid';
 if(p=='go'){pose=kid&&a.cr&&(a.ren||!a.spd)?'crawl':'walk';if(a.ren&&!a.cr)o.balance=1}
 else if(p=='support'){o.lowGrip=!!a.lowGrip;pose=a.u<.45?'sit':'hold';o.back=1;dz=a.u<.45?0:a.u<.9?-2:0}else if(p=='sit'||p=='eat'||p=='slide')pose='sit';else if(p=='pool'){pose='sit';dz=4}else if(p=='look'||p=='piano')o.back=1;else if(p=='cheer')pose=f%4<2?'cheer':'stand';else if(p=='run')pose='walk';else if(p=='hold')pose='hold';else if(p=='punch')pose='hand';else if(p=='pat'){pose='sit'}
 if(a.kind=='sen'&&String(a.ph).startsWith('nap')&&BREAKS.some(b=>b[0]==p)){pose='chair';dz=-4}
 if(p=='phone')icon='phone';if(p=='rice')icon='rice';if(p=='tea')icon='cup';
 if(a.back&&pose=='walk')o.back=1;if(a.cry){o.mood='cry'}else if(a.laugh>mt||p=='cheer'||p=='slide'||p=='pool')o.mood='happy';else if(((mt*1+a.id*1.7)%5)<.16)o.blink=1;
 if(p=='eat')o.mood=f%6<2?'happy':undefined;


 // Per-child timing, with a bounded set of cached keyframes.
 if(kid&&a.st=='in'&&!['sleep','go','run','slide','carry'].includes(p)){
  const beat=still?2:Math.floor(mt*(3.6+a.id%5*.37)+a.id*2.7)%8;
  o.beat=beat;
  o.act=p=='pool'?'pool':p=='eat'?'eat':p=='support'?'support':
    p=='cheer'||p=='hold'?'clap':a.rest>0?'pat':a.txt?.includes('絵本')?'book':a.txt?.includes('つみき')||a.txt?.includes('ブロック')?'blocks':o.back?'reach':pose=='sit'?'pat':'wave';
  const prop=playProp(a);
  if(prop&&['sit','stand','cheer'].includes(p)){o.act=prop;if(p=='cheer')pose='stand'}
  if(p=='support'&&a.u<.9)delete o.act;
  if(p=='support'&&a.u>=.9)dz-=beat==3||beat==4?1:0;
  if(o.act=='clap')pose='stand';
 }
 return{o:{...o,pose,f:pose=='walk'||pose=='crawl'?f%4:0},icon,dz}}
function put(c,sx,sy,flip){sx=Math.round(sx);sy=Math.round(sy);if(flip<0){G.save();G.translate(sx,0);G.scale(-1,1);G.drawImage(c,-20,sy-50);G.restore()}else G.drawImage(c,sx-20,sy-50)}
function person(a){if(inYard(a)&&(a.kind=='kid'||a.kind=='sen')){G.save();G.beginPath();G.rect(-2000,-2000,4000,4000);for(const q of[YWALL,YHOLE]){q.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath()}G.clip('evenodd');body(a);G.restore()}else body(a)}
function body(a){const l=look(a),[sx,sy]=P(a.x,a.y,(a.z||0)+l.dz);if(!a.z&&a.pose!='pool'&&l.o.pose!='chair'){disc(G,a.x+.04,a.y+.04,.41,'#46234439');disc(G,a.x,a.y,.26,'#45284135')}
 const bob=a.kind=='kid'&&a.pose=='run'?(a.f*2|0)%2:0;put(human(l.o),sx+(l.o.balance?Math.round(2*Math.sin(a.gaitTime*Math.PI/.38)):0),sy-bob,a.dir);if(l.icon){const c=pix(ART[l.icon]);G.drawImage(c,sx+(a.dir>0?4:-11)|0,sy-17|0)}
 hits.push({x:sx-9,y:sy-(a.kind=='kid'?26:38),w:18,h:a.kind=='kid'?27:39,a});if(a.ren)renPos=[sx,sy-(l.o.pose=='crawl'?20:l.o.pose=='sit'?22:28)]}
function babe(k,sx,sy,flip,pose){const l=look({...k,pose:'stand'});put(human({...l.o,pose:pose||'sit',f:0}),sx,sy,flip);if(k.ren)renPos=[sx,sy-22]}
const R4=(c,x,y,w,h)=>{G.fillStyle=c;G.fillRect(x|0,y|0,w,h)};
function ring(x,y,r,c){G.fillStyle=c;for(let i=0;i<20;i++){const a=i/20*6.283;G.fillRect(Math.round(x+Math.cos(a)*r*.85),Math.round(y+Math.sin(a)*r),1,1)}}
const strC=k=>k.ren?'#5fa9dc':['#ee5f8a','#5cb84f','#8f6fd6'][(k.park??k.id)%3];
// たたんだベビーカー
function folded(k,X,Y,air){const c=strC(k);X|=0;Y|=0;if(!air)R4('rgba(40,30,60,.16)',X-6,Y-1,13,3);
 R4(OUT,X-5,Y-19,11,16);R4(c,X-4,Y-18,9,14);R4(mix(c,.8),X-4,Y-8,9,4);R4('#fff6e6',X-4,Y-13,9,2);R4(mix(c,.8),X,Y-18,1,14);
 R4(OUT,X-5,Y-24,2,6);R4(OUT,X+4,Y-24,2,6);R4(OUT,X-6,Y-25,4,2);R4(OUT,X+3,Y-25,4,2);
 for(const q of[-4,4]){ring(X+q,Y-3,3,OUT);R4('#8d93a5',X+q-1,Y-4,2,2)}}
function vehicle(v){const face=v.ph>=4?(v.end<8?1:-1):(v.end<8?-1:1);const[sx,sy]=P(v.vx,v.vy),d=face;const riding=v.ride,p=v.p;
 if(v.car=='bike'){const X=sx,Y=sy;G.fillStyle='rgba(40,30,60,.16)';G.fillRect(X-11|0,Y-1|0,22,3);
  const w1=[X-8*d,Y+4*d-5],w2=[X+8*d,Y-4*d-5];ring(w1[0],w1[1],5,OUT);ring(w1[0],w1[1],4,'#8d93a5');ring(w2[0],w2[1],5,OUT);ring(w2[0],w2[1],4,'#8d93a5');
  const col=['#e5484d','#4a78d6','#6cc26a','#f4d04e'][v.k.id%4];for(let i=0;i<=8;i++){const t=i/8;R4(col,w1[0]+(w2[0]-w1[0])*t,w1[1]+(w2[1]-w1[1])*t-(t<.5?t*8:(1-t)*8)-1,2,2)}
  R4(OUT,X+6*d,Y-17-3*d,2,10);R4(OUT,X+(d>0?3:-7),Y-18-3*d,6,2);
  R4(OUT,X-8*d-5,Y+4*d-20,10,11);R4('#5b6478',X-8*d-4,Y+4*d-19,8,9);
  if(v.has=='v')babe(v.k,X-8*d,Y+4*d-11,d);
  if(riding){p.x=v.vx;p.y=v.vy;put(human({...p.o,pose:'sit',ride:1,back:d>0?1:0}),X,Y-9,d)}}
 else{const X=sx+(riding||v.push?11*d:0),Y=sy-(riding||v.push?6*d:0);G.fillStyle='rgba(40,30,60,.16)';G.fillRect(X-8|0,Y-1|0,16,3);const par=()=>{if(riding){p.x=v.vx;p.y=v.vy;put(human({...p.o,pose:v.t<mt&&p.path.length?'walk':'hold',f:(p.f|0)%4,back:d>0?1:0}),sx,sy,d)}};if(d<0)par();
  const col=strC(v.k);ring(X-6,Y-3,3,OUT);ring(X+6,Y-3,3,OUT);R4(OUT,X-8,Y-16,17,12);R4(col,X-7,Y-15,15,10);R4(mix(col,.85),X-7,Y-8,15,3);R4('#fff6e6',X-5,Y-14,11,5);
  if(v.has=='v')babe(v.k,X,Y-6,d);R4(col,X-7,Y-9,15,4);R4(mix(col,.8),X-7,Y-6,15,2);
  R4(OUT,X-8*d-(d<0?2:0),Y-27,10,2);R4(col,X-8*d-(d<0?1:0),Y-25,9,4);R4(OUT,X-8*d,Y-25,2,12);R4(OUT,X-10*d,Y-16,4,2);if(d>0)par()}
 if(riding&&wxNow()=='rain'&&v.car!='bike')brolly(sx,sy)}
function brolly(x,y){const c='#f08c3a';for(let i=0;i<6;i++)R4(i?c:OUT,x-3-i*2,y-46+i,6+i*4,1);R4(OUT,x-13,y-40,27,1);R4('#eee',x,y-39,1,10)}
// いないいないばあハウス
let bearT=0;const houseKid=()=>kids.find(k=>k.st=='in'&&k.pose=='house'&&!k.path.length&&k.u>.6);
function playHouse(){const k=houseKid(),c=k?(k.u-.7)%5:0,bear=!k&&bearT>mt,open=k?k.pk:bear;G.save();if(k&&!still&&c>2.3&&c<3.3)G.translate((mt*14|0)%2,0);
 const X=3.9,Y=9.3,X1=5.5,Y1=10.5,f=(a,b,z,h,q)=>wallY(G,Y1,a,b,z,h,q),s=(a,b,z,h,q)=>wallX(G,X1,a,b,z,h,q);
 flat(G,X+.12,Y+.12,1.75,1.35,'rgba(69,37,53,.20)');f(X,X1,0,22,'#ffe2a0');s(Y,Y1,0,22,'#e9bd72');for(let z=5;z<22;z+=5){f(X,X1,z,z+1,'#f3cf86');s(Y,Y1,z,z+1,'#d9aa60')}
 f(X,X+.09,0,22,'#fff6e0');f(X1-.09,X1,0,22,'#fff6e0');
 poly(G,[P(X1,Y,22),P(X1,Y1,22),P(X1,9.9,33)],'#e9bd72');disc(G,X1,9.9,.01,'#fff',26);s(9.8,10,25,28,'#fff6e0');
 s(9.5,10.3,0,18,'#c9704a');s(9.58,10.22,0,16,'#5a3a34');
 f(4.1,5.3,5,20,'#fff');f(4.2,5.2,6,19,'#6a4640');
 if(open){f(4.2,4.32,6,19,'#ff8fae');f(5.08,5.2,6,19,'#ff8fae')}else{f(4.2,5.2,6,19,'#ff9db5');for(let i=0;i<4;i++)f(4.26+i*.25,4.33+i*.25,6,19,'#ee7f9d');f(4.67,4.73,6,19,'#c95f7c')}
 f(4.05,5.35,3,5,'#fff6e0');
 const e=.16;poly(G,[P(X-e,Y1+e,21),P(X1+e,Y1+e,21),P(X1+e,9.9,35),P(X-e,9.9,35)],'#ef6a5a');for(let i=1;i<4;i++){const t=i/4,y=Y1+e-(Y1+e-9.9)*t,z=21+14*t;poly(G,[P(X-e,y,z),P(X1+e,y,z),P(X1+e,y,z+1),P(X-e,y,z+1)],'#d6503f')}
 poly(G,[P(X-e,Y1+e,19),P(X1+e,Y1+e,19),P(X1+e,Y1+e,21),P(X-e,Y1+e,21)],'#fff6e0');poly(G,[P(X1+e,Y1+e,19),P(X1+e,9.9,33),P(X1+e,9.9,35),P(X1+e,Y1+e,21)],'#fff6e0');poly(G,[P(X1+e,9.9,33),P(X1+e,Y-e,19),P(X1+e,Y-e,21),P(X1+e,9.9,35)],'#f0dcb8');
 const w=P(4.7,Y1,5);if(k&&open){const l=look(k),up=c<3.5?3:0;put(human({...l.o,pose:'head',mood:'happy',f:0}),w[0],w[1]+up,1)}
 if(bear){const q=pix(ART.kuma);G.drawImage(q,w[0]-q.width/2|0,w[1]-q.height|0)}
 f(4.05,5.35,3,5,'#fff6e0');G.restore();if(k&&k.ren)renPos=[w[0],w[1]-(open?14:32)];
 hits.push({x:w[0]-18,y:w[1]-30,w:44,h:40,house:1})}
function chair(x,y,c){box(G,x-.4,y-.5,0,.8,.12,19,mix(c,.92));box(G,x-.4,y-.4,0,.8,.8,5,c)}
// ---- traffic: L=長さ h=車体の高さ top=[後ろからの位置,長さ,高さ] ----
const CARS=[{L:2.7,h:6,top:[.5,1.5,6],c:['#d8322f','#2f66c4','#f4f4f4','#3a3f52']},{L:2.1,h:7,top:[.08,1.5,8],c:['#ff8a2b','#35a79c','#ee5f8a','#ffd02e']},{L:2.7,h:6,top:[.5,1.5,6],c:['#ffc21f'],lamp:'#3fae5a'},{L:2.7,h:6,top:[.5,1.5,6],c:['#ffffff'],low:'#23263a',lamp:'#e5322d'},{L:4.8,h:8,top:[.05,4.7,13],c:['#2f9e5b','#d8322f','#2f66c4']},{L:3.8,h:4,top:[2.75,1,11],cargo:[0,2.65,18],c:['#2f66c4','#2f9e5b','#ff8a2b']},{L:2.3,h:7,top:[.08,1.7,9],c:['#d8262c'],mark:1}];
function car(x,y,d,q,c){const w=1.35,E=q.L,at=(u,l)=>d>0?y+u:y+E-u-l,z=3+q.h,glass='#6fb9e6';
 flat(G,x-.05,y-.05,w+.25,E+.15,'rgba(30,25,50,.28)');box(G,x,y,3,w,E,q.h,c);
 if(q.low){wallX(G,x+w,y,y+E,3,6,q.low);wallY(G,y+E,x,x+w,3,6,q.low)}
 for(const u of[.3,E-.75]){const a=at(u,.45);wallX(G,x+w,a,a+.45,0,6,OUT);wallX(G,x+w,a+.13,a+.32,2,4,'#b9bdc8')}
 for(const u of[.06,w-.34])wallY(G,y+E,x+u,x+u+.28,5,8,d>0?'#fff3a8':'#ff4a3d');wallY(G,y+E,x+w/2-.2,x+w/2+.2,4,6,'#fff');
 [[...q.top,c],...(q.cargo?[[...q.cargo,'#f4f4f4']]:[])].map(p=>[at(p[0],p[1]),p[1],p[2],p[3]]).sort((a,b)=>a[0]-b[0]).forEach(([a,l,h,k])=>{box(G,x+.08,a,z,w-.16,l,h,k);const X=x+w-.08;
  if(k!=c){wallX(G,X,a+.1,a+l-.1,z+6,z+9,c);return}
  wallX(G,X,a+.12,a+l-.12,z+1,z+h-2,glass);for(let u=.75;u<l-.3;u+=.75)wallX(G,X,a+u,a+u+.1,z+1,z+h-2,mix(c,.72));wallY(G,a+l,x+.2,x+w-.2,z+1,z+h-2,glass)});
 if(q.mark)wallX(G,x+w,y+E/2-.25,y+E/2+.25,5,8,'#fff');
 if(q.lamp)box(G,x+w/2-.25,at(1.1,.25),z+q.top[2],.5,.25,3,q.lamp)}
function traffic(L){const t=Date.now()/1000,m=tod(T),rr=rareNow().map(r=>r.k);for(const i of[0,1]){if(rr.some(k=>i?k=='shoubou'||ZKM[k]?.[3]=='road':k=='yakiimo'))continue;const s=(t+i*8)/19,n=Math.floor(s)%99991;if(hash(n,i,81)>(m<330||m>1320?.3:.75))continue;
  const q=CARS[hash(n,i,82)*CARS.length|0],c=q.c[hash(n,i,83)*q.c.length|0],u=(s-Math.floor(s))*88,y=Math.round((i?-34+u:54-u)*8)/8,x=i?25.9:23.2;L.push([x+y+q.L/2+.7,()=>car(x,y,i?1:-1,q,c)])}}
function futon(k,b){const[x,y]=b,c=['#3f9be0','#ee5f8a','#ffc42e','#5cb84f','#8f6fd6'][k.id%5];flat(G,x-.05,y-.05,1.2,1.95,'#cfd3df');flat(G,x,y,1.1,1.85,'#fff',2);flat(G,x+.2,y+.12,.7,.42,'#e6eefa',3);
 if(k.st=='in'&&k.pose=='sleep'){const[sx,sy]=P(x+.55,y+.42,4);const o={...k.o,pose:'head',mood:'sleep',f:0};delete o.hat;put(human(o),sx,sy+4,1);const br=((mt*.7+k.id)%2<1)?1:0;box(G,x+.06,y+.68,2,.98,1.12,3+br,c);flat(G,x+.06,y+.68,.98,.22,'#fff',5+br);if((mt*.4+k.id*.37)%3<1.6){const z=pix(ART.zzz);G.drawImage(z,sx+8|0,sy-20-((mt*3+k.id)%4)|0)}
  hits.push({x:sx-9,y:sy-10,w:18,h:22,a:k});if(k.ren)renPos=[sx,sy-13]}}
function rarePos(r){const m=tod(T)-r.a,u=m/(r.b-r.a),t=mt,k=r.k,stroll=s=>10.5+8*Math.sin(t*s/8+r.a),park=8.5+hash(day.n,r.a,20)*4.5;
 const zk=ZKM[k];if(zk){const h=hash(day.n,r.a,17),h2=hash(day.n,r.a,18),h3=hash(day.n,r.a,19);
  // 園の外は、すぐ手前の芝生だけ
  const lawnAt=()=>[5+h*10+Math.sin(t*.22)*.6,15.5+h2*1.3,0];
  if(zk[3]=='lawn'||(zk[3]=='yard'&&h3<.4))return lawnAt();
  if(zk[3]=='tree'&&h3<.4){const q=[[6.4,19],[12.4,18.7]][h*2|0];return[q[0]+.3,q[1]+.3,16+h2*8]}
  if(zk[3]=='fly'&&h3<.4){const[a,b]=lawnAt();return[a+Math.sin(t*.5)*1.6,b+Math.cos(t*.7)*.6,17+Math.sin(t*2)*6]}
  return{yard:()=>{const q=[[14.6,3.7],[12,4],[8.9,2],[10.3,3],[17,3.8],[9,4]][h*6|0];return[q[0]+Math.sin(t*.3)*.3,q[1],Math.max(0,Math.sin(t*2.2))*2]},lawn:()=>[2.5+h*12+Math.sin(t*.22)*1.1,15.7+h2*.8,0],tree:()=>[13.1+(h-.5)*.5,2.4,14+h2*10],fly:()=>[11+h*4+Math.sin(t*.5)*2.2,1.8+Math.cos(t*.7),17+Math.sin(t*2)*6],sky:()=>[2+((t*.35+h*13)%13),2-((t*.12)%5),78+Math.sin(t)*3],walk:()=>[20.3+h*1.4,stroll(.7),0],road:()=>[26.4,park,(t*3|0)%2*.5],gate:()=>[21,11+h*2+Math.sin(t*.3)*.5,0],wall:()=>[18.35,11+h*2,4],niji:()=>[7,-1.5,58]}[zk[3]]()}
 return{neko:()=>[11.6+Math.sin(t*.2)*.8,1.2,0],shiba:()=>[21.5,stroll(.9),0],kamo:()=>[21.3,stroll(.45),0],chou:()=>[12.4+Math.sin(t*.5)*2.6,1.6+Math.cos(t*.7)*1,16+Math.sin(t*2)*6],fuusen:()=>[3+((t*.25)%13),4-((t*.12)%6),74+Math.sin(t)*3],hato:()=>[21,12.4+Math.sin(t*.3)*.5,0],mai:()=>[14.6+Math.sin(t*.03)*.5,3.3,0],kabuto:()=>[13.3,2.5,9],yuki:()=>[14.4,1.4,0],tanuki:()=>[6.5+Math.sin(t*.3)*2,16.2,0],obake:()=>[4.6+Math.sin(t*.4)*2,11.4,10+Math.sin(t*1.5)*3],ufo:()=>[13+Math.sin(t*.3)*3,.6,64+Math.sin(t)*4],santa:()=>[14.4,10.3,0],oni:()=>[14.4,10.3,0],yakiimo:()=>[23.7,park,0],shoubou:()=>[26.4,park,0]}[k]()}
// ---- frame ----
function drawSnack([x,y]){
 const c=pix(snackArt[day.snackN].split('/'));
 R4('#96849a',x-5,y,11,3);R4('#c7d7eb',x-6,y-1,13,3);
 R4('#fffdf7',x-5,y-2,11,4);R4('#fffdf7',x-3,y-3,7,6);
 G.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height+1))
}
let sparkles=[];
function catchVisit(h){
 if(!rareNow().some(r=>visitKey(r)===h.visit))return false;
 save.caught=[...(save.caught||[]).slice(-255),h.visit];
 hits=hits.filter(q=>q.visit!==h.visit);
 sparkles.push({at:performance.now(),pos:h.center,day:day.n});
 uiKey='';
 return true
}
function drawSparkles(){
 const now=performance.now();
 sparkles=sparkles.filter(e=>e.day===day.n&&now-e.at<720);
 if(!sparkles.length)return;
 const star=pix(['...y...','..ywy..','yywwwyy','.ywwyy.','..yyy..','.yy.yy.','.y...y.']);
 const tiny=pix(['.w.','wyw','.w.'],0);
 for(const e of sparkles){
  const t=(now-e.at)/720;
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,r=still?10:(i%2?19:28)*(1-(1-t)**3);
   const c=i%2||t>.68?tiny:star;
   const x=e.pos[0]+Math.cos(a)*r,y=e.pos[1]+Math.sin(a)*r-(still?0:12*t);
   if(t<.85||i%2)G.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height/2))
  }
 }
}
function draw(){const m=tod(T),w=wxNow(),dk=dark(),sn=w=='snow';const tk=dk.n>.6?'night':dk.dusk>.45?'dusk':'day';const bk=day.m+'|'+sn+'|'+tk;if(bk!=bgKey){bgKey=bk;drawBG(day.m,sn,tk)}
 const W=Math.ceil(V.width/S)+1,HH=Math.ceil(V.height/S)+1;if(LO.width!=W||LO.height!=HH){LO.width=W;LO.height=HH}
 if(follow&&renPos){const ox=pad();cx+=(renPos[0]+ox-cx)*.07;cy+=(renPos[1]+(small()?($('p').classList.contains('shut')?0:innerHeight*.2*(devicePixelRatio||1)/S):10)-cy)*.07}
 const bx=W/2,by=HH/2;cx=Math.max(-BOX+bx,Math.min(BGW-BOX-bx,cx));cy=Math.max(-BOY+by,Math.min(BGH-BOY-by,cy));if(W>BGW)cx=BGW/2-BOX;if(HH>BGH)cy=BGH/2-BOY;
 const ox=Math.round(bx-cx),oy=Math.round(by-cy);view={ox,oy};G.setTransform(1,0,0,1,0,0);G.imageSmoothingEnabled=false;G.fillStyle=sn?'#e4edf5':'#a9d98a';G.fillRect(0,0,W,HH);G.translate(ox,oy);G.drawImage(BG,-BOX,-BOY);hits=[];const had=renPos;renPos=null;
 const on=lightsOn(),ph=phase(m),napT=!day.closed&&m>=day.nap-8&&m<day.napEnd+4;
 if(napT)for(const k of kids)futon(k,seat(k,beds));
 const L=[];for(const f of FURN)if(!(napT&&f.nap))L.push([f.k,()=>{G.drawImage(f.c,f.sx,f.sy);if(ph=="snack"&&f.plate)drawSnack(f.plate)}]);
 [...NAPC,NAPD].forEach((p,i)=>sens.some(s=>s.st=='in'&&!s.path.length&&String(s.ph).startsWith('nap')&&BREAKS.some(b=>b[0]==s.pose)&&Math.hypot(s.x-p[0],s.y-p[1])<.3)&&L.push([p[0]+p[1]-.05,()=>chair(p[0],p[1],['#e5484d','#2f7fd0','#ffc21f','#3fae5a','#f0782b'][i])]));
 traffic(L);slotMachine(L);
 if(!napT)L.push([14.75,playHouse]);
 for(const k of kids){if((k.st=='in'&&k.pose!='sleep'&&k!==houseKid())||k.st=='out')L.push([k.x+k.y+(k.pose=='pool'?1.2:k.pose=='slide'?.9:0),()=>person(k)])}
 for(const v of visits)if(v.type=='out'&&v.has=='k')L.push([v.k.x+v.k.y,()=>person(v.k)]);
 const carry=(a,k)=>{const[sx,sy]=P(a.x,a.y);const h=a.pose=='hold'?14:8;babe(k,sx+(a.pose=='hold'?a.dir*7:a.dir*3),sy-h,a.dir)};
 for(const s of sens)if(s.st=='in'||s.busy==2)L.push([s.x+s.y,()=>{person(s);const v=visits.find(v=>v.s==s&&v.has=='s');if(v)carry(s,v.k)}]);
 for(const k of kids)if(k.parked)L.push([PARKX+parkY(k),()=>folded(k,...P(PARKX,parkY(k)))]);
 for(const v of visits){if(v.car!='walk'&&(v.ride||v.parked||(v.ph==9&&!v.foot)))L.push([v.vx+v.vy,()=>vehicle(v)]);if(!v.ride)L.push([v.p.x+v.p.y,()=>{const q=v.p;person({...q,id:50,pose:q.path.length?'go':q.pose});if(v.has=='p'||(v.car=='walk'&&v.has=='v'))carry(q,v.k);if(v.fold){const f=P(q.x,q.y);folded(v.k,f[0]+12*(q.dir||1),f[1]-2,1)}if(wxNow()=='rain'&&q.x>18.6)brolly(...P(q.x,q.y))}])}
 for(const i of items)L.push([i.x+i.y,()=>{const c=pix(ART[i.art]),[x,y]=P(i.x,i.y,i.art=='awa'?0:Math.abs(Math.sin(mt*3))*(i.art=='ball'?9:1));if(i.art=='awa')for(let j=0;j<7;j++){const u=(mt*.35+j/7)%1;G.drawImage(pix(['.s.','s.s','.s.'],0),x+Math.sin(j*2+u*5)*14|0,y-u*36|0)}else G.drawImage(c,x-c.width/2|0,y-c.height|0)}]);
 for(const r of rareNow()){const[x,y,z]=rarePos(r);L.push([x+y+(z>12?40:0),()=>{const rows=r.k=='chou'?(mt*5%2<1?ART.chou:ART.chou2):ART[r.k],c=pix(rows),p=P(x,y,z),X=p[0]-c.width/2|0,Y=p[1]-c.height|0;const big=ZKM[r.k]?.[7]||['yakiimo','shoubou','santa','oni','yuki'].includes(r.k)?2:1;G.drawImage(c,p[0]-c.width*big/2|0,p[1]-c.height*big|0,c.width*big,c.height*big);const q=5;hits.push({x:X-q-(big-1)*c.width/2,y:p[1]-c.height*big-q,w:c.width*big+q*2,h:c.height*big+q*2,rare:r.k,visit:visitKey(r),center:[p[0],p[1]-c.height*big/2]})}])}
 for(const p of pass)L.push([p.x+p.y,()=>{if(p.type=='bike'){vehicle({car:'bike',ride:true,ph:0,type:'in',end:p.way>0?-7:25,k:{id:p.id},p,vx:p.x,vy:p.y});return}person(p);if(p.type=='pupil'){const[x,y]=P(p.x,p.y);if(p.back)R4(p.o.top2,x-4,y-17,9,8)}if(p.type=='dog'){const q=P(p.x-.15,p.y+p.way*1.1),c=pix(ART.inu),b=(p.f|0)%2;G.save();G.translate(q[0]|0,q[1]-c.height-b|0);if(p.way<0)G.scale(-1,1);G.drawImage(c,-6,0);G.restore();const e=P(p.x,p.y);for(let i=1;i<6;i++)R4('#e5484d',e[0]+(q[0]-e[0])*i/6,e[1]-13+(q[1]-e[1]+4)*i/6,1,1)}if(wxNow()=='rain'&&p.type!='jog')brolly(...P(p.x,p.y+(p.type=='pupil'?.6:0)))}]);
 critters(L,w,dk);
 L.push([31,()=>G.drawImage(PL,-160,140)]);L.push([40,()=>G.drawImage(frontTrees,-380,90)]);
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const f of fx){const v=visits.find(v=>v.k==f.a);let q;if(f.a.ren&&renPos)q=renPos;else{const p=P(v&&v.has!='k'?(v.has=='s'?v.s:v.p).x:f.a.x,v&&v.has!='k'?(v.has=='s'?v.s:v.p).y:f.a.y);q=[p[0],p[1]-(f.a.kind=='kid'?28:40)]}const c=pix(ART[f.art]);G.drawImage(c,q[0]+6|0,q[1]-7-Math.sin((f.t-mt)*3)*2|0)}
 if(ph=='meet'||kids.some(k=>k.st=='in'&&k.sp&&k.sp[4].startsWith('ピアノ')&&!k.path.length))for(let i=0;i<3;i++){const u=(mt*.3+i/3)%1,p=P(10.6,7.6,26+u*26);G.globalAlpha=1-u;G.drawImage(pix(ART.note),p[0]+Math.sin(u*6+i)*8|0,p[1]|0);G.globalAlpha=1}
 // light
 const outer=()=>{G.beginPath();G.rect(-ox,-oy,W,HH);BUILD.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath()};
 const ambient=(c)=>{G.fillStyle=c;if(on){outer();G.fill('evenodd')}else G.fillRect(-ox,-oy,W,HH)};
 if(w=='rain'||w=='cloudy')ambient(w=='rain'?'rgba(50,70,110,.24)':'rgba(70,80,110,.1)');if(dk.dusk>0)ambient(`rgba(255,130,60,${dk.dusk*.2})`);if(dk.n>0)ambient(`rgba(18,22,66,${dk.n*.62})`);
 if(!on&&dk.n<.5){G.beginPath();BUILD.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.fillStyle='rgba(25,28,70,.42)';G.fill()}
 // falling things, only outside
 const S1=seasonOf(day.m),kind=w=='rain'?'rain':sn?'snow':S1=='spring'&&day.m<5?'petal':S1=='autumn'&&day.m>9?'leaf':dk.n>.8&&S1=='summer'?'fire':dk.n>.8&&w=='sunny'?'':'';
 if(kind){G.save();outer();G.clip('evenodd');const n=(kind=='rain'?.0016:kind=='snow'?.0012:.00022)*W*HH|0,t=still?3:performance.now()/1000;for(let i=0;i<n;i++){const a=hash(i,71),b=hash(i,72),v=kind=='rain'?260:kind=='snow'?22:kind=='fire'?0:16;let x=(a*W+(kind=='rain'?-t*40:Math.sin(t*(.6+b)+i)*8))%W,y=(b*HH+t*v*(.7+a*.6))%HH;if(x<0)x+=W;x-=ox;y-=oy;if(kind=='rain'){G.fillStyle='rgba(190,215,255,.75)';G.fillRect(x|0,y|0,1,6)}else if(kind=='fire'){G.globalAlpha=Math.max(0,Math.sin(t*1.3+i));G.fillStyle='#e8ff7a';G.fillRect(x|0,y|0,2,2);G.globalAlpha=1}else{G.fillStyle=kind=='snow'?'#fff':kind=='petal'?'#ffc4d6':['#e4702f','#f0b52e'][i%2];G.fillRect(x|0,y|0,2,kind=='snow'?2:1+(Math.sin(t*3+i)>0))}}G.restore()}
 drawSparkles();
 // to screen, then crisp text
 VG.imageSmoothingEnabled=false;VG.drawImage(LO,0,0,W*S,HH*S);
 const d=devicePixelRatio||1,tag=(x,y,s,bg,fg,fs)=>{VG.font=`${fs*d}px DotGothic16,sans-serif`;const tw=VG.measureText(s).width+10*d,h=(fs+7)*d,X=(x+ox)*S-tw/2|0,Y=(y+oy)*S-h|0;VG.fillStyle=OUT;VG.fillRect(X-2*d,Y-2*d,tw+4*d,h+4*d);VG.fillStyle=bg;VG.fillRect(X,Y,tw,h);VG.fillStyle=fg;VG.textBaseline='middle';VG.textAlign='center';VG.fillText(s,X+tw/2,Y+h/2+d*.5)};
 const rf=S/d>=1.4?14:13;{const k=houseKid(),p=P(4.7,9.9,k&&k.ren?66:50);if(k&&!napT){const c=(k.u-.7)%5;if(k.pk)tag(p[0],p[1],'ばあ！','#fff','#b3262d',rf);else if(c>1.5)tag(p[0],p[1],'いないいない…','#fff',OUT,rf)}}
 [['ひよこ組',0,3.5,'#ffd84a'],['りす組',0,10.6,'#f2a878'],['うさぎ組',12.2,7,'#ffb9c9']].forEach(q=>{const p=P(q[1],q[2],H+3);tag(p[0],p[1],q[0],q[3],OUT,rf)});
 if(day.closed){const p=P(18.2,8.9,20);tag(p[0],p[1],'おやすみ','#fff','#b3262d',14)}
 if(renPos&&tagOn)tag(renPos[0],renPos[1]-3,'れん','#fff','#b3262d',14);
}
let view={ox:0,oy:0};
// birds & insects of the season
function critters(L,w,dk){if(dk.n>.55||w=='rain')return;const m=day.m,S1=seasonOf(m),fly=S1=='spring'?'fg':'fn';const spr=(k,x,y,z,flip=1)=>L.push([x+y+(z>12?30:0),()=>{const c=pix(ART[k]),p=P(x,y,z);if(z>3){G.fillStyle='rgba(40,30,60,.12)';const s=P(x,y);if(z<40)G.fillRect(s[0]-2|0,s[1]|0,5,2)}G.save();G.translate(p[0]|0,p[1]-c.height|0);G.scale(flip,1);G.drawImage(c,-(c.width>>1),0);G.restore()}]);
 const spots=[[11.8,.95],[14.3,3],[3.4,15.6],[13.6,15.9],[20.1,13.4],[-1.6,10.6],[16.2,16.1]],n=S1=='spring'?7:S1=='summer'?3:5;
 for(let i=0;i<n;i++){const [x0,y0]=spots[i],u=(mt+i*11.3)%46,hop=Math.floor((mt+i)*.7),hx=(hash(i,hop,5)-.5)*.7,hy=(hash(i,hop,6)-.5)*.5,hz=Math.max(0,Math.sin(((mt+i)*.7%1)*3.14*3))*((mt+i)*.7%1<.33?4:0);const wing=(mt*9|0)%2?'A':'B';
  if(u<32)spr(S1=='spring'&&i%2==0?'uguisu':'suzume',x0+hx,y0+hy,hz,hash(i,hop,7)<.5?1:-1);else if(u<37){const q=(u-32)/5;spr((S1=='spring'&&i%2==0?'fg':'fn')+wing,x0+q*5,y0-q*4,q*90)}else if(u>42){const q=(46-u)/4;spr((S1=='spring'&&i%2==0?'fg':'fn')+wing,x0-q*5,y0-q*3,q*80,-1)}}
 const v=mt%58;if(v<24)for(let i=0;i<(S1=='winter'?7:4);i++){const a=S1=='winter'?Math.abs(i-3):i*.8,b=S1=='winter'?(i-3)*.9:hash(i,2)*2;spr((S1=='winter'?'fw':fly)+((mt*4+i*.7|0)%2?'A':'B'),-14+v*2-a,8-v*.7+b,95)}
 if(S1=='autumn'||m==8)for(let i=0;i<6;i++){const t=mt*.35+i*2.1,c=[[12,2],[4,16],[15,16.5],[-2,9],[20.6,8],[9,16.4]][i];spr(S1=='autumn'?'tonboR':'tonboB',c[0]+Math.sin(t)*1.6+Math.sin(t*3.1)*.3,c[1]+Math.cos(t*.8)*.9,20+Math.sin(t*2)*6,Math.cos(t)>0?1:-1)}
 if(S1=='spring')for(let i=0;i<4;i++){const t=mt*.4+i*1.7,c=[[10.8,1],[10,15.6],[2,16],[18.9,12.2]][i];spr((mt*5+i|0)%2?'chou':'chou2',c[0]+Math.sin(t)*1.3,c[1]+Math.cos(t*1.3)*.5,12+Math.sin(t*3)*5)}
 if(m==1)spr('tako',15.2+Math.sin(mt*.4)*.8,1.6,70+Math.sin(mt*.9)*7)}
// ---- walk window ----
const WG=$('wv').getContext('2d');
const WSC=[
 ['machi','おうちの道',['まちのにおいをくんくん。','どこかの家からカレーのにおい。','ポストにタッチした。']],
 ['shoten','商店街',['パン屋さんのまえで足がとまる。','お店のおばちゃんに手をふった。','くだもの、ぜんぶ指さし。']],
 ['kawa','川ぞい',['かもの親子がすいーっ。','お水がきらきらしてる。','橋のうえで「おーい！」']],
 ['hatake','田んぼ道',['ひろーいところに出た。','あぜ道をそろそろ。','土のにおいがする。']],
 ['namiki','並木道',['木のトンネルをくぐる。','葉っぱのあいだから光がちらちら。','木をぺたぺたさわった。']],
 ['senro','線路のよこ',['でんしゃ！　でんしゃ！','ガタンゴトンに手をふった。','つぎの電車をじーっと待つ。']],
 ['jinja','神社のまえ',['赤い鳥居をくぐった。','ぺこりとおじぎ。','しーんとしてる。']],
 ['hana','お花ばたけ',['お花にそーっと顔をちかづけた。','いいにおい。','どの色がすき？']],
 ['gakkou','学校のまえ',['おにいさんおねえさんの声がする。','大きな時計を見あげた。','チャイムがきこえた。']],
 ['shobo','消防署',['消防車に大こうふん！','消防士さんが手をふってくれた。','赤いのがいっぱい。']]];
const WSE={spring:['ツバメがびゅーんと飛んだ。','花びらがほっぺについた。'],summer:['セミの声がにぎやか。','お茶をごくごく。'],autumn:['トンボがとまった。','どんぐりをひろった。'],winter:['はく息がしろい。','風がつめたくてほっぺが赤い。']};
const PZN=[['yugu','遊具ひろば',['すべり台、先生といっしょに。','砂をにぎってにこにこ。']],['ike','池のほとり',['かもさんにごあいさつ。','お水をのぞきこんでる。']],['hana','花だん',['お花のまえでにこにこ。','ちいさい虫を見つけた。']],['hiroba','しばふひろば',['ボールをころころ、おいかけっこ。','しばふの上でごろごろ。']],['sl','汽車ひろば',['大きな汽車を見あげた。','「ぽっぽー！」のまね。']]];
const mod=(a,b)=>((a%b)+b)%b;
function walkScene(c){const N=WSC.length,r=Math.floor(c/N),o=pickN(N,N,day.n*13+r),z=pickN(N,N,day.n*13+r-1)[N-1];if(o[0]==z)[o[0],o[1]]=[o[1],o[0]];return WSC[o[mod(c,N)]]}
function parkZone(m){const i=Math.max(0,Math.min(4,Math.floor((m-day.walk-14.4)/6.5)));return PZN[pickN(5,5,day.n*17)[i]]}
const walkSc=u=>mt*14*(u>.5?-1:1);
function drawWalk(){const m=tod(T),on=phase(m)=='walk';$('w').classList.toggle('on',on);if(!on||$('w').classList.contains('shut'))return;const u=(m-day.walk)/60,park=u>.24&&u<.78,S1=seasonOf(day.m),g=WG,W=300,F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const base=112,gy=base-14,sc=park?0:walkSc(u),zone=park?parkZone(m):walkScene(Math.floor((sc*.5+W/2)/62/6));
 $('wt').textContent=(park?'公園：':u<.5?'おさんぽ：':'かえり道：')+zone[1]+`　あと${Math.max(1,Math.ceil(day.walkEnd-m))}分`;const lines=[...zone[2],WSE[S1][Math.floor(mt/36)%2]],line=lines[Math.floor(mt/9)%lines.length];if($('wc').textContent!=line)$('wc').textContent=line;
 const ic=(k,x,y,s=1,fl=1)=>{const c=pix(ART[k]);g.imageSmoothingEnabled=false;g.save();g.translate(Math.round(x),Math.round(y));g.scale(fl*s,s);g.drawImage(c,-(c.width>>1),-c.height);g.restore()};
 const sky={spring:['#bfe6fb','#fdeef4'],summer:['#7fcdf6','#d3f1ff'],autumn:['#a8d4f0','#fff0d8'],winter:['#c4dcec','#eef5fa']}[S1];F(sky[0],0,0,W,140);F(sky[1],0,56,W,42);
 const cl=(x,y,k=1)=>{F('#fff',x,y,26*k,6*k);F('#fff',x+5*k,y-4*k,14*k,5*k)};cl((40+mt*1.2)%340-30,18);cl((190+mt*.8)%340-30,30);if(S1=='summer'){cl((110+mt*.4)%380-60,46,2.2);cl((126+mt*.4)%380-60,34,1.6)}
 const hc={spring:['#b9dcae','#9fce93'],summer:['#8cc79a','#6fb582'],autumn:['#d9b27a','#c98d5a'],winter:['#b9c6cf','#a3b3bd']}[S1];
 for(let k=0;k<2;k++)for(let i=0;i<5;i++){const w=k?110:150,q=sc*(k?.16:.08),n=Math.floor(q/90)+i-1,x=n*90-q,h=(k?16:28)+hash(n,k,41)*14;for(let j=0;j<h;j+=3){const v=w*Math.sqrt(1-(j/h)**2);F(hc[k],x+(w-v)/2,gy-j-3,v,3)}}
 // 季節の鳥と空のおともだち
 {const n=Math.floor(mt/16),q=mt%16/16,kd={spring:['tsubame','fgA','monshiro'],summer:['tsubame','fnA','ageha'],autumn:['tonboR','fnA','tobi'],winter:['fwA','hakucho','fwA']}[S1][mod(n,3)],y=26+hash(n,43)*26;for(let i=0;i<(kd=='hakucho'||kd=='tobi'?2:4);i++){const k=kd.length==3&&kd[2]=='A'&&(mt*5+i|0)%2?kd.slice(0,2)+'B':kd;ic(k,W+20-q*380+i*17,y+(i%2)*7+Math.sin(mt*3+i)*2,1)}
  const e=Math.floor(mt/47);if(mt%47<30)ic(['hikoki','kikyu','fuusen','heli','hikousen'][hash(e,44)*5|0],-20+mt%47*11.5,24+Math.sin(mt)*2)}
 const put2=(o,x,y,fl)=>{const c=human(o);x=Math.round(x);y=Math.round(y);if(fl<0){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(c,-20,y-50);g.restore()}else g.drawImage(c,x-20,y-50)};
 const tree=(x,b=base)=>{const q=S1=='spring'&&day.m<5?['#f09ab4','#ffbdd0']:S1=='autumn'?['#d0662a','#f0a63a']:S1=='winter'?['#2f6f52','#43936b']:['#2f8a4e','#57b565'];F('#6d4a34',x-2,b-22,5,22);F(q[0],x-13,b-46,27,22);F(q[0],x-9,b-52,19,32);F(q[1],x-9,b-48,16,14);F(q[1],x-11,b-40,8,8)};
 const fc={spring:['#e5484d','#ffd23f','#ff9db5'],summer:['#ffd23f','#ffb52e','#fff'],autumn:['#ff9db5','#fff','#e07ab8'],winter:['#e5484d','#fff','#ffd23f']}[S1];
 const flowers=(x,w,y,rows)=>{F(S1=='winter'?'#8fa86f':'#6fb55c',x,y-rows*5-2,w,rows*5+2);for(let r=0;r<rows;r++)for(let i=0;i<w/7;i++)F(fc[r%3],x+i*7+(r%2)*3,y-3-r*5+Math.sin(mt*2+i)*.6,3,3)};
 let ren;if(!park){
  F({spring:'#cfe3b0',summer:'#a9d48c',autumn:'#e2d3a0',winter:'#d9d4c0'}[S1],0,gy,W,14);
  for(let i=0;i<7;i++){const n=Math.floor(sc*.5/62)+i-1,x=Math.round(n*62-sc*.5),k=walkScene(Math.floor(n/6))[0],j=mod(n,6),h1=hash(n,1),h2=hash(n,2),c=['#e8a860','#7fb4d8','#e08078','#a9c86a','#b08fd8','#f2dfc0'][h2*6|0];
   if(k=='machi'){const h=26+h1*20|0,ty=hash(n,3)*3|0;F(c,x+2,gy-h,52,h);const rf=mix(c,.62);if(ty==0)for(let q=0;q<14;q++)F(rf,x-2+q*2,gy-h-q,60-q*4,1);else if(ty==1){F(rf,x-1,gy-h-5,58,6);F(mix(c,.8),x+36,gy-h-13,8,9)}else{for(let q=0;q<12;q++)F(rf,x-1+q,gy-h-q,58-q*2,1);F('#ffe9a8',x+22,gy-h-7,8,5)}
    F('#fff',x+7,gy-h+7,13,12);F('#7fb6d6',x+8,gy-h+8,11,10);F('#6d4a34',x+30,gy-19,11,19);F('#ffd23f',x+38,gy-10,1,2);if(h2<.5){F('#e5484d',x+46,gy-9,6,7);F('#8d93a5',x+48,gy-2,2,2)}else{F('#5aa35a',x+44,gy-7,12,7);F('#7fc07a',x+46,gy-9,7,4)}}
   else if(k=='shoten'){F('#f7ead2',x+1,gy-40,60,40);F(mix(c,.8),x+1,gy-42,60,13);const a=['banana','ehon','milk','ball','rappa','kuma'][j];F('#fff',x+20,gy-41,22,11);g.drawImage(pix(ART[a]),x+26,gy-41,10,10);for(let q=0;q<10;q++)F(q%2?'#fff':c,x+1+q*6,gy-29,6,7);F('#8fd0f5',x+5,gy-20,30,13);for(let q=0;q<4;q++)F(['#e5484d','#ffd23f','#6cc26a','#f08c3a'][(q+j)%4],x+7+q*7,gy-12,5,5);F('#c98f58',x+4,gy-7,32,7);F('#6d4a34',x+43,gy-20,12,20)}
   else if(k=='kawa'){F('#8cc979',x,gy-22,62,6);F('#6fbbe6',x,gy-17,62,24);for(let q=0;q<5;q++)F('#c9ecff',x+mod(q*17+mt*3+n*7,56),gy-13+q*4,7,1);if(j==1||j==4)ic(S1=='winter'?'hakucho':'kamo',x+30+Math.sin(mt*.4+n)*9,gy-3+Math.sin(mt*2)*.7);F('#e9e2d2',x,gy+3,62,2);for(let q=0;q<4;q++)F('#e9e2d2',x+q*16,gy+3,2,9)}
   else if(k=='hatake'){const q={spring:['#a9d6ea','#5fae58'],summer:['#5fb04e','#86cc66'],autumn:['#e2b53c','#f6d86a'],winter:['#a98b62','#8f7350']}[S1];F(q[0],x,gy-20,62,24);for(let r=0;r<4;r++)for(let i=0;i<10;i++)F(q[1],x+2+i*6+(r%2)*2,gy-19+r*6+Math.sin(mt*2+i+n)*.6,2,S1=='winter'?1:4);if(j==2)ic(S1=='winter'?'karasu':'kakashi',x+30,gy+2,S1=='winter'?1:2);if(j==5){F('#d9572f',x+12,gy-34,30,16);for(let r=0;r<8;r++)F('#7b4a3a',x+8+r*2,gy-34-r,38-r*4,1);F('#fff',x+22,gy-28,10,10)}}
   else if(k=='namiki'){tree(x+16,gy+4);tree(x+46,gy+4);if(j%3==1){F('#c98f58',x+22,gy-4,18,3);F('#8a5a3c',x+24,gy-1,2,5);F('#8a5a3c',x+36,gy-1,2,5)}}
   else if(k=='senro'){F('#b9bdc8',x,gy-8,62,8);F('#7a6a5a',x,gy-3,62,2);for(let q=0;q<8;q++)F('#6d4a34',x+q*8,gy-1,4,2);const tr=mod(mt*70,900)-330;g.save();g.beginPath();g.rect(x,0,62,140);g.clip();const tc=[['#f4d04e','#fff'],['#6cc26a','#fff'],['#e5484d','#ffe28a'],['#4a78d6','#fff']][mod(Math.floor(mt*70/900),4)];for(let q=0;q<5;q++){const t=tr+q*64;F(tc[0],t,gy-31,62,27);F(tc[1],t,gy-15,62,4);for(let e=0;e<4;e++)F('#5b6f8f',t+5+e*14,gy-27,10,9);F(OUT,t+8,gy-5,10,4);F(OUT,t+44,gy-5,10,4)}g.restore();if(j==3){const b=(mt*3|0)%2;F(OUT,x+30,gy-32,3,36);F('#ffd23f',x+22,gy-34,19,4);F(b?'#e5484d':'#7a2430',x+23,gy-27,6,6);F(b?'#7a2430':'#e5484d',x+34,gy-27,6,6)}}
   else if(k=='jinja'){if(j==2||j==3){if(j==2){const X=x+32;F('#d8412f',X,gy-40,5,44);F('#d8412f',X+44,gy-40,5,44);F('#d8412f',X-6,gy-36,61,4);F('#b3262d',X-10,gy-46,69,5);F(OUT,X-10,gy-48,69,2);F('#c9c4b8',X+8,gy-2,34,6)}}else{tree(x+18,gy+3);F('#b9b5aa',x+42,gy-14,6,16);F('#a5a196',x+39,gy-19,12,6);F('#ffe28a',x+43,gy-17,4,3)}}
   else if(k=='hana'){flowers(x,62,gy+6,5);if(j%2)ic({spring:'monshiro',summer:'ageha',autumn:'monki',winter:'ruri'}[S1],x+30+Math.sin(mt+n)*12,gy-28+Math.sin(mt*2.3+n)*5)}
   else if(k=='gakkou'){F('#f3ead6',x,gy-44,62,44);F('#d9c8a4',x,gy-46,62,4);for(let r=0;r<2;r++)for(let q=0;q<3;q++){F('#fff',x+5+q*19,gy-38+r*18,14,12);F('#7fb6d6',x+6+q*19,gy-37+r*18,12,10)}if(j==2){F('#f3ead6',x+16,gy-66,30,24);F('#d9572f',x+13,gy-69,36,4);F(OUT,x+24,gy-62,14,14);F('#fff',x+25,gy-61,12,12);F(OUT,x+30,gy-60,2,6);F(OUT,x+31,gy-56,4,2)}}
   else{F('#f0ece2',x,gy-42,62,42);F('#c9302f',x,gy-44,62,7);F('#5b6478',x+5,gy-28,52,28);if(j%2==0)ic('shoubou',x+30,gy+1,3);else{F('#dfe4ee',x+5,gy-28,52,28);for(let q=0;q<6;q++)F('#b9bdc8',x+5,gy-24+q*5,52,1)}}}
  F('#d9d2c6',0,base,W,12);for(let i=0;i<14;i++)F('#c6beb0',mod(i*24-sc,336)-24,base,1,12);F('#6a7086',0,base+12,W,20);for(let i=0;i<9;i++)F('#fff',mod(i*44-sc,396)-44,base+21,20,2);
  // 歩道の鳥やねこ
  for(let i=0;i<5;i++){const n=Math.floor(sc/95)+i-1,x=n*95-sc+20,l={spring:['mejiro','suzume','hato','mike'],summer:['suzume','kame','hato','kuroneko'],autumn:['muku','suzume','risu','chatora'],winter:['jobi','hiyo','sekirei','shironeko']}[S1];if(hash(n,45)<.75)ic(l[hash(n,46)*4|0],x,base+1-Math.max(0,Math.sin(mt*4+n))*2)}
  const d=u>.5?-1:1,X=d>0?104:196,Y=base+9,f=(mt*6|0)%4,s=(i)=>({...sens[i].o,pose:'walk',f:(f+i)%4});
  put2({...s(0),pose:'hold'},X-46*d,Y,d);const bob=(mt*4|0)%2;F(OUT,X-31,Y-24+bob,62,20);F('#e5484d',X-30,Y-23+bob,60,18);for(let i=0;i<6;i++)F('#fff',X-28+i*10,Y-20+bob,2,14);
  const we=['shobo','senro','kawa','hana'].includes(zone[0])?(mt%11<7?4:0):zone[0]=='namiki'?(mt%13<5?5:0):mt%12<3?1:0;
  kids.filter(k=>k.room=='A').forEach((k,i)=>{const x=X-22+i*11,l={...k.o,eye:k.ren?we:undefined,pose:'head',blink:((mt+i)%4)<.15?1:0};put2(l,x,Y-19+bob,d);if(k.ren)ren=[x,Y-33+bob]});F('#e5484d',X-30,Y-20+bob,60,12);F('#b3262d',X-30,Y-9+bob,60,4);for(let i=0;i<6;i++)F('#fff',X-28+i*10,Y-20+bob,2,12);[-22,22].forEach(a=>{F(OUT,X+a-4,Y-5,9,8);F('#8d93a5',X+a-2,Y-3,5,4)});
  F('#e5484d',Math.min(X+46*d,X+168*d),Y-13,122,1);kids.filter(k=>k.room!='A').forEach((k,i)=>put2({...k.o,pose:'walk',f:(f+i)%4},X+(50+i*11)*d,Y+(i%2)*3,d));put2(s(1),X+170*d,Y,d);put2(s(2),X-62*d,Y+2,d);
  {const n=Math.floor(mt/14),q=mt%14;if(q<8)ic(['patocar','kyukyu','gomi','yubin','ice','shovel','toshokan','shoubou'][hash(n,47)*8|0],-30+q*46,141,2)}}
 else{const z=zone[0];F(S1=='winter'?'#c5cf9f':'#8fcf78',0,base-26,W,60);if(z=='yugu'||z=='sl')F(S1=='winter'?'#d9cfa6':'#e6d7a8',0,base-4,W,40);(z=='ike'?[14,284]:z=='hana'?[20,150,280]:z=='sl'?[14,286]:[14,70,232,284]).forEach(x=>tree(x));
  if(z=='yugu'){F('#4a78d6',96,base-34,4,32);F('#4a78d6',116,base-34,4,32);F('#ffd23f',92,base-36,32,4);for(let i=0;i<34;i++)F('#e5484d',122+i,base-34+i*.95,6,4);F('#c98f58',196,base+8,52,3);F('#f7e6b8',198,base+2,48,7)}
  if(z=='ike'){for(let j=-9;j<=9;j++){const v=100*Math.sqrt(1-(j/10)**2);F('#d8c9a0',150-v-3,base-12+j,v*2+6,1);F('#6fbbe6',150-v,base-12+j,v*2,1)}for(let i=0;i<6;i++)F('#c9ecff',70+mod(i*31+mt*3,150),base-18+i*2.4,8,1);ic(S1=='winter'?'hakucho':'kamo',130+Math.sin(mt*.25)*46,base-9,1);ic('kamo',185+Math.sin(mt*.2+2)*22,base-5,1);if(S1=='summer'||day.m==5)for(let i=0;i<4;i++){F('#4f9a4a',84+i*40,base-6+i%2*3,9,2);F('#ff9db5',87+i*40,base-9+i%2*3,3,3)}}
  if(z=='hana'){flowers(34,96,base-4,4);flowers(170,96,base-4,4);for(let i=0;i<3;i++)ic({spring:['monshiro','monki','hachi'],summer:['ageha','aosuji','oomu'],autumn:['monki','shijimi','tonboR'],winter:['mejiro','ruri','jobi']}[S1][i],70+i*72+Math.sin(mt*.8+i)*18,base-26+Math.sin(mt*2+i*2)*6)}
  if(z=='hiroba'){for(let i=0;i<24;i++)F(S1=='winter'?'#b3bf8a':'#79bd63',hash(i,48)*W,base-18+hash(i,49)*44,3,1);F('#fff',120,base-24,2,18);F('#fff',170,base-24,2,18);F('#fff',120,base-25,52,2);if(S1=='winter')ic('tako',210+Math.sin(mt*.5)*8,50+Math.sin(mt)*5,2)}
  if(z=='sl'){F('#8a7a6c',70,base-3,164,3);F(OUT,92,base-34,96,20);F('#3a3f52',94,base-32,92,16);F(OUT,190,base-44,34,30);F('#3a3f52',192,base-42,30,26);F('#8fd0f5',197,base-37,18,11);F(OUT,104,base-46,10,13);F('#c9302f',88,base-15,136,4);F('#ffd23f',90,base-28,5,6);for(let i=0;i<6;i++){F(OUT,94+i*21,base-13,13,11);F('#b9bdc8',98+i*21,base-9,5,4)}for(let i=0;i<4;i++){const q=(mt*.3+i/4)%1;g.globalAlpha=1-q;F('#fff',104-q*26,base-50-q*22,7+q*8,5+q*5);g.globalAlpha=1}}
  ic({spring:'hato',summer:'hato',autumn:'risu',winter:'sekirei'}[S1],30+Math.sin(mt*.4)*14,base+24);
  const A=[...sens.filter((s,i)=>i<3).map((s,i)=>({o:s.o,x:[60,180,254][i]+Math.sin(mt*.3+i)*8,y:base+[8,2,16][i],k:s})),...kids.map((k,i)=>{const h=hash(i,Math.floor(day.n)),r=mt*(.18+h*.2)+i*2;const x=24+i*17.5+Math.sin(r)*14,mv=Math.abs(Math.cos(r))>.45;return{o:{...k.o,eye:k.ren?(mv?0:mt%14<10?4:1):undefined,act:!mv&&!still?'pat':undefined,beat:!mv&&!still?Math.floor(mt*4+i)%8:0,pose:mv?(k.ren?(mt%15.2<1.52?'walk':'crawl'):k.age?'walk':'crawl'):'sit',balance:k.ren&&mv&&mt%15.2<1.52,mood:mv||k.ren?undefined:'happy',f:(k.ren?Math.floor((mt%15.2)*2/.38):mt*5|0)%4},x:x+(k.ren&&mv&&mt%15.2<1.52?Math.round(2*Math.sin((mt%15.2)*Math.PI/.38)):0),y:base+6+(i*7)%20,d:Math.cos(r)>0?1:-1,k}})].sort((a,b)=>a.y-b.y);
  A.forEach(a=>{put2(a.o,a.x,a.y,a.d||1);if(a.k.ren)ren=[a.x,a.y-29]});if(z=='yugu'||z=='hiroba'){const q=(mt*22)%240;g.drawImage(pix(ART.ball),30+(q>120?240-q:q)*1.6|0,base+18-Math.abs(Math.sin(mt*4))*10|0)}}
 // 花びら・落ち葉
 if((S1=='spring'&&day.m<5)||(S1=='autumn'&&day.m>9))for(let i=0;i<16;i++){const x=mod(hash(i,51)*W-mt*(9+i%4*3),W),y=mod(hash(i,52)*130+mt*(9+i%3*4),130);F(S1=='spring'?'#ffc4d6':['#e4702f','#f0b52e'][i%2],x+Math.sin(mt+i)*4,y,2,2)}
 if(ren){const x=Math.round(ren[0]),y=Math.round(ren[1]);F(OUT,x-13,y-13,27,14);F('#fff',x-12,y-12,25,12);g.fillStyle='#b3262d';g.font='11px DotGothic16,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('れん',x+.5,y-5.5)}}
// ---- panel ----
// ---- セーブ番号：図鑑100種を短い文字に（前の版の5文字の番号も使える） ----
const CODE='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const codeSum=(a,p)=>a.reduce((c,v,i)=>c+v*(i+3),0)%p;
function saveCode(){const a=[];for(let i=0;i<20;i++){let v=0;for(let b=0;b<5;b++){const r=RARE[i*5+b];if(r&&save.found[r[0]])v+=2**b}a.push(v)}const c=codeSum(a,1021);a.push(c>>5,c&31);return a.map(v=>CODE[v]).join('').replace(/(.{4})(?=.)/g,'$1-')}
function loadCode(t){t=t.normalize('NFKC').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');const a=[...t].map(q=>CODE.indexOf(q));if(a.some(v=>v<0))return false;let has;
 if(a.length==5){const q=a.slice(0,4);if(codeSum(q,31)!=a[4])return false;const n=q.reduce((s,v,i)=>s+v*32**i,0);if(n%16>9)return false;has=i=>i<16&&Math.floor(n/16)>>i&1}
 else if(a.length==22){const q=a.slice(0,20);if(codeSum(q,1021)!=a[20]*32+a[21])return false;has=i=>q[i/5|0]>>i%5&1}
 else return false;
 RARE.forEach((r,i)=>{if(has(i)&&!save.found[r[0]])save.found[r[0]]='前'});keep();return true}
let tab='ren',uiKey='',uiT=0;const TABS=[['ren','れん'],['gift','差し入れ'],['zukan','図鑑'],['time','時間'],['news','園だより']];
const el=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k in e&&k!='list'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c);return e};
const cv=(src,w,h,sx=0,sy=0,sw=src.width,sh=src.height,css='')=>{const c=el('canvas',{width:sw,height:sh});c.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,sw,sh);c.style.cssText=`width:${w}px;height:${h}px;${css}`;return c};
TABS.forEach(([k,n])=>$('tabs').append(el('button',{role:'tab',id:'tab-'+k,textContent:n,onclick:()=>{if(mob){const same=tab==k&&!$('p').classList.contains('shut');$('p').classList.toggle('shut',same)}tab=k;uiKey='';ui(true)}})));
function renText(){const k=kids[0],m=tod(T);if(day.closed)return[day.closed,'おうちでのんびり'];if(k.st=='visit'){const v=visits.find(v=>v.k==k);return v&&v.type=='in'?['登園中。だっこで先生にタッチ',(k.par.papa?'パパ':'ママ')+'とベビーカーで来た']:['おむかえが来た！',(k.par2.papa?'パパ':'ママ')+'とベビーカーで帰る']}
 if(k.st=='away')return m<k.arr?['まだおうち',`${hm(k.arr)}に登園予定`]:['もう帰ったよ','きょうもよくあそんだ'];if(k.st=='walk')return['みんなとおさんぽ中',mob?'上の画面で見られる':small()?'下の画面で見られる':'左上の画面で見られる'];const r=k.x>=8?'うさぎ組':k.y<7?'ひよこ組':'りす組';return[k.cry?'えーん、泣いちゃった':k.path.length&&k.rest>0?'ちょこんと座ってひと休み':k.pose=='go'&&!k.item?(k.cr?'ハイハイで移動中':'よちよち歩いて移動中'):k.txt||'きょろきょろ',r+'のおへや']}
const GIFT=[['ball','ボール','ボールをおいかけてる'],['awa','しゃぼん玉','しゃぼん玉にむちゅう'],['banana','バナナ','バナナをもぐもぐ'],['tsumiki','つみき','つみきをつんでる'],['ehon','えほん','新しい絵本にむちゅう'],['kuma','くまさん','くまをぎゅーっ'],['rappa','ラッパ','ラッパをぷーぷー'],['milk','ミルク','ミルクをごくごく']];
let gmsg='押すと、れんくんだけに届く。';
function gift(q){const ph=phase(tod(T)),k=kids[0];if(ph=='closed')gmsg='いまは園がしまってる。';else if(ph=='nap')gmsg='しーっ。いまはおひるね中。';else if(ph=='walk')gmsg='みんなおさんぽ中。帰ってきたら渡せる。';else if(ph!='free')gmsg=`いまは${{meet:'あさの会',play:day.play,lunch:'給食',snack:'おやつ',end:'おかたづけ'}[ph]}の時間。あそびの時間に渡せる。`;else if(k.st!='in')gmsg='れんくんが園にいるときに渡せる。';else{let x=k.x+.8,y=k.y+.6;const c=near(x,y);x=c%36/2+.25;y=(c/36|0)/2+.25;items=[];k.item=null;items.push({x,y,art:q[0],txt:q[2],t:mt+40,kids:[]});gmsg='れんくんに'+q[1]+'を届けた！'}uiKey='';ui(true)}
function toggle(n,v,f){return el('button',{className:'tg',role:'switch','aria-checked':String(v),onclick:()=>{f(!v);uiKey='';ui(true)}},n,el('i'))}
const icon=(k,s=2)=>{const c=pix(ART[k]);const z=Math.min(s,34/c.width,30/c.height);return cv(c,c.width*z,c.height*z)};
function goTime(t){live=false;T=t;snap();uiKey='';ui(true)}
function ui(force){const m=tod(T),d=D(T);$('date').textContent=`${d.getUTCMonth()+1}月${d.getUTCDate()}日(${'日月火水木金土'[d.getUTCDay()]})`;$('clk').textContent=hm(m).padStart(5,'0');$('wx').textContent=WXN[wxNow()]+'　'+day.w.high+'°/'+day.w.low+'°';
 TABS.forEach(([k])=>$('tab-'+k).setAttribute('aria-selected',String(k==tab&&!(mob&&$('p').classList.contains('shut')))));const rt=renText(),dl=diary(m);
 const key=[tab,day.n,tab=='ren'?dl.length+rt[0]+rt[1]+follow+tagOn+renEye(kids[0]):tab=='gift'?gmsg:tab=='zukan'?Object.keys(save.found).length+rareNow().length:tab=='news'?day.w.am+day.w.real:'x'+speed+live].join('|');
 if(tab=='time'&&$('sl')&&document.activeElement!=$('sl'))$('sl').value=m;if(key==uiKey||(!force&&document.activeElement?.id=='ci'))return;uiKey=key;const B=$('bd'),st=B.scrollTop;const A=document.activeElement?.id;B.replaceChildren();
 if(tab=='ren'){const k=kids[0];B.append(el('div',{id:'now'},cv(human({...k.o,eye:renEye(k),pose:'stand'}),64,83,7,15,27,37),el('div',{},el('b',{textContent:rt[0]}),el('small',{textContent:rt[1]}))),
   toggle('れんカメラ（追いかける）',follow,v=>{follow=v}),toggle('「れん」の名札',tagOn,v=>{tagOn=v}));
  B.append(el('h2',{textContent:'きょうのれん'}));const ol=el('ol');[...dl].reverse().forEach(l=>ol.append(el('li',{},el('span',{textContent:hm(l[0])}),l[1])));B.append(dl.length?ol:el('p',{className:'mu',textContent:day.closed?'きょうは園がおやすみ。':'まだ登園まえ。'}));}
 if(tab=='gift'){const g=el('div',{className:'g g4'});GIFT.forEach(q=>g.append(el('button',{id:'g-'+q[0],onclick:()=>gift(q)},icon(q[0],3),q[1])));B.append(el('h2',{textContent:'おもちゃ・おやつを届ける'}),g,el('p',{id:'msg',role:'status',textContent:gmsg}),el('p',{className:'mu',textContent:'子どもや先生を直接タップしても反応する。'}))}
 if(tab=='zukan'){const n=RARE.filter(r=>save.found[r[0]]).length;B.append(el('h2',{textContent:`見つけた ${n}/${RARE.length}`}),el('p',{className:'mu',style:'margin:0 0 8px',textContent:'園のまわりに出てくる。見つけたらタップ。はじめて見つけると100円もらえる。'}));const g=el('div',{className:'g g4'});RARE.forEach(r=>{const f=save.found[r[0]];g.append(el('button',{id:'z-'+r[0],className:f?'':'un',onclick:()=>{$('hint').textContent=f?`${r[1]}　${f}に発見`:`ヒント：${r[2]}`}},icon(r[0]),f?r[1]:'？'))});B.append(g,el('p',{id:'hint',role:'status',style:'min-height:24px;margin:8px 0 0',textContent:rareNow().length?'…いま、だれか来てるみたい。':'「？」を押すとヒントが出る。'}));
  const ci=el('input',{id:'ci',maxLength:40,placeholder:'番号','aria-label':'セーブ番号を入れる',autocomplete:'off',style:'width:100%;min-height:44px;border:2px solid #26304f;padding:4px 8px;font-size:16px;text-transform:uppercase'});
  B.append(el('h2',{textContent:'セーブ'}),el('p',{className:'mu',style:'margin:0 0 6px',textContent:'図鑑は自動で保存される。機種変や、もし消えたときは、この番号を入れると元にもどる。服とコインは「着せ替え」の「保存」から。'}),el('div',{id:'code',style:'font-size:18px;letter-spacing:.06em;text-align:center;background:#d9effb;padding:6px;margin-bottom:8px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text',textContent:saveCode()}),el('div',{style:'display:grid;grid-template-columns:1fr 96px;gap:6px'},ci,el('button',{id:'cb',className:'bt',textContent:'もどす',onclick:()=>{if(loadCode(ci.value)){uiKey='';ui(true);toast('図鑑をもどした！')}else toast('番号がちがうみたい')}})))}
 if(tab=='time'){const g=el('div',{className:'g g4'});[[1,'ふつう'],[10,'10倍'],[60,'60倍'],[300,'300倍']].forEach(([v,n])=>g.append(el('button',{id:'s'+v,textContent:n,'aria-pressed':String(speed==v),onclick:()=>{speed=v;if(v>1)live=false;uiKey='';ui(true)}})));
  const sl=el('input',{id:'sl',type:'range',min:0,max:1439,value:m,'aria-label':'時刻'});sl.oninput=()=>{live=false;T=day.n*DAY+sl.value*MIN;snap();$('clk').textContent=hm(tod(T)).padStart(5,'0')};
  const j=el('div',{className:'g g4'});[['登園',538],['給食',700],['おひるね',day.nap+15],['おむかえ',1077]].forEach(q=>j.append(el('button',{textContent:q[0],id:'j'+q[1],onclick:()=>goTime(day.n*DAY+q[1]*MIN)})));if(day.walk&&!day.closed)j.append(el('button',{textContent:'おさんぽ',id:'jw',onclick:()=>goTime(day.n*DAY+(day.walk+1)*MIN)}));
  const mo=el('div',{className:'g g6'});for(let i=1;i<=12;i++)mo.append(el('button',{id:'m'+i,textContent:i+'月','aria-pressed':String(i==day.m),onclick:()=>{const y=D(T).getUTCFullYear();let t=Date.UTC(y,i-1,{12:22,1:12,2:2}[i]||14);while(closed(t))t+=DAY;goTime(t+tod(T)*MIN)}}));
  B.append(el('button',{id:'nowb',className:'bt'+(live?' on':''),style:'width:100%',textContent:live?'いま、本当の時間':'いまに戻す',onclick:()=>{live=true;speed=1;T=jst();snap();uiKey='';ui(true)}}),el('h2',{textContent:'早送り'}),g,el('h2',{textContent:'時刻'}),sl,j,el('h2',{textContent:'季節（月）'}),mo)}
 if(tab=='news'){if(!day.closed){const s=el('div',{id:'sn'});sens.forEach((t,i)=>s.append(el('div',{},cv(human({...t.o,pose:'stand'}),60,87,6,7,28,45),['ひよこ','りす','うさぎ','うさぎ'][i])));B.append(el('h2',{textContent:'きょうの先生'}),s)}
  const q=[['天気',`午前 ${WXN[day.w.am]}、午後 ${WXN[day.w.pm]}`],...(day.closed?[['園',day.closed]]:[['おさんぽ',day.walk?`${hm(day.walk)}〜${hm(day.walkEnd)}`:'お部屋あそびに変更'],...(day.walk?[]:[['あそび',day.play]]),['給食',day.menu],['おひるね',`${hm(day.nap)}〜${hm(day.napEnd)}`],['おやつ',`${hm(day.snack)}　${day.snackN}`]])];const dd=el('dl');q.forEach(r=>dd.append(el('dt',{textContent:r[0]}),el('dd',{textContent:r[1]})));B.append(dd,day.w.real?el('p',{className:'mu'},'天気：',el('a',{href:'https://open-meteo.com/',target:'_blank',rel:'noopener',textContent:'Open-Meteo'}),'（本物の予報）'):el('p',{className:'mu',textContent:'天気は季節に合わせたおまかせ。'}),el('p',{className:'mu',textContent:'園での出来事はぜんぶ空想。実際の園のようすではない。'}))}
 B.scrollTop=st;if(A&&$(A)&&A!='sl')$(A).focus({preventScroll:true})}
function setMob(v,boot){mob=v;document.body.classList.toggle('mob',v);const b=$('mb');b.setAttribute('aria-pressed',String(v));b.setAttribute('aria-label',v?'携帯版 オン':'携帯版 オフ');b.title=b.getAttribute('aria-label');$('p').classList.toggle('shut',v||innerWidth<=760);$('fold').textContent=$('p').classList.contains('shut')?'▼':'▲';home();follow=v||innerWidth<=760;uiKey='';if(!boot){try{localStorage.setItem('ren-v2-hoiku-view',v?'1':'0')}catch(e){}ui(true);toast(v?'携帯版 オン':'携帯版 オフ')}}
$('mb').onclick=()=>setMob(!mob);
$('dp').onclick=()=>goTime(T-DAY);$('dn').onclick=()=>goTime(T+DAY);
$('fold').onclick=()=>{const s=$('p').classList.toggle('shut');$('fold').textContent=s?'▼':'▲'};$('wf').onclick=()=>{const s=$('w').classList.toggle('shut');$('wf').textContent=s?'＋':'－'};
let tt;function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(tt);tt=setTimeout(()=>$('toast').style.display='none',2600)}
// ---- pointer ----
const pts=new Map();let moved=0,pinch=0;const zoom=k=>{const d=devicePixelRatio||1;S=Math.max(1,Math.min(Math.round(8*d),S+k))};
V.onpointerdown=e=>{V.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)moved=0;pinch=0};
V.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1],d=devicePixelRatio||1;moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){const[a,b]=[...pts.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!pinch)pinch=l;else if(l>pinch*1.18){zoom(1);pinch=l}else if(l<pinch/1.18){zoom(-1);pinch=l}return}if(moved>6){if(follow){follow=false;uiKey=''}cx-=dx*d/S;cy-=dy*d/S}};
const up=e=>{if(pts.size==1&&moved<=6&&e.type=='pointerup'){const d=devicePixelRatio||1,x=e.clientX*d/S-view.ox,y=e.clientY*d/S-view.oy;const hs=hits.filter(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h),h=hs.find(h=>h.rare)||hs[hs.length-1];
  if(h?.slot)openShop('spin');else if(h?.house){if(houseKid())toast('だれか かくれてるよ…');else{bearT=mt+2;toast('ばあ！　くまさんがいた')}}else if(h?.rare&&catchVisit(h)){const r=RARE.find(r=>r[0]==h.rare);if(!save.found[h.rare]){const q=D(T);save.found[h.rare]=`${q.getUTCMonth()+1}月${q.getUTCDate()}日`;wallet().coins+=100;keep();toast(`${r[1]}を発見！　＋100円　図鑑 ${Object.keys(save.found).length}/${RARE.length}`)}else{keep();toast(r[1]+'、また会えた')}}
  else if(h?.a){const a=h.a;if(a.kind=='kid'){if(a.pose=='sleep')toast('しーっ…');else sayFx(a,['heart','note','bang'][Math.random()*3|0]);if(a.ren&&a.pose!='sleep')toast(['きゃっきゃっ','あう？','だー！','にぱっ'][Math.random()*4|0])}else if(a.kind=='sen'){sayFx(a,'heart');toast('先生：'+(a.txt||'こんにちは'))}}}pts.delete(e.pointerId)};V.onpointerup=up;V.onpointercancel=up;
V.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1:-1)};V.onkeydown=e=>{const k={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];if(k){follow=false;cx+=k[0];cy+=k[1];e.preventDefault()}};
$('zi').onclick=()=>zoom(1);$('zo').onclick=()=>zoom(-1);$('zh').onclick=()=>{follow=false;uiKey='';home();if(small())S=Math.max(1,Math.floor(innerWidth*devicePixelRatio/540))};
// ---- run ----
let lt=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-lt)/1000,2);if(t-lt<30)return;lt=t;
 if(live){const n=jst();if(Math.abs(n-T)>9e4){T=n;snap()}else T=n}else T+=dt*1000*speed;tick(dt);draw();drawWalk();if((uiT+=dt)>.25){uiT=0;ui()}}
function start(s){size();setMob(mob,true);if(s?.tab)tab=s.tab;if(s&&s.live===false){live=false;T=s.T;speed=s.speed||1}snap();ui(true);requestAnimationFrame(frame)}
// ---- 本物の天気（Open-Meteo）。取れないときは、おまかせ天気のまま ----
const WXURL='https://api.open-meteo.com/v1/forecast?latitude=35.74&longitude=139.66&hourly=weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia/Tokyo';
const wxKind=c=>c<=2?'sunny':c<=48?'cloudy':(c>=71&&c<=77)||c==85||c==86?'snow':'rain';
function wxHalf(codes){const n={sunny:0,cloudy:0,rain:0,snow:0};codes.forEach(c=>n[wxKind(c)]++);if(n.rain+n.snow>=2)return n.snow>=n.rain?'snow':'rain';return n.sunny>=n.cloudy?'sunny':'cloudy'}
function wxParse(j){const o={},H=j.hourly,Y=j.daily;Y.time.forEach((d,i)=>{const pick=(a,b)=>H.weather_code.filter((c,k)=>Number.isFinite(c)&&H.time[k].slice(0,10)==d&&+H.time[k].slice(11,13)>=a&&+H.time[k].slice(11,13)<b),am=pick(7,12),pm=pick(12,19),hi=Y.temperature_2m_max[i],lo=Y.temperature_2m_min[i];if(am.length&&pm.length&&Number.isFinite(hi)&&Number.isFinite(lo))o[d]={am:wxHalf(am),pm:wxHalf(pm),high:Math.round(hi),low:Math.round(lo)}});return o}
function wxPut(o){Object.assign(WXD,o);const a=wxDay(T),b=day?.w;if(b&&['am','pm','high','low','real'].some(k=>a[k]!==b[k])){makeDay(T);snap();dayChanged();ui(true)}}
let wxAt=0;try{const c=JSON.parse(localStorage.getItem('ren-v2-wx')||'null');if(c&&Date.now()-c.t<864e5){Object.assign(WXD,c.d);wxAt=c.t}}catch(e){}
async function wxLoad(){if(Date.now()-wxAt<108e5)return;try{const r=await fetch(WXURL);if(!r.ok)return;const o=wxParse(await r.json());if(!Object.keys(o).length)return;wxAt=Date.now();try{localStorage.setItem('ren-v2-wx',JSON.stringify({t:wxAt,d:o}))}catch(e){}wxPut(o)}catch(e){}}
setTimeout(wxLoad,0);setInterval(wxLoad,18e5);
window.claude?.hot?.snapshot?.(()=>({tab,live,T,speed}));window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
document.fonts?.load('14px DotGothic16','れん').catch(()=>{});
(async()=>{const db=await window.claude?.use?.('db');if(!db)return;
 try{const s=await db.doc('save/v2').get();if(s.exists){const v=s.data();const a=save.found,b=v.found&&typeof v.found=='object'?v.found:{};save={...save,caught:[...new Set([...(v.caught||[]),...(save.caught||[])])].slice(-256),eye:0,found:{...a,...b}}}if(!s.metadata?.fromCache)dbh=db;uiKey=''}catch(e){}
 try{db.collection('weather').onSnapshot(q=>{let ch=false;q.docs.forEach(x=>{const v=x.data();if(v&&typeof v.date=='string'){WXD[v.date]={am:v.am,pm:v.pm,high:Number(v.high),low:Number(v.low)};ch=true}});if(ch&&JSON.stringify(wxDay(T))!=JSON.stringify(day.w)){const k=visits.length;makeDay(T);snap();dayChanged();ui(true)}},()=>{})}catch(e){}})();




