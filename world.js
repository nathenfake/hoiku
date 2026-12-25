// ---- the building & seasons (isometric, 1 tile = 32x16 art px) ----
// A x0-8 y0-7 / B x0-8 y7-14 / C x8-18 y7-14 / door on x=18, y8-9.8
const P=(x,y,z=0)=>[(x-y)*16,(x+y)*8-z];
function poly(g,pts,c){g.fillStyle=c;let a=1e9,b=-1e9;for(const p of pts){a=Math.min(a,p[1]);b=Math.max(b,p[1])}
 for(let y=Math.floor(a);y<Math.ceil(b);y++){const xs=[],cy=y+.5;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];if((p[1]<=cy)!=(q[1]<=cy))xs.push(p[0]+(cy-p[1])/(q[1]-p[1])*(q[0]-p[0]))}
  xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const l=Math.round(xs[i]),r=Math.round(xs[i+1]);if(r>l)g.fillRect(l,y,r-l,1)}}}
const flat=(g,x,y,w,d,c,z=0)=>poly(g,[P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c);
const wallX=(g,x,a,b,z0,z1,c)=>poly(g,[P(x,a,z0),P(x,b,z0),P(x,b,z1),P(x,a,z1)],c); // plane x=const
const wallY=(g,y,a,b,z0,z1,c)=>poly(g,[P(a,y,z0),P(b,y,z0),P(b,y,z1),P(a,y,z1)],c);
const mix=(c,k)=>{if(c.length==4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1),16),f=s=>Math.max(0,Math.min(255,Math.round((n>>s&255)*k)));return'#'+((1<<24)|(f(16)<<16)|(f(8)<<8)|f(0)).toString(16).slice(1)};
function box(g,x,y,z,w,d,h,c,cl,cr){flat(g,x,y,w,d,c,z+h);wallY(g,y+d,x,x+w,z,z+h,cl||mix(c,.86));wallX(g,x+w,y,y+d,z,z+h,cr||mix(c,.69));
 if(h>=5&&w>=.45&&d>=.4){
 wallY(g,y+d,x,x+w,z,z+1,'#75455688');wallX(g,x+w,y,y+d,z,z+1,'#422d4988');
 wallY(g,y+d,x,x+w,z+h-1,z+h,'#fff4cfaa');wallX(g,x+w,y,y+d,z+h-1,z+h,'#ffe2bd77');
 wallX(g,x+w,y+d-.075,y+d,z+1,z+h-1,'#45274566')
 }}
