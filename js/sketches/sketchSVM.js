/* ── SVM ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：境界の位置(最初・点の移動) */
function sketchSVM(p,col,wrap){
  const {r,g,b}=hx(col);
  let pts=[],dragging=null;
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap);
    for(let i=0;i<24;i++) pts.push({x:p.random(80,p.width*.45),y:p.random(60,p.height-60),lbl:0,drag:false});
    for(let i=0;i<24;i++) pts.push({x:p.random(p.width*.55,p.width-80),y:p.random(60,p.height-60),lbl:1,drag:false});
    sceneLog({title:'2つのクラスの間に境界を引く',badge:'48 点',color:col,lines:[`境界 x = ${getBoundary().toFixed(0)}px`]});
  };
  function getBoundary(){
    let l0=pts.filter(p=>p.lbl===0), l1=pts.filter(p=>p.lbl===1);
    let cx0=l0.reduce((s,p)=>s+p.x,0)/l0.length;
    let cx1=l1.reduce((s,p)=>s+p.x,0)/l1.length;
    return (cx0+cx1)/2;
  }
  p.mousePressed=()=>{pts.forEach(pt=>{if(p.dist(p.mouseX,p.mouseY,pt.x,pt.y)<12){dragging=pt;}});};
  p.mouseReleased=()=>{if(dragging) sceneLog({title:'点を動かして境界を引き直し',color:col,lines:[`境界 x = ${getBoundary().toFixed(0)}px`]}); dragging=null;};
  p.mouseDragged=()=>{if(dragging){dragging.x=p.mouseX;dragging.y=p.mouseY;}};
  p.draw=()=>{
    p.background(3,5,14);
    let bx=getBoundary();
    let margin=50;
    // margin zone
    p.noStroke(); p.fill(r,g,b,8);
    p.rect(bx-margin,0,margin*2,p.height);
    // boundary
    p.stroke(r,g,b,120); p.strokeWeight(2);
    p.line(bx,0,bx,p.height);
    // margin lines
    p.stroke(r,g,b,40); p.strokeWeight(1); p.drawingContext.setLineDash([6,4]);
    p.line(bx-margin,0,bx-margin,p.height);
    p.line(bx+margin,0,bx+margin,p.height);
    p.drawingContext.setLineDash([]);
    // points
    pts.forEach(pt=>{
      let sv=Math.abs(pt.x-bx)<margin+20;
      p.noStroke();
      p.fill(pt.lbl===0?[r,g,b]:[255,107,107], sv?230:140);
      p.circle(pt.x,pt.y,sv?14:9);
      if(sv){p.stroke(255,255,255,60);p.strokeWeight(1.5);p.noFill();p.circle(pt.x,pt.y,18);}
    });
    // labels
    p.noStroke(); p.textAlign(p.CENTER);p.textSize(11);p.fill(r,g,b,180);p.text('クラスA',bx-p.width*.2,30);
    p.fill(255,107,107,180);p.text('クラスB',bx+p.width*.2,30);
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
