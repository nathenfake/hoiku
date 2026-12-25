// ---- people sprites (procedural pixel art, auto outline) ----
const OUT='#2b2238';const SPR=new Map();
function human(o){
 const k=JSON.stringify(o);let c=SPR.get(k);if(c)return c;
 c=document.createElement('canvas');c.width=40;c.height=56;const g=c.getContext('2d',{willReadFrequently:true});
 const R=(q,x,y,w=1,h=1)=>{g.fillStyle=q;g.fillRect(x|0,y|0,w,h)};
 const {w=13,h=11,bw=9,bh=7,lh=4,skin='#ffd9b8',hc='#4a3428',hs='short',top='#f6c945',top2,bot='#5b7fc4',shoe='#fff6e6',pose='stand',f=0,back=0,deco,hat,sleeve=1,apron,skirt}=o;
 const sh='#f0b793',thin='#b98f72',cx=20,F=50;
 const walk=pose=='walk';const s=walk?[0,1,0,-1][f%4]:0,bob=walk&&f%2?1:0;
 const crawl=pose=='crawl',sit=pose=='sit',chair=pose=='chair',ren=hs=='ren';
 let hx,hy;const L=lh;
 if(pose=='head'){hx=cx-(w>>1);hy=F-h}
 else if(crawl){const y=F-8,a=f%2;
  R(bot,cx-10,y+1,8,6);R(top,cx-5,y,9,6);if(top2)for(let i=0;i<9;i+=3)R(top2,cx-5+i,y,1,6);
  R(bot,cx-10+a*2,F-3,4,3);R(shoe,cx-12+a*2,F-2,2,2);R(top,cx+2-a*2,y+4,3,3);R(skin,cx+2-a*2,F-1,3,1);
  hx=cx-1;hy=F-7-h+2+a%2;
 }else{
  const by=sit?F-bh-1:chair?F-4-bh:F-L-bh-bob,bx=cx-(bw>>1);
  hx=cx-(w>>1);hy=by-h+1;
  if(sit){R(bot,bx-1,F-4,bw+2,4);R(shoe,bx-2,F-3,3,3);R(shoe,bx+bw-1,F-3,3,3)}
  else if(chair){R(bot,bx-1,F-5,bw+2,3);for(const x of[bx,bx+bw-4]){R(bot,x,F-3,4,2);R(shoe,x,F-2,4,2)}}
  else{const lw=(bw-1)>>1;
   const l1=s>0?1:0,l2=s<0?1:0;
   R(bot,bx,F-L-1,lw,L-l1);R(bot,bx+bw-lw,F-L-1,lw,L-l2);
   R(shoe,bx,F-2-l1*1,lw,2);R(shoe,bx+bw-lw,F-2-l2*1,lw,2);
   if(skirt)R(bot,bx-1,F-L-1,bw+2,Math.min(4,L-1));}
  R(top,bx,by,bw,bh);if(top2)for(let i=1;i<bh;i+=2)R(top2,bx,by+i,bw,1);
  R('rgba(40,20,60,.13)',bx,by+bh-1,bw,1);
  // arms
  const al=Math.max(3,bh-2),up=pose=='cheer'||pose=='hold',u2=pose=='hand';
  const arm=(x,d,u)=>{if(u){R(top,x,by-1,2,3);R(skin,x,by-3,2,2)}else{R(top,x,by+1+d,2,sleeve?al-1:2);R(skin,x,by+(sleeve?al:3)+d,2,sleeve?2:al-1)}};
  arm(bx-2,s>0?-1:0,up);arm(bx+bw,s<0?-1:0,up||u2);
  if(apron&&!back){R(apron,bx+1,by+3,bw-2,sit||chair?bh-2:bh+2);R(apron,bx+2,by,1,3);R(apron,bx+bw-3,by,1,3);R('#fff',bx+(bw>>1)-1,by+5,3,2)}
  if(apron&&back){R(apron,bx,by+bh-3,bw,1);R(apron,bx+(bw>>1)-1,by+bh-3,3,3)}
  if(deco=='overall'&&!back){R(bot,bx+1,by+3,bw-2,bh-3);R(bot,bx+1,by,1,3);R(bot,bx+bw-2,by,1,3);R('#ffe28a',bx+2,by+3);R('#ffe28a',bx+bw-3,by+3)}
  if(deco=='dot'&&!back){R('#fff',bx+2,by+2);R('#fff',bx+5,by+4);R('#fff',bx+6,by+1)}
  if(deco=='star'&&!back){R('#fff3b0',bx+4,by+2,1,3);R('#fff3b0',bx+3,by+3,3,1)}
  if(deco=='bib'&&!back){R('#fff',bx+2,by,bw-4,3);R('#ff9d9d',bx+(bw>>1),by+1)}
 }
 // head
 const inset=y=>ren?[4,2,1,0,0,0,0,0,0,0,1,3][y]:y==0?3:y==1?1:y==h-1?3:y==h-2?1:0;
 for(let y=0;y<h;y++)R(skin,hx+inset(y),hy+y,w-2*inset(y),1);
 R(sh,hx+3,hy+h-1,w-6,1);
 R(skin,hx-1,hy+(h>>1),1,3);R(skin,hx+w,hy+(h>>1),1,3);
 const ey=hy+(h>>1);
 const m=o.mood;
 if(!back||crawl){const d=crawl?2:1;
  const e1=hx+(w>>1)-3+d,e2=hx+(w>>1)+3+d;
  if(m=='sleep'||m=='happy'||o.blink){R(OUT,e1-(m=='happy'?1:0),ey+1,2,1);R(OUT,e2,ey+1,2,1)}
  else if(o.eye!=null)eyes(R,o.eye,e1-(ren?1:0),e2-(ren?1:0),ey-1);
  else{R(OUT,e1,ey,1,3);R(OUT,e2,ey,1,3)}
  R('#ff9f9a',e1-2,ey+3,2,1);R('#ff9f9a',e2+1,ey+3,2,1);
  if(m=='cry'){R('#6cc4ff',e1,ey+3,1,2);R('#6cc4ff',e2,ey+3,1,2);R('#a8323e',e1+2,ey+3,2,2)}
  else if(m=='happy')R('#c84a4a',e1+2,ey+3,2,2);else R('#b0563f',e1+2,ey+3,2,1);
  if(o.glasses){R('#444',e1-1,ey-1,3,1);R('#444',e2-1,ey-1,3,1);R('#444',e1+2,ey,2,1)}
 }
 // hair
 const cap=(q,n,side=0)=>{for(let y=0;y<n;y++)R(q,hx+inset(y),hy+y,w-2*inset(y),1);if(side){R(q,hx,hy+n,1,side);R(q,hx+w-1,hy+n,1,side)}};
 const bk=back&&!crawl;const T=(x,y,a=1,b=1,q=hc)=>R(q,hx+x,hy+y,a,b);
 const baby={fluff:1,antenna:1,choro:1,curl:1,neguse:1}[hs];
 if(ren){const t='#e3b792';if(bk){T(3,1,7,1,t);T(2,2,9,3,t)}else{T(4,0,5,1,t);T(3,1,2,1,t);T(8,1,2,1,t)}T(7,-1,1,2);T(5,-2,2,1);T(4,-1,2,1);T(6,0,2,1)}
 else if(baby){
  cap(thin,bk?h-3:3,bk?0:1);
  if(hs=='fluff'){T(3,0,7,1);T(2,1,2);T(6,1,3);T(10,1,1);[2,4,6,8,10].forEach((x,i)=>T(x,-1-(i%2)));T(1,2);T(4,2);T(8,2)}
  if(hs=='antenna'){T(3,0,7,1);T(5,1,3);T(6,-1,1,1);T(6,-3,1,2);T(7,-4,2,1);T(9,-3,1,1);T(3,1)}
  if(hs=='choro'){T(3,0,7,1);T(2,1,9,1);if(!bk){T(5,2,1,2);T(7,2,1,3);T(9,2,1,2)}T(4,-1,2);T(8,-1)}
  if(hs=='curl'){T(3,0,7,1);T(4,1,5);T(5,-1,4,1);T(4,-3,1,2);T(5,-4,4,1);T(9,-3,1,1);T(7,-2,2,1)}
  if(hs=='neguse'){T(3,0,7,1);T(1,1,3);T(9,1,3);T(0,0,2);T(-1,-1,2);T(11,0,2);T(12,-1,2);T(5,-1);T(7,-1);T(-1,2);T(13,2)}
 }else if(hs!='bald'){
  const long={long:1,bob:1,tail:1,twin:1,bun:1}[hs];
  cap(hc,bk?h-(long?1:3):4,bk?0:(hs=='long'?h-4:hs=='bob'?h-6:2));
  if(!bk){T(1,4,3);if(hs!='center')T(6,4,2);T(w-3,4,2)}
  T(4,-1,w-8,1);
  if(hs=='long'){T(-1,4,1,h-2);T(w,4,1,h-2);if(bk)T(1,h-2,w-2,5)}
  if(hs=='bob'){T(-1,3,1,h-6);T(w,3,1,h-6)}
  if(hs=='tail'){bk?T((w>>1)-1,3,3,h):(T(-2,2,2,3),T(-3,4,2,6))}
  if(hs=='twin'){T(-3,2,3,4);T(w,2,3,4);T(-1,3,1,1,'#ff6f91');T(w,3,1,1,'#ff6f91')}
  if(hs=='bun'){T((w>>1)-2,-4,5,4);T((w>>1)-1,-1,3,1,'#ff9db5')}
  if(hs=='spiky'){T(3,-2);T(6,-2,2);T(9,-2);T(1,-1,2)}
  R('rgba(255,255,255,.18)',hx+4,hy+1,4,1);
 }
 if(hat){const H=(q,x,y,a,b=1)=>R(q,hx+x,hy+y,a,b);
  if(hat=='santa'){H('#e0353c',1,-1,w-2,3);H('#e0353c',3,-3,w-6,2);H('#e0353c',5,-5,w-9,2);H('#fff',0,2,w,2);H('#fff',w-4,-6,3,3)}
  else if(hat=='sun'||hat[0]=='#'){const q=hat=='sun'?'#ffd84a':hat;H(q,1,-1,w-2,4);H(q,3,-2,w-6,1);H(q,-2,3,w+4,1)}
  else if(hat=='knit'){H('#6d8fe0',1,-1,w-2,3);H('#6d8fe0',3,-2,w-6,1);H('#fff',0,2,w,2);H('#fff',(w>>1)-1,-4,3,2)}
  else if(hat=='oni'){H('#f2b632',3,-3,2,3);H('#f2b632',w-5,-3,2,3)}
 }
 // outline
 const im=g.getImageData(0,0,40,56),d=im.data,A=(x,y)=>x>=0&&y>=0&&x<40&&y<56&&d[(y*40+x)*4+3]>0,P=[];
 for(let y=0;y<56;y++)for(let x=0;x<40;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))P.push([x,y]);
 P.forEach(p=>R(OUT,p[0],p[1]));
 SPR.set(k,c);return c}
