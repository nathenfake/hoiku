// ---- 先生の小さな動き：おひるね中のパソコン・ごはん・お茶・見守りと、ふだんの息づかい ----
// 絵は「しぐさ/こま」の文字で決まり、数は決まっている（human の作りおきが増えすぎない）。先生ごとに時間をずらす
const senNap=a=>String(a.ph).startsWith('nap')&&!a.path.length&&BREAKS.some(b=>b[0]==a.pose);
const atDesk=a=>a.pose=='phone'&&senNap(a)&&Math.hypot(a.x-NAPD[0],a.y-NAPD[1])<.3;
// [長さ(秒), こま, 頭のたて, 向き(0=前 -2=反対がわ), 顔] を順に流す
const senRun=(t,L)=>{let u=t%L.reduce((n,q)=>n+q[0],0);for(const q of L){if(u<q[0])return[q,u];u-=q[0]}return[L[0],0]};
const alt=(u,r,a,b)=>Math.floor(u*r)%2?a:b;
// となりで寝ている子。手がとどく側（絵の右=1 左=-1）を返す
function patSide(a){let r=0,m=1.75;for(const k of kids){if(k.st!='in'||k.pose!='sleep'||(k.ren&&neo))continue;const b=seat(k,beds),x=b[0]+.55-a.x,y=b[1]+.95-a.y,l=Math.hypot(x,y);if(l<m&&Math.abs(x-y)>.35){m=l;r=(x-y>0?1:-1)*(a.dir<0?-1:1)}}return r}
function senMove(a,o,pose){
 if(still||a.tuck||a.path.length||a.rest>0||pose=='walk')return pose;
 const t=(mt+a.id*7.3)*(1+a.id*.06),n=hash(a.id,Math.floor(t/23),7);let s='',y=0,z=0,md='',q,u;
 if(pose=='chair'){
  if(atDesk(a)){ // 打つ→画面を見る→のび か お茶ひと口
   [q,u]=senRun(t,[[3.4,'k'],[1.3,'r'],[2.6,'k'],[1.5,'r',0,0,'l'],[2.2,'k'],...(n<.5?[[2.2,'u',-1,0,'happy']]:[[.6,'t1'],[1.5,'t2',-1,0,'sleep'],[.5,'t1']]),[1,'r']]);
   s=q[1]=='k'?'pc/'+(u%1.7>1.35?0:1+alt(u,5,0,1)):q[1]=='r'?'pc/0':q[1]=='u'?'up/0':'tea/'+q[1][1];y=q[1]=='k'?1:q[2]||0;z=q[4]=='l'?-2:0;md=q[4]=='l'?'':q[4]
  }else if(a.pose=='rice'){const bite=[[.7,'0',1],[.3,'1'],[.7,'2',0,0,'eat'],[.3,'1'],[2.3,'c']];
   [q,u]=senRun(t,[...bite,...bite,[1.6,'0',0,0,'happy'],[1.2,'0',0,-2]]);s='rice/'+(q[1]=='c'?0:q[1]);y=q[1]=='c'?alt(u,3,1,0):q[2]||0;z=q[3]||0;md=q[1]=='c'?'':q[4]
  }else if(a.pose=='tea'){
   [q,u]=senRun(t,[[2,'0'],[.6,'1'],[1.7,'2',-1,0,'sleep'],[.5,'1'],[2.6,'0',2,0,'happy'],[1.6,'0',0,-2]]);s='tea/'+q[1];y=q[2]==2?alt(u,1.3,1,0):q[2]||0;z=q[3]||0;md=q[4]
  }else if(a.pose=='phone'){[q,u]=senRun(t,[[3,'k'],[1,'r',1]]);s='memo/'+(q[1]=='k'?alt(u,3,1,0):0);y=q[2]||0
  }else{const d=patSide(a); // 見守り：とんとん→見わたす→うとうと→はっ
   [q,u]=senRun(t,[[6,'p'],[1.5,'w'],[1.5,'w',0,-2],[5,'p'],[1.2,'w',1,0,'sleep'],[1.8,'w',2,0,'sleep'],[.8,'w',-1]]);
   if(q[1]=='p'){if(d)s='pat'+(d>0?'R':'L')+'/'+(u%1.1<.35?1:0);y=u%2.8<1.2?1:0;z=d<0?-2:0}else{y=q[2]||0;z=q[3]||0;md=q[4]}}
 }else{ // ふだん：息をする・あたりを見る。しぐさは ときどき
  const c=t%11,free=!a.busy&&!o.back;y=t%3.1<1.2?1:0;if(c>5&&c<6.7)z=-2;
  if(a.pose=='piano')y=alt(t,2.4,1,0);
  else if(free&&a.pose=='cheer')pose=t%5<3.2&&alt(t,2.4,1,0)?'cheer':'stand';
  else if(free&&a.pose=='wipe'){if(t%7<5)s='wipe/'+[0,1,2,1][Math.floor(t*3)%4]}
  else if(free&&a.pose=='phone'){s='memo/'+(t%5<3.4?alt(t,3,1,0):0);z=0}
  else if(free&&/^(lunch|snack)/.test(a.ph)&&a.pose=='stand'){if(c<4.4)s='feed/'+[0,1,2,1][Math.floor(c/.55)%4]}
  else if(free&&a.pose=='sit'){if(c<3.6)s='clap/'+alt(t,2.6,1,0)}
  else if(free&&a.pose=='stand'&&c>8.6&&c<10.4)s='wave/'+alt(t,3.2,1,0);
 }
 if(s)o.sen=s;if(y)o.hd=[0,y];if(z)o.gz=z;
 if(md&&md!='eat'){o.mood=md;delete o.blink}
 return pose}
