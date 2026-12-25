// Run with node tests/seasonal.cjs. No browser or packages required.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Load the game's actual simulation and save code, skipping the embedded
// meshes, recordings, outdoor physics engine and browser startup.
const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
function section(from, to) {
  const start = html.indexOf(from), end = html.indexOf(to, start + 1);
  assert(start >= 0 && end > start, "Missing game section from " + from + " to " + to);
  return html.slice(start, end);
}
let seed = 34713, now = Date.parse("2026-12-24T20:00Z");
class Clock extends Date {
  static now() { return now; }
  constructor(...args) { super(...(args.length ? args : [now])); }
}
const disk = new Map(), messages = [], sounds = [];
const env = {
  Date: Clock,
  Math: Object.create(Math),
  localStorage: { getItem: k => disk.get(k) ?? null, setItem: (k, v) => disk.set(k, v) },
  dialog: "", uiTime: 0, s: null,
};
env.Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const api = vm.runInNewContext([
  '"use strict";',
  section("const nav={", "},offsets={") + "};",
  section("function ground(x, z)", "const RAPIER ="),
  section("function yardColliders(", "const audio = makeAudio();"),
  section("const goals = [", "function canAttempt("),
  section("const adventureKey =", "let muted = saved("),
  "({createGame, homeRooms, houseJobs, dist, decorThemes, toySound, toyGame,",
  "  seasonalTrim, seasonalDisplay, readAdventure, saveAdventure, restoreAdventure})",
].join("\n"), env, {filename: file, displayErrors: false});

function fresh(name) {
  messages.length = sounds.length = 0;
  seed = 34713;
  env.s = api.createGame(name, {play(id) { sounds.push(id); }, step() {}}, (kind, event) => {
    if (kind === "text") messages.push(event.message);
  });
  env.s.startUpstairs();
  return env.s;
}
function setup(hour = 9, eylem = "work", brian = "tv", player = "Epsilon", nova = {}) {
  const s = fresh(player), data = s.catPositions();
  const resident = goal => ({floor: api.homeRooms[api.houseJobs[goal][0]][0], goal});
  const clock = (hour < 8 ? hour + 24 : hour) * 60 - 480;
  data.household = {clock, Supervisor: resident(eylem), Brian: resident(brian)};
  Object.assign(data.Nova, nova);
  assert(s.restoreCats(data));
  assert.equal(s.human.inside.goal, eylem);
  assert.equal(s.brian.inside.goal, brian);
  return s;
}
function save() {
  api.saveAdventure();
  return api.readAdventure();
}
function reload(data) {
  const s = fresh(data.cats.active);
  api.restoreAdventure(data);
  return s;
}
const adults = s => [s.human.inside, s.brian.inside];
const responder = s => adults(s).find(a => a.goal === "stopChew");
const epsilon = s => s.cats.find(c => c.name === "Epsilon").inside;
const visit = s => s.house.p === epsilon(s) ? s.house.task : epsilon(s).job;
const wish = s => s.house.actions.find(a => a.id === "nibble");
const idle = {x: 0, z: 0, run: false};
function until(s, ready, seconds = 45) {
  for (let n = 0; n < seconds * 30; n++) {
    if (ready(s)) return;
    s.tick(1 / 30, idle);
  }
  const actors = [epsilon(s), ...adults(s)].map(a => [a.name, a.action, a.goal, a.phase]);
  assert.fail("Timed out waiting for " + ready + "\n" + JSON.stringify(actors));
}
function bite(s, start = true) {
  if (start) s.house.go(wish(s));
  if (!s.house.chewing()) until(s, () => epsilon(s).action === "leap" && epsilon(s).rise > 0, 70);
  until(s, () => s.house.chewing() && epsilon(s).action === "eat");
  const to = visit(s).a.to;
  assert(to[1] > 0 && api.dist(epsilon(s).spot, to) < 0.01);
  assert.equal(epsilon(s).spot[1], to[1]);
}
function land(s) {
  const cat = epsilon(s);
  until(s, () => cat.action === "leap" && cat.rise < 0, 5);
  until(s, () => visit(s)?.a.id !== "nibble", 5);
  assert.equal(cat.p[1], 0);
  assert(s.house.grids[cat.floor].free(cat.p[0], cat.p[2]), "Unsafe landing");
  assert(!save().cats.Epsilon.chewing);
}
function finish(s, expected) {
  const cat = epsilon(s), m = visit(s), before = s.done.nibble;
  until(s, () => {
    if (m.caught) return true;
    assert(visit(s) === m, "Epsilon left before anyone arrived");
    assert.equal(cat.action, "eat");
    assert.equal(cat.spot[1], m.a.to[1]);
    assert.equal(s.done.nibble, before, "Early reward");
    assert(adults(s).filter(a => a.goal === "stopChew").length <= 1);
  }, 90);
  assert(m.who && m.who === responder(s));
  if (expected) assert.equal(m.who.name, expected);
  assert.equal(m.who.phase, "busy");
  assert.equal(m.who.floor, cat.floor);
  assert(api.dist(m.who.p, m.a.to) <= 1.12, "Adult stopped Epsilon from too far away");
  assert.equal(s.done.nibble, cat === s.house.p ? 1 : before);
  land(s);
  until(s, () => !responder(s), 5);
}

