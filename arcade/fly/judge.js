// Nova keeps her verdict under the sill until the champion has landed.
// The origin sits at the bottom of the frame, midway between cat and paddle.
const paintJudge = (() => {
  "use strict";
  const {min,max,sin,cos,PI}=Math, ink="#3b2236", dark="#251629";
  const shapes=new Map();
  function path(d) {
    if(!shapes.has(d))shapes.set(d,new Path2D(d));
    return shapes.get(d);
  }
  function ramp(t,a,b) {
    const f=max(0,min(1,(t-a)/(b-a)));
    return f*f*(3-2*f);
  }
  return function paintJudge(c,x,y,size,age) {
    if(age<=0 || size<=0)return;
    const t=age, rise=ramp(t,0,.34), lift=ramp(t,.34,.78);
    const beat=(a,b,d,e)=>ramp(t,a,b)*(1-ramp(t,d,e));
    const bounce=beat(.22,.34,.35,.47), cheer=beat(.55,.77,.8,1.1);
    function pose(u,v,a=0,s=1,h=s) {
      c.save();c.translate(u,v);c.rotate(a);c.scale(s,h);
    }
    function end(){c.restore()}
    function paint(d,fill,line,w=4) {
      if(typeof d==="string")d=path(d);
      if(fill){c.fillStyle=fill;c.fill(d)}
      if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(d)}
      return d;
    }
    function stroke(d,color,w){paint(d,null,color,w)}
    function oval(u,v,a,b,fill,line,w,angle=0) {
      const d=new Path2D();d.ellipse(u,v,a,b,angle,0,2*PI);
      return paint(d,fill,line,w);
    }
    function grad(a,b,u,v,...colors) {
      const g=c.createLinearGradient(a,b,u,v);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
    }
    function ear(s) {
      const twitch=max(0,cos(t*4+s))**18;
      pose(68*s,-53,s*(.07+.11*twitch+.08*bounce),s,1);
      paint("M-43 -2Q-20 -66 22 -97Q36 -111 43 -94Q57 -62 44 19Z",
        grad(12,-97,9,1,"#422639","#835044","#543039"),ink,5);
      paint("M-29 -7Q-4 -63 26 -82Q40 -87 33 -9Z",
        grad(18,-82,12,-10,"#8e4556","#eb8b78","#ffc191"),"#432333",3);
      paint("M-23 -9L-5 -39L-6 -23Q2 -34 23 -38L14 -27L33 -27L22 -1Z","#edb283");
      paint("M-29 -25Q-7 -77 26 -96Q-4 -69 -29 -25","#f6ba7e");
      end();
    }
    function eye(s,open) {
      const near=s<0;
      pose(17+51*s,-10,0,s*(near?1:.88),1);
      // The lids close into an upward crescent when she smiles.
      const lower=31*open,top=-15-24*open;
      const lid=new Path2D();
      lid.moveTo(-31,4);lid.bezierCurveTo(-23,top,12,top-1,32,-4);
      const iris=new Path2D(lid);
      iris.bezierCurveTo(22,top+lower*2.44,-21,top+lower*2.61,-31,4);
      if(open>.07){
        paint(iris,grad(0,-27,0,24,"#153995","#269eee","#78e5ff","#beffff"),dark,4);
        c.save();c.clip(iris);
        const gaze=s*(8+sin(2*t));
        for(let i=1;i<=9;i++){
          const a=i*PI/10;
          oval(gaze+25*cos(a),-4+26*sin(a),1.1,4,"#fffde480",null,0,a-PI/2);
        }
        oval(gaze,-6,18.5,23.5,"#211830");
        oval(gaze-s*6,-15,6.3,6.6,"#fffff9");
        oval(gaze+s*6,-5,2.8,2.8,"#fff");
        oval(gaze-2,10,8,3.5,"#625c9e99",null,0,.28*s);
        oval(-10,16,6,2.1,"#ffffffb3",null,0,.35);
        end();
      }
      stroke(lid,dark,5.5);
      paint("M23 -11Q33 -4 39 -14Q39 -3 30 0Z",dark);
      pose(0,5*(1-open));
      paint("M-20 -39Q9 -59 25 -34Q6 -48 -20 -39","#da9b74");
      end();end();
    }
    function face() {
      const blink=1-beat(.37,.44,.47,.56)-beat(1.57,1.67,1.75,1.87)-
        (t>3?max(0,cos(2*(t-4.6)))**90:0);
      pose(-69,-129-9*bounce-6*cheer+sin(t*3)*2,-.1-.045*cheer+.021*sin(2.4*t));
      ear(-1);ear(1);
      const fur=paint("M-113 -10Q-111 -93 -14 -100L-3 -108L1 -101L17 -105L14 -98Q92 -94 111 -27L122 -15L115 -14L126 0L119 1Q118 72 39 89Q-56 111 -108 54L-125 53L-116 41L-128 38L-118 21L-127 17Z",
        grad(-33,-97,20,91,"#fff2c3","#f9d18b","#d7965c","#845046"),ink,5);
      c.save();c.clip(fur);
      paint("M-109 -32Q-88 -91 -15 -95Q-78 -85 -109 -32M27 -89Q86 -85 103 -35Q72 -77 27 -89","#fffad5");
      paint("M-130 47Q-93 -23 -64 -50L-76 -53Q-27 -71 9 -47L22 -56L20 -49Q66 -80 96 -56L89 -55Q123 -39 132 19L109 86L12 119L-80 92Z",
        grad(-12,-54,7,93,"#845042","#573341","#402539","#6d4448"));
      paint("M-109 43Q-88 63 -60 67L-68 60Q-10 95 65 77Q-2 115 -109 43","#ad695f66");
      for(const s of [-1,1]){
        pose(12+s*77,20,.12*s);
        oval(0,0,19,8,"#e3717885");
        stroke("M-8 -1L-10 3M1 -2L-1 3M10 -2L8 2","#ffac89b8",2);
        end();
      }
      end();
      eye(-1,blink);eye(1,blink);
      pose(23,18);
      pose(0,13,0,1,.72+.28*lift+.1*cheer);
      const jaw=paint("M-21 -1Q0 -8 22 -3C19 35 -17 36 -21 -1Z","#42142e",dark,3.6);
      c.save();c.clip(jaw);oval(0,25,16,13,grad(0,12,0,27,"#ff9a90","#e74366"));end();end();
      for(const s of [-1,1]){
        pose(0,0,0,s*(s>0?.87:1),1);
        oval(19,2,26,15,grad(12,-12,8,16,"#b78063","#885558","#673e45"));
        stroke("M0 -1Q5 25 32 12",dark,3.9);
        for(let i=0;i<3;i++)oval(26+(i%2)*7,-4+6*i,1.7,1.5,"#492a39");
        pose(37,0,0,s>0?.72:.96,1);
        paint("M0 -1Q37 -15 76 -9Q33 -13 0 1M0 4Q48 3 81 18Q43 6 0 6M-2 10Q29 13 62 35Q30 17 -2 12",
          "#fff3c9","#5f304963",.9);
        end();end();
      }
      stroke("M0 -10V0",dark,4);
      paint("M-13 -12C-13 -19 13 -19 13 -12Q12 -7 2 -2Q-3 0 -13 -12Z",
        grad(0,-17,0,-2,"#ca7975","#723843","#28182d"),dark,3);
      oval(-4,-13,4,1.5,"#f9c4a0");
      end();end();
    }
    function paw() {
      paint("M-38 3C-38 -18 -23 -27 -10 -24Q2 -31 16 -24C39 -23 46 11 30 18Q19 25 10 21Q-4 29 -18 22Q-37 22 -38 3Z",
        grad(-6,-25,5,25,"#9c6351","#673e44","#372238"),ink,4.5);
      stroke("M-15 20Q-23 10 -14 2M12 20Q5 8 13 1","#351c31",3.6);
      paint("M-32 -1Q-29 -20 -13 -20Q-25 -15 -32 -1M-5 -21Q2 -26 11 -20Z","#f2b276");
    }
    function score() {
      // A little follow-through on the wrist after the score comes up.
      const u=77+2*sin(3*t)-21*(1-lift),v=-97+339*(1-lift)-9*cheer+2*cos(3*t);
      const arm=new Path2D();arm.moveTo(-23,30);
      arm.bezierCurveTo(24,10,55,v+49,u,v);
      stroke(arm,ink,61);stroke(arm,grad(u,v,20,11,"#5c3440","#d49a62","#ffda99"),52);
      pose(u,v,.205+.023*sin(t*4)-.075*cheer+.15*(1-lift));
      paint("M-12 37L-13 -96L13 -96L12 37Q2 48 -12 37Z",
        grad(-12,0,12,0,"#b46d3c","#ffc96a","#b46332"),ink,4.5);
      stroke("M-6 -76L-5 -17M6 -42L5 -23","#9e502c",2);
      pose(0,-153);
      oval(0,5,79,79,"#a45130",ink,5);
      oval(0,0,79,79,grad(0,-74,7,77,"#ffde86","#db8d42","#ffa54d"),ink,4.3);
      stroke("M-71 -17Q-58 -66 -12 -72M-62 38Q-58 47 -47 55","#fff5bf",4);
      stroke("M68 -32Q76 -4 71 12M-24 70Q15 82 52 52","#ae5031",2.6);
      oval(0,0,66,66,grad(-3,-60,7,62,"#fffdee","#fff2bf","#ffdd8b"),"#903d2d",3);
      // Custom numerals keep their weight on small canvases before fonts load.
      pose(-1,5);
      const ten="M-42 -9L-25 -22V27M-40 27H-10M45 2C45 -33 7 -33 7 2C7 39 45 39 45 2Z";
      pose(0,3);stroke(ten,"#ce803a",19);end();
      stroke(ten,ink,19);stroke(ten,grad(0,-23,0,27,"#ff745b","#eb344b","#b91849"),11);
      end();
      pose(0,-53,.08*sin(4*t),1+.1*cheer);
      paint("M-4 -15Q0 -23 4 -15L8 -8L17 -6Q23 -5 17 1L12 6L13 14Q14 21 7 17L0 13L-9 18Q-15 20 -13 12L-12 5L-18 -1Q-22 -6 -14 -7L-7 -8Z",
        grad(0,-16,0,17,"#ffffa2","#ffdf27","#ff9822"),"#873727",3.2);
      stroke("M-11 -3L-5 -4L-1 -11","#fffee4",3);end();end();
      pose(-4,0,.59,.94);paw();end();end();
    }
    pose(x,y+size*(1-rise)*358,0,size);
    c.lineCap=c.lineJoin="round";
    paint("M-161 12Q-161 -84 -68 -87Q20 -78 25 16Z",
      grad(-5,-67,2,7,"#714140","#edb576","#ffebb3"),ink,5);
    face();
    pose(-139,-7+.9*sin(4*t),-.1);paw();end();
    if(lift>0)score();
    end();
  };
})();
