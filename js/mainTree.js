/* ── 設定 ──
   動的に変更しうる値。初期値はここで編集する
*/
const START_PAGE='start';                   // 起動時に表示するページ(start / tutorial / tree)
const TUTORIAL_EXIT_TO='tree';              // チュートリアルの4個目のボタンの遷移先(start / tree)
const TUTORIAL_EXIT_LABEL='次へ';           // 同・ボタンの文字
const POPUP_GAP=10;                         // Info node ポップアップとボタンの間隔(px)
const IDLE_LIMIT_MS=60000;                  // 無操作でスタート画面へ戻るまでの時間(ms)
const HOME_PAGE='start';                    // 戻り先のページ(左上アイコン・無操作の両方)
const BGM_VOLUME=1;                         // BGMの音量(0〜1)
const TEX_TILT_MIN=-16;                     // 天体テクスチャの縞の傾き(度)の下限
const TEX_TILT_MAX=-6;                      // 同・上限(わずかに斜め)
const TEX_NOISE_MIN=15;                     // 天体テクスチャのノイズ1マスの幅・高さ(px)の下限
const TEX_NOISE_MAX=40;                     // 同・上限(ノイズは texture.css でコメントアウト中)

// 惑星系ツリー(radialTree)
//   root(nl-0)= 恒星、L1(教師あり・なし)= 恒星のまわりを公転する惑星、L3(手法)= 各 L1 のまわりを公転する衛星
//   軌道は斜めから見た円(= 楕円)。奥(画面の上側)にあるものは手前のものの後ろに隠れる
//   (以前の「渦」配置はコミット 56989d5 を参照)
const TREE_CENTER_X=.5;                     // nl-0(root = 恒星)の位置X(ツリー画面の幅に対する比率)
const TREE_CENTER_Y=.5;                     // 同・Y(高さに対する比率。.5 が中央。小さいほど上)
const TREE_TOP_PAD=56;                      // 上端でよける高さ(px。ヘッダーの高さ)
const TREE_FIT_MARGIN=20;                   // 画面の端と、いちばん外側の node との最小の余白(px)
const TREE_NODE_SIZE={l0:124,l1:104,l3:68}; // 層ごとの node の大きさ(px。l0=root / l1=教師あり・なし / l3=手法)
const TREE_ORBIT_TILT=.6;                   // 軌道の傾き(楕円の 縦の半径 / 横の半径。1 = 真上から見た円、小さいほど寝かせる)
const TREE_PLANET_ORBIT=.34;                // 惑星(L1)の軌道の横の半径(画面の幅に対する比率。画面に収まらないときは自動で小さくする)
const TREE_MOON_ORBIT=.45;                  // 衛星(L3)の軌道の横の半径(惑星の軌道の半径に対する比率)
const TREE_ROT_SPEED=1.5;                   // 惑星の公転の速さ(度/秒。マイナスで逆回り、0 で停止)
const TREE_MOON_SPEED=5;                    // 衛星の公転の速さ(度/秒。同上)
const TREE_PAUSE_ON_HOVER=true;             // node にマウスが乗っている間は公転を止めるか
const TREE_DEPTH_Z=true;                    // 奥(上側)の node を手前の node の後ろに重ねるか
const TREE_LINE_COLOR='#5B8AFF';            // 惑星の軌道の線の色(Figma：obs-blue)
const TREE_LINE_ALPHA=.6;                   // 惑星の軌道の線の不透明度
const TREE_MOON_LINE_ALPHA=.45;             // 衛星の軌道の線の不透明度(色は L1 の色：教師あり = 青 / 教師なし = 赤)
const TREE_LINE_WIDTH=1;                    // 線の太さ(px)
const TREE_LINE_DASH='6 10';                // 線の点線の長さと間隔(px)

// scene-info
const INFO_PARENT_PREFIX='目的：';           // scene-info の parent の前に付ける文字
const SEG_DEFAULT=0;                        // 説明の詳しさの初期値(0=Overview / 1=Standard / 2=Comprehensive)
const SCENE_CLICK_TOGGLE=false;             // シーン(canvas)のクリックでも scene-info を収納・展開するか(収納ボタンとは別)
const MD_OPTIONS={gfm:true,breaks:true};    // marked の設定(gfm=表など GitHub 形式 / breaks=段落内の改行を <br> に)

// デュアルモニター(infoHub)
const DUAL_WIN_NAME='mlcosmos_info';        // 情報ウィンドウの名前(同じ名前なら同じウィンドウを使い回す)
const DUAL_WIN_FIT_SCREEN=true;             // 情報ウィンドウを、デスクトップ(画面)いっぱいの大きさで開くか(false なら下の DUAL_WIN_W / H)
const DUAL_WIN_W=1440;                      // DUAL_WIN_FIT_SCREEN が false のときの幅(px。Figma の 06 Info window と同じ)
const DUAL_WIN_H=900;                       // 同・高さ(px)
const DUAL_WIN_TITLE='ML COSMOS — 情報';    // 情報ウィンドウのタイトル
const DUAL_EMPTY_TEXT='シーンを開くと、ここに説明が表示されます';   // シーンを開いていないときの案内
const DUAL_OTHER_SCREEN=true;               // 情報ウィンドウを、本体と別のモニターへ自動で移すか(Window Management API。対応ブラウザで許可されたときだけ)
const DUAL_FS_LABEL='全画面表示 ⤢';         // 情報ウィンドウ右上の全画面ボタンの文字
const TIP_GAP=16;                           // シーン内ポップアップとマウスの間隔(px)
// 情報ウィンドウ(duoMonitor)の3列：1 = 説明 / 2 = 疑似マウス / 3 = ログ。見た目の大きさは css/dual.css
const IW_SWAP_MS=320;                       // ページ・シーンの切り替えで、各パーツが画面の端へ引っ込んでから戻ってくるまでの時間(ms。dual.css の transition と合わせる)
const LOG_NOW_POS='bottom';                 // 表示中の説明を置く位置(3列目の 'top' = 最上段 / 'bottom' = 最下段)
const LOG_MAX=24;                           // ログに残す件数の上限(古いものから消える)
const LOG_FADE=.16;                         // ログが1件古くなるごとに下げる不透明度
const LOG_MIN_ALPHA=.05;                    // ログの不透明度の下限(これ以下は背景に溶けたものとして消す)
// 疑似マウス(情報ウィンドウ中央の球 → 本体画面のカーソル)
const VM_GAIN=2.4;                          // 指の移動量に掛ける倍率(球の上で 1px 動かすと、本体画面のカーソルが何 px 動くか)
// クリックの受付：球に触れて(押して)から VM_TAP_MS 以内に、VM_TAP_PX 以内の移動で離したときだけクリックにする
// (それより長く触れていた・大きく動かしたときは、カーソルの移動だけでクリックしない)
const VM_TAP_PX=8;                          // クリックとみなす移動量の上限(px)
const VM_TAP_MS=380;                        // クリックの受付時間：触れてから離すまでの上限(ms)。長くすると押しやすく、短くすると誤クリックが減る
const VM_ROT=.011;                          // 指の移動 1px あたりの球の回転(rad)
const VM_INERTIA=.9;                        // 指を離したあとの球の回転の減衰(1 に近いほど長く回る)
const VM_PITCH_MAX=.85;                     // 球の縦の傾きの上限(rad。大きいと真上・真下から見た形になる)
const VM_HIDE_CURSOR=true;                  // デュアルモニター時、本体画面の普通のマウスカーソルを隠すか(開始画面では隠さない：初期設定用)
const VM_PAD_HINT='触れて動かす ・ 軽く叩いてクリック';   // 球の下の案内
const IW_START_LABEL='始める';              // 情報ウィンドウの「始める」の文字
const IW_SEND_LABEL='送信';                 // 入力欄の送信ボタンの文字

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   BACKGROUND STARFIELD (p5 instance)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
new p5(p=>{
  let stars=[], nebs=[];
  p.setup=()=>{
    let c=p.createCanvas(p.windowWidth,p.windowHeight);
    c.parent('bg'); c.elt.style.cssText='position:absolute;inset:0';
    for(let i=0;i<320;i++) stars.push({x:p.random(p.width),y:p.random(p.height),r:p.random(.3,2),spd:p.random(.008,.04),off:p.random(p.TWO_PI),col:p.random()<.12?[196,127,255]:p.random()<.18?[91,138,255]:[255,255,255]});
    for(let i=0;i<6;i++) nebs.push({x:p.random(p.width),y:p.random(p.height),w:p.random(180,460),h:p.random(120,320),col:[[196,127,255],[91,138,255],[255,107,107],[6,214,160]][i%4],a:p.random(8,22)});
  };
  p.draw=()=>{
    p.background(3,5,14);
    for(let n of nebs){p.noStroke();for(let r=3;r>=0;r--){p.fill(...n.col,n.a*(r+1)*.35);p.ellipse(n.x,n.y,n.w*(r*.35+.3),n.h*(r*.35+.3));}}
    for(let s of stars){let b=s.col[2]===255?120:180;let bright=b+(255-b)*.5*(1+p.sin(p.millis()*.001*s.spd*10+s.off));p.noStroke();p.fill(s.col[0],s.col[1],s.col[2],bright);p.circle(s.x,s.y,s.r*2);}
  };
  p.windowResized=()=>p.resizeCanvas(p.windowWidth,p.windowHeight);
});

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CONNECTOR DRAWING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function colorOf(c){return c==='sv'?'#5B8AFF':c==='un'?'#FF6B6B':'#FFD166'}

