(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const show=(id,on)=>$(id).hidden=!on;
  const label=(id,text)=>{if($(id).textContent!==String(text))$(id).textContent=text};
  const icon=(id,ref)=>$(id).querySelector('use').setAttribute('href','#'+ref);
  const {sin,cos,abs,max,min,PI}=Math;
  const args=new URLSearchParams(location.search),embedded=parent!==window;
  const send=(type,data={})=>{if(embedded)parent.postMessage({type,...data},'*')};
  // Only the house can award Window Seat. On a direct visit, require the
  // same saved hearts and route a locked rider back to the adventure.
  let unlocked=embedded;
  if(!embedded){
    try{
      const saved=JSON.parse(localStorage.getItem('sot.adventure.v1'));
      const total=Object.values(saved?.done||{}).reduce((t,n)=>t+(Number.isSafeInteger(n)&&n>0&&n<=100?n:0),0);
      unlocked=total>=25;
    }catch{}
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const course=makeCourse(),{at,clamp,mix,end}=course;
  const T=THREE,V=T.Vector3,scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.09,350);
  const renderer=new T.WebGLRenderer({canvas:$('ride'),antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0x4298db);
  const fog=new T.FogExp2(0xcfe1e8,.0104);scene.fog=fog;
  const light=new T.HemisphereLight(0xfff8f1,0xffdfcd,1.85);
  const sun=new T.DirectionalLight(0xfff4dc,2.05);
  scene.add(light,sun,sun.target);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.5,far:105});
  const mobile=matchMedia('(pointer:coarse)').matches;
  sun.shadow.mapSize.setScalar(mobile?1024:2048);
  sun.shadow.normalBias=.022;sun.shadow.bias=-.00014;sun.castShadow=true;
  const hood=buildNeighborhood(scene,course),sound=makeLunchAudio();
  const group=new T.Group();scene.add(group);
  let booth;
  const view=$('fx').getContext('2d'),map=$('map').getContext('2d');
  let w,h,portrait,pixel=1,quality=1;
  function size(){
    w=innerWidth;h=innerHeight;portrait=w<=h;cam.aspect=w/h;
    pixel=Math.min(devicePixelRatio||1,2,Math.sqrt(2150000/(w*h)))*quality;
    renderer.setPixelRatio(pixel);renderer.setSize(w,h,false);
    view.canvas.width=w*pixel;view.canvas.height=h*pixel;
    view.setTransform(pixel,0,0,pixel,0,0);
  }
  addEventListener('resize',size);size();
  const players=['Epsilon','Nova','Eylem','Brian'],models={};
  const tint={Epsilon:'#ffa322',Nova:'#ff739d',Brian:'#65b4ff',Eylem:'#32e3c4'};
  const texture=(draw)=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    draw(canvas.getContext('2d'));
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
  };
  const blob=texture(g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#10163199');grad.addColorStop(.53,'#10163166');grad.addColorStop(1,'#10163100');
    g.fillStyle=grad;g.fillRect(0,0,128,128);
  });
  const shadowMat=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false});
  const shadowGeo=new T.PlaneGeometry(1.32,2.7).rotateX(-PI/2);
  for(const name of players){
    const m=models[name]=makeRider(name);
    m.shadow=new T.Mesh(shadowGeo,shadowMat);m.shadow.position.y=.056;
    m.group.add(m.shadow);scene.add(m.group);
    const ring=new T.Mesh(new T.TorusGeometry(1,.028,5,48),new T.MeshBasicMaterial({color:0xffdc51,transparent:true}));
    ring.rotation.x=-PI/2;ring.visible=false;group.add(ring);m.ring=ring;
  }
  const gold=new T.MeshStandardMaterial({color:0xffb224,roughness:.48,metalness:.08});
  const stripe=new T.MeshStandardMaterial({color:0xff6d34});
  const badge=new T.MeshBasicMaterial({map:texture(g=>{
    g.fillStyle='#132a49';g.beginPath();g.arc(64,64,62,0,PI*2);g.fill();
    g.fillStyle='#fff3cd';g.font='900 112px Arial';g.textAlign='center';g.fillText('?',64,103);
  }),alphaTest:.4});
  const bag=new T.Group(),parcel=new T.Mesh(new T.BoxGeometry(.86,.83,.56),gold);bag.add(parcel);
  const handle=new T.Mesh(new T.TorusGeometry(.19,.045,6,20),stripe);handle.position.y=.4;bag.add(handle);
  const flap=new T.Mesh(new T.BoxGeometry(.91,.14,.62),stripe);flap.position.y=.36;bag.add(flap);
  for(const side of [-1,1]){
    const disk=new T.Mesh(new T.PlaneGeometry(.54,.54),badge);
    disk.position.set(0,-.04,.283*side);disk.rotation.y=side===1?0:PI;bag.add(disk);
  }
  const packages=Array.from({length:9},()=>{
    const o=bag.clone(),shadow=new T.Mesh(shadowGeo,shadowMat);shadow.scale.set(1,1,.56);group.add(o,shadow);
    return {o,shadow};
  });
  const jamGeo=new T.SphereGeometry(1,12,6),jamMat=new T.MeshStandardMaterial({color:0xa71a60});
  const jamPool=Array.from({length:10},()=>{
    const o=new T.Mesh(jamGeo,jamMat);o.scale.set(1.04,.104,.87);group.add(o);return o;
  });
  const held=new Set(),controls={steer:0,drift:false,use:false};
  let chosen=args.get('cat')==='Nova'?'Nova':'Epsilon';
  let stage='menu',paused=false,muted=args.get('sound')==='0',race,everWon=false;
  let clock=0,timer=0,elapsed=0,last=performance.now(),message='',fade=0,boost=0;
  let follow=null,localBest=null,slow=0,goTime=0,starting=0;
  const recordKey='sot.lunch.best.v1';
  try{localBest=Number(localStorage.getItem(recordKey))||null}catch{}
  const fmt=t=>{const cs=Math.round(t*100);return Math.floor(cs/6000)+':'+((cs%6000)/100).toFixed(2).padStart(5,'0')};
  const ord=['','st','nd','rd','th'];
  function notify(id,text){
    sound.fx(id);message=text;fade=1.02;
  }
  function select(name) {
    chosen=name;
    for(const key of players.slice(0,2))$(key).setAttribute('aria-pressed',name===key);
    race=makeLunchRace(course,name,notify);
  }
  function resetInput(){
    held.clear();controls.steer=0;controls.drift=controls.use=false;
    document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
  }
  function switchScreen(next){
    stage=next;timer=0;paused=false;
    const score=stage==='won'||stage==='lost',menu=stage==='menu';
    show('menu',menu);show('result',score);show('hud',!score&&!menu);show('shade',false);
    show('pause',!score);icon('pause',menu?'help':'bars');
    $('pause').setAttribute('aria-label',menu?'How to race':'Pause race');
    group.visible=!score&&!menu;hood.street.visible=hood.sky.visible=!score;
    $('menu').inert=$('hud').inert=false;scene.fog=score?null:fog;
    if(booth)booth.group.visible=score;
    if(next==='menu'||next==='count'){
      follow=null;elapsed=fade=boost=0;
      for(const m of Object.values(models)){
        m.podium(false);m.shadow.visible=true;m.group.visible=true;m.ring.visible=false;
      }
      if(next==='count'){
        resetInput();select(chosen);starting=3;sound.fx('bell');goTime=0;
      }
    }
    sound.update(next);
  }
  function begin(){
    if(!unlocked){exit();return}
    sound.unlock();switchScreen('count');render(0);
  }
  function result(){
    const hero=race.order()[0],me=race.me,win=me===hero;
    everWon ||= win;
    if(!booth)booth=makeBooth(scene);
    switchScreen(win?'won':'lost');
    sound.fx(stage);resetInput();
    for(const [key,m] of Object.entries(models)){
      m.group.visible=key===hero.name;m.podium(true);m.shadow.visible=false;
    }
    label('place',me.rank+ord[me.rank]+' place');
    label('finishText',hero.name+' gets the sunny window seat!');
    label('yourTime',fmt(me.done));
    const best=!localBest||localBest>me.done;
    if(best){localBest=me.done;try{localStorage.setItem(recordKey,String(me.done))}catch{}}
    $('record').innerHTML=(best?'New best':'Best time')+'<b>'+fmt(localBest)+'</b>';
    if(!embedded)document.querySelector('#result .back').textContent='Choose rider';
  }
  function exit(){
    resetInput();sound.update('pause');
    if(embedded)send('lunch-exit',{won:everWon||race.me.done>0&&race.me.rank===1});
    else if(stage==='menu')location.href='../../index.html';
    else{select(chosen);switchScreen('menu')}
  }
  function pause(value){
    if(!['race','count','menu'].includes(stage))return;
    paused=value;resetInput();show('shade',value);
    $('menu').inert=value;$('hud').inert=value;
    const help=stage==='menu';
    show('pauseOptions',!help);
    label('resume',help?'Got it':'Resume');
    $('guide').querySelector('h2').textContent=help?'How to race':'Paused';
    icon('pause',value?'fast':help?'help':'bars');
    $('pause').setAttribute('aria-label',value?'Resume':help?'How to race':'Pause race');
    sound.update(paused?'pause':stage);
    if(value)$('resume').focus({preventScroll:true});
    last=performance.now();
  }
  function mute(){
    sound.mute(muted);icon('audio',muted?'mute':'sound');
    $('audio').setAttribute('aria-label',muted?'Turn on sound':'Mute');
  }
  $('audio').onclick=()=>{muted=!muted;mute();sound.unlock();sound.fx('click');send('lunch-sound',{sound:!muted})};
  $('pause').onclick=()=>pause(!paused);$('resume').onclick=()=>pause(false);
  for(const id of ['start','again','restart'])$(id).onclick=()=>{pause(false);begin()};
  for(const button of document.querySelectorAll('.back'))button.onclick=exit;
  for(const id of players.slice(0,2))$(id).onclick=()=>{sound.unlock();sound.fx('click');select(id)};
  if(!embedded)document.querySelector('#pauseOptions .back').textContent='Choose rider';
  show('riders',!embedded&&unlocked);
  if(!unlocked){
    const choices=document.querySelector('#menu .choices');
    choices.querySelector('.back').hidden=true;
    const badge=document.createElement('div');
    badge.className='locked';
    badge.textContent='Earn 25 hearts, then rub an orange bike in the garage.';
    choices.prepend(badge);label('start','Go to the house');
  }
  const keyMap={ArrowLeft:'left',ArrowRight:'rightKey',KeyA:'left',KeyD:'rightKey',ShiftLeft:'drift',ShiftRight:'drift',Space:'item'};
  function press(id,on){
    $(id).classList.toggle('held',on);
    if(on)held.add(id);else held.delete(id);
    if(on&&id==='item'&&stage==='race')controls.use=true;
    controls.steer=Number(held.has('rightKey'))-Number(held.has('left'));
    controls.drift=held.has('drift');
  }
  for(const id of new Set(Object.values(keyMap))){
    const b=$(id);
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(id,true)};
    b.onpointercancel=b.onlostpointercapture=b.onpointerup=()=>press(id,false);
    b.oncontextmenu=e=>e.preventDefault();
  }
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      e.preventDefault();if(!e.repeat)pause(!paused);return;
    }
    if(paused)return;
    if((e.code==='Enter'||e.code==='Space')&&stage==='menu'&&document.activeElement.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)begin();return;
    }
    if(stage==='menu'&&!embedded&&unlocked&&['ArrowLeft','ArrowRight'].includes(e.code))select(e.code==='ArrowLeft'?'Epsilon':'Nova');
    const id=keyMap[e.code];
    if(id&&['race','count'].includes(stage)){
      e.preventDefault();if(!e.repeat)press(id,true);
    }
  });
  addEventListener('keyup',e=>{if(keyMap[e.code])press(keyMap[e.code],false)});
  function background(){resetInput();if(stage==='race'||stage==='count')pause(true)}
  addEventListener('blur',background);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
  $('ride').addEventListener('webglcontextlost',unavailable);
  function placeModel(m,f,angle=0) {
    m.group.position.copy(f.p);m.group.rotation.set(f.slope,f.yaw+angle,0,'YXZ');
  }
  const target=new V(),sunPos=new V(-22,31,19);
  function frameScene(fov,shiftX,shiftY=0){
    cam.fov=fov;cam.clearViewOffset();
    if(shiftX||shiftY)cam.setViewOffset(w,h,-shiftX*w,-shiftY*h,w,h);
    cam.updateProjectionMatrix();cam.lookAt(target);
  }
  function menu(){
    const names=race.riders.map(r=>r.name);
    const spots=portrait?[[2.1,-.01,-.18],[.09,.87,-.1],[-1.27,-1.68,-.25],[-3.09,-1.04,-.16]]:
      [[2.12,.04,-.17],[.97,.21,-.21],[-.64,-2.95,-.47],[-1.52,.29,-.17]];
    const origin=at(2.12,0);
    names.forEach((name,i)=>{
      const m=models[name],q=spots[i];placeModel(m,at(q[0],q[1]),q[2]);
      m.animate(clock,i+1,.024*sin(clock*2.2+i),0,0,false);
    });
    const move=reduced?0:sin(clock*.44)*.08;
    cam.position.copy(origin.p).addScaledVector(origin.d,portrait?4.55:3.15)
      .addScaledVector(origin.side,portrait?.12:1.73+move);cam.position.y+=portrait?1.46:1.19+move*.27;
    target.copy(origin.p);target.y+=portrait?.95:.84;
    frameScene(portrait?55:clamp(55/cam.aspect,37,52),portrait?0:.176,portrait?-.01:.018);
    sun.target.position.copy(origin.p);sun.position.copy(origin.p).addScaledVector(origin.d,21).addScaledVector(origin.side,-17);sun.position.y+=26;
    hood.update(0,cam);
  }
  function cafe(){
    const m=models[race.order()[0].name];
    m.group.position.set(0,0,0);m.group.rotation.set(0,PI,0);
    m.animate(clock,0,0,0,0,true);booth.update(clock);
    cam.position.set(.07,1.69,2.65);target.set(0,1.39,0);
    frameScene(portrait?47:35,portrait?0:.194,portrait?-.19:0);
    sun.target.position.set(0,1,0);sun.position.set(-14,21,16);
    if(!reduced&&timer<4.5)confetti(timer);
  }
  function courseObjects(s){
    let n=0;
    for(const box of race.boxes){
      if(box.taken||box.s<s-4||box.s>s+126||n>=packages.length)continue;
      const {o,shadow}=packages[n++],f=at(box.s,box.x,.984+.12*sin(4.8*clock+box.lane));
      o.visible=shadow.visible=true;o.position.copy(f.p);
      o.rotation.set(0,f.yaw+.61*sin(clock*2.66+box.lane),.096*sin(clock*3.4+box.lane));
      shadow.position.copy(at(box.s,box.x,.068).p);
    }
    while(n<packages.length){const p=packages[n++];p.o.visible=p.shadow.visible=false}
    jamPool.forEach((o,i)=>{
      const j=race.jams[i];o.visible=!!j;
      if(j){const f=at(j.s,j.x,.04);o.position.copy(f.p);o.rotation.set(f.slope,f.yaw,0,'YXZ')}
    });
  }
  function racing(dt) {
    const r=race.me,s=r.s,f=at(s,r.x),goal=stage==='finish';
    boost+=((r.boost>0?1:0)-boost)*(1-Math.exp(-dt*7));
    for(const a of race.riders){
      const m=models[a.name],o=at(a.s,a.x);
      m.group.visible=a.s-s>-9&&a.s-s<153;
      placeModel(m,o,-a.vx*.032-a.lean*.22*a.drift+a.shake*.36*sin(clock*45));
      m.animate(clock,a.phase,a.lean,a.v,min(1,a.boost*3.3),a.done>0&&a.rank===1);
      m.ring.visible=a.pulse>0;
      if(a.pulse){
        m.ring.position.copy(o.p);m.ring.position.y+=.6;
        m.ring.scale.setScalar((.75-a.pulse)*12);m.ring.material.opacity=a.pulse*1.35;
      }
    }
    courseObjects(s);
    const u=at(s-1.34),v=at(s+3.2);
    const direction=u.d.clone().lerp(v.d,.34).normalize();
    const shake=reduced?0:r.shake*.11*sin(clock*82);
    const intro=stage==='count'?max(0,1-timer/2.49):0;
    let aim=f.p.clone().addScaledVector(direction,-(portrait?5.7:4.58)-intro*2-.024*r.v)
      .addScaledVector(f.side,-r.x*.102-r.vx*.061+shake+intro*1.7);
    aim.y+=2.18+intro*1.36+(portrait?.33:0);
    if(goal) {
      const t=min(1,timer/1.7);
      aim.copy(f.p).addScaledVector(f.d,-5*cos(t*PI*.88)).addScaledVector(f.side,4.4*sin(t*PI*.88));
      aim.y+=2.49-t*.97;
    }
    if(!follow||follow.distanceToSquared(aim)>20)follow=aim;
    else follow.lerp(aim,1-Math.exp(-dt*(goal?16:19)));
    cam.position.copy(follow);
    target.copy(f.p).addScaledVector(direction,goal?.1:3.65);
    if(portrait)target.addScaledVector(f.side,.91*intro);
    target.y+=goal?1:.89+intro*.49;
    const base=portrait?70+intro*4:clamp(78/cam.aspect,53,66);
    frameScene(base+(reduced?0:boost*6.8+r.v*.16),0,portrait?.044:.04);
    if(!reduced&&!goal)cam.rotateZ(r.lean*.054);
    hood.update(s,cam);
    sun.target.position.copy(at(s+6).p);sun.position.copy(sun.target.position).add(sunPos);
    light.intensity=1.85*(.65+.35*hood.shade(s));
    hud();
  }
  // Short-lived labels identify the riders at the start and on close passes.
  function competitors(){
    if(stage==='finish')return;
    const size=clamp(w*.0118,11,17),placed=[];
    view.save();
    view.font='800 '+size+'px Round, sans-serif';view.textAlign='center';view.textBaseline='middle';
    for(const a of race.riders.slice(1).sort((a,b)=>a.s-b.s)){
      const gap=a.s-race.me.s;
      if(gap<.38||gap>28||(race.time>6.5&&gap>10))continue;
      const p=at(a.s,a.x,a.i===1?1.89:2.27).p.project(cam);
      const x=(p.x+1)*w*.5,wide=view.measureText(a.name).width+size*1.4;
      let y=(1-p.y)*h*.5-size*.8;
      for(const other of placed)if(abs(other.x-x)<wide&&abs(other.y-y)<size*2)y=other.y-size*2.05;
      if(x<wide*.52||x>w-wide*.52||y<h*.175||y>h*.68)continue;
      placed.push({x,y});
      view.globalAlpha=race.time<5?.96:.81;
      view.fillStyle='#11263f';view.beginPath();view.roundRect(x-wide/2,y-size*.86,wide,size*1.67,size*.67);view.fill();
      view.fillStyle=tint[a.name];view.fillText(a.name,x,y);
      view.beginPath();view.moveTo(x-4,y+size*.86);view.lineTo(x+4,y+size*.86);view.lineTo(x,y+size*1.25);view.fill();
    }
    view.restore();
  }
  function minimap(){
    map.clearRect(0,0,280,338);map.lineJoin=map.lineCap='round';
    const xy=p=>[32+p.x*.301,296+p.z*.301];
    map.beginPath();
    for(let s=0;s<end;s+=4)map.lineTo(...xy(course.pos(s)));
    map.strokeStyle='#0f243cd9';map.lineWidth=22;map.stroke();
    map.strokeStyle='#fff8e4';map.lineWidth=11;map.stroke();
    for(const a of [...race.riders].reverse()){
      const [x,y]=xy(course.pos(min(a.s,end)));
      map.fillStyle=tint[a.name];map.strokeStyle='#10253c';map.lineWidth=4;
      map.beginPath();map.arc(x,y,a.i?9:14,0,PI*2);map.fill();map.stroke();
      if(!a.i){map.strokeStyle='white';map.lineWidth=3;map.stroke()}
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      map.fillStyle=(i+j)%2?'#10253c':'#fff';
      map.fillRect(169+i*10,5+j*10,10,10);
    }
  }
  function confetti(t){
    for(let i=0;i<92;i++){
      const x=(i*.618%1)*w+sin(i+t*3)*35;
      const y=h*((t*(.32+i%6*.037)-((i*.2759)%1)*1.13));
      view.save();view.translate(x,y);view.rotate(t*6+i);
      view.fillStyle=['#ffda48','#ff6938','#31e8ce','#fffdfa'][i%4];view.fillRect(-5,-3,13,7);view.restore();
    }
  }
  function effects(r){
    if(reduced)return;
    if(boost>.09){
      view.save();view.translate(w*.5,h*.47);
      for(let i=0;i<56;i++){
        const angle=i*2.39996,a=cos(angle)*w,b=sin(angle)*h;
        const u=.36+((i*.293+clock*1.65)%1)*.33;
        view.strokeStyle='rgba(255,255,221,'+boost*(.13+i%5*.061)+')';view.lineWidth=1+i%4;
        view.beginPath();view.moveTo(a*u,b*u);view.lineTo(a*(u+.08),b*(u+.08));view.stroke();
      }
      view.restore();
    }
    if(r.drift>.05||boost>.09){
      const point=at(r.s-.61,r.x,.18).p.project(cam);
      for(let i=0;i<24;i++) {
        const p=(i*.1824+clock*3)%1;
        const x=(point.x+1)*w*.5+((i%2?1:-1)*p*.094+sin(i)*.02)*h;
        const y=(1-point.y)*h*.5+(p*p*.092-sin(i*2)*p*.054)*h;
        view.fillStyle=boost>.09||r.drift>.47?i%3?'#ffcc35':'#fffdb6':'#40fff1';
        view.fillRect(x,y,4*(1-p)+1,9*(1-p)+1);
      }
    }
  }
  let lastPower;
  function hud(){
    const r=race.me,p=clamp(r.s/end,0,1),goal=stage==='finish';
    label('rank',r.rank);label('ord',ord[r.rank]);label('km',Math.round(r.v*3.6));
    label('street',course.street(r.s));label('time',fmt(r.done||race.time));
    $('distance').style.transform='scaleX('+p+')';$('marker').style.left=p*100+'%';
    const n=course.turns.find(t=>t.s>r.s+2&&t.s-r.s<58);
    show('nav',!!n||p>.925);
    if(n){
      icon('nav','right');$('nav').classList.toggle('left',n.dir<0);
      label('turn',n.name+' · '+Math.round(n.s-r.s)+' m');
    }else if(p>.925){
      icon('nav','flag');$('nav').classList.remove('left');
      label('turn',max(0,Math.round(end-r.s))+' m');
    }
    show('drive',!goal);show('count',goal||stage==='count'||goTime>0);
    label('count',goal?'Finish!':stage==='count'?starting:'Go!');
    $('count').style.scale=stage==='count'?1+.18*max(0,1-(timer%.84)*4):1;
    show('charge',r.drift>0||r.wind>0);
    const bar=$('charge').firstElementChild;
    bar.style.transform='scaleX('+max(r.drift,r.wind)+')';
    bar.style.background=r.drift>=.47?'var(--lemon)':'var(--mint)';
    const hint=r.s>117&&r.s<142?'Grab a lunch bag!':r.s>53&&r.s<74?'Ride over the arrows!':'';
    label('toast',goal?'':fade>0?message:r.drift>.47?'Release!':r.wind>.2?'Drafting':hint);
    if(lastPower!==r.power){
      lastPower=r.power;
      $('item').classList.toggle('ready',!!r.power);
      icon('item',r.power||'help');$('item').querySelector('span').textContent=r.power||'Item';
      $('item').setAttribute('aria-label',r.power?'Use '+r.power:'No item yet');
    }
    cam.updateMatrixWorld();minimap();effects(r);competitors();
    if(goal&&!reduced)confetti(timer);
  }
  function update(dt){
    timer+=dt;clock+=dt;goTime-=dt;fade-=dt;
    if(stage==='count'){
      const n=3-Math.floor(timer/.84);
      if(n!==starting){
        starting=n;
        if(n<1){switchScreen('race');sound.fx('go');goTime=.74}
        else sound.fx('bell');
      }
    }
    if(stage==='race'||stage==='finish'){
      elapsed+=dt*(stage==='finish'?.43:1);
      while(elapsed>=1/90){
        race.step(1/90,controls);elapsed-=1/90;
        if(race.me.done&&stage==='race'){switchScreen('finish');sound.fx('finish')}
      }
      if(stage==='finish'&&timer>=1.97)result();
    }
    const a=race.me;
    sound.update(stage,a.v,a.s/end,a.drift,boost);
  }
  function render(dt){
    view.clearRect(0,0,w,h);light.intensity=1.85;
    if(stage==='menu')menu();
    else if(stage==='won'||stage==='lost')cafe();
    else racing(dt);
    renderer.render(scene,cam);
  }
  function animate(now){
    const gap=(now-last)*.001;last=now;
    if(!paused&&!document.hidden){
      const dt=clamp(gap,0,.13);
      // On slower graphics hardware, keep the controls responsive by lowering
      // pixel cost, then use the baked contact shadows alone if necessary.
      if(stage==='race'||stage==='count'){
        slow=clamp(slow+(gap>.035?1:-.45),0,27);
        if(slow>=27){
          if(quality>.74){quality*=.85;size()}
          else if(renderer.shadowMap.enabled){renderer.shadowMap.enabled=false;sun.castShadow=false}
          slow=0;
        }
      }
      update(dt);render(dt);
    }
    requestAnimationFrame(animate);
  }
  mute();select(chosen);switchScreen('menu');render(0);
  show('loading',false);show('ui',true);send('lunch-ready');
  last=performance.now();requestAnimationFrame(animate);
})();
