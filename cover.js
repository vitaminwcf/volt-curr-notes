(()=>{
  "use strict";
  // Oblique projection of the winding and field lines. Units are in a 660 × 500 plane.
  function drawCoil(ctx,dark) {
    const yaw=-.45, tilt=.84; // fixed projection
    const n=104;
    ctx.clearRect(0,0,660,500);
    const wire=ctx.createLinearGradient(124,130,535,348);
    wire.addColorStop(0,dark?"#c1a0ff":"#7436dc");
    wire.addColorStop(.44,dark?"#929fff":"#5154e3");
    wire.addColorStop(1,dark?"#45e7ff":"#008cbd");
    const {cos,sin,PI}=Math, tau=2*PI;
    const ca=cos(yaw), sa=sin(yaw), ct=cos(tilt), st=sin(tilt);
    const zoom=Math.min(1,244/(174*Math.hypot(sa,ca*ct)+102));
    function point(t,u,r=76) {
      const a=174+r*cos(u), x=a*cos(t), y=a*sin(t), z=r*sin(u);
      const h=y*ct-z*st;
      return [330+(x*ca-h*sa)*zoom,250+(x*sa+h*ca)*zoom];
    }
    function line(points,color,width=1,alpha=1) {
      ctx.globalAlpha=alpha;
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for(let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
      ctx.stroke();
    }
    const ring=(t,r)=>Array.from({length:65},(_,j)=>point(t+j/64*tau/n,j*tau/64,r));
    const loop=(u,r)=>Array.from({length:201},(_,i)=>point(i*tau/200,u,r));
    const turns=Array.from({length:n},(_,i)=>i*tau/n).sort((a,b)=>sin(a)-sin(b));
    ctx.lineJoin="round";
    for(let i=0;i<18;i++) line(loop(i*tau/18,94+8*cos(i*4)),wire,.8,dark ? .25:.19);
    for(let i=0;i<16;i++) line(loop(i*tau/16,74),wire,10,dark ? .029:.016);
    for(const t of turns){
      const path=ring(t,76);
      const light=.5+.5*cos(t+.3);
      ctx.fillStyle=dark?"#0b0d21":"#f8faff";
      ctx.globalAlpha=dark ? .1:.15;
      ctx.beginPath();
      for(const p of path) ctx.lineTo(...p);
      ctx.fill();
      line(path,wire,5,dark ? .06:.035);
      line(path,wire,1.55,.65+.33*light);
      line(ring(t+.016,73),wire,.8,.28+.24*light);
    }
    for(let i=0;i<16;i++) line(loop(i*tau/16,77),dark?"#e6f4ff":wire,.8,dark ? .29:.16);
    ctx.globalAlpha=1;
  }

  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  function rain(){
    const field=document.querySelector(".vc-rain");
    const toggle=document.querySelector(".rain-toggle");
    const intro=document.querySelector(".cover .intro");
    const assembly=document.querySelector(".cover .assembly");
    let paused=false,visible=true;
    try{paused=localStorage.getItem("vc-rain")==="paused"}catch{}
    function playback(){
      field.classList.toggle("running",visible&&!document.hidden&&!paused&&!motion.matches);
      toggle.hidden=motion.matches;
      toggle.classList.toggle("paused",paused);
      toggle.title=paused?"继续 VC 代码雨":"暂停 VC 代码雨";
      toggle.setAttribute("aria-label",toggle.title);
    }
    toggle.onclick=()=>{
      paused=!paused;
      try{localStorage.setItem("vc-rain",paused?"paused":"playing")}catch{}
      playback();
    };
    // Stable phases spread the leading marks across the screen on the first frame.
    // The whole column is animated in CSS, with no drawing loop on the main thread.
    function column(i,compact){
      const strip=document.createElement("div");
      strip.className="vc-stream";
      const phase=(i*.618033989+.31)%1;
      const speed=40+(i*23%39);
      const size=(compact?19:23)+(i*7%11);
      const count=6+(i*5%7);
      strip.style.setProperty("--size",size+"px");
      strip.style.setProperty("--strength",(.52+(i*17%43)/100).toFixed(2));
      strip.style.setProperty("--rest",phase*100+"%");
      strip.dataset.speed=speed;
      strip.dataset.phase=phase;
      for(let j=0;j<count;j++){
        const glyph=document.createElement("span");
        const bit=j<count-1&&(i+2*j)%5<2;
        glyph.className=bit?"vc-bit":"vc-stamp";
        if(bit)glyph.textContent=String((i+j)%2);
        if(j<count-1)glyph.style.opacity=(.045+.285*((j+1)/count)**1.7).toFixed(3);
        strip.append(glyph);
      }
      return strip;
    }
    let layout="";
    function fit(){
      const box=field.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const compact=box.width<620;
      const count=Math.min(50,Math.max(7,Math.round(box.width/(compact?34:48))));
      const key=count+"-"+compact;
      if(key!==layout){
        field.replaceChildren(...Array.from({length:count},(_,i)=>column(i,compact)));
        layout=key;
      }
      // Measure once on layout changes, including when a deep link returns home.
      const drops=Array.from(field.children,el=>[el,el.offsetHeight]);
      const clearings=[
        ["text",intro.getBoundingClientRect(),compact ? .70 : .77,compact ? .76 : .88],
        ["art",assembly.getBoundingClientRect(),compact ? .55 : .60,compact ? .61 : .68]
      ];
      for(const [name,rect,rx,ry] of clearings){
        const set=(key,n)=>field.style.setProperty("--"+name+"-"+key,Math.round(n)+"px");
        set("x",rect.left-box.left+rect.width/2);
        set("y",rect.top-box.top+rect.height/2);
        set("w",rect.width*rx);
        set("h",rect.height*ry);
      }
      field.style.setProperty("--fall-height",box.height+"px");
      for(const [el,h] of drops){
        const duration=(h+box.height)/Number(el.dataset.speed);
        el.style.setProperty("--duration",duration+"s");
        el.style.setProperty("--delay",-duration*Number(el.dataset.phase)+"s");
      }
    }
    if("ResizeObserver" in window){
      const resize=new ResizeObserver(fit);
      for(const box of [field,intro,assembly])resize.observe(box);
    }else{
      window.addEventListener("resize",fit);
      window.addEventListener("hashchange",fit);
    }
    if("IntersectionObserver" in window){
      new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        playback();
      }).observe(field);
    }
    motion.addEventListener("change",playback);
    document.addEventListener("visibilitychange",playback);
    fit();
    playback();
  }
  rain();

  const coil=document.getElementById("coil"), ctx=coil.getContext("2d");
  if(!ctx)return;
  const core=coil.parentElement;
  const light=core.querySelector(".coil-light").getContext("2d");
  ctx.scale(2,2);
  // The winding is drawn only on load and theme changes. A moving mask catches
  // the light on those same turns without changing their orientation.
  function paint(){
    drawCoil(ctx,document.documentElement.dataset.theme==="dark");
    if(light){
      light.clearRect(0,0,coil.width,coil.height);
      light.drawImage(coil,0,0);
    }
  }
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  paint();
  const surface=core.parentElement;
  let frame=0, x=0, y=0, pending=null, active=null;
  function highlight(node){
    if(node===active)return;
    active?.classList.remove("lit");
    active=node;
    active?.classList.add("lit");
  }
  function illuminate(){
    frame=0;
    if(pending){
      // The ellipse stays in the original SVG coordinate system. Inverting its
      // screen matrix also accounts for rotated packages and responsive scaling.
      const matrix=pending.getScreenCTM();
      if(!matrix)return release();
      const p=new DOMPoint(x,y).matrixTransform(matrix.inverse());
      const u=p.x/pending.rx.baseVal.value;
      const v=(p.y-pending.cy.baseVal.value)/pending.ry.baseVal.value;
      const face=pending.nextElementSibling;
      face.style.setProperty("--dx",u*7+"px");
      face.style.setProperty("--dy",v*7+"px");
      highlight(pending);
      return;
    }
    const box=surface.getBoundingClientRect();
    if(!box.width||!box.height)return release();
    const u=(x-box.left)/box.width-.5, v=(y-box.top)/box.height-.5;
    if((u/.38)**2+(v/.43)**2>1)return highlight(null);
    const px=u*760/660, py=v*580/500;
    core.style.setProperty("--px",(50+px*100)+"%");
    core.style.setProperty("--py",(50+py*100)+"%");
    core.style.setProperty("--dx",px*12+"px");
    core.style.setProperty("--dy",py*10+"px");
    highlight(core);
  }
  function move(e){
    if(motion.matches||e.pointerType==="touch"&&e.type!=="pointerdown")return;
    x=e.clientX;y=e.clientY;
    pending=e.target.closest(".part-hit");
    if(!frame)frame=requestAnimationFrame(illuminate);
  }
  function release(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    pending=null;
    highlight(null);
  }
  surface.addEventListener("pointermove",move);
  surface.addEventListener("pointerdown",move);
  surface.addEventListener("pointerup",e=>{if(e.pointerType==="touch")release()});
  surface.addEventListener("pointerleave",release);
  surface.addEventListener("pointercancel",release);
  window.addEventListener("blur",release);
  window.addEventListener("hashchange",release);
  motion.addEventListener("change",release);
})();
