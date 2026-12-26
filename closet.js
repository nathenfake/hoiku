const parts=['帽子','スタイ','上着','ズボン'], ranks=['ふつう','レア','超レア','激レア'],prices=[100,300,800,2000];
const shapes=[
'キャップ ベレー帽 ニット帽 麦わら帽 ねこ耳 くま耳 うさ耳 とんがり帽 恐竜フード 王冠',
'まる型 しずく 三角 セーラー えり付き フリル リボン 花びら 羽つき 星型',
'Tシャツ シャツ ベスト パーカー セーラー カーディガン ジャケット フリル服 マント 王子服',
'短パン デニム ジョガー スパッツ バルーン サロペット カーゴ マリン フリル 王子パンツ'
].map(x=>x.split(' '));
const motifs='ギンガム 水玉 グラデ 小花 ボーダー アーガイル ハート タータン 夜空 ななめ縞'.split(' ');
const fabrics=[
 ['#ffc3cf','#bc647d','#fff3ea'],['#aedbf6','#427997','#f9ffff'],
 ['#d5c4fc','#9165c6','#fff1dc'],['#afe4ce','#39796d','#fff6da'],
 ['#ffdaae','#c27a4a','#fff6da'],['#c7cbfa','#6860a9','#fff3ec'],
 ['#f1bada','#ae497a','#ffeef8'],['#427a79','#203f55','#f2bc80'],
 ['#484674','#29294b','#ffdd81'],['#ac5747','#773c42','#ffc680']
];
function fabric(p,i){return fabrics[(i%10+3*(i/10|0)+p*2)%10]}
function textile(i,x,y,f){
 const [b,d,l]=f,u=(x+120)%6,v=(y+120)%6;
 switch(i%10){
 case 0:return u<3&&v<3?d:u>=3&&v>=3?l:b;
 case 1:return (u+3*(v>=3))%6<2&&v%3<2?d:b;
 case 2:return [l,l,b,b,b,d,d][Math.min(6,Math.max(0,y))];
 case 3:return ['..l...','.ldl..','..l...','...d..','....l.','...ldl'][v][u]=='l'?l:['......','..d...','......','...d..','......','....d.'][v][u]=='d'?d:b;
 case 4:return [b,b,d,l,b,b][v];
 case 5:return Math.abs(u-3)+Math.abs(v-3)<3?d:Math.abs(u-3)+Math.abs(v-3)==3?l:b;
 case 6:return ['......','.d.d..','.ddd..','..d...','......','.....l'][v][u]=='d'?d:v==5&&u==5?l:b;
 case 7:return u==0||v==0?d:u==2||v==2?l:b;
 case 8:return u==v&&u==5||Math.abs(u-2)+Math.abs(v-2)<=1?l:b;
 default:return [d,b,b,l,b,b][(u+v)%6]
 }
}
const grade=i=>i<50?0:i<80?1:i<95?2:3;
const label=(p,i)=>i<0?'いつもの服':motifs[i%10]+'の'+shapes[p][i/10|0];
const today=()=>Math.floor((Date.now()+32400000)/86400000);
function wallet(){
 const w=save.closet??={coins:300,owned:[],eq:[-1,-1,-1,-1],date:0,plays:0};
 if(w.date<today()){w.date=today();w.plays=0;w.coins+=100;keep()}
 return w
}
function dressed(o){
 const q={...o},[h,b,t,p]=o.outfit;
 if(h>=0)delete q.hat;
 if(t>=0){q.top=fabric(2,t)[0];delete q.top2;delete q.deco}
 if(p>=0)q.bot=fabric(3,p)[0];
 if(b>=0&&q.deco=='bib')delete q.deco;
 return q
}
function detail(R,p,i,x,y,back=false,iconMode=false){
 if(i<0)return;
 const n=i/10|0,f=fabric(p,i),[c,a,w]=f;
 const r=(dx,dy,l,h,col=c)=>{
 if(col!==c)return R(col,x+dx,y+dy,l,h);
 for(let row=0;row<h;row++)for(let k=0;k<l;k++)R(textile(i,dx+k+2,dy+row+(p==0?3:0),f),x+dx+k,y+dy+row,1,1)
 };
 if(p==0){
 r(-6,-2,13,5);r(-4,-3,9,2);
 switch(n){
 case 0:r(-2,2,12,1,a);break;
 case 1:r(-8,-3,14,3);r(-3,-5,2,2);break;
 case 2:r(-2,-7,5,4,w);r(-7,2,15,2,w);break;
 case 3:r(-10,2,21,2,a);r(-5,-4,11,4,a);break;
 case 4:for(const k of [-6,3]){r(k,-6,4,5);r(k+1,-7,2,3);r(k+1,-5,2,2,'#ffb2ba')}break;
 case 5:for(const k of [-8,4]){r(k,-5,5,5);r(k+1,-4,3,3,a)}break;
 case 6:for(const k of [-5,2]){r(k,-11,4,9);r(k+1,-10,2,6,'#ffd1d4')}break;
 case 7:for(let j=1;j<6;j++)r(-j,j-9,2*j+1,2);r(-1,-11,3,3,a);break;
 case 8:for(let j=-6;j<7;j+=4)r(j,-5,2,4,a);r(-8,0,2,8);r(7,0,2,8);break;
 case 9:for(let j=-6;j<=6;j+=3)r(j-1,-6+(j%2?2:0),3,6,a);r(-7,2,15,1,a)
 }
 }else if(p==1){
 if(back){r(-4,0,9,1);r(-2,1,5,2);return}
 const widths=[[3,4,4,4,3,2],[2,3,4,4,3,1],[4,4,3,2,1,0],[4,4,4,4,4,4],[5,4,3,3,3,3],[4,5,4,5,4,5],[5,4,3,4,5,2],[3,5,4,4,5,3],[6,6,5,4,3,2],[2,5,4,3,4,1]][n];
 widths.forEach((l,j)=>r(-l,j,2*l+1,1));r(-2,0,5,1,w);
 }else{
 if(p===2){
  const sleeve=[3,5,1,6,3,5,5,3,6,4][n];
  r(-4,0,9,7);r(-6,0,2,sleeve);r(5,0,2,sleeve);
  r(-2,0,5,1,w);r(-1,0,3,2,w);
  if(n==1||n==5||n==6){r(0,1,1,6,a);r(0,3,1,1,w);r(0,5,1,1,w)}
  if(n==3){r(-4,-1,9,1,a);r(-2,4,5,2,w)}
  if(n==2||n==4||n==9){r(-3,1,2,1,a);r(2,1,2,1,a);r(-1,2,3,1,a)}
  if(n==7||n==8){r(-5,5,11,2);for(let z=-5;z<=5;z+=2)r(z,6,1,1,w)}
  if(n==6||n==9)for(const z of [-3,2])r(z,4,2,1,w)
 }else{
  const len=[4,6,6,6,5,6,6,5,5,5][n]+(iconMode?2:0),m=n==3?3:4;
  r(-m,0,2*m+1,3);r(-m,3,m-(iconMode?1:0),len-3);r(iconMode?2:1,3,m-(iconMode?1:0),len-3);
  if(n==4||n==8||n==9)r(-5,1,11,2);
  r(-m,0,2*m+1,1,a);r(0,0,1,1,w);
  if(n==5){r(-3,-3,1,4,a);r(3,-3,1,4,a);r(-2,-2,5,3)}
  if(n==1||n==6)for(const z of [-4,2])r(z,1,3,n==6?2:1,w);
  if(n==2||n==7||n==9)for(const z of [-4,1])r(iconMode&&z==1?2:z,len-1,iconMode?3:4,1,n==9?'#ffcf65':w);
  if(n==8)for(let z=-4;z<=4;z+=2)r(z,3,1,1,w)
 }
 }
}
function shopIcon(p,i){
 const canvas=document.createElement('canvas');canvas.width=p==3?16:24;canvas.height=p==3?12:18;
 const ctx=canvas.getContext('2d'),dots=[];
 detail((c,x,y,w,h)=>dots.push([c,x,y,w,h]),p,i,p==3?8:12,0,false,true);
 const lo=Math.min(...dots.map(q=>q[2])),hi=Math.max(...dots.map(q=>q[2]+q[4]));
 const dy=Math.floor((canvas.height-hi-lo)/2);
 ctx.fillStyle='#39344f';
 for(const [,x,y,w,h] of dots)ctx.fillRect(x-1,y+dy-1,w+2,h+2);
 for(const [c,x,y,w,h] of dots){ctx.fillStyle=c;ctx.fillRect(x,y+dy,w,h)}
 return canvas
}
function wardrobePixels(o,R,hx,hy,w,h,crawl,sit,back){
 const [hat,bib,top,pants]=o.outfit;
 const x=hx+(w>>1),y=hy+h-1;
 if(o.pose!='head'){
 detail(R,3,pants,crawl?14:20,crawl?43:sit?44:43,back);
 detail(R,2,top,crawl?19:20,crawl?42:y,back);
 detail(R,1,bib,crawl?23:20,crawl?43:y,back&&!crawl)
 }
 detail(R,0,hat,x,hy,back)
}
function slotMachine(L){
 // Grass beyond the fence. The front faces the sidewalk (+X).
 const a=18.36,b=-2.55,[x,y]=P(a,b);
 L.push([a+b,()=>{
 disc(G,a-.38,b+.77,1.01,'#44314b38');
 box(G,a-.72,b,0,.72,1.5,29,'#ff9480','#993745','#602f45');
 const panel=(u,v,z,h,c)=>wallX(G,a,b+1.5-v,b+1.5-u,z,z+h,c);
 panel(.06,1.44,1,27,'#e94d51');panel(.12,1.38,3,22,'#ff7160');
 panel(.14,1.36,12,11,OUT);
 for(let j=0;j<3;j++){
 const u=.2+j*.39;
 panel(u,u+.31,13,9,'#fffbdf');panel(u+.05,u+.25,15,4,'#dd304b');panel(u+.12,u+.26,19,1,'#459151')
 }
 panel(.12,1.38,9,3,'#ffcc55');panel(.35,1.15,3,4,OUT);panel(.42,1.08,4,1,'#845576');
 box(G,a-.24,b+.19,29,.24,1.12,7,'#fff0a0','#943749',OUT);
 panel(.25,1.25,30,5,'#ffdf61');
 for(let j=0;j<3;j++){const u=.32+j*.31;panel(u,u+.2,33,1,OUT);panel(u+.13,u+.2,31,2,OUT)}
 box(G,a-.42,b+1.5,12,.14,.18,7,'#fff','#67425a',OUT);
 box(G,a-.49,b+1.5,18,.27,.27,4,'#ffbe61','#ce423e','#a43442');
 if(wallet().plays<3)panel(.1,1.4,25,1,Math.floor(mt*2)%2?'#fff':'#ffd84a');
 hits.push({x:x-40,y:y-39,w:42,h:52,slot:true})
 }])
}
let part=0,pageNo=0,chosen=-1,crawling=false,ownedOnly=false,rolling=false,lastWin='',lastGift='',reels='🍒  🍋  7';
const shop=()=>document.getElementById('shop');
function openShop(mode='wear'){
 const d=shop(),w=wallet();
 if(!d.open)d.showModal();
 d.innerHTML='<header><b>🪙 '+w.coins+' 円</b><button id="ward">着せ替え</button><button id="spinTab">スロット</button><button id="backup">保存</button><button id="closeShop" aria-label="閉じる">×</button></header><main></main>';
 const body=d.querySelector('main'),btn=(name,fn,on=false)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;b.classList.toggle('sel',on);return b};
 $('closeShop').onclick=()=>d.close();$('ward').onclick=()=>openShop();$('spinTab').onclick=()=>openShop('spin');$('backup').onclick=()=>openShop('save');
 if(mode=='save'){
 body.innerHTML='<h2>セーブデータ</h2><p>このブラウザに自動保存します。機種変更やデータの削除前にファイルを保存してください。</p><p>図鑑・お金・服・スロットの景品・着用中のコーデ・スロット回数が対象です。</p>';
 body.append(btn('バックアップを保存',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({ren:1,save})],{type:'application/json'}));a.download='れんくんの保育園-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}));
 const f=document.createElement('input');f.type='file';f.accept='.json';
 f.onchange=async()=>{try{
 const obj=JSON.parse(await f.files[0].text()),s=obj.save,v=s.closet,valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 if(obj.ren!==1||!valid(v.coins,1e9)||!valid(v.plays,4)||!valid(v.date,1e6)||!Array.isArray(v.owned)||!v.owned.every(id=>valid(id,400))||!Array.isArray(v.eq)||v.eq.length!==4||v.gifts!==undefined&&(!Array.isArray(v.gifts)||!v.gifts.every(a=>PRIZE.includes(a)||SPECIAL.includes(a)))||!v.eq.every((id,j)=>id===-1||valid(id,100)&&v.owned.includes(j*100+id))||!valid(s.eye,10)||!s.found||!Object.entries(s.found).every(([k,t])=>RARE.some(r=>r[0]===k)&&typeof t=='string')||!Array.isArray(s.caught||[])||!(s.caught||[]).every(x=>typeof x=='string'))throw Error();
 if(confirm('今のセーブをこのファイルの内容に置き換えますか？')){save=s;keep();location.reload()}
 }catch{alert('セーブファイルを確認してください')}};
 body.append(btn('ファイルから復元',()=>f.click()));return
 }
 if(mode=='spin'){
 body.innerHTML='<h2>おそとスロット</h2><div class="reels">'+reels+'</div><p id="win">'+lastWin+'</p><p>1日3回まで無料。日本時間の午前0時に、また3回まわせます</p>';if(lastGift){const c=icon(lastGift,4);c.style.cssText='display:block;margin:4px auto;image-rendering:pixelated';$('win').after(c)}
 const b=btn(rolling?'回転中…':'無料でまわす　残り '+(3-w.plays)+' 回',()=>{
 if(rolling||wallet().plays>=3)return;
 const u=Math.random(),j=u<.4?0:u<.7?1:u<.9?2:u<.98?3:4;
 const prize=[30,50,100,300,1000][j];
 w.plays++;w.coins+=prize;const won=j==1||j==2?winGift(PRIZE):j>2?winGift(SPECIAL):null;keep();rolling=true;b.disabled=true;
 const box=body.querySelector('.reels');let count=0;
 const timer=setInterval(()=>{snd('reel');box.textContent=Array.from({length:3},()=>['🍒','🍋','⭐','7'][Math.random()*4|0]).join(' ');
 if(++count>=12){clearInterval(timer);rolling=false;snd(j?j>2?'win2':'win1':'win0');reels=['🍒 🍋 ⭐','🍒 🍒 🍒','🍋 🍋 🍋','⭐ ⭐ ⭐','7 7 7'][j];lastWin='＋'+prize+'円！'+(won?'　'+won[1]+' をもらった！':'');lastGift=won?won[0]:'';uiKey='';if(d.open&&d.querySelector('.reels'))openShop('spin')}},80)
 },true);b.disabled=rolling||w.plays>=3;body.append(b);
 const odds=document.createElement('p');odds.textContent='参加賞 30円（40%）　🍒 50円（30%）　🍋 100円（20%）　⭐ 300円（8%）　777 1,000円（2%）';const gp=document.createElement('p');gp.textContent='🍒か🍋がそろうと、差し入れの景品も1つもらえる。⭐か777なら、とくべつな景品。まだ持っていない物だけが出る（いま '+(w.gifts||[]).length+'/'+(PRIZE.length+SPECIAL.length)+' 個）';body.append(gp);body.append(odds);return
 }
 const id=part*100+chosen,own=chosen<0||w.owned.includes(id),price=prices[grade(chosen)],eq=w.eq.slice();eq[part]=chosen;
 const band=document.createElement('div');band.className='band';
 const c=human({...kids[0].o,eye:save.eye,pose:crawling?'crawl':'stand',outfit:eq});
 const preview=cv(c,128,160,0,5,40,50);preview.style.imageRendering='pixelated';
 const info=document.createElement('div');info.innerHTML='<strong>'+label(part,chosen)+'</strong><p>'+(chosen<0?'標準':ranks[grade(chosen)])+'　'+(own?'所持済み':price+' 円')+'</p>';
 const buy=btn(w.eq[part]===chosen?'着用中':own?'着せる':w.coins<price?'お金が足りない':'購入して着せる',()=>{if(!own){if(w.coins<price)return;w.owned.push(id);w.coins-=price}snd(own?'on':'buy');w.eq=eq;keep();uiKey='';openShop()},true);
 buy.disabled=w.eq[part]===chosen||!own&&w.coins<price;
 info.append(buy,btn(crawling?'立ち姿':'ハイハイ',()=>{crawling=!crawling;openShop()}));band.append(preview,info);body.append(band);
 parts.forEach((n,j)=>body.append(btn(n,()=>{part=j;chosen=w.eq[j];pageNo=0;openShop()},part==j)));
 const list=Array.from({length:100},(_,i)=>i).filter(i=>!ownedOnly||w.owned.includes(part*100+i)),pages=Math.max(1,Math.ceil(list.length/8));
 const grid=document.createElement('div');grid.className='shopgrid';
 for(const i of list.slice(pageNo*8,pageNo*8+8)){
 const g=grade(i),b=btn('',()=>{chosen=i;openShop()},chosen===i);
 const icon=shopIcon(part,i);
 b.append(icon,label(part,i));const badge=document.createElement('small');badge.textContent=ranks[g]+' '+(w.owned.includes(part*100+i)?'✓':prices[g]);badge.style.color=['#496055','#145ba1','#8037ac','#a84000'][g];b.append(badge);grid.append(b)
 }
 body.append(grid,btn('◀',()=>{pageNo=(pageNo+pages-1)%pages;openShop()}),' '+(pageNo+1)+' / '+pages+' ',btn('▶',()=>{pageNo=(pageNo+1)%pages;openShop()}),btn('標準',()=>{chosen=-1;openShop()}),btn('所持 '+w.owned.length+'/400',()=>{ownedOnly=!ownedOnly;pageNo=0;openShop()},ownedOnly))
}
function showWardrobe(){chosen=wallet().eq[part];openShop()}

