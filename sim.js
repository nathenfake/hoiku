// ---- calendar ----
const DAY=864e5,MIN=6e4;const jst=()=>Date.now()+9*36e5;
let T=jst(),live=true,speed=1;
const D=t=>new Date(t);const dnum=t=>Math.floor(t/DAY);const tod=t=>(t-dnum(t)*DAY)/MIN;
const ymd=t=>D(t).toISOString().slice(0,10);const hm=m=>`${m/60|0}:${String(Math.floor(m%60)).padStart(2,'0')}`;
function holiday(t){const base=t=>{const d=D(t),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,a=d.getUTCDate(),w=d.getUTCDay(),nth=w==1?Math.ceil(a/7):0;
  const eq=(k)=>Math.floor(k+.242194*(y-1980)-Math.floor((y-1980)/4));
  const f={'1-1':'元日','2-11':'建国記念の日','2-23':'天皇誕生日','4-29':'昭和の日','5-3':'憲法記念日','5-4':'みどりの日','5-5':'こどもの日','8-11':'山の日','11-3':'文化の日','11-23':'勤労感謝の日'}[m+'-'+a];if(f)return f;
  if(m==1&&nth==2)return'成人の日';if(m==7&&nth==3)return'海の日';if(m==9&&nth==3)return'敬老の日';if(m==10&&nth==2)return'スポーツの日';if(m==3&&a==eq(20.8431))return'春分の日';if(m==9&&a==eq(23.2488))return'秋分の日';return null};
 const n=base(t);if(n)return n;let k=t-DAY;if(D(t).getUTCDay()!=0){while(base(k)){if(D(k).getUTCDay()==0)return'振替休日';k-=DAY}}
 if(base(t-DAY)&&base(t+DAY)&&D(t).getUTCDay()!=0)return'国民の休日';return null}
function closed(t){const d=D(t),m=d.getUTCMonth()+1,a=d.getUTCDate(),w=d.getUTCDay();if((m==12&&a>=28)||(m==1&&a<=3))return'年末年始のおやすみ';if(w==0)return'日曜日のおやすみ';if(w==6)return'土曜日のおやすみ';const h=holiday(t);return h?h+'のおやすみ':null}
const SUN=[[6.8,16.8],[6.4,17.3],[5.8,17.8],[5.1,18.2],[4.6,18.6],[4.4,19],[4.6,18.9],[5,18.5],[5.4,17.8],[5.8,17.1],[6.2,16.6],[6.7,16.5]];
// ---- weather: real data from db if present, otherwise seasonal dice ----
const WXD={};const WXN={sunny:'はれ',cloudy:'くもり',rain:'あめ',snow:'ゆき'};
function wxDay(t){const k=ymd(t),r=WXD[k];if(r&&WXN[r.am]&&WXN[r.pm])return{...r,real:true};const n=dnum(t),m=D(t).getUTCMonth();
 const p=[[.75,.93,.97],[.66,.88,.94],[.55,.8,1],[.55,.78,1],[.58,.8,1],[.28,.58,1],[.5,.75,1],[.62,.8,1],[.42,.7,1],[.52,.76,1],[.66,.86,1],[.75,.93,.99]][m];
 const c=q=>q<p[0]?'sunny':q<p[1]?'cloudy':q<p[2]?'rain':'snow';const a=hash(n,51),b=hash(n,52)<.7?a:hash(n,53);const hi=[10,11,14,19,24,26,31,32,28,22,17,12][m]+Math.round(hash(n,54)*5-2);return{am:c(a),pm:c(b),high:hi,low:hi-8,real:false}}
const wxNow=()=>{const w=wxDay(T);return tod(T)<720?w.am:w.pm};
// ---- people of the day ----
const KIDS=[ // room A,B,C ; age 0/1/2
 {ren:1,r:'A',age:1,o:{hs:'ren',hc:'#6b4630',h:12,skin:'#ffdcbf'}},
 {r:'A',age:0,o:{hs:'fluff',hc:'#5a3d2b',bh:6}},{r:'A',age:1,o:{hs:'choro',hc:'#33262a',skin:'#fbd0a8'}},
 {r:'A',age:0,o:{hs:'curl',hc:'#8a5632',bh:6}},{r:'A',age:1,o:{hs:'antenna',hc:'#4a3226'}},
 {r:'B',age:1,o:{hs:'short',hc:'#4a3226',lh:5}},{r:'B',age:1,o:{hs:'twin',hc:'#6b4630',lh:5}},{r:'B',age:1,o:{hs:'bob',hc:'#2f2a35',lh:5}},{r:'B',age:1,o:{hs:'spiky',hc:'#6b4630',lh:5,skin:'#fbd0a8'}},{r:'B',age:1,o:{hs:'bun',hc:'#7a4a2c',lh:5}},
 {r:'C',age:2,o:{hs:'spiky',hc:'#33251f',lh:6,bh:8}},{r:'C',age:2,o:{hs:'short',hc:'#7a4a2c',lh:6,bh:8,skin:'#f9cda4'}},{r:'C',age:2,o:{hs:'tail',hc:'#4a3026',lh:6,bh:8}},{r:'C',age:2,o:{hs:'short',hc:'#2b2430',lh:6,bh:8}},{r:'C',age:2,o:{hs:'long',hc:'#8a5632',lh:6,bh:8}}];