/* 横並びのツリー用の線(drawConn / centerL2OnTarget / buildConnectors)は、
   nl-2 のコメントアウトと円状配置への変更で使わなくなったためコメントアウト。線は下の radialTree が描く

function drawConn(svgEl,parentEl,childEls,col){
  if(!svgEl||!parentEl||!childEls.length) return;
  const sr=svgEl.getBoundingClientRect();
  const pr=parentEl.getBoundingClientRect();
  const px=pr.left+pr.width/2-sr.left;
  const py=0;
  let s='';
  childEls.forEach(ch=>{
    const cr2=ch.getBoundingClientRect();
    const cx=cr2.left+cr2.width/2-sr.left;
    const cy=sr.height;
    const my=(py+cy)/2;
    s+=`<path d="M${px},${py} C${px},${my} ${cx},${my} ${cx},${cy}" fill="none" stroke="${col}" stroke-width="1" stroke-opacity=".35" stroke-dasharray="4 3"/>`;
  });
  svgEl.innerHTML=s;
}

(L2 CENTERING — 次元削減(dr)ノードが中心に来るよう l2-wrap 全体をずらす)
function centerL2OnTarget(){
  const wrap=document.getElementById('l2-wrap');
  const target=document.querySelector('#nl2-un [data-id=dr]');
  const root=document.querySelector('.n-root');
  if(!wrap||!target||!root) return;
  wrap.style.transform='none';
  const rootRect=root.getBoundingClientRect();
  const targetRect=target.getBoundingClientRect();
  (const diff=(rootRect.left+rootRect.width/2)-(targetRect.left+targetRect.width/2);)
  (wrap.style.transform=`translateX(${diff}px)`;)
}

function buildConnectors(){
  (L0→L1)
  drawConn(
    document.getElementById('svg-l1'),
    document.querySelector('.n-root'),
    [...document.querySelectorAll('#nl1 .n-l1')],
    '#C47FFF'
  );
  (L1→L2 per group)
  [['sv','#nl1 [data-id=sv]','#nl2-sv .n-l2'],['un','#nl1 [data-id=un]','#nl2-un .n-l2'],['ot','#nl1 [data-id=ot]','#nl2-ot .n-l2']].forEach(([c,ps,cs])=>{
    drawConn(document.getElementById('svg-'+c),document.querySelector(ps),[...document.querySelectorAll(cs)],colorOf(c));
  });
  (L2→L3)
  [['clf','#nl2-sv [data-id=clf]','#g-clf .n-l3','sv'],
   ['reg','#nl2-sv [data-id=reg]','#g-reg .n-l3','sv'],
   ['clu','#nl2-un [data-id=clu]','#g-clu .n-l3','un'],
   ['dr', '#nl2-un [data-id=dr]', '#g-dr .n-l3','un'],
   ['assoc','#nl2-un [data-id=assoc]','#g-assoc .n-l3','un'],
   ['rl','#nl2-ot [data-id=rl]','#g-rl .n-l3','ot'],
   ['ssl','#nl2-ot [data-id=ssl]','#g-ssl .n-l3','ot'],
  ].forEach(([id,ps,cs,col])=>{
    drawConn(document.getElementById('svg-'+id),document.querySelector(ps),[...document.querySelectorAll(cs)],colorOf(col));
  });
}

window.addEventListener('load',()=>setTimeout(()=>{centerL2OnTarget();buildConnectors();},200));
window.addEventListener('resize',()=>setTimeout(()=>{centerL2OnTarget();buildConnectors();},100));
*/

/* --- ホールドの光を付ける ---
   node に .glow-node と光の要素(.tree-glow)を1つ足す。見た目と動きは nodes.css の「ホールドの光」
   ツリーの全 node・開始画面の「始める」・チュートリアルの node(info node 3つと「次へ」)・情報ウィンドウの「始める」に使う
*/
function glowNode(el){
  if(!el||el.querySelector(':scope>.tree-glow')) return el;
  const g=el.ownerDocument.createElement('span');   // 光の要素
  g.className='tree-glow'; g.setAttribute('aria-hidden','true');
  el.classList.add('glow-node'); el.prepend(g);
  return el;
}
document.querySelectorAll('#start-view .n-start,#tutorial-view .node').forEach(el=>glowNode(el));   // 開始画面・チュートリアルの node

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   RADIAL TREE(惑星系ツリー)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* --- 惑星系の配置と公転 ---
   恒星 = root(nl-0)を中心に置き、惑星 = L1 は恒星を中心とした楕円軌道の上を公転する(2種なら左右に向かい合う)
   衛星 = L3 は、属する L1 を中心とした小さな楕円軌道の上に等間隔に並び、L1 とともに動きながら公転する
   軌道は斜めから見た円(楕円)として点線で描く。画面の上側 = 奥、下側 = 手前として、node の重なり順(z-index)を毎フレーム決める
   node(ひし形・円)そのものは回さず、位置だけを動かす
*/
const radialTree={
  angle:0,                                  // 惑星の公転角(rad)
  moonAngle:0,                              // 衛星の公転角(rad)
  last:0,                                   // 前フレームの時刻(ms)
  hover:0,                                  // マウスが乗っている node の数(TREE_PAUSE_ON_HOVER 用)
  stage:document.getElementById('tree-root'),     // 舞台(この要素の大きさが基準)
  svg:document.getElementById('tree-lines'),      // 軌道を描く SVG
  root:document.querySelector('#tree-root .n-root'),   // 恒星
  l1:[...document.querySelectorAll('#nl1 .n-l1')],     // 惑星(教師あり / 教師なし)
  l3:[],                                    // 衛星(手法 node。init で作る)
  base:new Map(),                           // node → 初期の角度(rad。惑星は恒星まわり、衛星は惑星まわり)
  group:new Map(),                          // 衛星 → 属する惑星
  geo:null,                                 // 直近の配置の基準({cx, cy, A, a}。A = 惑星の軌道の横の半径 / a = 衛星の軌道の横の半径)
  reduced:window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches,   // 動きを減らす設定なら公転しない
};

/* --- 初期化 ---
   L3 を L1 の並び順(data-c)でまとめ、惑星は 180°(左)から 360° / 惑星の数 ずつ、衛星は惑星ごとに 360° / 衛星の数 ずつ並べる
   惑星どうしの衛星の並びも点対称になるよう、衛星の初期角度に惑星の角度を足す
*/
radialTree.init=function(){
  const all=[...document.querySelectorAll('#tree-root .n-l3')];   // 衛星の候補(DOM 順)
  const groups=this.l1.map(l=>all.filter(n=>n.dataset.c===l.dataset.c));   // 惑星ごとのまとまり
  this.l3=groups.flat();
  all.filter(n=>!this.l3.includes(n)).forEach(n=>{n.style.display='none';});   // どの惑星にも属さない node は出さない
  groups.forEach((g,gi)=>{
    const l=this.l1[gi], a1=Math.PI+gi*Math.PI*2/this.l1.length;   // 惑星の初期角度
    this.base.set(l,a1);
    g.forEach((n,k)=>{
      this.base.set(n,a1+Math.PI*2*k/g.length);
      this.group.set(n,l);
    });
  });
  // 大きさ(層ごと)
  const size=(el,px)=>{el.style.width=px+'px'; el.style.height=px+'px';};   // node の大きさを設定
  size(this.root,TREE_NODE_SIZE.l0);
  this.l1.forEach(el=>size(el,TREE_NODE_SIZE.l1));
  this.l3.forEach(el=>size(el,TREE_NODE_SIZE.l3));
  // ホバーで広がる光(nodes.css の .glow-node / .tree-glow)。node の種類を問わず1つずつ足す
  [this.root,...this.l1,...this.l3].forEach(el=>glowNode(el));
  // ホバー中は公転を止める
  [this.root,...this.l1,...this.l3].forEach(el=>{
    el.addEventListener('mouseenter',()=>{this.hover++;});
    el.addEventListener('mouseleave',()=>{this.hover=Math.max(0,this.hover-1);});
  });
  this.layout();
  requestAnimationFrame(t=>this.frame(t));
};

/* --- 1フレーム ---
   ツリー画面が見えている間だけ公転角を進め、node の位置と軌道を更新する(見えていない間は何もしない)
*/
radialTree.frame=function(t){
  const dt=this.last?Math.min(100,t-this.last):0;   // 前フレームからの経過(ms。タブ復帰時の飛びを抑える)
  this.last=t;
  const visible=document.body.dataset.page==='tree'&&!document.getElementById('tree-view').classList.contains('hide');   // ツリー画面が見えているか
  if(visible){
    const paused=this.reduced||(TREE_PAUSE_ON_HOVER&&this.hover>0);   // 公転を止める条件
    if(!paused&&(TREE_ROT_SPEED||TREE_MOON_SPEED)){
      const k=Math.PI/180*dt/1000;          // 度/秒 → このフレームで進む rad
      this.angle+=TREE_ROT_SPEED*k;
      this.moonAngle+=TREE_MOON_SPEED*k;
      this.place();
    }
  }
  requestAnimationFrame(tt=>this.frame(tt));
};

/* --- 配置の基準の計算 ---
   舞台の大きさから恒星の位置と軌道の大きさを求めて、node と軌道を置き直す(初期化・画面サイズ変更時)
   惑星の軌道 + 衛星の軌道 + 衛星の半径 が、左右・上下(ヘッダーの下)の余白に収まるよう、軌道の半径を決める
*/
radialTree.layout=function(){
  const W=this.stage.clientWidth, H=this.stage.clientHeight;   // 舞台の大きさ
  if(!W||!H) return;
  const cx=W*TREE_CENTER_X, cy=H*TREE_CENTER_Y;   // 恒星の中心
  const m=TREE_MOON_ORBIT, k=TREE_ORBIT_TILT, r3=TREE_NODE_SIZE.l3/2;   // m=衛星/惑星の軌道の比 / k=傾き / r3=衛星の半径
  const availX=Math.min(cx,W-cx)-TREE_FIT_MARGIN-r3;                     // 横に使える幅(中心から)
  const availY=Math.min(cy-TREE_TOP_PAD,H-cy)-TREE_FIT_MARGIN-r3;       // 縦に使える高さ(中心から)
  const A=Math.max(0,Math.min(W*TREE_PLANET_ORBIT,availX/(1+m),availY/(k*(1+m))));   // 惑星の軌道の横の半径
  this.geo={cx,cy,A,a:A*m};
  this.place();
};

/* --- node と軌道の配置(毎フレーム) ---
   惑星：恒星を中心に (A·cos θ, A·tilt·sin θ)。衛星：惑星を中心に (a·cos φ, a·tilt·sin φ)
   重なり順：画面の下(手前)にあるほど上に重ねる。恒星の高さより上(奥)にある node は恒星の後ろへ
*/
radialTree.place=function(){
  if(!this.geo) return;
  const {cx,cy,A,a}=this.geo, k=TREE_ORBIT_TILT;
  const orbit=(c,R,th)=>({x:c.x+R*Math.cos(th),y:c.y+R*k*Math.sin(th)});   // 楕円軌道の上の点
  const put=(el,p,px)=>{                    // 中心が p に来るよう配置し、重なり順を決める
    el.style.left=(p.x-px/2)+'px'; el.style.top=(p.y-px/2)+'px';
    el.style.zIndex=TREE_DEPTH_Z?String(1000+Math.round(p.y-cy)):'';
  };
  const ell=(c,R,col,al)=>`<ellipse cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" rx="${R.toFixed(1)}" ry="${(R*k).toFixed(1)}" stroke="${col}" stroke-opacity="${al}"/>`;   // 軌道の線
  const c0={x:cx,y:cy};                     // 恒星の中心
  put(this.root,c0,TREE_NODE_SIZE.l0);
  let d=ell(c0,A,TREE_LINE_COLOR,TREE_LINE_ALPHA);   // 惑星の軌道
  this.l1.forEach(l=>{
    const p1=orbit(c0,A,this.base.get(l)+this.angle);   // 惑星の中心
    put(l,p1,TREE_NODE_SIZE.l1);
    d+=ell(p1,a,colorOf(l.dataset.c),TREE_MOON_LINE_ALPHA);   // 衛星の軌道
    this.l3.filter(n=>this.group.get(n)===l).forEach(n=>put(n,orbit(p1,a,this.base.get(n)+this.moonAngle),TREE_NODE_SIZE.l3));
  });
  this.svg.innerHTML=`<g fill="none" stroke-width="${TREE_LINE_WIDTH}" stroke-dasharray="${TREE_LINE_DASH}">${d}</g>`;
};
radialTree.init();
window.addEventListener('resize',()=>radialTree.layout());

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    Audio Controll
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const bgm = document.getElementById("bgm");   // BGMの audio 要素

