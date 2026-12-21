// Component catalogue and small, independent experiments. Stable note IDs also
// work in search and in links shared before the catalogue was introduced.
const componentLab=(()=>{
  "use strict";
  const groups=[
    ["无源器件",[
      ["resistor","电阻","贴片标码与阻值","R"],
      ["inductor","电感","电流斜率与储能","L"],
      ["rc","电容","RC 充电曲线","C"]
    ]],
    ["半导体基础",[
      ["pn","PN 结","正偏与反偏","P / N"],
      ["diodes","二极管","极性与电流方向","D"],
      ["bjt","三极管","基极控制与放大","BJT"],
      ["mosfet","MOS 管","栅极与源极","MOSFET"]
    ]],
    ["时钟、模拟与装配",[
      ["crystal","晶振","负载电容怎么配","XTAL"],
      ["opamp","运算放大器","增益与负反馈","OP AMP"],
      ["divider","分压与采样","负载如何影响读数","R₁ / R₂"],
      ["smd","贴片焊接","立碑与连锡排查","SMD"]
    ]]
  ];
  const names=new Map(groups.flatMap(([,items])=>items.map(([id,name])=>[id,name])));
  const extras={resistor:"zero-ohm",inductor:"bead",rc:"supercap"};
  names.set("zero-ohm","0 Ω 电阻");
  names.set("bead","磁珠");
  names.set("supercap","超级电容");
  const lessonIds=([id])=>extras[id]?[id,extras[id]]:[id];
  const order=groups.flatMap(([,items])=>items.flatMap(lessonIds));
  const slug=note=>note.id.slice(5);
  const paths={
    resistor:["zero-ohm","divider"],"zero-ohm":["resistor","divider"],
    inductor:["bead","rc"],rc:["supercap","inductor","crystal"],bead:["inductor","rc"],
    supercap:["rc","energy","buffer"],
    pn:["diodes","bjt"],diodes:["pn","bjt"],bjt:["diodes","mosfet"],mosfet:["bjt","divider"],
    crystal:["rc"],opamp:["divider"],divider:["resistor","opamp"],smd:["zero-ohm"]
  };
  // All thumbnails use the same 144 × 84 drawing plane.
  function icon(id){
    const ink="var(--accent)", sky="var(--sky)", face="var(--panel)", soft="var(--soft)", cool="var(--sky-soft)";
    const p=(d,fill="none",stroke=ink,width=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
    const rect=(x,y,w,h,r,fill,stroke=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
    const word=(x,y,t,c=ink)=>'<text x="'+x+'" y="'+y+'" font-size="17" font-weight="700" fill="'+c+'" stroke="none" text-anchor="middle">'+t+'</text>';
    const turn=(a,g)=>'<g transform="rotate('+a+' 72 42)">'+g+'</g>';
    const items={
      resistor:()=>turn(-18,p("M9 42H135","none",sky,3)+
        p("M34 30Q38 24 49 28L56 31H88L95 28Q106 24 110 30V54Q106 60 95 56L88 53H56L49 56Q38 60 34 54Z",soft)+
        p("M46 29V55M68 32V52","none",ink,6)+p("M57 32V52M96 29V55","none",sky,5)),
      inductor:()=>turn(-16,p("M27 38V48A45 24 0 0 0 117 48V38",cool,sky)+
        '<ellipse cx="72" cy="38" rx="45" ry="24" fill="'+soft+'"/><ellipse cx="72" cy="38" rx="21" ry="10" fill="'+face+'"/>'+
        Array.from({length:22},(_,i)=>{
          const a=i*Math.PI/11,c=Math.cos(a),s=Math.sin(a);
          return p("M"+(72+21*c)+" "+(38+10*s)+"Q"+(72+38*c-4)+" "+(35+18*s)+" "+(72+45*c)+" "+(38+24*s)+(s>0?"v10":""),"none",s>0?sky:ink,2.6);
        }).join("")),
      rc:()=>turn(14,p("M64 57V79M81 57V74","none",sky,3)+
        p("M51 15V55C51 68 93 68 93 55V15",soft)+p("M80 18V63L88 60V15",cool,sky)+
        '<ellipse cx="72" cy="15" rx="21" ry="8" fill="'+face+'"/>'+p("M61 12L83 18M61 18L83 12M81 35h6M81 44h6","none",sky,1.5)),
      pn:()=>rect(19,17,53,50,7,soft)+rect(72,17,53,50,7,cool,sky)+rect(65,17,14,50,0,face)+word(41,48,"P")+word(102,48,"N",sky)+p("M9 42H19M125 42H135"),
      diodes:()=>turn(-17,p("M12 42H132","none",sky,3)+rect(35,27,74,30,9,ink)+rect(90,27,8,30,0,cool,"none")+p("M43 34H79","none",face,1.6)),
      bjt:()=>p("M55 43L49 77M72 46V78M89 43L95 77","none",sky,3)+
        p("M43 22Q72 -3 101 22V47L92 53H52L43 47Z",soft)+p("M52 28H92V53H52ZM43 22L52 28M101 22L92 28",cool,sky)+word(72,46,"N",sky),
      mosfet:()=>turn(-13,p("M42 37V17H55V37M89 37V17H102V37M65 54V71H79V54",cool,sky)+
        rect(30,28,84,32,5,soft)+p("M31 51H113","none",ink,2)+word(72,46,"Q1")),
      crystal:()=>turn(-14,p("M49 49V77M95 49V77","none",sky,3)+
        rect(24,49,96,9,4,cool,sky)+p("M30 50V25C30 6 114 6 114 25V50Z",soft)+
        p("M30 25C30 37 114 37 114 25M42 24Q72 14 99 23","none",sky,1.6)+p("M44 43H96","none",ink,1.4)),
      opamp:()=>turn(-12,Array.from({length:4},(_,i)=>p("M"+(46+17*i)+" 12V72","none",sky,7)).join("")+
        rect(30,22,84,40,5,soft)+p("M61 31V53L88 42Z",face,sky)+'<circle cx="40" cy="52" r="2.4" fill="'+ink+'"/>'),
      divider:()=>p("M63 6V78M63 42H108","none",sky)+rect(54,13,18,22,2,soft)+rect(54,49,18,22,2,soft)+
        '<circle cx="63" cy="42" r="3" fill="'+sky+'"/><circle cx="108" cy="42" r="3.5" fill="'+face+'" stroke="'+sky+'"/>'+word(34,30,"R₁")+word(34,67,"R₂"),
      smd:()=>p("M13 59H131M24 54H59M85 54H120","none",sky,5)+rect(41,34,62,17,2,soft)+
        p("M30 52Q42 48 41 36H49V52ZM114 52Q102 48 103 36H95V52Z",cool,sky)+p("M85 4L73 19L96 33L107 19Z",soft)+p("M96 33L111 45L103 30Z",cool,sky)
    };
    return '<svg viewBox="0 0 144 84" aria-hidden="true" stroke="'+ink+'" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+items[id]()+'</svg>';
  }
  function directory(article,topic){
    const tile=([id,name,caption,code])=>'<div class="device-tile"><a class="device-card" href="#note-'+id+'">'+
      '<span class="device-code">'+code+'</span>'+icon(id)+'<strong>'+name+'</strong><span>'+caption+'</span></a>'+
      (extras[id]?'<a class="extra-link" href="#note-'+extras[id]+'">'+names.get(extras[id])+'</a>':"")+'</div>';
    article.innerHTML='<a class="back" href="#notes">返回全部主题</a><div class="device-index"><h1>'+topic.group+'</h1>'+
      groups.map(([name,items])=>'<section><h2>'+name+'</h2><div class="device-grid'+(items[0][0]==="resistor"?" passives":"")+'">'+items.map(tile).join("")+'</div></section>').join("")+'</div>'+
      (typeof powerDevices==="undefined"?"":'<a class="next" href="#topic-power-devices">下一主题 · 电力电子器件</a>');
  }
  function navigation(note){
    const current=slug(note);
    const opt=id=>'<option value="'+id+'"'+(id===current?" selected":"")+'>'+names.get(id)+'</option>';
    const options=groups.map(([group,items])=>'<optgroup label="'+group+'">'+
      items.flatMap(lessonIds).map(opt).join("")+'</optgroup>').join("");
    const pair=Object.entries(extras).find(ids=>ids.includes(current));
    return '<div class="device-menu"><a class="back" href="#topic-devices">返回基础元器件</a>'+
      '<label><span>切换模块</span><select aria-label="切换学习模块">'+options+'</select></label></div>'+
      (pair?'<div class="device-tabs">'+pair.map((id,i)=>
        '<a href="#note-'+id+'"'+(id===current?' aria-current="page"':'')+'>'+names.get(id)+(i?"":"基础")+'</a>').join("")+'</div>':"");
  }

  // Experiment diagrams share a coordinate system and the notebook's plot palette.
  const blue="var(--current)", violet="var(--voltage)", amber="var(--reference)";
  const ink="var(--plot-ink)", grid="var(--plot-track)", paper="var(--panel)";
  const fmt=(n,places=2)=>Number(n.toFixed(places));
  const line=(d,c=ink,w=2.8,fill="none")=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const label=(x,y,s,c=ink,size=19)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+s+'</text>';
  const box=(x,y,w,h,c=blue,bg=paper,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" stroke="'+c+'" stroke-width="2.4" fill="'+bg+'"/>';
  const dot=(x,y,c=blue,r=5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const ground=(x,y)=>line("M"+x+" "+y+"v8m-14 0h28m-23 6h18m-13 6h8",ink,2.2);
  const options=(name,labels,start=0)=>({name,labels,start});
  const range=(name,min,max,step,start,unit)=>({name,min,max,step,start,unit});
  function curve(f,x,top,right,bottom,unit){
    const px=t=>62+394*t, py=t=>149-115*f(t);
    const path=Array.from({length:101},(_,i)=>(i?"L":"M")+px(i/100)+" "+py(i/100)).join("");
    return line("M62 34H456M62 91H456",grid,1)+line("M62 22V149H465",ink,1.8)+
      label(29,39,top)+label(30,155,"0")+label(65,178,"0")+label(441,178,right)+
      label(252,178,bottom)+label(88,21,unit,violet,17)+line(path,violet,3.8)+
      line("M"+px(x)+" 149V"+py(x)+"H62",blue,1.6)+dot(px(x),py(x),blue,6);
  }
  const labs={
    resistor:{
      title:"识读贴片电阻", controls:[options("表面标码",["472","4701","3R3","01C"])],
      draw(i){
        const [mark,result,why]=[
          ["472","4.7 kΩ","前两位是 47，最后的 2 表示乘以 10²。"],
          ["4701","4.7 kΩ","前三位是 470，末位 1 表示乘以 10。"],
          ["3R3","3.3 Ω","把 R 换成小数点，读作 3.3 Ω。"],
          ["01C","10 kΩ","按 EIA-96 查表，01 表示 100，C 表示乘以 100。"]
        ][i];
        const g=line("M30 84H450",grid,12)+box(90,38,300,92,ink,ink,9)+
          box(90,38,45,92,grid,"var(--plot-rail)",7)+box(345,38,45,92,grid,"var(--plot-rail)",7)+
          label(240,102,mark,paper,52)+label(240,168,"标称阻值  "+result,blue,23);
        return [g,why];
      }
    },
    "zero-ohm":{
      title:"传感器供电跳线", controls:[options("装配状态",["装上跳线","取下跳线"]),range("负载电流",100,1000,50,500," mA")],
      draw(off,i){
        const drop=i*.02;
        const g=label(49,53,"3.3 V",blue)+dot(50,90)+line("M50 90H149",blue,5)+
          line("M244 90H317",off?grid:blue,5)+box(317,61,142,58,off?grid:blue,"var(--plot-rail)",9)+
          label(388,97,"传感器",off?ink:blue,22)+box(125,71,40,38,amber)+box(228,71,40,38,amber)+
          (off?label(197,55,"未装",amber):box(143,67,107,46,violet,paper,7)+label(196,98,"000",violet,23))+
          label(240,158,off?"支路断开 · 0 mA":"压降 "+fmt(drop)+" mV  ·  损耗 "+fmt(i*i*.00002,3)+" mW",ink,21);
        return [g,off?"本例中传感器没有其他供电路径。取下跳线后，电源侧焊盘仍接 3.3 V。":
          "假设跳线实际电阻为 20 mΩ，传感器端约 "+(3.3-drop/1000).toFixed(3)+" V。图中省略地线，示例电流不代表额定值。"];
      }
    },
    inductor:{
      title:"恒压下的电流变化",controls:[range("电感量 L",50,250,10,100," μH"),range("通电时间",0,10,0.5,10," μs")],
      draw(L,t){
        const i=5*t/L;
        return [curve(x=>50*x/L,t/10,"1 A","10 μs","时间","电流"),
          "初始电流为零，电感两端保持 5 V。Δi = Ut / L = "+fmt(i,3)+" A，磁场储能约 "+fmt(.5*L*i*i,3)+" μJ。增大电感量，斜率会变小。"];
      }
    },
    rc:{
      title:"电容充电",controls:[range("充电时间",0,50,1,10," ms")],
      draw(t){
        const f=x=>1-Math.exp(-5*x), fraction=f(t/50);
        return [curve(f,t/50,"5 V","50 ms","时间","电压"),
          "5 V 电源经 10 kΩ 给 1 μF 充电。此刻电容电压 "+(5*fraction).toFixed(3)+" V（"+fmt(fraction*100,1)+"%），充电电流 "+fmt(500*(1-fraction),1)+" μA。"];
      }
    },
    supercap:{
      title:"超级电容恒流放电",controls:[range("容量 C",5,20,1,10," F"),range("放电电流 I",0.5,2,0.1,1," A")],
      draw(C,I){
        const time=0.9*C/I, energy=0.5*C*(2.7**2-1.8**2);
        const end=68+time/36*380;
        const g=line("M68 32H448M68 75H448",grid,1.2)+
          line("M68 16V151H456",ink,1.8)+line("M68 118H448",blue,1.6)+
          label(31,38,"2.7 V")+label(31,124,"1.8 V",blue)+
          label(68,177,"0")+label(258,177,"18 s")+label(440,177,"36 s")+
          line("M68 32L"+end+" 118",violet,3.5)+line("M"+end+" 118V151",grid,1.4)+dot(end,118,blue,6)+
          label(31,143,"截止",blue,14)+
          label(396,27,"截止时间",ink,16)+label(396,57,fmt(time)+" s",violet,24);
        return [g,"从 2.7 V 放到 1.8 V，可供电 "+fmt(time)+" s，释放 "+fmt(energy,3)+" J。忽略漏电和等效串联电阻时，电流加倍，时间减半，可用能量不变。"];
      }
    },
    bead:{
      title:"磁珠的阻抗分量",controls:[options("频率",["直流","1 MHz","10 MHz","100 MHz"],3)],
      draw(i){
        // Illustrative data, not a measured part curve.
        const [R,X]=[[.1,0],[1,18],[40,155],[576,168]][i], z=Math.hypot(R,X);
        const g=[["电阻 R",R,blue],["电抗 X",X,violet],["幅值 |Z|",z,amber]].map(([name,n,c],j)=>{
          const y=41+50*j;
          return label(60,y+6,name,c)+line("M124 "+y+"H368","var(--plot-rail)",14)+
            (n?line("M124 "+y+"h"+(244*n/600),c,12):"")+label(427,y+6,fmt(n,1)+" Ω");
        }).join("");
        return [g,"示例数据，三行共用 0～600 Ω 刻度。"+(i===0?"直流下只有 0.1 Ω 的直流电阻。":i===3?"此时电阻分量占主导，噪声能量更容易被耗散。":"此时电抗分量较大，切到 100 MHz 比较两者。")];
      }
    },
    pn:{
      title:"耗尽层的变化",controls:[options("外加偏压",["零偏","正偏","反偏"])],
      draw(i){
        const w=[72,34,146][i],left=240-w/2, right=240+w/2;
        const g=line("M20 95H460",ink)+box(58,56,182,80,violet,"var(--soft)",0)+box(240,56,182,80,blue,"var(--sky-soft)",0)+
          box(left,56,w,80,amber,paper,0)+label(112,103,"P 区",violet,23)+label(368,103,"N 区",blue,23)+
          label(240,26,"耗尽层",amber)+line("M"+left+" 46v-6h"+w+"v6",amber,2)+
          label(240-w/4,102,"−",violet,16)+label(240+w/4,102,"+",blue,16)+
          label(27,78,["","＋","−"][i],ink,25)+label(453,78,["","−","＋"][i],ink,25)+
          label(240,172,["热平衡 · 净电流为零","空穴向右　·　电子向左","耗尽层变宽 · 微小反向电流"][i],ink,19);
        return [g,["离子形成内建电场。示意图中间的 − 和 + 表示固定离子。","P 接正、N 接负。势垒降低，耗尽层变窄，常规电流从 P 流向 N。","P 接负、N 接正。势垒升高，多数载流子不易越过结区。这里未达到击穿。"][i]];
      }
    },
    diodes:{
      title:"把二极管调个方向",controls:[options("接法",["正向连接","反向连接"])],
      draw(rev){
        const c=rev?grid:blue;
        const g=dot(36,89,blue)+label(37,55,"5 V",blue)+line("M36 89H444",c)+ground(444,89)+
          box(94,74,99,30,violet)+label(143,57,"1 kΩ",violet)+
          '<g transform="translate(307 89) scale('+(rev?-1:1)+' 1)">'+line("M-26 -26V26L23 0Z M24 -26V26",c,3,paper)+'</g>'+
          label(281,48,rev?"K":"A")+label(331,48,rev?"A":"K")+
          label(240,161,rev?"反偏 · I ≈ 0":"正向电流 → 4.3 mA",rev?ink:blue,22);
        return [g,rev?"阴极接高电位。假设没有击穿，忽略反向漏电流，电阻压降近似为零。":"假设正向压降为 0.7 V，电流约为 (5 − 0.7) / 1000 = 4.3 mA。"];
      }
    },
    bjt:{
      title:"NPN 驱动指示灯",controls:[options("输入电平",["低电平","高电平"],1)],
      draw(high){
        const c=high?blue:grid;
        const g=label(42,81,high?"3.3 V":"0 V",violet)+line("M42 105H208",violet)+dot(42,105,violet)+
          box(89,93,74,24,violet)+label(126,79,"2.5 kΩ",violet)+label(190,92,"B")+
          line("M208 78V132",ink,5)+line("M208 94L254 66V44H419",c)+
          line("M208 116L254 143V158",c)+line("M249 140L234 138L240 127Z",c,2,c)+ground(254,158)+
          label(228,68,"C")+label(222,149,"E")+box(343,32,48,24,c)+label(367,22,"300 Ω",ink,16)+
          label(432,27,"5 V")+dot(419,44,c)+
          (high?'<circle cx="298" cy="44" r="28" opacity=".18" fill="'+amber+'"/>':"")+
          line("M311 29V59L285 44ZM284 29V59",high?amber:ink,2.8,high?amber:paper)+
          line("M299 66l10 10m-7 0h7v-7m3-3l10 10m-7 0h7v-7",high?amber:grid,2)+
          label(375,115,high?"LED 亮":"LED 灭",high?amber:ink,22)+label(375,145,high?"约 9.3 mA":"约 0 mA",high?blue:ink);
        return [g,high?"基极电流约 1 mA。按管子饱和、LED 压降 2 V 估算，集电极电流由 300 Ω 电阻和各器件压降决定。":"基极与发射极等电位，三极管截止，LED 支路几乎没有电流。"];
      }
    },
    mosfet:{
      title:"比较栅极和源极电位",controls:[options("栅极 G",["0 V","3.3 V"],1),options("源极 S",["0 V","2.5 V"])],
      draw(gate,source){
        const vg=gate*3.3,vs=source*2.5,diff=fmt(vg-vs),on=diff>=2.5;
        const c=on?blue:ink;
        const g=label(76,69,"G",violet)+label(307,69,"S",blue)+dot(76,94,violet)+dot(307,94,blue)+
          line("M76 94H146M146 46V142",violet,4)+
          line("M166 52H220V24H285M166 139H220V94H307",blue,3)+dot(285,24,blue)+label(310,31,"D",blue)+
          line(on?"M166 47V145":"M166 47V68M166 87V107M166 126V145",on?blue:grid,5)+
          label(76,128,vg+" V",violet,21)+label(307,128,vs+" V",blue,21)+
          label(393,68,"VGS",ink)+label(393,102,diff+" V",c,24)+label(240,177,on?"沟道导通":"沟道关断",c);
        return [g,"增强型 NMOS 沟道示意，省略体二极管。假设阈值为 1.5 V，手册给出了栅源电压 2.5 V 时的导通电阻上限。"+(on?"保持 G 不变，抬高 S 试试。":"此时 VGS 低于示例阈值。")];
      }
    },
    crystal:{
      title:"无源晶体的负载电容",controls:[range("两侧各装电容",6,32,1,20," pF"),range("等效杂散电容",1,5,.5,2," pF")],
      draw(c,s){
        const load=c/2+s;
        const g=line("M36 64H211M269 64H444")+label(71,38,"OSC_IN",ink,18)+label(409,38,"OSC_OUT",ink,18)+
          line("M211 38V90M269 38V90",violet,3)+box(222,27,36,74,violet,"var(--soft)",0)+
          [126,354].map((x,i)=>dot(x,64)+line("M"+x+" 64v46m-20 0h40m-40 12h40m-20 0v28",blue)+ground(x,150)+
            label(i?415:65,123,c+" pF",blue)).join("")+label(240,153,"Cₗ ≈ "+load+" pF",violet,20);
        return [g,"目标负载为 12 pF。"+(load===12?"当前估算值正好匹配。":"现在比目标"+(load>12?"高":"低")+Math.abs(load-12)+" pF。试试两侧各用 "+2*(12-s)+" pF。")+"图中省略芯片内部的振荡放大器。"];
      }
    },
    divider:{
      title:"分压器接入负载",controls:[options("负载",["空载","10 kΩ","5 kΩ","1 kΩ"])],
      draw(i){
        const r=[Infinity,10,5,1][i], lower=1/(.1+1/r), u=3.3*lower/(10+lower);
        const g=dot(56,50,violet)+label(54,31,"3.3 V",violet)+line("M56 50H405")+box(108,38,76,24,violet)+
          label(146,26,"10 kΩ",violet)+dot(236,50)+dot(405,50)+label(394,32,fmt(u,3)+" V",blue)+
          line("M236 50V149")+box(224,75,24,52,violet)+label(176,109,"10 kΩ",violet)+ground(236,149)+
          (i?line("M359 50V149",blue)+dot(359,50)+box(347,75,24,52,blue)+ground(359,149):"")+
          label(416,109,i?r+" kΩ":"空载",blue);
        return [g,"下臂等效电阻为 "+fmt(lower,3)+" kΩ，输出约 "+fmt(u,3)+" V。"+(i?"负载与下臂并联，输出电压下降。":"两只 10 kΩ 电阻平分输入电压。")];
      }
    },
    smd:{
      title:"从侧面观察焊点",controls:[options("焊接情况",["正常","立碑","连锡"])],
      draw(i){
        const g=box(34,128,412,27,blue,"var(--sky-soft)",5)+
          box(94,117,102,11,amber,"var(--soft)",1)+box(284,117,102,11,amber,"var(--soft)",1)+
          (i===2?line("M115 116Q145 90 190 104H285Q335 88 365 116Z",blue,2,"var(--sky-soft)"):"")+
          (i===1?box(134,11,47,105,violet,"var(--soft)",3)+label(311,75,"另一端悬空",ink):
            box(147,63,186,38,violet,"var(--soft)",3))+
          line("M107 116Q133 105 147 83V116Z",blue,2,"var(--sky-soft)")+
          (i===1?"":line("M333 83Q344 111 373 116H333Z",blue,2,"var(--sky-soft)"))+
          (i===2?label(240,40,"两焊盘被焊料连通",amber):i===0?label(240,40,"两端均匀润湿",blue):"");
        return [g,["两端分别形成焊点，元件平贴在板面上。","一侧焊料先润湿，元件被拉起。比较两侧焊盘的散热和锡量。","焊料跨接原本分离的焊盘。断电检查焊点和相邻网络，排除短路。"][i]];
      }
    }
  };

  const quizzes={
    resistor:["标有 472 的贴片电阻，阻值是多少？",["472 Ω","4.7 kΩ","47 kΩ"],1,"47 × 10² Ω = 4700 Ω。"],
    "zero-ohm":["要判断一只 0 Ω 跳线能否长期通过 1 A，应优先看什么？",["只看封装","只看 0 Ω 标记","额定电流与降额"],2,"再查最大电阻，才能估算压降和发热。"],
    inductor:["保持电感两端电压和通电时间相同，电感量翻倍，电流增量怎样变？",["减半","翻倍","不变"],0,"Δi = UΔt / L，电流增量与电感量成反比。"],
    rc:["从零开始经电阻给电容充电，一个时间常数后电压达到终值的多少？",["36.8%","50%","63.2%"],2,"1 − exp(−1) ≈ 0.632。"],
    supercap:["容量和起止电压不变，恒流放电电流加倍，理想供电时间怎样变化？",["减半","不变","翻倍"],0,"Δt = CΔU / I，电流加倍，放出同样多的电荷只需一半时间。"],
    bead:["估算磁珠在直流供电支路的压降，应使用哪个参数？",["100 MHz 阻抗","直流电阻 DCR"],1,"高频阻抗用于判断噪声抑制，稳态直流压降约为 I × DCR。"],
    pn:["要让 PN 结的耗尽层变窄，应如何连接？",["P 正 N 负","P 负 N 正"],0,"正向偏置降低势垒，多数载流子更容易越过结区。"],
    diodes:["普通二极管正向导通时，常规电流流向哪里？",["从 K 到 A","从 A 到 K"],1,"阳极 A 流入、阴极 K 流出。符号中的横杠标出阴极。"],
    bjt:["本例的 NPN 已经饱和，继续增大基极电流，LED 电流还会按 β 倍增长吗？",["会","不会"],1,"进入饱和后，电源和负载支路主要决定 LED 电流。"],
    mosfet:["栅极对地 3.3 V，源极对地 2.5 V，VGS 为多少？",["0.8 V","3.3 V","5.8 V"],0,"要用栅极电位减去源极电位。"],
    crystal:["两侧各 18 pF，等效杂散 2 pF，晶体的负载电容约为多少？",["9 pF","11 pF","20 pF"],1,"两只 18 pF 串联得到 9 pF，再加 2 pF。"],
    opamp:["理想电压跟随器在线性区内的电压增益是多少？",["−1","0","1"],2,"输出直接反馈至反相端，输出电压跟随同相输入电压。"],
    divider:["在下臂并联一只有限阻值的负载，分压输出会怎样变化？",["下降","上升","不变"],0,"下臂的等效阻值减小，所占电压比例随之减小。"],
    smd:["一只贴片电阻的一端翘起，优先检查哪一项？",["标称阻值","两侧焊盘受热与润湿"],1,"两端受热或润湿不同步，可能导致立碑。"]
  };
  function experiment(lab){
    const figure=document.createElement("figure");
    figure.className="instrument device-lab";
    const values=lab.controls.map(c=>c.start);
    const controls=lab.controls.map((c,i)=>c.labels?
      '<div class="device-pick" role="group" aria-label="'+c.name+'"><span>'+c.name+'</span><div>'+
      c.labels.map(s=>'<button type="button">'+s+'</button>').join("")+'</div></div>':
      '<div class="device-range"><label for="dv-'+i+'">'+c.name+'</label><output for="dv-'+i+'"></output>'+
      '<input type="range" id="dv-'+i+'" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'" value="'+c.start+'"></div>');
    figure.innerHTML='<div class="device-head"><strong>'+lab.title+'</strong><button type="button">重置</button></div>'+
      '<svg viewBox="0 0 480 190" role="img" aria-label="'+lab.title+'"></svg>'+
      '<div class="device-controls">'+controls.join("")+'</div><figcaption aria-live="polite"></figcaption>';
    const fields=Array.from(figure.querySelector(".device-controls").children);
    const draw=()=>{
      const [picture,message]=lab.draw(...values);
      figure.querySelector("svg").innerHTML=picture;
      figure.querySelector("figcaption").textContent=message;
      fields.forEach((field,i)=>{
        const c=lab.controls[i];
        if(c.labels){
          field.querySelectorAll("button").forEach((button,n)=>button.setAttribute("aria-pressed",n===values[i]));
        }else{
          const slider=field.querySelector("input"), value=values[i]+c.unit;
          slider.value=values[i];
          if(lab===labs["zero-ohm"])slider.disabled=values[0]===1;
          slider.setAttribute("aria-valuetext",value);
          field.querySelector("output").textContent=value;
        }
      });
    };
    fields.forEach((field,i)=>{
      if(lab.controls[i].labels){
        field.querySelectorAll("button").forEach((button,n)=>button.onclick=()=>{values[i]=n;draw()});
      }else field.querySelector("input").oninput=e=>{values[i]=Number(e.target.value);draw()};
    });
    figure.querySelector(".device-head button").onclick=()=>{
      lab.controls.forEach((c,i)=>values[i]=c.start);
      draw();
    };
    draw();
    return figure;
  }
  function mount(note,article){
    const id=slug(note);
    article.querySelector(".device-menu select").onchange=e=>{location.hash="note-"+e.target.value};
    if(labs[id])article.querySelector(".lead").after(experiment(labs[id]));
    const [question,choices,answer,explain]=quizzes[id];
    const quiz=document.createElement("section");
    quiz.className="device-quiz";
    quiz.innerHTML='<strong>随堂一问</strong><p>'+question+'</p><div>'+
      choices.map(x=>'<button type="button" aria-pressed="false">'+x+'</button>').join("")+
      '</div><output aria-live="polite"></output>';
    const buttons=quiz.querySelectorAll("button");
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach((b,j)=>b.setAttribute("aria-pressed",i===j));
      quiz.querySelector("output").textContent=(i===answer?"答对了。":"再想一想。")+explain;
    });
    article.querySelector(".next").before(quiz);
  }
  return {order,paths,directory,navigation,mount};
})();
