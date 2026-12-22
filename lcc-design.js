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
  const body=`<section class="lc-design" aria-label="LCC-S 参数计算">
    <div class="lc-head"><strong>设计条件</strong><button type="button">恢复默认</button></div>
    <div class="lc-grid">${fields.map(([id,name,symbol,unit,value])=>`
      <label>${name} <b>${symbol}</b><span><input name="${id}" type="number" min="0.1" step="0.1" value="${value.toFixed(1)}" inputmode="decimal" required>${unit}</span></label>`).join("")}</div>
    <div class="lc-head"><strong>谐振参数</strong><span class="lc-meta"></span></div>
    <div role="status" aria-atomic="true">
      <div class="lc-warning"></div>
      <div class="lc-results">${parts.map(([name,symbol,unit])=>`
        <div><b>${symbol}</b> ${name}<div><strong>—</strong> ${unit}</div></div>`).join("")}</div>
    </div>
    <details><summary>计算公式与适用条件</summary>
      <p>假设全桥逆变器输出双极性方波，副边采用全桥整流和大电容滤波。按理想基波近似，两侧电压的基波换算系数相消，谐振时 U<sub>rect</sub> / U<sub>dc</sub> ≈ M / L<sub>f</sub>。</p>
      <div class="lc-eq">ω₀ = 2πf₀　 k = M / √(LₚLₛ)<br>
      L<sub>f</sub> = M × U<sub>dc</sub> / U<sub>rect</sub><br>
      C<sub>pp</sub> = 1 / (ω₀² L<sub>f</sub>)<br>
      C<sub>ps</sub> = 1 / [ω₀² (Lₚ − L<sub>f</sub>)]<br>
      C<sub>s</sub> = 1 / (ω₀² Lₛ)</div>
      <p>公式中频率用 Hz，电感用 H，电容用 F。上方已自动换算单位。保持线圈与电压不变，频率加倍时，补偿电感不变，三个电容都降至原来的四分之一。</p>
      <p>与<a href="#note-lcc">原理笔记</a>对照时，原边的 Cp、Cs 在这里分别记为 Cpp、Cps，副边串联电容记为 Cs。</p>
    </details>
    <small>默认参数仅供参考。结果是理想谐振设计值，未计入损耗、寄生参数和整流压降，不能据此确定实际功率或器件额定值。</small>
  </section>`;
  function bind(article){
    const box=article.querySelector(".lc-design");
    const inputs=Array.from(box.querySelectorAll("input"));
    const results=box.querySelectorAll(".lc-results strong");
    const fmt=n=>n<0.01||n>=1e6?n.toExponential(3):String(+n.toFixed(3));
    function update(){
      const {values,k,gain,error}=solve(Object.fromEntries(inputs.map(el=>[el.name,el.valueAsNumber])));
      inputs.forEach(el=>el.setAttribute("aria-invalid",String(!(el.valueAsNumber>0))));
      box.querySelector(".lc-warning").textContent=error||"";
      box.querySelector(".lc-meta").textContent=error?"":"耦合 k ≈ "+fmt(k)+"　增益 "+fmt(gain)+"×";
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
  return {title,intro,entry,body,bind,solve};
})();
