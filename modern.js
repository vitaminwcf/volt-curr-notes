// Original study notes. All diagrams use local SVG primitives; no tracking or external runtime.
const modernPower=(()=>{
const refs=[
["Imperix · NPC 中点电压平衡","https://imperix.com/doc/implementation/balancing-of-npc-converters"],
["Imperix · 同步旋转坐标系锁相环","https://imperix.com/doc/implementation/synchronous-reference-frame-pll"],
["TI · 交错 PFC 与均流","https://www.ti.com/lit/an/slyt517/slyt517.pdf"],
["ADI · 开关电源与小信号模型","https://www.analog.com/en/resources/app-notes/an-140.html"],
["TI · SiC 栅极驱动","https://www.ti.com/lit/eb/slyy169/slyy169.pdf"],
["TI · LLC 谐振变换器设计","https://www.ti.com/lit/ug/sluu467/sluu467.pdf"],
["Imperix · 单相逆变器","https://imperix.com/doc/implementation/introduction-to-single-phase-inverter"],
["ADI · 同步整流","https://www.analog.com/en/resources/design-notes/synchronous-rectification-aids-lowvoltage-power-supplies.html"],
["Imperix · 矢量电流控制","https://imperix.com/doc/implementation/vector-current-control"],
["TI · 临界导通 PFC","https://www.ti.com/lit/ds/symlink/ucc28050.pdf"],
["MathWorks · 对称分量","https://www.mathworks.com/help/simscape-electrical/ref/inversesymmetricalcomponentstransform.html"],
["TI · 三电平 Buck","https://www.ti.com/lit/an/slyt807/slyt807.pdf"],
["TI · 移相全桥","https://www.ti.com/lit/ug/tidu248/tidu248.pdf"],
["Imperix · 级联 H 桥","https://imperix.com/doc/implementation/cascaded-h-bridge-converter-control"],
["TI · GaN 第三象限导通","https://www.ti.com/lit/an/snoaa36/snoaa36.pdf"],
["MathWorks · Clarke 与 Park 变换","https://www.mathworks.com/discovery/clarke-and-park-transforms.html"],
["MathWorks · 方波的傅里叶展开","https://blogs.mathworks.com/cleve/2014/02/03/surprising-svd-square-waves-and-pi/"],
["ADI · 环路频响与稳定性","https://www.analog.com/en/resources/technical-articles/understanding-power-supply-loop-stability-and-compensation-part-2.html"]
];
const book="https://aijiaocai.com/textbook/details?textbook_id=526102";
const A="var(--accent)",B="var(--sky)",C="var(--ink)",M="var(--muted)",G="var(--line)";
const pi=Math.PI,sin=Math.sin,cos=Math.cos,rad=v=>v*pi/180,f=(x,d=2)=>Number(x.toFixed(d)).toString();
const path=(d,c=M,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
const label=(x,y,s,c=C,size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'">'+s+'</text>';
const dot=(x,y,c=C,r=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const svg=(s,h,alt)=>'<svg viewBox="0 0 440 '+h+'" role="img" aria-label="'+alt+'">'+s+'</svg>';
const box=(x,y,w,h,s,c=M)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" stroke="'+c+'" stroke-width="1.7" fill="var(--panel)"/>'+label(x+w/2,y+h/2+5,s,c);
const coil=(x,y)=>path('M'+x+' '+y+' q7 -22 14 0 q7 -22 14 0 q7 -22 14 0 q7 -22 14 0',C);
const cap=(x,y)=>path('M'+x+' '+y+'m-12 -4h24m-24 8h24',C);
const sw=(x,y,name,on)=>path('M'+x+' '+y+'l'+(on?'0':'-13')+' -21',on?B:M,3)+dot(x,y)+dot(x,y-21)+label(x+24,y-5,name,on?B:M,14);
const diode=(x,y,c=M)=>path('M'+x+' '+y+'m-9 -9v18l18 -9z m18 0v18',c);
function plot(series,names,limit=1.2,axis="一个基波周期",base=0){
 let s="",Y=y=>94-(y-base)*68/limit;
 for(let j=0;j<=8;j++)s+=path('M20 '+(26+j*17)+'H420 M'+(20+50*j)+' 26V162',G,1);
 s+=path("M20 94H420",M,1);
 series.forEach((fn,j)=>{
  const color=[A,B,C][j];let d="";
  for(let i=0;i<=400;i++)d+=(i?"L":"M")+(20+i)+" "+f(Y(fn(i/400)));
  s+=path(d,color,2.2)+label(220+(j-(series.length-1)/2)*134,17,names[j],color,14);
 });
 return svg(s+label(220,184,axis,M,13),192,names.join("、")+" 对比曲线");
}
function output(pairs){
 return '<dl>'+pairs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join("")+'</dl>'
}
function buck(two,on){
 let s=path("M25 27H98V49 M98 70V113 M98 134V166H25 M98 92H157 M213 92H401V110 M401 146V166H98 M323 92V125 M323 133V166")+sw(98,70,"Q1",on)+sw(98,134,"Q2",!on)+coil(157,92)+cap(323,129)+box(386,110,30,36,"R")+label(185,72,"L₁")+label(299,137,"C")+label(25,18,"+ Uᵢ")+label(28,156,"0")+label(381,81,"+ Uₒ")+dot(98,92)+dot(323,92)+dot(323,166);
 if(two)s+=path("M22 215H96")+box(96,198,68,34,"桥臂 2",A)+path("M164 215H198 M254 215H350V174 Q362 166 350 158 V92 M130 198V166")+coil(198,215)+label(226,195,"L₂")+label(24,205,"+ Uᵢ")+dot(350,92)+dot(130,166);
 return svg(s,two?247:182,two?"两组同步半桥经独立电感接到同一输出，交叉无点不相连":"同步降压电路，高亮为导通开关");
}
function pfc(on){
 return svg(path("M18 55H47M18 120H47 M111 55H141 M197 55H248 M266 55H405V79 M405 115V142H111V120 M225 55V88 M225 109V142 M325 55V94 M325 102V142")+box(47,35,64,106,"整流桥")+label(23,94,"~")+label(122,45,"+")+label(124,130,"−")+coil(141,55)+label(169,30,"L")+diode(257,55,on?M:B)+label(257,31,"D")+sw(225,109,"Q",on)+cap(325,98)+label(349,105,"C")+box(390,79,30,36,"R")+label(388,39,"+ Uₒ")+[225,325].map(x=>dot(x,55)+dot(x,142)).join("")+label(220,170,on?"Q 导通 · 电感储能，电容供电":"Q 关断 · 电源与电感共同供电",B),185,"桥式整流后接 Boost 功率因数校正级");
}
function level(npc,state){
 const states=npc?["1100","0110","0011"]:["1100","1010","0101","0011"];
 let s=path("M52 18H218V32 M218 53V86 M218 107V140 M218 161V194 M218 215V230H52 M218 123H385")+dot(218,123)+label(395,128,"a")+label(35,23,"P")+label(35,235,"N");
 const bits=states[state];
 for(let j=0;j<4;j++)s+=sw(218,53+54*j,"S"+(j+1),bits[j]==="1");
 if(npc)s+=path("M52 18V67 M52 75V171 M52 179V230 M52 123H138 M138 123V105 M138 87V69H218 M138 123V141 M138 159V177H218")+cap(52,71)+cap(52,175)+label(79,75,"C₁")+label(79,179,"C₂")+label(70,114,"O")+dot(52,123)+dot(138,123)+
 '<g transform="translate(138 96) rotate(-90)">'+diode(0,0)+'</g><g transform="translate(138 150) rotate(-90)">'+diode(0,0)+'</g>'+label(111,99,"D₁")+label(111,155,"D₂");
 else s+=path("M218 69H117V119 M117 127V177H218")+cap(117,123)+label(77,129,"Cf")+label(100,108,"+");
 s+=dot(218,69)+dot(218,177)+label(345,64,bits,B,20)+label(345,86,"S1 → S4",M,13)+label(346,164,(npc?["+Udc/2","0","−Udc/2"]:["Uᵢ","Uᵢ/2","Uᵢ/2","0"])[state],A,19)+label(345,186,npc?"相对 O":"相对 N",M,13);
 return svg(s,247,npc?"二极管箝位三电平桥臂":"飞跨电容三电平桥臂");
}
function tank(llc){
 let s=path("M25 50H95 M151 50H201")+coil(95,50)+label(123,26,llc?"Lᵣ":"L")+label(32,39,"uᵢ");
 if(llc)s+=path("M201 37V63 M209 37V63 M209 50H390V78 M390 118V150H25 M281 50V72 M281 128V150")+label(205,26,"Cᵣ")+box(364,78,52,40,"Rac")+dot(281,50)+dot(281,150)+'<g transform="translate(281 72) rotate(90)">'+coil(0,0)+'</g>'+label(252,104,"Lₘ");
 else s+=path("M201 50H390V78 M390 118V150H25 M281 50V96 M281 104V150")+cap(281,100)+dot(281,50)+dot(281,150)+label(254,105,"C")+box(370,78,40,40,"R")+label(385,36,"uₒ");
 return svg(s+dot(25,50)+dot(25,150),166,llc?"LLC 基波等效网络":"逆变桥输出 LC 滤波器");
}
const pages=[];
function lesson(group,id,chapter,title,intro,body,params,render,source,links){
 pages.push({group,id,chapter,title,intro,body,params,render,source,links});
}
const wave=x=>sin(2*pi*x),tri=(x,d)=>(x%=1,x<d?x/d:(1-x)/(1-d));

lesson("power-devices","widegap","3.3–3.6","SiC、GaN 与开关损耗","同样是 10 A，换成高频工作以后，损耗最大的环节可能从导通转到换流。",
["先沿电流路径比较","硅 MOSFET 与 SiC MOSFET 导通时都可以用热态导通电阻估算损耗。SiC 肖特基二极管的少数载流子存储很小，但结电容仍需充放电。增强型 GaN HEMT 没有硅 MOSFET 那样的体二极管，死区仍可反向导通并产生压降。","P导通 ≈ I²rms RDS(on)　　P开关 ≈ (Eon + Eoff) fs","看清测试条件","在实验固定单管有效电流 10 A、热态导通电阻 30 mΩ。开关能量取同一母线电压、电流、温度与栅极电阻下的一组数据。调高频率，观察两种损耗何时相等。","栅极回路也要算","驱动电源平均功耗约为 Qg ΔVg fs。开关节点的高 dv/dt 会通过栅漏电容注入电流，公共源极电感产生的电压还会改变有效栅压。比较器件时应同时查看驱动要求、换流回路和热阻。"],
[["开关频率","kHz",20,500,10,100],["每周期开关能量","µJ",5,100,5,30]],([k,e])=>{
 let p=e*k/1000,h=Math.max(3,p);
 return svg([3,p].map((v,j)=>label(48,37+46*j,j?"开关":"导通")+path("M100 "+(32+46*j)+"h"+(265*v/h),j?B:A,12)+label(400,37+j*46,f(v)+" W")).join(""),110,"单管损耗比较")+output([["两项合计",f(p+3)+" W"],["损耗相等",f(3000/e,1)+" kHz"]])
},[4,14],["power-mosfet","igbt","sync-buck"]);

lesson("dc","sync-buck","4.3","同步整流 · 续流管怎么选？","把 Buck 的续流二极管换成受控 MOSFET，低输出电压、大电流时尤其值得比较。",
["顺着电感电流看两个区间","上管 Q1 导通时，电流由输入经电感流向负载。Q1 关断后电感电流保持原方向，先经下管体二极管（图中省略）续流，再由导通的 Q2 沟道从下往上承载。两管之间需有死区，禁止同时导通。","D ≈ Uₒ/Uᵢ　　Pᴅ ≈ (1−D) VF I　　P₂ ≈ (1−D) I²R","算一个 12 V 转 3 V 的例子","取 VF = 0.5 V、热态 R = 8 mΩ，忽略电流纹波。10 A 时续流支路从 3.75 W 降至 0.60 W。拖动电流看节省多少导通损耗。","轻载为什么可能关掉同步管？","轻载时电感电流可能降为零，继续导通下管会出现反向电流。二极管模拟模式在过零时关断下管。这里没有计入驱动、开关或死区损耗，差值不能直接当作效率增量。"],
[["开关区间",["Q1 供能","Q2 续流"],1],["负载电流","A",1,30,1,10]],([s,i])=>buck(false,!s)+output([["二极管",f(.375*i,3)+" W"],["下管沟道",f(.006*i*i,3)+" W"],["减少",f(.375*i-.006*i*i,3)+" W"]]),[7,3],["buck","widegap","interleave"]);

lesson("dc","interleave","4.4","交错并联 · 纹波如何抵消？","两相 Buck 各自开关一次，输出端为什么会看到两次纹波？",
["并联在电感之后","每相都有独立桥臂和电感，第二相的 PWM 延后半个周期。图中两路输入接同一电源，交叉处无圆点表示不连接。两相电感电流之和减去负载电流，就是流入输出电容的电流。","Δiₗ = Uᵢ D(1−D)/(L fs)","把 D 调到一半","取 24 V、每相 20 µH、100 kHz，假设均流、连续导通。图中只画去掉平均值的交流分量。D = 0.5 时一相恰好上升、另一相等速下降。再把相差改为 0°，合成纹波就会加倍。","纹波小不等于均流","电感或电阻偏差、驱动延迟都会破坏抵消。平均电流偏大的那相可能先饱和，实际控制还要比较各相电流。"],
[["占空比","%",10,90,1,40],["相位差","°",0,180,1,180]],([v,a])=>{
 let d=v/100,r=12*d*(1-d),u=x=>tri(x,d)-.5,w=x=>u(x+1-a/360),z=x=>u(x)+w(x);
 let k=[0,d,a/360,(d+a/360)%1].map(z);
 return buck(true,true)+plot([u,w,z],["相 1","相 2","两相之和"],1.05,"一个开关周期 · 纵轴以单相峰峰值为单位")+output([["单相峰峰值",f(r)+" A"],["合成峰峰值",f(r*(Math.max(...k)-Math.min(...k)))+" A"]])
},[2,3],["sync-buck","boost-pfc"]);

lesson("dc","flycap","4.2","飞跨电容三电平 Buck","利用一只维持在半母线电压的电容，让开关节点多出一个电平。",
["先把四个开关分组","从上至下依次为 S1～S4。S1 与 S4 互补，S2 与 S3 互补，图中省略死区。a 点再接普通 Buck 的输出电感和电容。图中高亮的开关表示接通，1 表示导通。","uₐ ∈ {0，Uᵢ/2，Uᵢ}　　Uₒ = ⟨uₐ⟩","两个中间状态为什么都要用？","设电感电流从 a 流向负载。1010 时由正母线经 S1、Cf、S3 送出，电流进入电容正端。0101 时从负母线经 S4、Cf、S2 续流，电流流出电容正端。两者交替才能调节电荷平衡。","电平越多，代价在哪里？","平衡时可在相邻电平间切换，降低电感承受的电压阶跃。若电容偏离半母线，两种中间电平不再相同，器件电压应力也会偏离设计值。"],
[["开关组合",["1100","1010","0101","0011"],1],["飞跨电容","V",16,32,1,24]],([j,v])=>level(false,j).replace(">Uᵢ/2<",">"+(j===1?48-v:v)+" V<")+output([["母线","48 V"],["a 点",[48,48-v,v,0][j]+" V"],["Cf",["旁路","充电","放电","旁路"][j]]]),[11],["npc","buck"]);

lesson("dc","llc-tank","4.1","LLC 谐振与软开关","先找到两个特征频率，再区分谐振、零电压开通和零电流关断。",
["开关损耗从哪里来？","硬开关换流时，电压与电流有重叠。ZVS 借助换流电流在死区内给开关结电容充放电，使开通前管压接近零。ZCS 则让器件在电流接近零时切换。","fᵣ = 1/(2π√(LᵣCᵣ))　　fₘ = 1/(2π√((Lᵣ+Lₘ)Cᵣ))","看懂基波等效电路","桥输出先经过串联谐振电感 Lᵣ、电容 Cᵣ，再加到励磁电感 Lₘ 与折算交流负载 Rac 的并联支路。副边不导通时 Lₘ 也参与谐振。两个频率是特征值，实际增益峰值还受负载影响。","判别 ZVS 的边界","改变频率观察串联支路净电抗。负值只代表该支路偏容性。判断整个谐振腔还要加上并联支路，检查换流电流方向及其在死区内能否移走所需电荷。"],
[["Lᵣ","µH",10,100,1,30],["Lₘ","µH",60,500,10,150],["Cᵣ","nF",10,150,1,47],["开关频率","kHz",30,400,1,134]],([l,m,c,k])=>{
 let fr=x=>1e4*Math.sqrt(10)/(2*pi*Math.sqrt(x*c)),w=2*pi*k*1000;
 return tank(true)+output([["fᵣ",f(fr(l),1)+" kHz"],["fₘ",f(fr(l+m),1)+" kHz"],["串联电抗",f(w*l*1e-6-1e9/(w*c))+" Ω"]])
},[5],["psfb","tuning"]);
lesson("dc","psfb","4.1.5","移相全桥 · 从相位差到有效占空比","两个桥臂各保持 50% 占空比，调节它们的相对时序来控制送入变压器的电压脉宽。",
["相同电位时原边电压为零","把全桥两个中点分别记为 A、B。两上管同时导通时，A、B 都在正母线，原边虽有环流，施加电压却是零。两臂电位相反时才出现正、负母线电压。","uAB = uA − uB　　D有效 ≈ φ / 180°","从零移相拖到半周期","三条波形自上而下分轨显示，原边中线为零，正负幅值均等于母线电压。φ = 90° 时一半时间原边有电压。假设副边全波整流、连续导通、有效匝比 Ns/Np = 0.1，母线 400 V，则理想输出约 20 V。","轻载的两个限制","漏感有助于结电容换流，但电流反向需要时间，造成副边有效占空比损失。轻载时换流能量不足，尤其要检查滞后桥臂能否实现 ZVS。"],
[["移相角","°",0,180,1,90]],([a])=>{
 let u=x=>+(x%1<.5),v=x=>u(x+1-a/360);
 return plot([x=>u(x)*.52+.53,x=>v(x)*.52-.26,x=>(u(x)-v(x))*.26-.8],["A 点","B 点","原边 uAB"],1.12,"一个开关周期 · A、B 相对负母线，原边取差").replace("</svg>",path("M20 142.57H420",M,0.7)+"</svg>")+output([["有效占空比",f(a/1.8,1)+"%"],["理想输出",f(40*a/180)+" V"]])
},[12],["bridge","llc-tank"]);

lesson("ac","boost-pfc","8.1–8.4","Boost 有源功率因数校正（PFC）","整流后直接接大电容，只有在电源电压接近峰值时才容易充电。加入升压级可主动拉宽取电区间。",
["让整流桥看起来像电阻","慢速电压环根据直流母线误差给出功率需求，快速电流环使电感平均电流跟踪整流电压的绝对值。经桥还原极性后，交流电流就能接近同相正弦。","uᵣ = √2 U sin θ　　D ≈ 1 − uᵣ/Uₒ","在一个开关周期内看伏秒平衡","正半周内 Q 接通时电感电压为 uᵣ，关断时为 uᵣ − Uₒ。假定连续导通、一个周期内输入不变，令电感伏秒和为零。固定 220 V 有效值、400 V 母线，观察峰顶与过零附近的差别。","CCM、临界导通与 DCM","CCM 的电流谷值大于零。临界导通在电流刚回到零时开启下一周期，DCM 还留一段零电流区间。近过零点可能不再满足 CCM，图中占空比不能直接作为驱动指令。"],
[["区间",["接通","关断"],0],["电角度","°",1,179,1,60]],([j,a])=>{
 let u=220*Math.SQRT2*sin(rad(a));return pfc(!j)+output([["整流瞬时值",f(u,1)+" V"],["电感电压",f(u-j*400,1)+" V"],["CCM 占空比",f(100-u/4,1)+"%"]])
},[2,9],["pf-thd","boost","grid-dq"]);
lesson("ac","pf-thd","8.1、8.5","功率因数 · 同相为何仍小于 1？","让电流基波对准电压，再加一点三次谐波，观察有效值和有功功率。",
["分清相位与畸变","设电源电压是纯正弦，U = 220 V，基波电流 I₁ = 5 A。三次谐波与电压基波在完整周期内正交，不能增加平均功率，却增加导线中的有效电流。","PF = P/(UI) = cos φ₁ / √(1 + THDᵢ²)","只改变一个量","保持相移为零，把三次电流有效值调到基波的 50%。此时 THD 为 0.5，PF 约为 0.894，P 仍是 1100 W。反过来，把谐波清零，PF 就只取决于相移。","三相系统如何校正","三相 PWM 整流器用交流侧电感控制网侧电流。在电网电压定向坐标系中，直流母线电压环给出有功电流需求，无功给定可取零。若电压也有谐波，应回到平均瞬时功率与有效值定义。"],
[["基波滞后","°",0,85,1,0],["三次谐波 / 基波","%",0,100,1,50]],([a,h])=>{
 let i=5*Math.hypot(1,h/100),p=1100*cos(rad(a));
 return plot([wave,x=>wave(x-a/360)+h/100*wave(3*x)],["电压","电流"],2,"各自按基波峰值归一化")+output([["I 有效值",f(i)+" A"],["有功功率",f(p,1)+" W"],["PF",f(p/220/i,3)]])
},[2,8],["fourier-lab","boost-pfc","harmonics"]);

lesson("inverter","npc","6.3–6.4","NPC 三电平逆变器 · 箝位与中点","同一根相线可接到正端、中点或负端。切换 P、O、N，看四只开关怎样组合。",
["以直流中点 O 为参考","两只串联电容各承担半母线电压。P 态接通上面两管，N 态接通下面两管。O 态只开内侧两管，正向输出电流从 O 经 D₁、S2 流出，反向电流从 a 经 S3、D₂ 回到 O。图中省略反并联二极管，蓝色表示门极指令。","uₐO ∈ {+Udc/2，0，−Udc/2}　　uₐᵦ = uₐO − uᵦO","为何需要中点平衡？","O 态会改变两只电容的电荷分配。两端电压失衡后，正负台阶不再等高。三相空间矢量调制可在产生相同线电压的冗余状态之间分配作用时间，调节中点电流。","调制与拓扑分开理解","层叠载波法用上下两条三角载波和同一参考波比较，决定相电平。级联 H 桥则把多个独立直流单元的输出串联，N 个等压单元可产生 2N+1 个相电平。"],
[["桥臂状态",["P 正","O 零","N 负"],1],["母线电压","V",200,800,20,600]],([j,u])=>level(true,j)+output([["相对中点",(1-j)*u/2+" V"],["门极指令",["1100","0110","0011"][j]]]),[0,13],["svpwm","flycap","vsi"]);

lesson("inverter","spwm-filter","7.2–7.4","独立逆变 · SPWM 与 LC 输出滤波","怎样保留 50 Hz 基波，同时削弱高频开关分量？先看输出网络，再看反馈控制。",
["把桥输出看作电压源","上图左侧接逆变桥，右侧是电阻负载。电感限制电流变化率，电容为高频电流提供旁路。忽略寄生参数，令桥端平均电压为输入，可得二阶低通。","H(s) = 1 / [LCs² + (L/R)s + 1]","谐振频率不是截止频率的同义词","固定 R = 10 Ω。调节 L、C 比较基波与 20 kHz 分量的增益。无阻尼固有频率 f₀ = 1/(2π√LC)，在该频率的增益随负载阻尼变化，未必是 −3 dB。","负载突变时谁先响应？","独立供电希望负载电压稳定。负载突然加重时，电容先放电，电压外环提高电流给定，电感电流内环再调整桥输出。设计还需检查空载谐振和数字延迟。"],
[["滤波电感","mH",.2,5,.1,2],["滤波电容","µF",2,60,1,10]],([l,c])=>{
 let L=l/1000,H=c*1e-6,db=k=>-20*Math.log10(Math.hypot(1-(2*pi*k)**2*L*H,2*pi*k*L/10));
 return tank(false)+output([["f₀",f(1/(2*pi*Math.sqrt(L*H)),1)+" Hz"],["50 Hz",f(db(50))+" dB"],["20 kHz",f(db(2e4),1)+" dB"]])
},[6,3],["spwm","grid-dq","buck-model"]);

lesson("inverter","grid-dq","7.5–7.6、8.5","并网变流器 · 锁相与电流双环","独立供电关注端电压，接入强电网后，桥端与电网之间的电压差决定电流变化。",
["先让 d 轴跟住电网","同步旋转坐标锁相环将电网电压变换到 dq 轴，用 q 轴电压误差经 PI 校正估计角频率，再积分得到相角。锁定正序时 vq ≈ 0、vd > 0。","P = 1.5 vd id　　Q = −1.5 vd iq","约定方向再调电流","采用幅值不变变换，q 轴超前 d 轴 90°，电流由变流器流向电网为正。取相电压峰值 311 V。id 为负表示从电网吸收有功，iq 为负时输出正无功。图中圆表示电流矢量幅值上限 10 A。","解耦怎么来？","在串联 R、L 接口下，ud = vd + Rid + L·did/dt − ωLiq，uq = vq + Riq + L·diq/dt + ωLid。把电网电压和交叉项前馈，PI 可主要调节各自轴电流。越过电流圆时要重新分配指令。"],
[["id","A",-10,10,.5,6],["iq","A",-10,10,.5,-3]],([d,q])=>{
 let m=Math.hypot(d,q);
 return svg('<circle cx="220" cy="107" r="89" fill="none" stroke="'+M+'" stroke-dasharray="4 4"/>'+path("M100 107H340M220 5V210",M,1)+label(354,112,"d")+label(235,17,"q")+path("M220 107l"+8.9*d+" "+(-8.9*q),B,3)+dot(220+8.9*d,107-8.9*q,B,5),216,"dq 电流矢量与限幅圆")+output([["有功",f(.4665*d,3)+" kW"],["无功",f(-.4665*q,3)+" kvar"],[m>10?"超出上限":"指令幅值",f(m)+" A"]])
},[1,8],["clarke-park","svpwm","pf-thd"]);

lesson("methods","fourier-lab","2.1","傅里叶级数 · 方波如何拆成正弦？","把双极性方波逐项合成，观察基波、奇次谐波和跳变附近的过冲。",
["先利用对称性","取前半周 +1、后半周 −1 的周期方波。平均值为零，半波反对称消去偶次项，原点奇对称消去余弦项。对每个正弦基函数做一个周期的投影，得到奇次峰值 4/(nπ)。","u(θ) ≈ (4/π) [sin θ + sin(3θ)/3 + …]","有效值如何合成","各次正弦在整周期内正交，所以总有效值的平方等于各项有效值平方和。完整方波有效值为 1，基波有效值为 2√2/π。图中 THD 仅统计已保留的谐波，以基波有效值为分母。","为什么边缘还有尖峰？","随着项数增加，跳变点附近的振铃区域变窄，但最大相对过冲不趋于零，这就是吉布斯现象。实际用 FFT 测量时，非整周期截取还会造成频谱泄漏。"],
[["保留奇次项数","项",1,25,1,5]],([n])=>{
 let k=Array.from({length:n},(_,i)=>2*i+1),s=k.reduce((a,h)=>a+1/h**2,0);
 return plot([x=>x<.5?1:-1,x=>4/pi*k.reduce((a,h)=>a+wave(h*x)/h,0)],["原方波","部分和"],1.35)+output([["最高次数",2*n-1],["部分和 RMS",f(Math.sqrt(8*s)/pi,4)],["部分和 THD",f(100*Math.sqrt(s-1),1)+"%"]])
},[16,6],["harmonics","pf-thd","bridge"]);
lesson("methods","clarke-park","2.2–2.3","Clarke、Park 与瞬时功率","把三相正弦投影到静止 αβ 平面，再让坐标轴跟着电压矢量旋转。",
["从三相到两相","采用幅值不变约定，a 相沿 α 正轴。无零序时 a+b+c=0，只有两个独立量。令 a = cos θ，b、c 分别滞后和超前 120°，则 α = cos θ、β = sin θ。","α = (2a−b−c)/3　　β = (b−c)/√3","从静止轴到旋转轴","坐标轴转过 γ 后，d = α cos γ + β sin γ，q = −α sin γ + β cos γ。让 γ 跟随 θ，d、q 就是常数。上图实线为单位电压，紫色轴是旋转坐标，灰色轴固定。","瞬时功率与归一化","在无零序、幅值不变变换下 p = 1.5(uαiα + uβiβ)，旋转后也等于 1.5(udid + uqiq)。若改用功率不变归一化，系数随之变化，不能把两套公式混用。"],
[["电压角 θ","°",0,360,1,45],["坐标角 γ","°",0,360,1,45]],([a,b])=>{
 let x=cos(rad(a)),y=sin(rad(a)),line=(u,v,k)=>path("M220 115l"+u+" "+v,k,3);
 return svg(path("M83 115H357 M220 8V222",M,1)+label(373,120,"α")+label(203,16,"β")+'<g transform="rotate('+(-b)+' 220 115)">'+line(92,0,A)+line(0,-92,A)+'</g>'+label(220+108*cos(rad(b)),120-108*sin(rad(b)),"d",A)+label(220-108*sin(rad(b)),120-108*cos(rad(b)),"q",A)+line(x*75,-y*75,B)+dot(220+x*75,115-y*75,B,5),236,"静止、旋转坐标系与电压矢量")+output([["α / β",f(x)+" / "+f(y)],["d / q",f(cos(rad(a-b)))+" / "+f(sin(rad(a-b)))]])
},[15,8],["grid-dq","svpwm","sequence"]);
lesson("methods","sequence","2.4","对称分量 · 三相不平衡怎么拆？","只降低 a 相的幅值，观察原来平衡的三相电压中出现了多少负序和零序。",
["三个同频相量组","正序按 a、b、c 顺序，负序反向，零序三相同相。令算子 z = exp(j120°)，三相电压相量分别为 A、B、C。","U₀ = (A+B+C)/3；U₁ = (A+zB+z²C)/3；U₂ = (A+z²B+zC)/3","单相跌落的算例","令 A = k，B = z²，C = z，幅值用标幺值表示。于是 U₁ = (k+2)/3，U₂ = U₀ = (k−1)/3。上图显示幅值，负号所代表的 180° 相移不在柱长中体现。","为什么 dq 中出现二倍频？","负序相对静止坐标反向旋转，在正序同步坐标中以两倍基频反向旋转。零序电压在线电压相减时抵消。三线制无中性线回路时，零序线电流无法流通。"],
[["a 相剩余电压","%",0,100,5,70]],([v])=>{
 let p=(v/100+2)/3,n=1-p;
 return svg([p,n,n].map((u,j)=>label(40,32+j*43,["正序","负序","零序"][j])+path("M85 "+(27+j*43)+"h260",G,10)+(u?path("M85 "+(27+j*43)+"h"+260*u,[B,A,M][j],10):"")+label(392,32+j*43,f(u,3))).join(""),138,"三序电压标幺幅值")+output([["负序 / 正序",f(100*n/p,2)+"%"]])
},[10,1],["clarke-park","grid-dq"]);

lesson("dynamics","buck-model","5.1–5.3","Buck · 从开关状态到小信号模型","占空比突然增大时，电感电流先变化，电容电压随后变化。两个储能元件对应两个状态。",
["第一步 · 对一个开关周期求平均","在连续导通且纹波较小时，开通时电感电压为 Uᵢ−uₒ，续流时为 −uₒ。按 d 和 1−d 加权，得到 L·di/dt = dUᵢ−uₒ。输出节点满足 C·duₒ/dt = i−uₒ/R。","稳态　Uₒ = D Uᵢ　　I = Uₒ/R","第二步 · 在工作点附近线性化","把 d 写成 D + d̂，输入和输出也分成稳态量与扰动。忽略扰动乘积 d̂·ûᵢ，得到 L·dî/dt = Uᵢ d̂ + Dûᵢ − ûₒ。令输入扰动为零，消去电感电流即可得到控制到输出的传递函数。","Gvd(s) = Uᵢ / [LCs² + (L/R)s + 1]","第三步 · 到 PID 平台验证","这里固定输入 24 V、负载 6 Ω、占空比 0.5。点击实验区的链接，把当前系数带入 PID 仿真。被控对象的输入是占空比扰动，输出是电压扰动。该模型忽略 ESR、采样延时及限幅，只在远低于开关频率的范围内使用。"],
[["电感","µH",20,500,10,100],["电容","µF",50,1000,10,220]],([l,c])=>{
 let a=l*c*1e-12,b=l*1e-6/6;
 return buck(false,true)+output([["固有频率",f(1/(2*pi*Math.sqrt(a)))+" Hz"],["阻尼比",f(b/(2*Math.sqrt(a)),3)]])+'<p>分子 <code>24</code>　分母 <code>'+a.toExponential(4)+' '+b.toExponential(4)+' 1</code></p><a href="#pid-buck-'+l+'-'+c+'">将此模型带入 PID 仿真 →</a>'
},[3],["loop-gain","buck","spwm-filter"]);

lesson("dynamics","loop-gain","5.4–5.5","PWM 增益与闭环相位裕度","把控制电压、占空比、输出和反馈串起来，看看增加增益怎样改变交越频率。",
["先统一各环节单位","锯齿波峰峰值为 Vm，控制电压在斜坡范围内时，小信号 PWM 增益为 1/Vm。令补偿器为 Gc，功率级为 Gvd，采样系数为 H，则环路增益为 Gc Gvd H / Vm。","T(s) = K / [(1+s/ω₁)(1+s/ω₂)]","用两个实极点做实验","这里单独取一个简化环路，第一极点 100 Hz，第二极点可调。横轴为对数频率，水平线是 0 dB。找到增益等于 1 的位置 fc，再用 180° 加上该处环路相角得到相位裕度。","为什么不能只追求带宽？","增大 K 通常把交越点推向高频，此时两个极点带来的相位滞后更大。若还有纯延时 Td，在 fc 处会再损失 360°·fc·Td。本例无右半平面极点且只有一个交越点，复杂系统要检查完整频响。"],
[["直流增益 K","倍",2,100,1,20],["第二极点","Hz",300,10000,100,2000]],([k,h])=>{
 let db=x=>20*Math.log10(k/Math.hypot(1,x/100)/Math.hypot(1,x/h)),a=10,b=1e5;
 for(let j=0;j<48;j++){let t=(a+b)/2;if(db(t)>0)a=t;else b=t}
 let pm=180-(Math.atan(a/100)+Math.atan(a/h))*180/pi;
 return plot([x=>db(10**(1+4*x))],["幅值 / dB"],110,"10 Hz　　100 Hz　　1 kHz　　10 kHz　　100 kHz").replace('</svg>',dot(20+100*Math.log10(a/10),94,B,5)+label(390,88,"0 dB",M,12)+'</svg>')+output([["交越频率",f(a,1)+" Hz"],["相位裕度",f(pm,1)+"°"]])
},[17,3],["buck-model","grid-dq"]);

const short={"sync-buck":"同步整流",interleave:"交错并联",flycap:"三电平 Buck","llc-tank":"LLC 谐振",psfb:"移相全桥"};
function menu(current){
 return '<div class="mp-links"><b>高频变换</b>'+pages.filter(x=>x.group==="dc").map(x=>'<a href="#note-'+x.id+'"'+(x.id===current?' aria-current="page"':'')+'>'+short[x.id]+'</a>').join("")+'</div>';
}
function register(add){
 for(const x of pages){
  const n=add(x.group,x.id,x.title,x.intro,x.body.join(" ")+" 徐德鸿 现代电力电子学 "+x.chapter);
  n.modern=x;
 }
}
function read(host,n,topic,all){
 const x=n.modern;
 const sources=x.source.map(i=>'<a href="'+refs[i][1]+'" target="_blank" rel="noopener">'+refs[i][0]+' ↗</a>').join("");
 const copy=x.body.map((s,i)=>i===2||(i===5&&x.body.length===8)?'<div class="formula">'+s+'</div>':i===0||i===3||i===(x.body.length===8?6:5)?'<h2>'+s+'</h2>':'<p>'+s+'</p>');
 const related=x.links.map(k=>all.find(y=>y.id==="note-"+k)).filter(Boolean);
 host.innerHTML='<a class="back" href="#'+topic.id+'">← '+topic.group+'</a><div class="mp-page">'+
 (x.group==="dc"?menu(x.id):"")+'<div class="mp-eyebrow">现代电力电子学　/　§ '+x.chapter+'</div><h1>'+x.title+'</h1><p class="lead">'+x.intro+'</p>'+
 '<section class="mp-lab"><div class="mp-head"><strong>交互实验</strong><button type="button">恢复默认</button></div><div class="mp-fig"></div><div class="mp-fields"></div></section>'+
 copy.join("")+'<div class="mp-links"><b>关联笔记</b>'+related.map(r=>'<a href="#'+r.id+'">'+r.title+'</a>').join("")+'</div>'+
 '<div class="mp-refs"><b>对照阅读</b><a href="'+book+'" target="_blank" rel="noopener">徐德鸿等《现代电力电子学》 · '+x.chapter+'　目录 ↗</a>'+sources+'</div></div>'+
 '<a class="next" href="#'+topic.id+'">返回'+topic.group+' →</a>';
 const lab=host.querySelector(".mp-lab"),fields=lab.querySelector(".mp-fields"),fig=lab.querySelector(".mp-fig");
 let state;
 const controls=x.params.map(([name,u,lo,hi,step],j)=>{
  const item=document.createElement("div");
  fields.append(item);
  if(Array.isArray(u)){
   item.className="mp-tabs";item.setAttribute("role","group");item.setAttribute("aria-label",name);
   item.innerHTML=u.map(t=>'<button type="button">'+t+'</button>').join("");
   const buttons=Array.from(item.querySelectorAll("button"));
   buttons.forEach((b,k)=>b.onclick=()=>{state[j]=k;update()});
   return ()=>buttons.forEach((b,k)=>b.setAttribute("aria-pressed",String(state[j]===k)));
  }
  item.innerHTML='<label><span>'+name+'</span><output></output><input type="range" aria-label="'+name+'"></label>';
  const input=item.querySelector("input"),out=item.querySelector("output");
  input.min=lo;input.max=hi;input.step=step;
  input.oninput=()=>{state[j]=input.valueAsNumber;update()};
  return ()=>{input.value=state[j];out.textContent=state[j]+" "+u;input.setAttribute("aria-valuetext",out.textContent)};
 });
 function update(){controls.forEach(fn=>fn());fig.innerHTML=x.render(state)}
 function reset(){state=x.params.map(a=>a.at(-1));update()}
 lab.querySelector(".mp-head button").onclick=reset;reset();
}
return {register,menu,read};
})();