// Use one calendar across every San Francisco midnight, including the
// change from October to November before daylight saving time ends.
const game = setup(), calendar = game.house.decor;
let previous = "newYear";
for (const [instant, id] of [
  ["01-06T08", "winter"], ["02-01T08", "valentine"], ["02-15T08", "spring"],
  ["05-18T07", "summer"], ["08-18T07", "harvest"], ["10-01T07", "halloween"],
  ["11-01T07", "harvest"], ["11-29T08", "christmas"], ["12-27T08", "newYear"],
]) {
  now = Date.parse("2026-" + instant + ":00Z") - 1;
  assert.equal(calendar.theme.id, previous);
  now++;
  assert.equal(calendar.theme.id, id);
  assert(wish(game).label.includes(api.decorThemes[id].plant));
  previous = id;
}
now = Date.parse("2026-12-24T20:00Z");
assert.equal(game.house.decor.theme.id, "christmas");
for (const [id, theme] of Object.entries(api.decorThemes)) {
  const s = setup();
  s.house.decor.preview = {id, ...theme};
  assert(wish(s).label.includes(theme.plant));
  bite(s);
  for (const floor of [0, 1]) {
    let shapes = 0;
    function shape(...args) {
      assert(args.flat().every(Number.isFinite), "Invalid geometry for " + id);
      shapes++;
    }
    const brush = () => ({rod: shape, ell: shape, tri: shape, box: shape});
    api.seasonalTrim(brush, floor, () => true, s.house.decor.theme, s.t);
    assert(shapes > 0);
    shapes = 0;
    api.seasonalDisplay(brush, floor, () => true, s.house.decor.theme, visit(s), s.t);
    assert(shapes > 0);
  }
  finish(s);
  assert(messages.some(text => text.includes(theme.line)));
}
console.log("Calendar, displays, jumps and responses passed for all seasonal themes.");

for (const hour of [20, 21.97]) {
  const s = setup(hour, "redTV", "grayTV");
  bite(s);
  finish(s);
  if (hour > 21) until(s, () => s.house.night.dark, 135);
}
const night = setup(1, "eylemBed", "brianBed");
bite(night);
finish(night);
until(night, () => adults(night).every(a => a.phase === "busy" && a.action === "doze"));

const downstairs = setup(10, "wash", "read");
bite(downstairs);
until(downstairs, s => responder(s)?.phase === "stairs");
finish(downstairs);
const pinned = setup(9, "work", "tv", "Epsilon", {p: [8.22, 0, 14.95], nap: "cuddle", lap: "Brian"});
assert(pinned.house.pinned(pinned.brian.inside));
bite(pinned);
finish(pinned, "Supervisor");

const busy = setup(12, "book", "tv");
bite(busy);
busy.house.send(busy.human.inside, "glass", true);
busy.house.send(busy.brian.inside, "paper", true);
busy.human.inside.age = busy.brian.inside.age = 0;
for (let i = 0; i < 90; i++) busy.tick(1 / 30, idle);
assert(!responder(busy) && busy.house.chewing());
finish(busy);
const interrupted = setup(11, "book", "tv");
bite(interrupted);
until(interrupted, responder);
const first = responder(interrupted);
interrupted.house.send(first, "paper", true);
finish(interrupted, first === interrupted.brian.inside ? "Supervisor" : "Brian");
console.log("Evening, bedtime, stairs and busy or interrupted residents passed.");

