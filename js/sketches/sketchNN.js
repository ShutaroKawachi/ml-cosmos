/* ── ニューラルネット(言語モデルが次の単語を選ぶ流れ) ──
   3D空間に、単語を内包した ball(単語ball)を大量に浮かべる。画面中央には白い点(文脈)を置く
   ・文章に含まれている単語ball は、白い点へ「引っ張る線」を伸ばす。線の強さ = 今の文脈でその単語がどれだけ重要か
   ・白い点は、すべての引っ張りが釣り合う位置へ、わずかに軌跡を残しながら移動する
   ・移動が終わると、白い点に近い単語(次の単語の候補)に確率を付け、その確率で偏りのある抽選をして文章に加える
   ・EOS トークンを含む単語ball が選ばれたら文章は止まり、少し待ってテンプレートから次の質問を選ぶ
     (質問は、いま空間にある単語だけで答えを作れるものに限る)
   ・カメラは白い点を中心に、ドラッグで横回転。ball にマウスを乗せると、単語・文章に含まれているか・次に加わる確率・引っ張る力を表示
   ・画面下部に現在の文章を表示
   ・keyward連動：単語ball(ball) / EOS を含む単語ball(eos) / 白い点(point) / 引っ張る線(line) / 軌跡(trail) / 次の単語の候補(cand)
     は keywardTemplate.on(キー) が true の間、白＋赤枠の発光色で描画(色は base.css の --kw-core / --kw-ring)
   ・情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：自動生成された質問・抽選で選ばれた単語・回答を記録する
   ・ユーザーの入力(デュアルモニター時、情報ウィンドウ最下部の入力欄。mainTree.js の sceneIO)：
     「質問の種類」と「主語」をドロップダウンで選んで送信すると、その質問が次の質問になる(今の文章は打ち切る)
     選べるのは、いま空間にある単語だけで答えられる組み合わせ(answerable)
   ・3D の描画は p5 の WEBGL を使わず、2D canvas に透視投影して描く(日本語の文字をそのまま描けるため)
   ・軽量化：ball の本体と単語、発光は、あらかじめ描いた画像(スプライト)を拡大縮小して貼るだけにする
     (毎フレームのグラデーション生成・文字描画をなくす)。軌跡はまとめて描き、画素密度と描画回数に上限を設ける
*/
function sketchNN(p,col,wrap){
  const {r,g,b}=hx(col);

  /* ── 設定 ── */
  const HEADER_H=44;                      // #scene-header の高さ(css の --header-h と合わせる)
  const SENTENCE_H=96;                    // 画面下部の文章表示に使う高さ(px)
  const CAM_DIST=1000;                    // カメラから白い点までの距離(ワールド座標)
  const CAM_PITCH=.36;                    // カメラの見下ろし角(rad)
  const FIT=.92;                          // 空間(半径 WORLD_R)を表示領域の短辺の何割に収めるか
  const NEAR=160;                         // これより手前(カメラに近い)の ball は描かない
  const DRAG_SPEED=.006;                  // ドラッグ 1px あたりの横回転(rad)
  const BALL_FONT=12;                     // ball の文字の大きさ(白い点と同じ奥行きのとき。px)
  const BALL_PAD=7;                       // 文字と ball の縁の余白(px)
  const BALL_MIN_R=15;                    // ball の半径の下限(px)
  const MAX_DPR=1.5;                      // 画素密度の上限(高解像度の画面で描く画素数を抑える)
  const FPS=50;                           // 1秒あたりの描画回数の上限
  const SPRITE_RES=1.6;                   // ball の画像を描いておく倍率(手前に来て拡大されてもぼやけにくい大きさ)
  const GLOW_PX=64;                       // 発光の画像の大きさ(px。色ごとに1枚作って使い回す)
  const TRAIL_BANDS=6;                    // 軌跡を何段階の濃さにまとめて描くか
  const TRAIL_MIN_STEP=1.5;               // 軌跡の点を足す最小の移動量(ワールド座標)
  const VIEW_EVERY=4;                     // 表示領域(scene-info の幅)を測り直す間隔(フレーム)
  const SPRING_K=.045;                    // 白い点を引っ張るばねの強さ
  const DAMPING=.82;                      // 白い点の速度の減衰(1 に近いほど揺れる)
  const SETTLE_DIST=.8;                   // 釣り合いの位置までの距離がこれ未満で「移動完了」
  const SETTLE_V=.06;                     // 同・速度
  const MOVE_MAX_MS=6000;                 // 移動にかける最大時間(ms。過ぎたら完了とみなす)
  const TOP_K=5;                          // 次の単語の候補数(白い点に近い順)
  const TEMPERATURE=22;                   // 距離 → 確率の温度(小さいほど最寄りに偏る)
  const GRAMMAR_EPS=0;                    // 文の形に合わない単語の選ばれやすさ(0〜1。0 なら選ばれない)
  const RECENCY_DECAY=.92;                // 1語前になるごとに重要度に掛ける値(古い単語ほど弱く引っ張る)
  const IMPORTANCE={SUBJ:1,KEY:.8,ANS:.9,ADV:.3,P:.06,Q:.1,END:.1};   // 品詞ごとの重要度(引っ張る強さの元)
  const TRAIL_MS=2600;                    // 軌跡が消えるまでの時間(ms)
  const T_PROMPT=520;                     // 質問の単語を 1 語ずつ入れる間隔(ms)
  const T_CHOOSE=1100;                    // 候補を見せてから単語を加えるまで(ms)
  const T_END_HOLD=4200;                  // 文章が止まってから次の質問までの時間(ms)
  const DROP_RATE=.12;                    // 起動ごとに語彙から外す割合(外れた語が必要な質問は選ばれない)
  const FILLER_N=22;                      // 文章に関係しない飾りの ball の数(ランダム配置)
  // 空間の配置(ワールド座標)
  const WORLD_R=360;                      // 空間の大きさの目安(表示の倍率に使う)
  const KEY_R=150;                        // 質問の要(「何色」など)の、原点からの距離
  const ANS_R=235;                        // 答えの単語が並ぶ輪の中心の、原点からの距離
  const ANS_RING=92;                      // 答えの単語が並ぶ輪の半径
  const FUNC_R=105;                       // 助詞・EOS などの機能語を置く、原点まわりの球の半径(球面上に等間隔に並べる)

  /* ── 語彙 ──
     REGIONS：質問の種類ごとのまとまり。key=質問の要 / q=質問文(S が主語) / ans=答えの形(品詞の並び) / pairs=[主語, 正解]
              az / el = まとまりの方向(方位角・仰角。度) / col=色(null は単語ごとの色) / extra=質問文の補助語 / deco=飾りの語
     FUNC：助詞と記号 / ENDS：EOS トークンを含む単語 / ADV：程度を表す語 / FILLERS：どこにも属さない飾りの語
  */
  const REGIONS=[
    {key:'何色',q:['S','は','何色','？'],ans:[['COL','END']],az:0,el:18,col:null,tag:'COL',
     pairs:[['空','青'],['りんご','赤'],['雲','白'],['バナナ','黄色'],['ぶどう','紫'],['葉っぱ','緑'],['夕焼け','オレンジ']],deco:['虹','絵の具']},
    {key:'鳴き声',q:['S','の','鳴き声','は','？'],ans:[['SND','END']],az:72,el:-14,col:[255,209,102],tag:'SND',
     pairs:[['猫','ニャー'],['犬','ワン'],['鳥','チュン'],['牛','モー'],['カエル','ケロ']],deco:['しっぽ','耳']},
    {key:'場所',q:['S','が','住む','場所','は','？'],ans:[['PLACE','END']],az:144,el:12,col:[6,214,160],tag:'PLACE',extra:['住む'],
     pairs:[['魚','海'],['鹿','森'],['猿','山'],['ラクダ','砂漠'],['ペンギン','南極']],deco:['地図','旅']},
    {key:'季節',q:['S','の','季節','は','いつ','？'],ans:[['SEASON','END']],az:216,el:-18,col:[255,140,190],tag:'SEASON',extra:['いつ'],
     pairs:[['桜','春'],['花火','夏'],['紅葉','秋'],['雪','冬']],deco:['祭り','風']},
    {key:'味',q:['S','は','どんな','味','？'],ans:[['TASTE','END'],['ADV','TASTE','END']],az:288,el:8,col:[255,140,66],tag:'TASTE',extra:['どんな'],
     pairs:[['レモン','すっぱい'],['はちみつ','甘い'],['コーヒー','苦い'],['カレー','辛い'],['塩','しょっぱい']],deco:['皿','スプーン']},
  ];
  const WORD_COL={'青':[91,138,255],'赤':[255,90,90],'白':[235,235,245],'黄色':[255,209,102],'紫':[196,127,255],'緑':[6,214,160],'オレンジ':[255,150,70]};   // 色の答えは、その色で描く
  const FUNC=['は','の','が','？'];
  const ENDS=['です。','だよ。','ですね。','かな。'];
  const ADV=['とても','すこし'];
  const FILLERS=['時計','電車','手紙','星','月','音楽','窓','靴','机','船','鍵','光','影','夢','歌','橋','道','紙','椅子','傘','本','パン','雨','鏡'];
  const PALETTE=[[91,138,255],[196,127,255],[255,107,107],[255,209,102],[6,214,160],[255,140,190],[120,220,255],[255,150,70]];   // 飾りの ball の色
  const FUNC_COL=[150,162,196];           // 助詞・記号の色
  const EOS_COL=[236,238,248];            // EOS を含む単語の色

  /* ── 状態 ── */
  let balls=[];                           // すべての単語ball
  let sentence=[];                        // 文章に含まれている ball(入った順)
  let qLen=0;                             // 文章のうち質問の語数
  let tmpl=null, lastSubj='';             // 今の質問(テンプレートと主語) / 直前の主語(連続を避ける)
  let promptQ=[], lastPromptAt=0;         // まだ入れていない質問の単語 / 最後に入れた時刻
  let state='move', stateAt=0;            // move(白い点が移動中) / choose(候補から選択中) / end(文章が止まった)
  let chosen=null;                        // choose で選ばれた ball
  let probs=new Map();                    // ball → 次に加わる確率
  let cands=[];                           // 次の単語の候補(確率の高い順)
  let weights=new Map();                  // ball → 正規化した重み(引っ張る強さ)
  const W=[0,0,0], V=[0,0,0];             // 白い点の位置 / 速度
  let target=[0,0,0];                     // 釣り合いの位置
  let trail=[];                           // 軌跡({pos, t})
  let yaw=.4;                             // カメラの横回転(rad)
  let drag=null;                          // ドラッグ中の情報({x, id})
  let over=false;                         // マウスが canvas 上にあるか
  let hover=null;                         // マウスが乗っている ball
  let view={cx:0,cy:0,fit:1,infoR:0};     // 画面上の中心・倍率・scene-info の右端
  let ctx=null;                           // 2D 描画コンテキスト
  let glowSpr=new Map();                  // 発光の画像(色と濃さ → canvas)
  let sentLayout=null;                    // 文章表示の配置の控え(文章・状態・幅が変わったときだけ計算し直す)

  /* ── ベクトルのヘルパ ── */
  const add=(a,c)=>[a[0]+c[0],a[1]+c[1],a[2]+c[2]];
  const sub=(a,c)=>[a[0]-c[0],a[1]-c[1],a[2]-c[2]];
  const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
  const len=a=>Math.hypot(a[0],a[1],a[2]);
  const norm=a=>{const l=len(a)||1; return mul(a,1/l);};
  const cross=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];
  const jit=k=>[p.random(-k,k),p.random(-k,k),p.random(-k,k)];   // ±k のランダムなずれ
  const dirOf=(az,el)=>{const A=az*Math.PI/180, E=el*Math.PI/180; return [Math.cos(E)*Math.cos(A),Math.sin(E),Math.cos(E)*Math.sin(A)];};   // 方位角・仰角 → 単位ベクトル
  const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a))})`;
  const hex=c=>'#'+c.map(v=>(v|0).toString(16).padStart(2,'0')).join('');

  /* --- 単語ball ---
     w=単語 / tag=品詞(SUBJ・KEY・答えの品詞・ADV・P・Q・END・N0) / pos=ワールド座標 / c=色 / eos=EOS トークンを含むか
     inSentence=文章に含まれているか / rPx=白い点と同じ奥行きでの半径(px。文字幅から決める)
  */
  class NN_ball{
    constructor(w,tag,pos,c,eos){
      this.w=w; this.tag=tag; this.pos=pos; this.c=c; this.eos=!!eos;
      this.inSentence=false; this.addedAt=0; this.rPx=BALL_MIN_R;
      this.pr=null;                       // 最後に計算した画面上の位置({x, y, sN, depth})
      this.spr={};                        // 本体と単語の画像(状態 → canvas)
    }
    get kwKeys(){return this.eos?['ball','eos']:['ball'];}   // keyward「単語ball / EOSトークンを含む単語ball」
    get imp(){return IMPORTANCE[this.tag]!==undefined?IMPORTANCE[this.tag]:IMPORTANCE.ANS;}   // 品詞ごとの重要度(答えの品詞は ANS)
  }

  /* --- 空間を作る ---
     まとまりごとに、質問の要を内側、答えを輪の上、主語を答えのさらに外側に置く
     (主語と要の重み付き平均が、ちょうど正解の答えの近くに来るように)。機能語は原点の近く、飾りはランダム
  */
  function buildWorld(){
    balls=[];
    const put=(w,tag,pos,c,eos)=>{const bl=new NN_ball(w,tag,pos,c,eos); balls.push(bl); return bl;};   // ball を作って登録
    REGIONS.forEach(R=>{
      const d=dirOf(R.az,R.el);           // まとまりの方向
      const u=norm(cross(d,[0,1,0])), v=norm(cross(d,u));   // 輪を張る2方向(d に垂直)
      const rc=R.col||[200,205,225];      // まとまりの色
      const K=mul(d,KEY_R);               // 質問の要の位置
      put(R.key,'KEY',add(K,jit(6)),rc);
      const n=R.pairs.length;             // 答えの数
      const wS=IMPORTANCE.SUBJ*Math.pow(RECENCY_DECAY,R.q.length-1), wK=IMPORTANCE.KEY*Math.pow(RECENCY_DECAY,R.q.length-1-R.q.indexOf(R.key));   // 質問が入り終わったときの主語・要の重み
      R.pairs.forEach(([sw,aw],j)=>{
        if(p.random()<DROP_RATE) return;  // 語彙から外す(主語・答えのどちらか)
        const t=Math.PI*2*j/n+p.random(-.12,.12);   // 輪の上の角度
        const A=add(add(mul(d,ANS_R),add(mul(u,Math.cos(t)*ANS_RING),mul(v,Math.sin(t)*ANS_RING))),jit(5));   // 答えの位置
        const out=len(sub(A,K))*wK/wS;    // 主語を答えの外側へ置く距離(重み付き平均が答えに来る距離)
        const S=add(add(A,mul(norm(sub(A,K)),out)),jit(8));   // 主語の位置
        const ac=WORD_COL[aw]||rc;        // 答えの色
        put(aw,R.tag,A,ac);
        if(p.random()>=DROP_RATE*.5) put(sw,'SUBJ',S,R.col?R.col.map(x=>x*.75+60):ac);
      });
      (R.extra||[]).forEach(w=>put(w,'Q',add(mul(d,KEY_R*.55),jit(18)),FUNC_COL));
      R.deco.forEach(w=>put(w,'N0',add(mul(d,ANS_R+p.random(-40,90)),jit(110)),rc));
      if(R.tag==='TASTE') ADV.forEach((w,i)=>put(w,'ADV',add(add(K,mul(d,22)),add(mul(u,i?-34:34),jit(6))),rc));
    });
    // 機能語：重ならないよう、原点まわりの球面に等間隔(フィボナッチ球)で並べる
    const fw=[...FUNC.map(w=>[w,w==='？'?'Q':'P',FUNC_COL,false]),...ENDS.map(w=>[w,'END',EOS_COL,true])];   // [単語, 品詞, 色, EOS か]
    const rot=p.random(Math.PI*2);        // 並びの向き(毎回ずらす)
    fw.forEach(([w,tag,c,eos],i)=>{
      const yy=1-2*(i+.5)/fw.length, rr=Math.sqrt(1-yy*yy), th=i*2.39996+rot;   // 球面上の高さ / その高さでの半径 / 角度(黄金角)
      put(w,tag,add(mul([rr*Math.cos(th),yy*.8,rr*Math.sin(th)],FUNC_R),jit(6)),c,eos);
    });
    const pool=FILLERS.slice();           // 飾りの語の残り
    for(let i=0;i<FILLER_N&&pool.length;i++){
      const w=pool.splice(Math.floor(p.random(pool.length)),1)[0];   // 飾りの語
      let pos=null;                       // 他の ball から少し離れた位置を探す
      for(let tr=0;tr<20;tr++){
        const c=mul(norm(jit(1)),p.random(.25,1)*WORLD_R);
        if(balls.every(bl=>len(sub(bl.pos,c))>60)){pos=c; break;}
      }
      if(pos) put(w,'N0',pos,PALETTE[Math.floor(p.random(PALETTE.length))]);
    }
    // 文字幅から半径を決める
    ctx.font=`500 ${BALL_FONT}px "Noto Sans JP", sans-serif`;
    balls.forEach(bl=>{bl.rPx=Math.max(BALL_MIN_R,ctx.measureText(bl.w).width/2+BALL_PAD);});
  }
  const find=w=>balls.find(bl=>bl.w===w&&!bl.inSentence);   // 文章に入っていない、その単語の ball

  /* --- 答えられる質問 ---
     主語・正解・質問文の単語・EOS がすべて空間にある組み合わせだけを集める
  */
  function answerable(){
    const out=[];                         // [まとまり, 主語] の並び
    if(!balls.some(bl=>bl.eos)) return out;
    REGIONS.forEach(R=>{
      if(!R.q.every(w=>w==='S'||balls.some(bl=>bl.w===w))) return;
      R.pairs.forEach(([sw,aw])=>{if(balls.some(bl=>bl.w===sw)&&balls.some(bl=>bl.w===aw)) out.push([R,sw]);});
    });
    return out;
  }

  /* --- 新しい質問 ---
     文章を空にし、答えられる質問からランダムに1つ選ぶ(直前と同じ主語は避ける)。質問の単語は1語ずつ入れる(promptQ)
  */
  function newQuestion(now,force){
    sentence.forEach(bl=>{bl.inSentence=false;});
    sentence=[]; chosen=null; cands=[];
    let list=answerable();                // 候補
    if(!list.length){ buildWorld(); list=answerable(); }   // 1つもなければ空間を作り直す
    const pick=list.filter(([,sw])=>sw!==lastSubj);   // 直前と違う主語
    const [R,sw]=force||(pick.length?pick:list)[Math.floor(p.random((pick.length?pick:list).length))];   // force = ユーザーが選んだ [まとまり, 主語]
    tmpl=R; lastSubj=sw;
    promptQ=R.q.map(w=>w==='S'?sw:w);
    qLen=promptQ.length;
    lastPromptAt=now-T_PROMPT;
    setState('move',now);
    if(!force) sceneLog({title:'質問',badge:'自動生成',color:'#FFFFFF',lines:[promptQ.join(' ')]});   // 情報ウィンドウのログ(ユーザーの質問は askQuestion がログへ出す)
  }

  /* --- 今の文章のログ用の文字 --- 質問の部分と、そのあとに生成された部分(答え)に分ける */
  const sentenceText=()=>({q:sentence.slice(0,qLen).map(b=>b.w).join(' '),a:sentence.slice(qLen).map(b=>b.w).join(' ')});

  /* --- 単語を文章に加える ---
     ball を文章に含め、重みと釣り合いの位置・次の単語の確率を計算し直す
  */
  function addWord(bl,now){
    bl.inSentence=true; bl.addedAt=now;
    sentence.push(bl);
    recompute();
  }

  /* --- 重みと釣り合いの位置 ---
     重み α_i = 重要度 × 新しさの減衰を合計 1 に正規化。各単語が α_i の強さのばねで白い点を引くと、
     釣り合いの位置は Σ α_i e_i(重み付き平均)。最後に次の単語の確率も計算し直す
  */
  function recompute(){
    weights=new Map();
    const n=sentence.length;              // 文章の語数
    let sum=0;                            // 重みの合計
    sentence.forEach((bl,i)=>{const w=bl.imp*Math.pow(RECENCY_DECAY,n-1-i); weights.set(bl,w); sum+=w;});
    target=[0,0,0];
    sentence.forEach(bl=>{const a=weights.get(bl)/sum; weights.set(bl,a); target=add(target,mul(bl.pos,a));});
    if(!n) target=W.slice();
    calcProbs();
  }

  /* --- 次に置ける品詞 ---
     答えの形(tmpl.ans)のうち、ここまでの答えの品詞の並びに合うものから、次の位置の品詞を集める
  */
  function allowedTags(){
    const done=sentence.slice(qLen).map(bl=>bl.tag);   // ここまでの答えの品詞
    const set=new Set();                  // 次に置ける品詞
    (tmpl?tmpl.ans:[]).forEach(pat=>{
      if(pat.length>done.length&&done.every((t,i)=>pat[i]===t)) set.add(pat[done.length]);
    });
    if(!set.size) set.add('END');
    return set;
  }

  /* --- 次の単語の確率 ---
     質問を入れている間は、次の質問の単語が確率 1。答えの間は、置ける品詞の単語を釣り合いの位置から近い順に TOP_K 個選び、
     P_j ∝ g_j·exp(−d_j / TEMPERATURE)(g_j = 品詞が合えば 1、合わなければ GRAMMAR_EPS)で確率にする(top-k サンプリング)
  */
  function calcProbs(){
    probs=new Map(); cands=[];
    if(promptQ.length){
      const bl=find(promptQ[0]); if(bl){probs.set(bl,1); cands=[bl];}
      return;
    }
    const ok=allowedTags();               // 置ける品詞
    const list=balls.filter(bl=>!bl.inSentence).map(bl=>({bl,g:ok.has(bl.tag)?1:GRAMMAR_EPS,d:len(sub(bl.pos,target))})).filter(o=>o.g>0);   // 候補になれる ball
    list.sort((a,c)=>a.d-c.d);
    const top=list.slice(0,TOP_K);        // 近い順の上位
    let sum=0; top.forEach(o=>{o.w=o.g*Math.exp(-o.d/TEMPERATURE); sum+=o.w;});
    top.sort((a,c)=>c.w-a.w);
    top.forEach(o=>{probs.set(o.bl,sum?o.w/sum:0); cands.push(o.bl);});
  }

  /* --- 偏りのあるランダム(抽選) ---
     probs の確率どおりに 1 つ選ぶ
  */
  function sample(){
    let x=p.random(), last=null;          // x=抽選の値 / last=最後に見た候補
    for(const bl of cands){ x-=probs.get(bl); last=bl; if(x<=0) return bl; }
    return last;
  }

  function setState(s,now){state=s; stateAt=now;}

  /* --- 入力欄に渡す中身(mainTree.js の sceneIO) ---
     質問の種類(まとまり)→ 主語 の順に選ぶ。主語の選択肢は、選んだ種類で答えられるものだけ
  */
  const qText=(R,sw)=>R.q.map(w=>w==='S'?sw:w).join(' ');   // 質問文(単語を空白でつなぐ)
  function registerInput(){
    if(typeof sceneIO==='undefined') return;
    const kinds=()=>{const seen=new Set(); return answerable().filter(([R])=>!seen.has(R.key)&&seen.add(R.key)).map(([R])=>R);};   // 答えられる種類
    sceneIO.set({
      title:'質問をつくる',
      fields:[
        {key:'kind',label:'質問',options:()=>kinds().map(R=>[R.key,qText(R,'〜')])},
        {key:'subj',label:'主語',options:v=>answerable().filter(([R])=>R.key===v.kind).map(([,sw])=>[sw,sw])},
      ],
      preview:v=>{const R=REGIONS.find(R=>R.key===v.kind); return R&&v.subj?qText(R,v.subj):'';},
      submit:v=>askQuestion(v.kind,v.subj),
    });
  }

  /* --- ユーザーの質問を次の質問にする ---
     今の文章を打ち切り、選ばれた質問を1語ずつ入れ直す。ログ(情報ウィンドウの3列目)に出す中身を返す
  */
  function askQuestion(kind,subj){
    const hit=answerable().find(([R,sw])=>R.key===kind&&sw===subj);   // 答えられる組み合わせか
    if(!hit) return {title:'質問できません',color:'#FF6B6B',lines:['その単語が、いまの空間にありません']};
    trail=[];
    newQuestion(p.millis(),hit);
    return {title:'あなたの質問',badge:'入力',color:'#FFFFFF',lines:[qText(hit[0],hit[1])]};
  }

  /* --- 状態の更新(毎フレーム) ---
     move：質問の単語を順に入れつつ、白い点をばねで釣り合いの位置へ動かす。止まったら choose へ
     choose：候補を見せ、T_CHOOSE 後に抽選した単語を加える。EOS なら end、それ以外は move へ
     end：T_END_HOLD 待って次の質問
  */
  function update(now){
    // 白い点の移動(ばね + 減衰)
    const f=sub(target,W);                // 釣り合いの位置へ向かう力
    for(let i=0;i<3;i++){V[i]=(V[i]+f[i]*SPRING_K)*DAMPING; W[i]+=V[i];}
    const lastT=trail[trail.length-1];   // 直前の軌跡の点
    if(len(V)>.05&&(!lastT||len(sub(W,lastT.pos))>=TRAIL_MIN_STEP)) trail.push({pos:W.slice(),t:now});
    trail=trail.filter(o=>now-o.t<TRAIL_MS);
    if(state==='move'){
      if(promptQ.length&&now-lastPromptAt>=T_PROMPT){
        const bl=find(promptQ.shift());   // 質問の次の単語
        lastPromptAt=now;
        if(bl) addWord(bl,now); else calcProbs();
      }
      const settled=len(sub(target,W))<SETTLE_DIST&&len(V)<SETTLE_V;   // 移動が終わったか
      if(!promptQ.length&&(settled||now-stateAt>MOVE_MAX_MS)&&now-lastPromptAt>T_PROMPT*.5){
        calcProbs();
        chosen=sample();
        setState('choose',now);
        if(!chosen){ setState('end',now); sceneLog({title:'候補がありません',color:'#FF6B6B',lines:['文章をここで止めます']}); }
      }
    }else if(state==='choose'){
      if(now-stateAt>=T_CHOOSE){
        const bl=chosen; chosen=null;     // 加える ball
        const pr=probs.get(bl)||0;        // 選ばれた確率(addWord で計算し直す前に控える)
        const top=cands.slice(0,3).map(c=>`${c.w} ${((probs.get(c)||0)*100).toFixed(0)}%`).join(' / ');   // 候補の上位
        addWord(bl,now);
        sceneLog({title:`次の単語：${bl.w}`,badge:`${(pr*100).toFixed(1)}%`,color:hex(bl.c),lines:[`候補：${top}`]});   // 情報ウィンドウのログ：抽選で選ばれた単語
        if(bl.eos){ const t=sentenceText(); sceneLog({title:'回答',badge:'EOS',color:'#FFFFFF',lines:[t.q,`→ ${t.a}`]}); }   // 文章が止まった：回答をログへ
        setState(bl.eos?'end':'move',now);
        if(bl.eos){probs=new Map(); cands=[];}
      }
    }else if(state==='end'){
      if(now-stateAt>=T_END_HOLD) newQuestion(now);
    }
  }

  /* --- 投影 ---
     白い点を中心に、横回転(yaw)→ 見下ろし(CAM_PITCH)の順に回し、透視投影で画面座標にする
     戻り値：x / y = 画面座標、sN = 白い点と同じ奥行きを 1 とした拡大率、depth = カメラからの奥行き
  */
  function proj(v){
    const x=v[0]-W[0], y=v[1]-W[1], z=v[2]-W[2];   // 白い点からの相対位置
    const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(CAM_PITCH), sp=Math.sin(CAM_PITCH);
    const x1=x*cy-z*sy, z1=x*sy+z*cy;     // 横回転
    const y1=y*cp-z1*sp, z2=y*sp+z1*cp;   // 見下ろし
    const depth=CAM_DIST+z2;              // カメラからの奥行き
    const sN=CAM_DIST/Math.max(depth,1);  // 拡大率
    return {x:view.cx+x1*view.fit*sN,y:view.cy-y1*view.fit*sN,sN,depth};
  }
  // 奥行き → 霧(遠いほど薄く)
  const fog=depth=>p.constrain(p.map(depth,CAM_DIST-WORLD_R,CAM_DIST+WORLD_R*1.2,1,.22),.18,1);

  /* --- 表示領域 ---
     scene-info の右端から画面右端までの中央を白い点の位置にする(収納・展開に追従。デュアル時は画面中央)
  */
  function calcView(force){
    if(!force&&p.frameCount%VIEW_EVERY!==0) return;   // 毎フレームは測らない
    const el=document.getElementById('scene-info');   // 左側パネル(デュアル時は情報ウィンドウにあるので null)
    view.infoR=el?Math.max(0,el.getBoundingClientRect().right-wrap.getBoundingClientRect().left):0;
    const w=p.width-view.infoR, h=p.height-HEADER_H-SENTENCE_H;   // 使える幅・高さ
    view.cx=view.infoR+w/2;
    view.cy=HEADER_H+h/2;
    view.fit=Math.max(.2,Math.min(w,h)/(2*WORLD_R)*FIT);
  }

  /* ── 描画 ── */

  /* --- 軌跡 ---
     白い点の過去の位置を線でつなぐ。古いほど薄い
     線分ごとに描くと重いので、新しさで TRAIL_BANDS 段階に分け、段階ごとに1本の線としてまとめて描く
  */
  function drawTrail(now){
    if(trail.length<2) return;
    const hl=keywardTemplate.on('trail'), kc=keywardTemplate.col();   // keyward 選択中か / 選択時の色
    const pts=trail.map(o=>proj(o.pos));  // 画面上の点
    ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
    for(let band=0;band<TRAIL_BANDS;band++){
      ctx.beginPath();
      let any=false;                      // この段階に線分があるか
      for(let i=1;i<pts.length;i++){
        const k=1-(now-trail[i].t)/TRAIL_MS;   // 新しさ(1 → 0)
        if(Math.min(TRAIL_BANDS-1,Math.floor(k*TRAIL_BANDS))!==band) continue;
        ctx.moveTo(pts[i-1].x,pts[i-1].y); ctx.lineTo(pts[i].x,pts[i].y); any=true;
      }
      if(!any) continue;
      const k=(band+.5)/TRAIL_BANDS;      // この段階の濃さ
      if(hl){
        ctx.strokeStyle=rgba(kc.ring,.8*k); ctx.lineWidth=4; ctx.stroke();
        ctx.strokeStyle=rgba(kc.core,kc.coreA*k); ctx.lineWidth=1.6; ctx.stroke();
      }else{
        ctx.strokeStyle=`rgba(255,255,255,${.35*k})`; ctx.lineWidth=1.4; ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* --- 引っ張る線 ---
     文章に含まれている ball から白い点へ。太さ = 重み、流れる点線 = 引っ張っている向き
  */
  function drawLines(now){
    const hl=keywardTemplate.on('line'), kc=keywardTemplate.col();   // keyward 選択中か / 選択時の色
    const c0=proj(W);                     // 白い点の画面位置
    let wMax=0; weights.forEach(w=>{wMax=Math.max(wMax,w);});   // 最大の重み(太さの基準)
    ctx.save(); ctx.lineCap='round';
    sentence.forEach(bl=>{
      const pr=bl.pr; if(!pr||pr.depth<NEAR) return;
      const w=(weights.get(bl)||0)/(wMax||1);   // 太さの比率(0〜1)
      const grow=p.constrain((now-bl.addedAt)/450,0,1);   // 加わった直後は線が伸びていく
      const ex=c0.x+(pr.x-c0.x)*grow, ey=c0.y+(pr.y-c0.y)*grow;   // 線の先端
      const al=fog(pr.depth);             // 霧の濃さ
      if(hl){
        ctx.setLineDash([]);
        ctx.shadowColor=rgba(kc.ring,.9); ctx.shadowBlur=10;
        ctx.strokeStyle=rgba(kc.ring,.95); ctx.lineWidth=3+w*4;
        ctx.beginPath(); ctx.moveTo(c0.x,c0.y); ctx.lineTo(ex,ey); ctx.stroke();
        ctx.shadowBlur=0;
        ctx.strokeStyle=rgba(kc.core,kc.coreA); ctx.lineWidth=1+w*1.6;
        ctx.beginPath(); ctx.moveTo(c0.x,c0.y); ctx.lineTo(ex,ey); ctx.stroke();
        return;
      }
      ctx.setLineDash([]);
      ctx.strokeStyle=rgba(bl.c,(.32+.4*w)*al); ctx.lineWidth=1+w*3.4;
      ctx.beginPath(); ctx.moveTo(c0.x,c0.y); ctx.lineTo(ex,ey); ctx.stroke();
      ctx.setLineDash([3,9]); ctx.lineDashOffset=-now*.04;   // 白い点 → ball へ流れる点
      ctx.strokeStyle=rgba([255,255,255],(.35+.5*w)*al); ctx.lineWidth=.9+w*1.2;
      ctx.beginPath(); ctx.moveTo(c0.x,c0.y); ctx.lineTo(ex,ey); ctx.stroke();
    });
    ctx.restore();
  }

  /* --- 次の単語の候補 ---
     choose の間、白い点から候補へ細い点線を伸ばし、確率を添える。選ばれた候補は脈打つ
  */
  function drawCands(now){
    if(state!=='choose'||!cands.length) return;
    const hl=keywardTemplate.on('cand'), kc=keywardTemplate.col();   // keyward 選択中か / 選択時の色
    const c0=proj(W), u=p.constrain((now-stateAt)/(T_CHOOSE*.5),0,1);   // 白い点の画面位置 / 伸びる量
    ctx.save();
    cands.forEach(bl=>{
      const pr=bl.pr; if(!pr||pr.depth<NEAR) return;
      const pb=probs.get(bl)||0;          // 確率
      const ex=c0.x+(pr.x-c0.x)*u, ey=c0.y+(pr.y-c0.y)*u;
      ctx.setLineDash([2,5]);
      ctx.strokeStyle=hl?rgba(kc.ring,.9):`rgba(255,255,255,${.25+.6*pb})`; ctx.lineWidth=hl?2.4:1;
      ctx.beginPath(); ctx.moveTo(c0.x,c0.y); ctx.lineTo(ex,ey); ctx.stroke();
      if(u>=1){
        ctx.setLineDash([]);
        ctx.font='700 11px "Space Mono", monospace'; ctx.textAlign='center'; ctx.textBaseline='bottom';
        ctx.fillStyle=hl?rgba(kc.ring,1):(bl===chosen?'rgba(255,255,255,.95)':'rgba(255,255,255,.6)');
        ctx.fillText((pb*100).toFixed(1)+'%',pr.x,pr.y-bl.rPx*pr.sN-6);
      }
      if(bl===chosen&&u>=1){            // 選ばれた候補：脈打つ輪
        const k=((now-stateAt-T_CHOOSE*.5)%500)/500;
        ctx.setLineDash([]);
        ctx.strokeStyle=hl?rgba(kc.ring,1-k):`rgba(255,255,255,${1-k})`; ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.arc(pr.x,pr.y,bl.rPx*pr.sN*(1+k*.6),0,Math.PI*2); ctx.stroke();
      }
    });
    ctx.restore();
  }

  /* --- 発光の画像 ---
     色 c・濃さ a の放射グラデーションを1度だけ描いて取っておく(内側 1/3 は同じ濃さ、外へ向かって透明)
  */
  function glowSprite(c,a){
    const key=c.join(',')+'|'+a;          // 色と濃さの組み合わせ
    let cv=glowSpr.get(key);
    if(cv) return cv;
    cv=document.createElement('canvas'); cv.width=cv.height=GLOW_PX;
    const g2=cv.getContext('2d'), h=GLOW_PX/2;   // g2=画像の描画先 / h=半径
    const gr=g2.createRadialGradient(h,h,h*.33,h,h,h);
    gr.addColorStop(0,rgba(c,a)); gr.addColorStop(1,rgba(c,0));
    g2.fillStyle=gr; g2.beginPath(); g2.arc(h,h,h,0,Math.PI*2); g2.fill();
    glowSpr.set(key,cv);
    return cv;
  }

  /* --- ball 本体と単語の画像 ---
     状態 st(n=通常 / s=文章に含まれている / h=keyward 選択中)とホバー hv ごとに1度だけ描いて ball に持たせる
     白い点と同じ奥行き(拡大率 1)で半径 rPx の大きさを、SPRITE_RES × 画素密度 の倍率で描く
  */
  function bodySprite(bl,st,hv){
    const key=st+(hv?'v':'');             // 状態の組み合わせ
    if(bl.spr[key]) return bl.spr[key];
    const S=SPRITE_RES*p.pixelDensity();  // 描く倍率
    const half=bl.rPx+6;                  // 画像の半分の大きさ(EOS の輪の分を含む。拡大率 1 のときの px)
    const cv=document.createElement('canvas');
    cv.width=cv.height=Math.ceil(half*2*S);
    const g2=cv.getContext('2d');         // 画像の描画先
    g2.scale(S,S); g2.translate(half,half);
    const kc=keywardTemplate.col(), R=bl.rPx;   // 選択時の色 / 半径
    const c=st==='h'?kc.ring:bl.c;        // 縁の色
    // 本体
    g2.beginPath(); g2.arc(0,0,R,0,Math.PI*2);
    g2.fillStyle=st==='h'?rgba(kc.core,kc.coreA):st==='s'?rgba([bl.c[0]*.35+3,bl.c[1]*.35+5,bl.c[2]*.35+14],.95):'rgba(3,5,14,.82)';
    g2.fill();
    g2.strokeStyle=st==='h'?rgba(kc.ring,1):st==='s'?'rgba(255,255,255,.9)':rgba(c,.75);
    g2.lineWidth=(hv||st==='h')?2:(st==='s'?1.6:1); g2.stroke();
    // EOS の印(点線の輪)
    if(bl.eos){
      g2.setLineDash([2,3]);
      g2.strokeStyle=st==='h'?rgba(kc.ring,.9):'rgba(255,255,255,.55)'; g2.lineWidth=1;
      g2.beginPath(); g2.arc(0,0,R+4,0,Math.PI*2); g2.stroke(); g2.setLineDash([]);
    }
    // 単語
    const fs=BALL_FONT;                   // 文字の大きさ
    g2.textAlign='center'; g2.textBaseline='middle';
    g2.font=`500 ${fs}px "Noto Sans JP", sans-serif`;
    g2.fillStyle=st==='h'?'rgba(8,12,26,.95)':`rgba(255,255,255,${st==='s'?.98:.78})`;
    g2.fillText(bl.w,0,bl.eos?-fs*.18:0);
    if(bl.eos){
      g2.font=`700 ${fs*.5}px "Space Mono", monospace`;
      g2.fillStyle=st==='h'?'rgba(8,12,26,.8)':'rgba(255,255,255,.5)';
      g2.fillText('EOS',0,fs*.55);
    }
    cv.half=half;
    bl.spr[key]=cv;
    return cv;
  }

  /* --- 画像の作り直し --- 文字のフォントが読み込み終わったときなど、描いてある画像を捨てる */
  function clearSprites(){
    balls.forEach(bl=>{bl.spr={};});
    glowSpr=new Map();
  }

  /* --- 単語ball ---
     発光 + 暗い本体 + 色の縁 + 単語。文章に含まれていると本体が色づき、縁が白くなる
     EOS を含む ball は外側に点線の輪と「EOS」の小さな印。keyward 選択中は白い本体に赤い縁と発光
     描くのは用意した画像(glowSprite / bodySprite)を奥行きに合わせて拡大縮小して貼るだけ。画面外の ball は描かない
  */
  function drawBall(bl){
    const pr=bl.pr; if(pr.depth<NEAR) return;
    const R=bl.rPx*pr.sN;                 // 画面上の半径
    const hl=keywardTemplate.on(bl.kwKeys);   // keyward 選択中か
    const gR=R*(hl?2.3:1.8);              // 発光の半径
    if(pr.x+gR<0||pr.x-gR>p.width||pr.y+gR<0||pr.y-gR>p.height) return;
    const st=hl?'h':(bl.inSentence?'s':'n'), hv=bl===hover;   // 状態 / ホバー中か
    ctx.globalAlpha=Math.min(1,fog(pr.depth)*(hv?1.25:1));
    ctx.drawImage(glowSprite(hl?keywardTemplate.col().ring:bl.c,hl?.8:(st==='s'?.4:.19)),pr.x-gR,pr.y-gR,gR*2,gR*2);
    const sp=bodySprite(bl,st,hv), h=sp.half*pr.sN;   // 本体の画像 / 画面上の半分の大きさ
    ctx.drawImage(sp,pr.x-h,pr.y-h,h*2,h*2);
    ctx.globalAlpha=1;
  }

  /* --- 白い点 ---
     画面の中心に固定。発光と白い芯。keyward 選択中は赤い輪で囲む
  */
  function drawPoint(now){
    const c0=proj(W);                     // 白い点の画面位置
    const hl=keywardTemplate.on('point'), kc=keywardTemplate.col();   // keyward 選択中か / 選択時の色
    const pulse=.5+.5*Math.sin(now*.004);
    ctx.drawImage(glowSprite(hl?kc.ring:[255,255,255],hl?.6:.45),c0.x-30,c0.y-30,60,60);
    if(hl){
      ctx.save(); ctx.shadowColor=rgba(kc.ring,.9); ctx.shadowBlur=12;
      ctx.strokeStyle=rgba(kc.ring,1); ctx.lineWidth=2.4;
      ctx.beginPath(); ctx.arc(c0.x,c0.y,9+pulse*2,0,Math.PI*2); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle=hl?rgba(kc.core,kc.coreA):'rgba(255,255,255,.98)';
    ctx.beginPath(); ctx.arc(c0.x,c0.y,5.5+pulse*.8,0,Math.PI*2); ctx.fill();
  }

  /* --- 文章表示(画面下部) ---
     質問の単語は控えめ、答えの単語は明るく下線に ball の色。EOS は小さな印を付ける
     生成中は末尾にカーソルを点滅させ、上に今の状態を小さく出す
  */
  function drawSentence(now){
    const avail=p.width-view.infoR-40;    // 使える幅
    let fs=15;                            // 文字の大きさ
    const parts=[];                       // 表示する欄({t, bl, sep})
    sentence.forEach((bl,i)=>{ if(i===qLen&&qLen) parts.push({t:'→',sep:true}); parts.push({t:bl.w,bl}); });
    const pad=7, gap=4;                   // 欄の内側の余白 / 欄の間隔
    const lkey=sentence.length+'|'+(state==='end')+'|'+Math.round(avail);   // 配置が変わる条件
    if(!sentLayout||sentLayout.key!==lkey){   // 変わったときだけ文字幅を測り直す
      const widthOf=()=>{ctx.font=`500 ${fs}px "Noto Sans JP", sans-serif`; return parts.reduce((s,o)=>s+ctx.measureText(o.t).width+(o.sep?6:pad*2)+(o.bl&&o.bl.eos?fs*1.9:0)+gap,0)+(state==='end'?0:14);};
      let w0=widthOf();                   // 全体の幅
      while(w0>avail&&fs>9){fs--; w0=widthOf();}
      ctx.font=`500 ${fs}px "Noto Sans JP", sans-serif`;
      sentLayout={key:lkey,fs,tw:w0,widths:parts.map(o=>ctx.measureText(o.t).width)};
    }
    fs=sentLayout.fs;
    const tw=sentLayout.tw;               // 全体の幅
    const cx=view.infoR+(p.width-view.infoR)/2, y=p.height-SENTENCE_H/2+8;   // 中央X / 文章の中心Y
    const bw=Math.max(tw+28,220), bh=fs+22;   // 下地の大きさ
    // 下地(ぼかしの影は重いので、少し大きい半透明の帯を重ねて代わりにする)
    ctx.fillStyle=`rgba(${r},${g},${b},.12)`;
    ctx.beginPath(); ctx.roundRect(cx-bw/2-5,y-bh/2-4,bw+10,bh+10,bh/2+5); ctx.fill();
    ctx.fillStyle='rgba(8,12,26,.9)';
    ctx.beginPath(); ctx.roundRect(cx-bw/2,y-bh/2,bw,bh,bh/2); ctx.fill();
    // 状態
    const label=state==='end'?'EOS — 文章が止まりました。次の質問を準備中':state==='choose'?'次の単語を抽選中':promptQ.length?'質問を入力中':'白い点が釣り合いの位置へ移動中';   // 今の状態
    ctx.font='400 10px "Space Mono", monospace'; ctx.textAlign='center'; ctx.textBaseline='bottom';
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillText(label,cx,y-bh/2-6);
    // 単語
    let x=cx-tw/2;                        // 次の欄の左端
    ctx.textBaseline='middle'; ctx.textAlign='left';
    const font=`500 ${fs}px "Noto Sans JP", sans-serif`;   // 単語の書体
    parts.forEach((o,pi)=>{
      ctx.font=font;
      const w=sentLayout.widths[pi];      // 文字幅(控えから)
      if(o.sep){ ctx.fillStyle='rgba(255,255,255,.35)'; ctx.fillText(o.t,x+3,y); x+=w+6+gap; return; }
      const isQ=sentence.indexOf(o.bl)<qLen;   // 質問の単語か
      const k=p.constrain((now-o.bl.addedAt)/300,0,1);   // 出現の進み
      ctx.fillStyle=`rgba(255,255,255,${(isQ?.55:.95)*k})`;
      ctx.fillText(o.t,x+pad,y);
      if(!isQ){ ctx.fillStyle=rgba(o.bl.c,.9*k); ctx.fillRect(x+pad,y+fs*.62,w,2); }
      x+=w+pad*2;
      if(o.bl.eos){
        ctx.font=`700 ${fs*.55}px "Space Mono", monospace`;
        ctx.fillStyle=`rgba(255,255,255,${.5*k})`; ctx.fillText('EOS',x-pad+2,y+1);
        x+=fs*1.9;
      }
      x+=gap;
    });
    if(state!=='end'&&Math.floor(now/450)%2===0){ ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x+2,y-fs*.55,1.5,fs*1.1); }
  }

  /* --- ホバー中の ball の説明 ---
     単語 / 文章に含まれているか(トグル表示)/ 次に加わる確率 / 含まれていれば今の引っ張る力
     mainTree.js の tipShow へ渡す(デュアル時は情報ウィンドウに出る)
  */
  function showTip(){
    if(!hover||drag){ tipHide(); return; }
    const bl=hover;                       // 説明する ball
    const rows=[['次に加わる確率',bl.inSentence?'—':((probs.get(bl)||0)*100).toFixed(1)+'%']];   // 表の行
    if(bl.inSentence){
      const a=weights.get(bl)||0;         // 重み(正規化済み)
      rows.push(['引っ張る力',(a*len(sub(bl.pos,W))).toFixed(1)]);
      rows.push(['重要度(重み)',a.toFixed(2)]);
    }
    tipShow({title:bl.w,badge:bl.eos?'EOS':'',color:hex(bl.c),
      toggle:{label:'文章に',on:bl.inSentence,onText:'含まれている',offText:'含まれていない'},rows},
      p.winMouseX,p.winMouseY);
  }

  /* ── p5 ── */
  p.setup=()=>{
    p.pixelDensity(Math.min(window.devicePixelRatio||1,MAX_DPR));
    p.frameRate(FPS);
    const c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); p.background(3,5,14);
    ctx=p.drawingContext;
    const el=c.elt;                       // canvas 要素
    el.style.cursor='grab';
    // ドラッグで横回転(ポインタを捕まえて、canvas の外へ出ても続ける)
    el.addEventListener('pointerdown',e=>{drag={x:e.clientX,id:e.pointerId}; el.setPointerCapture(e.pointerId); el.style.cursor='grabbing';});
    el.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){yaw+=(e.clientX-drag.x)*DRAG_SPEED; drag.x=e.clientX;}});
    const end=e=>{if(drag&&e.pointerId===drag.id){drag=null; el.style.cursor='grab';}};   // ドラッグ終了
    el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
    el.addEventListener('pointerenter',()=>{over=true;});
    el.addEventListener('pointerleave',()=>{over=false;});
    calcView(true);
    buildWorld();
    newQuestion(p.millis());
    registerInput();                      // 情報ウィンドウの入力欄に、質問の入力を登録
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{clearSprites(); sentLayout=null;});   // フォントが揃ったら描き直す
  };
  p.draw=()=>{
    const now=p.millis();
    ctx.setTransform(p.pixelDensity(),0,0,p.pixelDensity(),0,0);
    ctx.fillStyle='rgb(3,5,14)'; ctx.fillRect(0,0,p.width,p.height);
    calcView();
    update(now);
    balls.forEach(bl=>{bl.pr=proj(bl.pos);});
    // ホバー判定(手前の ball を優先)
    hover=null;
    if(over&&!drag){
      let best=Infinity;                  // いちばん手前の奥行き
      balls.forEach(bl=>{
        const pr=bl.pr; if(pr.depth<NEAR) return;
        if(Math.hypot(p.mouseX-pr.x,p.mouseY-pr.y)<bl.rPx*pr.sN&&pr.depth<best){best=pr.depth; hover=bl;}
      });
    }
    drawTrail(now);
    drawLines(now);
    drawCands(now);
    balls.slice().sort((a,c)=>c.pr.depth-a.pr.depth).forEach(bl=>drawBall(bl));   // 奥から順に
    drawPoint(now);
    drawSentence(now);
    showTip();
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight); calcView(true); sentLayout=null;};
}