// 腕と持ちもの。human の仕上げ（ふちどり）の前に呼ばれる。座標は右向きの絵のもの
function senArt(sen,R,q){const[a,f0]=sen.split('/'),f=+f0,{cx,hx,hy,w,h,bw,by,top,skin,sleeve}=q,bx=cx-(bw>>1),dk=mix(top,.82),mo=hy+h-3;
 const arm=(d,x,y)=>{const X=d<0?bx-2:bx+bw,Y=by+1,n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);for(let i=0;i<=n;i++)R(i/n<(sleeve?.9:.35)?dk:skin,Math.round(X+(x-X)*i/n),Math.round(Y+(y-Y)*i/n),2,2);R(top,X,Y,2,3);R(skin,x,y,2,2)};
 const cup=(x,y)=>{R(OUT,x-1,y,7,4);R(OUT,x,y-1,5,6);R('#49b6d6',x,y,5,4);R('#c9efff',x,y+1,1,3);R('#a5683f',x+1,y,3,1)};
 if(a=='pc'){arm(-1,cx-1,by+(f==1?5:7));arm(1,cx+5,by+(f==2?5:7))}
 else if(a=='up'){for(const[d,x]of[[-1,hx-3],[1,hx+w+1]]){R(top,d<0?bx-2:bx+bw,by,2,3);for(let i=0;i<9;i++)R(sleeve||i<3?top:skin,x,by-i,2,1);R(top,d<0?hx-2:hx+w-1,by,2,2);R(skin,x,by-11,2,2)}}
 else if(a=='tea'){const y=[by+4,by+1,mo][f],x=cx-1;arm(-1,x-2,y+1);arm(1,x+5,y+1);cup(x,y)}
 else if(a=='rice'){arm(-1,cx-6,by+6);const[x,y,u,v]=[[cx+6,by+1,cx,by+4],[cx+7,by-1,cx+1,by+1],[cx+8,mo+2,cx+2,mo]][f];
  R(OUT,cx-6,by+4,10,3);R(OUT,cx-5,by+2,8,7);R('#3f74d6',cx-5,by+5,8,2);R('#2c55a8',cx-4,by+7,6,1);R('#fff',cx-4,by+4,6,1);R('#fff',cx-3,by+3,4,1);R(skin,cx-6,by+6,2,2);
  if(f==2)R('#a8323e',cx,mo,3,2);arm(1,x,y);for(let i=0;i<=6;i++)R('#7a3a20',Math.round(x+(u-x)*i/6),Math.round(y+(v-y)*i/6));if(f)R('#fff',u-1,v-1,2,2)}
 else if(a=='memo'){arm(-1,cx-2,by+6);R('#242340',cx,by+2,5,6);R(f?'#b9e6ff':'#8fd0f5',cx+1,by+3,3,4);R('#fff',cx+1,by+(f?4:5),2,1);arm(1,cx+4,by+(f?4:6))}
 else if(a=='patR'||a=='patL'){const d=a=='patR'?1:-1;arm(-d,d>0?bx+1:bx+bw-3,by+7);arm(d,d>0?bx+bw+5:bx-7,by+(f?7:5))}
 else if(a=='wipe'){arm(-1,bx-2,by+7);const x=cx+[1,4,7][f];arm(1,x,by+6);R('#8fd0f5',x-1,by+8,4,2)}
 else if(a=='feed'){arm(-1,bx+1,by+5);const y=by+[5,3,2][f];arm(1,bx+bw+3,y);R('#aeb4c4',bx+bw+5,y,3,1);R('#ffae46',bx+bw+7,y-1,2,2)}
 else if(a=='clap'){const k=f?0:3;arm(-1,cx-2-k,by+3);arm(1,cx+k,by+3)}
 else if(a=='wave'){arm(-1,bx-2,by+7);arm(1,bx+bw+(f?4:2),by-3)}}
