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
    ctx.scale(.49,.49);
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
  function meteorShower(field,study=false){
    if(!field)return;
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
      const phase=((study ? .23:.70)+i*.61803399)%1;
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
      if(study)return;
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
      for(const box of (study?[field]:[field,intro,assembly]))resize.observe(box);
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
  meteorShower(document.querySelector("#home .vc-rain"));
  const study=document.getElementById("study-space");
  if(study)meteorShower(study.querySelector(".vc-rain"),true);

  // A single transient canvas keeps repeated clicks bounded and leaves hit testing alone.
  function installVortex(home){
    const layer=document.createElement("canvas");
    layer.setAttribute("aria-hidden","true");
    layer.style.cssText="position:absolute;z-index:4;pointer-events:none;user-select:none";
    const g=layer.getContext("2d");
    if(!g)return;
    let frame=0,start=0,unit=1,down=null,dark=true;
    const clamp=x=>Math.max(0,Math.min(1,x));
    const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
    const streams=Array.from({length:156},(_,i)=>({
      arm:i%4*tau/4,
      drift:((i*0.618034)%1)-.5,
      phase:(i*.414214)%1,
      weight:(i*.7548777)%1
    }));
    function stop(){
      cancelAnimationFrame(frame);frame=0;down=null;
      layer.remove();
    }
    function draw(now){
      const t=clamp((now-start)/1450);
      if(t>=1||document.hidden||motion.matches||!home.getClientRects().length)return stop();
      const grow=1-(1-clamp(t/.29))**3,collapse=smooth((t-.64)/.36);
      const fade=smooth(t/.075)*(1-smooth((t-.77)/.23));
      g.setTransform(1,0,0,1,0,0);
      g.clearRect(0,0,layer.width,layer.height);
      g.translate(layer.width/2,layer.height/2);
      const scale=unit*(.13+.87*grow)*(1-.97*collapse);
      g.scale(scale,scale);g.rotate(-.32);
      function halo(r,stops){
        const paint=g.createRadialGradient(0,0,0,0,0,r);
        for(const [where,color] of stops)paint.addColorStop(where,color);
        g.fillStyle=paint;g.fillRect(-r,-r,2*r,2*r);
      }
      g.globalAlpha=fade;
      halo(154,[[0,"#020317"],[.21,"#090720f7"],[.4,dark?"#201151c9":"#3c266fad"],[.74,"#48339934"],[1,"#34217200"]]);
      g.save();
      g.scale(1,.71);
      halo(156,[[0,"#070619"],[.19,"#352985"],[.27,"#947bffac"],[.45,"#5744ec54"],[1,"#30259b00"]]);
      g.globalCompositeOperation=dark?"lighter":"source-over";
      g.lineCap="round";
      // Inward flow winds more tightly near the circular photon ring.
      for(const s of streams){
        const head=(s.phase+t*(1.36+s.weight*.28))%1;
        const length=.045+.26*s.weight;
        const alpha=fade*smooth(head/.22)*(1-smooth((head-.88)/.12));
        const color=s.weight>.86?"#d5faff":s.drift<0?"#5bcdff":"#ac8aff";
        g.strokeStyle=color;
        g.beginPath();
        for(let k=0;k<=14;k++){
          const u=Math.max(0,head-length*(1-k/14));
          const r=28+(1-u)**1.55*(122+s.drift*28);
          const a=s.arm+3.4*t+2.7*Math.log(148/r)+s.drift*(1.28-.52*u)+s.weight*.17;
          const x=r*Math.cos(a),y=r*Math.sin(a);
          if(!k)g.moveTo(x,y);else g.lineTo(x,y);
          if(k===14){
            g.globalAlpha=alpha*(.12+.32*s.weight);
            g.lineWidth=.45+s.weight*.88;g.stroke();
            g.globalAlpha=alpha*.8;
            g.fillStyle=color;g.beginPath();g.arc(x,y,.45+s.weight*.85,0,tau);g.fill();
          }
        }
      }
      g.restore();
      g.globalAlpha=fade;
      halo(56,[[0,"#000009"],[.46,"#02010b"],[.5,"#16104a"],[.535,"#e1f7ff"],[.56,"#89baffcc"],[.66,"#784bff73"],[1,"#5839b700"]]);
      const angle=t*6;
      g.beginPath();g.arc(0,0,30,angle,angle+1.65);
      g.strokeStyle="#edffff";g.lineWidth=1.8;g.shadowColor="#62e8ff";g.shadowBlur=6*unit;g.stroke();g.shadowBlur=0;
      frame=requestAnimationFrame(draw);
    }
    home.addEventListener("pointerdown",e=>{
      down=e.isPrimary&&e.button===0?[e.clientX,e.clientY]:null;
    },{passive:true});
    home.addEventListener("pointercancel",()=>{down=null});
    home.addEventListener("click",e=>{
      const point=down;down=null;
      if(!point||e.defaultPrevented||motion.matches||e.button!==0||
        e.target.closest("[data-device],a,button,input,select,textarea,summary,label,dialog,[role=button],[contenteditable],#screen,#wave,#settings,.composer,.console,.views")||
        Math.hypot(e.clientX-point[0],e.clientY-point[1])>8||window.getSelection()?.isCollapsed===false)return;
      stop();
      const rect=home.getBoundingClientRect(),size=Math.round(Math.min(338,rect.width*.65,rect.height*.63));
      if(size<1)return;
      const pixels=Math.round(size*Math.min(devicePixelRatio||1,2));
      if(layer.width!==pixels||layer.height!==pixels)layer.width=layer.height=pixels;
      unit=pixels/338;
      layer.style.width=layer.style.height=size+"px";
      layer.style.left=(e.clientX-rect.left-size/2)+"px";
      layer.style.top=(e.clientY-rect.top-size/2)+"px";
      dark=document.documentElement.dataset.theme==="dark";
      home.append(layer);
      start=performance.now();frame=requestAnimationFrame(draw);
    });
    window.addEventListener("hashchange",stop);
    window.addEventListener("pagehide",stop);
    document.addEventListener("visibilitychange",stop);
    motion.addEventListener("change",stop);
  }
  installVortex(document.getElementById("home"));
  if(study)installVortex(study);


  const coil=document.getElementById("coil"), ctx=coil.getContext("2d");
  if(!ctx)return;
  const core=coil.parentElement;
  const light=core.querySelector(".coil-light").getContext("2d");
  ctx.scale(2,2);
  const surface=core.parentElement;
  const parts=surface.querySelector(".parts");
  // Each icon is centred on the origin, including its exposed leads.
  const metal='url(#pin-metal)',body='url(#package-face)';
  const rect=(x,y,w,h,r=3,fill=body)=>{
    const shape='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"';
    return shape+' stroke="none" fill="var(--mast)"/>'+shape+' fill="'+fill+'"/>';
  };
  const line=(d,w=2)=>'<path d="'+d+'" stroke-width="'+w+'"/>';
  const mark=(s,y=5,size=15)=>'<text y="'+y+'" font-family="system-ui,sans-serif" font-weight="700" font-size="'+size+'" text-anchor="middle" fill="var(--ink)" stroke="none">'+s+'</text>';
  const ring=(r,y=0)=>'<circle cy="'+y+'" r="'+r+'" fill="var(--mast)"/>';
  const pins=line('M-14 8v26M0 8v26M14 8v26',3);
  const tab=rect(-18,-33,36,25,4,metal)+ring(4,-26);
  const power=(s)=>tab+pins+rect(-21,-19,42,34)+line('M-18 10H18',1)+mark(s,2,14);
  const puck=s=>rect(-17,-25,34,50,4,metal)+rect(-30,-17,60,34,8)+line('M-26-12h52M-26 12h52M23 8h10v18',2)+mark(s);
  const smd=(s)=>rect(-33,-15,66,30,4,metal)+rect(-23,-16,46,32)+mark(s);
  const dip=line('M-30-16h10m40 0h10M-30-5h10m40 0h10M-30 6h10m40 0h10M-30 17h10m40 0h10',5)+rect(-19,-24,38,48,4)+line('M-5-24a5 5 0 0 0 10 0M-11-10V12L12 1Z');
  const graphics={
    zero:smd('0'),
    bead:line('M-36 0H36',3)+rect(-22,-14,44,28,9,'url(#resistor)')+
      '<ellipse cx="-16" rx="6" ry="14" fill="'+metal+'"/>'+line('M-35 0h20M-5-9h16'),
    xtal:line('M-12 0v32M12 0v32',3)+rect(-22,-29,44,42,11,metal)+rect(-26,10,52,7,3)+line('M-16-17Q0-23 16-17M-7-13V3M7-13V3')+rect(-3,-11,6,12,1),
    junction:rect(-29,-18,58,36,5)+rect(0,-18,29,36,3,'url(#capacitor)')+line('M-3-17V17M3-17V17',1)+mark('P　N',5,16),
    amp:dip,
    edlc:line('M-10 8v23M10 8v23',3)+ring(24,-5)+ring(19,-5)+line('M-8-5H8M0-13V3M-18 15Q0 25 18 15',2.5),
    pd:rect(-8,-35,16,70,2,metal)+rect(-19,-21,38,42,6)+rect(-23,9,46,10,3,metal)+line('M0-18V6M-10-11 0 1 10-11ZM-10 1H10'),
    scr:puck('SCR'),gto:puck('GTO'),
    gtr:'<ellipse rx="34" ry="19" fill="'+metal+'"/>'+ring(17)+mark('GTR',4,13)+line('M-28 0h2M26 0h2',4),
    pmos:power('MOS'),igbt:power('IGBT'),sic:power('SiC'),
    sbd:smd('SBD'),
    gan:line('M-20-23v5m0 36v5M-10-23v5m0 36v5M0-23v5m0 36v5M10-23v5m0 36v5M20-23v5m0 36v5',5)+rect(-27,-17,54,34,4)+mark('GaN')
  };
  const outer=[
    ['integrated-circuit',-12,0,.82],['electrolytic',16,16,.49],['zero',-14],['bjt',-16,20,.51],
    ['junction',11],['diode',-17,0,.46],['xtal',15],['amp',-14],['axial-resistor',-18,0,.44],
    ['edlc',12],['mosfet',14,16,.45],['bead',-18]
  ];
  const inner=[['pd',12],['scr',-9],['sic',10],['gtr',-13],['igbt',12],['gan',-9],['gto',9],['pmos',-12],['sbd',10]];
  const names={zero:'0 Ω 电阻',bead:'磁珠',xtal:'石英晶振',junction:'PN 结',amp:'运算放大器',edlc:'超级电容',
    pd:'电力二极管',scr:'晶闸管 · SCR',gtr:'电力晶体管 · GTR',gto:'门极可关断晶闸管 · GTO',
    pmos:'功率 MOSFET',igbt:'绝缘栅双极晶体管 · IGBT',sic:'SiC MOSFET',sbd:'SiC 肖特基二极管',gan:'GaN 功率晶体管'};
  function prepare(entries,powerRing){
    return entries.map(([id,tilt,cy=0,size=1])=>{
      let el=parts.querySelector('#'+id);
      if(!el){
        const shade=powerRing?'c':'r';
        parts.insertAdjacentHTML('beforeend','<g stroke="var(--'+shade+'-shade)"><title>'+names[id]+'</title>'+
          '<ellipse class="part-hit" rx="39" ry="39"/><g class="part-face">'+graphics[id]+'</g></g>');
        el=parts.lastElementChild;
      }
      const label=el.querySelector('title').textContent;
      el.querySelector('title').remove();
      el.setAttribute('data-device',label);
      return {el,tilt,cy,size,label};
    });
  }
  const rings=[
    {nodes:prepare(inner,true),rx:207,ry:151,period:52,start:.31},
    {nodes:prepare(outer,false),rx:327,ry:236,period:84,start:.08}
  ];
  parts.setAttribute('aria-label','中心电感。'+rings.map((r,i)=>(i?'外圈':'内圈')+r.nodes.map(n=>n.label).join('、')).join('。'));
  const track=surface.querySelector('.traces');
  track.innerHTML='<g transform="translate(380 290) rotate('+slope*180/Math.PI+')">'+rings.map(({rx,ry})=>
    '<ellipse rx="'+rx+'" ry="'+ry+'" opacity=".4"/><ellipse rx="'+(rx-8)+'" ry="'+(ry-6)+'" stroke-dasharray="1 10" opacity=".38"/>').join('')+'</g>';
  const hint=document.createElement('span');
  hint.className='orbit-hint';
  hint.setAttribute('aria-hidden','true');
  surface.append(hint);
  let hintTimer;
  function identify(hit){
    clearTimeout(hintTimer);
    hint.textContent=hit?.parentElement.getAttribute('data-device')||'';
    if(hit)hintTimer=setTimeout(()=>{hint.textContent=''},1800);
  }
  let seconds=0,raf=0,last=0,lastPaint=-1,visible=true;
  function orbit(){
    for(const {nodes,rx,ry,period,start} of rings){
      const phase=seconds*tau/period+start;
      nodes.forEach(({el,tilt,cy,size},i)=>{
        const a=phase+tau*i/nodes.length,c=Math.cos(a),s=Math.sin(a);
        const x=380+rx*c*ca-ry*s*sa,y=290+rx*c*sa+ry*s*ca;
        const scale=size*(1+.045*s);
        el.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') rotate('+(tilt+5*c).toFixed(2)+') scale('+scale.toFixed(4)+') translate(0 '+(-cy)+')');
      });
    }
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
    if(seconds-lastPaint>=1/30-.001){orbit();paint()}
    raf=requestAnimationFrame(tick);
  }
  function playback(){
    cancelAnimationFrame(raf);last=0;
    if(visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);
  }
  motion.addEventListener("change",playback);
  document.addEventListener("visibilitychange",playback);
  if("IntersectionObserver" in window){
    new IntersectionObserver(([e])=>{visible=e.isIntersecting;playback()}).observe(surface);
  }
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  orbit();paint();playback();
  const heading=document.querySelector(".cover-heading");
  surface.addEventListener('pointerover',e=>{
    if(e.pointerType==='mouse' && e.target.matches('.part-hit'))identify(e.target);
  });
  surface.addEventListener('click',e=>identify(e.target.closest('.part-hit')));
  surface.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')identify(null)});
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
    if((u/.17)**2+(v/.18)**2>1)return highlight(null);
    const px=u*760/660, py=v*580/500;
    core.style.setProperty("--px",(50+px*100)+"%");
    core.style.setProperty("--py",(50+py*100)+"%");
    core.style.setProperty("--dx",px*12+"px");
    core.style.setProperty("--dy",py*10+"px");
    if(active!==core){highlight(core);paint()}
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
