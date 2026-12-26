// ---- calendar ----
const DAY=864e5,MIN=6e4;const jst=()=>Date.now()+9*36e5;
let T=jst(),live=false,speed=1,game=true; // game＝1日10分。live＝本当の時計と同じ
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
// ---- 天気：日付で決まるさいころ。同じ日付なら、いつ見ても同じ ----
// ほとんど晴れ。雨は年に約1割（6月は多め、12〜2月は雪）。台風は7〜10月だけ、年に1〜3回
const WXN={sunny:'はれ',cloudy:'くもり',rain:'あめ',snow:'ゆき'};
// 台風：年に1〜3回。行事の日は外し、7日以上あける
const tyC={};
function tyDays(y){if(tyC[y])return tyC[y];const h=hash(y,55),c=h<.15?1:h<.6?2:3,L=[],a=dnum(Date.UTC(y,6,1));for(let i=0;L.length<c&&i<99;i++){const n=a+(hash(y,i,56)*123|0);if(!closed(n*DAY)&&!evOf(n*DAY)&&!L.some(k=>Math.abs(k-n)<7))L.push(n)}return tyC[y]=L}
let wxC=null; // 1日ぶんおぼえておく（毎コマ呼ばれるため）
function wxDay(t){const n=dnum(t);if(wxC?.n===n)return wxC.w;const m=D(t).getUTCMonth(),w={am:'sunny',pm:'sunny'};
 if(tyDays(D(t).getUTCFullYear()).includes(n)){w.am=w.pm='rain';w.typhoon=true}else if(hash(n,51)<(m==5?.2:.09)){const k=m==11||m<2?'snow':'rain',h=hash(n,52);if(h<.7)w.am=k;if(h<.4||h>=.7)w.pm=k} // 1日中4割・午前3割・午後3割
 wxC={n,w};return w}
const wxName=k=>day.typhoon?'たいふう':WXN[k];
// 晴れの日のおさんぽは3日に2日くらい。おさんぽは5日、お部屋あそびは3日より続けない（雨が続くときは別）
// 2010年から順に決めておぼえるので、同じ日付ならいつも同じ
const WK=new Set();let wkN=14610,wkW=0,wkP=0;
const wetAM=n=>wxDay(n*DAY).am!='sunny';
function walkDay(t){const N=dnum(t);for(;wkN<=N;wkN++){const d=wkN*DAY;if(closed(d))continue;if(evOf(d)){wkW=wkP=0;continue}
  if(!wetAM(wkN)){let r=0;for(let k=openDay(wkN+1);wetAM(k)&&!evOf(k*DAY);k=openDay(k+1))r++; // このあと雨が続く日数
   if(wkP+1+r>3||wkW<5&&hash(wkN,57)<.68){WK.add(wkN);wkW++;wkP=0;continue}}
  wkP++;wkW=0}return WK.has(N)}
const wxNow=()=>{const w=wxDay(T);return tod(T)<720?w.am:w.pm};
// ---- people of the day ----
const KIDS=[ // room A,B,C ; age 0/1/2
 {ren:1,r:'A',age:1,o:{hs:'ren',hc:'#6b4630',h:12,skin:'#ffdcbf'}},
 {r:'A',age:0,o:{hs:'fluff',hc:'#5a3d2b',bh:6}},{r:'A',age:1,o:{hs:'choro',hc:'#33262a',skin:'#fbd0a8'}},
 {r:'A',age:0,o:{hs:'curl',hc:'#8a5632',bh:6}},{r:'A',age:1,o:{hs:'antenna',hc:'#4a3226'}},
 {r:'B',age:1,o:{hs:'short',hc:'#4a3226',lh:5}},{r:'B',age:1,o:{hs:'twin',hc:'#6b4630',lh:5}},{r:'B',age:1,o:{hs:'bob',hc:'#2f2a35',lh:5}},{r:'B',age:1,o:{hs:'spiky',hc:'#6b4630',lh:5,skin:'#fbd0a8'}},{r:'B',age:1,o:{hs:'bun',hc:'#7a4a2c',lh:5}},
 {r:'C',age:2,o:{hs:'spiky',hc:'#33251f',lh:6,bh:8}},{r:'C',age:2,o:{hs:'short',hc:'#7a4a2c',lh:6,bh:8,skin:'#f9cda4'}},{r:'C',age:2,o:{hs:'tail',hc:'#4a3026',lh:6,bh:8}},{r:'C',age:2,o:{hs:'short',hc:'#2b2430',lh:6,bh:8}},{r:'C',age:2,o:{hs:'long',hc:'#8a5632',lh:6,bh:8}}];
const MENU=['カレーライスとバナナ','しらすごはんと豆腐のみそ汁','うどんとかぼちゃの煮もの','鮭のやわらか焼きとおかゆ','ハンバーグとブロッコリー','トマトの蒸しパンとシチュー','肉じゃがとわかめスープ','親子丼とほうれん草','ミートソースとコーンスープ','たらのあんかけとにんじん','チャーハンと春雨スープ','さつまいもごはんと豚汁'];
const snackArt={
 'バナナ':'.....n/....yy/n..yyy/yyyyy/.ooo',
 '赤ちゃんせんべい':'.ttt../twtwtt/ttttwt/.oottt',
 'さつまいもスティック':'..y..y/.yv.yv/yv.yv/v..v',
 'ヨーグルト':'wwwwww/.ssss./.bwwb./.bbbb.',
 'りんごの煮たの':'r...r/ryy.ry/.ryyry/..rrr',
 'ミルクプリン':'..r../.www./.wtw./wwwww/lllll',
 'きなこトースト':'.nnnn./nttytn/nyttyn/.nttn./.nnnn.',
 'みかん':'..gd./.ooo./oyooo/ooooo/.ooo.',
 'いちご':'..g.g./.dggd./rrwrrr/rrryrr/.ryrr./..rr..',
 'かぼちゃ蒸しパン':'..ooo./.yyoyo/oyyyyo/.dgdg./.dddd.',
 'おにぎり':'..ww../.wwww./wwwwww/wwKKww/llKKll',
 'ホットケーキ':'..yy../otttto/nnnnnn/otttto/nnnnnn',
 'にんじんマフィン':'..gg./.ooo./oytyo/.ptp./.ppp.',
 'ぶどうゼリー':'..gg../.vvvv./.vwvv./vvvvvv/.bbbb.',
 'チーズサンド':'y...../wwy.../yywwy./ooyyww/wwwooy',
 'スイカ':'..rr../.rKrr./rrrKrr/wwwwww/.dddd.',
 'メロン':'g....g/gyyyyg/.gggg./.dddd.',
 'ココアクッキー':'.nnnn./ntnKtn/nnKnnn/nKntKn/.nnnn.',
 'いちごサンド':'wwwwww/wrrwrr/wggwgg/wwwwww/tttttt',
 'さくらんぼゼリー':'..dr../.prpp./.pwpp./pppppp/.rrrr.'
};
const SNACK=Object.keys(snackArt);
const PLAY=[['リトミック','cheer'],['おえかき','sit'],['ねんどあそび','sit'],['絵本のよみきかせ','sit'],['からだ体操','cheer'],['新聞紙びりびり','sit'],['風船バレー','cheer'],['楽器あそび','sit'],['シールぺたぺた','sit'],['かけっこ','run']];
const MPLAY={1:'おもちつきごっこ',2:'まめまきごっこ',3:'おひなさま作り',4:'さくらの手形アート',5:'こいのぼり作り',6:'てるてるぼうず作り',7:'たなばた飾り作り',8:'水あそび',9:'おつきみだんご作り',10:'かぼちゃのお面作り',11:'おちばアート',12:'クリスマス飾り作り'};
let day=null,kids=[],sens=[],visits=[],items=[],fx=[];
function pickN(n,k,seed){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=hash(seed,i,9)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,k)}
function wear(i,n,m){if(i==0){const b=Math.floor(n/10);return{...RENW[pickN(10,10,b)[((n%10)+10)%10]]}}
 const top=['#f0555a','#3f9be0','#ffc42e','#5cb84f','#8f6fd6','#f58a35','#fff','#ec5f95'][hash(n,i,1)*8|0],bot=['#2f5bb5','#5a4593','#b56f2f','#2a8573','#d4525a','#46527a'][hash(n,i,2)*6|0];const r=hash(n,i,3);return{top,bot,...(r<.25?{top2:'#fff'}:r<.45?{deco:'dot'}:r<.6?{deco:'star'}:r<.75?{deco:'overall'}:{})}}
