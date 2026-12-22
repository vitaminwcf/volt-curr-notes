const lccDesign=(()=>{
  const title="LCC-S 谐振电路参数模拟器";
  const intro="输入谐振频率、线圈参数和直流电压，实时计算一只补偿电感和三只补偿电容。";
  const entry=`<a class="wp-entry" href="#note-lcc-design">
    <div><strong>${title}</strong><small>调整频率、线圈和电压，实时计算四个补偿值</small></div>
    <svg viewBox="0 0 180 90" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
      <path d="M6 20H16a8 12 0 0 1 16 0 8 12 0 0 1 16 0 8 12 0 0 1 16 0H98M108 8v24M98 8v24M108 20H120V28a10 6 0 0 0 0 12 10 6 0 0 0 0 12 10 6 0 0 0 0 12V74H6M78 20V42M64 42H92M64 52H92M78 52V74" stroke="var(--accent)"/>
      <path d="M138 28V20H150M150 10V30M158 10V30M158 20H174M138 28a10 6 0 0 1 0 12 10 6 0 0 1 0 12 10 6 0 0 1 0 12V74H174"/></svg></a>`;
  const fields=[
    ["f","谐振频率","f₀","kHz",148],["m","互感","M","μH",8],
    ["lp","原边自感","Lₚ","μH",14],["ls","副边自感","Lₛ","μH",14],
    ["dc","直流输入","U<sub>dc</sub>","V",24],["rect","整流输出","U<sub>rect</sub>","V",40]
  ];
  const parts=[
    ["原边补偿电感","L<sub>f</sub>","μH"],["原边并联电容","C<sub>pp</sub>","nF"],
    ["原边串联电容","C<sub>ps</sub>","nF"],["副边串联电容","C<sub>s</sub>","nF"]
  ];
  function solve({f,m,lp,ls,dc,rect}){
    if(![f,m,lp,ls,dc,rect].every(x=>Number.isFinite(x)&&x>0))
      return {error:"请填全六项参数，每项都需大于 0。"};
    const k=m/Math.sqrt(lp*ls);
    if(k>1)return {error:"互感 M 不能超过 √(Lₚ × Lₛ)，请检查线圈参数。"};
    const gain=rect/dc, lf=m/gain;
    if(lf>=lp)return {error:"补偿电感 Lf 需小于原边自感 Lₚ。请检查互感、输入电压和整流输出电压。"};
    // With f in kHz and L in μH, 1/(ω²L) in nF is 10⁹/((2πf)²L).
    const factor=1e9/(2*Math.PI*f)**2;
    const values=[lf,factor/lf,factor/(lp-lf),factor/ls];
    if(![k,gain,...values].every(x=>Number.isFinite(x)&&x>0))return {error:"数据超出计算范围，请核对单位与数值。"};
    return {values,k,gain};
  }
  const dualTitle="LCC-LCC 谐振电路参数模拟器";
  const dualEntry=`<a class="wp-entry" href="#note-lcc-lcc-design">
    <div><strong>${dualTitle}</strong><small>按输出功率和电感比分配原、副边的六个补偿值</small></div>
    <svg viewBox="0 0 210 90" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
      <path id="dual-half" stroke="var(--accent)" d="M3 20H10a6 9 0 0 1 12 0 6 9 0 0 1 12 0 6 9 0 0 1 12 0H68M68 10V30M76 10V30M76 20H96V28a9 6 0 0 0 0 12 9 6 0 0 0 0 12 9 6 0 0 0 0 12V74H3M54 20V42M43 42H65M43 51H65M54 51V74"/>
      <use href="#dual-half" transform="translate(210 0) scale(-1 1)"/>
    </svg></a>`;
  const dualFields=[...fields,["power","输出功率","P","W",200],["ratio","补偿电感比","L<sub>fp</sub>/L<sub>fs</sub>","倍",1]];
  const dualParts=[
    ["原边补偿电感","L<sub>fp</sub>","μH"],["副边补偿电感","L<sub>fs</sub>","μH"],
    ["原边并联电容","C<sub>pp</sub>","nF"],["副边并联电容","C<sub>sp</sub>","nF"],
    ["原边串联电容","C<sub>ps</sub>","nF"],["副边串联电容","C<sub>ss</sub>","nF"]
  ];
  function solveDual({f,m,lp,ls,dc,rect,power,ratio}){
    if(![f,m,lp,ls,dc,rect,power,ratio].every(x=>Number.isFinite(x)&&x>0))
      return {error:"请填全八项参数，每项都需大于 0。"};
    const k=m/Math.sqrt(lp*ls);
    if(k>1)return {error:"互感 M 不能超过 √(Lₚ × Lₛ)，请检查线圈参数。"};
    const omega=2*Math.PI*f*1000;
    // Product in μH². Both bridge voltages have fundamental RMS factor 2√2/π.
    const product=8*m*1e6*dc*rect/(Math.PI**2*omega*power);
    const a=Math.sqrt(product*ratio),b=Math.sqrt(product/ratio);
    if(product>=lp*ls)return {error:"这组设计条件下，两侧补偿电感无法同时小于对应线圈自感。请重新核对功率、频率和线圈参数。"};
    if(a>=lp||b>=ls)return {error:a>=lp?"原边补偿电感需小于原边自感，请减小补偿电感比。":"副边补偿电感需小于副边自感，请增大补偿电感比。"};
    const c=1e15/omega**2;
    const values=[a,b,c/a,c/b,c/(lp-a),c/(ls-b)];
    const current=power/rect;
    if(![k,current,...values].every(x=>Number.isFinite(x)&&x>0))return {error:"数据超出计算范围，请核对单位与数值。"};
    return {values,k,current};
  }
  const dualNotes=`<details><summary>计算公式与适用条件</summary>
    <p>按理想全桥方波逆变、全桥整流和大电容滤波计算。两侧交流电压的基波有效值均为对应直流电压的 2√2/π 倍。固定互感、输入电压和补偿件时，谐振点的输出近似恒流。整流输出是设计点电压，负载变化时并不恒定。</p>
    <div class="lc-eq">ω₀ = 2πf₀　 k = M / √(LₚLₛ)<br>
    I<sub>out</sub> = P / U<sub>rect</sub><br>
    A = L<sub>fp</sub>L<sub>fs</sub> = 8 M U<sub>dc</sub> U<sub>rect</sub> / (π² ω₀ P)<br>
    r = L<sub>fp</sub> / L<sub>fs</sub><br>
    L<sub>fp</sub> = √(A r)　 L<sub>fs</sub> = √(A / r)<br>
    C<sub>pp</sub> = 1 / (ω₀² L<sub>fp</sub>)　 C<sub>sp</sub> = 1 / (ω₀² L<sub>fs</sub>)<br>
    C<sub>ps</sub> = 1 / [ω₀² (Lₚ − L<sub>fp</sub>)]<br>
    C<sub>ss</sub> = 1 / [ω₀² (Lₛ − L<sub>fs</sub>)]</div>
    <p>公式使用 Hz、H、F，页面自动换算。功率决定两只补偿电感的乘积，电感比决定如何分配。设为 1.0 时两只补偿电感相等。两侧补偿电感均须小于对应线圈自感。</p>
    <p>参考<a href="https://doi.org/10.1049/iet-pel.2018.6080">双边 LCC 谐振条件与功率关系（式 7、8）</a>。也可对照<a href="#note-lcc-design">LCC-S 模拟器</a>。</p>
  </details>`;
  const singleNotes=`<details><summary>计算公式与适用条件</summary>
      <p>假设全桥逆变器输出双极性方波，副边采用全桥整流和大电容滤波。按理想基波近似，两侧电压的基波换算系数相消，谐振时 U<sub>rect</sub> / U<sub>dc</sub> ≈ M / L<sub>f</sub>。</p>
      <div class="lc-eq">ω₀ = 2πf₀　 k = M / √(LₚLₛ)<br>
      L<sub>f</sub> = M × U<sub>dc</sub> / U<sub>rect</sub><br>
      C<sub>pp</sub> = 1 / (ω₀² L<sub>f</sub>)<br>
      C<sub>ps</sub> = 1 / [ω₀² (Lₚ − L<sub>f</sub>)]<br>
      C<sub>s</sub> = 1 / (ω₀² Lₛ)</div>
      <p>公式中频率用 Hz，电感用 H，电容用 F。上方已自动换算单位。保持线圈与电压不变，频率加倍时，补偿电感不变，三个电容都降至原来的四分之一。</p>
      <p>与<a href="#note-lcc">原理笔记</a>对照时，原边的 Cp、Cs 在这里分别记为 Cpp、Cps，副边串联电容记为 Cs。</p>
    </details>`;
  function panel(label,fields,parts,notes){return `<section class="lc-design" aria-label="${label}">
    <div class="lc-head"><strong>设计条件</strong><button type="button">恢复默认</button></div>
    <div class="lc-grid">${fields.map(([id,name,symbol,unit,value])=>`
      <label>${name} <b>${symbol}</b><span><input name="${id}" type="number" min="0.1" step="0.1" value="${value.toFixed(1)}" inputmode="decimal" required>${unit}</span></label>`).join("")}</div>
    <div class="lc-head"><strong>谐振参数</strong><span class="lc-meta"></span></div>
    <div role="status" aria-atomic="true">
      <div class="lc-warning"></div>
      <div class="lc-results">${parts.map(([name,symbol,unit])=>`
        <div><b>${symbol}</b> ${name}<div><strong>—</strong> ${unit}</div></div>`).join("")}</div>
    </div>
    ${notes}
    <small>默认参数仅供参考。结果是理想谐振设计值，未计入损耗、寄生参数和整流压降，不能据此确定实际功率或器件额定值。</small>
  </section>`;}
  function bind(article,calculate=solve){
    const box=article.querySelector(".lc-design");
    const inputs=Array.from(box.querySelectorAll("input"));
    const results=box.querySelectorAll(".lc-results strong");
    const fmt=n=>n<0.01||n>=1e6?n.toExponential(3):String(+n.toFixed(3));
    function update(){
      const {values,k,gain,current,error}=calculate(Object.fromEntries(inputs.map(el=>[el.name,el.valueAsNumber])));
      inputs.forEach(el=>el.setAttribute("aria-invalid",String(!(el.valueAsNumber>0))));
      box.querySelector(".lc-warning").textContent=error||"";
      box.querySelector(".lc-meta").textContent=error?"":"耦合 k ≈ "+fmt(k)+(current===undefined?"　增益 "+fmt(gain)+"×":"　输出电流 "+fmt(current)+" A");
      results.forEach((el,i)=>el.textContent=error?"—":fmt(values[i]));
    }
    function formatField(el){
      const n=el.valueAsNumber;
      if(Number.isFinite(n) && n>=0.1) el.value=n.toFixed(1);
    }
    // Keep partial decimals editable while typing. Native steppers emit a plain event.
    box.addEventListener("input",event=>{
      if(!(event instanceof InputEvent)) formatField(event.target);
      update();
    });
    inputs.forEach(el=>{
      const commit=()=>{formatField(el);update()};
      el.addEventListener("change",commit);
      el.addEventListener("blur",commit);
    });
    box.querySelector("button").onclick=()=>{
      inputs.forEach(el=>el.value=el.defaultValue);
      update();
    };
    update();
  }
  const body=panel(title,fields,parts,singleNotes);
  const dual={title:dualTitle,entry:dualEntry,body:panel(dualTitle,dualFields,dualParts,dualNotes),
    intro:"设定设计点功率和电压，实时计算双边 LCC 的两只补偿电感和四只补偿电容。",
    bind:article=>bind(article,solveDual),solve:solveDual};
  return {title,intro,entry,body,bind,solve,dual};
})();
