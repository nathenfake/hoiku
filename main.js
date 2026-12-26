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
// ---- 制作の時間の机の上：色紙・クレヨン・のり と、その月の作品（時間がたつと増える） ----
const craftArt={1:'..w../.www./wwwww',
2:'r.r/rrr/rKr/rwr',
3:'.K.K./tt.tt/rr.bb/rrrbb',
4:'.p.p./ppppp/.pyp./.p.p.',
5:'bbbbb.b/bwbsbbb/bbbbb.b',
6:'.www./.KwK./.www./wwwww/w.w.w',
7:'yy.ss.pp/yy.ss.pp/yy.ss.pp/yy.ss.pp',
8:'.s./sss',
9:'..w../.w.w./w.w.w/ttttt',
10:'..d../ooooo/oKoKo/oKKKo/.ooo.',
11:'.r.o./rrooo/.rnoo/..n..',
12:'...y.../...g.../..grg../.ggggg./.gbgyg./ggggggg/...n...'};
function drawCraft([x,y]){
 const at=(u,v)=>[x+(u-v)*16|0,y+(u+v)*8|0],paper=(u,v,c)=>{const[a,b]=at(u,v);R4(c,a-2,b-1,5,1);R4(c,a-4,b,9,1);R4(c,a-2,b+1,5,1)};
 // 机は幅1ずつの板をつないで描いているので、板1枚ぶんの中におさめる
 const odd=Math.round(x)%32&16;paper(-.22,.2,odd?'#f0605c':'#6cb8f0');paper(.2,.3,odd?'#5ab96a':'#ff9ec0');paper(.1,-.3,'#ffd23f');
 {const[a,b]=at(-.1,.36);R4(OUT,a-1,b,5,1);R4(odd?'#3f7fd8':'#e8484a',a,b-1,3,1)}
 const mon=/おえかき|ねんど|びりびり|ぺたぺた/.test(day.play)?0:day.m;
 if(!mon)return;
 const c=pix(craftArt[mon].split('/')),n=tod(T)<610?1:2;
 for(const[u,v]of[[.22,-.02],[-.24,-.12]].slice(0,n)){const[a,b]=at(u,v);G.drawImage(c,a-(c.width>>1),b-c.height+2)}
}
// ---- light ----
function dark(){const h=tod(T)/60,[a,b]=SUN[day.m-1];const n=h<a-.7||h>b+.7?1:h<a+.5?(a+.5-h)/1.2:h>b-.5?(h-b+.5)/1.2:0;const dusk=Math.max(0,1-Math.abs(h-b)/.9,.6-Math.abs(h-a)/.9);return{n,dusk}}
const lightsOn=()=>{const m=tod(T);return!day.closed&&m>=465&&m<1095};
// ---- people ----
function playProp(a){
 if(a.item&&a.path.length)return; // まだ品物の所に着いていない（途中の休憩も）
 if(a.item)return ({oball:'oball',kuma:'bear',rappa:'horn',milk:'milk',banana:'banana',ehon:'book',tsumiki:'blocks',garagara:'rattle',ringo:'apple',onigiri:'onigiri',ichigo:'ichigo',senbei:'senbei',shokupan:'bread',yogurt:'yogurt'})[a.item.art];
 if(a.path.length&&a.rest>0)return;
 const text=a.txt||'';
 for(const [word,prop] of [['ガラガラ','rattle'],['ぬいぐるみ','bear'],['人形','doll'],['おままごと','pan'],['どうぞ','apple'],['おえかき','pen'],['作りで','pen'],['アートで','pen'],['シール','sticker']])if(text.includes(word))return prop
}
// れんの目：いつもは まんまる(0)。場面で てん(1)・にこにこ(4)・ねむそう(5)
const nemuEye=()=>[5,10,11][hash(Math.floor(mt/10),7,83)*3|0]; // ねむい顔は10秒ごとに3つからランダム
function renEye(a){const m=tod(T),p=a.pose,ph=phase(m);
 if(a.laugh>mt||a.pk)return 4;
 if(a.st=='visit')return m>900?4:1;
 if(a.path.length&&a.rest>0)return a.rest<2.5?nemuEye():1;
 if((a.item&&!a.path.length)||['eat','pool','cheer','slide'].includes(p))return 4;
 if(p=='support')return a.u>1.5&&a.u%9<5?4:0;
 if(a.path.length)return 0;
 // ねむい時間：ねむい顔→目をあける、をくり返す
 if((m>=735&&m<day.nap+12)||(m>=day.napEnd-5&&m<day.napEnd+25))return mt%10<6.5?nemuEye():0;
 if(p=='look'||ph=='meet'||/じーっ|見てる/.test(a.txt||''))return 1;
 if(m>=1035&&mt%10<3.5)return nemuEye();
 return mt%13<4?4:0}
function look(a){const o={...a.o};if(a.umb)o.umb=a.umb;if(a.ren)o.eye=renEye(a);if(a.kind=='kid'&&inYard(a)&&!o.hat)o.hat='sun';let p=a.pose,f=a.f|0;if(a.laugh>mt&&!a.ren&&a.age!==0&&!a.path.length&&(p=='sit'||p=='stand'))p='cheer';let pose='stand',icon=null,dz=0;const kid=a.kind=='kid';
 if(p=='go'){pose=kid&&a.cr&&(a.ren||!a.spd)?'crawl':'walk';if(a.ren&&!a.cr)o.balance=1}
 else if(p=='support'){o.lowGrip=!!a.lowGrip;pose=a.u<.45?'sit':'hold';o.back=a.behind?0:1;dz=a.u<.45?0:a.u<.9?-2:0;if(a.side)o.step=[0,1,0,-1][a.side-1]}else if(p=='sit'||p=='eat'||p=='slide')pose='sit';else if(p=='tunnel'){pose=a.tcrawl?'crawl':'sit';if(!a.tcrawl)o.mood='happy'}else if(p=='ride'){pose='sit';o.mood='happy'}else if(p=='pool'){pose='sit';dz=4}else if(p=='look'||p=='piano')o.back=1;else if(p=='cheer')pose=f%4<2?'cheer':'stand';else if(p=='run')pose='walk';else if(p=='hold')pose='hold';else if(p=='punch')pose='hand';else if(p=='pat'){pose='sit'}
 if(a.kind=='sen'&&String(a.ph).startsWith('nap')&&BREAKS.some(b=>b[0]==p)){pose='chair';dz=-4}
 if(p=='phone')icon='phone';if(p=='rice')icon='rice';if(p=='tea')icon='cup';
 if(a.back&&pose=='walk')o.back=1;if(a.cry){o.mood='cry'}else if(a.laugh>mt||p=='cheer'||p=='slide'||p=='pool')o.mood='happy';else if(((mt*1+a.id*1.7)%5)<.16)o.blink=1;
 if(p=='eat')o.mood=f%6<2?'happy':undefined;


 // Per-child timing, with a bounded set of cached keyframes.
 if(kid&&a.st=='in'&&!['sleep','go','run','slide','carry','tunnel','ride'].includes(p)){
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

 if(a.kind=='sen'){pose=senMove(a,o,pose);if(o.sen)icon=null}
 return{o:{...o,pose,f:pose=='walk'||pose=='crawl'?f%4:0},icon,dz}}
function put(c,sx,sy,flip){sx=Math.round(sx);sy=Math.round(sy);if(flip<0){G.save();G.translate(sx,0);G.scale(-1,1);G.drawImage(c,-20,sy-50);G.restore()}else G.drawImage(c,sx-20,sy-50)}
function person(a){if(inYard(a)&&(a.kind=='kid'||a.kind=='sen')){G.save();G.beginPath();G.rect(-2000,-2000,4000,4000);for(const q of[YWALL,YHOLE]){q.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath()}G.clip('evenodd');body(a);G.restore()}else body(a)}
function body(a){const l=look(a),[sx,sy]=P(a.x,a.y,(a.z||0)+l.dz);if(!a.z&&a.pose!='pool'&&l.o.pose!='chair'){disc(G,a.x+.04,a.y+.04,.41,'#46234439');disc(G,a.x,a.y,.26,'#45284135')}
 const bob=a.kind=='kid'&&a.pose=='run'?(a.f*2|0)%2:0;(a.kind=='pass'&&tyOn()?tyPut:put)(human(l.o),sx+(l.o.balance?Math.round(2*Math.sin(a.gaitTime*Math.PI/.38)):0),sy-bob,a.dir);if(l.o.sen)senSteam(a,l.o.sen,sx,sy);if(l.icon){const c=pix(ART[l.icon]);G.drawImage(c,sx+(a.dir>0?4:-11)|0,sy-17|0)}
 hits.push({x:sx-9,y:sy-(a.kind=='kid'?26:38),w:18,h:a.kind=='kid'?27:39,a});if(a.ren)renPos=[sx,sy-(l.o.pose=='crawl'?20:l.o.pose=='sit'?22:28)]}
function babe(k,sx,sy,flip,pose){const l=look({...k,pose:'stand'});put(human({...l.o,pose:pose||'sit',f:0}),sx,sy,flip);if(k.ren)renPos=[sx,sy-22]}
const R4=(c,x,y,w,h)=>{G.fillStyle=c;G.fillRect(x|0,y|0,w,h)};
function ring(x,y,r,c){G.fillStyle=c;for(let i=0;i<20;i++){const a=i/20*6.283;G.fillRect(Math.round(x+Math.cos(a)*r*.85),Math.round(y+Math.sin(a)*r),1,1)}}
const strC=k=>k.ren?'#5fa9dc':['#ee5f8a','#5cb84f','#8f6fd6'][(k.park??k.id)%3];
// たたんだベビーカー
function folded(k,X,Y){G.drawImage(parkedArt(strC(k)),(X|0)-26,(Y|0)-44)}
// 置き場のベビーカー：たたんだ形を、奥行きのある立体で描く（車輪4つ・布の袋・たたんだほろ・取っ手）
const parkC={};
function parkedArt(c,u=0){const key=c+u;if(parkC[key])return parkC[key];const lp=(a,b)=>a+(b-a)*u;
 const mk=()=>{const q=document.createElement('canvas');q.width=52;q.height=60;return q},a=mk(),g=a.getContext('2d');g.translate(26,44);
 const dot=(q,p,w=1,h=1)=>{g.fillStyle=q;g.fillRect(Math.round(p[0]),Math.round(p[1]),w,h)};
 const line=(q,p,r,w=1,h=1)=>{for(let i=0;i<=30;i++)dot(q,[p[0]+(r[0]-p[0])*i/30,p[1]+(r[1]-p[1])*i/30],w,h)};
 const wheel=(x,y)=>{const o=P(x,y,2.5);for(const[ox,oy,q,r]of[[1,-.5,'#3a3f52',2.3],[0,0,'#5b6478',2.3],[0,0,'#aeb4c4',1.5],[0,0,'#f4f6fb',.5]])for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++)if(u*u+v*v<=r*r)dot(q,[o[0]+ox+u,o[1]+oy+u/2+v])};
 wheel(lp(-.2,-.28),-.26);wheel(lp(.2,.4),-.26);
 for(const y of[-.22,.22])line('#5b6478',P(-.18,y,5),P(lp(-.36,-.66),y,27),1,1);
 box(g,lp(-.2,-.28),-.22,3,lp(.4,.72),.44,2,'#4a5168');
 if(u){ // 開いていく：背もたれ・座面・足のせ・ほろ
  box(g,-.28,-.25,6,.16,.5,lp(12,16),mix(c,1.08),mix(c,.72),c);
  box(g,-.2,-.25,lp(5,7),lp(.32,.6),.5,lp(13,6),mix(c,1.08),mix(c,.72),c);
  if(u>.4){flat(g,-.1,-.18,lp(.2,.44),.36,'#fff6e6',lp(18,13));flat(g,-.1,-.18,.08,.36,'#dccfb8',lp(18,13))}
  wallX(g,lp(.12,.4),-.25,.25,lp(10,9),lp(12,11),'#fff6e6');wallY(g,.25,-.2,lp(.12,.4),lp(10,9),lp(12,11),'#d9cfc0');
  if(u>.6)box(g,.4,-.16,5,.1,.32,2,'#5b6478');
  box(g,lp(-.16,-.32),-.28,lp(16,21),lp(.36,.42),.56,5,mix(c,1.25),mix(c,.8),mix(c,1.08));box(g,lp(-.16,-.3),-.24,lp(20,26),lp(.3,.3),.48,2,mix(c,1.3),mix(c,.86),mix(c,1.12));
 }else{
 box(g,-.2,-.25,5,.32,.5,13,mix(c,1.08),mix(c,.72),c);
 wallX(g,.12,-.25,.25,10,12,'#fff6e6');wallY(g,.25,-.2,.12,10,12,'#d9cfc0');
 box(g,.06,-.23,5,.18,.46,3,mix(c,.9),mix(c,.6),mix(c,.78));
 box(g,-.16,-.28,16,.36,.56,5,mix(c,1.25),mix(c,.8),mix(c,1.08));
 for(const y of[-.11,.11])wallX(g,.2,y-.03,y+.03,16,21,mix(c,.86));
 }
 const hx=lp(-.36,-.66),h0=P(hx,-.25,28),h1=P(hx,.25,28);if(u)line('#5b6478',P(lp(-.3,-.34),.25,lp(20,17)),h1,1,1);line('#4a5168',h0,h1,2,2);line('#9aa1b5',h0,h1,2,1);
 wheel(lp(-.2,-.28),.27);wheel(lp(.2,.4),.27);
 const o=mk(),q=o.getContext('2d'),t=mk(),e=t.getContext('2d');e.drawImage(a,0,0);e.globalCompositeOperation='source-in';e.fillStyle=OUT;e.fillRect(0,0,52,60);
 for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(t,x,y);q.drawImage(a,0,0);return parkC[key]=o}
