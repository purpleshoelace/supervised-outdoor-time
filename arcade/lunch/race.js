// Fixed-step, course-relative cycle dynamics. Left/right action is always
// relative to the road. Holding a good line around a bend shortens the ride.
window.makeLunchRace=function(course,player,emit) {
  const {at,bend,end,pads,bags,hazards,clamp}=course;
  const {abs,min,max,sign,sin}=Math;
  const lanes=[-.86,1.09,-2.66,2.7],grid=[-3.3,-2.6,-.72,-1.42];
  const riders=[player,player==='Nova'?'Epsilon':'Nova','Eylem','Brian'].map((name,i)=>({
    i,name,s:grid[i],x:lanes[i],vx:0,v:0,lean:0,phase:i*1.7,wind:0,slip:0,
    drift:0,holding:false,boost:0,bump:0,power:'',wait:0,done:0,
    pulse:0,shake:0,rank:[4,3,1,2][i],skill:Math.random(),seed:Math.random()*10
  }));
  let time=0;
  const me=riders[0],jams=[],boxes=bags.flatMap((s,index)=>[-2.65,0,2.65].map((x,lane)=>({s,x,index,lane,taken:false})));
  const order=()=>riders.slice().sort((a,b)=>(a.done&&b.done)?a.done-b.done:b.s-a.s);
  const play=(r,id,phrase='')=>{if(!r.i)emit(id,phrase)};
  function boost(r,amount,label){
    r.boost=min(3.6,r.boost+amount);r.v=min(r.v+2.8,27);
    play(r,'turbo',label);
  }
  function hit(r,strength,label){
    if(r.bump>0||r.done||r.boost>.7)return;
    r.v*=strength;r.bump=1.16;r.shake=.46;r.drift=0;r.wind=0;
    play(r,'bonk',label);
  }
  function use(r){
    if(!r.power||r.done)return;
    if(r.power==='Espresso')boost(r,2.45,'Espresso!');
    if(r.power==='Jam'){
      jams.push({s:r.s-1.48,x:r.x,owner:r.i,life:8.6});
      play(r,'jam','Jam dropped!');
    }
    if(r.power==='Bell'){
      r.pulse=.72;r.boost=max(r.boost,.6);
      let hits=0;
      for(const rival of riders)if(rival!==r&&rival.s>=r.s-2&&rival.s<r.s+36&&!rival.done){
        hit(rival, .59,r.name+' rang the bell!');hits++;
      }
      play(r,'ring',hits?'Clear the way!':'Ding ding!');
    }
    r.power='';
  }
  // Computers choose an entry/exit line, then react to obstacles and other
  // racers. Each has slightly different cornering, risk and sprint behaviour.
  function autopilot(r,curve) {
    const i=r.i;
    let target=clamp(1.38*sin(time*.69+r.seed)+(i-2)*1.45+curve*34,-3.18,3.18);
    const ahead=(s,lo,hi)=>s-r.s>lo&&s-r.s<hi;
    const pad=pads.find(([s])=>ahead(s,-1,30));
    if(pad&&sin(r.seed+pad[0])>.26)target=pad[1];
    if(!r.power&&!pad) {
      const pack=boxes.filter(b=>!b.taken&&ahead(b.s,-.1,18));
      if(pack.length)target=pack.reduce((a,b)=>abs(b.x-r.x)<abs(a.x-r.x)?b:a).x;
    }
    function avoid(x) {
      if(abs(target-x)<1.18)target=x+(x>1?-1:x<-1?1:r.x>=x?1:-1)*1.64;
    }
    for(const [s,x] of hazards)if(ahead(s,-.3,12+4*r.skill))avoid(x);
    for(const b of jams)if(ahead(b.s,0,9))avoid(b.x);
    for(const a of riders)if(a!==r&&ahead(a.s,.1,4.4)&&abs(a.x-r.x)<1.25)avoid(a.x);
    if(r.wait<=0&&r.power){
      const bell=r.power==='Bell'&&riders.some(a=>a.s>r.s&&a.s<r.s+27);
      if(bell||r.power!=='Bell'||r.wait< -2.5)use(r);
    }
    return clamp((target-r.x)*.57-r.vx*.07+curve*5.6,-1,1);
  }
  function step(dt,controls){
    time+=dt;
    for(let j=jams.length-1;j>=0;j--)if((jams[j].life-=dt)<=0)jams.splice(j,1);
    let leader=max(...riders.map(r=>r.s));
    if(controls.use){use(me);controls.use=false}
    for(const r of riders){
      const prev=r.s;
      if(r.done){
        r.v=max(0,r.v-dt*11);r.s+=dt*r.v;r.lean*=.92;r.phase+=dt*r.v*.58;continue;
      }
      for(const key of ['boost','bump','pulse','shake','slip'])r[key]=max(0,r[key]-dt);
      r.wait-=dt;
      const curve=bend(r.s+2.4,8),grade=at(r.s).slope;
      const steer=r.i?autopilot(r,curve):controls.steer;
      const drift=r.i?abs(curve)>.016&&r.skill>.73:controls.drift;
      const loading=drift&&r.v>6&&(abs(steer)>.22||abs(curve)>.009);
      if(loading&&!r.bump){
        r.drift=min(1,r.drift+dt*(abs(curve)>.01?1.23:.68));
      }
      if(!drift&&r.holding){
        if(r.drift>=.47)boost(r,.5+r.drift*.94,r.drift>.92?'Perfect drift!':'Drift boost!');
        r.drift=0;
      }
      r.holding=drift;
      const lateral=steer*(drift?5.95:7.9)-clamp(curve*r.v*3.6,-3.21,3.21);
      r.vx+=(lateral-r.vx)*(1-Math.exp(-dt*(drift?5.65:9.3)));
      r.x+=dt*r.vx*min(1,r.v*.3);
      if(abs(r.x)>3.98){
        if(abs(r.vx)>2.12)hit(r,.72,'Curb!');
        r.x=sign(r.x)*3.97;r.vx=-sign(r.x)*1.75;
      }
      const draft=riders.some(a=>a!==r&&!a.done&&a.s-r.s>1.52&&a.s-r.s<10.25&&abs(r.x-a.x)<1.11);
      r.wind=clamp(r.wind+dt*(draft&&r.v>8&&!r.slip?1.42:-1.84),0,1);
      if(r.wind>=1) {
        r.wind=0;r.slip=2.39;r.boost+=.96;play(r,'draft','Slingshot!');
      }
      const sprint=clamp((r.s-1370)/155,0,1);
      const speed=r.i ? [0,15.47,15.39,15.16][r.i]+r.skill*.53+.45*sin(time*.84+r.seed)+sprint*(.52+r.i*.26) : 17.34;
      const catchUp=r.i?clamp((leader-r.s)*.035,-.1,1.38)-clamp((r.s-me.s-13)*.047,0,1.53):0;
      const cornerMin=abs(curve)>.015?clamp(abs(curve)*106,0,6.52):0;
      const target=speed+catchUp-grade*32+(r.boost>0?7.7:0)-cornerMin*(drift?.24:.83)
        -(drift&&abs(curve)<.013?2.11:0)-(r.bump>.76?3.1:0)-(abs(r.x)>3.78?2.3:0);
      r.v+=clamp((target-r.v)*(r.boost?3:1.95),-11.5,8.4+r.i*.34)*dt;
      r.lean+=(clamp(steer*(drift?.41:.25)+curve*r.v*.45,-.66,.66)-r.lean)*(1-Math.exp(-dt*8));
      r.phase+=dt*r.v*.608;
      r.s+=dt*r.v*clamp(1+curve*r.x*.76,.88,1.14);
      const crosses=s=>prev<s&&r.s>=s;
      for(let [s,x] of pads)if(crosses(s-1.45)&&abs(r.x-x)<1.45)boost(r,1.12,'Turbo!');
      for(let [s,x] of hazards)if(crosses(s-.52)&&abs(r.x-x)<.74)hit(r,.54,'Cone!');
      for(const j of jams)if(j.owner!==r.i&&j.life>0&&crosses(j.s)&&abs(r.x-j.x)<1.16){
        j.life=0;hit(r,.46,'Sticky jam!');
      }
      for(const box of boxes)if(!box.taken&&!r.power&&crosses(box.s-.27)&&abs(box.x-r.x)<1.02){
        box.taken=true;
        const roll=Math.random();
        r.power=box.index===0||end-r.s<120||leader-r.s>30?'Espresso':
          r.rank===1?(roll<.5?'Jam':'Espresso'):(roll<.46?'Bell':roll<.86?'Espresso':'Jam');
        r.wait=.54+Math.random()*1.27;
        play(r,'pickup',r.power+' ready!');
      }
      if(crosses(end))r.done=time-dt*(r.s-end)/(r.s-prev);
    }
    // Glancing wheel contact separates the bikes. Hitting a rider from the
    // rear scrubs a little speed and lets the lead bike clear the lane.
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
      const a=riders[i],b=riders[j],dx=b.x-a.x,ds=b.s-a.s;
      if(a.done||b.done||abs(ds)>1.57||abs(dx)>.81)continue;
      const distance=Math.hypot(ds/1.57,dx/.81);
      if(distance>=1)continue;
      let d=(sign(dx)||1)*(1-distance);
      a.x=clamp(a.x-d*.43,-3.98,3.98);b.x=clamp(b.x+d*.43,-3.98,3.98);
      a.vx-=d*1.54;b.vx+=d*1.54;
      if(abs(ds)>1.18&&abs(dx)<.19){
        const rear=ds>0?a:b;
        rear.v*=.985;
      }
    }
    order().forEach((r,i)=>r.rank=i+1);
  }
  return {me,riders,jams,boxes,step,order,get time(){return time}};
};
