// ---- 園の前の通り：歩く人・横断歩道・車 ----
// すべて mt と同じ「動きの秒」で進む。早送りでも細かく刻むので、すり抜けない
const ZB={y0:15.5,y1:17.9,k:[23.15,29.4],stop:[18.8,14.6]}; // 横断歩道：しま模様のy、手前／向こうの待つ位置、車線ごとの停止線
const CARV=88/19,rnd1=a=>a[Math.random()*a.length|0];
let cars=null,carN=[0,0],carT=Date.now()/1000%1e7,crossAt=rnd(8,25),crossLast='',roadM=0,roadRate=0,crossN=0;
// 歩く列。進む向きで分けて、送り迎え（x21.6）とおさんぽの列には入らない。side 0＝手前 1＝向こう
const laneX=(p,out)=>(p.side?[29.75,30.5]:[22.6,23.05])[(p.way>0)!=!!out?1:0]+p.j;
const heading=(p,hx,hy)=>{p.back=hx+hy<0;p.dir=hx-hy>0?1:-1};
const toward=(a,b,s)=>Math.abs(b-a)<=s?b:a+Math.sign(b-a)*s;
const lateAt=m=>m<330||m>1380;
function passInit(p){p.side=p.x>26?1:0;p.j=rnd(-.05,.05);p.cr=0;p.x=laneX(p);p.lx=p.way>0?-.15:.1;p.ly=p.way*1.35}
// 前の人に追いついたら、空いていれば隣の列から追いこす。だめなら同じ速さでついていく
function walkOn(p,d){const own=laneX(p),oth=laneX(p,1),R=p.type=='bike'?2.4:1.6,ob=pass.filter(q=>q!==p&&q.side==p.side&&q.cr<4),
  hit=(x,a,b)=>ob.find(q=>{const g=(q.y-p.y)*p.way;return Math.abs(q.x-x)<.32&&g>a&&g<b}),still_=q=>q.cr==2||q.cr==3;
 let v=p.sp;
 if(!p.out&&ob.some(q=>{const g=(q.y-p.y)*p.way;return Math.abs(q.x-own)<.32&&g>0&&g<R&&(still_(q)||(q.way==p.way&&q.sp<p.sp))})&&!hit(oth,-1.2,R+4))p.out=1;
 else if(p.out&&!hit(own,-1.2,R+.6))p.out=0;
 const X=p.out?oth:own,a=ob.find(q=>{const g=(q.y-p.y)*p.way;return Math.abs(q.x-p.x)<.3&&Math.abs(q.x-X)<.3&&g>0&&g<R*.75&&(still_(q)||q.way==p.way)});
 if(a)v=Math.min(v,still_(a)?0:a.sp);
 p.x=toward(p.x,X,d*.6);p.y+=p.way*v*d;p.go=v>0;heading(p,0,p.way)}
// わたる人の動き。cr：0ふつう 1この先でわたる 2歩道のはしへ 3左右を見て待つ 4わたり中
function passMove(p,d){const over=p.side?-1:1,kx=ZB.k[p.side];p.go=true;
 if(p.cr<2){walkOn(p,d);if(p.cr&&(p.y-p.ry)*p.way>=0){p.y=p.ry;p.cr=2}}
 else if(p.cr==2){p.x=toward(p.x,kx,p.sp*d);heading(p,over,0);if(p.x==kx){p.cr=3;p.t=0;p.need=rnd(1.2,2)}}
 else if(p.cr==3){p.go=false;p.t+=d;if(p.t<.5)heading(p,0,p.way);else if(p.t<1&&p.type!='dog')heading(p,0,-p.way);else heading(p,over,0); // 左右をかくにん
  if(p.t>p.need&&roadClear()){p.cr=4;p.hold=0;p.to={side:1-p.side,way:p.turn?-p.way:p.way,j:p.j};crossN++}}
 else{const X=laneX(p.to);heading(p,over,0);
  if(Math.abs(X-p.x)<.35&&p.hold<3&&pass.some(q=>q!==p&&q.side==p.to.side&&q.cr<4&&Math.abs(q.y-p.y)<.8&&Math.abs(q.x-X)<.4)){p.hold+=d;p.go=false} // 歩道の人が通りすぎるのを待つ
  else{p.x=toward(p.x,X,Math.max(p.sp*1.1,.9)*d);if(p.x==X){p.side=p.to.side;p.way=p.to.way;p.cr=0;p.done=1;p.out=0;heading(p,0,p.way)}}}
 // 犬は進むほうへ先に行く。待つ間は車道に出さず、歩道の上に
 const ahead=p.cr==4&&(over>0?p.x<28.6:p.x>24),wy=p.cr==4?p.to.way:p.way;p.lx=toward(p.lx,ahead?over*1.25:wy>0?-.15:.1,d*2.6);p.ly=toward(p.ly,ahead?0:wy*(p.cr==2||p.cr==3?1.1:1.35),d*2.6);
 if(p.go)p.f+=d*(p.type=='jog'?10:p.type=='granny'?4:6);else p.f=0}