/* ── BGM 開始 ──
   「始める」ボタンのクリックで再生を始める(ブラウザの自動再生制限のため、ユーザー操作が必要)
   ・開始後は止めない。スタート画面へ戻っても再生は続く
*/
bgm.volume=BGM_VOLUME;
document.querySelector('.n-start').addEventListener('click',()=>{bgm.play().catch(()=>{});});

/* ── ボタン効果音 ──
   ・playSE：頭から鳴らし直す。play() の失敗(連打で前の再生が中断された・読み込み前など)は握りつぶし、次のクリックで鳴るようにする
     (以前は失敗をそのままにしていたため、エラーが出たまま鳴らないことがあった)
   ・Info node はクリック機能がないため鳴らさない
*/
const SE_VOLUME=0.7;   // 効果音の音量(0〜1)
function playSE(){
  const se=document.getElementById('button_se');   // ボタン効果音の audio 要素
  se.volume=SE_VOLUME;
  try{se.currentTime=0;}catch(e){}                  // 読み込み前は currentTime を変えられないことがある
  const r=se.play();
  if(r&&r.catch) r.catch(()=>{});
}
document.querySelectorAll('button').forEach(btn=>{
  if(!btn.classList.contains('node-info')) btn.addEventListener('click',playSE);   // Info node はクリック機能なし
});

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   SCENE MANAGEMENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
let activeViz=null;

// scene-info（シーン左側パネル）の設定
const sceneInfo={
  alpha:1,    // 不透明度α（--deep に適用。Figma の変更に合わせて 100%＝不透明。以前は 70%）
  apply(){IE('scene-info').style.setProperty('--info-alpha',this.alpha);}
};

/* --- 情報系の要素の取得 ---
   scene-info / info-popup / tip-popup はデュアルモニター時に情報ウィンドウへ移るため、document.getElementById では見つからなくなる
   起動時に一度だけ取得した参照を使い回す(要素は作り直さず移動するだけなので、参照はそのまま有効)
*/
const IE=(()=>{
  const cache={};   // id → 要素
  return id=>cache[id]||(cache[id]=document.getElementById(id));
})();
['scene-info','sc-title','sc-en','sc-parent','sc-cat','sc-scroll','sc-summ','sc-seg','sc-desc','sc-desc2','sc-desc3','sc-hint','sc-toggle','info-popup','tip-popup','ip-title','ip-en','ip-parent','ip-cat','ip-body'].forEach(id=>IE(id));   // 起動時に取得しておく
const sceneView=document.getElementById('scene-view');   // シーン画面

// DATA.js の「¥n」「\\n」を改行として表示する（DATA.js自体は変更しない）
/* DATA.js の説明文を、1本の文字列にそろえる
   ・書き方は3通り：文字列(\n または ¥n で改行) / テンプレートリテラル(実際の改行) / 文字列の配列(1要素 = 1行)
*/
const infoText=s=>(Array.isArray(s)?s.join('\n'):(s||'')).replace(/[¥\\]n/g,'\n');

/* --- Markdown 表示 ---
   DATA.js の説明文を Markdown として el の中に描画する。変換はライブラリ marked(ml-cosmos.html で CDN から読み込み)
   適用先は InfoView(scene-info の desc〜desc3)だけ。ポップアップは書式なしの文字(infoPlain)
   mk(i) を渡すと、文章中の目印(\u0001 i \u0002)をそのノードに置き換える(keyward のボタン用)
*/
function mdRender(src,el,mk){
  const MARK=/\u0001(\d+)\u0002/g;   // keyward ボタンの差し込み位置の目印
  if(typeof marked==='undefined'){   // ライブラリが読めなかったとき：書式なしで表示
    el.textContent=String(src).replace(MARK,'');
    el.style.whiteSpace='pre-line';
    return;
  }
  el.style.whiteSpace='';
  el.innerHTML=marked.parse(String(src),MD_OPTIONS);
  if(!mk) return;
  const walker=el.ownerDocument.createTreeWalker(el,NodeFilter.SHOW_TEXT);   // 文字だけをたどる
  const hits=[];   // 目印を含む文字ノード
  while(walker.nextNode()) if(walker.currentNode.nodeValue.includes('\u0001')) hits.push(walker.currentNode);
  hits.forEach(tn=>{
    const t=tn.nodeValue, frag=el.ownerDocument.createDocumentFragment();   // t=元の文字 / frag=置き換え後の並び
    let p=0, k;   // p=ここまで出力した位置 / k=見つけた目印
    MARK.lastIndex=0;
    while((k=MARK.exec(t))){
      if(k.index>p) frag.append(t.slice(p,k.index));
      const n=mk(+k[1]);   // n=目印の番号に対応するノード
      if(n) frag.append(n);
      p=k.index+k[0].length;
    }
    if(p<t.length) frag.append(t.slice(p));
    tn.replaceWith(frag);
  });
}

