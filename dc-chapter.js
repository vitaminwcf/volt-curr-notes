// DC–DC chapter navigation and isolated converter lessons.
const dcChapter=(()=>{
  const pages=[
    ["dc-direct","直接直流变流","直接直流变流电路 · 斩波怎样改变电压？","从电能是否经过中间交流环节区分直接和间接变流。",
      "<p>直流变流电路把一种直流电变成另一种直流电。直接直流变流也叫直流斩波，开关周期性地改变电流路径，电感、电容储能并平滑输出。典型的 Buck、Boost 输入输出共地，没有独立的交流变换级。</p>"+
      "<h3>从输出要求选电路</h3><p>若输入始终高于输出，先看 <a href='#note-buck'>Buck</a>。始终低于输出，先看 <a href='#note-boost'>Boost</a>。需要反相升降压时，可比较 <a href='#note-buck-boost'>Buck-Boost</a> 和 <a href='#note-cuk'>Cuk</a>。输入可能跨过输出且要保持极性，可用 <a href='#note-fsbb'>FSBB</a>。</p>"+
      "<h3>多重斩波怎样减小纹波？</h3><p>以两相交错 Buck 为例，两支路各有电感，输出并联，开关信号错开半个周期。在两相参数一致、连续导电、占空比 0.5 的理想条件下，一相电流上升时另一相等量下降，总电流纹波相互抵消。</p>"+
      "<p>需要输入输出电气隔离时，转到<a href='#note-dc-indirect'>间接直流变流</a>。菜单中的 LDO 是线性稳压对照，不属于斩波电路。</p>"],
    ["dc-indirect","间接直流变流","间接直流变流电路 · 为什么增加高频交流环节？","高频变压器实现电气隔离和变比匹配，副边再整流滤波。",
      "<p>输入直流经开关变成高频脉冲，通过磁耦合把能量传到副边，再整流、滤波得到直流。变压器提供隔离，匝比让开关占空比在较大输入输出压差下仍有调节余地。</p>"+
      "<h3>单端和双端怎样区分？</h3><p>看磁芯怎样励磁。单端电路按一个方向励磁，再复位。正激在开通时传能，反激在关断时向副边释放储能。双端电路交替施加正、反向励磁，半桥、全桥和推挽都属于这一类。</p>"+
      "<p>开关数量不能单独作为分类依据。例如双管正激仍是单端电路。正激复位期间原边也会出现负电压，因此只看电压有没有负半周同样不够。</p>"+
      "<h3>统一读图约定</h3><p>实心点标出绕组同名端。Uᵢ 为直流输入，Uₒ 为输出，n = N₂/N₁。绕组带中心抽头时，N 取实际参与传能的半绕组匝数。以下按理想稳态、连续导电模式计算，忽略漏感、压降和死区。</p>"],
    ["dc-forward","正激","正激电路 · 开通时直接传能","Forward Converter，单端，复位绕组与输出续流。",
      "<p>开关导通时，副边整流管 D₁ 导通，输出电感承受 nUᵢ − Uₒ。关断时 D₂ 续流，电感承受 −Uₒ。对输出电感应用伏秒平衡：</p><div class='formula'>D(nUᵢ − Uₒ) + (1 − D)(−Uₒ) = 0<br>Uₒ = nDUᵢ</div>"+
      "<h3>为什么多了一组绕组？</h3><p>图中 Nᵣ 与 N₁ 绕在同一磁芯上。关断后 Dᵣ 导通，励磁能量回到输入端。复位完成后 Dᵣ 截止，D₂ 仍可续流。若 Nᵣ = N₁，复位时间等于开通时间，理想占空比上限为 0.5，实际需留裕量。</p>"],
    ["dc-flyback","反激","反激电路 · 先储能再放能","Flyback Converter，单端，磁化电感储能。",
      "<p>反激的两绕组相当于耦合电感。开通时，原边磁化电流上升，副边同名端在下方，D₁ 反偏。关断时绕组电压反向，磁场储能经副边释放。图中没有正激电路的独立输出电感。</p>"+
      "<div class='formula'>DUᵢ − (1 − D)Uₒ/n = 0<br>Uₒ = nUᵢD / (1 − D)</div>"+
      "<p>这里对磁化电感做伏秒平衡。若下次开通前磁化电流已经降至零，会出现第三个区间，电压比还与磁化电感、频率和负载有关。实际设计还要处理漏感引起的关断尖峰。</p>"],
    ["dc-half","半桥","半桥电路 · 电容中点提供参考","Half Bridge，双端，两只分压电容和一组开关桥臂。",
      "<p>两只等值电容串联，并在理想平衡时各承担 Uᵢ/2。原边接在开关中点与电容中点之间，Q₁、Q₂ 交替导通，原边电压分别为 +Uᵢ/2 和 −Uᵢ/2。整流后两个脉冲极性相同。</p>"+
      "<div class='formula'>Uₒ = 2D × nUᵢ/2 = nDUᵢ</div><p>留意分压中点漂移和上下管直通。两个开关之间须留死区，两个方向的伏秒也要平衡。</p>"],
    ["dc-full","全桥","全桥电路 · 两组对角开关交替传能","Full Bridge，双端，两组桥臂施加正负母线电压。",
      "<p>Q₁、Q₄ 接通时，原边同名端为正。换成 Q₂、Q₃ 后电压反向。两次传能的电压幅值都是 Uᵢ。在相同输入、匝比和传能时间下，理想输出为半桥的两倍。</p>"+
      "<div class='formula'>Uₒ = 2D × nUᵢ</div><p>图中采用对角成对驱动的双极性 PWM。同一桥臂上下管不能同时导通。若采用移相控制，计算要使用实际传能区间，不能把单管的 50% 占空比直接代入。</p>"],
    ["dc-push","推挽","推挽电路 · 轮流使用两半原边绕组","Push-Pull，双端，原边中心抽头与偏磁。",
      "<p>输入正端接原边中心抽头。两只开关交替把绕组两端接到输入负端，磁通变化方向随之交替。每次工作的半绕组都承受 Uᵢ，匝比的分母取原边一半的匝数。</p>"+
      "<div class='formula'>Uₒ = 2D × nUᵢ</div><p>一只开关导通时，另一只开关理想阻断电压约为 2Uᵢ。若两半绕组或两个开通时间不对称，磁通可能逐周期偏移，引起偏磁甚至饱和。</p>"],
    ["dc-rect","副边整流","副边整流 · 中心抽头与桥式怎样选？","全波整流、桥式整流和同步整流。",
      "<p>中心抽头全波整流每次使用半个副边绕组和一只整流管。桥式整流每次使用整个副边绕组和两只整流管。比较输出时应按有效工作匝数换算，同样的总匝数不代表相同的输出电压。</p>"+
      "<h3>为什么低压大电流常用同步整流？</h3><p>二极管的导通损耗可按正向压降乘平均电流估算。同步整流用受控 MOSFET 替代二极管，导通损耗约为电流有效值的平方乘导通电阻，还要考虑驱动、换流和反向电流。</p>"]
  ];
  const path=(d,lit=false)=>'<path d="'+d+'"'+(lit?' class="conduct"':'')+'/>';
  const node=(x,y)=>'<circle class="node" cx="'+x+'" cy="'+y+'" r="4"/>';
  const txt=(x,y,s)=>'<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const coil=(x,y,side)=>path('M'+x+' '+y+('q'+side+' 9 0 18').repeat(8));
  function diode(x,y,angle,name,lit,dx=0,dy=-23){
    return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
      path('M-24 0H-10M-10 -11V11L10 0ZM10 -11V11M10 0H24',lit)+'</g>'+txt(x+dx,y+dy,name);
  }
  function sw(x,y,id,on){
    return path('M'+x+' '+(y-25)+'v10m0 30v10m0-10l'+(on?0:16)+' -30',on)+node(x,y-15)+node(x,y+15)+txt(x-28,y+7,'Q'+id);
  }
  function primary(id,p){
    const first=p===0,second=p===1, a=id==='dc-forward',push=id==='dc-push';
    let g=coil(300,60,-21)+path('M317 49V215M324 49V215')+node(283,54)+txt(286,35,'N₁');
    if(a||id==='dc-flyback'){
      g+=path('M36 60H300M300 204V220M300 270V286H36')+sw(300,245,'',first)+txt(32,47,'+')+txt(32,275,'−')+txt(40,177,'Uᵢ');
      if(a)g+=path('M164 60V76M164 124V137M164 209V286')+diode(164,100,-90,'Dᵣ',second,-32,7)+path('M164 137'+'q20 9 0 18'.repeat(4))+node(178,216)+txt(132,183,'Nᵣ')+node(164,60)+node(164,286);
    }else if(push){
      g+=path('M36 132H111a9 9 0 0 1 18 0H300M300 60H120V220M120 270V286H36M300 204H230V220M230 270V286H120')+
        node(120,286)+node(300,132)+node(283,140)+sw(230,245,'₁',first)+sw(120,245,'₂',second)+txt(40,117,'+')+txt(40,274,'−')+txt(40,211,'Uᵢ');
    }else{
      const half=id==='dc-half';
      g+=path('M28 24H204V36M204 86V212M204 262V286H28M204 104H250V60H300M300 204H250V166H213a9 9 0 0 0-18 0H100')+
        node(204,104)+node(100,166)+node(100,24)+node(100,286)+sw(204,61,'₁',first)+sw(204,237,'₂',second)+txt(24,51,'+')+txt(24,273,'−')+txt(33,157,'Uᵢ');
      g+=half?path('M100 24V73M82 73H118M82 85H118M100 85V223M82 223H118M82 235H118M100 235V286')+txt(57,86,'C₁')+txt(57,237,'C₂'):
        path('M100 24V36M100 86V212M100 262V286')+sw(100,61,'₃',second)+sw(100,237,'₄',first);
    }
    return g;
  }
  function output(fly){
    return (fly?path('M475 60H590'):path('M475 60H490'+'q10 -26 20 0'.repeat(4)+'H590')+txt(530,32,'L'))+
      path('M590 60H686V135H675V209H697V135H686M686 209V286H590M604 60V165M584 165H624M584 179H624M604 179V286')+
      node(604,60)+node(604,286)+txt(640,180,'C')+txt(686,121,'R')+txt(671,43,'+ Uₒ')+txt(683,270,'−');
  }
  function secondary(id,p){
    const fly=id==='dc-flyback',forward=id==='dc-forward',ct=!fly&&!forward;
    let g=coil(340,60,21)+node(357,fly?211:54)+txt(356,35,'N₂')+output(fly);
    g+=path('M340 60H394M442 60H475')+diode(418,60,0,'D₁',fly?p===1:ct?p!==1:p===0);
    if(ct){
      g+=path('M340 132H375V195a9 9 0 0 1 0 18V286H590M340 204H394M442 204H475V60')+
        node(340,132)+node(475,60)+node(357,140)+diode(418,204,0,'D₂',p!==0);
    }else{
      g+=path('M340 204V286H590');
      if(forward)g+=path('M475 60V148M475 196V286')+diode(475,172,-90,'D₂',p===1,-35,7)+node(475,60)+node(475,286);
    }
    return g;
  }
  function rectifier(p){
    if(!p)return path('M317 49V215M324 49V215')+secondary('dc-half',0)+txt(159,145,'中心抽头全波整流');
    // Upper and lower AC terminals; the left DC terminal returns to the load.
    return path('M58 80H270L293 103M327 137L350 160L327 183M293 217L270 240H199a9 9 0 0 0-18 0H58M270 80L247 103M213 137L190 160L213 183M247 217L270 240M190 160V286H590M350 160H475V60')
      +
      diode(310,120,45,'D₁',true,31,-7)+diode(310,200,-45,'D₂',false,31,19)+
      diode(230,120,-45,'D₃',false,-31,-7)+diode(230,200,45,'D₄',true,-31,19)+
      node(190,160)+node(350,160)+node(270,80)+node(270,240)+txt(74,66,'a  +')+txt(74,227,'b  −')+txt(89,165,'副边')+output(false);
  }
  const free=["续流","传能脉冲结束，理想化忽略换流瞬态。输出电感电流经两只整流管和副边两半绕组续流，电感电压为 −Uₒ。"];
  const states={
    "dc-forward":[["开通","Q 和 D₁ 导通，输入经变压器向负载传能，L 的电流上升。复位绕组 Nᵣ 与原边共用磁芯。"],["关断","复位阶段，Dᵣ 把励磁能量送回输入端。D₁ 截止，D₂ 为 L 提供续流通道。"]],
    "dc-flyback":[["开通","Q 导通，磁化电感储能。D₁ 截止，输出电容 C 独自向负载放电。"],["关断","Q 截止，副边上端变正，D₁ 导通，储存的能量经副边送向输出端。"]],
    "dc-half":[["正向","Q₁ 与 D₁ 导通，原边电压为 +Uᵢ/2，副边上半绕组传能。"],["反向","Q₂ 与 D₂ 导通，原边电压为 −Uᵢ/2，副边下半绕组传能。"],free],
    "dc-full":[["正向","Q₁、Q₄ 导通，原边电压为 +Uᵢ，D₁ 向输出电感送电。"],["反向","Q₂、Q₃ 导通，原边电压为 −Uᵢ，D₂ 向输出电感送电。"],free],
    "dc-push":[["正向","Q₁ 导通，电流从中心抽头流入下半原边绕组，D₁ 导通。"],["反向","Q₂ 导通，电流从中心抽头流入上半原边绕组，磁通变化方向反转，D₂ 导通。"],free],
    "dc-rect":[["中心抽头","副边上端为正时，D₁ 经 L 向负载供电，电流从中心抽头返回。下端为正时换成 D₂。"],["桥式","a 端为正时，电流经 D₁、L、负载和 D₄ 回到 b。极性相反时，D₂、D₃ 组成通路。"]]
  };
  const link=([id,name],slug)=>'<a href="#note-'+id+'"'+(id===slug?' aria-current="page"':'')+'>'+name+'</a>';
  const direct=id=>id==="dc-direct"||!pages.some(p=>p[0]===id);
  function menu(id,base){
    const group=direct(id)?0:1;
    const top=pages.slice(0,2).map(([key,name],i)=>'<a href="#note-'+key+'"'+(i===group?' class="selected"':'')+(id===key?' aria-current="page"':'')+'>'+name+'</a>').join("");
    const row=(label,items)=>'<div class="dc-row"><span>'+label+'</span>'+items.map(item=>link(item,id)).join("")+'</div>';
    return '<nav class="dc-nav" aria-label="直流变流电路分类"><div class="dc-groups">'+top+'</div>'+
      (group?row("单端",pages.slice(2,4))+row("双端",pages.slice(4,7))+row("整流",pages.slice(7)):
        row("原理",base.slice(0,2))+row("斩波",base.slice(2,5))+row("拓展",base.slice(5)))+'</nav>';
  }
  function overview(id){
    const d=direct(id);
    const cards=(d?[
      ["buck","直接变流","直流输入 → 斩波与滤波 → 直流输出","以 Buck 为例，开关调节电感两端的电压。"],
      ["dc-indirect","间接变流","直流输入 → 高频变换 → 整流滤波","通过高频磁耦合传能，输入输出可隔离。"]
    ]:[
      ["dc-forward","单端 · 正激、反激","单向励磁，随后复位","看开通还是关断时向副边传能。"],
      ["dc-half","双端 · 半桥、全桥、推挽","正反交替励磁","看原边每次使用的匝数和承受的电压。"]
    ]).map(([key,title,flow,hint])=>'<a href="#note-'+key+'"><b>'+title+'</b><strong>'+flow+'</strong><small>'+hint+'</small></a>').join("");
    return '<div class="dc-overview">'+cards+'</div>';
  }
  const gain=(id,d)=>id==="dc-flyback"?d/(1-d):id==="dc-full"||id==="dc-push"?2*d:d;
  function figure(id,p){
    return '<svg class="schematic" viewBox="0 0 720 312" role="img" aria-label="'+pages.find(a=>a[0]===id)[1]+'电路，'+states[id][p][0]+'">'+
      (id==="dc-rect"?rectifier(p):primary(id,p)+secondary(id,p))+'</svg>';
  }
  function panel(id){
    if(!states[id])return overview(id);
    const rect=id==="dc-rect", name=pages.find(a=>a[0]===id)[1];
    const buttons=states[id].map(([label],i)=>'<button type="button" aria-pressed="'+(i===0)+'">'+label+'</button>').join("");
    return '<figure class="drawing dc-isolated"><div class="drawing-head"><div class="drawingTitle">'+name+(rect?"":"电路")+'</div><div class="phase-select" role="group" aria-label="电路状态">'+buttons+'</div></div>'+
      '<div class="diagram-slot" tabindex="0">'+figure(id,0)+'</div><figcaption aria-live="polite">'+states[id][0][1]+'</figcaption></figure>'+
      (rect?"":'<div class="exercise"><label for="dc-duty">单管占空比 D　<b></b></label><input type="range" min="5" max="'+(id==="dc-flyback"?75:49)+'" value="30" id="dc-duty"><output for="dc-duty"></output><p>理想连续导电，输入 24 V，匝比 n = 0.5。'+
      (states[id].length===3?'D 按完整开关周期计算，每周期两个传能区间合计占 2D。':'D 为开通时间与开关周期之比。')+'</p></div>');
  }
  function bind(article,id){
    if(!states[id])return;
    const buttons=article.querySelectorAll(".dc-isolated button");
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
      article.querySelector(".diagram-slot").innerHTML=figure(id,i);
      article.querySelector(".dc-isolated figcaption").textContent=states[id][i][1];
    });
    const slider=article.querySelector("#dc-duty");
    if(!slider)return;
    slider.oninput=()=>{
      const d=Number(slider.value)/100;
      article.querySelector(".exercise b").textContent=slider.value+"%";
      article.querySelector(".exercise output").textContent="理想输出 Uₒ ≈ "+(12*gain(id,d)).toFixed(2)+" V";
    };
    slider.oninput();
  }
  const ref='<p class="book">对照阅读　<a href="https://www.cmpedu.com/books/book/5606133.htm">刘进军、王兆安《电力电子技术》第 6 版</a>，第 5 章第 5.1、5.2 节。电路图为简化原理图，省略驱动、保护及寄生参数。</p>';
  return {pages,menu,panel,bind,ref,has:id=>pages.some(p=>p[0]===id)};
})();