function parkedStroller(k){const x=PARKX,y=parkY(k),[X,Y]=P(x,y);flat(G,x-.34,y-.38,.74,.8,'rgba(40,30,60,.22)');G.drawImage(parkedArt(strC(k),strU(k)),(X|0)-26,(Y|0)-44);hits.push({x:X-11,y:Y-32,w:22,h:37,str:k})}
// 散歩の犬。リードは、傘と反対の手から首輪まで、少したるませて描く
function dogDraw(p,D){const e=P(p.x,p.y),q=P(p.x+p.lx,p.y+p.ly),c=pix(ART.inu),b=(p.f|0)%2;G.save();G.translate(q[0]|0,q[1]-c.height-b|0);if(D>0)G.scale(-1,1);G.drawImage(c,-6,0);G.restore();
 const A=[e[0]+D*7,e[1]-11],B=[q[0]-D*1,q[1]-5-b];for(let i=0;i<=14;i++){const u=i/14;R4('#e5484d',A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u+Math.sin(u*Math.PI)*2.5,1,1)}R4('#e5484d',B[0]-1,B[1],2,2)}
// 自転車：車輪・フレーム・ハンドル・前かごを描き、乗る人はハンドルを握ってペダルをこぐ。送り迎えの自転車は後ろに子ども用の座席つき
const bkA=cvs(72,72),bkB=cvs(72,72);
function bikeDraw(v,X,Y,d){const g=bkA.getContext('2d'),t=bkB.getContext('2d'),p=v.p,ride=v.ride,wet=wxNow()=='rain'&&!v.pass,o=wet?{...p.o,top:['#ffd23f','#4a9ad6','#e5706d'][v.k.id%3],hat:['#ffd23f','#4a9ad6','#e5706d'][v.k.id%3],top2:null}:p.o,col=['#e5484d','#3f74d6','#3fae5a','#f0b92e'][v.k.id%4],seat=!v.pass,a=ride&&!still?mt*7:.6;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,72,72);g.translate(36,56);
 const q=(u,s,z)=>[16*s+16*d*u,8*s-8*d*u-z],dot=(c,w,W=1,H=1)=>{g.fillStyle=c;g.fillRect(Math.round(w[0]),Math.round(w[1]),W,H)},line=(c,A,B,W=1,H=1)=>{for(let i=0;i<=24;i++)dot(c,[A[0]+(B[0]-A[0])*i/24,A[1]+(B[1]-A[1])*i/24],W,H)};
 const wheel=u=>{const c=q(u,0,6);for(let k=0;k<3;k++){const b=-a*1.4+k*Math.PI/3;line('#c3c8d4',q(u+.33*Math.cos(b),0,6+5*Math.sin(b)),q(u-.33*Math.cos(b),0,6-5*Math.sin(b)))}for(let i=0;i<72;i++){const b=i/72*6.284;dot('#343a4d',q(u+.38*Math.cos(b),0,6+6*Math.sin(b)),2,1)}dot('#f4f6fb',c,2,2)};
 const R=-.6,F=.62,bb=[-.08,0,6],st=[-.24,0,14],hd=[.42,0,16];
 const frame=()=>{line(col,q(...bb),q(...st),2,1);line(col,q(...bb),q(...hd),2,2);line(col,q(-.2,0,13),q(...hd),2,1);line(mix(col,.8),q(...bb),q(R,0,6),1,1);line(mix(col,.8),q(-.2,0,13),q(R,0,6),1,1);line('#8d93a5',q(...hd),q(F,0,6),2,1);line('#2b2f40',q(-.36,0,15),q(-.14,0,15),3,2)};
 const bars=()=>{line('#8d93a5',q(...hd),q(.38,0,20),1,1);line('#8d93a5',q(.36,-.24,20),q(.36,.24,20),1,1);dot('#2b2f40',q(.34,-.26,20),2,2);dot('#2b2f40',q(.34,.24,20),2,2)};
 const basket=()=>{const c0=q(.72,-.17,13),c1=q(.72,.17,13);for(let k=0;k<6;k++)for(let i=0;i<=8;i++){const s=-.17+i*.0425;dot((i+k)%2?'#c99a5c':'#e6c088',q(.62,s,13+k));dot((i+k)%2?'#b98848':'#d8ad70',q(.62+i*.03,.17,13+k));dot((i+k)%2?'#b98848':'#d8ad70',q(.86,s,13+k))}};
 const chair=()=>{for(let k=0;k<9;k++)line(k<2?'#4a5168':'#6c7690',q(-.86,-.16,12+k),q(-.86,.16,12+k));for(let i=0;i<=8;i++)line(i%4?'#5b6478':'#7c86a2',q(-.86+i*.05,-.16,12),q(-.86+i*.05,.16,12),1,2)};
 const leg=(s,ph)=>{const px=bb[0]+.16*Math.cos(ph),pz=6+3*Math.sin(ph),A=q(-.24,s,15),K=q(.12+.08*Math.cos(ph),s,12+1.8*Math.sin(ph)),B=q(px,s,pz+1);dot('#2b2f40',q(px-.06,s,pz-1),4,1);const c=s<0?mix(o.bot||'#5b7fc4',.78):o.bot||'#5b7fc4';line(c,A,K,4,3);line(c,K,B,3,3);line(o.shoe||'#fff6e6',q(px-.05,s,pz),q(px+.12,s,pz),2,2)};
 const top=o.top||'#f6c945',torso=()=>{const A=q(-.25,0,15),B=q(-.1,0,25);for(let i=0;i<=12;i++){const x=A[0]+(B[0]-A[0])*i/12,y=A[1]+(B[1]-A[1])*i/12;g.fillStyle=o.top2&&i%4>1?o.top2:top;g.fillRect(Math.round(x)-5,Math.round(y)-1,10,2);g.fillStyle='rgba(40,20,60,.16)';g.fillRect(Math.round(x)+(d>0?-5:3),Math.round(y)-1,2,2)}};
 const neck=()=>{if(o.pw?.scarf){const B=q(-.1,0,24);dot(o.pw.scarf,[B[0]-5,B[1]-1],10,3);dot(o.pw.scarf,[B[0]-(d>0?5:-2),B[1]+1],3,5)}};
 const arm=s=>{const A=q(-.1,s*.9,24),E=q(.12,s*1.15,20.5),B=q(.33,s,21);const c=mix(top,s<0?.8:.92);line(c,A,E,3,2);line(v.pass&&!o.sleeve?o.skin||'#ffd9b8':c,E,B,2,2);dot(o.skin||'#ffd9b8',B,3,2)};
 if(d>0){wheel(F);basket();bars();if(ride){arm(-.26);leg(-.13,-a+Math.PI)}frame();if(ride){torso();neck();arm(.26);leg(.13,-a)}wheel(R);if(seat)chair()}
 else{if(seat)chair();wheel(R);if(ride)leg(-.13,-a+Math.PI);frame();if(ride){torso();neck();arm(-.26);leg(.13,-a)}wheel(F);bars();basket();if(ride)arm(.26)}
 if(!ride)line('#5b6478',q(-.5,.02,6),q(-.42,.2,0));
 t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation='source-over';t.clearRect(0,0,72,72);t.drawImage(bkA,0,0);t.globalCompositeOperation='source-in';t.fillStyle=OUT;t.fillRect(0,0,72,72);
 flat(G,v.vx-.22,v.vy-.95,.44,1.9,'rgba(40,30,60,.2)');
 const kid=()=>{if(v.has=='v'){const w=q(-.7,0,13);babe(v.k,X+w[0],Y+w[1]+1,d)}};if(d<0)kid();
 for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])G.drawImage(bkB,X-36+x,Y-56+y);G.drawImage(bkA,X-36,Y-56);
 if(ride){p.x=v.vx;p.y=v.vy;const w=q(-.04,0,24);put(human({...o,pose:'head',back:d>0?1:0,act:undefined}),X+w[0],Y+w[1]+1,d)}
 if(d>0)kid()}
