// ---- れんくんのパパとママ ----
// お迎えは パパ／ママ／ふたり のどれか。開園日を順につなぐので、前の開園日とは必ず違う。日付だけで決まり、読み直しても変わらない
const FAM0=dnum(Date.UTC(2020,0,6)),famUp=[0],famDn=[0]; // 起点は開園日。前と後ろへ別々につなぐ
function famPat(n){const s=n<FAM0?-1:1,a=s<0?famDn:famUp,k=Math.abs(n-FAM0);for(let i=a.length;i<=k;i++){const q=FAM0+s*i;a[i]=closed(q*DAY)?a[i-1]:(a[i-1]+(hash(q,3,78)<.5?1:2))%3}return['papa','mama','both'][a[k]]}
function famDay(n){const k=kids[0],p=famPat(n),f=p=='both'?(hash(n,4,78)<.5?'papa':'mama'):p; // fam＝ベビーカーを押す人
 k.par.fam=k.par.papa?'papa':'mama';k.par2={papa:f=='papa',fam:f,both:p=='both',car:'stroller'}}
const famName=p=>p.both?'パパとママ':p.papa?'パパ':'ママ';
// 見た目は毎日同じ。ママの服だけ季節で変わる。雨の日も帽子はかぶらず、傘だけ
function famO(who){const m=day.m,o={w:13,h:12,bh:12,lh:10,sleeve:m>=6&&m<=9?0:1};
 if(who=='papa')return{...o,bw:11,hs:'center',hc:'#33281f',top:'#3a3944',bot:'#302f3a',shoe:'#d9d6d0',deco:'kuro',umbC:'#4a6fae'};
 const c={spring:['#ffc1cf','#6f86bd'],summer:['#ffffff','#6fa3d6'],autumn:['#e9a04c','#6b5563'],winter:['#f1e2c8','#5a6690']}[seasonOf(m)];
 return{...o,bw:10,hs:'kata',hc:'#87502c',top:c[0],bot:c[1],shoe:'#e8e2d6',skirt:1,umbC:'#ee7f9c'}}
// ---- ふたりで来る日の、となりを歩く人（v.p2） ----
// ベビーカーの反対側の、れんくんを隠さない側に並ぶ。北へ向かうときは奥、南へ向かうときは手前
const famSide=north=>north?-.88:.88;
function famJoin(v){const src=v.k.par2;if(!v.k.ren||v.type!='out'||!src.both)return;const p=v.p;
 v.p2={kind:'par',o:famO(src.papa?'mama':'papa'),x:p.x+famSide(v.end>8),y:p.y,path:[],f:2,dir:1,pose:'stand',spd:2.3,stage:0}}
function famTick(v,dt){const q=v.p2;if(!q)return;const p=v.p,home=v.end<8; // home＝帰りは北へ
 const beside=()=>{q.y=p.y;q.f=p.f+2;q.back=p.back;q.dir=p.dir;q.pose=p.path.length?'go':'stand'};
 if(v.ph==0)return beside();
 if(q.stage==0){q.stage=1;q.pose='stand';q.at=mt+.55} // 先に行ってもらい、うしろから玄関へ
 if(q.stage==1&&mt>q.at){q.stage=2;q.path=[...(home?[[q.x,9.75]]:[]),[20.5,home?9.7:10],[19.65,8.9+v.slot*.4-.15]]}
 if(q.stage==2&&!q.path.length){q.back=true;q.dir=-1}
 if(q.stage<4&&v.ph==3){if(q.stage<3){q.stage=3;sayFx(q,'heart')}if(!q.path.length){q.pose='cheer';q.back=false}}
 if(q.stage<4&&v.ph>=4){q.stage=4;q.at=mt+.3;if(!q.path.length)q.pose='stand'}
 if(q.stage==4&&mt>q.at){q.stage=5;const x=21.6+famSide(home),y=v.park?parkY(v.k):v.py; // ベビーカーのそばで待つ
  q.path=home?v.park?[[20.5,9.6],[21.9,y-1.5]]:[[x,10],[x,y-.9]]:[[20.5,9.75],[x,9.85],[x,y-.1]]}
 if(q.stage==5&&home&&v.park&&v.ph>=6&&!q.set){q.set=1;const x=21.6+famSide(home),y=parkY(v.k);q.path=[[x,y-1.1],[x,y]]} // ひろげ終わったら、奥側へまわって並ぶ
 if(v.ph==9){const w=home?-1:1,gap=(p.y-q.y)*w; // 帰り道。遅れたら少し急ぎ、先にいたら待つ
  if(q.stage<6&&!q.path.length&&Math.abs(gap)<.12)q.stage=6;
  if(q.stage==6){q.x=21.6+famSide(home);p.back=home;p.dir=home?1:-1;return beside()}
  if(gap>.1&&!q.path.length)q.path=[[21.6+famSide(home),p.y+w*.6]];q.spd=3.1}
 q.f+=dt*3*(q.pose=='cheer');step(q,dt)}
// 傘は、ふたりのあいだでなく外側の手で持つ（顔にかぶらない）
function famDraw(L,v){const q=v.p2,d=q&&q.x<v.p.x?-1:1;if(q)L.push([q.x+q.y,()=>{const r=wxNow()=='rain'&&q.x>18.6;person({...q,umb:r?d*(q.dir||1):0,id:51,pose:q.path.length?'go':q.pose});if(r)brolly(...P(q.x,q.y),q.o,d)}])}