function disc(g,x,y,r,c,z=0){const p=[];for(let i=0;i<28;i++){const a=i/28*6.283;p.push(P(x+Math.cos(a)*r,y+Math.sin(a)*r,z))}poly(g,p,c)}
const hash=(a,b=0,c=0)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=Math.imul(h^h>>>13,1274126177);h^=h>>>16;return(h>>>0)/4294967296};
const H=46;
// 淡い色ほど強く、しっかりした発色に寄せる
function vivid(c){const g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),d=im.data;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const r=d[i],v=d[i+1],b=d[i+2],mx=Math.max(r,v,b),s=mx?(mx-Math.min(r,v,b))/mx:0;if(s<.03)continue;const l=r*.3+v*.59+b*.11,k=1+.75*(1-s),q=1-.1*Math.min(1,s*2);d[i]=(l+(r-l)*k)*q;d[i+1]=(l+(v-l)*k)*q;d[i+2]=(l+(b-l)*k)*q}g.putImageData(im,0,0)}
// ---- furniture ----
let FURN=[];const BLK=new Uint8Array(36*28);
function rebuildFurniture(month){
 FURN=[];BLK.fill(0);
 const block=(x,y,w,d)=>{for(let j=Math.floor(y*2+.1);j<Math.ceil((y+d)*2-.1);j++)for(let i=Math.floor(x*2+.1);i<Math.ceil((x+w)*2-.1);i++)if(i>=0&&j>=0&&i<36&&j<28)BLK[j*36+i]=1};
 const add=(x,y,w,d,h,fn,o={})=>{const x0=Math.floor((x-y-d)*16)-3,x1=Math.ceil((x+w-y)*16)+3,y0=Math.floor((x+y)*8-h)-6,y1=Math.ceil((x+y+w+d)*8)+3;
  const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;const g=c.getContext('2d');g.translate(-x0,-y0);if(!o.nap && h>5)flat(g,x+.1,y+.1,w,d,'rgba(69,37,53,.20)');
  fn(g);vivid(c);
  FURN.push({c,sx:x0,sy:y0,plate:o.snackTable?P(x+w/2,y+d/2,h-6):null,k:o.k??(x+w/2+y+d/2),nap:o.nap});if(o.b!==0)block(x,y,w,d)};
 const run=(x,y,w,d,h,fn,o)=>{const ax=w>=d,n=Math.max(1,Math.round(ax?w:d));for(let i=0;i<n;i++){const s=(ax?w:d)/n;ax?add(x+i*s,y,s,d,h,g=>fn(g,x+i*s,y,s,d,i,n),o):add(x,y+i*s,w,s,h,g=>fn(g,x,y+i*s,w,s,i,n),o)}};
 const WD='#e9c08a',WD2='#d8a566',cols=['#ff9db5','#8fd0f5','#ffd23f','#9ad18b','#c9b3f0','#ffb27a'];
 // low walls
 const low=(x,y,w,d,c,h=11)=>run(x,y,w,d,h,(g,a,b,e,f)=>box(g,a,b,0,e,f,h,c,mix(c,.9),mix(c,.8)));
 low(8,0,.2,7,'#fdf6ea');low(0,7,1.4,.2,'#fdf6ea');low(3.1,7,4.9,.2,'#fdf6ea');
 // 手前の壁は、部屋の中の人より必ず手前に描く
 for(let i=0;i<18;i++){const w=i==17?1.2:1;add(i,14,w,.25,9,g=>box(g,i,14,0,w,.25,9,'#fdf6ea',mix('#fdf6ea',.9),mix('#fdf6ea',.8)),{k:i+15.6})}
 block(0,13.5,18,.5);low(18,10,.25,4,'#fdf6ea',9);low(18,7,.25,1,'#fdf6ea',9);
 // A-B door frame
 add(1.4,7,.2,.2,34,g=>box(g,1.4,7,0,.2,.2,30,'#f2a65a'));add(3,7,.2,.2,34,g=>box(g,3,7,0,.2,.2,30,'#f2a65a'));
 add(1.4,7,1.8,.2,38,g=>box(g,1.4,7,28,1.8,.2,5,'#f2a65a'),{b:0,k:9.35});
 // entrance frame
 add(18,7.8,.25,.25,42,g=>box(g,18,7.8,0,.25,.25,36,'#ff8f70'));add(18,9.8,.25,.25,42,g=>box(g,18,9.8,0,.25,.25,36,'#ff8f70'));
 add(18,7.8,.25,2.25,48,g=>{box(g,18,7.8,34,.25,2.25,8,'#ff8f70');for(let i=0;i<5;i++)wallX(g,18.25,8+i*.4,8.2+i*.4,36,40,['#fff','#ffd23f'][i%2])},{b:0,k:26.4});
 // ---- A
 run(1,.15,2.7,.6,16,(g,x,y,w,d,i)=>{box(g,x,y,0,w,d,14,WD);for(let r=0;r<2;r++)wallY(g,y+d,x+.08,x+w-.08,2+r*6,6+r*6,mix(WD,.62));for(let r=0;r<2;r++)for(let q=0;q<2;q++)wallY(g,y+d,x+.14+q*.4,x+.4+q*.4,2+r*6,5+r*6,cols[(i*2+q+r)%6]);const c=pix(ART[['kuma','ball','tsumiki'][i%3]]);const p=P(x+.45,y+.4,14);g.drawImage(c,p[0]-(c.width>>1),p[1]-c.height+1)},{},{k:0.8});
 // トンネル（絵は main.js の playTunnel）
 block(5,.35,2,1.1);
 // ball pool
 const pool=n=>add(5.1,3.1,2.3,2.3,9,g=>{box(g,5.1,3.1,0,2.3,2.3,7,'#8fd0f5');flat(g,5.35,3.35,1.8,1.8,'#5fa9dc',6);for(let i=0;i<46;i++){const p=P(5.5+hash(i,1)*1.5,3.5+hash(i,2)*1.5,6);if(n){const q=(1-n/13)*(.5+hash(i,3)*.5);p[0]+=Math.round(Math.sin(n*1.1+i*2)*1.4*q);p[1]-=Math.round(Math.abs(Math.sin(n*.8+hash(i,4)*3))*4*q)}g.fillStyle=cols[i%6];g.fillRect(p[0]-1,p[1]-1,3,3);g.fillStyle='#fff';g.fillRect(p[0]-1,p[1]-1,1,1)}},{b:0,k:7});
 // 押した時にボールがはねる絵（12コマ）
 {const fr=[];for(let n=1;n<=12;n++){pool(n);fr.push(FURN.pop().c)}pool(0);const f=FURN[FURN.length-1];f.tap='pool';f.frames=fr}
 const table=(x,y,w,d,c,h=8,nap=1)=>run(x,y,w,d,h+6,(g,a,b,e,f,i,n)=>{if(!i)box(g,a+.05,b+.05,0,.12,.12,h-2,WD2);if(i==n-1)box(g,a+e-.2,b+.05,0,.12,.12,h-2,WD2);box(g,a,b,h-2,e,f,2,c);if(!i)box(g,a+.05,b+f-.2,0,.12,.12,h-2,WD2);if(i==n-1)box(g,a+e-.2,b+f-.2,0,.12,.12,h-2,WD2)},{nap,snackTable:true});
 table(2,3.4,2,1,'#f3cf98');
 // ---- B
 run(.12,8.2,.6,2.7,20,(g,x,y,w,d,i)=>{box(g,x,y,0,w,d,18,'#f6d6a4');for(let r=0;r<2;r++){wallX(g,x+w,y+.08,y+d-.08,2+r*8,8+r*8,'#a87642');for(let q=0;q<5;q++)wallX(g,x+w,y+.12+q*.16,y+.25+q*.16,2+r*8,6+r*8+(q*7+i)%2,cols[(q+i+r*2)%6])}},{k:7.9});
 run(4.9,7.3,2,.55,22,(g,x,y,w,d,i)=>{box(g,x,y,0,w,d,14,'#ffe3ea');wallY(g,y+d,x+.12,x+w-.12,2,10,i?'#fff':'#ffb9c9');if(i)wallY(g,y+d,x+.3,x+.7,4,8,'#5b6478');disc(g,x+.35,y+.28,.18,i?'#444a5c':'#9fd4ef',14);disc(g,x+.72,y+.28,.14,i?'#e5484d':'#9fd4ef',14)});
 table(2.4,11.6,2,1,'#d9f0d2');
 // いないいないばあハウス（絵は main.js の playHouse）
 block(3.9,9.3,1.6,1.2);
 // ---- C
 run(7.75,7.25,.55,3.5,20,(g,x,y,w,d,i)=>{box(g,x,y,0,w,d,14,WD);for(let r=0;r<2;r++){wallX(g,x+w,y+.08,y+d-.08,2+r*6,6+r*6,mix(WD,.55));wallX(g,x+w,y+.2,y+d-.25,2+r*6,5+r*6,cols[(i+r*3)%6])}const c=pix(ART[['ball','kuma','rappa','tsumiki'][i%4]]);const p=P(x+.3,y+.5,14);g.drawImage(c,p[0]-(c.width>>1),p[1]-c.height+2)});
 run(9.6,7.2,2,.7,26,(g,x,y,w,d)=>{box(g,x,y,0,w,d,19,'#7a4a32');box(g,x,y+d-.05,8,w,.3,3,'#8d5a3e');flat(g,x+.03,y+d,w-.06,.2,'#fff',11);for(let q=0;q<5;q++)flat(g,x+.1+q*.18,y+d,.08,.1,'#2b2238',11)});FURN.slice(-2).forEach(f=>f.tap='piano');
 // slide
 add(12.4,7.9,.7,.9,26,g=>{box(g,12.4,7.9,0,.7,.9,16,'#8fd0f5');for(let i=0;i<3;i++)wallY(g,8.8,12.5,13,3+i*5,5+i*5,'#fff')});
 add(13.1,7.9,1.7,.9,24,g=>{poly(g,[P(13.1,7.9,16),P(14.8,7.9,0),P(14.8,8.8,0),P(13.1,8.8,16)],'#ffd23f');poly(g,[P(13.1,8.8,0),P(14.8,8.8,0),P(13.1,8.8,16)],'#e0a92c');poly(g,[P(13.1,8.8,16),P(14.8,8.8,0),P(14.8,8.8,3),P(13.1,8.8,20)],'#ff8f70')},{k:22});
 table(13.1,11.7,2,1,'#ffd9e2');
 // staff table
 run(16.2,12.5,1.6,.9,24,(g,x,y,w,d,i)=>{box(g,i?x+w-.2:x+.05,y+.05,0,.12,.12,8,'#8d93a5');box(g,x,y,8,w,d,2,'#f3efe6');if(i)box(g,x+w-.2,y+d-.2,0,.12,.12,8,'#8d93a5');else box(g,x+.05,y+d-.2,0,.12,.12,8,'#8d93a5');if(!i){box(g,x+.2,y+.35,10,.5,.35,1,'#6c7488');wallY(g,y+.35,x+.2,x+.7,11,17,'#4a5268');wallY(g,y+.35,x+.27,x+.63,12,16,'#8fd0f5')}else{const c=pix(ART.cup),p=P(x+.4,y+.5,10);g.drawImage(c,p[0]-3,p[1]-5)}});
 // F shoe shelves (L) + E time clock
 const cubby=(x,y,w,d,i,ax)=>g=>{};
 run(16.1,7.15,1.8,.5,18,(g,x,y,w,d,i)=>{box(g,x,y,0,w,d,15,'#f0cb95');for(let r=0;r<3;r++)for(let q=0;q<3;q++){wallY(g,y+d,x+.06+q*.3,x+.3+q*.3,1+r*5,5+r*5,'#94683c');wallY(g,y+d,x+.1+q*.3,x+.25+q*.3,1+r*5,3+r*5,cols[(q+r*2+i)%6])}});
 run(15.5,7.15,.55,2.85,26,(g,x,y,w,d,i,n)=>{box(g,x,y,0,w,d,15,'#f0cb95');for(let r=0;r<3;r++)for(let q=0;q<3;q++){wallX(g,x+w,y+.06+q*.3,y+.3+q*.3,1+r*5,5+r*5,'#94683c');wallX(g,x+w,y+.1+q*.3,y+.25+q*.3,1+r*5,3+r*5,cols[(q*2+r+i)%6])}
  if(i==n-1){box(g,x+.08,y+.4,15,.38,.42,11,'#dfe4ee');wallX(g,x+.46,y+.45,y+.78,20,25,'#26304f');wallX(g,x+.46,y+.5,y+.62,21,24,'#ff5d5d');wallX(g,x+.46,y+.45,y+.78,17,18,'#2b2238')}});FURN[FURN.length-1].tap='clock';
 prop(add,month);FURN[FURN.length-1].tap='deco';
 // お庭：花だん・木・すべり台は通れない
 block(8.2,0,9.8,.9);block(11.2,.9,2.4,1.6);block(15.4,.8,2.5,.9);
 // outdoor gate/tree objects are in the background
}
// monthly floor decoration beside the slide
function prop(add,m){const X=15,Y=11.4-0,at=(h,f)=>add(8.9,11,.7,.7,h,f);
 const tree=(g,x,y,cs)=>{box(g,x+.25,y+.25,0,.25,.25,5,'#8a5a3c');for(let i=0;i<5;i++){const r=.62-i*.12;disc(g,x+.37,y+.37,r,mix(cs,.8+i*.06),5+i*6);disc(g,x+.37,y+.37,r*.92,mix(cs,.92+i*.06),7+i*6)}};
 const x=8.9,y=11;
 const F={1:g=>{box(g,x+.1,y+.1,0,.5,.5,4,'#e8d3a8');disc(g,x+.35,y+.35,.33,'#fff',5);disc(g,x+.35,y+.35,.33,'#f4f0ea',8);disc(g,x+.35,y+.35,.24,'#fff',11);disc(g,x+.35,y+.35,.13,'#f08c3a',15)},
 2:g=>{const c=pix(ART.oni),p=P(x+.4,y+.4);g.drawImage(c,p[0]-4,p[1]-11)},
 3:g=>{for(let i=0;i<3;i++)box(g,x+i*.0,y+i*.22,0,.7,.24,18-i*6,'#e5484d');[[.15,.1,18,'#8a6bd0'],[.5,.1,18,'#ff9db5'],[.1,.3,12,'#ffd23f'],[.35,.3,12,'#fff'],[.6,.3,12,'#8fd0f5']].forEach(q=>{const p=P(x+q[0],y+q[1],q[2]);g.fillStyle=q[3];g.fillRect(p[0]-1,p[1]-4,4,4);g.fillStyle='#ffdcbf';g.fillRect(p[0],p[1]-6,2,2)})},
 4:g=>{box(g,x+.2,y+.2,0,.35,.35,8,'#8fd0f5');disc(g,x+.37,y+.37,.3,'#ffc1d3',12);disc(g,x+.37,y+.37,.36,'#ffd6e2',16);disc(g,x+.37,y+.37,.24,'#ffe9f0',21)},
 5:g=>{box(g,x+.3,y+.3,0,.1,.1,36,'#b98a5a');['#2b3a67','#e5484d','#4a9ad6'].forEach((c,i)=>{const p=P(x+.4,y+.3,34-i*8);g.fillStyle=c;g.fillRect(p[0],p[1],14,5);g.fillStyle='#fff';g.fillRect(p[0]+1,p[1]+1,3,3);g.fillStyle=OUT;g.fillRect(p[0]+2,p[1]+2,1,1);g.clearRect(p[0]+12,p[1]+2,2,1)})},
 6:g=>{box(g,x+.15,y+.15,0,.45,.45,7,'#b7c6d8');disc(g,x+.37,y+.37,.4,'#6cc26a',9);disc(g,x+.37,y+.37,.36,'#8d9cf0',13);disc(g,x+.37,y+.37,.24,'#b9b1ff',17)},
 7:g=>{box(g,x+.3,y+.3,0,.08,.08,36,'#6fae4e');for(let i=0;i<12;i++){const p=P(x+.35,y+.35,10+i*2.3);g.fillStyle=['#7cc45a','#ff9db5','#8fd0f5','#ffd23f'][i%4];g.fillRect(p[0]+(i%2?2:-7),p[1],5,2)}},
 8:g=>{box(g,x+.2,y+.2,0,.35,.35,6,'#c9794a');const p=P(x+.37,y+.37,8);g.fillStyle='#4f9a4a';g.fillRect(p[0],p[1]-14,1,16);g.fillRect(p[0]-4,p[1]-6,4,2);g.fillStyle='#ffd23f';g.fillRect(p[0]-4,p[1]-23,9,9);g.fillStyle='#8a5a3c';g.fillRect(p[0]-2,p[1]-21,5,5)},
 9:g=>{box(g,x+.1,y+.1,0,.5,.5,6,'#e0b77c');for(let i=0;i<3;i++)disc(g,x+.2+i*.16,y+.45-i*.05,.13,'#fff',9);disc(g,x+.35,y+.35,.13,'#fff',13);const p=P(x+.6,y+.1,4);g.fillStyle='#d9c27a';for(let i=0;i<3;i++)g.fillRect(p[0]+i*2,p[1]-20+i*2,1,18);},
 10:g=>{disc(g,x+.35,y+.35,.4,'#d9702a',0);box(g,x+.05,y+.05,1,.6,.6,10,'#f08c3a');const p=P(x+.65,y+.35,8);g.fillStyle=OUT;g.fillRect(p[0]-4,p[1],2,2);g.fillRect(p[0]+1,p[1]-2,2,2);g.fillRect(p[0]-4,p[1]+4,6,1);const q=P(x+.35,y+.35,11);g.fillStyle='#4f9a4a';g.fillRect(q[0],q[1]-4,2,5)},
 11:g=>{box(g,x+.25,y+.25,0,.2,.2,12,'#8a5a3c');disc(g,x+.37,y+.37,.42,'#d9572f',13);disc(g,x+.37,y+.37,.38,'#ef8436',18);disc(g,x+.37,y+.37,.24,'#ffc04a',24)},
 12:g=>{tree(g,x,y,'#3f9a62');for(let i=0;i<9;i++){const p=P(x+.37,y+.37,8+i*3.2);g.fillStyle=['#e5484d','#ffd23f','#8fd0f5'][i%3];g.fillRect(p[0]+((i*5)%9)-5+(i>5?1:0),p[1],2,2)}const p=P(x+.37,y+.37,37);g.fillStyle='#ffd23f';g.fillRect(p[0]-2,p[1],5,2);g.fillRect(p[0],p[1]-2,1,6)}};
 at(42,F[m])}
