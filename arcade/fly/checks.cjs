"use strict";
const assert=require("node:assert/strict");
const {fresh,flying,dt,flap,steer,slide,step,total}=require("./flight.js");

function play(input,seed=123) {
  const g=fresh(seed);
  assert.ok(flap(g));
  assert.equal(flap(g),false,"ignore a repeated event on the same frame");
  while(flying(g)){
    if(input(g))flap(g);
    const before=g.phase, aim=g.target, aimX=g.targetX, score=g.count;
    step(g);
    assert.ok(g.y>=0 && g.y<=1 && g.x>=0 && g.x<=1);
    if(before==="lock"){
      assert.equal(g.target,aim,"a bite never chases a flap");
      assert.equal(g.targetX,aimX,"a bite never chases a turn");
    }
    if(g.count!==score){
      assert.equal(before,"lock");
      assert.equal(g.count,score+1);
      assert.ok(Math.hypot((g.x-aimX)/g.reach,(g.y-aim)/g.radius)>1);
    }
    assert.ok(g.time<30,"no stalled rounds");
  }
  const finish=[g.phase,g.count,g.x,g.y];
  for(let i=0;i<720;i++){
    assert.equal(flap(g),false);
    steer(g,1);
    slide(g,0);
    step(g);
  }
  assert.deepEqual([g.phase,g.count,g.x,g.y],finish,"the ending is final");
  return g;
}

assert.equal(play(()=>false).phase,"lost");
for(const frames of [1,14,25,36,58,75]){
  assert.equal(play(g=>Math.round(g.time/dt)%frames===0).phase,"lost");
}
// Actual controls alone must allow a win, both by climbing and by diving.
const climb=g=>g.phase==="lock" && g.age>=.21 && g.time-g.lastFlap>=.17;
const dive=g=>g.phase!=="lock" && g.time-g.lastFlap>=.15;
// Wait for wide eyes, then take one horizontal action per bite.
function sideways(drag){
  let acted=-1;
  return g=>{
    if(!drag&&g.phase==="miss")steer(g,0);
    if(g.phase==="lock"&&g.age>=.21&&acted!==g.count){
      if(drag)slide(g,g.x>.5?0:1);
      else steer(g,g.x>.5?-1:1);
      acted=g.count;
    }
    return false;
  };
}
assert.notDeepEqual(fresh(1).plan,fresh(2).plan);
for(let seed=0;seed<32;seed++){
  const {plan}=fresh(seed);
  assert.deepEqual(plan,fresh(seed).plan);
  assert.equal(plan[0].wiggle,false);
  assert.equal(plan[total-1].wiggle,false);
  for(let i=1;i<total-1;i+=2)assert.notEqual(plan[i].wiggle,plan[i+1].wiggle);
  for(const control of [climb,dive,sideways(true),sideways(false)]){
    assert.equal(play(control,seed).count,total);
  }
}
for(let n=0;n<total;n++){
  const g=play(g=>g.count<n&&climb(g));
  assert.equal(g.phase,"lost");
  assert.equal(g.count,n);
}
// Start a final lock across the full range of rising speeds near the
// ceiling. When the top exit is blocked, releasing must clear the bottom.
let warning;
play(g=>{
  if(g.phase==="track"&&g.count===total-1)warning={...g};
  return climb(g);
});
// Later attacks anticipate travel in either direction.
for(const dir of [-1,1]){
  const g={...warning,x:.5,vx:dir,dir};
  step(g);
  assert.equal(g.phase,"lock");
  assert.ok((g.targetX-g.x)*dir>.25);
}
for(let i=0;i<=38;i++)for(let j=0;j<175;j++){
  const g={...warning,y:j/1000,v:-1.12+i*dt*3.52};
  step(g);
  assert.equal(g.phase,"lock");
  while(g.phase==="lock")step(g);
  assert.equal(g.phase,"won");
}
console.log("Passed hunt variation, eight catches, climbing, diving, steering, drag, aim and endings.");
