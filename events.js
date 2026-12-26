// ---- 月に1回の行事 ----
// 休みの日に当たったら、同じ月の手前の平日へ。手前に無ければ次の平日へずらす
const pick2=(a,b)=>i=>i%2?a:b;
const EVENTS={
1:{d:8,s:'獅子舞',n:'獅子舞がやってきた',hat:pick2('hana','hachiR'),v:'shishi',kid:'獅子舞をまってる',near:'獅子舞に頭をぱくっ！',ren:'獅子舞が気になってる',di:'獅子舞に頭をぱくっとされて、目がまんまる',vt:'獅子舞：ぱくぱくっ！　ことしも元気でね'},
2:{d:3,s:'節分',n:'節分の豆まき',hat:()=>'oni',pose:'cheer',v:'oni',kid:'豆をにぎって、鬼をまってる',near:'おにはーそと！',ren:'豆をじーっ',di:'鬼さんにむかって「だー！」',vt:'鬼さん：いたたた、まいった〜！'},
3:{d:3,s:'ひなまつり',n:'ひなまつり会',hat:pick2('eboshi','tiara'),v:'hina',kid:'ひなあられをぽりぽり',near:'おひなさまに にっこり',ren:'おひなさまをじーっ',di:'おひなさまのかんむりをひっぱった',vt:'おだいりさまと おひなさま：すこやかにね'},
4:{d:7,s:'お花見',n:'お花見会',hat:()=>'hana',v:'chou',kid:'お花見だんごをぱくっ',near:'ちょうちょだ！',ren:'花びらに手をのばしてる',di:'花びらをつかまえて、とくいげ',vt:'ちょうちょが ひらひら'},
5:{d:5,s:'こどもの日',n:'こどもの日の会',hat:()=>'kabuto',v:'koi',kid:'かぶとをかぶって、えっへん',near:'こいのぼりが およいでる！',ren:'かぶとをかぶって、きょとん',di:'かぶとをかぶって記念写真',vt:'こいのぼりが すいすい'},
6:{d:15,s:'かえる行進',n:'かえるのパレード',hat:()=>'frog',pose:'cheer',v:'frog',kid:'かえるになって、けろけろ',near:'かえるといっしょに、ぴょーん！',ren:'かえるのぼうしで、けろっ',di:'かえるのぼうしで「けろっ」',vt:'けろけろ、けろけろ'},
7:{d:7,s:'七夕',n:'七夕会',hat:()=>'star',v:'tana',kid:'たんざくに おねがいごと',near:'おりひめさまに手をふってる',ren:'おほしさまをじーっ',di:'たんざくを、にぎってはなさない',vt:'おりひめと ひこぼし：ねがいごと、とどいたよ'},
8:{d:6,s:'夏まつり',n:'夏まつり',hat:pick2('hachiB','hachiR'),pose:'cheer',v:'mikoshi',kid:'ヨーヨーつりに むちゅう',near:'わっしょい、わっしょい！',ren:'かき氷が気になってる',di:'おみこしに合わせて、おしりをふりふり',vt:'わっしょい！　わっしょい！'},
9:{d:25,s:'運動会',n:'ミニ運動会',hat:pick2('hachiR','hachiW'),pose:'cheer',v:'ball',kid:'玉入れ、えいっ！',near:'大玉がきた！　がんばれー！',ren:'玉をにぎって、にこにこ',di:'玉入れの玉を、だいじにもち帰ろうとした',vt:'大玉ころがし、ごろごろ〜'},
10:{d:31,s:'ハロウィン',n:'ハロウィン',hat:i=>['witch','kabocha','cat'][i%3],v:'ghost',kid:'トリック・オア・トリート！',near:'おばけだー！　きゃっきゃっ',ren:'かぼちゃとにらめっこ',di:'おばけを見て、大わらい',vt:'おばけ：ばあ〜'},
11:{d:20,s:'やきいも',n:'やきいもパーティー',hat:()=>'leaf',v:'imo',kid:'ほくほくのおいもを、ふーふー',near:'やきいもやさんだ！',ren:'おいものにおいに、くんくん',di:'やきいもをもぐもぐ。ほっぺにいっぱい',vt:'やきいもやさん：ほっかほかだよ〜'},
12:{d:25,s:'クリスマス',n:'クリスマス会',hat:()=>'santa',v:'santa',kid:'サンタさんをまってる',near:'サンタさんだ！　プレゼントだ！',ren:'サンタさんをじーっ',di:'サンタさんのひげを、ぎゅっとつかんだ',vt:'サンタさん：メリークリスマス！'}};
function evDate(y,m){const e=EVENTS[m],at=a=>Date.UTC(y,m-1,a,3);for(let a=e.d;a>0;a--)if(!closed(at(a)))return a;for(let a=e.d+1;a<29;a++)if(!closed(at(a)))return a;return e.d}
const evOf=t=>{const d=D(t),m=d.getUTCMonth()+1;return evDate(d.getUTCFullYear(),m)==d.getUTCDate()?EVENTS[m]:null};
// 行事のお知らせ：7日前から当日の終わりまで
function evNext(){const m=tod(T);for(let i=0;i<=7;i++){const e=evOf(T+i*864e5);if(e&&!(i==0&&m>=670))return{e,i,t:T+i*864e5}}return null}
function evNotice(){const b=document.getElementById('evn'),q=evNext();b.hidden=!q;if(!q)return;const d=D(q.t),h=q.i?`<b>あと${q.i}日</b>　<span>${d.getUTCMonth()+1}/${d.getUTCDate()} ${q.e.s}</span>`:`<b>${phase(tod(T))=='play'?'いま':'きょう10時'}</b>　<span>${q.e.s}</span>`;if(b.dataset.h!=h){b.dataset.h=h;b.innerHTML=h;b.setAttribute('aria-label',b.textContent+'。押すと1年の行事を見る')}}
const evHat=(ev,i)=>ev?{hat:ev.hat(i)}:{};

// 来てくれる人：3つの部屋をじゅんばんにまわる
const EVSTOP={A:[3,1.9],B:[2.4,9.9],C:[14,10.3]},EVIN=[17.2,8.9];let evv=null;
function evGo(p){evv.path=route(evv.x,evv.y,p[0],p[1]);evv.here=''}
function evSnap(ph){evv=null;if(ph=='play'&&day.ev&&tod(T)<657)evv={x:EVSTOP.A[0],y:EVSTOP.A[1],path:[],trail:[],room:'A',here:'A',until:mt+22,at:mt,dir:1,f:0}}
function evTick(d,ph,m){
 if(!day.ev){evv=null;return}
 if(!evv){if(ph=='play'&&m<655){evv={x:EVIN[0],y:EVIN[1],path:[],trail:[],room:'A',here:'',dir:-1,f:0};evGo(EVSTOP.A)}return}
 const v=evv,out=ph!='play'||m>=657;v.f+=d*6;
 if(out&&!v.out){v.out=1;evGo(EVIN)}
 let go=1.7*d;while(go>0&&v.path.length){const[x,y]=v.path[0],l=Math.hypot(x-v.x,y-v.y),sx=(x-v.x)-(y-v.y);if(Math.abs(sx)>.05)v.dir=sx>0?1:-1;if(l<=go){v.x=x;v.y=y;v.path.shift();go-=l}else{v.x+=(x-v.x)/l*go;v.y+=(y-v.y)/l*go;go=0}
  const q=v.trail[0];if(!q||Math.hypot(q[0]-v.x,q[1]-v.y)>.12){v.trail.unshift([v.x,v.y]);v.trail.length=Math.min(v.trail.length,60)}}
 if(v.path.length)return;
 if(v.out){evv=null;for(const k of kids)if(k.ph=='play'&&!k.item&&!k.path.length)k.txt=k.ren?day.ev.ren:day.ev.kid;return}
 if(!v.here){v.here=v.room;v.until=mt+(game?14:22);v.at=mt;v.cheer=0}
 if(mt>(v.cheer||0)){v.cheer=mt+7;for(const k of kids)if(k.room==v.here&&k.st=='in'&&k.ph=='play'&&!k.item&&!k.path.length){k.txt=day.ev.near;k.laugh=mt+4;if(Math.random()<.5)sayFx(k,['heart','note','bang'][Math.random()*3|0],2);
   if(['oni','shishi'].includes(day.ev.v)&&!k.ren&&k.age<2&&Math.random()<.12)k.cry=mt+4}}
 if(mt>v.until){for(const k of kids)if(k.room==v.here&&k.ph=='play'&&!k.item&&!k.path.length)k.txt=k.ren?day.ev.ren:day.ev.kid;v.room={A:'B',B:'C',C:'A'}[v.room];evGo(EVSTOP[v.room])}}

// ---- 机の上（左の板・右の板） ----
const evRows=s=>{const r=s.split('/'),w=Math.max(...r.map(x=>x.length));return r.map(x=>x.padEnd(w,'.'))};
const EVT=Object.fromEntries(Object.entries({
1:['....oo..../...oooo.../..wwwwww../.wwwwwwww./..wwwwww../.wwwwwwww./wwwwwwwwww/.nnnnnnnn.','...n.../..yyy../rrwwwrr/.rrrrr./..bbb../...b...'],
2:['..y.y.y../.yyyyyyy./tyytyytyt/ttttttttt/tntttttnt/.ttttttt.','.y...y./.yKKKy./.rrrrr./rrKrKrr/rrrrrrr/.rwwwr./..rrr..'],
3:['...KK.../..KKKK../..tttt../..tKKt../.bbbbbb./bbbwwbbb/bbbyybbb/bbbbbbbb','..y.y.y./..yyyyy./..KKKK../..tKKt../.rrrrrr./rrpwwprr/rrryyrrr/rrrrrrrr'],
4:['..pp..pp./..pp..pp./..ww..ww./..ww..ww./..gg..gg./..gg..gg./..n...n../lllllllll','KKKKKKKKKK/KrrwwwyygK/KrrwKwyygK/KoowwwggrK/KKKKKKKKKK'],
5:['y.......y/yy..y..yy/.yyyyyyy./...bbb.../..bbbbb../.bbbbbbb./bbb.r.bbb','..www.www../.wwwwwwwww./.gwwwgwwwg./ggggggggggg/.lllllllll.'],
6:['.gg..gg./gwKggwKg/gggggggg/gprrrrpg/gggggggg/.gg..gg.','..vvsv../.vsvvsvv./.svvsvvs./.vvsvvsv./.gvvsvvg./..gg.gg..'],
7:['....g.g./..g.gg../.ygg.gr./.y.gg.r./..g.g.../.sgg..p./.s..g.p./....g.../...nnn..','....y..../...yyy.../yyyywyyyy/.yyyyyyy./..yyyyy../.yyy.yyy./.y.....y.'],
8:['...rr.../..rrrr../.rwrrwr./.wwwwww./wwwwwwww/.bsssb../..bsb.../..bbb...','.r.y.b.g.r./rryybbggrr./bssssssssbb/bswsssswssb/.bbbbbbbbb.'],
9:['n.......n/nrwrwrwrn/.nwrwrwn./.nrwrwrn./..nnnnn../....t..../....t..../....t..../....t..../..ttttt..','.b...b./.bb.bb./..bbb../..yyy../.yywyy./.yyyyy./..yyy..'],
10:['....gg.../..ooooo../.ooooooo./ooKKoKKoo/ooooooooo/oKoKoKoKo/.oKKKKKo./..ooooo..','p.rrr.p./pprwrpp./p.rrr.p./.v.yyy.v/.vvywyvv/.v.yyy.v'],
11:['...vvvv../.vvyyyvv./vvyyyyyvv/.vvvvvvv./.eeeeeee./eeeeeeeee','....r..../..orro.../.rooroor./oyrrooyro/rrooryoor'],
12:['....y..../....g..../...ggg.../..grggg../..ggggy../.gyggggg./.ggggrgg./ggggggggg/....n....','...y.y.../rrryyrrr./rrryyrrr./yyyyyyyyb/rrryyrrbb/rrryyrrbb'],
}).map(([m,a])=>[m,a.map(evRows)]));
function drawEvTable([x,y],side){const c=pix(EVT[day.ev?day.m:1][side]);G.drawImage(c,(x|0)-(c.width>>1)+(side?3:-3),(y|0)-c.height+4);
 if(day.m==11&&!side)for(let i=0;i<3;i++){const u=(mt*.5+i/3)%1;G.globalAlpha=(1-u)*.8;R4('#fff',x-5+i*3+Math.sin(u*6+i)*2|0,y-8-u*14|0,2,2);G.globalAlpha=1}}

