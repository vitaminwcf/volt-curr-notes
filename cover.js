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
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0, x=0, y=0;
  function illuminate(){
    frame=0;
    const box=surface.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const u=(x-box.left)/box.width, v=(y-box.top)/box.height;
    if(u<0||v<0||u>1||v>1)return release();
    // Convert to the coordinates of the centred 660 × 500 drawing.
    const px=(u-.5)*760/660, py=(v-.5)*580/500;
    core.style.setProperty("--px",(50+px*100)+"%");
    core.style.setProperty("--py",(50+py*100)+"%");
    core.style.setProperty("--dx",px*12+"px");
    core.style.setProperty("--dy",py*10+"px");
    core.classList.add("lit");
  }
  function move(e){
    if(e.pointerType==="touch"||motion.matches)return;
    x=e.clientX;y=e.clientY;
    if(!frame)frame=requestAnimationFrame(illuminate);
  }
  function release(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    core.classList.remove("lit");
  }
  surface.addEventListener("pointerenter",move);
  surface.addEventListener("pointermove",move);
  surface.addEventListener("pointerleave",release);
  surface.addEventListener("pointercancel",release);
  window.addEventListener("blur",release);
  window.addEventListener("hashchange",release);
  motion.addEventListener("change",release);
})();
