(()=>{
  "use strict";
  // Project a helical winding in the same inclined plane as the orbit.
  const tau=2*Math.PI, slope=-.21, ca=Math.cos(slope),sa=Math.sin(slope);
  const turns=88, ct=208/303,st=Math.sqrt(1-ct*ct);
  const strand=Array.from({length:49},(_,j)=>{
    const u=tau*j/48, a=174+76*Math.cos(u), t=u/turns;
    return [a*Math.cos(t),a*Math.sin(t),76*Math.sin(u)];
  });
  function drawCoil(ctx,dark,angle){
    ctx.clearRect(0,0,660,500);
    ctx.save();
    ctx.translate(330,250);
    ctx.rotate(slope);
    ctx.scale(.705,.705);
    const glow=ctx.createRadialGradient(0,0,8,0,0,335);
    glow.addColorStop(0,dark?"#92dfff40":"#8b78dd28");
    glow.addColorStop(.52,dark?"#8052ff33":"#9873cf15");
    glow.addColorStop(1,"transparent");
    ctx.fillStyle=glow;ctx.fillRect(-340,-340,680,680);
    const x=231*Math.cos(angle),y=180*Math.sin(angle);
    const wire=ctx.createLinearGradient(-x,-y,x,y);
    wire.addColorStop(0,dark?"#ba91ff":"#7843b5");
    wire.addColorStop(.5,dark?"#909eff":"#5952b5");
    wire.addColorStop(1,dark?"#5aeaff":"#077487");
    ctx.lineJoin="round";
    ctx.strokeStyle=wire;
    // Circular magnetic field guides surrounding the copper.
    for(let j=0;j<22;j++){
      const u=tau*j/22,r=174+91*Math.cos(u);
      ctx.beginPath();ctx.ellipse(0,-91*st*Math.sin(u),r,ct*r,0,0,tau);
      ctx.globalAlpha=dark ? .22:.16;ctx.lineWidth=1.2;ctx.stroke();
    }
    ctx.fillStyle=dark?"#10132a":"#fff8eb";
    // Back to front, without sorting or allocating point arrays per frame.
    const step=tau/turns,phase=angle%step;
    for(let j=0;j<turns;j++){
      const t=-Math.PI/2+(j%2?Math.ceil(j/2)*step:-Math.floor(j/2)*step)+phase;
      const c=Math.cos(t),s=Math.sin(t);
      ctx.beginPath();
      for(let k=0;k<strand.length;k++){
        const p=strand[k];
        ctx.lineTo(c*p[0]-s*p[1],ct*(s*p[0]+c*p[1])-st*p[2]);
      }
      ctx.globalAlpha=dark ? .15:.19;ctx.fill();
      ctx.globalAlpha=.09;ctx.lineWidth=6;ctx.stroke();
      const shine=Math.pow(Math.max(0,Math.cos(t-angle)),6);
      ctx.globalAlpha=.7+.2*shine+.09*s;
      ctx.lineWidth=2+shine;ctx.stroke();
    }
    ctx.globalAlpha=1;
    const flare=ctx.createRadialGradient(x*.78,y*.78,0,x*.78,y*.78,85);
    flare.addColorStop(0,dark?"#b9faff63":"#80d9eb55");
    flare.addColorStop(1,"transparent");
    ctx.fillStyle=flare;ctx.fillRect(-320,-260,640,520);
    ctx.restore();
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
  const surface=core.parentElement;
  const parts=surface.querySelector(".parts");
  const orbiters=[
    ["integrated-circuit",-12,0],["electrolytic",19,16],["bjt",-18,20],
    ["diode",0,0],["axial-resistor",0,0],["mosfet",12,16]
  ].map(([id,tilt,cy])=>({el:parts.querySelector("#"+id),tilt,cy}));
  const track=surface.querySelector(".traces");
  const degrees=slope*180/Math.PI;
  track.innerHTML='<g transform="translate(380 290) rotate('+degrees+')">'+
    '<ellipse rx="303" ry="208" stroke-width="1.5" opacity=".53"/>'+
    '<ellipse rx="290" ry="199" stroke-dasharray="2 10" opacity=".32"/>'+
    '<ellipse rx="212" ry="146" stroke-dasharray="1 12" opacity=".42"/>'+
    '</g>';
  const toggle=document.createElement("button");
  toggle.type="button";
  toggle.className="orbit-toggle";
  toggle.style.cssText="position:absolute;bottom:0;right:0;width:40px;height:40px;border-radius:50%;color:var(--muted);background:var(--panel);border:1px solid var(--line);padding:11px";
  surface.append(toggle);
  let seconds=0,raf=0,last=0,lastPaint=-1,visible=true,paused=motion.matches;
  function orbit(){
    const phase=seconds*tau/54+.09;
    orbiters.forEach(({el,tilt,cy},i)=>{
      const a=phase+tau*i/6,c=Math.cos(a),s=Math.sin(a);
      const x=380+303*c*ca-208*s*sa,y=290+303*c*sa+208*s*ca;
      const r=tilt?tilt+7*c:degrees+Math.atan2(208*c,-303*s)*180/Math.PI;
      const scale=.82+.087*s;
      el.setAttribute("transform","translate("+x+" "+y+") rotate("+r+") scale("+scale+") translate(0 "+(-cy)+")");
      el.setAttribute("opacity",.91+.09*s);
    });
  }
  function paint(){
    drawCoil(ctx,document.documentElement.dataset.theme==="dark",seconds*tau/32-.5);
    if(light&&core.classList.contains("lit")){
      light.clearRect(0,0,coil.width,coil.height);
      light.drawImage(coil,0,0);
    }
    lastPaint=seconds;
  }
  function tick(now){
    if(last)seconds+=Math.min(.1,(now-last)/1000);
    last=now;
    orbit();
    if(seconds-lastPaint>=1/25-.001)paint();
    raf=requestAnimationFrame(tick);
  }
  function playback(){
    cancelAnimationFrame(raf);last=0;
    if(visible&&!document.hidden&&!paused)raf=requestAnimationFrame(tick);
  }
  function showState(){
    toggle.title=paused?"播放公转与自转":"暂停公转与自转";
    toggle.setAttribute("aria-label",toggle.title);
    toggle.innerHTML='<svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="'+(paused?"M4 2L16 9 4 16Z":"M4 3h3v12H4zM11 3h3v12h-3z")+'"/></svg>';
    playback();
  }
  toggle.onclick=()=>{paused=!paused;showState()};
  motion.addEventListener("change",()=>{paused=motion.matches;showState()});
  document.addEventListener("visibilitychange",playback);
  if("IntersectionObserver" in window){
    new IntersectionObserver(([e])=>{visible=e.isIntersecting;playback()}).observe(surface);
  }
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  orbit();paint();showState();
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
    if((u/.25)**2+(v/.27)**2>1)return highlight(null);
    const px=u*760/660, py=v*580/500;
    core.style.setProperty("--px",(50+px*100)+"%");
    core.style.setProperty("--py",(50+py*100)+"%");
    core.style.setProperty("--dx",px*12+"px");
    core.style.setProperty("--dy",py*10+"px");
    if(active!==core){highlight(core);paint()}
  }
  function move(e){
    if(toggle.contains(e.target))return release();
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
