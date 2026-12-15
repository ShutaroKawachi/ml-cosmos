/* ── Apriori ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：表示しているルール(支持度・確信度) */
function sketchApriori(p,col,wrap){
  const {r,g,b}=hx(col);
  const ITEMS=['🍞','🥛','🧈','🥚','☕','🍎'];
  let rules=[],timer=0,step=0;
  const allRules=[
    {from:[0,1],to:2,sup:.72,conf:.85},{from:[0,2],to:1,sup:.65,conf:.8},
    {from:[3,4],to:5,sup:.55,conf:.75},{from:[1],to:0,sup:.8,conf:.9},
    {from:[4],to:3,sup:.6,conf:.7},{from:[0,1,2],to:3,sup:.4,conf:.65}
  ];
  let positions=ITEMS.map((_,i)=>{
    let angle=(i/ITEMS.length)*Math.PI*2-Math.PI/2;
    let rx=Math.min(wrap.offsetWidth,wrap.offsetHeight)*.3;
    return {x:wrap.offsetWidth/2+Math.cos(angle)*rx*.85,y:wrap.offsetHeight/2+Math.sin(angle)*rx*.6};
  });
  let activeRule=-1, glowItems=new Set();
  p.setup=()=>{let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);c.parent(wrap);};
  p.draw=()=>{
    p.background(3,5,14,40);
    timer++;
    if(timer%120===0){
      step=(step+1)%allRules.length;
      activeRule=step;
      glowItems=new Set([...allRules[step].from,allRules[step].to]);
      const ru=allRules[step];   // 今のルール
      sceneLog({title:`${ru.from.map(i=>ITEMS[i]).join('+')} → ${ITEMS[ru.to]}`,badge:`ルール ${step+1}`,color:col,lines:[`支持度 ${ru.sup}・確信度 ${ru.conf}`]});
    }
    // draw rule arcs
    allRules.forEach((rule,ri)=>{
      let alpha=ri===activeRule?160:30;
      rule.from.forEach(fi=>{
        let a=positions[fi],b=positions[rule.to];
        p.stroke(r,g,b,alpha); p.strokeWeight(ri===activeRule?2.5:1);
        let mx=(a.x+b.x)/2, my=(a.y+b.y)/2-40;
        p.noFill(); p.beginShape();
        for(let t2=0;t2<=1;t2+=.05){
          let x=p.lerp(p.lerp(a.x,mx,t2),p.lerp(mx,b.x,t2),t2);
          let y=p.lerp(p.lerp(a.y,my,t2),p.lerp(my,b.y,t2),t2);
          p.vertex(x,y);
        }
        p.endShape();
      });
    });
    // items
    ITEMS.forEach((item,i)=>{
      let pos=positions[i];
      let glow=glowItems.has(i);
      p.noStroke();
      p.fill(r,g,b,glow?180:50);
      p.circle(pos.x,pos.y,glow?48:36);
      p.textAlign(p.CENTER,p.CENTER); p.textSize(glow?22:16);
      p.text(item,pos.x,pos.y);
    });
    // rule info
    if(activeRule>=0){
      let rule=allRules[activeRule];
      let fromItems=rule.from.map(i=>ITEMS[i]).join('+');
      p.noStroke(); p.fill(255,255,255,180); p.textSize(12); p.textAlign(p.CENTER);
      p.text(`${fromItems} → ${ITEMS[rule.to]}   support:${rule.sup}  conf:${rule.conf}`,p.width/2,p.height-24);
    }
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);positions=ITEMS.map((_,i)=>{let angle=(i/ITEMS.length)*Math.PI*2-Math.PI/2;let rx=Math.min(p.width,p.height)*.3;return{x:p.width/2+Math.cos(angle)*rx*.85,y:p.height/2+Math.sin(angle)*rx*.6};});};
}
