/* ── Q学習 ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：エピソードの終わり(ゴール / 打ち切り) */
function sketchQLearn(p,col,wrap){
  const {r,g,b}=hx(col);
  const GRID=8;
  let cell, agent, goal, walls, Q, episode=0, step2=0;
  p.setup=()=>{let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);c.parent(wrap);reset();};
  function reset(){
    cell=Math.floor(Math.min(wrap.offsetWidth,wrap.offsetHeight)/GRID)-2;
    agent={x:0,y:0};
    goal={x:GRID-1,y:GRID-1};
    walls=new Set();
    [[2,1],[2,2],[2,3],[4,3],[4,4],[4,5],[6,2],[6,3]].forEach(([x,y])=>walls.add(`${x},${y}`));
    Q={};
    for(let x=0;x<GRID;x++) for(let y=0;y<GRID;y++) Q[`${x},${y}`]=[0,0,0,0];
    episode=0; step2=0;
  }
  function stateKey(x,y){return `${x},${y}`;}
  function valid(x,y){return x>=0&&x<GRID&&y>=0&&y<GRID&&!walls.has(`${x},${y}`);}
  const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
  function bestAction(x,y){let q=Q[stateKey(x,y)];return q.indexOf(Math.max(...q));}
  function step(){
    let eps=Math.max(.1,1-episode*.005);
    let ax,ay,ai;
    if(Math.random()<eps){ai=Math.floor(Math.random()*4);}
    else{ai=bestAction(agent.x,agent.y);}
    let[dx,dy]=DIRS[ai];
    let nx=agent.x+dx,ny=agent.y+dy;
    if(!valid(nx,ny)){nx=agent.x;ny=agent.y;}
    let reward=(nx===goal.x&&ny===goal.y)?100:walls.has(`${nx},${ny}`)?-10:-1;
    let maxQ=Math.max(...Q[stateKey(nx,ny)]);
    Q[stateKey(agent.x,agent.y)][ai]+=.3*(reward+.9*maxQ-Q[stateKey(agent.x,agent.y)][ai]);
    agent={x:nx,y:ny};
    if(agent.x===goal.x&&agent.y===goal.y){sceneLog({title:`エピソード ${episode+1}：ゴール`,badge:`${step2+1} 手`,color:col,lines:[`ランダムに動く割合 ε = ${eps.toFixed(2)}`]});agent={x:0,y:0};episode++;step2=0;}
    step2++;
    if(step2>80){sceneLog({title:`エピソード ${episode+1}：打ち切り`,badge:'80 手',color:col,lines:[`ランダムに動く割合 ε = ${eps.toFixed(2)}`]});agent={x:0,y:0};episode++;step2=0;}
  }
  p.draw=()=>{
    p.background(3,5,14);
    let ox=(p.width-GRID*cell)/2, oy=(p.height-GRID*cell)/2;
    // Q value heatmap
    for(let x=0;x<GRID;x++){
      for(let y=0;y<GRID;y++){
        let maxq=Math.max(...Q[stateKey(x,y)]);
        let norm=p.map(maxq,-5,20,0,1,true);
        p.noStroke(); p.fill(r*norm,g*norm,b*norm,120);
        p.rect(ox+x*cell,oy+y*cell,cell-1,cell-1,2);
        if(walls.has(`${x},${y}`)){p.fill(40,40,60,200);p.rect(ox+x*cell,oy+y*cell,cell-1,cell-1,2);}
      }
    }
    // Goal
    p.noStroke(); p.fill(255,209,102,200);
    p.circle(ox+goal.x*cell+cell/2,oy+goal.y*cell+cell/2,cell*.6);
    p.textAlign(p.CENTER,p.CENTER);p.textSize(cell*.35);p.text('🏆',ox+goal.x*cell+cell/2,oy+goal.y*cell+cell/2);
    // Agent
    p.noStroke(); p.fill(r,g,b,220);
    p.circle(ox+agent.x*cell+cell/2,oy+agent.y*cell+cell/2,cell*.55);
    p.fill(255); p.textSize(cell*.28); p.text('🤖',ox+agent.x*cell+cell/2,oy+agent.y*cell+cell/2);
    // step
    if(p.frameCount%3===0) step();
    p.noStroke();p.fill(200,200,200,120);p.textSize(11);p.textAlign(p.LEFT);
    p.text(`エピソード: ${episode}  ステップ: ${step2}`,10,p.height-10);
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);reset();};
}
