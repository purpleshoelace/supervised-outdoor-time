// A closer, articulated view of the house cats. Head, ears, eyelids, muzzle,
// jaw, tongue and paws are posed independently in the same space as the strokes.
(() => {
  "use strict";
  const { sin, cos, PI, abs, min, max, hypot, atan2 }=Math;
  const {coord,local,ear,stroke,target,clamp,mix,smooth,pulse,config,area,region}=Groom;
  const ink="#402338", honey="#7d3726", milk="#fff4ce", plum="#392338";
  let c;
  const paths=new Map();
  function path(d) {
    if(typeof d!=="string") return d;
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  function draw(d,fill,edge,w=4) {
    d=path(d);
    if(fill) { c.fillStyle=fill; c.fill(d); }
    if(edge && w>0){ c.strokeStyle=edge; c.lineWidth=w; c.stroke(d); }
    return d;
  }
  function line(d,col,w=3){draw(d,null,col,w)}
  function oval(x,y,rx,ry,color,edge,w,a=0) {
    const d=new Path2D();
    d.ellipse(x,y,rx,ry,a,0,PI*2);
    return draw(d,color,edge,w);
  }
  function curve(x,y,...points){
    const d=new Path2D(); d.moveTo(x,y);
    while(points.length) d.bezierCurveTo(...points.splice(0,6));
    return d;
  }
  function at(x=0,y=0,a=0,k=1,j=k) { c.save(); c.translate(x,y); c.rotate(a); c.scale(k,j); }
  function end(){c.restore()}
  function shade(r,...stops) {
    stops.forEach((v,i)=>r.addColorStop(i/(stops.length-1),v)); return r;
  }
  function grad(x,y,X,Y,...stops) {return shade(c.createLinearGradient(x,y,X,Y),...stops)}
  function spot(x,y,r,...stops) {return shade(c.createRadialGradient(x,y,0,x,y,r),...stops)}
  function soft(x,y,rx,ry,color,a=0) {
    at(x,y,a,rx,ry); oval(0,0,1,1,spot(0,0,1,color,color.slice(0,7)+"00")); end();
  }
  function heart(x,y,r,col,a=0) {
    at(x,y,a,r/20);
    draw("M0 18C-38 -5 -12 -26 0 -12C14 -26 36 -4 0 18Z",col,"#fff1cc",2);
    draw("M-15 -5 Q-12 -16 -5 -10 Q-11 -10 -15 -5","#fff8e1"); end();
  }
  function spark(x,y,r,col=milk,a=0){
    at(x,y,a,r/18); draw("M0 -23Q2 -2 17 0Q2 2 0 23Q-2 2 -17 0Q-2 -2 0 -23",col); end();
  }
  // Tapered strokes rather than round lines at the ends of guard hairs.
  function tuft(x,y,a,k,col){
    at(x,y,a,k); draw("M0 0Q18 -9 37 2Q17 -2 0 8Z",col); end();
  }
  function paw(x,y,a,k,ginger,show=false) {
    at(x,y,a,k);
    const color=ginger?grad(-20,-51,20,42,"#fff4c8","#ffdc87","#ee9854"):
      grad(-32,-49,15,41,"#876057","#513542","#312137");
    const outline=ginger?honey:plum;
    draw("M-84 12C-94 -18 -68 -49 -46 -47C-13 -68 11 -51 21 -48C54 -56 90 -33 85 4C85 33 54 45 21 40C-2 53 -30 45 -39 39Q-78 42 -84 12Z",color,outline,5);
    for(const n of [-1,1]){
      at(n*29,38,n*.07,n,1);
      draw("M0 5 Q13 -8 3 -28 Q6 -9 -9 6",ginger?"#b75c39":"#2a192d");
      end();
    }
    line("M-72 -18Q-61 -36 -40 -36Q-21 -53 2 -41",ginger?"#fffacf":"#bc8873",5);
    if(show){
      for(const i of [-1,0,1]) oval(40*i,12-8*abs(i),14,17,"#bc706d",ink,3,.28*i);
      draw("M-33 -20C-34 -4 32 -4 33 -21Q27 -43 0 -35Q-29 -43 -33 -20", "#c47679",ink,3);
    }
    end();
  }
  function epsilonBody(g,e) {
    const t=g.clock, breath=sin(2.66*t)*6, x=e.x,y=e.y;
    soft(274,667,421,69,"#481633c4");
    const coat=grad(82,298,252,644,"#ffbc53","#f18a32","#ad4427");
    const d=curve(-82,653,-246,619,-108,217+breath,155,238+breath,338,238+breath,x-148,y-120,x+27,y-98,
      x+156,y+106,537,566,498,616,380,684,12,679,-82,653);
    d.closePath();
    draw(d,coat,honey,6);
    c.save(); c.clip(d);
    for(let i=0;i<5;i++) {
      at(25+62*i,225+breath,-.28+i*.06,1,1.16-i*.11);
      draw("M-33 -41 Q-45 61 19 96 Q-2 28 29 -41", "#b44524b8");
      end();
    }
    line(d,"#ffc459",17);
    draw("M-84 462Q-4 396 97 431Q-8 437 -69 510M-72 542Q-8 475 65 493Q-16 513 -45 582","#c757298a");
    for(let n=0;n<4;n++)tuft(-26+n*18,373-12*n,-.65,.86,"#ffdb7399");
    end();
    // The breast follows the chin while his elbows stay planted on the cushion.
    const bib=curve(198,591,176,485,194,393,x-145,y+35,x-13,y-45,x+68,y-61,x+122,y+23,
      x+116,y+139,598,564,499,630,419,684,252,654,198,591);
    draw(bib,grad(x-37,y+123,333,600,"#b55430","#ffbc58","#ffd994"));
    soft(x-32,y+105,221,179,"#7b2919c7",e.a);
    for(let i=0;i<3;i++) tuft(255+i*15,497-i*22,.68,.8+i*.18,"#dc7a3d");
    for(let i=0;i<3;i++) tuft(312+i*28,522+14*sin(i*4),.54-i*.62,.74,"#ffeea888");
    draw("M87 623Q95 518 221 478Q301 473 291 622Q206 689 87 623",grad(153,490,190,643,"#ef9032","#ffb848","#efa74b"));
    draw("M95 563Q148 528 202 560Q135 562 96 598M121 530Q170 494 223 531Q165 517 147 550", "#cd5826");
    line("M86 615Q92 553 109 542","#ba5027",4);
    soft(195,660,135,42,"#521f2cd6");
    paw(201,619+breath*.15,.05,1.14,true);
    soft(420,669,164,37,"#602932d1");
    if(e.wash<.01) paw(424,633,-.05,1.13,true);
  }
  function novaBody(g,h) {
    const t=g.clock, lift=h.rise, flee=h.flee, b=sin(2.42*t+.7);
    const flick=(.16+.66*h.scowl)*sin(t*4.3+sin(t))**5;
    // A brief crouch before she pushes off with the back paws.
    const x=flee*1780, y=-lift*103+sin(flee*PI*4)*sin(flee*PI)*36;
    at(x,y);
    soft(1010,664-y,553,70,"#41162fd9");
    const back=curve(662,545,761,334+b*8,919,255+b*7,1193,315+b*10,1390,367+b*8,1470,533,1370,602,
      1293,677,872,693,689,599);
    draw(back,grad(972,306,1089,669,"#ffe4ad","#edc687","#c68c61","#855041"),"#6b4041",6);
    line(curve(822,388,905,311+b*8,1029,284+b*9,1180,318+b*10),"#fff2bd",9);
    for(let i=0;i<6;i++) tuft(1126+20*i,353+sin(i*2)*14,.5,.72,"#ffdf9d");
    const tail=curve(1364,492,1390,668,1176,657,1089,619,
      1033,595,1111+flick*54,542,1118+flick*90,516+flick*61);
    line(tail,ink,81); line(tail,grad(1080,503,1103,661,"#352439","#694445","#3f2b39"),72);
    line(curve(1281,596,1158,651,1042,588,1108+flick*84,508+flick*67),"#ac766067",7);
    const foot=sin(flee*PI*5)*sin(PI*flee);
    for (const s of [-1,1]) {
      if (lift>.01) {
        const vx=1080+s*94+foot*71*s;
        line(curve(1187,513,1155,607,vx,608,vx+16,718), "#85534a",86);
        paw(vx+28,738-.5*foot*57*s,.14*s,.9,false);
      }
      const u=782+166*s+foot*93*s;
      line(curve(879,485,u+26,544,u,560,u,620+lift*102),"#b48965",118);
      if(s===1 || (!lift && h.paw<.1)) paw(u,643+lift*103+foot*27*s,.13*s,1.17,false);
    }
    end();
    at(h.x,h.y,h.a);
    const neck=grad(216,-120,232,88,"#ffedbe","#f6d195","#ce9363");
    draw("M81 -99Q222 -174 315 -103Q369 -46 313 43Q234 136 85 91",neck);
    for(const [u,v,k] of [[242,-102,.81],[253,-91,.62],[280,-82,.53],[265,-13,.93],[254,1,.58],[291,4,.38]]) tuft(u,v,.43,k,"#be805355");
    soft(53,49,238,178,"#51212ac2");
    end();
  }
  function catEar(s,x,y,a,E) {
    at(x,y,a,s,1);
    const border=E?"#76332a":"#372538";
    draw("M-78 0Q-59 -71 22 -147Q41 -165 53 -135Q86 -54 63 32L-32 48Z",
      grad(3,-144,35,16,...(E?["#f78d38","#ffb24a","#c55224"]:["#3a2639","#684342","#472e3b"])),border,6);
    draw("M-49 -13Q-14 -81 27 -123Q46 -129 44 -31Q34 -5 27 12Z",
      grad(13,-122,11,13,E?"#cd5742":"#884752","#eb8878",E?"#ffbf77":"#c48369"),E?"#c25739":"#492333",4);
    draw("M-47 9Q-38 -24 -4 -49L-7 -35Q9 -50 30 -57L15 -36L38 -39Q10 -15 24 12Z",E?"#ffe59a":"#d39977");
    draw("M-46 -29Q-12 -102 32 -144Q-6 -123 -46 -29",E?"#ffe394":"#a97464");
    line("M51 -118 Q68 -76 61 -26",E?"#e06a25":"#765250",4);
    end();
  }
  function eye(s,x,y,open,gaze,angry,E,scale=1) {
    at(x,y,0,s*scale,1);
    const lid=E?"#462438":"#251627", top=-5-38*open, bot=13+27*open;
    const outer=-6-11*angry, inner=1+13*angry;
    const topLid=curve(-45,inner,-31,top+27*(1-open)+19*angry,21,top+26*(1-open),45,outer);
    const d=new Path2D(topLid);
    d.bezierCurveTo(35,bot+4,-23,bot+11,-45,inner);
    if(open>.15) {
      c.save(); c.clip(d);
      oval(0,0,67,62,grad(0,-33,0,38,...(E?["#366543","#9ac54b","#fff78e"]:["#2557b2","#54cff9","#a2fafa"])));
      const off=gaze*14*s;
      for(let i=0;i<23;i++){
        const a=PI*i/22;
        line(curve(30*cos(a),29*sin(a),31*cos(a),31*sin(a),34*cos(a),34*sin(a),39*cos(a),40*sin(a)),"#fffdd348",2);
      }
      oval(off,-5,23+open*6,36,"#23172b");
      soft(0,-32,77,41,"#271a3acf");
      oval(off-11*s,-14,10,10,"#fffdf3");
      oval(off+9*s,-3,4,4,"#fff5dd");
      oval(23*s,18,7,3,"#ffffff88",null,0,-.45*s);
      end();
      line(d,lid,5);
    }
    line(topLid,lid,open>.1?8:10);
    draw(curve(28,outer+4,40,outer+1,49,outer-2,58,outer-11,56,outer+1,47,outer+5,38,outer+7),lid);
    if(!E) {
      const arch=curve(-31,-34-18*open+14*angry,-3,-48-11*open,15,-48-18*open,38,-43-11*open-9*angry);
      line(arch,angry>.35?"#321a30":"#a878649e",6+5*angry);
      line(curve(-30,25+17*open,-9,36+18*open,11,35+21*open,32,22+17*open),"#edb78a55",4);
    }
    end();
  }
  function nose(x,y,E,k,a) {
    at(x,y,a,k);
    draw("M-27 -8C-23 -21 21 -21 27 -8Q26 3 6 16Q0 20 -7 16Q-26 3 -27 -8Z",
      grad(-2,-18,3,15,...(E?["#ffb5a0","#f2786d","#a13c4e"]:["#70404c","#402635","#1d1528"])),E?"#72303a":"#21142a",4);
    oval(-7,-10,10,3,E?"#ffe4b8":"#dda88b",null,0,-.12);
    for(const s of [-1,1]) oval(16*s,2,4,2.8,E?"#852f44":"#201326",null,0,-.4*s);
    end();
  }
  function whiskers(s,x,y,t,scale,a,ginger) {
    at(x,y,a,s*scale,scale);
    for(let i=0;i<3;i++) {
      const v=sin(t*3+i+s)*5;
      const d=curve(-2,10*i,33,-25+16*i,124,-46+39*i,215-i*15,-27+55*i+v,
        121,-42+39*i,35,-20+16*i,-2,10*i+4);
      draw(d,ginger?"#fff6cc":"#ffedcaaa","#693b3b40",1.2);
      for(let j=0;j<2;j++) oval(-10-j*13+i*6,2+10*i,3,2.5,ginger?"#bf623d":"#512d38");
    }
    end();
  }
  function nova(g) {
    const h=g.head,t=g.clock;
    at(h.x,h.y,h.a);
    for(const s of [-1,1]) {
      const e=ear(h,s); catEar(s,e.x,e.y,e.a,false);
    }
    const face=draw("M-205 -29C-184 -142 -101 -178 -16 -177Q-4 -189 21 -181L15 -175C100 -173 190 -126 205 -26L221 1L212 2L228 29L216 29Q213 111 97 153Q4 199 -110 152Q-207 105 -216 41L-230 42L-215 18L-226 14Q-205 -2 -205 -29Z",
      grad(-44,-183,43,180,"#ffebb8","#e0b078","#a16b50","#613d41"),ink,6);
    c.save(); c.clip(face);
    const mask=spot(-32,-21,228,"#855849","#58353b","#462b39","#895344");
    draw("M-225 26Q-210 -49 -146 -84L-162 -86Q-101 -121 -33 -77L0 -91L-7 -79Q69 -123 117 -98L112 -107Q192 -81 216 10L229 112L13 235L-250 94Z",mask);
    for(const s of [-1,1]) {
      at(0,0,0,s,1);
      draw("M17 -132 Q69 -162 111 -118Q72 -136 17 -122M101 -99Q138 -104 156 -70Q129 -89 101 -99","#98573555");
      draw("M149 92Q192 86 220 36Q212 119 130 133L149 111L130 114Z","#9d655344");
      soft(137,46,64,28,h.scowl>.6?"#fc6c72a3":"#fa907679");
      for(let i=0;i<3;i++) tuft(128+14*i,55-i*4,-1,.35,"#e6a080a8");
      end();
    }
    line("M-190 -63Q-149 -153 -49 -165","#fff4bd",7);
    soft(0,103,170,85,"#2d162abd");
    end();
    // Brush marks disappear as each patch is smoothed.
    for(let i=0;i<5;i++) {
      const [,,u,v]=config.areas[i], amount=1-g.cover[i];
      at(u,v,i===3?-.14:.13);
      c.globalAlpha=.62*amount;
      const col=i===0||i===1?"#965134a6":"#d39a7b";
      for(let j=-1;j<=1;j++) tuft(-24+17*j,-8+7*abs(j),-.42+sin(j*2.8)*.9,.58,col);
      end();
      const fade=clamp(1-(t-g.glow[i])/1.18);
      if(fade) {
        at(u,v); c.globalAlpha=fade; soft(0,0,99,74,"#fff492c9");
        spark(-31,-18,22,"#fffed1"); spark(24,11,16); end();
      }
    }
    at(h.turn,0);
    for(const s of [-1,1]) eye(s,92*s,0,h.open,h.gaze,h.scowl,false,1-s*h.turn*.0026);
    const jaw=max(h.hiss,h.recoil*.72);
    at(0,70);
    oval(0,36+jaw*10,54,28+5*jaw,grad(0,20,10,72,"#60383e","#a56a58"));
    if(jaw>.03){
      at(0,20,0,.78+.22*jaw,jaw);
      draw("M-57 -16C-39 54 -22 53 1 57Q45 55 57 -17Z","#2b1128",ink,4);
      oval(0,35,26,13,"#f37f81");
      for(const s of [-1,1]) { at(0,0,0,s,1); draw("M26 3L31 30Q42 23 45 -2",milk); end(); }
      end();
    }
    for(const s of [-1,1]) {
      at(0,-jaw*6,0,s,1);
      oval(43,0,58,38,spot(36,-19,72,"#bc8368","#96604f","#653f41"));
      line(curve(0,-11,5,27-24*h.scowl,34,42-31*h.scowl,58,20+4*h.scowl),"#2a1728",6);
      end();
      whiskers(s,73*s,-14,t,.83,.06*s*h.scowl,false);
    }
    line("M0 -27L0 -8","#261629",6);
    nose(0,-28-6*jaw,false,1,0);
    end(); end(); end();
  }
  function warningPaw(h) {
    if(h.paw>=.1 || h.rise) {
      const x=h.x-166-92*h.swat-42*h.paw,
        y=h.y+161-175*h.paw-h.swat*86+135*h.rise;
      const arm=curve(h.x-152,h.y+134,x+135*h.paw,y+150*h.paw,x+52*h.paw,y+93*h.paw,x,y);
      line(arm,ink,111); line(arm,grad(x,y,x+80,y+103,"#422735","#815448"),102);
      paw(x,y,(PI-.48)*h.paw+h.swat,1.17-.2*h.paw+.19*h.swat,false,h.paw>.61);
      if(h.swat>.42)for(let i=0;i<3;i++)
        line(curve(x+66,y-9+i*23,x+85,y-20+i*23,x+190,y-95+i*13,x+209,y-125+i*13),"#fff4c7",6);
    }
  }

  // Solve backwards from the point of contact to his mouth, then to his neck.
  function epsilonPose(g) {
    const h=g.head, t=g.clock, intro=g.mode==="intro", f=g.age/g.duration;
    const win=g.result==="won"?g.end:0, lose=g.result==="lost"?g.end:0;
    const u=intro?(t*.63+.39)%1:win?(win-.07)/1.22:f;
    const lick=intro||win||g.action==="lick", bite=g.action==="bite";
    const extend=lick?pulse(u,.13,.38,.71,.94):0;
    const drag=smooth((u-config.dragStart)/(config.dragEnd-config.dragStart))-.5;
    const jaw=bite?sin(f*PI*config.bites)**2:0;
    const inspect=g.action==="inspect"?sin(PI*f)**1.2:0;
    const warning=g.action==="warn"?smooth(f*3):0, scrunch=bite?1:warning;
    let aim=g.aim;
    if(intro) aim=coord(h,-76,-137);
    if(win) {
      const crown=target(h,0), k=smooth(win/.39);
      aim={x:mix(g.finalAim.x,crown.x,k), y:mix(g.finalAim.y,crown.y,k)};
    }
    const tip=g.tip || stroke(aim,h,drag);
    const forward=bite?pulse(f,0,.083,.91,1):0;
    const pull=inspect*57+warning*13+g.enthusiasm*19;
    const lower=smooth((aim.y-320)/232);
    const reach=smooth((aim.x-698)/305);
    let a=.14+lower*.41+reach*.21-.2*inspect+sin(t*2.83)*.021;
    const approach=extend*(.9+.16*drag);
    const length=mix(104+pull-21*approach,12-6*jaw,forward);
    const alpha=a+.34;
    let mx=aim.x-length*cos(alpha)-approach*9*drag;
    let my=aim.y-length*sin(alpha)-approach*12*drag+sin(t*3.4)*4;
    const k=1.025-reach*.09;
    let x=mx-(161*cos(a)-73*sin(a))*k, y=my-(161*sin(a)+73*cos(a))*k;
    const settle=smooth((win-1.12)/1.45), retreat=smooth(lose/.26), wash=smooth((lose-3.43)/.6);
    x=mix(x,394,settle);
    y=mix(y,475,settle);
    a=mix(a,.08,settle);
    const lickPaw=wash*pulse(((lose-3.9)/.61+8)%1,0,.29,.55,.91);
    const flinch=pulse(lose,1.1,1.26,1.32,1.57);
    const refuse=pulse(t-g.reaction,.06,.24,.49,.88)*(g.result?0:1);
    x=mix(x,418,retreat)-45*flinch-54*refuse+wash*(33+lickPaw*11);
    y=mix(y,313,retreat)-34*flinch-33*refuse+wash*(69+12*lickPaw);
    a=mix(a,-.08,retreat)-flinch*.2-refuse*.14+wash*(.43+.08*lickPaw);
    let open=clamp(.91-.97*extend-.81*scrunch-.21*g.enthusiasm+inspect+.14*refuse);
    if(bite) open=.02;
    if(g.reaction>-1 && !g.result) {
      const v=t-g.reaction;
      open*=1-pulse(v,.27,.34,.39,.48)-pulse(v,.56,.63,.67,.74);
    }
    if(win) open*=1-smooth((win-.82)/.73);
    if(lose) open=(1-flinch)*(1-pulse(lose,2.57,2.65,2.72,2.83)-pulse(lose,2.98,3.08,3.14,3.26))*(1-wash*.83);
    return {x,y,a,k,open,tip,extend,bite,jaw,scrunch,inspect,wash,lickPaw,lose,refuse};
  }
  function tongue(e) {
    const {tip,extend,bite,jaw,lose,wash,lickPaw}=e;
    let p=local(e,tip);
    const f=lose?(1-wash)*.33+lickPaw:extend;
    if(f<.01 && !bite)return;
    at(161,73);
    if(bite){
      at(0,0,0,1,.79+jaw*.23);
      for(let i=-1;i<=1;i++){
        at(i*10,-5-i*2,.14);
        draw("M-6 -6L-5 11Q0 16 5 10L6 -6",milk,"#94494b",1.8); end();
      }
      line(curve(-12,20-jaw*13,0,29-jaw*13,8,22-jaw*13,18,12-jaw*13),"#fff4dd",6);
      end();
    }else{
      const x=lose?36*f:(p.x/e.k-161)*f;
      const y=lose?62*f:(p.y/e.k-73)*f;
      const len=hypot(x,y), curveY=min(21,len*.39);
      at(0,0,atan2(y,x),1,smooth(f*4));
      const d=curve(-10,-12,len*.46,-22+curveY,len*.72,-16,len-9,-15,
        len+15,-12,len+10,15,len-7,18,len*.47,22+curveY,len*.37,26+curveY,-10,12);
      draw(d,grad(0,0,len,3,"#ad3859","#ef5878","#ff90a8"),"#8d3049",3.6);
      line(curve(2,1,len*.45,11+curveY*.48,len*.61,2,len-9,2),"#c94361",2.8);
      oval(len-6,-7,7,3,"#ffd0c2",null,0,-.23); end();
    }
    end();
  }
  function epsilon(g,e) {
    const t=g.clock;
    at(e.x,e.y,e.a,e.k);
    soft(0,61,223,156,"#4613268c");
    const twitch=.12*max(0,cos(t*2.86))**26;
    catEar(1,97,-83,-.21+e.scrunch*.29,true);
    draw("M-177 -42Q-137 -158 -4 -152L-21 -166Q13 -165 39 -149Q141 -138 172 -35Q207 -4 183 59Q195 100 141 124Q59 172 -35 146Q-85 137 -148 110L-135 106L-187 80L-173 74L-203 46L-191 44Q-203 -3 -177 -42Z",
      spot(-13,-112,276,"#ffe387","#ffb43f","#f6852c","#da5422"),honey,6);
    draw("M-103 -121Q-59 -149 -2 -146L-10 -159L57 -143Q0 -143 -103 -121","#fff5a9");
    draw("M-190 -7Q-161 -15 -94 21Q-149 13 -186 29M-176 49Q-126 36 -70 63Q-125 55 -157 78M-123 92Q-96 74 -52 88Q-78 90 -94 106",
      "#c85322");
    draw("M-18 -148Q28 -134 54 -68Q15 -100 -37 -144M34 -147Q72 -139 94 -57Q49 -103 13 -142M79 -132Q107 -119 122 -72Q99 -86 65 -135",
      "#bf491d");
    catEar(-1,-105,-73,-.23+twitch+.44*e.scrunch,true);
    draw("M-175 -21Q-144 -77 -98 -79L-112 -89Q-69 -83 -45 -59L-62 -61Q-37 -42 -38 -27Q-100 -23 -175 -21",
      grad(-130,-88,-132,-49,"#ffd76a","#ffb034"));
    const lower=curve(-94,99,-20,119,4,67,53,60,97,46,131,25,167,34,
      192,53,188,85,173,98,105,172,-13,158,-94,99);
    draw(lower,grad(0,55,13,152,"#fff6bd","#ffdf96","#ffb058"));
    for(const s of [-1,1]){
      const x=s===-1?29:150, sc=s===-1?1:.54;
      soft(x,24,63*sc,32,"#ea552562");
      eye(s,x,s===-1?-7:-16,e.open,e.inspect?-.28:.77,0,true,sc);
      for(let i=0;i<2;i++)tuft(x-24+i*17,-62-4*i-e.inspect*9,-.13,.46,"#fff0a9");
    }
    for(let i=0;i<3;i++) tuft(-36+14*i,50-i*4,-1,.42,"#fc8d4b");
    const lift=e.scrunch*(6+2*sin(t*31));
    if(lift>0){
      c.save(); c.globalAlpha=e.scrunch;
      line("M102 3Q120 -5 129 1M102 -7Q112 -16 124 -12","#a13c21",3); end();
    }
    at(0,0,-.13);
    oval(136,101+e.jaw*5,36,19,"#ffebb1",honey,4);
    end();
    oval(155,70,27,(e.lose?10:3)+e.extend*15+e.jaw*12,"#732438",ink,3,-.42);
    tongue(e);
    at(0,-lift);
    oval(163,34,34,28,grad(153,13,164,59,"#fff4c8","#ffde90"),"#993d25",3);
    draw("M51 62Q46 23 107 17L149 25Q156 53 139 66Q100 95 51 62",spot(95,26,66,"#fffbe0","#ffe9a4","#ffc677"));
    line("M143 39Q150 75 110 76",honey,5);
    nose(147,25,true,.96,-.14);
    whiskers(-1,95,43,t,1.08,-.18+e.jaw*.085,true);
    whiskers(1,178,30,t,.35,-.38,true);
    end(); end();
    if(e.wash>.01){
      const mouth=coord(e,(161+36)*e.k,(73+62)*e.k);
      const x=mix(424,mouth.x,e.wash),y=mix(633,mouth.y+32,e.wash);
      const limb=curve(366,592,395,606,x-94,y+18,x,y);
      line(limb,honey,114); line(limb,grad(x-14,y-48,x+6,y+53,"#ffbe56","#f48139"),106);
      paw(x,y,-.25*e.wash,1.1,true);
    }
  }
  function guide(g,unit,debug) {
    const t=g.clock,h=g.head, nib=g.action==="warn"||g.action==="bite", aim=g.action==="bite"?g.lock:g.aim;
    const p=local(h,aim), part=region(h,p,nib);
    const color=config.patience[part][+nib]<0?"#ff4051":part==="miss"?"#ffdaa4":"#adffdf";
    if(debug) {
      at(h.x,h.y,h.a);
      for(let x=-320;x<344;x+=6)for(let y=-254;y<170;y+=6) {
        const part=region(h,{x,y},nib),v=config.patience[part][+nib];
        if(part!=="miss"){
          c.fillStyle=v<0?"#ff305da0":v>0?"#14fc9477":"#52dcff87";
          c.fillRect(x-3,y-3,5,5);
        }
      }
      end();
      for(const [i,r] of config.areas.entries()){
        const q=target(h,i); c.fillStyle="white";c.font="bold 16px sans-serif"; c.fillText(r[4],q.x-15,q.y);
      }
      const A=stroke(aim,h,-.5),B=stroke(aim,h,.5);
      c.strokeStyle="#60b1ff";c.lineWidth=6;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();
      if(g.tip) oval(g.tip.x,g.tip.y,nib?4:9,nib?4:9,"#fff");
      if(g.trail.length) for(const v of g.trail)oval(v.x,v.y,2,2,"yellow");
    }
    const k=clamp(1/unit,.9,1.66),r=23+(nib?6:0);
    at(aim.x,aim.y,t*.6,k);
    c.setLineDash([r*.97,r*.601]);
    oval(0,0,r,r,null,"#371b3598",6);
    oval(0,0,r,r,null,color,3.6);
    c.setLineDash([]);
    if(nib && g.action==="warn") {
      c.beginPath(); c.arc(0,0,r+8,-PI/2-t*.6,2*PI*(1-g.age/g.duration)-PI/2-t*.6);
      c.lineWidth=5;c.strokeStyle="#ffbd3b";c.stroke();
    }
    if(!g.tip) oval(0,0,3.6,3.6,color,ink,1.5);
    end();
    const i=area(part,p);
    if(!nib && i>=0 && g.cover[i]>0) {
      c.beginPath(); c.arc(aim.x,aim.y,(r+6)*k,-PI*.5,2*PI*g.cover[i]-PI*.5);
      c.lineWidth=3*k;c.strokeStyle="#ffd655";c.stroke();
    }
    if(g.action==="warn" && !["crown","neck"].includes(part)){
      const q=target(h,0); const b=34+10*sin(t*17);
      oval(q.x,q.y,b,b,null,"#fff6af",4);
      spark(q.x,q.y,12,"#ffda58");
    }
    if(g.cue>.01) {
      at(h.x+h.a*70+g.look*251,h.y-131,0,g.look*1.42,1.42);
      c.globalAlpha=g.cue;
      line("M0 -10L12 0L0 10M13 -10L25 0L13 10",ink,9);
      line("M0 -10L12 0L0 10M13 -10L25 0L13 10","#ffee82",5);
      end();
    }
  }
  function render(ctx,g,unit,debug=false) {
    c=ctx; c.lineJoin=c.lineCap="round";
    const t=g.clock, e=epsilonPose(g);
    epsilonBody(g,e); novaBody(g,g.head); nova(g);
    if(g.tip) {
      const {x,y}=g.tip;
      soft(x-7,y,37,18,"#56182dbd",.53);
      for(const i of [-1,1]) tuft(x+15*i,y-5*i,.66*i,.37,"#fff2c692");
    }
    epsilon(g,e);
    warningPaw(g.head);
    if(g.mode==="intro") {
      for(const i of [0,1,2]) heart(688+i*62+12*sin(t*1.9+i),108-33*sin(2*i)+8*cos(2.4*t+i),[20,34,16][i],"#ff547c",.27*sin(i*2+t));
    }
    if(e.inspect>.4){
      at(e.x+180,e.y-120,.2,e.inspect);
      c.fillStyle=milk;c.strokeStyle=ink;c.lineWidth=9;c.font="900 78px Story,serif";
      c.strokeText("?",0,0);c.fillText("?",0,0);end();
    }
    const age=g.clock-g.reaction;
    if((age<.66 && !g.result) || g.head.hiss>.1) {
      const s=g.head.hiss || pulse(age,0,.07,.42,.66);
      at(g.head.x+230,g.head.y-117,.18,s);
      for (let i=-1;i<=1;i++) {
        at(0,0,i*.57); draw("M0 0L42 -9L48 7Z","#ffdc52",ink,3);end();
      }
      end();
    }
    for(const p of g.particles) {
      const f=p.life/p.duration;
      at(p.x+sin(f*4)*12,p.y,.25*sin(6*f),pulse(f,0,.19,.73,1));
      if(p.type==="heart")heart(0,0,p.size,"#ff547e");
      else spark(0,0,p.size,"#fff694",f*1.45);
      end();
    }
    if(g.mode==="play")guide(g,unit,debug);
  }
  window.paintCats=render;
})();