function makeDay(t){const n=dnum(t),d=D(t),m=d.getUTCMonth()+1,a=d.getUTCDate(),w=wxDay(t),R=(k,x,y)=>x+hash(n,k,77)*(y-x);
 const nap=750+Math.round(R(1,0,60)),napEnd=nap+Math.round(R(2,90,120));const ev=evOf(t),walk=w.am=='sunny'&&!ev&&walkDay(t)?Math.round(R(3,592,630)):0;
 const sp=hash(n,5)<.35;const pl=PLAY[hash(n,6)*PLAY.length|0];const summer=m>=6&&m<=9,cold=m==12||m<=2;
 day={n,m,a,ev,closed:closed(t),w,typhoon:!!w.typhoon,nap,napEnd,walk,walkEnd:walk+60,snack:Math.max(900,napEnd+10),menu:MENU[hash(n,7)*MENU.length|0],snackN:SNACK[hash(n,8)*SNACK.length|0],play:ev?ev.n:sp?MPLAY[m]:pl[0],playP:ev?ev.pose||'sit':sp?(m==8?'cheer':'sit'):pl[1],xmas:m==12&&a>=18&&a<=25,oni:m==2&&a<=3};
 kids=KIDS.map((k,i)=>{const c=wear(i,n,m);const nm=c.n;delete c.n;const papa=hash(n,i,21)<.5,q=hash(n,i,22);
  return{id:i,kind:'kid',ren:!!k.ren,room:k.r,age:k.age,o:{...k.o,...c,sleeve:summer?0:1,...(day.xmas?{hat:'santa'}:day.oni?{hat:'oni'}:{}),...evHat(ev,i)},wearN:nm,arr:i==0?540:480+Math.round(hash(n,i,23)*56),dep:i==0?1080:1050+Math.round(hash(n,i,24)*32),
  par:{papa,car:i==0?'stroller':q<.2?'walk':q<.7?'bike':'stroller'},par2:{papa:hash(n,i,25)<.5,car:i==0?'stroller':q<.2?'walk':q<.7?'bike':'stroller'},
  napOff:hash(n,i,26)*9-2,wake:hash(n,i,27)*10-7,st:'away',x:17,y:9,dir:1,path:[],until:0,pose:'stand',f:0,z:0}});
 // ベビーカーの親は毎日5人以上。うち3人は園に置いていき、残りは持ち帰る
 {const o=pickN(kids.length,kids.length,n*31+5).map(i=>kids[i]);let c=kids.filter(k=>k.par.car=='stroller').length;for(const k of o)if(c<5&&k.par.car!='stroller'){k.par.car=k.par2.car='stroller';c++}
  o.filter(k=>k.par.car=='stroller').slice(0,3).forEach((k,j)=>{k.park=j})}
 sens=pickN(10,4,n*3+1).map((q,i)=>({id:i,kind:'sen',who:q,o:{...TEACH[q],sleeve:summer?0:1,...(day.xmas?{hat:'santa'}:{}),...evHat(ev,i)},st:'away',x:17,y:9,dir:1,path:[],until:0,pose:'stand',f:0,z:0}));
 famDay(n);if(game)gameVisits(n);visits=[];items=[];fx=[];makeRares()}
// ---- phases ----
function phase(m){if(day.closed||m<465||m>=1095)return'closed';if(m<570)return'free';if(m<590)return'meet';
 if(day.walk){if(m>=day.walk&&m<day.walkEnd)return day.back?'free':'walk';if(m<day.walk||m<690)return'free'}else{if(m<600)return'free';if(m<670)return'play';if(m<690)return'free'}
 if(m<735)return'lunch';if(m<day.nap-3)return'free';if(m<day.napEnd+3)return'nap';if(m<day.snack)return'free';if(m<day.snack+25)return'snack';if(m<1092)return'free';return'end'}
// ---- 1日10分の時計 ----
// 朝7:58に始まり、閉園のあと短い夜を見せて、次の開園日の朝へ。場面ごとに「何秒で見せるか」を決め、残りの時間で合わせる（お迎えの待ちを入れて約10分）
const G0=478,G1=1180,GSEC=570,realN=()=>dnum(jst());
function gamePlan(){const L=[[G0,545,50],[570,590,16],day.walk?[day.walk,day.walkEnd,70]:[600,670,day.ev?100:65],[690,735,55],[day.nap,day.napEnd,85],[day.snack,day.snack+25,35],[day.snack+25,1095,160],[1095,G1,25]];
 const min=G1-G0-L.reduce((n,q)=>n+q[1]-q[0],0),sec=GSEC-L.reduce((n,q)=>n+q[2],0);return{L,rest:min/sec}}
// いま1秒で何分進めるか
function gameRate(m){if(day.closed)return 1.7;const p=day.plan||=gamePlan();
 if(neo)return m>day.napEnd-14?0:50/180; // れんくんが転がっている間は、ゆっくり
 {const r=walkRate(m);if(r!=null)return r} // おさんぽの行き帰り（walk.js）
 if(m>=1089&&m<1092&&(visits.length||kids.some(k=>k.st=='in'))&&(day.holdT=(day.holdT||0)+1)<4000)return 0; // 全員のお迎えが終わるまで閉めない
 const q=p.L.find(q=>m>=q[0]&&m<q[1]);return q?(q[1]-q[0])/q[2]:p.rest}
const openDay=n=>{for(let i=0;i<60&&closed(n*DAY);i++)n++;return n};
const gameMorning=n=>openDay(n)*DAY+G0*MIN;
// 送り迎え：朝はれんくんと3人だけが後から来る。夕方は順番に帰り、れんくんが最後
function gameVisits(n){const o=pickN(14,14,n*41+3).map(i=>kids[i+1]);o.forEach((k,i)=>{k.arr=i<3?482+i*17:470;k.dep=day.snack+28+i*(1062-day.snack-28)/13})}
function gameStep(dt){const m=tod(T);T+=dt*gameRate(m)*MIN;const e=tod(T);nightFade(e>=G1-9&&m<G1);if(dnum(T)==day.n&&m<G1&&e>=G1){T=gameMorning(day.n+1);snap();gdSave();nightFade(false);const d=D(T);toast(`おはよう！ ${d.getUTCMonth()+1}月${d.getUTCDate()}日の 朝`)}}
// ---- grid path ----
const cell=v=>Math.floor(v*2);// ひよこ組のボールプール。遊ぶ子だけが入り、ほかの人はよけて歩く
const poolAt=(i,j)=>i>=10&&i<15&&j>=6&&j<11;
let yardOn=false,bedBlk=null;const free=(i,j)=>!poolAt(i,j)&&!bedBlk?.has(j*36+i)&&!(i<2&&j>=15&&j<=22)&&i>=0&&j>=0&&i<36&&j<28&&!BLK[j*36+i]&&(yardOn||!(i>=16&&j<14));
// お庭との出入りはドア(i=29)だけ
const wallCut=(i,j,a,b)=>(i>=16||a>=16)&&(j<14)!=(b<14)&&!(i==29&&a==29);
// おひるねの終わりごろ、先に起きた子や差し入れが、まだ寝ている子の布団に乗らないようにする
function bedTick(ph,m){if(ph!='nap'||m<day.napEnd-9){bedBlk=null;return}bedBlk=new Set();for(const k of kids)if(k.st=='in'&&k.pose=='sleep'){const[x,y]=seat(k,beds);for(let j=cell(y);j<=cell(y+1.85);j++)for(let i=cell(x);i<=cell(x+1.1);i++){const a=i/2+.25,b=j/2+.25;if(a>x-.05&&a<x+1.15&&b>y-.05&&b<y+1.9)bedBlk.add(j*36+i)}}}
function near(x,y){let bi=0,bd=1e9;for(let j=0;j<28;j++)for(let i=0;i<36;i++)if(free(i,j)){const d=(i/2+.25-x)**2+(j/2+.25-y)**2;if(d<bd){bd=d;bi=j*36+i}}return bi}
function route(x,y,tx,ty){const s=near(x,y),e=near(tx,ty);const prev=new Int16Array(1008).fill(-1);const q=[e];prev[e]=e;for(let h=0;h<q.length&&prev[s]<0;h++){const c=q[h],i=c%36,j=c/36|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+dx,b=j+dy;if(!free(a,b)||prev[b*36+a]>=0||wallCut(i,j,a,b))continue;if(dx&&dy&&(!free(a,j)||!free(i,b)))continue;prev[b*36+a]=c;q.push(b*36+a)}}
 const out=[];if(prev[s]>=0){let c=s,g=0;while(c!=e&&g++<400){c=prev[c];out.push([c%36/2+.25,(c/36|0)/2+.25])}}out.push([tx,ty]);return out}