for (const switchBack of [true, false]) {
  const s = setup();
  bite(s);
  until(s, responder);
  assert(s.switchCat());
  assert(!wish(s));
  s.tick(1 / 30, idle);
  if (switchBack) assert(s.switchCat());
  bite(s, false);
  finish(s);
}
for (const player of ["Epsilon", "Nova"]) {
  const s = setup(9, "work", "tv", player);
  if (player === "Nova") assert(!wish(s)); // Epsilon jumps on his own.
  bite(s, player === "Epsilon");
  until(s, responder);
  const data = save();
  assert(data.cats.Epsilon.chewing);
  assert(!JSON.stringify(data).includes("stopChew"));
  const next = reload(data);
  assert.equal(next.house.p.name, player);
  bite(next, false);
  finish(next);
}
const jumping = setup();
jumping.house.go(wish(jumping));
until(jumping, s => epsilon(s).action === "leap");
const midair = save();
assert(!midair.cats.Epsilon.chewing);
assert.equal(midair.cats.Epsilon.p[1], 0);
const resumed = reload(midair);
assert(!resumed.house.chewing() && !resumed.done.nibble);
bite(resumed);
finish(resumed);
const hearts = resumed.hearts;
bite(resumed);
finish(resumed);
assert.equal(resumed.hearts, hearts);

console.log("Switching, autonomous chewing, saves and rewards passed.");

// Explicit stop, steering and choosing another wish all need a return jump.
for (const cancel of [
  s => s.house.leaveCounter(),
  s => s.tick(1 / 30, {x: 1, z: 0, run: false}),
]) {
  const s = setup(10, "wash", "read");
  bite(s);
  until(s, () => responder(s)?.phase === "stairs");
  const who = responder(s);
  cancel(s);
  land(s);
  until(s, () => who.phase === "busy" && who.goal !== "stopChew");
  assert(!s.done.nibble && !responder(s));
}
const change = setup();
bite(change);
change.house.go(change.house.actions.find(a => a.id === "sniff"));
land(change);
until(change, s => s.done.sniff);
assert(!change.done.nibble && change.house.floor === 0);
bite(change);
finish(change);
console.log("Stopping, steering and changing wishes between floors passed.");

// Nova plays at the same counter as Epsilon, only with the Christmas decor.
function treeRound() {
  const s = setup(9, "work", "tv", "Nova"), h = s.house;
  const tree = h.actions.find(a => a.id === "ornaments");
  assert(tree && h.offered(tree) && !wish(s));
  h.go(tree);
  until(s, () => h.task?.round);
  assert(h.p.spot && h.p.spot[1] === tree.to[1] && h.task.round.left > 17.96);
  return s;
}
{
  const s = treeRound(), h = s.house;
  h.swat();
  assert(h.task.round.caught && !s.done.ornaments);
  assert(messages.some(m => /^(Eylem|Brian) calls, “Nova!/.test(m)));
  until(s, () => !h.task);
  assert(!h.p.spot);
  h.go(h.nearby());
  until(s, () => h.task?.round?.turning);
  assert(!h.task.round.watching);
  until(s, () => h.task.round.result);
  assert.equal(h.task.round.left, 0);
  assert(!s.done.ornaments);
  until(s, () => !h.task);
  h.decor.preview = {id:"winter", ...api.decorThemes.winter};
  assert(!h.offered(h.actions.find(a => a.id === "ornaments")));
}
{
  const s = treeRound(), h = s.house, hearts = s.hearts;
  for (let run = 0; run < 2; run++) {
    if (run) {
      h.go(h.actions.find(a => a.id === "ornaments"));
      until(s, () => h.task?.round);
      assert(!h.baubles.occupied());
    }
    const game = h.task.round;
    for (let i = 0; i < 5; i++) {
      until(s, () => !game.reach && !game.watching && !game.turning);
      if (i) h.swat(4); // already dropped
      h.swat(run ? undefined : 4 - i);
      h.swat(); // presses during the same stroke cannot queue another
      assert.equal(game.count, i);
      until(s, () => game.count === i + 1, 1);
    }
    assert(game.result && !game.caught && game.drops.every(b => b && b.p.every(Number.isFinite)));
    assert(s.done.ornaments && s.hearts === hearts + 1);
    until(s, () => !h.task);
    assert(!h.offered(h.actions.find(a => a.id === "ornaments")));
    for (const ball of h.baubles.balls) {
      assert(h.grids[1].free(ball.p[0], ball.p[2]));
      assert(h.baubles.balls.every(other => other === ball || api.dist(other.p, ball.p) > 0.36));
    }
    for (let n = 5; n > 0; n--) {
      until(s, () => h.baubles.balls.some(b => b?.held), 100);
      assert.equal(h.baubles.balls.filter(Boolean).length, n);
      until(s, () => h.baubles.balls.filter(Boolean).length < n);
    }
  }
  assert(reload(save()).done.ornaments);
}
{
  const s = treeRound();
  s.tick(1 / 30, { ...idle, x: 1 });
  until(s, () => !s.house.task);
  assert(!s.house.p.spot && !s.done.ornaments);
  const other = treeRound();
  assert(other.switchCat());
  assert(wish(other) && !other.house.actions.some(a => a.id === "ornaments"));
  assert(!other.house.q.spot && !other.house.q.job);
}
console.log("Christmas tree timing, swats, retries, switching and decor passed.");