const MENU=['カレーライスとバナナ','しらすごはんと豆腐のみそ汁','うどんとかぼちゃの煮もの','鮭のやわらか焼きとおかゆ','ハンバーグとブロッコリー','トマトの蒸しパンとシチュー','肉じゃがとわかめスープ','親子丼とほうれん草','ミートソースとコーンスープ','たらのあんかけとにんじん','チャーハンと春雨スープ','さつまいもごはんと豚汁'];
const SNACK=['バナナ','赤ちゃんせんべい','さつまいもスティック','ヨーグルト','りんごの煮たの','ミルクプリン','きなこトースト','みかん'];
const PLAY=[['リトミック','cheer'],['おえかき','sit'],['ねんどあそび','sit'],['絵本のよみきかせ','sit'],['からだ体操','cheer'],['新聞紙びりびり','sit'],['風船バレー','cheer'],['楽器あそび','sit'],['シールぺたぺた','sit'],['かけっこ','run']];
const MPLAY={1:'おもちつきごっこ',2:'まめまきごっこ',3:'おひなさま作り',4:'さくらの手形アート',5:'こいのぼり作り',6:'てるてるぼうず作り',7:'たなばた飾り作り',8:'水あそび',9:'おつきみだんご作り',10:'かぼちゃのお面作り',11:'おちばアート',12:'クリスマス飾り作り'};
let day=null,kids=[],sens=[],visits=[],items=[],fx=[];
function pickN(n,k,seed){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=hash(seed,i,9)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)}
function wear(i,n,m){if(i==0){const b=Math.floor(n/10);return{...RENW[pickN(10,10,b)[((n%10)+10)%10]]}}
 const top=['#f0555a','#3f9be0','#ffc42e','#5cb84f','#8f6fd6','#f58a35','#fff','#ec5f95'][hash(n,i,1)*8|0],bot=['#2f5bb5','#5a4593','#b56f2f','#2a8573','#d4525a','#46527a'][hash(n,i,2)*6|0];const r=hash(n,i,3);return{top,bot,...(r<.25?{top2:'#fff'}:r<.45?{deco:'dot'}:r<.6?{deco:'star'}:r<.75?{deco:'overall'}:{})}}
function makeDay(t){const n=dnum(t),d=D(t),m=d.getUTCMonth()+1,a=d.getUTCDate(),w=wxDay(t),R=(k,x,y)=>x+hash(n,k,77)*(y-x);
 const nap=750+Math.round(R(1,0,60)),napEnd=nap+Math.round(R(2,90,120));const walk=w.am=='sunny'?Math.round(R(3,592,630)):0;
 const sp=hash(n,5)<.35;const pl=PLAY[hash(n,6)*PLAY.length|0];const summer=m>=6&&m<=9,cold=m==12||m<=2;
 day={n,m,a,closed:closed(t),w,nap,napEnd,walk,walkEnd:walk+60,snack:Math.max(900,napEnd+10),menu:MENU[hash(n,7)*MENU.length|0],snackN:SNACK[hash(n,8)*SNACK.length|0],play:sp?MPLAY[m]:pl[0],playP:sp?(m==8?'cheer':'sit'):pl[1],xmas:m==12&&a>=18&&a<=25,oni:m==2&&a<=3};
 kids=KIDS.map((k,i)=>{const c=wear(i,n,m);const nm=c.n;delete c.n;const papa=hash(n,i,21)<.5,q=hash(n,i,22);
  return{id:i,kind:'kid',ren:!!k.ren,room:k.r,age:k.age,o:{...k.o,...c,sleeve:summer?0:1,...(day.xmas?{hat:'santa'}:day.oni?{hat:'oni'}:{})},wearN:nm,arr:i==0?540:480+Math.round(hash(n,i,23)*56),dep:i==0?1080:1050+Math.round(hash(n,i,24)*32),
  par:{papa,car:i==0?'stroller':q<.2?'walk':q<.7?'bike':'stroller'},par2:{papa:hash(n,i,25)<.5,car:i==0?'stroller':q<.2?'walk':q<.7?'bike':'stroller'},
  napOff:hash(n,i,26)*9-2,wake:hash(n,i,27)*10-7,st:'away',x:17,y:9,dir:1,path:[],until:0,pose:'stand',f:0,z:0}});
 sens=pickN(10,4,n*3+1).map((q,i)=>({id:i,kind:'sen',who:q,o:{...TEACH[q],sleeve:summer?0:1,...(day.xmas?{hat:'santa'}:{})},st:'away',x:17,y:9,dir:1,path:[],until:0,pose:'stand',f:0,z:0}));
 visits=[];items=[];fx=[];makeRares()}
