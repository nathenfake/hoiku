// オーボール：あみ目のボール。rを変えるところがる
const oballC=[];
function oballArt(r=0){r=((Math.round(r)%6)+6)%6;if(oballC[r])return oballC[r];const c=document.createElement('canvas');c.width=c.height=13;const g=c.getContext('2d'),C=['#e5484d','#ffc42e','#4fb35a','#3f8fe0','#f58a35','#9a6fd6'],q=r*Math.PI/18;
 for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const l=Math.hypot(x,y);if(l>6.3)continue;let hole=l<1.5;for(let k=0;k<6;k++)if(Math.hypot(x-4*Math.cos(q+k*Math.PI/3),y-4*Math.sin(q+k*Math.PI/3))<1.35)hole=true;
  g.fillStyle=l>5.3?'#26304f':hole?'rgba(255,255,255,.55)':C[((Math.floor((Math.atan2(y,x)-q+Math.PI/6)/(Math.PI/3))%6)+6)%6];g.fillRect(x+6,y+6,1,1)}
 return oballC[r]=c}
const heldArt={
 oball:['',-6,1],
 rattle:['.yyy./yrwry/ywwwy/yrrry/.yyy./..s../..b../.bbb.',5,-5],
 bear:['nn...nn/ntnnntn/.nKnKn./.ntwtn./..nnn../nnyyynn/.nyyyn./.nn.nn.',-4,-2],
 doll:['.pp.pp./.nnnnn./ntKtKtn/.ttttt./..rrr../.rpwpr./.ppppp./..t.t..',-4,-2],
 pan:['..o.y..../.oooo.../eeeeeeee/.KKKK...',2,0],
 apple:['..nd./.rrr./rwrrr/rrrrr/.rrr.',-3,0],
 pen:['....r/...rr/..rr./.tt../.K...',4,0],
 sticker:['wwwww/wrwbw/wwwww/wgwow/wwwww',3,-1],
 horn:['.......y/.yr.r.yy/.yyyyyyy/yyyyyyyy/.yyy..yy/.......y',2,-3],
 milk:['..pp../..tt../.pppp./.wwww./.wwlw./.wwww./.ssss.',1,-3],
 banana:['.....n./....yy./...yyy./..yyyy./yyyyy../yyyy...',2,-2],
 onigiri:['..ww../.wwww./.wwww./wwKKww/wwKKww',-3,-1],
 ichigo:['.g.g./ggggg/rryrr/.ryr./..r..',-2,-2],
 senbei:['.ttt./twtwt/ttttt/twtwt/.ttt.',-2,-2],
 bread:['.nnnn./nttttn/.nwwn./.nwwn./.nnnn.',-3,-2],
 yogurt:['...ee/..ee./wwpww/sssss/swrws/.sss.',-2,-2]
};
// ---- people sprites (procedural pixel art, auto outline) ----
const OUT='#242340';const SPR=new Map();
// いつもにこにこの人の顔（メガネの線は目つきが悪く見えるので描かない）
function softFace(R,o,a,y){const b=a+6;
 for(const e of[a,b])if(o.mood=='sleep'||o.blink)R(OUT,e-1,y+1,3,1);else{R(OUT,e-1,y+1);R(OUT,e,y);R(OUT,e+1,y+1)}
 R('#ffb0a8',a-2,y+3,2,1);R('#ffb0a8',b+1,y+3,2,1);
 R('#c8584a',a+2,y+3,3,1);R('#e88a80',a+3,y+4)}
