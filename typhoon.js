// ---- 台風の日（day.typhoon が立っている日だけ動く）。わくわくするけど、こわくない ----
const tyOn=()=>!!day?.typhoon;
const tyRamp=(m,a,b)=>Math.max(0,Math.min(1,(m-a)/(b-a)));
// その日の強さ：朝の登園はひかえめ、10時からほんばん、15時半からだんだんおさまる
const tyLv=m=>(.5+.5*tyRamp(m,535,600))*(1-.84*tyRamp(m,930,1025));
const TYCALM=1010; // にじが出て、動物が帰ってくる時刻
// いまの風の強さ 0〜1。15秒くらいの大きな波に、小さな波を重ねる。ほかのファイルから呼んでよい（台風でない日は 0）
function windNow(){if(!tyOn())return 0;const s=still?.45:(.5+.5*Math.sin(mt*.42+day.n))*.76+(.5+.5*Math.sin(mt*1.03+1.3))*.24;return(.2+.8*s**1.6)*tyLv(tod(T))}
let tyFx=0,tyFy=0,tyL=[],tyO=[],tyW=[],tyLeaf=0,tyObj=8,tyWis=0,tyHi=false,tyAt=0,tyM=-1,tyD=-1,tyPassAt=0;
const TYART={news:[['wwwwwwwwwww','wKKKwwlllww','wKKKwwwwwww','wKKKwwlllww','wwwwwwwwwww','wllllwllllw','wwwwwwwwwww','wllllwllllw','wwwwwwwwwww'],['.......wwww','...wwwwwwlw','wwwwllwwwww','wKKwwwwll..','wKKwllww...','wwwwww.....','www........']],
 oke:[['..eeeeee..','.e......e.','ssssssssss','swwbbbbbbs','.swbbbbbs.','.swbbbbbs.','.sbbbbbbs.','..bbbbbb..']],
 boushi:[['...yyyyy...','..yyyyyyt..','..rrrrrrr..','ttyyyyyyttt','.nnnnnnnnn.']]};
const tyRotC={};
// 90度ずつ回したドット絵（ころころ用）
function tyRot(c,r){if(!r)return c;const k=c.tyK||=Math.random()+':';return tyRotC[k+r]||=(()=>{const o=r%2?cvs(c.height,c.width):cvs(c.width,c.height),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.translate(o.width/2,o.height/2);g.rotate(r*Math.PI/2);g.drawImage(c,-c.width/2,-c.height/2);return o})()}
// ---- 動き ----
function tyTick(d,ph,m){if(!tyOn()){if(tyL.length||tyO.length||tyW.length)tyL=[],tyO=[],tyW=[];return}
 const g=windNow(),W=LO.width,HH=LO.height,x0=-view.ox,y0=-view.oy;
 if(tyD!=day.n){tyD=day.n;tyM=m;tyHi=false;tyAt=mt+3;tyL=[];tyO=[];tyW=[]}
 if(!day.closed){const at=(t,s)=>{if(tyM<t&&m>=t&&m-tyM<30)toast(s)};at(486,'台風が きたよ。きょうは おへやで あそぼうね');at(TYCALM+6,'雨が よわくなった。にじが でたよ！')}
 if(tyM<TYCALM&&m>=TYCALM)uiKey='';if(tyM<TYCALM&&m>=TYCALM&&m-tyM<30&&moriDay==day.n)for(const a of mori){const p=P(a.x,a.y);puff(p[0],p[1]-6,p[1]+3,5,['#fff','#e6eefa'],6)} // 森のみんなが もどってくる
 tyM=m;
 tyFx=(tyFx+d*(100+390*g))%1e7;tyFy=(tyFy+d*(230+90*g))%1e7;
 tyPass(g);tyKids(g,ph);
 if(still)return;
 for(const l of leaves)if(l.t>0&&l.y<l.g&&!inBuild(l.x,l.y))l.x-=g*55*d; // 木をさわった時の葉も流れる
 if(g>.18&&(tyLeaf-=d*g*g)<0&&tyL.length<60){tyLeaf=rnd(.02,.07);const C=[...leafCol(),'#c9e07a','#e6c860'];tyL.push({x:x0+W+rnd(2,30),y:y0+rnd(-HH*.35,HH*.95),v:rnd(120,230),u:rnd(14,46),s:rnd(0,6),c:C[Math.random()*C.length|0]})}
 for(const l of tyL){l.x-=l.v*(.3+g)*d;l.y+=(l.u+Math.sin(mt*4+l.s)*38)*d}
 tyL=tyL.filter(l=>l.x>x0-12&&l.x<x0+W+400&&l.y<y0+HH+12);
 // 新聞・おけ・ぼうし：ときどき1つだけ
 if((tyObj-=d)<0&&g>.5&&!tyO.length){tyObj=rnd(16,30);const k=['news','oke','boushi'][Math.random()*3|0];tyO.push({k,x:x0+W+14,y:y0+HH*rnd(.12,.9),t:0,v:rnd(95,130)})}
 for(const o of tyO){o.t+=d;o.x-=o.v*(.35+g)*d;o.y+=7*d}tyO=tyO.filter(o=>o.x>x0-20&&o.x<x0+W+400);
 // 風のすじ
 if((tyWis-=d)<0&&g>.42){tyWis=rnd(.35,1.1)/g;if(tyW.length<5)tyW.push({x:x0+rnd(.25,1.1)*W,y:y0+rnd(.04,.96)*HH,n:rnd(44,80)|0,t:0,r:rnd(3,5)|0,s:rnd(0,6)})}
 for(const w of tyW){w.t+=d;w.x-=70*d}tyW=tyW.filter(w=>w.t<1.15)}