// ---- phases ----
function phase(m){if(day.closed||m<465||m>=1095)return'closed';if(m<570)return'free';if(m<590)return'meet';
 if(day.walk){if(m>=day.walk&&m<day.walkEnd)return'walk';if(m<day.walk||m<690)return'free'}else{if(m<600)return'free';if(m<670)return'play';if(m<690)return'free'}
 if(m<735)return'lunch';if(m<day.nap-3)return'free';if(m<day.napEnd+3)return'nap';if(m<day.snack)return'free';if(m<day.snack+25)return'snack';if(m<1092)return'free';return'end'}
// ---- grid path ----
const cell=v=>Math.floor(v*2);const free=(i,j)=>i>=0&&j>=0&&i<36&&j<28&&!BLK[j*36+i]&&!(i>=16&&j<14);
function near(x,y){let bi=0,bd=1e9;for(let j=0;j<28;j++)for(let i=0;i<36;i++)if(free(i,j)){const d=(i/2+.25-x)**2+(j/2+.25-y)**2;if(d<bd){bd=d;bi=j*36+i}}return bi}
function route(x,y,tx,ty){const s=near(x,y),e=near(tx,ty);const prev=new Int16Array(1008).fill(-1);const q=[e];prev[e]=e;for(let h=0;h<q.length&&prev[s]<0;h++){const c=q[h],i=c%36,j=c/36|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+dx,b=j+dy;if(!free(a,b)||prev[b*36+a]>=0)continue;if(dx&&dy&&(!free(a,j)||!free(i,b)))continue;prev[b*36+a]=c;q.push(b*36+a)}}
 const out=[];if(prev[s]>=0){let c=s,g=0;while(c!=e&&g++<400){c=prev[c];out.push([c%36/2+.25,(c/36|0)/2+.25])}}out.push([tx,ty]);return out}
function go(a,x,y,then){a.path=route(a.x,a.y,x,y);a.then=then||null;a.cr=a.age===0||(a.age===1&&a.room=='A'&&Math.random()<.4);if(a.pose!='carry')a.pose='go'}
// ---- places ----
const SP=[ // x,y,room,pose,text,cap
 [2.2,1.3,'A','stand','おもちゃ棚をごそごそ中'],[3.3,1.35,'A','sit','ぬいぐるみをぎゅっ'],[6.1,4.1,'A','pool','ボールプールにすっぽり'],[6.7,4.6,'A','pool','ボールをぽいぽい投げてる'],[1.3,4.4,'A','sit','つみきに夢中'],[4.5,5.6,'A','sit','マットの上でごろごろ'],[1.2,2.3,'A','look','窓の外をじーっ'],[2.6,5.6,'A','sit','ガラガラをふってる'],
 [1.4,9.1,'B','sit','絵本をぺらぺら'],[1.4,10.3,'B','sit','絵本をよんでる'],[4.6,11.2,'B','sit','電車をじーっと見てる'],[6.6,10.1,'B','sit','電車をおいかけたい'],[5.6,8.35,'B','stand','おままごと中'],[6.4,8.35,'B','cheer','「どうぞ」ごっこ'],[3.3,13.05,'B','stand','テーブルでおえかき'],
 [10.4,8.6,'C','cheer','ピアノをばんばん'],[11.6,10.3,'C','sit','ラグでブロック'],[13,11.2,'C','sit','ラグで人形あそび'],[12,8.4,'C','slide','すべり台をすいーっ'],[8.8,9.4,'C','stand','棚からおもちゃを発掘'],[16.8,11.4,'C','run','あっちこっち走ってる'],[13.9,13.5,'C','stand','シールをぺたぺた'],[15,10.9,'C','stand','くつ箱をのぞいてる']];