// ---- 来てくれる人の絵 ----
const evP=(o,x,y,dir)=>person({kind:'pass',id:70,o:{w:13,h:12,bw:11,bh:12,lh:10,hs:'short',hc:'#33251f',skin:'#ffdcbf',shoe:'#2b2238',smile:1,...o},x,y,dir,path:[],pose:evv.path.length?'go':'stand',f:evv.f,back:false});
const EVD={
 santa(v){const[x,y0]=P(v.x,v.y),y=y0-(v.path.length&&(v.f|0)%2?1:0);{const X=x-v.dir*11|0;R4(OUT,X-8,y-25|0,16,20);R4(OUT,X-6,y-27|0,12,24);R4('#e9d3a4',X-7,y-24|0,14,18);R4('#f6e6c2',X-5,y-25|0,9,16);R4('#c99c5a',X-3,y-27|0,6,3)}
  evP({top:'#e0353c',bot:'#e0353c',hat:'santa',hc:'#fff',bw:12,wear:'santa'},v.x,v.y,v.dir)},
 oni(v){const j=v.here&&(mt*4|0)%2;evP({skin:'#f58a80',top:'#f58a80',bot:'#ffc93c',shoe:'#f58a80',hat:'oni',hs:'spiky',hc:'#5a3a2c',wear:'tora'},v.x+(j?.05:0),v.y,v.dir);const[x,y]=P(v.x,v.y),X=(x|0)+v.dir*9;R4(OUT,X-2,(y|0)-24,6,14);R4('#8d93a5',X-1,(y|0)-23,4,12);R4('#fff',X,(y|0)-21,1,1);R4('#fff',X+1,(y|0)-17,1,1)},
 hina(v){evP({top:'#3f5fae',bot:'#3f5fae',top2:'#e8d9a0',hat:'eboshi'},v.x-.3,v.y+.3,1);evP({top:'#e5484d',bot:'#e5484d',top2:'#ffc1d3',hat:'tiara',hs:'long',hc:'#2c2733'},v.x+.4,v.y-.4,-1)},
 tana(v){evP({top:'#4a78d6',bot:'#2f5bb5',hat:'star',hc:'#2c2733'},v.x-.3,v.y+.3,1);evP({top:'#ff9db5',bot:'#e07ab8',hat:'star',hs:'long',hc:'#2c2733'},v.x+.4,v.y-.4,-1)},
 imo(v){evP({top:'#3f5f9a',bot:'#4a4a5a',hat:'hachiW',apron:'#f3efe6'},v.x,v.y,v.dir);const q=P(v.x+.55,v.y+.15),X=(q[0]|0)-9,Y=q[1]|0;R4(OUT,X-1,Y-15,20,13);R4('#b5703f',X,Y-14,18,11);R4('#8a4f2a',X,Y-8,18,2);R4('#e5484d',X+2,Y-12,14,3);R4(OUT,X+1,Y-4,5,5);R4(OUT,X+12,Y-4,5,5);const c=pix(['.vvvv..','vvyyvvv','.vvvvv.']);G.drawImage(c,X+1,Y-20);G.drawImage(c,X+9,Y-19);
  for(let i=0;i<4;i++){const u=(mt*.5+i/4)%1;G.globalAlpha=(1-u)*.8;R4('#fff',X+3+i*4+Math.sin(u*6+i)*2|0,Y-20-u*18|0,2,3);G.globalAlpha=1}},
 mikoshi(v){const b=(mt*5|0)%2*2;evP({top:'#3f7fd8',bot:'#fff',hat:'hachiR'},v.x-.55,v.y,1);evP({top:'#3f7fd8',bot:'#fff',hat:'hachiW',hs:'tail'},v.x+.55,v.y,1);const[x,y]=P(v.x,v.y),X=x|0,Y=(y|0)-22-b;R4(OUT,X-20,Y,40,3);R4('#c9794a',X-19,Y+1,38,1);R4(OUT,X-9,Y-13,18,13);R4('#e0353c',X-8,Y-12,16,12);R4('#ffd23f',X-6,Y-9,4,8);R4('#ffd23f',X+2,Y-9,4,8);R4(OUT,X-13,Y-18,26,6);R4('#2b2b3f',X-12,Y-17,24,4);R4('#ffd23f',X-12,Y-13,24,1);R4(OUT,X-8,Y-21,16,4);R4('#3a3a52',X-7,Y-20,14,3);R4('#ffd23f',X-2,Y-26,4,6);R4('#ffd23f',X-4,Y-24,8,2)},
 shishi(v){const[x,y]=P(v.x,v.y),t=mt*6|0,h=v.path.length?t%2:(mt*2|0)%2;G.save();G.translate(x|0,(y|0));G.scale(v.dir,1);
  [-14,-9,1,6].forEach((q,i)=>{const u=v.path.length&&(t+i)%2;R4('#fff',q,-7-u,4,5);R4(OUT,q,-2-u,5,2)});
  R4(OUT,-19,-25-h,28,19);R4('#2f9a5a',-18,-24-h,26,17);for(let i=0;i<6;i++){const a=-16+i*4,b=-21+(i%2)*7-h;R4('#fff',a,b,3,1);R4('#fff',a,b,1,3);R4('#fff',a+2,b+2,1,1)}
  const o=(mt*3|0)%3?3:0,Y=-h-(v.here?Math.round(Math.sin(mt*2)*2):0);R4('#fff',3,-36+Y,5,14);R4('#fff',6,-39+Y,13,4);
  R4(OUT,5,-35+Y,20,14);R4('#e0353c',6,-34+Y,18,12);R4('#f5716a',7,-33+Y,14,1);R4('#ffd23f',9,-32+Y,5,2);R4('#ffd23f',17,-32+Y,5,2);
  R4('#fff',9,-30+Y,5,5);R4('#fff',17,-30+Y,5,5);R4(OUT,11,-29+Y,3,3);R4(OUT,18,-29+Y,3,3);R4('#fff',11,-29+Y,1,1);R4('#fff',18,-29+Y,1,1);R4('#ff9db5',8,-25+Y,2,2);R4('#ff9db5',21,-25+Y,2,2);R4('#ffd23f',14,-26+Y,4,2);
  R4('#fff',8,-22+Y,15,2);R4('#8f2433',8,-20+Y,15,o);R4(OUT,6,-20+Y+o,18,5);R4('#e0353c',7,-20+Y+o,16,4);R4('#fff',9,-20+Y+o,13,1);G.restore()},
 koi(v){[['#2b3a67','#5a6fae'],['#e5484d','#ff9d94'],['#3fa35c','#8fd694']].forEach(([a,b],i)=>{const[x,y]=P(v.x,v.y),X=(x|0)+(i-1)*9*v.dir,Y=(y|0)-52+i*13;for(let j=0;j<34;j++){const w=Math.round(Math.sin(mt*5-j*.28+i)*(j/14)),h=j<3?7:j>29?5+(j-29)*2:9,q=X+v.dir*(16-j),yy=Y+w-(h>>1);R4(OUT,q,yy-1,1,h+2);if(j<33)R4(j<8?'#fff':j%6<2?b:a,q,yy,1,h)}R4('#fff',X+v.dir*10-2,Y-3,4,4);R4(OUT,X+v.dir*11-1,Y-2,2,2)})},
 ball(v){const[x,y]=P(v.x,v.y),r=15,X=x|0,Y=(y|0)-r,t=v.path.length?mt*4:Math.sin(mt*1.5)*.5;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(r*r-j*j));R4(OUT,X-w,Y+j,w*2+1,1);if(w>1&&Math.abs(j)<r)for(let i=-w+1;i<w;i++){const a=Math.atan2(j,i)+t*v.dir;R4(Math.floor(a/(Math.PI/3)+12)%2?'#e0353c':'#fff',X+i,Y+j,1,1)}}R4('rgba(255,255,255,.55)',X-7,Y-9,5,2)},
 frog(v){const c=pix(evRows('.gg...gg./gwKg.gwKg/ggggggggg/gpgggggpg/gwKKKKKwg/ggwwwwwgg/.gg...gg.'));for(let i=0;i<4;i++){const q=v.trail[i*7]||[v.x-(i*.55),v.y+(i%2)*.35],p=v.path.length?q:[v.x+(i-1.5)*.7,v.y+(i-1.5)*-.35],[x,y]=P(p[0],p[1]),h=Math.abs(Math.sin(mt*4+i*.8))*9;disc(G,p[0],p[1],.24,'#46234439');G.drawImage(c,x-c.width/2|0,y-c.height-h|0)}},
 ghost(v){const c=pix(evRows('...wwwww.../..wwwwwww../.wwwwwwwww./.wwKwwwKww./.wwKwwwKww./wwpwwwwwpww/wwwwKKKwwww/.wwwwKwwww./.wwwwwwwww./.wwwwwwwww./.ww.www.ww./..w..w..w..'));for(let i=0;i<3;i++){const a=mt*.9+i*2.1,p=P(v.x+Math.cos(a)*1.1,v.y+Math.sin(a)*.7,14+Math.sin(mt*2+i)*4);G.globalAlpha=.9;G.drawImage(c,p[0]-c.width/2|0,p[1]-c.height|0);G.globalAlpha=1}},
 chou(v){for(let i=0;i<7;i++){const a=mt*(.7+i*.07)+i*.9,p=P(v.x+Math.cos(a)*1.7,v.y+Math.sin(a*1.3)*1,20+Math.sin(mt*2+i*2)*10+i*2),c=pix((mt*6+i|0)%2?ART.chou:ART.chou2);G.drawImage(c,p[0]-c.width/2|0,p[1]-c.height|0)}}
};
function evLayer(L){if(!evv||!day.ev)return;const v=evv,air=['koi','ghost','chou'].includes(day.ev.v);L.push([v.x+v.y+(air?6:0),()=>{if(!air&&day.ev.v!='frog')disc(G,v.x,v.y,.6,'#46234439');EVD[day.ev.v](v);const[x,y]=P(v.x,v.y);hits.push({x:x-20,y:y-(day.ev.v=='koi'?62:40),w:40,h:air?52:40,ev:true})}])}
// 部屋の中に舞うもの、投げるもの
function evAir(ph){if(!day.ev||ph!='play')return;const m=day.m;
 if(m==4||m==7||m==12)[[.5,.6,7,6],[.5,7.6,7,6],[8.6,7.6,9,6]].forEach(([X,Y,W,H1],r)=>{for(let i=0;i<(m==4?34:22);i++){const u=(mt*(m==12?.1:.07)+hash(i,r+1,31))%1,p=P(X+hash(i,r+1,32)*W,Y+hash(i,r+1,33)*H1,46*(1-u));const x=p[0]+Math.sin(mt*1.4+i)*4|0,y=p[1]|0;G.globalAlpha=u>.9?(1-u)*10:1;if(m==4)R4(i%3?'#ffb3cb':'#fff',x,y,2,1+((mt*3+i|0)%2));else if(m==12)R4('#fff',x,y,2,2);else{const k=(mt*2+i|0)%3;R4('#ffe066',x,y-1,1,3);R4('#ffe066',x-1,y,3,1);if(!k)R4('#fff',x,y,1,1)}G.globalAlpha=1}});
 const toss=(k,tx,ty,tz,col,rate)=>{const u=(mt*rate+k.id*.37)%1;if(u>.62)return;const q=u/.62,a=P(k.x,k.y,18),b=P(tx,ty,tz);for(let i=0;i<(m==2?2:1);i++){const x=a[0]+(b[0]-a[0])*q+(i-1)*(m==2?4:0),y=a[1]+(b[1]-a[1])*q-Math.sin(q*Math.PI)*16-(i%2)*3;const z=m==2?2:4;if(m==2)R4('#8a5a3c',x|0,(y|0)+2,2,1);else R4(OUT,x-1|0,y-1|0,z+2,z+2);R4(col,x|0,y|0,z,z)}};
 for(const k of kids){if(k.st!='in'||k.path.length||k.item||k.ph!='play'||k.cry)continue;
  if(m==2&&evv?.here==k.room)toss(k,evv.x,evv.y,12,'#ffe28a',.5);
  if(m==9){const[a,b]=DESK[k.room];toss(k,a+.5,b+.5,20,k.id%2?'#e0353c':'#fff',.55)}}}
