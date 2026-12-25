(() => {
  "use strict";
  const $=id=>document.getElementById(id), solo=parent===window;
  const post=(type,fields={})=>{
    if(!solo)parent.postMessage({type:"fly-"+type,...fields},location.protocol==="file:"?"*":location.origin);
  };
  const settings=new URLSearchParams(location.search);
  const sound=window.FlySounds;
  let scene,g=null,won=false,result=false,paused=false,closed=false;
  let last=0,carry=0,time=0,cue=0,tally=-1,muted=settings.get("sound")==="0";
  let best=0;
  const trail=[];
  const arrows={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};
  const held=new Map(),swipes=new Map();
  let drag=null;
  try {
    best=Number(localStorage.getItem("sot.fly.best"))||0;
    if(solo&&!settings.has("sound"))muted=localStorage.getItem("sot.mute")==="1";
  }catch{}
  function volume() {
    $("sound").setAttribute("aria-pressed",String(!muted));
    document.body.classList.toggle("muted",muted);
    sound?.enabled(!muted);
  }
  volume();
  addEventListener("message",e=>{
    if(!solo && e.source===parent && (location.protocol==="file:"||e.origin===location.origin) &&
       e.data?.type==="fly-voice")sound?.voice(e.data.meow);
  });
  function home() {
    if(closed)return;
    closed=true;
    clearControls();
    sound?.pause();
    if(solo)location.href="../../index.html";
    else post("exit",{won});
  }
  function toggle() {
    if(!g||result)return;
    clearControls();
    paused=!paused;
    $("shade").hidden=!paused;
    for(const el of document.querySelectorAll("main > :not(#shade)"))el.inert=paused;
    if(paused){
      sound?.pause();$("resume").focus({preventScroll:true});
    }else{
      sound?.resume();document.activeElement.blur();last=0;
    }
  }
  function flap() {
    if(!paused&&g&&Flight.flap(g))sound?.play("flap");
  }
  function playing() {
    return g&&!paused&&!closed&&Flight.flying(g);
  }
  // Keys and fingers can overlap. Releasing the most recent one gives
  // control back to any other direction the player is still holding.
  function steer() {
    const dir=[...held.values()].at(-1)||0;
    if(g)Flight.steer(g,dir);
    $("left").classList.toggle("held",dir<0);
    $("right").classList.toggle("held",dir>0);
  }
  function clearControls() {
    swipes.clear();drag=null;
    held.clear();steer();
  }
  function hold(id,dir) {
    swipes.clear();drag=null;
    held.set(id,dir);steer();
  }
  function touch(e) {
    if(e.button!==0||closed||paused||result||(g&&!Flight.flying(g)))return;
    e.preventDefault();
    const id=e.pointerId;
    if(e.isTrusted)e.currentTarget.setPointerCapture(id);
    if(e.currentTarget!==$("art")){
      hold(id,e.currentTarget===$("left")?-1:1);
      return;
    }
    // Flap immediately on a normal tap, even while another finger is
    // steering. A second finger beside a resting one can swipe without
    // lifting the fly, or tap to flap on release.
    if(held.size||drag!==null)return flap();
    const pending=swipes.size>0;
    if(!g)start();
    else if(!pending)flap();
    swipes.set(id,{from:e.clientX,x:g.x,pending});
  }
  function move(e) {
    const swipe=swipes.get(e.pointerId);
    if(!swipe||(drag!==null&&drag!==e.pointerId))return;
    const dx=e.clientX-swipe.from;
    if(drag===null){
      if(Math.abs(dx)<5)return;
      drag=e.pointerId;
      swipe.pending=false;
      swipe.x=g.x;
    }
    // Measure from the finger, not the screen edge. Rebase at each move
    // so the fly can reverse immediately even after reaching the edge.
    swipe.from=e.clientX;
    swipe.x=Math.max(0,Math.min(1,swipe.x+dx/scene.travel()));
    Flight.slide(g,swipe.x);
  }
  function release(e) {
    const id=e.pointerId;
    if(held.delete(id))steer();
    if(drag===id){
      drag=null;
      if(e.type!=="pointerup")Flight.steer(g,0);
    }
    if(e.type==="pointerup"&&swipes.get(id)?.pending)flap();
    swipes.delete(id);
  }
  function hud() {
    if(tally!==g.count) {
      tally=g.count;
      $("count").textContent=tally+" / "+Flight.total;
      Array.from($("stars").children).forEach((el,i)=>el.classList.toggle("on",i<tally));
    }
    $("hud").hidden=$("steer").hidden=!Flight.flying(g);
  }
  function start() {
    if(paused)toggle();
    clearControls();
    if(!g)sound?.play("meow");
    g=Flight.fresh();
    trail.length=0;
    result=false;
    $("intro").hidden=$("result").hidden=$("leave").hidden=$("skip").hidden=true;
    $("pause").hidden=false;
    document.activeElement.blur();
    cue=last=carry=0;
    hud();
    flap();
  }
  function report() {
    result=true;
    const success=g.phase==="won";
    $("pause").hidden=$("skip").hidden=true;
    $("result").hidden=false;
    $("result").classList.toggle("won",success);
    $("verdict").innerHTML=success?"<span>All hail</span> <span>the fly!</span>":"<span>Snack</span> <span>time!</span>";
    $("report").innerHTML=success?
      "8 bites dodged. One cat defeated.":
      g.count+" of 8 dodged &nbsp; · &nbsp; Best "+best+"<br>Big pupils? Flap, drop or dart sideways!";
    $("again").classList.toggle("primary",!success);
  }
  function skip() {
    if(paused||closed||$("skip").hidden)return;
    const film=FlightFilm[g.phase];
    g.age=film.duration;
    cue=film.cues.length;
    sound?.pause();sound?.resume();
    report();
    scene.render(g,time,trail);
  }
  function tick() {
    time+=Flight.dt;
    if(!g)return;
    const old=g.phase;
    Flight.step(g);
    if(old!==g.phase){
      hud();
      if(!Flight.flying(g))clearControls();
      if(old==="lock") {
        sound?.play("chomp");
        if(g.count>best){
          best=g.count;
          try{localStorage.setItem("sot.fly.best",String(best))}catch{}
        }
        if(g.phase==="won")won=true;
      }
    }
    if(Flight.flying(g)){
      if(!trail.length||g.time-trail.at(-1).time>.038){
        trail.push({x:g.x,y:g.y,time:g.time});
        if(trail.length>10)trail.shift();
      }
    }else if(!result){
      const film=FlightFilm[g.phase];
      while(cue<film.cues.length&&g.age>=film.cues[cue][0]){
        sound?.play(film.cues[cue][1]);
        cue++;
      }
      if(g.age>=film.duration)report();
      else if(g.age>=.8&&$("skip").hidden)$("skip").hidden=false;
    }
  }
  function frame(now) {
    if(closed)return;
    if(!paused){
      if(last)carry+=Math.min(.083,(now-last)*.001);
      last=now;
      while(carry>=Flight.dt){tick();carry-=Flight.dt}
      sound?.score(!!playing());
      scene.render(g,time,trail);
    }
    requestAnimationFrame(frame);
  }
  function resize() {
    if(!scene)return;
    scene.resize();scene.render(g,time,trail);
  }
  document.querySelectorAll(".back").forEach(el=>el.onclick=home);
  $("pause").onclick=$("resume").onclick=toggle;
  $("skip").onclick=skip;
  $("restart").onclick=$("start").onclick=$("again").onclick=start;
  $("sound").onclick=()=>{
    muted=!muted;
    volume();sound?.unlock();
    post("sound",{sound:!muted});
    if(solo)try{localStorage.setItem("sot.mute",muted?1:0)}catch{}
    $("sound").blur();
  };
  for(const id of ["art","left","right"])$(id).addEventListener("pointerdown",touch);
  addEventListener("pointermove",move);
  for(const type of ["pointerup","pointercancel","lostpointercapture"])addEventListener(type,release);
  addEventListener("pointerdown",()=>sound?.unlock(),true);
  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    sound?.unlock();
    const button=e.target.closest?.("button");
    const dir=arrows[e.code]||((e.code==="Space"||e.code==="Enter")&&
      (button===$("left")?-1:button===$("right")?1:0));
    if(dir&&playing()){
      e.preventDefault();
      if(!e.repeat)hold(e.code,dir);
    }else if(e.code==="Enter"&&!paused&&!$("skip").hidden&&(!button||button===$("skip"))){
      e.preventDefault();
      if(!e.repeat)skip();
    }else if(e.code==="Escape"||e.code==="KeyP"){
      e.preventDefault();
      if(!e.repeat)toggle();
    }else if(e.code==="Space"||e.code==="ArrowUp"||e.code==="KeyW"){
      if(e.code==="Space"&&button===$("skip")){e.preventDefault();return}
      if(paused||(e.code==="Space" && e.target.matches?.("button:focus-visible")))return;
      e.preventDefault();
      if(e.repeat)return;
      if(!g||result)start();else flap();
    }
  });
  addEventListener("keyup",e=>{if(held.delete(e.code))steer()});
  function idle() { if(g&&!result&&!paused)toggle() }
  addEventListener("blur",idle);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)idle()});
  addEventListener("resize",resize);
  addEventListener("contextmenu",e=>e.preventDefault());
  try {
    scene=makeScene($("art"));
    $("stars").innerHTML='<svg><use href="#star"/></svg>'.repeat(Flight.total);
    if(matchMedia("(pointer:coarse)").matches)$("control").textContent="Tap to flap · Swipe to steer";
    scene.render(g,time,trail);
    post("ready");
    requestAnimationFrame(frame);
  }catch(err){post("error");throw err}
})();
