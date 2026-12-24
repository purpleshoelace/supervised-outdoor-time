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
    sound?.pause();
    if(solo)location.href="../../index.html";
    else post("exit",{won});
  }
  function toggle() {
    if(!g||result)return;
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
  function hud() {
    if(tally!==g.count) {
      tally=g.count;
      $("count").textContent=tally+" / "+Flight.total;
      Array.from($("stars").children).forEach((el,i)=>el.classList.toggle("on",i<tally));
    }
    $("hint").hidden=g.phase!=="track"||g.count!==0;
    $("hud").hidden=!Flight.flying(g);
  }
  function start() {
    if(paused)toggle();
    if(!g)sound?.play("meow");
    g=Flight.fresh();
    trail.length=0;
    result=false;
    $("intro").hidden=$("result").hidden=$("leave").hidden=true;
    $("pause").hidden=false;
    document.activeElement.blur();
    cue=last=carry=0;
    hud();
    flap();
  }
  function report() {
    result=true;
    const success=g.phase==="won";
    $("pause").hidden=true;
    $("result").hidden=false;
    $("result").classList.toggle("won",success);
    $("verdict").innerHTML=success?"<span>All hail</span> <span>the fly!</span>":"<span>Snack</span> <span>time!</span>";
    $("report").innerHTML=success?
      "8 bites dodged. One cat defeated.":
      g.count+" of 8 dodged &nbsp; · &nbsp; Best "+best+"<br>When the ring turns red, flap twice or drop.";
    $("again").classList.toggle("primary",!success);
  }
  const cues={
    lost:[[.7,"chomp"],[1.06,"chomp"],[1.52,"gulp"]],
    won:[[3.13,"tumble"],[4.09,"win"]]
  };
  function tick() {
    time+=Flight.dt;
    if(!g)return;
    const old=g.phase;
    Flight.step(g);
    if(old!==g.phase){
      hud();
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
        trail.push({y:g.y,time:g.time});
        if(trail.length>10)trail.shift();
      }
    }else if(!result){
      const next=cues[g.phase][cue];
      if(next&&g.age>=next[0]){sound?.play(next[1]);cue++}
      if(g.age>=(g.phase==="lost"?3.84:4.95))report();
    }
  }
  function frame(now) {
    if(closed)return;
    if(!paused){
      if(last)carry+=Math.min(.083,(now-last)*.001);
      last=now;
      while(carry>=Flight.dt){tick();carry-=Flight.dt}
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
  $("restart").onclick=$("start").onclick=$("again").onclick=start;
  $("sound").onclick=()=>{
    muted=!muted;
    volume();sound?.unlock();
    post("sound",{sound:!muted});
    if(solo)try{localStorage.setItem("sot.mute",muted?1:0)}catch{}
    $("sound").blur();
  };
  $("art").addEventListener("pointerdown",e=>{
    if(e.button!==0||!e.isPrimary||paused||result)return;
    e.preventDefault();if(g)flap();else start();
  });
  addEventListener("pointerdown",()=>sound?.unlock(),true);
  addEventListener("keydown",e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    sound?.unlock();
    if(e.code==="Escape"||e.code==="KeyP"){
      e.preventDefault();
      if(!e.repeat)toggle();
    }else if(e.code==="Space"||e.code==="ArrowUp"||e.code==="KeyW"){
      if(paused||(e.code==="Space" && e.target.matches?.("button:focus-visible")))return;
      e.preventDefault();
      if(e.repeat)return;
      if(!g||result)start();else flap();
    }
  });
  function idle() { if(g&&!result&&!paused)toggle() }
  addEventListener("blur",idle);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)idle()});
  addEventListener("resize",resize);
  addEventListener("contextmenu",e=>e.preventDefault());
  try {
    scene=makeScene($("art"));
    $("stars").innerHTML='<svg><use href="#star"/></svg>'.repeat(Flight.total);
    if(matchMedia("(pointer:coarse)").matches)$("control").textContent="Tap to flap. Stop to drop.";
    scene.render(g,time,trail);
    post("ready");
    requestAnimationFrame(frame);
  }catch(err){post("error");throw err}
})();