// ---- 外の森の動物：ふだんは5匹、行事の日は12匹。押すと5円 ----
const MORIYEN=5,moriMax=()=>day.ev?12:5;
const MORIK={1:['usagi','risu','kitsune'],2:['tanuki','risu','kitsune','araiguma'],3:['usagi','risu','harinezu','kiji'],4:['usagi','risu','kiji','tanuki'],5:['risu','kaeru','kame','usagi'],6:['kaeru','kame','risu','usagi'],7:['kaeru','risu','tanuki','harinezu'],8:['kaeru','kame','risu','araiguma'],9:['risu','usagi','kaeru','kitsune'],10:['risu','kuroneko','kitsune','araiguma'],11:['risu','tanuki','harinezu'],12:['tonakai','risu','usagi','kitsune']};
// 雨と雪の日に会える仲間と、はれの日に季節の動物へまざる仲間
const MORIW={rain:['kaeru','katatsumuri','kasakaeru','karugamo','kame'],snow:['okojo','enaga','shika','usagi','kitsune'],sunny:['hitsuji','anaguma','shika']};
// 顔ぶれの予定：日付だけで決まる（保存しない）。同じ動物が何日もいて、ふだんは1日に1〜2匹だけ入れかわる。
// 季節の動物は6日前から少しずつまざる。雨や雪は、合う仲間が1匹ずつ来て、やんだ後も少し残る。e は [何分に, どの席が, だれに] かわるか
const moriPl=new Map();let moriPn=14610,moriNo=0;const moriSt=MORIK[1].concat('shika','anaguma').map(k=>({k,t:0})),moriSeen={};
function moriPlan(N){for(;moriPn<=N;moriPn++){const n=moriPn;if(closed(n*DAY))continue;
  const w=wxDay(n*DAY),A=w.am!='sunny'&&MORIW[w.am],B=w.pm!='sunny'&&MORIW[w.pm],K=[...MORIW.sunny,...MORIK[D((n+6)*DAY).getUTCMonth()+1]],S=moriSt,e=[];
  const has=k=>S.some(q=>q.k==k),old=f=>[0,1,2,3,4].filter(i=>f(S[i].k)).sort((a,b)=>S[a].t-S[b].t),put=(i,k)=>{S[i]={k,t:++moriNo};moriSeen[k]=moriNo},swap=(m,i,k)=>{e.push([m+(hash(n,e.length,83)*8|0),i,k]);put(i,k)};
  const next=()=>K.filter(k=>!has(k)).sort((a,b)=>(moriSeen[a]||0)-(moriSeen[b]||0))[0],miss=W=>W.filter(k=>!has(k)).sort((a,b)=>K.includes(a)-K.includes(b));
  // 苦手な1匹は雨やどりをして、いちばん最後に帰る
  const wet=(W,t,last)=>{const L=old(k=>!W.includes(k));miss(W).forEach((k,j,M)=>swap(j>1&&j==M.length-1?last:t+45*j,L[j],k))},dry=(t,g)=>old(k=>!K.includes(k)&&(MORIW.rain.includes(k)||MORIW.snow.includes(k))).slice(0,2).forEach((i,j)=>swap(t+g*j,i,next()));
  if(w.typhoon){const L=old(k=>!A.includes(k));miss(A).forEach((k,j)=>put(L[j],k))}
  const s=S.map(q=>q.k);
  if(w.typhoon);else if(A){wet(A,500,B?930:690);if(!B)dry(810,60)}else if(B)wet(B,665,930);else{dry(510,150);if(!e.length)for(let j=0;j<2;j++){const o=old(k=>!K.includes(k));if(!j||o.length>1)swap(500+j*270+(hash(n,82)*240|0),o.length?o[0]:old(()=>true)[0],next())}}
  moriPl.set(n,{s,e})}return moriPl.get(N)||{s:[],e:[]}}
// いまいるはずの動物。行事の日は、朝から7匹ふえる
function moriWant(m){const p=moriPlan(day.n);let k=[...p.s];for(const[t,i,q]of p.e)if(m>=t)k[i]=q;if(tyOn())k=k.map((q,i)=>m<TYCALM+2+i*18?null:q);
 if(day.ev){const w=day.w.am,K=[...new Set([...MORIW[w],...MORIK[day.m]])].map((_,i,a)=>a[(i+day.n)%a.length]),L=[...K.filter(q=>!p.s.includes(q)),...K,...K];k.push(...L.slice(0,moriMax()-5))}return k}
const MTREE=[...TREES,...FTREES].map(t=>P(t[0],t[1]));
// 木の葉のうしろと、木の影に体が重なる所には行かない
const moriOK=(x,y)=>((x<-3.6&&x>-11&&y>-5&&y<20)||(y<-3.6&&y>-7.5&&x>-5&&x<17)||(y>16.5&&y<23&&x>-6&&x<16.5))&&moriFree(x,y);
const moriFree=(x,y)=>{const[a,b]=P(x,y);return!MTREE.some(p=>{const u=Math.abs(p[0]-a),v=b-p[1];return u<30&&v>-56&&v<=-14||u<39&&v>-14&&v<34})};
let mori=[],moriDay=-1,moriM=0;const moriN=realN,moriKey=i=>moriN()+':mori:'+i,moriGot=()=>(save.caught||[]).filter(k=>k.startsWith(moriN()+':mori:')).length;
const moriV=k=>k=='katatsumuri'?.14:k=='kame'?.35:k=='karugamo'?.8:1.5;
// 今の画面の外にいるか
const moriOff=(x,y)=>{const[a,b]=P(x,y),X=a+view.ox,Y=b+view.oy;return X<-26||X>LO.width+26||Y<-8||Y>LO.height+44};
// 遠出の時は、木の前は通ってよい。葉のうしろだけよける
const moriPass=(x,y)=>{const[a,b]=P(x,y);return!MTREE.some(p=>Math.abs(p[0]-a)<30&&b-p[1]>-58&&b-p[1]<5)};
// 道路と反対の草地のはしまでの道。av に近い向きはさける（出ていく子と入ってくる子が、ならばないように）
const MORIEDGE=[];for(let v=-300;v<=560;v+=40)MORIEDGE.push([(v/8-43)/2,(v/8+43)/2]);for(let u=-650;u<=600;u+=50)MORIEDGE.push([(u/16-40)/2,(-40-u/16)/2]);
function moriWay(s,av){const D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),clear=(p,q)=>{const n=Math.ceil(D(p,q)/.15);for(let i=1;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,y=p[1]+(q[1]-p[1])*i/n;if(!(x<-3.6||(y<-3.6||y>16.5)&&x<17)||!moriPass(x,y))return false}return true};
 const F=MORIEDGE.filter(f=>!av||D(f,av)>18).map(f=>[f,rnd(1,1.5)]),far=p=>F.map(([f,r])=>[D(p,f)*r,f]).sort((a,b)=>a[0]-b[0]).find(f=>clear(p,f[1])),f=far(s);if(f)return[f[1]];
 // まっすぐ行けない時は、まわり道をさがす
 const T=[{p:s,d:0}];let best=null;for(let i=0,c=0;i<400&&c<8;i++){const o=T[Math.random()*T.length|0],q=[o.p[0]+rnd(-7,7),o.p[1]+rnd(-7,7)];if(!clear(o.p,q))continue;const t={p:q,o,d:o.d+D(o.p,q)},g=far(q);T.push(t);if(g){c++;if(!best||t.d+g[0]<best.d)best={d:t.d+g[0],t,e:g[1]}}}
 if(!best)return[];const L=[best.e];for(let t=best.t;t.o;t=t.o)L.unshift(t.p);return L}
const moriSafe=()=>{for(let y=16.6;y<23;y+=.3)for(let x=-5;x<16;x+=.3)if(moriOK(x,y))return[x,y];return[-7,7]};
function moriSpot(x,y,far){for(let n=0;n<80;n++){const a=x==null?-11+Math.random()*28:x+rnd(-far,far),b=x==null?-7.5+Math.random()*28.5:y+rnd(-far,far);if(!moriOK(a,b))continue;if(x!=null&&!Array.from({length:39},(_,i)=>(i+1)/40).every(u=>moriOK(x+(a-x)*u,y+(b-y)*u)))continue;return[a,b]}return x==null?moriSafe():[x,y]}
// 押された時に逃げる向き。道のりが全部外の草地で、園からいちばん遠ざかる方を選ぶ。無ければその場で跳ねる
function moriRun(a){let best=[0,0],far=-1;for(let i=0;i<16;i++){const t=i*Math.PI/8,u=Math.cos(t)*2,v=Math.sin(t)*2;let ok=true;for(let q=.03;q<=1.36;q+=.03)if(!moriOK(a.x+u*q,a.y+v*q)){ok=false;break}if(!ok)continue;const X=a.x+u*1.3,Y=a.y+v*1.3,D=Math.hypot(X-Math.max(-.4,Math.min(18.6,X)),Y-Math.max(-.4,Math.min(14.7,Y)));if(D>far){far=D;best=[u,v]}}return best}
// 跳んだ姿が園の建物に重ならない高さ
function moriTop(a){const h=BSZ[a.k][1];for(let z=4;z<=46;z+=2){const q=(z+h)/16;if(a.x-q>-.4&&a.x-q<18.6&&a.y-q>-.4&&a.y-q<14.7)return Math.max(8,z-2)}return 46}
const moriHome=i=>{let p;for(let n=0;n<300;n++){p=n<80&&i<(day.ev?4:2)?[rnd(-3,15),rnd(16.6,22.5)]:moriSpot();if(moriOK(...p)&&!mori.some(o=>Math.hypot((o.goal||[o.x])[0]-p[0],(o.goal||[0,o.y])[1]-p[1])<2.2)&&moriWay(p).length)break}return p},moriPal=i=>!!save.caught?.includes(moriKey(i));
const moriNew=(i,k,p)=>({i,k,x:p[0],y:p[1],to:null,wait:rnd(0,4),dir:1,z:0,out:0,al:1,pal:moriPal(i)});
// 時刻を飛ばした時と、夜の画面が暗い間：その時刻の顔ぶれに すぐする。同じ動物はその場に残る
function moriJump(m){moriDay=day.n;const o=mori.filter(a=>!a.bye&&!a.path&&!(a.wt>0));mori=[];moriWant(m).forEach((k,i)=>{if(!k)return;const a=o.find(a=>a.i==i&&a.k==k);if(a){a.pal=moriPal(i);mori.push(a)}else mori.push(moriNew(i,k,moriHome(i)))})}
// 画面の外から歩いてくる。ぜんぶ見えている時だけ、草地のはしで ふわっと出る
function moriCome(a){const h=moriHome(a.i),w=moriWay(h,a.av),L=[h];a.goal=h;let far=moriV(a.k)*(a.k=='katatsumuri'?60:36),p=h;for(const q of w){const l=Math.hypot(q[0]-p[0],q[1]-p[1]);let u=0;for(;u<l&&far>0&&!moriOff(p[0]+(q[0]-p[0])*u/l,p[1]+(q[1]-p[1])*u/l);u+=.25)far-=.25;const e=u<l;if(e||q==w[w.length-1]){p=[p[0]+(q[0]-p[0])*Math.min(1,u/l),p[1]+(q[1]-p[1])*Math.min(1,u/l)];break}p=q;L.unshift(q)}
 a.x=p[0];a.y=p[1];a.path=L;a.fz=22;a.al=moriOff(...p)?1:0}
