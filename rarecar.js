// ---- 図鑑の のりもの：道路の車は traffic() の車と同じ箱の組み立て、空ののりものは丸みのある陰影で描く ----
// RDRAW の決まり：{c:絵, ax,ay:車は地面の中心・空は絵の中心}。コマ数は決まっていて、絵は一度だけ作って使い回す
const RCC=new Map(),rcCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// まわりの空きを切り落とす
function rcTrim(c,ox,oy){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let a=w,b=h,p=0,q=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){a=Math.min(a,x);p=Math.max(p,x);b=Math.min(b,y);q=Math.max(q,y)}
 const o=rcCv(p-a+1,q-b+1);o.getContext('2d').drawImage(c,-a,-b);return{c:o,ax:ox-a,ay:oy-b}}
function rcLine(c){const o=rcCv(c.width+2,c.height+2),g=o.getContext('2d'),s=rcCv(c.width,c.height),e=s.getContext('2d');e.drawImage(c,0,0);e.globalCompositeOperation='source-in';e.fillStyle=OUT;e.fillRect(0,0,c.width,c.height);for(const[x,y]of[[0,1],[2,1],[1,0],[1,2]])g.drawImage(s,x,y);g.drawImage(c,1,1);return o}
// ---- 道路 ----
const RW=1.35,GLS='#6fb9e6';
// 車1台ぶんの道具。u＝後ろからの長さ、z＝高さ。d>0 は手前(左下)向き、d<0 は奥(右上)向き
function rcKit(g,E,d){const at=(u,l=0)=>d>0?u:E-u-l,parts=[];
 const side=(u,l,z0,z1,c,x=RW)=>{const a=at(u,l);wallX(g,x,a,a+l,z0,z1,c)},end=(x0,x1,z0,z1,c,y=E)=>wallY(g,y,x0,x1,z0,z1,c);
 // 横や前にはる絵。いつも正しい向きで読める
 const pat=(s,q)=>s.split('/').forEach((r,j)=>[...r].forEach((k,i)=>k!='.'&&q(i,j,r.length,PAL2[k]||k)));
 const PAL2={w:'#ffffff',r:'#e0353c',y:'#ffd23f',b:'#2f66c4',g:'#4fae5a',o:'#f08c3a',v:'#a0528f',n:'#7a4a2c',K:'#2b2f40',p:'#ff9ec0',e:'#c3c8d4'};
 const sign=(s,u,z,x=RW)=>pat(s,(i,j,n,c)=>{const p=P(x,at(u)+(n/2-i)/16,z-j);g.fillStyle=c;g.fillRect(Math.round(p[0]),Math.round(p[1]),1,1)});
 const esign=(s,x,z,y=E)=>pat(s,(i,j,n,c)=>{const p=P(x+(i-n/2)/16,y,z-j);g.fillStyle=c;g.fillRect(Math.round(p[0]),Math.round(p[1]),1,1)});
 const add=(u,l,f)=>parts.push([at(u,l),f]),B=(u,l,z,h,c,x=0,w=RW,cl,cr)=>box(g,x,at(u,l),z,w,l,h,c,cl,cr);
 const run=()=>parts.sort((a,b)=>a[0]-b[0]).forEach(p=>p[1]());
 const base=(h,c,o={})=>{flat(g,-.05,-.05,RW+.25,E+.15,'rgba(30,25,50,.28)');B(0,E,3,h,c);side(0,E,3,5,o.low||mix(c,.5));end(0,RW,3,5,o.low||mix(c,.6))};
 const wheels=(us,r=6)=>{for(const u of us){const l=r/13;side(u,l,1,r-1,OUT);side(u+l*.15,l*.7,0,r,OUT);side(u+l*.3,l*.4,r/2-1,r/2+1,'#b9bdc8')}};
 // 見える側の灯り：手前向きは黄色いライト、奥向きは赤い尾灯。まん中はナンバー
 const lamps=(z=6,no)=>{for(const x of[.07,RW-.33])end(x,x+.26,z,z+3,d>0?'#fff3a8':'#ff4a3d');if(!no)end(RW/2-.2,RW/2+.2,z-2,z,'#fff')};
 // 運転席の窓：横と、前（奥向きなら後ろ）
 const cab=(u,l,z,h,c,o={})=>{B(u,l,z,h,c,.05,RW-.1);const X=RW-.05;side(u+.12,l-.24,z+(o.z||2),z+h-2,GLS,X);side(u+.12,l-.24,z+h-3,z+h-2,'#a9dcf5',X);if(l>1)side(u+l/2-.05,.1,z+(o.z||2),z+h-2,mix(c,.72),X);
  if(!o.noend||d>0){const y=at(u,l)+l;end(.18,RW-.18,z+(o.z||2),z+h-2,GLS,y);end(.18,RW-.18,z+h-3,z+h-2,'#a9dcf5',y)}};
 // 回る赤い灯り：左右が交互に光る
 const siren=(u,z,f)=>{B(u,.24,z,1,'#c3c8d4',.2,RW-.4);[[.22,.4],[RW-.62,.4]].forEach(([x,w],i)=>B(u+.02,.2,z+1,4,i==f%2?'#ff6a5c':'#b3262d',x,w,i==f%2?'#ff3b30':'#8a1f28',i==f%2?'#e0281f':'#6f1a24'));
  const p=P(f%2?RW-.42:.42,at(u,.24)+.12,z+8);g.fillStyle='#ffd9c9';g.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,3,2);g.fillStyle='#ff8a75';for(const[x,y]of[[-5,0],[5,0],[-3,-4],[3,-4],[0,-5]])g.fillRect(Math.round(p[0])+x,Math.round(p[1])+y,1,1)};
 return{g,E,d,at,side,end,sign,esign,add,B,run,base,wheels,lamps,cab,siren}}
