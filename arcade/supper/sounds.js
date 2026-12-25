// The house sends Epsilon's real voice when played in the story.
function makeSupperSounds(){
  "use strict";
  let ctx,bus,track,noise,record,clip,muted=false,paused=false,closed=false,walk=0;
  const effects={
    tin:["openTin",.15], pouch:["treats",.12], spill:["spill",.21],
    step:["pawStone",.085,.82], bury:["dig",.13], eat:["eat",.125],
  };
  window.Foley?.prime(["openTin","treats"]);
  function voice(data){record=data}
  function start(){
    if(muted||paused||closed)return;
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        bus=ctx.createGain();bus.gain.value=.64;bus.connect(ctx.destination);
        track=window.CatMusic?.create(ctx,bus,"supper");
        window.Foley?.prepare(ctx,Object.values(effects).map(([name])=>name));
        noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
        const a=noise.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      }
      if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    }catch{}
  }
  function level(){
    if(!ctx)return;
    bus.gain.setTargetAtTime(muted||paused?0:.64,ctx.currentTime,.014);
    if(muted||paused)track?.update(false);
    else start();
  }
  function sound(source,t,length,vol,attack=.007){
    const g=ctx.createGain();
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);
    g.gain.exponentialRampToValueAtTime(.0001,t+length);
    g.connect(bus);source.connect(g);
  }
  function note(freq,t,len,vol,type="sine",end=freq){
    const o=ctx.createOscillator();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    o.frequency.exponentialRampToValueAtTime(end,t+len*.74);
    sound(o,t,len,vol);o.start(t);o.stop(t+len);
  }
  function puff(hz,t,len,vol,width=.65){
    const b=ctx.createBufferSource(),f=ctx.createBiquadFilter();f.type="bandpass";f.frequency.value=hz;f.Q.value=width;
    b.buffer=noise;b.connect(f);sound(f,t,len,vol,Math.min(.06,len*.26));b.start(t);b.stop(t+len);
  }
  function bell(n,t,v=.12,l=.45){
    const hz=440*2**((n-69)/12);
    note(hz,t,l,v);note(hz*2.01,t,l*.67,v*.42);note(hz*4.07,t,l*.15,v*.24);
  }
  function play(id){
    if(!ctx||paused||muted)return;
    const t=ctx.currentTime+.006;
    if(effects[id]){
      const [name,level,rate]=effects[id];
      if(window.Foley?.play(ctx,name,bus,level,rate,t))return;
    }
    switch(id){
      case "fish1":case "fish2":case "fish3":{
        const n=[0,76,79,84][+id[4]];
        bell(n,t,.19,.39);bell(n+7,t+.065,.12,.42);break;
      }
      case "pick":note(430,t,.14,.15,"sine",940);break;
      case "step":puff(560,t,.11,.2);note(walk++%2?148:166,t,.09,.14,"sine",83);break;
      case "meow":{
        if(record){
          if(!clip){
            const bytes=atob(record);
            clip=ctx.createBuffer(2,bytes.length/4,48000);
            for(let i=0;i<2;i++){
              const a=clip.getChannelData(i);
              for(let k=0,j=i*2;k<a.length;k++,j+=4)a[k]=((bytes.charCodeAt(j)|(bytes.charCodeAt(j+1)<<8))<<16>>16)/32768;
            }
          }
          const b=ctx.createBufferSource();b.buffer=clip;b.playbackRate.value=.98+Math.random()*.07;b.connect(bus);b.start(t);
        }else{
          for(const [f,v] of [[1,.13],[2,.07],[3,.035]]){
            const o=ctx.createOscillator();o.frequency.setValueCurveAtTime(new Float32Array([516,630,744,712,622,542,465].map(x=>x*f)),t,.55);
            sound(o,t,.68,v,.126);o.start(t);o.stop(t+.72);
          }
        }break;
      }
      case "pouch": for(let i=0;i<7;i++)puff(1700+180*i,t+i*.043,.16,.16);break;
      case "tin":
        puff(2100,t,.1,.38);note(1750,t,.19,.15);note(2321,t+.086,.32,.09);
        puff(4200,t+.084,.45,.18);puff(1310,t+.32,.15,.28);break;
      case "spill":
        note(405,t,.47,.23,"triangle",75);puff(780,t+.13,.4,.34);
        [1261,841,1280].forEach((n,i)=>note(n,t+.2+.094*i,.21,.12));break;
      case "serve":bell(83,t+.37,.13);bell(88,t+.45,.14);break;
      case "sniff":puff(1600,t,.29,.24,1);note(660,t+.15,.24,.094,"sine",740);break;
      case "bury":for(let i=0;i<3;i++)puff(1700,t+i*.23,.22,.22);break;
      case "eat":for(let i=0;i<5;i++)note(435,t+i*.22,.087,.12,"sine",160);break;
      case "win": [67,72,76,79,84,88,91].forEach((n,i)=>bell(n,t+[0,.09,.18,.27,.47,.47,.47][i],.14,.78));break;
      case "lost":[67,66,65,60].forEach((n,i)=>bell(n,t+i*.21,.17,.67));break;
    }
  }
  function score(mode,g){
    const run=mode==="road"&&!!g,active=mode==="pantry"||(run&&g.state!=="serve");
    // Keep the cupboard quieter. Leave room for Epsilon to judge the dish.
    track?.update(active&&!muted&&!paused&&ctx.state==="running",
      run?1+.012*(g.level-1):1,run?1:.65);
  }
  function close(){
    if(closed)return;
    closed=true;
    track?.close();
    ctx?.close().catch(()=>{});
    ctx=track=null;
  }
  function mute(value){
    const unmuting=muted&&!value;
    muted=value;
    if(unmuting&&!ctx)start();
    level();
  }
  return {start,voice,play,score,pause(v){paused=v;level()},mute,close};
}
