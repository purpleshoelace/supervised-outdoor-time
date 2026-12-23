// Run with node arcade/supper/checks.cjs. No browser dependencies.
"use strict";
const assert=require("node:assert/strict");
const {dishes,draw,sniff,limits,path,fresh,push,update,contact,points}=require("./dinner.js");
const dinners=dishes.filter(f=>f.weight>0);
assert.deepEqual(dinners.map(d=>d.id),[1,2,3,4,5,6,7,8,9,10,11]);
assert(dishes[8].weight<dishes[7].weight&&dishes[7].weight<dishes[0].weight);
const weights=dishes.map(()=>0);
for(let i=0;i<9700;i++)weights[draw(()=>(i+.5)/9700).id-1]++;
assert.deepEqual(weights,dishes.map(d=>1000*d.weight));
assert.equal(sniff(dishes[11],dishes[2]),1);
assert.equal(sniff(dishes[12],dishes[4]),2);
assert.equal(sniff(dishes[3],dishes[9]),2);
assert.equal(sniff(dishes[6],dishes[9]),1);

// For every possible first choice, prove a winning strategy for every
// remaining dinner using only observed responses and untried candidates.
function possible(left,turns,choices=left){
  if(!left.length)return true;
  if(turns===0||left.length>(3**turns-1)/2)return false;
  return choices.some(food=>{
    const outcomes=[[],[],[]];
    for(const target of left){
      const clue=sniff(food,target);
      if(target===food)assert.equal(clue,"eat");
      else outcomes[clue].push(target);
    }
    return outcomes.every(group=>possible(group,turns-1));
  });
}
for(const dish of dishes)assert(possible(dinners,4,[dish]),dish.name);
console.log("All 13 opening dishes have a four-turn strategy with clean deliveries.");

function advance(g,n){
  for(let i=0;i<n;i++)update(g,limits.tick);
}
function route(level,delay,input){
  const g=fresh(level);
  advance(g,delay);
  for(const key of input) {
    push(g,...({u:[0,-1],l:[-1,0],r:[1,0]})[key]);
    advance(g,36);
  }
  return g;
}
for(const [level,delay,input] of [
  [1,54,"uuuuuuuu"],[2,36,"lluuuuuuuurr"],[3,120,"rruuuuuuuull"],[4,72,"lluuuuuuuurr"]
]){
  const g=route(level,delay,input);
  assert.equal(g.state,"serve");
  assert.equal(g.points,8*points.row+points.clean+points.fish*g.fish.filter(f=>f.collected).length);
  assert.equal(g.plates.length,level-1);
  assert(g.fish.every(f=>!g.plates.some(([x,z])=>x===f.x&&z===f.z)));
  for(let i=0;i<600;i++)for(const k of g.kinds){
    const h=path(k,level,i/10);
    assert(contact(h.x,h.z,h));
    for(let x=-3;x<=3;x++){
      assert(!contact(x,4,h));assert(!contact(x,-4,h));
    }
  }
}
assert(points.unused>8*points.row+points.clean+3*points.fish);
const spill=route(1,0,"uuuu");
assert.equal(spill.state,"spill");
const stopped=[spill.x,spill.z,spill.points];
assert.equal(spill.points,(4-spill.bestRow)*points.row+spill.fish.filter(f=>f.collected).length*points.fish);
push(spill,1,0);
advance(spill,132);
assert.equal(spill.state,"spill");
assert.deepEqual([spill.x,spill.z,spill.points],stopped);
assert.deepEqual(spill.queue,[]);
const blocked=fresh(2);
blocked.z=2;push(blocked,0,-1);advance(blocked,1);
assert.equal(blocked.step,null);
assert.equal(blocked.z,2);
console.log("Four clean crossings, safe start and finish, scoring, blocking and turn-ending spills passed.");

// A queued turn can be corrected up to the frame the next step starts.
const turn=fresh(1);
push(turn,-1,0);
advance(turn,1);
push(turn,0,-1);
push(turn,1,0);
assert.deepEqual(turn.queue,[[1,0]]);
advance(turn,80);
assert.deepEqual([turn.x,turn.z,turn.moves],[0,4,2]);
// Multiple taps between frames must not discard the very first press.
const fast=fresh(1);
push(fast,-1,0);
push(fast,0,-1);
push(fast,-1,0);
advance(fast,80);
assert.deepEqual([fast.x,fast.z,fast.moves],[-2,4,2]);
console.log("Turn correction and rapid taps passed.");