function go(a,x,y,then){if(a.pose=='tunnel')outTunnel(a);if(a.pose=='house'){a.x=5.9;a.pk=false} // ドアから出る
 yardOn=a.kind=='sen'||a.room=='C';
 // 行き先が手前の壁や家具の中にならないようにする
 if(x<17.9&&y>13.3&&y<16)y=13.3;if(a.kind=='sen'&&x>0&&x<17.9&&y<14&&!free(cell(x),cell(y))){const c=near(x,y);x=c%36/2+.25;y=(c/36|0)/2+.25}
 if(a.kind!='sen'&&poolAt(cell(x),cell(y))&&a.sp?.[3]!='pool'){const c=near(x,y);x=c%36/2+.25;y=(c/36|0)/2+.25}
 a.path=route(a.x,a.y,x,y);yardOn=false;a.then=then||null;a.cr=a.ren?!a.toddle:a.age===0||(a.age===1&&a.room=='A'&&Math.random()<.6);a.rest=0;a.restEvery=0;if(a.ren&&a.st=='in'){const n=Math.floor(pathLen(a)/ROOM_SPAN);if(n)a.restEvery=a.restIn=pathLen(a)/(n+1)}if(a.pose!='carry')a.pose='go'}
// れんは部屋の端から端くらい動くごとに一回座って休む
const ROOM_SPAN=6;
function pathLen(a){let x=a.x,y=a.y,l=0;for(const p of a.path){l+=Math.hypot(p[0]-x,p[1]-y);[x,y]=p}return l}
// ---- places ----
const SP=[ // x,y,room,pose,text,cap
 [2.2,1.3,'A','stand','おもちゃ棚をごそごそ中'],[3.3,1.35,'A','sit','ぬいぐるみをぎゅっ'],[6.1,4.1,'A','pool','ボールプールにすっぽり'],[6.7,4.6,'A','pool','ボールをぽいぽい投げてる'],[1.3,4.4,'A','sit','つみきに夢中'],[4.5,5.6,'A','sit','マットの上でごろごろ'],[1.2,2.3,'A','look','窓の外をじーっ'],[2.6,5.6,'A','sit','ガラガラをふってる'],[4.6,.9,'A','tunnel','トンネルをくぐりぬけ中'],
 [1.4,9.1,'B','sit','絵本をぺらぺら'],[1.4,10.3,'B','sit','絵本をよんでる'],[5.9,9.9,'B','house','おうちで いないいない…ばあ！'],[3.55,10.95,'B','sit','「ばあ！」をわくわく待ってる'],[5.95,11.95,'B','sit','おうちの窓をじーっ'],[6.35,10.7,'B','stand','おうちをトントン'],[5.6,8.35,'B','stand','おままごと中'],[6.4,8.35,'B','cheer','「どうぞ」ごっこ'],[3.3,13.05,'B','stand','テーブルでおえかき'],
 [10.4,8.6,'C','cheer','ピアノをばんばん'],[11.6,10.3,'C','sit','ラグでブロック'],[13,11.2,'C','sit','ラグで人形あそび'],[12,8.4,'C','slide','すべり台をすいーっ'],[8.8,9.4,'C','stand','棚からおもちゃを発掘'],[16.8,11.4,'C','run','あっちこっち走ってる'],[13.9,13.2,'C','stand','シールをぺたぺた'],[15,10.9,'C','stand','くつ箱をのぞいてる'],
 [9.9,3,'Y','sit','砂場でおやま作り'],[10.8,3.2,'Y','sit','砂場でトンネルほり'],[12.2,3.6,'Y','run','お庭でかけっこ'],[14.2,3.4,'Y','look','木を見あげてる'],[15.1,2.2,'Y','slide','お庭のすべり台をすいーっ'],[13.2,4,'Y','cheer','お庭でダンス'],[9.2,4.6,'Y','stand','むしさがし中'],
 [16.4,2.9,'Y','pool','プールでぱちゃぱちゃ','7-8'],[16.3,3,'Y','sit','おちばをばさーっ','9-11'],[15.4,3.6,'Y','cheer','しゃぼん玉をおいかけてる','3-6'],[15.6,3.6,'Y','stand','しろい息をはーっ','12-2']];
const inMon=(s,m)=>{if(!s)return true;const[a,b]=s.split('-').map(Number);return a<=b?m>=a&&m<=b:m>=a||m<=b};
const canYard=k=>k.room=='C'&&phase(tod(T))=='free'&&phase(tod(T)+1)=='free'&&wxNow()!='rain'&&tod(T)>=480&&tod(T)<SUN[day.m-1][1]*60-20;
const roomOf=(a,b)=>a>=16?(b<14?'Y':'C'):b>=14?'B':'A';
const SEATA=[[2.3,3.2],[3.4,3.2],[1.8,3.9],[2.4,4.65],[3.6,4.65]],SEATB=[[2.8,11.4],[3.9,11.4],[2.9,12.95],[3.9,12.95],[1.95,12.1]],SEATC=[[13.5,11.5],[14.6,11.5],[13.6,13.05],[14.6,13.05],[15.45,12.2]];
const BEDA=[[.6,1.9],[2,1.9],[3.4,1.9],[.8,4.6],[3.5,4.7]],BEDB=[[1.1,8.1],[2.5,8.1],[3.9,8.1],[5.3,8.2],[5.3,11.1]],BEDC=[[9.2,9.1],[10.6,9.1],[12,9.1],[13.4,9.2],[11.3,11.5]];
const seat=(k,L)=>L[k.room][k.id-({A:0,B:5,C:10})[k.room]];const seats={A:SEATA,B:SEATB,C:SEATC},beds={A:BEDA,B:BEDB,C:BEDC};
const rnd=(a,b)=>a+Math.random()*(b-a);let mt=0; // mt = motion seconds
// ---- トンネル：片方から入り、中を進み、反対から出る。毎回向きが逆になる ----
const TUNL=4.6,TUNR=7.4,TUNY=.9;
function outTunnel(k){if(k.tin)k.x=k.x<5.6?TUNL:TUNR;k.y=TUNY;k.tin=k.pk=false;k.tcrawl=false}
function tunnelTick(k,d){k.u=(k.u||0)+d;const q=k.u%8.4,fwd=Math.floor(k.u/8.4)%2==0;
 let t;if(q<1)t=q*.25;else if(q<3.4)t=.25+(q-1)/2.4*.53;else if(q<5)t=.78;else if(q<6)t=.78+(q-5)*.22;else t=1;
 k.x=fwd?TUNL+(TUNR-TUNL)*t:TUNR-(TUNR-TUNL)*t;k.y=TUNY;k.dir=fwd?1:-1;k.tcrawl=q<6;k.tin=k.x>5.25&&k.x<6.84;
 const pk=fwd&&q>=3.4&&q<5;
 if(pk&&!k.pk)for(const o of[...kids,...sens])if(o!==k&&o.st=='in'&&!o.path.length&&!o.busy&&!['sleep','tunnel'].includes(o.pose)&&Math.hypot(o.x-7.2,o.y-1.8)<2.8){o.laugh=mt+1.7;sayFx(o,Math.random()<.6?'heart':'note',1.7)}
 k.pk=pk;if(q<6&&k.until<mt+.2)k.until=mt+.2}
// ---- つたい歩き：つかまったまま、物の端から端へ横に歩く。端に着くか、人がいたら向きを変える ----
const blocked=(k,v)=>{const A=k.cAx||'x',B=A=='x'?'y':'x';return[...kids,...sens].some(o=>o!==k&&o.st=='in'&&Math.abs(o[B]-k[B])<.55&&Math.abs(o[A]-v)<.65&&Math.abs(o[A]-v)<Math.abs(o[A]-k[A]))};
function cruise(k,d){k.side=0;if(k.u<1.6||!k.span)return;
 if(k.cPause>0){k.cPause-=d;return}
 const A=k.cAx||'x',nx=k[A]+k.cDir*.2*d;
 if(nx<k.span[0]||nx>k.span[1]||blocked(k,nx)){k.cDir*=-1;k.cPause=rnd(.8,1.8);return}
 k[A]=nx;k.cT+=d;k.side=1+(Math.floor(k.cT/.3)%4);
 if((k.cLeft-=d)<=0){k.cLeft=rnd(2.4,4.8);k.cPause=rnd(.6,1.6)}}
