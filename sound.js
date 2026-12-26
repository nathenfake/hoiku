// ---- 音：効果音はぜんぶ、ここで計算して鳴らす（音のファイルは使わない） ----
// ブラウザの決まりで、最初に画面を1回押すまでは鳴らせない
const BGM='bgm.mp3?v=1',BGMVOL=.22,SNDK='ren-v2-hoiku-sound'; // 曲：BGMer「角砂糖をもうひとつ」 https://bgmer.net
const BGMA=.555,BGMZ=BGMA+53*4*60/125; // くり返す範囲（秒）。125BPMの53小節ぶん。後ろの無音は使わない
// 音ごとの大きさの調整
const SVOL={btn:3.2,tab:1.6,on:1.2,off:1.2,no:1.3,coin:2.4,sand:2.4,crumble:1.8,tree:2.6,kid:1.7,ren:1.4,hop:1.4,pool:1.6,tunnel:1.4,buggy:2.4,clock:2,reel:4,pi:4,door:1.7,win1:1.5,throw:1.3};let sV=1;
let sndOn=true,AC=null,sOut=null,bgmG=null,bgmS=null,bgmB=null,bgmQ=-1;
try{sndOn=localStorage.getItem(SNDK)!='0'}catch(e){}
function sndGraph(c){const lim=c.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;lim.connect(c.destination);const g=c.createGain();g.gain.value=1.3;g.connect(lim);return g}
function sndWake(){if(!sndOn)return;const K=window.AudioContext||window.webkitAudioContext;if(!K)return;
 if(!AC){try{AC=new K()}catch(e){return}sOut=sndGraph(AC);bgmG=AC.createGain();bgmG.gain.value=0;bgmG.connect(AC.destination);bgmLoad()}
 if(AC.state!='running'&&!document.hidden)AC.resume().catch(()=>{})}
for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,sndWake,true);
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else if(sndOn)AC.resume().catch(()=>{})});
// 曲：寝る時間（おひるねと夜）は小さく
async function bgmLoad(){if(!BGM||bgmB)return;try{const r=await fetch(BGM);if(!r.ok)return;bgmB=await AC.decodeAudioData(await r.arrayBuffer());bgmPlay()}catch(e){}}
function bgmPlay(){if(!bgmB||bgmS)return;bgmS=AC.createBufferSource();bgmS.buffer=bgmB;bgmS.loop=true;bgmS.loopStart=BGMA;bgmS.loopEnd=Math.min(BGMZ,bgmB.duration);bgmS.connect(bgmG);bgmS.start(0,BGMA)}
const sndQuiet=()=>{const m=tod(T);return!!day.closed||m<465||m>=1095||m>=day.nap-3&&m<day.napEnd};
function bgmTick(){if(!AC)return;const v=!sndOn?0:sndQuiet()?.3:1;if(v!=bgmQ){bgmQ=v;bgmG.gain.setTargetAtTime(v*BGMVOL,AC.currentTime,v?1:.05)}}
// ---- 音のもと ----
let sNoise=null;
const nt=n=>440*2**((n-69)/12); // 音の高さ。60が まんなかのド
// 音1つ：高さ, 始まり, 長さ, 大きさ, 形, 終わりの高さ
function tone(f,t,d,v=.2,type='triangle',to=0){const c=sOut.context,o=c.createOscillator(),g=c.createGain(),a=c.currentTime+.01+t;o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*sV,a+.006);g.gain.exponentialRampToValueAtTime(.0008,a+d);o.connect(g);g.connect(sOut);o.start(a);o.stop(a+d+.02)}
// ベルや木琴のような音：高い音を少し重ねる
const bell=(n,t,d=.7,v=.16)=>{tone(nt(n),t,d,v,'sine');tone(nt(n)*3.01,t,d*.35,v*.28,'sine')};
const wood=(n,t,v=.2)=>{tone(nt(n),t,.22,v,'triangle');tone(nt(n)*4,t,.05,v*.35,'sine')};
// ざらざらした音：始まり, 長さ, 大きさ, 高さ, 終わりの高さ
function hiss(t,d,v,f,to=f,q=1){const c=sOut.context,a=c.currentTime+.01+t;if(!sNoise||sNoise.sampleRate!=c.sampleRate){sNoise=c.createBuffer(1,c.sampleRate,c.sampleRate);const b=sNoise.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}
 const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=sNoise;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,a);b.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v*sV,a+Math.min(.02,d/4));g.gain.exponentialRampToValueAtTime(.0008,a+d);s.connect(b);b.connect(g);g.connect(sOut);s.start(a,Math.random()*.5);s.stop(a+d+.02)}