function eyes(R,n,a,b,y){const D=OUT,W='#fff',each=f=>{f(a,1);f(b,-1)};
 [()=>each(x=>{R(D,x,y,2,3);R(W,x,y)}),
  ()=>each(x=>R(D,x,y+1,1,2)),
  ()=>each(x=>R(D,x,y,1,3)),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y,3,3);R(W,q,y);R(W,q+2,y+2)}),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y+2);R(D,q+1,y+1);R(D,q+2,y+2)}),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y+1,3,1);R(D,q+1,y+2,1,1)}),
  ()=>each((x,s)=>{R(D,x,y+1,2,2);R(D,s>0?x-1:x+2,y+2)}),
  ()=>each((x,s)=>{R(D,x,y+1,2,2);R('#8a5a3c',s>0?x-1:x+1,y-2,2,1);R('#8a5a3c',s>0?x+1:x,y-1)}),
  ()=>each((x,s)=>{R(D,x,y,2,3);R(W,x+(s>0?1:0),y);R(D,s>0?x-1:x+2,y-1)}),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y-1,3,4);R(W,q,y-1,1,2);R('#7a4a2c',q+1,y+2,2,1);R(W,q+2,y+1)})][n]()}
const EYEN=['まんまる','てん','たてなが','くりくり','にこにこ','ねむそう','たれ目','きりっ','ぱっちり','うるうる'];
// れんの服 10着(パステル)
const RENW=[
 {n:'レモンのしましま',top:'#fff',top2:'#ffe28a',bot:'#f7cf6b'},{n:'さくらの水玉',top:'#ffc6d6',bot:'#fff0f3',deco:'dot'},
 {n:'ミントのオーバーオール',top:'#fff8ec',bot:'#a8e0cb',deco:'overall'},{n:'そらいろのお星さま',top:'#b5dcf7',bot:'#8fbfe6',deco:'star'},
 {n:'ラベンダーのしましま',top:'#fff',top2:'#cfbdf0',bot:'#b7a3e3'},{n:'ピーチのスタイつき',top:'#ffcfae',bot:'#fff1e2',deco:'bib'},
 {n:'わかばの水玉',top:'#cdeaa6',bot:'#a9d27c',deco:'dot'},{n:'みずいろのオーバーオール',top:'#fff',bot:'#a9cdf2',deco:'overall'},
 {n:'いちごミルク',top:'#fff',top2:'#ffb9c6',bot:'#ffb9c6'},{n:'クリームのお星さま',top:'#fff0b8',bot:'#c9e4f4',deco:'star'}];