// 送り迎えで押すベビーカー：奥（遠い車輪・ほろ）→子ども→手前（かご・毛布・近い車輪）の順に重ねる
// 子どもはいつも手前を向く。near＝取っ手が手前（奥へ進む時）。fr＝車輪の回り具合
const pramC={},PLEAD=.98;
function pramArt(c,near,fr){const key=c+near+fr;if(pramC[key])return pramC[key];const W=.33,L=.47;
 const mk=()=>{const q=document.createElement('canvas');q.width=64;q.height=64;return q},A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d');for(const g of[a,b])g.translate(32,46);
 const dot=(g,q,x,y,w=1,h=1)=>{g.fillStyle=q;g.fillRect(Math.round(x),Math.round(y),w,h)};
 const line=(g,q,m,n,w=1,h=1)=>{for(let i=0;i<=30;i++)dot(g,q,m[0]+(n[0]-m[0])*i/30,m[1]+(n[1]-m[1])*i/30,w,h)};
 const wheel=(g,x,y)=>{const o=P(x,y,3.2).map(Math.round),t=fr*Math.PI/4;for(const[ox,r,q]of[[-1,3.3,'#2f3447'],[0,3.3,'#4a5168'],[0,2.1,'#b4bac9']])for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++)if(u*u+v*v<=r*r)dot(g,q,o[0]+ox+u,o[1]+Math.round(-u/2-ox*.5)+v);
  for(const r of[-1.6,1.6]){const u=Math.round(Math.cos(t)*r);dot(g,'#5b6478',o[0]+u,o[1]+Math.round(-u/2+Math.sin(t)*r))}dot(g,'#f4f6fb',o[0],o[1])};
 const bar=(g,k)=>{for(const x of[-.27,.27])line(g,'#5b6478',P(x,k*(L-.04),12),P(x,k*.8,20),2,1);line(g,'#3a3f52',P(-.31,k*.8,21),P(.31,k*.8,21),2,3);line(g,'#9aa1b5',P(-.31,k*.8,21),P(.31,k*.8,21),2,1)};
 // 奥
 wheel(a,-W+.04,-L+.1);wheel(a,-W+.04,L-.1);if(!near)bar(a,-1);
 box(a,-W+.06,-L+.06,4,2*W-.12,2*L-.12,2,'#4a5168','#3a3f52','#4a5168');
 flat(a,-W,-L,2*W,2*L,'#dccfb8',13);
 const Y0=-.1,hood=t=>[Y0-.42*Math.cos(t),13+17*Math.sin(t)],n=6,H=W+.03;
 for(let i=0;i<n;i++){const[y0,z0]=hood(i/n*Math.PI/2),[y1,z1]=hood((i+1)/n*Math.PI/2);poly(a,[P(-H,y0,z0),P(H,y0,z0),P(H,y1,z1),P(-H,y1,z1)],mix(c,i%2?1.28:1.16))}
 poly(a,[P(-H,Y0,13),P(H,Y0,13),P(H,Y0,30),P(-H,Y0,30)],mix(c,.55));
 poly(a,[P(H,Y0,13),...Array.from({length:n+1},(_,i)=>{const[y,z]=hood(i/n*Math.PI/2);return P(H,y,z)})],mix(c,.76));
 line(a,'#fff6e6',P(-H,Y0,30),P(H,Y0,30),1,2);line(a,'#fff6e6',P(H,Y0,30),P(H,Y0,14),1,1);
 // 手前：かご、毛布、車輪
 wallX(b,W,-L,L,5,13,mix(c,.72));wallY(b,L,-W,W,5,13,c);wallX(b,W,-L,L,11,13,'#e6dcc8');wallY(b,L,-W,W,11,13,'#fff6e6');
 box(b,-W+.02,.14,13,2*W-.04,L-.14,2,'#fffaf0','#dccfb8','#f3e8d2');for(const x of[-.16,.06])flat(b,x,.14,.1,L-.14,mix(c,1.25),15);
 if(near)bar(b,1);wheel(b,W+.02,-L+.1);wheel(b,W+.02,L-.1);
 const rim=q=>{const o=mk(),t=mk(),e=t.getContext('2d'),r=o.getContext('2d');e.drawImage(q,0,0);e.globalCompositeOperation='source-in';e.fillStyle=OUT;e.fillRect(0,0,64,64);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])r.drawImage(t,x,y);r.drawImage(q,0,0);return o};
 return pramC[key]=[rim(A),rim(B)]}
// 押す人から見たベビーカーの位置。向きをかえる時は、車道の側をぐるっと回す（とばない）
function pramTurn(v,d){const to=d>0?0:Math.PI;if(v.th==null)v.th=to;else if(v.ride||v.push&&v.type=='out'){const s=Math.max(0,Math.min(.1,mt-v.tm))*5;v.th+=Math.max(-s,Math.min(s,to-v.th))}v.tm=mt;return[Math.sin(v.th)*PLEAD,-Math.cos(v.th)*PLEAD]}
function vehicle(v){const face=v.ph>=4?(v.end<8?1:-1):(v.end<8?-1:1);const[sx,sy]=P(v.vx,v.vy),d=face;const riding=v.ride,p=v.p;
 if(v.car=='bike'){bikeDraw(v,sx|0,sy|0,d)}
 else{const[ox,oy]=pramTurn(v,d),x=v.vx+ox,y=v.vy+oy,[X,Y]=P(x,y).map(Math.round),first=ox+oy>0;
  const par=()=>{if(riding){p.x=v.vx;p.y=v.vy;put(human({...p.o,...(wxNow()=='rain'?{umb:-1}:{}),pose:v.t<mt&&p.path.length?'walk':'hold',f:(p.f|0)%4,back:d>0?1:0}),sx,sy,d)}};if(first)par();
  flat(G,x-.4,y-.52,.84,1.08,'rgba(40,30,60,.22)');const[A,B]=pramArt(strC(v.k),!first,riding?((Math.floor(v.vy*8)%4)+4)%4:0);
  G.drawImage(A,X-32,Y-46);if(v.has=='v')babe(v.k,X,Y-6,-1);G.drawImage(B,X-32,Y-46);if(!first)par()}
 if(riding&&wxNow()=='rain'&&v.car!='bike')brolly(sx,sy,p.o,-d)}
// 傘：柄は体の横の手で持ち、布は頭のてっぺんより上に広げる（頭や体に重ねない）
function brolly(x,y,o,d=1,c=o.umbC||'#f08c3a',hi=o.umbC?mix(c,1.2):'#ffb066'){if(tyFlip(x,y,o,d,c))return;x|=0;y|=0;d=d<0?-1:1;const{h=11,bh=7,lh=4,bw=9,top='#f6c945',skin='#ffd9b8'}=o,X=x+d*((bw>>1)+4),rim=y-(h+bh+lh)-(o.hs=='bun'?9:o.hat?6:3),hy=y-lh-bh+4,mid=x+d*3;
 R4(OUT,X-1,rim,3,hy-rim+3);R4('#eee',X,rim,1,hy-rim+2);
 [5,11,17,21,25,27].forEach((w,i)=>{const a=mid-(w>>1),v=rim-6+i;R4(OUT,a-1,v,w+2,1);R4(c,a,v,w,1);if(i)R4(mix(c,.86),d>0?a:mid+(w>>2),v,(w>>2)+1,1);if(i>1)R4(hi,mid-1,v,3,1)});
 R4(OUT,mid-2,rim-7,5,1);R4(OUT,mid,rim-9,1,2);R4(OUT,mid-14,rim,29,1);
 R4(OUT,d>0?x+(bw>>1):X-2,hy-1,6,5);R4(top,d>0?x+(bw>>1):X+1,hy,3,3);R4(skin,X-1,hy,3,3)}