// 外を歩く人：かっぱの人がたまに1〜2人。向かい風でゆっくり
function tyPass(g){for(const p of pass)if(!p.ty){p.ty=1;const n=pass.filter(q=>q.ty==2).length;if(p.type!='walk'||n>1||(n&&mt<tyPassAt)){p.ty=3;continue}
  p.ty=2;tyPassAt=mt+rnd(20,40);p.sp0=p.sp;p.tyF=Math.random()<.65;p.wk=null}
 if(pass.some(p=>p.ty==3))pass=pass.filter(p=>p.ty!=3);
 for(const p of pass)if(p.sp0)p.sp=p.sp0*(.85-.5*g)}
// 強い風が来た時の子どもたち：近くの子が「わっ！」のあと にっこり。まどを見に行く子もいる
const TYWIN={A:[[1.2,2.2,-1],[1.2,4.75,-1]],B:[[1.2,12,-1],[1.2,12.8,-1]],C:[[11.75,8.3,1]]};
function tyKids(g,ph){for(const k of kids)if(k.tyS){const e=mt-k.tyS;if(e<.42&&!still&&!k.path.length)k.z=Math.round(Math.sin(e/.42*Math.PI)*3);if(e>1.1){k.tyS=0;if(k.st=='in'&&!k.cry){k.laugh=mt+2.2;sayFx(k,Math.random()<.5?'note':'heart',1.9)}}}
 const hi=g>.66,up=hi&&!tyHi;tyHi=hi;if(!up||mt<tyAt||!['free','meet','play','lunch','snack'].includes(ph))return;tyAt=mt+11;
 const ok=kids.filter(k=>k.st=='in'&&!k.path.length&&!k.cry&&!k.rest&&['sit','stand','cheer','look','eat'].includes(k.pose));if(!ok.length)return;
 const a=ok[Math.random()*ok.length|0],b=ok.filter(k=>k!=a&&Math.hypot(k.x-a.x,k.y-a.y)<2.6)[0];a.tyS=mt;if(b&&Math.random()<.6)b.tyS=mt+.18;
 const s=sens.filter(s=>s.st=='in'&&!s.busy&&!s.path.length).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y))[0];if(s)s.txt='「だいじょうぶ、おへやは あんぜんだよ」';
 if(ph!='free')return;
 const w=ok.filter(k=>k!=a&&k!=b&&k.ph=='free'&&!k.item&&k.pose!='look'),k=w.includes(kids[0])&&Math.random()<.4?kids[0]:w[Math.random()*w.length|0];if(!k)return;
 const q=TYWIN[roomOf(cell(k.x),cell(k.y))]?.find(q=>![...kids,...sens].some(o=>o!=k&&o.st=='in'&&(([x,y])=>Math.hypot(x-q[0],y-q[1])<.7)(goal(o))));if(!q)return;
 k.sp=null;k.txt='窓の外をじーっ';go(k,q[0],q[1],()=>{k.pose='look';k.dir=q[2];k.txt='窓の外をじーっ';k.until=mt+rnd(7,11)});k.until=mt+pathLen(k)/.3+20}