/* --- 書式なしの説明文 ---
   ポップアップ用。Markdown は変換せず、keyward の "…" だけを外して改行を保ったまま表示する
*/
function infoPlain(src,el){
  el.textContent=infoText(src).replace(/"/g,'');
  el.style.whiteSpace='pre-line';
}

/* ── keyward テンプレート ──
   DATA.js の keyward を元に、scene-info の desc〜desc3 内の専門用語をボタン化し、
   選んだ用語に対応するビジュアル要素を「白＋赤枠の発光」で描かせる一連の流れを 1 本にまとめたもの。
   ・文章内の "…"(ダブルクオーテーション)で囲んだ部分を split('"') で分離(奇数番目が keyward)
   ・DATA[id].keyward = {用語:要素キー}。登録のある用語だけを元の位置に <button class="kw-btn"> として置換
   ・選択状態は keywardTemplate.active に 1 つだけ保持。別のボタンを押すと、後から押したものだけが有効
     (同じボタンをもう一度押すと解除)
   ・ビジュアル側は、要素クラスの draw 内で keywardTemplate.on(キー) を見て、keywardTemplate.col() の色で描く
   ・色は base.css の --kw-core(白：芯)/ --kw-ring(赤：枠と発光)。構築のたびに読み直す
   ・keywardTemplate(d) で構築 / keywardTemplate() で解除(closeScene から)
   ・他の sketch で使うとき：①DATA.js に keyward と "…" を書く
     ②その sketch の要素クラスに kwKeys を持たせ、draw 内で on / col を使って色を切り替える(例：sketchDT.js / sketchNN.js)
*/
function keywardTemplate(d){
  const T=keywardTemplate;   // 状態・アクセサを持つ関数自身(以降 T で参照)
  const css=getComputedStyle(document.documentElement);   // :root の計算済みスタイル(base.css のトークン取得用)
  const rgb=(name,fb)=>{                                              // #RRGGBB / rgba(r,g,b,a) → [r,g,b,a]
    const v=css.getPropertyValue(name).trim()||fb;   // トークンの文字列(未定義なら既定値)
    if(/^#[0-9a-f]{6}$/i.test(v)){const c=hx(v);return [c.r,c.g,c.b,1];}
    const n=v.match(/[\d.]+/g)||[];   // rgba(...) 内の数値の並び
    return [+n[0],+n[1],+n[2],n[3]===undefined?1:+n[3]];
  };
  T.active=null;                                                      // 構築・解除のたびに選択を外す
  const core=rgb('--kw-core','rgba(255,255,255,.92)'), ring=rgb('--kw-ring','#ee3a3a');   // core=芯の色 / ring=枠と発光の色
  T.colors={core:core.slice(0,3),coreA:core[3],ring:ring.slice(0,3)};   // coreA = 芯の不透明度
  const btns=[];   // 生成した keyward ボタンの一覧(選択表示の更新用)
  ['desc','desc2','desc3'].forEach(f=>{
    const el=IE('sc-'+f);   // 文章の出力先(.md)
    el.replaceChildren();
    const keys=[];   // 目印の番号 → [用語, keyward のキー]
    const src=infoText(d?d[f]:'').split('"').map((seg,i)=>{
      const key=(i%2===1&&d.keyward)?d.keyward[seg]:undefined;        // 奇数番目＝"…"の中身
      if(key===undefined) return seg;                                 // 通常の文／keyward 未登録の語は文字のまま
      keys.push([seg,key]); return '\u0001'+(keys.length-1)+'\u0002';   // keyward は目印にし、Markdown 変換のあとでボタンに置換
    }).join('');
    if(!src) return;
    mdRender(src,el,n=>{
      const [seg,key]=keys[n];   // seg=用語 / key=ビジュアル要素のキー
      const b=document.createElement('button');   // keyward のボタン
      b.type='button'; b.className='kw-btn'; b.textContent=seg; b.dataset.kw=key;
      b.addEventListener('click',()=>{
        T.active=(T.active===key)?null:key;                           // 後から押したものだけ有効／同じ物は解除
        btns.forEach(x=>{const on=x.dataset.kw===T.active;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});
        playSE();   // ボタン効果音(既存ボタンと同じ鳴らし方)
      });
      btns.push(b); return b;
    });
  });
}
keywardTemplate.active=null;
keywardTemplate.colors={core:[255,255,255],coreA:.92,ring:[238,58,58]};          // 既定値(構築時に base.css から読み直す)
keywardTemplate.on=keys=>keywardTemplate.active!==null&&[].concat(keys).includes(keywardTemplate.active);   // 要素クラスから「自分が選択中か」を問い合わせる
keywardTemplate.col=()=>keywardTemplate.colors;

/* --- 説明の表示内容を入れる ---
   d(DATA の1項目)の title / en / parent / summ / desc〜desc3 / hint を scene-info の各要素へ入れる
   デュアルモニター時は、同じ要素が情報ウィンドウ(上部・1列目)に移っているので、そちらに表示される
   page = true のときはページ用(DATA の 'page-○○')：parent に「目的：」を付けない
*/
function fillInfo(d,page){
  IE('sc-title').textContent=d.title||'';
  IE('sc-en').textContent=d.en||'';
  IE('sc-parent').textContent=d.parent?(page?d.parent:INFO_PARENT_PREFIX+d.parent):'';   // 「目的：分類」の形で表示
  IE('sc-cat').textContent=d.cat||'';
  IE('sc-summ').textContent=infoText(d.summ);
  keywardTemplate(d);   // desc〜desc3 を描画("…" で囲んだ keyward はボタンに置換)
  IE('sc-hint').innerHTML=(d.hint||'').replace('\n','<br>');
  IE('sc-scroll').scrollTop=0;
  infoLevel.set(d);     // 説明の詳しさを初期値(SEG_DEFAULT)へ
  IE('scene-info').style.setProperty('--info-c',d.color||'#C47FFF');   // 影の色＝手法カラー
  infoHub.color(d.color||'#C47FFF');
}

function openScene(id){
  const d=DATA[id]; if(!d) return;
  // UI（scene-info。デュアルモニター時は情報ウィンドウ側を切り替えの演出つきで差し替える）
  infoHub.swap(()=>{fillInfo(d,false); infoHub.mode('scene');});
  sceneInfo.apply();
  sceneView.style.setProperty('--info-c',d.color);          // 収納ボタンの影も同じ色
  sceneView.classList.remove('info-collapsed');   // 毎回、展開した状態で開始
  infoToggleLabel();
  // Show scene
  document.getElementById('tree-view').classList.add('hide');
  sceneView.classList.add('show');
  // Launch viz
  launchViz(d.viz, d.color);
}

/* --- 説明の詳しさ(セグメントコントロール) ---
   Overview = desc / Standard = desc2 / Comprehensive = desc3。押したものだけを展開し、他は収納する
   選択中のボタンをもう一度押すと収納(summ だけの状態)。中身のない説明のボタンは押せない
   旧「より詳しく」の段階表示(infoStage)はこれに置き換え
*/
const infoLevel={
  now:-1,                                   // 展開中の説明(0〜2。-1 = 収納)
  avail:[false,false,false],                // 各説明に中身があるか
  ids:['sc-desc','sc-desc2','sc-desc3'],    // 説明の要素
  btns:[...IE('sc-seg').querySelectorAll('.seg-btn')],   // セグメントのボタン(左から 0〜2)
};

/* --- シーンごとの初期化 ---
   中身のある説明を調べ、初期値(SEG_DEFAULT)を展開。初期値が空なら、中身のある最初の説明を展開
*/
infoLevel.set=function(d){
  this.avail=[d.desc,d.desc2,d.desc3].map(t=>!!infoText(t));
  this.now=this.avail[SEG_DEFAULT]?SEG_DEFAULT:this.avail.indexOf(true);
  IE('sc-seg').hidden=!this.avail.some(Boolean);   // 説明が1つもなければ、セグメントごと出さない
  this.render();
};

/* --- 段階の切り替え ---
   別のボタン → その説明へ切り替え / 展開中のボタン → 収納。切り替えたら説明の先頭が見えるようにする
*/
infoLevel.pick=function(lv){
  if(!this.avail[lv]) return;
  this.now=(this.now===lv)?-1:lv;
  this.render();
  if(this.now>=0){
    const seg=IE('sc-seg'), sc=IE('sc-scroll');   // seg=セグメント / sc=スクロール領域
    if(seg.offsetTop<sc.scrollTop) sc.scrollTop=seg.offsetTop;   // セグメントが上に隠れていたら戻す
  }
};

/* --- 表示の反映 ---
   展開中の説明だけ hidden を外し、ボタンの選択表示(.on / aria-selected)と disabled を合わせる
*/
infoLevel.render=function(){
  this.ids.forEach((id,i)=>{IE(id).hidden=(this.now!==i);});
  this.btns.forEach((b,i)=>{
    const on=this.now===i;   // このボタンが選択中か
    b.classList.toggle('on',on); b.setAttribute('aria-selected',on); b.disabled=!this.avail[i];
  });
};
infoLevel.btns.forEach(b=>b.addEventListener('click',()=>infoLevel.pick(+b.dataset.lv)));

/* 旧「より詳しく」の段階表示。セグメントコントロール(infoLevel)への置き換えでコメントアウト
function infoStage(d){
  infoStage.now=0;
  infoStage.max=[d.desc,d.desc2,d.desc3].findIndex(t=>!infoText(t));
  if(infoStage.max<0) infoStage.max=3;
  infoStage.render();
}
infoStage.now=0;
infoStage.max=0;
infoStage.render=()=>{
  ['sc-desc','sc-desc2','sc-desc3'].forEach((id,i)=>{document.getElementById(id).hidden=!(infoStage.now>i);});
  ['sc-more','sc-more2','sc-more3'].forEach((id,i)=>{document.getElementById(id).hidden=!(infoStage.now===i&&infoStage.max>i);});
};
['sc-more','sc-more2','sc-more3'].forEach(id=>{
  document.getElementById(id).addEventListener('click',()=>{
    infoStage.now++; infoStage.render();
    const el=document.getElementById(['sc-desc','sc-desc2','sc-desc3'][infoStage.now-1]);
    if(el.scrollIntoView) el.scrollIntoView({block:'start',behavior:'smooth'});
  });
});
*/

function closeScene(){
  keywardTemplate();   // keyward の選択を解除
  tipHide();
  sceneIO.clear();     // シーンの入力欄を外す
  infoHub.swap(()=>infoHub.page('tree'));   // 情報ウィンドウをツリーの表示へ
  sceneView.classList.remove('show');
  document.getElementById('tree-view').classList.remove('hide');
  if(activeViz){activeViz.remove();activeViz=null;}
  const wrap=document.getElementById('scene-canvas-wrap');
  // keep header
  const hdr=document.getElementById('scene-header');
  wrap.innerHTML='';
  wrap.appendChild(hdr);
}

document.getElementById('btn-back').addEventListener('click',closeScene);

// leaf nodes only open scene
document.querySelectorAll('.node[data-leaf="1"]').forEach(btn=>{
  btn.addEventListener('click',()=>openScene(btn.dataset.id));
});

/* ── Info node ポップアップ ──
   Info node button(.node-info)にマウスが乗っている間だけ、Scene-info と同じ見た目の説明を表示する
   ・表示内容は DATA.js の同じ data-id のデータ(title / en / parent / cat / summ / desc〜desc3)。Markdown は使わず書式なし(infoPlain)
   ・クリックの機能は持たない(leaf node のみ openScene)。キーボード操作用にフォーカスでも表示
   ・位置はボタンの下中央。画面外にはみ出す場合は内側へ寄せ、下に入り切らなければ上へ置く
   ・デュアルモニター時は情報ウィンドウの上部に出す(位置は CSS が決める)
*/
const infoPopup=IE('info-popup');   // 説明ポップアップ本体
function showInfoPopup(btn){
  const d=DATA[btn.dataset.id]; if(!d) return;   // d=ボタンの data-id に対応する DATA の項目
  if(infoHub.dual&&infoPopup.classList.contains('show')&&infoPopup.dataset.id!==btn.dataset.id) iwLog.add(iwLog.fromInfo());   // 別の node へ直接移った：前の説明をログへ
  infoPopup.dataset.id=btn.dataset.id; iwLog.now('info');   // 情報ウィンドウのログ用に、表示中の項目を覚える
  IE('ip-title').textContent=d.title;
  IE('ip-en').textContent=d.en||'';
  IE('ip-parent').textContent=d.parent||'';
  IE('ip-cat').textContent=d.cat||'';
  const body=IE('ip-body'); body.replaceChildren();   // body=本文(summ / desc 群)の出力先
  [d.summ,d.desc,d.desc2,d.desc3].forEach(t=>{
    if(!infoText(t)) return;
    const el=document.createElement('div'); el.className='info-summ'; infoPlain(t,el); body.append(el);   // el=本文の1ブロック(書式なし)
  });
  infoPopup.style.setProperty('--pop-c',getComputedStyle(btn).getPropertyValue('--ni'));   // 影の色＝そのnodeの基準色
  if(!infoHub.dual){
    const r=btn.getBoundingClientRect(), w=infoPopup.offsetWidth, h=infoPopup.offsetHeight, m=8;   // r=ボタンの矩形 / w,h=ポップアップの大きさ / m=画面端の余白
    let x,y;   // ポップアップの左上座標
    if(btn.dataset.pop==='right'){   // 縦並びのリスト用：ボタンの右横に置く
      x=Math.min(r.right+POPUP_GAP,window.innerWidth-w-m);
      y=Math.max(m,Math.min(r.top+r.height/2-h/2,window.innerHeight-h-m));
    }else{
      x=r.left+r.width/2-w/2; x=Math.max(m,Math.min(x,window.innerWidth-w-m));
      y=r.bottom+POPUP_GAP; if(y+h>window.innerHeight-m) y=Math.max(m,r.top-h-POPUP_GAP);
    }
    infoPopup.style.left=x+'px'; infoPopup.style.top=y+'px';
  }
  infoPopup.classList.add('show'); infoPopup.setAttribute('aria-hidden','false');
}
/* --- info popup を閉じる ---
   デュアルモニター時は、表示していた説明を閉じる前に情報ウィンドウのログへ加える(カーソルが node から離れたとき)
*/
function hideInfoPopup(){
  if(!infoPopup.classList.contains('show')) return;
  if(infoHub.dual) iwLog.add(iwLog.fromInfo());
  infoPopup.classList.remove('show'); infoPopup.setAttribute('aria-hidden','true');
}
document.querySelectorAll('.node-info').forEach(btn=>{
  btn.addEventListener('mouseenter',()=>showInfoPopup(btn));
  btn.addEventListener('mouseleave',hideInfoPopup);
  btn.addEventListener('focus',()=>showInfoPopup(btn));
  btn.addEventListener('blur',hideInfoPopup);
});

/* --- シーン内の要素のポップアップ ---
   sketch から呼び、マウスが乗っている要素の説明を出す(sketchNN の ball / デュアル時の sketchDT の node)
   o = {title, badge, color, toggle:{label,on,onText,offText}, rows:[[項目,値],…], lines:[文字,…]}、x / y = ウィンドウ上のマウス位置
   中身が前回と同じなら作り直さず、位置だけ動かす。デュアルモニター時は情報ウィンドウの下部に出す
*/
const tipPopup=IE('tip-popup');   // シーン内ポップアップ本体
let tipKey='';                    // 前回表示した中身(作り直しを省くため)
let tipLast=null;                 // 前回表示した中身(o。情報ウィンドウのログ用)

/* --- ポップアップの中身を作る ---
   tipShow の o から要素の並びを作る。情報ウィンドウのログ(iwLog)でも同じ形で使う。doc = 要素を作る文書
*/
function tipBuild(o,doc){
  const mk=(tag,cls,txt)=>{const e=doc.createElement(tag); if(cls) e.className=cls; if(txt!==undefined) e.textContent=txt; return e;};   // 要素を作る
  const out=[];   // 中身の要素
  if(o.title){
    const t=mk('div','tip-title',o.title);   // 見出し
    if(o.badge) t.append(mk('span','tip-badge',o.badge));
    out.push(t);
  }
  if(o.toggle){
    const row=mk('div','tip-row'), v=mk('span','v');   // row=1行 / v=値の欄
    const sw=mk('span','tip-sw'+(o.toggle.on?' on':''));   // 含まれている / いない のトグル表示
    sw.append(mk('i'),o.toggle.on?o.toggle.onText:o.toggle.offText);
    v.append(sw); row.append(mk('span','k',o.toggle.label),v); out.push(row);
  }
  (o.rows||[]).forEach(([k,v])=>{const row=mk('div','tip-row'); row.append(mk('span','k',k),mk('span','v',v)); out.push(row);});
  (o.lines||[]).forEach(t=>out.push(mk('div','tip-line',t)));
  return out;
}

/* --- シーン内ポップアップを出す ---
   o = {title, badge, color, toggle, rows, lines, id}。id(なければ title)が同じ間は「同じ対象」とみなし、中身が変わっても表示を更新するだけ
   シングルモニター時はマウスの近く(x, y)に、デュアルモニター時は情報ウィンドウの3列目に出す
*/
function tipShow(o,x,y){
  const key=JSON.stringify(o);   // 今回の中身
  const shown=tipPopup.classList.contains('show');   // 表示中か
  if(infoHub.dual&&shown&&tipLast&&(o.id||o.title)!==(tipLast.id||tipLast.title)) iwLog.add(tipLast);   // 別の対象へ直接移った：前の説明をログへ
  if(key!==tipKey){
    tipKey=key; tipLast=o;
    tipPopup.replaceChildren(...tipBuild(o,tipPopup.ownerDocument));
    tipPopup.style.setProperty('--tip-c',o.color||'#5B8AFF');
  }
  if(!infoHub.dual){
    const w=tipPopup.offsetWidth, h=tipPopup.offsetHeight, m=8;   // 大きさと画面端の余白
    let px=x+TIP_GAP, py=y+TIP_GAP;   // ポップアップの左上
    if(px+w>window.innerWidth-m) px=x-w-TIP_GAP;
    if(py+h>window.innerHeight-m) py=y-h-TIP_GAP;
    tipPopup.style.left=Math.max(m,px)+'px'; tipPopup.style.top=Math.max(m,py)+'px';
  }
  if(!tipPopup.classList.contains('show')) iwLog.now('tip');
  tipPopup.classList.add('show'); tipPopup.setAttribute('aria-hidden','false');
}
function tipHide(){
  if(!tipPopup.classList.contains('show')) return;
  if(infoHub.dual) iwLog.add(tipLast);   // カーソルが対象から離れた：表示していた説明をログへ
  tipPopup.classList.remove('show'); tipPopup.setAttribute('aria-hidden','true');
}

/* ── scene-info 収納・展開 ──
   右中央に突き出た半楕円のボタン(#sc-toggle)で #scene-view の info-collapsed を付け外しする(動きは scene-view.css)
   ・scene-info と、その幅を基準にしている #scene-header の位置が一緒に動く(sketchDT の layerラベル・sketchNN の中心も追従)
   ・SCENE_CLICK_TOGGLE が true のときは、従来どおりシーン(canvas)のクリックでも切り替える
*/
function infoToggleLabel(){   // ボタンの読み上げ名を状態に合わせる
  IE('sc-toggle').setAttribute('aria-label',sceneView.classList.contains('info-collapsed')?'説明パネルを展開':'説明パネルを収納');
}
IE('sc-toggle').addEventListener('click',()=>{
  sceneView.classList.toggle('info-collapsed');
  infoToggleLabel();
});
document.getElementById('scene-canvas-wrap').addEventListener('click',e=>{
  if(!SCENE_CLICK_TOGGLE) return;
  if(e.target.closest('#scene-header')) return;
  sceneView.classList.toggle('info-collapsed');
  infoToggleLabel();
});

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   DUAL MONITOR(情報ウィンドウ = infoMonitor)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
/* ── 実装目的(duoMonitor を調整するときは、この内容を基準にする) ──
   大学の卒業制作として、以前から次の2点を目指していた
   ①sketch を単画面で大々的に表示し、説明と画面を被らせない
   ②マウスなど世俗的なインターフェースを廃し、より作品の雰囲気に合った体験にする
   そのため、sketch 表示用の通常モニターと、タッチパネル式ディスプレイを併用する
   ・sketch(本体ウィンドウ)は通常モニター、情報ページ(情報ウィンドウ)はタッチパネルモニターに出す
   ・作者が行う初期設定(開始画面のトグル・全画面表示)以外の操作は、すべてタッチパネルで行えるようにする
     (情報ウィンドウ中央の「疑似マウス」で本体画面のカーソルを動かし、ホバー・クリックを再現する)

   ── 情報ウィンドウの構成(横に3分割。列の間に線は引かず、地続きに見せる) ──
   ・上部(3列を横断)：タイトル(title / en / parent)と概要(summ)。シーンを開いている間は「ツリーに戻る」もここに出す(本体画面のものは隠す)
   ・1列目：説明(セグメント + desc〜desc3 + hint)。ページの説明(DATA の 'page-○○' の desc)。中身がなければ表示しない
   ・2列目：疑似マウス(青い線で上下左右に分けた球。🌐 を球にしたもの)。チュートリアルから登場する
            開始画面では、球の代わりに「始める」をここに出す(本体画面の「始める」とカーソルは隠す)
   ・3列目：ログ。表示中の説明(info popup / tip popup)を最上段か最下段(LOG_NOW_POS)に出し続け、
            カーソルが対象から離れたときにログへ加える。シーンの中の変化(文章・回答・分岐など)も加える。
            新しいログは下に足し、古いものは上へ押し上げて薄くする。ページ・シーンが変わると一新
   ・最下部(3列を横断)：入力欄。シーンが sceneIO.set で登録したドロップダウンを並べ、送信でシーンへデータを渡す
   ・ページ・シーンの切り替え時は、疑似マウス以外のパーツが上下左右の端へ引っ込み、また出てくる(infoHub.swap)
*/
const dualToggle=document.getElementById('dual-toggle');   // 開始画面のトグル
const infoHub={
  win:null,                                 // 情報ウィンドウ(開いていなければ null)
  moved:[],                                 // 情報ウィンドウへ移した要素と元の位置({node, parent, next})
  pending:null,                             // 切り替えの演出中に、最後に頼まれた差し替え
  timer:0,                                  // 切り替えの演出のタイマー
  get dual(){return !!(this.win&&!this.win.closed);},
};
const IW=id=>infoHub.dual?infoHub.win.document.getElementById(id):null;   // 情報ウィンドウの要素(開いていなければ null)

/* --- 情報ウィンドウを開く ---
   トグルのクリック(ユーザー操作)の中で呼ぶ。ポップアップブロックで開けなければ false
   ウィンドウは about:blank に CSS だけを読み込んで作るので、file:// で開いても本体から中身を操作できる
   scene-info の見出し・概要・説明、info popup / tip popup を、3列の構成の中へ移す(元の位置は moved に控え、閉じたら戻す)
*/
infoHub.open=function(){
  if(this.dual){this.win.focus(); return true;}
  const ww=DUAL_WIN_FIT_SCREEN?screen.availWidth:DUAL_WIN_W, wh=DUAL_WIN_FIT_SCREEN?screen.availHeight:DUAL_WIN_H;   // 開くときの幅・高さ(デスクトップに合わせる)
  const w=window.open('',DUAL_WIN_NAME,`popup=yes,left=0,top=0,width=${ww},height=${wh}`);   // 新しいウィンドウ
  if(!w) return false;
  // 本体と同じ CSS。読める規則は <style> に写す(<link> の読み込みを待たずに確実に効く)。読めないもの(Google Fonts・file:// で開いたとき)は <link> で読む
  const links=[...document.styleSheets].map(sh=>{
    try{ return `<style>${[...sh.cssRules].map(r=>r.cssText).join('\n')}</style>`; }
    catch(e){ return sh.href?`<link rel="stylesheet" href="${sh.href}">`:''; }
  }).join('');
  w.document.open();
  w.document.write(`<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${DUAL_WIN_TITLE}</title>${links}</head><body class="info-window">
<div id="iw-root" data-mode="start" data-now="${LOG_NOW_POS}">
  <div id="iw-head" class="iw-part"><button id="iw-back" type="button">${IE('btn-back').textContent}</button></div>
  <div id="iw-cols">
    <div id="iw-c1" class="iw-part"><div id="iw-c1-scroll"></div></div>
    <div id="iw-c2"><canvas id="iw-pad" aria-label="疑似マウス"></canvas><div class="iw-pad-hint">${VM_PAD_HINT}</div><div id="iw-start-slot"></div></div>
    <div id="iw-c3" class="iw-part"><div id="iw-log"></div><div id="iw-now"></div></div>
  </div>
  <form id="iw-input" class="iw-part" autocomplete="off"></form>
</div>
<button id="iw-fs" type="button">${DUAL_FS_LABEL}</button></body></html>`);
  w.document.close();
  this.win=w;
  const d=w.document;   // 情報ウィンドウの文書
  d.getElementById('iw-fs').addEventListener('click',()=>this.fullscreen());
  d.getElementById('iw-back').addEventListener('click',()=>IE('btn-back').click());   // ツリーに戻る(本体のボタンをクリックしたことにする。シーンを開いている間だけ表示)
  if(DUAL_OTHER_SCREEN) this.toOtherScreen(w);
  hideInfoPopup(); tipHide();
  // 要素を3列の構成へ移す
  const si=IE('scene-info');   // 本体の scene-info(要素を移したあとは空の箱として残る)
  this.moved=[];
  const mv=(node,dest)=>{ if(!node) return; this.moved.push({node,parent:node.parentNode,next:node.nextSibling}); dest.append(node); };   // 元の位置を控えて移す
  mv(si.querySelector('.info-header'),d.getElementById('iw-head'));
  mv(IE('sc-summ'),d.getElementById('iw-head'));
  mv(IE('sc-seg'),d.getElementById('iw-c1-scroll'));
  mv(si.querySelector('.info-descs'),d.getElementById('iw-c1-scroll'));
  mv(IE('sc-hint'),d.getElementById('iw-c1-scroll'));
  mv(infoPopup,d.getElementById('iw-now'));
  mv(tipPopup,d.getElementById('iw-now'));
  infoPopup.style.left=''; infoPopup.style.top=''; tipPopup.style.left=''; tipPopup.style.top='';
  // 開始画面の「始める」(本体の「始める」をクリックしたことにする)
  const src=document.querySelector('#start-view .n-start');   // 本体の「始める」
  const sb=d.createElement('button');   // 情報ウィンドウの「始める」
  sb.type='button'; sb.className='node n-start iw-start';
  sb.setAttribute('style',src.getAttribute('style')||'');   // 天体テクスチャの個体差(seedTexture の値)をそろえる
  sb.innerHTML=`<div class="n-label">${IW_START_LABEL}</div>`;
  glowNode(sb);
  sb.addEventListener('click',()=>src.click());
  d.getElementById('iw-start-slot').append(sb);
  document.body.classList.add('dual');
  document.body.classList.toggle('vm-hide-cursor',VM_HIDE_CURSOR);
  iwPad.init(d.getElementById('iw-pad'));
  vMouse.show(true);
  sceneIO.render();
  if(sceneView.classList.contains('show')){ this.mode('scene'); this.color(getComputedStyle(IE('scene-info')).getPropertyValue('--info-c').trim()); }
  else this.page(document.body.dataset.page||'start');
  w.addEventListener('pagehide',()=>this.restore());   // 閉じられたら戻す(document.write の後に登録する)
  ['mousemove','mousedown','keydown','wheel','touchstart','pointerdown'].forEach(ev=>{   // 情報ウィンドウの操作も「操作あり」に数える
    w.addEventListener(ev,()=>{lastOperatedAt=Date.now();},{passive:true});
  });
  return true;
};

/* --- 別のモニターへ移す ---
   Window Management API(window.getScreenDetails)で本体と別の画面を探し、その画面いっぱいにウィンドウを移す
   非対応のブラウザ・許可されなかったとき・モニターが1枚のときは何もしない(手でドラッグして移す)
*/
infoHub.toOtherScreen=function(w){
  if(!('getScreenDetails' in window)) return;
  window.getScreenDetails().then(sd=>{
    const other=sd.screens.find(sc=>sc!==sd.currentScreen);   // 本体と別の画面
    if(!other||w.closed) return;
    w.moveTo(other.availLeft,other.availTop);
    w.resizeTo(other.availWidth,other.availHeight);
  }).catch(()=>{});
};

/* --- 情報ウィンドウを全画面にする ---
   全画面への切り替えは、そのウィンドウ自身の中での操作(クリック)が必要なため、右上のボタンから呼ぶ
*/
infoHub.fullscreen=function(){
  if(!this.dual) return;
  const el=this.win.document.documentElement;   // 情報ウィンドウの文書全体
  if(el.requestFullscreen) el.requestFullscreen().catch(()=>{});
};

/* --- 情報ウィンドウを閉じる --- */
infoHub.close=function(){
  const w=this.win;   // 閉じるウィンドウ
  this.restore();
  if(w&&!w.closed) w.close();
};

/* --- 要素を本体へ戻す ---
   moved に控えた元の位置へ、移したときと逆の順に戻す。トグルも OFF に合わせ、疑似マウスを隠す
*/
infoHub.restore=function(){
  if(!this.win) return;
  this.win=null;
  clearTimeout(this.timer); this.timer=0;
  if(this.pending){const f=this.pending; this.pending=null; f();}   // 演出中だった差し替えは、すぐ済ませる
  for(let i=this.moved.length-1;i>=0;i--){const {node,parent,next}=this.moved[i]; parent.insertBefore(node,next&&next.parentNode===parent?next:null);}
  this.moved=[];
  hideInfoPopup(); tipHide();
  document.body.classList.remove('dual','vm-hide-cursor');
  vMouse.show(false);
  iwPad.stop();
  dualToggle.checked=false;
};

/* --- 表示の種類 ---
   iw-root の data-mode を start / tutorial / tree / scene にする(どのパーツを出すかは dual.css が決める)
*/
infoHub.mode=function(m){
  const r=IW('iw-root'); if(r) r.dataset.mode=m;
};

/* --- 手法カラー --- 見出しカードの影・セグメントの選択色に使う(--info-c) */
infoHub.color=function(c){
  const r=IW('iw-root'); if(r&&c) r.style.setProperty('--info-c',c);
};

/* --- ページの表示 ---
   シーンを開いていない間の内容。DATA の 'page-' + name を見出し・概要・1列目の説明に入れる
*/
infoHub.page=function(name){
  if(!this.dual) return;
  const d=DATA['page-'+name]||{title:'ML-COSMOS'};   // ページの項目
  fillInfo(d,true);
  this.mode(name);
};

/* --- 切り替えの演出 ---
   update(中身の差し替え)を、パーツが画面の端へ引っ込んでいる間に行い、また出てくる(疑似マウスは動かさない)
   演出中に次の差し替えが頼まれたら、最後のものだけを行う。情報ウィンドウが無ければすぐ行う
   ログは一新する：引っ込み始めた時点にあったログだけを消す(新しいシーンが setup などで出したログは残す)
*/
infoHub.swap=function(update){
  if(!this.dual){update(); return;}
  this.pending=update;
  if(this.timer) return;
  const r=IW('iw-root');   // 情報ウィンドウの全体
  r.classList.add('iw-leave');
  iwLog.markOld();
  this.timer=setTimeout(()=>{
    this.timer=0;
    const f=this.pending; this.pending=null;
    if(f) f();
    iwLog.clearOld();
    if(this.dual){ const rr=IW('iw-root'); void rr.offsetWidth; rr.classList.remove('iw-leave'); }   // 引っ込んだ位置から戻す
  },IW_SWAP_MS);
};

dualToggle.addEventListener('change',()=>{
  if(dualToggle.checked){ if(!infoHub.open()) dualToggle.checked=false; }   // 開けなければ OFF に戻す
  else infoHub.close();
});
window.addEventListener('pagehide',()=>{if(infoHub.dual) infoHub.win.close();});   // 本体を閉じたら情報ウィンドウも閉じる

/* ── 3列目：ログ ──
   ・表示中の説明(#iw-now の中の info popup / tip popup)は、カーソルが対象に乗っている間ずっと表示し、
     対象から離れたとき(hideInfoPopup / tipHide、または別の対象へ直接移ったとき)にログへ加える(2026.12.08 変更。以前は指を離したとき)
   ・シーンの中の変化(自動で作られた文章・回答・分岐など)は、各 sketch が sceneLog で加える
   ・ログは #iw-log の下に足していき、古いものほど上へ押し上げられ、LOG_FADE ずつ薄くなる(LOG_MIN_ALPHA 未満で消す)
   ・ログの中身は tipBuild で作り直す(info popup は DATA の title / en / summ から)
*/
const iwLog={
  src:'',                                   // 最後に表示し始めた説明の種類('info' / 'tip')
  last:'',                                  // 最後にログへ加えた中身(同じものを続けて加えないため)
};

/* --- 表示し始めた説明の種類を覚える --- info popup / tip popup のどちらが後から出たか(両方出ているときに記録する方) */
iwLog.now=function(kind){this.src=kind;};

/* --- info popup の中身を、ログ用の中身(o)にする --- DATA の title / en / summ から作る。項目が無ければ null */
iwLog.fromInfo=function(){
  const d=DATA[infoPopup.dataset.id]; if(!d) return null;   // 表示中の項目
  return {title:d.title,badge:d.en||'',color:getComputedStyle(infoPopup).getPropertyValue('--pop-c').trim()||'#C47FFF',lines:[infoText(d.summ).replace(/"/g,'')]};
};

/* --- ログに加える --- o = tipShow と同じ形の中身 */
iwLog.add=function(o){
  const box=IW('iw-log'); if(!box||!o) return;
  const key=JSON.stringify(o);   // 中身の比較用
  if(key===this.last) return;
  this.last=key;
  const doc=box.ownerDocument, item=doc.createElement('div');   // ログの1件
  item.className='iw-log-item';
  item.style.setProperty('--tip-c',o.color||'#5B8AFF');
  item.append(...tipBuild(o,doc));
  box.append(item);
  while(box.children.length>LOG_MAX) box.firstElementChild.remove();
  this.fade();
};

/* --- 古さに合わせて薄くする --- 新しいものから順に 1, 1−LOG_FADE, … */
iwLog.fade=function(){
  const box=IW('iw-log'); if(!box) return;
  const items=[...box.children];   // ログの全件(古い順)
  items.forEach((el,i)=>{
    const a=1-(items.length-1-i)*LOG_FADE;   // 不透明度
    if(a<LOG_MIN_ALPHA) el.remove(); else el.style.opacity=a.toFixed(2);
  });
};


/* --- シーンの変化をログへ ---
   sketch から呼ぶ。o = tipShow と同じ形(title / badge / color / lines)。デュアルモニター時だけ情報ウィンドウのログへ加える
   (例：sketchNN の質問・選ばれた単語・回答、sketchDT の分岐・葉・完成、各 sketch の反復やエピソード)
*/
function sceneLog(o){ if(infoHub.dual) iwLog.add(o); }

/* --- 一新 --- ページ・シーンが変わったとき
   markOld：切り替えの演出が始まった時点のログを控える / clearOld：控えたログだけを消す(演出中に加わったログは残す)
*/
iwLog.old=[];                               // 切り替えで消すログ(要素)
iwLog.markOld=function(){
  const box=IW('iw-log'); this.old=box?[...box.children]:[];
};
iwLog.clearOld=function(){
  this.old.forEach(el=>el.remove()); this.old=[];
  this.last='';
  this.fade();
};

/* ── 最下部：入力欄(sceneIO) ──
   シーン(sketch)がユーザーから受け取りたいデータを、ドロップダウンの組み合わせで入力させる仕組み
   ・sketch の setup で sceneIO.set(spec) を呼ぶ。シーンを閉じると外れる(closeScene / launchViz)
   ・spec = {title:欄の名前, fields:[{key, label, options}], preview:(値)=>文字, submit:(値)=>ログの中身 o または null, button:送信の文字}
     options = [[値, 表示], …] または (今の値)=>[[値, 表示], …](ほかの欄の選択で中身が変わるとき)
     value = 最初に選んでおく値(省略時は先頭の選択肢)
   ・送信すると submit を呼び、返ってきた o をログ(3列目)へ加える
   ・今後ほかの手法にもインタラクティブな入力を足すときは、この形で sketch 側から登録する(例：sketchDT.js / sketchNN.js)
   ・情報ウィンドウが無いとき(シングルモニター)は表示しない
*/
const sceneIO={spec:null};

/* --- 登録・解除 --- sketch の setup から登録し、シーンを閉じると外す。どちらも入力欄を作り直す */
sceneIO.set=function(spec){this.spec=spec; this.render();};
sceneIO.clear=function(){this.spec=null; this.render();};

/* --- 入力欄を作る ---
   ドロップダウンを並べ、選択が変わるたびに、ほかの欄の選択肢とプレビューを作り直す
*/
sceneIO.render=function(){
  const form=IW('iw-input'); if(!form) return;
  form.replaceChildren();
  const sp=this.spec; if(!sp) return;
  const doc=form.ownerDocument;   // 情報ウィンドウの文書
  const mk=(tag,cls,txt)=>{const e=doc.createElement(tag); if(cls) e.className=cls; if(txt!==undefined) e.textContent=txt; return e;};   // 要素を作る
  const sels={};   // key → select 要素
  const vals=()=>{const v={}; for(const k in sels) v[k]=sels[k].value; return v;};   // 今の値
  form.append(mk('span','iw-in-title',sp.title||'入力'));
  sp.fields.forEach(f=>{
    const lab=mk('label','iw-in-field'), sel=mk('select');   // 項目名 + ドロップダウン
    lab.append(mk('span','iw-in-label',f.label),sel);
    sels[f.key]=sel; form.append(lab);
  });
  const pv=mk('span','iw-in-preview');   // 入力内容のプレビュー
  const btn=mk('button','iw-in-send',sp.button||IW_SEND_LABEL); btn.type='submit';
  form.append(pv,btn);
  const fill=()=>{   // 選択肢を作り直す(選んでいた値は、残っていれば保つ)
    const v=vals();
    sp.fields.forEach(f=>{
      const sel=sels[f.key], opts=typeof f.options==='function'?f.options(v):f.options;   // その欄の選択肢
      const keep=sel.value;
      sel.replaceChildren(...opts.map(([val,t])=>{const o=mk('option','',t); o.value=String(val); return o;}));
      if(opts.some(([val])=>String(val)===keep)) sel.value=keep;
      else if(f.value!==undefined&&opts.some(([val])=>String(val)===String(f.value))) sel.value=String(f.value);   // 最初に選んでおく値(sketchDBSCAN の ε など)
      v[f.key]=sel.value;
    });
    pv.textContent=sp.preview?sp.preview(vals()):'';
    btn.disabled=sp.fields.some(f=>!sels[f.key].value);
  };
  form.onchange=fill;
  form.onsubmit=e=>{
    e.preventDefault();
    playSE();
    const o=sp.submit(vals());   // シーンへ渡す。戻り値はログの中身
    if(o) iwLog.add(o);
    fill();
  };
  fill();
};

/* ── 疑似マウス(本体画面のカーソル) ──
   情報ウィンドウ中央の球(iwPad)の操作を受けて、本体画面に丸いカーソル(#vcursor)を出し、マウスの代わりのイベントを送る
   ・移動：カーソルの下の要素へ mouseover / mouseenter / pointerenter / mousemove / pointermove(と、離れた要素へ leave)を送る
     p5 は window の mousemove から mouseX / mouseY を計算するので、sketch のホバー判定もそのまま動く
   ・クリック：mousedown / mouseup / click を送る(pointerdown は送らない：sketchNN のドラッグ回転は普通のマウス用)
   ・CSS の :hover は合成イベントでは付かないので、代わりにカーソルの下の要素へ .v-hover を付ける(nodes.css などで :hover と同じ扱い)
*/
const vMouse={
  x:window.innerWidth/2, y:window.innerHeight/2,   // カーソルの位置(本体画面の座標)
  el:null,                                  // カーソルの要素
  chain:[],                                 // カーソルの下の要素と、その祖先(内側から)
  target:null,                              // カーソルの真下の要素
};

/* --- 表示の切り替え --- 情報ウィンドウを開いている間だけ出す */
vMouse.show=function(on){
  if(!this.el){
    this.el=document.createElement('div'); this.el.id='vcursor'; this.el.setAttribute('aria-hidden','true');
    document.body.append(this.el);
  }
  this.el.classList.toggle('on',on);
  if(on) this.place(); else this.leaveAll();
};

/* --- カーソルを置く ---
   画面の内側に収めて要素を動かす。位置は CSS の translate プロパティで決める
   (transform に入れると、押している間の縮小(scale)が位置にも掛かり、カーソルが左上へずれていた。2026.12.08 修正)
*/
vMouse.place=function(){
  this.x=Math.max(0,Math.min(window.innerWidth-1,this.x));
  this.y=Math.max(0,Math.min(window.innerHeight-1,this.y));
  if(this.el) this.el.style.translate=`${this.x}px ${this.y}px`;
};

/* --- 合成イベントを送る --- */
vMouse.fire=function(el,type,bubbles){
  if(!el) return;
  const o={bubbles,cancelable:true,composed:true,view:window,clientX:this.x,clientY:this.y,screenX:this.x,screenY:this.y,button:0,buttons:this.down?1:0};   // イベントの内容
  el.dispatchEvent(type.startsWith('pointer')?new PointerEvent(type,{...o,pointerId:99,pointerType:'mouse',isPrimary:true}):new MouseEvent(type,o));
};

/* --- 動かす --- dx / dy = 本体画面での移動量(px) */
vMouse.moveBy=function(dx,dy){
  this.x+=dx; this.y+=dy;
  this.place();
  this.refresh();
};

/* --- カーソルの下を調べ直す ---
   真下の要素が変わったら、離れた要素へ leave、新しく入った要素へ enter を送り、.v-hover を付け替える。最後に move を送る
*/
vMouse.refresh=function(){
  if(!infoHub.dual) return;
  const t=document.elementFromPoint(this.x,this.y);   // カーソルの真下の要素(#vcursor は pointer-events:none なので含まれない)
  const chain=[]; for(let e=t;e;e=e.parentElement) chain.push(e);   // 真下の要素と祖先
  if(t!==this.target){
    this.fire(this.target,'mouseout',true);
    this.chain.filter(e=>!chain.includes(e)).forEach(e=>{e.classList.remove('v-hover'); this.fire(e,'mouseleave',false); this.fire(e,'pointerleave',false);});
    this.fire(t,'mouseover',true);
    chain.filter(e=>!this.chain.includes(e)).reverse().forEach(e=>{e.classList.add('v-hover'); this.fire(e,'mouseenter',false); this.fire(e,'pointerenter',false);});
    this.target=t; this.chain=chain;
  }
  this.fire(t,'mousemove',true); this.fire(t,'pointermove',true);
};

/* --- 何にも乗っていない状態にする --- 情報ウィンドウを閉じたとき */
vMouse.leaveAll=function(){
  this.fire(this.target,'mouseout',true);
  this.chain.forEach(e=>{e.classList.remove('v-hover'); this.fire(e,'mouseleave',false); this.fire(e,'pointerleave',false);});
  this.chain=[]; this.target=null;
};

/* --- 押す・離す --- 指が球に触れている間、カーソルを押した見た目にする */
vMouse.press=function(on){
  this.down=on;
  if(this.el) this.el.classList.toggle('down',on);
};

/* --- クリック --- カーソルの真下の要素へ mousedown / mouseup / click を送り、波紋を出す */
vMouse.click=function(){
  this.refresh();
  const t=this.target; if(!t) return;
  this.down=true;  this.fire(t,'mousedown',true);
  this.down=false; this.fire(t,'mouseup',true);
  this.fire(t,'click',true);
  if(this.el){ this.el.classList.remove('tap'); void this.el.offsetWidth; this.el.classList.add('tap'); }   // クリックの波紋
  setTimeout(()=>this.refresh(),60);   // クリックで画面が変わったときのために調べ直す
};
window.addEventListener('resize',()=>{if(infoHub.dual) vMouse.place();});

/* ── 2列目：疑似マウスの球(iwPad) ──
   🌐 を球にしたもの：暗い球に、青い線で経線(縦)と緯線(横)を描く。正面の経線と赤道(上下左右に分ける線)は太く
   ・3D は使わず、2D canvas に球面上の円を正射影して描く(手前は濃く、奥は薄く)。軽量化のため、動いたときだけ描き直す
   ・指(またはカーソル)を球に置いて動かすと、本体画面のカーソルが動き、球も指の向きに回る。離すと回転は少し惰性で続く
   ・軽く叩く(触れてから VM_TAP_MS 以内に、VM_TAP_PX 以内の移動で離す)とクリック
*/
const iwPad={
  cv:null, ctx:null,                        // 球の canvas と描画コンテキスト
  yaw:.35, pitch:-.42,                      // 球の回転(横 / 縦。rad。縦は少し上から見下ろす)
  vy:0, vp:0,                               // 惰性の回転の速さ
  hold:null,                                // 触れている指の情報({id, x, y, sx, sy, t})
  dirty:true, raf:0, ro:null,               // 描き直しが必要か / アニメーションの番号 / 大きさの監視
};

/* --- 準備 --- */
iwPad.init=function(cv){
  this.cv=cv; this.ctx=cv.getContext('2d');
  const w=cv.ownerDocument.defaultView;   // 情報ウィンドウ
  this.ro=new w.ResizeObserver(()=>{this.resize();});
  this.ro.observe(cv);
  cv.addEventListener('pointerdown',e=>this.down(e));
  cv.addEventListener('pointermove',e=>this.move(e));
  cv.addEventListener('pointerup',e=>this.up(e,false));
  cv.addEventListener('pointercancel',e=>this.up(e,true));
  cv.addEventListener('contextmenu',e=>e.preventDefault());   // 長押しのメニューを出さない
  this.resize();
};

/* --- 片付け --- 情報ウィンドウを閉じたとき、大きさの監視をやめて参照を外す */
iwPad.stop=function(){
  if(this.ro) this.ro.disconnect();
  this.ro=null; this.cv=null; this.ctx=null; this.hold=null; this.raf=0;
};

/* --- 大きさ --- 表示の大きさ × 画素密度(上限 2)で canvas を作り直す */
iwPad.resize=function(){
  const cv=this.cv; if(!cv) return;
  const dpr=Math.min(2,cv.ownerDocument.defaultView.devicePixelRatio||1);   // 画素密度
  const s=Math.max(1,Math.round(cv.clientWidth*dpr));   // 1辺の画素数
  if(cv.width!==s){cv.width=s; cv.height=s;}
  this.dirty=true; this.kick();
};

/* --- 球の中か --- 中心からの距離が半径以内(+少し)なら true */
iwPad.inside=function(e){
  const r=this.cv.getBoundingClientRect(), R=r.width*.42;   // 球の半径(描画と同じ比率)
  return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=R*1.08;
};

/* --- 触れた・動かした・離した ---
   down：球の中に触れたら捕まえ、カーソルを押した状態に / move：指の移動量 × VM_GAIN でカーソルを動かし、球を回す
   up：触れてから VM_TAP_MS 以内・移動 VM_TAP_PX 以内で離したときだけクリック(説明のログへの追加は、カーソルが対象から離れたとき)
*/
iwPad.down=function(e){
  if(this.hold||!this.inside(e)) return;
  e.preventDefault();
  try{this.cv.setPointerCapture(e.pointerId);}catch(err){}
  this.hold={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()};
  this.vy=0; this.vp=0;
  vMouse.press(true);
  vMouse.refresh();
  this.dirty=true; this.kick();
};
iwPad.move=function(e){
  const h=this.hold; if(!h||e.pointerId!==h.id) return;
  const dx=e.clientX-h.x, dy=e.clientY-h.y;   // 前回からの移動量
  h.x=e.clientX; h.y=e.clientY;
  vMouse.moveBy(dx*VM_GAIN,dy*VM_GAIN);
  this.vy=dx*VM_ROT; this.vp=-dy*VM_ROT;
  this.yaw+=this.vy; this.pitch=Math.max(-VM_PITCH_MAX,Math.min(VM_PITCH_MAX,this.pitch+this.vp));
  this.dirty=true; this.kick();
};
iwPad.up=function(e,cancel){
  const h=this.hold; if(!h||e.pointerId!==h.id) return;
  this.hold=null;
  vMouse.press(false);
  const tap=!cancel&&Math.hypot(e.clientX-h.sx,e.clientY-h.sy)<=VM_TAP_PX&&performance.now()-h.t<=VM_TAP_MS;   // 軽く叩いたか
  if(tap) vMouse.click();
  this.dirty=true; this.kick();
};

/* --- 描き直しの予約 --- 動きがある間だけアニメーションを回す */
iwPad.kick=function(){
  if(this.raf||!this.cv) return;
  const w=this.cv.ownerDocument.defaultView;   // 情報ウィンドウ
  this.raf=w.requestAnimationFrame(()=>{
    this.raf=0;
    if(!this.cv) return;
    if(!this.hold&&(Math.abs(this.vy)>1e-4||Math.abs(this.vp)>1e-4)){   // 惰性の回転
      this.yaw+=this.vy; this.pitch=Math.max(-VM_PITCH_MAX,Math.min(VM_PITCH_MAX,this.pitch+this.vp)); this.vy*=VM_INERTIA; this.vp*=VM_INERTIA; this.dirty=true;
    }
    if(this.dirty){this.dirty=false; this.draw();}
    if(this.hold||Math.abs(this.vy)>1e-4||Math.abs(this.vp)>1e-4) this.kick();
  });
};

/* --- 球を描く ---
   球面上の円(経線 4 本・緯線 5 本)を yaw → pitch の順に回して正射影する。z > 0(手前)は濃く、奥は薄く
*/
iwPad.draw=function(){
  const c=this.ctx, S=this.cv.width, cx=S/2, cy=S/2, R=S*.42;   // c=描画 / S=1辺 / 球の中心と半径
  const on=!!this.hold;                                         // 触れているか
  c.clearRect(0,0,S,S);
  // 外側の光(触れている間は強く)
  const g0=c.createRadialGradient(cx,cy,R*.9,cx,cy,R*1.18);
  g0.addColorStop(0,`rgba(91,138,255,${on?.38:.16})`); g0.addColorStop(1,'rgba(91,138,255,0)');
  c.fillStyle=g0; c.beginPath(); c.arc(cx,cy,R*1.18,0,Math.PI*2); c.fill();
  // 球の本体(左上から光が当たる)
  const g1=c.createRadialGradient(cx-R*.38,cy-R*.42,R*.05,cx,cy,R);
  g1.addColorStop(0,'rgba(64,86,150,1)'); g1.addColorStop(.55,'rgba(16,24,52,1)'); g1.addColorStop(1,'rgba(5,8,20,1)');
  c.fillStyle=g1; c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.fill();
  // 経線・緯線
  const cyw=Math.cos(this.yaw), syw=Math.sin(this.yaw), cp=Math.cos(this.pitch), sp=Math.sin(this.pitch);
  const rot=(x,y,z)=>{const x1=x*cyw+z*syw, z1=-x*syw+z*cyw; return [x1,y*cp-z1*sp,y*sp+z1*cp];};   // 横回転 → 縦回転
  const N=72;   // 円1周の分割数
  const circle=(fn,w,a)=>{   // fn(t) = 球面上の点 / w=線の太さ / a=手前の濃さ
    const front=new Path2D(), back=new Path2D();
    let prev=null;
    for(let i=0;i<=N;i++){
      const [x,y,z]=rot(...fn(i/N*Math.PI*2)), px=cx+x*R, py=cy-y*R, f=z>=0;   // 画面上の点 / 手前か
      if(prev&&prev.f===f) (f?front:back).lineTo(px,py); else (f?front:back).moveTo(px,py);
      prev={f};
    }
    c.lineWidth=w*S/400;
    c.strokeStyle=`rgba(91,138,255,${a*.22})`; c.stroke(back);
    c.strokeStyle=`rgba(91,138,255,${a})`; c.shadowColor='rgba(91,138,255,.8)'; c.shadowBlur=on?6*S/400:3*S/400; c.stroke(front); c.shadowBlur=0;
  };
  [-60,-30,30,60].forEach(d=>{const la=d*Math.PI/180, r=Math.cos(la), y=Math.sin(la); circle(t=>[r*Math.cos(t),y,r*Math.sin(t)],1.2,.55);});   // 緯線
  [45,135].forEach(d=>{const lo=d*Math.PI/180; circle(t=>[Math.cos(t)*Math.cos(lo),Math.sin(t),Math.cos(t)*Math.sin(lo)],1.2,.55);});        // 経線(斜め)
  circle(t=>[Math.cos(t),0,Math.sin(t)],2.4,.95);                 // 赤道(左右に分ける)
  circle(t=>[0,Math.sin(t),Math.cos(t)],2.4,.95);                 // 正面の経線(上下に分ける)
  circle(t=>[Math.cos(t),Math.sin(t),0],2.4,.95);                 // 横の経線
  // 縁の光と、つや
  c.lineWidth=1.5*S/400; c.strokeStyle=`rgba(140,170,255,${on?.75:.4})`; c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.stroke();
  const g2=c.createRadialGradient(cx-R*.42,cy-R*.48,0,cx-R*.42,cy-R*.48,R*.42);
  g2.addColorStop(0,'rgba(255,255,255,.22)'); g2.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g2; c.beginPath(); c.arc(cx,cy,R,0,Math.PI*2); c.fill();
};

/* ── ページ遷移 ──
   start(開始画面)/ tutorial / tree(ツリー)を切り替える。
   表示は body[data-page] と、各ページの show / hide クラスで決まる(見た目は pages.css)
   ・[data-go] を持つボタンをクリックすると、その値のページへ遷移
   ・チュートリアルの4個目のボタンの遷移先とラベルは、ファイル先頭の設定(TUTORIAL_EXIT_TO / TUTORIAL_EXIT_LABEL)
*/
function showPage(name){
  const prev=document.body.dataset.page;   // 切り替え前のページ
  document.body.dataset.page=name;
  document.getElementById('start-view').classList.toggle('show',name==='start');
  document.getElementById('tutorial-view').classList.toggle('show',name==='tutorial');
  document.getElementById('tree-view').classList.toggle('hide',name!=='tree');
  hideInfoPopup();
  if(name==='start') dualToggle.checked=infoHub.dual;   // トグルの表示を実際の状態に合わせる
  if(infoHub.dual){
    infoHub.swap(()=>infoHub.page(name));   // 情報ウィンドウをそのページの表示へ
    if(name==='tutorial'&&prev==='start'){ vMouse.x=window.innerWidth/2; vMouse.y=window.innerHeight/2; vMouse.place(); }   // 疑似マウスの登場：カーソルは画面中央から
    document.body.classList.toggle('vm-hide-cursor',VM_HIDE_CURSOR);
    setTimeout(()=>vMouse.refresh(),650);   // ページの切り替え(.5s)のあと、カーソルの下を調べ直す
  }
  if(name==='tree') setTimeout(()=>radialTree.layout(),50);   // 固定→通常配置で大きさが変わるため再計算
}
const tutExit=document.getElementById('tut-exit');   // チュートリアルの4個目のボタン
tutExit.dataset.go=TUTORIAL_EXIT_TO;
tutExit.querySelector('.n-label').textContent=TUTORIAL_EXIT_LABEL;
document.querySelectorAll('[data-go]').forEach(btn=>{
  btn.addEventListener('click',()=>showPage(btn.dataset.go));
});
showPage(START_PAGE);

/* ── スタート画面へ戻る ──
   ・左上のアイコン(.logo / .home-btn)のクリック、または IDLE_LIMIT_MS の間まったく操作がないと、HOME_PAGE へ戻る
   ・シーンが開いていれば先に閉じる(closeScene)。HOME_PAGE にいる間は何もしない
   ・操作＝マウス移動・クリック・キー入力・ホイール・タッチ(情報ウィンドウでの操作も含む)
*/
function goHome(){
  if(sceneView.classList.contains('show')) closeScene();   // シーン表示中は先に閉じる
  showPage(HOME_PAGE);
}
document.querySelectorAll('.logo,.home-btn').forEach(el=>{el.addEventListener('click',goHome);});
let lastOperatedAt=Date.now();   // 最後に操作された時刻(ms)
['mousemove','mousedown','keydown','wheel','touchstart'].forEach(ev=>{
  window.addEventListener(ev,()=>{lastOperatedAt=Date.now();},{passive:true});
});
setInterval(()=>{
  if(infoHub.win&&infoHub.win.closed) infoHub.restore();   // pagehide を取りこぼしたときの保険
  if(document.body.dataset.page!==HOME_PAGE&&Date.now()-lastOperatedAt>=IDLE_LIMIT_MS) goHome();
},1000);

/* ── 天体テクスチャの個体差 ──
   .node ごとに、縞の傾き(--tex-tilt)・ノイズ1マスの幅と高さ(--nw / --nh)・クレーター3つの位置と大きさ(--cNx / --cNy / --cNs)を CSS 変数へ入れる
   ・乱数は data-id(なければクラス名+連番)から作る擬似乱数なので、開き直しても同じ見た目
   ・見た目の組み立ては texture.css
*/
function seedTexture(){
  document.querySelectorAll('.node').forEach((el,i)=>{
    let x=0;   // 擬似乱数の種(文字列から作る)
    for(const ch of (el.dataset.id||el.className)+i) x=(x*31+ch.charCodeAt(0))%100003;
    const rnd=()=>{x=Math.sin(x+1)*10000; return x-Math.floor(x);};   // 0〜1 の擬似乱数
    el.style.setProperty('--tex-tilt',(TEX_TILT_MIN+rnd()*(TEX_TILT_MAX-TEX_TILT_MIN)).toFixed(1)+'deg');
    el.style.setProperty('--nw',(TEX_NOISE_MIN+rnd()*(TEX_NOISE_MAX-TEX_NOISE_MIN)).toFixed(1)+'px');   // ノイズ1マスの幅
    el.style.setProperty('--nh',(TEX_NOISE_MIN+rnd()*(TEX_NOISE_MAX-TEX_NOISE_MIN)).toFixed(1)+'px');   // 同・高さ
    for(let k=1;k<=3;k++){   // k=クレーターの番号
      el.style.setProperty('--c'+k+'x',(12+rnd()*76).toFixed(1)+'%');
      el.style.setProperty('--c'+k+'y',(12+rnd()*76).toFixed(1)+'%');
      el.style.setProperty('--c'+k+'s',(10+rnd()*(k===1?16:10)).toFixed(1)+'%');
    }
  });
}
seedTexture();

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   VIZ LAUNCHER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
function launchViz(type, color){
  const wrap=document.getElementById('scene-canvas-wrap');
  const hdr=document.getElementById('scene-header');
  // clear
  if(activeViz){activeViz.remove();activeViz=null;}
  sceneIO.clear();   // 前のシーンの入力欄を外す(新しい sketch が setup で登録し直す)
  const existing=[...wrap.children].filter(c=>c!==hdr);
  existing.forEach(c=>c.remove());

  const sketches={
    dt:sketchDT, rf:sketchRF, svm:sketchSVM, nn:sketchNN,
    linreg:sketchLinReg, kmeans:sketchKMeans, dbscan:sketchDBSCAN,
    pca:sketchPCA, tsne:sketchTSNE, apriori:sketchApriori,
    qlearn:sketchQLearn, pg:sketchPG, selfsl:sketchSelfSL
  };
  const fn=sketches[type];
  if(fn) activeViz=new p5(p=>fn(p,color,wrap));
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   VISUALIZATION SKETCHES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const hx=h=>({r:parseInt(h.slice(1,3),16),g:parseInt(h.slice(3,5),16),b:parseInt(h.slice(5,7),16)});
