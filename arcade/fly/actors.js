// Epsilon and his very small training partner. Every pose uses the same
// joints, including the open mouth used for the collision at the snap.
function makeActors(c) {
  "use strict";
  const {cos,sin,PI,max,min} = Math;
  const tau=2*PI, ink="#492336", line="#763226", cream="#fff3cf", stripe="#be4521";
  const cache=new Map();
  const path=d=>{
    if(typeof d!=="string")return d;
    if(!cache.has(d))cache.set(d,new Path2D(d));
    return cache.get(d);
  };
  function draw(d,color,border,w=4) {
    d=path(d);
    if(color){c.fillStyle=color;c.fill(d)}
    if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke(d)}
    return d;
  }
  function ell(x,y,w,h,color,border,size,angle=0) {
    const d=new Path2D();
    d.ellipse(x,y,w,h,angle,0,tau);
    return draw(d,color,border,size);
  }
  function bez(x,y,...p) {
    const d=new Path2D();d.moveTo(x,y);
    for(let i=0;i<p.length;i+=6)d.bezierCurveTo(...p.slice(i,i+6));
    return d;
  }
  function gradient(g,colors) {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  const grad=(x,y,u,v,...colors)=>gradient(c.createLinearGradient(x,y,u,v),colors);
  const glow=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
  function pose(x,y,a=0,k=1,h=k){c.save();c.translate(x,y);c.rotate(a);c.scale(k,h)}
  function end(){c.restore()}
  function clip(d){c.save();c.clip(d)}
  const stroke=(d,col,w=4)=>draw(d,null,col,w);
  function spark(x,y,k,color,a=0){
    pose(x,y,a,k);
    draw("M0 -1.4Q.2 -.12 1.1 0Q.2 .14 0 1.4Q-.21 .13 -1.1 0Q-.18 -.16 0 -1.4",color);
    end();
  }
  function star(x,y,k,a) {
    pose(x,y,a,k/20);
    draw("M-4 -19Q0 -27 4 -19L9 -10L20 -8Q27 -7 22 -1L14 7L15 18Q16 24 9 21L0 16L-11 21Q-17 23 -16 16L-14 6L-22 -2Q-27 -9 -19 -9L-8 -10Z",
      grad(0,-15,0,22,"#fff888","#ffd62f","#ff8a21"),"#8b3b20",3);
    stroke("M-14 -5L-6 -6L-2 -13","#fffce1",4);end();
  }
  function fly(x,y,k,a,t,flap=0,crown=0,blink=0,act={}) {
    const navy="#221b38";
    const {turn=1,proud=0,panic=0,perch=0}=act;
    pose(x,y,a,k*turn,k);
    // Long scarf ends flutter on separate phases of the wing beat.
    pose(-10,5,.13*sin(t*15)-.45*perch);
    draw("M0 1C-27 4 -36 -18 -59 -7L-48 0L-55 6Q-18 3 0 11Z","#e22648",navy,3);
    stroke("M-45 -5Q-38 -6 -29 -1","#ff9574",3);end();
    for(let i=0;i<2;i++) {
      pose(-7+i*5,-7,-.51+i*.76+sin(47*t+i*.29)*(.28+.15*flap)*(1-perch)-.16*perch,.92+i*.08);
      draw("M0 0C-24 -1 -53 -24 -41 -37C-28 -51 -3 -26 0 0Z",
        grad(0,0,-18,-31,"#53c8fd","#94f6ff","#f6ffff"),navy,2.9);
      stroke("M-37 -30Q-37 -40 -24 -31","#ffffff",4);
      draw("M-2 -1Q-31 -11 -37 -24L-26 -16Q-18 -9 -2 -1","#3ebce4");end();
    }
    for(let i=-1;i<=1;i++){
      pose(9*i,11,sin(10*t+i)*.32*(1-perch)-i*(.4+panic*.86));
      stroke("M0 0Q-5 8 1 12",navy,2.6);ell(2,12,3,2,navy);end();
    }
    const body=ell(-7,1,18,15,grad(0,-10,0,12,"#6664a1","#35345c","#1d1833"),navy,3,-.3);
    clip(body);
    stroke("M-19 -14Q-24 5 -12 18M-10 -14Q-17 7 -6 16","#827bc3",2.9);end();
    draw("M0 -11Q-12 -2 -5 13L2 16Q-4 0 7 -7Z","#ff4651",navy,2.6);
    ell(8,-1,16,17,"#363461",navy,3.2);
    if(!crown){
      stroke("M6 -13Q-1 -26 5 -26M11 -15Q12 -28 18 -25",navy,2.3);
      ell(5,-26,2.4,2.4,navy);ell(18,-25,2.4,2.4,navy);
    }
    for(const j of [1,0]){
      pose(6+12*j,-6-j*2,0,1-j*.2,max(.07,1-blink));
      ell(0,0,10.8,13.5,"#fffdf4",navy,2.5);
      ell(4-proud*3,0,5.7-3*panic,8.2-4*panic,navy);
      ell(5-proud*3,-3,2.4,2.7,"white");end();
    }
    if(panic>.5)ell(16,10,3,3,"#ff8895",navy,1.7);
    else stroke("M11 10Q17 13 21 8","#fffbdc",2.5);
    if(proud>0){
      pose(-7,8,proud*(2.2+.31*sin(t*14)));
      stroke("M0 0Q-7 8 -2 18",navy,3);
      ell(-2,18,4,4,cream,navy,2);end();
    }
    ell(1,8,3.4,2.2,"#f8707a");
    if(crown){
      pose(8,-19,.22,crown);
      draw("M-13 0L-22 -20L-8 -13L-2 -29L7 -14L20 -23L14 -1Q0 4 -13 0Z",
        grad(1,-24,0,0,"#ffdd25","#fff58e","#ff921e"),"#6c2835",2.6);
      for(const [u,v] of [[-22,-20],[-2,-29],[20,-23]]) ell(u,v,3,3,"#ffdc36","#7e3b29",1.8);
      ell(0,-7,3.6,4.2,"#ff3654","#b93236",1.4);
      spark(18,-24,4+sin(t*7)*2,"#fff");end();
    }
    end();
  }
  function ear(x,y,a,k) {
    pose(x,y,a,k,Math.abs(k));
    draw("M-69 8Q-22 -93 33 -131Q54 -148 65 -115Q81 -62 56 33Z",
      grad(0,-130,14,8,"#ffca52","#ff9735","#db5c29"),line,6);
    draw("M-50 12Q-19 -66 36 -110Q57 -122 54 -49Q52 6 37 23Z",
      grad(0,-112,-10,4,"#a63739","#fe7974","#ffb57b"),"#a84130",4);
    draw("M-45 11Q-26 -38 -3 -58L-8 -37Q15 -58 36 -58L18 -36L42 -39Q19 -19 30 14Z",
      grad(0,-57,0,10,"#fff3c8","#ffad44"));
    draw("M-58 6Q-23 -96 38 -130Q-13 -82 -58 6","#ffe788");
    draw("M61 -80Q68 -66 56 -29L68 -38L69 -74Z","#cc4922");end();
  }
  function eye(x,y,s,p,far) {
    pose(x,y,0,s,1);
    const shut=1-p.open;
    if(p.dizzy){
      ell(0,0,43,43,"#fffad3",ink,5);
      const d=new Path2D();
      for(let i=0;i<74;i++){
        const u=i*.223+p.t*6,r=.46*i;
        d.lineTo(r*cos(u),r*sin(u));
      }
      stroke(d,ink,6);end();return;
    }
    const brow=p.focus*12*(far?-1:1);
    if(p.open<.09){
      if(p.squeeze)stroke("M-38 -9L4 4L-38 19M-10 10Q17 24 42 -1",ink,7);
      else stroke(bez(-43,3,-23,25,15,26,43,-2),ink,8);
      stroke("M-29 22Q-11 31 10 26","#d97633",3);end();return;
    }
    const up=9-58*p.open;
    const lid=bez(-47,8+brow,-51,up*1.49+brow,33,up*1.44,47,-5-brow);
    const shape=new Path2D(lid);
    shape.bezierCurveTo(52,53-25*shut, -35,69-52*shut,-47,8+brow);
    draw(shape,"#fff7c8",ink,6);
    clip(shape);
    // A thin, mobile slit while stalking. The black of the eye fills
    // the iris on commitment. Pupil and iris both follow the gaze.
    const d=p.pupil??.57;
    const dx=(18-6*d)*p.gx+(far?1:-1)*(4+18*(p.cross||0)),dy=16*p.gy;
    const shade=grad(0,-43,0,43,"#195240","#5ec951","#ccf665","#fff59f");
    ell(dx*.55,dy*.23,47,54,shade,"#493125",2.4);
    for(let i=0;i<22;i++){
      const a=i*.283;
      const ray=new Path2D();
      ray.moveTo(dx*.55+24*cos(a),dy*.23+29*sin(a));
      ray.lineTo(dx*.55+41*cos(a),dy*.23+47*sin(a));
      stroke(ray,i%2?"#fffca556":"#4c7b464b",2.3);
    }
    const pupil=9+34*d,height=37+10*d;
    ell(dx,dy,pupil,height,grad(0,-38,0,42,"#130e26","#221933","#35204b"),"#25162c",2);
    if(d>.43){
      ell(dx+3,dy+height*.52,pupil*.52,7,"#9083ee45",null,0,-.26);
    }
    ell(dx-4-8*d,dy-10-6*d,6+6*d,6+6*d,"#fffef8");
    ell(dx+7,dy-5,2.7+2*d,2.7+2*d,"white");
    ell(20,25,9,4,"#ffffedc4",null,0,-.6);
    end();stroke(lid,ink,7.5);
    if(!far) draw("M37 -15Q52 -6 60 -19Q59 -3 44 6Z",ink);
    end();
  }
  function head(p) {
    const {t,jaw,focus,lick}=p;
    const twitch=.125*Math.pow(max(0,cos(4*t)),20)+(p.ears||0);
    ear(-114,-85,-.09-.34*focus-twitch*.56,-.89);
    ear(95,-88,.09+.35*focus+twitch,1.01);
    const fur=draw("M-160 -47C-149 -119 -89 -144 -24 -146Q-11 -161 11 -160L4 -149Q27 -157 39 -148L30 -143C105 -141 153 -83 158 -25L180 -2L168 -3Q179 15 196 22L177 27L193 43L175 45C154 105 85 135 -7 140Q-117 147 -158 80L-179 75L-169 60L-190 59L-169 40L-182 39L-163 18Q-168 -18 -160 -47Z",
      glow(-57,-90,250,"#ffcd53","#ff9a2e","#e75923"),line,6);
    clip(fur);
    draw("M-202 37Q-106 57 -48 36Q-5 62 56 42Q81 40 112 24L95 42L164 26Q133 53 117 59Q165 60 194 44L138 158L-180 160Z",
      grad(0,44,0,140,"#ffe096","#fff2ce","#ffc579"));
    draw("M-123 -148Q-124 -108 -105 -77Q-99 -116 -102 -144Z M-88 -150Q-89 -110 -68 -64Q-49 -111 -56 -162Z M-41 -152Q-40 -118 -31 -93Q-18 -136 2 -155Z",stripe);
    draw("M169 -67Q132 -61 92 -35Q113 -37 126 -31L111 -25Q158 -36 183 -29Z M181 -16Q145 -11 108 10Q140 6 181 12Z M172 33Q138 45 104 48Q126 60 149 56Z",stripe);
    draw("M177 45Q121 124 14 126Q-109 141 -176 76L-159 159L180 147Z","#d261373d");
    draw("M-154 -53Q-134 -128 -30 -140Q-118 -124 -154 -53M-2 -139Q88 -146 135 -70Q85 -128 -2 -139","#ffef97");
    draw("M-97 26Q-73 9 -67 -35Q-60 11 -39 33Z","#ffcd6b");
    ell(76,27,45,24,glow(76,27,46,"#ff736997","#ffad4900"));
    end();
    for(const [x,y,a] of [[-125,-65,-.1],[8,-74,-.23]]){
      pose(x,y,a+focus*(x<0?.44:-.35));draw("M-26 0Q-11 -19 25 -5Q-3 -7 -22 4Z","#994027");end();
    }
    eye(-119,-8,.73,p,true);eye(8,-8,1.04,p,false);
    // The chin and upper jowls separate around (-82, 96).
    const lift=17*jaw, wide=.76+.24*jaw;
    ell(-76,85+52*jaw,55,25,grad(0,93+43*jaw,0,120+43*jaw,"#ffe1a0","#ffefc4"),line,4*jaw);
    if(jaw>.08) {
      pose(-82,96,0,wide,jaw);
      const mouth=draw("M-64 -38Q-13 -71 62 -32C50 23 41 55 2 57Q-58 56 -64 -38Z",
        grad(0,-41,0,45,"#200e27","#611533","#a13b43"),ink,5);
      clip(mouth);
      ell(8,49,43,24,grad(0,28,0,58,"#ff7f8b","#da425d"));
      stroke("M6 42L9 55","#bc3150",3);
      draw("M-55 -39L-42 -3Q-36 1 -30 -39M27 -40L35 3Q41 9 54 -34",cream,ink,3);
      end();end();
    }
    for(const side of [-1,1]){
      const cheek=max(0,side*(p.chew||0));
      pose(-82,58-lift,0,side*(side<0?.81:1)*(1+cheek*.32),1+cheek*.36);
      ell(35,0,48,33,glow(38,-11,56,"#fffbee","#fff1c6","#ffdd93"));
      stroke("M0 -3C8 31 37 46 65 22",ink,5.5);
      for(let i=0;i<3;i++) ell(46+14*(i%2),-6+i*9,2.5,2.5,"#c26a43");
      end();
    }
    pose(-83,41-lift);
    stroke("M0 2L0 16",ink,6);
    draw("M-21 -6C-22 -18 22 -17 23 -6Q23 1 4 13Q0 16 -6 12Q-21 0 -21 -6Z",
      grad(0,-13,0,11,"#ff9883","#e85158","#a42a47"),"#6c2732",4);
    ell(-7,-8,7,2.7,"#ffe0b9");end();
    if(lick>0) {
      pose(-74,84-lift,p.sweep||0,1,lick);
      draw("M-20 0C-19 -27 -15 -63 6 -59C31 -55 27 -23 12 2Z",
        grad(0,-52,0,0,"#ff8c98","#d22f54"),ink,3.5);
      stroke("M1 -40L0 -11","#c23a50",3);end();
    }
    for(const side of [-1,1]){
      pose(-82+side*68,53-lift,0,side*(side<0?.6:1),1);
      for(let i=0;i<3;i++){
        const y=i*9,x=202-i*12,h=i*50-47+sin(t*4+i)*3;
        draw(bez(0,y, 44,y-12+i*5, 144,h-7, x,h, 158,h-5, 61,y-12+i*6, 0,y+3),
          "#fffceb","#63293966",1.2);
      }
      end();
    }
  }
  function paw(x,y,k,a,pads) {
    pose(x,y,a,k);
    const fur=grad(0,-53,0,37,"#fff4be","#ffdc8e","#f39346");
    if(pads) {
      ell(0,1,55,52,fur,line,5);
      for(let i=0;i<4;i++){
        const angle=(i-1.5)*.64,u=sin(angle)*44,v=-cos(angle)*51;
        ell(u,v,18,22,"#ffe69f",line,4,angle);
      }
      ell(0,0,51,48,fur);
      for(let i=0;i<4;i++) {
        const angle=(i-1.5)*.64;
        ell(sin(angle)*44,-cos(angle)*49,10,14,"#fa8078","#a13c39",2,angle);
      }
      draw("M-30 18Q-32 9 -14 -7Q1 -26 16 -6Q34 10 30 22Q25 34 11 28Q2 24 -11 28Q-27 35 -30 18Z",
        grad(0,-9,0,28,"#ffac97","#f56669"),"#a13c39",3);
      ell(-11,2,7,4,"#ffd2af",null,0,-.8);
    } else {
      draw("M-60 13C-62 -19 -36 -36 -11 -32C29 -43 59 -19 62 8Q62 31 39 31Q27 36 10 32Q-20 38 -26 31Q-55 34 -60 13Z",fur,line,5);
      stroke("M-29 27Q-34 11 -23 3M5 28Q-1 8 10 1","#b55934",4);
      draw("M-51 6Q-40 -24 -10 -23Q-35 -17 -51 6","#fffce1");
    }
    end();
  }
  function cat(p) {
    const {x,y,k,t,leap,lift,roll,rest,gulp}=p;
    pose(x,y,p.body,k,k);
    const {hip=0,crouch=0,wrap=0,swat=0}=p;
    const r=194+89*leap+30*hip-24*rest,h=128-42*leap-47*crouch-16*hip+7*rest;
    // The spine leads the hindquarters into the air. Tail and legs follow.
    const swish=sin(t*3.2)+hip;
    pose(r,h,.94*roll-.78*crouch-.24*hip+.35*leap,1-wrap*.91,1-wrap*.82);
    c.translate(-r,-h);
    const tail=bez(r+23,h,r+116,h+43,r+154,h-5,r+144,h-98,
      r+134,h-212+swish*38,r+220+swish*56,h-172,r+202+swish*59,h-103);
    stroke(tail,line,57);stroke(tail,"#fa902b",47);
    for(let i=3;i<10;i+=2){
      const u=i/10,v=1-u;
      const X=v**3*23+3*v*v*u*116+3*v*u*u*154+u**3*144,Y=3*v*v*u*43-3*v*u*u*5-u**3*98;
      ell(r+X,h+Y,24,11,stripe,null,0,PI*(i-4)/13);
    }
    ell(r+202+swish*59,h-103,23,23,"#ffd176");
    end();
    const toes=216-22*rest;
    // Feet grip the sill as the haunches rise and shift left and right.
    const heel=209+89*leap-20*rest;
    const thigh=bez(r,h+25, r+18,h+86,heel-57,toes-83,heel,toes-23-90*leap);
    stroke(thigh,line,86);stroke(thigh,"#e56b27",76);
    const rump=draw(bez(-71,78, -21,20, r-142,h-124,r,h-108, r+127,h-88,r+124,h+86,r+15,h+92,
      r-8,h+110, 41,251-116*leap,-32,203-35*leap, -72,181,-86,106,-71,78),
      grad(0,h-104,0,h+108,"#ffd04c","#ff9226","#dd5a20","#b9442a"),line,6);
    clip(rump);
    for(let i=0;i<3;i++) {
      pose(r-80+i*50,h-114,i*.25-.18);
      draw("M-23 -12Q-21 53 6 84Q9 53 24 0Z",stripe);end();
    }
    ell(15,134,143,103,grad(-26,73,3,218,"#faae4f","#ffdc8b","#fff0be"));
    pose(r,h);
    draw("M-59 -92Q15 -132 74 -49Q20 -105 -59 -92","#ffef97");
    draw("M62 -25Q100 -12 111 6L109 -28Z M47 1Q86 10 100 22L101 8Z",stripe);
    end();
    end();
    if(gulp>0&&gulp<1){
      const u=sin(PI*gulp);
      ell(-56+13*gulp,105+69*gulp,29+13*u,26,"#ffdf94",line,4);
      ell(-40+13*gulp,105+69*gulp,39+9*u,32,"#ffdf94");
      stroke(bez(-78-9*u,99+69*gulp,-84-8*u,105+69*gulp,-76-8*u,116+69*gulp,-73-7*u,118+69*gulp),"#fff7cd",5);
    }
    paw(heel+leap*63,toes-74*leap,.85,-leap*.67,roll>.45);
    const arm=(u,v,w)=>{
      const d=bez(33,99,14,139,u+39,v-10-w,u,v);
      stroke(d,line,84);stroke(d,grad(u,v-80,u,v,"#fc932c","#ffce72"),74);
    };
    const u=-110-49*lift-42*leap+16*hip,v=toes-lift*108-78*leap;
    if(!swat){
      arm(u,v,20-106*lift);paw(u,v,1.02+lift*.22,-.42*lift+.08*swish*lift,lift>.51||roll>.45);
    }
    const ax=61-87*leap+roll*31,ay=toes-38*leap-sin(t*15)*roll*21;
    arm(ax,ay,40);paw(ax,ay,1.08,-leap*.3+.3*roll,roll>.45);
    pose(-14*rest,p.dy+51*rest,p.angle-p.body,p.sx,p.sy);
    head(p);end();
    if(swat){
      const ux=u+swat*(p.pawX-u),uy=v+swat*(p.pawY-v);
      const d=bez(-54,166,-134,205,-159,91+uy*.47,ux,uy);
      stroke(d,line,77);stroke(d,grad(-47,164,ux,uy,"#ee7223","#ffb239","#ffe489"),67);
      paw(ux,uy,1.04+.1*swat,p.pawA*swat,p.pads);
    }
    if(wrap>0){
      // Wrap the tail around his toes as he settles down.
      const d=bez(r+37,h+32,r+123,h+160,139,206,119-109*wrap,211+sin(t*2)*3);
      const len=520*wrap;
      c.setLineDash([len,700]);stroke(d,line,68);stroke(d,"#fb932c",58);
      c.setLineDash([]);
      if(wrap>.78){
        c.save();c.globalAlpha=(wrap-.78)/.22;
        for(let i=1;i<=3;i++)ell(37+i*42,211+sin(t*2)*2,10,29,stripe,null,0,.16);
        ell(119-109*wrap,211+sin(t*2)*3,28,28,"#ffe68e");end();
      }
    }
    end();
  }
  return {cat,fly,star,spark};
}
