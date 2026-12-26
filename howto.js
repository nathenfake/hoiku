// ---- あそびかた：はじめての人への説明。並びは、最初に要る順 ----
// 数字は、変わったらここもずれないように、できるだけ本体の値から出す
const howArt={ // 絵が無い物だけ、ここで描く
 hand:'.....K...../....KwK..../...KwwwK.../..KKKwKKK../.KwK.K.KwK./KwwKKwKKwwK/.KwK.K.KwK./..KKKwKKK../...KwwwK.../....KwK..../.....K.....',
 zoom:'..KKKK.../.KssssK../KsswwssK./KswwwwsK./KsswwssK./.KssssK../..KKKKKK./......KKK/.......KK',
 close:'KKKKKKKKK/KwwwwwwwK/KwwwKwwwK/KwwKKKwwK/KwKKKKKwK/KwwwwwwwK/KwwwwwwwK/KKKKKKKKK',
 clock:'..KKKKK../.KwwwwwK./KwwwKwwwK/KwwwKwwwK/KwwwKKKwK/KwwwwwwwK/KwwwwwwwK/.KwwwwwK./..KKKKK..',
 slot:'.KKKKKKK.../KyyyyyyyK.r/KrrrrrrrKKr/KrwKwKwrK.K/KrwKwKwrKKK/KrrrrrrrK../KyyyyyyyK../KrrKKKrrK../KrrrrrrrK../KKKKKKKKK..',
 days:'KKKKKKKKK/KrrrrrrrK/KrrrrrrrK/KwwwwwwwK/KwKwKwKwK/KwwwwwwwK/KwKwyyKwK/KwwwyywwK/KKKKKKKKK',
 book:'KKKKKKKKKK/KrrrrrrrwK/KryyyyyrwK/KrrrrrrrwK/KrrrrrrrwK/KrrrrrrrwK/KrrrrrrrwK/KwwwwwwwwK/KKKKKKKKKK'};
const howFit=(c,m=34)=>{const s=Math.min(3,m/c.width,m/c.height);return cv(c,Math.round(c.width*s),Math.round(c.height*s))};
const howIcon=k=>howArt[k]?howFit(pix(howArt[k].split('/'))):k=='ren'?cv(human({...kids[0].o,pose:'stand',eye:4}),34,47,7,15,27,37):k=='buggy'?howFit(parkedArt('#e5484d',1),40):k=='wear'?howFit(shopIcon(0,0),38):k=='mori'?howFit(beast('risu'),36):howFit(pix(ART[k]));
function howtoText(){const yen=n=>n.toLocaleString('ja-JP')+'円',sm=mob||small();return[
 ['まずは',
  ['ren','見ているだけで だいじょうぶ','園の1日が、約10分で進みます。'],
  ['clock','1日のながれ','登園、あそび、給食、おひるね、おやつ、おむかえ。夜のあとは、つぎの朝へ。園がお休みの 土日と祝日は とばします。']],
 ['画面の動かしかた',
  ['hand','見る場所をかえる',mob?'園の絵を、指でなぞります。':'園の絵を、押したまま ひっぱります。'],
  ['zoom','大きくする・小さくする',mob?'2本の指を ひろげる・とじる。':'左下の「＋」「－」を押します。'],
  ['note','音を 鳴らす・消す',`${mob?'この画面をとじて、':''}左下の スピーカーの絵を押します。音は、画面を1回 押すと 鳴りはじめます。`],
  ['close','この画面をとじる',mob?'いちばん下の「あそびかた」を、もう1回 押します。':'上の「▲」を押します。「▼」で またひらきます。']],
 ['れんくんを さがす',
  ['heart','「れん」の名札が 目じるし','朝9時ごろに来て、夕方は パパやママが おむかえに。「れん」のタブで「れんカメラ」を入れると、画面が追いかけます。'],
  ['garagara','ずっと ひよこ組','季節はめぐっても、れんくんは ひよこ組のまま。']],
 ['れんくんに とどける',
  ['kuma','差し入れ','「差し入れ」のタブで、品物を押すと届きます。お金はいりません。給食や おひるねの間は 渡せません。'],
  ['slot','おそとスロット','差し入れの「？？？」とお金が当たります。園のそばの 赤い機械を押します。無料で、本当の1日に3回まで。'],
  ['wear','着せ替え',(mob?'この画面をとじて、':'')+`左下の「着せ替え」から。ためたお金で、帽子や服を買えます（${yen(prices[0])}〜${yen(prices[3])}）。`]],
 ['さがして 押してみる',
  ['neko','めずらしい お客さん',`ねこや鳥が、園のまわりに来ます。押すと「図鑑」にのり、はじめてなら100円。ぜんぶで${RARE.length}種類。`],
  ['mori','森の動物',`頭の上に 黄色い印がある動物を押すと、${yen(MORIYEN)} もらえます。`],
  ['buggy','おさんぽの宝物','晴れた朝は、おさんぽに行く日も。みんなが出かけると、おさんぽの画面がひらきます。落ちている物を押すと ひろえます。'],
  ['zzz','おひるねの夢','ねている子を押すと、夢が見えます。れんくんが おふとんから ころがり出たら、押してみてください。'],
  ['note','ほかにも いろいろ','木、砂場、ピアノ、置いてあるベビーカー、子どもや先生も。押すと 何かがおきます。']],
 ['行事と 時間',
  ['santa','月に1回の 行事','7日前から「あと○日」と 出ます。そこを押すと、1年の行事が見られます。'],
  ['days','見たい日や 時間へ','上の「◀」「▶」で、前の日・つぎの日へ。「時間」のタブで、はやおくりや、好きな場面・季節へ。']],
 ['つづきと 保存',
  ['book','保存は 自動です',`登録は いりません。${sm?'この携帯':'このパソコン'}の中に残ります。つぎは、前に見ていた日から。いつもと同じ開きかたで 開いてください。`],
  ['fuusen','機種を かえるとき','図鑑は、「図鑑」のいちばん下の番号で もどせます。服とお金は、「着せ替え」の「保存」から。']]]}
function howtoPanel(B){for(const[h,...L]of howtoText()){B.append(el('h2',{textContent:h}));const b=el('div',{className:'how'});for(const[k,t,s]of L)b.append(el('div',{},el('span',{className:'hi'},howIcon(k)),el('div',{},el('b',{textContent:t}),el('p',{textContent:s}))));B.append(b)}}