const SEATA=[[2.3,3.2],[3.4,3.2],[1.8,3.9],[2.4,4.65],[3.6,4.65]],SEATB=[[2.8,11.4],[3.9,11.4],[2.9,12.95],[3.9,12.95],[1.95,12.1]],SEATC=[[13.5,12],[14.6,12],[13.6,13.55],[14.6,13.55],[15.45,12.7]];
const BEDA=[[.6,1.9],[2,1.9],[3.4,1.9],[.8,4.6],[3.5,4.7]],BEDB=[[1.1,8.1],[2.5,8.1],[3.9,8.1],[5.3,8.2],[5.3,11.1]],BEDC=[[9.2,9.1],[10.6,9.1],[12,9.1],[13.4,9.2],[11.3,11.5]];
const seat=(k,L)=>L[k.room][k.id-({A:0,B:5,C:10})[k.room]];const seats={A:SEATA,B:SEATB,C:SEATC},beds={A:BEDA,B:BEDB,C:BEDC};
const rnd=(a,b)=>a+Math.random()*(b-a);let mt=0; // mt = motion seconds
function sayFx(a,art,t=2.4){fx.push({a,art,t:mt+t})}
function placeKid(k,ph,snap){ // choose what to do now
 const set=(x,y,pose,txt,dur,face)=>{k.txt=txt;k.goal=pose;if(snap){k.x=x;k.y=y;k.path=[];k.pose=pose;k.z=0}else go(k,x,y,()=>{k.pose=pose;k.u=0});k.until=mt+dur;k.face=face;k.ph=ph};
 if(ph=='meet'){const inn=k.id<5,a=-.35+(inn?k.id/4:(k.id-5)/9)*3.7,r=inn?1.05:2.15;return set(12.2+Math.cos(a)*r,10.5+Math.sin(a)*r*.92,'sit','あさの会。みんなでおうた',999)}
 if(ph=='play'){const r=k.id;return set(9.7+(r%5)*1.25+rnd(-.2,.2),9.5+(r/5|0)*1.1+rnd(-.2,.2),day.playP=='run'?'run':k.age==0?'sit':day.playP,day.play+'であそんでる',day.playP=='run'?14:60)}
 if(ph=='lunch'||ph=='snack'){const s=seat(k,seats);return set(s[0],s[1],'eat',ph=='lunch'?'給食をもぐもぐ':'おやつの'+day.snackN+'をもぐもぐ',999)}
 if(ph=='nap'){const s=seat(k,beds);return set(s[0]+.55,s[1]+1,'sleep','すやすやおひるね中',999)}
 let L=SP.filter(s=>(s[2]==k.room?1:0)||Math.random()<(k.age?.3:.08));if(k.age==0)L=L.filter(s=>!['slide','run'].includes(s[3]));L=L.filter(s=>!kids.some(o=>o!=k&&o.sp==s));const s=L[Math.random()*L.length|0]||SP[k.id];k.sp=s;set(s[0]+rnd(-.12,.12),s[1]+rnd(-.1,.1),s[3],s[4],rnd(14,45))}
function kidTick(k,ph,m){if(k.st!='in')return;
 let p=ph;if(ph=='nap'){if(m<day.nap+k.napOff||m>day.napEnd+k.wake)p='free'}
 const it=items.find(i=>!i.full&&i.kids.length<4);if(it&&p=='free'&&!k.item&&Math.hypot(k.x-it.x,k.y-it.y)<7&&k.age+Math.random()*2>.4){it.kids.push(k);k.item=it;k.sp=null;const a=it.kids.length*1.6;k.txt=it.txt;go(k,it.x+Math.cos(a)*.7,it.y+Math.sin(a)*.6,()=>{k.pose=it.art=='awa'?'cheer':'sit';sayFx(k,'heart')});k.until=it.t;return}
 if(k.ph!=p||mt>k.until){k.item=null;if(k.ph!=p||p!='nap')placeKid(k,p)}
 if(!k.path.length&&p=='free'&&Math.random()<.0006*mm()){const r=Math.random();if(r<.18&&!k.cry){k.cry=mt+7;const s=sens.find(s=>s.st=='in'&&!s.busy);if(s){s.until=mt+8;s.txt='よしよし、だいじょうぶ';go(s,k.x+.5,k.y+.4,()=>{s.pose='hold';s.pose2=mt+3;sayFx(s,'heart');k.cry=0})}}else sayFx(k,['note','heart','bang'][Math.random()*3|0])}
 if(k.cry&&mt>k.cry)k.cry=0}