const TEACH=[
 {hs:'tail',hc:'#4a3026',top:'#fff',bot:'#5a6fa8',apron:'#ee5f8a'},{hs:'bob',hc:'#2f2a35',top:'#ffd24a',bot:'#4a5068',apron:'#2f9e6b'},
 {hs:'short',hc:'#33251f',top:'#4a94dc',bot:'#36405e',apron:'#f59a1f',glasses:1},{hs:'long',hc:'#7a4a2c',top:'#f27a9f',bot:'#3a4880',apron:'#3f78d8'},
 {hs:'bun',hc:'#3a2a24',top:'#7cc456',bot:'#6a5038',apron:'#e2603a'},{hs:'spiky',hc:'#2b2430',top:'#ffa63d',bot:'#2f3c5c',apron:'#1f95ad'},
 {hs:'twin',hc:'#8a5632',top:'#fff',bot:'#6b77b8',apron:'#ffc21f'},{hs:'bob',hc:'#a8683a',top:'#9a7be0',bot:'#3f4a70',apron:'#ee5550',glasses:1},
 {hs:'bun',hc:'#8f8b95',top:'#ffbe6b',bot:'#5c4058',apron:'#7d55cc'},{hs:'long',hc:'#2c2733',top:'#3dbdb0',bot:'#3c4664',apron:'#f5822f'}].map(t=>({w:13,h:12,bw:10,bh:11,lh:9,shoe:'#fff',...t}));