const onRoad=p=>p.cr==4&&(p.side?p.x>23.3:p.x<29.2),zebraOn=()=>pass.some(p=>p.cr==3||onRoad(p));
const carGap=c=>c.i?ZB.stop[1]-c.y-c.q.L:c.y-ZB.stop[0]; // 車の先頭から停止線まで（すぎたらマイナス）
const carOver=c=>c.i?c.y>ZB.y1+.5:c.y+c.q.L<ZB.y0-.5;    // しま模様をぬけた
// わたってよいか：来る車がみんな止まったか、まだ遠い
const roadClear=()=>cars.every(c=>carOver(c)||(c.go!=1&&carGap(c)>-.1&&(c.v<.25||carGap(c)>12)));
// 特別な車（やきいも屋さん・しょうぼう車など）は決まった場所に停まる。来る少し前から、その車線には車を出さない
const roadRare=(r,i)=>i?r.k=='shoubou'||ZKM[r.k]?.[3]=='road':r.k=='yakiimo';
function carNew(i,n,m,u=0){if(hash(n,i,81)>(m<330||m>1320?.3:.75))return;const q=CARS[hash(n,i,82)*CARS.length|0],c={i,q,c:q.c[hash(n,i,83)*q.c.length|0],y:i?-34+u:54-u,v:CARV};
 if(!cars.some(o=>o.i==i&&(i?o.y>=c.y&&o.y-c.y-q.L<2.5:o.y<=c.y&&c.y-o.y-o.q.L<2.5)))cars.push(c)}
function carTick(d,m,soon,now){const first=!cars;cars=cars||[];carT+=d;
 for(const i of[0,1]){const s=(carT+i*8)/19,n=Math.floor(s)%99991;if(n!=carN[i]){carN[i]=n;if(!soon[i])carNew(i,n,m,first?(s-Math.floor(s))*88:0)}}
 cars=cars.filter(c=>c.y<=54&&c.y>=-34&&!(now[c.i]!=null&&(c.i?c.y<now[1]+1.5:c.y>now[0]-c.q.L-1.5)));
 const zb=zebraOn();
 for(const c of cars){const g=carGap(c);let v=CARV;
  if(!zb)c.go=0;else if(g>=-.1&&c.go!=1){if(!c.go)c.go=c.v*c.v/8>Math.max(g,0)+.02?1:2;if(c.go==2)v=g<.03?0:Math.min(v,Math.sqrt(4.4*g))} // go：1止まりきれないので通る 2ゆずる
  for(const o of cars)if(o!==c&&o.i==c.i&&(c.i?o.y>c.y:o.y<c.y)){const w=c.i?o.y-c.y-c.q.L:c.y-o.y-o.q.L;v=Math.min(v,Math.sqrt(o.v*o.v+4.4*Math.max(0,w-1)))} // 前の車との間をあける
  c.v=v<c.v?Math.max(v,c.v-4.6*d):Math.min(v,c.v+2.2*d);c.y+=(c.i?1:-1)*(c.go==2?Math.min(c.v*d,Math.max(0,g)):c.v*d)}}
