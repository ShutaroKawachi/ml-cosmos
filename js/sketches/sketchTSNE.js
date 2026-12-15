/* ── t-SNE ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：配置の開始・途中経過・落ち着いたとき */
function sketchTSNE(p,col,wrap){
  const CCOLS=[[91,138,255],[255,107,107],[6,214,160],[255,209,102]];
  let pts=[]; let iter=0;
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); reset();
  };
  function reset(){
    pts=[];
    [[.25,.35],[.7,.3],[.3,.7],[.7,.7]].forEach((center,ci)=>{
      for(let i=0;i<18;i++){
        // Start scattered, let them converge
        pts.push({x:p.random(p.width),y:p.random(p.height),tx:p.randomGaussian(center[0]*p.width,30),ty:p.randomGaussian(center[1]*p.height,30),c:ci});
      }
    });
    iter=0;
    sceneLog({title:'散らばった点から配置を始める',badge:`${pts.length} 点`,color:'#5B8AFF',lines:['近い点どうしを引き寄せ、別のまとまりとは離します']});
  }
  p.draw=()=>{
    p.background(3,5,14,20);
    iter++;
    if(iter===150||iter===300) sceneLog({title:`反復 ${iter}`,color:'#5B8AFF',lines:[iter===300?'まとまりが分かれ、配置が落ち着きました':'まとまりが見え始めました']});
    let speed=p.map(p.min(iter,300),0,300,5,.3);
    // attract to target (simulating t-SNE convergence)
    pts.forEach(pt=>{
      pt.x+=(pt.tx-pt.x)*speed*.02+p.randomGaussian(0,.5*(1-p.min(iter,300)/300));
      pt.y+=(pt.ty-pt.y)*speed*.02+p.randomGaussian(0,.5*(1-p.min(iter,300)/300));
    });
    // repel between different clusters
    for(let i=0;i<pts.length;i++){
      for(let j=i+1;j<pts.length;j++){
        let a=pts[i],b=pts[j];
        if(a.c===b.c) continue;
        let dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy)+.1;
        if(d<60){let f=(.1*(60-d))/d;a.x+=dx*f;a.y+=dy*f;b.x-=dx*f;b.y-=dy*f;}
      }
    }
    pts.forEach(pt=>{
      let c2=CCOLS[pt.c];
      p.noStroke(); p.fill(c2[0],c2[1],c2[2],200); p.circle(pt.x,pt.y,8);
    });
    p.noStroke();p.fill(200,200,200,80);p.textSize(10);p.textAlign(p.LEFT);
    p.text(`反復: ${iter}`,10,p.height-10);
    if(iter>400){reset();}
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
