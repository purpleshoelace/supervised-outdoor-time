// The camera stays fixed on the sill. Heights below refer to an 800-unit
// viewport. Game coordinates always go through the same height conversion.
function makeScene(canvas) {
  "use strict";
  const c=canvas.getContext("2d");
  const {cat,fly,star,spark}=makeActors(c);
  const {min,max,cos,sin,PI,abs}=Math, tau=2*PI;
  const clamp=v=>max(0,min(v,1)), mix=(a,b,v)=>a+(b-a)*v;
  const ease=v=>clamp(v)**2*(3-2*clamp(v));
  const ramp=(v,a,b)=>ease((v-a)/(b-a));
  const pulse=(v,a,b,d,e)=>ramp(v,a,b)*(1-ramp(v,d,e));
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let w,portrait,unit,scale;
  const floor=739;
  let left,travel,top,span;
  const X=x=>left+travel*x,Y=y=>top+span*y;
  function resize() {
    const width=canvas.clientWidth,height=canvas.clientHeight;
    const dpr=min(devicePixelRatio || 1,2,2400/max(width,height));
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
    w=800*width/height;
    portrait=w<=800;
    // Leave Epsilon's eyes uncovered on a narrow phone. The fly has the
    // sky above his head in portrait, and the left half in landscape.
    left=portrait?max(56,w*.14):w*.10;
    travel=(portrait?w*.84:w*.454)-left;
    // Make room for the score and thumb buttons on short landscape screens.
    const inset=min(181,800*62/height);
    top=portrait?137:max(155,inset+48);
    span=portrait?max(249,406-w*.2):min(635,800-inset-32)-top;
    scale=canvas.height/800;
    unit=min(1,max(.67,w/790));
    c.setTransform(scale,0,0,scale,0,0);
    c.lineCap=c.lineJoin="round";
  }
  resize();
  function arc(x,y,r,fill,line,size=3,from=0,to=tau) {
    c.beginPath();c.arc(x,y,r,from,to);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke()}
  }
  function line(d,color,size) {
    c.strokeStyle=color;c.lineWidth=size;c.stroke(d);
  }
  function text(word,x,y,size,angle=0,color="#fff5bd") {
    c.save();c.translate(x,y);c.rotate(angle);
    c.font="900 "+size+"px Story,Georgia,serif";
    c.textAlign="center";c.textBaseline="middle";
    c.lineWidth=size*.18;c.strokeStyle="#472035";c.strokeText(word,0,0);
    c.fillStyle=color;c.fillText(word,0,0);c.restore();
  }
  function shadow(x,k,alpha) {
    c.save();c.translate(x+52*k,floor-6);c.scale(286*k,31*k);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"#65202aaa");g.addColorStop(.65,"#9a363978");g.addColorStop(1,"#982a4100");
    c.globalAlpha=alpha;arc(0,0,1,g);c.restore();
  }
  function breeze(t) {
    if(reduce.matches)return;
    for(let i=0;i<24;i++){
      const x=((i*593+t*(10+i%6))%(w+140))-70;
      const y=100+((i*757)%581)+sin(t*1.24+i*10)*18;
      c.globalAlpha=.37+.28*sin(t*2+i*79);
      if(i%5)arc(x,y,2.6+i%2,"#fffede");
      else spark(x,y,7,"#fffbd2",t*.6);
    }
    c.globalAlpha=1;
  }
  function face(x,k,t) {
    return {x,y:floor-248*k,t,k,body:0,angle:0,dy:4*sin(t*3.8),
      leap:0,lift:0,roll:0,sx:1,sy:1,gx:-1,gy:0,open:1,jaw:0,
      focus:0,rest:0,gulp:0,lick:0};
  }
  function dashed(d,t) {
    c.save();c.setLineDash([10*unit,14*unit]);c.lineDashOffset=-t*23;
    line(d,"#342143ae",6*unit);line(d,"#fff9db",3.4*unit);c.restore();
  }
  function intro(t) {
    const low=portrait;
    const k=low?min(.90,w/506):min(1.4,w/1000);
    const p=face(low?w*.713:w*.79,k,t);
    p.gy=-.34+.13*sin(t*2);p.angle=.22+.035*sin(t*2.4);
    p.lift=.98-.06*sin(2.8*t);
    p.open=1-pulse(t%4.2,3.8,3.87,3.91,4.01);
    const f=low?min(1.35,w/361):min(2.06,w/731);
    const x=p.x-(low?227:235)*k+sin(t*1.6)*8*unit;
    const y=p.y-(low?130:89)*k+sin(t*2.7)*15*unit;
    const trail=new Path2D();
    if(low){
      trail.moveTo(x-135*f,y+89*f);
      trail.bezierCurveTo(x-3*f,y+122*f,x+4*f,y+63*f,x-27*f,y+57*f);
      trail.bezierCurveTo(x-62*f,y+47*f,x-40*f,y+99*f,x-9*f,y+28*f);
    }else{
      trail.moveTo(x-206*f,y+235*f);
      trail.bezierCurveTo(x+44*f,y+184*f,x-81*f,y+98*f,x-112*f,y+131*f);
      trail.bezierCurveTo(x-151*f,y+187*f,x+41*f,y+115*f,x-43*f,y+19*f);
    }
    dashed(trail,t);
    shadow(p.x,k,1);cat(p);
    fly(x,y,f,.12*sin(t*2.2),t,0,0,pulse(t%5,2.1,2.16,2.2,2.29));
    for(const [dx,dy,s] of [[-49,-49,6],[29,-34,10],[40,-11,4],[-37,36,6]])
      spark(x+dx*f,y+dy*f,f*(s+1.3*sin(t*4+s)),"#fffa97",.13);
  }
  function air(x,y,f,t) {
    if(reduce.matches || f<=0)return;
    c.save();c.globalAlpha=f;
    for(let i=0;i<7;i++){
      const a=i*2.399+t*.24,d=(i%3*12+64)*(2-f)*unit;
      const u=cos(a),v=sin(a);
      const path=new Path2D();
      path.moveTo(x+u*d,y+v*d);path.lineTo(x+u*(d+21),y+v*(d+21));
      line(path,"#fffdda",6*unit);
    }
    c.restore();
  }
  function confetti(t,x,y) {
    if(t<0||t>2.6||reduce.matches)return;
    c.save();c.globalAlpha=1-ramp(t,1.4,2.5);
    for(let i=0;i<68;i++){
      const a=i*5.8, v=(256+127*sin(i*73));
      const u=x+v*t*cos(a)*1.6, b=y-(240+sin(a)*v)*t+282*t*t;
      c.save();c.translate(u,b);c.rotate(i+4*t);
      c.fillStyle=["#ffd023","#ff496a","#fff7b1","#48ecdf","#9667f9"][i%5];
      c.fillRect(-6,-4,13,8);c.restore();
    }
    c.restore();
  }
  // Reading Epsilon is the entire warning. Moving eyes track the fly.
  // Hip feints vary between hunts. Only the sudden dilation freezes the aim.
  function stalk(g,t) {
    const a=g.age,tracking=g.phase==="track",locked=g.phase==="lock";
    const missed=g.phase==="miss", ending=!tracking&&!locked&&!missed;
    const settle=missed?ramp(a,.34,.73):0;
    const watch=tracking?g.y:mix(g.target,g.y,settle);
    const where=tracking?g.x:mix(g.targetX,g.x,settle);
    const k=portrait?min(1.02,w/679):min(1.31,w/1104);
    const p=face(w*(portrait?.554:.665),k,t);
    const expand=tracking?0:locked?ramp(a,0,.09):1-settle;
    const until=tracking?g.duration-a:locked?-a:-1;
    const twitch=g.wiggle?pulse(until,0,.12,.50,.62):0;
    p.hip=twitch*sin(until*30);
    p.crouch=.24+.56*twitch+.72*expand;
    p.lift=.045*abs(p.hip);
    p.open=.84+.32*expand-.12*twitch;
    p.pupil=.04+.96*expand;
    p.focus=.54+.26*twitch-.51*expand;
    p.ears=-.18*expand+.08*p.hip;
    p.angle=(portrait?.32:.16)+(.5-watch)*(portrait?.33:.61);
    p.gx=portrait?-1.14+2.34*where:-1.16+.66*where;
    p.gy=portrait?-1.07+.42*watch:-.98+1.75*watch;
    p.dy=(watch-.5)*(portrait?25:69)+p.crouch*45+4*sin(t*4)*(1-expand);
    p.sx+=p.crouch*.052;
    p.sy-=p.crouch*.105;
    p.x+=k*((where-.5)*37+p.crouch*12);
    // Wind up and spring. Solve backwards from the fangs to the head.
    const leap=locked?ramp(a,g.duration-.285,g.duration):
      missed?1-ramp(a,.095,.58):ending?1:0;
    if(leap>0){
      const angle=.19+(.5-g.target)*.94+(portrait?.18:0);
      const zoom=portrait?min(1.2,max(.78,w/460)):min(1.46,w/777);
      const cx=X(g.targetX)+zoom*(82*cos(angle)+96*sin(angle));
      const cy=Y(g.target)+zoom*(82*sin(angle)-96*cos(angle));
      p.k=mix(k,zoom,leap);
      p.angle=mix(p.angle,angle,leap);
      p.body=(.64-.68*g.target)*leap;
      p.dy*=1-leap;p.sx=mix(p.sx,1,leap);p.sy=mix(p.sy,1,leap);
      p.x=mix(p.x,cx,leap);p.y=mix(p.y,cy,leap)-sin(PI*leap)*52;
      p.focus=mix(p.focus,.27,leap);p.leap=leap;
      p.crouch*=1-leap;
      p.jaw=missed?1-ramp(a,.018,.122):ramp(leap,.06,.8);
      p.open=mix(p.open,.98,leap);
      p.gx=mix(p.gx,-.59,leap);
      p.gy=mix(p.gy,.72,leap);
    }
    if(missed){
      p.open*=1-pulse(a,.021,.093,.22,.325);
      p.ears+=.55*pulse(a,.11,.28,.38,.56);
      p.dy+=19*pulse(a,.51,.58,.59,.73);
      if(g.count%3===0)p.lick=.59*pulse(a,.25,.39,.42,.53);
    }
    return p;
  }
  function play(g,t,trail) {
    const p=stalk(g,t);
    const bug={x:X(g.x),y:Y(g.y),f:unit*1.07,tilt:.25*g.v+.10*g.vx};
    if(!Flight.flying(g)){
      FlightFilm.draw({c,w,portrait,floor,unit,reduce:reduce.matches,cat,fly,star,spark,
        face,arc,text,line,shadow,air,confetti},g,t,p,bug);
      return;
    }
    const {x,y,f,tilt}=bug;
    shadow(p.x,p.k,1-p.leap*.83);
    cat(p);
    if(!reduce.matches){
      for(const tail of trail){
        const u=clamp((g.time-tail.time)/.34);
        c.globalAlpha=.94*(1-u);
        arc(X(tail.x)-unit*(14+u*47),Y(tail.y),unit*(5.5-4*u),"#fffbc3","#431b5877",1.8);
      }
      c.globalAlpha=1;
    }
    if(g.phase==="miss"){
      const u=g.age,close=g.distance<1.26;
      air(X(g.targetX),Y(g.target),1-ramp(u,.03,.29),t);
      const v=pulse(u,.015,.13,.38,.61);
      // Star flies up to the tally from the actual spot of the missed bite.
      if(v>0){
        const f=ramp(u,.11,.59);
        const ax=mix(X(g.targetX),min(w*.44,228),f);
        const ay=mix(Y(g.target),49,f)-sin(PI*f)*57;
        star(ax,ay,(close?33:23)*unit*v,f*tau-.27);
      }
    }
    fly(x,y,f,tilt,t,1-ramp(g.time-g.lastFlap,.03,.19));
  }
  function render(g,t,trail) {
    c.clearRect(0,0,w,800);
    breeze(t);
    if(!g)intro(reduce.matches?1:t);
    else play(g,t,trail);
  }
  return {render,resize,travel:()=>travel*canvas.clientHeight/800};
}
