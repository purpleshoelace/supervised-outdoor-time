'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),footer=document.querySelector('footer');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let scene,mode,playing,t,split,engine,dirty,previous,start,frames,resolution;
const sides=[$('left'),$('right')],motion=$('motion'),wipe=$('wipe');
const looks=[...skins,realistic,realistic,realistic];
const modeName=()=>mode===1?'Split':'Solo '+(mode?'B':'A');
for(const side of sides)
  ['Original','Needle Felt','Animated Film','Realistic','Maximum Realism'].forEach((label,i)=>side.add(new Option(label,i)));

function invalidate(){
  dirty=true;
  start=0;
  $('meter').textContent=modeName()+(playing?' · … FPS':' · Paused');
}
function move(value){
  split=Math.max(0,Math.min(1,value));
  $('line').style.left=100*split+'%';
  wipe.setAttribute('aria-valuenow',Math.round(100*split));
  dirty=true;
}
function buttons(group,index,choose){
  [...$(group).children].forEach((button,i)=>{
    button.setAttribute('aria-pressed',i===index);
    button.onclick=()=>{choose(i);update()};
  });
}
function update(){
  buttons('scenes',scene,i=>{scene=i;t=2.19;$('zoom').value=100});
  buttons('solo',mode,i=>mode=i);
  for(const side of sides){
    const label=side.previousElementSibling;
    label.textContent=side.selectedOptions[0].text;
    label.classList.toggle('long',label.textContent.length>14);
  }
  $('pose').hidden=scene>1;
  document.querySelector('h1').hidden=scene<2;
  wipe.hidden=mode!==1;
  motion.setAttribute('aria-label',playing?'Pause motion':'Play motion');
  motion.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path style="fill:currentColor" d="'+
    (playing?'M6 5h4v14H6zM14 5h4v14h-4z':'M6 4v16l13-8z')+'"/></svg>';
  $('detail').disabled=$('soft').disabled=!sides.some((s,i)=>(mode===1||mode===2*i)&&+s.value>=2);
  invalidate();
}
function reset(){
  $('pose').value='front';scene=0;mode=1;t=2.19;playing=!reduced;
  resolution=matchMedia('(pointer:coarse)').matches?1.8:2;
  sides[0].value=0;sides[1].value=3;
  $('zoom').value=100;$('soft').value=58;$('detail').value=75;
  move(.5);update();
}
function expand(full){
  footer.hidden=full;
  $('back').hidden=!full;
  $(full?'back':'expand').focus({preventScroll:true});
  invalidate();
}
$('reset').onclick=reset;
$('expand').onclick=()=>expand(true);
$('back').onclick=()=>expand(false);
motion.onclick=()=>{playing=!playing;update()};
document.onkeydown=e=>{if(e.key==='Escape'&&footer.hidden)expand(false)};
$('pose').onchange=()=>{t=2.19;update()};
footer.oninput=update;
footer.onchange=update;
const drag=e=>{
  const rect=wipe.getBoundingClientRect();
  move((e.clientX-rect.x)/rect.width);
};
wipe.onpointerdown=e=>{if(e.isPrimary){wipe.setPointerCapture(e.pointerId);drag(e)}};
wipe.onpointermove=e=>{if(wipe.hasPointerCapture(e.pointerId))drag(e)};
wipe.onkeydown=e=>{
  const at={ArrowLeft:split-.025,ArrowRight:split+.025,Home:0,End:1}[e.key];
  if(at!=null){e.preventDefault();move(at)}
};
new ResizeObserver(invalidate).observe(canvas);
document.onvisibilitychange=()=>{previous=0;invalidate()};
function draw(now){
  if(playing||dirty){
    if(playing&&previous)t+=Math.min(.08,(now-previous)/1000);
    const {camera,state,paint}=compose(scene,t,canvas.clientWidth/canvas.clientHeight,$('zoom').value/100,$('pose').value);
    const boundary=mode===1?split:mode===0?1:0;
    for(const i of [0,1]){
      const start=i?boundary:0,end=i?1:boundary;
      if(start===end)continue;
      const look=+sides[i].value;
      engine.setSkin(looks[look]);
      Object.assign(state,{start,end,resolution,level:Math.max(0,look-1),softness:$('soft').value/100,detail:$('detail').value/100});
      engine.frame(camera,state,paint);
    }
    if(!canvas.dataset.ready)$('notice').hidden=true;
    if(!canvas.dataset.ready)canvas.dataset.ready='true';
    dirty=false;
    if(!start){start=now;frames=0}
    else frames++;
    if(playing&&now-start>=1100){
      const fps=frames*1000/(now-start);
      $('meter').textContent=modeName()+' · '+Math.round(fps)+' FPS · '+(canvas.width/canvas.clientWidth).toFixed(1)+'×';
      if(fps<25)resolution=Math.max(1,resolution-.2);
      if(fps>52&&resolution<1.8)resolution=Math.min(1.8,resolution+.1);
      start=now;frames=0;
    }
  }
  previous=now;
  requestAnimationFrame(draw);
}
function fail(){
  $('notice').hidden=false;
  $('notice').textContent='Rendering stopped. Reload in a browser with WebGL 2 enabled.';
}
canvas.addEventListener('webglcontextlost',fail);
window.addEventListener('error',fail);
reset();
engine=renderer(canvas,skins[0]);
requestAnimationFrame(draw);