function moriTick(d){const m=tod(T),dm=m-moriM,ng=m>=1080||m<360;moriM=m;if(moriDay!=day.n||dm<0||dm>7.5)moriJump(m);
 moriWant(m).forEach((k,i)=>{const a=mori.find(a=>a.i==i&&!a.bye);if(a?a.k==k:!k)return;let av=null;if(a){a.bye=true;if(!(a.wt>0)){a.path=moriWay([a.x,a.y]);a.lt=a.fz=0;a.goal=null;if(!a.out)a.to=null;av=a.path[a.path.length-1]}}if(k)mori.push({...moriNew(i,k,[-60,-60]),wt:a?rnd(5,9):.1,av})});
 mori=mori.filter(a=>!(a.bye&&(a.wt>0||a.al<=0||!a.out&&moriOff(a.x,a.y))));
 for(const a of mori){if(a.wt>0){if((a.wt-=d)<=0)moriCome(a);continue}
  const q=a.path,far=q?.length?Math.hypot(q[0][0]-a.x,q[0][1]-a.y):0,fade=a.bye&&!a.out&&((a.lt+=d)>45||q.length<2&&far<moriV(a.k)*3);a.al=fade?a.al-d/3:Math.min(1,a.al+d/2);
  if(a.out){a.out+=d;const u=a.out/1.3;a.z=['kaeru','kasakaeru','enaga'].includes(a.k)?Math.sin(Math.min(1,u)*Math.PI)*(a.top||8):a.k=='usagi'?Math.abs(Math.sin(u*9.5))*12:['tanuki','harinezu','katatsumuri'].includes(a.k)?0:Math.abs(Math.sin(u*9))*7;if(['harinezu','usagi','kitsune','okojo','shika'].includes(a.k)){const e=Math.min(d,Math.max(0,1.3-a.out+d));a.x+=a.run[0]*e;a.y+=a.run[1]*e}if(a.out>=1.3){a.out=0;a.z=0;a.love=mt+2.5;if(a.home){a.to=a.home;a.home=null}}continue}
  if(!a.to&&q)if(q.length)a.to=q[0];else if(!a.bye)a.path=a.goal=null;
  if(!a.to){a.z=0;if(!a.bye&&(a.wait-=ng?d*.4:d)<0)a.to=moriStroll(a);continue}
  const dx=a.to[0]-a.x,dy=a.to[1]-a.y,l=Math.hypot(dx,dy),v=moriV(a.k)*(q?(a.k=='katatsumuri'||a.k=='kame'?1.8:1):ng?.6:1)*d;if(Math.abs(dx-dy)>.05)a.dir=dx-dy>0?1:-1;a.z=['kame','katatsumuri'].includes(a.k)?0:Math.abs(Math.sin(mt*8+a.i))*(['usagi','kaeru','kasakaeru','risu','enaga'].includes(a.k)?q&&a.k!='risu'?7:4:1.5);if(q&&(a.k=='enaga'||a.k=='kiji'))a.z+=Math.min(22,Math.hypot(a.to[0]-a.x,a.to[1]-a.y)*9,a.fz=(a.fz||0)+d*14);if(l<=v){a.x=a.to[0];a.y=a.to[1];if(q&&a.to==q[0])q.shift();a.to=null;a.wait=rnd(.6,4)}else{a.x+=dx/l*v;a.y+=dy/l*v}}}
// 雨や雪が苦手な子は、木のそばへ行って じっとしている
function moriStroll(a){const w=wxNow();if(w=='sunny'||MORIW[w].includes(a.k))return moriSpot(a.x,a.y,3.2);const t=p=>{const[x,y]=P(...p);return Math.min(...MTREE.map(q=>Math.hypot(q[0]-x,q[1]-y)))};let b=[a.x,a.y];for(let i=0;i<6;i++){const p=moriSpot(a.x,a.y,3.2);if(t(p)<t(b)-3)b=p}return b}
function moriLayer(L){if(moriDay!=day.n)return;for(const a of mori)if(!(a.wt>0)&&a.al>0)L.push([a.x+a.y,()=>{const al=a.al,c=beast(a.k=='katatsumuri'&&a.out>.15&&a.out<1.1?'kara':a.k,(a.to||a.out)&&!still?1+(mt*(a.k=='katatsumuri'||a.k=='kame'?2:7)+a.i|0)%2:0,!still&&(mt+a.i*1.3)%4<.15?1:0),w=c.width,h=c.height,[x,y]=P(a.x,a.y);const u=a.out/1.3;if(a.out&&a.k=='tanuki'&&u>.22&&u<.88){for(let i=0;i<7;i++){const q=(u-.22)/.78,t=i*.9;G.globalAlpha=Math.max(0,1-q*1.6);R4('#fff',x+Math.cos(t)*(4+q*14)-3,y-8+Math.sin(t)*(3+q*8)-3,6,6)}G.globalAlpha=1;const l=pix(['..gg.','.gGgg'.replace('G','d'),'ggdgg','.gdg.','..n..']);G.drawImage(l,x-4+Math.sin(u*14)*5|0,y-18+u*14|0);G.globalAlpha=1;return}
 G.globalAlpha=al;disc(G,a.x,a.y,.42,'#46234439');G.save();G.translate(x|0,(y-a.z|0)-h);G.scale(-a.dir,1);if(a.out&&a.k=='harinezu'){G.translate(0,h/2);G.rotate(-Math.round(u*16)*Math.PI/4);G.translate(0,-h/2)}G.drawImage(c,-(w>>1),0,w,h);G.restore();if(a.out&&a.k=='risu'){const n=pix(['.n.','nnn','ttt','.t.']),q=Math.min(1,u*2);G.drawImage(n,x+a.dir*(6+q*8)|0,y-6-Math.sin(q*Math.PI)*14|0)}if(!a.out){const top=y-a.z-h|0;if(!a.pal){const q=Math.round(Math.sin(mt*3+a.i));R4(OUT,x-3,top-9+q,6,6);R4('#ffd23f',x-2,top-8+q,4,4);R4('#fff3b0',x-2,top-8+q,1,2)}else if(a.love>mt||(mt+a.i*5)%23<2.2)G.drawImage(pix(ART.heart),x-3|0,top-9-Math.sin(mt*4)|0)}G.globalAlpha=1;if(!a.out&&al>.2)hits.push({x:x-w/2-7,y:y-(a.path?a.z:0)-h-9,w:w+14,h:h+15,mori:a})}])}
function moriCatch(a){if(a.out)return;const first=!a.pal;a.out=.001;a.home=[a.x,a.y];a.run=moriRun(a);a.top=moriTop(a);{const t=a.run[0]-a.run[1];if(Math.abs(t)>.1)a.dir=t>0?1:-1}a.to=null;for(const o of mori)if(o.i==a.i)o.pal=true;didAdd('m:'+a.k);snd(first?'coin':'hop');if(first){caughtAdd(moriKey(a.i));wallet().coins+=MORIYEN;keep();sparkles.push({at:performance.now(),pos:P(a.x,a.y,8),day:day.n});uiKey=''}const n=moriGot(),M=moriMax(),say={katatsumuri:'かたつむりが からに かくれた！',kasakaeru:'かさカエルが けろけろ びよーん！',karugamo:'カルガモが ぐわっ ぐわっ！',anaguma:'アナグマが のっしのっし！',okojo:'オコジョが するするっ！',shika:'しかが ぴょーん！',enaga:'シマエナガが ちゅりり！',hitsuji:'ひつじが めぇ〜！',kaeru:'カエルが びよーん！',risu:'リスが どんぐりを くれた！',tanuki:'たぬきが 葉っぱに ばけた！',harinezu:'ハリネズミが ころころころ！',usagi:'うさぎが ぴょんぴょん！',kitsune:'きつねが こーん！',tonakai:'トナカイが しゃんしゃん！',kame:'カメが ぺこり',araiguma:'アライグマが えへへ',kuroneko:'くろねこが にゃーん',kiji:'キジが ケーン！'}[a.k];toast(first?`${say}　＋${MORIYEN}円　${n<M?`なかよし ${n}/${M}匹`:'みんなと なかよしになった！'}`:say)}