const DECO={1:['w..w/.ww./wrrw/wrrw'.split('/'),'.b./bbb/bwb/.b.'.split('/')],2:['y..y/rrrr/rKKr/rwwr'.split('/')],3:['.p.p./ppppp/.pyp./p.p.p'.split('/')],4:['.p.p./ppppp/.pyp./p.p.p'.split('/'),['yy.','yyo','yy.']],5:['bbbb./bwbbb/bbbb.'.split('/'),'rrrr./rwrrr/rrrr.'.split('/')],6:['..s../.sss./sssss/..n../..nn.'.split('/'),'.w./www/.w./w.w'.split('/')],7:['..y../yyyyy/.yyy./y...y'.split('/')],8:['.r.y./r.w.y/.s.g./s...g'.split('/'),'rrrrr/rKrKr/.rrr./.ggg.'.split('/')],9:['.yyy./yyyyy/yyyyy/.yyy.'.split('/')],10:['..g../ooooo/oKoKo/ooooo'.split('/'),'v...v/vvvvv/.v.v.'.split('/')],11:['..r../r.r.r/.rrr./..n..'.split('/'),'.yyy./yyyyy/.yyy./..n..'.split('/')],12:['..y../.ddd./ddrdd/..n..'.split('/'),'.w.w./wwwww/.w.w.'.split('/')]};
const seasonOf=m=>m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter';
// seasonal plants & things outside
const frontTrees=document.createElement("canvas");frontTrees.width=440;frontTrees.height=240;const PL=document.createElement('canvas');PL.width=320;PL.height=150; // flower beds in front of the low walls
function garden(g0,m,sn){let g=g0;const S=seasonOf(m);const dot=(x,y,z,c,w=2,h=2)=>{const p=P(x,y,z);g.fillStyle=c;g.fillRect(p[0]-(w>>1)|0,p[1]-h|0,w,h)};
 const plant=(x,y,i)=>{if(S=='winter'){disc(g,x,y,.3,'#2f6f52',3);disc(g,x,y,.27,sn?'#fff':'#3f8a63',8);dot(x-.1,y,9,'#e5484d',3,3);dot(x+.15,y+.05,7,i%2?'#ff9db5':'#e5484d',3,3);return}
  if(m==6){disc(g,x,y,.3,'#4f9a56',3);disc(g,x,y,.26,['#8d9cf0','#c9a7f2','#8fd0f5'][i%3],8);dot(x-.1,y,10,'#fff',1,1);dot(x+.1,y,9,'#fff',1,1);return}
  if(S=='summer'){dot(x,y,0,'#4f9a4a',2,17);dot(x-.12,y,7,'#6cc26a',4,2);dot(x+.12,y,11,'#6cc26a',4,2);dot(x,y,15,'#ffd23f',9,9);dot(x,y,17,'#8a5a3c',5,5);return}
  if(S=='autumn'){for(let k=0;k<3;k++){dot(x+(k-1)*.16,y,0,'#6fae5a',1,8+k%2*3);dot(x+(k-1)*.16,y,8+k%2*3,['#ff9db5','#fff','#e07ab8'][(i+k)%3],3,3)}return}
  dot(x,y,0,'#4f9a4a',2,8);dot(x+.1,y,1,'#6cc26a',2,5);dot(x,y,7,['#e5484d','#ffd23f','#ff9db5','#fff'][i%4],4,5)};
 const f=PL.getContext('2d');f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,320,150);f.translate(160,-140);g=f;for(let i=0;i<9;i++)plant(8.3+i*.5,15.15,i+2);for(let i=0;i<5;i++)plant(18.75,11.2+i*.55,i+1);vivid(PL);g=g0;
 for(let i=0;i<11;i++)plant(8.8+i*.55,.35,i);
 if(m==7||m==8){disc(g,16.4,2.9,.85,'#ff9db5',0);disc(g,16.4,2.9,.85,'#ffb9c9',4);disc(g,16.4,2.9,.68,'#8fd0f5',4);disc(g,16.3,2.85,.4,'#c4ecff',4);dot(16.7,3,5,'#ffd23f',5,4)}
 if(m>=10&&m<=11||m==9){for(let i=0;i<70;i++){const r=hash(i,81)*.8,a=hash(i,82)*6.3;dot(16.4+Math.cos(a)*r,2.9+Math.sin(a)*r,(.8-r)*9,['#e4702f','#f0b52e','#c4482e'][i%3],3,2)}for(let i=0;i<7;i++){const x=1+i*.35;dot(x,15.4,0,'#a8a15a',1,14+i%3*2);dot(x+.05,15.4,13+i%3*2,'#f3e6bd',3,6)}}
 if(m==5){box(g,16.4,2.7,0,.12,.12,62,'#b98a5a');['#2b3a67','#e5484d','#4a9ad6','#6cc26a'].forEach((c,i)=>{const p=P(16.5,2.7,60-i*11),X=p[0]|0,Y=p[1]|0;g.fillStyle=OUT;g.fillRect(X-1,Y-1,28,9);g.fillStyle=c;g.fillRect(X,Y,26,7);g.fillStyle='#fff';g.fillRect(X+1,Y+1,5,5);g.fillStyle=OUT;g.fillRect(X+3,Y+2,2,2);g.fillStyle='rgba(255,255,255,.5)';for(let k=0;k<4;k++)g.fillRect(X+9+k*4,Y+(k%2)*3,2,3)})}
 if(m==1)[[18.9,7.3],[18.9,10.4]].forEach(q=>{box(g,q[0]-.2,q[1]-.2,0,.45,.45,7,'#c9a66a');[-3,0,3].forEach((o,i)=>{const p=P(q[0],q[1],7);g.fillStyle='#5fae58';g.fillRect((p[0]|0)+o-1,(p[1]|0)-[10,15,8][i],3,[12,17,10][i])});dot(q[0]-.1,q[1],8,'#2f6f52',8,4);dot(q[0],q[1]+.1,8,'#e5484d',3,3)});
 if(sn){for(let i=0;i<6;i++)disc(g,16.4,2.9,.8-i*.12,i%2?'#fff':'#dfeaf4',i*2);const p=P(17.2,3.3,0);g.fillStyle='#fff';g.fillRect(p[0]-3|0,p[1]-5|0,8,5);g.fillStyle='#6cc26a';g.fillRect(p[0]-2|0,p[1]-8|0,2,3);g.fillRect(p[0]+1|0,p[1]-8|0,2,3);g.fillStyle='#e5484d';g.fillRect(p[0]-2|0,p[1]-4|0,1,1)}}