const PAL={w:'#ffffff',r:'#e5484d',y:'#ffd23f',o:'#f08c3a',b:'#4a78d6',s:'#8fd0f5',g:'#6cc26a',d:'#3a8a55',n:'#8a5a3c',t:'#e8c79a',p:'#ff9db5',v:'#a58be0',e:'#8d93a5',l:'#d3d8e2',K:'#2b2238'};
function pix(rows,out=1){const k=rows.join('/')+out;let c=SPR.get(k);if(c)return c;const w=Math.max(...rows.map(r=>r.length)),h=rows.length;
 c=document.createElement('canvas');c.width=w+2;c.height=h+2;const g=c.getContext('2d');const on=(x,y)=>rows[y]&&rows[y][x]&&rows[y][x]!='.';
 for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){if(on(x,y))g.fillStyle=PAL[rows[y][x]];else if(out&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.fillStyle=OUT;else continue;g.fillRect(x+1,y+1,1,1)}
 SPR.set(k,c);return c}
const M=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.split('/')]));
const ART=M({
neko:'n..n....../nnnn....n./nKnKn...n./nnpnn..nn./.nnnnnnnn./..nnnnnnn./..n.n.n.n.',
shiba:'o..o....../oooo...oo./oKoKo..ow./owKwooooo./.wwoooooo./..wwwwooo./..w.w.w.w.',
kamo:'..nn............/.ynnn.........../yynKn.........../..nnnnn.y..y..y./..nttnnoyyoyyoyy/..nnnnn.yy.yy.yy/...o.o..o..o..o.',
chou:'ss...ss/sssKsss/.ssKss./sssKsss/ss...ss',chou2:'.s...s./.ssKss./..sKs../.ssKss./.s...s.',
fuusen:'.rrrr./rwrrrr/rwrrrr/rrrrrr/rrrrrr/.rrrr./..rr../..l.../...l../..l.../..l...',
hato:'.ee...../eKe...../oeevv.../..eeeeee/..eeeee./...r.r..',
mai:'....ooo../y.yootoo./y.yototo./yyyoottoo/.yyyoooo./.yyyyyyyy',
kabuto:'n..n..n/.nnnnn./...n.../n.nnn.n/.nnnnn./nnnonnn/.nnonn./nnnonnn/..nnn..',
yuki:'..bbb../.bbbbb./.wwwww./wwKwKww/wwwowww/.wwwww./rrrrrrr/wwwrwww/wwwKwww/wwwwwww/wwwKwww/.wwwww.',
tanuki:'n...n..../nnnnn..../KKnKK..nn/nwKwn.nKK/.nnnnnnn./.nttttnn./.nttttn../..KK.KK..',
obake:'..www../.wwwww./wwKwKww/wwwwwww/wpwKwpw/.wwwwww/.wwwwww/..w.w.w',
ufo:'....sss..../...sswss.../..eeeeeee../.eyeeyeeye./..eeeeeee../...y.y.y...',
santa:'....rrr./...rrrrw/..rrrrr./.wwwwwww/..tKtKt./..wwtww./..wwwww./.rrwwwrr/.rrrrrrr/.KKKyKKK/.rrrrrrr/..KK.KK.',
oni:'.y...y./.yKKKy./.KKKKK./.rrrrr./rrKrKrr/rrrrrrr/rwKKKwr/.rrrrr./.yKyKy./.r...r.',
yakiimo:'.rrrrrrr..../.rwrwrrwww../.nnnnnrwsww./.nononrwsww./.nnnnnrrrrry/.rrrrrrrrrr./..KK...KK...',
shoubou:'..llllllll../.r.........bb/.rrrrrrrwsw./.rwrwrrrwsww/.rrrrrrrrrrr/.wwwwwwwwwwy/..KK....KK..',
suzume:'.nnn../nKnnn./owwnnn/.wwwn./..r.r.',uguisu:'.ggg../gKggg./oyygdg/.yygd./..n.n.',
fnA:'n.....n/nn...nn/.nnwnn./..nnn..',fnB:'..nwn../.nnnnn./nn...nn/n.....n',fgA:'g.....g/gg...gg/.ggygg./..ggg..',fgB:'..gyg../.ggggg./gg...gg/g.....g',fwA:'w.....w/ww...ww/.wwewww/..www..',fwB:'..wew../.wwwww./ww...ww/w.....w',
tonboR:'s..s../.ss.../rrrrrr/.ss.../s..s..',tonboB:'l..l../.ll.../bbbbbb/.ll.../l..l..',tako:'..r../.rwr./rwKwr/.rwr./..r../..y../...y./..y..',inu:'t..t....../tttt...tt./tKtKt..tw./twKwttttt./.wwtttttt./..wwwwttt./..w.w.w.w.',tel:'.KKKKKKK./KKKKKKKKK/KwwwwwwwK/KwwwwwwwK/KwwwwwwwK/KwwwwwwwK/KwwwwwwwK/KwwwwwwwK/KwwwwwwwK/KKKKwKKKK/.KKKKKKK.',
ball:'.rwwr./rrwwbb/wwwwbb/wwyyww/yyyyww/.yywr.',awa:'..sss.../.s...s../.sw..s.s/.s...ss./..sss.s./.....sss',
banana:'.....n./....yy./...yyy./..yyyy./yyyyy../yyyy...',tsumiki:'..rrr.../..rrr.../.bbbyyy./.bbbyyy./ggggooo./ggggooo.',
ehon:'bbbbbbb./bwwwwwbw/bwyywwbw/bwyywwbw/bwwwwwbw/bbbbbbbw',kuma:'nn...nn/nnnnnnn/.nKnKn./.ntKtn./.nnnnn./nntttnn/.ntttn./.nn.nn.',
rappa:'.......y/.yr.r.yy/.yyyyyyy/yyyyyyyy/.yyy..yy/.......y',milk:'..pp../..tt../.pppp./.wwww./.wwlw./.wwww./.wwlw./.wwww.',
heart:'pp.pp/ppppp/ppppp/.ppp./..p..',note:'..yyy/..y.y/..y.y/.yy.y/.yyyy',zzz:'sss.../..s.../.s..ss/sss.s./...ss.',bang:'yy/yy/yy/../yy',tear:'.s./sss/sss/.s.',phone:'KKK/KsK/KsK/KKK',rice:'..w../.www./wwwww/wKKKw',cup:'www./wwww/www./www.'});
