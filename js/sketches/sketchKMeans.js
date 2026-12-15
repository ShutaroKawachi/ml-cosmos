/* ── K-Means ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：割り当てと重心の更新(反復)・収束・点の追加 */
function sketchKMeans(p,col,wrap){
  const {r,g,b}=hx(col);
  const K=3, COLS=[[91,138,255],[255,107,107],[6,214,160]];
  let pts=[], centroids=[], t=0, phase=0, timer=0;
  let iter=0, converged=false;             // 反復の回数 / 重心が動かなくなったか(ログ用)
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); reset();
  };
  function reset(){
    pts=[];
    for(let k=0;k<3;k++) for(let i=0;i<20;i++) pts.push({x:p.randomGaussian(p.width*(k*.3+.2),40),y:p.randomGaussian(p.height/2,50),k:-1});
    centroids=Array.from({length:K},()=>({x:p.random(80,p.width-80),y:p.random(60,p.height-60)}));
    phase=0; timer=0; iter=0; converged=false;
    sceneLog({title:'新しい点と重心',badge:`K = ${K}`,color:col,lines:[`${pts.length} 点・重心はランダムな位置から`]});
  }
  function assign(){pts.forEach(pt=>{let md=9e9;centroids.forEach((c,i)=>{let d=(pt.x-c.x)**2+(pt.y-c.y)**2;if(d<md){md=d;pt.k=i;}});});}
  function update(){centroids.forEach((c,i)=>{let cl=pts.filter(p=>p.k===i);if(cl.length){c.x=cl.reduce((s,p)=>s+p.x,0)/cl.length;c.y=cl.reduce((s,p)=>s+p.y,0)/cl.length;}});}
  p.mousePressed=()=>{if(p.mouseX>0&&p.mouseX<p.width&&p.mouseY>0&&p.mouseY<p.height){pts.push({x:p.mouseX,y:p.mouseY,k:-1}); converged=false; sceneLog({title:'点を追加',color:col,lines:[`全 ${pts.length} 点`]});}};
  p.draw=()=>{
    t=p.frameCount*.016; timer++;
    p.background(3,5,14,30);
    if(timer%90===0){
      const before=centroids.map(c=>({x:c.x,y:c.y}));   // 更新前の重心
      assign();update(); iter++;
      const moved=Math.max(...centroids.map((c,i)=>Math.hypot(c.x-before[i].x,c.y-before[i].y)));   // 重心が動いた最大の距離(px)
      if(moved>.5){ converged=false; sceneLog({title:`反復 ${iter}：割り当て → 重心の更新`,badge:`移動 ${moved.toFixed(1)}px`,color:col,lines:[centroids.map((c,i)=>`C${i+1}: ${pts.filter(q=>q.k===i).length} 点`).join('  ')]}); }
      else if(!converged){ converged=true; sceneLog({title:'収束しました',badge:`反復 ${iter}`,color:col,lines:['重心がほとんど動かなくなりました']}); }
    }
    // Voronoi-like coloring (fast approximation)
    for(let x=0;x<p.width;x+=12){for(let y=0;y<p.height;y+=12){
      let best=-1,md=9e9;
      centroids.forEach((c,i)=>{let d=(x-c.x)**2+(y-c.y)**2;if(d<md){md=d;best=i;}});
      p.noStroke(); p.fill(COLS[best][0],COLS[best][1],COLS[best][2],18);
      p.rect(x,y,12,12);
    }}
    // points
    pts.forEach(pt=>{
      let c2=pt.k>=0?COLS[pt.k]:[200,200,200];
      p.noStroke(); p.fill(c2[0],c2[1],c2[2],190); p.circle(pt.x,pt.y,8);
    });
    // centroids
    centroids.forEach((c,i)=>{
      p.stroke(255,255,255,200); p.strokeWeight(2); p.fill(COLS[i][0],COLS[i][1],COLS[i][2],255);
      p.circle(c.x,c.y,20);
      p.noStroke(); p.fill(255,255,255,220); p.textSize(10); p.textAlign(p.CENTER,p.CENTER);
      p.text('C'+(i+1),c.x,c.y);
    });
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