function streetTick(D,m){const dm=m-roadM;roadM=m;if(D>0&&dm>=0&&dm<60)roadRate=dm/D;
 const now=[],soon=[],on=rareNow();for(const i of[0,1]){const r=on.find(r=>roadRare(r,i));if(r)now[i]=rarePos(r)[1];soon[i]=!!r||rares.some(r=>roadRare(r,i)&&r.a>m&&r.a<m+Math.min(60,roadRate*14))}
 for(let left=D;left>1e-6;){const d=Math.min(left,.1);left-=d;
  carTick(d,m,soon,now);for(const p of pass){if(p.cr==null)passInit(p);passMove(p,d)}}
 if(SPR.size>4000)SPR.clear(); // 絵の控えをためすぎない
 pass=pass.filter(p=>p.y>-10&&p.y<33);
 if(mt>passAt){const late=lateAt(m);if(pass.length<9&&!(late&&Math.random()<.85))addPass();passAt=mt+rnd(6.5,14.8)}
 if(mt>crossAt){const L=pass.filter(p=>p.type!='bike'&&p.cr===0&&!p.done&&!p.out&&(16.7-p.y)*p.way>2&&(16.7-p.y)*p.way<16);if(L.length){const N=L.filter(p=>p.type!=crossLast),p=rnd1(N.length?N:L); // 同じ顔ぶれが続かないように
   p.cr=1;p.ry=(p.side?17.05:16.35)+rnd(-.15,.15);p.turn=Math.random()<.3;crossLast=p.type;crossAt=mt+(lateAt(m)?rnd(150,300):rnd(38,66))}}}
// ---- 描く ----
function traffic(L){for(const c of cars||[]){const y=Math.round(c.y*8)/8,x=c.i?26.9:24.2;L.push([x+y+c.q.L/2+.7,()=>car(x,y,c.i?1:-1,c.q,c.c)])}}
function passLayer(L){for(const p of pass){if(p.wk!=wearKey())dress(p);L.push([p.x+p.y,()=>{
 if(p.type=='bike'){vehicle({pass:1,car:'bike',ride:true,ph:0,type:'in',end:p.way>0?-7:25,k:{id:p.id},p,vx:p.x,vy:p.y});return}
 const dog=p.type=='dog',D=p.lx-p.ly>0?1:-1,far=p.lx+p.ly<0,te=p.type=='pupil'&&!p.um&&(p.cr==4||(p.cr==3&&p.t>1)); // D＝犬のいる側。傘は反対の手
 if(dog&&far)dogDraw(p,D);person(p.um?{...p,umb:dog?-D*p.dir:1}:te?{...p,umb:1}:p);
 const[x,y]=P(p.x,p.y);if(p.type=='pupil'&&p.back)R4(p.bag,x-4,y-17,9,8);if(te)handUp(p,x|0,y|0);
 if(dog&&!far)dogDraw(p,D);if(p.um)brolly(x,y,{...p.o,hat:p.o.hat||p.o.pw.hat,skin:p.o.pw.glove||p.o.skin},dog?-D:p.dir,p.um,mix(p.um,1.16))}])}}
// 手をあげて、わたる
function handUp(p,x,y){const d=p.dir,r=(c,u,v,w,h)=>R4(c,d>0?x+u:x-u-w+1,y+v,w,h);r(OUT,5,-17,4,5);r(OUT,6,-22,4,7);r(OUT,7,-27,4,6);r(p.o.top,6,-16,2,3);r(p.o.top,7,-21,2,6);r(p.o.pw.glove||p.o.skin||'#ffd9b8',8,-26,2,4)}
// ---- 通る人の服：季節と天気で着がえる。同じ人は、天気が変わっても顔と髪はそのまま ----
const wearKey=()=>day.m+wxNow();
const WEAR={winter:{top:['#46527a','#b98a5a','#7a4358','#5d6b58','#b0483f','#d9cdb8','#4f4a5c','#8a5a44'],bot:['#3b4058','#4d4650','#5a4a42']},
 spring:{top:['#f4b6c8','#bfe0ac','#b3d4f0','#f3df98','#d3c0ec','#f7cdb0'],bot:['#7089b8','#c4b08e','#8791a8','#a88f9f']},
 summer:{top:['#ffffff','#8fd0f0','#ffd766','#ff9c8c','#97dcb6','#ffc9dc'],bot:['#5f8fd0','#d8c49a','#7f8aa0','#f3efe4']},
 autumn:{top:['#a8663c','#c9983a','#7d3b4a','#6b7046','#8a6a52','#c4703e'],bot:['#4d3f3a','#5b5248','#3f4a63']}};