// ---- static background ----
const BGW=1500,BGH=1000,BOX=700,BOY=330;const BG=document.createElement('canvas');BG.width=BGW;BG.height=BGH;
const TREES=[[4,-3.5],[9.4,-3.2],[14.6,-3],[-2.6,-2.6],[-3.2,2.6],[-3.6,8.2],[-3,13.6],[17.6,5.2,.8],[-8,4],[-8.5,11],[-8,-3],[1,-8],[7,-8.5],[13,-8],[-5,20],[3,24],[10,24.5],[15.5,24],[-9,18],[17,-7],[31.5,-6],[31.8,2],[32,10],[31.6,18],[31.8,26],[-14,0],[-14,8],[-13,15]].sort((a,b)=>a[0]+a[1]-b[0]-b[1]).filter(t=>t[0]+t[1]<15||t[0]<0||t[0]>18||t[1]>14),FTREES=[[1,18.6,.9],[6.4,19,1],[12.4,18.7,.9],[17.2,19,1]],YTREE=[13,2.2,1];
// 道の向こうの木は、手前を通る人や車と前後が入れかわるので、地面には影だけ描き、木は main.js で奥行き順に描く
const roadTree=t=>t[0]>29;
// 木を揺らす時のために、木の無い背景（BARE・FBARE）と、木だけの絵（TSPR）も作っておく
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},BARE=cvs(BGW,BGH),FBARE=cvs(440,240),TSPR=new Map();
function drawBG(month,snow,tod,shut,bare){if(!bare){drawBG(month,snow,tod,shut,1);for(const[c,o]of[[BARE,BG],[FBARE,frontTrees]]){const q=c.getContext('2d');q.clearRect(0,0,c.width,c.height);q.drawImage(o,0,0)}} // tod day|dusk|night
 const g=BG.getContext('2d');g.setTransform(1,0,0,1,0,0);
 const S=seasonOf(month),sn=snow;
 const gr=sn?['#e4edf5','#d3e0ec','#f6fafd']:{spring:['#a9d98a','#9acd7b','#c3e8a5'],summer:['#7fc46a','#70b55d','#98d582'],autumn:['#c9c27a','#bbb16a','#dcd593'],winter:['#c5cf9f','#b7c190','#d6deb4']}[S];
 g.fillStyle=gr[0];g.fillRect(0,0,BGW,BGH);
 for(let i=0;i<5200;i++){g.fillStyle=gr[1+(i&1)];g.fillRect(hash(i,3)*BGW|0,hash(i,4)*BGH|0,2+(i%3==0),1)}
 g.translate(BOX,BOY);
 // road & sidewalk on the right
 const Y0=-40,Y1=50,rd=sn?'#8b93a5':'#6a7086';
 flat(g,20.4,Y0,3,Y1-Y0,sn?'#f0f4f8':'#e3ddd2');for(let y=Y0;y<Y1;y+=1)flat(g,20.4,y,3,.06,sn?'#d9e3ec':'#cfc7ba');
 flat(g,23.4,Y0,.25,Y1-Y0,'#b9bdc8');flat(g,23.65,Y0,5.2,Y1-Y0,rd);for(let y=Y0;y<Y1;y+=2.4)flat(g,26.15,y,.18,1.3,'#fff');flat(g,28.85,Y0,.25,Y1-Y0,'#b9bdc8');flat(g,29.1,Y0,2.4,Y1-Y0,sn?'#f0f4f8':'#e3ddd2');
 for(let i=0;i<6;i++)flat(g,23.9+i*.85,15.5,.45,2.4,'#fff');
 // ベビーカー置き場（建物と歩道のあいだ）
 flat(g,19.1,10.75,1.3,3.45,sn?'#e3eaf2':'#cfc6b6');flat(g,19.16,10.81,1.24,3.33,sn?'#f3f7fb':'#ece4d6');for(let i=1;i<3;i++)flat(g,19.16,10.75+i*1.15,1.24,.05,sn?'#dbe4ee':'#d6ccbb');
 // approach
 flat(g,18.2,7.9,2.2,2.1,'#efe2cd');for(let i=0;i<3;i++)flat(g,18.2,8.55+i*.6,2.2,.05,'#d8c7ac');
 // garden
 flat(g,8.4,.2,9.6,6.6,sn?'#eef4f9':S=='winter'?'#dccfa8':'#ead9ab');for(let i=0;i<150;i++){const p=P(8.6+hash(i,7)*9.2,.4+hash(i,8)*6.2);g.fillStyle=sn?'#d6e3ee':'#d8c48f';g.fillRect(p[0]|0,p[1]|0,2,1)}
 const fence=(x0,y0,x1,y1)=>{const n=Math.round(Math.hypot(x1-x0,y1-y0)*3);for(let i=0;i<=n;i++){const p=P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n);g.fillStyle=['#ff9db5','#ffd23f','#8fd0f5','#9ad18b'][(i>>1)%4];g.fillRect(p[0]-1|0,(p[1]|0)-11,3,11);if(sn){g.fillStyle='#fff';g.fillRect(p[0]-1|0,(p[1]|0)-12,3,2)}}};

 // sandbox, swing-ish climbing dome
 box(g,9.2,2.6,0,2.2,1.6,3,'#c98f58');flat(g,9.4,2.8,1.8,1.2,sn?'#fff':'#f7e6b8',2);{const p=P(10.2,3.3,3);g.fillStyle='#e5484d';g.fillRect(p[0],p[1]-4,4,4);g.fillStyle='#4a78d6';g.fillRect(p[0]+6,p[1]-1,5,2)}
 box(g,15,1,0,.9,.9,14,'#ff9db5');poly(g,[P(15.9,1,14),P(17.4,1,0),P(17.4,1.9,0),P(15.9,1.9,14)],'#8fd0f5');poly(g,[P(15.9,1.9,0),P(17.4,1.9,0),P(15.9,1.9,14)],'#5f9fc8');
 // trees
 const tr=(x,y,big=1,g=BG.getContext("2d"),part=bare?1:0)=>{const p=P(x,y);const X=p[0]|0,Y=p[1]|0;if(part<2)disc(g,x+.1,y+.1,1.05*big,sn?'#c6d5e3':mix(gr[1],.86));if(part==1)return;g.fillStyle='#6d4a34';g.fillRect(X-2,Y-18*big|0,5,18*big);g.fillStyle='#55382a';g.fillRect(X+1,Y-18*big|0,2,18*big);
  const cs=S=='spring'?(month==5?['#5fae58','#7cc76a','#a3dd8a']:['#f09ab4','#ffbdd0','#ffe0ea']):S=='summer'?['#2f8a4e','#46a75d','#79cb7a']:S=='autumn'?(month==9?['#4f9a4e','#73b558','#a6cf6a']:hash(x*9|0,y*7|0)>.5?['#c4482e','#e4702f','#ffa64a']:['#d08f1f','#f0b52e','#ffdb62']):null;
  const colors=cs||['#235450','#347464','#57a17e'];
  const b=big*(.9+hash(X,Y)*.23);
  function tuft(u,v,r,c){
    g.fillStyle=c;
    for(let a=-r;a<=r;a++){
      const w=Math.round(Math.sqrt(r*r-a*a)*1.24);
      g.fillRect(Math.round(X+u*b)-w,Math.round(Y+v*b)+a,2*w+1,1)
    }
  }
  for(const [u,v,r] of [[0,-27,15],[-10,-23,10],[10,-24,10],[1,-32,13]]){
    const n=Math.round(r*b);
    tuft(u,v,n,'#23394a');tuft(u,v-1,n-1,colors[0]);tuft(u-1,v-4,n-3,colors[1]);
    tuft(u-3,v-6,n-6,colors[2]);
    if(sn){tuft(u-1,v-6,n-3,'#bed6ed');tuft(u-2,v-8,n-4,'#fffaff')}
    for(let i=0;i<12;i++){
      g.fillStyle=sn?'#e2effb':colors[i%3];
      g.fillRect(X+(u+(hash(i,X)-.5)*r*1.65)*b|0,Y+(v-6+hash(i,Y)*10)*b|0,2,2)
    }
  }
 };
 TREES.forEach(t=>tr(t[0],t[1],t[2]||1,undefined,bare||roadTree(t)?1:0));
 // flowers / leaves
 for(let i=0;i<90;i++){const x=-8+hash(i,11)*26,y=14.6+hash(i,12)*7;const p=P(x,y);if(sn)continue;g.fillStyle=S=='spring'?['#ff9db5','#fff','#ffd23f'][i%3]:S=='summer'?['#fff','#ffd23f'][i%2]:S=='autumn'?['#e4702f','#f0b52e','#c4482e'][i%3]:'#a9b383';g.fillRect(p[0]|0,p[1]|0,2,S=='autumn'?1:2)}
 // ---- building base
 box(g,-.35,-.35,-7,18.9,14.95,7,'#cfd3df','#a9aec2','#969cb4');
 flat(g,8.35,-.4,10.6,7.2,'rgba(0,0,0,0)');
 // re-lay garden on the plinth
 flat(g,8.2,-.35,10.4,7.35,sn?'#eef4f9':S=='winter'?'#dccfa8':'#ead9ab');for(let i=0;i<150;i++){const p=P(8.6+hash(i,7)*9.2,.2+hash(i,8)*6.4);g.fillStyle=sn?'#d6e3ee':'#d8c48f';g.fillRect(p[0]|0,p[1]|0,2,1)}
 fence(8.3,-.2,18.3,-.2);
 box(g,9.2,2.2,0,2.2,1.6,3,'#c98f58');flat(g,9.4,2.4,1.8,1.2,sn?'#fff':'#f7e6b8',2);{const p=P(10.2,2.9,3);g.fillStyle='#e5484d';g.fillRect(p[0],p[1]-4,4,4);g.fillStyle='#4a78d6';g.fillRect(p[0]+6,p[1]-1,5,2)}

 box(g,15.4,.8,0,.9,.9,16,'#ff9db5');for(let i=0;i<3;i++)wallY(g,1.7,15.5,16.2,3+i*5,5+i*5,'#fff');poly(g,[P(16.3,.8,16),P(17.9,.8,0),P(17.9,1.7,0),P(16.3,1.7,16)],'#8fd0f5');poly(g,[P(16.3,1.7,0),P(17.9,1.7,0),P(16.3,1.7,16)],'#5f9fc8');
 garden(g,month,sn);
 tr(...YTREE);
 // floors
 const fl=(x,y,w,d,a,b)=>{for(let i=0;i<w;i++)for(let j=0;j<d;j++)flat(g,x+i,y+j,1,1,(i+j)%2?a:b)};
 fl(0,0,8,7,'#ffe9a8','#fff2c4');fl(0,7,8,7,'#f7cfa6','#fbdcb9');
 for(let i=0;i<10;i++)for(let j=0;j<14;j++)flat(g,8+i,7+j*.5,1,.5,['#eac693','#e4bd87','#efcd9d'][(i*2+j*5)%3]);
 flat(g,16,7.6,2,2.6,'#c9ced9');for(let i=0;i<4;i++)flat(g,16+i*.5,7.6,.04,2.6,'#b4bac8');for(let i=0;i<5;i++)flat(g,16,7.6+i*.52,2,.04,'#b4bac8');box(g,16,10.1,0,2,.12,2,'#c98f58');
 // staggered maple floor
 for(const [x,y,w] of [[0,7,8],[8,7,10]]){
 for(let j=0;j<14;j++)for(let i=-j%2;i<w;i+=2){
 const a=Math.max(i,0),l=Math.min(w,i+2)-a,t=y+j*.5;
 flat(g,x+a,t,l,.5,['#eab47e','#efc391','#f4cc9c','#f6d1a4'][hash(i,j)*4|0]);
 flat(g,x+a,t,l,.065,'#d39976');flat(g,x+a,t,.07,.5,'#dca378');
 flat(g,x+a+.16,t+.22,l*.39,.06,'#ffe1ad');
 }}
 for(const [x,y,w,d] of [[0,0,8,.55],[0,0,.5,14],[8,7,10,.45],[1,0,3,1],[.1,8,1,3],[9.6,7.4,2.3,1],[5,3,2.7,2.7],[7.7,7.4,1,3.7]])flat(g,x,y,w,d,'#6c395226');
 // rugs
 const jc=['#ffc6d6','#bfe3f7','#ffe28a','#c8ebb8'];for(let i=0;i<4;i++)for(let j=0;j<3;j++)flat(g,.6+i,2.8+j,1,1,jc[(i+j*2)%4]);
 disc(g,4.75,9.95,1.75,'#7bb77a');disc(g,4.75,9.95,1.62,'#a5d79a');for(let i=0;i<4;i++)disc(g,5.85+(i%2)*.1,9.9+i*.42,.15,'#f3e6c4');for(let i=0;i<26;i++){const a=i/26*6.283,r=1.42,p=P(4.75+Math.cos(a)*r,9.95+Math.sin(a)*r);g.fillStyle=['#fff','#ffd23f','#ff9db5'][i%3];g.fillRect(p[0]|0,p[1]|0,2,2)}
 disc(g,12.2,10.9,1.9,'#f58fa6');disc(g,12.2,10.9,1.72,'#ffd3dc');disc(g,12.2,10.9,1.3,'#fff3f0');disc(g,12.2,10.9,.9,'#ffd3dc');
 // back walls
 const sky=tod=='night'?'#2c3763':tod=='dusk'?'#ffb48a':'#aee0fa',sky2=tod=='night'?'#3d4a7c':tod=='dusk'?'#ffd2a6':'#dcf3ff';
 const wx=(a,b,c,k)=>{wallX(g,0,a,b,0,H,c);wallX(g,0,a,b,0,12,k);wallX(g,0,a,b,12,13,'#fff')},wy=(y,a,b,c,k)=>{wallY(g,y,a,b,0,H,c);wallY(g,y,a,b,0,12,k);wallY(g,y,a,b,12,13,'#fff')};
 wx(0,7,'#fff6d8','#ffd96b');wx(7,14,'#ffeadb','#f2a878');wy(0,0,8,'#fffae6','#ffe08a');// Keep the cutaway below the nursery partition in screen space.
 for(let i=0;i<5;i++){const x=8+i*.5,h=9+i*8;box(g,x,6.7,0,.5,.3,h,'#fff9ef','#fff0f3','#cc869d');wallY(g,7,x,x+.5,0,Math.min(h,12),'#ffb9c9')}
 wy(7,10.5,18,'#fff0f3','#ffb9c9');
 const winX=(a,b)=>{wallX(g,0,a-.08,b+.08,17,38,'#fff');wallX(g,0,a,b,18,37,sky);wallX(g,0,a,a+(b-a)*.35,24,37,sky2);wallX(g,0,(a+b)/2-.04,(a+b)/2+.04,18,37,'#fff')},winY=(y,a,b)=>{wallY(g,y,a-.08,b+.08,17,38,'#fff');wallY(g,y,a,b,18,37,sky);wallY(g,y,a,a+(b-a)*.35,24,37,sky2);wallY(g,y,(a+b)/2-.04,(a+b)/2+.04,18,37,'#fff')};
 winX(1,2.6);winX(4.2,5.8);winX(11.4,13);winY(0,4.8,6.6);winY(7,10.85,12.35);winY(7,12.6,14);
 for(const a of [1,4.2,11.4])box(g,0,a-.12,15,.25,1.84,2,'#fff6dc','#c48c70','#b08777');
 for(const [x,y,l] of [[4.8,0,1.8],[10.85,7,1.5],[12.6,7,1.4]])box(g,x-.12,y,15,l+.24,.25,2,'#fff6dc','#bf8b70','#b08777');
 for(const [x,y,l] of [[0,0,8],[8,7,10]]){wallY(g,y,x,x+l,0,3,'#bb795c');wallY(g,y,x,x+l,3,4,'#ffe0a5')}
 wallX(g,0,0,14,0,3,'#ad6853');wallX(g,0,0,14,3,4,'#ffdc9d');
 // top caps
 poly(g,[P(-.3,-.3,H),P(8.2,-.3,H),P(8.2,0,H),P(0,0,H),P(0,14,H),P(-.3,14,H)],'#ffffff');poly(g,[P(10.5,6.7,H),P(18.2,6.7,H),P(18.2,7,H),P(10.5,7,H)],'#fff');wallX(g,18.2,6.7,7,0,H,'#e6d3da');wallX(g,8.2,-.3,0,0,H,'#e6dfc8');wallY(g,14,-.3,0,0,H,'#e8d8cc');
 // wall decoration by month
 const sk=(rows,ax,x,y,z)=>{const b=P(x,y,z);rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch=='.')return;for(let q=0;q<2;q++){const dx=i*2+q;g.fillStyle=PAL[ch];g.fillRect((b[0]|0)+(ax?-dx:dx),(b[1]|0)+(dx>>1)+j*2,1,2)}}))};
 const D=DECO[month];for(let i=0;i<4;i++)sk(D[i%D.length],1,0,[.3,3,6.2,3.4][i],[34,34,34,24][i]);[[.7],[2.3],[3.8]].forEach((q,i)=>sk(D[i%D.length],0,q[0],0,34));[7.6,9.4,13.3].forEach((y,i)=>sk(D[i%D.length],1,0,y,38));[12.4,15.3,16.4].forEach((x,i)=>sk(D[i%D.length],0,x,7,36));
 for(const [a,b,k] of [[.5,0,'#ed6347'],[2,0,'#55984c'],[3.5,0,'#ffa729'],[15.4,7,'#ef7196'],[16.7,7,'#5ba677']]){
 wallY(g,b,a-.08,a+1.08,20,36,'#b67968');wallY(g,b,a,a+1,21,35,'#fffdf0');
 wallY(g,b,a+.2,a+.8,25,30,k);wallY(g,b,a+.34,a+.65,24,32,k);wallY(g,b,a+.38,a+.55,28,30,'#fff');
 }
 // うさぎ組からお庭へ出るドア
 {const[a,b]=YDOOR;wallY(g,7,a-.14,b+.34,0,36,'#c9794a');wallY(g,7,a-.08,b+.28,0,34,'#f2a65a');wallY(g,7,a,b,0,32,sn?'#eef4f9':S=='winter'?'#dccfa8':'#ead9ab');for(const[u,z]of[[.12,25],[.42,20],[.2,12],[.5,7]])wallY(g,7,a+u,a+u+.1,z,z+1,sn?'#dbe6ef':'#d8c48e');
  if(shut){const e=b+.2;wallY(g,7,a,e,0,32,'#fff6e0');wallY(g,7,a+.16,e-.16,15,28,sky);wallY(g,7,a+.16,a+.38,21,28,sky2);wallY(g,7,a+.16,e-.16,4,5,'#ecd9b4');wallY(g,7,a+.16,e-.16,10,11,'#ecd9b4');wallY(g,7,e-.13,e-.05,12,16,'#8a5a3c')}else{wallY(g,7,b,b+.22,1,32,'#fff');wallY(g,7,b+.05,b+.18,4,30,sn?'#f6fafd':'#f5ecd0');wallY(g,7,b+.01,b+.05,13,18,'#8a5a3c')}flat(g,a-.05,7.02,b-a+.1,.42,'#6cc26a');flat(g,a+.05,7.12,b-a-.1,.2,'#8cd98a')}
 // garland
 const gar=(f,n)=>{for(let i=0;i<=n;i++){const p=f(i/n),s=Math.abs((i%8)-4);g.fillStyle=['#ff9db5','#ffd23f','#8fd0f5','#9ad18b'][(i>>1)%4];g.fillRect(p[0]|0,(p[1]|0)+4-s,2,3)}};
 gar(t=>P(0,.2+t*13.6,44),70);gar(t=>P(.2+t*7.7,0,44),40);gar(t=>P(10.6+t*7.2,7,44),38);
 const fg=frontTrees.getContext('2d');
 fg.resetTransform();fg.clearRect(0,0,440,240);fg.translate(380,-90);
 for(const [x,y,b] of FTREES)tr(x,y,b,fg);
 vivid(frontTrees);
 vivid(BG);
 if(!bare)for(const t of[...TREES,YTREE,...FTREES]){const p=P(t[0],t[1]),c=cvs(80,72),q=c.getContext('2d');q.translate(40-(p[0]|0),66-(p[1]|0));tr(t[0],t[1],t[2]||1,q,2);vivid(c);TSPR.set(t,c)}
}
const YDOOR=[14.4,15.12];
// 奥の壁。お庭にいる子が壁のうしろに隠れるように切り抜く（ドアの開口は見える）
const YWALL=[P(8,7,0),...[0,1,2,3,4].flatMap(i=>[P(8+i*.5,6.7,9+i*8),P(8.5+i*.5,6.7,9+i*8)]),P(10.5,6.7,H),P(18.2,6.7,H),P(18.2,7,0)],YHOLE=[P(YDOOR[0],7,0),P(YDOOR[1],7,0),P(YDOOR[1],7,32),P(YDOOR[0],7,32)];
const inYard=a=>a.x>8.2&&a.y<7;
// 雨の日はお庭のドアを閉める。外に人がいる間と、出入りの途中は開けておく
const doorShut=()=>wxNow()=='rain'&&![...kids,...sens].some(a=>a.st=='in'&&(inYard(a)||a.path.some(p=>p[0]>8.2&&p[1]<7)));
const BUILD=[P(-.35,-.35,H),P(8.2,-.35,H),P(8.2,-.35,0),[70,96],P(18.25,6.65,H),P(18.3,6.65,0),P(18.3,14.3,0),P(-.35,14.3,0),P(-.35,14.3,H-4)];



