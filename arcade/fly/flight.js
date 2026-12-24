// Physics uses fractions of the available flight distances. Both axes have
// the same reach in portrait and landscape, even if you rotate mid-pounce.
const Flight = (() => {
  "use strict";
  const dt=1/120, total=8;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const inside=(x,pad)=>Math.max(pad,Math.min(1-pad,x));
  // Choose the whole hunt at takeoff. The simulation never reads the clock
  // or randomizes a bite after Epsilon has shown the player his intentions.
  function plan(seed) {
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const hunt=Array.from({length:total},(_,i)=>({
      watch:i===0?1.68:.81+random()*1.06-i*.03,wiggle:false
    }));
    // One wiggle in each pair, with a calmer opening and final stare.
    for(let i=1;i<total-1;i+=2)hunt[i+(random()<.5?1:0)].wiggle=true;
    return hunt;
  }
  function track(g) {
    const next=g.plan[g.count];
    g.phase="track";
    g.age=0;
    g.duration=next.watch;
    g.wiggle=next.wiggle;
    g.warning=[.92,.87,.83,.79,.77,.73,.70,.67][g.count];
    g.radius=.135+.005*g.count;
    g.reach=.275+.009*g.count;
    g.target=g.y;
    g.targetX=g.x;
  }
  function fresh(seed=Math.random()*4294967296) {
    const g={plan:plan(seed),x:.43,y:.54,v:0,vx:0,dir:0,dest:null,time:0,count:0,lastFlap:-10};
    track(g);
    return g;
  }
  function flying(g){return g.phase!=="won" && g.phase!=="lost"}
  function flap(g) {
    if(!flying(g)||g.time-g.lastFlap<.083)return false;
    g.lastFlap=g.time;
    g.v=-1.12;
    return true;
  }
  function steer(g,dir){
    if(!flying(g))return;
    g.dest=null;
    g.dir=Math.sign(dir);
  }
  function slide(g,x){
    if(!flying(g))return;
    g.dest=clamp(x);
    g.dir=0;
  }
  function move(g) {
    const dx=g.dest===null?g.dir:g.dest-g.x;
    const speed=1.19*Math.sign(dx);
    g.vx+=(speed-g.vx)*(dx===0?.21:.158);
    if(Math.abs(g.vx)<.001)g.vx=0;
    if(g.dest!==null&&Math.abs(dx)<=Math.max(.001,Math.abs(g.vx*dt))){
      g.x=g.dest;
      g.vx=0;
      g.dest=null;
    }else{
      g.x=clamp(g.x+g.vx*dt);
      if(g.x===0||g.x===1)g.vx=0;
    }
    g.v=Math.min(1.46,g.v+3.52*dt);
    g.y=clamp(g.y+g.v*dt);
    if(g.y===0||g.y===1)g.v=0;
  }
  function step(g) {
    g.time+=dt;
    g.age+=dt;
    if(!flying(g))return;
    move(g);
    if(g.phase==="track"){
      g.target=g.y;
      g.targetX=g.x;
    }
    if(g.age+1e-7<g.duration)return;
    g.age=0;
    if(g.phase==="miss"){
      track(g);
    }else if(g.phase==="track"){
      // The instant the pupils dilate the bite point freezes on both axes.
      g.phase="lock";
      g.duration=g.warning;
      // Allow a freshly flapped fly time to fall when the ceiling blocks it.
      if(g.v<0&&g.y<=g.radius+.015)g.duration=Math.max(.76,g.warning);
      g.target=inside(g.y,g.radius*.58);
      // Each successive jump leads a fast-moving fly a little farther.
      g.targetX=inside(g.x+Math.min(.28,.07*g.count)*g.vx,g.reach*.30);
    }else{
      const dx=(g.x-g.targetX)/g.reach, dy=(g.y-g.target)/g.radius;
      g.distance=Math.hypot(dx,dy);
      if(g.distance<=1)g.phase="lost";
      else{
        g.count++;
        g.phase=g.count===total?"won":"miss";
        g.duration=.74;
      }
    }
  }
  return {dt,total,fresh,flying,flap,steer,slide,step};
})();
if(typeof module!=="undefined")module.exports=Flight;
