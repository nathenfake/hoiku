// ---- おさんぽの行き帰り ----
// wk.st：wait（送り迎えがすむのを待つ）→prep（だっこ・ならぶ）→go（出発）→win（おさんぽ画面）→back（帰り道）→in（お部屋へ）
// 動きはすべて mt で進める。時計(T)は gameRate から walkRate を見て合わせる
const WB=[16.75,15.65],WX=21.6,WL=WX-WB[0]; // バギーの置き場所／歩道でならぶ x／そこまでの長さ
const WOUT=12,WBACK=12,WSEC=[27,46,18];     // 行き・帰りに使う園の時間(分)／行き・画面・帰りの秒数
let wk=null,wkDir='+x';const wkPush={'+x':[-1.78,0],'-x':[1.78,0],'+y':[0,-1.78],'-y':[0,1.78]};
const wkOut=()=>!!wk&&wk.st!='wait',wkWin=()=>wk?.st=='win';
// 行き帰りは、れんカメラを止める（追いかけると、いつまでも画面から出ない）
const wkCam=()=>!!wk&&['go','win','back'].includes(wk.st);
const wkEnd=()=>day.walkEnd-(game?WBACK:Math.min(12,36*speed/60/mm())); // 画面を閉じて帰り始める時刻
function walkRate(m){if(!wk||m<day.walk||m>=day.walkEnd)return null;
 if(wk.st=='win')return Math.max(.2,(wkEnd()-wk.m0)/WSEC[1]);
 if(wk.st=='back'||wk.st=='in')return m<day.walkEnd-.2?(WBACK-.2)/WSEC[2]:0;
 return m<day.walk+WOUT?WOUT/WSEC[0]:0}
// おさんぽ画面の進みぐあい 0〜1
const walkU=m=>wk?Math.max(0,Math.min(1,(m-wk.m0)/Math.max(.1,wkEnd()-wk.m0))):0;
// ---- 道のり s：芝生→歩道→sg の向き(+1手前 -1奥)へ。組の子はバギーのうしろ(または前)に2人ずつ ----
const wkPos=(s,sg)=>s<WL?[WB[0]+s,WB[1]]:[WX,WB[1]+sg*(s-WL)],wkGap=i=>3+i*1.1,wkY=(i,s,sg)=>WB[1]+sg*(s-WL)-wkGap(i);
const wkSide=(p,j)=>WX+(p.length<2?0:j?.45:-.45);
const wkAlpha=y=>Math.max(0,Math.min(1,y>10?(33-y)/2:(y+11)/2)); // 引いた画面では、道の先でうすくなって消える
const wkSeen=(x,y,w,h,b)=>{const p=P(x,y),X=p[0]+view.ox,Y=p[1]+view.oy;return wkAlpha(y)>0&&X+w>0&&X-w<LO.width&&Y+b>0&&Y-h<LO.height};
const wkHid=(s,sg,n)=>{const[x,y]=wkPos(s,sg);if(wkSeen(x,y,50,78,34)||wkSeen(x,y-sg*1.78,20,46,6))return false;for(let i=0;i<n;i++)if(wkSeen(WX,wkY(i,s,sg),22,48,8))return false;return true};
// 全員が画面から出るのに近い方の道
function wkExit(n){const f=sg=>{let s=WL+2;while(s<WL+30&&!wkHid(s,sg,n))s+=.25;return s},a=f(1),b=f(-1);return b<a-3?[-1,b]:[1,a]}
// ---- 小道具 ----
const wkHead=(a,h)=>{a.dir=h=='+x'||h=='-y'?1:-1;a.back=h[0]=='-'};
const wkPut=(a,x,y,h,mv,d)=>{a.x=x;a.y=y;a.path=[];a.pose=mv?'go':'stand';if(mv)a.f+=d*9;wkHead(a,h)};
const wkSay=(a,t)=>{a.txt=t};
function wkWait(s,t,f){s.wt=mt+t;s.wf=f}
// 建物の外の点をたどってから、中を通って(x,y)へ
function wkIn(a,x,y,then){const X=a.x,Y=a.y,L=Y>11?[[20.8,Math.min(Y,15.2)],[20.8,10.3]]:[[20.6,10.1]];a.x=17.4;a.y=9;go(a,x,y,then);a.x=X;a.y=Y;a.path.unshift(...L,[18.6,9.2],[17.4,9])}
function wkOutTo(a,L,then){go(a,17.4,9,then);a.path.push([18.6,9.2],[20.6,10],...L)}
function wkClean(k){if(k.pose=='tunnel')outTunnel(k);if(k.pose=='house'){k.x=5.9;k.pk=false}if(k.z)k.z=0;const pool=k.pose=='pool'&&!k.path.length;
 k.path=[];k.then=null;k.item=null;k.sp=null;k.cry=0;k.laugh=0;k.rest=0;k.restEvery=0;k.sitT=0;k.side=0;k.back=false;k.pose=pool?'pool':'sit';k.wb=null}