{
  let s = treeRound(), h = s.house;
  until(s, () => !h.task.round.watching);
  h.swat(1);
  until(s, () => h.task.round.watching && !h.task.round.reach);
  h.swat();
  assert(h.task.round.caught);
  until(s, () => !h.task);
  for (const name of ["Nova", "Epsilon"]) {
    assert.equal(h.p.name, name);
    // Even a playmate behind the hitter can hear the bell.
    h.q.p = [3.5, 0, 14];
    const ball = h.baubles.balls[1], start = ball.p.slice();
    assert(h.baubles.canBat(ball));
    h.go(h.baubles.wish(ball));
    until(s, () => ball.speed > 0, 5);
    until(s, () => !ball.speed, 3);
    assert(h.task.rally);
    h.stop();
    assert(api.dist(start, ball.p) > 0.05 && h.grids[1].free(ball.p[0], ball.p[2]));
    assert(s.switchCat());
    assert.equal(h.baubles.balls[1], ball);
  }
  const last = h.baubles.balls[1].p.slice();
  s = reload(save());
  h = s.house;
  assert(api.dist(last, h.baubles.balls[1].p) < 0.001);
  for (let i = 0; i < 300; i++) s.tick(1 / 30, idle);
  assert(h.baubles.canBat(h.baubles.balls[1]));
  until(s, () => h.baubles.balls[1]?.held, 100);
  const cleaner = adults(s).find(a => a.goal === "rehang");
  assert(cleaner && api.dist(cleaner.p, last) < 0.6);
  assert(!h.baubles.canBat(h.baubles.balls[1]));
  until(s, () => !h.baubles.occupied());
  assert(h.offered(h.actions.find(a => a.id === "ornaments")));
}
console.log("Caught with loot, both cats batting, saves and human cleanup passed.");

{
  const s = treeRound(), h = s.house;
  until(s, () => !h.task.round.watching);
  h.swat(4);
  until(s, () => h.task.round.count === 1);
  h.leaveCounter();
  until(s, () => !h.task);
  const ball = h.baubles.balls[4];
  // The bell should bring the other cat upstairs during ongoing play.
  h.q.floor = 0;
  h.q.p = [6.23, 0, 1.58];
  h.q.wait = 50;
  until(s, () => h.baubles.canBat(ball));
  h.go(h.baubles.wish(ball));
  until(s, () => h.q.toyStairs);
  until(s, () => h.task?.rally?.from === h.q);
  assert.equal(h.q.floor, 1);
  until(s, () => h.task.rally.hits >= 10 && !ball.speed);
  assert(h.grids[1].free(ball.p[0], ball.p[2]));
  h.stop();
  until(s, () => ball.held, 100);
  const resumed = reload(save());
  assert(resumed.house.baubles.occupied());
  until(resumed, () => !resumed.house.baubles.occupied(), 100);
}
console.log("Early exit, repeated rebounds and reload during cleanup passed.");