// いないいないばあハウス
// ---- トンネル ----
let tunT=0,tunC=null;const tunKid=()=>kids.find(k=>k.st=='in'&&k.pose=='tunnel'&&!k.path.length&&k.tin);
const arch=(x,r,h,n=20)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*i/n;return P(x,TUNY+r*Math.cos(a),h*Math.sin(a)**.75)});
function tunnelArt(){const c=document.createElement('canvas');c.width=90;c.height=80;const g=c.getContext('2d');g.translate(-55,-12+20);
 const px=(q,p,w=1,h=1)=>{g.fillStyle=q;g.fillRect(Math.round(p[0]),Math.round(p[1]),w,h)};
 for(let i=0;i<=64;i++){const x=5+i/32,s=i/64*5,seg=s|0,f=s-seg,puff=Math.sin(Math.min(1,f)*Math.PI)*1.6,base=['#7ccb5e','#a6de6a'][seg%2];
  for(let j=0;j<=44;j++){const a=Math.PI*j/44,p=P(x,TUNY+.53*Math.cos(a),(20.5+puff)*Math.sin(a)**.75);px(mix(base,j<10?.74:j<18?.87:j<28?1:1.06),p,2,2)}
}
 const fill=(q,pts)=>{g.fillStyle=q;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
 fill('#b4e67c',arch(7,.56,22.5));
 fill('#2f4a3a',arch(7.01,.42,16));for(const p of arch(7.01,.42,16,160))px('#4f8f45',p);
 return c}
function playTunnel(){tunC??=tunnelArt();const k=tunKid(),wob=!k&&tunT>mt&&!still?Math.sin(mt*24)*2.2*Math.min(1,tunT-mt):0,bx=k?P(k.x,TUNY)[0]-6:tunT>mt?64+(1.4-(tunT-mt))/1.4*50:null;
 flat(G,4.95,.5,2.1,1.05,'rgba(69,37,53,.20)');
 if(wob){for(let i=0;i<80;i++)G.drawImage(tunC,0,i,90,1,55+Math.round(wob*Math.max(0,1-i/62)),-8+i,90,1)}else if(bx==null||still)G.drawImage(tunC,55,-8);else for(let x=0;x<90;x+=2){const e=Math.abs(x+55-bx),up=e<9&&!(k&&k.pk)?Math.round(2.4*Math.cos(e/9*Math.PI/2)*(.75+.25*Math.sin(mt*9))):0;G.drawImage(tunC,x,0,2,80,55+x,-8-up,2,80)}
 if(k){const p=P(k.x,TUNY,26);if(k.ren)renPos=[p[0],p[1]]}
 if(k&&k.pk){const p=P(7.2,TUNY,1),l=look(k);put(human({...l.o,pose:'head',mood:'happy',back:0,act:undefined}),p[0],p[1]+(still?0:(mt*5|0)%2),1);if(k.ren)renPos=[p[0],p[1]-15]}
 const a=P(5,TUNY,24),b=P(7.05,TUNY,0);hits.push({x:a[0]-6,y:a[1],w:b[0]-a[0]+14,h:b[1]-a[1]+4,tunnel:1})}
// トンネルの口を出入りする間は、口より奥を描かない
function tunnelPerson(k){if(k.x>6.8&&k.x<7.35){const l=P(7,TUNY+.5),r=P(7,TUNY-.5);G.save();G.beginPath();arch(7.01,.6,30).forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath();G.moveTo(l[0]-4,l[1]+2);G.lineTo(r[0],r[1]);G.lineTo(r[0],r[1]-40);G.lineTo(r[0]+60,r[1]-40);G.lineTo(r[0]+60,l[1]+40);G.lineTo(l[0]-4,l[1]+40);G.closePath();G.clip();person(k);G.restore()}else person(k)}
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
function futon(k,b){const[x,y]=b,c=['#3f9be0','#ee5f8a','#ffc42e','#5cb84f','#8f6fd6'][k.id%5];flat(G,x-.05,y-.05,1.2,1.95,'#cfd3df');flat(G,x,y,1.1,1.85,'#fff',2);flat(G,x+.2,y+.12,.7,.42,'#e6eefa',3);if(k.ren&&neo){box(G,x+.3,y+.95,2,.72,.62,5,c);box(G,x+.12,y+1.3,2,.6,.42,3,c);flat(G,x+.3,y+.95,.72,.18,'#fff',7);return}
 if(k.st=='in'&&k.pose=='sleep'){const[sx,sy]=P(x+.55,y+.42,4);const o={...k.o,pose:'head',mood:'sleep',f:0};delete o.hat;put(human(o),sx,sy+4,1);const br=((mt*.7+k.id)%2<1)?1:0;box(G,x+.06,y+.68,2,.98,1.12,3+br,c);flat(G,x+.06,y+.68,.98,.22,'#fff',5+br);if((mt*.4+k.id*.37)%3<1.6){const z=pix(ART.zzz);G.drawImage(z,sx+8|0,sy-20-((mt*3+k.id)%4)|0)}
  hits.push({x:sx-9,y:sy-10,w:18,h:22,a:k});if(k.ren){renPos=[sx,sy-13];hits.push({x:sx-32,y:sy-28,w:44,h:44,a:k})}}}
function rarePos(r){const m=tod(T)-r.a,u=m/(r.b-r.a),t=mt,k=r.k,stroll=s=>10.5+8*Math.sin(t*s/8+r.a),park=8.5+hash(day.n,r.a,20)*4.5;
 const zk=ZKM[k];if(zk){const h=hash(day.n,r.a,17),h2=hash(day.n,r.a,18),h3=hash(day.n,r.a,19);
  // 園の外は、すぐ手前の芝生だけ
  const lawnAt=()=>[5+h*10+Math.sin(t*.22)*.6,15.5+h2*1.3,0];
  if(zk[3]=='lawn'||(zk[3]=='yard'&&h3<.4))return lawnAt();
  if(zk[3]=='tree'&&h3<.4){const q=[[6.4,19],[12.4,18.7]][h*2|0];return[q[0]+.3,q[1]+.3,16+h2*8]}
  if(zk[3]=='fly'&&h3<.4){const[a,b]=lawnAt();return[a+Math.sin(t*.5)*1.6,b+Math.cos(t*.7)*.6,17+Math.sin(t*2)*6]}
  return{yard:()=>{const q=[[14.6,3.7],[12,4],[8.9,2],[10.3,3],[17,3.8],[9,4]][h*6|0];return[q[0]+Math.sin(t*.3)*.3,q[1],Math.max(0,Math.sin(t*2.2))*2]},lawn:()=>[2.5+h*12+Math.sin(t*.22)*1.1,15.7+h2*.8,0],tree:()=>[13.1+(h-.5)*.5,2.4,14+h2*10],fly:()=>[11+h*4+Math.sin(t*.5)*2.2,1.8+Math.cos(t*.7),17+Math.sin(t*2)*6],sky:()=>[2+((t*.35+h*13)%13),2-((t*.12)%5),78+Math.sin(t)*3],walk:()=>[21.3+h*1.4,stroll(.7),0],road:()=>[27.4,park,(t*3|0)%2*.5],gate:()=>[22,11+h*2+Math.sin(t*.3)*.5,0],wall:()=>[18.35,11+h*2,4],niji:()=>[7,-1.5,58]}[zk[3]]()}
 return{neko:()=>[11.6+Math.sin(t*.2)*.8,1.2,0],shiba:()=>[22.5,stroll(.9),0],kamo:()=>[22.3,stroll(.45),0],chou:()=>[12.4+Math.sin(t*.5)*2.6,1.6+Math.cos(t*.7)*1,16+Math.sin(t*2)*6],fuusen:()=>[3+((t*.25)%13),4-((t*.12)%6),74+Math.sin(t)*3],hato:()=>[22,12.4+Math.sin(t*.3)*.5,0],mai:()=>[14.6+Math.sin(t*.03)*.5,3.3,0],kabuto:()=>[13.3,2.5,9],yuki:()=>[14.4,1.4,0],tanuki:()=>[6.5+Math.sin(t*.3)*2,16.2,0],obake:()=>[4.6+Math.sin(t*.4)*2,11.4,10+Math.sin(t*1.5)*3],ufo:()=>[13+Math.sin(t*.3)*3,.6,64+Math.sin(t)*4],santa:()=>[14.4,10.3,0],oni:()=>[14.4,10.3,0],yakiimo:()=>[24.7,park,0],shoubou:()=>[27.4,park,0]}[k]()}
// ---- frame ----
function drawSnack([x,y]){
 const c=pix(snackArt[day.snackN].split('/'));
 R4('#96849a',x-5,y,11,3);R4('#c7d7eb',x-6,y-1,13,3);
 R4('#fffdf7',x-5,y-2,11,4);R4('#fffdf7',x-3,y-3,7,6);
 G.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height+1))
}
// ---- 給食：その日の献立（MENU の名前がそのまま鍵）。[おかずの器 bowl/plate, 絵, 小さい器の中身] ----
const mealPal={w:'#fffdf2',W:'#e6dcc6',c:'#b5642a',C:'#8f4a1e',o:'#f58a32',y:'#ffd23f',Y:'#eeb02c',g:'#58b058',d:'#2f7d4a',r:'#e0483c',R:'#b8332e',p:'#ff9a80',P:'#e8735c',n:'#8a5230',N:'#653a22',m:'#d09a58',k:'#fbe7b4',v:'#8c5aa8',s:'#c9d6e6'};
const mealArt={
 'カレーライスとバナナ':['plate','.wwwcoc../wwwwccgcc/wwwWcocCo/.wWWcCCc.','.y.y./yyYyY/.YYY.'],
 'しらすごはんと豆腐のみそ汁':['bowl','..wwsww../.wswwgww./wwwsswwsw/WwgwwWwwW','mwmgm/mmwwm'],
 'うどんとかぼちゃの煮もの':['bowl','..wmwwm../.wwmwgwwm./mwwmwgwwm/wmwwmwwmw','oodoo/doood/.ooo.'],
 '鮭のやわらか焼きとおかゆ':['plate','..pppp.../.pPpPppp./pPppPpPpg/.PPPPPPgg','Wwwww/wwrwW'],
 'ハンバーグとブロッコリー':['plate','..nnnn.../.nCCCCn.o/nnCCCnnoo/.NNNNN.o.','.dgd./dgdgd/.kgk.'],
 'トマトの蒸しパンとシチュー':['plate','..rppr.../.rprrrr../.rrrrrRg./.RkkkkR..','kokgk/kkkok'],
 '肉じゃがとわかめスープ':['bowl','.yynoyy../yYnnyYoog/yynoyynny/.nYygnYy.','mdmmd/mmdmm'],
 '親子丼とほうれん草':['bowl','.yykyyky./ynykgynyy/yyknyykny/.YygyynY.','.dgd./dgddg'],
 'ミートソースとコーンスープ':['plate','..kRrRk../.kRrRRrk./kyRRrRyky/.ykykyyk.','yyYyy/yywyy'],
 'たらのあんかけとにんじん':['plate','..wwwww../.wwWwwWw./mwwomgwwm/.mmmmmmm.','.ooo./oOooO'],
 'チャーハンと春雨スープ':['plate','..yyoyy../.ygyyryy./yyyoygyyn/YyrYyyYyY','mwwgm/wmmww'],
 'さつまいもごはんと豚汁':['bowl','.wyywwyy./wwYvwyYvw/yywwyywww/WYvWWYvWW','mpmom/mmwpm']};