function wkFree(a){a.st='in';a.path=[];a.then=null;a.spd=0;a.ph=null;a.until=0;a.wb=null;a.wf=null;a.arms=null;a.off=0;a.busy=0;a.back=false;a.pose='stand'}
function walkReset(){wk=null;wkDir='+x';day.back=0;for(const a of[...kids,...sens]){a.spd=0;a.off=0;a.wb=null;a.wf=null;a.arms=null}}
// 途中の時刻へ飛んだ時：もう全員おさんぽ中
function walkSnap(ph){if(ph=='walk')wk={st:'win',at:mt,m0:Math.min(tod(T),day.walk+(game?WOUT:1)),t:[],load:[],pairs:[]}}
// 先生2人は列の両はし、子は りす組と うさぎ組が2人で手をつなぐ
function wkPairs(t,W){const q=W.filter(k=>k.room=='B'),r=W.filter(k=>k.room=='C'),L=[],o=[];if(t[1])L.push(t[1]);while(q.length||r.length){if(q.length)L.push(q.shift());if(r.length)L.push(r.shift())}if(t[2])L.push(t[2]);for(let i=0;i<L.length;i+=2)o.push(L.slice(i,i+2));return o}
// もうすぐ出発：赤ちゃんは ひよこ組で遊び、先生3人は そのそばへ
const wkSoon=m=>game&&!!day.walk&&!day.back&&m>=590&&m<day.walk,WREADY=[[4.7,3.6],[1.2,3.1],[4.7,4.7]];
// ---- 出発のしたく ----
function wkGather(){const t=sens.slice(0,3).filter(s=>s.st=='in'),A=kids.filter(k=>k.st=='in'&&k.room=='A'),W=kids.filter(k=>k.st=='in'&&k.room!='A');
 if(!t.length||!(A.length+W.length)){wk=null;day.back=1;return}
 wk={st:'prep',at:mt,x:WB[0],y:WB[1],t,load:[],s:0,sg:1,pairs:wkPairs(t,W),n:A.length};uiKey='';
 wk.pairs.forEach((p,i)=>p.forEach((a,j)=>{a.slot=[wkSide(p,j),WB[1]-wkGap(i)];a.wr=0}));
 for(const k of A){wkClean(k);k.st='out';wkSay(k,'せんせいの だっこを まってる')}
 for(const k of W){wkClean(k);k.st='out';k.spd=2.3+k.id%3*.15;wkSay(k,'くつを はいて、おそとへ');wkOutTo(k,[k.slot],()=>{k.wr=1;wkHead(k,'+y');wkSay(k,'おててを つないで、出発を まってる')})}
 // だれがどの子をだっこするか：いちばん長くかかる先生が短くなる組み合わせ（1人2人まで）
 let best=null,bc=1e9;const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),N=t.length;
 for(let c=0;c<N**A.length;c++){const g=t.map(()=>[]);let e=c;for(const k of A){g[e%N].push(k);e=e/N|0}if(N==3&&g.some(x=>x.length>2))continue;let w=0,sum=0;t.forEach((s,i)=>{let l=0,p=s;for(const k of g[i]){l+=D(p,k)+(k==g[i][0]?0:1);p=k}if(g[i].length)l+=p.x<8?p.y<7?16:15:8;w=Math.max(w,l);sum+=l});if(w+sum*.05<bc){bc=w+sum*.05;best=g}}
 t.forEach((s,i)=>{s.st='out';s.busy=2;s.spd=3;s.pose2=0;s.arms=[];s.wf=null;s.off=0;s.wr=0;wkPick(s,i,best[i])})}
