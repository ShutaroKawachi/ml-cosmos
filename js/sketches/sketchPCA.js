/* ── PCA ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：第1主成分の向き(最初・点の追加)・投影の切り替え */
function sketchPCA(p,col,wrap){
  const {r,g,b}=hx(col);
  let pts=[], cx, cy, showProjected=false;
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); cx=p.width/2; cy=p.height/2;
    for(let i=0;i<40;i++){
      let t2=p.random()*Math.PI*2, d=p.randomGaussian(0,80);
      pts.push({x:cx+Math.cos(t2*.3)*d*1.8,y:cy+Math.sin(t2*.3)*d*.7+p.random(-20,20)});
    }
    logPCA('分散が最大になる向きを探す');
  };
  function getPCA(){
    let mx=pts.reduce((s,p)=>s+p.x,0)/pts.length;
    let my=pts.reduce((s,p)=>s+p.y,0)/pts.length;
    let xx=0,xy=0,yy=0;
    pts.forEach(pt=>{let dx=pt.x-mx,dy=pt.y-my;xx+=dx*dx;xy+=dx*dy;yy+=dy*dy;});
    xx/=pts.length;xy/=pts.length;yy/=pts.length;
    let angle=.5*Math.atan2(2*xy,xx-yy);
    return {mx,my,angle};
  }
  /* --- 第1主成分の向きをログへ --- */
  function logPCA(title){
    const {angle}=getPCA();   // 第1主成分の角度(rad)
    sceneLog({title,badge:`${pts.length} 点`,color:col,lines:[`第1主成分の向き ${(-angle*180/Math.PI).toFixed(1)}°`]});
  }
  p.mousePressed=()=>{pts.push({x:p.mouseX,y:p.mouseY}); logPCA('点を追加して主成分を計算し直し');};
  p.keyPressed=()=>{showProjected=!showProjected; sceneLog({title:showProjected?'第1主成分へ投影':'投影を解除',color:col,lines:[showProjected?'2次元の点を1本の軸の上に落とします':'元の2次元の点に戻します']});};
  p.draw=()=>{
    p.background(3,5,14);
    let {mx,my,angle}=getPCA();
    // original points
    pts.forEach(pt=>{p.noStroke();p.fill(r,g,b,180);p.circle(pt.x,pt.y,8);});
    // PC1 axis
    let len=Math.min(p.width,p.height)*.45;
    let ax=Math.cos(angle), ay=Math.sin(angle);
    p.stroke(r,g,b,160); p.strokeWeight(2);
    p.line(mx-ax*len,my-ay*len,mx+ax*len,my+ay*len);
    // PC2 axis
    p.stroke(255,209,102,80); p.strokeWeight(1);
    p.line(mx-ay*len*.5,my+ax*len*.5,mx+ay*len*.5,my-ax*len*.5);
    // projections
    if(showProjected){
      pts.forEach(pt=>{
        let dx=pt.x-mx,dy=pt.y-my;
        let d=dx*ax+dy*ay;
        let px2=mx+ax*d,py2=my+ay*d;
        p.stroke(255,255,255,40); p.strokeWeight(1);
        p.line(pt.x,pt.y,px2,py2);
        p.noStroke(); p.fill(6,214,160,200); p.circle(px2,py2,6);
      });
    }
    p.noStroke();p.fill(r,g,b,200);p.textSize(11);p.textAlign(p.LEFT);
    p.text('第1主成分 (PC1)',mx+ax*len*.1+10,my+ay*len*.1);
    p.fill(200,200,200,100);p.textSize(10);p.text('クリックで点追加 / キーで投影表示',10,p.height-10);
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
