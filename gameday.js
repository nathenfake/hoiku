// ---- 園の日付をおぼえる：とじた日のつづきから始まる ----
// はじめての人は本当の今日から。1年たっても、年が進むだけで、子どもの組も年もそのまま。季節と行事が毎年めぐる
// {start:はじめた日, n:いまの日, m:時刻(分)}。図鑑や服のセーブ（ren-v2-hoiku）とは別にしまう
const GDK='ren-v2-hoiku-day';
let gd=null,fast=false; // fast＝はやおくり（3倍）
{const ok=n=>Number.isInteger(n)&&n>=14610&&n<47482; // 2010〜2099年。祝日の計算が合う範囲
 try{const o=JSON.parse(localStorage.getItem(GDK));if(o&&ok(o.n)&&Number.isFinite(o.m)&&o.m>=0&&o.m<1440)gd={start:ok(o.start)?o.start:o.n,n:o.n,m:o.m}}catch(e){}}
// つづきの時刻。閉園のあとは次の朝、お迎えの終わりぎわは、れんくんのお迎えの前から
function gdBack(){if(!gd)return gameMorning(realN());const{n,m}=gd;if(m>=1092)return gameMorning(n+1);if(m<G0||closed(n*DAY))return gameMorning(n);return n*DAY+Math.min(m,1077)*MIN}
function gdSave(){if(!day)return;const n=dnum(T),m=Math.floor(tod(T));if(gd&&gd.n==n&&gd.m==m)return;gd={start:gd?gd.start:realN(),n,m};try{localStorage.setItem(GDK,JSON.stringify(gd))}catch(e){}}
setInterval(gdSave,1e4);addEventListener('pagehide',gdSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)gdSave()});
// つかまえた記録は256個まで。きょうの動物の分は先に消さない（消えると、また5円もらえてしまう）
function caughtAdd(k){const p=moriN()+':mori:',a=save.caught||[],t=a.filter(s=>s.startsWith(p)),o=a.filter(s=>!s.startsWith(p));save.caught=[...o.slice(-Math.max(1,255-t.length)),...t,k]}
// いまの場面の名前（時計の大きい文字）。いちばん長くて5文字
function sceneName(){const m=tod(T),ph=phase(m);if(day.closed)return'おやすみ';if(ph=='closed')return'夜';if(m<570)return'登園';if(m>=day.snack+25)return'おむかえ';
 return ph=='play'&&day.ev?day.ev.s:{meet:'あさの会',walk:'おさんぽ',lunch:'給食',nap:'おひるね',snack:'おやつ'}[ph]||'あそび'}