const NAPC=[[2.7,5.3],[3.2,11],[10.4,11.75],[15,11.65]],NAPD=[9.3,11.8]; // おひるね中の先生のいす（各部屋と事務机）
const BREAKS=[['pat','いすで寝顔を見守り中'],['phone','スマホで連絡帳の報告書づくり'],['rice','やっとお昼ごはん'],['tea','ちょっと休憩']];
function senTick(s,ph,m){if(s.st!='in'||s.busy)return;if(s.pose2&&mt>s.pose2){s.pose='stand';s.pose2=0}
 const set=(x,y,pose,txt,dur)=>{s.txt=txt;s.until=mt+dur;s.ph=key;go(s,x,y,()=>{s.pose=pose;if(ph=='nap')s.dir=-1})};
 let key=ph;if(ph=='nap')key='nap'+((s.id+Math.floor((m-day.nap+3)/((day.napEnd-day.nap)/4)))%4);
 if(s.ph==key&&mt<s.until)return;
 if(ph=='meet'){if(s.id==2)return set(10.6,8.35,'piano','ピアノで朝のうた',999);return set([14.4,9.6,0,14.6][s.id],[10,11.2,0,11.4][s.id],'sit','いっしょにおうた',999)}
 if(ph=='play')return set(rnd(9.4,14.6),rnd(9.3,11.6),Math.random()<.5?'cheer':'stand',day.play+'をリード中',rnd(8,20));
 if(ph=='walk')return set([8.8,12,14,4][hash(s.id,Math.floor(mt/20))*4|0]+rnd(0,.5),[11.9,10.5,11,11][s.id%4],Math.random()<.5?'phone':'wipe','おるすばん。おかたづけ中',rnd(10,20));
 if(ph=='lunch'||ph=='snack'){const p=[[4.6,3.9],[4.9,12.2],[12.7,12.8],[15.6,12.9]][s.id];return set(p[0],p[1],'stand',ph=='lunch'?'あーん、のお手伝い':'おやつをくばってる',rnd(20,40))}
 if(ph=='nap'){const q=+key[3],b=BREAKS[q];const p=q==1?NAPD:NAPC[s.id];return set(p[0],p[1],b[0],b[1],999)}
 if(ph=='end'){return set(16.8,9,'stand','おつかれさまでした',999)}
 const cls=kids.filter(k=>k.st=='in'&&k.room==['A','B','C','C'][s.id]);const all=cls.length?cls:kids.filter(k=>k.st=='in');
 if(!all.length)return set(rnd(9.4,14),rnd(9.4,11.5),m<540?'phone':'wipe',m<540?'連絡帳をチェック中':'おそうじ中',rnd(9,20));
 const k=all[Math.random()*all.length|0];const ps=[['stand','子どもたちを見守り中'],['sit','いっしょにあそんでる'],['cheer','いないいない、ばあ'],['phone','スマホで連絡帳にメモ']][Math.random()*3.4|0];set(k.x+rnd(.5,.8)*(Math.random()<.5?-1:1),k.y+rnd(.4,.8),ps[0],ps[1],rnd(9,24))}
const mm=()=>speed<=1?1:speed<=10?3.5:speed<=60?10:26;
function step(a,dt){ // follow path
 if(!a.path.length)return;const sp=a.kind=='sen'?1.7:a.spd||[.42,.62,1.15][a.age];let d=sp*dt;a.f+=dt*(a.kind=='sen'?7:5);
 while(d>0&&a.path.length){const p=a.path[0],dx=p[0]-a.x,dy=p[1]-a.y,l=Math.hypot(dx,dy);const sx=dx-dy;if(Math.abs(sx)>.05)a.dir=sx>0?1:-1;a.back=(dx+dy)<-.12;if(l<=d){a.x=p[0];a.y=p[1];a.path.shift();d-=l}else{a.x+=dx/l*d;a.y+=dy/l*d;d=0}}
 if(!a.path.length){a.back=false;const f=a.then;a.then=null;if(a.pose=='go')a.pose='stand';f&&f()}}
// ---- parents at the door ----
function parentO(p,rain){const n=day.n;const h=hash(n,p.seed,31);return{w:13,h:12,bw:p.papa?11:10,bh:12,lh:10,hs:p.papa?(h<.5?'short':'spiky'):['long','bob','tail','bun'][h*4|0],hc:['#33251f','#4a3026','#7a4a2c','#2c2733'][hash(n,p.seed,32)*4|0],top:(day.m>=11||day.m<=3?['#3a56a0','#c0592e','#4f8a3f','#7d4fa8','#d19a3a']:['#fff','#3f9be0','#f58a35','#5cb84f','#8f6fd6'])[hash(n,p.seed,33)*5|0],bot:['#3f4a63','#5a5470','#6b5b4a'][hash(n,p.seed,34)*3|0],shoe:'#e8e2d6',sleeve:day.m>=6&&day.m<=9?0:1,...(rain?{hat:'#ffd23f'}:{})}}
function startVisit(k,type){const free=sens.filter(s=>s.st=='in'&&!s.busy).sort((a,b)=>b.id-a.id);if(!free.length||visits.length>=2)return;
 const s=free[0];s.busy=1;s.path=[];const slot=visits.some(v=>v.slot==0)?1:0,src=type=='in'?k.par:k.par2;const end=Math.random()<.5?-7:25;
 const v={k,s,type,slot,car:src.car,ph:0,t:0,end,p:{kind:'par',o:parentO({...src,seed:k.id+(type=='in'?0:20)},wxNow()=='rain'),x:20.6,y:end,path:[],f:0,dir:1,pose:'stand',spd:2.1},vx:20.6,vy:end,ride:src.car!='walk',has:type=='in'?(src.car=='walk'?'p':'v'):'k'};
 k.st='visit';k.item=null;k.sp=null;k.path=[];visits.push(v);const py=[10.6,11.9][slot];v.py=py;v.p.path=[[20.6,py]];
 s.pose='go';if(type=='in'){s.txt='おむかえ準備';go(s,17.4,8.9+slot*.4,()=>{s.at=1})}else{s.txt=(k.ren?'れんくん':'')+'おむかえですよー';k.pose='stand';go(s,k.x+.3,k.y+.3,()=>{v.has='s';s.pose='carry';s.txt='だっこで玄関へ';go(s,16.6,10.45,()=>{s.pose='punch';v.pt=mt+1.3;sayFx(s,'bang',1.2)})})}}