// Play through a real two-drop round. One input on the floor should keep
// passing the same bauble, even while a human puts the other one back.
{
  const s = treeRound(), h = s.house;
  until(s, () => !h.task.round.watching);
  h.swat(0);
  until(s, () => !h.task.round.reach);
  h.swat(1);
  until(s, () => h.task.round.count === 2);
  h.leaveCounter();
  const ball = h.baubles.balls[0];
  until(s, () => !h.task && h.baubles.canBat(ball));
  assert.equal(h.nearby().ball, ball);
  h.go(h.nearby());
  for (let hit = 1; hit <= 4; hit++) {
    until(s, () => h.task?.rally?.hits === hit, 5);
    assert.equal(h.task.rally.from, hit % 2 ? h.p : h.q);
    assert.equal(h.task.a.ball, ball);
    assert.equal(h.task.rally.from.action, "bat");
  }
  until(s, () => {
    assert(h.task?.rally && !ball.held && !h.baubles.canBat(ball));
    return !h.baubles.balls[1];
  }, 80);
  assert(h.task.rally.hits > 10);
  s.tick(1 / 30, { ...idle, x: 1 });
  assert(!h.task && !h.q.job && !h.q.path.length);
  until(s, () => ball.held, 100);
  until(s, () => !h.baubles.occupied());
}

// The receiver is due east. Both cats should sometimes nail the pass,
// often miss to either side and still chase the next return.
for (const starter of ["Nova", "Epsilon"]) {
  const speeds = [];
  let clean = 0, left = 0, right = 0;
  for (let trial = 1; trial <= 18; trial++) {
    const s = setup(9, "work", "tv", starter), h = s.house;
    h.p.p = [4.15, 0, 14];
    h.q.p = [6.05, 0, 14];
    h.baubles.restore({ delay: 25, balls: [[4.51, 14]] });
    const b = h.baubles.balls[0];
    seed = trial * 34713;
    h.go(h.baubles.wish(b));
    until(s, () => b.speed > 0, 5);
    speeds.push(b.speed);
    if (b.dz < -0.5) left++;
    if (b.dz > 0.5) right++;
    if (b.dx > 0.9999) {
      const receiver = h.q.p.slice();
      until(s, () => !b.speed, 2);
      assert(Math.abs(api.dist(b.p, receiver) - 0.36) < 0.01);
      clean++;
    }
    until(s, () => h.task?.rally?.from === h.q, 8);
  }
  assert(clean > 0 && clean < 9);
  assert(left > 0 && right > 0 && left + right >= 9);
  assert(Math.max(...speeds) > 2 * Math.min(...speeds));
}

// Cross the old aisle boundary in open space, then bank off the furniture.
for (const dt of [1 / 60, 1 / 15, 0.2]) {
  const h = setup().house, toys = h.baubles;
  toys.restore({ delay: 25, balls: [[3.28, 14]] });
  const b = toys.balls[0];
  Object.assign(b, { dx: -1, dz: 0, speed: 3 });
  toys.tick(0.1);
  assert(b.p[0] < 3.25 && !b.blocked);
  for (let t = 0; t < 1; t += dt) {
    toys.tick(dt);
    assert(h.grids[1].free(b.p[0], b.p[2]));
  }
  assert(b.blocked && b.dx > 0 && !b.speed);
  const spot = b.p.slice();
  toys.restore(toys.save());
  assert.deepEqual(toys.balls[0].p, spot);
  assert(toys.wish(toys.balls[0]));

  // A glancing collision sends the two ornaments in different directions.
  toys.restore({ delay: 25, balls: [[4.51, 14], [4.78, 14.06]] });
  const [a, target] = toys.balls;
  Object.assign(a, { dx: 1, dz: 0, speed: 3 });
  for (let t = 0; t < 1; t += dt) toys.tick(dt);
  assert(a.blocked && a.p[2] < 13.9 && target.p[2] > 14.15);
  assert(!a.speed && !target.speed);
}

