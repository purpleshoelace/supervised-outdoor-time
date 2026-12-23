// The clockwork kitchen. Pizzicato bass, wooden spoons and a syncopated
// music box. The house sends Epsilon's real voice when played in the story.
function makeSupperSounds(){
  "use strict";
  let ctx,bus,noise,record,clip,muted=false,paused=false,next=0,beat=0,walk=0;
  function voice(data){record=data}
  function start(){
    if(muted||paused)return;
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        bus=ctx.createGain();bus.gain.value=.64;bus.connect(ctx.destination);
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
    if(!muted&&!paused)start();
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
  const roots=[48,45,50,43,48,53,50,43], melody=[
    [76,0,79,81,0,79,76,0],[72,0,0,76,0,0,0,0],[77,0,81,84,0,81,77,0],[74,0,0,71,0,0,0,0],
    [72,0,76,79,0,84,83,0],[81,0,0,77,0,0,0,0],[74,0,77,81,0,79,77,0],[76,0,0,74,0,0,71,0]];
  function score(mode,g){
    if(!ctx||muted||paused||ctx.state!=="running"||mode==="result"||g?.state==="serve")return;
    const run=mode==="road",now=ctx.currentTime;
    if(next<now-.07)next=now+.02;
    while(next<now+.12){
      const k=beat%8,b=Math.floor(beat/8)%8,n=roots[b],v=run?.071:.046;
      const d=30/(run?116+7*g.level:97),t=next+(k%2?d*.12:0);
      if(k===0||k===4)bell(n-12+(k?7:0),t,v*1.85,.38);
      if(k===2||k===6){bell(n+7,t,v*.53,.18);bell(n+12,t,v*.48,.18)}
      if(run){puff(k===2||k===6?1200:5600,t,.09,k===2||k===6?.043:.027)}
      if(melody[b][k]&&(run||Math.floor(beat/32)%2===0))bell(melody[b][k],t,v,.48);
      next+=d;beat++;
    }
  }
  return {start,voice,play,score,pause(v){paused=v;level()},mute(v){muted=v;level()},close(){ctx?.close()}};
}