mealPal.O='#d86f22';
// 食べた分だけ、右から少しずつ減る。左右の板で早さをずらす
function drawMeal([x,y]){
 const a=mealArt[day.menu]||mealArt[MENU[0]],odd=Math.round(x)%32&16?1:0,m=tod(T);
 const food=(art,cx,by,lag)=>{const q=art.split('/'),w=q[0].length,left=Math.ceil(w*Math.max(0,Math.min(1,(731-odd*2-lag-m)/19)));
  q.forEach((r,j)=>{for(let i=0;i<left;i++){const c=mealPal[r[i]];if(c)R4(c,cx-(w>>1)+i,by-q.length+1+j,1,1)}})};
 const X=Math.round(x)-6,Y=Math.round(y),B=X+13;
 if(a[0]=='bowl'){ // ごはん・めん・煮ものは、ふかい器
  R4('#96849a',X-5,Y+4,12,1);R4(OUT,X-6,Y-3,13,5);R4(OUT,X-5,Y+2,11,1);R4(OUT,X-4,Y+3,9,1);
  R4('#6fb4e0',X-5,Y-1,11,3);R4('#4a8fc4',X-4,Y+2,9,1);R4('#fff',X-5,Y,11,1);R4('#f4ead8',X-5,Y-3,11,2);food(a[1],X,Y-1,0)
 }else{ // おかずは、平たい皿
  R4('#96849a',X-4,Y+4,10,1);
  [[-4,4],[-3,5],[-2,6],[-1,6],[0,6],[1,6],[2,5],[3,4]].forEach(([v,h])=>R4(OUT,X-h,Y+v,h*2+1,1));
  [[-3,4],[-2,5],[-1,5],[0,5],[1,5],[2,4]].forEach(([v,h])=>R4(v==2?'#5fae9c':'#fffdf7',X-h,Y+v,h*2+1,1));
  R4('#a9dccb',X-3,Y-2,7,1);R4('#a9dccb',X-4,Y-1,9,2);R4('#a9dccb',X-3,Y+1,7,1);food(a[1],X,Y,0)
 }
 R4(OUT,B-4,Y-3,8,4);R4(OUT,B-3,Y+1,6,2);R4('#ffb0a8',B-3,Y-1,6,2);R4('#e88880',B-2,Y+1,4,1);R4('#fff4ea',B-3,Y-2,6,1);food(a[2],B,Y-1,4);
}
let sparkles=[];
function catchVisit(h){
 if(!rareNow().some(r=>visitKey(r)===h.visit))return false;
 caughtAdd(h.visit);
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
function draw(){const m=tod(T),w=wxNow(),dk=dark(),sn=w=='snow';const tk=dk.n>.6?'night':dk.dusk>.45?'dusk':'day';const shut=doorShut(),bk=day.m+'|'+sn+'|'+tk+'|'+shut;if(bk!=bgKey){bgKey=bk;drawBG(day.m,sn,tk,shut)}
 const W=Math.ceil(V.width/S)+1,HH=Math.ceil(V.height/S)+1;if(LO.width!=W||LO.height!=HH){LO.width=W;LO.height=HH}
 if(follow&&renPos&&!wkCam()){const ox=pad();cx+=(renPos[0]+ox-cx)*.07;cy+=(renPos[1]+(small()?($('p').classList.contains('shut')?0:innerHeight*.2*(devicePixelRatio||1)/S):10)-cy)*.07}
 const bx=W/2,by=HH/2;cx=Math.max(-BOX+bx,Math.min(BGW-BOX-bx,cx));cy=Math.max(-BOY+by,Math.min(BGH-BOY-by,cy));if(W>BGW)cx=BGW/2-BOX;if(HH>BGH)cy=BGH/2-BOY;
 const ox=Math.round(bx-cx),oy=Math.round(by-cy);view={ox,oy};G.setTransform(1,0,0,1,0,0);G.imageSmoothingEnabled=false;G.fillStyle=sn?'#e4edf5':'#a9d98a';G.fillRect(0,0,W,HH);G.translate(ox,oy);G.drawImage(BG,-BOX,-BOY);hits=[];tapHits();swayBack();const had=renPos;renPos=null;
 const on=lightsOn(),ph=phase(m),napT=!day.closed&&m>=day.nap-8&&m<day.napEnd+4;
 if(napT)for(const k of kids)futon(k,seat(k,beds));
 const L=[];for(const f of FURN)if(!(napT&&f.nap))L.push([f.k,()=>{furnDraw(f);if(ph=="snack"&&f.plate)drawSnack(f.plate);if(ph=="lunch"&&f.plate)drawMeal(f.plate);if(ph=="play"&&f.plate){if(day.ev)drawEvTable(f.plate,FURN.filter(q=>q.plate).indexOf(f)%2);else if(CRAFT.test(day.play))drawCraft(f.plate)}}]);
 [...NAPC,NAPD].forEach((p,i)=>sens.some(s=>s.st=='in'&&!s.path.length&&String(s.ph).startsWith('nap')&&BREAKS.some(b=>b[0]==s.pose)&&Math.hypot(s.x-p[0],s.y-p[1])<.3)&&L.push([p[0]+p[1]-.05,()=>chair(p[0],p[1],['#e5484d','#2f7fd0','#ffc21f','#3fae5a','#f0782b'][i])]));
 traffic(L);slotMachine(L);deskTop(L);
 if(!napT)L.push([14.75,playHouse]);
 for(const k of kids){if((k.st=='in'&&k.pose!='sleep'&&k!==houseKid()&&!(k.pose=='tunnel'&&k.tin)&&!(k.pose=='ride'&&k.item)))L.push([k.x+k.y+(k.pose=='pool'?(k.x<8?0:1.2):k.pose=='slide'?.9:0),()=>k.pose=='tunnel'&&k.st=='in'?tunnelPerson(k):person(k)])}
 L.push([6.9,playTunnel]);
 for(const v of visits)if(v.type=='out'&&v.has=='k')L.push([v.k.x+v.k.y,()=>person(v.k)]);
 const carry=(a,k)=>{const[sx,sy]=P(a.x,a.y);const h=a.pose=='hold'?14:8;babe(k,sx+(a.pose=='hold'?a.dir*7:a.dir*3),sy-h,a.dir)};
 for(const s of sens)if(s.st=='in')L.push([s.x+s.y,()=>{person(s);const v=visits.find(v=>v.s==s&&v.has=='s');if(v)carry(s,v.k);if(s.tuck==2)carry(s,{...kids[0],o:{...kids[0].o,mood:'sleep'}})}]);
 for(const k of kids)if(k.parked)L.push([Math.max(31.01,PARKX+parkY(k)),()=>parkedStroller(k)]);
 for(const v of visits){const n0=L.length,al=Math.min(1,Math.abs(v.end-v.p.y)/2.2);famDraw(L,v);if(v.car!='walk'&&(v.ride||v.parked||(v.ph==9&&!v.foot)))L.push([v.vx+v.vy,()=>vehicle(v)]);if(!v.ride)L.push([v.p.x+v.p.y,()=>{const q=v.p;person({...q,umb:wxNow()=='rain'&&q.x>18.6?1:0,id:50,pose:q.path.length?'go':q.pose});if(v.has=='p'||(v.car=='walk'&&v.has=='v'))carry(q,v.k);if(v.fold){const f=P(q.x,q.y);folded(v.k,f[0]+15*(q.dir||1),f[1]-3)}if(wxNow()=='rain'&&q.x>18.6)brolly(...P(q.x,q.y),q.o,q.dir)}]);
  if(al<1)for(let i=n0;i<L.length;i++){const f=L[i][1];L[i][1]=()=>{if(al<=0)return;G.save();G.globalAlpha=al;f();G.restore()}}} // 道のはしでは、ふわっと現れて、ふわっと消える
 for(const i of items)if(!inHand(i))L.push([i.fly?60:i.x+i.y,()=>{if(giftMove(i))return;const c=pix(ART[i.art]),[x,y]=P(i.x,i.y,i.art=='awa'?0:Math.abs(Math.sin(mt*3))*(i.art=='ball'?9:1));if(i.art=='awa')for(let j=0;j<7;j++){const u=(mt*.35+j/7)%1;G.drawImage(pix(['.s.','s.s','.s.'],0),x+Math.sin(j*2+u*5)*14|0,y-u*36|0)}else G.drawImage(c,x-c.width/2|0,y-c.height|0)}]);
 for(const r of rareNow()){const[x,y,z]=rarePos(r);L.push([x+y+(z>12?40:0),()=>{const nd=RDRAW[r.k]?.(r);if(nd){const p=P(x,y,z),X=Math.round(p[0]-nd.ax),Y=Math.round(p[1]-nd.ay);G.drawImage(nd.c,X,Y);hits.push({x:X-3,y:Y-3,w:nd.c.width+6,h:nd.c.height+6,rare:r.k,visit:visitKey(r),center:[p[0],Y+nd.c.height/2]});return}const rows=r.k=='chou'?(mt*5%2<1?ART.chou:ART.chou2):ART[r.k],c=pix(rows),p=P(x,y,z),X=p[0]-c.width/2|0,Y=p[1]-c.height|0;const big=ZKM[r.k]?.[7]||['yakiimo','shoubou','santa','oni','yuki'].includes(r.k)?2:1;G.drawImage(c,p[0]-c.width*big/2|0,p[1]-c.height*big|0,c.width*big,c.height*big);const q=5;hits.push({x:X-q-(big-1)*c.width/2,y:p[1]-c.height*big-q,w:c.width*big+q*2,h:c.height*big+q*2,rare:r.k,visit:visitKey(r),center:[p[0],p[1]-c.height*big/2]})}])}
 passLayer(L);
 evLayer(L);moriLayer(L);takaShelf(L);neoLayer(L);walkLayer(L);critters(L,w,dk);
 L.push([31,()=>G.drawImage(PL,-160,140)]);L.push([40,drawFront]);for(const t of TREES)if(roadTree(t))L.push([t[0]+t[1],()=>treeDraw(t)]);L.push([12.5,sandDraw]);if(aiming&&aimAt)L.push([0,aimDraw]);
 L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 evAir(ph);pianoNotes();drawLeaves();
 for(const f of fx){const v=visits.find(v=>v.k==f.a);let q;if(f.a.ren&&renPos)q=renPos;else{const p=P(v&&v.has!='k'?(v.has=='s'?v.s:v.p).x:f.a.x,v&&v.has!='k'?(v.has=='s'?v.s:v.p).y:f.a.y);q=[p[0],p[1]-(f.a.kind=='kid'?28:40)]}const c=pix(ART[f.art]);G.drawImage(c,q[0]+6|0,q[1]-7-Math.sin((f.t-mt)*3)*2|0)}
 if(ph=='meet'||kids.some(k=>k.st=='in'&&k.sp&&k.sp[4].startsWith('ピアノ')&&!k.path.length))for(let i=0;i<3;i++){const u=(mt*.3+i/3)%1,p=P(10.6,7.6,26+u*26);G.globalAlpha=1-u;G.drawImage(pix(ART.note),p[0]+Math.sin(u*6+i)*8|0,p[1]|0);G.globalAlpha=1}
 // light
 const outer=()=>{G.beginPath();G.rect(-ox,-oy,W,HH);BUILD.forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1]));G.closePath()};
 const ambient=(c)=>{G.fillStyle=c;if(on){outer();G.fill('evenodd')}else G.fillRect(-ox,-oy,W,HH)};
 if(w=='rain'||w=='cloudy')ambient(w=='rain'?'rgba(50,70,110,.24)':'rgba(70,80,110,.1)');if(dk.dusk>0)ambient(`rgba(255,130,60,${dk.dusk*.2})`);if(dk.n>0)ambient(`rgba(18,22,66,${dk.n*.62})`);
 if(!on&&dk.n<.5){G.beginPath();BUILD.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.fillStyle='rgba(25,28,70,.42)';G.fill()}
 // falling things, only outside
 const S1=seasonOf(day.m),kind=w=='rain'?'rain':sn?'snow':S1=='spring'&&day.m<5?'petal':S1=='autumn'&&day.m>9?'leaf':dk.n>.8&&S1=='summer'?'fire':dk.n>.8&&w=='sunny'?'':'';
 if(tyOn())tyAir(W,HH,ox,oy,outer);else if(kind){G.save();outer();G.clip('evenodd');const n=(kind=='rain'?.0016:kind=='snow'?.0012:.00022)*W*HH|0,t=still?3:performance.now()/1000;G.beginPath();for(let i=0;i<n;i++){const a=hash(i,71),b=hash(i,72),v=kind=='rain'?260:kind=='snow'?22:kind=='fire'?0:16;let x=(a*W+(kind=='rain'?-t*40:Math.sin(t*(.6+b)+i)*8))%W,y=(b*HH+t*v*(.7+a*.6))%HH;if(x<0)x+=W;x-=ox;y-=oy;if(kind=='rain')G.rect(x|0,y|0,1,6);else if(kind=='fire'){G.globalAlpha=Math.max(0,Math.sin(t*1.3+i));G.fillStyle='#e8ff7a';G.fillRect(x|0,y|0,2,2);G.globalAlpha=1}else{G.fillStyle=kind=='snow'?'#fff':kind=='petal'?'#ffc4d6':['#e4702f','#f0b52e'][i%2];G.fillRect(x|0,y|0,2,kind=='snow'?2:1+(Math.sin(t*3+i)>0))}}if(kind=='rain'){G.fillStyle='rgba(190,215,255,.75)';G.fill()}G.restore()}
 drawSparkles();dreamLayer(W,HH,ox,oy);
 // to screen, then crisp text
 VG.imageSmoothingEnabled=false;VG.drawImage(LO,0,0,W*S,HH*S);
 const d=devicePixelRatio||1,tag=(x,y,s,bg,fg,fs)=>{VG.font=`${fs*d}px DotGothic16,sans-serif`;const tw=VG.measureText(s).width+10*d,h=(fs+7)*d,X=(x+ox)*S-tw/2|0,Y=(y+oy)*S-h|0;if(dream?.box){const[bx,by]=dream.box,x0=(bx+ox)*S,y0=(by+oy)*S;if(X<x0+DW*S&&X+tw>x0&&Y<y0+DH*S&&Y+h>y0)return}VG.fillStyle=OUT;VG.fillRect(X-2*d,Y-2*d,tw+4*d,h+4*d);VG.fillStyle=bg;VG.fillRect(X,Y,tw,h);VG.fillStyle=fg;VG.textBaseline='middle';VG.textAlign='center';VG.fillText(s,X+tw/2,Y+h/2+d*.5)};
 const rf=S/d>=1.4?14:13;{const k=tunKid();if(k&&k.pk){const p=P(7.2,TUNY,k.ren?34:24);tag(p[0],p[1],'ばあ！','#fff','#b3262d',rf)}}{const k=houseKid(),p=P(4.7,9.9,k&&k.ren?66:50);if(k&&!napT){const c=(k.u-.7)%5;if(k.pk)tag(p[0],p[1],'ばあ！','#fff','#b3262d',rf);else if(c>1.5)tag(p[0],p[1],'いないいない…','#fff',OUT,rf)}}
 for(const q of tyTags())tag(q[0],q[1],q[2],'#fff','#b3262d',rf);
 [['ひよこ組',0,3.5,'#ffd84a'],['りす組',0,10.6,'#f2a878'],['うさぎ組',12.2,7,'#ffb9c9']].forEach(q=>{const p=P(q[1],q[2],H+3);tag(p[0],p[1],q[0],q[3],OUT,rf)});
 if(day.closed){const p=P(18.2,8.9,20);tag(p[0],p[1],'おやすみ','#fff','#b3262d',14)}
 if(renPos&&neo?.say&&neo.st=='roll')tag(renPos[0],renPos[1]-3,neo.say,'#fff',OUT,18);
 else if(renPos&&tagOn&&!dream?.k.ren&&neo?.st!='notice')tag(renPos[0],renPos[1]-3,'れん','#fff','#b3262d',14);
}
let view={ox:0,oy:0};
// birds & insects of the season
function critters(L,w,dk){if(dk.n>.55||w=='rain')return;const m=day.m,S1=seasonOf(m),fly=S1=='spring'?'fg':'fn';const spr=(k,x,y,z,flip=1)=>L.push([x+y+(z>12?30:0),()=>{const c=pix(ART[k]),p=P(x,y,z);if(z>3){G.fillStyle='rgba(40,30,60,.12)';const s=P(x,y);if(z<40)G.fillRect(s[0]-2|0,s[1]|0,5,2)}G.save();G.translate(p[0]|0,p[1]-c.height|0);G.scale(flip,1);G.drawImage(c,-(c.width>>1),0);G.restore()}]);
 const spots=[[11.8,.95],[14.3,3],[3.4,15.6],[13.6,15.9],[21.5,13.4],[-1.6,10.6],[16.2,16.1]],n=S1=='spring'?7:S1=='summer'?3:5;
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
function parkZone(m){const n=game?3:5,i=Math.max(0,Math.min(n-1,Math.floor((walkU(m)-.24)/.54*n)));return PZN[pickN(5,5,day.n*17)[i]]}
const walkSc=u=>mt*14*(u>.5?-1:1);
function drawWalk(){const m=tod(T),on=wkWin();$('w').classList.toggle('on',on);if(!on||$('w').classList.contains('shut'))return;const u=walkU(m),park=u>.24&&u<.78,S1=seasonOf(day.m),g=WG,W=300,F=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const base=112,gy=base-14,sc=park?0:walkSc(u),zone=park?parkZone(m):walkScene(Math.floor((sc*.5+W/2)/62/6));
 $('wt').textContent=(park?'公園：':u<.5?'おさんぽ：':'かえり道：')+zone[1]+`　あと${Math.max(1,Math.ceil(wkEnd()-m))}分`;const lines=[...zone[2],WSE[S1][Math.floor(mt/36)%2]],line=takaNow(m)?'あっ、なにか おちてる！　押してみて':lines[Math.floor(mt/9)%lines.length];if($('wc').textContent!=line)$('wc').textContent=line;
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
  const A=[...sens.filter((s,i)=>i<3).map((s,i)=>({o:s.o,x:[60,180,254][i]+Math.sin(mt*.3+i)*8,y:base+[7,1,11][i],k:s})),...kids.map((k,i)=>{const h=hash(i,Math.floor(day.n)),r=mt*(.18+h*.2)+i*2;const x=24+i*17.5+Math.sin(r)*14,mv=Math.abs(Math.cos(r))>.45;return{o:{...k.o,eye:k.ren?(mv?0:mt%14<10?4:1):undefined,act:!mv&&!still?'pat':undefined,beat:!mv&&!still?Math.floor(mt*4+i)%8:0,pose:mv?(k.ren?(mt%15.2<1.52?'walk':'crawl'):k.age?'walk':'crawl'):'sit',balance:k.ren&&mv&&mt%15.2<1.52,mood:mv||k.ren?undefined:'happy',f:(k.ren?Math.floor((mt%15.2)*2/.38):mt*5|0)%4},x:x+(k.ren&&mv&&mt%15.2<1.52?Math.round(2*Math.sin((mt%15.2)*Math.PI/.38)):0),y:base+2+Math.round((i*7)%20*.5),d:Math.cos(r)>0?1:-1,k}})].sort((a,b)=>a.y-b.y);
  A.forEach(a=>{put2(a.o,a.x,a.y,a.d||1);if(a.k.ren)ren=[a.x,a.y-29]});if(z=='yugu'||z=='hiroba'){const q=(mt*22)%240;g.drawImage(pix(ART.ball),30+(q>120?240-q:q)*1.6|0,base+18-Math.abs(Math.sin(mt*4))*10|0)}}
 takaWalk(g,sc,park,m,ren);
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
let tab='ren',uiKey='',uiT=0;const TABS=[['ren','れん'],['gift','差し入れ'],['zukan','図鑑'],['time','時間'],['news','園だより'],['howto','あそび\nかた']];
const el=(t,p={},...c)=>{const e=document.createElement(t);for(const k in p)k in e&&k!='list'?e[k]=p[k]:e.setAttribute(k,p[k]);e.append(...c);return e};
const cv=(src,w,h,sx=0,sy=0,sw=src.width,sh=src.height,css='')=>{const c=el('canvas',{width:sw,height:sh});c.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,sw,sh);c.style.cssText=`width:${w}px;height:${h}px;${css}`;return c};
TABS.forEach(([k,n])=>$('tabs').append(el('button',{role:'tab',id:'tab-'+k,textContent:n,onclick:()=>{if(mob){const same=tab==k&&!$('p').classList.contains('shut');$('p').classList.toggle('shut',same)}if(tab!=k)$('bd').scrollTop=0;tab=k;uiKey='';ui(true)}})));
// 子どもを押した時に出す「いま何してる」
function kidText(k){return k.pose=='tunnel'&&!k.tcrawl?'トンネルをぬけて にっこり':k.cry?'えーん、泣いちゃった':k.path.length&&k.rest>0?'ちょこんと座ってひと休み':k.st=='in'&&k.path.length&&k.pose=='go'&&!k.item&&k.goal!='run'?(k.cr?'ハイハイで移動中':k.ren?'よちよち歩いて移動中':'とことこ移動中'):k.txt||'きょろきょろ'}
function renText(){const k=kids[0],m=tod(T);if(day.closed)return[day.closed,'おうちでのんびり'];if(k.st=='visit'){const v=visits.find(v=>v.k==k);return v&&v.type=='in'?['登園中。だっこで先生にタッチ',(k.par.papa?'パパ':'ママ')+'とベビーカーで来た']:['おむかえが来た！',famName(k.par2)+'とベビーカーで帰る']}
 if(k.st=='away')return m<k.arr?['まだおうち',`${hm(k.arr)}に登園予定`]:['もう帰ったよ','きょうもよくあそんだ'];if(k.st=='out')return[wk?.st=='back'||wk?.st=='in'?'おさんぽから ただいま':'おさんぽに出発',k.txt];if(k.st=='walk')return['みんなとおさんぽ中',mob?'上の画面で見られる':small()?'下の画面で見られる':'左上の画面で見られる'];const r=k.x>=8?'うさぎ組':k.y<7?'ひよこ組':'りす組';return[k.cry?'えーん、泣いちゃった':k.path.length&&k.rest>0?'ちょこんと座ってひと休み':k.pose=='go'&&!k.item?(k.cr?'ハイハイで移動中':'よちよち歩いて移動中'):k.txt||'きょろきょろ',r+'のおへや']}
