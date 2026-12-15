/* ── 方策勾配法 ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：エピソードの終わり(星に到達) */
function sketchPG(p,col,wrap){
  const {r,g,b}=hx(col);
  let agent,trails=[],rewards=[],totalR=0,episode=0;
  p.setup=()=>{let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);c.parent(wrap);placeGoals();reset();};
  function reset(){agent={x:p.width/2,y:p.height*.7,vx:0,vy:0};trails=[];rewards=[];totalR=0;}
  let GOALS=[];                            // 星(ゴール)の位置
  /* --- 星を置く ---
     canvas の大きさに合わせて置く(2026.12.08 修正：以前は canvas を作る前の大きさ(100×100)で計算していて、星が左上の隅に集まっていた)
  */
  function placeGoals(){GOALS=[{x:p.width*.2,y:p.height*.2},{x:p.width*.5,y:p.height*.15},{x:p.width*.8,y:p.height*.2}];}
  p.draw=()=>{
    p.background(3,5,14,15);
    // goals
    GOALS.forEach(g=>{
      p.noStroke(); p.fill(255,209,102,40+20*Math.sin(p.frameCount*.05+g.x));
      p.circle(g.x,g.y,40);
      p.fill(255,209,102,160); p.textAlign(p.CENTER,p.CENTER); p.textSize(18); p.text('⭐',g.x,g.y);
    });
    // update agent (policy improving each episode)
    let skill=Math.min(episode*.03,0.8);
    let nearest=GOALS.reduce((best,g)=>{let d=p.dist(agent.x,agent.y,g.x,g.y);return d<best.d?{g,d}:{g:best.g,d:best.d};},{g:GOALS[0],d:9e9}).g;
    let dx=nearest.x-agent.x,dy=nearest.y-agent.y,dist=Math.sqrt(dx*dx+dy*dy)||1;
    agent.vx+=((dx/dist)*2)*skill+p.randomGaussian(0,2*(1-skill));
    agent.vy+=((dy/dist)*2)*skill+p.randomGaussian(0,2*(1-skill));
    agent.vx*=.92; agent.vy*=.92;
    agent.x+=agent.vx; agent.y+=agent.vy;
    trails.push({x:agent.x,y:agent.y});
    if(trails.length>80) trails.shift();
    // check reward
    GOALS.forEach(g=>{if(p.dist(agent.x,agent.y,g.x,g.y)<25){totalR+=10;episode++;rewards.push(totalR);if(rewards.length>50)rewards.shift();
      sceneLog({title:`エピソード ${episode}：⭐ に到達`,badge:`報酬 +10`,color:col,lines:[`方策の上達 ${Math.round(Math.min(episode*.03,.8)*100)}%`]});   // 情報ウィンドウのログ
      reset();}});
    // boundary bounce
    if(agent.x<20||agent.x>p.width-20){agent.vx*=-1;agent.x=p.constrain(agent.x,20,p.width-20);}
    if(agent.y<20||agent.y>p.height-20){agent.vy*=-1;agent.y=p.constrain(agent.y,20,p.height-20);}
    // trails
    trails.forEach((tr,i)=>{p.noStroke();p.fill(r,g,b,p.map(i,0,trails.length,0,120));p.circle(tr.x,tr.y,4);});
    // agent
    p.noStroke(); p.fill(r,g,b,220); p.circle(agent.x,agent.y,16);
    // reward chart (mini)
    if(rewards.length>1){
      let cx=p.width-100,cy=p.height-40,cw=80,ch=35;
      p.fill(255,255,255,10); p.noStroke(); p.rect(cx-5,cy-ch-5,cw+10,ch+10,4);
      p.stroke(r,g,b,160); p.strokeWeight(1.5); p.noFill();
      let maxR=Math.max(...rewards)||1;
      p.beginShape();
      rewards.forEach((rv,i)=>p.vertex(cx+p.map(i,0,rewards.length-1,0,cw),cy-p.map(rv,0,maxR,0,ch)));
      p.endShape();
    }
    p.noStroke();p.fill(200,200,200,120);p.textSize(10);p.textAlign(p.LEFT);
    p.text(`エピソード: ${episode}  累積報酬: ${totalR}`,10,p.height-10);
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);placeGoals();};
}