const RCAR={
 patocar:{E:2.8,n:2,f(q,f){q.base(7,'#ffffff',{low:'#23263a'});q.side(0,q.E,5,8,'#23263a');q.end(0,RW,5,7,'#23263a');q.wheels([.3,2.05]);q.lamps(7);q.B(.5,1.6,10,1,'#fff',.05,RW-.1);q.cab(.5,1.55,10,8,'#ffffff');q.sign('..y../yyyyy/.yyy./y...y',1.35,9);if(q.d>0)q.esign('..y../yyyyy/.yyy.',RW/2,9);q.siren(1.2,18,f)}},
 kyukyu:{E:3.3,n:2,f(q,f){const C='#ffffff';q.base(8,C);q.wheels([.4,2.4]);
  q.add(2.5,.5,()=>q.cab(2.2,.85,11,9,C));q.add(.05,2.15,()=>{q.B(.05,2.2,11,14,C,.03,RW-.06);q.side(1.3,.75,15,21,GLS,RW-.03);q.sign('..rr../..rr../rrrrrr/rrrrrr/..rr../..rr..',.62,23,RW-.03);
   if(q.d<0){const y=q.at(.05,2.2)+2.2;q.end(.18,.62,15,21,GLS,y);q.end(.72,1.16,15,21,GLS,y)}});q.run();
  q.side(0,q.E,8,11,'#e0353c');q.end(0,RW,8,11,'#e0353c');q.lamps(5);
  if(q.d<0){q.siren(2.75,20,f);q.B(.05,2.2,24,1,C,.03,RW-.06)}else{q.siren(1.9,25,f)}}},
 gomi:{E:3.7,n:2,f(q,f){const C='#5cb84f';q.base(5,'#4a5168');q.wheels([.45,2.75],7);
  q.add(2.75,.95,()=>{q.B(2.75,.95,5,5,'#f7f5ee');q.cab(2.78,.88,10,13,'#f7f5ee',{z:3});q.side(2.75,.95,7,9,C)});
  q.add(.55,2.1,()=>{q.B(.5,2.15,8,18,C);q.side(.62,1.9,10,12,'#d9f2c4');for(const u of[.62,1.08,2.1])q.side(u,.06,12,24,mix(C,.56));q.sign('...www.../..w...w../.w.....w./ww..w..ww/.w..w..w./...www.../w...w...w/ww.....ww/.wwwwwww.',1.6,23)});
  q.add(0,.5,()=>{q.B(0,.52,6,15,mix(C,.86));q.side(.05,.42,8,18,mix(C,.55));if(q.d<0){q.end(.12,RW-.12,8,18,'#2b2f40');q.end(.18,RW-.18,f?14:11,f?16:13,'#aeb4c4');q.esign('..ww../.wwww./eewwww/eeewww/.eeee.',.5,13);for(let i=0;i<6;i++)q.end(.06+i*.21,.16+i*.21,6,8,i%2?'#2b2f40':'#ffd23f')}});q.run();
  if(q.d>0)q.lamps(6);else{q.end(.07,.2,18,20,'#ff4a3d');q.end(RW-.2,RW-.07,18,20,'#ff4a3d')}
  {const p=P(.2,q.at(2.95),23);q.g.fillStyle=f?'#ffd23f':'#f08c3a';q.g.fillRect(Math.round(p[0]),Math.round(p[1])-3,5,3)}}},
 yubin:{E:2.6,n:1,f(q){const C='#e0302f';q.base(7,C);q.wheels([.3,1.85]);q.lamps(6,1);q.B(.05,2.05,10,12,C,.05,RW-.1);const X=RW-.05;q.side(1.4,.55,13,20,GLS,X);q.side(1.4,.55,19,20,'#a9dcf5',X);q.side(.05,2.05,10,11,'#fff',X);
  q.sign('wwwwwwwww/wwwwwwwww/........./wwwwwwwww/wwwwwwwww/...www.../...www.../...www.../...www...',.72,22,X);const y=q.at(.05,2.05)+2.05;q.end(.18,RW-.18,14,20,GLS,y);q.end(.18,RW-.18,19,20,'#a9dcf5',y);q.esign('wwwww/...../wwwww/..w../..w..',RW/2+.03,9)}},
 ice:{E:3.1,n:4,f(q,f){const C='#ff9ec0',W='#fff6e6';q.base(8,C);q.wheels([.4,2.25]);q.lamps(6);
  q.add(2.2,.75,()=>q.cab(2.15,.7,11,9,W));q.add(.05,2.1,()=>{q.B(.05,2.12,11,13,W,.03,RW-.06);const X=RW-.03;q.side(.3,1.5,14,21,'#5b4a5e',X);q.sign('.pp...yy...ww./pppp.yyyy.wwww/pppp.yyyy.wwww/.oo...oo...oo./.oo...oo...oo.',1.05,19,X);
   if(q.d<0){const y=q.at(.05,2.12)+2.12;q.esign('.pp./pppp/pppp/oooo/.oo./.oo.',RW/2,21,y)}
   // しましまの日よけと、下のカウンター
   for(let i=0;i<8;i++){const a=q.at(.22,1.68)+i*.21;poly(q.g,[P(X,a,23),P(X,a+.21,23),P(X+.42,a+.21,19),P(X+.42,a,19)],i%2?'#ffffff':'#ff6f9c');wallX(q.g,X+.42,a,a+.21,17,19,i%2?'#e9dfe6':'#d9507f')}
   box(q.g,X,q.at(.25,1.6),12,.16,1.6,2,'#ffffff')});q.run();
  // 屋根の大きなソフトクリーム
  const p=P(.67,q.at(1.05),25),x=Math.round(p[0])+[0,1,0,-1][f],y=Math.round(p[1]),R=(c,a,b,w,h)=>{q.g.fillStyle=c;q.g.fillRect(x+a,y+b,w,h)};
  [[2,'#c98440'],[4,'#d89a50'],[4,'#d89a50'],[6,'#e6b06a'],[6,'#d89a50'],[8,'#e6b06a'],[8,'#e6b06a']].forEach(([w,c],i)=>{R(c,-w/2,-i,w,1);R('#b87434',w/2-1,-i,1,1)});
  [[12,'#e9d3dc'],[12,'#fff'],[10,'#fff'],[8,'#e9d3dc'],[10,'#fff'],[8,'#fff'],[6,'#e9d3dc'],[6,'#fff'],[4,'#fff'],[2,'#fff']].forEach(([w,c],i)=>{R(c,-w/2,-7-i,w,1);R('#d9b9c8',w/2-2,-7-i,2,1)});R('#e0353c',-1,-19,3,3);R('#ff9a8f',-1,-19,1,1)}},
 shovel:{E:4.1,n:8,f(q,f){const g=q.g,C='#ffc21f',D='#2f3444',a=Math.sin(f/8*6.283);flat(g,-.05,q.at(.2,2.4)-.05,RW+.25,2.55,'rgba(30,25,50,.28)');
  const track=x=>{q.B(.3,2.2,1,6,'#4a5168',x,.42,'#363c4e',D);q.B(.18,2.44,2,4,'#4a5168',x,.42,'#363c4e',D);const X=x+.42;for(let i=0;i<4;i++)q.side(.42+i*.53,.28,2,5,'#7a8194',X);for(let i=0;i<12;i++){q.side(.24+i*.2,.07,6,7,'#6a7186',X);q.side(.24+i*.2,.07,1,2,'#6a7186',X)}};
  track(-.02);track(.95);q.B(.75,1.3,6,3,'#5b6478',.3,.75);
  // うでは (前後u, 高さz) の折れ線。板の厚みは2枚重ねで出す
  const bar=(A,Z,w0,w1,c)=>{const y=u=>q.at(u),l=Math.hypot((Z[0]-A[0])*16,Z[1]-A[1]),nu=-(Z[1]-A[1])/l/16,nz=(Z[0]-A[0])*16/l,pt=(x,p,w,s)=>P(x,y(p[0]+nu*w*s),p[1]+nz*w*s);
   for(const[x,k]of[[.42,.8],[.48,.8],[.54,.8],[.6,1]])poly(g,[pt(x,A,w0,1),pt(x,Z,w1,1),pt(x,Z,w1,-1),pt(x,A,w0,-1)],mix(c,k));
   poly(g,[pt(.6,A,w0,1),pt(.6,Z,w1,1),pt(.6,Z,w1,.4),pt(.6,A,w0,.4)],'#ffe07a')};
  const arm=()=>{const S=[1.95,15],K=[2.95,37+a*2],T=[3.72,19+a*3];bar(S,K,4,3,C);bar([2.2,15],[2.62,28+a*1.5],1,1,'#aeb4c4');bar(K,T,3,2,C);
   const y=u=>q.at(u),t=T[1];for(const[x,c]of[[.3,'#4a5168'],[.42,'#4a5168'],[.56,'#4a5168'],[.72,'#737b90']])poly(g,[P(x,y(T[0]+.12),t+2),P(x,y(T[0]+.26),t-9),P(x,y(T[0]-.2),t-13),P(x,y(T[0]-.5),t-8),P(x,y(T[0]-.3),t-3)],c);
   for(const x of[.3,.5,.7])poly(g,[P(x,y(T[0]+.26),t-9),P(x+.1,y(T[0]+.26),t-9),P(x+.05,y(T[0]+.36),t-13)],'#d9dde6')};
  const house=()=>{q.add(.1,.6,()=>{q.B(.1,.62,9,11,'#4a5168',.02,RW-.04);q.side(.2,.42,12,17,'#363c4e',RW-.02);for(let i=0;i<3;i++)q.side(.24,.34,13+i*2,14+i*2,'#737b90',RW-.02)});
   q.add(.72,1.2,()=>{q.B(.72,1.25,9,8,C,.02,RW-.04);q.side(.72,1.25,9,11,D,RW-.02);q.B(1.02,.95,17,14,C,.66,.66);const X=1.32;q.side(1.12,.75,18,29,GLS,X);q.side(1.12,.75,27,29,'#a9dcf5',X);q.side(1.45,.07,18,29,mix(C,.72),X);const y=q.at(1.02,.95)+.95;q.end(.74,1.24,18,29,GLS,y);q.end(.74,1.24,27,29,'#a9dcf5',y)});q.run();
   const p=P(.3,q.at(.35),20);g.fillStyle='#5b6478';g.fillRect(Math.round(p[0]),Math.round(p[1])-6,3,6)};
  if(q.d>0){house();arm()}else{arm();house()}
  {const p=P(.95,q.at(1.4),31);g.fillStyle=f%4<2?'#ffb347':'#e0702a';g.fillRect(Math.round(p[0])-1,Math.round(p[1])-3,4,3)}}},
 toshokan:{E:4.3,n:1,f(q){const C='#3f7fd8';q.base(7,C);q.wheels([.6,3.25],7);q.lamps(6);
  q.add(3.35,.9,()=>q.cab(3.35,.9,10,15,'#fff6e6',{z:4,noend:1}));q.add(.04,3.3,()=>{q.B(.04,3.32,10,19,C,.02,RW-.04);const X=RW-.02;
   // 開いた横のとびら：木の本だなに、本の背がならぶ
   q.side(.3,2.75,10,26,'#c98f55',X);for(const[z,s]of[[11,3],[19,8]]){q.side(.38,2.59,z,z+6,'#5f4230',X);for(let i=0,u=.4;u<2.85;i++){const w=[.13,.19,.13,.13,.19][(i+s)%5],h=[6,5,6,4,5,6,5][(i*3+s)%7];if((i+s)%9!=8)q.side(u,w-.02,z,z+h,['#e5484d','#ffd23f','#5cb84f','#ffffff','#f58a35','#8f6fd6','#8fd0f5','#ff9ec0'][(i*5+s)%8],X);u+=w}}
   poly(q.g,[P(X,q.at(.25,2.85),28),P(X,q.at(.25,2.85)+2.85,28),P(X+.34,q.at(.25,2.85)+2.85,26),P(X+.34,q.at(.25,2.85),26)],'#fff6e6');wallX(q.g,X+.34,q.at(.25,2.85),q.at(.25,2.85)+2.85,25,26,'#d9cfc0');
   if(q.d<0){const y=q.at(.04,3.32)+3.32;q.end(.2,RW-.2,20,26,GLS,y);q.esign('.www.www./wwwwwwwww/wKKwwwKKw/wwwwwwwww/wKKwwwKKw/wwwwwwwww/....w....',RW/2,18,y)}});q.run();
  const p=P(.67,q.at(1.7),32),R=(c,x,y,w,h)=>{q.g.fillStyle=c;q.g.fillRect(Math.round(p[0])+x,Math.round(p[1])+y,w,h)}; // 屋根の「ひらいた本」
  R('#2a5596',-11,-9,23,10);R('#ffffff',-10,-10,10,9);R('#ffffff',1,-10,10,9);R('#d9dde6',-1,-9,3,9);for(const y of[-8,-6,-4]){R('#8d93a5',-8,y,6,1);R('#8d93a5',3,y,6,1)}}},
 yakiimo:{E:2.9,n:6,f(q,f){const g=q.g,C='#fff6e6',R='#d8322f';q.base(5,C);q.wheels([.35,2.1]);q.lamps(5);
  q.add(2.05,.8,()=>q.cab(2.05,.75,8,12,C,{z:4}));q.add(.05,1.9,()=>{const X=RW;q.B(.03,1.95,8,2,'#b5793f');
   // 石やきがま：黒いドラムと、赤い火の口
   q.B(.35,1.3,10,7,'#5b6070',.2,.85,'#444858','#3a3e4e');q.side(.62,.4,11,14,f%2?'#ff9a3d':'#ff7a2b',1.05);q.side(.72,.2,11,13,'#ffd23f',1.05);q.sign('..vv../.vvvv./vvyvvv/.vvvv.',1.35,18,1.05);
   for(const[x,u]of[[.05,.08],[.05,1.85]])q.B(u,.08,10,16,'#8a5a30',x,.08);
   q.B(.03,1.95,8,4,'#c98f55',X-.06,.06);for(const u of[.08,1.85])q.B(u,.08,10,16,'#a56b38',X-.1,.08);
   // 赤いのれん屋根と看板のおいも
   q.B(-.02,2.05,26,3,R,-.05,RW+.1);for(let i=0;i<8;i++)q.side(.02+i*.25,.23,22,26,i%2?'#ffffff':R,X+.05);const y=q.at(-.02,2.05)+2.05;for(let i=0;i<6;i++)q.end(-.03+i*.24,.19+i*.24,22,26,i%2?'#fff':R,y);
   const l=P(q.d<0?.3:1.1,y+.05,20),L=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(l[0])+a,Math.round(l[1])+b,w,h)};L('#2b2f40',-2,-2,5,1);L('#ff5a3c',-3,-1,7,8);L('#ff9a5c',-2,0,2,6);L('#c9302f',-3,1,7,1);L('#c9302f',-3,4,7,1);L('#2b2f40',-2,7,5,1);
  });q.run();
  // 屋根の上の、大きなさつまいも
  {const p=P(.75,q.at(.55),30),x=Math.round(p[0]),y=Math.round(p[1]);[[6,4],[3,10],[1,14],[0,17],[0,17],[1,15],[3,11]].forEach(([a,w],i)=>{g.fillStyle=OUT;g.fillRect(x-10+a,y-8+i,w+2,1);g.fillStyle=i<3?'#b85a9c':'#94407f';g.fillRect(x-9+a,y-8+i,w,1)});g.fillStyle='#ffd76a';g.fillRect(x+4,y-6,4,4);g.fillStyle='#fff0b0';g.fillRect(x+5,y-6,2,2);g.fillStyle='#d58abf';g.fillRect(x-5,y-6,4,1)}
  // えんとつと、けむり
  const p=P(.35,q.at(1.45),29),S=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(p[0])+a,Math.round(p[1])+b,w,h)};S('#5b6070',-2,-9,5,10);S('#7c8294',-2,-9,1,10);S('#3a3e4e',-3,-11,7,2);
  for(let i=0;i<3;i++){const u=(i+f/6)/3,s=3+u*5|0,x=Math.round(Math.sin(u*5+1)*3),y=-13-u*20|0;g.globalAlpha=.85-u*.6;S('#f4f1ec',x-(s>>1),y,s,s-1);S('#f4f1ec',x-(s>>1)+1,y-1,s-2,s+1);S('#cfcbd2',x-(s>>1)+1,y+s-1,s-2,1);g.globalAlpha=1}}},
 shoubou:{E:4.5,n:2,f(q,f){const g=q.g,C='#dc2c2a',e='#c9cedb';q.base(8,C);q.wheels([.65,3.45],7);q.lamps(6);q.end(.36,RW-.36,6,9,e);
  q.add(3.25,1.2,()=>q.cab(3.2,1.25,11,12,C,{z:3,noend:1}));q.add(.04,3.1,()=>{q.B(.04,3.12,11,9,C,.02,RW-.04);const X=RW-.02;for(let i=0;i<3;i++){q.side(.2+i*.72,.62,11,18,e,X);for(let z=12;z<18;z+=2)q.side(.2+i*.72,.62,z,z+1,'#9aa1b5',X)}q.sign('.w..w.www/ww.ww.w.w/.w..w.www/.w..w...w/.w..w.www',2.76,17,X);if(q.d<0){const y=q.at(.04,3.12)+3.12;q.end(.25,RW-.25,11,17,e,y);for(let z=12;z<17;z+=2)q.end(.25,RW-.25,z,z+1,'#9aa1b5',y)}});q.run();q.side(0,q.E,8,10,'#ffffff');q.end(0,RW,9,11,'#ffffff');
  // はしご：台の上から、運転席の屋根の上まで
  const lad=()=>{q.B(.5,.6,20,5,'#8d93a5',.35,.65);const y=u=>q.at(u),z=u=>25+(u-.3)*1.6,bar=(x,h,c)=>poly(g,[P(x,y(.3),z(.3)+h),P(x,y(4.35),z(4.35)+h),P(x,y(4.35),z(4.35)+h-2),P(x,y(.3),z(.3)+h-2)],c);
   for(const h of[0,4])bar(.38,h,'#aeb4c4');for(let u=.4;u<4.3;u+=.3)poly(g,[P(.38,y(u),z(u)+1),P(.98,y(u),z(u)+1),P(.98,y(u),z(u)-1),P(.38,y(u),z(u)-1)],'#8d93a5');for(let u=.4;u<4.3;u+=.3)wallX(g,.98,Math.min(y(u),y(u+.06)),Math.max(y(u),y(u+.06)),z(u)-1,z(u)+4,'#aeb4c4');bar(.98,0,'#f4f6fb');bar(.98,4,'#f4f6fb')};
  if(q.d>0){lad();q.siren(3.95,24,f)}else{q.siren(3.95,24,f);lad()}}}};