// 手に持っている間は、床のほうは描かない（2つに見えるのを防ぐ）
const inHand=i=>i.kids.some(k=>k.item===i&&!k.path.length&&['sit','stand','cheer'].includes(k.pose)&&!!playProp(k));
// 動く差し入れ：でんしゃと車は行ったり来たり、ふうせんは浮かぶ、あひるはゆらゆら、たいこははねる
function giftMove(i){if(i.art=='oball'){oballDraw(i);return true}const a=i.art,c=pix(ART[a]),t=mt;
 if(a=='mokuba'||a=='kart'){const k=i.kids.find(k=>k.item===i&&k.pose=='ride'&&!k.path.length),[x,y]=P(i.x,i.y),d=a=='kart'?i.dir||1:1;disc(G,i.x,i.y,a=='kart'?.5:.62,'#46234439');
  const art=()=>{G.save();G.translate(x|0,y|0);G.scale(d,1);if(a=='mokuba'&&k)G.rotate(Math.round(Math.sin(t*3.2)*2)*.07);G.drawImage(c,-(c.width>>1),-c.height+1);if(a=='mokuba'&&k)rider(-5,-9);G.restore()};
  const rider=(u,v)=>{const l=look(k);put(human({...l.o,pose:'sit',f:0,back:0}),u,v,1)};
  if(a=='kart'&&k){G.save();G.translate(x|0,(y|0)-((t*9|0)%2));G.scale(d,1);rider(-2,-3);G.restore()}art();
  if(k){if(k.ren)renPos=[x,y-(a=='kart'?25:32)];hits.push({x:x-10,y:y-32,w:20,h:33,a:k})}return true}
 if(a=='cake'){const[x,y]=P(i.x,i.y),X=(x|0)-(c.width>>1),Y=(y|0)-c.height;disc(G,i.x,i.y,.45,'#46234439');G.drawImage(c,X,Y);for(let j=0;j<3;j++){const fx0=X+5+j*4,fl=(t*7+j|0)%2;if(i.out)R4('#d3d8e2',fx0+((t*4+j|0)%2),Y-3-((t*5+j*2|0)%5),1,2);else{R4('#f08c3a',fx0,Y-2-fl,1,3+fl);R4('#ffd23f',fx0,Y-1,1,1)}}return true}
 if(a=='densha'||a=='kuruma'){const w=a=='densha'?1.6:2.4,q=P(i.x+Math.sin(t*w)*.55,i.y),f=Math.cos(t*w)>0?1:-1;G.fillStyle='rgba(40,30,60,.16)';G.fillRect(q[0]-6|0,q[1]-1|0,12,2);G.save();G.translate(q[0]|0,(q[1]-c.height|0)-((t*8|0)%4==0?1:0));G.scale(f,1);G.drawImage(c,-(c.width>>1),0);G.restore();return true}
 if(a=='fusen'){const q=P(i.x,i.y),z=30+Math.sin(t*1.3)*3,dx=Math.sin(t*.9)*3;for(let j=0;j<20;j++){const u=j/20;R4('#fff',q[0]+dx*u*u,q[1]-z*u,1,2)}G.drawImage(c,q[0]+dx-(c.width>>1)|0,q[1]-z-c.height+1|0);return true}
 if(a=='ahiru'){const q=P(i.x,i.y);G.save();G.translate(q[0]|0,q[1]|0);G.rotate(Math.round(Math.sin(t*4))*.12);G.drawImage(c,-(c.width>>1),-c.height);G.restore();return true}
 if(a=='taiko'){const q=P(i.x,i.y);G.drawImage(c,q[0]-(c.width>>1)|0,q[1]-c.height-((t*5|0)%2)|0);if((t*2.5|0)%2)G.drawImage(pix(ART.note),q[0]+7|0,q[1]-20-((t*6|0)%4)|0);return true}
 return false}
const GIFT=[['oball','オーボール','オーボールに むちゅう'],['awa','しゃぼん玉','しゃぼん玉にむちゅう'],['banana','バナナ','バナナをもぐもぐ'],['tsumiki','つみき','つみきをつんでる'],['ehon','えほん','新しい絵本にむちゅう'],['kuma','くまさん','くまをぎゅーっ'],['rappa','ラッパ','ラッパをぷーぷー'],['milk','ミルク','ミルクをごくごく'],
 ['densha','でんしゃ','でんしゃにむちゅう'],['kuruma','くるま','くるまをおいかけてる'],['taiko','たいこ','たいこをどんどん'],['garagara','ガラガラ','ガラガラをふりふり'],['ahiru','あひる','あひるとおしゃべり'],['fusen','ふうせん','ふうせんに手をのばしてる'],
 ['onigiri','おにぎり','おにぎりをぱくっ'],['ichigo','いちご','いちごをぱくぱく'],['senbei','おせんべい','赤ちゃんせんべいをぽりぽり'],['shokupan','パン','パンをもぐもぐ'],['yogurt','ヨーグルト','ヨーグルトをあーん'],['ringo','りんご','りんごをしゃくしゃく'],
 ['mokuba','もくば','もくばに乗って ゆーらゆら'],['kart','足けりの車','足けりの車で おでかけ中'],['cake','ケーキ','ケーキのろうそくに にこにこ']];