const tyTags=()=>tyOn()?kids.filter(k=>k.tyS&&k.st=='in'&&mt>=k.tyS&&mt-k.tyS<1).map(k=>{const p=P(k.x,k.y,k.ren?44:34);return[p[0],p[1],'わっ！']}):[];
// ---- 地面：水たまり・まどの外・にじ・ゆれる木 ----
const TYPUD=[[21.2,6.4,.5],[22.5,12.4,.6],[21.7,18.2,.45],[21.2,.6,.5],[24.9,8.8,.75],[27.6,13.6,.8],[25.3,20.6,.6],[27.3,3,.6],[12,3.3,.5],[14.4,3.2,.38],[8.7,1.6,.3],[4.6,16.2,.5],[10.9,16.6,.6],[-2,16.6,.45]];
let tyPudC=null,tyWinC=null,tyBowC=null;
const tyPud=r=>{const c=cvs(Math.ceil(r*46)+4,Math.ceil(r*23)+4),g=c.getContext('2d');g.translate(c.width/2|0,c.height/2|0);disc(g,0,0,r,'#7f9dbd');disc(g,0,0,r*.88,'#9dbedb');disc(g,-r*.1,-r*.22,r*.55,'#b9d6ea');flat(g,-r*.45,-r*.3,r*.5,.05,'#eaf6ff');return c};
// まどの向こうを、くもり空の色に
const TYWN=[[0,1,2.6],[0,4.2,5.8],[0,11.4,13],[1,4.8,6.6,0],[1,10.85,12.35,7],[1,12.6,14,7]];
function tyWinMake(){const c=cvs(500,260),g=c.getContext('2d');g.translate(240,60);for(const[k,a,b,y]of TYWN){const f=k?(p,q,u,v,s)=>wallY(g,y,p,q,u,v,s):(p,q,u,v,s)=>wallX(g,0,p,q,u,v,s),m=(a+b)/2;for(const[p,q]of[[a,m-.04],[m+.04,b]]){f(p,q,18,37,'#7d93ad');f(p,q,29,37,'#6b8099')}}wallY(g,7,14.56,15.16,15,28,'#7d93ad');wallY(g,7,14.56,15.16,22,28,'#6b8099');return c} // さいごは お庭のドアのガラス
function tyBowMake(){const c=cvs(420,210),g=c.getContext('2d');['#f27a7a','#f8a95c','#ffe070','#86d68a','#7cc4f2','#a893e6'].forEach((q,i)=>{g.fillStyle=q;const r=205-i*5;for(let y=0;y<205;y++){const a=y<r?Math.round(Math.sqrt(r*r-y*y)):0,b=y<r-5?Math.round(Math.sqrt((r-5)**2-y*y)):0;if(a){g.fillRect(210-a,205-y,a-b,1);g.fillRect(210+b,205-y,a-b,1)}}});
 g.globalCompositeOperation='destination-in';const f=g.createLinearGradient(0,60,0,200);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(0,0,420,210);return c}
const tyBow=m=>tyRamp(m,TYCALM,TYCALM+14)*(1-tyRamp(m,1066,1088));
// 風でかたむいて揺れる木。同じずれの行はまとめて描く（1本あたり数回の描画ですむ）
function tyTree(t){const c=TSPR.get(t);if(!c)return;const{X,Y}=treeB(t);if(X+46<-view.ox||X-46>LO.width-view.ox||Y+8<-view.oy||Y-68>LO.height-view.oy)return;
 const g=windNow(),r=(treeT.get(t)||0)-mt,ph=X*.05+Y*.03,off=i=>{const up=Math.max(0,66-i)/56;let o=-(g*4.6+Math.sin(mt*7.5+ph-i*.07)*g*1.7+Math.sin(mt*2.1+ph)*.8*g)*up**1.1;if(r>0)o+=3*Math.sin((1.3-r)*17)*r/1.3*up**.8;return Math.round(o)};
 for(let i=0,o=off(0);i<72;){let j=i+1,q=o;while(j<72&&(q=off(j))==o)j++;G.drawImage(c,0,i,80,j-i,X-40+o,Y-66+i,80,j-i);i=j;o=q}}