// ---- 特別な差し入れ：足けりの車は同じ部屋の中を走りまわり、ケーキは火を吹き消すたびに近くの人が拍手 ----
function giftTick(i,d){const k=i.kids[0],on=k&&k.item===i&&!k.path.length;if(!on)return;
 if(i.art=='kart'&&k.pose=='ride'){
  if(!i.path?.length){const r=roomOf(cell(i.x),cell(i.y));for(let n=0;n<40;n++){const a=Math.random()*36|0,b=Math.random()*27|0;if(free(a,b)&&roomOf(a,b)==r&&Math.hypot(a/2-i.x,b/2-i.y)>1.5){i.path=route(i.x,i.y,a/2+.25,b/2+.25);if(i.path.every(p=>roomOf(cell(p[0]),cell(p[1]))==r))break;i.path=[]}}}
  let m=1.5*d;while(m>0&&i.path?.length){const[x,y]=i.path[0],l=Math.hypot(x-i.x,y-i.y),sx=(x-i.x)-(y-i.y);if(Math.abs(sx)>.05)i.dir=sx>0?1:-1;if(l<=m){i.x=x;i.y=y;i.path.shift();m-=l}else{i.x+=(x-i.x)/l*m;i.y+=(y-i.y)/l*m;m=0}}
  k.x=i.x;k.y=i.y}
 if(i.art=='cake'){if(!i.u)kids.filter(o=>o!==k&&o.st=='in'&&(o.ph=='free'||o.ph=='play')&&!o.cry&&!o.spd&&!['sleep','tunnel','house','slide'].includes(o.pose)).sort((a,b)=>Math.hypot(a.x-i.x,a.y-i.y)-Math.hypot(b.x-i.x,b.y-i.y)).slice(0,3).forEach((o,n)=>{const c=near(i.x+[1.1,.2,-1][n],i.y+[-.3,-1.1,-.9][n]);o.sp=null;o.txt='ケーキを見にきたよ';o.until=mt+30;go(o,c%36/2+.25,(c/36|0)/2+.25,()=>{o.pose='sit'})});
  i.u=(i.u||0)+d;const out=i.u%11>7;if(out&&!i.out){sayFx(k,'heart');for(const o of[...kids,...sens])if(o!==k&&o.st=='in'&&!o.path.length&&!o.busy&&!['sleep','tunnel','house'].includes(o.pose)&&Math.hypot(o.x-i.x,o.y-i.y)<3.4){o.laugh=mt+3;sayFx(o,Math.random()<.5?'note':'heart',2)}}i.out=out;k.txt=out?'ケーキの火を ふーっ！':i.txt}}
function sayFx(a,art,t=2.4){fx.push({a,art,t:mt+t})}
// つかまり立ちの場所：[x, y, 名前, 低い物か, 動ける範囲の始まり, 終わり, 動く向き, 物のうしろに立つか, 顔の向き]
// ひよこ組の4つは手前に立って背中を向ける（兄弟：顔は見えないでいい）。あとの2つは棚のうしろに立ち、顔が見える
const supportPlaces=[
 [2.2,1.2,'おもちゃ棚',false,1.75,3.7,'x',false,1],
 [3.05,4.8,'低い机',true,2.6,4.05,'x',false,1],
 [7.34,8.6,'まんなかの棚',false,7.7,10.3,'y',true,1],
 [15.12,8.6,'くつ箱',false,7.65,8.45,'y',true,1],
 [6.25,5.8,'ボールプールのふち',true,5.75,7.15,'x',false,1],
 [6.1,1.8,'トンネル',false,5.65,6.85,'x',false,1]
];
// うさぎ組のピンクの机（x13.1〜 y11.7〜）に重ならない位置にする
const offTable=(x,y)=>x>12.7&&y>11.1?11.1:y;
// みんなの活動は、クラスごとに自分の部屋でやる。制作は給食と同じ机の席、それ以外は床。かけっこだけは広いうさぎ組
const CRAFT=/作り|アート|おえかき|ねんど|びりびり|ぺたぺた/;
const FLOOR={A:[[1.3,2.2],[2.7,2.3],[4.1,2.4],[1.5,5.5],[4.3,5.4]],B:[[1.5,9.2],[2.7,10.2],[1.5,10.6],[5.6,11.9],[6.9,11.9]],C:[[10,9.4],[11.5,9.2],[10.4,11.7],[11.6,10.9],[13,10.4]]};
const LEAD=[[[4.7,3.6],[1.2,3.1],[4.7,4.7]],[[4.9,12.6],[3.4,10.9],[4.8,11.1]],[[12.6,12.4],[10.7,10.1],[12.7,11.2]],[[16.2,12.8],[14.6,10.4],[16.2,11.4]]];
// 制作の席：机の奥と左に並び、手前はあける（机の上で作っている物が見えるように）
const DESK={A:[2,3.4],B:[2.4,11.6],C:[13.1,11.7]},AROUND=[[.2,-.35],[1.1,-.35],[2,-.35],[-.4,.55],[0,1.35]];
const CSEAT=Object.fromEntries(Object.entries(DESK).map(([r,[x,y]])=>[r,AROUND.map(([a,b])=>[x+a,y+b])]));
const CLEAD=[[[4.7,3.8],[1.2,3.1],[4.8,4.7]],[[5.1,12],[1.6,11.1],[5.1,12.9]],[[12.1,11.2],[12,10.4],[11.9,12.2]],[[15.8,12.2],[15.9,12.9],[16.2,11.4]]];
// 混みすぎないように散らばる。いないいないハウスの前は通り道なので、家で遊ぶ子のほかは2人まで
const doorway=(x,y)=>x>5.2&&x<7.6&&y>8.8&&y<12.3;
const others=me=>[...kids,...sens].filter(o=>o!==me&&o.st=='in');
const roomN=(r,me)=>kids.filter(o=>o!==me&&o.st=='in'&&(([x,y])=>roomOf(cell(x),cell(y))==r)(goal(o))).length;
const packed=(x,y,me)=>{const g=others(me).map(goal);let n=0;for(const[a,b]of g){const l=Math.hypot(a-x,b-y);n+=l<.75?4:l<1.2?1.5:0}if(doorway(x,y)&&g.filter(q=>doorway(...q)).length>=2)n+=6;return n};
const least=(L,f)=>{const c=L.map(f),m=Math.min(...c),B=L.filter((_,i)=>c[i]<=m+.01);return B[Math.random()*B.length|0]};
// 1日10分のとき、給食・おひるね・おやつの前は、ひよこ組は自分の部屋で遊ぶ（ハイハイだと遠くから間に合わない）
const homeTime=k=>{const m=tod(T);return game&&k.room=='A'&&(wkSoon(m)||(m>=650&&m<690)||(m>=735&&m<day.nap)||(m>=day.napEnd-10&&m<day.snack))};
function placeKid(k,ph,snap){ // choose what to do now
 const set=(x,y,pose,txt,dur,face)=>{k.txt=txt;k.goal=pose;if(snap){k.x=x;k.y=y;k.path=[];k.pose=pose;k.z=0}else go(k,x,y,()=>{k.pose=pose;k.u=0;if(ph=='free')k.until=mt+dur;if(pose=='support'){k.dir=k.sDir||1;k.until=mt+.9+rnd(10,30)}});k.until=!snap&&ph=='free'&&k.path.length?Infinity:mt+dur;k.face=face;k.ph=ph};
 if(ph=='meet'){const p=seat(k,FLOOR);return set(p[0],p[1],'sit','あさの会。みんなでおうた',999)}
 if(ph=='play'&&day.playP!='run'){const s=day.ev||CRAFT.test(day.play)?seat(k,CSEAT):seat(k,FLOOR);return set(s[0],s[1],k.ren||k.age==0?'sit':day.playP,day.ev?(k.ren?day.ev.ren:day.ev.kid):k.ren?(CRAFT.test(day.play)?day.play+'を となりで見てる':'座ってみんなとあそんでる'):day.play+(CRAFT.test(day.play)?'のまっさいちゅう':'であそんでる'),999)}
 if(ph=='play'&&game&&k.room=='A'){const p=seat(k,FLOOR);return set(p[0],p[1],'sit','お部屋で からだを ゆらゆら',999)} // かけっこの日も、給食に間に合うように自分の部屋で
 if(ph=='play'){if(k.ren)return set(9.7,9.5,'sit','座ってみんなとあそんでる',60);const r=k.id,x=9.7+(r%5)*1.25+rnd(-.2,.2);return set(x,offTable(x,9.5+(r/5|0)*.85+rnd(-.2,.2)),day.playP=='run'?'run':k.age==0?'sit':day.playP,day.play+'であそんでる',day.playP=='run'?14:60)}
 if(ph=='lunch'||ph=='snack'){const s=seat(k,ph=='lunch'?CSEAT:seats);return set(s[0],s[1],'eat',ph=='lunch'?'給食をもぐもぐ':'おやつの'+day.snackN+'をもぐもぐ',999)}
 if(ph=='nap'){const s=seat(k,beds);return set(s[0]+.55,s[1]+1,'sleep','すやすやおひるね中',999)}
 if(k.ren){
  if(!snap && !homeTime(k) && (k.renSpot===0 || (k.rooms?.length===0 && mt>=(k.shelfAt||0)))){
   const idx=k.nextSupport??0;
   const [px,py,name,low,x0,x1,ax,behind,sd]=supportPlaces[idx],left=Math.random()<.5,at=left?x0+.05:x1-.05,x=ax=='x'?at:px,y=ax=='x'?py:at;k.cAx=ax;k.behind=behind;k.sDir=sd;
   k.span=[x0,x1];k.cDir=left?1:-1;k.cT=0;k.cPause=0;k.cLeft=rnd(2.4,4.8);k.side=0;
   k.nextSupport=(idx+1)%supportPlaces.length;
   k.renSpot=-1;k.sp=idx===0?SP[0]:null;k.supportName=name;k.lowGrip=low;
   k.shelfAt=mt+34;k.rooms=null;
   return set(x,y,'support',name+'につかまって、よいしょ！',17);
  }
  if(snap){k.renSpot=0;k.sp=SP[5];return set(4.5,5.6,'sit',SP[5][4],12)}
  k.renSpot=-1;
 }
 // Shuffle all rooms once per round, preferring a change of scenery.
 if(snap||!k.rooms?.length){
  k.rooms=['A','B','C'];if(canYard(k))k.rooms.push('Y','Y');
  for(let n=k.rooms.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[k.rooms[n],k.rooms[j]]=[k.rooms[j],k.rooms[n]]}
  if(k.rooms[k.rooms.length-1]===k.lastRoom)k.rooms.reverse()
 }
 let room=k.rooms.pop();if(homeTime(k))room='A';if(room=='Y'&&!canYard(k))room='C';if(!k.ren&&!snap&&room!='Y'&&roomN(room,k)>=5)room=least(['A','B','C'],r=>roomN(r,k));k.lastRoom=room;
 const options=SP.filter(s=>s[2]===room&&inMon(s[5],day.m)&&(!(k.ren||k.age===0)||!['run','slide','stand','cheer'].includes(s[3])));
 const vacant=options.filter(s=>k.sp!==s&&!kids.some(o=>o!==k&&o.sp===s));
 const pool=vacant.length?vacant:options;
 const spot=snap?pool[Math.floor(Math.random()*pool.length)]:least(pool,s=>s[3]=='house'?0:Math.floor(packed(s[0],s[1],k)/2));k.sp=spot;k.slideO=room=='Y'?[3.1,-7.1]:[0,0];
 let x=spot[0]+rnd(-.1,.1),y=spot[1]+rnd(-.08,.08);
 if(!vacant.length){
  const around=[];yardOn=room=='Y';
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
   const a=cell(x)+i,b=cell(y)+j;
   if(free(a,b)&&roomOf(a,b)===room&&(room!='Y'||b<9))around.push([a/2+.25,b/2+.25])
  }
  yardOn=false;if(around.length)[x,y]=least(around,q=>packed(q[0],q[1],k));
  k.sp=null;return set(x,y,'sit','ガラガラをふってる',rnd(9,16))
 }
 return set(x,y,spot[3],spot[4],rnd(10,22))
}
function kidTick(k,ph,m){if(k.st!='in')return;
 let p=ph;if(ph=='nap'){if(m<day.nap+k.napOff||m>day.napEnd+k.wake)p='free'}
 if(k.lastRoom=='Y'&&p=='free'&&wxNow()=='rain')k.until=0; // 雨が降ってきたら中に入る
 const it=k.ren&&items.find(i=>!i.kids.length&&!(i.wait>mt));
 // つかまり立ちのあとも必ず床に座る
 if(k.ren){if(k.sitT>mt)return;if(k.pose=='support'&&!k.path.length&&(k.ph!=p||mt>k.until||it)){k.pose='sit';k.txt='ちょこんと座ってひと休み';k.sitT=mt+(it?.art=='oball'?1.2:rnd(4,8));return}}
 if(it&&(p=='free'||p=='play')&&!k.item&&!(k.rest>0)){it.kids.push(k);k.item=it;k.sp=null;const a=it.kids.length*1.6;k.txt=it.txt;if(['mokuba','kart'].includes(it.art))go(k,it.x,it.y,()=>{k.pose='ride';sayFx(k,'heart')});else go(k,it.x+Math.cos(a)*.7,it.y+Math.sin(a)*.6,()=>{k.pose=['awa','fusen'].includes(it.art)?'cheer':'sit';sayFx(k,'heart')});k.until=it.t;return}
 if(k.ph!=p||mt>k.until){k.item=null;if(k.ph!=p||p!='nap')placeKid(k,p)}
 if(!k.path.length&&p=='free'&&Math.random()<.0006*mm()){const r=Math.random();if(r<.18&&!k.cry){k.cry=mt+7;const s=sens.find(s=>s.st=='in'&&!s.busy);if(s){s.until=mt+8;s.txt='よしよし、だいじょうぶ';go(s,k.x+(k.ren?-.8:.5),k.y+(k.ren?.2:.4),()=>{s.pose='hold';s.pose2=mt+3;sayFx(s,'heart');k.cry=0})}}else sayFx(k,['note','heart','bang'][Math.random()*3|0])}
 if(k.cry&&mt>k.cry)k.cry=0}
