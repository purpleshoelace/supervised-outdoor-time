(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const {dishes,draw,sniff,fresh,limits,push,update}=Supper;
  const params=new URLSearchParams(location.search), solo=window===parent;
  const cook=params.get("cook")==="Eylem"?"Eylem":"Brian";
  const post=(type,data={})=>{
    if(!solo)parent.postMessage({type:"supper-"+type,...data},location.protocol==="file:"?"*":location.origin);
  };
  let goal,choice,journey,mode,history,stage,feedback,spills,won=false,paused=false,closed=false;
  let lastFrame=0,debt=0,noticeEnd=0,contact=null,repeat=0,score,best=0;
  const held=new Map(),thumbs=$("thumbs"),buttons=[...thumbs.querySelectorAll("button")];
  const touch=matchMedia("(any-pointer:coarse)").matches||navigator.maxTouchPoints>0;
  try{best=Number(localStorage.getItem("sot.supper.best"))||0}catch{}
  const sound=makeSupperSounds();
  let muted=params.get("sound")==="0";
  try{if(solo&&!params.has("sound"))muted=localStorage.getItem("sot.mute")==="1"}catch{}
  function volume() {
    $("sound").setAttribute("aria-pressed",!muted);
    document.body.classList.toggle("silent",muted);sound.mute(muted);
  }
  window.addEventListener("message",e=>{
    if(!solo&&e.source===parent&&(location.protocol==="file:"||e.origin===location.origin)&&
      e.data?.type==="supper-voice") sound.voice(e.data.meow);
  });
  function clear(){
    contact=null;held.clear();
    for(const b of buttons)b.classList.remove("pressed");
    if(journey)journey.queue.length=0;
  }
  function home(){
    closed=true;sound.close();if(solo)location.href="../../index.html";else post("exit",{won});
  }
  const rule="Each sniff means one shared trait.";
  // Only dishes that reached the bowl give clues and add kitchen obstacles.
  const used=()=>history.length+spills;
  const turnLabel=()=>"Turn "+(used()+1)+" / 4";
  const meaning=n=>["Buried it · no matches","One sniff · one match","Two sniffs · two matches"][n];
  const tags=d=>'<div class="tags">'+d.traits.map(t=>{
    const c=["Seafood","Broth","Consommé"].includes(t)?"blue":["Vegetables","Pouch","Shreds","Smooth"].includes(t)?"green":
      ["Chicken","Rabbit","Duck"].includes(t)?"rose":"";
    return '<span class="'+c+'">'+t+'</span>';
  }).join("")+'</div>';
  const tried=id=>history.find(h=>h.food.id===id);
  function pick(id,quiet=false){
    if(tried(id))return;
    choice=dishes[id-1];
    for(const el of $("shelves").querySelectorAll("button")){
      const selected=+el.dataset.id===id;
      el.classList.toggle("selected",selected);
      el.setAttribute("aria-pressed",selected);
    }
    $("details").innerHTML=SupperCan(id)+'<small>'+choice.brand+'</small><h2>'+choice.name+'</h2>'+tags(choice)+
      '<p>'+(used()?rule:"Four turns. A spill costs one.")+'</p>';
    $("epsilon").style.setProperty("--gaze",((id<=5?id-3:(id-6)%4-1.5)*2.7-1)+"px");
    if(!quiet)sound.play("pick");
  }
  function pantry(retry){
    clear();mode="pantry";journey=null;
    $("scene").hidden=$("fx").hidden=$("road").hidden=$("result").hidden=true;
    $("pantry").hidden=false;$("shelves").replaceChildren();
    for(const row of [dishes.slice(0,5),dishes.slice(5,9),dishes.slice(9)]){
      const shelf=document.createElement("div");shelf.className="shelf";
      row.forEach(d=>{
        const el=document.createElement("button"),note=tried(d.id);
        el.className="can"+(note?" tried":"");el.dataset.id=d.id;
        el.setAttribute("aria-label",d.id+". "+d.brand+" "+d.name+(note?", "+meaning(note.clue):""));
        el.innerHTML=SupperCan(d.id)+"<b>"+(note?["Buried","1 sniff","2 sniffs"][note.clue]:d.id)+"</b>";
        el.onclick=()=>note?pause(true):pick(d.id);
        shelf.append(el);
      });
      $("shelves").append(shelf);
    }
    $("tries").innerHTML=turnLabel()+" "+Array.from({length:4},(_,i)=>
      '<i class="'+(i===used()?"now":i<used()?"used":"")+'"></i>').join("");
    $("nClues").textContent=history.length||"";
    pick(retry?.id??dishes.find(d=>!tried(d.id)).id,true);
    if(retry){
      const left=4-used();
      $("details").querySelector("p").textContent="Spilled! No clue. "+left+(left===1?" turn":" turns")+" left.";
    }
  }
  function newDinner(){
    history=[];spills=score=0;goal=draw();pantry();
  }
  function announce(msg,seconds=1.3){
    $("notice").textContent=msg;noticeEnd=journey.time+seconds;
  }
  function tally(){
    $("points").textContent=score+journey.points;
    $("fish").innerHTML=journey.fish.map(f=>'<svg class="'+(f.collected?"caught":"")+
      '" viewBox="0 0 32 23"><path fill="currentColor" d="M2 4L10 9Q20 -5 31 12Q20 27 10 15L2 20Z"/>'+
      '<circle cx="23" cy="10" r="2" fill="#352433"/></svg>').join("");
  }
  function hint(){
    $("tips").innerHTML=journey.moves&&journey.age>2.7?"":touch?
      "<b>Reach the pink bowl</b><br>Tap or hold the arrows":
      "<b>Reach the pink bowl · Fish are a bonus</b><br>Arrows or WASD to step · Wait for a gap";
  }
  function resize(){
    if(!stage)return;
    const deck=touch&&!thumbs.hidden&&!$("road").hidden&&matchMedia("(max-aspect-ratio: 13/10)").matches;
    stage.resize(deck?thumbs.getBoundingClientRect().top:innerHeight);
  }
  function loadStage(){
    if(stage)return true;
    try{
      stage=makeSupperStage($("scene"),$("fx"),cook);
      resize();
      return true;
    }catch(e){
      console.error(e);
      $("details").innerHTML="<h2>Kitchen unavailable</h2><p>Open this game with WebGL enabled to play.</p>";
      $("deliver").disabled=true;
      post("error");return false;
    }
  }
  function deliver(){
    if(mode!=="pantry"||paused||!loadStage())return;
    clear();journey=fresh(history.length+1);mode="road";feedback=null;
    lastFrame=0;debt=0;
    $("pantry").hidden=$("result").hidden=true;
    $("road").hidden=$("scene").hidden=$("fx").hidden=false;
    thumbs.hidden=!touch;resize();
    $("journey").textContent=turnLabel();
    $("carrying").textContent=choice.name;
    $("cargo").innerHTML=SupperCan(choice.id);
    $("notice").textContent="";
    hint();tally();stage.reset(journey,choice);stage.draw(journey,feedback);
    sound.play(choice.traits.includes("Pouch")?"pouch":"tin");
    if(journey.level>1)announce(["","","Watch the plates!","Here comes Nova!","Vacuum on the loose!"][journey.level],1.45);
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  function conclude(){
    mode="result";clear();
    const spilled=journey.state==="spill";
    score+=journey.points;
    if(spilled){
      spills++;
      if(used()<4)return pantry(choice);
    }else{
      history.push({food:choice,clue:feedback});
    }
    const turn=used();
    const win=feedback==="eat";
    won=won||win;
    const lost=!win&&turn===4;
    if(win)score+=Supper.points.dinner+(4-turn)*Supper.points.unused;
    const record=win&&score>best;
    if(record){
      best=score;
      try{localStorage.setItem("sot.supper.best",String(best))}catch{}
    }
    $("points").textContent=score;
    const desc=win?(spills===0?"Not a drop spilled!":"Spills on the way · "+spills):
      lost?"He wanted "+goal.brand+" "+goal.name+".":
      ["Rule out dishes with any of these traits.","One of these traits is right.","Two of these traits are right."][feedback];
    const heading=win?["","First try!","That’s the one!","Dinner is served!","Just in time!"][turn]:
      lost?"Still hungry!":feedback===0?"He’s burying it!":feedback===1?"One sniff…":"Two sniffs!";
    $("notice").textContent="";
    $("reveal").innerHTML='<small>'+(win?"Epsilon approves · "+turn+" / 4":
      lost?(spilled?"Spill · Out of turns":"Out of turns"):choice.brand+" · "+choice.name)+'</small><h2>'+heading+'</h2><p>'+desc+'</p>'+
      (win?'<p>'+choice.brand+" · "+choice.name+'</p>':lost?tags(goal):tags(choice))+
      '<div class="total">'+(win?(record?"New best! ":"Best "+best+" · ")+score+" pts":
        lost?score+" pts":"Clean delivery · +"+journey.points+" pts")+'</div>';
    $("home").hidden=!(win||lost);
    $("home").className=win&&!solo?"primary":"flat";
    $("next").className=win&&!solo?"flat":"primary";
    $("next").innerHTML=(win||lost?"Play again":"Back to cupboard")+' <svg><use href="#i-go"/></svg>';
    $("next").onclick=win||lost?newDinner:()=>pantry();
    $("result").hidden=false;
    if(win||lost)sound.play(win?"win":"lost");
  }
  function pause(book=false){
    if(paused||closed)return;
    paused=true;clear();sound.pause(true);
    $("app").inert=true;
    $("heading").textContent=book?"Clue book":"Dinner on hold";
    const previous=history.map(({food,clue})=>'<div class="record">'+SupperCan(food.id)+'<div><b>'+
      food.brand+' · '+food.name+'</b><br><span>'+food.traits.join(" · ")+'</span><strong>'+
      (clue==="eat"?"Clean bowl":meaning(clue))+'</strong></div></div>').join("");
    $("contents").innerHTML=(book?previous:"")+
      '<p><b>One craving, four turns.</b> Epsilon wants the same dinner all round. A spill costs one turn and gives no clue. You can try that dish again.</p>'+
      '<p><b>'+rule+'</b> If he buries it right away, nothing matches. If he eats, you win!</p>'+
      '<p>Lotus and Reserve always go untouched. A sniff still counts. He rarely goes for rabbit or Tiki chicken.</p>'+
      '<p><b>Reach the pink bowl.</b> '+(touch?
        'Tap an arrow for one step or hold to walk. Hold forward and tap a side arrow to dodge. You can still tap the floor to advance or swipe in any direction.':
        'Use the arrow keys or WASD. Hold to walk and tap a side direction to dodge.')+
      ' Step around old plates.</p>'+
      '<p><b>Bonus points.</b> Each new row earns 25. Gold fish and clean deliveries earn 100 each. A win earns 1,000 plus 650 per unused turn.'+(best?" Best score · "+best:"")+'</p>';
    $("resume").textContent=book?"Back to cupboard":"Resume";
    $("options").hidden=book;$("shade").hidden=false;
    $("shade").querySelector("section").scrollTop=0;
    $("resume").focus({preventScroll:true});
  }
  function resume(){
    $("app").inert=false;$("shade").hidden=true;paused=false;
    sound.pause(false);lastFrame=0;
  }
  $("resume").onclick=resume;$("home").onclick=$("back").onclick=home;
  $("pause").onclick=()=>pause();$("notes").onclick=()=>pause(true);
  $("restart").onclick=()=>{resume();newDinner()};
  $("sound").onclick=()=>{
    muted=!muted;volume();post("sound",{sound:!muted});sound.play("pick");
    if(solo)try{localStorage.setItem("sot.mute",+muted)}catch{}
  };
  $("deliver").onclick=deliver;
  const dirs={arrowup:[0,-1],w:[0,-1]," ":[0,-1],arrowdown:[0,1],s:[0,1],arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0]};
  // Each thumb owns its own hold. The most recent press takes priority,
  // so a side tap can interrupt a run without lifting the forward thumb.
  function highlight(){
    const active=new Set(held.values());
    for(const b of buttons)b.classList.toggle("pressed",active.has(b.dataset.dir));
  }
  function press(id,key){
    held.delete(id);held.set(id,key);
    repeat=.265;
    push(journey,...dirs[key]);
    highlight();
  }
  function release(id){
    if(!held.delete(id))return;
    highlight();
  }
  function canWalk(){return !paused&&mode==="road"&&journey.state==="walk"}
  thumbs.addEventListener("pointerdown",e=>{
    e.stopPropagation();
    const button=e.target.closest("button");
    if(!button||!canWalk()||e.button!==0)return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    press(e.pointerId,button.dataset.dir);
  });
  thumbs.addEventListener("pointermove",e=>{
    if(!held.has(e.pointerId))return;
    const button=document.elementFromPoint(e.clientX,e.clientY)?.closest("#thumbs button");
    if(button&&held.get(e.pointerId)!==button.dataset.dir)press(e.pointerId,button.dataset.dir);
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])
    thumbs.addEventListener(type,e=>release(e.pointerId));
  thumbs.addEventListener("click",e=>{
    // Keyboard and assistive clicks do not produce a pointerdown.
    const button=e.target.closest("button");
    if(button&&e.detail===0&&canWalk())push(journey,...dirs[button.dataset.dir]);
  });
  $("road").addEventListener("pointerdown",e=>{
    if(!canWalk()||contact||e.button!==0)return;
    e.preventDefault();$("road").setPointerCapture(e.pointerId);
    contact={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  $("road").addEventListener("pointerup",e=>{
    if(!contact||e.pointerId!==contact.id)return;
    const x=e.clientX-contact.x,y=e.clientY-contact.y;contact=null;
    if(Math.max(Math.abs(x),Math.abs(y))<16)push(journey,0,-1);
    else if(Math.abs(x)>Math.abs(y))push(journey,Math.sign(x),0);
    else push(journey,0,Math.sign(y));
  });
  for(const type of ["pointercancel","lostpointercapture"])
    $("road").addEventListener(type,e=>{if(contact?.id===e.pointerId)contact=null});
  addEventListener("keydown",e=>{
    const key=e.key.toLowerCase();if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(key==="escape"||key==="p"){
      e.preventDefault();if(!e.repeat)paused?resume():pause();return;
    }
    if(paused)return;
    if(mode==="road"&&dirs[key]){
      e.preventDefault();
      if(!e.repeat&&canWalk())press(key,key);
    }else if(mode==="pantry"){
      if(dirs[key]&&key!==" "){
        e.preventDefault();
        const [dx,dy]=dirs[key];
        let n=choice.id+(dx||dy*4);
        if(n===0&&dy<0)n=1;
        while(dishes[n-1]&&tried(n))n+=dx||dy;
        if(dishes[n-1])pick(n);
      }else if(/^[1-9]$/.test(key))pick(+key);
      else if((key==="enter"||key===" ")&&!e.repeat&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();deliver()}
      else if(key==="b")pause(true);
    }else if(mode==="result"&&key==="enter"&&!e.repeat&&!(e.target instanceof HTMLButtonElement))$("next").click();
  });
  addEventListener("keyup",e=>release(e.key.toLowerCase()));
  addEventListener("pointerdown",()=>sound.start(),true);
  addEventListener("keydown",()=>sound.start(),true);
  addEventListener("blur",clear);
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&!paused)pause()});
  addEventListener("resize",()=>{resize();if(journey)stage.draw(journey,feedback)});
  function event(name){
    const g=journey;
    if(name==="row"||name==="fish"||name==="serve")tally();
    if(name==="fish"){
      sound.play("fish"+g.fish.filter(f=>f.collected).length);
      g.catch={x:g.x,z:g.z,at:g.time};
    }else if(name==="spill"){
      clear();thumbs.hidden=true;sound.play("spill");$("tips").textContent="";
      announce((g.hit==="ball"?"Mind the ball!":g.hit==="vacuum"?"Oh, crumbs!":g.hit+"!")+" −1 turn",1.06);
    } else if(name==="plate")announce("Step around the plate",.84);
    else if(name==="side")announce(g.x<0?"Bowl to the right →":"← Bowl to the left",1);
    else if(name==="serve"){
      feedback=sniff(choice,goal);
      clear();thumbs.hidden=true;$("notice").textContent=$("tips").textContent="";sound.play("serve");
    } else if(name==="step"){
      sound.play("step");
      if(touch&&navigator.vibrate)navigator.vibrate(8);
    }
  }
  function tick(dt){
    const g=journey,t=g.age;
    // Repeat only at rest. A release never leaves an automatic step queued.
    if(held.size&&g.state==="walk"&&(repeat-=dt)<=0&&!g.step&&!g.queue.length){
      push(g,...dirs[Array.from(held.values()).at(-1)]);
      repeat=limits.step;
    }
    update(g,dt,event);
    if(g.state==="walk"){
      const call=(g.time-.67)%(8-.85*g.level);
      if(g.time>=.67&&call<dt)sound.play("meow");
      if(g.moves&&g.age>2.7&&$("tips").textContent)hint();
      if(g.time>noticeEnd&&$("notice").textContent)$("notice").textContent="";
    }
    if(g.state==="serve"&&mode==="road"){
      if(t<1.43&&g.age>=1.43)sound.play(feedback==="eat"?"eat":feedback?"sniff":"bury");
      if(feedback===2&&t<2.09&&g.age>=2.09)sound.play("sniff");
      if(feedback!=="eat"&&t<2.86&&g.age>=2.86)sound.play("meow");
    }
  }
  function frame(now){
    if(closed)return;
    requestAnimationFrame(frame);
    const dt=lastFrame?Math.min(.09,(now-lastFrame)/1000):0;lastFrame=now;
    if(paused)return;
    sound.score(mode,journey);
    if(!journey)return;
    debt+=dt;
    while(debt>=limits.tick){tick(limits.tick);debt-=limits.tick}
    stage.draw(journey,feedback);
    // Settle once after the animation. A spill can return directly to the cupboard.
    if(mode==="road"&&((journey.state==="spill"&&journey.age>=1.06)||
      (journey.state==="serve"&&journey.age>=3.02)))conclude();
  }
  volume();newDinner();requestAnimationFrame(frame);
  post("ready");
  setTimeout(loadStage,240);
})();
