// Run with node arcade/groom/checks.cjs. No browser, dependencies or saved game required.
"use strict";
const assert = require("node:assert/strict");
const window = global.window = {};
require("./grooming.js");
const {config, fresh, update, target, coord, local, ear, region} = window.Groom;
const dt=1/120;

function advance(g,frames,hold=false) {
  for(let i=0;i<frames;i++)update(g,dt,{hold});
}
function until(g,done,limit=1800) {
  for(let i=0;i<limit;i++){
    if(done())return;
    update(g,dt);
  }
  assert.fail("Expected animation state wasn't reached");
}
function aim(g,x,y){
  g.pointer=coord(g.head,x,y);
}

// The hitboxes move with head roll, facial turn and the two independent ears.
for(const a of [-.31,0,.25]){
  const h={...fresh().head,x:432,y:691,a,turn:13};
  const at=(x,y)=>region(h,local(h,coord(h,x,y)));
  assert.equal(at(105,0),"closed");
  assert.equal(at(105,30),"cheek");
  h.open=1;
  assert.equal(at(105,30),"eye");
  assert.equal(at(13,44),"nose");
  assert.equal(at(49,77),"pad");
  for(const [i,part] of ["crown","neck","upper","cheek","cheek"].entries())
    assert.equal(region(h,local(h,target(h,i))),part);
  for(const s of [-1,1]){
    h.twitch[s]=.16*s;
    const inside=coord(ear(h,s),s*19,-80);
    assert.equal(at(inside.x,inside.y),"inner");
  }
}
{
  const events=[],g=fresh(event=>events.push(event));
  until(g,()=>g.action==="warn");
  assert.equal(g.licks,5);
  assert.equal(events.filter(e=>e==="warning").length,1);
  const start=g.time;
  until(g,()=>g.action==="bite");
  assert.ok(Math.abs(g.time-start-.74)<.012);
  const point={...g.aim};
  aim(g,92,0);
  advance(g,90,true);
  assert.equal(g.action,"bite");
  assert.deepEqual(g.aim,point);
  assert.equal(events.filter(e=>e==="bite").length,5);
  until(g,()=>g.action==="inspect");
  assert.equal(g.nibbles,1);
}
{
  const g=fresh();
  advance(g,359,true);
  assert.equal(g.count,0); assert.equal(g.burst,0);
  advance(g,1,true);
  assert.equal(g.burst,3);
  advance(g,160,true);
  assert.equal(g.count,3);
  assert.equal(g.burst,0);
  until(g,()=>g.count===4);
  advance(g,422,true);
  assert.equal(g.burst,2); assert.equal(g.action,"warn");
  until(g,()=>g.rounds===1 && !g.burst);
  assert.equal(g.count,2);
}
{
  const g=fresh();
  aim(g,109,-62);
  advance(g,51); // first contact is on the forehead
  assert.equal(g.hit.part,"lower");
  aim(g,91,21);
  advance(g,17);
  assert.equal(g.eyes,1); assert.equal(g.patience,65); assert.ok(g.head.recoil>.3);
  advance(g,48);
  assert.equal(g.patience,65); assert.equal(g.mistakes,1);
  assert.equal(g.progress,0);
  for(let i=0;i<600&&!g.result;i++){
    aim(g,92,0); update(g,dt);
  }
  assert.equal(g.result,"lost");
  assert.equal(g.patience,0);
  until(g,()=>g.mode==="results");
  assert.equal(g.head.flee,1);
}
{
  const g=fresh();
  advance(g,120*80);
  assert.equal(g.progress,.25);
  assert.equal(g.mode,"play");
}
{
  const g=fresh(), lengths=new Set();
  for(let i=0;i<120*90&&!g.result;i++){
    const next=(g.action==="warn"||g.action==="bite") ? g.cover[0]<1?0:1 :
      [2,3,4,0,1].find(n=>g.cover[n]<1);
    g.pointer=target(g.head,next);
    lengths.add(g.cycle);
    update(g,dt);
  }
  assert.equal(g.result,"won");assert.equal(g.progress,1);
  assert.deepEqual(g.cover,[1,1,1,1,1]);assert.equal(g.mistakes,0);
  assert.ok(g.time>=45 && g.time<75);
  assert.ok(lengths.has(4) && lengths.has(5));
  until(g,()=>g.mode==="results");
  assert.equal(g.head.rest,1);
  console.log(g.licks+" licks, "+g.nibbles+" nibbles, "+g.time.toFixed(1)+" seconds, no fleas.");
}
