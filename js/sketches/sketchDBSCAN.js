/* ── DBSCAN ──
   架空の駅前(星見台駅)を歩く人たち(humanPoint)を、DBSCAN で「混雑地帯」に分けて見せる
   ・地図：改札・タクシー乗り場・バス停・駐輪場・交差点(横断歩道と信号)・大通り・商店街などを、薄い線と文字で背景として描く(MAP_CACHE に一度だけ描いて使い回す)
   ・humanPoint：出発地から目的地まで、通り道(NODES / EDGES のグラフ)を最短経路で歩き、目的地に着くと消える
     時間とともに少しずつ現れ、電車が着くと改札からまとめて出てくる。信号待ち・タクシー待ち・バス待ちで自然に人だかりができる
   ・各 humanPoint は半径 ε の円を持ち、DBSCAN(自分を含めて ε 以内に MinPts 人以上 = コア点)で色を変える
       stateCrowding = コア点(--obs-blue) / stateBorder = コア点の ε 以内にいる境界点(--pulsar) / stateOutlier = 外れ値・平時(白)
       (2026.12.15 変更：混雑を赤で示すと keyward の赤い発光と見分けにくいため、平時 = 白、混雑 = 青・黄にした)
   ・クラスタごとに、全員を囲む最小の円(Welzl)を --obs-blue の線で描く(混雑地帯)。カーソルを当てると「混雑地帯」と表示
   ・地図は常にフルスクリーンを基準に作る：地点の位置は画面の幅・高さに対する比率で持ち、横幅を WORLD_W(m)に固定して、
     縦の長さ(world_H)を canvas の縦横比に合わせる。拡大・縮小・縦横比の違いがあっても、地図が常に画面全体を埋める(はみ出し・余白なし)。
     シングルモニター時は左側パネルが地図の上に重なる
   ・humanPoint にカーソルを合わせるとポップアップ(出発地・目的地・周囲の人数)。カーソルを動かすまで、その humanPoint についていく
   ・keyward連動：eps(ε の円) / data(全員) / group(混雑地帯の円) / noise(外れ値) / core(コア点) / border(境界点)
     keywardTemplate.on(キー) が true の間は白＋赤枠の発光色で描画(色は base.css の --kw-core / --kw-ring)
   ・情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：電車の到着・バスの発車・混雑地帯の発生と解消・設定の変更・人の追加
   ・ユーザーの入力(デュアルモニター時。mainTree.js の sceneIO)：ε・MinPts の変更と、出発地・目的地・人数を選んだ humanPoint の追加
   ・画面のクリックで humanPoint を追加する仕組みは、シングル・デュアルモニターとも無効(p.mousePressed をコメントアウト。2026.12.15)
   ・軽量化：登場できる人数の上限 MAX_HUMANS / 近傍探索は一辺 ε のグリッド / DBSCAN は DB_EVERY フレームごと /
     光の点は色ごとに先に描いた画像(スプライト)を貼る / ε の円は色ごとに1本のパスでまとめて描く
*/
function sketchDBSCAN(p,col,wrap){

  /* ── 設定 ── */
  const HEADER_H=44;                      // #scene-header の高さ(css の --header-h と合わせる)
  const WORLD_W=160;                      // 地図の横幅(m)。縦の長さ world_H は canvas の縦横比から決める(setWorld)
  const ASPECT_RANGE=[.4,1];              // 地図の縦横比(高さ/幅)の範囲(極端な形のウィンドウで地図が潰れないように)
  const EPS_INIT=6;                       // ε の初期値(m)
  const MINPTS_INIT=5;                    // MinPts の初期値(自分を含めて数える。scikit-learn の min_samples と同じ)
  const EPS_CHOICES=[3,4,5,6,7,8,10,12];  // 入力欄の ε の選択肢(m)
  const MINPTS_CHOICES=[2,3,4,5,6,7,8,10];// 入力欄の MinPts の選択肢
  const ADD_CHOICES=[0,1,3,5,10];         // 入力欄の追加人数の選択肢(0 = 追加しない)
  const ADD_INIT=5;                       // 追加人数の初期値
  const MAX_HUMANS=140;                   // 同時に登場できる humanPoint の上限
  const PREWARM_S=30;                     // 開いた時点で、すでに何秒ぶん人が歩いている状態にするか
  const SIM_SPEED=1;                      // 時間の進む速さ(歩く速さ・各間隔に掛かる倍率。2026.12.15 に 2.2 → 1)
  const WALK_MIN=.8, WALK_MAX=1.2;        // 歩く速さ(m/s。2026.12.15 に 1.1〜1.5 → .8〜1.2)
  const LANE_W=2.4;                       // 通り道の幅(m。人ごとに左右へずれる最大量)
  const CROWD_SLOW=.07;                   // 周囲の人数1人あたりの減速の強さ(混むほど遅くなる)
  const SLOW_MIN=.45;                     // 減速の下限(歩く速さに対する比率)
  const SPAWN_MS=1100;                    // ふだんの人が現れる間隔(ms。地図上の時間)
  const TRAIN_MS=17000;                   // 電車が着く間隔(ms)
  const TRAIN_N=[10,18];                  // 電車1本で改札から出てくる人数[最小, 最大]
  const TRAIN_GAP_MS=160;                 // 改札から続けて出てくる間隔(ms)
  const GATE_W=8;                         // 改札の幅(m。電車の人はこの幅に広がって出てくる)
  const SIGNAL_GREEN_MS=7000;             // 横断歩道の青信号の長さ(ms)
  const SIGNAL_RED_MS=11000;              // 同・赤信号の長さ(ms)
  const TAXI_MS=3800;                     // タクシーが1台出る間隔(ms。列の先頭が1人消える)
  const BUS_MS=24000;                     // バスが来る間隔(ms。待っている人がまとめて消える)
  const QUEUE_GAP=1.1;                    // タクシー待ちの列の間隔(m)
  const DB_EVERY=2;                       // DBSCAN を計算し直すフレーム間隔
  const ZONE_PAD=.35;                     // 混雑地帯の円の余白(ε に対する比率)
  const ZONE_EASE=.15;                    // 混雑地帯の円が新しい位置・大きさへ寄っていく速さ(1フレームあたり)
  const ZONE_LOG_MS=1500;                 // 混雑地帯の数が変わってからログに出すまでの時間(ms。短い出入りは記録しない)
  const DOT_R=3.6;                        // humanPoint の半径(px)
  const HOVER_PX=10;                      // humanPoint にカーソルが乗ったとみなす距離(px)
  const T_FADE=450;                       // 現れる・消えるときのフェードの長さ(ms)
  const EPS_ALPHA=.16;                    // ε の円の線の不透明度
  // 地点(出発地・目的地になる場所)。x, y は地図の幅・高さに対する比率。w = 目的地に選ばれやすさ
  const PLACES={
    gateC :{name:'中央改札',     x:.40, y:.21, w:3},
    gateE :{name:'東改札',       x:.70, y:.21, w:2},
    taxi  :{name:'タクシー乗り場',x:.18, y:.47, w:2},
    bus   :{name:'バス停',       x:.64, y:.58, w:2},
    bike  :{name:'駐輪場',       x:.05, y:.40, w:1},
    shop  :{name:'南口商店街',   x:.50, y:.985,w:3},
    office:{name:'オフィス街',   x:.985,y:.70, w:3},
    home  :{name:'住宅街',       x:.015,y:.70, w:2},
  };
  // 通り道の曲がり角(人が通るだけの点)
  const WAYPOINTS={A:[.40,.31],B:[.70,.31],C:[.20,.33],D:[.55,.45],H:[.86,.40],SW:[.12,.70],SM:[.50,.70],SE:[.86,.70],CT:[.50,.77],CB:[.50,.93]};
  // 通り道(つながっている点の組)。CT-CB は信号のある横断歩道
  const EDGES=[['gateC','A'],['gateE','B'],['A','B'],['A','C'],['A','D'],['B','D'],['B','H'],['C','taxi'],['C','bike'],['bike','SW'],
               ['taxi','SW'],['D','bus'],['bus','SM'],['D','SM'],['H','SE'],['SW','SM'],['SM','SE'],['SW','home'],['SE','office'],
               ['SM','CT'],['CT','CB'],['CB','shop']];
  const CROSSING=['CT','CB'];             // 横断歩道の両端
  const ROAD_Y=[.79,.91];                 // 大通りの上端・下端(比率)
  const STATION_NAME='星見台駅';          // 駅の名前(架空)

  /* ── 色 ── base.css の変数から読む(読めなければ同じ値) */
  const cssCol=(name,fb)=>{const v=getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(v)?v:fb;};   // CSS 変数の色(#rrggbb)
  const toRGB=h=>{const c=hx(h); return [c.r,c.g,c.b];};   // #rrggbb → [r,g,b]
  const C_WHITE=[235,240,255];                            // 外れ値・平時(既定の色)
  const C_BLUE=toRGB(cssCol('--obs-blue','#5B8AFF'));      // コア点・混雑地帯
  const C_YELLOW=toRGB(cssCol('--pulsar','#FFD166'));      // 境界点
  const C_RED=toRGB(cssCol('--red-dwarf','#FF6B6B'));      // 赤信号
  const C_GREEN=toRGB(cssCol('--quantum','#06D6A0'));     // 青信号
  const STATES={                                           // 状態ごとの色・名前・keyward のキー
    stateCrowding:{c:C_BLUE,   label:'コア点(混雑)', kw:'core'},
    stateBorder:  {c:C_YELLOW,label:'境界点',       kw:'border'},
    stateOutlier: {c:C_WHITE,  label:'外れ値',       kw:'noise'},
  };
  const rgba=(c,al)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,al))})`;   // [r,g,b] と不透明度 → CSS の色
  const rgbHex=c=>'#'+c.map(v=>(v|0).toString(16).padStart(2,'0')).join('');               // [r,g,b] → #rrggbb

  /* ── 状態 ── */
  let eps=EPS_INIT;                       // 今の ε(m)
  let minPts=MINPTS_INIT;                 // 今の MinPts
  let humans=[];                          // 登場中の humanPoint(消えかけを含む)
  let hid=0;                              // humanPoint の通し番号
  let simT=0;                             // 地図上の時間(ms)
  let nextSpawn=0, nextTrain=4000, nextTaxi=0, nextBus=BUS_MS*.6;   // 次に人が現れる・電車が着く・タクシーが出る・バスが来る時刻
  let trainGate='gateC';                  // 次の電車の人が出てくる改札
  let pending=[];                         // 電車から出てくる予定の人({at, from})
  let taxiQueue=[];                       // タクシー待ちの列(先頭から順)
  let flashes=[];                         // 地点の光の輪({x, y, at, c})
  let zones=[];                           // 混雑地帯の円(表示用。{x,y,r,tx,ty,tr,a,n,core,border,alive})
  let clusterCount=0;                     // 今の混雑地帯の数
  let zoneLog={n:0,since:0};              // ログに出した混雑地帯の数と、数が変わった時刻
  let frame=0;                            // DBSCAN の間引き用のフレーム数
  let quiet=false;                        // ログを出さない(開いた直後の早回しの間)
  let pin=null, pinMX=-1, pinMY=-1;       // ポップアップを出している humanPoint と、そのときのマウス位置
  let zoneHover=null;                     // カーソルが乗っている混雑地帯
  let cnv=null;                           // p5 の canvas
  let L={s:6,ox:0,oy:0,infoW:0};          // 地図の表示(s = 1m あたりの px / ox, oy = 地図の左上 / infoW = 左側パネルの右端)
  let mapCache=null, mapKey='';           // 地図の背景の画像と、描いたときの大きさ
  let sprites={};                         // 光の点の画像(色ごと)

  /* ── 地点の座標(m) ── */
  let world_H=WORLD_W*.625;               // 地図の縦の長さ(m。初期値はフルスクリーン 1440×900 の比率)
  const NODES={};                         // 地点・曲がり角の名前 → {x, y}(m)

  /* --- 地点の座標を決める ---
     PLACES / WAYPOINTS の比率に、地図の横幅・縦の長さを掛けて NODES(m)に入れる
  */
  function placeNodes(){
    Object.entries(PLACES).forEach(([k,v])=>{NODES[k]={x:v.x*WORLD_W,y:v.y*world_H};});
    Object.entries(WAYPOINTS).forEach(([k,[x,y]])=>{NODES[k]={x:x*WORLD_W,y:y*world_H};});
  }
  placeNodes();
  const NODE_IDS=Object.keys(NODES);      // 点の名前の一覧
  const PLACE_IDS=Object.keys(PLACES);    // 地点の名前の一覧
  const isCrossing=(a,b)=>CROSSING.includes(a)&&CROSSING.includes(b);   // 横断歩道の区間か

  /* --- 経路表を作る ---
     通り道のグラフで全点間の最短経路を Floyd–Warshall で求め、「a から b へ行くとき次に進む点」を NEXT に持つ
  */
  const NEXT={};                          // NEXT[a][b] = a から b へ向かうとき次に進む点
  (function buildRoutes(){
    const D={};                           // 点の間の距離(m)
    NODE_IDS.forEach(a=>{D[a]={}; NEXT[a]={}; NODE_IDS.forEach(b=>{D[a][b]=a===b?0:Infinity; NEXT[a][b]=a===b?a:null;});});
    EDGES.forEach(([a,b])=>{const d=Math.hypot(NODES[a].x-NODES[b].x,NODES[a].y-NODES[b].y); D[a][b]=D[b][a]=d; NEXT[a][b]=b; NEXT[b][a]=a;});
    NODE_IDS.forEach(k=>NODE_IDS.forEach(i=>NODE_IDS.forEach(j=>{
      if(D[i][k]+D[k][j]<D[i][j]){D[i][j]=D[i][k]+D[k][j]; NEXT[i][j]=NEXT[i][k];}
    })));
  })();

  /* --- 経路 ---
     a から b までに通る点を順に並べる(a と b を含む)
  */
  function route(a,b){
    const out=[a];                        // 通る点
    let c=a;                              // 今いる点
    while(c!==b&&NEXT[c][b]){c=NEXT[c][b]; out.push(c);}
    return out;
  }

  /* --- 重みつきで地点を選ぶ ---
     PLACES の w の比率で1つ選ぶ。except に入っている地点は選ばない
  */
  function pickPlace(except){
    const ids=PLACE_IDS.filter(k=>!except.includes(k));   // 候補
    let t=p.random(ids.reduce((s,k)=>s+PLACES[k].w,0));    // くじの値
    for(const k of ids){t-=PLACES[k].w; if(t<=0) return k;}
    return ids[ids.length-1];
  }

  /* --- 一番近い点 --- 地図上の位置(m)から、一番近い地点・曲がり角を返す */
  function nearestNode(x,y){
    let best=NODE_IDS[0], bd=Infinity;    // 一番近い点と、その距離
    NODE_IDS.forEach(k=>{const d=Math.hypot(NODES[k].x-x,NODES[k].y-y); if(d<bd){bd=d; best=k;}});
    return best;
  }

  /* --- 信号 --- 地図上の時間から、横断歩道が青かどうかを返す */
  const signalGreen=()=>(simT%(SIGNAL_GREEN_MS+SIGNAL_RED_MS))<SIGNAL_GREEN_MS;

  /* ── humanPoint ──
     出発地 from から目的地 to まで、route の点を順にたどって歩く。道の左右には人ごとの lane だけずれて歩く
     mode = walk(歩く) / wait(信号待ち) / queue(タクシー待ちの列) / busWait(バス待ち)
     目的地に着くと消える(タクシー乗り場・バス停では、乗るまで待ってから消える)
  */
  class humanPoint{
    constructor(from,to,start){
      this.id=++hid;                      // 通し番号
      this.from=from; this.to=to;         // 出発地・目的地(地点の名前。クリックで追加した人の出発地は 'click')
      const first=from==='click'?nearestNode(start.x,start.y):from;   // 最初に向かう点
      this.path=route(first,to);          // 通る点の並び
      this.seg=from==='click'?-1:0;       // 今の区間(path[seg] → path[seg+1]。-1 = 最初の点へ向かっている)
      this.lane=(p.random()-.5)*LANE_W;   // 道の中央からのずれ(m)
      this.speed=p.random(WALK_MIN,WALK_MAX);   // 歩く速さ(m/s)
      this.sway=p.random(Math.PI*2);      // ふらつきの位相
      const s0=start||{x:NODES[from].x+p.random(-1,1),y:NODES[from].y+p.random(-1,1)};   // 現れる位置
      this.x=s0.x; this.y=s0.y;
      this.mode='walk';                   // 動きの種類
      this.waitPos=null;                  // 待つ場所(信号待ち・バス待ち)
      this.state='stateOutlier';          // DBSCAN の結果(stateCrowding / stateBorder / stateOutlier)
      this.nb=0;                          // ε 以内にいるほかの人の数(自分を除く)
      this.cid=-1;                        // 属しているクラスタの番号(-1 = なし)
      this.born=simT;                     // 現れた時刻
      this.dieAt=0;                       // 消え始めた時刻(0 = 登場中)
    }
    get alive(){return !this.dieAt;}
    get fromName(){return this.from==='click'?'クリックした場所':PLACES[this.from].name;}
    get toName(){return PLACES[this.to].name;}
    /* --- 今向かっている位置 --- 区間の終点を、区間に直角な向きへ lane だけずらした点 */
    target(){
      if(this.seg<0) return NODES[this.path[0]];
      const a=NODES[this.path[this.seg]], b=NODES[this.path[this.seg+1]];   // 区間の始点・終点
      const len=Math.hypot(b.x-a.x,b.y-a.y)||1;                             // 区間の長さ
      const k=this.seg+1===this.path.length-1?.3:1;                         // 目的地の手前ではずれを小さくする
      return {x:b.x-(b.y-a.y)/len*this.lane*k,y:b.y+(b.x-a.x)/len*this.lane*k};
    }
    /* --- 位置を進める --- dt = 地図上の経過時間(s)。混んでいるほど遅くなる */
    update(dt){
      if(!this.alive) return;
      const slow=Math.max(SLOW_MIN,1/(1+CROWD_SLOW*this.nb));   // 混み具合による減速
      const v=this.speed*slow*dt;                                // この間に進める距離(m)
      let t;                                                     // 向かう位置
      if(this.mode==='walk') t=this.target();
      else if(this.mode==='queue') t=queueSlot(taxiQueue.indexOf(this));
      else t=this.waitPos;
      if(this.mode==='wait'&&signalGreen()) this.mode='walk';
      const dx=t.x-this.x, dy=t.y-this.y, d=Math.hypot(dx,dy);   // 向かう位置までの差と距離
      if(d>1e-3){const m=Math.min(d,v); this.x+=dx/d*m; this.y+=dy/d*m;}
      if(this.mode==='walk'&&d<.6) this.arrive();
    }
    /* --- 曲がり角・目的地に着いた ---
       次の区間へ進む。次が横断歩道で赤信号なら、手前で待つ。最後の点なら目的地に応じて消える・並ぶ・待つ
    */
    arrive(){
      this.seg++;
      if(this.seg<this.path.length-1){
        const a=this.path[this.seg], b=this.path[this.seg+1];   // 次の区間の始点・終点
        if(isCrossing(a,b)&&!signalGreen()){
          const side=NODES[a].y<NODES[b].y?-1:1;                 // 歩道側(横断歩道の手前)の向き
          this.mode='wait';
          this.waitPos={x:NODES[a].x+p.random(-3.5,3.5),y:NODES[a].y+side*p.random(0,2.6)};
        }
        return;
      }
      if(this.to==='taxi'){this.mode='queue'; taxiQueue.push(this); return;}
      if(this.to==='bus'){this.mode='busWait'; this.waitPos={x:NODES.bus.x+p.random(-3,3),y:NODES.bus.y+p.random(-1.5,2.2)}; return;}
      this.die();
    }
    /* --- 消える --- フェードを始め、DBSCAN の対象から外す */
    die(){
      if(this.dieAt) return;
      this.dieAt=simT;
      if(pin===this) pin=null;
    }
    /* --- 不透明度 --- 現れるときと消えるときのフェード */
    alpha(){
      const a=Math.min(1,(simT-this.born)/T_FADE);   // 現れるときの濃さ
      return this.dieAt?a*Math.max(0,1-(simT-this.dieAt)/T_FADE):a;
    }
    get gone(){return this.dieAt&&simT-this.dieAt>T_FADE;}
    get kwKeys(){return ['data',STATES[this.state].kw];}   // keyward「データ」と、状態ごとの「コア点 / 境界点 / 外れ値」に対応
  }

  /* --- タクシー待ちの列の位置 --- 先頭(k=0)がタクシー乗り場で、うしろの人ほど西へ並ぶ */
  const queueSlot=k=>({x:NODES.taxi.x-Math.max(0,k)*QUEUE_GAP,y:NODES.taxi.y+Math.max(0,k)*QUEUE_GAP*.12});

  /* --- 登場中の人数 --- */
  const aliveCount=()=>humans.reduce((n,h)=>n+(h.alive?1:0),0);

  /* --- humanPoint を加える ---
     上限 MAX_HUMANS に達していれば加えずに null を返す
  */
  function spawn(from,to,start){
    if(aliveCount()>=MAX_HUMANS) return null;
    const h=new humanPoint(from,to||pickPlace(from==='click'?[]:[from]),start);   // 加える人
    humans.push(h);
    return h;
  }

  /* --- 地点を光らせる --- 電車の到着・バスの発車などの合図(光の輪が広がる) */
  const flashAt=(id,c)=>flashes.push({x:NODES[id].x,y:NODES[id].y,at:simT,c});

  /* --- 時間で起こること ---
     ふだんの人の出現・電車の到着(改札からまとめて出てくる)・タクシーの発車・バスの発車を、地図上の時間 simT で進める
  */
  function schedule(){
    if(simT>=nextSpawn){
      nextSpawn=simT+SPAWN_MS*p.random(.5,1.5);
      const from=pickPlace([]);           // 出発地(どこからでも)
      spawn(from);
    }
    if(simT>=nextTrain){
      nextTrain=simT+TRAIN_MS*p.random(.85,1.15);
      const n=Math.floor(p.random(TRAIN_N[0],TRAIN_N[1]+1));   // 降りてくる人数
      for(let i=0;i<n;i++) pending.push({at:simT+i*TRAIN_GAP_MS*p.random(.6,1.4),from:trainGate});
      flashAt(trainGate,C_BLUE);
      if(!quiet) sceneLog({title:'電車が到着',badge:PLACES[trainGate].name,color:rgbHex(C_BLUE),lines:[`${n} 人が改札から出てきます`,`登場中 ${aliveCount()} / ${MAX_HUMANS} 人`]});
      trainGate=trainGate==='gateC'?'gateE':'gateC';
    }
    pending=pending.filter(q=>{
      if(q.at>simT) return true;
      const g=NODES[q.from];              // 出てくる改札
      spawn(q.from,pickPlace(['gateC','gateE']),{x:g.x+p.random(-GATE_W/2,GATE_W/2),y:g.y+p.random(0,1.5)});   // 電車の人は改札の幅に広がって出てきて、改札以外へ向かう
      return false;
    });
    if(simT>=nextTaxi){
      nextTaxi=simT+TAXI_MS;
      const front=taxiQueue[0];           // 列の先頭
      if(front&&Math.hypot(front.x-NODES.taxi.x,front.y-NODES.taxi.y)<1.2){taxiQueue.shift(); front.die(); flashAt('taxi',C_YELLOW);}
    }
    if(simT>=nextBus){
      nextBus=simT+BUS_MS*p.random(.9,1.1);
      const riders=humans.filter(h=>h.alive&&h.mode==='busWait');   // 乗る人
      riders.forEach(h=>h.die());
      flashAt('bus',C_YELLOW);
      if(riders.length&&!quiet) sceneLog({title:'バスが発車',badge:PLACES.bus.name,color:rgbHex(C_YELLOW),lines:[`${riders.length} 人が乗っていきました`]});
    }
  }

  /* ── DBSCAN ──
     登場中の humanPoint について、一辺 ε のグリッドで近傍を探し、
     ①自分を含めて ε 以内に MinPts 人以上いればコア点 ②コア点どうしを幅優先でつないでクラスタにする
     ③コア点の ε 以内にいるコア点以外を境界点、どれにも入らない人を外れ値にする
  */
  function runDBSCAN(){
    const hs=humans.filter(h=>h.alive);   // 対象の人
    const grid=new Map();                 // グリッドのマス → その中の人
    const key=(i,j)=>i*100003+j;          // マスの番号
    hs.forEach(h=>{const k=key(Math.floor(h.x/eps),Math.floor(h.y/eps)); if(!grid.has(k)) grid.set(k,[]); grid.get(k).push(h);});
    const nbs=new Map();                  // 人 → ε 以内の人(自分を含む)
    const e2=eps*eps;                     // ε の2乗
    hs.forEach(h=>{
      const gi=Math.floor(h.x/eps), gj=Math.floor(h.y/eps), out=[];   // 自分のマスと、見つけた近傍
      for(let i=gi-1;i<=gi+1;i++) for(let j=gj-1;j<=gj+1;j++){
        const cell=grid.get(key(i,j)); if(!cell) continue;
        cell.forEach(q=>{const dx=q.x-h.x, dy=q.y-h.y; if(dx*dx+dy*dy<=e2) out.push(q);});
      }
      nbs.set(h,out);
      h.nb=out.length-1; h.core=out.length>=minPts; h.cid=-1;
    });
    const clusters=[];                    // クラスタごとの人
    hs.forEach(h=>{
      if(!h.core||h.cid>=0) return;
      const cid=clusters.length, members=[h], queue=[h];   // 新しいクラスタの番号・人・調べる順番
      h.cid=cid;
      for(let qi=0;qi<queue.length;qi++){
        nbs.get(queue[qi]).forEach(n=>{
          if(n.cid>=0) return;
          n.cid=cid; members.push(n);
          if(n.core) queue.push(n);       // コア点だけが、さらに先へつなぐ
        });
      }
      clusters.push(members);
    });
    hs.forEach(h=>{h.state=h.core?'stateCrowding':(h.cid>=0?'stateBorder':'stateOutlier');});
    updateZones(clusters);
  }

  /* --- 最小包含円(Welzl のアルゴリズム、反復版) ---
     点の集合をすべて含む最小の円 {x, y, r} を返す。順番をばらばらにすると平均 O(n) で求まる
  */
  function minCircle(pts){
    const a=p.shuffle(pts.map(h=>({x:h.x,y:h.y})));   // 点(順番をばらばらに)
    const inC=(c,q)=>Math.hypot(q.x-c.x,q.y-c.y)<=c.r+1e-6;
    const c2=(u,v)=>({x:(u.x+v.x)/2,y:(u.y+v.y)/2,r:Math.hypot(u.x-v.x,u.y-v.y)/2});
    const c3=(u,v,w)=>{
      const d=2*(u.x*(v.y-w.y)+v.x*(w.y-u.y)+w.x*(u.y-v.y));   // 3点の外接円の分母(0 なら一直線)
      if(Math.abs(d)<1e-9){const cs=[c2(u,v),c2(v,w),c2(u,w)]; return cs.reduce((m,c)=>c.r>m.r?c:m);}
      const uu=u.x*u.x+u.y*u.y, vv=v.x*v.x+v.y*v.y, ww=w.x*w.x+w.y*w.y;
      const x=(uu*(v.y-w.y)+vv*(w.y-u.y)+ww*(u.y-v.y))/d, y=(uu*(w.x-v.x)+vv*(u.x-w.x)+ww*(v.x-u.x))/d;
      return {x,y,r:Math.hypot(u.x-x,u.y-y)};
    };
    let c=null;                           // 今の円
    for(let i=0;i<a.length;i++){
      if(c&&inC(c,a[i])) continue;
      c={x:a[i].x,y:a[i].y,r:0};
      for(let j=0;j<i;j++){
        if(inC(c,a[j])) continue;
        c=c2(a[i],a[j]);
        for(let k=0;k<j;k++) if(!inC(c,a[k])) c=c3(a[i],a[j],a[k]);
      }
    }
    return c;
  }

  /* --- 混雑地帯の円を更新する ---
     クラスタごとの最小包含円(+余白)を目標にし、前のフレームの円のうち一番近いものを引き継いでなめらかに動かす
     引き継ぎ先のない円は現れ、なくなった円は薄れて消える。数が変わったらログを出す準備をする
  */
  function updateZones(clusters){
    const targets=clusters.map(m=>{
      const c=minCircle(m);               // 全員を囲む最小の円
      const core=m.filter(h=>h.core).length;   // コア点の数
      return {x:c.x,y:c.y,r:c.r+eps*ZONE_PAD,n:m.length,core,border:m.length-core};
    });
    zones.forEach(z=>{z.alive=false;});
    targets.forEach(t=>{
      let best=null, bd=Infinity;         // 引き継ぐ円と、その距離
      zones.forEach(z=>{if(z.taken) return; const d=Math.hypot(z.tx-t.x,z.ty-t.y); if(d<Math.max(z.tr,t.r)&&d<bd){bd=d; best=z;}});
      if(!best){best={x:t.x,y:t.y,r:t.r*.6,a:0}; zones.push(best);}
      Object.assign(best,{tx:t.x,ty:t.y,tr:t.r,n:t.n,core:t.core,border:t.border,alive:true,taken:true});
    });
    zones.forEach(z=>{z.taken=false;});
    if(clusters.length!==clusterCount){clusterCount=clusters.length; zoneLog.since=simT;}
  }

  /* --- 混雑地帯の数の変化をログへ ---
     数が変わってから ZONE_LOG_MS 続いたときだけ出す(出たり消えたりをくり返すときに、ログが埋まらないように)
  */
  function logZones(){
    if(quiet||clusterCount===zoneLog.n||simT-zoneLog.since<ZONE_LOG_MS) return;
    const live=zones.filter(z=>z.alive);  // 今ある混雑地帯
    const big=live.reduce((m,z)=>Math.max(m,z.n),0);   // 一番大きい混雑地帯の人数
    sceneLog({title:clusterCount>zoneLog.n?'混雑地帯が発生':'混雑地帯が解消',badge:`${clusterCount} か所`,color:rgbHex(C_BLUE),
      lines:[clusterCount?`いちばん大きい混雑地帯は ${big} 人`:'いま混雑している場所はありません',`ε = ${eps} m ・ MinPts = ${minPts}`]});
    zoneLog.n=clusterCount;
  }

  /* ── 表示 ── */

  /* --- 地図の表示位置を決める ---
     地図の縦の長さを canvas の縦横比に合わせ(setWorld)、canvas 全体にちょうど収まる倍率で置く
     (2026.12.15 変更：以前は左側パネルと見出しを避けて、余白つきで収めていた。infoW はホバーの判定と文字の位置にだけ使う)
  */
  function calcMap(){
    const el=document.getElementById('scene-info');   // 左側パネル(デュアルモニター時は中身が情報ウィンドウへ移っている)
    L.infoW=(el&&!infoHub.dual)?Math.max(0,el.getBoundingClientRect().right-(cnv?cnv.elt.getBoundingClientRect().left:0)):0;
    setWorld(p.height/Math.max(1,p.width));
    L.s=Math.max(p.width/WORLD_W,p.height/world_H);
    L.ox=(p.width-WORLD_W*L.s)/2; L.oy=(p.height-world_H*L.s)/2;
  }
  const sx=x=>L.ox+x*L.s, sy=y=>L.oy+y*L.s;

  /* --- 地図の縦の長さを画面に合わせる ---
     canvas の縦横比(高さ/幅)から world_H を決め直し、地点と、歩いている人・待つ場所・混雑地帯の円の縦位置を同じ比率で伸び縮みさせる
  */
  function setWorld(aspect){
    const nh=WORLD_W*Math.min(ASPECT_RANGE[1],Math.max(ASPECT_RANGE[0],aspect));   // 新しい縦の長さ(m)
    if(Math.abs(nh-world_H)<1e-6) return;
    const k=nh/world_H;                   // 縦の伸び縮みの比率
    humans.forEach(h=>{h.y*=k; if(h.waitPos) h.waitPos.y*=k;});
    zones.forEach(z=>{z.y*=k; z.ty*=k;});
    flashes.forEach(f=>{f.y*=k;});
    world_H=nh; placeNodes(); mapKey='';
  }   // 地図上の位置(m) → 画面の位置(px)

  /* --- 地図の背景を描く ---
     大通り・横断歩道・駅舎と改札・ロータリー・タクシー乗り場・バス停・駐輪場・街区・通り道・地点の名前を、薄い色で画像に描いておく
     大きさ(L.s)が変わったときだけ描き直す
  */
  function buildMap(){
    const k=L.s.toFixed(3)+'x'+world_H.toFixed(2);   // 描いたときの大きさ
    if(mapCache&&k===mapKey) return;
    mapKey=k;
    const dpr=window.devicePixelRatio||1, W=WORLD_W*L.s, H=world_H*L.s;   // 画素密度と地図の大きさ(px)
    const cv=mapCache||document.createElement('canvas');                  // 背景の画像
    cv.width=Math.ceil(W*dpr); cv.height=Math.ceil(H*dpr);
    const g=cv.getContext('2d');          // 背景の描画コンテキスト
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
    const X=u=>u*W, Y=v=>v*H;             // 比率 → px
    const line='rgba(160,185,255,.13)', faint='rgba(160,185,255,.05)', text='rgba(200,215,255,.38)';   // 線・面・文字の色
    g.lineWidth=1;
    // 大通り
    g.fillStyle=faint; g.fillRect(0,Y(ROAD_Y[0]),W,Y(ROAD_Y[1])-Y(ROAD_Y[0]));
    g.strokeStyle=line; g.beginPath(); g.moveTo(0,Y(ROAD_Y[0])); g.lineTo(W,Y(ROAD_Y[0])); g.moveTo(0,Y(ROAD_Y[1])); g.lineTo(W,Y(ROAD_Y[1])); g.stroke();
    g.setLineDash([L.s*4,L.s*3]); g.beginPath(); g.moveTo(0,Y((ROAD_Y[0]+ROAD_Y[1])/2)); g.lineTo(W,Y((ROAD_Y[0]+ROAD_Y[1])/2)); g.stroke(); g.setLineDash([]);
    // 横断歩道(しま模様)
    g.fillStyle='rgba(200,215,255,.10)';
    for(let y=Y(ROAD_Y[0])+L.s*.6;y<Y(ROAD_Y[1])-L.s*.5;y+=L.s*1.4) g.fillRect(X(.5)-L.s*4,y,L.s*8,L.s*.7);
    // 駅舎と改札
    g.fillStyle='rgba(160,185,255,.035)'; g.strokeStyle=line;
    g.beginPath(); g.rect(X(.12),Y(.03),X(.76),Y(.15)); g.fill(); g.stroke();
    [['gateC'],['gateE']].forEach(([id])=>{
      const gx=X(PLACES[id].x), gy=Y(PLACES[id].y)-L.s*.6;   // 改札の位置
      for(let i=-3;i<=3;i++){g.beginPath(); g.moveTo(gx+i*L.s*1.3,gy-L.s*1.6); g.lineTo(gx+i*L.s*1.3,gy); g.stroke();}
    });
    // ロータリー
    g.beginPath(); g.ellipse(X(.38),Y(.50),X(.13),Y(.10),0,0,Math.PI*2); g.stroke();
    g.fillStyle=faint; g.beginPath(); g.ellipse(X(.38),Y(.50),X(.06),Y(.045),0,0,Math.PI*2); g.fill();
    // タクシー乗り場(並ぶ線)・バス停(屋根)・駐輪場(斜線)
    g.setLineDash([3,3]); g.beginPath(); g.moveTo(X(.18),Y(.47)+L.s*1.4); g.lineTo(X(.07),Y(.47)+L.s*3); g.stroke(); g.setLineDash([]);
    g.strokeRect(X(.64)-L.s*4,Y(.58)-L.s*2.6,L.s*8,L.s*1.2);
    g.save(); g.beginPath(); g.rect(X(.01),Y(.33),X(.08),Y(.14)); g.stroke(); g.clip();
    for(let x=-H;x<W;x+=L.s*1.8){g.beginPath(); g.moveTo(x,Y(.33)); g.lineTo(x+Y(.14),Y(.47)); g.strokeStyle=faint; g.stroke();}
    g.restore();
    // 街区(商店街・オフィス街・住宅街)
    g.fillStyle='rgba(160,185,255,.04)';
    for(let i=0;i<9;i++) if(i!==4) g.fillRect(X(.06+i*.1),Y(.945),X(.08),Y(.055));
    for(let i=0;i<3;i++){g.fillRect(X(.93),Y(.47+i*.07),X(.06),Y(.05)); g.fillRect(X(.005),Y(.50+i*.06),X(.05),Y(.04));}
    // 通り道(点線)
    g.setLineDash([1.5,4]); g.strokeStyle='rgba(160,185,255,.16)';
    EDGES.forEach(([a,b])=>{g.beginPath(); g.moveTo(NODES[a].x*L.s,NODES[a].y*L.s); g.lineTo(NODES[b].x*L.s,NODES[b].y*L.s); g.stroke();});
    g.setLineDash([]);
    // 名前
    const fs=Math.max(9,Math.min(12,L.s*1.7));   // 文字の大きさ(px)
    g.font=`${fs}px 'Noto Sans JP', sans-serif`; g.fillStyle=text; g.textAlign='center'; g.textBaseline='middle';
    g.fillText(STATION_NAME,X(.5),Y(.09));
    const lab={gateC:[0,-3.4],gateE:[0,-3.4],taxi:[-3,3.6],bus:[0,-3.6],bike:[2,-3.2],shop:[11,-1.2],office:[-4.5,-3],home:[5,-3]};   // 名前のずらし(m)
    Object.entries(PLACES).forEach(([id,v])=>{const [dx,dy]=lab[id]; g.fillText(v.name,X(v.x)+dx*L.s,Y(v.y)+dy*L.s);});
    g.fillStyle='rgba(200,215,255,.22)';
    g.fillText('大通り',X(.12),Y((ROAD_Y[0]+ROAD_Y[1])/2)-L.s*1.6); g.fillText('交差点',X(.5)-L.s*9,Y(ROAD_Y[0])-L.s*1.4); g.fillText('ロータリー',X(.38),Y(.50));
    mapCache=cv;
  }

  /* --- 光の点の画像を作る ---
     色ごとに、ぼかした光と芯の円を一度だけ描いておき、毎フレームはその画像を貼るだけにする(sketchNN と同じ軽量化)
     kw = keyward 選択中の見た目(赤い光に白い芯)
  */
  function buildSprites(){
    const dpr=window.devicePixelRatio||1, R=DOT_R*4;   // 画素密度と画像の半径(px)
    const make=(c,kw)=>{
      const cv=document.createElement('canvas'); cv.width=cv.height=Math.ceil(R*2*dpr);   // 1色ぶんの画像
      const g=cv.getContext('2d'); g.scale(dpr,dpr);
      const glow=kw?keywardTemplate.col().ring:c;      // 光の色
      const gr=g.createRadialGradient(R,R,0,R,R,R);    // 外側の光
      gr.addColorStop(0,rgba(glow,kw?.75:.55)); gr.addColorStop(.35,rgba(glow,kw?.3:.18)); gr.addColorStop(1,rgba(glow,0));
      g.fillStyle=gr; g.beginPath(); g.arc(R,R,R,0,Math.PI*2); g.fill();
      if(kw){const kc=keywardTemplate.col(); g.fillStyle=rgba(kc.core,kc.coreA); g.strokeStyle=rgba(kc.ring,1); g.lineWidth=1.4; g.beginPath(); g.arc(R,R,DOT_R*1.15,0,Math.PI*2); g.fill(); g.stroke();}
      else{g.fillStyle=rgba(c,1); g.beginPath(); g.arc(R,R,DOT_R,0,Math.PI*2); g.fill(); g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.arc(R,R,DOT_R*.38,0,Math.PI*2); g.fill();}
      return cv;
    };
    sprites={R};
    Object.keys(STATES).forEach(k=>{sprites[k]=make(STATES[k].c,false);});
    sprites.kw=make(null,true);
  }

  /* --- ε の円をまとめて描く ---
     状態ごとに1本のパスへ円を足して、1回で線を引く。keyward「イプシロン」選択中は全員の円を白＋赤の発光で描く
  */
  function drawEps(hs){
    const ctx=p.drawingContext, r=eps*L.s;   // 描画コンテキストと円の半径(px)
    if(keywardTemplate.on('eps')){
      const kc=keywardTemplate.col();   // 選択時の色
      ctx.save(); ctx.beginPath();
      hs.forEach(h=>{ctx.moveTo(sx(h.x)+r,sy(h.y)); ctx.arc(sx(h.x),sy(h.y),r,0,Math.PI*2);});
      ctx.shadowColor=rgba(kc.ring,.8); ctx.shadowBlur=8; ctx.strokeStyle=rgba(kc.ring,.55); ctx.lineWidth=2.4; ctx.stroke();
      ctx.shadowBlur=0; ctx.strokeStyle=rgba(kc.core,.5); ctx.lineWidth=.8; ctx.stroke();
      ctx.restore(); return;
    }
    ctx.save(); ctx.lineWidth=1;
    Object.keys(STATES).forEach(st=>{
      ctx.beginPath();
      hs.forEach(h=>{if(h.state!==st||h.alpha()<.5) return; ctx.moveTo(sx(h.x)+r,sy(h.y)); ctx.arc(sx(h.x),sy(h.y),r,0,Math.PI*2);});
      ctx.strokeStyle=rgba(STATES[st].c,EPS_ALPHA*(st==='stateCrowding'?1.4:1)); ctx.stroke();
    });
    ctx.restore();
  }

  /* --- 混雑地帯の円を描く ---
     --obs-blue の線の円と、ごく薄い塗り。カーソルが乗っている円は明るくし、上に「混雑地帯」と書く
     keyward「グループ」選択中は白＋赤の発光で描く
  */
  function drawZones(){
    const ctx=p.drawingContext, hl=keywardTemplate.on('group'), kc=keywardTemplate.col();   // 描画コンテキスト・選択中か・選択時の色
    zones.forEach(z=>{
      z.x+=(z.tx-z.x)*ZONE_EASE; z.y+=(z.ty-z.y)*ZONE_EASE; z.r+=(z.tr-z.r)*ZONE_EASE;
      z.a+=((z.alive?1:0)-z.a)*.1;
    });
    zones=zones.filter(z=>z.alive||z.a>.02);
    zones.forEach(z=>{
      const x=sx(z.x), y=sy(z.y), r=z.r*L.s, hov=z===zoneHover;   // 画面上の中心・半径、カーソルが乗っているか
      const pulse=.5+.5*Math.sin(simT*.003+z.tx);                // ゆっくり脈打つ
      ctx.save();
      ctx.fillStyle=rgba(C_BLUE,(hov?.09:.05)*z.a); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
      if(hl){
        ctx.shadowColor=rgba(kc.ring,.9); ctx.shadowBlur=12; ctx.strokeStyle=rgba(kc.ring,.95*z.a); ctx.lineWidth=3.6; ctx.stroke();
        ctx.shadowBlur=0; ctx.strokeStyle=rgba(kc.core,kc.coreA*z.a); ctx.lineWidth=1.4; ctx.stroke();
      }else{
        ctx.shadowColor=rgba(C_BLUE,.8); ctx.shadowBlur=hov?14:6+4*pulse;
        ctx.strokeStyle=rgba(C_BLUE,(hov?.95:.7)*z.a); ctx.lineWidth=hov?2.2:1.5; ctx.stroke();
      }
      ctx.restore();
      if(hov){
        p.noStroke(); p.fill(C_BLUE[0],C_BLUE[1],C_BLUE[2],235*z.a); p.textFont('Noto Sans JP'); p.textSize(12); p.textAlign(p.CENTER,p.BOTTOM);
        p.text('混雑地帯',x,y-r-5);
      }
    });
  }

  /* --- humanPoint を描く --- 状態の色(keyward 選択中は白＋赤)の画像を、フェードの濃さで貼る */
  function drawHumans(){
    const ctx=p.drawingContext, R=sprites.R;   // 描画コンテキストと画像の半径
    ctx.save();
    humans.forEach(h=>{
      const a=h.alpha(); if(a<=0) return;
      const sw=Math.sin(simT*.004+h.sway)*.25;   // ふらつき(m)
      ctx.globalAlpha=a;
      ctx.drawImage(keywardTemplate.on(h.kwKeys)?sprites.kw:sprites[h.state],sx(h.x+sw)-R,sy(h.y)-R,R*2,R*2);
    });
    ctx.restore();
  }

  /* --- 地点の光の輪と信号を描く --- */
  function drawSignals(){
    flashes=flashes.filter(f=>simT-f.at<1400);
    flashes.forEach(f=>{
      const u=(simT-f.at)/1400;           // 広がり(0〜1)
      p.noFill(); p.stroke(f.c[0],f.c[1],f.c[2],(1-u)*170); p.strokeWeight(1.5);
      p.circle(sx(f.x),sy(f.y),(4+u*16)*L.s);
    });
    const g=signalGreen(), c=g?C_GREEN:C_RED;   // 信号の状態と色
    [NODES.CT,NODES.CB].forEach(n=>{
      p.noStroke(); p.fill(c[0],c[1],c[2],50); p.circle(sx(n.x)+L.s*5,sy(n.y),L.s*2.2+6);
      p.fill(c[0],c[1],c[2],220); p.circle(sx(n.x)+L.s*5,sy(n.y),5);
    });
  }

  /* ── ポップアップ ── */

  /* --- カーソルの下を調べる ---
     マウスが動いたときだけ、乗っている humanPoint を選び直す(動かさない間は、同じ humanPoint についていく)
     humanPoint に乗っていなければ、混雑地帯の円(小さいものを優先)を調べる
  */
  function updateHover(){
    const inMap=p.mouseX>L.infoW&&p.mouseX<p.width&&p.mouseY>HEADER_H&&p.mouseY<p.height;   // カーソルが地図の範囲にあるか
    const moved=Math.abs(p.mouseX-pinMX)>.5||Math.abs(p.mouseY-pinMY)>.5;                    // マウスが動いたか
    if(moved){
      pinMX=p.mouseX; pinMY=p.mouseY; pin=null;
      if(inMap){
        let bd=HOVER_PX;                  // 一番近い人までの距離(px)
        humans.forEach(h=>{if(!h.alive) return; const d=Math.hypot(sx(h.x)-p.mouseX,sy(h.y)-p.mouseY); if(d<bd){bd=d; pin=h;}});
      }
    }
    if(pin&&!pin.alive) pin=null;
    zoneHover=null;
    if(!pin&&inMap){
      let br=Infinity;                    // 乗っている円のうち一番小さい半径
      zones.forEach(z=>{if(!z.alive) return; const r=z.r*L.s; if(Math.hypot(sx(z.x)-p.mouseX,sy(z.y)-p.mouseY)<=r&&r<br){br=r; zoneHover=z;}});
    }
  }

  /* --- ポップアップを出す ---
     humanPoint：出発地・目的地・周囲の人数を、その humanPoint の位置に出す(デュアルモニター時は情報ウィンドウへ)
     混雑地帯：デュアルモニター時だけ、人数の内訳を情報ウィンドウへ出す(本体の画面には円の上に「混雑地帯」と書く)
  */
  function showPopup(){
    const rc=cnv.elt.getBoundingClientRect();   // canvas の画面上の位置
    if(pin){
      const st=STATES[pin.state];               // 状態の色・名前
      const doing=pin.mode==='wait'?'信号待ち':pin.mode==='queue'?`タクシー待ち(前から ${taxiQueue.indexOf(pin)+1} 番目)`:pin.mode==='busWait'?'バス待ち':'歩いています';   // 今していること
      tipShow({id:'hp-'+pin.id,title:`humanPoint #${pin.id}`,badge:st.label,color:rgbHex(st.c),
        rows:[['出発地',pin.fromName],['目的地',pin.toName],['周囲の人数',`${pin.nb} 人(ε = ${eps} m 以内)`]],lines:[doing]},
        rc.left+sx(pin.x),rc.top+sy(pin.y));
      const ctx=p.drawingContext;               // 選ばれている印(白い輪)
      ctx.save(); ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.arc(sx(pin.x),sy(pin.y),DOT_R+5,0,Math.PI*2); ctx.stroke(); ctx.restore();
    }else if(zoneHover&&infoHub.dual){
      tipShow({id:'zone',title:'混雑地帯',badge:`${zoneHover.n} 人`,color:rgbHex(C_BLUE),rows:[['コア点',`${zoneHover.core} 人`],['境界点',`${zoneHover.border} 人`]],lines:[`ε = ${eps} m ・ MinPts = ${minPts}`]},p.winMouseX,p.winMouseY);
    }else tipHide();
  }

  /* ── 入力欄(デュアルモニター時。mainTree.js の sceneIO) ── */

  /* --- 入力を受け取る ---
     ε・MinPts を変えて DBSCAN を計算し直し、人数が 0 でなければ出発地から目的地へ humanPoint を加える。ログの中身を返す
  */
  function applyInput(v){
    const ne=+v.eps, nm=+v.minpts, n=+v.n;      // 新しい ε・MinPts と、加える人数
    const lines=[];                             // ログの行
    if(ne!==eps||nm!==minPts){
      lines.push(`ε ${eps} → ${ne} m ・ MinPts ${minPts} → ${nm}`);
      eps=ne; minPts=nm; runDBSCAN();
    }
    if(n>0){
      let added=0;                              // 実際に加えた人数
      for(let i=0;i<n;i++){
        const from=v.from==='any'?pickPlace([]):v.from;   // 出発地
        const to=v.to==='any'?pickPlace([from]):v.to;     // 目的地
        if(from===to) continue;
        const h=spawn(from,to); if(!h) break;
        added++;
      }
      lines.push(`${PLACES[v.from]?PLACES[v.from].name:'どこか'} → ${PLACES[v.to]?PLACES[v.to].name:'どこか'} へ ${added} 人`);
      if(added<n) lines.push(`登場できる上限(${MAX_HUMANS} 人)に達したため ${n-added} 人は加えていません`);
    }
    if(!lines.length) return null;
    return {title:n>0?'人を追加':'設定を変更',badge:`ε=${eps} m MinPts=${minPts}`,color:col,lines};
  }

  /* --- 入力欄を登録する --- ε・MinPts・出発地・目的地・人数のドロップダウン(value = 最初に選ばれている値) */
  function registerInput(){
    if(typeof sceneIO==='undefined') return;
    const places=[['any','おまかせ'],...PLACE_IDS.map(k=>[k,PLACES[k].name])];   // 地点の選択肢
    sceneIO.set({
      title:'駅前の観測',
      fields:[
        {key:'eps',label:'ε(半径)',options:EPS_CHOICES.map(e=>[e,`${e} m`]),value:EPS_INIT},
        {key:'minpts',label:'MinPts',options:MINPTS_CHOICES.map(m=>[m,`${m} 人`]),value:MINPTS_INIT},
        {key:'from',label:'出発地',options:places,value:'any'},
        {key:'to',label:'目的地',options:v=>places.filter(([k])=>k==='any'||k!==v.from),value:'any'},
        {key:'n',label:'追加する人数',options:ADD_CHOICES.map(n=>[n,n?`${n} 人`:'追加しない']),value:ADD_INIT},
      ],
      preview:v=>`ε=${v.eps} m・MinPts=${v.minpts}`+(+v.n?` / ${v.from==='any'?'おまかせ':PLACES[v.from].name} → ${v.to==='any'?'おまかせ':PLACES[v.to].name} へ ${v.n} 人`:''),
      submit:applyInput,
    });
  }

  /* ── 進める ── */

  /* --- 地図上の時間を dt(ms) 進める --- 出現・発車などの予定、歩く、DBSCAN の計算 */
  function step(dtMs,doDB){
    simT+=dtMs*SIM_SPEED;
    schedule();
    humans.forEach(h=>h.update(dtMs/1000*SIM_SPEED));
    humans=humans.filter(h=>!h.gone);
    taxiQueue=taxiQueue.filter(h=>h.alive);
    if(doDB) runDBSCAN();
  }

  /* --- はじめの状態 ---
     PREWARM_S 秒ぶんを早回しして、開いた時点ですでに人が歩いている状態にする(この間はログを出さない)
  */
  function reset(){
    humans=[]; pending=[]; taxiQueue=[]; flashes=[]; zones=[]; hid=0; simT=0; clusterCount=0; zoneLog={n:0,since:0};
    nextSpawn=0; nextTrain=4000; nextTaxi=0; nextBus=BUS_MS*.6;
    quiet=true;
    for(let t=0;t<PREWARM_S*1000/SIM_SPEED;t+=100) step(100,false);
    runDBSCAN(); zones.forEach(z=>{z.x=z.tx; z.y=z.ty; z.r=z.tr; z.a=1;});
    zoneLog.n=clusterCount; flashes=[];
    quiet=false;
    sceneLog({title:'駅前の観測を開始',badge:`ε=${eps} m MinPts=${minPts}`,color:col,
      lines:[`${STATION_NAME}の前を歩く ${aliveCount()} 人を観測中`,`混雑地帯 ${clusterCount} か所`]});
  }

  /* ── p5 ── */
  p.setup=()=>{
    cnv=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    cnv.parent(wrap); p.background(3,5,14);
    calcMap(); buildSprites();
    reset();
    registerInput();                      // 情報ウィンドウの入力欄に、ε・MinPts・人の追加を登録
  };
  /* 画面のクリックで humanPoint を追加する仕組み(2026.12.15 にシングル・デュアルモニターとも無効化。戻すときはこのコメントを外す)
  p.mousePressed=(e)=>{
    // scene-info / scene-header 上のクリックは無視
    if(e&&e.target&&e.target.closest&&e.target.closest('#scene-info,#scene-header')) return;
    const x=(p.mouseX-L.ox)/L.s, y=(p.mouseY-L.oy)/L.s;   // クリックした地図上の位置(m)
    if(x<0||x>WORLD_W||y<0||y>world_H||p.mouseY<HEADER_H) return;
    const h=spawn('click',null,{x,y});    // クリックした場所に1人加える
    if(!h) sceneLog({title:'追加できません',badge:'上限',color:col,lines:[`登場できるのは ${MAX_HUMANS} 人までです`]});
    else sceneLog({title:'人を追加',badge:'クリック',color:col,lines:[`クリックした場所 → ${h.toName}`]});
  };
  */
  p.draw=()=>{
    const dt=Math.min(50,p.deltaTime||16);   // 前のフレームからの時間(ms。止まっていたときに飛ばないよう上限つき)
    frame++;
    step(dt,frame%DB_EVERY===0);
    logZones();
    calcMap(); buildMap();
    p.background(3,5,14);
    p.drawingContext.drawImage(mapCache,L.ox,L.oy,WORLD_W*L.s,world_H*L.s);
    drawSignals();
    updateHover();
    drawZones();
    drawEps(humans.filter(h=>h.alive));
    drawHumans();
    showPopup();
    // 今の設定と人数
    p.noStroke(); p.fill(200,210,235,120); p.textFont('Space Mono'); p.textSize(10); p.textAlign(p.LEFT,p.BOTTOM);
    p.text(`ε=${eps}m  MinPts=${minPts}  humanPoint ${aliveCount()}/${MAX_HUMANS}  混雑地帯 ${clusterCount}`,L.infoW+10,p.height-6);
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight); calcMap(); mapKey=''; buildSprites();};
}