const run=(L,step,f,t=0)=>L.forEach((n,i)=>n&&f(n,t+i*step));
const SFX={
 // 押した時
 btn:()=>{wood(79,0,.13)},
 tab:()=>{wood(74,0,.12);wood(81,.05,.12)},
 on:()=>{wood(76,0,.15);wood(83,.08,.15)},
 off:()=>{wood(76,0,.14);wood(69,.08,.14)},
 no:()=>{tone(nt(57),0,.13,.16);tone(nt(53),.14,.2,.16)},
 gift:()=>{run([72,76,79,84],.075,(n,t)=>bell(n,t,.6,.15));bell(88,.32,.9,.11)},
 throw:()=>{hiss(0,.35,.22,500,1800,2);tone(300,0,.32,.1,'sine',760);[.9,1.3,1.6].forEach((t,i)=>tone(260-i*20,t,.16,.2-i*.05,'sine',120))},
 found:()=>{run([67,72,76,79],.09,(n,t)=>{tone(nt(n),t,.2,.12,'square');bell(n+12,t,.4,.08)});for(const n of[72,76,79,84])tone(nt(n),.4,.85,.08,'triangle');run([96,100,103,108],.07,(n,t)=>bell(n,t,.5,.05),.5)},
 again:()=>{run([84,88,91],.07,(n,t)=>bell(n,t,.5,.1))},
 coin:()=>{tone(nt(83),0,.09,.1,'square');tone(nt(88),.08,.42,.1,'square')},
 hop:()=>{tone(240,0,.17,.2,'sine',620);tone(260,.2,.17,.16,'sine',660)},
 piano:()=>{run([72,74,76,79,84],.16,(n,t)=>{tone(nt(n),t,.6,.17);tone(nt(n)*2,t,.25,.05,'sine')})},
 pool:()=>{for(let i=0;i<11;i++){const f=420+Math.random()*700;tone(f,i*.06+Math.random()*.03,.07,.12,'sine',f*1.7)}hiss(0,.5,.07,1200,700)},
 sand:()=>{hiss(0,.12,.2,2600,1700);hiss(.13,.14,.16,2100,1300)},
 castle:()=>{sV=2.4;SFX.sand();sV=1;run([76,79,84,88],.09,(n,t)=>bell(n,t,.6,.13),.22)},
 crumble:()=>{hiss(0,.75,.26,2400,350);tone(190,.05,.4,.1,'sine',70)},
 deco:()=>{run([84,88,91,96,91,96],.09,(n,t)=>bell(n,t,.6,.09))},
 clock:()=>{tone(1568,0,.09,.09,'square');tone(1568,.16,.12,.09,'square')},
 tree:()=>{hiss(0,.28,.15,3200,2200);hiss(.22,.3,.12,2700,3600);hiss(.5,.5,.08,3400,2000)},
 kid:()=>{const b=[79,81,84,86][Math.random()*4|0];tone(nt(b),0,.1,.16,'triangle',nt(b+3));tone(nt(b+5),.11,.16,.15,'triangle',nt(b+2))},
 ren:()=>{tone(nt(81),0,.09,.17,'triangle',nt(86));tone(nt(83),.1,.09,.17,'triangle',nt(88));tone(nt(88),.21,.26,.16,'triangle',nt(84))},
 sen:()=>{bell(72,0,.35,.13);bell(77,.12,.5,.13)},
 tunnel:()=>{for(let i=0;i<4;i++)tone(i%2?210:290,i*.13,.15,.16,'sine',i%2?290:210);hiss(0,.5,.06,600,900)},
 house:()=>{[0,.14].forEach(t=>{tone(330,t,.06,.22,'triangle',200);hiss(t,.03,.12,900)});bell(79,.5,.3,.12);bell(84,.6,.5,.12)},
 buggy:()=>{[0,.13,.26].forEach((t,i)=>tone(1150+i*90,t,.09,.06,'triangle',1500+i*90));hiss(0,.4,.06,900,500)},
 dream:()=>{run([72,76,79,83,86,91],.1,(n,t)=>bell(n,t,1.1,.08))},
 tuck:()=>{run([79,76,72],.2,(n,t)=>bell(n,t,.9,.1))},
 buy:()=>{hiss(0,.06,.14,3500);bell(88,.07,.5,.13);bell(93,.16,.8,.13)},
 reel:()=>{tone(620+Math.random()*260,0,.045,.07,'square')},
 win0:()=>{bell(76,0,.4,.13);bell(79,.12,.5,.13)},
 win1:()=>{run([72,76,79,84,79,84],.09,(n,t)=>tone(nt(n),t,.17,.11,'square'));bell(96,.55,.8,.1)},
 win2:()=>{run([72,76,79,84,76,79,84,88,79,84,88,91],.085,(n,t)=>tone(nt(n),t,.17,.1,'square'));for(const n of[84,88,91,96])tone(nt(n),1.05,1.1,.08)},
 // 1日の合図
 morning:()=>{run([67,72,76,79,0,76,79],.17,(n,t)=>bell(n,t,.8,.12))},
 meet:()=>{run([76,72,74,67],.42,(n,t)=>bell(n,t,1.4,.15));run([67,74,76,72],.42,(n,t)=>bell(n,t,1.5,.15),2)},
 walk:()=>{run([72,0,72,74,76,0,79],.12,(n,t)=>wood(n,t,.2));},
 lunch:()=>{run([79,76,79,84],.18,(n,t)=>wood(n,t,.21));bell(84,.72,1,.13);bell(88,.74,1,.09)},
 nap:()=>{run([76,0,79,76,0,72,74,0,67],.27,(n,t)=>bell(n,t,1.5,.08))},
 wake:()=>{run([67,71,74,79],.15,(n,t)=>bell(n,t,.9,.11))},
 snack:()=>{run([84,81,84,88],.13,(n,t)=>wood(n,t,.18));bell(91,.55,.8,.09)},
 home:()=>{run([79,76,72,74,0,76,74,72],.3,(n,t)=>bell(n,t,1.3,.12))},
 pi:()=>{tone(1976,0,.08,.045,'square')},
 door:()=>{bell(83,0,.5,.05);bell(79,.17,.7,.05)},
 renIn:()=>{bell(83,0,.6,.12);bell(79,.17,.8,.12);SFX_ren(.5)},
 renOut:()=>{bell(79,0,.6,.12);bell(83,.17,.8,.12);SFX_ren(.5)}
};
const SFX_ren=t=>run([84,88,91],.09,(n,q)=>bell(n,q,.6,.09),t);
const sndAt={};let sndHit=0;
function snd(k){sndHit=performance.now();if(!sndOn||!AC||AC.state!='running'||document.hidden)return;const n=performance.now();if(n-(sndAt[k]||-1e9)<60)return;sndAt[k]=n;sV=SVOL[k]||1;try{SFX[k]()}catch(e){}}
// ふつうのボタン：自分の音を持っていないボタンだけ、軽い音
addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b||b.id=='sndB')return;const t=performance.now();setTimeout(()=>{if(sndHit<t)snd(b.getAttribute('role')=='tab'?'tab':b.getAttribute('role')=='switch'?(b.getAttribute('aria-checked')=='true'?'off':'on'):'btn')})},true);
// ---- 1日の合図：時計がその時刻をまたいだ時だけ鳴らす。日や時間をとばした時は鳴らさない ----
let sndM=null,sndN=null;
function sndTick(){bgmTick();const m=tod(T),n=day.n,o=sndM,same=sndN==n;sndM=m;sndN=n;
 if(!same){if(sndN!=null&&o>1080&&m<490&&!day.closed)snd('morning');return}
 if(m<o||m-o>8||day.closed)return; // お迎えの間は時計が止まる（m==o）ので、そこでは帰さない
 const C=[[570,'meet'],[day.walk||-1,'walk'],[690,'lunch'],[day.nap-3,'nap'],[day.napEnd,'wake'],[day.snack,'snack'],[day.snack+25,'home']];
 for(const[t,k]of C)if(o<t&&m>=t)snd(k);
 for(const v of visits){if(v.pt&&!v.sp){v.sp=1;snd('pi')}if(v.ph==2&&!v.sd){v.sd=1;snd(v.k.ren?v.type=='in'?'renIn':'renOut':'door')}}}
