// Simulation in illustration units. Both the painter and contact sampler use these transforms.
(() => {
  "use strict";
  const { sin, cos, hypot, min, max, abs, PI } = Math;
  const clamp = (x, a = 0, b = 1) => max(a, min(x, b));
  const smooth = x => (x = clamp(x), x*x*(3-2*x));
  const mix = (a,b,t) => a+(b-a)*t;
  const pulse = (t, a, b, c, d) => smooth((t-a)/(b-a)) - smooth((t-c)/(d-c));
  const config = {
    // Weight, number of ordinary strokes, local centre and descriptive name.
    areas: [
      [.25,12,0,-144,"Crown"], [.20,10,269,-46,"Neck"],
      [.20,10,0,-78,"Forehead"], [.175,9,-153,65,"Left cheek"], [.175,9,153,65,"Right cheek"]
    ],
    // Patience per stroke. Only the worst contact counts.
    patience: {
      crown:[2,3], neck:[2,3], upper:[2,-8], lower:[0,-12], cheek:[0,-18],
      outer:[0,-22], inner:[-12,-32], pad:[-5,-18], nose:[-20,-35],
      closed:[-35,-70], eye:[-50,-70], miss:[0,0]
    },
    bonus: 1.5, lick: [.96,.87,.78,.70], warn: .74, nibble: .82, bites: 5, inspect: .82,
    period:5, late:[4,6,5,4,5,6], restraint:3, cool: .235, burst:3, quick:.44,
    inertia:.063, speed:470, touch:1.12, dragStart:.38, dragEnd:.71, stroke:32,
    end:{won:4.25,lost:5.05}
  };
  const coord = (h,x,y) => ({x:h.x+x*cos(h.a)-y*sin(h.a), y:h.y+x*sin(h.a)+y*cos(h.a)});
  const local = (h,p) => {
    const x=p.x-h.x, y=p.y-h.y;
    return {x:x*cos(h.a)+y*sin(h.a), y:y*cos(h.a)-x*sin(h.a)};
  };
  function ear(h,s) {
    return {x:s*142,y:-91,a:s*(.09+1.01*h.flat+h.twitch[s])};
  }
  function region(h,p,bite=false) {
    const {x,y}=p, X=abs(x), f=abs(x-h.turn), r=bite?4:9;
    const inside = (dx,dy,rx,ry) => (dx/(rx+r))**2+(dy/(ry+r))**2<=1;
    if (inside(f-92,y,42+5*h.open,10+23*h.open)) return h.open>.38?"eye":"closed";
    if (inside(f,y-43,26,19)) return "nose";
    if (inside(f-43,y-70,50,34)) return "pad";
    if (inside(x,y-4,211,177) || (y<0 && inside(x,y+23,192,154))) {
      if (y<-110) return "crown";
      if (y<-58) return "upper";
      if (y<-16 || (f<50 && y<26)) return "lower";
      if (y>131 && f<78) return "miss";
      return "cheek";
    }
    const u=local(ear(h,x>0?1:-1),p);
    const v=u.x*(x>0?1:-1);
    if (u.y>-141-r && u.y<17 && abs(v+.28*u.y)<66+u.y*.41+r)
      return u.y<-29 && u.y>-121 && abs(v+.25*u.y)<47+.35*u.y?"inner":"outer";
    if (x>146 && inside(x-243,y+39,92,89)) return "neck";
    return "miss";
  }
  function area(part,p) {
    switch (part) {
      case "crown": return 0;
      case "neck": return 1;
      case "lower": case "upper": return 2;
      case "cheek": return p.x<0?3:4;
      default: return -1;
    }
  }
  function target(h,i) { return coord(h,...config.areas[i].slice(2,4)); }
  function stroke(aim,h,u) {
    const angle=.45+.39*clamp((aim.y-h.y+120)/240);
    return {x:aim.x-u*config.stroke*cos(angle), y:aim.y-u*config.stroke*sin(angle)};
  }
  function fresh(emit=()=>{}) {
    const g={
      emit, mode:"play", time:0, clock:0, end:0, result:null, step:0, progress:0, patience:100,
      cover:[0,0,0,0,0], glow:[-10,-10,-10,-10,-10], action:"lick", age:0, duration:config.lick[0],
      count:0, cycle:config.period, rounds:0, late:0, held:false, enthusiasm:0, burst:0,
      licks:0, nibbles:0, eyes:0, mistakes:0, reaction:-10, offence:"", lastGood:-10, lastArea:-1,
      base:{x:763,y:476,a:-.045}, move:0, wait:3.6, moveNo:0, cue:0, look:0,
      aim:{x:744,y:334}, pointer:{x:744,y:334}, particles:[], contact:null, biteNo:0,
      hit:null, trail:[], finalAim:null
    };
    pose(g);
    return g;
  }

  // A turn starts with a sideways glance and a twitch. Motion is suspended
  // through the warning and bites, so a committed nibble can never chase an eye.
  function reposition(g,dt) {
    if (!g.step || g.action==="warn" || g.action==="bite") return;
    if (g.move<=0) {
      g.wait-=dt;
      if (g.wait>0) return;
      const dir=[-1,1,1,-1,1,-1][g.moveNo++%6], big=g.step===3 && g.moveNo%2===0;
      g.from={...g.base};
      g.to={x:763+dir*(big?58:12*g.step),y:475+sin(g.moveNo*2.5)*(big?29:8*g.step),
        a:dir*(big?.29:.068*g.step)};
      g.move=.001;
      g.look=dir;
    }
    g.move+=dt;
    g.cue=pulse(g.move,0,.21,.56,1.01);
    const f=smooth((g.move-.5)/(.96-.093*g.step));
    for(const k of ["x","y","a"]) g.base[k]=mix(g.from[k],g.to[k],f);
    if(f===1) { g.move=0; g.wait=4.6-.98*g.step; }
  }
  function pose(g) {
    const t=g.clock, b=g.base, p=g.patience, elapsed=t-g.reaction;
    const win=g.result==="won"?g.end:0, lose=g.result==="lost"?g.end:0;
    const eye=["eye","closed"].includes(g.offence);
    const recoil=pulse(elapsed,0,.125,.24,.68)*(eye?1:.49)*(g.result?0:1);
    const angry=pulse(elapsed,.04,.16,.64,1.44)*(eye?1:.67);
    const fuss=1-smooth((p-18)/65);
    const rise=smooth((lose-1.46)/.48), flee=smooth((lose-1.76)/1.04);
    const rest=smooth((win-1.28)/1.24), glare=smooth((lose-.18)/.72);
    const hiss=pulse(lose,.81,1,1.4,1.69);
    const blink=pulse(t%4.78,2.21,2.51,2.71,3.16);
    const peek=pulse(t%5.7,3.31,3.64,4.36,4.98);
    const alert=max(angry, min(.81,fuss*.76),g.step>=2?peek*.62:0, g.cue*.47, p<=80?.43*peek:.24*peek);
    const open=g.result ? glare*(1-hiss*.42) : alert*(1-blink*(1-angry));
    const tilt=sin(t*1.21)*(.015+g.step*.009);
    const x=b.x+sin(.92*t)*(3+g.step*2)+recoil*55;
    const y=b.y+3*cos(t*2.4)-recoil*31+4*sin(t*.72);
    const a=b.a+tilt+.19*recoil;
    const h=g.head={
      x:mix(x,666,rest)-glare*22+flee*1910,
      y:mix(y,449,rest)-rise*129-36*sin(PI*flee*3)*sin(PI*flee),
      a:mix(a,-.26,rest)-.24*glare+.2*rise,
      turn:mix(b.a*54+g.look*g.cue*13,-24,glare)+53*flee,
      flat:max(.87*fuss*(win?0:1),angry*.64*(win?0:1),glare),
      open, twitch:{}, recoil, hiss, rise, flee, rest,
      gaze:g.result?-glare+2*flee:mix(g.look*g.cue,-.94,max(fuss,angry)),
      scowl:max(angry,fuss,glare)*(win?0:1),
      paw:max(p<=20 && !g.result?.78:0,pulse(lose,.57,1.02,1.26,1.56),recoil*.45),
      swat:pulse(lose,1.09,1.21,1.27,1.54)
    };
    for(const s of [-1,1]) h.twitch[s]=.19*max(0,sin(2.5*t+s*1.87))**26+.14*g.cue*s*g.look;
    if (g.action==="bite" && g.committed && !g.result) {
      // Pin both the head and ears during the rapid bites. Recoil moves them together.
      Object.assign(h,g.committed);
      h.x+=42*recoil; h.y-=24*recoil;
    }
    if (g.result) {
      const f=smooth(g.end/.35);
      for(const k of ["x","y","a","turn","open","flat"]) h[k]=mix(g.finalPose[k],h[k],f);
    }
  }
  function particles(g,p,type,n,color) {
    for(let i=0;i<n;i++){
      const a=i*2.4-.3, r=(n===1?0:24+10*(i%3));
      g.particles.push({type,x:p.x+r*cos(a),y:p.y+r*sin(a),vx:36*cos(a),vy:-51-(i%3)*21,
        life:0,duration:type==="heart"?1.8:.68+i*.045,size:n===1?26:11+i%3*4,color});
    }
  }
  function finish(g,result) {
    g.finalPose={...g.head}; g.finalAim={...g.aim};
    g.result=g.mode=result;
    g.end=0; g.action="end"; g.held=false;
    if(result==="won") g.emit("win");
  }
  function observe(g,bite) {
    const p=local(g.head,g.tip);
    let part=region(g.head,p,bite);
    if (part==="eye" && g.hit?.part==="closed") part="closed"; // startled eye opened by this stroke
    const change=config.patience[part][+bite], index=area(part,p);
    if(part==="miss") return;
    if (!g.hit || (g.hit.change>=0 && change>=0 && index===g.hit.index)) {
      if (!bite && !g.hit) g.emit("lick");
      g.hit={part,change,index,p};
    }
    if (change<0 && (g.hit.change>=0 || change<g.hit.change || !g.hit.penalized)) {
      const isEye=part==="eye" || part==="closed";
      if (!g.hit.penalized || isEye) {
        g.reaction=g.clock; g.offence=part;
        g.emit(isEye?"eye":"offended");
        if(!bite && isEye) g.eyes++;
      }
      if (!g.hit.penalized) g.mistakes++;
      // Apply only the difference if this stroke crosses a worse spot.
      g.patience=max(0,g.patience+change-(g.hit.penalized?g.hit.change:0));
      g.hit={part,change,index,p,penalized:true};
      if(!g.patience) finish(g,"lost");
    }
  }
  function score(g,bite) {
    if (!g.hit || g.hit.penalized) return;
    const {change,index,p}=g.hit;
    g.patience=min(100,g.patience+change);
    if (bite) g.nibbles++; else g.licks++;
    g.lastGood=g.clock; g.lastArea=index;
    if (index<0 || g.cover[index]===1) return;
    const next=g.cover[index]+(bite?config.bonus:1)/config.areas[index][1];
    g.cover[index]=next>=.999999?1:next;
    g.progress=g.cover.reduce((v,n,i)=>v+n*config.areas[i][0],0);
    g.step=min(3,Math.floor(g.progress*4+1e-7));
    const full=g.cover[index]===1;
    if(full) { g.glow[index]=g.clock; g.emit("region"); }
    else if(g.licks%7===3 || bite) g.emit("chirp");
    particles(g,coord(g.head,p.x,p.y),full?"heart":"spark",full?4:bite?5:3);
    if(g.cover.every(n=>n===1)) { g.progress=1; finish(g,"won"); }
  }
  function action(g,name,duration) {
    g.action=name; g.duration=duration; g.age=0; g.hit=null; g.biteNo=0;
    if(name==="warn") g.emit("warning");
    if(name==="inspect") g.emit("inspect");
    if(name==="bite") {
      g.lock={...g.aim};
      const {x,y,a,turn,open,twitch,flat}=g.head;
      g.committed={x,y,a,turn,open,twitch,flat};
    }
  }
  function nextLick(g) {
    action(g,"lick",g.burst?config.quick:config.lick[g.step]);
  }
  function cycle(g,dt,hold) {
    const bite=g.action==="bite", lick=g.action==="lick";
    g.held=hold && !g.burst && ((lick && g.age/g.duration<.18) || g.action==="warn");
    if (g.held) {
      g.enthusiasm=clamp(g.enthusiasm+dt/config.restraint);
      if (g.enthusiasm<1-1e-8) return;
      g.burst=config.burst; g.held=false; g.enthusiasm=0; g.emit("burst");
      if(lick) { g.age*=config.quick/g.duration; g.duration=config.quick; }
    } else if (!hold || g.burst) g.enthusiasm=max(0,g.enthusiasm-dt*config.cool);
    g.age+=dt;
    const f=g.age/g.duration;
    if (lick && f>=config.dragStart && f<=config.dragEnd) {
      g.tip=stroke(g.aim,g.head,smooth((f-config.dragStart)/(config.dragEnd-config.dragStart))-.5);
      observe(g,false);
    }
    if (bite) {
      const number=Math.floor(f*config.bites+.5);
      g.tip=g.lock;
      if(number>g.biteNo) { g.biteNo=number; g.emit("bite"); observe(g,true); }
    }
    if (g.result || f<1-1e-8) return;
    if (lick || bite) score(g,bite);
    if (g.result) return;
    if (lick) {
      if(g.burst) g.burst--;
      if(++g.count>=g.cycle) return action(g,"warn",config.warn);
    }
    if(g.action==="warn") return action(g,"bite",config.nibble);
    if(bite) {
      g.count=0; g.rounds++;
      g.cycle=g.step===3?config.late[g.late++%config.late.length]:config.period;
      if(g.hit && !g.hit.penalized && g.nibbles%3===1) return action(g,"inspect",config.inspect);
    }
    nextLick(g);
  }
  function update(g,dt,input={}) {
    g.clock+=dt; g.tip=null;
    for(const p of g.particles) { p.life+=dt; p.y+=p.vy*dt; p.x+=p.vx*dt; }
    g.particles=g.particles.filter(p=>p.life<p.duration);
    if(g.result){
      const old=g.end; g.end+=dt; pose(g);
      const win=g.result==="won";
      const sound=win?[[.52,"lick"],[1.32,"chirp"]]:[[.86,"hiss"],[1.18,"swat"],[3.31,"confused"],[4.16,"lick"],[4.77,"lick"]];
      for(const [t,event] of sound) if(old<t && g.end>=t) g.emit(event);
      if(win && g.end>1.82 && Math.floor(old*3)!==Math.floor(g.end*3))
        particles(g,{x:500+sin(g.clock*3.5)*133,y:316+sin(g.clock*2)*38},"heart",1);
      if(g.end>=config.end[g.result]) g.mode="results";
      return;
    }
    if(g.mode==="intro") { pose(g); return; }
    g.time+=dt;
    reposition(g,dt); pose(g);
    const {pointer,aim,head}=g;
    const moving=input.dx||input.dy;
    g.keyAge=moving?(g.keyAge||0)+dt:0;
    const scale=config.speed*dt*(.48+.52*smooth(g.keyAge/.13))/max(1,hypot(input.dx||0,input.dy||0));
    pointer.x=clamp(pointer.x+(input.dx||0)*scale,head.x-236,head.x+337);
    pointer.y=clamp(pointer.y+(input.dy||0)*scale,head.y-232,head.y+145);
    if(g.action!=="bite") {
      const k=1-Math.exp(-dt/config.inertia);
      aim.x=mix(aim.x,pointer.x,k); aim.y=mix(aim.y,pointer.y,k);
    }
    cycle(g,dt,!!input.hold);
  }
  window.Groom={config,fresh,update,coord,local,target,area,region,ear,stroke,mix,smooth,clamp,pulse};
})();
