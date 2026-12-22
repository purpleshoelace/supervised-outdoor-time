(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  const place=params.get("place")||"couch", standalone=parent===window;
  const dev=params.has("dev") && (location.protocol==="file:" || ["localhost","127.0.0.1","[::1]"].includes(location.hostname));
  const post=(event,data={})=>{
    if(!standalone) parent.postMessage({type:"groom-"+event,...data},location.protocol==="file:"?"*":location.origin);
  };
  const canvas=$("art"), ctx=canvas.getContext("2d",{alpha:false});
  const backdrop=document.createElement("canvas");
  const {min,max,round,sin}=Math;
  const {config,clamp,fresh,update,local,region,area,target}=Groom;
  const sound=makeGroomAudio();
  const keys=new Set(), held=new Set(), points=Array.from($("points").children);
  let muted=params.get("sound")==="0", paused=false, won=false, outcome=null, debug=dev && params.has("zones");
  let g=fresh(event=>sound.play(event)), previous=0, debt=0, camera, drag=null, seen=false, closed=false;
  g.mode="intro";
  try {
    seen=!!localStorage.getItem("sot.arcade.groom");
    if(standalone && !params.has("sound")) muted=localStorage.getItem("sot.mute")==="1";
  } catch {}
  function volume(){
    $("audio").setAttribute("aria-pressed",!muted);
    sound.mute(muted);
  }
  function input(){
    const down=(a,b)=>+(keys.has(a)||keys.has(b));
    return {dx:down("d","arrowright")-down("a","arrowleft"),dy:down("s","arrowdown")-down("w","arrowup"),
      hold:held.size>0||keys.has(" ")};
  }
  function clear(){held.clear();keys.clear();drag=null}
  function frame(){
    const w=innerWidth, h=innerHeight;
    const menu=g.mode==="intro"||g.mode==="results", tall=w<=1.1*h, solo=g.mode==="results" && g.result==="lost";
    let z=min(w/(tall?932:1085),h/884), cx=tall?681:624,cy=343,ax=.5,ay=.5;
    if(menu) {
      z=tall?min(w/927,h/2100):min(w/1615,h/873);
      cx=solo?428:g.mode==="intro"?628:584;
      cy=g.mode==="intro"?321:415;
      ax=tall?.5:.687;ay=tall?(g.mode==='intro'?.385:.355):.50;
    }
    const pixel=min(devicePixelRatio||1,2.5,2400/w,2200/h);
    const x=cx-w*ax/z,y=cy-h*ay/z;
    camera={x,y,z,pixel};
    backdrop.width=canvas.width=round(w*pixel); backdrop.height=canvas.height=round(h*pixel);
    const back=backdrop.getContext("2d",{alpha:false});
    back.setTransform(pixel*z,0,0,pixel*z,-x*z*pixel,-y*z*pixel);
    paintGroomRoom(back,place,{x,y,w:w/z,h:h/z});
    paint();
  }
  function paint(){
    const {x,y,z,pixel}=camera;
    ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(backdrop,0,0);
    ctx.setTransform(pixel*z,0,0,pixel*z,-x*z*pixel,-y*z*pixel);
    paintCats(ctx,g,z,debug);
    if(g.mode==="play")hud();
  }
  function label(id,s){
    if($(id).textContent!==String(s))$(id).textContent=s;
  }
  function bar(id,f){$(id).style.transform="scaleX("+f+")"}
  const names={eye:"Eye!",closed:"Eye!",pad:"Whiskers",nose:"Nose",inner:"Inner ear",outer:"Outer ear",miss:"Find fur"};
  let lastBeat="";
  function hud(){
    const bite=g.action==="bite", warn=g.action==="warn", soon=warn||bite;
    const p=local(g.head,g.aim), spot=region(g.head,p,soon), index=area(spot,p);
    const danger=config.patience[spot][+soon]<0;
    label("percent",Math.floor(g.progress*100+1e-6)+"%"); label("life",g.patience);
    label("region",index>=0?config.areas[index][4]:names[spot]);
    $("region").style.color=danger?"#be254d":"";
    bar("progress",g.progress); bar("patience",g.patience/100);
    bar("energy",g.enthusiasm);bar("local",g.cover[index]||0);
    for(let i=0;i<5;i++) {
      const col=g.cover[i]===1?"#57ffbb":index===i?"#ff729d":g.cover[i]?"#ffb94d":"#fff9e5";
      if(points[i].getAttribute("fill")!==col)points[i].setAttribute("fill",col);
    }
    $("hold").classList.toggle("held",input().hold && !g.burst && !bite);
    const id=g.count+"/"+g.cycle;
    if(id!==lastBeat){
      lastBeat=id;
      $("icons").innerHTML=Array.from({length:g.cycle},(_,i)=>{
        const tooth=i===g.cycle-1 && g.count>=i;
        return '<svg class="'+(tooth?"last":i<g.count?"":"empty")+'"><use href="#i-'+(tooth?"teeth":"tongue")+'"/></svg>';
      }).join("");
    }
    $("rhythm").classList.toggle("soon",soon);
    $("icons").style.transform=soon?"scale("+(1.025+.06*sin(g.clock*20))+")":"";
    label("beat",bite?"Nibbling!":warn?"Teeth ready!":"Next nibble");
    let text="", urgent=false;
    const ready=spot==="crown"||spot==="neck";
    if(warn){text=ready?"Nibble incoming!":"Quick! Crown or neck!";urgent=true;}
    else if(bite)text="Nom nom nom!";
    else if(g.clock-g.reaction<1.14) {text=["eye","closed"].includes(g.offence)?"Not the eye!":"A little too much!";urgent=true;}
    else if(g.burst) {text="Triple lick!";urgent=true;}
    else if(g.held) text=g.enthusiasm>.69?"Epsilon can’t wait!":"Release to groom";
    else if(g.action==="inspect")text="…";
    else if(g.count===g.cycle-1)text="One lick to nibble";
    else if(g.patience<=20) text="Give her a gentle lick";
    else if((index>=0 && g.cover[index]===1) || spot==="miss" || (!seen && g.time>9 && g.time%8<2.1)){
      const i=g.cover.findIndex(q=>q<1);
      if(i>=0)text="Try the "+config.areas[i][4].toLowerCase();
    }
    else if(!seen && g.time<3.5)text=matchMedia("(pointer: coarse)").matches?"Drag anywhere to aim":"Move to aim • Space to hold";
    else if(!seen && g.time<8.5)text="Groom all five spots";
    $("hint").hidden=!text;
    label("hint",text); $("hint").classList.toggle("urgent",urgent);
  }
  function home(){
    if(standalone){ location.href="../../index.html"; return; }
    closed=true;sound.close();post("exit",{won,outcome});
  }
  function results(){
    const win=g.result==="won", secs=Math.floor(g.time);
    $("verdict").innerHTML=win?"Groom Nova<br><em>Well ✓</em>":"Boundaries Were<br><em>Communicated</em>";
    $("subtitle").innerHTML=win?"Nova has never been cleaner.<br>She was already clean.":
      "Epsilon was only trying to help."+(g.eyes?"<br>Apparently, eyeballs do not require grooming.":"");
    $("perfect").hidden=!win || !!g.mistakes;
    for(const id of ["licks","nibbles","eyes"])label(id,g[id]);
    label("remaining",g.patience);
    label("time",Math.floor(secs/60)+":"+String(secs%60).padStart(2,"0"));
    label("mainResult",win?"Back to house":"Try again"); label("otherResult",win?"Groom again":"Back to house");
    $("mainResult").onclick=win?home:start;
    $("otherResult").onclick=win?start:home;
    $("result").hidden=false; $("pause").hidden=true;
    $("mainResult").focus({preventScroll:true}); frame();
  }
  function start(){
    sound.unlock();sound.pause(false);sound.play("button");
    if(g.mode!=="intro")seen=true;
    try{localStorage.setItem("sot.arcade.groom","1")}catch{}
    clear();paused=false;previous=0;debt=0;
    g=fresh(event=>sound.play(event));
    for(const id of ["intro","result","shade"])$(id).hidden=true;
    $("tools").inert=$("hud").inert=false;
    $("hud").hidden=$("pause").hidden=false;
    canvas.style.cursor="crosshair"; frame();
  }
  function pause(force=!paused){
    if(g.mode==="intro"||g.mode==="results"||paused===force)return;
    paused=force; clear(); previous=0;
    sound.pause(paused);$("shade").hidden=!paused;
    $("tools").inert=$("hud").inert=paused;
    if(paused)$("resume").focus({preventScroll:true});
    else document.activeElement?.blur();
  }
  $("start").onclick=$("restart").onclick=start;
  $("pause").onclick=$("resume").onclick=()=>pause();
  for(const b of document.querySelectorAll(".home"))b.onclick=home;
  $("audio").onclick=()=>{
    muted=!muted;volume();sound.unlock();sound.play("button");post("sound",{sound:!muted});
    if(standalone)try{localStorage.setItem("sot.mute",muted?"1":"0")}catch{}
    $("audio").blur();
  };
  // WebKit can send a mouse move at the position of a touch after the
  // tapped menu disappears. Keep the last aim until a real mouse moves.
  let touchEnd=null;
  addEventListener("pointerup",e=>{
    if(e.pointerType==="touch")touchEnd={x:e.clientX,y:e.clientY};
  },true);
  function pointer(e){
    const {x,y,z}=camera;
    if(e.pointerType==="mouse" && touchEnd){
      if(e.type==="pointermove" && !e.buttons &&
         Math.hypot(e.clientX-touchEnd.x,e.clientY-touchEnd.y)<3)return;
      touchEnd=null;
    }
    if(e.pointerType==="mouse"||e.pointerType==="pen"){
      g.pointer.x=x+e.clientX/z;g.pointer.y=y+e.clientY/z;
    }else if(e.pointerId===drag?.id){
      g.pointer.x+=(e.clientX-drag.x)*config.touch/z;
      g.pointer.y+=(e.clientY-drag.y)*config.touch/z;
      drag.x=e.clientX;drag.y=e.clientY;
    }
  }
  canvas.onpointerdown=e=>{
    if(paused||g.mode!=="play"||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==="mouse")held.add(e.pointerId);
    if(e.pointerType==="touch" && !drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    pointer(e); e.preventDefault();
  };
  canvas.onpointermove=e=>{if(!paused && g.mode==="play")pointer(e)};
  $("hold").onpointerdown=e=>{
    if(paused||e.button!==0)return;
    $("hold").setPointerCapture(e.pointerId);held.add(e.pointerId);e.preventDefault();
  };
  function release(e){
    held.delete(e.pointerId);
    if(drag?.id===e.pointerId)drag=null;
  }
  for(const id of ["pointerup","pointercancel","lostpointercapture"])addEventListener(id,release);
  addEventListener("contextmenu",e=>e.preventDefault());
  addEventListener("keydown",e=>{
    const k=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(k==="p"||k==="escape"){if(!e.repeat)pause();e.preventDefault();return}
    if(paused)return;
    if(g.mode==="intro" && (k==="enter"||k===" ") && document.activeElement===document.body){
      if(!e.repeat)start();e.preventDefault();return;
    }
    if(g.mode!=="play")return;
    if(dev && k==="v" && !e.repeat)debug=!debug;
    if(k.startsWith("arrow")||["a","w","s","d"," "].includes(k)){
      keys.add(k);e.preventDefault();
    }
  });
  addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  addEventListener("blur",()=>pause(true));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause(true)});
  addEventListener("resize",frame);
  addEventListener("pagehide",e=>{if(!e.persisted)sound.close()});

  // The simulation runs at 120 Hz even on low-refresh displays. Don't lose a
  // crossing of a closed eyelid on a long pointer move between rendered frames.
  function advance(dt){
    const controls=input();
    debt+=dt;
    while(debt>=1/120){
      const mode=g.mode;
      update(g,1/120,controls);debt-=1/120;
      if(debug){
        if(g.tip)g.trail.push(g.tip);
        if(g.trail.length>36)g.trail.shift();
      }
      if(mode!==g.mode){
        if(g.mode==="results")results();
        else {
          outcome=g.result;won ||= outcome==="won";clear();
          $("hud").hidden=true; canvas.style.cursor="";
        }
      }
    }
    sound.update(g.clock,g.progress,g.patience,g.mode);
    paint();
  }
  let manual=false;
  function animate(now){
    if(closed)return;
    if(!paused && !manual)advance(previous?min(.1,(now-previous)/1000):0);
    previous=now; requestAnimationFrame(animate);
  }
  if(dev)window.groomLab={
    get state(){return g},get camera(){return camera},get paused(){return paused},
    freeze(value=true){manual=value;previous=0},
    advance(dt){if(!paused)advance(dt)},
    aim(i){g.pointer=target(g.head,i)},draw:paint
  };
  try{
    volume();frame();
    if(dev && params.has("play"))start();
    post("ready"); requestAnimationFrame(animate);
  } catch(error){post("error");throw error}
})();