function tySway(){const m=tod(T),lv=tyLv(m);if(!still)G.drawImage(BARE,-BOX,-BOY);
 tyPudC||=TYPUD.map(p=>tyPud(p[2]));TYPUD.forEach(([x,y,r],i)=>{const[a,b]=P(x,y),c=tyPudC[i];G.drawImage(c,(a|0)-(c.width/2|0),(b|0)-(c.height/2|0));
  if(!still)for(let k=0;k<2;k++){const u=(mt*1.5+hash(i,k,5))%1,n=Math.floor(mt*1.5+hash(i,k,5)),q=1+u*5,px=a+(hash(i,n,k+6)-.5)*r*26,py=b+(hash(i,n,k+8)-.5)*r*11;G.globalAlpha=(1-u)*.8;for(let e=0;e<8;e++)R4('#f2fbff',px+Math.cos(e*.785)*q,py+Math.sin(e*.785)*q*.5,1,1);G.globalAlpha=1}});
 tyWinC||=tyWinMake();G.globalAlpha=Math.min(1,.25+lv)*(1-tyBow(m)*.8);G.drawImage(tyWinC,-240,-60);G.globalAlpha=1;
 TYWN.forEach(([k,a,b,y],w)=>{for(let i=0;i<7;i++){const u=still?hash(w,i):((mt*(.9+hash(w,i,3)*.4)+hash(w,i,4))%1),e=a+.08+(b-a-.24)*hash(w,i,5),z=36-u*15,p=k?P(e,y,z):P(0,e,z);R4('#d8e8f6',p[0],p[1],1,2);R4('#d8e8f6',p[0]-1,p[1]+2,1,2)}});
 if(still){return tyBowDraw(m)}
 outBuild(()=>{tyBowDraw(m);for(const t of TREES)if(!roadTree(t))tyTree(t);tyTree(YTREE)})}
function tyBowDraw(m){const a=tyBow(m);if(!a)return;tyBowC||=tyBowMake();G.globalAlpha=a*.92;const f=()=>G.drawImage(tyBowC,-40,-56);still?outBuild(f):f();G.globalAlpha=1}
// ---- 空中：ななめの雨・葉っぱ・飛んでくる物・風のすじ。建物の中には入らない ----
function tyAir(W,HH,ox,oy,outer){const m=tod(T),g=windNow(),lv=tyLv(m),bow=tyBow(m);G.save();outer();G.clip('evenodd');
 G.fillStyle=`rgba(26,34,70,${(.07+.05*g)*lv})`;G.fillRect(-ox,-oy,W,HH);if(bow){G.fillStyle=`rgba(255,214,130,${bow*.15})`;G.fillRect(-ox,-oy,W,HH)}
 // 雨：風と同じかたむきの線。強い風ほど数も増える
 const n=(.0008+.0022*lv*(.55+.45*g))*W*HH|0,s=(100+390*g)/(230+90*g),lie=s>.85,k=lie?6:4,rw=lie?Math.ceil(s):1,rh=lie?1:2;G.fillStyle='rgba(198,220,255,.72)';G.beginPath();
 for(let i=0;i<n;i++){const a=hash(i,71),q=.8+a*.5,x=mod(a*W*7.3-(still?0:tyFx*q),W+30)-15-ox|0,y=mod(hash(i,72)*HH+(still?0:tyFy*q),HH+24)-12-oy|0;for(let j=0;j<k;j++)G.rect(x+Math.round(s*j*rh),y-j*rh,rw,rh)}G.fill();
 // 地面ではねるしぶき
 if(!still){G.fillStyle='rgba(235,246,255,.7)';const c=W*HH*.00022*lv|0;for(let i=0;i<c;i++){const u=mt*3+hash(i,31),e=Math.floor(u),f=(u-e)*4|0,x=hash(i,e,32)*W-ox|0,y=hash(i,e,33)*HH-oy|0;if(f<3){G.fillRect(x-1-f,y-f,1,1);G.fillRect(x+1+f,y-f,1,1)}}}
 for(const l of tyL){const f=(mt*9+l.s|0)%4;if(l.s<2.4){const[a,b]=f%2?[2,5]:[5,2];R4(mix(l.c,.62),l.x,l.y,a+1,b+1);R4(l.c,l.x,l.y,a,b);R4(l.c,l.x+(a>>1)-1,l.y+(b>>1)-1,3,3);continue}R4(mix(l.c,.62),l.x,l.y+1,[4,3,2,3][f],[2,3,3,2][f]);R4(l.c,l.x,l.y,[4,2,2,3][f],[2,3,3,1][f])}
 for(const o of tyO){const A=TYART[o.k],z=o.k=='news'?22+Math.sin(o.t*2.3)*10:Math.abs(Math.sin(o.t*2.6))*26,c=o.k=='news'?pix(A[(o.t*4|0)%2]):tyRot(pix(A[0]),(4-(o.t*4|0)%4)%4);R4('rgba(40,30,60,.2)',o.x-5,o.y-1,10,3);G.drawImage(c,o.x-c.width/2|0,o.y-z-c.height|0)}
 // すじは右から左へのびて、先がくるんと丸まる
 for(const w of tyW){const N=w.n,R=w.r,L=N+R*5|0,h=w.t/1.15*(L+46),a=Math.max(0,h-46),b=Math.min(L,h);G.fillStyle='rgba(240,248,255,.62)';for(let i=a|0;i<b;i++){let x,y;if(i<N){x=-i;y=Math.sin(i*.09+w.s)*2*(1-i/N)}else{const t=(i-N)/R;x=-N-Math.sin(t)*R;y=-R+Math.cos(t)*R}G.fillRect(Math.round(w.x+x),Math.round(w.y+y),1,1)}}
 G.restore()}
