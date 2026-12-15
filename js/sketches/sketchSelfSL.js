/* ── 自己教師あり ── */
/* 情報ウィンドウのログ(デュアルモニター時。mainTree.js の sceneLog)：隠れたパッチの予測・新しい画像 */
function sketchSelfSL(p,col,wrap){
  const {r,g,b}=hx(col);
  let patches=[],t=0,predicted=null;
  p.setup=()=>{
    let c=p.createCanvas(wrap.offsetWidth,wrap.offsetHeight);
    c.parent(wrap); buildPatches();
  };
  function buildPatches(){
    patches=[];
    let cols=6,rows=4,pw=Math.floor(p.width/cols)-6,ph=Math.floor(p.height/rows)-6;
    for(let row=0;row<rows;row++){
      for(let col=0;col<cols;col++){
        let maskP=p.random()<.35;
        let hue=[Math.floor(p.random(4))*90];
        patches.push({
          x:col*(pw+6)+3,y:row*(ph+6)+3+30,w:pw,h:ph,
          masked:maskP,hue:hue[0],
          phase:p.random(p.TWO_PI),spd:p.random(.5,1.5)
        });
      }
    }
  }
  p.draw=()=>{
    t=p.frameCount*.016;
    p.background(3,5,14);
    patches.forEach(pt=>{
      if(pt.masked){
        // masked: show question mark with glow
        let pulse=.5+.5*Math.sin(t*2+pt.phase);
        p.noStroke(); p.fill(r,g,b,20+pulse*40);
        p.rect(pt.x,pt.y,pt.w,pt.h,4);
        p.stroke(r,g,b,80+pulse*80); p.strokeWeight(1.5); p.noFill();
        p.rect(pt.x,pt.y,pt.w,pt.h,4);
        p.noStroke(); p.fill(r,g,b,120+pulse*100);
        p.textAlign(p.CENTER,p.CENTER); p.textSize(16);
        p.text('?',pt.x+pt.w/2,pt.y+pt.h/2);
      } else {
        // visible: colored gradient representing learned feature
        let hues=[[91,138,255],[255,107,107],[6,214,160],[255,209,102]];
        let [pr2,pg,pb]=hues[pt.hue%4];
        let wave=.5+.5*Math.sin(t*pt.spd+pt.phase);
        p.noStroke();
        for(let i=0;i<4;i++){
          p.fill(pr2,pg,pb,(wave*80+40)*(1-i*.2));
          p.rect(pt.x+i*2,pt.y+i*2,pt.w-i*4,pt.h-i*4,4);
        }
      }
    });
    // label
    p.noStroke(); p.fill(255,255,255,160); p.textAlign(p.CENTER); p.textSize(12);
    p.text('■ 見えているパッチから表現を学習し、? を予測する',p.width/2,16);
    // periodic reveal
    if(p.frameCount%90===0){
      let k=0; patches.forEach(pt=>{if(pt.masked&&Math.random()<.4){pt.masked=false;k++;}});   // k = 今回予測して表示したパッチの数
      if(k) sceneLog({title:`隠れたパッチを ${k} 枚予測`,badge:`残り ${patches.filter(pt=>pt.masked).length} 枚`,color:col,lines:['見えているパッチの特徴から、? の中身を当てます']});
    }
    if(p.frameCount%270===0){ buildPatches(); sceneLog({title:'新しい画像で学習',badge:`? ${patches.filter(pt=>pt.masked).length} 枚`,color:col,lines:['一部のパッチを隠し、残りから当てる練習をします']}); }
  };
  p.windowResized=()=>{p.resizeCanvas(wrap.offsetWidth,wrap.offsetHeight);buildPatches();};
}
