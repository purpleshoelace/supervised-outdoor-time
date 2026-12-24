"use strict";
const assert=require("node:assert/strict");
const {fresh,flying,dt,flap,step,total}=require("./flight.js");

function play(input) {
  const g=fresh();
  assert.ok(flap(g));
  assert.equal(flap(g),false,"ignore a repeated event on the same frame");
  while(flying(g)){
    if(input(g))flap(g);
    const before=g.phase, aim=g.target, score=g.count;
    step(g);
    assert.ok(g.y>=0 && g.y<=1);
    if(before==="lock")assert.equal(g.target,aim,"a bite never chases a dodge");
    if(g.count!==score){
      assert.equal(before,"lock");
      assert.equal(g.count,score+1);
      assert.ok(Math.abs(g.y-g.target)>g.radius);
    }
    assert.ok(g.time<30,"no stalled rounds");
  }
  const finish=[g.phase,g.count,g.y];
  for(let i=0;i<720;i++){
    assert.equal(flap(g),false);
    step(g);
  }
  assert.deepEqual([g.phase,g.count,g.y],finish,"the ending is final");
  return g;
}

assert.equal(play(()=>false).phase,"lost");
for(const frames of [1,14,25,36,58,75]){
  assert.equal(play(g=>Math.round(g.time/dt)%frames===0).phase,"lost");
}
// Actual controls alone must allow a win, both by climbing and by diving.
const climb=g=>g.phase==="lock" && g.age>=.21 && g.time-g.lastFlap>=.17;
const dive=g=>g.phase!=="lock" && g.time-g.lastFlap>=.15;
assert.equal(play(climb).count,total);
assert.equal(play(dive).count,total);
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
for(let i=0;i<=38;i++)for(let j=0;j<175;j++){
  const g={...warning,y:j/1000,v:-1.12+i*dt*3.52};
  step(g);
  assert.equal(g.phase,"lock");
  while(g.phase==="lock")step(g);
  assert.equal(g.phase,"won");
}
console.log("Passed flight physics, eight catches, both escape directions, ceiling and endings.");
