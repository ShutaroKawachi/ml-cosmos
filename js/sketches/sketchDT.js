/* ── 決定木 ──
   DT_nodeClass が「渡されたデータ群からジニ不純度が最小になる分岐」を決め、
   下方へ線を伸ばし、光の点が次の DT_nodeClass へ侵入 → 分割後のデータで次の node を生成する。
   ・node_layer は 0〜(MAX_LAYER-1) の int。同じ layer の node は同一Y座標
   ・node同士のmargin(L.G) < 最大層(16個並ぶ層)の最外端nodeとウィンドウ端のmargin(L.edgeM)
   ・nodeの形：円(頭)と、カプセルを上下に二分した上半分(体)を組み合わせた人間上半身アイコン
   ・nodeの大きさ：最初のnode(root)の保有データ数を最大とし、生成時に自身の保有データ数と比較して縮小
   ・発光色：X軸方向のグラデーション。各nodeは単色で発光し、分岐時に親の色から
     自身のX位置の色へ変化することで、左右が別のデータ群になったことを示す
   ・keyward連動：DT_nodeClass は kwKeys(root / branch / leaf)、DT_edge は kwKeys(edge) を持ち、
     keywardTemplate.on(kwKeys) が true の間は白＋赤枠の発光色で描画(色は base.css の --kw-core / --kw-ring)
   ・情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：分岐・葉の生成・木の完成・作り直しを記録する
   ・ユーザーの入力(デュアルモニター時、情報ウィンドウ最下部の入力欄。mainTree.js の sceneIO)：
     性別・年齢・運動頻度・睡眠時間をドロップダウンで選んで送信すると、その人物のデータが root から木を下り、
     通った分岐線と node を白い光で示す(DT_visitor)。到達した node には、そのデータが加わる(ラベルは行き着いた葉の多数派 = 木の予測)
*/
function sketchDT(p,col,wrap){
  const {r,g,b}=hx(col);

  /* ── 設定 ── */
  const MAX_LAYER=5;                      // 生成される層数（node_layer = 0〜4）
  const HEADER_H=44;                      // #scene-header の高さ（css の --header-h と合わせる）
  const MARGIN_TOP=24;                    // header下端 〜 root node上端の余白
  const MARGIN_BOTTOM_MIN=34;             // 最下層node下端 〜 画面下端の余白（最小値）
  const MARGIN_BOTTOM_RATE=.07;           // 同・画面高さに対する比率（大きい方を採用）
  const N_DATA=80;                        // rootが持つシミュレーションデータ数（＝情報量の最大値）
  const MIN_SCALE=.4;                     // nodeサイズの下限（rootに対する半径比）
  const NOISE_RATE=.16;                   // データのノイズ強度（0〜1：ラベルがランダムに入れ替わる割合。大きいほど木が深く・複雑になる）
  
  // アイコン形状（頭の半径R基準）。体の最大横幅＝頭の直径(2R)。体の頂点は頭の中心よりわずかに下
  const BODY_TOP_OFFSET=.16;              // 頭の中心から体の頂点までの下方向オフセット
  const BODY_H=2.3;                       // 体(カプセル上半分)の高さ
  const INNER_HEAD=.675;                  // 内側のシルエット：頭の半径(R に対する比率。Figma の DT/Person node)
  const INNER_BODY=.75;                   // 同・体の半径
  const INNER_BOTTOM=.2;                  // 同・下端を外側のシルエットより上げる量
  const INNER_ALPHA=.82;                  // 分岐 node の内側の輪郭の不透明度
  const ICON_H=1+BODY_TOP_OFFSET+BODY_H;  // アイコン全体の高さ
  
  // 特徴量（人間の要素）。cat を持つものはカテゴリ（0/1にエンコード）
  const FEATURES=[
    {name:'性別',cat:['男','女']},
    {name:'年齢',unit:'歳'},
    {name:'運動頻度',unit:'回/週'},
    {name:'睡眠時間',unit:'時間'}
  ];
  const CLS_NAME=['ショッピング','クリエイト','スポーツ'];   // 目的変数：休日の過ごし方
  const N_CLASS=CLS_NAME.length;
  const CLS_COL=[[6,214,160],[196,127,255],[255,209,102]];
  // X軸グラデーション（左→右）。中央(root)が手法カラー
  const X_STOPS=[[0,[6,214,160]],[.5,[r,g,b]],[.78,[196,127,255]],[1,[255,107,107]]];
  // 時間(ms)
  const T_APPEAR=700, T_THINK=700, T_GROW=550, T_TRAVEL=950, T_AMBIENT=3200, T_HOLD=120000;
  // ユーザーの入力(DT_visitor)
  const T_VISIT_SEG=900;                  // 白い光が分岐線1本を通る時間(ms)
  const T_VISIT_HOLD=9000;                // 行き着いた葉で光り続ける時間(ms。そのあと薄れて消える)
  const T_VISIT_FADE=1500;                // 薄れて消えるまでの時間(ms)
  const VISIT_MAX=6;                      // 同時に表示する入力の数(超えたら古いものから消す)
  const AGE_CHOICES=[[18,'10代'],[25,'20代'],[35,'30代'],[45,'40代'],[55,'50代'],[65,'60代']];   // 年齢の選択肢([値, 表示]。値はその年代の代表の年齢)

  /* ── 状態 ── */
  let nodes=[], edges=[], doneAt=0;
  let visitors=[];                        // ユーザーが入力したデータ(DT_visitor)
  let L={R:20,G:9,pitch:49,x0:0,y0:0,dy:80,edgeM:30,span:1,infoW:0};

  /* ── 数学ヘルパ ── */
  const easeOut=t=>1-Math.pow(1-t,3);
  const easeInOut=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const mixC=(a,b2,t)=>[a[0]+(b2[0]-a[0])*t,a[1]+(b2[1]-a[1])*t,a[2]+(b2[2]-a[2])*t];

  // X座標 → 発光色
  function colorAtX(x){
    const u=p.constrain((x-L.x0)/L.span,0,1);
    for(let i=0;i<X_STOPS.length-1;i++){
      const [u0,c0]=X_STOPS[i],[u1,c1]=X_STOPS[i+1];
      if(u<=u1) return mixC(c0,c1,(u-u0)/(u1-u0));
    }
    return X_STOPS[X_STOPS.length-1][1];
  }
  // 保有データ数 → nodeの半径（rootを最大、面積がデータ数に比例）
  const radiusFor=n=>Math.max(3,L.R*Math.max(MIN_SCALE,Math.sqrt(n/N_DATA)));

  /* ── ジニ不純度 ── */
  function countClasses(data){
    const c=new Array(N_CLASS).fill(0);
    data.forEach(d=>c[d.lbl]++);
    return c;
  }
  function giniOf(counts,n){
    if(n===0) return 0;
    let s=0; counts.forEach(k=>{const q=k/n; s+=q*q;});
    return 1-s;
  }
  // 全特徴量 × 全しきい値(隣り合う値の中点)を総当たりし、加重ジニ不純度が最小の分岐を返す
  function bestSplit(data){
    const n=data.length;
    const parentG=giniOf(countClasses(data),n);
    let best=null;
    for(let f=0;f<FEATURES.length;f++){
      const sorted=data.slice().sort((a,c)=>a.x[f]-c.x[f]);
      const lc=new Array(N_CLASS).fill(0);
      const rc=countClasses(sorted);
      for(let i=0;i<n-1;i++){
        lc[sorted[i].lbl]++; rc[sorted[i].lbl]--;
        if(sorted[i].x[f]===sorted[i+1].x[f]) continue;
        const nl=i+1, nr=n-nl;
        const w=(nl*giniOf(lc,nl)+nr*giniOf(rc,nr))/n;
        if(!best||w<best.weighted-1e-12){
          best={f,t:(sorted[i].x[f]+sorted[i+1].x[f])/2,weighted:w};
        }
      }
    }
    if(!best||parentG-best.weighted<=1e-9) return null;    // 不純度が改善しない → 葉
    best.gain=parentG-best.weighted;
    best.left=data.filter(d=>d.x[best.f]<=best.t);
    best.right=data.filter(d=>d.x[best.f]>best.t);
    return best;
  }
  // 分岐条件の表示文字列
  function condText(sp,side){
    const f=FEATURES[sp.f];
    if(f.cat) return `${f.name} = ${f.cat[side==='L'?0:1]}`;
    const t=Math.floor(sp.t);
    return `${f.name} ${side==='L'?'≤':'>'} ${t}${f.unit||''}`;
  }

  /* ── root用シミュレーションデータ（ランダム生成：人物データ） ──
     休日の過ごし方 = 運動頻度が高い→スポーツ / 40歳未満は性別で分かれる /
     40歳以上は睡眠時間で分かれる、に一定のノイズを加えたもの */
  function genData(){
    const out=[];
    for(let i=0;i<N_DATA;i++){
      const sex=p.random()<.5?0:1;
      const age=Math.floor(p.random(18,70));
      const exercise=Math.floor(p.random(0,7));
      const sleep=Math.floor(p.random(4,10));
      let lbl;
      if(exercise>=4) lbl=2;
      else if(age<40) lbl=sex===0?0:1;
      else lbl=sleep>=7?1:0;
      if(p.random()<NOISE_RATE) lbl=Math.floor(p.random(N_CLASS));   // ノイズ（木が深くなる）
      out.push({x:[sex,age,exercise,sleep],lbl});
    }
    return out;
  }

  /* ── レイアウト ──
     最大層(2^(MAX_LAYER-1)個)が並ぶとき、最外端nodeと画面端の余白 edgeM を
     node間margin G より必ず大きくする。上位層のnodeは子の中央に置く。 */
  function calcLayout(){
    const slots=1<<(MAX_LAYER-1);
    const GR=.45;                                  // G = R*GR
    L.edgeM=Math.max(24,p.width*.07);
    let R=(p.width-2*L.edgeM)/(slots*2+(slots-1)*GR);
    R=p.constrain(R,4,26);
    L.R=R; L.G=R*GR; L.pitch=2*R+L.G;
    const total=slots*2*R+(slots-1)*L.G;
    L.x0=(p.width-total)/2+R;                      // slot0 の中心X
    L.span=(slots-1)*L.pitch;
    L.y0=HEADER_H+MARGIN_TOP+R*ICON_H/2;
    const yEnd=p.height-Math.max(MARGIN_BOTTOM_MIN,p.height*MARGIN_BOTTOM_RATE)-R*ICON_H/2;
    L.dy=Math.max(20,(yEnd-L.y0)/(MAX_LAYER-1));
  }
  const slotX=(lo,hi)=>L.x0+((lo+hi-1)/2)*L.pitch;
  const layerY=layer=>L.y0+layer*L.dy;

  /* ── 人間上半身アイコンの輪郭 ──
     頭(円)と体(カプセル上半分)の合成シルエットを1本のパスとして ctx に作る。
     (cx,cy)=アイコン全体の中心、R=頭の半径、e=輪郭を外側へ広げる量（発光・演出用）。
     戻り値=輪郭の周長（点線演出用） */
  /* --- 上半身アイコンの輪郭 ---
     頭(円)と体(カプセルの上半分)を合わせた形のパスを作り、周の長さを返す
     e = 外側へ広げる量 / opt = {head, body, bottom}：頭・体の半径の比率と、下端を上げる量(内側のシルエット用。省略時は外側の形)
     頭と体の円の交点を求めて、頭の上側 → 右肩 → 体の右 → 下端 → 体の左 → 左肩 の順につなぐ
  */
  function iconPath(ctx,cx,cy,R,e,opt){
    const o=opt||{head:1,body:1,bottom:0};   // 形の比率
    const ha=R*o.head+e, ba=R*o.body+e;      // 頭・体の半径
    const hy=cy-ICON_H*R/2+R;                      // 頭の中心Y
    const by=hy+(1+BODY_TOP_OFFSET)*R;             // 体の上半円の中心Y
    const bottom=cy+ICON_H*R/2+e-o.bottom*R;       // 体の下端
    const d=by-hy;                                 // 頭と体の中心の距離
    const yi=Math.min(ha,Math.max(-ha,(d*d+ha*ha-ba*ba)/(2*d)));   // 交点の高さ(頭の中心から)
    const w=Math.sqrt(Math.max(0,ha*ha-yi*yi));    // 交点の横位置
    const th=Math.atan2(yi,w);                     // 頭の円での交点の角度
    const ps=Math.atan2(yi-d,w);                   // 体の円での交点の角度(負)
    ctx.beginPath();
    ctx.arc(cx,hy,ha,Math.PI-th,Math.PI*2+th);     // 頭の上側
    ctx.arc(cx,by,ba,ps,0);                        // 右肩
    ctx.lineTo(cx+ba,bottom);
    ctx.lineTo(cx-ba,bottom);
    ctx.lineTo(cx-ba,by);
    ctx.arc(cx,by,ba,Math.PI,Math.PI-ps);          // 左肩
    ctx.closePath();
    return ha*(Math.PI+2*th)+ba*2*Math.abs(ps)+2*(bottom-by)+2*ba;
  }
  const INNER={head:INNER_HEAD,body:INNER_BODY,bottom:INNER_BOTTOM};   // 内側のシルエットの形
  const rgba=(c,al)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,al))})`;

  /* ── 分岐線（親 → 子） ── */
  class DT_edge{
    constructor(parent,data,lo,hi,t0,side){
      this.parent=parent; this.data=data; this.lo=lo; this.hi=hi;
      this.t0=t0; this.side=side; this.child=null; this.arrivedAt=0;
    }
    get childR(){return radiusFor(this.data.length);}
    get childHalfH(){return this.childR*ICON_H/2;}
    get x1(){return this.parent.x;}
    get y1(){return this.parent.y+this.parent.halfH;}
    get x2(){return slotX(this.lo,this.hi);}
    get y2(){return layerY(this.parent.node_layer+1)-this.childHalfH;}
    get kwKeys(){return ['edge'];}                 // keyward「枝」に対応
    update(now){
      // 光の点が到達した瞬間に、分岐条件に沿ったデータを渡して次の DT_nodeClass をインスタンス化
      if(!this.child&&now-this.t0>=T_GROW+T_TRAVEL){
        this.child=new DT_nodeClass(this.data,this.parent.node_layer+1,this.lo,this.hi,now,this.parent);
        this.arrivedAt=now;
        nodes.push(this.child);
      }
    }
    pt(t){return {x:p.lerp(this.x1,this.x2,t),y:p.lerp(this.y1,this.y2,t)};}
    draw(now){
      const cA=colorAtX(this.x1);                  // 親の色
      const cB=colorAtX(this.x2);                  // 子の色（左右で異なる）
      const grow=easeOut(p.constrain((now-this.t0)/T_GROW,0,1));
      if(grow<=0) return;
      const head=this.pt(grow);
      // 線（親色→子色のグラデーション）
      const ctx=p.drawingContext;
      const gr=ctx.createLinearGradient(this.x1,this.y1,this.x2,this.y2);
      gr.addColorStop(0,`rgba(${cA[0]|0},${cA[1]|0},${cA[2]|0},.55)`);
      gr.addColorStop(1,`rgba(${cB[0]|0},${cB[1]|0},${cB[2]|0},.55)`);
      ctx.save();
      ctx.strokeStyle=gr; ctx.lineWidth=1.2;
      ctx.beginPath(); ctx.moveTo(this.x1,this.y1); ctx.lineTo(head.x,head.y); ctx.stroke();
      ctx.restore();
      // keyward選択中：赤い発光の枠の上に白い芯の線を重ねる
      if(keywardTemplate.on(this.kwKeys)){
        const kc=keywardTemplate.col();   // 選択時の色(core=白、ring=赤)
        ctx.save();
        ctx.lineCap='round';
        ctx.shadowColor=rgba(kc.ring,.9); ctx.shadowBlur=10;
        ctx.strokeStyle=rgba(kc.ring,.95); ctx.lineWidth=4.2;
        ctx.beginPath(); ctx.moveTo(this.x1,this.y1); ctx.lineTo(head.x,head.y); ctx.stroke();
        ctx.shadowBlur=0;
        ctx.strokeStyle=rgba(kc.core,kc.coreA); ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.moveTo(this.x1,this.y1); ctx.lineTo(head.x,head.y); ctx.stroke();
        ctx.restore();
      }

      // 光の点（分岐線を通り子nodeへ侵入。色は親→子へ変化）
      const tt=(now-this.t0-T_GROW)/T_TRAVEL;
      if(tt>0&&tt<1) this.dot(easeInOut(tt),cA,cB,1);
      else if(tt>=1&&this.arrivedAt){
        const since=now-this.arrivedAt;
        // 侵入フラッシュ
        if(since<500){
          const u=since/500;
          ctx.save();
          iconPath(ctx,this.x2,this.y2+this.childHalfH,this.childR,u*.9*this.childR);
          ctx.strokeStyle=rgba(cB,(1-u)*.67); ctx.lineWidth=1.5; ctx.stroke();
          ctx.restore();
        }
        // 以降は淡い光の点がときどき流れる
        if(since>1200){
          const ph=((since-1200)%T_AMBIENT)/(T_AMBIENT*.4);
          if(ph<1) this.dot(easeInOut(ph),cA,cB,.45);
        }
      }
    }
    dot(t,cA,cB,k){
      const c=mixC(cA,cB,t);
      p.noStroke();
      for(let i=0;i<9;i++){
        const q=this.pt(Math.max(0,t-i*.022));
        p.fill(c[0],c[1],c[2],(1-i/9)*200*k);
        p.circle(q.x,q.y,Math.max(1.5,6.5-i*.55));
      }
      const h=this.pt(t);
      p.fill(c[0],c[1],c[2],38*k);  p.circle(h.x,h.y,20);
      p.fill(255,255,255,230*k);    p.circle(h.x,h.y,3.2);
    }
  }

  /* ── 決定木のnode ── */
  class DT_nodeClass{
    constructor(data,node_layer,lo,hi,born,parent){
      this.data=data;                       // 生成時に親から渡されたデータ群
      this.node_layer=node_layer;           // 階層（int）
      this.lo=lo; this.hi=hi;               // 最下層スロット上で占める範囲
      this.born=born;
      this.parent=parent||null;
      // 情報量(保有データ数)をrootのN_DATAと比較してサイズを決定（生成時に確定）
      this.scale=Math.max(MIN_SCALE,Math.sqrt(data.length/N_DATA));
      this.counts=countClasses(data);
      this.gini=giniOf(this.counts,data.length);
      // 最下層(MAX_LAYER-1)では分岐しない / 純粋(gini=0)なら葉
      this.split=(node_layer<MAX_LAYER-1&&this.gini>0)?bestSplit(data):null;
      this.edges=[]; this.branched=false;
      if(!this.split) sceneLog({title:`葉ノード(layer ${node_layer})`,badge:`${data.length} 件`,color:rgbHex(CLS_COL[this.majority]),
        lines:[`→ ${CLS_NAME[this.majority]}`,this.counts.map((v,i)=>`${CLS_NAME[i]}:${v}`).join('  ')]});   // 情報ウィンドウのログ：葉ができた
    }
    get x(){return slotX(this.lo,this.hi);}
    get y(){return layerY(this.node_layer);}
    get R(){return radiusFor(this.data.length);}   // 頭の半径
    get halfH(){return this.R*ICON_H/2;}            // アイコン高さの半分
    get isLeaf(){return !this.split;}
    get kwKeys(){return [...(this.parent?[]:['root']),this.isLeaf?'leaf':'branch'];}   // keyward「根ノード/分岐ノード/葉ノード」に対応
    get majority(){return this.counts.indexOf(Math.max(...this.counts));}
    // 単色発光。生成直後は親の色から始まり、自身のX位置の色へ変化する
    colorAt(now){
      const own=colorAtX(this.x);
      if(!this.parent) return own;
      const t=easeOut(p.constrain((now-this.born)/(T_APPEAR*1.6),0,1));
      return mixC(colorAtX(this.parent.x),own,t);
    }
    update(now){
      if(this.branched||!this.split) return;
      if(now-this.born>=T_APPEAR+T_THINK){
        this.branched=true;
        const mid=(this.lo+this.hi)/2;
        this.edges=[
          new DT_edge(this,this.split.left,this.lo,mid,now,'L'),
          new DT_edge(this,this.split.right,mid,this.hi,now,'R')
        ];
        this.edges.forEach(e=>edges.push(e));
        sceneLog({title:`layer ${this.node_layer} で分岐`,badge:`${this.data.length} 件`,color:rgbHex(colorAtX(this.x)),   // 情報ウィンドウのログ：分岐した
          lines:[`左: ${condText(this.split,'L')}`,`右: ${condText(this.split,'R')}`,`Gini ${this.gini.toFixed(3)} → 分岐で −${this.split.gain.toFixed(3)}`]});
      }
    }
    appear(now){return easeOut(p.constrain((now-this.born)/T_APPEAR,0,1));}
    draw(now,hov){
      const a=this.appear(now);
      if(a<=0) return;
      const hl=keywardTemplate.on(this.kwKeys);    // keyward選択中の要素か
      const kc=keywardTemplate.col();              // 選択時の色(core=白、ring=赤)
      const c=hl?kc.ring:this.colorAt(now);        // 選択中は赤(枠・発光)。通常はX位置の色
      const pulse=.5+.5*Math.sin(now*.002+this.node_layer*.9+this.lo*.7);
      const R=this.R*(.6+.4*a);
      const k=(hov?1.7:1)*(hl?2.2:1);              // 選択中は発光を強める
      const cx=this.x, cy=this.y;
      const hy=cy-ICON_H*R/2+R;                    // 頭の中心Y
      const ctx=p.drawingContext;
      ctx.save();
      // 淡い発光（ハロー）：アイコンのシルエットに沿って外側へ広げる
      for(let i=6;i>=1;i--){
        iconPath(ctx,cx,cy,R,R*i*.3);
        ctx.fillStyle=rgba(c,a*k*2.4*(7-i)*(.7+.3*pulse)/255);
        ctx.fill();
      }
      // 本体(基礎カラー=ブラック。keyward選択中は白)
      iconPath(ctx,cx,cy,R,0);
      ctx.fillStyle=hl?rgba(kc.core,kc.coreA):'rgb(3,5,14)'; ctx.fill();
      ctx.strokeStyle=rgba(c,a*210/255); ctx.lineWidth=(hov||hl)?2:1.4; ctx.stroke();
      ctx.restore();
      // 内側のシルエット(Figma の DT/Person node)：葉 = 多数派クラスの色で塗る / 分岐 = node の色の輪郭
      // (旧：葉は頭に多数派クラスの色の芯、分岐は頭に淡い輪)
      ctx.save();
      iconPath(ctx,cx,cy,R,0,INNER);
      if(this.isLeaf){
        const cc=CLS_COL[this.majority];
        ctx.fillStyle=rgba(cc,a*230/255); ctx.fill();
      }else{
        ctx.strokeStyle=rgba(c,a*INNER_ALPHA); ctx.lineWidth=1; ctx.stroke();
      }
      ctx.restore();
      // 分岐を考え中：シルエットの輪郭を光の弧が周回する
      const age=now-this.born;
      if(this.split&&age>=T_APPEAR&&age<T_APPEAR+T_THINK){
        ctx.save();
        const per=iconPath(ctx,cx,cy,R,5);
        ctx.setLineDash([per*.16,per*.34]);          // 弧2本
        ctx.lineDashOffset=-now*per*.0015;
        ctx.strokeStyle=rgba(c,.8); ctx.lineWidth=1.8; ctx.lineCap='round';
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  /* ── ユーザーが入力したデータ ──
     x = 特徴量の値(FEATURES の順)。root から、各 node の分岐条件に従って子へ進む
     ・白い光の点が、分岐線を1本ずつ T_VISIT_SEG かけて通る。通った分岐線は白く光ったまま残り、node に着くたびに白い輪が広がる
     ・道は進みながら決める：着いた node が分岐済みなら次の分岐線へ。木がまだ育っている途中なら、分岐するまでその node で待つ
     ・葉に着いたら、通った全 node にこのデータを加え(data / counts / gini を更新。node が少し大きくなる)、
       予測(葉の多数派)をログ(情報ウィンドウの3列目。mainTree.js の sceneLog)へ出す。T_VISIT_HOLD の間その葉を白く光らせ、T_VISIT_FADE で薄れて消える
  */
  class DT_visitor{
    constructor(x,now){
      this.x=x; this.path=[];               // 通る分岐線の並び(進みながら足す)
      this.at=nodes[0];                     // 今いる(または向かっている先の) node
      this.segAt=now;                       // 今の分岐線を通り始めた時刻(待っている間は更新し続ける)
      this.moving=false;                    // 分岐線の上を移動中か
      this.endAt=0;                         // 葉に着いた時刻(0 = まだ)
      this.ringAt=[now];                    // node に着いた時刻(白い輪の演出用。path と同じ順で root が先頭)
    }
    step(now){                              // 道を進める
      if(this.endAt) return;
      if(this.moving){
        if(now-this.segAt<T_VISIT_SEG) return;
        const e=this.path[this.path.length-1];
        if(!e.child){ this.segAt=now-T_VISIT_SEG; return; }   // 子がまだ生まれていない：線の先で待つ
        this.moving=false; this.at=e.child; this.ringAt.push(now);
      }
      const n=this.at;
      if(n.split&&!n.branched){ this.segAt=now; return; }   // 分岐を考え中：待つ
      if(n.split){
        this.path.push(n.edges[this.x[n.split.f]<=n.split.t?0:1]);
        this.moving=true; this.segAt=now; return;
      }
      this.finish(now);                      // 葉に着いた
    }
    finish(now){
      this.endAt=now;
      const leaf=this.at, lbl=leaf.majority, d={x:this.x.slice(),lbl,user:true};   // 予測 = 葉の多数派 / 加えるデータ
      [nodes[0],...this.path.map(e=>e.child)].forEach(n=>{ n.data.push(d); n.counts[lbl]++; n.gini=giniOf(n.counts,n.data.length); });
      sceneLog({title:`予測：${CLS_NAME[lbl]}`,badge:featText(this.x),color:rgbHex(CLS_COL[lbl]),
        lines:[...this.path.map(e=>condText(e.parent.split,e.side)),`葉ノード(layer ${leaf.node_layer})の ${leaf.data.length} 件のうち ${leaf.counts[lbl]} 件が「${CLS_NAME[lbl]}」`]});
    }
    alpha(now){                             // 全体の濃さ(最後に薄れる)
      if(!this.endAt) return 1;
      const k=now-this.endAt-T_VISIT_HOLD;
      return k<=0?1:Math.max(0,1-k/T_VISIT_FADE);
    }
    done(now){return this.alpha(now)<=0;}
    draw(now){
      this.step(now);
      const A=this.alpha(now), ctx=p.drawingContext;   // 濃さ
      const cur=this.moving?Math.min(1,(now-this.segAt)/T_VISIT_SEG):1;   // 今の分岐線を通った割合
      ctx.save(); ctx.lineCap='round';
      // 通った分岐線(白い光の線)
      this.path.forEach((e,i)=>{
        const u=(i===this.path.length-1&&this.moving)?cur:1;
        const q=e.pt(easeInOut(u));
        ctx.shadowColor=`rgba(255,255,255,${.9*A})`; ctx.shadowBlur=10;
        ctx.strokeStyle=`rgba(255,255,255,${.85*A})`; ctx.lineWidth=2.2;
        ctx.beginPath(); ctx.moveTo(e.x1,e.y1); ctx.lineTo(q.x,q.y); ctx.stroke();
      });
      ctx.restore();
      // node に着いたときの白い輪
      [nodes[0],...this.path.map(e=>e.child)].forEach((n,i)=>{
        const t=this.ringAt[i]!==undefined?(now-this.ringAt[i])/500:-1;   // 輪の広がり(0〜1)
        if(!n||t<0||t>1) return;
        ctx.save(); iconPath(ctx,n.x,n.y,n.R,t*n.R*1.2);
        ctx.strokeStyle=`rgba(255,255,255,${(1-t)*.9*A})`; ctx.lineWidth=2; ctx.stroke(); ctx.restore();
      });
      if(this.moving){
        // 光の点(移動中)
        const e=this.path[this.path.length-1], t=easeInOut(cur);   // 今通っている線と、その上の位置
        p.noStroke();
        for(let k=0;k<10;k++){
          const q=e.pt(Math.max(0,t-k*.025));
          p.fill(255,255,255,(1-k/10)*230*A); p.circle(q.x,q.y,Math.max(1.5,7.5-k*.6));
        }
        const h=e.pt(t);
        p.fill(255,255,255,60*A); p.circle(h.x,h.y,26);
      }else{
        // 今いる node(待っている間・葉に着いたあと)：白い輪郭で脈打つ
        const n=this.at, pu=.5+.5*Math.sin(now*.006);   // 脈
        ctx.save();
        for(let i=3;i>=1;i--){ iconPath(ctx,n.x,n.y,n.R,n.R*i*.28); ctx.fillStyle=`rgba(255,255,255,${(.05+.05*pu)*(4-i)*A})`; ctx.fill(); }
        iconPath(ctx,n.x,n.y,n.R,2); ctx.strokeStyle=`rgba(255,255,255,${(.6+.35*pu)*A})`; ctx.lineWidth=2; ctx.stroke();
        ctx.restore();
      }
    }
  }
  const rgbHex=c=>'#'+c.map(v=>(v|0).toString(16).padStart(2,'0')).join('');   // [r,g,b] → #rrggbb

  /* --- 入力欄に渡す中身(mainTree.js の sceneIO) --- */
  const featText=x=>`${FEATURES[0].cat[x[0]]}・${(AGE_CHOICES.find(a=>a[0]===x[1])||[0,x[1]+'歳'])[1]}・運動 ${x[2]}回/週・睡眠 ${x[3]}時間`;   // 入力内容の文字
  function registerInput(){
    if(typeof sceneIO==='undefined') return;
    const num=(a,b,unit)=>{const o=[]; for(let v=a;v<=b;v++) o.push([v,v+unit]); return o;};   // a〜b の選択肢
    sceneIO.set({
      title:'あなたのデータ',
      fields:[
        {key:'sex',label:FEATURES[0].name,options:FEATURES[0].cat.map((t,i)=>[i,t])},
        {key:'age',label:FEATURES[1].name,options:AGE_CHOICES},
        {key:'ex',label:FEATURES[2].name,options:num(0,6,' 回/週')},
        {key:'sleep',label:FEATURES[3].name,options:num(4,9,' 時間')},
      ],
      preview:v=>featText([+v.sex,+v.age,+v.ex,+v.sleep])+' → 休日は？',
      submit:v=>addVisitor([+v.sex,+v.age,+v.ex,+v.sleep]),
    });
  }

  /* --- 入力されたデータを木に流す ---
     DT_visitor を作り、ログ(情報ウィンドウの3列目)に出す中身を返す。予測は葉に着いたときに DT_visitor.finish がログへ出す
  */
  function addVisitor(x){
    if(!nodes.length) return null;
    const v=new DT_visitor(x,p.millis());   // 入力されたデータ
    visitors.push(v);
    while(visitors.length>VISIT_MAX) visitors.shift();
    doneAt=0;                               // 自動の作り直しを待たせる
    return {title:'あなたのデータ',badge:'入力',color:'#FFFFFF',lines:[featText(x),'白い光になって木を下りていきます']};
  }

  /* ── シーン生成 ── */
  function reset(){
    nodes=[]; edges=[]; doneAt=0; visitors=[];
    sceneLog({title:'新しいデータで木を作り直し',badge:`${N_DATA} 人`,color:col,lines:['root からジニ不純度が最小になる分岐を探していきます']});   // 情報ウィンドウのログ
    calcLayout();
    nodes.push(new DT_nodeClass(genData(),0,0,1<<(MAX_LAYER-1),p.millis(),null));
  }
  function allDone(now){
    return nodes.every(n=>now-n.born>=T_APPEAR&&(!n.split||(n.branched&&n.edges.every(e=>e.child))));
  }

  /* ── ツールチップ ── */
  function tooltip(n){
    const lines=[
      `layer ${n.node_layer}  /  ${n.data.length} / ${N_DATA} 件`,
      n.split?`Gini ${n.gini.toFixed(3)}  (分岐で −${n.split.gain.toFixed(3)})`:`Gini ${n.gini.toFixed(3)}`
    ];
    if(n.split){
      lines.push(`左: ${condText(n.split,'L')}`);
      lines.push(`右: ${condText(n.split,'R')}`);
    }else{
      lines.push(`葉ノード → ${CLS_NAME[n.majority]}`);
    }
    lines.push(n.counts.map((v,i)=>`${CLS_NAME[i]}:${v}`).join('  '));
    p.textFont('Noto Sans JP'); p.textSize(11);
    let w=0; lines.forEach(s=>{w=Math.max(w,p.textWidth(s));});
    w+=20; const h=lines.length*17+12;
    let x=p.mouseX+16, y=p.mouseY+16;
    if(x+w>p.width-6) x=p.mouseX-w-12;
    if(y+h>p.height-6) y=p.mouseY-h-12;
    const tctx=p.drawingContext;                    // tctx=影の設定に使う描画コンテキスト。フレーム線の代わりに同系色のドロップシャドウ
    tctx.save(); tctx.shadowColor='rgba(91,138,255,.45)'; tctx.shadowBlur=8; tctx.shadowOffsetY=2;
    p.noStroke(); p.fill(8,12,26,235);
    p.rect(x,y,w,h,6);
    tctx.restore();
    p.noStroke(); p.textAlign(p.LEFT,p.TOP);
    lines.forEach((s,i)=>{
      p.fill(255,255,255,i===1?235:170);
      p.text(s,x+10,y+8+i*17);
    });
  }

  /* --- ツールチップ(デュアルモニター用) ---
     tooltip と同じ内容を、mainTree.js の tipShow で情報ウィンドウに出す
  */
  function tooltipDual(n){
    const lines=[
      n.split?`Gini ${n.gini.toFixed(3)}  (分岐で −${n.split.gain.toFixed(3)})`:`Gini ${n.gini.toFixed(3)}`
    ];   // 本文の行
    if(n.split){ lines.push(`左: ${condText(n.split,'L')}`); lines.push(`右: ${condText(n.split,'R')}`); }
    else lines.push(`葉ノード → ${CLS_NAME[n.majority]}`);
    lines.push(n.counts.map((v,i)=>`${CLS_NAME[i]}:${v}`).join('  '));
    tipShow({id:'dt-'+nodes.indexOf(n),title:`layer ${n.node_layer}`,badge:`${n.data.length} / ${N_DATA} 件`,color:col,lines},p.winMouseX,p.winMouseY);   // id = node ごとの識別(同じ layer の node を区別して、移ったらログへ)
  }

  /* ── p5 ── */
  // scene-info(左側パネル)の右端X。layerラベルをパネルの外に出すために使う(収納時は 0 に近づく)
  const updateInfoW=()=>{const el=document.getElementById('scene-info'); L.infoW=el?Math.max(0,el.getBoundingClientRect().right):0;};   // el=左側パネル。その右端Xを L.infoW に保持(デュアルモニター時は情報ウィンドウへ移っていて見つからないので 0)
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); p.background(3,5,14);
    updateInfoW();
    reset();
    registerInput();                                // 情報ウィンドウの入力欄に、人物データの入力を登録
  };
  p.mousePressed=(e)=>{
    // scene-info / scene-header 上のクリックはリセットしない
    if(e&&e.target&&e.target.closest&&e.target.closest('#scene-info,#scene-header')) return;
    // クリックで新しいシミュレーションデータを生成し、最初から分岐し直す
    if(p.mouseX>0&&p.mouseX<p.width&&p.mouseY>HEADER_H&&p.mouseY<p.height) reset();
  };
  p.draw=()=>{
    const now=p.millis();
    p.background(3,5,14);
    calcLayout();
    updateInfoW();                                  // 収納・展開のアニメーション中もlayerラベルが追従するよう毎フレーム更新

    nodes.slice().forEach(n=>n.update(now));
    edges.slice().forEach(e=>e.update(now));

    // layerラベル（node_layer）
    p.noStroke(); p.textFont('Space Mono'); p.textSize(9); p.textAlign(p.LEFT,p.CENTER);
    for(let l=0;l<MAX_LAYER;l++){
      p.fill(255,255,255,70);
      p.text('L'+l,L.infoW+10,layerY(l));
    }

    edges.forEach(e=>e.draw(now));

    // hover判定
    let hover=null;
    nodes.forEach(n=>{
      if(n.appear(now)>.5&&Math.abs(p.mouseX-n.x)<Math.max(n.R+6,12)&&Math.abs(p.mouseY-n.y)<Math.max(n.halfH+6,12)) hover=n;
    });
    nodes.forEach(n=>n.draw(now,n===hover));
    // ユーザーが入力したデータ(白い光)
    visitors=visitors.filter(v=>!v.done(now));
    visitors.forEach(v=>v.draw(now));
    if(hover){
      if(infoHub.dual) tooltipDual(hover);          // デュアルモニター時は情報ウィンドウへ
      else tooltip(hover);
    }else if(infoHub.dual) tipHide();

    // 全node生成後、一定時間で自動的に新しいデータで再生成
    if(!doneAt){ if(allDone(now)){ doneAt=now;
      const leaves=nodes.filter(n=>n.isLeaf);   // 葉ノード
      sceneLog({title:'木が完成',badge:`葉 ${leaves.length} 個`,color:col,lines:[`深さ ${Math.max(...nodes.map(n=>n.node_layer))}`,CLS_NAME.map((c,i)=>`${c}:${leaves.filter(n=>n.majority===i).length}`).join('  ')]});   // 情報ウィンドウのログ
    } }
    else if(now-doneAt>T_HOLD&&!hover&&!visitors.length) reset();
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);updateInfoW();calcLayout();};
}