// ---- 押すと反応する物：木・ピアノ・タイムカード・ボールプール ----
const tapT={piano:0,clock:0,pool:0,deco:0,sand:0},treeT=new Map();let leaves=[];
const pianoBusy=()=>phase(tod(T))=='meet'||sens.some(s=>s.st=='in'&&s.pose=='piano')||kids.some(k=>k.st=='in'&&k.sp&&k.sp[4].startsWith('ピアノ'));
const poolBusy=()=>kids.some(k=>k.st=='in'&&k.pose=='pool'&&k.x<8);
const inBuild=(x,y)=>{let r=false;for(let i=0,j=BUILD.length-1;i<BUILD.length;j=i++){const[a,b]=BUILD[i],[c,d]=BUILD[j];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const treeB=t=>{const p=P(t[0],t[1]),X=p[0]|0,Y=p[1]|0;return{X,Y,b:(t[2]||1)*(.9+hash(X,Y)*.23)}};
function leafCol(){const S=seasonOf(day.m);return wxNow()=='snow'?['#fff','#e2effb']:S=='spring'?(day.m==5?['#5fae58','#a3dd8a']:['#ff9dbb','#ffd0df','#fff']):S=='summer'?['#2f8a4e','#5cc06a','#a5e07a']:S=='autumn'?(day.m==9?['#5fae4e','#b5d45a','#f0c040']:['#d8482e','#f0803a','#ffc23c']):['#2f7a5a','#57a17e','#8cc79a']}
// 何もかぶっていない所だけ反応するように、いちばん先（＝いちばん下）に当たり判定を置く
function tapHits(){for(const t of [...TREES,YTREE,...FTREES]){const{X,Y,b}=treeB(t);hits.push({x:X-22*b,y:Y-46*b,w:44*b,h:46*b,tree:t})}
 const A=(x,y,w,h,tap)=>hits.push({x,y,w,h,tap});A(27,116,46,40,'piano');A(-4,58,72,44,'pool');A(93,88,50,34,'sand');A(-51,122,34,50,'deco');const c=P(15.96,9.66,20);A(c[0]-10,c[1]-10,20,21,'clock')}
function tapDo(h){
 if(h.tree){if((treeT.get(h.tree)||0)>mt+.7)return;treeT.set(h.tree,mt+1.3);snd('tree');const{X,Y,b}=treeB(h.tree),C=leafCol(),front=FTREES.includes(h.tree);for(let i=0;i<14;i++)leaves.push({x:X+rnd(-20,20)*b,y:Y-rnd(18,38)*b,g:Y+rnd(-3,9),t:-rnd(0,.5),v:rnd(17,30),s:rnd(0,6),c:C[i%C.length],front});leaves=leaves.slice(-140);return}
 if(h.tap=='piano'?pianoBusy():h.tap=='pool'?poolBusy():false)return;if(h.tap=='sand')return sandDo();if(h.tap=='deco'){if(tapT.deco>mt+1.2)return;decoDo()}snd(h.tap);tapT[h.tap]=mt+{piano:1.8,clock:1.2,pool:1.2,deco:2.4}[h.tap]}
// 木だけを、根元は動かさず上ほど大きく揺らす。背景は動かさない
function treeDraw(t){if(tyOn()&&!still)return tyTree(t);const c=TSPR.get(t),{X,Y}=treeB(t),r=(treeT.get(t)||0)-mt;if(!c)return;if(r<=0||still){G.drawImage(c,X-40,Y-66);return}for(let i=0;i<72;i++){const up=Math.max(0,66-i)/56,o=Math.round(3*Math.sin((1.3-r)*17)*r/1.3*up**.8);G.drawImage(c,0,i,80,1,X-40+o,Y-66+i,80,1)}}
function outBuild(f){G.save();G.beginPath();G.rect(-BOX,-BOY,BGW,BGH);BUILD.forEach((p,i)=>i?G.lineTo(...p):G.moveTo(...p));G.closePath();G.clip('evenodd');f();G.restore()}
function swayBack(){if(tyOn())return tySway();if(still)return;const B=[...TREES.filter(t=>!roadTree(t)),YTREE];for(const t of B)if(treeT.get(t)>mt){const{X,Y}=treeB(t);outBuild(()=>{G.beginPath();G.rect(X-40,Y-66,80,72);G.clip();G.drawImage(BARE,X-40+BOX,Y-66+BOY,80,72,X-40,Y-66,80,72);for(const o of B){const q=treeB(o);if(Math.abs(q.X-X)<84&&Math.abs(q.Y-Y)<76)treeDraw(o)}})}}
function drawFront(){if(still||!tyOn()&&!FTREES.some(t=>treeT.get(t)>mt)){G.drawImage(frontTrees,-380,90);return}G.drawImage(FBARE,-380,90);FTREES.forEach(treeDraw)}
function leafTick(d){for(const l of leaves){l.t+=d;if(l.t>0&&l.y<l.g)l.y=Math.min(l.g,l.y+l.v*d);else if(l.t>0)l.e=(l.e||0)+d}leaves=leaves.filter(l=>!(l.e>1.6))}
function drawLeaves(){const go=f=>{for(const l of leaves)if(l.front==f&&l.t>0){const down=l.y>=l.g,x=l.x+(still?0:Math.sin(Math.min(l.t,(l.t-(l.e||0)))*3+l.s)*4);G.globalAlpha=l.e>1?Math.max(0,1-(l.e-1)/.6):1;const w=!down&&Math.sin(l.t*6+l.s)>0?2:3;R4(l.c,x,l.y,w,down?2:5-w)}G.globalAlpha=1};if(leaves.some(l=>!l.front))outBuild(()=>go(false));go(true)}
function furnDraw(f){if(f.tap=='deco'&&tapT.deco>mt){decoDraw(f,tapT.deco-mt);return}const r=f.tap?tapT[f.tap]-mt:0;let c=f.c,x=0,y=0;if(r>0&&!still){if(f.tap=='piano'){x=Math.round(Math.sin(mt*26)*Math.min(1,r));y=-(Math.sin(mt*13)>.2&&r>.4?1:0)}else if(f.tap=='pool')c=f.frames[Math.min(11,(1.2-r)*10|0)]}
 G.drawImage(c,f.sx+x,f.sy+y);if(r>0&&f.tap=='clock'&&(still||(r*5|0)%2)){wallX(G,15.965,9.5,9.83,20,25,'#b8ffd0');wallX(G,15.965,9.55,9.68,21,24,'#35c46a')}}
function pianoNotes(){const r=tapT.piano-mt;if(r<=0)return;const e=1.8-r;for(let i=0;i<5;i++){const u=(e-i*.16)/1.1;if(u<0||u>1)continue;const p=P(9.9+i*.38,7.6,22+u*26);G.globalAlpha=Math.min(1,(1-u)*2);G.drawImage(pix(ART.note),p[0]+Math.sin(u*6+i)*4|0,p[1]|0)}G.globalAlpha=1}

// ---- お庭の砂場：触るたびに砂山が育って、3回目でお城。4回目でくずれる ----
let sandN=0,sandDay=-1;const sandC=cvs(60,50);
const puff=(x,y,g,n,C,w=10,v=[14,26])=>{for(let i=0;i<n;i++)leaves.push({x:x+rnd(-w,w),y:y-rnd(0,8),g:g+rnd(-2,4),t:-rnd(0,.35),v:rnd(...v),s:rnd(0,6),c:C[i%C.length],front:true});leaves=leaves.slice(-140)};
function sandDo(){if(tapT.sand>mt+.15)return;if(sandDay!=day.n){sandDay=day.n;sandN=0}sandN=(sandN+1)%4;snd(['crumble','sand','sand','castle'][sandN]);tapT.sand=mt+.5;const sn=wxNow()=='snow',[x,y]=P(10.1,2.8,2);puff(x,y-(sandN?6:14),y+5,sandN?7:18,sn?['#fff','#dfeaf4']:['#f7dc98','#e3bd74','#fbeec0'],sandN?9:13,[20,40]);
 toast(sn?['雪の お城が くずれちゃった','雪を ぺたぺた','雪の 山が 大きくなった','雪の お城が できた！'][sandN]:['ざざーっ　お城が くずれちゃった','砂を ぺたぺた','砂の 山が 大きくなった','砂の お城が できた！'][sandN]);
 if(sandN==3){sparkles.push({at:performance.now(),pos:P(10.1,2.8,14),day:day.n});for(const k of kids)if(k.st=='in'&&inYard(k)&&!k.cry){k.laugh=mt+3;sayFx(k,Math.random()<.5?'heart':'note',2)}}}
function sandDraw(){if(sandDay!=day.n||!sandN)return;const sn=wxNow()=='snow',g=sandC.getContext('2d'),[a,b,c,e]=sn?['#ffffff','#e6eff8','#c3d3e4','#8fa5bd']:['#fbe6a8','#f0cb80','#d3a558','#8f6636'];g.clearRect(0,0,60,50);
 const R=(q,x,y,w,h)=>{g.fillStyle=q;g.fillRect(x,y,w,h)},hill=(w,h)=>{for(let i=0;i<h;i++){const u=Math.round(w*Math.sqrt(1-(i/h)**2)/2);R(b,30-u,44-i,u*2,1);R(a,30-u,44-i,Math.ceil(u*.7),1);R(c,30+Math.floor(u*.45),44-i,Math.ceil(u*.55),1)}};
 const tower=(x,y,w,h)=>{R(b,x,y-h,w,h);R(a,x,y-h,Math.ceil(w*.35),h);R(c,x+w-Math.ceil(w*.3),y-h,Math.ceil(w*.3),h);for(let i=0;i<w;i+=3)R(i<w*.4?a:i>w*.65?c:b,x+i,y-h-2,2,2)};
 if(sandN==1)hill(20,8);else if(sandN==2){hill(28,11);tower(25,36,10,8)}else{hill(36,8);tower(15,42,9,14);tower(36,42,9,14);tower(23,42,14,21);R(e,28,36,4,7);R(e,29,35,2,1);R(e,18,33,2,3);R(e,40,33,2,3);R(e,27,26,2,3);R(e,32,26,2,3);R('#6d4a34',30,11,1,9);R('#e5484d',31,11,6,2);R('#e5484d',31,13,4,2)}
 const o=cvs(60,50),q=o.getContext('2d'),t=cvs(60,50),z=t.getContext('2d');z.drawImage(sandC,0,0);z.globalCompositeOperation='source-in';z.fillStyle=e;z.fillRect(0,0,60,50);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])q.drawImage(t,x,y);q.drawImage(sandC,0,0);
 const[x,y]=P(10.1,2.8,2),r=tapT.sand-mt,k=r>0&&!still?1+Math.sin((.5-r)*18)*.22*r*2:1,h=Math.round(45*k);G.drawImage(o,0,0,60,45,(x|0)-30,(y|0)+4-h,60,h)}
// ---- 月の飾り：毎月ちがう動き ----
const DX=9.27,DY=11.37;
function decoDo(){const m=day.m,[x,y]=P(DX,DY),C={1:['#fff','#ffb066'],2:['#e9c98a','#c99c5a'],3:['#ffb9cf','#ff8fb0','#fff'],4:['#ffb9cf','#ffd9e6','#fff'],5:['#8fd0f5','#fff'],6:['#8fd0f5','#c4ecff'],7:['#ffd23f','#fff3b0','#8fd0f5'],8:['#ffd23f','#ffb52e'],9:['#fff6c8','#ffe58a'],10:['#ff9a3c','#8f6fd6'],11:['#d8482e','#f0803a','#ffc23c'],12:['#fff','#ffe58a']}[m];
 puff(x,y-(m==5||m==7||m==12?32:20),y+5,14,C,m==12?9:11);
 toast({1:'かがみもちが ぷるるん',2:'おにさん こわくないよ、にこっ',3:'ひなだんごが ふわふわ',4:'さくらが ひらひら',5:'こいのぼりが すいすーい',6:'あじさいから しずくが ぽろぽろ',7:'たんざくが さらさら',8:'ひまわりが ゆーらゆら',9:'まんまるお月さまが でてきた',10:'かぼちゃが ぴかっ！',11:'もみじが はらはら',12:'ツリーが きらきら'}[m].replace('ひなだんご','ひなかざり'))}
function decoDraw(f,r){const m=day.m,e=2.4-r,A=Math.min(1,r),c=f.c,[bx,by]=P(DX,DY),x=f.sx,y=f.sy;
 if(m==9){const u=Math.min(1,e*1.6)*Math.min(1,r*2),X=bx+3|0,Y=by-14-u*24|0;G.globalAlpha=u;for(let i=-9;i<=9;i++){const w=Math.round(Math.sqrt(81-i*i));R4('#ffe58a',X-w,Y+i,w*2+1,1);if(w>2)R4('#fff6c8',X-w+1,Y+i,w+1,1)}G.globalAlpha=1}
 if(still)G.drawImage(c,x,y);else if([4,5,6,7,8,11,12].includes(m)){const base=by-y,amp=m==5?0:m==12?1.6:3;for(let i=0;i<c.height;i++){const up=Math.max(0,base-i)/Math.max(20,base);let o=Math.sin(e*13)*amp*up*A;G.drawImage(c,0,i,c.width,1,x+Math.round(o),y+i,c.width,1)}
  if(m==5)['#2b3a67','#e5484d','#4a9ad6'].forEach((q,n)=>{const p=P(9.3,11.3,34-n*8);R4('#ffe9a8',p[0]+1,p[1]-1,15,1);for(let i=0;i<16;i++){const o=Math.round(Math.sin(e*12-i*.55+n)*1.8*(i/15));R4(i>12&&i%2?mix(q,1.3):q,p[0]+i+1,p[1]+o,1,5);if(i>0&&i<4)R4('#fff',p[0]+i+1,p[1]+1+o,1,3);if(i==2)R4(OUT,p[0]+i+1,p[1]+2+o,1,1)}})}
 else{const k=1+Math.sin(e*16)*.13*A,h=Math.round(c.height*k),j=m==2||m==10?Math.round(Math.sin(e*30)*A):0;G.drawImage(c,x+j,y+c.height-h,c.width,h)}
 if(m==12){for(let i=0;i<9;i++){const p=P(DX,DY,8+i*3.2),X=(p[0]|0)+((i*5)%9)-5+(i>5?1:0),Y=p[1]|0;if((e*6+i|0)%2){R4(['#ff8f8f','#fff3a0','#c4ecff'][i%3],X-1,Y,4,2);R4(['#ff8f8f','#fff3a0','#c4ecff'][i%3],X,Y-1,2,4);R4('#fff',X,Y,2,2)}}const p=P(DX,DY,37),q=(e*5|0)%2;R4('#fff6c8',p[0]-3-q,p[1],7+q*2,2);R4('#fff6c8',p[0],p[1]-3-q,1,8+q*2)}
 if(m==10&&(e*5|0)%3){const p=P(9.55,11.35,8);R4('#ffe04a',p[0]-4,p[1],2,2);R4('#ffe04a',p[0]+1,p[1]-2,2,2);R4('#ffe04a',p[0]-4,p[1]+4,6,2)}}
// ---- 置き場のベビーカー：1台ずつ、押すと開いて、少したつと閉じる ----
const strT=new Map();function strDo(k){if(strT.get(k.id)>mt)return;strT.set(k.id,mt+2.8)}
const strU=k=>{const r=(strT.get(k.id)||0)-mt;if(r<=0)return 0;return Math.round(Math.min(1,(2.8-r)/.4,r/.4)*4)/4};