const RCD={yakiimo:-1}; // やきいも屋さんだけ、手前の車線（奥向き）にとまる
function rareCar(k,d,f){const key=k+d+'/'+f;let o=RCC.get(key);if(o)return o;const q=RCAR[k],c=rcCv(260,220),g=c.getContext('2d');g.translate(130,110);q.f(rcKit(g,q.E,d),f);
 const p=P(.5,q.E/2);o=rcTrim(c,130+Math.round(p[0]),110+Math.round(p[1]));RCC.set(key,o);return o}
// ---- 空 ----
// 丸みのある立体：左上から光が当たる4段の陰。col(u,v) で場所ごとの色を変えられる（u,v は -1〜1）
function orb(g,cx,cy,rx,ry,col){for(let y=-Math.ceil(ry);y<=ry;y++)for(let x=-Math.ceil(rx);x<=rx;x++){const u=x/(rx+.4),v=y/(ry+.4),r=u*u+v*v;if(r>1)continue;const l=-.35*u-.6*v+.72*Math.sqrt(1-r),c=typeof col=='string'?col:col(u,v);g.fillStyle=mix(c,l>.86?1.14:l>.42?1:l>.05?.86:.7);g.fillRect(cx+x|0,cy+y|0,1,1)}}
const shp=(g,c,...p)=>poly(g,p,c);
const RSKY={
 heli:{w:70,h:46,n:4,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},C='#e5484d';
  shp(g,mix(C,.86),[8,20],[34,18],[34,27],[8,23]);shp(g,C,[8,19],[34,18],[34,22],[8,21]);shp(g,C,[4,10],[9,10],[14,21],[7,22]);R('#fff',6,14,5,2);
  orb(g,43,24,17,11,(u,v)=>v>.28&&v<.5?'#ffffff':C);for(let y=16;y<28;y++){const w=[4,7,9,11,12,13,13,14,14,14,13,12][y-16];R(y<19?'#c4ebff':y<24?'#8fd0f5':'#6fb9e6',46,y,w,1)}R(C,51,16,1,12);R('#c4ebff',34,18,6,6);R('#8fd0f5',34,21,6,3);
  R('#8d93a5',36,34,2,5);R('#8d93a5',48,34,2,5);R('#5b6478',29,39,29,2);R('#5b6478',58,38,2,2);R('#8d93a5',41,9,3,6);R('#5b6478',39,12,7,2);
  const L=[29,20,8,18][f];R('#4a5168',42-L,7,L*2+1,2);R('#aeb4c4',42-L,7,L*2+1,1);R('#e5484d',42-L,7,3,2);R('#e5484d',40+L,7,3,2);
  const s=[[0,6],[4,4],[6,0],[4,-4]][f];for(let i=-6;i<=6;i++)R('#5b6478',Math.round(6+s[0]*i/6),Math.round(15+s[1]*i/6),1,1);R('#fff',6,15,1,1);R(f%2?'#ff4a3d':'#ffd9b8',42,35,2,2)}},
 hikoki:{w:78,h:44,n:2,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  shp(g,'#c3cad8',[36,17],[46,18],[34,6],[28,6]);shp(g,'#2f66c4',[5,3],[13,3],[23,18],[9,19]);shp(g,'#4a86e0',[5,3],[10,3],[19,17],[9,17]);R('#ffd23f',10,8,4,3);shp(g,'#c3cad8',[9,17],[19,17],[9,12],[3,12]);
  orb(g,40,21,34,7,(u,v)=>v>.35?'#dfe5f0':v>.12?'#3f7fd8':'#ffffff');for(let x=20;x<62;x+=4)R('#4a7fb0',x,18,2,3);R('#7fc8f0',66,17,5,3);R('#c4ebff',66,17,3,1);
  shp(g,'#eef2f8',[34,23],[48,23],[28,40],[20,40]);shp(g,'#b9c3d4',[34,23],[37,23],[22,40],[20,40]);R('#2f66c4',20,38,9,2);orb(g,41,31,6,3,'#8d9ab5');R('#2b2f40',46,30,1,3);shp(g,'#eef2f8',[8,20],[18,20],[9,27],[4,27]);
  R(f?'#ff4a3d':'#ffc9b8',21,40,2,2)}},
 hikousen:{w:86,h:48,n:4,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};shp(g,'#c9302f',[3,2],[13,2],[24,14],[12,17]);shp(g,'#a82a30',[3,34],[13,34],[24,23],[12,20]);
  orb(g,45,18,38,15,(u,v)=>{const b=v/Math.sqrt(1-u*u*.98);return b>.12&&b<.5?'#3f8fe0':Math.abs(b)<.02||Math.abs(b+.45)<.03?'#dde2ec':u>.93?'#e5484d':'#ffffff'});shp(g,'#e5484d',[3,15],[16,16],[22,18],[16,21],[3,22]);R('#ff8a7a',4,16,12,1);
  // 横のお花のしるし
  for(const[x,y]of[[0,-3],[3,0],[-3,0],[0,3]])R('#ffd23f',44+x,19+y,3,3);R('#f08c3a',44,19,3,3);
  R('#8d93a5',36,32,2,4);R('#8d93a5',54,32,2,4);R('#fff6e6',33,35,26,7);R('#d9cfc0',33,40,26,2);R('#c9b89a',34,42,24,1);for(let x=36;x<56;x+=5)R('#6fb9e6',x,36,3,3);R('#5b6478',30,37,3,3);const h=[5,3,1,3][f];R('#4a5168',29,38-h,1,h*2+1);R(f<2?'#ff4a3d':'#ffc9b8',46,43,2,2)}},
 kikyu:{w:50,h:74,n:4,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},L=['#e5484d','#ffd23f','#4fae5a','#ffffff','#3f8fe0','#f58a35'];
  // 下がすぼまった気球。縦じまは丸みに合わせて細くなる
  for(let y=0;y<50;y++){const v=(y-21)/21.6,w=y<=21?22*Math.sqrt(1-v*v):22*(1-((y-21)/29)**1.9*.8);for(let x=-Math.floor(w);x<=w;x++){const u=x/(w+.5),i=Math.floor((Math.asin(u)/Math.PI+.5)*7+.001),l=-.4*u-.45*v+.7*Math.sqrt(1-u*u);let c=L[i%6];if(y>24&&y<29)c=(i+y)%2?'#fff6e6':c;g.fillStyle=mix(c,l>.85?1.12:l>.4?1:l>.05?.85:.7);g.fillRect(25+x,1+y,1,1)}}
  R('#8a5a30',21,50,9,1);for(let y=51;y<62;y++){R('#8a6a4a',21-(y>56?0:0),y,1,1);R('#8a6a4a',29,y,1,1)}
  R('#8d93a5',23,57,5,2);const h=[4,6,5,3][f];R('#ff7a2b',24,57-h,3,h);R('#ffd23f',25,58-h,1,h-1);
  R('#c98f55',19,61,13,10);R('#e6b876',19,61,13,2);for(let y=64;y<71;y+=2)for(let x=19+(y>>1)%2;x<32;x+=2)R('#a56b38',x,y,1,1);R('#a56b38',30,63,2,8);R('#e5484d',18,65,2,5);R('#8f6fd6',31,65,2,5)}},
 ufo:{w:62,h:44,n:6,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};orb(g,31,14,13,13,'#8fe0f0');R('#d9fbff',23,6,3,5);R('#d9fbff',26,4,3,2);
  orb(g,31,14,6,6,'#7fd45a');R(OUT,28,12,2,3);R(OUT,33,12,2,3);R('#e8ffe0',28,12,1,1);R('#e8ffe0',33,12,1,1);R('#3f7f34',30,17,3,1);R('#5cb84f',31,5,1,4);R('#ffd23f',30,3,3,3);
  orb(g,31,24,29,8,(u,v)=>v<-.25?'#d9dfee':'#aab4d0');orb(g,31,31,12,4,'#7a84a8');for(let i=0;i<7;i++){const x=7+i*8,y=24+Math.round(4*Math.sqrt(Math.max(0,1-((x-31)/29)**2))),c=(i+f)%3;R(['#ffd23f','#ff7fa5','#7fe0ff'][c],x-1,y-1,3,3);if(!c)R('#fff9d9',x-1,y-1,2,2)}
  R(f%2?'#ffe98a':'#fff6c9',27,34,9,2);for(let i=0;i<3;i++)R('#fff0a0',28+i*3+(f+i)%2,37+((f+i)%3)*2,1,2)}},
 fuusen:{w:32,h:58,n:4,f(g,f){const R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},t=[0,1,0,-1][f];orb(g,16+t,14,11,13,'#e8444a');R('#ffb3ad',10+t,6,3,5);R('#ffd9d4',10+t,6,2,2);R('#c9302f',15+t,27,3,2);R('#e8444a',14+t,29,5,1);
  for(let y=30;y<56;y++){const x=16+Math.round(t*(1-(y-30)/26)+Math.sin(y*.3+f*1.571)*2*(y-28)/28);R('#ffffff',x,y,1,1)}}},
 nagare:{w:66,h:44,n:4,f(g,f){const star=(cx,cy,r,c)=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;p.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}poly(g,p,c)};
  // 尾は左上へ3本。先へいくほど細く、うすく
  for(const[dx,dy,l,c]of[[0,0,40,'#fff3b0'],[-1,7,30,'#8fd9ff'],[7,-6,28,'#ffb3d0']])for(let i=0;i<l;i++){const u=i/l,w=Math.max(1,Math.round(5*(1-u)));g.globalAlpha=(1-u)*.95;g.fillStyle=c;g.fillRect(46+dx-i,27+dy-Math.round(i*.5)-(w>>1),1,w)}g.globalAlpha=1;
  star(49,29,14,'#f0a92e');star(49,28,13,'#ffd23f');star(47,26,7,'#fff3b0');g.fillStyle=OUT;g.fillRect(45,27,2,3);g.fillRect(51,27,2,3);g.fillStyle='#ff9f7a';g.fillRect(43,31,2,1);g.fillRect(53,31,2,1);g.fillStyle='#c8584a';g.fillRect(48,31,2,1);
  [[8,20],[20,30],[30,5],[14,6]].forEach(([x,y],i)=>{g.fillStyle='#fffbe0';if(i==f){g.fillRect(x-2,y,5,1);g.fillRect(x,y-2,1,5)}else g.fillRect(x,y,1,1)})}}};