// ゆげ
function senSteam(a,sen,sx,sy){if(!/^(tea|rice)\/[01]/.test(sen)||atDesk(a))return;const X=Math.round(sx)+(a.dir<0?-1:1)*(sen[0]=='t'?1:-2),Y=Math.round(sy)-(sen[0]=='t'?14:13)-(sen=='tea/1'?3:0);
 for(let j=0;j<2;j++){const u=(mt*.45+j/2+a.id*.3)%1;G.globalAlpha=(1-u)*.85;R4('#fff',X+j*3-1+Math.round(Math.sin(u*6+j*2)),Y-u*9,1,2)}G.globalAlpha=1}
// 事務机の上：先生が使うあいだは、ノートパソコンを先生のほうへ向ける。だれもいないときは今までの置き方
const deskC={};
function deskArt(k){if(deskC[k])return deskC[k];const c=document.createElement('canvas');c.width=60;c.height=50;const g=c.getContext('2d',{willReadFrequently:true});g.translate(-40,-200);
 if(k=='off'){box(g,16.4,12.85,10,.5,.35,1,'#6c7488');wallY(g,12.85,16.4,16.9,11,17,'#4a5268');wallY(g,12.85,16.47,16.83,12,16,'#8fd0f5')}
 else{const l=['#8fd0f5','#d8f3ff','#a9defa'][k];box(g,17.15,12.62,10,.55,.36,1,'#6c7488');flat(g,17.2,12.66,.45,.2,l,11);box(g,17.15,12.96,10,.55,.06,7,l,'#8790a6','#5b6478');wallY(g,13.02,17.37,17.48,13,15,'#e9edf5')}
 vivid(c);return deskC[k]=c}
function deskTop(L){const s=sens.find(s=>s.st=='in'&&atDesk(s));L.push([30.41,()=>{G.drawImage(deskArt(!s?'off':still?0:mt%5<3?0:Math.floor(mt*2.5)%3),40,200);
 const p=s?P(16.65,13,10):P(17.4,13,10);if(!(s&&look(s).o.sen?.startsWith('tea')))G.drawImage(pix(ART.cup),(p[0]|0)-3,(p[1]|0)-5)}])}