function wkPick(s,i,Q){
 if(Q.length){const k=Q.shift();wkSay(s,(k.ren?'れんくん、':'')+'おさんぽに 行くよー');return go(s,k.x+(k.x>4?-.45:.45),k.y+.25,()=>{s.pose='hold';wkWait(s,.35,()=>{k.wb='arm';s.arms.push(k);k.pose='sit';sayFx(k,'heart',1.4);wkSay(k,'だっこで おでかけ');wkPick(s,i,Q)})})}
 const rest=()=>{if(i==0){s.pose='hold';wkHead(s,'+x');s.wr=1;return wkSay(s,'バギーを おす かかり')}
  s.path=[[20.4,15.1],s.slot];s.pose='go';s.wr=2;s.then=()=>{s.wr=1;wkHead(s,'+y')};wkSay(s,'おててを つないでね')};
 const o=wkPush['+x'],at=i==0?[WB[0]+o[0],WB[1]+o[1]]:i==1?[18.2,16.4]:[18.4,15.3];
 if(!s.arms.length&&i>0){wkSay(s,'おそとで ならぼうね');return wkOutTo(s,[s.slot],()=>{s.wr=1;wkHead(s,'+y')})}
 wkSay(s,s.arms.length?'だっこで バギーへ':'バギーを おす かかり');
 wkOutTo(s,[[20.7,15],...(i==0?[[18.6,16.9],[15.2,16.8]]:[]),at],()=>{s.pose='hold';wkHead(s,i?'-x':'+x');wkWait(s,.5,()=>{for(const k of s.arms){k.wb='bug';wk.load.push(k);sayFx(k,'note',1.6);wkSay(k,'バギーに のって わくわく')}s.arms=[];rest()})})}
function wkGo(){const[sg,e]=wkExit(wk.pairs.length);Object.assign(wk,{st:'go',at:mt,sg,s:0,v:Math.max(1.8,Math.min(2.7,e/10.5))});
 for(const p of wk.pairs)for(const a of p){if(a.kind=='kid')wkSay(a,'おててを つないで、いってきまーす')}for(const s of wk.t)wkSay(s,'いってきまーす');uiKey=''}
// バギー・押す先生・乗っている子の位置
function wkRoll(h,mv,d){const[x,y]=wkPos(wk.s,wk.sg);wkDir=h;wk.x=x;wk.y=y;for(const k of wk.load){k.x=x;k.y=y}const s=wk.t[0],o=wkPush[h];if(s){let X=x+o[0],Y=y+o[1];const l=Math.hypot(X-s.x,Y-s.y),q=(wk.v+5)*d;if(d&&l>q){X=s.x+(X-s.x)*q/l;Y=s.y+(Y-s.y)*q/l} // 角では、少しおくれてまわりこむ
  wkPut(s,X,Y,h,mv,d);s.pose='hold'}}
function wkOpen(m){for(const a of[...kids,...sens])if(a.st=='out'){a.st='walk';a.path=[];a.then=null;a.wb=null;a.busy=0}wk={st:'win',at:mt,m0:m,t:[],load:[],pairs:[]};uiKey='';if(m>=wkEnd())wkBack()}
// ---- 帰り ----
function wkBack(){const t=sens.filter(s=>s.st=='walk'),A=kids.filter(k=>k.st=='walk'&&k.room=='A'),W=kids.filter(k=>k.st=='walk'&&k.room!='A'),pairs=wkPairs(t,W);
 const[sg,s]=wkExit(pairs.length);wk={st:'back',at:mt,t,load:A,pairs,sg,s,v:Math.max(2.4,Math.min(3.4,s/6.5))};
 for(const a of[...A,...W,...t]){a.st='out';a.path=[];a.then=null;a.wb=null;a.cry=0;a.item=null;a.off=0;a.arms=[];a.wf=null;a.z=0;a.rest=0;wkSay(a,a.kind=='sen'?'もうすぐ 園だよー':'おさんぽから かえってきた')}
 for(const k of A)k.wb='bug';for(const s of t){s.busy=2;s.spd=3}wkMove(0);uiKey=''}