// ---- 外を歩く人の絵：風に向かって前かがみ。ときどき傘がひっくり返る ----
function tyPut(c,sx,sy,flip){const n=Math.round(windNow()*3);if(!n)return put(c,sx,sy,flip);sx=Math.round(sx);sy=Math.round(sy);const h=c.height;let b=h;for(let k=0;k<=n;k++){const t=k<n?Math.max(0,50-Math.round((k+1)*34/(n+1))):0;if(b<=t)continue;G.save();G.beginPath();G.rect(sx-60,sy-50+t,120,b-t);G.clip();put(c,sx+k,sy,flip);G.restore();b=t}}
// 傘が裏返った形。風が弱まると元にもどる。描いたら true
function tyFlip(x,y,o,d,c='#f08c3a'){if(!tyOn()||!o.tyF||windNow()<.6)return false;x|=0;y|=0;d=d<0?-1:1;const{h=11,bh=7,lh=4,bw=9}=o,X=x+d*((bw>>1)+4),rim=y-(h+bh+lh)-(o.hat?6:3),hy=y-lh-bh+4,j=still?0:(mt*9|0)%2,mid=X+2;
 R4(OUT,X-1,rim-1,3,hy-rim+4);R4('#eee',X,rim-1,1,hy-rim+3);
 [25,25,23,21,17,13,9,5].forEach((w,i)=>{const a=mid-(w>>1)+(i<3?j:0),v=rim-8+i;R4(OUT,a-1,v,w+2,1);R4(i<2?mix(c,.72):c,a,v,w,1);if(i<7){R4(mix(c,.8),a+(w>>2),v,1,1);R4('#ffb066',mid-1,v,2,1);R4(mix(c,.8),a+w-(w>>2),v,1,1)}});
 R4(OUT,mid-14+j,rim-10,2,3);R4(OUT,mid+13+j,rim-10,2,3);R4('#eee',X,rim-11,1,4);return true}
// ---- 日記と園だより ----
function tyDiary(L){const h=(k,n)=>hash(day.n,k,97)*n|0;
 L.push([558,['まどの外は ざーざー、びゅーびゅー。おへやは ぽかぽか','台風が きた。先生が「おへやで あそぼうね」'][h(1,2)]],
 [682,['かぜが ゴーッ。れんくん、まどを じーっ','まどが ガタガタ。「わっ！」のあと、にこーっ','木が ゆらゆら。まねして からだを ゆらゆら'][h(2,3)]],
 [day.nap+42,['そとは びゅーびゅー。れんくんは すやすや','風の音を こもりうたに、ぐっすり'][h(3,2)]],
 [TYCALM+8,'雨が よわくなった。まどの外に にじ！「あっ！」']);L.sort((a,b)=>a[0]-b[0])}
function tyNews(q){const calm=tod(T)>=TYCALM,w=q.find(r=>r[0]=='天気'),a=q.find(r=>r[0]=='外の動物');if(w)w[1]='台風。夕方には おさまるよ';if(!day.closed)q.splice(1,0,['お知らせ',calm?'風が よわくなった。気をつけて かえろうね':'きょうは 一日 おへやで あそぶよ']);if(a&&!calm)a[1]='森のおうちで 雨やどり中。夕方に もどってくるよ'}
