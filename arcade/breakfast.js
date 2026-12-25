// Epsilon's 3 AM Breakfast Club. Loaded only on discovery or Arcade replay.
window.BreakfastClub = {
  open({ render, project, drawNap, drawCat, icon, audio, muted, inHouse, onMute, onReturn }) {
    const host = document.createElement("div");
    host.id = "breakfastClub";
    const root = host.attachShadow({ mode: "open" }),
      $ = (id) => root.getElementById(id);
    const back = inHouse ? "Back to house" : "Back to menu";
    const svg = (d) =>
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true"><path d="' +
      d +
      '"/></svg>';
    const buttons = [
      ["meow", "Meow", "Hold · Space", svg("M2 9v6 M7 5v14 M12 2v20 M17 7v10 M22 10v4")],
      ["swat", "Swat", "4 left · K", svg("M5 9l4 12 10-3-3-12z M7 13l10-3 M3 3l2 2 M11 2v2 M20 5l2-2")],
      ["jump", "Pounce", "Time it · F", icon("paw")],
      [
        "purr",
        "Purr",
        "Hold · R",
        svg("M12 21C9 18 2 14 2 8a5 5 0 0 1 10-1A5 5 0 0 1 22 8c0 6-7 10-10 13Z M5 12h4l2-3 2 6 2-3h4"),
      ],
    ];
    // Left to right from the foot of the bed. IDs index sides, not personalities.
    const bedside = ["Eylem", "Brian"];
    root.innerHTML = `<style>:host {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: block;
  color: #fff8e4;
  font:
    800 16px/1.22 Round,
    system-ui,
    sans-serif;
  --gold: #ffda85;
  --night: #201d3a;
  --panel: #211f40f5;
  --mint: #85efcf;
  --rose: #ff9b91;
  --top: max(12px, env(safe-area-inset-top));
  --bottom: max(14px, env(safe-area-inset-bottom));
}
* {
  box-sizing: border-box;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
}
[hidden] {
  display: none !important;
}
#scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 48%, transparent 42%, #11132e66 92%),
    linear-gradient(#0f12365c, transparent 24%, transparent 70%, #13102f99);
  isolation: isolate;
}
canvas {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  pointer-events: none;
}
button {
  appearance: none;
  cursor: pointer;
  border: 0;
  font: inherit;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  border-radius: 26px;
  color: inherit;
  background: var(--panel);
  box-shadow:
    inset 0 0 0 1.5px #ffece429,
    0 4px 10px #0f081d33;
  min-height: 44px;
  padding: 9px 18px;
}
button:hover {
  filter: brightness(1.1);
}
button:focus-visible {
  outline: 3px solid white;
  outline-offset: 3px;
}
button:active,
button.on {
  transform: translateY(2px);
  filter: brightness(1.14);
}
button:disabled {
  filter: grayscale(0.7);
  opacity: 0.57;
}
button svg,
.ico {
  width: 21px;
  height: 21px;
  flex: none;
}
.primary {
  color: #392134;
  background: linear-gradient(#ffe398, #ffb858);
  box-shadow:
    inset 0 2px #fff5bc,
    0 4px #ac593e,
    0 9px 14px #1f162c57;
}
#tools {
  position: absolute;
  top: var(--top);
  right: max(14px, env(safe-area-inset-right));
  display: flex;
  gap: 7px;
  z-index: 4;
}
#tools button {
  width: 42px;
  padding: 0;
  min-height: 42px;
}
#banner {
  text-align: center;
  position: absolute;
  top: calc(var(--top) + 6px);
  width: 100%;
  text-shadow:
    0 2px 10px #0e0928,
    0 2px 1px #19102f;
  pointer-events: none;
}
#banner span,
#card small,
#kicker {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 2.6px;
  color: var(--gold);
}
h1,
h2,
p {
  margin: 0;
}
h1,
h2 {
  font:
    700 clamp(30px, 5.6vh, 62px) / 1.07 Story,
    Georgia,
    serif;
  letter-spacing: -1.3px;
}
h1 {
  margin: 3px 0;
}
#banner p {
  font-size: clamp(14px, 2vh, 18px);
}
#offer,
#result {
  position: absolute;
  bottom: calc(var(--bottom) + 8px);
  left: 0;
  right: 0;
  text-align: center;
  text-shadow: 0 2px 6px #151026;
}
#offer p,
#result p {
  margin: 0 auto 14px;
  font-size: clamp(14px, 2.3vh, 19px);
  max-width: min(90%, 580px);
  text-wrap: balance;
}
.row {
  display: flex;
  justify-content: center;
  gap: 10px;
  align-items: center;
}
#offer button,
#result button {
  min-height: 50px;
  padding: 10px 22px;
  font-size: 17px;
}
#meters {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  top: var(--top);
  display: flex;
  justify-content: center;
  gap: 9px;
  align-items: center;
  width: min(545px, 100% - 226px);
  pointer-events: none;
}
.sleeper,
#clock {
  flex: 1;
  background: #1b1a37ec;
  border: 1.5px solid #e6d2ff35;
  border-radius: 19px;
  padding: 10px 15px;
  box-shadow: 0 4px 12px #14082145;
}
.sleeper {
  min-width: 0;
}
.sleeper div {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
}
.sleeper small {
  font-size: 12px;
  color: var(--mint);
}
.track {
  height: 9px;
  margin-top: 6px;
  background: #474762;
  border-radius: 10px;
  overflow: hidden;
  display: block;
}
.track i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #6bd8c2, #b4f7c0);
  border-radius: 10px;
  transition: width 0.13s;
}
#clock {
  flex: none;
  min-width: 112px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  color: var(--gold);
  font-size: 20px;
}
#clock small {
  display: block;
  color: #ece2ff;
  font-size: 11px;
  letter-spacing: 0.5px;
}
#dock {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: min(650px, 98%);
  bottom: var(--bottom);
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 9px;
}
#hint {
  font-size: 15px;
  text-align: center;
  max-width: 100%;
  text-shadow: 0 1px 2px #0b0927;
  background: #161630dc;
  border: 1px solid #fff2;
  border-radius: 20px;
  padding: 6px 15px;
  text-wrap: balance;
}
#actions {
  gap: 8px;
  width: 100%;
  display: flex;
  justify-content: center;
}
#actions button {
  flex: 1;
  max-width: 142px;
  border-radius: 20px;
  padding: 10px 5px;
  display: grid;
  grid-template-columns: auto auto;
  grid-template-rows: auto auto;
  gap: 1px 7px;
  min-height: 63px;
  border: 1px solid #efdcff35;
}
#actions svg {
  grid-row: 1/3;
  width: 26px;
  height: 26px;
  color: var(--gold);
}
#actions b {
  font-size: 16px;
}
#actions small {
  font-size: 11px;
  color: #c5bddf;
}
#actions .on {
  box-shadow: inset 0 0 0 2px var(--gold);
  background: #563659;
}
#meter {
  position: relative;
  width: min(285px, 80%);
  background: var(--night);
  height: 20px;
  border-radius: 20px;
  border: 4px solid var(--night);
  overflow: hidden;
}
#zone,
#power {
  height: 100%;
  position: absolute;
  left: 0;
  background: var(--gold);
}
#zone {
  background: var(--mint);
  left: 68%;
  width: 23%;
}
#power {
  width: 4px;
  background: white;
  box-shadow: 0 0 5px #11081d;
}
#sheet {
  position: absolute;
  inset: 0;
  z-index: 5;
  background: #10112f90;
  display: grid;
  place-items: center;
  backdrop-filter: blur(5px);
  padding: 12px;
}
#card {
  background: var(--panel);
  border: 1.5px solid #e8d1fe44;
  border-radius: 28px;
  text-align: center;
  max-width: 415px;
  max-height: 100%;
  overflow: auto;
  touch-action: pan-y;
  padding: 25px;
  box-shadow: 0 15px 50px #11082987;
}
#card * {
  touch-action: pan-y;
}
#card h2 {
  font-size: 32px;
  margin: 7px auto 12px;
}
#card p {
  font-size: 15px;
  margin: 10px 0;
  text-align: left;
  color: #e6e0fa;
  line-height: 1.34;
}
#card b {
  color: var(--gold);
}
#card .row {
  margin-top: 18px;
}
#card button {
  font-size: 15px;
  padding: 9px 15px;
}
#veil {
  position: absolute;
  inset: 0;
  background: #0b0922;
  opacity: 0;
  pointer-events: none;
}
#lapse {
  position: absolute;
  top: max(14%, var(--top));
  left: 50%;
  transform: translateX(-50%);
  border-radius: 2em;
  color: var(--gold);
  display: flex;
  gap: .35em;
  align-items: center;
  white-space: nowrap;
  padding: .16em .55em;
  font-size: clamp(25px, min(6vh, 11vw), 61px);
  font-variant-numeric: tabular-nums;
  letter-spacing: .02em;
  background: #1b1939df;
  border: 1px solid #ffdfa563;
  box-shadow: 0 6px 28px #20113445;
  pointer-events: none;
}
#lapse svg {width:.85em;height:.85em}
#leftSide {color:#e3dbff}
#leftSide small {color:#cbc1ed}
#leftSide svg {width:100%;height:11px;display:block;margin-top:4px;color:#b8aeed}
#leftSide.warning {background:#5a293e;border-color:#ffb590}
#leftSide.warning :is(small,svg) {color:#ffbc9d}
#hint.warning {background:#5c263e;color:#fff5d7;border-color:#ffa492}
#bar1 {width:0}
@media(max-width:460px) {
 #leftSide, #rightSide {padding-inline:7px;font-size:13px}
 .sleeper small {font-size:11px}
 .sleeper div {gap:2px}
 #clock {min-width:79px;padding-inline:5px}
}
@media(max-height:525px) and (orientation:landscape) {
 #leftSide svg {height:8px;margin-top:1px}
 #lapse {top:9%}
}

@media (max-width: 790px) {
  #meters {
    width: min(95%, 490px);
    top: calc(var(--top) + 44px);
    gap: 5px;
  }
  #tools {
    right: 10px;
    gap: 6px;
  }
  #tools button {
    width: 38px;
    min-height: 38px;
  }
  #banner {
    top: calc(var(--top) + 44px);
    padding: 0 10px;
  }
  #offer .row {
    flex-direction: column-reverse;
  }
  #offer button,
  #result button {
    min-height: 43px;
    font-size: 16px;
    padding: 8px 18px;
  }
  .sleeper,
  #clock {
    padding: 8px 10px;
    border-radius: 15px;
    font-size: 14px;
  }
  #clock {
    font-size: 17px;
    min-width: 89px;
  }
  #actions {
    gap: 5px;
  }
  #actions button {
    display: flex;
    flex-direction: column;
    gap: 1px;
    border-radius: 17px;
    padding: 7px 0;
  }
  #actions small {
    font-size: 10px;
  }
  #actions svg {
    width: 22px;
    height: 22px;
  }
  #actions b {
    font-size: 14px;
  }
  #hint {
    font-size: 14px;
  }
}
@media (max-height: 525px) and (orientation: landscape) {
  :host {
    --top: 6px;
    --bottom: 7px;
  }
  #meters {
    left: 8px;
    top: var(--top);
    transform: none;
    width: min(59%, 390px);
  }
  #clock,
  .sleeper {
    font-size: 13px;
    border-radius: 13px;
    padding: 5px 10px;
  }
  #clock {
    min-width: 80px;
  }
  .track {
    height: 6px;
    margin-top: 2px;
  }
  #banner {
    top: 9px;
  }
  #banner span,
  #banner p {
    font-size: 11px;
  }
  #banner h1 {
    font-size: 26px;
  }
  #offer,
  #result {
    bottom: 10px;
  }
  #offer .row {
    flex-direction: row;
  }
  #offer p,
  #result p {
    font-size: 13px;
    margin-bottom: 6px;
  }
  #offer button,
  #result button {
    min-height: 36px;
    font-size: 14px;
    padding: 6px 14px;
  }
  #dock {
    gap: 4px;
  }
  #hint {
    padding: 3px 12px;
    font-size: 12px;
  }
  #actions button {
    display: flex;
    flex-direction: row;
    min-height: 39px;
    padding: 4px 6px;
    gap: 4px;
    max-width: 117px;
  }
  #actions small {
    display: none;
  }
  #actions b {
    font-size: 14px;
  }
  #actions svg {
    width: 19px;
    height: 19px;
  }
  #card {
    padding: 14px 19px;
  }
  #card p {
    font-size: 13px;
    margin: 6px auto;
  }
  #card h2 {
    font-size: 24px;
    margin: 3px auto;
  }
  #card .row {
    margin-top: 10px;
  }
}
#actions .waiting {
  opacity: 0.63;
}
#banner p {
  padding: 0 7%;
  text-wrap: balance;
}
@media (max-width: 420px) {
  #banner h1 {
    font-size: clamp(28px, 10vw, 39px);
  }
  #banner p {
    font-size: 15px;
  }
}
@media (max-height: 660px) and (orientation: portrait) {
  #banner {
    top: 24px;
  }
  #banner h1 {
    font-size: 30px;
    margin-top: 10px;
  }
  #offer {
    bottom: 10px;
  }
  #offer p {
    margin-bottom: 6px;
  }
  #offer .row {
    gap: 5px;
  }
  #offer button {
    min-height: 37px;
    padding: 6px 15px;
  }
}
@media (max-height: 525px) and (orientation: landscape) {
  #banner p {
    padding: 0 16%;
  }
}
</style>
<div id="scene" role="dialog" aria-label="Epsilon’s 3 AM Breakfast Club" aria-modal="true">
<canvas aria-hidden="true"></canvas>
<div id="banner" hidden><span id="kicker">Epsilon’s 3 AM</span><h1>Breakfast Club</h1><p id="sub">“I have never been fed in my entire life.”</p></div>
<div id="offer" hidden><p>Wake Brian by 4&nbsp;AM. Dodge Eylem’s roll.</p>
 <div class="row"><button id="later">${inHouse ? "Go back to sleep" : back}</button><button id="demand" class="primary">${icon("paw")} Demand breakfast</button></div></div>
<div id="meters" hidden>
  <div class="sleeper" id="leftSide"><div>${bedside[0]} <small id="rest">Asleep</small></div>
    <svg viewBox="0 0 144 12" preserveAspectRatio="none" aria-hidden="true"><path id="breath" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>
  </div>
  <div id="clock"><span id="hour">3:00 AM</span><small>Wake Brian</small></div>
  <div class="sleeper" id="rightSide"><div>${bedside[1]} <small id="num1">0%</small></div>
    <span class="track"><i id="bar1"></i></span>
  </div>
</div>
<div id="dock" hidden><div id="meter" hidden><div id="zone"></div><div id="power"></div></div><div id="hint" role="status"></div>
<div id="actions">${buttons.map(([id, label, key, glyph]) => '<button id="' + id + '">' + glyph + "<b>" + label + "</b><small>" + key + "</small></button>").join("")}</div></div>
<div id="result" hidden><p></p><div class="row"><button id="return" class="primary">${back}</button></div></div>
<div id="tools" hidden><button id="mute"></button><button id="pause" aria-label="Pause and how to play">${icon("pause")}</button><button id="leave" aria-label="${back}">${icon("x")}</button></div>
<div id="sheet" hidden><div id="card"><small>3 AM Breakfast Club</small><h2>Midnight tactics</h2>
<p><b>Wake Brian</b> on the right before 4 AM. You have 90 seconds. Keep changing tactics or he’ll sleep through it.</p>
<p><b>Watch Eylem.</b> She sleeps through everything, but a sudden turn can knock you off the bed. When she stirs, tap Brian’s pillow or run to the red throw.</p>
<p><b>Walk</b> by tapping the duvet or using WASD / arrows. Hold <b>Meow</b> or Space and release on mint.</p>
<p><b>Swat</b> with K or swipe an object. <b>Pounce</b> with F when Brian’s paw turns mint.</p>
<p>Hold <b>Purr</b> or R by Brian’s face. Let go before he tunes you out.</p>
<div class="row"><button id="quit">${back}</button><button class="primary" id="resume">Resume</button></div></div></div>
<div id="veil"></div><div id="lapse"><svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M24 25A14 14 0 0 1 11 2a13 13 0 1 0 13 23Z"/><path fill="#fff7d7" d="M22 3l1.3 5.7L29 10l-5.7 1.3L22 17l-1.3-5.7L15 10l5.7-1.3z"/></svg><span id="nightTime">9:00 PM</span></div></div>`;
    const canvas = root.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    const events = new AbortController(),
      listen = (el, type, fn) => el.addEventListener(type, fn, { signal: events.signal, capture: true });
    const { sin, cos, PI, abs, hypot, min, max } = Math,
      clamp = (v, l = 0, h = 1) => min(h, max(l, v)),
      mix = (a, b, f) => a + (b - a) * f;
    const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v)),
      rand = (a, b) => a + Math.random() * (b - a);
    const people = bedside.map((name, id) => ({
      id,
      name,
      brian: name === "Brian",
      x: id ? 0.465 : -0.465,
      wake: 0,
      up: 0,
      jolt: 0,
      roll: 0,
      cover: 0,
      turnAt: rand(5, 10) + id * 3,
      react: 0,
      head: [],
      last: -10,
      repeats: 0,
      step: 0,
      beat: rand(0, 1),
    }));
    const [eylem, brian] = people;
    const objects = Array.from({ length: 4 }, (_, id) => ({
      id,
      side: id < 2 ? -1 : 1,
      x: (id < 2 ? -1 : 1) * (id % 2 ? 1.544 : 1.217),
      z: -0.625,
      fall: null,
    }));
    const cat = { x: 0, y: 0.77, z: 0.61, yaw: 0, speed: 0, stride: 0 },
      keys = new Set(),
      pops = [];
    let t = 0,
      elapsed = 0,
      minutes = 0,
      sceneTime = 0,
      phase = "intro",
      paused = false,
      closed = false;
    let pose = "idle",
      poseStart = 0,
      poseEnd = 0,
      selected = brian.id,
      goal = null,
      motion = null;
    let held = "",
      pointer = null,
      charge = 0,
      purrLimit = 0,
      purring = false,
      cool = 0,
      noise = 0;
    const wakeTime = 3.03;
    const rollWarning = 1.55;
    const openTinAt = 0.31,
      scoopAt = 0.65,
      serveAt = 1.13;
    const pourAt = 0.4,
      pourTime = 0.39,
      firstBite = 1.85;
    let rollAt = rand(7, 11),
      rollAge = Infinity,
      fall = null,
      flight = 0;
    let outcome = "",
      won = false,
      tip = "",
      tipUntil = 0,
      speech = null,
      shake = 0,
      camera = 0,
      lastHint = "",
      swipe = null;
    let stopPurr,
      voiceStops = [],
      snoreAt = 2.45;
    const music = audio.arcadeMusic?.("night");
    function cue(id, speed = 1, loop = false) {
      if (muted || paused || closed) return;
      const stop = audio.arcadeVoice(id, speed, loop);
      if (stop) voiceStops.push(stop);
      return stop;
    }
    function silence() {
      for (const stop of voiceStops) stop();
      voiceStops = [];
      stopPurr = null;
    }
    function mumble(text, duration = 1.85) {
      speech = { p: brian, text, end: t + duration };
    }
    function hint(msg, dt = 2.25) {
      tip = msg;
      tipUntil = t + dt;
    }
    function pop(text, p, color = "#ffdc86") {
      pops.push({ text, at: [p.x, 1.1, -0.36], time: t, color });
    }
    function act(key, duration) {
      pose = key;
      poseStart = t;
      poseEnd = t + duration;
    }
    function show(id, yes) {
      $(id).hidden = !yes;
    }
    function change(next) {
      phase = next;
      sceneTime = 0;
      show("banner", next === "offer" || next === "end");
      show("offer", next === "offer");
      show("tools", next !== "intro");
      show("pause", next === "play");
      show("leave", next !== "end");
      show("meters", next === "play");
      show("dock", next === "play");
      show("result", next === "end");
    }
    function finish(id) {
      change("end");
      clearInput();
      motion = goal = null;
      cat.speed = shake = 0;
      speech = null;
      pops.length = 0;
      outcome = id;
      const result = {
        single: ["Breakfast is served!", "Brian got up and opened a can of soft food."],
        nova: ["Breakfast for two", "Soft food for Epsilon. Crunchy kibble for Nova."],
        fall: ["Over the edge!", "Eylem rolled over in her sleep. Epsilon landed on the rug."],
        late: ["Still asleep", "4 AM. Brian never got up. The snoring continues."],
      }[id];
      if (won) {
        cat.x = id === "nova" ? -0.305 : 0;
        cat.z = -0.135;
        cat.y = 0.035;
        cat.yaw = 0;
        cue(id === "nova" ? "Nova" : "complete");
      } else {
        if (id === "late") {
          cat.x = 0;
          cat.z = 0.56;
          cat.yaw = 0;
          act("sleep", 1000);
          cue("snore");
        } else act("sit", 1000);
      }
      $("kicker").textContent = clock() + "  ·  Breakfast Club";
      root.querySelector("h1").textContent = result[0];
      $("sub").textContent = result[1];
      $("result").querySelector("p").textContent =
        id === "nova" ? "Nobody had to wake Nova." : won ? "Epsilon has graciously accepted." : "";
      $("return").focus({ preventScroll: true });
    }

    function wakeBrian() {
      won = true;
      clearInput();
      motion = goal = null;
      cat.speed = shake = 0;
      cat.yaw = Math.atan2(brian.x - cat.x, -0.8 - cat.z);
      act("sit", 2);
      change("wake");
      brian.cover = 0;
      cue("chime");
      mumble("Okay, buddy. Breakfast.", 1.65);
    }

    function offBed() {
      clearInput();
      motion = goal = speech = null;
      cat.speed = shake = 0;
      const yaw = cat.yaw > PI - 0.79 ? cat.yaw - 2 * PI : cat.yaw;
      fall = { x: cat.x, y: cat.y, z: cat.z, yaw };
      change("fall");
      cue("zoom", 0.85);
      act("startle", 0.27);
    }

    function leave() {
      if (closed) return;
      closed = true;
      music?.close();
      events.abort();
      silence();
      host.remove();
      document.body.classList.remove("nightGame");
      onReturn(won);
    }
    function clearInput() {
      keys.clear();
      pointer = null;
      swipe = null;
      held = "";
      charge = 0;
      purring = false;
      stopPurr?.();
      stopPurr = null;
      for (const [id] of buttons) $(id).classList.remove("on");
    }
    function pause() {
      if (closed || paused || phase !== "play") return;
      paused = true;
      music?.update(false);
      clearInput();
      silence();
      show("sheet", true);
      $("resume").focus({ preventScroll: true });
    }
    function resume() {
      paused = false;
      show("sheet", false);
      audio.start();
      $("pause").blur();
    }
    function offer() {
      change("offer");
      show("veil", false);
      show("lapse", false);
      act("sit", 99);
      $("demand").focus({ preventScroll: true });
    }
    function start() {
      audio.start();
      change("play");
      act("idle", 1);
      cue("noticed");
      hint("Tap Brian’s pillow on the right. Hold Meow and release on mint.", 5.4);
    }
    function clock() {
      return minutes >= 60 ? "4:00 AM" : "3:" + String(minutes).padStart(2, "0") + " AM";
    }
    function setSound() {
      $("mute").innerHTML = icon(muted ? "mute" : "sound");
      $("mute").setAttribute("aria-label", muted ? "Turn sound on" : "Mute sound");
    }
    $("mute").onclick = () => {
      muted = !muted;
      onMute(muted);
      $("mute").blur();
      if (muted) { silence(); music?.update(false); }
      else {
        audio.start();
        cue("click");
      }
      setSound();
    };
    $("later").onclick = $("quit").onclick = $("return").onclick = $("leave").onclick = leave;
    $("demand").onclick = start;
    $("pause").onclick = pause;
    $("resume").onclick = resume;
    setSound();
    // Only Brian can wake up. Repeated sounds eventually get no response.
    function stir(amount, method) {
      if (phase !== "play" || amount <= 0) return;
      if (method === "meow") amount *= 1.15;
      if (method !== "step" && method !== "purr") {
        if (brian.method !== method || elapsed - brian.lastSound > 6) brian.repeats = 0;
        brian.method = method;
        brian.lastSound = elapsed;
        if (method === "meow" || method === "jump") amount *= [1, 0.63, 0.3, 0][min(3, brian.repeats++)];
        if (!amount) {
          ignore();
          return;
        }
        if (brian.cover > 0.3) amount *= 0.48;
        pop("+" + Math.round(amount), brian);
        brian.jolt = 0.72;
      }
      brian.last = elapsed;
      brian.wake = min(100, brian.wake + amount);
      if (brian.wake >= 100) wakeBrian();
    }
    function ignore() {
      speech = null;
      brian.react = elapsed + 2.5;
      brian.turnAt = max(brian.turnAt, brian.react + 1);
      brian.defense = "blanket";
      hint("Brian’s ignoring you. Try a different tactic.", 2.4);
      cue("snore", 0.93);
    }

    // Give the player time to cross the duvet after disturbing Eylem.
    function disturb() {
      if (rollAge > 2.54) rollAt = min(rollAt, elapsed + rollWarning + 0.35);
    }
    function inReach() {
      return cat.x < 0.04 && cat.x > -1.02 && cat.z < 0.58;
    }
    function warning() {
      return elapsed >= rollAt - rollWarning && elapsed < rollAt;
    }
    function turnOver(dt) {
      if (elapsed >= rollAt && phase === "play") {
        rollAt = elapsed + rand(8, 14);
        rollAge = 0;
        cue("rub", 0.85);
      }
      const before = rollAge;
      rollAge += dt;
      // Draw the shoulder back, roll hard to the left, then settle.
      eylem.roll = warning()
        ? 0.24 * smooth((elapsed - rollAt + rollWarning) / rollWarning)
        : 0.24 -
          1.38 * smooth(rollAge / 0.32) +
          0.19 * smooth((rollAge - 0.32) / 0.32) +
          (fall ? 0.23 : 0.95) * smooth((rollAge - 1.24) / 1.3);
      if (phase === "play" && before < 0.165 && rollAge >= 0.165 && inReach()) offBed();
    }

    function leap(x, z, duration, land) {
      goal = null;
      cat.speed = 0;
      cat.yaw = Math.atan2(x - cat.x, z - cat.z);
      motion = { x, z, fromX: cat.x, fromZ: cat.z, time: duration, age: 0, land };
    }
    function swat(obj) {
      if (!obj || obj.fall != null || motion || cool > 0 || phase !== "play" || paused) return;
      selected = obj.side > 0 ? 1 : 0;
      clearInput();
      cool = 1.48;
      leap(obj.x - obj.side * 0.166, obj.z + 0.17, 0.47, () => {
        cat.yaw = obj.side * 2.4;
        act("bat", 0.63);
        obj.fall = -0.235;
        motion = {
          fromX: cat.x,
          fromZ: cat.z,
          x: cat.x,
          z: cat.z,
          time: 0.43,
          age: 0,
          wait: true,
          land: () => {
            leap(obj.side * 0.68, -0.14, 0.4, () => {
              act("land", 0.21);
              cat.yaw = Math.PI;
            });
          },
        };
      });
    }
    function crash(o) {
      noise += 2;
      shake = 0.23;
      hint(noise >= 6 ? "Was that Nova coming down the hall?" : "Clatter! Brian stirred.", 1.6);
      if (o.id % 2) {
        cue("board", 0.68);
        cue("pawWood", 0.72);
      } else cue("clatter");
      // The other nightstand is risky, but the crash still carries across the bed.
      if (o.side < 0) disturb();
      stir(o.side < 0 ? 12 : 15, "swat");
    }
    function beat() {
      return (elapsed * 0.64 + brian.beat) % 1;
    }
    function jump(p) {
      const perfect = beat() > 0.68 && beat() < 0.91;
      const covered = brian.cover > 0.38;
      cool = 1.56;
      clearInput();
      cue("pounce");
      selected = p.id;
      leap(p.x, -0.126, 0.46, () => {
        cat.yaw = Math.PI;
        act("land", 0.29);
        shake = 0.13;
        cue("bed", 0.97);
        if (!p.brian) {
          disturb();
          hint("Eylem’s starting to stir. Move right!");
          return;
        }
        if (covered) return ignore();
        hint(perfect ? "Perfect landing!" : "Wait for the mint paw for a bigger bounce.");
        stir(perfect ? 18 : 6, "jump");
      });
    }
    function begin(id, ptr) {
      if (phase !== "play" || paused || motion || held || cool > 0) return;
      const p = people[selected];
      if (id === "swat")
        return swat(
          objects.find((o) => o.fall == null && o.side > 0 === p.brian) ||
            objects.find((o) => o.fall == null),
        );
      if (id === "jump") return jump(p);

      held = id;
      pointer = ptr;
      charge = 0;
      $(id).classList.add("on");
      if (id === "purr") {
        purrLimit = rand(2.3, 3.65);
        goal = [p.x, -0.445];
        purring = false;
        hint("Approaching " + p.name + "… keep holding.");
      } else {
        cat.yaw = 0;
        cat.speed = 0;
        goal = null;
        act("sit", 3);
      }
    }
    function releaseHold(ptr) {
      if (!held || pointer !== ptr) return;
      const p = people[selected],
        power = charge,
        id = held;
      clearInput();
      goal = null;
      if (id === "meow") {
        const sweet = power >= 0.68 && power <= 0.91;
        const n = sweet ? 12 : power > 0.91 ? 6 : 3 + power * 6;
        act("meow", 0.8);
        cue("Epsilon");
        cool = 0.77;
        if (power > 0.91) noise++;
        hint(sweet ? "That’s the note!" : "Release in the mint zone for a stronger meow.", 1.7);
        if (sweet && p.brian && brian.repeats < 2) mumble("Mmm…");
        stir(n * (p.brian ? 1 : 0.45), "meow");
        if (!p.brian) disturb();
      } else {
        cool = 0.36;
        act("idle", 0.4);
        if (p.brian) hint("Try another sound before he drifts off.", 1.5);
      }
    }

    function choose(x, z) {
      if (motion) return;
      if (held) clearInput();
      selected = x > 0 ? brian.id : eylem.id;
      goal = [clamp(x, -0.827, 0.827), clamp(z, -0.44, 0.937)];
      hint(
        selected === brian.id
          ? "Hold Purr near Brian or pounce on mint."
          : "Eylem is asleep. Watch for a roll!",
        2.4,
      );
    }
    const actionKey = { " ": "meow", k: "swat", f: "jump", r: "purr" };
    listen(window, "keydown", (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (
        k === "tab" ||
        k === "enter" ||
        (k === " " && (paused || phase !== "play" || root.activeElement?.closest("#tools")))
      )
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.repeat) return;
      if (k === "escape" || k === "p") {
        if (paused) resume();
        else if (phase === "play") pause();
        else if (k === "escape") leave();
        return;
      }
      if (phase === "intro") {
        offer();
        return;
      }
      if (phase !== "play" || paused) return;
      if (actionKey[k]) begin(actionKey[k], k);
      else if (k === "1" || k === "2") choose(people[+k - 1].x, -0.17);
      else {
        if (held && ["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"].includes(k))
          clearInput();
        keys.add(k);
      }
    });
    listen(window, "keyup", (e) => {
      const k = e.key.toLowerCase();
      keys.delete(k);
      releaseHold(k);
    });
    for (const [id] of buttons) {
      const el = $(id);
      el.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        begin(id, e.pointerId);
      };
      el.onpointerup = (e) => releaseHold(e.pointerId);
      el.onlostpointercapture = el.onpointercancel = (e) => {
        if (pointer === e.pointerId) clearInput();
      };
      el.onclick = (e) => {
        if (e.detail === 0 && e.pointerType !== "touch" && !e.pointerType) {
          begin(id, "keyboard");
          releaseHold("keyboard");
        }
      };
    }
    function near(x, y, pos, r) {
      const [a, b] = project(pos);
      return hypot(x - a, y - b) < r;
    }
    $("scene").onpointerdown = (e) => {
      if (e.target.closest("button,#dock,#sheet") || paused) return;
      if (phase === "intro") {
        offer();
        return;
      }
      if (phase !== "play" || motion || swipe) return;
      let { clientX: x, clientY: y } = e;
      const radius = clamp(scale * 0.133, 22, 51);
      const obj = objects
        .filter((o) => o.fall == null)
        .sort((a, b) => abs(project([a.x, 0.89, a.z])[0] - x) - abs(project([b.x, 0.89, b.z])[0] - x))
        .find((o) => near(x, y, [o.x, 0.91, o.z], radius));
      if (obj && !held && !(warning() && inReach() && obj.side > 0)) {
        swipe = { obj, x, y, id: e.pointerId };
        $("scene").setPointerCapture(e.pointerId);
        return;
      }
      for (const p of people) {
        if (p.brian && !held && !(warning() && inReach()) && near(x, y, [p.x, 0.91, 0.175], radius)) {
          if (cool <= 0) jump(p);
          return;
        }
        if (near(x, y, p.head, radius * 1.5)) return choose(p.x, -0.36);
      }
      const z = camZ + ((y - innerHeight / 2) / scale + (0.82 - camY) * cos(pitch)) / sin(pitch);
      choose((x - innerWidth / 2) / scale, z);
    };
    $("scene").onpointermove = (e) => {
      if (swipe && swipe.id === e.pointerId && hypot(swipe.x - e.clientX, swipe.y - e.clientY) > 17) {
        swat(swipe.obj);
        swipe = null;
      }
    };
    $("scene").onpointerup = (e) => {
      if (swipe?.id === e.pointerId) {
        swat(swipe.obj);
        swipe = null;
      }
    };
    $("scene").onpointercancel = () => (swipe = null);
    function move(dt) {
      cat.speed = 0;
      if (motion) {
        const m = motion;
        m.age += dt;
        const f = clamp(m.age / m.time);
        cat.x = mix(m.fromX, m.x, f);
        cat.z = mix(m.fromZ, m.z, f);
        if (f === 1) {
          motion = null;
          m.land();
        }
        return;
      }
      if (held === "meow") return;
      const key = (a, b) => +(keys.has(a) || keys.has(b));
      let dx = key("d", "arrowright") - key("a", "arrowleft"),
        dz = key("s", "arrowdown") - key("w", "arrowup");
      if (held === "purr") {
        const p = people[selected];
        goal = [p.x + p.roll * 0.09, -0.44];
        dx = dz = 0;
      } else if (dx || dz) goal = null;
      if (goal) {
        dx = goal[0] - cat.x;
        dz = goal[1] - cat.z;
      }
      const len = hypot(dx, dz);
      if (len < 0.01) {
        goal = null;
        return;
      }
      const step = min(len, dt * 1.45);
      const x = clamp(cat.x + (step * dx) / len, -0.83, 0.83),
        z = clamp(cat.z + (step * dz) / len, -0.45, 0.94);
      const distance = hypot(cat.x - x, cat.z - z);
      cat.speed = distance / max(0.001, dt);
      cat.stride += distance * 17;
      cat.x = x;
      cat.z = z;
      cat.yaw = Math.atan2(dx, dz);
      if (!held && !goal && abs(x) > 0.12) selected = x > 0 ? 1 : 0;
      for (const p of people) {
        if (abs(x - p.x) < 0.31 && z < 0.36 && z > -0.34 && elapsed - p.step > 1.55 && cat.speed > 0.1) {
          p.step = elapsed;
          cue("pawRug", 0.94);
          if (p.brian) {
            pop("Pat pat", p, "#ade7ff");
            stir(2, "step");
          } else disturb();
        }
      }
    }
    function update(dt) {
      elapsed = min(90, elapsed + dt);
      minutes = Math.floor((elapsed * 2) / 3);
      if (elapsed >= 90) return finish("late");
      cool = max(0, cool - dt);
      shake = max(0, shake - dt);
      for (const o of objects)
        if (o.fall != null) {
          const prev = o.fall;
          o.fall += dt;
          if (prev < 0.49 && o.fall >= 0.49) crash(o);
          if (phase !== "play") return;
        }
      if (elapsed - brian.last > 2.7) brian.wake = max(0, brian.wake - dt * 1.1);
      if (elapsed >= brian.turnAt) {
        brian.turnAt = elapsed + rand(7, 12);
        brian.react = elapsed + rand(1.9, 3.3);
        brian.defense = Math.random() < 0.48 ? "blanket" : "turn";
        if (brian.defense === "turn") cue("snore");
      }
      const active = elapsed < brian.react;
      brian.cover += ((active && brian.defense === "blanket" ? 1 : 0) - brian.cover) * min(1, dt * 6);
      brian.roll += ((active && brian.defense === "turn" ? 0.52 : 0) - brian.roll) * min(1, dt * 4);
      move(dt);
      if (phase !== "play") return;
      if (inReach() && !motion) disturb();
      turnOver(dt);
      if (phase !== "play") return;
      if (held === "meow") {
        charge = clamp(charge + dt * 0.8);
        if (charge >= 1) releaseHold(pointer);
      }
      if (held === "purr") {
        const p = people[selected];
        if (hypot(cat.x - p.x, cat.z + 0.44) < 0.13) {
          if (!purring) {
            purring = true;
            stopPurr = cue("purr", 1, true);
            act("rub", 4);
          }
          cat.yaw = PI;
          cat.speed = 0;
          if (!p.brian) return;
          charge += (dt * (1 + abs(p.roll) * 0.45)) / purrLimit;
          if (p.cover < 0.42) stir(dt * 5.8, "purr");
          if (phase === "play" && charge >= 1) {
            clearInput();
            goal = null;
            act("idle", 0.45);
            cool = 0.65;
            ignore();
          }
        }
      }
    }

    function ui() {
      const alert = warning(),
        risk = alert && (inReach() || (goal && goal[0] < 0.04 && goal[1] < 0.58));
      $("bar1").style.width = brian.wake + "%";
      $("num1").textContent = Math.floor(brian.wake) + "%";
      $("rest").textContent = alert ? "Stirring" : rollAge < 1.3 ? "Rolling" : "Asleep";
      $("leftSide").classList.toggle("warning", alert || rollAge < 1.3);
      $("leftSide").style.borderColor =
        alert || rollAge < 1.3 ? "#ffac95" : selected === eylem.id ? "#ffdc87" : "";
      $("rightSide").style.borderColor = selected === brian.id ? "#ffdc87" : "";
      // Show Eylem’s breathing, never a second wake meter.
      const pulse = alert ? 4 : 1;
      let wave = "";
      for (let x = 1; x < 144; x += 2)
        wave +=
          (x === 1 ? "M" : "L") +
          x +
          " " +
          (6 + (alert ? 4.7 : 3.3) * sin(x * 0.105 * pulse - t * 2.4 * pulse)).toFixed(1);
      $("breath").setAttribute("d", wave);
      $("hour").textContent = clock();
      const left = objects.filter((o) => o.fall == null).length;
      $("swat").querySelector("small").textContent = left + " left · K";
      $("swat").disabled = !left;
      for (const [id] of buttons)
        $(id).classList.toggle("waiting", !!motion || cool > 0 || (!!held && held !== id));
      $("jump").classList.toggle(
        "on",
        selected === brian.id && beat() > 0.68 && beat() < 0.91 && brian.cover < 0.38,
      );
      let msg =
        t < tipUntil
          ? tip
          : [
              "Brian’s on the right. Tap his pillow to move closer.",
              "Swipe a bedside object to make a racket.",
              "Pounce on Brian when the paw turns mint.",
              "If Eylem stirs, tap the red throw or move right.",
              "Hold Purr near Brian. Let go before he tunes you out.",
            ][Math.floor(elapsed / 5) % 5];
      if (t >= tipUntil && brian.cover > 0.38) msg = "Brian’s under the covers. Wait for the paw.";
      if (held === "meow") msg = "Release on mint for a magnificent meow!";
      if (purring && selected === brian.id)
        msg = charge > 0.71 ? "Release now or he’ll tune you out!" : "Purring… release before the bar fills.";
      if (risk) msg = "Eylem’s turning! Tap the right side now!";
      $("hint").classList.toggle("warning", risk);
      if (msg !== lastHint) {
        $("hint").textContent = msg;
        lastHint = msg;
      }
      const measuring = held === "meow" || (purring && selected === brian.id);
      show("meter", measuring);
      if (measuring) {
        $("zone").style.cssText =
          held === "meow"
            ? ""
            : "left:0;width:" + charge * 100 + "%;background:" + (charge > 0.7 ? "#ff9188" : "#77eace");
        $("power").style.left = clamp(charge * 100, 0, 98) + "%";
      }
    }

    let scale = 1,
      pitch = 0.8,
      camY = 0.78,
      camZ = 0;
    const paw = new Path2D("M-7 3Q-4-2 0-2T7 3Q11 10 3 8L0 7 -3 8Q-11 10-7 3");
    function overlays(w, h) {
      const dpr = min(2, devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      function text(str, x, y, size, col = "#fff1ce") {
        ctx.font = "850 " + size + "px Round, system-ui";
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#201835a8";
        ctx.strokeText(str, x, y);
        ctx.fillStyle = col;
        ctx.fillText(str, x, y);
      }
      const [lx, ly] = project([1.408, 1.195, -1.026]);
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, scale * 0.8);
      glow.addColorStop(0, "#ffc66665");
      glow.addColorStop(1, "#ffb35a00");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 1; i <= 42; i++) {
        const x = w * ((0.618 * i + 0.006 * t) % 1),
          y = h * ((0.31 * i + 0.008 * t) % 1);
        ctx.fillStyle = "rgba(255,237,181," + (0.2 + 0.18 * sin(i + t)) + ")";
        ctx.beginPath();
        ctx.arc(x, y, 0.5 + (i % 3) * 0.48, 0, 2 * PI);
        ctx.fill();
      }
      if (won && phase === "end") return;
      for (const p of people) {
        const [x, y] = project(p.head);
        if (p.up < 0.1 && speech?.p !== p && p.wake < 75) {
          const u = (t * 0.42 + p.id * 0.5) % 1;
          ctx.globalAlpha = sin(PI * u) * 0.89;
          text("z", x + (p.id ? 1 : -1) * (scale * 0.145 + u * 13), y - 12 - u * 29, 13 + u * 10, "#d7deff");
          ctx.globalAlpha = 1;
        }
      }
      if (phase === "wake") return drawSpeech(w);
      if (phase !== "play") return;
      if (warning()) {
        // Warn on the duvet itself so the safe side is clear on a small screen.
        const [x, y] = project([eylem.x, 0.91, 0.175]);
        const size = clamp(scale * 0.13, 17, 32);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size / 24, size / 24);
        ctx.globalAlpha = 0.8 + 0.2 * sin(t * 15);
        ctx.fillStyle = "#59243f";
        ctx.strokeStyle = "#ffb095";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, PI * 2);
        ctx.fill();
        ctx.stroke();
        text("!", 0, 8, 23, "#ffd6af");
        if (inReach()) {
          ctx.translate(2 * sin(t * 10), 0);
          for (const x of [30, 39]) {
            ctx.beginPath();
            ctx.moveTo(x, -7);
            ctx.lineTo(x + 6, 0);
            ctx.lineTo(x, 7);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      {
        const p = brian;

        const [x, y] = project([p.x, 0.91, 0.175]),
          r = clamp(scale * 0.105, 18, 32),
          v = beat();
        const danger = p.cover > 0.38;
        const good = v > 0.68 && v < 0.91;
        const color = danger ? "#ff8888" : good ? "#80ffcf" : "#ffe099";
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = selected === p.id || good ? 0.97 : 0.72;
        ctx.fillStyle = "#242240c9";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 2 * PI);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.5 - 0.63 * v), 0, 2 * PI);
        ctx.stroke();
        if (danger) text("!", 0, 7, 21, "#ff8d8d");
        else {
          ctx.scale(r / 19, r / 19);
          ctx.fillStyle = color;
          ctx.fill(paw);
          for (let k of [-1, 1])
            for (let j = 0; j < 2; j++) {
              ctx.beginPath();
              ctx.ellipse(k * (3 + j * 5), -7 + j * 3, 2.3, 3.1, j * k * 0.42, 0, 2 * PI);
              ctx.fill();
            }
        }
        ctx.restore();
      }
      for (const o of objects)
        if (o.fall == null) {
          const [x, y] = project([o.x, 0.91, o.z]);
          ctx.save();
          ctx.translate(x, y);
          ctx.strokeStyle = "#ffe99d";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.lineDashOffset = -t * 13;
          ctx.beginPath();
          ctx.arc(0, 0, clamp(scale * 0.117, 14, 33), 0, PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      if (held === "meow" || purring || (t < poseEnd && pose === "meow")) {
        const [x, y] = project([cat.x, cat.y + 0.37, cat.z]);
        if (purring) text("♥", x + 22, y - 16 + 5 * sin(t * 6), 20, "#ff91a5");
        else
          for (const side of [-1, 1])
            for (let j = 0; j < 3; j++) {
              ctx.strokeStyle = "#ffdf8d";
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(
                x,
                y,
                19 + j * 6 + sin(t * 14) * 3,
                (side < 0 ? PI : 0) - 0.47,
                (side < 0 ? PI : 0) + 0.47,
              );
              ctx.stroke();
            }
      }
      for (const a of pops) {
        const [x, y] = project(a.at),
          u = t - a.time;
        ctx.globalAlpha = clamp(2 - u * 2);
        text(a.text, x + (a.at[0] > 0 ? 1 : -1) * 29, y - 13 - u * 51, 19, a.color);
        ctx.globalAlpha = 1;
      }
      drawSpeech(w);
    }
    function drawSpeech(w) {
      if (speech && t < speech.end) {
        const [x, y] = project(speech.p.head);
        ctx.font = "800 " + (w < 600 ? 13 : 15) + "px Round,system-ui";
        const ww = ctx.measureText(speech.text).width + 22,
          xx = clamp(x, ww / 2 + 4, w - ww / 2 - 4);
        const yy = max($("meters").getBoundingClientRect().bottom + 5, y - scale * 0.16 - 41);
        ctx.fillStyle = "#fff6df";
        ctx.beginPath();
        ctx.roundRect(xx - ww / 2, yy, ww, 32, 15);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 5, yy + 30);
        ctx.lineTo(x, yy + 39);
        ctx.lineTo(x + 7, yy + 30);
        ctx.fill();
        ctx.textAlign = "center";
        ctx.fillStyle = "#33233e";
        ctx.fillText(speech.text, xx, yy + 21);
      }
    }
    function frame(dt) {
      if (paused || closed) return;
      music?.update(!muted && phase === "play", 1, held ? .33 : .74);
      t += dt;
      sceneTime += dt;
      if (phase === "intro") {
        // The visible house pose stays asleep for the whole time lapse. Fade between
        // two sleeping poses only once the clock has actually reached three.
        const u = smooth((sceneTime - 0.18) / 2.05);
        const minute = 21 * 60 + Math.floor(360 * u);
        const hour = Math.floor(minute / 60) % 24;
        $("nightTime").textContent =
          (hour % 12 || 12) + ":" + String(minute % 60).padStart(2, "0") + (hour >= 12 ? " PM" : " AM");
        const dip = smooth((sceneTime - 2.26) / 0.26);
        $("veil").style.opacity =
          sceneTime < 2.52 ? mix(0.06 + u * 0.42, 1, dip) : 1 - smooth((sceneTime - 2.52) / 0.36);
        $("lapse").style.opacity = smooth(sceneTime / 0.18) * (1 - smooth((sceneTime - 2.65) / 0.33));
        if (drawNap && sceneTime < 2.52) {
          drawNap(dt, sceneTime);
          return;
        }
        if (sceneTime >= wakeTime && sceneTime - dt < wakeTime) cue("noticed");
        if (sceneTime >= wakeTime + 1.25) offer();
      }
      if (phase === "play") update(dt);
      else if (phase === "wake") {
        turnOver(dt);
        brian.roll *= Math.exp(-dt * 7);
        if (sceneTime >= 1.68) finish(noise >= 6 ? "nova" : "single");
      } else if (phase === "fall") {
        turnOver(dt);
        if (sceneTime >= 0.82 && sceneTime - dt < 0.82) {
          cue("pawWood", 0.82);
          act("land", 0.34);
        }
        if (sceneTime >= 1.24) finish("fall");
      }
      if (phase === "end" && !won) {
        turnOver(dt);
        brian.cover *= Math.exp(-dt * 4);
        brian.roll *= Math.exp(-dt * 4);
      }
      if (t >= snoreAt && (phase === "offer" || phase === "play")) {
        snoreAt = t + rand(4.9, 7.7);
        if (!held && !motion) cue("snore", rand(0.87, 1.14));
      }
      if (phase === "play") ui();
      if (phase === "end" && won) {
        const reached = (at) => sceneTime >= at && sceneTime - dt < at;
        if (reached(openTinAt)) cue("openTin");
        if (reached(serveAt)) cue("plop");
        if (outcome === "nova" && reached(pourAt)) cue("pour");
        if (reached(firstBite + 0.21)) cue("eat");
        if (outcome === "nova" && reached(firstBite + 0.46)) cue("crunch");
        show("veil", sceneTime < 0.58);
        $("veil").style.opacity = 1 - smooth(sceneTime / 0.58);
      }
      brian.up = mix(brian.up, +won, min(1, dt * 4));
      brian.jolt = max(0, brian.jolt - dt * 2.45);
      while (pops.length && t - pops[0].time > 1) pops.shift();
      if (speech && speech.end < t) speech = null;

      const w = innerWidth,
        h = innerHeight;
      const narrow = w < 0.95 * h,
        side = h <= 525 && !narrow;
      const focus = phase === "intro" ? 1 - smooth((sceneTime - wakeTime - 0.39) / 0.84) : 0;
      camera = mix(camera, phase === "play" ? 1 : 0, min(1, dt * 4));
      pitch = mix(mix(0.59, 0.84, camera), 0.32, focus);
      const span = mix(
        max(narrow ? 3.9 : side ? 4.23 : 3.42, (3.75 * h) / w),
        max(side ? 3.95 : 3.3, (3.68 * h) / w),
        camera,
      );
      scale = h / mix(span, 1.22, focus);
      camY = mix(narrow ? 0.79 : 0.765, 0.99, focus);
      camZ = mix(-0.073 + 0.12 * camera, 0.61, focus);
      if (won && phase === "end") {
        const zoom = smooth(sceneTime / 1.6);
        scale = h / max((2.26 * h) / w, 2.02 - 0.26 * zoom);
        pitch = 0.36;
        camY = 0.32;
        camZ = 0.04;
      }
      const target =
        cat.z > 0.695
          ? 0.762
          : cat.z > -0.6 && abs(cat.x) < 0.88
            ? 0.713 + 0.19 * clamp(1 - abs(abs(cat.x) - 0.46) * 2.8) * clamp((0.62 - cat.z) * 1.7)
            : 0.725;
      let pan = 0;
      if (fall) {
        // The rolling duvet carries him to the edge. His back paws leave the
        // mattress before the short downward leap onto the bedroom rug.
        const age = phase === "end" ? 1.24 : sceneTime;
        const slide = smooth(age / 0.31);
        flight = clamp((age - 0.31) / 0.51);
        cat.x = mix(fall.x, -1.015, slide) - 0.43 * flight;
        cat.z = mix(fall.z, 0.29, slide) + 0.3 * flight;
        cat.y = mix(fall.y, 0.819, slide) + 0.43 * flight - 1.22 * flight * flight;
        cat.yaw = mix(mix(fall.yaw, -0.79, slide), 0.38, smooth((age - 0.67) / 0.47));
        const follow = smooth(age / 1.16);
        pan = -0.94 * follow;
        pitch = mix(pitch, 0.56, follow);
        scale = mix(scale, h / max(2.87, (2.72 * h) / w), follow);
        camY = mix(camY, 0.82, follow);
        camZ = mix(camZ, 0.09, follow);
      } else cat.y = won && phase === "end" ? 0.035 : mix(cat.y, target, min(1, dt * 16));

      render(
        { x: pan + shake * 0.095 * sin(t * 162), y: camY, z: camZ, angle: 0, pitch, span: h / scale },
        {
          t,
          warm: 0,
          midnight: true,
          house: { active: true, floor: 1, p: { p: [cat.x, cat.y, cat.z] }, q: { p: [30, 0, 30] } },
        },
        paint,
      );
      overlays(w, h);
    }
    // All distances are in metres with the camera at the foot of the bed.
    function bedroom(brush) {
      const { box: b, ell: e, rod: d } = brush([0, 0, 0]);
      const wood = 0x985947,
        edge = 0xd48d64,
        trim = 0xffe3b7,
        ink = 0x272033;
      b(0, 1, -1.48, 24, 9, 0.1, 0x484575);
      b(0, 0.17, -1.398, 18, 0.34, 0.08, 0x615784);
      b(0, 0.341, -1.39, 18, 0.035, 0.12, 0xb88d86);
      for (let j = -14; j <= 14; j++) {
        b(j * 0.32, -0.048, 2, 0.318, 0.093, 7, [0x975d54, 0x8f5850, 0x82504f][Math.abs(j) % 3]);
        b(j * 0.32, 1.4, -1.418, 0.012, 2.08, 0.015, 0x514e80);
      }
      b(0, 0.003, 0.38, 3.41, 0.022, 3.44, 0x422a59);
      for (const i of [-1, 1]) {
        b(i * 1.62, 0.017, 0.38, 0.022, 0.006, 3.36, 0xcf7869);
        b(i * 1.57, 0.017, 0.38, 0.043, 0.006, 3.19, 0x825084);
        b(0, 0.017, 0.38 + i * 1.625, 3.26, 0.006, 0.022, 0xcf7869);
        for (let j = -16; j <= 16; j++) b(j * 0.1, 0.018, 0.38 + i * 1.75, 0.045, 0.008, 0.13, 0xdcb593);
        for (let j = -6; j < 7; j++)
          b(i * 1.415, 0.02, 0.4 + j * 0.22, 0.086, 0.006, 0.086, 0xb46979, 0, 0.785);
      }
      // A moon, scattered stars and the tops of the trees outside.
      b(-1.53, 1.52, -1.375, 1.25, 1.59, 0.063, 0xefceaf);
      b(-1.53, 1.52, -1.332, 1.14, 1.47, 0.033, 0x18265b);
      for (let j = 0; j < 28; j++) {
        const x = -2.05 + ((j * 0.618) % 1) * 1.04,
          y = 1.02 + ((j * 0.337) % 1) * 1.18;
        const r = 0.006 + 0.006 * (1 + Math.sin(t * 1.4 + j));
        e(x, y, -1.31, r, r, 0.006, trim);
      }
      e(-1.78, 1.84, -1.304, 0.139, 0.139, 0.009, 0xffea8a);
      e(-1.722, 1.882, -1.292, 0.126, 0.126, 0.009, 0x18265b);
      for (let i = 0; i < 8; i++)
        e(-2 + i * 0.135, 0.88, -1.286, 0.117, 0.22 + 0.099 * Math.cos(i), 0.025, 0x162342);
      b(-1.53, 1.43, -1.25, 1.16, 0.046, 0.064, trim);
      b(-1.53, 0.79, -1.26, 1.36, 0.064, 0.22, trim);
      for (const i of [-1, 1])
        for (let k = 0; k < 3; k++)
          e(
            -1.53 + i * (0.61 + k * 0.063),
            1.61,
            -1.226,
            0.085,
            1.15,
            0.084,
            k % 2 ? 0x745081 : 0x513766,
            0,
            0,
            i * 0.075,
          );
      // Two little framed portraits.
      for (const i of [-1, 1]) {
        const x = i * 0.292,
          y = (innerWidth > innerHeight ? 2.47 : 1.765) + i * 0.032,
          c = i < 0 ? 0xe9a663 : 0xe0bb8c;
        b(x, y, -1.37, 0.422, 0.497, 0.062, edge);
        b(x, y, -1.332, 0.367, 0.44, 0.024, trim);
        b(x, y, -1.317, 0.313, 0.385, 0.012, i < 0 ? 0x776bb3 : 0x4a8591);
        e(x, y - 0.123, -1.301, 0.093, 0.069, 0.012, c);
        for (const k of [-1, 1])
          d(x + k * 0.066, y + 0.034, -1.298, x + k * 0.103, y + 0.148, -1.298, 0.05, i < 0 ? c : ink, 0.004);
        e(x, y, -1.294, 0.108, 0.095, 0.016, c);
        if (i > 0) e(x, y, -1.283, 0.084, 0.076, 0.017, 0x624152);
        for (const k of [-1, 1])
          e(x + k * 0.048, y + 0.011, -1.26, 0.012, 0.017, 0.005, i < 0 ? ink : 0x8ae3ff);
        e(x, y - 0.02, -1.26, 0.016, 0.012, 0.005, 0xeb8777);
      }
      for (let j = 0; j < 25; j++) {
        const x = 0.78 + j * 0.071,
          y = 1.85 - 0.32 * Math.sin(j * 0.145);
        if (j) d(x - 0.071, 1.85 - 0.32 * Math.sin((j - 1) * 0.145), -1.362, x, y, -1.362, 0.006, ink);
        if (j % 3 === 0) e(x, y - 0.025, -1.355, 0.029, 0.042, 0.026, 0xffda7d);
      }
      // Low upholstered headboard, the white duvet and its folded garnet throw.
      b(0, 0.28, 0, 2.03, 0.27, 2.39, 0x47405b);
      b(0, 0.45, 0, 2.008, 0.245, 2.35, 0x787299);
      b(0, 0.74, -1.235, 2.08, 0.98, 0.114, 0x574462);
      b(0, 1.236, -1.235, 2.12, 0.052, 0.138, 0xbf8767);
      for (let j = -3; j <= 3; j++) e(j * 0.289, 1.084, -1.173, 0.021, 0.021, 0.014, 0xdeae84);
      b(0, 0.585, 0, 1.99, 0.116, 2.33, 0xf4e6d5);
      b(0, 0.644, 0.344, 1.997, 0.058, 1.68, 0xf9efd9);
      for (let j = -5; j <= 5; j++) {
        e(j * 0.184, 0.678, 0.362, 0.126, 0.034, 0.765, j % 2 ? 0xf3e2d5 : 0xffeedf);
        e(j * 0.184, 0.47, 1.16, 0.129, 0.218, 0.063, 0xe5cdb9);
      }
      for (const i of [-1, 1]) {
        for (let j = 0; j < 8; j++) e(i * 0.99, 0.477, -0.448 + j * 0.214, 0.064, 0.202, 0.151, 0xe9d6cb);
        e(i * 0.48, 0.684, -0.841, 0.479, 0.107, 0.324, 0xb4a1ae);
        e(i * 0.48, 0.751, -0.85, 0.465, 0.115, 0.316, 0xfff2de, 0.08, i * 0.08);
      }
      b(0, 0.717, 0.957, 2.095, 0.06, 0.523, 0x9d3049);
      for (let j = -7; j <= 7; j++) {
        const x = j * 0.142;
        b(x, 0.75, 0.957, 0.049, 0.009, 0.514, 0xbd4254);
        b(x, 0.744, 1.238, 0.022, 0.012, 0.077, 0xffce94);
      }
      for (const z of [0.74, 0.776, 1.106, 1.142]) b(0, 0.76, z, 2.092, 0.007, 0.014, 0xffb16e);
      for (const i of [-1, 1]) {
        b(i * 1.027, 0.52, 0.96, 0.053, 0.47, 0.527, 0xaa364a);
        // Brass pulls, book stacks and a warm bedside lamp.
        const x = i * 1.382;
        b(x, 0.36, -0.85, 0.61, 0.644, 0.64, wood);
        for (let j = 0; j < 2; j++) {
          b(x, 0.217 + 0.282 * j, -0.514, 0.55, 0.253, 0.041, 0xb26c50);
          e(x, 0.235 + 0.282 * j, -0.478, 0.039, 0.034, 0.033, 0xf2ac51);
        }
        b(x, 0.69, -0.85, 0.68, 0.065, 0.716, edge);
        for (let j = 0; j < 3; j++)
          b(
            x + i * 0.012 * j,
            0.065 + j * 0.06,
            -0.23,
            0.323,
            0.055,
            0.266,
            [0x64918e, trim, 0xbf585d][j],
            0,
            i * 0.12 * j,
          );
      }
      e(1.408, 0.75, -1.026, 0.122, 0.027, 0.105, ink);
      d(1.408, 0.75, -1.026, 1.408, 1.13, -1.026, 0.022, edge);
      e(1.408, 0.899, -1.026, 0.082, 0.111, 0.082, 0x47898c);
      d(1.408, 1.075, -1.026, 1.408, 1.324, -1.026, 0.212, 0xffd976, 0.129);
      for (let k = 0; k < 14; k++) {
        const a = (k * Math.PI) / 7;
        d(
          1.408 + 0.211 * Math.sin(a),
          1.075,
          -1.026 + 0.211 * Math.cos(a),
          1.408 + 0.129 * Math.sin(a),
          1.324,
          -1.026 + 0.129 * Math.cos(a),
          0.004,
          0xea9c58,
        );
      }
      d(1.495, 1.13, -0.952, 1.495, 0.967, -0.952, 0.003, ink);
      e(1.495, 0.962, -0.952, 0.012, 0.021, 0.012, edge);
      // A working seven-segment display.
      b(-1.38, 0.815, -1.01, 0.427, 0.175, 0.142, 0x2a2640);
      b(-1.38, 0.817, -0.935, 0.38, 0.134, 0.011, 0x140f27);
      const nums = [3, Math.floor(minutes / 10), minutes % 10];
      if (minutes === 60) nums.splice(0, 3, 4, 0, 0);
      nums.forEach((n, j) => {
        const x = [-1.508, -1.337, -1.235][j];
        for (const k of [
          "012345",
          "12",
          "01643",
          "01236",
          "5612",
          "05623",
          "054326",
          "012",
          "0123456",
          "012356",
        ][n]) {
          const h = "036".includes(k);
          b(
            x + (h ? 0 : k < 3 ? 0.033 : -0.033),
            0.817 + [2, 1, -1, -2, -1, 1, 0][k] * 0.022,
            -0.924,
            h ? 0.067 : 0.011,
            h ? 0.01 : 0.044,
            0.007,
            0xffdd69,
          );
        }
      });
      for (const y of [0.796, 0.842]) e(-1.424, y, -0.922, 0.008, 0.008, 0.004, 0xffdb70);
      objects.forEach((obj) => {
        const u = obj.fall == null ? 0 : Math.min(1, obj.fall / 0.56);
        const x = obj.x + obj.side * 0.35 * u,
          z = obj.z + 0.58 * u,
          y =
            Math.max(0.03, 0.724 + 0.35 * u - 1.1 * u * u) +
            Math.sin(u * Math.PI * 6) ** 2 * Math.max(0, u - 0.78) * 0.18;
        const a = u * obj.side * 4.7;
        const h = brush([x, y, z], a * 0.39);
        if (obj.id % 2) {
          for (let j = 0; j < 3; j++)
            h.box(
              0,
              0.033 + j * 0.031,
              0,
              0.176,
              0.029,
              0.167,
              [0x464573, 0xf5d3a5, 0xcb5c55][j],
              a,
              j * 0.18,
              a,
            );
        } else {
          h.box(0, 0.099, 0, 0.137, 0.182, 0.137, 0x69c8ce, a, 0, a);
          h.box(0, 0.179, 0, 0.159, 0.024, 0.159, trim, a, 0, a);
          h.ell(0.091, 0.1, 0, 0.048, 0.055, 0.022, 0xde8561, a, 0, a);
        }
      });
      for (const person of people) sleeper(brush, person);
    }
    function sleeper(brush, p) {
      const { ell: e, rod: d } = brush([0, 0, 0]);
      const breath = Math.sin(t * 1.97 + p.id * 2.6),
        up = p.up,
        side = p.id ? 1 : -1;
      const turn = abs(p.roll);
      const twitch = p.jolt * Math.sin(p.jolt * 5),
        x = p.x + p.roll * 0.104,
        z = -0.858 + up * 0.228,
        y = 0.966 + breath * 0.008 + up * 0.3 + twitch * 0.054 + turn * 0.032;

      const skin = 0xffb48c,
        hair = 0x392238,
        ink = 0x231c33,
        cloth = p.brian ? 0x387577 : 0xbb7095;
      const h = x + p.roll * 0.084;
      p.head = [h, y, z];
      // Under the quilt the knees shift, shoulders turn and the chest rises.
      e(x, 0.699, 0.198, 0.367, 0.112, 0.524, 0xf1d5c9, 0, 0.04 * side);
      d(h, y - 0.05, z + 0.056, x, 0.82 + up * 0.12, -0.565, 0.094, skin, 0.104);
      e(
        x,
        0.816 + up * 0.092 + turn * 0.06,
        -0.55,
        0.303,
        0.14 + up * 0.162,
        0.29,
        cloth,
        up * 0.42,
        0,
        -p.roll * 0.97,
      );
      e(x, 0.885 + up * 0.125, -0.66, 0.136, 0.069, 0.091, skin);
      e(
        x + 0.039 * p.roll,
        0.685 + breath * 0.012 + up * 0.028,
        -0.04 - p.cover * 0.25,
        0.432,
        0.169 + up * 0.05 + turn * 0.105,
        0.665,
        0xffecdb,
        0.068,
        -p.roll * 0.066,
      );
      for (const i of [-1, 1])
        e(
          x + i * 0.144 * (1 - turn * 0.55),
          0.7 + turn * 0.049,
          0.4,
          0.219,
          0.061 + turn * 0.077,
          0.338,
          0xecd7cd,
          -0.025,
          i * 0.05,
        );
      const tilt = -0.95 + up * 0.79,
        C = Math.cos(tilt),
        S = Math.sin(tilt),
        A = p.roll * 0.81 + Math.sin(t * 0.9 + p.id) * 0.053;
      const g = brush([h, y, z]);
      const pt = (a, b, c) => [
        a * Math.cos(A) + c * Math.sin(A),
        b * C - (c * Math.cos(A) - a * Math.sin(A)) * S,
        b * S + (c * Math.cos(A) - a * Math.sin(A)) * C,
      ];
      const oval = (a, b, c, w, r, v, col) => g.ell(...pt(a, b, c), w, r, v, col, tilt, A);
      const line = (a, b, r, col) => g.rod(...pt(...a), ...pt(...b), r, col);
      oval(0, 0.02, -0.044, 0.165, 0.191, 0.154, hair);
      if (!p.brian) {
        oval(0, 0.146, -0.135, 0.107, 0.107, 0.107, hair);
        for (const k of [-1, 1]) oval(k * 0.145, -0.042, -0.065, 0.069, 0.18, 0.103, hair);
      }
      oval(0, 0, 0, 0.15, 0.171, 0.141, skin);
      oval(0, 0.116, -0.026, 0.155, 0.088, 0.146, hair);
      for (const k of [-1, 1]) {
        oval(0.147 * k, -0.018, 0, 0.023, 0.037, 0.025, skin);
        oval(0.135 * k, 0.058, 0.026, 0.022, 0.069, 0.049, hair);
        oval(0.083 * k, -0.041, 0.108, 0.033, 0.016, 0.012, 0xf08b74);
        line([0.036 * k, 0.054, 0.13], [0.088 * k, 0.064, 0.104], 0.007, hair);
        if (p.brian && phase !== "end" && (up > 0.15 || (p.wake > 70 && breath > 0.44))) {
          oval(0.061 * k, 0.017, 0.13, 0.016, 0.023, 0.009, ink);
          oval(0.061 * k, 0.025, 0.14, 0.005, 0.006, 0.003, 0xffffff);
        } else {
          line([0.035 * k, 0.014, 0.14], [0.06 * k, 0.006, 0.133], 0.006, ink);
          line([0.06 * k, 0.006, 0.133], [0.084 * k, 0.014, 0.118], 0.006, ink);
        }
      }
      oval(0, -0.02, 0.138, 0.02, 0.018, 0.018, skin);
      oval(0, -0.072, 0.128, 0.025, 0.007 + 0.014 * Math.max(0, breath) + p.jolt * 0.014, 0.006, 0x7c3845);
      if (p.brian) for (const k of [-1, 1]) line([0, -0.051, 0.138], [k * 0.044, -0.061, 0.122], 0.009, hair);
      const cover = p.cover;
      e(
        x,
        0.827 + 0.013 * breath + 0.269 * cover + turn * 0.075,
        -0.404 - 0.446 * cover,
        0.41,
        0.083 + 0.079 * cover,
        0.122 + 0.15 * cover,
        0xf4dcd1,
        0.04,
        0,
        0.044 * p.roll,
      );
      e(
        x,
        0.854 + 0.013 * breath + 0.269 * cover + turn * 0.075,
        -0.343 - 0.446 * cover,
        0.41,
        0.058 + 0.046 * cover,
        0.092 + 0.15 * cover,
        0xfff2df,
      );
      for (const k of [-1, 1]) {
        // Rotate both arms with the shoulders. Her top arm folds over the
        // blanket and the lower one stays tucked in against the mattress.
        const across = k * Math.sign(p.roll) < 0;
        const reach = across ? turn : 0;
        const shoulder = [
            x + k * 0.207 * (1 - 0.46 * turn),
            0.797 + up * 0.15 + reach * 0.205,
            -0.539 + up * 0.06,
          ],
          elbow = [
            x + k * (0.35 - 0.12 * turn) + p.roll * 0.124,
            0.848 + up * 0.08 + reach * 0.188,
            -0.317 + up * 0.043,
          ];
        const hand = [
          x + k * (0.22 - 0.075 * turn) + p.roll * 0.247,
          0.91 + 0.198 * cover + 0.09 * up + 0.04 * twitch + reach * 0.158,
          -0.269 - 0.5 * cover - 0.101 * reach,
        ];

        d(...shoulder, ...elbow, 0.064, cloth, 0.052);
        e(...elbow, 0.054, 0.054, 0.054, cloth);
        d(...elbow, ...hand, 0.052, skin, 0.035);
        e(...hand, 0.051, 0.038, 0.067, skin);
      }
    }
    function paint(brush) {
      if (won && phase === "end") return aftermath(brush);
      bedroom(brush);
      const jump = motion && !motion.wait ? Math.sin((Math.PI * motion.age) / motion.time) : 0;
      const action =
        phase === "intro"
          ? sceneTime < wakeTime
            ? "sleep"
            : "startle"
          : phase === "offer"
            ? "sit"
            : fall && flight > 0 && flight < 1
              ? "leap"
              : motion && !motion.wait
                ? "leap"
                : cat.speed
                  ? "walk"
                  : t < poseEnd
                    ? pose
                    : "idle";
      const age =
        phase === "intro" && action === "startle" ? sceneTime - wakeTime : Math.max(0.01, t - poseStart);
      const place = [cat.x, cat.y + 0.27 * jump, cat.z];
      drawCat(brush(place, cat.yaw, 1.13), {
        name: "Epsilon",
        action,
        t,
        age: action === "sleep" ? 2 : age,
        stride: cat.stride,
        speed: cat.speed,
        flight: fall ? flight : motion ? motion.age / motion.time : 0,
        rise: fall ? -0.79 : 0.24,
      });
    }
    // The tin sits beside Epsilon's bowl. Hinge the lid at the back rim.
    function softFood(g) {
      const x = -0.41,
        z = -0.03,
        silver = 0xd7e5ed;
      g.ell(x + 0.012, -0.004, z, 0.164, 0.01, 0.14, 0x275163);
      g.rod(x, 0, z, x, 0.14, z, 0.126, silver);
      g.rod(x, 0.014, z, x, 0.126, z, 0.128, 0xffcf68);
      g.rod(x, 0.14, z, x, 0.142, z, 0.113, 0x53617c);
      // A little fish on the label.
      g.ell(x + 0.015, 0.073, z + 0.126, 0.056, 0.033, 0.01, 0x197489);
      g.rod(x - 0.04, 0.073, z + 0.119, x - 0.073, 0.073, z + 0.109, 0.006, 0x197489, 0.031);
      g.ell(x + 0.043, 0.08, z + 0.136, 0.007, 0.007, 0.005, 0xfff0cb);
      const angle = -2.24 * smooth((sceneTime - openTinAt) / (scoopAt - openTinAt));
      g.box(x, 0.144, z - 0.117, 0.074, 0.014, 0.02, silver);
      const lid = (r, lift, w, h, depth, color) =>
        g.ell(
          x,
          0.144 - r * sin(angle) + lift * cos(angle),
          z - 0.117 + r * cos(angle) + lift * sin(angle),
          w,
          h,
          depth,
          color,
          angle,
        );
      lid(0.117, 0, 0.12, 0.01, 0.119, silver);
      lid(0.117, -0.006, 0.103, 0.006, 0.102, 0x889bae);
      lid(0.117, -0.009, 0.091, 0.006, 0.089, 0xc1d0dc);
      lid(0.17, 0.013, 0.034, 0.008, 0.048, 0x657991);
      lid(0.18, 0.019, 0.021, 0.004, 0.025, silver);

      // One soft scoop arcs out of the tin and spreads into the gravy on landing.
      const u = clamp((sceneTime - scoopAt) / (serveAt - scoopAt));
      const land = sceneTime - serveAt;
      const squash = sin(PI * clamp(land / 0.2));
      const spread = 0.8 + 0.2 * smooth(land / 0.07) + 0.08 * squash;
      const height = 1 - 0.31 * squash;
      const cx = x * (1 - smooth(u)),
        cz = z * (1 - u);
      const base = 0.045 + 0.064 * u + 1.08 * u * (1 - u);
      if (land >= 0) {
        const r = 0.14 * spread;
        g.ell(0, 0.115, 0, r, 0.018, r, 0xcb6741);
        g.ell(-0.043, 0.126, 0.109, 0.029, 0.004, 0.006, 0xffbd78, 0, -0.33);
      }
      const scoop = (dx, dy, dz, w, h, d, color, tilt = 0) =>
        g.ell(
          cx + dx * spread,
          base + dy * height,
          cz + dz * spread,
          w * spread,
          h * height,
          d * spread,
          color,
          0,
          0,
          tilt,
        );
      scoop(0, 0.026, 0, 0.125, 0.042, 0.112, 0xd96852);
      scoop(-0.033, 0.056, -0.008, 0.086, 0.044, 0.088, 0xf08a69, 0.19);
      scoop(0.041, 0.05, 0.029, 0.073, 0.036, 0.071, 0xf67e62, -0.27);
      scoop(-0.043, 0.05, 0.059, 0.061, 0.028, 0.041, 0xff9b78, 0.23);
      scoop(-0.041, 0.095, 0.023, 0.028, 0.006, 0.012, 0xffd9ac, 0.18);
      scoop(0.062, 0.076, 0.063, 0.017, 0.005, 0.009, 0xffc3a3, -0.29);
    }

    // Cut to the bowls at cat height.
    function aftermath(brush) {
      const { box: b, ell: e, rod: d } = brush([0, 0, 0]);
      for (let j = -15; j <= 15; j++) b(0, -0.035, j * 0.226, 25, 0.069, 0.224, j % 2 ? 0xc48666 : 0xc99573);
      b(0, 1, -0.83, 25, 6, 0.1, 0x636398);
      b(0, 0.083, -0.735, 24, 0.169, 0.083, 0xffedcf);
      b(0, 0.011, 0, 2.36, 0.023, 1.26, 0x479390);
      for (const i of [-1, 1]) {
        b(0, 0.026, 0.57 * i, 2.24, 0.009, 0.015, 0xeeb668);
        b(i * 1.12, 0.026, 0, 0.015, 0.009, 1.143, 0xeeb668);
        for (let j = -4; j <= 4; j++) b(i * 1.18, 0.025, j * 0.13, 0.095, 0.01, 0.035, 0xeecfa3);
      }
      // Only Brian's blue pajamas and slippers appear at the bowls.
      for (const k of [-1, 1]) {
        const x = 0.84 + k * 0.139;
        d(x, 0.118, -0.36, x, 3.6, -0.48, 0.094, 0x62909f, 0.184);
        d(x, 0.162, -0.36, x, 0.207, -0.36, 0.099, 0xffe7bd);
        e(x, 0.08, -0.254, 0.124, 0.069, 0.189, 0x323453);
        e(x, 0.103, -0.189, 0.127, 0.078, 0.124, 0x52798b);
      }
      const bowls = outcome === "single" ? 1 : 2;
      for (let i = 0; i < bowls; i++) {
        const g = brush([cat.x + i * 0.61, 0.035, 0.328]);
        g.ell(0.014, -0.004, 0.015, 0.246, 0.012, 0.207, 0x275163);
        g.rod(0, 0, 0, 0, 0.093, 0, 0.184, i ? 0xe69078 : 0x56b8b4, 0.159);
        g.ell(0, 0.094, 0, 0.162, 0.018, 0.162, 0xffe1bd);
        g.ell(0, 0.104, 0, 0.14, 0.014, 0.14, i ? 0x754336 : 0x337d86);
        if (i === 0) {
          softFood(g);
          continue;
        }
        // Pour from the right so the stream clears Nova's face.
        for (let j = 0; j < 34; j++) {
          const fall = clamp((sceneTime - pourAt - 0.016 * j) / pourTime);
          if (!fall) continue;
          g.ell(
            sin(j * 2.4) * 0.022 * Math.sqrt(j) + 0.94 * (1 - fall),
            0.129 + 0.009 * sin(j) + 1.08 * (1 - fall * fall),
            cos(j * 2.4) * 0.022 * Math.sqrt(j),
            0.022,
            0.017,
            0.02,
            j % 2 ? 0xb96735 : 0x9c4e2a,
          );
        }
      }
      if (outcome === "nova") {
        const bite = sceneTime - firstBite - 0.19;
        drawCat(brush([0.305, 0.035, -0.135], -0.12, 1.21), {
          name: "Nova",
          t,
          listen: { start: t - sceneTime + pourAt, hold: 0.54, turn: 0.46, rise: -0.25 },
          action: bite > 0 ? "eat" : "sit",
          age: abs(bite),
        });
      }
      // Epsilon occasionally sits back up between bites.
      const cycle = sceneTime % 4.5;
      drawCat(brush([cat.x, 0.035, cat.z], 0.08, 1.27), {
        name: "Epsilon",
        t,
        listen: { start: t - sceneTime + openTinAt, hold: 0.43, turn: -0.65, rise: -0.38 },
        action: cycle > firstBite ? "eat" : "sit",
        age: min(abs(cycle - firstBite), 4.5 - cycle, sceneTime < 4.5 ? 1 : cycle),
      });
    }

    document.body.append(host);
    document.body.classList.add("nightGame");
    return { frame, pause };
  },
};