function visitTick(v,dt){const{p,s,k}=v;step(p,dt);if(v.ride&&v.ph==0){v.vx=p.x;v.vy=p.y}if(v.ride&&v.ph==9){v.vx=p.x;v.vy=p.y}
 const Yd=8.9+v.slot*.4;const N=(n,t=0)=>{v.ph=n;v.t=mt+t};if(mt<v.t)return;
 if(v.pt&&mt>v.pt){v.pt=0;s.pose='carry';if(v.type=='out'){go(s,17.4,Yd,()=>{s.at=1})}else go(s,15,11.4,()=>{v.has='k';k.x=15;k.y=11.7;k.st='in';k.ph=null;k.pose='stand';s.busy=0;s.pose='stand';s.until=0;s.at=0;v.done1=1;sayFx(k,'note')})}
 if(v.ph==0&&!p.path.length){v.ride=false;v.parked=v.car!='walk';if(v.type=='in')v.has='p';p.pose=v.has=='p'?'carry':'stand';p.path=[[19.4,10.2],[18.75,Yd]];N(1)}
 else if(v.ph==1&&!p.path.length&&s.at){p.dir=-1;s.dir=1;p.back=true;p.pose=v.has=='p'?'hold':'stand';if(v.type=='out')s.pose='hold';N(2,1.4)}
 else if(v.ph==2){if(v.type=='in'){v.has='s';s.pose='carry';p.pose='cheer';sayFx(p,'heart');N(3,1.5)}else{v.has='p';p.pose='carry';s.pose='cheer';sayFx(k,'heart');N(3,1.5)}}
 else if(v.ph==3){p.back=false;if(v.type=='in'){s.at=0;s.txt='タイムカードをピッ';go(s,16.6,10.45,()=>{s.pose='punch';v.pt=mt+1.3;sayFx(s,'bang',1.2)});p.pose='stand'}else{s.busy=0;s.at=0;s.until=0;s.pose='stand'}
  p.path=v.car=='walk'?[[19.4,10],[20.6,10.4],[20.6,v.end]]:[[19.4,10.2],[20.6,v.py]];N(v.car=='walk'?9:4)}
 else if(v.ph==4&&!p.path.length){if(v.type=='out')v.has='v';v.parked=false;v.ride=true;p.pose='stand';p.path=[[20.6,v.end]];N(9)}
 else if(v.ph==9&&!p.path.length){v.gone=1;if(v.type=='out'){k.st='away';v.done1=1}}
 if(v.gone&&v.done1)visits=visits.filter(q=>q!=v)}
// ---- snapping to any moment ----
function snap(){const m=tod(T);if(!day||day.n!=dnum(T)){makeDay(T);dayChanged()}const ph=phase(m);visits=[];items=[];fx=[];if(!pass.length){addPass();pass[0].y=rnd(-4,22)}
 for(const k of kids){k.path=[];k.then=null;k.cry=0;k.item=null;k.ph=null;k.sp=null;k.z=0;const on=ph!='closed'&&m>=k.arr+.05&&m<k.dep;k.st=!on?'away':ph=='walk'?'walk':'in';if(k.st=='in'){let p=ph;if(ph=='nap'&&(m<day.nap+k.napOff||m>day.napEnd+k.wake))p='free';placeKid(k,p,true);if(p=='free')k.until=mt+rnd(5,30)}}
 sens.forEach((s,i)=>{s.path=[];s.then=null;s.busy=0;s.at=0;s.ph=null;s.until=0;s.pose='stand';s.st=ph=='closed'?'away':ph=='walk'&&i<3?'walk':'in';s.x=[3,4,10,14][i];s.y=[5.6,12.9,9.4,11.5][i];if(s.st=='in'){senTick(s,ph,m);if(s.path.length){const e=s.path[s.path.length-1];s.x=e[0];s.y=e[1];s.path=[];const f=s.then;s.then=null;f&&f()}}});lastPh=ph}