// ---- オーボールの動き：投げる→はずむ→れんが追いかけて、持って遊ぶ→ころがして、また追いかける ----
function aimDraw(){const[a,b]=aimAt,ok=a>0&&b>0&&a<18&&b<14&&!(a>8.2&&b<7);disc(G,a,b,.55+Math.sin(mt*6)*.05,ok?'#ffd23fcc':'#e5484d88');disc(G,a,b,.32,'#ffffffaa')}
function oballTick(d){if(aimFollow>0&&mt>aimFollow){follow=true;aimFollow=0;uiKey=''}
 const i=items.find(i=>i.art=='oball');if(!i)return;const k=kids[0],e=mt-i.at;
 if(i.at!=null&&e<1.9){if(e<.9){const u=e/.9;i.fly=true;i.x=i.x0+(1-u)*4.5;i.y=i.y0+(1-u)*4.5;i.z=Math.sin(u*Math.PI)*46;i.r+=d*22}
  else{if(i.fly){i.fly=false;puff(...P(i.x0,i.y0),P(i.x0,i.y0)[1]+3,5,['#fff','#ffe9a8'],6);if(k.st=='in')sayFx(k,'bang',1.4)}const u=(e-.9),v=Math.min(1,u),w=1-(1-v)**2;i.x=i.x0+(i.x1-i.x0)*w;i.y=i.y0+(i.y1-i.y0)*w;i.z=u<.45?Math.sin(u/.45*Math.PI)*13:u<.75?Math.sin((u-.45)/.3*Math.PI)*6:u<.95?Math.sin((u-.75)/.2*Math.PI)*2:0;i.r+=d*(1-v)*20}return}
 if(i.at!=null){i.at=null;i.x=i.x1;i.y=i.y1;i.z=0}
 if(i.roll){const u=Math.min(1,(mt-i.roll.t)/1.3),w=1-(1-u)**2;i.x=i.roll.x0+(i.roll.x1-i.roll.x0)*w;i.y=i.roll.y0+(i.roll.y1-i.roll.y0)*w;i.z=u<.3?Math.sin(u/.3*Math.PI)*5:0;i.r+=d*(1-u)*20;if(u>=1)i.roll=null}
 if(k.item!==i||k.path.length||k.pose!='sit')return;
 if(!i.met){i.met=true;i.t=mt+rnd(42,55);k.until=i.t;i.hold=rnd(5,8);i.u=0}
 if((i.u+=d)<i.hold||i.t-mt<8)return;i.u=0;i.hold=rnd(5,8);
 const room=roomOf(cell(k.x),cell(k.y));for(let n=0;n<40;n++){const a=rnd(0,6.283),l=rnd(1.4,2.6),x=k.x+Math.cos(a)*l,y=k.y+Math.sin(a)*l;let ok=true;for(let q=1;q<=8&&ok;q++){const p=k.x+(x-k.x)*q/8,r=k.y+(y-k.y)*q/8;ok=free(cell(p),cell(r))&&roomOf(cell(p),cell(r))==room&&!inPool(p,r)}if(!ok||crowd(x,y,[k])||y>13)continue;
  i.roll={x0:k.x+.2,y0:k.y+.2,x1:x,y1:y,t:mt};i.x=k.x+.2;i.y=k.y+.2;const s=l>.6?(l-.6)/l:0;k.txt='ころがした オーボールを おいかけてる';go(k,k.x+(x-k.x)*s,k.y+(y-k.y)*s,()=>{k.pose='sit';k.txt=i.txt;sayFx(k,Math.random()<.5?'heart':'note')});break}}
function oballDraw(i){const[x,y]=P(i.x,i.y);if(i.fly){disc(G,i.x0,i.y0,.5,'#ffd23f66');disc(G,i.x0,i.y0,.28,'#46234455')}else disc(G,i.x,i.y,.3,'#46234439');G.drawImage(oballArt(i.r),x-6|0,(y-i.z|0)-11)}

// ---- おひるねの夢：寝ている子を押すと、雲の中に夢が見える。れんの夢は、その日にしたことで変わる ----
// save.did＝その日にしたこと（g:差し入れ m:外の動物 r:図鑑）。日が変わったら作りなおす
function didAdd(k){const o=save.did&&save.did.n===day.n&&Array.isArray(save.did.a)?save.did.a:[];if(o[o.length-1]===k)return;let a=[...o.filter(x=>x!==k),k];const tk=a.filter(x=>String(x).startsWith('t:'));if(tk.length>2)a=a.filter(x=>x!==tk[0]);save.did={n:day.n,a:a.slice(-6)};keep()}
const MORIN={katatsumuri:'かたつむり',kasakaeru:'かさカエル',karugamo:'カルガモ',anaguma:'アナグマ',okojo:'オコジョ',shika:'しか',enaga:'シマエナガ',hitsuji:'ひつじ',kaeru:'カエル',risu:'リス',tanuki:'たぬき',harinezu:'ハリネズミ',usagi:'うさぎ',kitsune:'きつね',tonakai:'トナカイ',kame:'カメ',araiguma:'アライグマ',kuroneko:'くろねこ',kiji:'キジ'};
const STAR=['...y...','...y...','.yyyyy.','yyyyyyy','.yyyyy.','.yy.yy.','.y...y.'];
// 夢の場面：ride＝大きな物に乗る　rain＝空からふってくる　fly＝空を飛ぶ　run＝おいかけっこ　parade＝みんなで行進
const GDREAM={oball:['ride','大きな オーボールで ぽーんぽーん'],awa:['fly','しゃぼん玉と いっしょに ふわふわ'],fusen:['fly','ふうせんと いっしょに 空の上'],kuma:['ride','大きな くまさんの かたぐるま'],ehon:['ride','えほんの じゅうたんで ひとっとび'],tsumiki:['ride','つみきの お山の てっぺん'],rappa:['parade','ラッパの パレード'],taiko:['parade','たいこの パレード'],garagara:['parade','ガラガラの パレード'],densha:['ride','でんしゃの 屋根で しゅっぱつ しんこう'],kuruma:['ride','くるまで どこまでも ドライブ'],ahiru:['ride','大きな あひるの ふねで ぷかぷか'],mokuba:['ride','もくばに のって おうじさま'],kart:['ride','足けりの車で せかい一周'],cake:['ride','ケーキの お山の てっぺん']};
const EVDREAM={1:['parade','tako','たこが いっぱいの お正月'],2:['run','oni','鬼さんと なかよし'],3:['rain','ichigo','ひなまつりの ごちそう'],4:['fly','chou','ちょうちょと お花見'],5:['fly','tako','こいのぼりみたいに すいすい'],6:['run','kaeru','カエルさんと 大行進'],7:['fly','*','天の川を おさんぽ'],8:['parade','taiko','夏まつりで わっしょい'],9:['ride','ball','大玉に のって ごろごろ'],10:['run','obake','おばけと おいかけっこ'],11:['ride','yakiimo','やきいもやさんの 車で しゅっぱつ'],12:['run','santa','サンタさんの おてつだい']};
const KDREAM=[['rain','ichigo','いちごの 雨が ふってくる'],['ride','ahiru','あひるの ふねで ぷかぷか'],['fly','*','お星さまと かくれんぼ'],['ride','densha','うんてんしゅさんに なった'],['rain','onigiri','おにぎりが ころころ'],['run','risu','リスさんと かけっこ'],['parade','note','みんなで おんがくたい'],['ride','kuma','くまさんの せなかで おさんぽ'],['fly','fusen','ふうせんで 空の たび'],['run','neko','ねこさんと おにごっこ'],['ride','cake','ケーキの お山に のぼった'],['rain','ringo','りんごが いっぱい']];
function dreamsOf(k){if(!k.ren)return[0,1,2].map(i=>KDREAM[(k.id*5+day.n*7+i*5)%KDREAM.length]);const out=[];
 for(const s of save.did&&save.did.n===day.n&&Array.isArray(save.did.a)?[...save.did.a].reverse():[]){const[t,a]=String(s).split(':');
  if(t=='g'){const q=GIFT.find(q=>q[0]==a);if(q)out.push(GDREAM[a]?[GDREAM[a][0],a,GDREAM[a][1]]:['rain',a,`空から ${q[1]}が いっぱい`])}
  else if(t=='t'){const q=TAKA.find(q=>q[0]==a);if(q)out.push(['rain',q[0],`ひろった ${q[1]}が いっぱい`])}
  else if(t=='m'&&MORIN[a])out.push(['run',a,`${MORIN[a]}さんと おいかけっこ`]);
  else if(t=='r'){const r=RARE.find(r=>r[0]==a);if(r&&ART[a])out.push(['parade',a,`きょう会った「${r[1]}」が いっぱい`])}}
 const g=day.ev&&EVDREAM[day.m];if(g)out.push(g);if(day.walk)out.push(['fly','suzume','おさんぽで見た とりさんと ぱたぱた']);if(wxNow()=='snow')out.push(['ride','yuki','ゆきだるまの かたぐるま']);
 out.push(['rain','milk','ミルクの 雨が ざーざー'],['fly','heart','だいすきが いっぱい ふわふわ']);return out}
let dream=null;const dreamT=()=>performance.now()/1000,dreamN={};
function dreamOpen(k){const key=day.n+':'+k.id,L=dreamsOf(k),n=dreamN[key]||0,q=L[n%L.length];dreamN[key]=n+1;snd('dream');dream={k,q,at:dreamT()};
 toast(`${k.ren?'れんくん':{A:'ひよこ組',B:'りす組',C:'うさぎ組'}[k.room]+'の子'}の夢\n${q[2]}`)}
const dreamHit=(x,y)=>!!dream?.box&&x>dream.box[0]&&x<dream.box[0]+DW&&y>dream.box[1]&&y<dream.box[1]+DH;
const DW=108,DH=74;let dreamC=null;
function dreamCloud(){if(dreamC)return dreamC;const mk=()=>{const c=document.createElement('canvas');c.width=DW;c.height=DH;return c},fill=mk(),line=mk(),work=mk(),f=fill.getContext('2d'),l=line.getContext('2d');
 const B=[[20,40,17],[34,23,19],[56,20,18],[76,24,18],[89,41,16],[74,53,17],[52,56,16],[31,54,17]],inn=(x,y)=>x>=0&&y>=0&&x<DW&&y<DH&&((x>24&&x<86&&y>16&&y<60)||B.some(b=>Math.hypot(x-b[0],y-b[1])<=b[2])),near=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r+1&&!inn(x+i,y+j))return true;return false};
 for(let y=0;y<DH;y++)for(let x=0;x<DW;x++)if(inn(x,y)){f.fillStyle='#fff';f.fillRect(x,y,1,1);if(near(x,y,1)){l.fillStyle='#26304f';l.fillRect(x,y,1,1)}else if(near(x,y,3)){l.fillStyle='#fff';l.fillRect(x,y,1,1)}}
 return dreamC={fill,line,work}}
function dreamArt(g,a,x,y,s=1,dir=1,r=0){const c=a=='oball'?oballArt(r):pix(a=='*'?STAR:ART[a]);g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*s,s);g.drawImage(c,-(c.width>>1),-c.height);g.restore();return c}
function dreamKid(g,k,x,y,pose,f,dir=1){const o={...k.o,pose,f:f|0,mood:'happy',back:0,blink:0};delete o.hat;delete o.act;delete o.umb;if(k.ren)o.eye=4;const c=human(o);g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir,1);g.drawImage(c,-20,-50);g.restore()}
function dreamScene(g,k,q,t){const[kind,a]=q,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const sky={ride:['#ffd9e6','#ffe9d2','#c9ecb4'],rain:['#cfe6ff','#e3f0ff','#ffe6a8'],fly:['#2c3570','#46509a','#6a6fbd'],run:['#bfe8f7','#dcf3f5','#a9dd8d'],parade:['#fff0b8','#ffe3c4','#f5b9c8']}[kind];
 R(sky[0],0,0,DW,30);R(sky[1],0,30,DW,28);if(kind=='fly')R(sky[2],0,58,DW,20);else R(sky[2],0,60,DW,20);
 if(kind=='fly'){for(let i=0;i<14;i++)if((t*2+i*.7)%3>.6)R(i%3?'#fff':'#ffe27a',(i*37+200-t*9*(1+i%3))%DW<0?0:((i*37+2000-t*9*(1+i%3))%DW),4+i*17%62,1+(i%4==0),1+(i%4==0));for(let i=0;i<3;i++){const x=((i*46+3000-t*16)%138)-15;R('#8f94d6',x,62+i%2*3,22,4);R('#8f94d6',x+5,59+i%2*3,11,4)}
  for(let i=0;i<4;i++){const u=t*.8+i*1.57;dreamArt(g,a=='suzume'?((t*7+i|0)%2?'fnA':'fnB'):a=='chou'?((t*6+i|0)%2?'chou':'chou2'):a,54+Math.cos(u)*36,38+Math.sin(u)*19+6,1,Math.sin(u)>0?-1:1)}dreamKid(g,k,54+Math.sin(t*1.1)*3,55+Math.sin(t*2.2)*4,k.ren?'sit':'cheer',0);return}
 if(kind=='ride'){for(let i=0;i<4;i++){const x=((i*38+4000-t*20)%152)-20;R('#fff',x,13+i%2*10,15,4);R('#fff',x+4,10+i%2*10,7,4)}for(let i=0;i<6;i++)R('#9fd487',((i*23+4000-t*34)%138)-10,64+i%3*2,5,2);
  const c=a=='oball'?oballArt(0):pix(ART[a]),s=Math.max(1,Math.min(3,Math.floor(Math.min(46/c.width,29/c.height)))),b=['oball','ball'].includes(a)?Math.abs(Math.sin(t*3.2))*7:Math.abs(Math.sin(t*4))*2,h=c.height*s;dreamKid(g,k,54,66-b-h+7,'sit',0);dreamArt(g,a,54,66-b,s,1,t*14);return}
 if(kind=='rain'){for(let i=0;i<9;i++){const u=(t*.42+i*.37)%1,x=8+(i*41%92);dreamArt(g,a,x+Math.sin(u*6+i)*2,u*(DH+14),1,i%2?1:-1)}for(let i=0;i<5;i++)dreamArt(g,a,16+i*19,69+i%2*2);dreamKid(g,k,54,66-Math.abs(Math.sin(t*4))*3,k.ren?'sit':'cheer',0);return}
 for(let i=0;i<3;i++){const x=((i*50+4000-t*22)%150)-20;R(kind=='run'?'#7fc06a':'#f08c5a',x,51,3,9);R(kind=='run'?'#8fd07a':'#ffd23f',x-5,42,13,11)}
 const c=a=='*'?pix(STAR):pix(ART[a]),big=c.height<17&&c.width<22?2:1;
 if(kind=='run'){const w=Math.sin(t*.7)*7;dreamArt(g,a,76+w,66-Math.abs(Math.sin(t*6))*6,big,1);dreamKid(g,k,33+w*.6,67,k.ren?'crawl':'walk',t*7);return}
 for(let i=0;i<5;i++)if(i!=2){const x=54+(i-2)*(i<2?23:23);dreamArt(g,a,x,(i%2?66:60)-Math.abs(Math.sin(t*4+i))*5,big>1&&c.width>10?1:big,i%2?1:-1)}dreamKid(g,k,54,67-Math.abs(Math.sin(t*4))*3,k.ren?'sit':'cheer',0)}