function wkMove(d){const{sg,s}=wk,go=wk.st=='go',h=s<=WL?(go?'+x':'-x'):(sg>0)==go?'+y':'-y';wkRoll(h,s>0,d);
 wk.pairs.forEach((p,i)=>p.forEach((a,j)=>{if(a.off||a.st!='out'||go&&a.path.length&&s<WL)return;const x=wkSide(p,j);let y=wkY(i,s,sg);
  if(go){const y1=WB[1]-wkGap(i),st=sg>0?Math.max(y,y1):Math.min(y,y1);return wkPut(a,x,st,sg>0?'+y':'-y',st!=y1,d)}
  // 入口の前まで来た子から中へ。先生は芝生へまわってバギーを待つ
  const at=a.kind=='sen'?15.4:10.1;if(sg>0?y>at:y<at)return wkPut(a,x,y,sg>0?'-y':'+y',true,d);
  if(d&&a.st=='out')a.y=at;a.x=x;a.off=1;if(a.kind=='sen'){a.path=[i%2?[20.1,17.1]:[19.3,17.3]];a.pose='go';a.then=()=>{a.pose='stand';wkHead(a,'-y')}}
  else{a.spd=2.4;wkSay(a,'ただいまー！');if(a.id%3==0)sayFx(a,'heart',1.6);wkIn(a,17.2,8.6+a.id%4*.3,()=>wkFree(a))}}))}
// バギーが止まったら、だっこでひよこ組のお部屋へ
function wkUnload(){wk.st='in';wk.at=mt;uiKey='';const L=[...wk.load].sort((a,b)=>b.ren-a.ren),t=wk.t,Q=t.map(()=>[]);L.forEach((k,i)=>Q[t.length<2||i==0?0:1+(i-1)%(t.length-1)].push(k));
 t.forEach((s,i)=>{const q=Q[i],take=()=>{s.pose='hold';if(i)wkHead(s,'-x');wkWait(s,.5,()=>{for(const k of q){k.wb='arm';wkSay(k,'だっこで お部屋へ')}wk.load=wk.load.filter(o=>!q.includes(o));s.arms=[...q];wkSay(s,'ただいまー。お部屋に もどろうね');wkLay(s)})};
  s.off=1;s.spd=3.9;s.then=null;s.path=[];if(!q.length)return wkIn(s,17,8.6+i*.3,()=>wkFree(s));
  if(i==0)return take();s.path=[i==1?[18.2,16.4]:[18.4,15.3]];s.pose='go';s.then=take})}
function wkLay(s){const k=s.arms[0];if(!k)return wkFree(s);const[x,y]=seat(k,FLOOR),f=()=>{s.pose='hold';wkWait(s,.3,()=>{s.arms=s.arms.filter(o=>o!=k);wkFree(k);k.x=x;k.y=y;k.dir=1;k.pose='sit';k.goal='sit';k.ph='free';k.until=mt+(game?99:rnd(4,12));wkSay(k,'おさんぽから もどって、ひと休み');wkLay(s)})};
 s.x>18.2?wkIn(s,x+.6,y+.15,f):go(s,x+.6,y+.15,f)}
// ---- 毎回の動き（tick から） ----
function walkTick(d,ph,m){
 if(ph=='closed'){if(wk)walkReset();return}
 if(ph=='walk'&&!wk)wk={st:'wait',at:mt,t:[],load:[],pairs:[]};if(!wk)return;
 if(wk.st=='wait'){if(ph!='walk'){wk=null;day.back=1}else if(!kids.some(k=>k.st=='visit')&&!sens.slice(0,3).some(s=>s.busy))wkGather();return}
 if(wk.st=='win'){if(m>=wkEnd()||ph!='walk')wkBack();return}
 for(const s of wk.t){if(s.st=='out'){step(s,d);if(s.path.length)s.f+=d*4}for(const k of s.arms||[]){k.x=s.x;k.y=s.y}if(s.wf&&mt>=s.wt){const f=s.wf;s.wf=null;f()}}
 for(const p of wk.pairs)for(const a of p)if(a.kind=='kid'&&a.st=='out'&&a.path.length)a.f+=d*4;
 const late=mt-wk.at>90; // 万一つかえても、かならず先へ進める
 if(wk.st=='prep'){if(late||wk.load.length==wk.n&&wk.t.every(s=>s.wr)&&wk.pairs.every(p=>p.every(a=>a.wr==1||a.kind=='sen'&&pathLen(a)<4))){
   if(late){for(const s of wk.t){s.arms=[];s.wf=null;s.path=[];s.then=null}wk.load=kids.filter(k=>k.st=='out'&&k.room=='A');for(const k of wk.load)k.wb='bug'}wkGo()}return}
 if(wk.st=='go'){wk.s+=wk.v*d;wkMove(d);if(wk.s>WL+2&&wkHid(wk.s,wk.sg,wk.pairs.length)||late)wkOpen(m);return}
 if(wk.st=='back'){wk.s=Math.max(0,wk.s-wk.v*d);wkMove(d);if(!wk.s)wkUnload();return}
 if(late)for(const a of[...kids,...sens])if(a.st=='out'){wkFree(a);a.x=17;a.y=9}
 if(![...kids,...sens].some(a=>a.st=='out')){wk=null;day.back=1;uiKey=''}}