// Both cats chase reachable rebounds. Switching cats releases the bauble.
for (const player of ["Epsilon", "Nova"]) {
  const s = setup(9, "work", "tv", player), h = s.house;
  h.p.p = [4.15, 0, 14];
  h.q.p = [6.05, 0, 14];
  h.baubles.restore({ delay: 25, balls: [[4.51, 14]] });
  const ball = h.baubles.balls[0];
  h.go(h.baubles.wish(ball));
  until(s, () => h.task?.rally?.hits === 2, 5);
  assert.equal(h.task.rally.from, h.q);
  if (player === "Nova") {
    assert(s.switchCat());
    assert(!h.task && h.baubles.balls[0] === ball);
    until(s, () => h.baubles.canBat(ball), 2);
  } else {
    ball.dx = 0;
    ball.dz = -1;
    until(s, () => ball.blocked, 1);
    until(s, () => h.task?.rally?.hits === 3, 6);
    assert.equal(h.task.rally.from, h.p);
    h.stop();
    until(s, () => h.baubles.canBat(ball), 2);
    assert(!h.q.path.length);
  }
}
// A sleeping companion beside the tree keeps his spot.
{
  const s = setup(), h = s.house;
  h.go(h.actions.find(a => a.id === "grayChair"));
  until(s, () => h.task?.sleeping);
  assert(s.switchCat() && h.q.job?.sleeping);
  h.p.p = [4.89, 0, 14];
  h.baubles.restore({ delay: 25, balls: [[4.53, 14]] });
  const ball = h.baubles.balls[0];
  assert(api.dist(h.q.p, ball.p) < 2.55);
  h.go(h.baubles.wish(ball));
  until(s, () => ball.speed > 0, 5);
  assert(!h.task.rally.buddy && h.q.job.sleeping);
  until(s, () => h.task.rally.hits >= 3);
  assert(h.q.job.sleeping);
  h.stop();
}
console.log("Automatic rallies, selective cleanup, steering, switching, blocked shots and naps passed.");

for (const player of ["Nova", "Epsilon"]) {
  // No aiming cone or minimum distance. The other cat can be standing on
  // the ornament, directly behind the player, or across the narrow aisle.
  for (const [x, z] of [[5.07, 14.22], [4.4, 14], [6.74, 13.95], [5.32, 14.02]]) {
    const s = setup(9, "work", "tv", player), h = s.house;
    h.q.p = [x, 0, z];
    h.p.p = [4.81, 0, 14];
    h.baubles.restore({ delay: 25, balls: [[5.07, 14.22]] });
    h.go(h.nearby());
    until(s, () => h.task?.rally?.hits === 2, 8);
    assert.equal(h.task.rally.from, h.q);
    assert(sounds.filter(id => id === "bikeBell").length >= 2);
    until(s, () => h.task?.a.ball?.grip?.action === "eat", 6);
    until(s, () => h.task?.a.ball?.grip?.action === "roll", 10);
    const toy = h.task.a.ball;
    h.stop();
    assert(!toy.grip && !h.p.hugToy && !h.q.hugToy && h.baubles.canBat(toy));
  }
  const s = setup(9, "work", "tv", player), h = s.house;
  h.go(h.actions.find(a => a.id === "pen"));
  until(s, () => h.task?.pen, 55);
  assert.equal(h.floor, 0);
  until(s, () => h.q.toyStairs);
  until(s, () => h.task?.rally?.from === h.q);
  assert.equal(h.q.floor, 0);
  assert(s.done.pen);
  until(s, () => h.task.pen.grip?.action === "roll");
  h.go(h.actions.find(a => a.id === "sniff"));
  until(s, () => s.done.sniff);
  assert(!h.p.hugToy && !h.q.hugToy);
}
console.log("Tight passes, grabbing, rolling, downstairs pen, stair travel and changing wishes passed.");

// Exercise turn taking separately from outdoor rigid-body physics. A silent
// toy should never even ask for a buddy. The sound callback can be muted.
for (const [kind, p, audible] of [
  ["fig", [0, 0, 0], false],
  ["peanut", [0.55, 0, -3.26], false],
  ["peanut", [0, 0, -5], true],
  ["stick", [0.55, 0, -3.26], true],
]) {
  const toy = { kind, p };
  assert.equal(!!api.toySound(toy), audible);
  const cat = () => ({ p: [p[0], 0, p[2] - 0.36], path: [], yaw: 0 });
  const p1 = cat(), p2 = cat(), strikes = [];
  const turn = api.toyGame(toy, p1, {
    aim() {}, pose() {}, move() {}, sound() {}, joined() {},
    partner() { assert(audible); return p2; },
    lineUp() { return true; },
    strike(c) { strikes.push(c); },
  });
  for (let i = 0; i < 900 && strikes.length < 8; i++) assert(turn.tick(1 / 30));
  assert.equal(strikes.length, 8);
  strikes.forEach((c, i) => assert.equal(c, audible && i % 2 ? p2 : p1));
  turn.stop();
  assert(!toy.grip && !p1.hugToy && !p2.hugToy);
}
console.log("Quiet toys, muted sound events and play beyond three swats passed.");