function dreamLayer(W,HH,ox,oy){const t=dreamT(),t1=still?1.2:t,rk=kids[0];
 // 押せる目じるし：れんの頭のよこに小さな雲
 if(!dream&&!neo&&rk&&rk.st=='in'&&rk.pose=='sleep'&&renPos){const x=renPos[0]-32,y=renPos[1]+2+Math.round(Math.sin(t1*1.6)*1.5);for(const[c,e]of[['#26304f',1],['#fff',0]]){R4(c,x-e,y+3-e,17+e*2,6+e*2);R4(c,x+3-e,y-e,7+e*2,4+e*2);R4(c,x+9-e,y+1-e,5+e*2,4+e*2)}R4('#26304f',x+19,y+8,2,2);for(let i=0;i<3;i++)if(still||(t*1.5|0)%4>i)R4('#8f6fd6',x+4+i*4,y+4,2,2)}
 if(!dream)return;const k=dream.k,e=t-dream.at;if(e>8||!kids.includes(k)||k.st!='in'||k.pose!='sleep'){dream=null;return}
 const b=seat(k,beds),[hx,hy]=P(b[0]+.55,b[1]+.42,4),C=dreamCloud(),g=C.work.getContext('2d'),top=(small()?64:58)*(devicePixelRatio||1)/S;
 let x=Math.round(Math.max(4-ox,Math.min(W-ox-DW-4,hx-DW/2+14))),y=Math.round(Math.max(top-oy,hy-DH-34));dream.box=[x,y];
 g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;g.clearRect(0,0,DW,DH);g.drawImage(C.fill,0,0);g.globalCompositeOperation='source-atop';dreamScene(g,k,dream.q,t1);g.globalCompositeOperation='source-over';g.drawImage(C.line,0,0);
 const z=still?1:e<.25?.35+e*2.6:e>7.75?Math.max(.05,(8-e)*4):1,cx0=x+DW/2,cy0=y+DH;
 for(const[u,r]of[[.25,2],[.62,3]]){const px=Math.round(hx+(cx0-hx)*u+3),py=Math.round(hy-9+(cy0-hy+9)*u);R4('#26304f',px-r-1,py-r,r*2+2,r*2);R4('#26304f',px-r,py-r-1,r*2,r*2+2);R4('#fff',px-r,py-r,r*2,r*2)}
 G.drawImage(C.work,Math.round(cx0-DW*z/2),Math.round(cy0-DH*z),Math.round(DW*z),Math.round(DH*z))}

// ---- おさんぽの宝物ひろい：道や公園に落ちている物を押すと、れんがひろう。りす組の本だなの上にならぶ ----
// save.taka＝{n:日, s:その日にひろった番号, inv:{名前:数}, last:[新しくひろった順]}。並びの順は変えない
const TAKA=[['tk_sakura','さくらの花びら','春',5,'.pp.pp./ppwpwpp/pppwppp/.ppwpp./..ppp../...p...'],['tk_tanpopo','たんぽぽ','春',5,'.yyyy./yyoyyy/yyyoyy/.yyyy./..d.../.dd.../..d...'],['tk_tsukushi','つくし','春',5,'.tt./tnnt/tnnt/.tt./.tt./.nn./.tt./.tt.'],['tk_yotsuba','よつばの クローバー','春',1,'.gg.gg./ggdgdgg/.gdgdg./..gdg../.gdgdg./ggdgdgg/.gg.gg.'],
 ['tk_semi','セミの ぬけがら','夏',5,'..tt../.tnnt./tnttnt/.tnnt./.tttt./..tt..'],['tk_happa','大きな 葉っぱ','夏',5,'.....gg/...gggg/..ggdgg/.ggdgg./ggdgg../gdgg.../d......'],['tk_himawari','ひまわりの たね','夏',5,'..K../.KwK./.KwK./KwKwK/KwKwK/.KKK.'],['tk_kai','きれいな 貝がら','夏',1,'..ppp../.pwpwp./pwpwpwp/pwpwpwp/.ppppp./..ttt..'],
 ['tk_donguri','どんぐり','秋',5,'...n.../..nnn../.nnnnn./.ttttt./.tottt./..ttt../...t...'],['tk_momiji','もみじ','秋',5,'...r.../.r.r.r./.rrrrr./rrrorrr/.rrrrr./..r.r../...n...'],['tk_icho','いちょう','秋',5,'.yy.yy./yyyyyyy/yyyoyyy/.yyoyy./..yoy../...y.../...y...'],['tk_matsu','まつぼっくり','秋',1,'..nn../.ntnn./ntnntn/nnntnn/ntnntn/.nntn./..nn..'],
 ['tk_nanten','赤い 木の実','冬',5,'...dd../..d..../.rr.rr./rwrrwrr/.rrrrr./..rwr../...r...'],['tk_tsubaki','つばきの 花','冬',5,'.rrrrr./rrrrrrr/rryyyrr/rryyyrr/rrrrrrr/.rrdrr.'],['tk_eda','まっすぐな 枝','冬',5,'......n/.....nn/....nn./.n.nn../..nn.../.nn..../nn.....'],['tk_koori','はっぱの かたちの 氷','冬',1,'...s.../..sws../.swsss./swsssws/.sssws./..sws../...s...'],
 ['tk_ishi','つるつるの 石','いつも',4,'..eee../.elleee/ellleee/eeeeeee/.eeeee.'],['tk_hane','とりの はね','いつも',4,'.....ww/...wwsw/..wwsww/.wwsww./.wsww../.s...../s......'],['tk_bi','ビー玉','いつも',1,'..sss../.swwbs./swwbbss/ssbbsss/.sbsss./..sss..'],['tk_hoshi','星の かたちの 石','いつも',1,'...y.../...y.../.yyyyy./yyywyyy/.yyyyy./.yy.yy./.y...y.']];
for(const q of TAKA)ART[q[0]]=q[4].split('/');
const takaS=()=>{const o=save.taka&&typeof save.taka=='object'?save.taka:{};return{n:o.n,s:Array.isArray(o.s)?o.s:[],inv:o.inv&&typeof o.inv=='object'?o.inv:{},last:Array.isArray(o.last)?o.last.filter(a=>TAKA.some(q=>q[0]==a)):[]}};
const takaNum=a=>Math.max(0,+takaS().inv[a]||0),takaSum=()=>TAKA.reduce((n,q)=>n+takaNum(q[0]),0);
let takaFly=null,takaPos=null;
// 2分ごとに1つ、4回に3回は何か落ちている。1日10分のときは、画面が開いている間を6つに分けて、そのうち3〜6回（1回 約8秒）。めずらしい物は出にくい
function takaNow(m){if(!wkWin())return null;const i=game?Math.min(5,Math.floor(walkU(m)*6)):Math.floor((m-day.walk)/2);if(game?!pickN(6,3+(hash(day.n,9,61)*4|0),day.n*19+2).includes(i):hash(day.n,i,61)>.75)return null;const t=takaS();if(t.n===day.n&&t.s.includes(i))return null;
 const S1={spring:'春',summer:'夏',autumn:'秋',winter:'冬'}[seasonOf(day.m)],L=TAKA.filter(q=>q[2]==S1||q[2]=='いつも');let r=hash(day.n,i,62)*L.reduce((n,q)=>n+q[3],0);for(const q of L)if((r-=q[3])<0)return{i,q};return{i,q:L[0]}}
function takaWalk(g,sc,park,m,ren){takaPos=null;const now=performance.now(),k=takaNow(m);
 if(k){const h=hash(day.n,k.i,63),x=park?36+h*228:mod(h*360-sc,360)-30,y=park?139:126,c=pix(ART[k.q[0]]),b=still?0:Math.round(Math.abs(Math.sin(mt*3))*2);g.fillStyle='rgba(40,30,60,.28)';g.fillRect(Math.round(x)-8,y-1,16,2);g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x)-c.width,y-c.height*2-b,c.width*2,c.height*2);
  for(let j=0;j<3;j++){const a=mt*1.8+j*2.1,p=Math.round(x+Math.cos(a)*15),q=Math.round(y-10+Math.sin(a)*11);g.fillStyle='#fff';g.fillRect(p-1,q,3,1);g.fillRect(p,q-1,1,3);g.fillStyle='#ffd23f';g.fillRect(p,q,1,1)}
  takaPos={x,y:y-9,k}}
 if(takaFly&&ren){const u=(now-takaFly.at)/900;if(u>=1.9)takaFly=null;else{const v=Math.min(1,u),e=1-(1-v)**2,c=pix(ART[takaFly.a]),x=takaFly.x+(ren[0]-takaFly.x)*e,y=takaFly.y+(ren[1]+8-takaFly.y)*e-Math.sin(v*Math.PI)*26-(u>1?6:0);g.imageSmoothingEnabled=false;g.drawImage(c,Math.round(x)-c.width,Math.round(y)-c.height,c.width*2,c.height*2);
  if(u>=1){const t=pix(ART.heart);g.drawImage(t,Math.round(ren[0])+13,Math.round(ren[1]-14-(u-1)*10))}}}}
const WVEL=document.getElementById('wv');WVEL.style.cursor='pointer';WVEL.style.touchAction='manipulation';WVEL.addEventListener('pointerup',e=>{const r=WVEL.getBoundingClientRect(),x=(e.clientX-r.left)*300/r.width,y=(e.clientY-r.top)*140/r.height,p=takaPos;if(!p||Math.abs(x-p.x)>22||Math.abs(y-p.y)>24)return;
 const m=tod(T),k=takaNow(m);if(!k||k.i!=p.k.i)return;const t=takaS(),a=k.q[0],first=!takaNum(a);if(t.n!==day.n){t.n=day.n;t.s=[]}t.s=[...t.s,k.i];t.inv={...t.inv,[a]:takaNum(a)+1};t.last=[a,...t.last.filter(q=>q!=a)].slice(0,6);save.taka=t;keep();didAdd('t:'+a);snd(first?'found':'coin');
 takaFly={a,x:p.x,y:p.y,at:performance.now()};uiKey='';toast(first?`はじめての 宝物！\n${k.q[1]}を ひろった`:`${k.q[1]}を ひろった\n（${t.inv[a]}こめ）`)});
