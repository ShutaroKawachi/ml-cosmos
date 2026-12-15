/* ── 線形回帰 ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：回帰式(最初・点の追加・点の移動) */
function sketchLinReg(p,col,wrap){
  const {r,g,b}=hx(col);
  let pts=[],dragging=null;
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap);
    for(let i=0;i<25;i++) pts.push({x:p.random(60,p.width-60),y:p.height/2+p.random(-p.height*.3,p.height*.3)+-(p.random(60,p.width-60)-p.width/2)*.4});
    logReg('最小二乗法で回帰線を引く');
  };
  function regression(){
    let n=pts.length; if(n<2) return null;
    let mx=pts.reduce((s,p)=>s+p.x,0)/n, my=pts.reduce((s,p)=>s+p.y,0)/n;
    let num=pts.reduce((s,p)=>s+(p.x-mx)*(p.y-my),0);
    let den=pts.reduce((s,p)=>s+(p.x-mx)**2,0);
    if(den===0) return null;
    let slope=num/den, intercept=my-slope*mx;
    return {slope,intercept};
  }
  p.mousePressed=()=>{
    let hit=pts.find(pt=>p.dist(p.mouseX,p.mouseY,pt.x,pt.y)<10);
    if(hit) dragging=hit; else{ pts.push({x:p.mouseX,y:p.mouseY}); logReg('点を追加して回帰線を引き直し'); }
  };
  /* --- 回帰式をログへ --- */
  function logReg(title){
    const reg=regression(); if(!reg) return;   // 今の回帰式
    sceneLog({title,badge:`${pts.length} 点`,color:col,lines:[`y = ${reg.slope.toFixed(2)}x + ${reg.intercept.toFixed(1)}`]});
  }
  p.mouseReleased=()=>{if(dragging) logReg('点を動かして回帰線を引き直し'); dragging=null;};
  p.mouseDragged=()=>{if(dragging){dragging.x=p.mouseX;dragging.y=p.mouseY;}};
  p.draw=()=>{
    p.background(3,5,14);
    let reg=regression();
    if(reg){
      // residuals
      pts.forEach(pt=>{
        let py=reg.slope*pt.x+reg.intercept;
        p.stroke(255,107,107,50); p.strokeWeight(1);
        p.line(pt.x,pt.y,pt.x,py);
      });
      // regression line
      let x1=0,y1=reg.slope*x1+reg.intercept;
      let x2=p.width,y2=reg.slope*x2+reg.intercept;
      p.stroke(r,g,b,160); p.strokeWeight(2.5);
      p.line(x1,y1,x2,y2);
      // equation
      let eq=`y = ${reg.slope.toFixed(2)}x + ${reg.intercept.toFixed(1)}`;
      p.noStroke(); p.fill(r,g,b,200); p.textSize(12);
      p.textFont('Space Mono'); p.textAlign(p.LEFT);
      p.text(eq,16,p.height-16);
    }
    // points
    pts.forEach(pt=>{
      p.noStroke(); p.fill(255,255,255,220); p.circle(pt.x,pt.y,9);
    });
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