let lastPh='';
function tick(dt){const d=Math.min(dt,.1)*mm();mt+=d;const m=tod(T);if(day.n!=dnum(T))return snap();const ph=phase(m);
 passTick(d,m);
 if(ph!=lastPh){if(lastPh=='closed'&&ph!='closed')sens.forEach((s,i)=>{s.st='in';s.x=17.4;s.y=8.6+i*.3;s.ph=null;s.until=0});
  if(ph=='closed'){visits=[];kids.forEach(k=>k.st='away');sens.forEach(s=>s.st='away')}
  if(ph=='walk'){sens.forEach((s,i)=>{if(i<3&&!s.busy){s.busy=2;go(s,17.3,9,()=>{s.st='walk';s.busy=0})}});kids.forEach(k=>{if(k.st=='in'){k.st='out';k.item=null;k.txt='おさんぽに出発';k.spd=1.5;go(k,17.3,9,()=>{k.st='walk'})}})}
  if(lastPh=='walk'){[...kids,...sens].forEach((k,i)=>{if(k.st=='walk'||k.st=='out'){k.st='in';k.x=17.2;k.y=8.3+(i%4)*.4;k.path=[];k.ph=null;k.until=0;k.spd=0}})}
  lastPh=ph}
 if(ph!='closed'){for(const k of kids){if(k.st=='away'&&m>=k.arr&&m<k.dep-20&&ph!='walk'&&ph!='nap')startVisit(k,'in');else if(k.st=='in'&&m>=k.dep)startVisit(k,'out');
   if(k.st=='out')step(k,d);else{kidTick(k,ph,m);if(k.st=='in')step(k,d)}
   if(!k.path.length&&k.st=='in'){k.f+=d*3;if(k.pose=='run'){k.spd=0;go(k,rnd(9.2,16.8),rnd(9.4,12),()=>k.pose='run')}
    if(k.pose=='slide'){k.u=(k.u||0)+d*.38;const u=k.u%1;if(u<.35){k.x=12.2+u*1.6;k.y=8.95;k.z=u/.35*16}else if(u<.5){k.x=13;k.y=8.5;k.z=16}else if(u<.7){const q=(u-.5)/.2;k.x=13.1+q*1.7;k.y=8.5;k.z=16*(1-q)}else{const q=(u-.7)/.3;k.x=14.8-q*2.6;k.y=9.2;k.z=0;k.dir=-1}}else k.z=0}else k.z=0}
  for(const s of sens){senTick(s,ph,m);if(s.st=='in')step(s,d);s.f+=d*2}}
 for(const v of visits)visitTick(v,d);
 fx=fx.filter(f=>f.t>mt);items.forEach(i=>{if(mt>i.t)i.kids.forEach(k=>{k.item=null;k.until=0})});items=items.filter(i=>mt<=i.t)}
// ---- people walking past ----
let pass=[],passAt=6,passN=0;
function addPass(){const m=tod(T),r=Math.random(),school=(m>420&&m<495)||(m>880&&m<1020),cold=day.m>=11||day.m<=3,pick=a=>a[Math.random()*a.length|0];
 const kind=school&&r<.3?'pupil':r<.42?'walk':r<.56?'granny':r<.7?'dog':r<.82?'jog':'bike';const man=Math.random()<.5;
 const o={w:13,h:12,bw:man?11:10,bh:12,lh:10,hs:pick(man?['short','spiky']:['long','bob','tail']),hc:pick(['#33251f','#4a3026','#7a4a2c','#2c2733']),top:pick(cold?['#5b6a8f','#b5795a','#7a8a6a','#8f4f5a','#3f4a63']:['#fff','#3f9be0','#f27a9f','#5cb84f','#ffc42e']),bot:pick(['#3f4a63','#5a5470','#6b5b4a']),shoe:'#e8e2d6',sleeve:day.m>=6&&day.m<=9?0:1};
 if(kind=='granny')Object.assign(o,{hs:'bun',hc:'#b9b5c0',bh:11,lh:8,top:'#a58bb8',bot:'#6d5b6b',glasses:1});if(kind=='pupil')Object.assign(o,{h:11,bw:9,bh:9,lh:7,top2:pick(['#e5484d','#4a78d6']),hat:'#ffd23f'});if(kind=='jog')Object.assign(o,{top:'#7be0c0',bot:'#2b2238',shoe:'#ff8f70'});else if(cold&&kind!='pupil'&&Math.random()<.4)o.hat='knit';
 const way=Math.random()<.5?1:-1,far=kind!='bike'&&Math.random()<.3;pass.push({kind:'pass',type:kind,id:90+passN++%9,o,way,x:far?29.2:21.7,y:way>0?-9:32,sp:{walk:1.15,granny:.6,dog:.95,jog:2.4,bike:3.2,pupil:1.2}[kind],f:0,dir:way>0?-1:1,back:way<0,pose:'go',path:[]})}
function passTick(d,m){for(const p of pass){p.y+=p.way*p.sp*d;p.f+=d*(p.type=='jog'?10:p.type=='granny'?4:6)}pass=pass.filter(p=>p.y>-10&&p.y<33);
 if(mt>passAt){const late=m<330||m>1380;if(pass.length<6&&!(late&&Math.random()<.85))addPass();passAt=mt+rnd(8,18)}}