function human(o){
 if(o.hs=='ren'&&typeof save!='undefined'){
  const outfit=o.outfit||wallet().eq;
  o=dressed({...o,outfit});
 }
 const k=JSON.stringify(o);let c=SPR.get(k);if(c)return c;
 c=document.createElement('canvas');c.width=40;c.height=56;const g=c.getContext('2d',{willReadFrequently:true});
 const R=(q,x,y,w=1,h=1)=>{g.fillStyle=q;g.fillRect(x|0,y|0,w,h)};
 const {w=13,h=11,bw=9,bh=7,lh=4,skin='#ffd9b8',hc='#4a3428',hs='short',top='#f6c945',top2,bot='#5b7fc4',shoe='#fff6e6',pose='stand',f=0,back=0,deco,hat,sleeve=1,apron,skirt}=o;
 const sh='#f0b793',thin='#b98f72',cx=20,F=50;
 const walk=pose=='walk';const s=walk?[0,1,0,-1][f%4]:o.step||0,bob=walk&&f%2?1:0;
 const crawl=pose=='crawl',sit=pose=='sit',chair=pose=='chair',ren=hs=='ren';
 let hx,hy;const L=lh;
 if(pose=='head'){hx=cx-(w>>1);hy=F-h}
 else if(crawl){const y=F-8,a=f%2;
  R(bot,cx-10,y+1,8,6);R(top,cx-5,y,9,6);if(top2)for(let i=0;i<9;i+=3)R(top2,cx-5+i,y,1,6);
  R(bot,cx-10+a*2,F-3,4,3);R(shoe,cx-12+a*2,F-2,2,2);R(top,cx+2-a*2,y+4,3,3);R(skin,cx+2-a*2,F-1,3,1);
  hx=cx-1;hy=F-7-h+2+a%2;
 }else{
  const lap=sit&&L>=7&&!o.ride,by=lap?F-bh-4:sit?F-bh-1:chair?F-4-bh:F-L-bh-bob,bx=cx-(bw>>1);
  hx=cx-(w>>1);hy=by-h+1;
  if(lap);else if(sit){R(bot,bx-1,F-4,bw+2,4);R(shoe,bx-2,F-3,3,3);R(shoe,bx+bw-1,F-3,3,3)}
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
  if(o.sen);else if(o.act){
   const n=o.beat,t=[0,1,2,3,3,2,1,0][n],a=o.act;
   const hand=(side,reach,lift)=>{
    const base=side<0?bx:bx+bw-1;
    const y=by+2;
    for(let j=0;j<4;j++)R(top,base+Math.round(side*reach*j/4)-1,y+Math.round(lift*j/4),3,2);
    const x=base+side*reach;
    R(skin,x-1,y+lift,3,2);
    return [x,y+lift];
   };
   const toy=(x,y,q)=>{R(OUT,x-2,y-2,5,5);R(q,x-1,y-2,3,5);R(q,x-2,y-1,5,3);R('#fff',x-1,y-1)};
   if(['rattle','oball','bear','doll','pan','apple','pen','sticker','horn','milk','banana','onigiri','ichigo','senbei','bread','yogurt'].includes(a)){
    hand(-1,2,2-t%2);hand(1,3,1-t)
   }else    if(a=='pool'){
    hand(-1,4,2-t);
    const [x,y]=hand(1,5,3-2*t);
    toy(x+1,y-2-[0,0,2,5,7,4,1,0][n],'#ffbc25');
   }else if(a=='eat'){
    hand(-1,2,2);hand(1,3,3-t);
    R('#fff',cx-3,by+4,6,2);R('#62bada',cx-2,by+6,4,1);
    R('#ad6845',bx+bw,by+5-t,4,1);
   }else if(a=='support'){
    const level=o.lowGrip?2:-2;hand(-1,3,level);hand(1,3,level);hx+=t>1?1:0;
   }else if(a=='book'){
    hand(-1,1,2);hand(1,1,2);
    R('#4462a2',cx-5,by+2,11,5);R('#fff6dc',cx-4,by+2,9,4);
    R('#cca579',cx+2-t,by+2,1,4);R('#eb7552',cx-3,by+3,2,2);
   }else if(a=='blocks'){
    hand(-1,2,2);const [x,y]=hand(1,4,4-t);
    R('#347dd6',x-2,y+1,5,4);R('#98e0ff',x-2,y+1,5,1);
   }else if(a=='clap'){
    hand(-1,4-t*2,1-t);hand(1,4-t*2,1-t);
   }else if(a=='wave'){
    hand(-1,2,3);hand(1,4+(n%2),2-2*t);
   }else{
    hand(-1,3,t);hand(1,3,3-t);
    if(sit)R(shoe,bx-3,F-3-(t>1?1:0),4,2)
   }
   if(a!='support'&&a!='pool'){hy-=t==3?1:0;hx+=n==1?1:n==6?-1:0}
  }else   if(o.balance){for(const x of [bx-4,bx+bw]){R(top,x,by+1,4,2);R(skin,x<bx?x-1:x+3,by,2,2)}}
  // 傘を持つ側（umb：-1か1）は、下ろした腕を描かず肩だけ。手は brolly が描く。2は両方（バギーを押す人）
  else {if(o.umb==-1||o.umb==2)R(top,bx-2,by+1,2,4);else arm(bx-2,s>0?-1:0,up);if(o.umb>0)R(top,bx+bw,by+1,2,4);else arm(bx+bw,s<0?-1:0,up||u2);}
  if(o.pw)passBody(o,R,F,bx,by,bw,bh,L,s,back); // 通る人の季節の服（street.js）
  if(apron&&!back){R(apron,bx+1,by+3,bw-2,lap?bh-3:sit||chair?bh-2:bh+2);R(apron,bx+2,by,1,3);R(apron,bx+bw-3,by,1,3);R('#fff',bx+(bw>>1)-1,by+5,3,2)}
  // 大人の正座：ひざを体の手前に出す（出さないと床に埋まって見える）
  if(lap){const y=F-5;
   if(back){R(bot,bx-2,y+1,bw+4,4);R(shoe,bx+1,F-2,3,2);R(shoe,bx+bw-4,F-2,3,2)}
   else{R(bot,bx-2,y,bw+4,5);R('rgba(255,255,255,.16)',bx-1,y,bw+2,1);R('rgba(20,10,40,.35)',bx+(bw>>1),y+1,1,4);
    if(apron)R(apron,bx+1,y,bw-2,2);
    R(skin,bx,y,2,2);R(skin,bx+bw-2,y,2,2);R(shoe,bx-3,F-2,2,2);R(shoe,bx+bw+1,F-2,2,2)}}
  if(apron&&back){R(apron,bx,by+bh-3,bw,1);R(apron,bx+(bw>>1)-1,by+bh-3,3,3)}
  if(deco=='overall'&&!back){R(bot,bx+1,by+3,bw-2,bh-3);R(bot,bx+1,by,1,3);R(bot,bx+bw-2,by,1,3);R('#ffe28a',bx+2,by+3);R('#ffe28a',bx+bw-3,by+3)}
  if(deco=='dot'&&!back){R('#fff',bx+2,by+2);R('#fff',bx+5,by+4);R('#fff',bx+6,by+1)}
  if(deco=='star'&&!back){R('#fff3b0',bx+4,by+2,1,3);R('#fff3b0',bx+3,by+3,3,1)}
  // 黒い服：えり・腕のさかい・前の合わせに、うっすら明るい線を入れる
  if(deco=='kuro'){const q=mix(top,1.6);R(q,bx,by+3,1,bh-5);R(q,bx+bw-1,by+3,1,bh-5);if(!back){R('#f2f0ee',bx+(bw>>1),by+1,1,1);R(q,bx+(bw>>1),by+2,1,bh-3)}}
  if(deco=='bib'&&!back){R('#fff',bx+2,by,bw-4,3);R('#ff9d9d',bx+(bw>>1),by+1)}
 }
 if(o.hd){hx+=o.hd[0];hy+=o.hd[1]} // 先生の小さな動き（teachers.js）
 // head
 const inset=y=>ren?[4,2,1,0,0,0,0,0,0,0,1,3][y]:y==0?3:y==1?1:y==h-1?3:y==h-2?1:0;
 for(let y=0;y<h;y++)R(skin,hx+inset(y),hy+y,w-2*inset(y),1);
 R(sh,hx+3,hy+h-1,w-6,1);
 R(skin,hx-1,hy+(h>>1),1,3);R(skin,hx+w,hy+(h>>1),1,3);
 const ey=hy+(h>>1);
 const m=o.mood;
 if(o.smile&&!back)softFace(R,o,hx+(w>>1)-2+(o.gz||0),ey);
 else if(!back||crawl){const d=(crawl?2:1)+(o.gz||0);
  const e1=hx+(w>>1)-3+d,e2=hx+(w>>1)+3+d;
  if(m=='sleep'||(m=='happy'&&o.eye!==4)||o.blink){R(OUT,e1-(m=='happy'?1:0),ey+1,2,1);R(OUT,e2,ey+1,2,1)}
  else if(o.eye!=null)eyes(R,o.eye,e1-(ren?1:0),e2-(ren?1:0),ey-1);
  else{R(OUT,e1,ey,1,3);R(OUT,e2,ey,1,3)}
  R('#ff9f9a',e1-2,ey+3,2,1);R('#ff9f9a',e2+1,ey+3,2,1);
  if(m=='cry'){R('#6cc4ff',e1,ey+3,1,2);R('#6cc4ff',e2,ey+3,1,2);R('#a8323e',e1+2,ey+3,2,2)}
  else if(m=='happy')R('#c84a4a',e1+2,ey+3,2,2);else if([5,10,11].includes(o.eye)&&!o.blink){R('#c8584a',e1+1,ey+3);R('#c8584a',e1+4,ey+3);R('#c8584a',e1+2,ey+4,2,1);if(o.eye!=11)R('#a8434a',e1+2,ey+3,2,1)}else R('#b0563f',e1+2,ey+3,2,1);
 }
 // サンタのひげとベルト、鬼のとらがら。頭や体と一緒に動くように、ここで描く
 if(o.wear=='santa'&&!back){R('#fff',hx+1,ey+2,w-2,3);R('#fff',hx+2,ey+5,w-4,3);R('#fff',hx+4,ey+8,w-8,2);R('#d0605c',hx+(w>>1)-1,ey+3,3,1);const by=hy+h-1,bx=cx-(bw>>1);R('#2b2238',bx,by+8,bw,2);R('#ffd23f',cx-1,by+8,3,2)}
 if(o.wear=='tora'){const bx=cx-(bw>>1);R('#2b2238',bx+1,F-9,2,3);R('#2b2238',bx+bw-4,F-8,2,3)}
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
  const long={long:1,bob:1,tail:1,twin:1,bun:1,kata:1}[hs];
  if(hs=='center'&&!bk){ // センターパート：7の列で分け、おでこを山形に見せて両側へ流す
   const q=mix(hc,1.45);cap(hc,1);for(let y=1;y<7;y++){const a=[0,7,6,5,3,2,1][y],b=[0,8,9,10,11,12,12][y],i=inset(y);T(i,y,a-i,1);T(b,y,w-i-b,1)}
   T(3,-1,w-6,1);T(1,1,1,3);T(w-2,1,1,3);T(-1,3,1,4);T(w,3,1,4);T(7,0,1,1,sh);T(4,1,2,1,q);T(3,2,2,1,q);T(9,1,1,1,q);T(10,2,1,1,q)
  }else{
  cap(hc,bk?h-(long?1:3):4,bk?0:(hs=='long'||hs=='kata'?h-4:hs=='bob'?h-6:2));
  if(!bk){T(1,4,3);if(hs!='center')T(6,4,2);T(w-3,4,2)}
  T(4,-1,w-8,1);
  if(hs=='long'){T(-1,4,1,h-2);T(w,4,1,h-2);if(bk)T(1,h-2,w-2,5)}
  // 肩までの長さ。前は肩にそっとのり、後ろはまっすぐ切りそろえる
  if(hs=='kata'){T(-1,3,1,h-1);T(w,3,1,h-1);if(bk){T(0,h-3,w,4);T(1,h+1,w-2,1)}else{T(0,h,1,2);T(w-1,h,1,2);T(4,4,1,1);T(9,4,1,1)}}
  if(hs=='bob'){T(-1,3,1,h-6);T(w,3,1,h-6)}
  if(hs=='tail'){bk?T((w>>1)-1,3,3,h):(T(-2,2,2,3),T(-3,4,2,6))}
  if(hs=='twin'){T(-3,2,3,4);T(w,2,3,4);T(-1,3,1,1,'#ff6f91');T(w,3,1,1,'#ff6f91')}
  if(hs=='bun'){T((w>>1)-2,-4,5,4);T((w>>1)-1,-1,3,1,'#ff9db5')}
  if(hs=='spiky'){T(3,-2);T(6,-2,2);T(9,-2);T(1,-1,2)}
  R('rgba(255,255,255,.18)',hx+4,hy+1,4,1);}
 }
 if(hat){const H=(q,x,y,a,b=1)=>R(q,hx+x,hy+y,a,b);
  if(hat=='santa'){H('#e0353c',1,-1,w-2,3);H('#e0353c',3,-3,w-6,2);H('#e0353c',5,-5,w-9,2);H('#fff',0,2,w,2);H('#fff',w-4,-6,3,3)}
  else if(hat=='sun'||hat[0]=='#'){const q=hat=='sun'?'#ffd84a':hat;H(q,1,-1,w-2,4);H(q,3,-2,w-6,1);H(q,-2,3,w+4,1)}
  else if(hat=='knit'){H('#6d8fe0',1,-1,w-2,3);H('#6d8fe0',3,-2,w-6,1);H('#fff',0,2,w,2);H('#fff',(w>>1)-1,-4,3,2)}
  else if(hat=='oni'){H('#f2b632',3,-3,2,3);H('#f2b632',w-5,-3,2,3)}
  else if(hat.startsWith('hachi')){const q={R:'#e0353c',W:'#fff',B:'#3f7fd8'}[hat[5]];H(q,0,2,w,2);H('rgba(0,0,0,.12)',0,3,w,1);H(q,w-1,1,3,2);H(q,w,4,2,3)}
  else if(hat=='hana'){H('#ff7fa5',1,-2,5,5);H('#ffb9cf',2,-3,3,1);H('#ffb9cf',0,-1,1,3);H('#ffb9cf',6,-1,1,3);H('#ffd23f',3,0,1,1)}
  else if(hat=='eboshi'){H('#2b2238',3,-3,w-6,4);H('#2b2238',4,-6,3,3);H('#4a4460',4,-3,1,3);H('#ffd23f',2,1,w-4,1)}
  else if(hat=='tiara'){H('#ffd23f',2,-1,w-4,2);H('#ffd23f',2,-3,2,2);H('#ffd23f',(w>>1)-1,-4,3,3);H('#ffd23f',w-4,-3,2,2);H('#e5484d',w>>1,-2,1,1)}
  else if(hat=='kabuto'){H('#2f5bb5',1,-1,w-2,4);H('#2f5bb5',3,-3,w-6,2);H('#4a78d6',3,-2,3,1);H('#ffd23f',(w>>1)-1,-2,3,3);H('#ffd23f',2,-5,2,4);H('#ffd23f',w-4,-5,2,4);H('#2f5bb5',-1,3,2,3);H('#2f5bb5',w-1,3,2,3)}
  else if(hat=='frog'){H('#5cb84f',0,-1,w,4);H('#5cb84f',2,-2,w-4,1);H('#5cb84f',1,-5,4,4);H('#5cb84f',w-5,-5,4,4);H('#fff',2,-4,2,2);H('#fff',w-4,-4,2,2);H('#2b2238',3,-4,1,2);H('#2b2238',w-4,-4,1,2);H('#ff9db5',1,1,2,1);H('#ff9db5',w-3,1,2,1)}
  else if(hat=='star'){H('#4a78d6',1,1,w-2,1);H('#ffd23f',(w>>1),-5,1,7);H('#ffd23f',(w>>1)-3,-3,7,2);H('#ffd23f',(w>>1)-2,-1,5,2);H('#fff3b0',(w>>1),-3,1,2)}
  else if(hat=='witch'){H('#5a4593',-2,1,w+4,2);H('#5a4593',2,-2,w-4,3);H('#5a4593',4,-4,w-7,2);H('#5a4593',6,-6,3,2);H('#f08c3a',2,0,w-4,1);H('#ffd23f',w>>1,0,2,1)}
  else if(hat=='kabocha'){H('#f08c3a',0,-1,w,4);H('#f08c3a',2,-3,w-4,2);H('#d9702a',4,-3,1,6);H('#d9702a',w-5,-3,1,6);H('#4f9a4a',(w>>1)-1,-5,2,3)}
  else if(hat=='cat'){H('#2b2238',1,-3,3,4);H('#2b2238',w-4,-3,3,4);H('#ff9db5',2,-1,1,2);H('#ff9db5',w-3,-1,1,2);H('#2b2238',2,0,w-4,1)}
  else if(hat=='leaf'){H('#e4702f',(w>>1)-2,-3,5,3);H('#f0b52e',(w>>1)-1,-4,3,1);H('#c4482e',(w>>1),-3,1,4)}
 }
 if(o.pw)passHead(o,R,hx,hy,w,h,bk);
 if(hat=='santa'){
 R('#a62c44',hx+w-3,hy,2,2);R('#ff7970',hx+3,hy-2,3,1);R('#c7c7e5',hx+1,hy+3,w-2,1);
 R('#fff',hx+w-3,hy-6,3,3);R('#ffede2',hx+1,hy+2,4,1)
 }
 if(!bk&&!crawl){
 R('#fa927c',hx+1,ey+2,2,1);R('#fa927c',hx+w-3,ey+2,2,1);
 }
 if(o.act=='eat'){
  const lift=[0,1,3,5,5,3,1,0][o.beat],y=hy+h+4-lift;
  R('#914f42',cx+3,y,4,1);R('#fff',cx+1,y-1,3,2);R('#ffae46',cx+2,y-2,2,1)
 }
 if(o.outfit)wardrobePixels(o,R,hx,hy,w,h,crawl,sit,bk);
 if(o.act&&heldArt[o.act]){
  const t=[0,1,2,3,3,2,1,0][o.beat],b=hy+h;
  const [pattern,dx,dy]=heldArt[o.act],c=o.act=='oball'?oballArt(t):pix(pattern.split('/'));
  const x=cx+dx+(o.act=='rattle'?(t-1):0),y=b+dy-t;
  if(['bear','doll','apple','oball'].includes(o.act)){R(skin,cx-5,b+3-t,3,2);R(skin,cx+3,b+3-t,3,2)}
  else{R(top,cx+4,b+1,3,3);R(skin,cx+5,b+2-t,3,3)}
  g.drawImage(c,x,y);
 }
 if(o.sen)senArt(o.sen,R,{cx,F,hx,hy,w,h,bw,bh,top,skin,sleeve,by:F-bh-(pose=='chair'?4:sit?L>=7?4:1:L)});
 // outline
 const im=g.getImageData(0,0,40,56),d=im.data,A=(x,y)=>x>=0&&y>=0&&x<40&&y<56&&d[(y*40+x)*4+3]>0,P=[];
 for(let y=0;y<56;y++)for(let x=0;x<40;x++)if(!A(x,y)&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1)))P.push([x,y]);
 const lit=g.getImageData(0,0,40,56);
 for(let y=1;y<55;y++)for(let x=1;x<39;x++)if(A(x,y)){
 const k=(y*40+x)*4;
 if(!A(x+1,y)||!A(x,y+1)){for(let t=0;t<3;t++)lit.data[k+t]*=[.78,.72,.84][t]}
 else if(!A(x-1,y)||!A(x,y-1)){for(let t=0;t<3;t++)lit.data[k+t]+=23}
 }
 g.putImageData(lit,0,0);
 P.forEach(p=>R(OUT,p[0],p[1]));
 SPR.set(k,c);return c}
