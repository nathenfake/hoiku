// ---- お散歩の絵：赤い大きなバギー（避難車）と、つないだ手 ----
// 進む向き(u)と右手(s)で組み立てて、4つの向きに回す。奥（床・奥の壁）→乗っている子→手前（壁・車輪）の順に重ねる
const BGL=1.12,BGW2=.62,BGZ=5,BGT=19,BGR=4.6,bgC={};
const bgW=(d,u,s)=>d=='+x'?[u,s]:d=='-x'?[-u,-s]:d=='+y'?[-s,u]:[s,-u];
// 席：右手前から [前, 中, 後] と、奥の列 [前, 後]。れんはいつも手前の列のいちばん前
const BGSEAT=[[.74,.28],[0,.28],[-.74,.28],[.37,-.33],[-.37,-.33]];
const bgSide=d=>d=='+y'||d=='-x'?-1:1; // 見る側に来るのが右(1)か左(-1)か
function bgLayers(d,fr){const key=d+fr;if(bgC[key])return bgC[key];
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=96;return c},ax=d[1]=='x',X=ax?BGL:BGW2,Y=ax?BGW2:BGL,far=d[0]=='+'; // far＝うしろ（取っ手）が奥になる向き
 const A=mk(),B=mk(),a=A.getContext('2d'),b=B.getContext('2d');for(const g of[a,b])g.translate(48,64);
 const dot=(g,c,p,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(p[0]),Math.round(p[1]),w,h)};
 const line=(g,c,p,q,w=1,h=1)=>{const n=Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]))|0||1;for(let i=0;i<=n;i++)dot(g,c,[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n],w,h)};
 const at=(u,s,z)=>{const[x,y]=bgW(d,u,s);return P(x,y,z)};
 // 太い車輪：厚みのぶん重ねて、手前の面にハブとスポーク
 const wheel=(g,u,s0,s1)=>{const face=(s,r,c)=>{const p=at(u,s,BGR),k=ax?.5:-.5;g.fillStyle=c;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if((i/.94)**2+j*j<=r*r)g.fillRect(Math.round(p[0])+i,Math.round(p[1]+i*k)+j,1,1)};
  for(let i=0;i<=4;i++)face(s0+(s1-s0)*i/4,BGR,i?'#2f3447':'#262a3b');face(s1,BGR-.9,'#4a5168');face(s1,BGR-1.6,'#b4bac9');
  const p=at(u,s1,BGR).map(Math.round),k=ax?.5:-.5,t=fr*Math.PI/8*(ax==far?1:-1);for(const r of[-2.4,-1.3,1.3,2.4]){const x=Math.round(Math.cos(t)*r);dot(g,'#5b6478',[p[0]+x,Math.round(p[1]+x*k+Math.sin(t)*r)])}dot(g,'#f4f6fb',p)};
 const n=bgSide(d),us=far?[-.72,.72]:[.72,-.72];
 for(const u of us)wheel(a,u,-n*(BGW2-.02),-n*(BGW2-.16));
 // 取っ手：うしろの両はしから立てて、横の棒でつなぐ
 const bar=g=>{const h=BGL+.3;for(const s of[-.42,.42])line(g,'#5b6478',at(-BGL,s,BGT-4),at(-h,s,BGT),2,2);line(g,'#3a3f52',at(-h,-.5,BGT+1),at(-h,.5,BGT+1),2,3);line(g,'#8d93a5',at(-h,-.5,BGT+1),at(-h,.5,BGT+1),2,1)};
 if(far)bar(a);
 const R='#e5484d',D='#b3262d';
 // 奥：床と奥の壁の内がわ
 flat(a,-X,-Y,2*X,2*Y,'#8f1f2b',BGZ+1);
 wallX(a,-X+.08,-Y,Y,BGZ+1,BGT,'#a32a35');wallY(a,-Y+.08,-X,X,BGZ+1,BGT,'#c0353c');
 flat(a,-X,-Y,.1,2*Y,'#ff8079',BGT);flat(a,-X,-Y,2*X,.1,'#ff8079',BGT);
 // 手前：外の壁（白い帯と縦のさん）、ふち
 for(const[w,p,q,c,v]of[[wallY,Y,X,R,'#ffffff'],[wallX,X,Y,D,'#e6d5dc']]){w(b,p,-q,q,BGZ,BGT,c);w(b,p,-q,q,BGZ,BGZ+3,mix(c,.76));w(b,p,-q,q,BGZ+3,BGZ+4,v);
  const m=q>.8?6:3;for(let i=0;i<m;i++){const t=-q+(i+.5)*2*q/m;w(b,p,t-.04,t+.04,BGZ+4,BGT-2,v)}
  w(b,p,-q,q,BGT-2,BGT,mix(c,1.12))}
 flat(b,X-.1,-Y,.1,2*Y,'#ff8079',BGT);flat(b,-X,Y-.1,2*X,.1,'#ff9a90',BGT);
 for(const u of us)wheel(b,u,n*(BGW2-.02),n*(BGW2+.1));
 if(!far)bar(b);
 // ふちどり
 const rim=(c)=>{const o=mk(),t=mk(),q=o.getContext('2d'),e=t.getContext('2d');e.drawImage(c,0,0);e.globalCompositeOperation='source-in';e.fillStyle=OUT;e.fillRect(0,0,96,96);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(t,x,y);q.drawImage(c,0,0);return o};
 return bgC[key]=[rim(A),rim(B)]}