const NAPC=[[2.7,5.3],[3.2,11],[10.4,11.75],[15.7,11.65]],NAPD=[16.9,11.9]; // おひるね中の先生のいす（各部屋と事務机）
const BREAKS=[['pat','いすで寝顔を見守り中'],['phone','スマホで連絡帳の報告書づくり'],['rice','やっとお昼ごはん'],['tea','ちょっと休憩']];
// ---- れんを隠さない：(ax,ay)に立つ人が、画面の上で(x,y)の子の手前にかぶるか ----
const hides=(ax,ay,x,y,tall)=>{const dy=(ax+ay-x-y)*8,dx=Math.abs(ax-ay-x+y)*16;return dy>=0&&dy<(tall?36:20)&&dx<(tall?17:15)};
const goal=a=>a.path.length?a.path[a.path.length-1]:[a.x,a.y];
// (x,y)に近くて、同じ部屋で、ok を満たすあいている場所
function spotNear(x,y,room,ok){let best=null,bd=1e9;for(let j=0;j<28;j++)for(let i=0;i<36;i++){if(!free(i,j)||roomOf(i,j)!=room)continue;const a=i/2+.25,b=j/2+.25,c=Math.hypot(a-x,b-y)+ok(a,b);if(c<bd){bd=c;best=[a,b]}}return best}
const crowd=(a,b,me)=>[...kids,...sens].reduce((n,o)=>{if(me.includes(o)||o.st!='in')return n;const[x,y]=goal(o),l=Math.hypot(x-a,y-b);return n+(l<.85?3:0)},0);
// 先生の立つ場所：れんにかぶるなら、すぐ横へずらす
function clearOfRen(s,x,y){const k=kids[0];if(k.st!='in')return[x,y];const[a,b]=goal(k);if(!hides(x,y,a,b,1))return[x,y];return spotNear(x,y,roomOf(cell(x),cell(y)),(p,q)=>(hides(p,q,a,b,1)?20:0)+crowd(p,q,[s]))||[x,y]}
// 差し入れを置く場所：れんも品物も、だれにも隠れない所
function giftSpot(k){const room=roomOf(cell(k.x),cell(k.y)),others=[...kids,...sens].filter(o=>o!==k&&o.st=='in').map(o=>[...goal(o),o.kind=='sen']);if(evv)others.push([...EVSTOP[evv.room],true]);
 return spotNear(k.x+.4,k.y+.3,room,(a,b)=>{let c=0;for(const[x,y,t]of others){if(hides(x,y,a,b+.6,t))c+=6;if(hides(x,y,a,b,t))c+=4;const l=Math.hypot(x-a,y-b-.3);if(l<1)c+=5}if(room=='A'&&b>4.8||room!='A'&&b>12.4)c+=3;if(!free(cell(a),cell(b+.6)))c+=4;if(room=='A'&&a>4.9&&b>2.4)c+=30;return c})||[k.x+.8,k.y+.6]}