// ---- 絵：外に出ている人は、ここでまとめて描く ----
// したくの前から芝生に出しておき、帰ったあとはしばらくして片づける
const wkIdle=m=>!day.walk||day.closed?0:Math.max(0,Math.min(1,(m-day.walk+16)/4,(day.walkEnd+14-m)/4));
const wkGrip=()=>{const s=wk?.t[0];return!!s&&s.st=='out'&&s.pose=='hold'&&!s.path.length&&!s.arms?.length&&Math.hypot(s.x-wk.x-wkPush[wkDir][0],s.y-wk.y-wkPush[wkDir][1])<.3};
function walkLayer(L){const m=tod(T);if(wkWin())return;
 const a=wkOut()?1:wkIdle(m);if(a<=0)return;const x=wk?.x??WB[0],y=wk?.y??WB[1],load=wk?.load||[],mv=wk&&(wk.st=='go'||wk.st=='back');
 const fade=(q,f)=>{if(q>=1)return f();if(q<=0)return;G.save();G.globalAlpha=q;f();G.restore()};
 L.push([x+y,()=>fade(a*(mv?wkAlpha(y):1),()=>{const r=bigBuggy(x,y,wkDir,load,(wk?.s||0)*(mv&&wk.st=='back'?-1:1),mv?(mt*5|0)%2:0,wkGrip()?wk.t[0]:null),p=P(x,y);wkPush[wkDir]=[r.push[0]-x,r.push[1]-y];if(r.ren)renPos=r.ren;
  if(load.length)hits.push({x:p[0]-24,y:p[1]-34,w:48,h:36,a:load.find(k=>k.ren)||load[0]})})]);
 if(!wkOut())return;
 const mate=new Map();if(wk.st!='in')for(const[q,r]of wk.pairs)if(r&&![q,r].some(o=>o.st!='out'||o.off||o.path.length||wk.st=='prep'&&!o.wr)){mate.set(q,r);mate.set(r,q);L.push([Math.max(q.x+q.y,r.x+r.y)+.01,()=>fade(mv?wkAlpha(q.y):1,()=>holdHands(q,r))])}
 const who=o=>{const f=mate.get(o);person(f?{...o,umb:handSide(o,f)}:o)}; // つなぐ側の腕は holdHands が描く
 for(const k of kids)if(k.st=='out'&&!k.wb)L.push([k.x+k.y+(k.pose=='pool'&&k.x>=8?1.2:0),()=>fade(mv&&!k.off?wkAlpha(k.y):1,()=>who(k))]);
 for(const s of sens)if(s.st=='out')L.push([s.x+s.y,()=>fade(mv&&!s.off?wkAlpha(s.y):1,()=>{if(s==wk.t[0]&&wkGrip())person({...s,umb:s.back?0:2,o:{...s.o,back:s.back?1:0,step:[0,1,0,-1][(s.f|0)%4]}});else who(s);const q=s.arms||[],[X,Y]=P(s.x,s.y);q.forEach((k,i)=>{const two=q.length>1,u=two?(i?-8:8):s.dir*3;babe(k,X+u,Y-(two?3:8),u<0?-1:1);hits.push({x:X+u-8,y:Y-32,w:16,h:24,a:k})})})])}