function rareSky(k,f){const key=k+'/'+f;let o=RCC.get(key);if(o)return o;const q=RSKY[k],c=rcCv(q.w,q.h);q.f(c.getContext('2d'),f);const l=k=='nagare'?c:rcLine(c);o=rcTrim(l,l.width>>1,l.height>>1);RCC.set(key,o);return o}
// 図鑑の小さな絵：きれいに縮めてから、ふちどりをつける
function rareIcon(k,c){const key='i'+k;let o=RCC.get(key);if(o)return o;const z=Math.min(1,32/c.width,28/c.height);let s=c;while(s.width*.5>c.width*z){const h=rcCv(s.width>>1,s.height>>1),g=h.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,h.width,h.height);s=h}
 const m=rcCv(Math.round(c.width*z),Math.round(c.height*z)),g=m.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s,0,0,m.width,m.height);const im=g.getImageData(0,0,m.width,m.height),d=im.data;for(let i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;g.putImageData(im,0,0);if(k=='ice'){const q=pix('..rr../.wwww./wwwwww/.pwwp./wwwwww/oooooo/.oooo./.oooo./..oo..'.split('/'));g.clearRect(12,0,14,6);g.drawImage(q,14,0)} // 小さくすると消えるので、ソフトクリームだけ大きめに
 o={c:rcLine(m),ax:0,ay:0};RCC.set(key,o);return o}
const RCSP={patocar:4,kyukyu:4,shoubou:4,gomi:1.2,ice:2,shovel:3,yakiimo:4,heli:14,hikoki:1.6,hikousen:8,kikyu:6,ufo:4,fuusen:1.6,nagare:4}; // 1秒のコマ数
const rcF=(k,n)=>still?0:Math.floor(mt*(RCSP[k]||1))%n;
// rarePos の小さな上下は、車では打ち消す（タイヤが道路から浮かないように）
for(const k in RCAR)RDRAW[k]=r=>{if(!r)return rareIcon(k,rareCar(k,1,0).c);const o=rareCar(k,RCD[k]||1,rcF(k,RCAR[k].n));return ZKM[k]?{c:o.c,ax:o.ax,ay:o.ay-(mt*3|0)%2*.5}:o};
for(const k in RSKY)RDRAW[k]=r=>r?rareSky(k,rcF(k,RSKY[k].n)):rareIcon(k,rareSky(k,0).c);