const UMBC=['#e5484d','#4a7fd0','#5cb84f','#8f6fd6','#f2c230','#45507c','#ff93b8','#dfe9f0'],RCOAT=['#ffd23f','#57b8c9','#f08aa8','#7cc46a','#5f86d6'];
function dress(p){if(!p.o0){p.o0={...p.o};p.sd=Math.random()*1e6|0;p.bag=p.o.top2}
 p.wk=wearKey();const h=k=>hash(p.sd,k,7),at=(a,k)=>a[h(k)*a.length|0],T=p.type,w=wxNow(),rain=w=='rain',snow=w=='snow',m=day.m,S=snow?'winter':m==9?'summer':seasonOf(m),o={...p.o0},pw={};
 const man=['short','spiky'].includes(o.hs),old=T=='granny',kid=T=='pupil',C=WEAR[S];delete o.hat;delete o.top2;p.um=null;
 o.top=at(m==9?WEAR.autumn.top:C.top,1);o.bot=at(C.bot,2);o.sleeve=S=='summer'?0:1;o.shoe=at(['#e8e2d6','#8a6248','#4a4660'],3);
 const skirt=!man&&!kid&&T!='jog'&&T!='bike'&&h(4)<.6,skin=o.skin||'#ffd9b8';
 if(S=='winter'){pw.hem=o.lh>8?4+(h(5)*3|0):3;pw.line=1;if(snow||h(6)<.75)pw.scarf=at(['#e0564c','#ecbc4a','#f5ecda','#5fa596','#9a7cc4'],7);if(snow||h(8)<.6)pw.glove=at(['#d8524a','#f0e4cc','#3f5a8a'],9);
  if(!kid&&(snow||h(10)<.5)){pw.hat=h(11)<.75?'knit':'muff';pw.hc=at(['#d8524a','#4a78b8','#e8b84a','#f0e8da','#6d9a70'],12)}
  if(snow||(!man&&h(13)<.4))pw.boot=at(['#7a5238','#4a4660','#a8825a'],14)}
 else if(S=='spring'){pw.hem=m==3?3:1;pw.in=at(['#ffffff','#fff3d8','#e6f0fa'],7);if(m==3&&h(6)<.3)pw.scarf='#f5e6d0'}
 else if(S=='autumn'){pw.hem=2+(h(5)*2|0);pw.in=at(['#f3ead8','#e2cda4','#d9d4cc'],7);if(h(6)<(m==11?.6:.2))pw.scarf=at(['#c4473c','#d9a33c','#5c7a5a'],8);if(!man&&!kid&&h(10)<.3){pw.hat='beret';pw.hc=at(['#7d3b4a','#5a4a42','#b0683a'],12)}}
 else{if(man||kid||T=='jog'){pw.leg=skin;pw.short=4}if(h(5)<.3&&!old)o.top2=o.top=='#ffffff'?'#6fa8dc':'#ffffff';if(!kid&&h(10)<.65){pw.hat=man||T=='jog'?'cap':'straw';pw.hc=at(['#e5564d','#3f6fb0','#3f9a78','#f2f2f2'],12)}}
 if(skirt){pw.sk=S=='summer'?5:6;pw.leg=S=='summer'?skin:S=='winter'?'#3a3444':'#6a5a62'}
 if(old){o.top=at({winter:['#7a6690','#8a5468','#5f6f8a'],spring:['#d3b4dc','#e8b8c4','#b8cfe0'],summer:['#e6d4f0','#cfe6ea','#f6dfe0'],autumn:['#8a5a6e','#9a7a4a','#75698a']}[S],1);o.bot='#6d5b6b'}
 if(T=='jog'){pw.hem=0;pw.line=0;delete pw.scarf;delete pw.boot;delete pw.sk;o.shoe='#ff8f70';o.top=at(['#7be0c0','#ff9f5a','#7fb8f5','#f58ab0'],1);o.bot='#2b2f48';delete o.top2;if(S!='summer')delete pw.in;if(pw.hat&&pw.hat!='knit')pw.hat='cap'}
 if(kid){o.hat='#ffd23f';pw.strap=p.bag;if(S=='winter')o.top=at(['#4a6fb5','#d8606a','#5a9a7a','#e0a040'],1)}
 if(rain){pw.boot=at(['#e5484d','#3f74d6','#f2c230','#5a9a6a','#4a4660'],15);delete pw.leg;delete pw.sk;if(['straw','cap','muff'].includes(pw.hat))delete pw.hat;
  if(T=='bike'||T=='jog'||h(16)<(kid?.5:T=='dog'?.35:.22)){o.top=kid&&h(17)<.6?RCOAT[0]:at(RCOAT,17);delete o.top2;o.sleeve=1;pw.hem=o.lh>8?5:4;pw.line=1;delete pw.in;delete pw.scarf;if(!kid){pw.hat='hood';pw.hc=o.top}}
  else p.um=at(UMBC,18)}
 else if(snow){if(T!='bike'&&T!='jog'&&h(16)<.45)p.um=at(UMBC,18);else if(!kid&&h(19)<.6){pw.hat='hood';pw.hc=o.top}}
 else if(w=='sunny'&&m>=7&&m<=9&&!man&&!kid&&['walk','granny','dog'].includes(T)&&h(16)<.45){p.um=at(['#fff6e8','#f7d3de','#cfe4f2','#e4d6f0'],18);delete pw.hat} // 日傘
 if(old&&pw.hat)o.hs='bob';if(pw.hat=='hood')o.hs='short';
 if(p.tyF)o.tyF=1;o.pw=pw;p.o=o}
