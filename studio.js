function mountStudio(root){
  "use strict";
  const $=s=>root.querySelector(s);
  const knobs=Array.from(root.querySelectorAll(".knob input"));
  const presets=Array.from(root.querySelectorAll("[data-preset]"));
  const settings=[[24,12],[12,12],[12,24]];
  const scrub=$("#scrub"), play=$("#play"), chart=$("#chart");
  const fix=(x,d=2)=>x.toFixed(d).replace(/^-0\.(0+)$/,"0.$1");
  const line=(x,y,a,b,c="gridline")=>'<path class="'+c+'" d="M'+x+' '+y+'L'+a+' '+b+'"/>';
  const txt=(x,y,s,anchor="middle")=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>';
  let model,raf=null,previous=0,position=+scrub.value,phase="",left,right,width;
  function stats(rows){
    $(".stats").innerHTML=rows.map(([key,val])=>'<div><span>'+key+'</span><b>'+val+'</b></div>').join("");
  }
  function render(){
    const params={};
    for(const input of knobs){
      params[input.id]=Number(input.value);
      const o=input.parentElement.querySelector("output");
      o.textContent=input.value+o.dataset.unit;
    }
    model=models.converter(params);
    const selected=model.mode==="Buck 降压"?0:model.mode==="Boost 升压"?2:1;
    presets.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===selected)));
    $("#status").textContent=model.mode;
    $("#conversion").textContent=model.rule;
    $("#ratio").textContent="上升段 "+fix(model.T*model.duty)+" μs · 下降段 "+fix(model.T*(1-model.duty))+" μs";
    stats([["占空比 D",fix(100*model.duty,1)+"%"],["电感平均电流",fix(model.mean)+" A"],["峰峰纹波",fix(model.ripple,3)+" A"],["峰值电流",fix(model.mean+model.ripple/2)+" A"]]);
    phase="";
    plot();
  }
  function plot(){
    width=Math.max(300,Math.round(chart.clientWidth));
    left=43;right=width-18;
    const x=f=>left+(right-left)*f;
    const H=190;
    let svg="";
    const t=x(model.duty);
    svg+='<rect x="'+left+'" y="4" width="'+(t-left)+'" height="155" fill="#65ddff0b"/>';
    for(const a of [left,t,right])svg+=line(a,4,a,H-29);
    for(let n=1;n<=4;n++){
      const y=n*26-3;
      const a=model.first.includes(n)?y-14:y,b=model.second.includes(n)?y-14:y;
      svg+=txt(4,y,"Q"+n,"start")+line(left,y,right,y)+
        '<path class="gate" d="M'+left+' '+a+'H'+t+'V'+b+'H'+right+'"/>';
    }
    svg+=txt(4,144,"iL","start")+line(left,139,right,139)+
      '<path class="actual" d="M'+left+' 159L'+t+' 119L'+right+' 159"/>'+
      txt(left,H-9,"0")+txt(t,H-9,"DT")+txt(right,H-9,"T");
    chart.innerHTML='<svg viewBox="0 0 '+width+' '+H+'" role="img" aria-label="四路门极逻辑和电感电流，纵轴归一化">'+svg+
      '<path class="cursor" d="M0 5V'+(H-29)+'"/><circle class="sample" r="5"/></svg>';
    inspect();
  }
  function inspect(){
    const n=Number(scrub.value), f=n/1000, x=left+f*(right-left);
    chart.querySelector(".cursor").setAttribute("transform","translate("+x+" 0)");
    const marker=chart.querySelector(".sample");
    marker.setAttribute("cx",x);
    const state=model.sample(f);
    marker.setAttribute("cy",159-40*(state.up?f/model.duty:(1-f)/(1-model.duty)));
    if(phase!==state.up){
      $("#circuit").innerHTML=circuits.bridge(state);
      phase=state.up;
      $("#explanation").textContent="A = "+state.a+" V，B = "+state.b+" V。"+(state.on.includes(3)?
        "电感从输入储能，紫色回路由输出电容独立供电。":state.on.includes(2)?
        "输入断开，电感经 Q2、Q4 向输出放能。":state.up?
        "输入经 Q1、Q4 给负载供电，同时为电感储能。":
        "输入与电感共同经 Q1、Q4 向输出供电。");
    }
    $("#time").textContent=fix(model.T*f,3)+" μs";
    $("#point").textContent="Q"+state.on.join("、Q")+" 导通 · "+(state.up?"储能":"放能");
    $("#command").textContent="uL "+(state.volt>0?"+":"")+state.volt+" V　iL "+fix(state.amp,3)+" A";
    scrub.setAttribute("aria-valuetext",$("#time").textContent);
  }
  function pause(){
    if(raf!==null)cancelAnimationFrame(raf);
    raf=null;previous=0;
    play.textContent="播放";
    $(".monitor").classList.remove("running");
  }
  function tick(now){
    if(previous)position+=Math.min(100,now-previous)/5;
    previous=now;
    if(position>=1000)position%=1000;
    scrub.value=Math.round(position);inspect();
    raf=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(raf!==null){pause();return}
    position=scrub.value>=1000?0:+scrub.value;
    play.textContent="暂停";
    $(".monitor").classList.add("running");
    raf=requestAnimationFrame(tick);
  };
  scrub.oninput=()=>{pause();inspect()};
  chart.onclick=e=>{
    const box=chart.getBoundingClientRect();
    scrub.value=Math.round(1000*((e.clientX-box.left)*width/box.width-left)/(right-left));
    scrub.oninput();
  };
  knobs.forEach(input=>input.oninput=render);
  presets.forEach((button,i)=>button.onclick=()=>{
    settings[i].forEach((v,j)=>knobs[j].value=v);
    render();
  });
  $("#step").onclick=()=>{
    pause();
    scrub.value=Math.round(1000*((+scrub.value/1000<model.duty?1:0)+model.duty)/2);
    inspect();
  };
  $("#reset").onclick=()=>{
    pause();scrub.value=scrub.defaultValue;
    for(const input of knobs)input.value=input.defaultValue;
    render();
  };
  function onVisibility(){if(document.hidden)pause()}
  document.addEventListener("visibilitychange",onVisibility);
  window.addEventListener("resize",plot);
  render();
  return ()=>{
    pause();
    document.removeEventListener("visibilitychange",onVisibility);
    window.removeEventListener("resize",plot);
  };
}
