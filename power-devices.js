// Each entry drives its own tile, illustrated detail and searchable note.
// Section numbers follow 电力电子技术 (第 6 版), chapter 2.
const powerDevices=(()=>{
  "use strict";
  const devices=[
    {
      id:"power-diode",name:"电力二极管",code:"PD",english:"Power Diode",
      section:"2.2",kind:"不可控",caption:"整流与续流",type:"二极管",
      carriers:["PN 结 · 双极型","肖特基 · 单极型"],
      lead:"电力二极管没有控制端，通断由外电路决定，电路图中常用 VD 标记。普通 PN 结二极管由电子和空穴共同导电，肖特基二极管主要靠多数载流子导电。",
      cases:[
        ["axial","轴向直插","两端各伸出一根引线。常见轴向整流管用色环标出阴极 K。"],
        ["twoLead","TO-220AC","两根引脚，背面带散热片。金属背板与哪一极相连要查具体型号。"]
      ],
      pins:[
        ["A","阳极","正向导通时，常规电流由阳极 A 流入。"],
        ["K","阴极","符号中横线所在的一端是 K。正向电流从这里流出。"]
      ],
      symbolTip:"看横线认阴极。正向导通时，电流从 A 流向 K。",
      notes:[
        ["为什么电感旁边要接续流管？","开关断开的一瞬间，电感电流要沿原方向继续流动。电感两端电压随之改变，让续流二极管正向导通，电流就有了闭合的路径。整流电路也利用这种单向导电性，把交流电变成方向固定的脉动电流。"],
        ["关断时的反向恢复","普通 PN 结整流管由正向导通转为反向阻断时，要先清除存储的载流子。电流过零后会短暂反向，直到器件恢复阻断能力。开关频率较高时要关注反向恢复时间 t<sub>rr</sub> 和反向恢复电荷 Q<sub>rr</sub>。"],
        ["怎样读额定值？","正向平均电流 I<sub>F(AV)</sub> 有规定的波形和散热条件。反向重复峰值电压 U<sub>RRM</sub> 关系到反向耐压。工频整流常用普通整流管，高频续流还要比较快恢复管和肖特基二极管的压降、恢复特性与反向漏电流。"]
      ]
    },
    {
      id:"scr",name:"晶闸管",code:"SCR",english:"Silicon Controlled Rectifier",
      section:"2.3",kind:"半控型",caption:"触发、擎住与关断",type:"普通晶闸管",
      drive:"电流驱动",control:"脉冲触发",carriers:["双极型"],
      lead:"普通晶闸管也叫可控硅，属于晶闸管（Thyristor）家族。门极能触发开通，导通后撤掉门极信号仍可维持电流。",
      cases:[
        ["to220","TO-220","三引脚塑封，金属安装片上有固定孔。常见于小功率可控整流和交流调压。"],
        ["disc","平板式","也叫压接式或圆饼式。两个大端面传导主电流，侧面引出门极和辅助阴极线。"]
      ],
      pins:[
        ["A","阳极","正向阻断时 A 的电位高于 K，此时还要有触发条件才能正常开通。"],
        ["K","阴极","主电流经 K 流出，门极触发电流也经阴极返回。"],
        ["G","门极","当 A 相对 K 正偏时，向 G 注入足够的正向电流可触发开通。"]
      ],
      symbolTip:"从阴极侧引出门极 G。普通晶闸管靠外电路使主电流降下来关断。",
      notes:[
        ["为什么一个脉冲就能开通？","晶闸管由 PNPN 四层半导体构成。阳极正偏时，门极的正向电流启动内部正反馈。主电流上升到足以维持导通的数值后，就能撤去触发信号。"],
        ["擎住电流和维持电流怎么分？","刚触发时，撤掉门极信号后仍能保持导通所需的最小主电流叫擎住电流 I<sub>L</sub>。已充分导通后，维持导通所需的最小主电流叫维持电流 I<sub>H</sub>。通常 I<sub>L</sub> 大于 I<sub>H</sub>。"],
        ["交流整流时如何关断？","使阳极电流降到维持电流以下，并留出足够的恢复时间，再施加正向电压。对单相半波可控整流的纯电阻负载，电流随电压过零而自然关断。带电感时，电源电压过零后电流还可能持续。"]
      ]
    },
    {
      id:"gtr",name:"电力晶体管",code:"GTR",english:"Giant Transistor",
      section:"2.4.2",kind:"全控型",caption:"基极驱动与饱和",type:"NPN 型",
      drive:"电流驱动",control:"电平控制",carriers:["双极型"],
      lead:"电力晶体管是耐压和电流容量较高的双极结型晶体管（Power BJT），用基极电流控制主电流。这里以 NPN 型为例。",
      cases:[
        ["metal","TO-3","椭圆形金属底板上有两个安装孔。常见 TO-3 功率管有两根绝缘引脚，金属外壳兼作集电极。"],
        ["to247","TO-247","三引脚塑封，宽背板便于散热。相同封装也可用于 MOSFET 和 IGBT，要结合型号判断。"]
      ],
      pins:[
        ["C","集电极","NPN 管作正向开关时，主电流由 C 进入。"],
        ["E","发射极","发射极箭头朝外，表示图中是 NPN 型。发射极电流等于集电极与基极电流之和。"],
        ["B","基极","基极与内部基区直接相连。维持导通需要持续提供基极电流。"]
      ],
      symbolTip:"基极 B 直接连到基区，发射极 E 上的箭头向外。",
      notes:[
        ["为什么要给足基极电流？","在放大区，集电极电流 I<sub>C</sub> 约为 βI<sub>B</sub>。作开关时希望管子进入饱和区，让集电极与发射极之间的压降低下来。进入饱和区后，负载和电源决定了主电流。"],
        ["用强迫电流增益估算驱动","若负载电流为 2 A，示例中取强迫电流增益 I<sub>C</sub>/I<sub>B</sub> = 10，基极就需要 0.2 A。驱动电路既要能持续提供电流，也要能在关断时迅速抽走基区存储的电荷。"],
        ["为什么不能只看最大电流？","开关过渡时，管压降和集电极电流可能同时较大。局部电流集中会引起二次击穿，需要在相应脉宽、温度和偏置条件下核对安全工作区（SOA）。"]
      ]
    },
    {
      id:"gto",name:"门极可关断晶闸管",code:"GTO",english:"Gate Turn-Off Thyristor",
      section:"2.4.1",kind:"全控型",caption:"反向门极电流关断",type:"可关断晶闸管",
      drive:"电流驱动",control:"脉冲触发",carriers:["双极型"],
      lead:"和普通晶闸管一样，GTO 用正向门极电流触发开通。它还能靠足够大的反向门极电流关断。",
      cases:[
        ["gtoDisc","平板式","大功率 GTO 常见压接式封装。两面是主电极，绝缘外环侧面引出门极和辅助阴极连接。"],
        ["gtoSide","侧面结构","从侧面看，绝缘外环隔开上下主电极。侧面的门极与辅助阴极引线组成驱动回路。"]
      ],
      pins:[
        ["A","阳极","阳极电流越大，关断时所需的反向门极电流通常也越大。"],
        ["K","阴极","主电流由 K 流出。辅助阴极连接为门极驱动提供就近的回流路径。"],
        ["G","门极","开通时电流流入 G，关断时驱动器从 G 抽出电流。"]
      ],
      symbolTip:"门极支路上的两个相反箭头表示可以通过门极控制开通和关断。",
      notes:[
        ["同为四层结构，为什么它能关断？","GTO 的阴极分成许多小单元，门极与阴极紧密交错。驱动器施加反向门极电流，把载流子抽走，破坏内部维持导通的正反馈，阳极电流随之下降。"],
        ["关断电流有多大？","关断增益 β<sub>off</sub> 是可关断阳极电流与反向门极电流峰值绝对值之比。若按 β<sub>off</sub> = 4 估算，关断 400 A 阳极电流就要约 100 A 的反向门极电流峰值。"],
        ["为什么驱动回路要短？","关断时门极电流变化很快，杂散电感会阻碍反向电流建立。传统大功率 GTO 变流器常采用低电感驱动连接和关断缓冲电路，以限制器件两端的电压上升率。"]
      ]
    },
    {
      id:"power-mosfet",name:"电力 MOSFET",code:"Power MOSFET",english:"Power Metal-Oxide-Semiconductor Field-Effect Transistor",
      section:"2.4.3",kind:"全控型",caption:"栅源电压与导通电阻",type:"N 沟道增强型",
      drive:"电压驱动",control:"电平控制",carriers:["单极型"],
      lead:"电力场效应晶体管通过栅源电压控制导电沟道。多数载流子参与导电，开关速度快，常用于高频 DC-DC 变换器。",
      cases:[
        ["to247","TO-247","宽体直插封装，背面有大面积散热面。这里示意三引脚型，也有单独引出驱动源极的四引脚型。"],
        ["to220","TO-220","常见的直插功率封装，金属片通常与漏极相连。绝缘型封装的背面结构有所不同。"],
        ["d2pak","D²PAK","贴片功率封装，也称 TO-263。大面积金属焊盘用于导电和散热，常见型号的中间引脚被截短。"]
      ],
      pins:[
        ["D","漏极","正向工作时，常规电流由漏极 D 经沟道流向源极 S。"],
        ["S","源极","以 S 为基准看栅极电压。图中体二极管的阳极接 S，阴极接 D。"],
        ["G","栅极","绝缘栅通过电场控制沟道。开关瞬间要对栅极电容充放电。"]
      ],
      symbolTip:"栅极与沟道之间留有间隙。右侧画出了从 S 向 D 导通的体二极管。",
      notes:[
        ["超过阈值就充分导通了吗？","栅源电压 U<sub>GS</sub> 到达阈值时，沟道刚开始导电。要估算负载电流下的压降，应查看数据手册给出导通电阻 R<sub>DS(on)</sub> 时的栅压、电流和结温条件。"],
        ["怎样估算导通损耗？","用整个周期内漏极电流的有效值计算，P<sub>on</sub> ≈ I<sub>D(rms)</sub>² R<sub>DS(on)</sub>。若有效值为 10 A，实际工作温度下的导通电阻为 12 mΩ，导通损耗约为 1.2 W。"],
        ["关断后电流还能从哪里走？","常见硅功率 MOSFET 内部带有体二极管。在半桥死区内，电感电流可能经它续流。提高开关频率时，除导通损耗外，还要看栅极电荷 Q<sub>g</sub>、体二极管反向恢复和开关损耗。"]
      ]
    },
    {
      id:"igbt",name:"绝缘栅双极晶体管",code:"IGBT",english:"Insulated Gate Bipolar Transistor",
      section:"2.4.4",kind:"全控型",caption:"电导调制与关断拖尾",type:"N 沟道型",
      drive:"电压驱动",control:"电平控制",carriers:["复合型"],
      lead:"IGBT 用绝缘栅控制开关，导通时有两种载流子参与导电。常见于电机驱动和中大功率逆变器。",
      cases:[
        ["module","半桥模块","一个壳体内可集成上、下两只 IGBT 和反并联二极管。主端子连接直流母线与桥臂中点，小端子接驱动回路。"],
        ["to247","TO-247","单管也可用三引脚直插封装。是否在封装中配有反并联二极管，要查看内部等效电路。"]
      ],
      pins:[
        ["C","集电极","正向导通时，主电流从 C 流入。导通压降通常用集射极饱和电压表示。"],
        ["E","发射极","主电流从 E 流出。驱动器以发射极为电压参考点。"],
        ["G","栅极","栅射电压 UGE 控制开关。栅极与内部导电部分之间有绝缘层。"]
      ],
      symbolTip:"看绝缘栅 G 和集射极 C、E。图中只画单只 IGBT，模块里的续流二极管另画。",
      notes:[
        ["为什么适合较高电压的场合？","栅射电压使沟道形成后，少数载流子注入漂移区，载流子浓度上升，电阻下降。这种电导调制效应有助于降低高耐压器件的通态压降。"],
        ["关断时为什么有电流拖尾？","降低栅射电压会先关断沟道，漂移区中存储的载流子还需要时间复合或被抽走。此时集射极电压已上升，剩余电流形成拖尾，增加关断损耗。"],
        ["看哪两个参数？","比较导通性能时，关注相同电流、栅压和温度下的 U<sub>CE(sat)</sub>。比较开关损耗时，查看相同测试条件下的开通能量 E<sub>on</sub> 和关断能量 E<sub>off</sub>。每周期各开关一次时，P<sub>sw</sub> ≈ f<sub>s</sub> (E<sub>on</sub> + E<sub>off</sub>)。"]
      ]
    }
  ];

  // Package silhouettes are identification aids. Pin assignments depend on the part number.
  const purple="var(--accent)",cyan="var(--sky)",lilac="var(--soft)",ice="var(--sky-soft)",face="var(--panel)";
  const path=(d,fill="none",stroke=purple,w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const oval=(cx,cy,rx,ry,fill=face,stroke=purple,w=2)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const box=(x,y,w,h,r,fill=lilac,stroke=purple)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const group=(transform,svg)=>`<g transform="${transform}">${svg}</g>`;
  const pins=xs=>xs.map(x=>path(`M${x-3} 55v14h1.5v24h3V69H${x+3}V55Z`,ice,cyan,1.7)).join("");
  const tabbed=two=>group("rotate(14 80 50)",
    pins(two?[65,95]:[65,80,95])+box(55,6,50,37,3,ice,cyan)+oval(80,17,5.8,5.8,face,cyan)+
    path("M55 28h50l2 5v29H53V33Z",lilac)+path("M54 34h52M61 41h23m-23 6h14","none",purple,1.7)+
    oval(96,54,2,2,cyan,cyan,1));
  function disc(gto){
    const rx=gto?49:42;
    const ring=(y,h,r,fill,c)=>path(`M${70-r} ${y}v${h}a${r} 13 0 0 0 ${2*r} 0v-${h}Z`,fill,c)+oval(70,y,r,13,fill,c);
    return ring(66,9,rx-13,ice,cyan)+ring(48,16,rx,lilac,purple)+
      ring(32,16,rx,lilac,purple)+ring(24,9,rx-13,ice,cyan)+
      oval(70,24,rx-21,8,face,cyan,1.5)+
      path(`M${66+rx} 48Q142 39 151 23M${66+rx} 56Q132 55 150 69`,"none",cyan,gto?3.6:2.5)+
      box(62+rx,42,9,18,2,ice,cyan)+path("M149 25l5-7m-6 49 7 6","none",purple,3);
  }
  const shapes={
    axial:()=>group("rotate(-18 80 50)",
      path("M7 50H153","none",cyan,3.5)+box(39,32,82,36,8)+
      box(98,32,10,36,1,cyan,cyan)+path("M49 40h38m-38 6h14","none",purple,1.7)+
      path("M44 35q-6 15 0 30m71-30q5 15 0 30","none",purple,1.4)),
    twoLead:()=>tabbed(true),
    to220:()=>tabbed(false),
    to247:()=>group("rotate(-12 80 50)",pins([60,80,100])+
      path("M53 6h54l4 5v13q-6 3 0 6v34H49V30q6-3 0-6V11Z",lilac)+
      oval(80,18,7,7,face,cyan)+path("M50 34h60m-50 9h31m-31 6h18","none",purple,1.8)+
      path("M53 11h12m29 0h12","none",cyan,1.7)+oval(100,54,2,2,cyan,cyan,1)),
    metal:()=>group("rotate(-13 80 50)",
      path("M67 56v28m26-28v28","none",cyan,4)+
      path("M23 42Q10 50 23 59L56 72Q80 82 104 72L137 59Q150 50 137 42Z",ice,cyan)+
      path("M23 41L54 28Q80 17 106 28L137 41Q150 48 137 55L106 68Q80 79 54 68L23 55Q10 48 23 41Z",ice,cyan)+
      oval(31,48,6,3.4,face,cyan)+oval(129,48,6,3.4,face,cyan)+
      path("M44 32v17a36 14 0 0 0 72 0V32Z",lilac)+oval(80,32,36,14,lilac)+oval(80,31,30,10,face,purple,1.5)+
      path("M53 43v10m6-8v11","none",purple,1.5)),
    disc:()=>disc(false),
    gtoDisc:()=>disc(true),
    gtoSide:()=>box(39,17,66,66,2,ice,cyan)+box(28,26,88,48,4)+
      box(23,27,98,9,3)+box(23,45,98,10,3)+box(23,64,98,9,3)+
      path("M120 39q18 0 28-18M120 61q18 0 28 18","none",cyan,3.6)+
      box(111,35,11,30,3,ice,cyan)+path("M148 21l4-6m-4 64 4 6","none",purple,3),
    d2pak:()=>group("rotate(-12 80 50)",box(47,11,66,45,3,ice,cyan)+
      [52,98].map(x=>path(`M${x} 57v15l-4 6v10h10v-7l4-6V57Z`,ice,cyan)).join("")+
      box(75,59,10,12,1,ice,cyan)+path("M40 23h80v36l-6 6H46l-6-6Z",lilac)+
      path("M40 55h80M49 32h35m-35 6h22","none",purple,1.8)+oval(109,46,3,3,cyan,cyan,1)),
    module:()=>group("rotate(-8 80 50)",
      box(10,54,140,25,4,ice,cyan)+oval(19,66,4,4,face,cyan)+oval(141,66,4,4,face,cyan)+
      box(28,26,104,47,5)+path("M28 54h104M37 62h36m-36 5h16","none",purple,1.7)+
      [39,73,107].map(x=>box(x,16,14,28,2,ice,cyan)+oval(x+7,24,3.5,3.5,face,cyan,1.5)).join("")+
      path("M33 73v13m7-13v13m80-13v13m7-13v13","none",cyan,2.8)+
      path("M33 36v11h92V36","none",purple,1.4))
  };
  function packageImage(item,index=0,thumbnail=false){
    const [key,title]=item.cases[index];
    const alt=thumbnail?'aria-hidden="true"':`role="img" aria-label="${item.name} · ${title}外形示意"`;
    return `<svg viewBox="0 0 160 100" ${alt} stroke-linecap="round" stroke-linejoin="round">${shapes[key]()}</svg>`;
  }

  // Coordinates describe the electrical symbol, never the physical pin order.
  const ink="var(--ink)";
  function symbol(item,selected=""){
    const isGto=item.id==="gto";
    const wire=(d,w=3,c=ink)=>path(d,"none",c,w);
    const fill=(d,c=ink)=>path(d,c,c,1);
    function terminal(code,x,y,dx,dy,d){
      const on=code===selected, c=on?cyan:purple;
      return (on?oval(x,y,10,10,ice,"none",0):"")+wire(d,3,c)+oval(x,y,3.7,3.7,c,c,1)+
        `<text x="${x+dx}" y="${y+dy}" text-anchor="middle" font-size="18" font-weight="650" fill="${c}">${code}</text>`;
    }
    let s;
    if(item.id==="power-diode"||item.id==="scr"||isGto){
      s=terminal("A",110,15,19,6,"M110 15V49")+terminal("K",110,129,19,6,"M110 87V129")+
        fill("M87 48H133L110 87Z")+wire("M86 87H134",3.6);
      if(item.id!=="power-diode"){
        s+=terminal("G",41,53,-18,6,"M41 53H56L90 87");
        if(isGto){
          // Opposing gate-current arrows share the gate lead.
          const c=selected==="G"?cyan:purple;
          s+=fill("M60 57L64 70L73 61Z",c)+fill("M86 83L73 79L82 70Z",c);
        }
      }
    }else if(item.id==="power-mosfet"){
      s=terminal("D",129,15,19,6,"M129 15V47H93")+
        terminal("S",129,129,19,6,"M129 129V97H93")+
        terminal("G",50,97,-19,6,"M50 97H82V47")+
        wire("M93 39V55M93 64V80M93 89V105",4)+
        wire("M129 97V72H99")+fill("M95 72L110 65V79Z")+
        wire("M129 34H167V112H129",2.5)+fill("M153 85H181L167 61Z")+wire("M153 61H181",3)+
        [34,97,112].map(y=>oval(129,y,3,3,ink,ink,1)).join("");
    }else{
      const igbt=item.id==="igbt";
      s=terminal("C",129,15,19,6,"M129 15V34L92 59")+
        terminal("E",129,129,19,6,"M129 129V110L92 85")+
        (igbt?terminal("G",50,96,-19,6,"M50 96H81V48"):terminal("B",50,72,-19,6,"M50 72H92"))+
        wire("M92 42V102",4.6)+fill("M127 109L111 105L119 94Z");
    }
    const label=item.name+"电路符号，"+item.pins.map(([code,name])=>code+" "+name).join("，");
    return `<svg viewBox="0 0 220 144" role="img" aria-label="${label}" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
  }

  function figure(title,subtitle,graphic,labels,caption,selected){
    const buttons=labels.map((label,i)=>
      `<button type="button" aria-pressed="${selected===i}">${label}</button>`).join("");
    return `<figure>
      <div class="power-head"><strong>${title}</strong><span>${subtitle}</span></div>
      <div class="power-illustration">${graphic}</div>
      <div class="power-options" role="group" aria-label="${title}">${buttons}</div>
      <figcaption aria-live="polite">${caption}</figcaption>
    </figure>`;
  }
  // 第 2.1.3 节。按可控程度、驱动信号性质、波形和载流子类型排列。
  function classification(item,compact=false){
    const tags=[
      ["可控程度",item.kind,"power-kind"],
      ["驱动方式",item.drive],
      ["控制方式",item.control],
      ...item.carriers.map(label=>["载流子类型",compact && item.carriers.length>1?`<em>${label}</em>`:label,"power-carrier"])
    ];
    return '<span class="power-tags">'+tags.filter(([,label])=>label).map(([title,label,cls])=>
      `<b${cls?' class="'+cls+'"':""} title="${title}">${label}</b>`).join(" ")+'</span>';
  }
  function lesson(item){
    const pack=figure("常见封装","外形示意",packageImage(item),item.cases.map(x=>x[1]),item.cases[0][2],0);
    const schematic=figure("电路符号",item.type,symbol(item),item.pins.map(([k,name])=>k+" "+name),item.symbolTip,-1);
    return `<div class="power-name"><h1>${item.name}</h1><span>${item.code}</span></div>
      <div class="power-english" lang="en">${item.english}</div>
      ${classification(item)}
      <p class="power-summary">${item.lead}</p>
      <div class="power-pair">${pack}${schematic}</div>
      <p class="power-tip">点选封装查看外形，点选端子查看作用。实物引脚顺序请以具体型号的数据手册为准。</p>
      ${item.notes.map(([title,body])=>`<h2>${title}</h2><p>${body}</p>`).join("")}
      <p class="power-book">对照阅读　刘进军、王兆安主编《电力电子技术》第 6 版，第 2.1.3 节和第 ${item.section} 节。</p>`;
  }
  const modules=devices.map(item=>({
    id:item.id,title:item.name+(item.id==="power-mosfet"?"":" · "+item.code),
    lead:item.lead,body:lesson(item)
  }));
  function directory(article,topic){
    const tile=item=>`<div class="device-tile"><a class="device-card" href="#note-${item.id}">
      <span class="device-code">${item.code.replace("Power ","")}</span>
      <span class="power-visual">${packageImage(item,0,true)}${classification(item,true)}</span>
      <strong>${item.name}</strong><span>${item.caption}</span>
    </a></div>`;
    article.innerHTML=`<a class="back" href="#notes">返回全部主题</a>
      <div class="device-index power-index"><h1>${topic.group}</h1>
        <div class="device-grid">${devices.map(tile).join("")}</div>
      </div>`;
  }
  function bindFigure(figure,render,toggle=false){
    const buttons=figure.querySelectorAll("button");
    buttons.forEach((button,i)=>button.onclick=()=>{
      const active=toggle&&button.getAttribute("aria-pressed")==="true"?-1:i;
      const [graphic,text]=render(active);
      buttons.forEach((b,n)=>b.setAttribute("aria-pressed",String(n===active)));
      figure.querySelector(".power-illustration").innerHTML=graphic;
      figure.querySelector("figcaption").textContent=text;
    });
  }
  function read(article,note){
    const i=devices.findIndex(item=>"note-"+item.id===note.id);
    const item=devices[i],next=devices[i+1];
    const options=devices.map((d,n)=>
      `<option value="${d.id}"${i===n?" selected":""}>${d.name}</option>`).join("");
    const more=next?`<a class="next" href="#note-${next.id}">下一篇 · ${next.name}</a>`:
      '<a class="next" href="#topic-power-devices">返回电力电子器件目录</a>';
    article.innerHTML=`<div class="device-menu power-menu">
      <a class="back" href="#topic-power-devices">返回电力电子器件</a>
      <label><span>切换器件</span><select aria-label="切换电力电子器件">${options}</select></label>
    </div>${note.body}${more}`;
    article.querySelector("select").onchange=e=>{location.hash="note-"+e.target.value};
    const [pack,schematic]=article.querySelectorAll(".power-pair figure");
    bindFigure(pack,n=>[packageImage(item,n),item.cases[n][2]]);
    bindFigure(schematic,n=>n<0?[symbol(item),item.symbolTip]:
      [symbol(item,item.pins[n][0]),item.pins[n][2]],true);
  }
  return {modules,directory,read};
})();