function eyes(R,n,a,b,y){const D=OUT,W='#fff',each=f=>{f(a,1);f(b,-1)},nemu=()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y+1);R(D,q+1,y+2);R(D,q+2,y+1)}); // ねむい顔は3つ：5ぽかん 10大あくびとなみだ 11よだれ
 [()=>each(x=>{R(D,x,y,2,3);R(W,x,y)}),
  ()=>each(x=>R(D,x,y+1,1,2)),
  ()=>each(x=>R(D,x,y,1,3)),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y,3,3);R(W,q,y);R(W,q+2,y+2)}),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y+2);R(D,q+1,y+1);R(D,q+2,y+2)}),
  ()=>{nemu();R('#a8434a',a+3,y+4,2,1)},
  ()=>each((x,s)=>{R(D,x,y+1,2,2);R(D,s>0?x-1:x+2,y+2)}),
  ()=>each((x,s)=>{R(D,x,y+1,2,2);R('#8a5a3c',s>0?x-1:x+1,y-2,2,1);R('#8a5a3c',s>0?x+1:x,y-1)}),
  ()=>each((x,s)=>{R(D,x,y,2,3);R(W,x+(s>0?1:0),y);R(D,s>0?x-1:x+2,y-1)}),
  ()=>each((x,s)=>{const q=s>0?x-1:x;R(D,q,y-1,3,4);R(W,q,y-1,1,2);R('#7a4a2c',q+1,y+2,2,1);R(W,q+2,y+1)}),
  ()=>{nemu();R('#a8434a',a+2,y+4,4,3);R('#ff9f9a',a+3,y+6,2,1);R('#6cc4ff',b+2,y+2,1,2)},
  ()=>{nemu();R('#8fd4ff',a+5,y+5,1,2)}][n]()}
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
 {hs:'short',hc:'#33251f',top:'#4a94dc',bot:'#36405e',apron:'#f59a1f',smile:1},{hs:'long',hc:'#7a4a2c',top:'#f27a9f',bot:'#3a4880',apron:'#3f78d8'},
 {hs:'bun',hc:'#3a2a24',top:'#7cc456',bot:'#6a5038',apron:'#e2603a'},{hs:'spiky',hc:'#2b2430',top:'#ffa63d',bot:'#2f3c5c',apron:'#1f95ad'},
 {hs:'twin',hc:'#8a5632',top:'#fff',bot:'#6b77b8',apron:'#ffc21f'},{hs:'bob',hc:'#a8683a',top:'#9a7be0',bot:'#3f4a70',apron:'#ee5550',smile:1},
 {hs:'bun',hc:'#8f8b95',top:'#ffbe6b',bot:'#5c4058',apron:'#7d55cc'},{hs:'long',hc:'#2c2733',top:'#3dbdb0',bot:'#3c4664',apron:'#f5822f'}].map(t=>({w:13,h:12,bw:10,bh:11,lh:9,shoe:'#fff',...t}));