// who＝押す人。取っ手が奥に来る向き(+x,+y)では、うでと手を取っ手の上に描く（人は umb:2 で描いておく）
function bigBuggy(x,y,dir,riders=[],roll=0,bob=0,who=null){const fr=((Math.round(roll*17/BGR/(Math.PI/8))%8)+8)%8,[A,B]=bgLayers(dir,fr),[X,Y]=P(x,y).map(Math.round),n=bgSide(dir),back=dir[0]=='-',flip=dir=='+x'||dir=='-y'?1:-1;
 const ax=dir[1]=='x',w=ax?BGL:BGW2,h=ax?BGW2:BGL;flat(G,x-w-.04,y-h-.04,2*w+.2,2*h+.2,'rgba(40,30,60,.24)');
 G.drawImage(A,X-48,Y-64-bob);let ren=null,i=1;
 if(who&&!back){const o=who.o,{bw=9,bh=7,lh=4,top='#f6c945',skin='#ffd9b8',sleeve=1}=o,[px,py]=P(who.x,who.y).map(Math.round),[ax0,ay0]=bgW(dir,-BGL-.3,0),c=P(ax0,ay0,BGT+1);
  for(const pass of[0,1])for(const s of[-1,1]){const x0=px+s*((bw>>1)+1)-1,y0=py-lh-bh+2,x1=x0-s*2,y1=Math.round(Y+c[1]-bob+(x1+1-X-c[0])*(ax?-.5:.5));for(let j=0;j<=6;j++){const q=j/6,u=Math.round(x0+(x1-x0)*q),v=Math.round(y0+(y1-y0)*q);if(!pass)R4(OUT,u-1,v-1,4,4);else R4(q<(sleeve?.8:.3)?top:skin,u,v,2,2)}if(pass)R4(skin,x1-(s>0?1:0),y1,3,2)}}
 const L=riders.slice(0,5).map(k=>{const q=BGSEAT[k.ren?0:k.id>0&&k.id<5?k.id:Math.min(i++,4)],[a,b]=bgW(dir,q[0],q[1]*n);return{k,a,b,near:q[1]>0}}).sort((p,q)=>p.a+p.b-q.a-q.b);
 for(const r of L){const o=look({...r.k,pose:'stand',path:[],back}).o;delete o.act;delete o.beat;delete o.balance;const[sx,sy]=P(r.a,r.b,r.near?10:14);r.sx=X+Math.round(sx);r.sy=Y+Math.round(sy)-bob;r.o=o;
  put(human({...o,pose:'stand',f:0,back:back?1:0}),r.sx,r.sy,flip);if(r.k.ren)ren=[r.sx,r.sy-(o.lh||4)-(o.bh||7)-(o.h||11)-3]}
 G.drawImage(B,X-48,Y-64-bob);
 // ふちにつかまる手（手前の列）
 for(const r of L)if(r.near){const o=r.o,k=ax?.5:-.5,m=BGW2-.05,[hx,hy]=ax?P(r.a+m-r.b,m,BGT):P(m,r.b+m-r.a,BGT),c=P(w,h,BGT);for(const s of[-6,4]){const t=hx+s,x=X+Math.round(t),y=Y+Math.round((t-c[0])*k<0?hy+s*k:c[1]-Math.abs(t-c[0])*.5)-bob; // 角をこえた手は、となりのふちへ
  R4(OUT,x-1,y-3,4,4);R4(o.sleeve===0?o.skin||'#ffd9b8':o.top,x,y-3,2,1);R4(o.skin||'#ffd9b8',x,y-2,2,2)}}
 const[u,v]=bgW(dir,-BGL-.66,0);return{ren,push:[x+u,y+v]}}
// 手をつなぐ：もう描いた2人のあいだに、そでと手をかけ足す。
// つなぐ側の下ろした腕を消したいときは、描く前に umb:handSide(自分,相手) を渡す（肩だけになる）
const handScr=(a,b)=>{const d=P(b.x,b.y)[0]-P(a.x,a.y)[0];return Math.abs(d)<5?1:d<0?-1:1}; // 画面でどちら側の手か
const handSide=(a,b)=>handScr(a,b)*(a.dir<0?-1:1);
function holdHands(a,b){if(Math.hypot(a.x-b.x,a.y-b.y)>1.6)return;
 const E=[a,b].map((p,i)=>{const o=p.o,{bw=9,bh=7,lh=4,top='#f6c945',skin='#ffd9b8',sleeve=1}=o,S=handScr(p,i?a:b),f=p.dir<0?-1:1,c=S*f<0?-(bw>>1)-2:bw-(bw>>1),q=P(p.x,p.y,p.z||0).map(Math.round),free=(p.umb??o.umb)==S*f;
  return{x:q[0]+(f<0?-c-2:c),y:q[1]-lh-bh+(free?3:4),hand:q[1]-lh-(p.kind=='kid'?2:3),top,skin,sleeve,S}});
 const[p,q]=E,same=p.S==q.S,mx=same?Math.max(p.x,q.x)+3:Math.round((p.x+q.x)/2),my=Math.max(Math.round((p.hand+q.hand)/2),p.y+1,q.y+1); // 肩より上には上げない
 // 先にふち、あとから中身。そでは手首まで（半そでは肩だけ）
 for(const pass of[0,1])for(const e of E){const n=Math.max(Math.abs(mx-e.x),Math.abs(my-e.y),1);for(let i=0;i<=n;i++){const u=i/n,x=Math.round(e.x+(mx-e.x)*u),y=Math.round(e.y+(my-e.y)*u);if(!pass)R4(OUT,x-1,y,4,3);else R4(u<(e.sleeve?.72:.25)?e.top:e.skin,x,y,2,2)}}
 // にぎった手：それぞれの肌の色で2つ並べる
 const l=p.x<=q.x?p:q,r=l==p?q:p;R4(OUT,mx-1,my-1,4,4);R4(OUT,mx-2,my,6,2);R4(l.skin,mx-1,my,2,2);R4(r.skin,mx+1,my,2,2)}