// 通る人だけの服のえがき足し（human から呼ばれる）。hem＝上着のすその長さ in＝中のシャツ sk＝スカート leg＝足の色
function passBody(o,R,F,bx,by,bw,bh,L,s,back){const q=o.pw,lw=(bw-1)>>1,cx=bx+(bw>>1),l1=s>0?1:0,l2=s<0?1:0,x2=bx+bw-lw,al=Math.max(3,bh-2);
 if(q.leg){const y=F-L-1+(q.sk||q.short),n=y=>Math.max(0,F-2-y);R(q.leg,bx,y,lw,n(y)-l1);R(q.leg,x2,y,lw,n(y)-l2)}
 if(q.sk)R(o.bot,bx-1,F-L-1,bw+2,q.sk);
 if(q.boot){R(q.boot,bx,F-4-l1,lw,4);R(q.boot,x2,F-4-l2,lw,4)}
 if(q.hem){R(o.top,bx-1,by+bh-1,bw+2,q.hem+1);R('rgba(40,20,60,.2)',bx-1,by+bh+q.hem-1,bw+2,1)}
 if(!back){if(q.in)R(q.in,cx-1,by,3,bh+Math.min(1,q.hem||0));if(q.line){R('rgba(40,20,60,.32)',cx,by+2,1,bh+q.hem-3);for(let y=by+4;y<by+bh+q.hem-2;y+=3)R('#fff0c8',cx+1,y)}if(q.strap){R(q.strap,bx+1,by,1,bh-2);R(q.strap,bx+bw-2,by,1,bh-2)}}
 if(q.glove&&o.sleeve!==0){if(o.umb!=-1)R(q.glove,bx-2,by+al-l1,2,2);if(o.umb!=1)R(q.glove,bx+bw,by+al-l2,2,2)}
 if(q.scarf){R(q.scarf,bx-1,by,bw+2,3);R('rgba(40,20,60,.18)',bx,by+2,bw,1);if(back)R(q.scarf,bx+1,by+3,3,3);else R(q.scarf,bx+bw-4,by+3,3,5)}}
function passHead(o,R,hx,hy,w,h,back){const t=o.pw.hat,c=o.pw.hc,H=(q,x,y,a,b=1)=>R(q,hx+x,hy+y,a,b),sh='rgba(40,20,60,.18)';if(!t)return;
 if(t=='knit'){H(c,1,-2,w-2,4);H(c,3,-3,w-6);H(mix(c,.82),0,2,w,2);H('#fff',(w>>1)-1,-5,3,2)}
 else if(t=='muff'){H(c,2,-1,w-4);H(c,-2,4,2,4);H(c,w,4,2,4)}
 else if(t=='beret'){H(c,-1,-1,w+1,3);H(c,1,-3,w-3,2);H(c,(w>>1)-1,-4);H(sh,-1,1,w+1)}
 else if(t=='cap'){H(c,1,-1,w-2,4);H(c,3,-2,w-6);if(!back)H(mix(c,.8),1,3,w+1,1);else H(sh,1,2,w-2)}
 else if(t=='straw'){H('#f0d089',2,-3,w-4,4);H(c,1,1,w-2,1);H('#f7dfa2',-3,2,w+6,1);H('#d9b468',-2,3,w+4,1)}
 else if(t=='hood'){H(c,1,-2,w-2,4);H(c,3,-3,w-6);if(back){H(c,-1,1,w+2,h-4);H(c,1,h-3,w-2,2);H('rgba(40,20,60,.3)',1,h-2,w-2)}else{H(c,-1,1,2,h-2);H(c,w-1,1,2,h-2);H(c,0,h-1,w,1)}H(sh,1,1,w-2)}}