// ---- 音のボタン ----
const sndB=document.createElement('button');sndB.id='sndB';sndB.style.cssText='display:flex;align-items:center;justify-content:center';
function sndShow(){const w='#26304f',x=sndOn?`<path fill="${w}" d="M12 5h2v1h1v6h-1v1h-2v-2h1V7h-1zM16 2h1v2h1v2h1v6h-1v2h-1v2h-1v-3h1v-2h1V7h-1V5h-1z"/>`:'<path fill="#e0484d" d="M12 5h2v2h-2zM14 7h2v2h-2zM16 9h2v2h-2zM18 11h2v2h-2zM18 5h2v2h-2zM16 7h2v2h-2zM14 9h2v2h-2zM12 11h2v2h-2z"/>';
 sndB.innerHTML=`<svg width="30" height="27" viewBox="0 0 20 18" shape-rendering="crispEdges" aria-hidden="true"><path fill="${w}" d="M1 6h4V5h1V4h1V3h1V2h2v14H8v-1H7v-1H6v-1H5v-1H1z"/>${x}</svg>`;sndB.setAttribute('aria-pressed',String(sndOn));sndB.setAttribute('aria-label',sndOn?'音：オン（押すと消える）':'音：オフ（押すと鳴る）');sndB.title=sndB.getAttribute('aria-label')}
sndB.onclick=()=>{sndOn=!sndOn;try{localStorage.setItem(SNDK,sndOn?'1':'0')}catch(e){}sndShow();if(sndOn){sndWake();AC?.resume().then(()=>snd('on')).catch(()=>{})}else AC?.suspend().catch(()=>{})};
sndShow();document.getElementById('zh').before(sndB);