function senTick(s,ph,m){if(s.st!='in'||s.busy)return;if(s.pose2&&mt>s.pose2){s.pose='stand';s.pose2=0}
 if((ph=='free'||ph=='play')&&!s.path.length&&!s.pose2&&mt>(s.asideAt||0)){const k=kids[0];if(k.st=='in'&&!k.path.length&&k.pose!='sleep'&&hides(s.x,s.y,k.x,k.y,1)){s.asideAt=mt+3;const p=clearOfRen(s,s.x,s.y),z=s.pose;if(Math.hypot(p[0]-s.x,p[1]-s.y)>.2){go(s,p[0],p[1],()=>{s.pose=z});return}}}
 const set=(x,y,pose,txt,dur)=>{if(ph=='free'||ph=='play')[x,y]=clearOfRen(s,x,y);s.txt=txt;s.until=mt+dur;s.ph=key;go(s,x,y,()=>{s.pose=pose;if(ph=='nap')s.dir=-1})};
 let key=ph;if(ph=='nap')key='nap'+((s.id+Math.floor((m-day.nap+3)/((day.napEnd-day.nap)/4)))%4);
 if(ph=='free'&&s.id<3&&wkSoon(m)&&m>=day.walk-9)key='pre';
 if(s.ph==key&&mt<s.until)return;
 if(key=='pre')return set(...WREADY[s.id],'stand','おさんぽの したく中',99);
 if(ph=='meet'){if(s.id==2)return set(10.6,8.35,'piano','ピアノで朝のうた',999);const p=[[4.7,3.6],[3.4,10.9],0,[14.6,10.4]][s.id];return set(p[0],p[1],'sit','いっしょにおうた',999)}
 if(ph=='play'&&day.playP!='run'){const p=(day.ev||CRAFT.test(day.play)?CLEAD:LEAD)[s.id][Math.random()*3|0];return set(p[0],p[1],Math.random()<.5?'cheer':'stand',day.play+'をリード中',rnd(12,25))}
 if(ph=='play')return set(rnd(9.4,14.6),rnd(9.3,11.1),Math.random()<.5?'cheer':'stand',day.play+'をリード中',rnd(8,20));
 if(ph=='walk')return set([8.8,12,14,4][hash(s.id,Math.floor(mt/20))*4|0]+rnd(0,.5),[11.9,10.5,11,11][s.id%4],Math.random()<.5?'phone':'wipe','おるすばん。おかたづけ中',rnd(10,20));
 if(ph=='lunch'||ph=='snack'){const p=(ph=='lunch'?[[4.9,2.6],[5.3,10.9],[16,10.8],[11.9,10.6]]:[[4.6,3.9],[4.9,12.2],[12.7,12.8],[15.6,12.9]])[s.id];return set(p[0],p[1],'stand',ph=='lunch'?'あーん、のお手伝い':'おやつをくばってる',rnd(20,40))}
 if(ph=='nap'){const q=+key[3],b=BREAKS[q];const p=q==1?NAPD:NAPC[s.id];return set(p[0],p[1],b[0],b[1],999)}
 if(ph=='end'){return set(16.8,9,'stand','おつかれさまでした',999)}
 const cls=kids.filter(k=>k.st=='in'&&k.room==['A','B','C','C'][s.id]);const all=cls.length?cls:kids.filter(k=>k.st=='in');
 if(!all.length)return set(rnd(9.4,14),rnd(9.4,11.5),m<540?'phone':'wipe',m<540?'連絡帳をチェック中':'おそうじ中',rnd(9,20));
 const far=all.filter(k=>!sens.some(o=>o!==s&&o.st=='in'&&(([x,y])=>Math.hypot(x-k.x,y-k.y)<1.6)(goal(o)))),k=(far.length?far:all)[Math.random()*(far.length||all.length)|0];const ps=[['stand','子どもたちを見守り中'],['sit','いっしょにあそんでる'],['cheer','いないいない、ばあ'],['phone','スマホで連絡帳にメモ']][Math.random()*3.4|0];const at=least(Array.from({length:10},(_,i)=>{const yy=k.y+(i<6?rnd(.4,.8):rnd(-.9,-.5));return[k.x+rnd(.6,1.1)*(i%2?-1:1),inYard(k)?Math.min(yy,4.6):yy]}),q=>packed(q[0],q[1],s));set(at[0],at[1],ps[0],ps[1],rnd(9,24))}
const mm=()=>speed<=1?1:speed<=10?3.5:speed<=60?10:26;
// Count only time spent moving. A stride cycle has two footfalls.
function renMotion(a,dt){
 if(a.gaitLeft==null){a.nextSteps=3;a.gaitLeft=9*.38*3;a.toddle=false;a.gaitTime=0}
 while(dt>=a.gaitLeft){
  dt-=a.gaitLeft;a.gaitTime=0;
  if(a.toddle){a.toddle=false;a.gaitLeft=9*.38*(a.nextSteps=1+Math.floor(Math.random()*5))}
  else{a.toddle=true;a.gaitLeft=.38*(a.nextSteps||3)}
 }
 a.gaitTime+=dt;a.gaitLeft-=dt;a.cr=!a.toddle;
 a.f=a.gaitTime*(a.cr?5:2/.38);
}
// れんは、少し歩いたあとは必ず床に座る
function renSit(a){a.cr=true;a.rest=rnd(4,8);a.restIn=a.restEvery;a.pose='sit';a.back=false}
// 歩く向き。次の点ではなく1マス先の進む方向で決める（点に着くたびに一瞬振り返るのを防ぐ）
function face(a){let x=a.x,y=a.y,r=1;for(const p of a.path){const l=Math.hypot(p[0]-x,p[1]-y);if(l>=r){x+=(p[0]-x)/l*r;y+=(p[1]-y)/l*r;break}x=p[0];y=p[1];r-=l}
 const dx=x-a.x,dy=y-a.y,l=Math.hypot(dx,dy);if(l<.001||(a.going&&(l<.4||mt-a.turnT<.4)))return;
 const u=(dx+dy)/l,s=(dx-dy)/l,b=u<-.1?true:u>.1?false:!!a.back,d=s>.1?1:s<-.1?-1:a.dir;
 if(!a.going||b!=!!a.back||d!=a.dir)a.turnT=mt;a.back=b;a.dir=d;a.going=true}
function step(a,dt){ // follow path
 if(!a.path.length)return;
 if(a.rest>0){a.rest-=dt;a.f+=dt*3;if(a.rest<=0){a.rest=0;a.pose='go'}return}
 const sp=a.kind=='sen'?a.spd||1.7:a.spd||[.42,.62,1.15][a.age];let d=sp*dt;if(a.restEvery){a.restIn-=d;if(a.restIn<=0&&a.path.length>1){a.restIn=a.restEvery;a.rest=rnd(4,8);a.pose='sit';a.back=false;return}}if(a.ren){const tw=a.toddle;renMotion(a,dt);if(tw&&!a.toddle&&a.st=='in')return renSit(a)}else a.f+=dt*(a.kind=='sen'?7:5);
 while(d>0&&a.path.length){const p=a.path[0],dx=p[0]-a.x,dy=p[1]-a.y,l=Math.hypot(dx,dy);if(l<=d){a.x=p[0];a.y=p[1];a.path.shift();d-=l}else{a.x+=dx/l*d;a.y+=dy/l*d;d=0}}
 if(a.path.length)face(a);
 if(!a.path.length&&a.ren&&a.toddle&&a.st=='in'){a.toddle=false;a.gaitTime=0;a.gaitLeft=9*.38*(a.nextSteps=1+Math.floor(Math.random()*5));a.path=[[a.x,a.y]];return renSit(a)}
 if(!a.path.length){const b=a.back,f=a.then;a.then=null;if(a.pose=='go')a.pose='stand';f&&f();if(a.path.length){a.back=b;face(a)}else{a.back=a.pose=='run'&&b;a.going=false}}}
// ---- parents at the door ----
function parentO(p,rain){if(p.fam)return famO(p.fam);const n=day.n;const h=hash(n,p.seed,31);return{w:13,h:12,bw:p.papa?11:10,bh:12,lh:10,hs:p.papa?(h<.5?'short':'spiky'):['long','bob','tail','bun'][h*4|0],hc:['#33251f','#4a3026','#7a4a2c','#2c2733'][hash(n,p.seed,32)*4|0],top:(day.m>=11||day.m<=3?['#3a56a0','#c0592e','#4f8a3f','#7d4fa8','#d19a3a']:['#fff','#3f9be0','#f58a35','#5cb84f','#8f6fd6'])[hash(n,p.seed,33)*5|0],bot:['#3f4a63','#5a5470','#6b5b4a'][hash(n,p.seed,34)*3|0],shoe:'#e8e2d6',sleeve:day.m>=6&&day.m<=9?0:1,...(rain?{hat:'#ffd23f'}:{})}}
const PARKX=19.75,parkY=k=>11.32+k.park*1.15; // たたんだベビーカーの置き場
function startVisit(k,type){const free=sens.filter(s=>s.st=='in'&&!s.busy).sort((a,b)=>b.id-a.id);const act=game?visits.filter(v=>v.ph!=9):visits;if(!free.length||act.length>=2)return; // 1日10分のときは、帰り道に入ったら次の人が来てよい
 const s=free[0];s.busy=1;s.path=[];const slot=act.some(v=>v.slot==0)?1:0,src=type=='in'?k.par:k.par2;const end=k.ren?33:Math.random()<.5?-7:25; // れんくんの家は、園を出て画面の左下のほう
 const v={k,s,type,slot,car:src.car,ph:0,t:0,end,p:{kind:'par',o:parentO({...src,seed:k.id+(type=='in'?0:20)},wxNow()=='rain'),x:21.6,y:end,path:[],f:0,dir:1,pose:'stand',spd:2.1},vx:21.6,vy:end,park:k.park!=null&&(type=='in'||k.parked),ride:src.car!='walk'&&!(k.parked&&type=='out'),has:type=='in'?(src.car=='walk'?'p':'v'):'k'};
 if(k.pose=='house'){k.x=5.9;k.pk=false}if(k.pose=='tunnel')outTunnel(k);
 k.st='visit';k.item=null;k.sp=null;k.path=[];visits.push(v);const py=[10.6,11.9][slot];v.py=py;v.p.path=[[21.6,py]];famJoin(v);
 s.pose='go';if(type=='in'){s.txt='おむかえ準備';go(s,17.4,8.9+slot*.4,()=>{s.at=1})}else{s.txt=(k.ren?'れんくん':'')+'おむかえですよー';k.pose='stand';go(s,k.x+.3,k.y+.3,()=>{v.has='s';s.pose='carry';s.txt='だっこで玄関へ';go(s,16.6,10.45,()=>{s.pose='punch';v.pt=mt+1.3;sayFx(s,'bang',1.2)})})}}
