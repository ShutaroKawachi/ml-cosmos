/* ── ランダムフォレスト ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：それぞれの木が育ち終えたとき */
function sketchRF(p,col,wrap){
  const {r,g,b}=hx(col);
  let trees=[],t=0,growing=[];
  let grown=new Set();                     // 育ち終えたことをログへ出した木の番号
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap);
    for(let i=0;i<6;i++) initTree(i);
  };
  function initTree(i){
    let cols=6, rows=Math.ceil(6/cols);
    let cw=p.width/cols, ch=p.height/rows;
    let tx=((i%cols)+.5)*cw, ty=(Math.floor(i/cols)+.5)*ch;
    let nodes=[];
    function grow(x,y,w,depth,maxD){
      if(depth>maxD||w<6) return;
      nodes.push({x,y,w,depth,born:p.frameCount+p.random(0,30)*i});
      grow(x-w/2,y+35,w*.7,depth+1,maxD);
      grow(x+w/2,y+35,w*.7,depth+1,maxD);
    }
    grow(tx,ty-ch*.35,cw*.28,0,p.floor(p.random(2,5)));
    trees[i]={nodes,tx,ty};
  }
  p.draw=()=>{
    t=p.frameCount*.016;
    p.background(3,5,14,30);
    trees.forEach((tree,ti)=>{   // 木が育ち終えたらログへ
      if(grown.has(ti)||tree.nodes.some(nd=>nd.born>p.frameCount)) return;
      grown.add(ti);
      sceneLog({title:`木 ${ti+1} が育ちました`,badge:`node ${tree.nodes.length} 個`,color:col,lines:[`深さ ${Math.max(...tree.nodes.map(nd=>nd.depth))}`+(grown.size===trees.length?' ・ すべての木がそろい、多数決で予測します':'')]});
    });
    trees.forEach((tree,ti)=>{
      tree.nodes.forEach(nd=>{
        if(nd.born>p.frameCount) return;
        let age=p.frameCount-nd.born;
        let alpha=p.min(age*8,180);
        let pulse=0.5+0.5*Math.sin(t*1.5+ti*1.1+nd.depth*.7);
        p.noStroke();
        p.fill(r,g,b,alpha*(.4+.3*pulse));
        p.circle(nd.x,nd.y,nd.w*.45);
      });
      // edges
      for(let i=0;i<tree.nodes.length;i++){
        let nd=tree.nodes[i];
        let li=i*2+1,ri=i*2+2;
        if(tree.nodes[li]&&tree.nodes[li].born<=p.frameCount&&nd.born<=p.frameCount){
          p.stroke(r,g,b,60); p.strokeWeight(.7);
          p.line(nd.x,nd.y,tree.nodes[li].x,tree.nodes[li].y);
        }
        if(tree.nodes[ri]&&tree.nodes[ri].born<=p.frameCount&&nd.born<=p.frameCount){
          p.stroke(r,g,b,60); p.strokeWeight(.7);
          p.line(nd.x,nd.y,tree.nodes[ri].x,tree.nodes[ri].y);
        }
      }
    });
    // vote glow center
    let cx=p.width/2,cy=p.height/2;
    p.noStroke();
    p.fill(r,g,b,30+20*Math.sin(t));
    p.circle(cx,cy,80+20*Math.sin(t*.8));
    p.fill(r,g,b,200);
    p.textAlign(p.CENTER,p.CENTER);
    p.textSize(11);
    p.textFont('Noto Sans JP');
    p.text('多数決',cx,cy);
  };
  p.windowResized=()=>p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);
}