// 最初の8個はだれでも使える。残りはスロットの景品（当てた物は save.closet.gifts に入る）
const PRIZE=GIFT.slice(8,20).map(q=>q[0]),SPECIAL=GIFT.slice(20).map(q=>q[0]);
const hasGift=a=>!PRIZE.includes(a)&&!SPECIAL.includes(a)||(wallet().gifts||[]).includes(a);
function winGift(pool){const w=wallet(),left=pool.filter(a=>!hasGift(a));if(!left.length)return null;const a=left[Math.random()*left.length|0];w.gifts=[...(w.gifts||[]),a];return GIFT.find(q=>q[0]==a)}
const FOOD=['banana','milk','onigiri','ichigo','senbei','shokupan','yogurt','ringo'];
let gmsg='押すと、れんくんだけに届く。オーボールは、投げる場所を選べる。';
// いま渡せない時の返事。何をしていて、いつなら渡せるかを言う。渡せる時は空
function whyNot(art){const m=tod(T),ph=wkOut()?'walk':phase(m),k=kids[0],ev=art=='oball'&&day.ev,ok=p=>p=='free'||p=='play'&&!ev;if(day.closed)return'きょうは園がおやすみ。また こんどね。';
 if(k.st!='in'&&ph!='walk'&&ph!='nap')return m<k.arr+2?`れんくんは まだおうち。${hm(k.arr)}ごろに来るよ。`:'れんくんは もう おうちに帰ったよ。また あしたね。';const up=day.napEnd+k.wake;if((ok(ph)||ph=='nap'&&m>up)&&k.pose!='sleep')return'';
 let x=Math.ceil(m);if(ph=='nap'&&m<=up)x=Math.ceil(up+.1);else while(x<1085&&!ok(phase(x)))x++;const when=x<1085?`おわったらね（${hm(x)}から）。`:'また あしたね。';
 return{meet:'いまは あさの会で おうた中だから、',play:`いまは ${day.ev?.n||day.play}の まっさいちゅうだから、`,lunch:'いまは 給食を もぐもぐ中だから、',nap:k.pose=='sleep'?'しーっ。いまは おひるね中だから、':'もうすぐ おひるねだから、',snack:'いまは おやつを もぐもぐ中だから、',walk:'いまは おさんぽ中だから、',end:'もうすぐ おむかえだから、',free:'まだ ねむねむだから、',closed:'園がしまってるから、'}[ph]+when}
function gift(q){const k=kids[0],no=hasGift(q[0])?whyNot(q[0]):SPECIAL.includes(q[0])?'スロットの大当たり（⭐か777）で もらえる。':'スロットの当たり（🍒か🍋）で もらえる。';
 if(no){gmsg=no;toast(no);snd('no')}else if(q[0]=='oball')return aimOn();else{const[x,y]=giftSpot(k);items=[];k.item=null;items.push({x,y,art:q[0],txt:q[2],t:mt+40,kids:[]});didAdd('g:'+q[0]);snd('gift');sparkles.push({at:performance.now(),pos:P(x,y,8),day:day.n});gmsg='れんくんに'+q[1]+'を届けた！'}uiKey='';ui(true)}
// ---- オーボール：投げる場所を自分で決める ----
let aiming=false,aimAt=null,aimFollow=0;
const aimBox=el('div',{id:'aim',hidden:true,style:'position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:5;background:#fff;border:2px solid #26304f;padding:8px 8px 8px 14px;gap:12px;align-items:center;width:max-content;max-width:94vw;font-size:15px;line-height:1.4'},el('span',{textContent:'投げたい場所の 床をタップ'}),el('button',{className:'bt',textContent:'やめる',style:'min-height:44px;padding:0 14px;flex:none',onclick:()=>aimOff()}));document.body.append(aimBox);
function aimOn(){aiming=true;aimAt=null;aimBox.hidden=false;aimBox.style.display='flex';$('toast').style.display='none';if(small()||mob){$('p').classList.add('shut');$('fold').textContent='▼'}if(follow){follow=false;aimFollow=-1}uiKey='';ui(true)}
function aimOff(){aiming=false;aimAt=null;aimBox.hidden=true;aimBox.style.display='none';if(aimFollow<0){follow=true;aimFollow=0;uiKey=''}}
const floorAt=(X,Y)=>[(X/16+Y/8)/2,(Y/8-X/16)/2],inPool=(a,b)=>a>4.9&&a<7.6&&b>2.9&&b<5.6;
function throwTap(X,Y){const[a,b]=floorAt(X,Y);if(a>8.2&&b<7&&a<18&&b>0)return toast('お庭には行けないから、お部屋の中に 投げてね');if(a<0||b<0||a>18||b>14)return toast('お部屋の 床をタップしてね');
 const no=whyNot('oball');aimFollow=aimFollow<0?mt+2.4:0;aiming=false;aimAt=null;aimBox.hidden=true;aimBox.style.display='none';if(no){gmsg=no;toast(no);uiKey='';ui(true);return}
 const x=Math.max(.3,Math.min(17.7,a)),y=Math.max(.3,Math.min(13.3,b)),room=roomOf(cell(x),cell(y)),ok=free(cell(x),cell(y))&&!inPool(x,y),to=ok?[x,y]:spotNear(x,y,room=='Y'?'C':room,(p,q)=>inPool(p,q)?30:0)||[x,y],k=kids[0];
 k.item=null;items=[{art:'oball',txt:'オーボールに むちゅう',x,y,x0:x,y0:y,x1:to[0],y1:to[1],at:mt,wait:mt+1.9,t:mt+160,kids:[],z:0,r:0}];didAdd('g:oball');snd('throw');gmsg='オーボールを ぽーん！';toast('ぽーん！');uiKey='';ui(true)}
function toggle(n,v,f){return el('button',{className:'tg',role:'switch','aria-checked':String(v),onclick:()=>{f(!v);uiKey='';ui(true)}},n,el('i'))}
const icon=(k,s=2)=>{const c=k=='oball'?oballArt(0):RDRAW[k]?.(null)?.c||pix(ART[k]);const z=Math.min(s,34/c.width,30/c.height);return cv(c,c.width*z,c.height*z)};
const yo=el('div',{id:'yo',style:'position:fixed;inset:0;background:#141a33;opacity:0;pointer-events:none;transition:opacity 2.5s;z-index:2'});document.body.append(yo);
function nightFade(v){const o=v?'1':'0';yo.style.transitionDuration=fast?'.8s':'2.5s';if(yo.style.opacity!=o)yo.style.opacity=o}
function goTime(t){nightFade(false);T=closed(t)?gameMorning(dnum(t)):t;snap();gdSave();uiKey='';ui(true)}
function ui(force){evNotice();const m=tod(T),d=D(T);$('date').textContent=`${d.getUTCMonth()+1}月${d.getUTCDate()}日(${'日月火水木金土'[d.getUTCDay()]})`;{const s=sceneName(),h=hm(Math.floor(m/10)*10),w=wxName(wxNow());$('scn').textContent=s;$('tm').textContent=h;$('wx').textContent=w;$('clk').setAttribute('aria-label',`${s}　${h}　${w}`)}
 TABS.forEach(([k])=>$('tab-'+k).setAttribute('aria-selected',String(k==tab&&!(mob&&$('p').classList.contains('shut')))));const rt=renText(),dl=diary(m);
 const key=[tab,day.n,tab=='ren'?dl.length+rt[0]+rt[1]+follow+tagOn+renEye(kids[0]):tab=='gift'?gmsg+(wallet().gifts||[]).length:tab=='zukan'?Object.keys(save.found).length+rareNow().length+'t'+takaSum():tab=='news'?moriGot():'x'+fast].join('|');
 if(key==uiKey||(!force&&document.activeElement?.id=='ci'))return;uiKey=key;const B=$('bd'),st=B.scrollTop;const A=document.activeElement?.id;B.replaceChildren();
 if(tab=='ren'){const k=kids[0];B.append(el('div',{id:'now'},cv(human({...k.o,eye:renEye(k),pose:'stand'}),64,83,7,15,27,37),el('div',{},el('b',{textContent:rt[0]}),el('small',{textContent:rt[1]}))),
   toggle('れんカメラ（追いかける）',follow,v=>{follow=v}),toggle('「れん」の名札',tagOn,v=>{tagOn=v}));
  B.append(el('h2',{textContent:'きょうのれん'}));const ol=el('ol');[...dl].reverse().forEach(l=>ol.append(el('li',{},el('span',{textContent:hm(l[0])}),l[1])));B.append(dl.length?ol:el('p',{className:'mu',textContent:day.closed?'きょうは園がおやすみ。':'まだ登園まえ。'}));}
 if(tab=='gift'){const list=f=>{const g=el('div',{className:'g g4'});GIFT.filter(f).forEach(q=>{const on=hasGift(q[0]);g.append(el('button',{id:'g-'+q[0],className:on?'':'un',onclick:()=>gift(q)},icon(q[0],3),on?q[1]:'？？？'))});return g},sp=q=>SPECIAL.includes(q[0]),fd=q=>FOOD.includes(q[0]);B.append(el('p',{id:'msg',role:'status',textContent:gmsg}),el('h2',{textContent:'おもちゃを届ける'}),list(q=>!sp(q)&&!fd(q)),el('h2',{textContent:'おやつを届ける'}),list(fd),el('h2',{textContent:'とくべつ'}),list(sp),el('p',{className:'mu',textContent:`？？？は、おそとスロットの景品。いま ${(wallet().gifts||[]).length}/${PRIZE.length+SPECIAL.length} 個`}),el('button',{className:'bt',textContent:'スロットをまわす',onclick:()=>openShop('spin')}),el('p',{className:'mu',textContent:'子どもや先生を直接タップしても反応する。'}))}
 if(tab=='zukan'){const n=RARE.filter(r=>save.found[r[0]]).length;B.append(el('h2',{textContent:`見つけた ${n}/${RARE.length}`}),el('p',{className:'mu',style:'margin:0 0 8px',textContent:'園のまわりに出てくる。見つけたらタップ。はじめて見つけると100円もらえる。'}));const g=el('div',{className:'g g4'});RARE.forEach(r=>{const f=save.found[r[0]];g.append(el('button',{id:'z-'+r[0],className:f?'':'un',onclick:()=>{$('hint').textContent=f?`${r[1]}　${f}に発見`:`ヒント：${r[2]}`}},icon(r[0]),f?r[1]:'？'))});B.append(g,el('p',{id:'hint',role:'status',style:'min-height:24px;margin:8px 0 0',textContent:rareNow().length?'…いま、だれか来てるみたい。':'「？」を押すとヒントが出る。'}));
  const ci=el('input',{id:'ci',maxLength:40,placeholder:'番号','aria-label':'セーブ番号を入れる',autocomplete:'off',style:'width:100%;min-height:44px;border:2px solid #26304f;padding:4px 8px;font-size:16px;text-transform:uppercase'});
  takaPanel(B);
  B.append(el('h2',{textContent:'セーブ'}),el('p',{className:'mu',style:'margin:0 0 6px',textContent:'図鑑は自動で保存される。機種変や、もし消えたときは、この番号を入れると元にもどる。服とコインは「着せ替え」の「保存」から。'}),el('div',{id:'code',style:'font-size:18px;letter-spacing:.06em;text-align:center;background:#d9effb;padding:6px;margin-bottom:8px;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text',textContent:saveCode()}),el('div',{style:'display:grid;grid-template-columns:1fr 96px;gap:6px'},ci,el('button',{id:'cb',className:'bt',textContent:'もどす',onclick:()=>{if(loadCode(ci.value)){uiKey='';ui(true);toast('図鑑をもどした！')}else toast('番号がちがうみたい')}})))}
 if(tab=='time'){const sp=el('div',{style:'display:grid;grid-template-columns:1fr 1fr;gap:6px'});[[false,'ふつう'],[true,'はやおくり']].forEach(([v,n])=>sp.append(el('button',{id:v?'sfast':'snorm',className:'bt'+(fast==v?' on':''),'aria-pressed':String(fast==v),textContent:n,onclick:()=>{fast=v;uiKey='';ui(true)}})));
  const j=el('div',{className:'g g4'});[['登園',538],['給食',700],['おひるね',day.nap+15],['おむかえ',1077]].forEach(q=>j.append(el('button',{textContent:q[0],id:'j'+q[1],onclick:()=>goTime(day.n*DAY+q[1]*MIN)})));if(day.ev)j.append(el('button',{textContent:'行事',id:'jev',onclick:()=>goTime(day.n*DAY+605*MIN)}));if(day.walk&&!day.closed)j.append(el('button',{textContent:'おさんぽ',id:'jw',onclick:()=>goTime(day.n*DAY+(day.walk+1)*MIN)}));
  const mo=el('div',{className:'g g6'});for(let i=1;i<=12;i++)mo.append(el('button',{id:'m'+i,textContent:i+'月','aria-pressed':String(i==day.m),onclick:()=>{const y=D(T).getUTCFullYear();let t=Date.UTC(y,i-1,{12:22,1:12,2:2}[i]||14);while(closed(t))t+=DAY;goTime(t+tod(T)*MIN)}}));
  B.append(el('h2',{textContent:'はやさ'}),sp,el('h2',{textContent:'見たいところへ'}),j,el('h2',{textContent:'季節（月）'}),mo,el('p',{className:'mu',textContent:'とじても、つぎは この日の つづきから。季節は 毎年 ぐるぐる めぐる。'}))}
 if(tab=='news'){if(!day.closed){const s=el('div',{id:'sn'});sens.forEach((t,i)=>s.append(el('div',{},cv(human({...t.o,pose:'stand'}),60,87,6,7,28,45),['ひよこ','りす','うさぎ','うさぎ'][i])));B.append(el('h2',{textContent:'きょうの先生'}),s)}
  const q=[['天気',day.typhoon?'1日中 たいふう':`午前 ${WXN[day.w.am]}、午後 ${WXN[day.w.pm]}`],...(day.closed?[['園',day.closed]]:[['おさんぽ',day.walk?`${hm(day.walk)}〜${hm(day.walkEnd)}`:day.ev?'行事のため お休み':day.w.am=='sunny'?'きょうは お部屋あそびの日':'お部屋あそびに変更'],...(day.walk?[]:[[day.ev?'行事':'あそび',day.play+(day.ev?'　10:00〜':'')]]),['給食',day.menu],['おひるね',`${hm(day.nap)}〜${hm(day.napEnd)}`],['おやつ',`${hm(day.snack)}　${day.snackN}`]]),['外の動物',`${moriGot()}/${moriMax()}匹と なかよし。はじめて押すと${MORIYEN}円`]];if(tyOn())tyNews(q);const dd=el('dl');q.forEach(r=>dd.append(el('dt',{textContent:r[0]}),el('dd',{textContent:r[1]})));B.append(dd,evCal())}
 if(tab=='howto')howtoPanel(B);
 B.scrollTop=st;if(A&&$(A))$(A).focus({preventScroll:true})}