function visitTick(v,dt){const{p,s,k}=v;step(p,dt);if(v.ride&&v.ph==0){v.vx=p.x;v.vy=p.y}if(v.ride&&v.ph==9){v.vx=p.x;v.vy=p.y}famTick(v,dt);
 const Yd=8.9+v.slot*.4;const N=(n,t=0)=>{v.ph=n;v.t=mt+t};if(mt<v.t)return;
 if(v.pt&&mt>v.pt){v.pt=0;s.pose='carry';if(v.type=='out'){go(s,17.4,Yd,()=>{s.at=1})}else go(s,15,11.4,()=>{v.has='k';k.x=15;k.y=11.7;k.st='in';k.ph=null;k.pose='stand';s.busy=0;s.pose='stand';s.until=0;s.at=0;v.done1=1;sayFx(k,'note')})}
 if(v.ph==0&&!p.path.length){v.ride=false;v.parked=v.car!='walk'&&!(v.park&&v.type=='out');if(v.type=='in')v.has='p';p.pose=v.has=='p'?'carry':'stand';p.path=[[19.4,10.2],[18.75,Yd]];N(1)}
 else if(v.ph==1&&!p.path.length&&s.at){p.dir=-1;s.dir=1;p.back=true;p.pose=v.has=='p'?'hold':'stand';if(v.type=='out')s.pose='hold';N(2,1.4)}
 else if(v.ph==2){if(v.type=='in'){v.has='s';s.pose='carry';p.pose='cheer';sayFx(p,'heart');N(3,1.5)}else{v.has='p';p.pose='carry';s.pose='cheer';sayFx(k,'heart');N(3,1.5)}}
 else if(v.ph==3){p.back=false;if(v.type=='in'){s.at=0;s.txt='タイムカードをピッ';go(s,16.6,10.45,()=>{s.pose='punch';v.pt=mt+1.3;sayFx(s,'bang',1.2)});p.pose='stand'}else{s.busy=0;s.at=0;s.until=0;s.pose='stand'}
  p.path=v.car=='walk'?[[19.4,10],[21.6,10.4],[21.6,v.end]]:v.park&&v.type=='out'?[[19.6,10.2],[20.7,10.5],[20.6,parkY(k)]]:[[19.4,10.2],[21.6,v.py]];N(v.car=='walk'?9:4)}
 else if(v.park&&v.ph>=4&&v.ph<9){if(p.path.length)return;const y=parkY(k);
  if(v.type=='in'){ // たたんで、置いて、歩いて帰る
   if(v.ph==4){v.push=1;p.pose='hold';N(5,1.3)}
   else if(v.ph==5){v.parked=false;v.fold=1;p.path=[[20.6,y]];N(6)}
   else{v.fold=0;v.foot=1;k.parked=true;p.pose='stand';p.path=[[21.6,y],[21.6,v.end]];N(9)}}
  else if(v.ph==4){k.parked=false;v.fold=1;p.path=[[21.6,y]];N(5)} // 取って、広げて、乗せて帰る
  else if(v.ph==5){v.fold=0;v.push=1;v.parked=true;v.vx=21.6;v.vy=y;p.pose='hold';N(6,1.3)}
  else if(v.ph==6){v.has='v';p.pose='stand';sayFx(k,'heart');N(7,1)}
  else{v.parked=false;v.ride=true;p.path=[[21.6,v.end]];N(9)}}
 else if(v.ph==4&&!p.path.length){if(v.type=='out')v.has='v';v.parked=false;v.ride=true;p.pose='stand';p.path=[[21.6,v.end]];N(9)}
 else if(v.ph==9&&!p.path.length){v.gone=1;if(v.type=='out'){k.st='away';v.done1=1}}
 if(v.gone&&v.done1)visits=visits.filter(q=>q!=v)}
// ---- snapping to any moment ----
function snap(){const m=tod(T);if(!day||day.n!=dnum(T)){makeDay(T);dayChanged()}walkReset();const ph=phase(m);neoReset();visits=[];items=[];fx=[];if(!pass.length){addPass();pass[0].y=rnd(-4,22)}
 for(const k of kids){k.path=[];k.then=null;k.cry=0;k.item=null;k.ph=null;k.sp=null;k.z=0;const on=ph!='closed'&&m>=k.arr+.05&&m<k.dep;k.rest=0;k.sitT=0;k.st=!on?'away':ph=='walk'?'walk':'in';k.parked=on&&k.park!=null;if(k.st=='in'){let p=ph;if(ph=='nap'&&(m<day.nap+k.napOff||m>day.napEnd+k.wake))p='free';placeKid(k,p,true);if(p=='free')k.until=mt+(k.ren?1.8:rnd(5,30))}}
 sens.forEach((s,i)=>{s.path=[];s.then=null;s.busy=0;s.at=0;s.ph=null;s.until=0;s.pose='stand';s.st=ph=='closed'?'away':ph=='walk'&&i<3?'walk':'in';s.x=[3,4,10,14][i];s.y=[5.6,12.9,9.4,11.5][i];if(s.st=='in'){senTick(s,ph,m);if(s.path.length){const e=s.path[s.path.length-1];s.x=e[0];s.y=e[1];s.path=[];const f=s.then;s.then=null;f&&f()}}});lastPh=ph;evSnap(ph);walkSnap(ph)}
let lastPh='';
function tick(dt){const d=Math.min(dt,.1)*mm();mt+=d;const m=tod(T);if(day.n!=dnum(T))return snap();const ph=phase(m);
 passTick(d,m);
 if(ph!=lastPh){if(lastPh=='closed'&&ph!='closed')sens.forEach((s,i)=>{s.st='in';s.x=17.4;s.y=8.6+i*.3;s.ph=null;s.until=0});
  if(ph=='closed'){visits=[];kids.forEach(k=>{k.st='away';k.parked=false});sens.forEach(s=>s.st='away')}
  lastPh=ph}
 if(ph!='closed'){for(const k of kids){if(k.st=='away'&&m>=k.arr&&m<k.dep-20&&ph!='walk'&&ph!='nap')startVisit(k,'in');else if(k.st=='in'&&m>=k.dep&&!(game&&k.ren&&kids.some(o=>o!==k&&o.st=='in')))startVisit(k,'out');
   if(k.st=='out')step(k,d);else{kidTick(k,ph=='walk'?'free':ph,m);if(k.st=='in')step(k,d)}
   if(!k.path.length&&k.st=='in'){k.f+=d*3;if(k.pose=='support'){k.u=(k.u||0)+d;cruise(k,d);k.txt=k.supportName+(k.u<1?'につかまって、よいしょ！':k.u<1.6?'でつかまり立ち':'をつたって よこ歩き')}if(k.pose=='run'){k.spd=0;const Y=k.sp?.[2]=='Y';go(k,Y?rnd(11.8,16.8):rnd(9.2,16.8),Y?rnd(2.9,4.2):rnd(9.4,12),()=>k.pose='run')}
    if(k.pose=='tunnel')tunnelTick(k,d);
    if(k.pose=='house'){ // 入る→かくれる→窓から「ばあ！」
     k.u=(k.u||0)+d;k.x=5.9-Math.min(1,k.u/.7)*1.1;k.y=9.9;const pk=k.u>.7&&(k.u-.7)%5>3.3;
     if(pk&&!k.pk)for(const o of[...kids,...sens])if(o!==k&&o.st=='in'&&!o.path.length&&!o.busy&&o.pose!='sleep'&&Math.hypot(o.x-4.7,o.y-10.4)<2.6){o.laugh=mt+1.7;sayFx(o,Math.random()<.6?'heart':'note',1.7)}
     k.pk=pk}
    if(k.pose=='slide'){k.u=(k.u||0)+d*.38;const u=k.u%1;if(u<.35){k.x=12.2+u*1.6;k.y=8.95;k.z=u/.35*16}else if(u<.5){k.x=13;k.y=8.5;k.z=16}else if(u<.7){const q=(u-.5)/.2;k.x=13.1+q*1.7;k.y=8.5;k.z=16*(1-q)}else{const q=(u-.7)/.3;k.x=14.8-q*2.6;k.y=9.2;k.z=0;k.dir=-1}const O=k.slideO||[0,0];k.x+=O[0];k.y+=O[1]}else k.z=0}else k.z=0}
  for(const s of sens){senTick(s,ph=='walk'&&s.id<3?'free':ph,m);if(s.st=='in')step(s,d);s.f+=d*2}}
 walkTick(d,ph,m);
 for(const v of visits)visitTick(v,d);
 for(const i of items)giftTick(i,d);
 bedTick(ph,m);oballTick(d);neoTick(d,ph,m);evTick(d,ph,m);moriTick(d);leafTick(d);tyTick(d,ph,m);
 fx=fx.filter(f=>f.t>mt);items.forEach(i=>{if(mt>i.t)i.kids.forEach(k=>{k.item=null;k.until=0})});items=items.filter(i=>mt<=i.t)}