const PAL={w:'#ffffff',r:'#e5484d',y:'#ffd23f',o:'#f08c3a',b:'#4a78d6',s:'#8fd0f5',g:'#6cc26a',d:'#3a8a55',n:'#8a5a3c',t:'#e8c79a',p:'#ff9db5',v:'#a58be0',e:'#8d93a5',l:'#d3d8e2',K:'#242340'};
function pix(rows,out=1){const k=rows.join('/')+out;let c=SPR.get(k);if(c)return c;const w=Math.max(...rows.map(r=>r.length)),h=rows.length;
 c=document.createElement('canvas');c.width=w+2;c.height=h+2;const g=c.getContext('2d');const on=(x,y)=>rows[y]&&rows[y][x]&&rows[y][x]!='.';
 for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){if(on(x,y))g.fillStyle=PAL[rows[y][x]];else if(out&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))g.fillStyle=OUT;else continue;g.fillRect(x+1,y+1,1,1)}
 SPR.set(k,c);return c}
// ---- 外の動物：人と同じドットの細かさで、影とふちどりをつけて描く。左向き。f＝0立ち 1・2歩き、bl＝まばたき ----
const BSZ={kitsune:[32,23],risu:[28,23],usagi:[25,25],tanuki:[30,23],araiguma:[31,23],anaguma:[32,20],kuroneko:[29,23],harinezu:[25,17],kame:[27,17],kaeru:[21,17],kasakaeru:[25,26],katatsumuri:[29,20],kara:[17,17],karugamo:[27,21],kiji:[36,22],okojo:[31,18],shika:[31,32],tonakai:[34,34],enaga:[24,18],hitsuji:[32,24]};
function beast(k,f=0,bl=0){const key='B/'+k+f+bl;let c=SPR.get(key);if(c)return c;const[W,H]=BSZ[k],px=new Array(W*H).fill(0);
 const mix=(a,q)=>{if(a.length<5)a=a.replace(/[^#]/g,'$&$&');const n=parseInt(a.slice(1),16),t=q>0?[255,250,235]:[38,28,66],u=Math.abs(q);return'#'+[n>>16,n>>8&255,n&255].map((v,i)=>Math.round(v+(t[i]-v)*u).toString(16).padStart(2,'0')).join('')};
 const S=(q,x,y)=>{if(x>0&&y>0&&x<W-1&&y<H-1)px[y*W+x]=q},B=(q,x,y,w=1,h=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)S(q,x+i,y+j)};
 // だ円。上の左を明るく、下を暗く。rimをつけると、うしろの体との境目に線が入る
 const E=(q,x,y,rx,ry,rim=0)=>{const lo=mix(q,-.2),hi=mix(q,.24);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=(i+.5-x)/rx,v=(j+.5-y)/ry,r=u*u+v*v;if(r<=1)S(v>.42||u>.72&&v>-.2?lo:u+v<-.72?hi:q,i,j);else if(rim&&px[j*W+i]&&((i+.5-x)/(rx+1))**2+((j+.5-y)/(ry+1))**2<=1)S(mix(q,-.42),i,j)}};
 const ear=(q,x,y,h,inn)=>{for(let j=0;j<h;j++)B(q,x-(j>>1),y+j,1+(j>>1)*2+(j&1));if(inn)B(inn,x,y+2,1,h-2)};
 const eyes=(a,b,y,q='#242340')=>{for(const x of[a,b])if(bl)B('#242340',x,y+1,2);else{B(q,x,y,2,2);S('#fff',x,y)}};
 const legs=(q,xs,y,n=2)=>xs.forEach((x,i)=>{const up=f&&i%2==f-1;B(i%2?mix(q,-.15):q,x-(up?1:0),y,n,H-1-y-(up?1:0))});
 const N='#8a5a3c',K='#242340',P1='#ff9db5',CR='#f3dcb8';
 const deer=(q,big)=>{const o=big?3:0;legs(mix(q,-.22),[12+o,15+o,22+o-1,25+o-1],22+(big?1:0));E(q,19+o,19,8-(big?.5:0),4.6);E(CR,18+o,22,5,1.6);E('#fff',27+o-1,16.5,1.8,1.8);
  for(let j=0;j<8;j++)B(j<2?mix(q,.1):q,9+o+(j>>1),11+j,5);if(big)E('#f2e4d0',12+o,17,2.6,3.4);else[[16,16],[20,17],[23,16],[18,19],[22,19]].forEach(p=>B('#fff',p[0],p[1]));
  E(q,8+o,9.5,4.8,3.8,1);E(CR,4.6+o,11,2.8,2);B(big?'#e5484d':K,2+o-(big?1:0),10,big?3:2,big?2:1);B(q,12+o,6,3,2);B(P1,13+o,7);eyes(5+o,9+o,8);
  const A=big?'#a87c4f':'#c9a06a';for(const x of[6+o,10+o]){B(A,x,big?1:2,1,big?6:4);B(A,x-2,big?2:3,2);B(A,x-2,big?1:2);if(big){B(A,x+1,4,2);B(A,x+2,3)}}};
 const frog=y=>{const g='#6cc26a';E('#3f9a55',4,y+12.5,3,2.2);E('#3f9a55',17,y+12.5,3,2.2);E(g,10.5,y+9,7.5,5.5);E('#fdf3c8',10.5,y+11.8,5,2.6);E(g,6,y+4,2.9,2.9);E(g,15,y+4,2.9,2.9);eyes(5,14,y+3);B('#2f7a45',7,y+8,7);B('#2f7a45',6,y+7);B('#2f7a45',14,y+7);B(P1,4,y+8,2);B(P1,15,y+8,2);B('#3f9a55',7,y+14,2);B('#3f9a55',12,y+14,2)};
 const D={
 kitsune(){const o='#ee8a3a';E(o,25,10,5.2,4.6);E('#fff',28,7.5,2.6,2.8);legs('#5d3527',[11,14,20,23],17);E(o,17.5,14.5,8,4.5);E('#fff3e0',14,17,4,1.8);ear(o,6,1,5,'#5d3527');ear(o,12,1,5,'#5d3527');E(o,9,9,6,4.8,1);E('#fff3e0',7.5,11.5,4.4,2.2);B(K,3,10,2);eyes(5,10,8);B(P1,12,11,2)},
 risu(){const n='#9a623c';E('#7a4a2e',21,8.5,5.4,7.3);E('#c99566',21.5,8,2.6,4.8);E(n,13,15,6,5.4);E(CR,10.5,16.5,3.2,3.6);legs('#7a4a2e',[8,14],20,3);ear(n,6,1,4,P1);ear(n,12,1,4,P1);E(n,9,8.5,5.6,4.7,1);E(CR,7.5,11,3.8,1.9);B(K,4,9.5|0);eyes(5,10,7);B(P1,12,10,2);B(n,7,14,3,2)},
 usagi(){const w='#f7f4f2';E(w,7.5,5,1.9,4.6);E(w,12,5,1.9,4.6);B(P1,7,3,1,4);B(P1,12,3,1,4);E('#fff',21.5,17,2.2,2.2);E(w,15,18,6.6,5);legs('#e4dde2',[8,16],22,4);E(w,9,12.5,5.6,4.5,1);eyes(5,10,11);B(P1,7,13,2);B('#ffc4d0',4,14,2);B('#ffc4d0',12,14,2)},
 tanuki(){const n='#a47350',d='#4b3530';E(n,24.5,13.5,4.4,3.3);B(d,27,11,1,5);B(d,24,11,1,5);legs(d,[10,13,18,21],18);E(n,16,14.5,7,5.2);E(CR,14.5,17,4.4,2.4);E(d,5.5,3.8,2.1,2.1);E(d,13.5,3.8,2.1,2.1);E(n,9.5,9,6.6,5.3,1);E(d,6.3,9,2.5,2,0);E(d,12.6,9,2.5,2,0);E(CR,9.3,11.7,3,2);B(K,8,10,2);for(const x of[6,12])if(bl)B('#fff',x,9,2);else{B('#fff',x,8,2,2);B(K,x,8,1,2)}},
 araiguma(){const g='#9a9dab',d='#3d3c4e';E(g,25.5,12,4.2,3.6);for(const x of[23,26,28])B(d,x,8,1,8);legs(d,[10,13,19,22],18);E(g,16.5,14.5,7,5);E('#d9dbe4',14.5,17,4.2,2);ear(g,5,1,4,'#fff');ear(g,13,1,4,'#fff');E(g,9.5,8.8,6.4,5,1);E('#fff',9.5,7,4.8,1.6);E(d,6,9,2.7,1.8);E(d,13,9,2.7,1.8);E('#fff',9.3,11.6,2.9,1.9);B(K,8,10,2);for(const x of[6,12])if(!bl)B('#fff',x,8)},
 anaguma(){const n='#8b7768',d='#453a3e';E(n,27.5,12,2.8,1.8);legs(d,[10,13,21,24],15);E(n,18,11.5,9.5,5.3);E(d,17,15.2,7,1.6);E('#fbf6ee',8.5,9.5,6,4.8,1);for(let j=0;j<6;j++){B(d,5-(j>3?1:0),5+j,2);B(d,11,5+j,2)}E('#fbf6ee',5,12,2.6,1.7);B(K,3,11,2);for(const x of[5,11])if(!bl)B('#fff',x,8);B(P1,8,11,2);B(d,12,4,2,2)},
 kuroneko(){const k='#3d3a55';for(let j=0;j<11;j++)B(k,23+(j<4?1:j<7?2:1),4+j,2);B(k,22,3,3,2);legs('#2f2c45',[10,13,18,21],18);E(k,16.5,14.8,7.3,4.6);ear(k,5,1,5,P1);ear(k,12,1,5,P1);E(k,9,9,6,4.8,1);for(const x of[5,11])if(bl)B('#ffd23f',x,9,2);else{B('#ffd23f',x,8,2,2);B(K,x+1,8,1,2)}B(P1,8,11);B('#fff',7,12,1);B('#fff',9,12,1);B('#e5484d',7,14,7);B('#ffd23f',9,14,2,2)},
 harinezu(){const n='#7d5640';E(n,14.5,8.5,8.6,6.9);for(let j=2;j<14;j++)for(let i=7;i<24;i++)if((i*2+j*3)%7==0&&px[j*W+i])B('#d9b48a',i,j,1,2);for(let i=0;i<8;i++)B(n,8+i*2,1+(i<2||i>5?1:0)*2);legs('#c48f66',[9,17],14,3);E(CR,6,10.5,4.8,3.8,1);B(K,1,10,2,2);eyes(4,8,8);B(P1,6,12,2);E('#b98560',10,6.5,1.8,1.8)},
 kame(){const s='#4f9a5c';legs('#c6b06a',[8,19],13,4);E('#c6b06a',24.5,12.5,1.8,1.2);E('#d8c47c',5,9,4,3.5);eyes(2,5,8);B(P1,6,10,1);E(s,15.5,8.5,8.6,6.6,1);for(const[x,y]of[[12,6],[18,6],[15,10],[9,10],[21,10]]){B('#2f7a45',x-1,y-1,3,1);B('#2f7a45',x-2,y,1,2);B('#2f7a45',x+2,y,1,2);B('#8ccf7e',x-1,y,3,2)}B('#e6d79a',8,13,15)},
 kaeru(){frog(0)},
 kasakaeru(){frog(9);const l='#4fae5e';E(l,12.5,6.5,11,5.2);for(let i=0;i<9;i++){B('#2f7a45',12,2+i);if(i<5){B('#8bd382',11-i*2,4+i,1);B('#8bd382',14+i*2,4+i,1)}}for(const x of[5,11,17])for(let i=0;i<3;i++)px[(11-0)*W+x+i]=0;B('#2f7a45',19,11,1,9);B('#6cc26a',18,18,3,2);B('#fff',7,4,2)},
 katatsumuri(){const t='#e9c79c';E(t,14,16.8,12.5,2.4);for(let j=0;j<8;j++)B(t,3+(j>>2),9+j,5);B(t,3,3,1,6);B(t,8,3,1,6);B(K,2,2,2,2);B(K,8,2,2,2);if(!bl){S('#fff',2,2);S('#fff',8,2)}B(P1,3,12,2);B('#b0563f',4,14,2);shell(17.5,9)},
 kara(){shell(8.5,8);B('#e9c79c',4,14,9,1)},
 karugamo(){const n='#9b7454';legs('#f08c3a',[10,15],17);E(n,24,11,2,1.6);E(n,15,13,8.5,4.6);E('#6b4c3a',17,12,5.6,2.8);B('#4a78d6',18,13,3);B('#fff',18,14,3);for(const x of[9,11,13])B('#6b4c3a',x,15);E('#c9a47e',7.5,6.5,4.6,4.2,1);E('#6b4c3a',7.5,3.6,3.9,1.6);B('#6b4c3a',4,7,5);B('#4b4038',1,8,4,2);B('#ffd23f',1,8,1,2);eyes(6,9,5);B(P1,7,9,2)},
 kiji(){const g='#2f8f6a';for(let i=0;i<13;i++){B(i%3?'#c9a06a':'#6b4c3a',22+i,11-(i>>1),1,3)}legs('#c48f66',[13,18],17);E('#8a4f3c',16.5,13,7.5,4.6);E(g,11.5,13.5,4,3.9);for(const[x,y]of[[15,11],[18,12],[21,11],[17,14],[20,14]])B('#f0c48a',x,y);E('#a58be0',18,15,3,1.4);B('#fff',9,10,5);E(g,8,6.5,4,4,1);E('#e5484d',7.2,7,2.5,2.1);B(g,11,2,2,2);B('#ffd23f',2,7,3,2);eyes(6,9,5)},
 okojo(){const w='#fbf8f4';B(w,23,7,3,3);B(w,25,5,3,3);E(K,28,4,2,2.5);legs('#e4dde2',[9,12,20,23],14);E(w,16.5,11.5,9.5,3.9);ear(w,5,1,3);ear(w,11,1,3);E(w,8.5,7,5.6,4.3,1);eyes(5,10,6);B('#e88aa0',7,8,2);B('#ffc4d0',4,9,2);B('#ffc4d0',12,9,1)},
 shika(){deer('#b87a4a',0)},tonakai(){deer('#8a5f45',1)},
 enaga(){const w='#fffdfa';for(let i=0;i<9;i++)B(i%2?'#4b3b46':'#2f2a3a',14+i,7-(i>>1),1,3);legs('#4b3b46',[8,12],15,1);E(w,10,9.5,7.6,6.3);E('#4b3b46',14.5,8.5,3,3.4);E('#d99aa6',14,11.6,2.4,1.6);B('#fff',13,7,2);eyes(4,9,7);B('#4b3b46',7,9);B('#ffc4d0',3,10,2);B('#ffc4d0',10,10,2)},
 hitsuji(){const w='#fbf6ea';legs('#6b5a5c',[11,14,21,24],19);for(const[x,y,r]of[[13,9,4.5],[18,7.5,5],[23.5,9,4.5],[25.5,13,4],[22,15.5,4.5],[16.5,16,4.8],[12,14,4.5],[18.5,12,6]])E(w,x,y,r,r*.95);for(const[x,y]of[[16,10],[21,9],[24,13],[19,14],[14,15]]){B('#d9cfc4',x,y,2);B('#d9cfc4',x+2,y-1)}E('#ecc9a0',7.5,11.5,4.8,5,1);E(w,8.5,6.5,4.6,2.8);B('#ecc9a0',12,9,3,2);B(P1,13,10);eyes(4,9,10);B('#b0563f',6,14,2);B(P1,3,13,1);B(P1,10,13,2)}};
 function shell(x,y){const a='#b8713f';E(a,x,y,7,6.8,1);E('#e39a52',x-.3,y+.2,4.7,4.6);E(a,x-.2,y+.2,3,2.9);E('#f0b878',x,y+.4,1.5,1.4);B('#8a4f3c',x+4|0,y-2|0,1,4)}
 D[k]();c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=px[j*W+i],on=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&px[b*W+a];if(q)g.fillStyle=q;else if(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1))g.fillStyle='#242340';else continue;g.fillRect(i,j,1,1)}
 SPR.set(key,c);return c}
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
// 天気で出る外の動物
katatsumuri:'K.K......../.t.t..nnn../.tt..noonn./.ttt.nonon./..tttnnoon./.tttttttttt',
kara:'.nnn./noonn/nonon/nnoon/ttttt',
karugamo:'..nnn......./.tKtn......./yyttt....../..ttt.....n./..nnneeeennn/..nnneeeeen./...nneeeee../....o..o....',
kasakaeru:'..ddddddd../.dgggdgggd./ddgggdgggdd/.....d...../.gg..d.gg../gKgggggKg../ggggggggg../gyyyyyyyg../.gwwwwwg.../dd.ggg.dd..',
anaguma:'.nn........../wKwwn......../wwKKwnn...../KwwwKnnnnn../.wwwwnnnnnnn/..KKnnnnnnn./..KKKttttKK./..KK.....KK.',
okojo:'.w..w......./wwwwww....../wKwwKw....KK/wwpwww..wwwK/.wwwwwwwww../..wwwwwwww../..ww...ww...',
shika:'t..t......./.tt.t....../..nnn....../.nKnnn...../nnnnnn...../...nnnnnnn./...nwnnwnnw/...nnnnnnnn/...nttttnn./...n.n..n.n/...K.K..K.K',
enaga:'..wwww...../.wwwwwww.../wKwwKwwKK../wwKwwwKKnKK/.wwwwwwpK../..wwwww..../...K.K.....',
hitsuji:'....www.ww.../.wwwwwwwwww./ttwwwwwwwwww/tKtwwwlwwwww/ttttwwwwwlww/.tt.wlwwwww./....wwwwwww./....e.e.e.e.',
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
mokuba:'................yy.n.n../...............yynnnnn../..............yynnnnnnn./..............yynnnKnnnn/..............yynnnnnnnn/..............yynnnn.nn./.............yynnnn...../n............yynnnn...../nn..rrrrrr..nnnnnn....../nn.rrrrrrrrnnnnnnn....../.nnnnnnnnnnnnnnnn......./.nnnnnnnnnnnnnnnn......./..nnnnnnnnnnnnnn......../..nnn.......nnnn......../..nn.........nnn......../..nn.........nnn......../b.tt.........ttt......b./bb...................bb./.bbbbbbbbbbbbbbbbbbbbb../...bbbbbbbbbbbbbbbbb....',
kart:'..............ss.../rrr..........ss..../rrrr........rrrrr../rrrrrrrrrrrrrrrrrr./rrryyyyyyyyyrrrrryy/rrrrrrrrrrrrrrrrryy/rrrrrrrrrrrrrrrrrr./.KKK.........KKK.../.KeK.........KeK.../.KKK.........KKK...',
cake:'....w...p...w..../....w...p...w..../..wwwwwwwwwwwww../.wwrwwwrwwwrwwww./.wpwwpwwwpwwpwww./.ttttttttttttttt./.wwwwwwwwwwwwwww./.ttttttttttttttt./sssssssssssssssss',
densha:'.ggggggggg./gwswswswswg/gwswswswswg/ggggggggggg/yyyyyyyyyyy/ggggggggggg/.KK.....KK.',
kuruma:'...rrrr..../..rsrssr.../.rrsrssrrr./rrrrrrrrrry/rrrrrrrrrrr/.KKK...KKK./..K.....K..',
taiko:'..wwwww../.wwwwwww./rrwwwwwrr/ryrrrrryr/rrrrrrrrr/ryrrrrryr/.rrrrrrr./..rrrrr..',
garagara:'.yyy./yrwry/ywwwy/yrrry/.yyy./..s../..b../.bbb.',
ahiru:'..yyy..../.yyKyy.../ooyyyy.../..yyy..y./.yyyyyyyy/yyyyoyyyy/yyyooyyy./.yyyyyy..',
fusen:'..rrr../.rwrrr./rwrrrrr/rrrrrrr/rrrrrrr/.rrrrr./..rrr../...r...',
onigiri:'...ww.../..wwww../..wwww../.wwowww./.wwwwww./wwKKKKww/wwKKKKww/.wKKKKw.',
ichigo:'..g.g../.ggggg./rrgggrr/ryrrryr/rrryrrr/.ryrrr./..ryr../...r...',
senbei:'..ttttt../.ttwtwtt./tttttttt./twttttwtt/ttttttttt/.ttwtwtt./..ttttt..',
shokupan:'.nnnnnnn./ntttttttn/ntwwwwwtn/.nwwwwwn./.nwwwwwn./.nwwwwwn./.nwwwwwn./.nnnnnnn.',
yogurt:'.....ee/....ee./wwwwwww/wwpwpww/sssssss/swwwwws/.swrws./.sssss.',
ringo:'...nd../...nd../.rrrrr./rwrrrrr/rwrrrrr/rrrrrrr/.rrrrr./..r.r..',
oball:'.rry./rwywg/rygwg/bwgwo/.bbo.',ball:'.rwwr./rrwwbb/wwwwbb/wwyyww/yyyyww/.yywr.',awa:'..sss.../.s...s../.sw..s.s/.s...ss./..sss.s./.....sss',
banana:'.....n./....yy./...yyy./..yyyy./yyyyy../yyyy...',tsumiki:'..rrr.../..rrr.../.bbbyyy./.bbbyyy./ggggooo./ggggooo.',
ehon:'bbbbbbb./bwwwwwbw/bwyywwbw/bwyywwbw/bwwwwwbw/bbbbbbbw',kuma:'nn...nn/nnnnnnn/.nKnKn./.ntKtn./.nnnnn./nntttnn/.ntttn./.nn.nn.',
rappa:'.......y/.yr.r.yy/.yyyyyyy/yyyyyyyy/.yyy..yy/.......y',milk:'..pp../..tt../.pppp./.wwww./.wwlw./.wwww./.wwlw./.wwww.',
heart:'pp.pp/ppppp/ppppp/.ppp./..p..',note:'..yyy/..y.y/..y.y/.yy.y/.yyyy',zzz:'sss.../..s.../.s..ss/sss.s./...ss.',bang:'yy/yy/yy/../yy',tear:'.s./sss/sss/.s.',phone:'KKK/KsK/KsK/KKK',rice:'..w../.www./wwwww/wKKKw',cup:'www./wwww/www./www.'});
// ---- 図鑑の追加84種 [id,なまえ,ヒント,場所,月,条件(n=夜 r=雨),絵,2倍] ----
const ZK=[
['mejiro','メジロ','2〜4月、お庭に','yard','2-4','','.ggg../gwKgg./Kyygggg/.wyyg./..n.n.'],
['shiju','シジュウカラ','お庭にふらっと','yard','','','.KKK../KwwKK./oKKegg/.wKwe./..K.K.'],
['tsubame','ツバメ','4〜8月、お庭の空に','fly','4-8','','K.....K/KK...KK/.KKrKK./..www../..K.K..'],
['hiyo','ヒヨドリ','10〜3月、お庭に','yard','10-3','','.eee../eKeee./Knleee/.llee.e/..n.n.'],
['muku','ムクドリ','手前の芝生に','lawn','','','.KKK../wKwKK./oKKnnn/.nnnn./..o.o.'],
['ruri','ルリビタキ','12〜2月、お庭に','yard','12-2','','.bbb../bKbbb./Kwwbbb/.owwb./..K.K.'],
['jobi','ジョウビタキ','11〜3月、お庭に','yard','11-3','','.lll../lKlKK./KKoKKK/.oooo./..K.K.'],
['sekirei','ハクセキレイ','入口のちかくをちょこちょこ','gate','','','.www..../wKwKK.../KwKeee../.wwweeKK/..K.K...'],
['kawase','カワセミ','4〜9月、お庭に。青い宝石','yard','4-9','','..bbb../KKKbKb./..owobb/...oobb/...oos./...r.r.'],
['karasu','カラス','手前の芝生に','lawn','','','.eee...../eweee..../oeeeeee../..eeKeeKK/..eeeee../...K.K...'],
['tobi','トンビ','お空をくるり','sky','','','nn.....nn/nnnn.nnnn/.nntnntn./...nnn.../...ttt...'],
['hakucho','はくちょう','11〜2月、お空に','sky','11-2','','.www....../wKww....../o..ww...../...ww..ww./...wwwwwww/....wwwww.'],
['kiji','キジ','3〜5月、手前の芝生に','lawn','3-5','','.rr........./yrKg......../..gggg....../..dddnnnn.../...dnnnnnnnn/....y.y.....'],
['niwatori','にわとり','手前の芝生に','lawn','','','.rr....../wKw...w../yww..www./rwwwwwww./.wwwwww../..wwww.../..y.y....'],
['hiyoko','ひよこ','3〜5月、お庭に','yard','3-5','','.yyy./yKyy./oyyyy/.yyy./.o.o.'],
['inko','まいごのインコ','お庭のどこかに','yard','','','.yyy./yKyg./oygg./.gggg/.gggb/..n.b'],
['fukurou','フクロウ','夜、お庭の木に','tree','','n','n...n/nnnnn/wKnKw/wwoww/ntntn/ntntn/.y.y.'],
['monshiro','モンシロチョウ','3〜6月、お庭に','fly','3-6','','ww...ww/wwKKKww/.wwKww./wKwKwKw/ww...ww'],
['monki','モンキチョウ','3〜10月、お庭に','fly','3-10','','yy...yy/yyyKyyy/.yyKyy./yoyKyoy/yy...yy'],
['ageha','アゲハチョウ','4〜9月、お庭に','fly','4-9','','yK...Ky/KyyKyyK/.yKKKy./KyyKyyK/oK...Ko'],
['aosuji','アオスジアゲハ','5〜9月、お庭に','fly','5-9','','KK...KK/KsKKKsK/.KsKsK./KsKKKsK/KK...KK'],
['shijimi','ヤマトシジミ','4〜10月。ちいさい','fly','4-10','','vv.vv/vvKvv/.vKv./vv.vv'],
['oomu','オオムラサキ','6〜8月。国のちょうちょ','fly','6-8','','Kv...vK/vvwKwvv/.vvKvv./vyvKvyv/Kv...vK'],
['tentou','テントウムシ','3〜6月、お庭に','yard','3-6','','..K.K../..KKK../.rrKrr./rKrKrKr/rrrKrrr/rKrKrKr/.rrKrr.'],
['kuwa','クワガタ','6〜8月、お庭の木に','tree','6-8','','K.....K/KK...KK/.KK.KK./..nnn../.nnnnn./K.nKn.K/.nnKnn./K.nKn.K/...n...'],
['semi','セミ','7〜8月、お庭の木に','tree','7-8','','.KnnnK./..nnn../.snnns./ssnKnss/ssnKnss/ss.n.ss/s.....s'],
['batta','バッタ','7〜10月、お庭に','yard','7-10','','.......d/.gg...dg/gKgggdg./ggggggg./.d..d..d'],
['kama','カマキリ','8〜10月、お庭に','yard','8-10','','g.g...../g.ggg.../.ggKg.../..gg..../...ggggg/..d.d..d'],
['koorogi','コオロギ','9〜10月の夜、芝生に','lawn','9-10','n','K......./.K...nn./.nnnnnnn/nKnnnnn./.n..n..n'],
['suzumushi','スズムシ','8〜10月の夜、芝生に','lawn','8-10','n','w.....w./.w...w../..KKKKK./.KKeeeeK/..K.K.K.'],
['dango','ダンゴムシ','3〜11月、お庭に','yard','3-11','','..eeee../.eleele./eeleelee/eKleelee/.K.K.K.K'],
['ari','アリの行列','4〜10月、手前の芝生に','lawn','4-10','','ww....................../KK.KK...KK.KK...KK.KK/.KKK.....KKK.....KKK./K.K.K...K.K.K...K.K.K'],
['hachi','ミツバチ','3〜6月、お庭に','fly','3-6','','..ss.ss./..sssss./.yKyKyK./yyKyKyKK/.yKyKyK.'],
['hotaru','ホタル','6月の夜、お庭に','fly','6-6','n','..KK..../.rKKK.../.KKKKyy./..KKKyyy/.....yy.'],
['oniyan','オニヤンマ','7〜9月、お庭に','fly','7-9','','.ss.ss...../..sss....../gKyKyKyKyKK/..sss....../.ss.ss.....'],
['shiokara','シオカラトンボ','5〜9月、お庭に','fly','5-9','','.ll.ll..../..lll...../bKsssssssK/..lll...../.ll.ll....'],
['tama','タマムシ','7〜8月、お庭の木に','tree','7-8','','..gg../.gKKg./.gryg./ggrygg/ggrygg/.gryg./..gg..'],
['minomushi','ミノムシ','11〜2月、お庭の木に','tree','11-2','','..l../..l../..l../.nnn./ntnnn/nnntn/ntnnn/.nnn./..n..'],
['imomushi','いもむし','4〜6月、お庭に','yard','4-6','','......gg/.gg.ggKg/gggggggg/.d.d.d.d'],
['kaeru','カエル','5〜7月、雨の日に','lawn','5-7','r','.gg..gg./gKggggKg/gggggggg/gyyyyyyg/.gwwwwg./dd.gg.dd'],
['tokage','トカゲ','5〜9月、お庭に','yard','5-9','','.gg......../gKggggggg../.gssssssgbb/..d...d...b'],
['yamori','ヤモリ','5〜9月の夜、入口の壁に','wall','5-9','n','.tt......./tKttttttt./.tttttttttt/..t...t...'],
['kame','カメ','4〜10月、手前の芝生に','lawn','4-10','','...ddd..../..dgdgd.../.ddgdgdd../Ktddddddt./ttt...tt..'],
['zari','ザリガニ','6〜9月、手前の芝生に','lawn','6-9','','rr.....rr/rr.r.r.rr/.r.rrr.r./..rKrKr../..rrrrr../...rrr.../..rrrrr..'],
['usagi','のうさぎ','手前の芝生に','lawn','','','.w.w..../.wpw..../.www..../wKwww.../wwwwwww./.wwwwwww/.ww..ww.'],
['risu','シマリス','9〜11月、お庭に','yard','9-11','','......nn/.n...nnn/nnn..ntn/nKnn.nn./.tnnnn../..tnn.../..n.n...'],
['harinezu','ハリネズミ','手前の芝生をとことこ','lawn','','','...nKnK../..nKnKnK./.tKnKnKnK/tKtnKnKnK/Kttttttt./..t..t...'],
['kitsune','きつね','夜の芝生に','lawn','','n','o.o....../ooo...oo./oKoK..oow/owwoooooo/.wooooo../..oooo.../..K..K...'],
['mogura','もぐら','3〜6月、手前の芝生から','lawn','3-6','','..eee../.eeeee./.eKeKe./peepeep/.epepe./nnnnnnn/.nntnn.'],
['koumori','コウモリ','5〜10月の夜空に','fly','5-10','n','v..v.v..v/vv.vvv.vv/vvvyvyvvv/.vvvvvvv./..v.v.v..'],
['araiguma','アライグマ','夜の芝生に','lawn','','n','e...e..../eeeee..../KKeKK..KK/wKwKw.eeK/.weeeeeKe/.eeeeeee./..K..K...'],
['kuroneko','くろねこ','歩道をしのび足','walk','','','K..K....../KKKK....K./KyKyK...K./KKpKK..KK./.KKKKKKKK./..KKKKKKK./..K.K.K.K.'],
['mike','みけねこ','歩道をおさんぽ','walk','','','n..o....../nnoo....w./wKwKw...n./wwpww..ww./.wnnwooww./..wnnwoow./..w.w.w.w.'],
['shironeko','しろねこ','お庭でひなたぼっこ','yard','','','w..w....../wwww....w./wbwbw...w./wwpww..ww./.wwwwwwww./..wwwwwww./..w.w.w.w.'],
['chatora','ちゃとら','手前の芝生でごろん','lawn','','','o..o....../oooo....o./oKoKo...y./oopoo..oo./.oyooyooo./..oyooyoo./..o.o.o.o.'],
['poodle','トイプードル','歩道をおさんぽ','walk','','','.nn...../nnnn..../tnKnn..n/Knnnnnnn/..nnnnnn/..nnnnn./..n..n..'],
['dachs','ダックスフンド','歩道をちょこちょこ','walk','','','nn........./nKnn......n/Kttnnnnnnnn/..nnnnnnnn./..t.t...t.t'],
['husky','ハスキー','10〜3月、歩道に','walk','10-3','','e..e....../eeee...ee./ebebe..ew./ewKweeeee./.wweeeeee./..wwwweee./..w.w.w.w.'],
['dalma','ダルメシアン','歩道をかっこよく','walk','','','K..K....../wwww....w./wKwKw..w../Kwwwwwww../.wwKwwKw../..wwKwww../..w.w.w.w.'],
['corgi','コーギー','歩道をぷりぷり','walk','','','o.o......./ooo.....w./oKoo..ooo./Kwwoooooo./.wwwoooww./..ww...ww.'],
['patocar','パトカー','道路をパトロール','road','','','....rr...../..wwwwww.../.wsswssw.../KKKKKKKKKy./wwwwwwwwww./.KK....KK..',1],
['kyukyu','きゅうきゅう車','道路をいそいでる','road','','','......rr../wwwwwwwww./wwrwwwsws./wrrrwwswss/wwrwwwwwww/rrrrrrrrry/.KK....KK.',1],
['gomi','ゴミ収集車','道路に。いつもありがとう','road','','','..ggggg..../.ggggggg.../gglggglgwws/gglggglgwsw/ggggggggwwy/.KK.....KK.',1],
['yubin','ゆうびん車','道路に。おてがみきた','road','','','rrrrrr.../rrwwrrrs./rrwrrrrss/rrwwrrrrr/rrrrrrrry/.KK...KK.',1],
['ice','アイス屋さん','6〜9月の道路に','road','6-9','','..pp......./.wpwp....../pppppppp.../wsswsswwss./wsswsswwsss/ppppppppppy/.KK.....KK.',1],
['shovel','ショベルカー','道路をゆっくり','road','','','....yy...../...yyy..y../..yy..yyyy./..y...yssy./.eey..yyyy./.ee..KKKKK./.....KeKeK.',1],
['toshokan','いどう図書館','道路に。本がいっぱい','road','','','bbbbbbbbb../brwgywrbs../bywrgwybss./bbbbbbbbbbb/bbbbbbbbbby/.KK.....KK.',1],
['hikoki','ひこうき','お空をびゅーん','sky','','','.l........./.ll...l..../wwwwwwwwww./wswswswswws/...lll...../..ll.......'],
['heli','ヘリコプター','お空をばばばば','sky','','','KKKKKKKKK/....K..../r.rrrrr../rrrrrrsss/r..rrrsss/....K.K../..KKKKKK.'],
['kikyu','ききゅう','お空をぷかぷか','sky','','','.rywbg./rrywbgg/rrywbgg/rrywbgg/.rywbg./..ywb../..l.l../..l.l../..nnn../..nnn..'],
['hikousen','ひこうせん','お空をのんびり','sky','','','r..wwwwwwww.../rrwwwwwwwwwww./wwwwwbbbbbbwww/rrwwwwwwwwwww./r..wwwwwwww.../......eee.....'],
['niji','にじ','雨の日のお空に','niji','','r','....rrrrrr..../..rroooooorr../.rooyyyyyyoor./rooyyggggyyoor/royygbbbbgyyor/royggb..bggyor',1],
['nagare','ながれ星','夜空に。おねがいごとして','sky','','n','.......y../.....yyyyy/...w..yyy./..w..yy.yy/.w......../w.........'],
['uchuu','うちゅうじん','夜のお庭に。どこの子？','yard','','n','.g...g./..g.g../.ggggg./gKKgKKg/gKKgKKg/.ggggg./..ggg../.ggggg./..g.g..'],
['tonakai','トナカイ','12月、手前の芝生に','lawn','12-12','','n.n....../nnn....../.nnn...../nKnn...../rnnnnnnnn/..nnnnnnn/..nttttn./..n.n.n.n'],
['shishimai','ししまい','1月、入口のちかくに','gate','1-1','','.rrrrr..../rwKrwKr.../rrrrrrr.../ryyyyyrg../rwwwwwrgww/.rrrrrgwgg/...ggggwgg/...K.K.K.K',1],
['daruma','だるま','1月、お庭に','yard','1-1','','..rrr../.rwwwr./rwKwKwr/rwwpwwr/rywwwyr/rryyyrr/.rrrrr.'],
['kabocha','おばけかぼちゃ','10月、お庭に','yard','10-10','','...g.../.ooooo./oKKoKKo/ooooooo/oKwKwKo/ooKKKoo/.ooooo.'],
['kakashi','かかし','9〜10月、手前の芝生に','lawn','9-10','','..yyy../.yyyyy./..ttt../..KtK../wwwbwww/...b.../..bbb../...n.../...n...'],
['teru','てるてるぼうず','6月、雨の日のお庭に','yard','6-6','r','..www../.wwwww./.wKwKw./.wwpww./..rrr../..www../.wwwww./wwwwwww'],
['ninja','にんじゃ','夜の芝生に。しーっ','lawn','','n','..bbb.../.bbbbb.r/.tttttrr/.tKtKt.r/.bbbbb../bbrrrbb./.bbbbb../.bb.bb..'],
['kappa','かっぱ','7〜8月、手前の芝生に','lawn','7-8','','..lll../.KlllK./.ggggg./.gKgKg./.gyyyg./ddgggdd/gdyyydg/.gyyyg./.gg.gg.'],
['dino','ちびきょうりゅう','お庭のどこかに。がおー','yard','','','....gggg./....gKggg/d...ggwww/gd.gggg../ggggyygg./.gggyyg../..ggggg../..gg.gg..'],
['robot','ロボット','入口のちかくに','gate','','','...r.../...e.../.lllll./.lslsl./.lllll./..eee../rlllllr/e.lyl.e/..lll../.ee.ee.']];
// 図鑑の仲間の描きこんだ絵。RDRAW[名前]=(r)=>({c:絵, ax,ay:足もとの点})。r が null のときは図鑑のアイコン用。無い物は前の絵のまま
const RDRAW={};
const ZKM=Object.fromEntries(ZK.map(z=>[z[0],z]));for(const z of ZK)ART[z[0]]=z[6].split('/');