// 1年の行事。押すとその日の10時へ
function evCal(){const y=D(T).getUTCFullYear(),g=el('div',{className:'g g3'});for(let i=1;i<=12;i++){const a=evDate(y,i);g.append(el('button',{id:'ev'+i,'aria-pressed':String(!!day.ev&&day.m==i),onclick:()=>goTime(Date.UTC(y,i-1,a)+605*MIN)},el('small',{style:'display:block',textContent:i+'/'+a}),EVENTS[i].s))}
 return el('div',{},el('h2',{textContent:'1年の行事'}),g,el('p',{className:'mu',textContent:'押すと、その日の行事を見に行ける。そのあとは、その日から つづく。'}))}
const modeName=v=>v?'携帯版モード中':'PCモード中';
function setMob(v,boot){mob=v;document.body.classList.toggle('mob',v);const b=$('mb');b.setAttribute('aria-pressed',String(v));b.setAttribute('aria-label',`いま ${modeName(v)}（押すと${v?'PCモード':'携帯版モード'}に切りかわる）`);b.title=b.getAttribute('aria-label');b.dataset.m=v?'携帯版':'PC';$('p').classList.toggle('shut',v||innerWidth<=760);$('fold').textContent=$('p').classList.contains('shut')?'▼':'▲';home();follow=v||innerWidth<=760;uiKey='';if(!boot){try{localStorage.setItem('ren-v2-hoiku-view',v?'1':'0')}catch(e){}ui(true);toast('いま '+modeName(v))}}
$('evn').onclick=()=>{$('p').classList.remove('shut');$('fold').textContent='▲';tab='news';uiKey='';ui(true);$('bd').scrollTop=9999};
$('mb').onclick=()=>setMob(!mob);
// 前・次の開園日へ
const stepDay=s=>{let n=day.n+s;while(closed(n*DAY))n+=s;goTime(n*DAY+tod(T)*MIN)};$('dp').onclick=()=>stepDay(-1);$('dn').onclick=()=>stepDay(1);
$('fold').onclick=()=>{const s=$('p').classList.toggle('shut');$('fold').textContent=s?'▼':'▲'};$('wf').onclick=()=>{const s=$('w').classList.toggle('shut');$('wf').textContent=s?'＋':'－'};
let tt;function toast(s){$('toast').textContent=s;$('toast').style.display='block';clearTimeout(tt);tt=setTimeout(()=>$('toast').style.display='none',2600)}
// ---- pointer ----
const pts=new Map();let moved=0,pinch=0;const zoom=k=>{const d=devicePixelRatio||1;S=Math.max(1,Math.min(Math.round(8*d),S+k))};
V.onpointerdown=e=>{V.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1)moved=0;pinch=0};
V.onpointermove=e=>{const p=pts.get(e.pointerId);if(aiming&&e.pointerType=='mouse'){const d=devicePixelRatio||1;aimAt=floorAt(e.clientX*d/S-view.ox,e.clientY*d/S-view.oy)}if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1],d=devicePixelRatio||1;moved+=Math.abs(dx)+Math.abs(dy);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){const[a,b]=[...pts.values()],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!pinch)pinch=l;else if(l>pinch*1.18){zoom(1);pinch=l}else if(l<pinch/1.18){zoom(-1);pinch=l}return}if(moved>6){if(follow){follow=false;uiKey=''}cx-=dx*d/S;cy-=dy*d/S}};
const up=e=>{if(pts.size==1&&moved<=6&&e.type=='pointerup'){const d=devicePixelRatio||1,x=e.clientX*d/S-view.ox,y=e.clientY*d/S-view.oy;const hs=hits.filter(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h&&!(h.tree&&!FTREES.includes(h.tree)&&inBuild(x,y))),h=hs.find(h=>h.rare||h.mori)||[...hs].reverse().find(h=>h.a?.pose=='sleep')||hs[hs.length-1];
  if(aiming)throwTap(x,y);else if(dreamHit(x,y))dreamOpen(dream.k);else if(h?.taka){snd('coin');takaSay()}else if(h?.str){snd('buggy');strDo(h.str)}else if(h?.tree||h?.tap)tapDo(h);else if(h?.mori)moriCatch(h.mori);else if(h?.ev&&day.ev){snd('sen');toast(day.ev.vt)}else if(h?.slot){snd('tab');openShop('spin')}else if(h?.tunnel){snd('tunnel');if(tunKid())toast('なかを ハイハイで進んでるよ…');else{tunT=mt+1.4;toast('トンネルが ゆらゆらっ！')}}else if(h?.house){snd('house');if(houseKid())toast('だれか かくれてるよ…');else bearT=mt+1.6}else if(h?.rare&&catchVisit(h)){const r=RARE.find(r=>r[0]==h.rare);didAdd('r:'+h.rare);if(!save.found[h.rare]){const q=D(T);save.found[h.rare]=`${q.getUTCMonth()+1}月${q.getUTCDate()}日`;wallet().coins+=100;keep();snd('found');toast(`${r[1]}を発見！　＋100円　図鑑 ${Object.keys(save.found).length}/${RARE.length}`)}else{keep();snd('again');toast(r[1]+'、また会えた')}}
  else if(h?.a){const a=h.a;if(a.kind=='kid'){if(a.pose=='sleep'){if(a.ren&&neo)neoAsk();else dreamOpen(a)}else{snd(a.ren?'ren':'kid');sayFx(a,['heart','note','bang'][Math.random()*3|0]);toast(a.ren?`れん：${['きゃっきゃっ','あう？','だー！','にぱっ'][Math.random()*4|0]}（${kidText(a)}）`:{A:'ひよこ組',B:'りす組',C:'うさぎ組'}[a.room]+'の子：'+kidText(a))}}else if(a.kind=='sen'){snd('sen');sayFx(a,'heart');toast('先生：'+(a.txt||'こんにちは'))}}}pts.delete(e.pointerId)};V.onpointerup=up;V.onpointercancel=up;
V.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1:-1)};V.onkeydown=e=>{const k={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];if(k){follow=false;cx+=k[0];cy+=k[1];e.preventDefault()}};
$('zi').onclick=()=>zoom(1);$('zo').onclick=()=>zoom(-1);$('zh').onclick=()=>{follow=false;uiKey='';home();if(small())S=Math.max(1,Math.floor(innerWidth*devicePixelRatio/540))};
// ---- run ----
let lt=0;function frame(t){requestAnimationFrame(frame);const dt=Math.min((t-lt)/1000,2);if(t-lt<30)return;lt=t;
 for(let i=fast?3:1;i--;){gameStep(dt);tick(dt)}sndTick();draw();drawWalk();if((uiT+=dt)>.25){uiT=0;ui()}}
function start(s){size();setMob(mob,true);if(s?.tab)tab=s.tab;T=s&&s.live===false&&s.game!==false&&!(s.speed>1)&&Number.isFinite(s.T)?s.T:gdBack();live=false;speed=1;game=true;if(closed(T))T=gameMorning(dnum(T));snap();gdSave();ui(true);requestAnimationFrame(frame)}
window.claude?.hot?.snapshot?.(()=>({tab,live,T,speed,game}));window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
document.fonts?.load('14px DotGothic16','れん').catch(()=>{});
(async()=>{const db=await window.claude?.use?.('db');if(!db)return;
 try{const s=await db.doc('save/v2').get();if(s.exists){const v=s.data();const a=save.found,b=v.found&&typeof v.found=='object'?v.found:{};save={...save,caught:[...new Set([...(v.caught||[]),...(save.caught||[])])].slice(-256),eye:0,found:{...a,...b}}}if(!s.metadata?.fromCache)dbh=db;uiKey=''}catch(e){}})();