// ---- people walking past ----
let pass=[],passAt=6,passN=0;
function addPass(){const m=tod(T),r=Math.random(),school=(m>420&&m<495)||(m>880&&m<1020),cold=day.m>=11||day.m<=3,pick=a=>a[Math.random()*a.length|0];
 const kind=school&&r<.3?'pupil':r<.42?'walk':r<.56?'granny':r<.7?'dog':r<.82?(wxNow()=='rain'?'walk':'jog'):'bike'; // 雨の日はジョギングしない
 const man=Math.random()<.5;
 const o={w:13,h:12,bw:man?11:10,bh:12,lh:10,hs:pick(man?['short','spiky']:['long','bob','tail']),hc:pick(['#33251f','#4a3026','#7a4a2c','#2c2733']),top:pick(cold?['#5b6a8f','#b5795a','#7a8a6a','#8f4f5a','#3f4a63']:['#fff','#3f9be0','#f27a9f','#5cb84f','#ffc42e']),bot:pick(['#3f4a63','#5a5470','#6b5b4a']),shoe:'#e8e2d6',sleeve:day.m>=6&&day.m<=9?0:1};
 if(kind=='granny')Object.assign(o,{hs:'bun',hc:'#b9b5c0',bh:11,lh:8,top:'#a58bb8',bot:'#6d5b6b',smile:1});if(kind=='pupil')Object.assign(o,{h:11,bw:9,bh:9,lh:7,top2:pick(['#e5484d','#4a78d6']),hat:'#ffd23f'});if(kind=='jog')Object.assign(o,{top:'#7be0c0',bot:'#2b2238',shoe:'#ff8f70'});else if(cold&&kind!='pupil'&&Math.random()<.4)o.hat='knit';
 const way=Math.random()<.5?1:-1,far=kind!='bike'&&Math.random()<.3;pass.push({kind:'pass',type:kind,id:90+passN++%9,o,way,x:far?30.2:22.7,y:way>0?-9:32,sp:{walk:1.15,granny:.6,dog:.95,jog:2.4,bike:3.2,pupil:1.2}[kind],f:0,dir:way>0?-1:1,back:way<0,pose:'go',path:[]})}
const passTick=(d,m)=>streetTick(d,m); // 歩く人・横断歩道・車は street.js
// ---- rare visitors ----
const RARE=[['neko','のらねこ','お庭にふらっと来る'],['shiba','しばいぬ','歩道をおさんぽ中'],['kamo','カルガモ親子','4月〜7月、歩道に'],['chou','ちょうちょ','春と秋のはじめ、お庭に'],['fuusen','まいごの風船','ふわふわ空を横ぎる'],['hato','はと','入口のちかくに'],['mai','かたつむり','6〜7月、または雨の日'],['kabuto','カブトムシ','7〜8月、お庭の木に'],['yuki','ゆきだるま','冬のお庭に'],['tanuki','たぬき','夜の芝生に'],['obake','ちびおばけ','消灯後のりす組に'],['ufo','UFO','夜空に。どこから来た？'],['santa','サンタさん','12月20〜25日'],['oni','おに','2月1〜3日'],['yakiimo','やきいも屋さん','10〜2月の道路に'],['shoubou','しょうぼう車','道路をかけぬける']];
RARE.push(...ZK.map(z=>[z[0],z[1],z[2].replace(/お庭|手前の芝生/,'園のまわり')]));
let rares=[];
function makeRares(){const n=game?realN():day.n, // 1日10分でも、図鑑の顔ぶれは本当の1日で1組
  m=day.m,a=day.a,w=day.w;const ok={neko:1,shiba:1,kamo:m>=4&&m<=7,chou:(m>=3&&m<=5)||m==9,fuusen:1,hato:1,mai:m==6||m==7||w.am=='rain'||w.pm=='rain',kabuto:m==7||m==8,yuki:m==12||m<=2,yakiimo:m>=10||m<=2,shoubou:1};
 const wet=w.am=='rain'||w.pm=='rain',zs=ZK.filter(z=>inMon(z[4],m)&&(z[5]!='r'||wet));
 const L=[...Object.keys(ok).filter(k=>ok[k]),...zs.filter(z=>z[5]!='n').map(z=>z[0])];const o=pickN(L.length,Math.min(15,L.length),n*7);const K=o.map(q=>L[q]);const wr=zs.filter(z=>z[5]=='r').map(z=>z[0]);wr.filter(k=>!K.includes(k)).forEach((k,j)=>{let p=(n*5+j*4)%K.length;while(wr.includes(K[p]))p=(p+1)%K.length;K[p]=k}); // 雨の日だけの子は、雨の日には必ず来る
 rares=K.map((k,i)=>({k,a:465+i*42+Math.floor(hash(n,i,61)*12),b:0})).map(r=>({...r,b:r.a+52}));
 const nt=['tanuki','obake','ufo',...zs.filter(z=>z[5]=='n').map(z=>z[0])],no=pickN(nt.length,nt.length,n*11);for(let i=0;i<4;i++)rares.push({k:nt[no[i%nt.length]],a:1097+i*9,b:1172}); // 夜は19:40で終わるので、4組がつぎつぎに来る

 if(m==12&&a>=20&&a<=25)rares.push({k:'santa',a:660,b:705},{k:'santa',a:930,b:1040});if(m==2&&a<=3)rares.push({k:'oni',a:645,b:700},{k:'oni',a:930,b:1040})}
const visitKey=r=>[day.n,r.k,r.a].join(":");
const rareNow=()=>{const m=tod(T);return tyOn()&&m<TYCALM?[]:rares.filter(r=>!save.caught?.includes(visitKey(r))&&m>=r.a&&m<r.b&&!(day.closed&&['santa','oni'].includes(r.k)))};
// ---- diary of ren up to now ----
function diary(m){if(day.closed)return[];const h=(k,n)=>hash(day.n,k,91)*n|0,L=[];const A=(t,s)=>L.push([Math.round(t),s]);
 A(540,`${kids[0].par.papa?'パパ':'ママ'}とベビーカーで登園。きょうの服は「${kids[0].wearN}」`);
 A(552,['先生にだっこされてごきげん','ボールプールへ一直線','ちょっとだけ泣いて、すぐ笑った','くつ箱が気になるもよう'][h(1,4)]);A(575,['あさの会。おうたで手をぱちぱち','あさの会。タンバリンを独占','あさの会。となりの子の足をさわってた'][h(2,3)]);
 if(day.walk){A(day.walk,'みんなでおさんぽに出発');A(day.walk+14+h(3,8),['はとをゆびさして「あっ！」','でんしゃに手をふった','ワンワンと目があった','風でまゆげがおでこになった'][h(4,4)]);A(day.walk+36+h(5,10),['すべり台を先生といっしょに3回','砂をにぎってはなさない','落ちてた葉っぱをおみやげに'][h(6,3)]);A(day.walkEnd,'園にもどって手をごしごし')}
 else A(602,day.ev?`きょうは「${day.play}」。${day.ev.di}`:`きょうは「${day.play}」。${['まざりたくてハイハイで突進','まねっこして大わらい','道具をなめようとして止められた'][h(7,3)]}`);
 A(705,`給食は${day.menu}。${['ぜんぶ食べた！','半分こぼした','おかわりの顔をしてた','スプーンを自分で持った'][h(8,4)]}`);A(day.nap+kids[0].napOff,['とんとん2分でねむった','ねむる前にひと暴れ','くまをぎゅっとしたままおやすみ'][h(9,3)]);A(day.napEnd+kids[0].wake,['ねぐせ満点でおはよう','にこにこで起きた','まだ半分ねてる'][h(10,3)]);
 A(day.snack+4,`おやつは${day.snackN}。${['両手もち','ひとくちが大きい','となりのも見てる'][h(11,3)]}`);A(day.snack+50+h(12,20),['うさぎ組に遠征してピアノをばんばん','おうちの窓から「ばあ！」を連発','たっちして、いっぽ、にほ','つみきを2こ積んでドヤ顔'][h(13,4)]);
 A(1080,`${famName(kids[0].par2)}が おむかえに来た。ベビーカーでバイバイ`);if(tyOn())tyDiary(L);return L.filter(l=>l[0]<=m)}