// ---- rare visitors ----
const RARE=[['neko','のらねこ','お庭にふらっと来る'],['shiba','しばいぬ','歩道をおさんぽ中'],['kamo','カルガモ親子','4月〜7月、歩道に'],['chou','ちょうちょ','春と秋のはじめ、お庭に'],['fuusen','まいごの風船','ふわふわ空を横ぎる'],['hato','はと','入口のちかくに'],['mai','かたつむり','6〜7月、または雨の日'],['kabuto','カブトムシ','7〜8月、お庭の木に'],['yuki','ゆきだるま','冬のお庭に'],['tanuki','たぬき','夜の芝生に'],['obake','ちびおばけ','消灯後のりす組に'],['ufo','UFO','夜空に。どこから来た？'],['santa','サンタさん','12月20〜25日'],['oni','おに','2月1〜3日'],['yakiimo','やきいも屋さん','10〜2月の道路に'],['shoubou','しょうぼう車','道路をかけぬける']];
let rares=[];
function makeRares(){const n=day.n,m=day.m,a=day.a,w=day.w;const ok={neko:1,shiba:1,kamo:m>=4&&m<=7,chou:(m>=3&&m<=5)||m==9,fuusen:1,hato:1,mai:m==6||m==7||w.am=='rain'||w.pm=='rain',kabuto:m==7||m==8,yuki:m==12||m<=2,yakiimo:m>=10||m<=2,shoubou:1};
 const L=Object.keys(ok).filter(k=>ok[k]);const o=pickN(L.length,Math.min(6,L.length),n*7);rares=o.map((q,i)=>({k:L[q],a:480+i*100+hash(n,i,61)*40,b:0})).map(r=>({...r,b:r.a+58}));
 const nt=['tanuki','obake','ufo'];pickN(3,3,n*11).forEach((q,i)=>{const s=1110+i*110;rares.push({k:nt[q],a:s,b:s+85});rares.push({k:nt[q],a:i*110+10,b:i*110+90})});
 if(m==12&&a>=20&&a<=25)rares.push({k:'santa',a:660,b:705},{k:'santa',a:930,b:1040});if(m==2&&a<=3)rares.push({k:'oni',a:645,b:700},{k:'oni',a:930,b:1040})}
const rareNow=()=>{const m=tod(T);return rares.filter(r=>m>=r.a&&m<r.b&&!(day.closed&&['santa','oni'].includes(r.k)))};
// ---- diary of ren up to now ----
function diary(m){if(day.closed)return[];const h=(k,n)=>hash(day.n,k,91)*n|0,L=[];const A=(t,s)=>L.push([Math.round(t),s]);
 A(540,`${kids[0].par.papa?'パパ':'ママ'}とベビーカーで登園。きょうの服は「${kids[0].wearN}」`);
 A(552,['先生にだっこされてごきげん','ボールプールへ一直線','ちょっとだけ泣いて、すぐ笑った','くつ箱が気になるもよう'][h(1,4)]);A(575,['あさの会。おうたで手をぱちぱち','あさの会。タンバリンを独占','あさの会。となりの子の足をさわってた'][h(2,3)]);
 if(day.walk){A(day.walk,'みんなでおさんぽに出発');A(day.walk+14+h(3,8),['はとをゆびさして「あっ！」','でんしゃに手をふった','ワンワンと目があった','風でまゆげがおでこになった'][h(4,4)]);A(day.walk+36+h(5,10),['すべり台を先生といっしょに3回','砂をにぎってはなさない','落ちてた葉っぱをおみやげに'][h(6,3)]);A(day.walkEnd,'園にもどって手をごしごし')}
 else A(602,`きょうは「${day.play}」。${['まざりたくてハイハイで突進','まねっこして大わらい','道具をなめようとして止められた'][h(7,3)]}`);
 A(705,`給食は${day.menu}。${['ぜんぶ食べた！','半分こぼした','おかわりの顔をしてた','スプーンを自分で持った'][h(8,4)]}`);A(day.nap+kids[0].napOff,['とんとん2分でねむった','ねむる前にひと暴れ','くまをぎゅっとしたままおやすみ'][h(9,3)]);A(day.napEnd+kids[0].wake,['ねぐせ満点でおはよう','にこにこで起きた','まだ半分ねてる'][h(10,3)]);
 A(day.snack+4,`おやつは${day.snackN}。${['両手もち','ひとくちが大きい','となりのも見てる'][h(11,3)]}`);A(day.snack+50+h(12,20),['うさぎ組に遠征してピアノをばんばん','電車のラグで30分すわりこみ','たっちして、いっぽ、にほ','つみきを2こ積んでドヤ顔'][h(13,4)]);
 A(1080,`${kids[0].par2.papa?'パパ':'ママ'}がおむかえ。だっこでバイバイ`);return L.filter(l=>l[0]<=m)}
