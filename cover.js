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
  function meteorShower(){
    const field=document.querySelector(".vc-rain");
    const intro=document.querySelector(".cover .intro");
    const assembly=document.querySelector(".cover .assembly");
    let visible=true;
    function playback(){
      field.classList.toggle("running",visible&&!document.hidden&&!motion.matches);
    }
    // Place parallel flight paths across the whole cover, including the right edge.
    // On the line x + slope*y = offset, y increases as the head moves left.
    function meteor(i,count,width,height,slope,compact){
      const el=document.createElement("div");
      el.className="vc-meteor";
      const trail=document.createElement("span");
      trail.className="vc-trail";
      el.append(trail);

      // Independent, repeatable values keep the first frame populated even when paused.
      const phase=(.70+i*.61803399)%1;
      const depth=(.51+i*.41421356)%1;
      const lane=(i+.86+.28*((i*.75487767)%1))/(count+1);
      const offset=lane*(width+slope*height);
      const size=compact ? 13+depth*10 : 15+depth*15;
      const speed=compact ? 125+depth*130 : 175+depth*205;
      const length=speed*(.50+.22*((i*.3137)%1));
      const step=Math.hypot(1,slope);
      const enter=Math.max(0,(offset-width)/slope)-size*1.5;
      const exit=Math.min(height,offset/slope)+(length+size*1.5)/step;
      const position=y=>(offset-slope*y).toFixed(2)+"px,"+y.toFixed(2)+"px";
      const duration=(exit-enter)*step/speed;
      const set=(name,value)=>el.style.setProperty("--"+name,value);
      set("start",position(enter));
      set("end",position(exit));
      set("size",size.toFixed(2)+"px");
      set("length",length.toFixed(2)+"px");
      set("strength",(.24+.46*depth).toFixed(3));
      set("duration",duration+"s");
      set("delay",-duration*phase+"s");
      return el;
    }
    let width=0,height=0;
    function fit(){
      const box=field.getBoundingClientRect();
      if(!box.width||!box.height)return;
      const compact=box.width<620;
      if(width!==box.width||height!==box.height){
        width=box.width;
        height=box.height;
        const slope=height>width ? .78 : 1.22;
        const count=Math.min(46,Math.max(10,Math.round((width+slope*height)/(compact?64:86))));
        field.style.setProperty("--angle",-Math.atan2(1,slope)+"rad");
        field.replaceChildren(...Array.from({length:count},(_,i)=>meteor(i,count,width,height,slope,compact)));
      }
      const clearings=[
        ["text",intro.getBoundingClientRect(),.78,.86],
        ["art",assembly.getBoundingClientRect(),compact ? .55 : .60,compact ? .61 : .68]
      ];
      for(const [name,rect,rx,ry] of clearings){
        const set=(key,n)=>field.style.setProperty("--"+name+"-"+key,Math.round(n)+"px");
        set("x",rect.left-box.left+rect.width/2);
        set("y",rect.top-box.top+rect.height/2);
        set("w",rect.width*rx);
        set("h",rect.height*ry);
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
  meteorShower();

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
  const heading=document.querySelector(".cover-heading");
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
      if(pending.classList.contains("glyph-hit")){
        const box=pending.getBoundingClientRect();
        if(!box.width||!box.height)return release();
        const node=pending.nextElementSibling;
        const reach=pending.closest(".byline")?3.5:5;
        const shift=t=>Math.max(-1,Math.min(1,t*2-1))*reach+"px";
        node.style.setProperty("--dx",shift((x-box.left)/box.width));
        node.style.setProperty("--dy",shift((y-box.top)/box.height));
        highlight(pending);
        return;
      }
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
    pending=e.target.closest(".part-hit,.glyph-hit");
    if(e.currentTarget===heading&&!pending)return release();
    if(!frame)frame=requestAnimationFrame(illuminate);
  }
  function release(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    pending=null;
    highlight(null);
  }
  for(const area of [surface,heading]){
    area.addEventListener("pointermove",move);
    area.addEventListener("pointerdown",move);
    area.addEventListener("pointerup",e=>{if(e.pointerType==="touch")release()});
    area.addEventListener("pointerleave",release);
    area.addEventListener("pointercancel",release);
  }
  window.addEventListener("blur",release);
  window.addEventListener("hashchange",release);
  motion.addEventListener("change",release);
})();
