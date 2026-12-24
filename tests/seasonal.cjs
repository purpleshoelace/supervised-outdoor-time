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
const disk = new Map(), messages = [];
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
  "({createGame, homeRooms, houseJobs, dist, decorThemes,",
  "  seasonalTrim, seasonalDisplay, readAdventure, saveAdventure, restoreAdventure})",
].join("\n"), env, {filename: file, displayErrors: false});

function fresh(name) {
  messages.length = 0;
  seed = 34713;
  env.s = api.createGame(name, {play() {}, step() {}}, (kind, event) => {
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
