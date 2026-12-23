// Rules and fixed-step movement for No, the Other One! No renderer needed.
(function(root) {
  "use strict";
  const dishes = [
    ["Whole Paws","Chicken & Giblets","Chicken · Smooth · Vegetables"],
    ["Tiki Cat","Wild Salmon","Seafood · Consommé"],
    ["Tiki Cat","Ahi Tuna & Crab","Seafood · Broth"],
    ["Reveal","Chicken & Cheese","Chicken · Broth · Cheese"],
    ["Blue Wilderness","Duck","Duck · Smooth"],
    ["Nulo","Chicken & Duck","Chicken · Duck · Gravy · Shreds"],
    ["Weruva","Grandma’s Chicken Soup","Chicken · Broth · Vegetables"],
    ["Tiki Cat","Succulent Chicken","Chicken · Consommé"],
    ["Merrick Backcountry","Rabbit Cuts","Rabbit · Gravy · Pouch"],
    ["RAWZ","Chicken & Cheese","Chicken · Cheese · Shreds · Pouch"],
    ["Earthborn Holistic","Chicken Catcciatori","Chicken · Gravy"],
    ["Lotus","Salmon Pâté","Seafood · Smooth"],
    ["Reserve","Duck & Green Pea","Duck · Smooth · Vegetables"]
  ].map(([brand,name,traits],i)=>({
    id:i+1, brand, name, traits:traits.split(" · "),
    weight:i>=11 ? 0 : i===8 ? .2 : i===7 ? .5 : 1
  }));
  function draw(random=Math.random) {
    let n=random()*dishes.reduce((s,d)=>s+d.weight,0);
    return dishes.find(d=>(n-=d.weight)<0);
  }
  const sniff=(food,goal)=>food.id===goal.id?"eat":food.traits.filter(t=>goal.traits.includes(t)).length;
  const limits={step:.17,tick:1/120};
  // Cats weave through the whole kitchen, changing lanes at each turn.
  // Position and direction come from the same path, including previews.
  const {sin,cos,PI,abs,min,max,hypot}=Math;
  function path(kind,level,clock) {
    let q,x,z,dx,dz;
    if(kind==="Epsilon"){
      const rate=.88+.115*level, width=3.04, depth=[0,.86,1.76,1.76,1.94][level];
      q=clock*rate-.91;
      x=width*sin(q); z=depth*sin(2*q);
      dx=rate*width*cos(q); dz=rate*2*depth*cos(2*q);
    } else if(kind==="Nova"){
      q=clock*(level===4?1.32:1.09)+1.18;
      x=3.03*sin(q); z=-2.08+.63*cos(q);
      dx=3.03*cos(q); dz=-.63*sin(q);
    } else if(kind==="vacuum"){
      q=clock*.81-1.45;
      x=2.82*sin(q); z=2.43+.46*cos(q);
      dx=2.82*cos(q); dz=-.46*sin(q);
    } else {
      q=clock*(1.04+level*.105)+.55;
      x=3.15*sin(q); z=(level<3?2.58:level===3?2.72:-.5)+.36*cos(q);
      dx=3.15*cos(q); dz=-.36*sin(q);
    }
    return {kind,x,z,yaw:Math.atan2(dx,dz),speed:hypot(dx,dz)};
  }
  const dishesOnFloor=[[0,1],[-1,-2],[1,2]];
  // Three optional detours per trip. All are clear of the discard pile.
  const fishPaths=[
    [[-2,2],[1,0],[0,-2]], [[2,2],[-1,0],[1,-2]],
    [[-1,2],[2,0],[0,-2]], [[-2,2],[1,0],[-2,-2]]
  ];
  const points={row:25,fish:100,clean:100,dinner:1000,unused:650};
  function fresh(level) {
    return {
      level,plates:dishesOnFloor.slice(0,level-1),kinds:["Epsilon","ball","Nova","vacuum"].slice(0,max(2,level)),
      fish:fishPaths[level-1].map(([x,z])=>({x,z,collected:false})),points:0,bestRow:4,
      clock:0,time:0,age:0,state:"walk",spills:0,x:0,z:4,yaw:PI,step:null,queue:[],moves:0,hit:"",pace:1
    };
  }
  function push(g,dx,dz) {
    if(g.state!=="walk")return;
    // Reserve the current move and only one turn ahead. A last-second
    // correction replaces the pending turn, even between render frames.
    g.queue[g.step?0:Math.min(1,g.queue.length)]=[dx,dz];
  }
  // The round capsule ends just behind a cat's nose. Tails, flying ears
  // and sleeves are deliberately forgiving. Only feet can trip the cook.
  function contact(x,z,h) {
    let dx=x-h.x,dz=z-h.z;
    if(h.kind==="ball")return dx*dx+dz*dz<.37**2;
    if(h.kind==="vacuum")return dx*dx+dz*dz<.59**2;
    const u=sin(h.yaw),v=cos(h.yaw),along=max(-.18,min(.25,dx*u+dz*v));
    return (dx-u*along)**2+(dz-v*along)**2 < .426**2;
  }
  function turn(g,angle,dt) {
    const d=angle-g.yaw;
    g.yaw+=Math.atan2(sin(d),cos(d))*min(1,dt*24);
  }
  function update(g,dt,event=()=>{}) {
    g.time+=dt; g.age+=dt;
    g.clock+=dt*g.pace*(g.state==="spill"?.35:1);
    if(g.state==="spill"){
      if(g.age>1.06) {
        g.x=0;g.z=4;g.yaw=PI;g.age=0;g.state="walk";g.step=null;
        g.pace=max(.66,1-.085*max(0,g.spills-1));
        event("reset");
      }
      return;
    }
    if(g.state!=="walk")return;
    if(!g.step && g.queue.length) {
      const [dx,dz]=g.queue.shift(),x=g.x+dx,z=g.z+dz;
      if(abs(x)>3||abs(z)>4)event("edge");
      else if(g.plates.some(([px,pz])=>px===x&&pz===z))event("plate");
      else {g.step={x:g.x,z:g.z,dx,dz,f:0};g.moves++;event("step")}
    }
    const m=g.step;
    if(m){
      m.f=min(1,m.f+dt/limits.step);
      const f=m.f*m.f*(3-2*m.f);
      g.x=m.x+m.dx*f; g.z=m.z+m.dz*f;
      turn(g,Math.atan2(m.dx,m.dz),dt);
      if(m.f===1) {
        g.step=null;
        if(g.z<g.bestRow){
          g.bestRow=g.z;g.points+=points.row;event("row");
        }
        const token=g.fish.find(f=>!f.collected&&f.x===g.x&&f.z===g.z);
        if(token){token.collected=true;g.points+=points.fish;event("fish")}
        if(!g.x&&g.z===-4){
          g.state="serve";g.age=0;g.queue.length=0;
          if(!g.spills)g.points+=points.clean;
          event("serve");return;
        }
        if(g.z===-4)event("side");
      }
    } else turn(g,PI,dt);
    for(const kind of g.kinds){
      if(contact(g.x,g.z,path(kind,g.level,g.clock))){
        g.spills++;g.hit=kind;g.state="spill";g.age=0;g.queue.length=0;event("spill");return;
      }
    }
  }
  // Skipping a trip always beats farming its maximum of 600 points.
  const api={dishes,draw,sniff,limits,path,fresh,push,update,contact,points};
  if(typeof module!=="undefined")module.exports=api;
  else root.Supper=api;
})(globalThis);