// りす組の本だなの上。新しくひろった6種類
function takaShelf(L){const l=takaS().last;L.push([7.95,()=>{l.slice(0,6).forEach((a,i)=>{const c=pix(ART[a]),p=P(.44,8.42+i*.44,18);G.drawImage(c,p[0]-(c.width>>1)|0,p[1]-c.height+2|0)});const p=P(.4,8.3,20),q=P(.4,10.8,20);if(l.length)hits.push({x:q[0]-6,y:p[1]-12,w:p[0]-q[0]+12,h:q[1]-p[1]+16,taka:1})}])}
function takaSay(){const l=takaS().last;toast(`おさんぽの 宝物\n${l.slice(0,3).map(a=>TAKA.find(q=>q[0]==a)[1]).join('、')}${l.length>3?' など':''}`)}
function takaPanel(B){const n=TAKA.filter(q=>takaNum(q[0])).length;B.append(el('h2',{textContent:`おさんぽの宝物 ${n}/${TAKA.length}`}),el('p',{className:'mu',style:'margin:0 0 8px',textContent:'おさんぽの画面で、落ちている物を押すと ひろえる。季節で変わる。ひろった物は、りす組の本だなの上にならぶ。'}));
 const g=el('div',{className:'g g4'});TAKA.forEach(q=>{const c=takaNum(q[0]);g.append(el('button',{id:'k-'+q[0],className:c?'':'un',onclick:()=>{$('thint').textContent=c?`${q[1]}　${c}こ`:`ヒント：${q[2]=='いつも'?'いつでも':q[2]+'の おさんぽで'}${q[3]==1?'、ごくたまに':''}`}},icon(q[0],3),c?q[1]:'？'))});B.append(g,el('p',{id:'thint',role:'status',style:'min-height:24px;margin:8px 0 0',textContent:'「？」を押すとヒントが出る。'}))}

// ---- れんの寝相：おひるね中に、ときどき布団からころがっていく。先生が布団にもどす ----
const NEO={first:11,every:32,wait:3,step:.55,see:2.1}; // はじめ(分)・間(分)・道の終わりで見つからない時に待つ(分)・1回にころがる長さ(マス)・先生の目にとまる近さ(マス)
// 道は2つ。どちらも棚の前→トンネルの前→プールのよこ→先生のいすの方。10分以上ころがってから先生の目にとまる
const NEOWAY=[[[1.15,2.5],[1.2,1.42],[3.4,1.42],[4.3,1.45],[4.7,2.35],[7,2.35],[4.7,2.35],[4.7,4.15],[3.2,4.18]],[[1.15,2.5],[1.2,1.42],[3.4,1.42],[4.3,1.45],[4.7,2.35],[4.7,3.1],[4.7,2.35],[7,2.35],[4.7,2.35],[4.7,4.15],[3.2,4.18]]];
let neo=null;
// 1日10分のときは、3日に2日くらい、1回だけ。約3分ころがる
const neoStarts=()=>game?(hash(day.n,0,72)<.67?[day.nap+Math.max(0,kids[0].napOff)+8]:[]):[0,1,2].map(i=>day.nap+Math.max(0,kids[0].napOff)+NEO.first+i*NEO.every+hash(day.n,i,71)*8).filter(t=>t<day.napEnd-18);
function neoReset(){neo=null;neoDone='';bedBlk=null;neoBox.hidden=true;neoBox.style.display='none';for(const s of sens)if(s.tuck){s.tuck=0;s.busy=0;s.ph=null;s.until=0}}
const neoAt=(W,l)=>{for(let i=1;i<W.length;i++){const[a,b]=W[i-1],[c,e]=W[i],n=Math.hypot(c-a,e-b);if(l<=n||i==W.length-1){const u=Math.min(1,l/n);return[a+(c-a)*u,b+(e-b)*u]}l-=n}};
const neoLen=W=>W.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-W[i][0],p[1]-W[i][1]),0);
// 寝ている子の布団とボールプールをよけて歩く（おひるね中は机が無いので、そこは通れる）
function neoGo(s,x,y,then){const old=[];const put=(i,j,v)=>{const q=j*36+i;old.push([q,BLK[q]]);BLK[q]=v};for(let i=4;i<8;i++)for(let j=6;j<9;j++)put(i,j,0);
 for(let j=0;j<14;j++)for(let i=0;i<16;i++){const a=i/2+.25,b=j/2+.25;if(inPool(a,b)||BEDA.some(q=>a>q[0]-.05&&a<q[0]+1.15&&b>q[1]-.05&&b<q[1]+1.9))put(i,j,1)}
 go(s,x,y,then);for(const[q,v]of old.reverse())BLK[q]=v}
function neoCall(see){const k=kids[0],s=see||sens.filter(s=>s.st=='in'&&!s.busy).sort((a,b)=>Math.hypot(a.x-k.x,a.y-k.y)-Math.hypot(b.x-k.x,b.y-k.y))[0];if(!s)return false;
 neoClose();neo.st='notice';neo.s=s;neo.at=mt;neo.back=[s.x,s.y];s.busy=1;s.tuck=1;s.pose2=0;s.txt='あっ、れんくん！';return true}
function neoCome(){const k=kids[0],s=neo.s,[X,Y,D]=k.x<4.5&&k.y<2?[Math.max(1.75,k.x-.8),1.25,1]:k.x>5.4?[k.x-.8,2.35,1]:k.y<2.8?[k.x+.8,2.35,-1]:k.x>4.6&&k.y<3.7?[4.7,4.15,-1]:[k.x-.8,4.2,1];neo.low=k.y>2.8;neo.st='call';s.txt='あらあら、れんくん！';
 neoGo(s,X,Y,()=>{s.dir=D;s.pose='hold';s.txt='よいしょ、おふとんに もどろうね';if(neo){neo.st='lift';neo.at=mt}})}
function neoTick(d,ph,m0){const k=kids[0],m=game?mt/12:m0;if(ph!='nap'||k.st!='in'||k.pose!='sleep'){if(neo)neoReset();return}
 if(!neo){if(sens.some(s=>s.tuck))return;const t=neoStarts().find(t=>m0>=t&&m0<t+(game?25:1.5)&&neoDone!=day.n+':'+Math.round(t*10));if(t==null)return;neoDone=day.n+':'+Math.round(t*10);const way=(neoStarts().indexOf(t)+day.n)%2;if(dream?.k===k)dream=null;neo={st:'roll',way,t0:m,next:m,l:0,l0:0,at:mt-9,turn:0};k.txt='ねぞうが すごくて、ころころ…'}
 const b=seat(k,beds),W=NEOWAY[neo.way],LEN=neoLen(W);
 if(neo.st=='roll'){if(m>=neo.next&&neo.l<LEN){neo.l0=neo.l;neo.l=Math.min(LEN,neo.l+NEO.step);neo.at=mt;neo.turn++;neo.next=m+.4+Math.random()*.3}
  const u=Math.min(1,(mt-neo.at)/1.2),w=u*u*(3-2*u);[k.x,k.y]=neoAt(W,neo.l0+(neo.l-neo.l0)*w);if(neo.l>=LEN)neo.end??=m;
  // 先生のすぐ近くまで来たら、先生が「！」と気づく
  if(u>=1&&neo.l>1){const s=sens.find(s=>s.st=='in'&&!s.busy&&!s.path.length&&Math.hypot(s.x-k.x,s.y-k.y)<=NEO.see);if(s){neoCall(s);return}}
  if(u>=1&&neo.end!=null&&m-neo.end>=NEO.wait)neoCall();return}
 const s=neo.s;if(neo.st=='notice'){if(mt-neo.at>1.5)neoCome();return}
 if(neo.st=='lift'&&mt-neo.at>1){neo.st='carry';s.tuck=2;neoGo(s,neo.low?1.9:2.15,neo.low?4.15:1.2,()=>{s.dir=-1;s.pose='hold';if(neo){neo.st='lay';neo.at=mt}})}
 if(neo.st=='carry'||neo.st=='lay'){k.x=s.x;k.y=s.y}
 if(neo.st=='lay'&&mt-neo.at>.9){const back=neo.back;neo=null;k.x=b[0]+.55;k.y=b[1]+1;k.txt='すやすやおひるね中';snd('tuck');sayFx(k,'heart',2);s.tuck=1;s.txt='おやすみ、れんくん';s.pose='stand';neoGo(s,back[0],back[1],()=>{s.tuck=0;s.busy=0;s.ph=null;s.until=0})}}
let neoDone='';
function neoLayer(L){if(neo?.st=='notice'){const s=neo.s;L.push([58,()=>{const[x,y]=P(s.x,s.y),c=pix(ART.bang),e=mt-neo.at,z=still?0:e<.3?Math.round(Math.sin(e/.3*Math.PI)*7):0;G.drawImage(c,x-c.width|0,y-35-c.height*2-z|0,c.width*2,c.height*2)}])}
 if(!neo||['carry','lay'].includes(neo.st))return;const k=kids[0];L.push([k.x+k.y+.2,()=>{const[sx,sy]=P(k.x,k.y),u=Math.min(1,(mt-neo.at)/1.2),mv=neo.st=='roll'&&u<1,q=(neo.turn+3+(mv?Math.floor(u*4)-3:0))%4,o={...k.o,mood:'sleep',f:0,blink:0};delete o.hat;delete o.act;delete o.umb;
  // 4つの寝相を順番に：0あおむけ（ばんざい）1横むき（右）2うつぶせ 3横むき（左）
  const c=human({...o,pose:['cheer','sit','stand','sit'][q],back:q==2?1:0}),dir=q==1?1:-1,hop=mv?Math.round(Math.sin(u*Math.PI)*3):0;
  disc(G,k.x,k.y,.55,'#46234433');G.save();G.translate(Math.round(sx),Math.round(sy-5-hop));G.rotate(dir*Math.PI/2);G.drawImage(c,-20,-36);G.restore();
  if(!mv&&(mt*.4)%3<1.8){const z=pix(ART.zzz);G.drawImage(z,sx+9|0,sy-24-((mt*3|0)%4)|0)}
  if(neo.st=='roll'&&(still||(mt*1.4|0)%3)){const z=pix(ART.bang);G.drawImage(z,sx-22|0,sy-24|0)}
  hits.push({x:sx-20,y:sy-26,w:40,h:34,a:k});renPos=[sx,sy-17]}])}
const neoBtn=(t,f)=>{const b=document.createElement('button');b.className='bt';b.textContent=t;b.style.cssText='min-height:46px;min-width:84px;padding:0 14px;font-size:16px';b.onclick=f;return b};
const neoBox=document.createElement('div');neoBox.id='neo';neoBox.hidden=true;neoBox.setAttribute('role','dialog');neoBox.setAttribute('aria-label','先生に知らせる？');neoBox.style.cssText='position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:5;display:none;background:#fff;border:2px solid #26304f;padding:12px 16px;text-align:center;width:max-content;max-width:92vw;font-size:16px;line-height:1.5';
{const p=document.createElement('div');p.style.cssText='white-space:pre-line;margin-bottom:10px';p.textContent='れんくんが おふとんから 出ちゃった！\n先生に 知らせる？';const r=document.createElement('div');r.style.cssText='display:flex;gap:10px;justify-content:center';
 const yes=neoBtn('はい',()=>{neoClose();if(neo?.st!='roll')return;toast(neoCall()?'先生が 気づいたよ':'先生は いま 手が はなせないみたい')});yes.style.background='#ffd23f';
 r.append(yes,neoBtn('いいえ',()=>{neoClose();if(neo?.st=='roll'){toast('もうすこし 見てみよう…')}}));neoBox.append(p,r);document.body.append(neoBox)}
function neoClose(){neoBox.hidden=true;neoBox.style.display='none'}
// 押すと、まず寝言（4つを順番に2.5秒）、そのあと「先生に知らせる？」
const NEOSAY=['うー…','むにゃ むにゃ…','んー…','すぴー… ぷぅ…'];let neoSayN=Math.floor(Math.random()*4);
function neoAsk(){if(neo.st!='roll')return toast('先生が むかってるよ');if(neo.say||!neoBox.hidden)return;document.getElementById('toast').style.display='none';const me=neo;me.say=NEOSAY[neoSayN++%4];
 setTimeout(()=>{me.say=0;if(neo!==me||me.st!='roll')return;neoBox.hidden=false;neoBox.style.display='block'},2500)}
