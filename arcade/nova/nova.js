// Standalone or embedded. All input, graphics and audio belong to one visit.
(() => {
  const styles = `
  :host{all:initial;display:block;position:fixed;inset:0;z-index:2147483646;overflow:hidden;background:#21343e;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;color:#fff2c6;font:800 16px/1.2 Round,system-ui,sans-serif}
  *{box-sizing:border-box} [hidden]{display:none!important}
  canvas{display:block} #room{position:absolute;width:100%;height:100%;inset:0}
  main{position:absolute;inset:0;display:grid;align-items:center;justify-content:center;grid-template-columns:365em 540em 365em;gap:24em;font-size:min(.073vw,.116vh);text-align:center}
  .side{display:flex;align-items:center;justify-content:center;flex-direction:column;position:relative}
  #table{width:540em;height:820em;filter:drop-shadow(0 15em 12em #190d1c9a)}
  #logo{width:374em;height:365em;filter:drop-shadow(0 9em 6em #230d1e78)}
  #left{gap:22em}
  #tip{margin:0;font-size:25em;line-height:1.24;max-width:13em;color:#fff6d9;text-shadow:0 .1em .1em #241421,0 .04em .3em #241421;-webkit-text-stroke:.17em #37202a;paint-order:stroke fill}
  #tip b{font-weight:inherit;color:#ffdc79}
  button{position:relative;cursor:pointer;font:inherit;color:inherit;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center;transition:transform 90ms,filter 110ms}
  button:focus-visible{outline:4px solid white;outline-offset:5px}
  @media(hover:hover){button:hover{filter:brightness(1.12);transform:translateY(-2px)}}
  button:active,button.down{transform:translateY(4px);filter:brightness(.89)}
  #start,#again{min-width:9em;gap:.55em;background:linear-gradient(#ffe883,#ffac32);color:#542736;font:900 29em/1 Story,sans-serif;border:.14em solid #412033;box-shadow:inset 0 .12em #fff6b0,0 .16em #cf582b,0 .29em #421f2e,0 .45em .42em #2011227a;padding:.55em .75em;border-radius:1.4em}
  kbd{font:800 .57em/1 Round,sans-serif;border:.12em solid currentColor;border-bottom-width:.23em;border-radius:.35em;padding:.25em .42em;letter-spacing:.025em}
  #right{gap:32em}
  #scoreboard{width:302em;border:5em solid #412034;border-radius:32em;padding:14em;background:linear-gradient(#f4ac5d,#a44d30);box-shadow:inset 0 4em #ffe298,0 6em #5f2f29,0 10em #382034,0 20em 25em #21101e88;position:relative}
  #glass{background:linear-gradient(135deg,#215860,#133b47);border:4em solid #452432;border-radius:19em;padding:22em 17em 24em;box-shadow:inset 0 0 0 2em #eba653,inset 0 4em 12em #2b14266b}
  .label{font:900 20em/1.25 Story,sans-serif;color:#ffdb8c;letter-spacing:.1em;text-shadow:0 .09em #401c30}
  #score{font:900 54em/1.12 Story,sans-serif;letter-spacing:.02em;color:#fff4cf;text-shadow:0 .075em #301b2b;font-variant-numeric:tabular-nums}
  #best{font-size:17em;color:#a5e1ca;margin-top:.2em}
  .row{margin-top:18em;padding-top:17em;border-top:2em dashed #efcf914f;display:flex;align-items:center;justify-content:space-between}
  .row .label{font:800 19em/1 Round,sans-serif;letter-spacing:.02em;color:#ffedc1}
  .lights{display:flex;gap:6em;align-items:center}
  .lights i{display:block;width:23em;height:23em;border-radius:100%;border:2em solid #281829;background:#0d2e3a;box-shadow:0 2em #568684}
  #balls .on{background:radial-gradient(circle at 32% 28%,white 0 9%,#ff9c99 15%,#fc3b56 44%,#9f1744 96%);border-color:#ffe9b2}
  #pins i{width:30em;height:30em;display:grid;place-items:center;background:linear-gradient(#fb8459,#c02e36);border-color:#f6c760}
  #pins i.on{background:#4adb92;box-shadow:0 0 11em #a4ff9b}
  #pins svg{width:20em;height:20em}
  #controls{display:flex;gap:16em;justify-content:center}
  .flip{display:flex;flex-direction:column;gap:10em}
  .key,.tool{border:3em solid #392235;border-radius:15em;background:linear-gradient(#fff7d8,#ffd899);color:#4d2830;box-shadow:inset 0 3em white,0 4em #bc6947,0 7em #3b2031,0 10em 14em #24101e65}
  .key{width:83em;height:54em;display:grid;place-items:center}
  .flip.down .key{background:#ffc15c}.flip.lit .key{background:#ffda57;box-shadow:0 0 20em 9em #ffed71}
  .flip strong{font-size:18em;text-shadow:0 2px 3px #271b29;-webkit-text-stroke:.18em #311e28;paint-order:stroke fill}
  .key svg{width:39em;height:34em}
  #tools{display:flex;gap:15em;justify-content:center;position:absolute;right:calc(23em + env(safe-area-inset-right));top:calc(20em + env(safe-area-inset-top))}
  .tool{width:50em;height:50em;border-radius:100%;color:#fff3c4;background:linear-gradient(#32666a,#163a46);box-shadow:inset 0 0 0 2em #f7bb69,0 3em #412336,0 6em 8em #1b0d2370}
  .tool svg{width:25em;height:25em}
  #veil{position:absolute;inset:0;background:#201427a6;display:grid;place-items:center;z-index:3}
  #panel{font-size:clamp(12px,min(2.95vw,2.3vh),24px);width:min(22em,93vw);max-height:95%;overflow:auto;background:#164853;border:.22em solid #ffcf72;box-shadow:0 0 0 .23em #402331,0 .65em 2em #211326a8;border-radius:1.45em;display:flex;align-items:center;flex-direction:column;gap:1em;padding:1.6em}
  h1{font:900 2em/1.1 Story,sans-serif;color:#ffdf7d;text-shadow:0 .08em #391c32;margin:0}
  #summary{font-size:1em;line-height:1.42;margin:0}
  #again{font-size:1.23em;margin:.18em 0 .4em}
  #back,#restart{font-size:1em;text-decoration:underline;text-underline-offset:.23em;padding:.3em}
  #mini{display:none}
  @media(max-aspect-ratio: 11/10){
    main{--top:env(safe-area-inset-top);--bottom:env(safe-area-inset-bottom);inset:var(--top) 0 var(--bottom);display:flex;flex-direction:column;gap:8em;font-size:min(.179vw,calc((100dvh - var(--top) - var(--bottom)) / 1090));justify-content:center}
    #logo,#best,.row .label,#glass>.label,.flip strong,#start kbd{display:none}
    #mini{display:block;color:#ffdc7f;font:900 29em Story,sans-serif;text-shadow:0 .1em #341c2c;-webkit-text-stroke:.18em #391f2b;paint-order:stroke fill;margin-right:auto}
    #right,#left{display:contents}
    #scoreboard{order:-2;width:532em;border-width:3em;padding:4em;border-radius:19em;box-shadow:0 4em #39202c}
    #glass{padding:4em 12em;display:flex;align-items:center;justify-content:space-between;border-radius:14em;gap:20em;border-width:2em}
    #score{font-size:35em}.row{border:0;padding:0;margin:0}#pins i,.lights i{width:27em;height:27em}
    #tools{position:static;order:-3;align-items:center;width:532em;padding:0 4em;margin-bottom:5em}
    .tool{width:54em;height:54em}
    #tip{order:1;max-width:22em;font-size:23em;display:grid;place-items:center;display:block;min-height:2.35em;align-content:center}
    #start{order:2;font-size:31em;padding:.45em 1.3em}
    #controls{order:2;width:530em;gap:15em}main.ready #controls{display:none}
    .key{width:252em;height:68em;border-radius:25em}
  }
  @media(min-aspect-ratio:11/10) and (max-height:520px){
    #tools{right:20em;top:22em}.tool{width:72em;height:72em}.tool svg{width:35em;height:35em}
    #tip{font-size:29em}#right{margin-top:55em}.key{width:137em;height:80em}#start{font-size:31em;white-space:nowrap}
  }
  `;
  const svg = (d) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    d +
    "</svg>";
  const icon = (d) => svg('<path d="' + d + '"/>');
  const print = svg(
    '<g fill="#fff1b0" stroke="none"><ellipse cx="4" cy="10" rx="2.6" ry="3.6"/><ellipse cx="20" cy="10" rx="2.6" ry="3.6"/><ellipse cx="9" cy="5" rx="2.6" ry="3.6"/><ellipse cx="15" cy="5" rx="2.6" ry="3.6"/><path d="M5 18Q12 4 19 18C22 25 14 21 12 21C10 21 2 25 5 18"/></g>',
  );
  function open({ muted = false, onReturn, onMute, returnLabel = "Back to house" } = {}) {
    const host = document.createElement("div"),
      ui = host.attachShadow({ mode: "open" });
    const old = document.activeElement,
      siblings = [...document.body.children].filter((e) => !e.inert);
    if (onReturn) for (const el of siblings) el.inert = true;
    document.body.append(host);
    ui.innerHTML = `<style>${styles}</style><canvas id="room"></canvas>
    <main class="ready" aria-label="Nova’s Mouse Trap">
      <section class="side" id="left">
        <canvas id="logo" width="740" height="722" aria-label="Nova’s Mouse Trap"></canvas>
        <p id="tip" role="status"></p>
        <button id="start"><span>Launch ball</span><kbd>SPACE</kbd></button>
      </section>
      <canvas id="table" width="1080" height="1640" aria-label="Pinball table. Tap the left or right half to bat with Nova’s paw."></canvas>
      <section class="side" id="right">
        <div id="scoreboard"><div id="glass">
          <div class="label">✦ SCORE ✦</div><div id="score" aria-label="Score">00000</div>
          <div id="best"></div>
          <div class="row"><span class="label">Balls left</span><div class="lights" id="balls">${"<i></i>".repeat(3)}</div></div>
          <div class="row"><span class="label">Bumpers</span><div class="lights" id="pins">${("<i>" + print + "</i>").repeat(3)}</div></div>
        </div></div>
        <div id="controls">
          <button class="flip" id="leftPaw" aria-label="Left paw"><span class="key">${icon("M20 12H4M11 5l-7 7 7 7")}</span><strong>Left paw</strong></button>
          <button class="flip" id="rightPaw" aria-label="Right paw"><span class="key">${icon("M4 12H20M13 5l7 7-7 7")}</span><strong>Right paw</strong></button>
        </div>
      </section>
      <div id="tools"><div id="mini">Nova’s Mouse Trap</div>
        <button class="tool" id="sound"></button>
        <button class="tool" id="pause" aria-label="Pause and rules" title="Pause and rules (P)">${icon("M8 5v14m8-14v14")}</button>
        <button class="tool" id="exit" aria-label="Back to house" title="Back to house">${icon("M5 5l14 14M5 19L19 5")}</button>
      </div>
      <div id="veil" hidden><section role="dialog" aria-modal="true" aria-labelledby="headline" id="panel">
        <h1 id="headline"></h1><p id="summary"></p>
        <button id="again"></button><button id="restart">Restart game</button><button id="back">Back to house</button>
      </section></div>
    </main>`;
    const $ = (id) => ui.getElementById(id),
      main = ui.querySelector("main");
    const canvas = $("table"),
      ctx = canvas.getContext("2d"),
      logo = $("logo").getContext("2d");
    const base = document.createElement("canvas");
    base.width = 1080;
    base.height = 1640;
    const surface = base.getContext("2d");
    for (let context of [surface, ctx, logo]) context.scale(2, 2);
    NovaArt.board(surface);
    function resize() {
      const room = $("room"),
        w = host.clientWidth,
        h = host.clientHeight;
      const s = Math.min(2, devicePixelRatio, 2600 / w);
      room.width = w * s;
      room.height = h * s;
      const context = room.getContext("2d");
      context.scale(s, s);
      NovaArt.room(context, w, h);
    }
    resize();
    let best = 0;
    try {
      best = Number(localStorage.getItem("nova.pinball.best")) || 0;
    } catch {}
    let audio,
      frame,
      paused = false,
      record,
      lastSound = 0,
      beat = 0,
      nextBeat = 0;
    let fx = [],
      trail = [],
      g = NovaTable.create(onEvent),
      last = "",
      prev = 0,
      owed = 0,
      lastPaint = 0;
    const inputs = new Map(),
      paws = [$("leftPaw"), $("rightPaw")];
    const events = new AbortController();
    const listen = (target, event, fn) =>
      target.addEventListener(event, fn, { capture: true, signal: events.signal });
    function soundButton() {
      $("sound").innerHTML = icon(
        "M3 9H7L13 4V20L7 15H3Z" +
          (muted ? " M17 9L22 15M22 9L17 15" : " M17 9Q20 12 17 15M20 6Q25 12 20 18"),
      );
      $("sound").title = muted ? "Sound on" : "Mute";
      $("sound").setAttribute("aria-label", $("sound").title);
    }
    function wake() {
      if (muted) return;
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") audio.resume();
      } catch {}
    }
    function tone(hz, dur, volume = 0.05, type = "sine", end = hz, delay = 0) {
      if (!audio || muted || paused) return;
      const o = audio.createOscillator(),
        v = audio.createGain(),
        at = audio.currentTime + delay;
      o.type = type;
      o.frequency.setValueAtTime(hz, at);
      o.frequency.exponentialRampToValueAtTime(end, at + dur);
      v.gain.setValueAtTime(0, at);
      v.gain.linearRampToValueAtTime(volume, at + 0.007);
      v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(v);
      v.connect(audio.destination);
      o.start(at);
      o.stop(at + dur + 0.01);
    }
    const tune = (notes, d = 0.1) => notes.forEach((n, j) => tone(n, 0.36, 0.083, "triangle", n, j * d));
    function music() {
      if (
        !audio ||
        muted ||
        paused ||
        !["shoot", "play", "chase", "tunnel"].includes(g.phase) ||
        audio.currentTime < nextBeat
      )
        return;
      const n = [
        0, 4, 7, 11, 9, 7, 4, 2, 5, 9, 12, 16, 14, 12, 9, 7, 4, 7, 11, 14, 12, 9, 7, 4, 2, 5, 9, 12, 11, 7, 2,
        -1,
      ][beat % 32];
      if (beat % 4 !== 3) tone(329.63 * 2 ** (n / 12), 0.17, 0.017, "triangle");
      if (beat % 2 === 0) tone([164.8, 110, 138.6, 123.5][(beat >> 3) % 4], 0.28, 0.026, "sine");
      nextBeat = audio.currentTime + (g.phase === "chase" ? 0.116 : 0.172);
      beat++;
    }
    function onEvent(type, n, x, y) {
      if (type === "score") {
        fx.push({ x, y, text: "+" + n, life: 0.86, dx: 0, dy: -53 });
        for (let j = 0; j < 11; j++)
          fx.push({
            x,
            y,
            r: 7 + (j % 4),
            dx: Math.sin(57 * j) * 130,
            dy: Math.cos(57 * j) * 110 - 47,
            life: 0.69,
            col: ["#fff2c0", "#ffc039", "#8affbb"][j % 3],
          });
      }
      if (type === "pin")
        tune(
          [
            [523, 784],
            [659, 988],
            [784, 1175],
          ][n],
          0.055,
        );
      if (type === "gate") tune([659, 784, 988, 1319]);
      if (type === "flip") tone(205, 0.083, 0.065, "triangle", 74);
      if (type === "bat") tone(267, 0.13, 0.09, "sine", 103);
      if ((type === "wood" || type === "sling") && g.time - lastSound > 0.076) {
        tone(type === "sling" ? 381 : 166, 0.08, 0.037, "triangle", 89);
        lastSound = g.time;
      }
      if (type !== "state") return;
      trail = [];
      if (n === "shoot") tone(130, 0.57, 0.092, "triangle", 1060);
      if (n === "tunnel") tone(1047, 0.5, 0.052, "sine", 233);
      if (n === "release") tune([988, 1319, 1568, 1976]);
      if (n === "drain") tune([330, 247, 196], 0.14);
      if (n === "saved") tune([440, 659, 880]);
      if (n === "escaped") tune([440, 392, 330, 294, 247], 0.25);
      if (n === "hide") tone(1109, 0.19, 0.06, "sine", 550);
      if (n === "caught") {
        tune([523, 659, 784, 1047, 1319, 1568], 0.114);
        tone(1047, 0.13, 0.07, "sine", 1814, 1.81);
        tone(1220, 0.13, 0.07, "sine", 1920, 1.98);
        tone(720, 0.33, 0.054, "triangle", 420, 3.52);
        tone(420, 0.18, 0.055, "triangle", 535, 3.85);
      }
      if (n === "won" || n === "lost" || n === "caught") {
        const status = n === "lost" ? "lost" : "won";
        if (!record || record.status !== "won" || (status === "won" && record.score < g.score))
          record = { game: "nova", status, score: g.score, tubes: g.tubes, balls: g.balls };
        if (g.score > best) {
          best = g.score;
          try {
            localStorage.setItem("nova.pinball.best", best);
          } catch {}
        }
        if (n !== "caught") modal(n);
      }
    }
    function hud() {
      const p = g.phase,
        ready = p === "ready",
        hunting = ["chase", "release", "hide"].includes(p);
      const key = [p, g.score, g.balls, g.window, g.side, ...g.held].join();
      if (last === key) return;
      last = key;
      main.classList.toggle("ready", ready);
      $("start").hidden = !ready;
      $("start").firstChild.textContent = g.freed
        ? "Chase again"
        : g.balls === 3
          ? "Launch ball"
          : "Next ball";
      $("score").textContent = String(g.score).padStart(5, "0");
      $("best").textContent = "Best  " + String(best).padStart(5, "0");
      for (let [id, arr] of [
        ["pins", g.lit],
        ["balls", [0, 1, 2].map((j) => j < g.balls)],
      ]) {
        arr.forEach((on, i) => $(id).children[i].classList.toggle("on", on));
        $(id).setAttribute(
          "aria-label",
          arr.filter(Boolean).length + (id === "pins" ? " bumpers lit" : " balls left"),
        );
      }
      paws.forEach((el, i) => {
        el.classList.toggle("down", g.held[i]);
        el.classList.toggle("lit", p === "chase" && g.window && g.side === i);
      });
      let hint = "Light all <b>three paw bumpers</b> to lure out the mouse.";
      if (g.open) hint = "Shoot the ball <b>under the sofa!</b>";
      if (hunting || g.freed) hint = "Tap the <b>glowing paw</b> as the mouse runs past.";
      if (p === "caught" || p === "won") hint = "A <b>flawless</b> catch. Obviously.";
      if (p === "lost" || p === "escaped") hint = "The mouse lives to squeak another day.";
      if ($("tip").innerHTML !== hint) $("tip").innerHTML = hint;
    }
    function clear() {
      inputs.clear();
      for (let i = 0; i < 2; i++) g.press(i, false);
    }
    function modal(p) {
      clear();
      const won = p === "won",
        pause = p === "pause";
      $("headline").textContent = pause ? "Paws on pause" : won ? "Perfect catch!" : "It got away!";
      $("summary").innerHTML = pause
        ? "Use ← and → or tap either side of the table. Hit all three paw bumpers, then shoot under the sofa. Tap the glowing paw to catch the mouse.<br><br>Cardboard tunnels earn 250 points. The rug slows the ball."
        : (won
            ? "Nova caught the mouse. Keeping it was never part of the plan."
            : g.freed
              ? "The mouse slipped past both paws. Try tapping just as one paw lights up."
              : "The mouse is still under the sofa.") +
          "<br><br>" +
          g.score +
          " points · Best " +
          best;
      $("restart").hidden = !pause;
      $("again").textContent = pause ? "Resume" : won ? "Play again" : "Try again";
      $("veil").hidden = false;
      main.querySelectorAll("button").forEach((el) => (el.disabled = !$("veil").contains(el)));
      $("again").focus({ preventScroll: true });
    }
    function pause() {
      if (paused || !$("veil").hidden) return;
      paused = true;
      audio?.suspend();
      modal("pause");
    }
    function action() {
      if (!$("veil").hidden) {
        $("veil").hidden = true;
        main.querySelectorAll("button").forEach((el) => (el.disabled = false));
        if (!paused) {
          beat = 0;
          nextBeat = 0;
          g = NovaTable.create(onEvent);
          trail = [];
          fx = [];
          last = "";
          lastSound = 0;
        }
        paused = false;
        prev = 0;
        wake();
        hud();
        return;
      }
      wake();
      g.launch();
      hud();
    }
    function leave() {
      if (!host.isConnected) return;
      events.abort();
      cancelAnimationFrame(frame);
      audio?.close();
      host.remove();
      if (onReturn) for (const el of siblings) el.inert = false;
      old?.focus({ preventScroll: true });
      onReturn?.(record || { game: "nova", status: "quit", score: g.score });
    }
    function input(id, side) {
      if (side == null) inputs.delete(id);
      else if ($("veil").hidden) {
        wake();
        inputs.set(id, side);
      }
      for (let i = 0; i < 2; i++) g.press(i, [...inputs.values()].includes(i));
    }
    $("back").textContent = $("exit").title = returnLabel;
    $("exit").setAttribute("aria-label", returnLabel);
    $("exit").hidden = $("back").hidden = !onReturn;
    $("exit").onclick = $("back").onclick = leave;
    $("sound").onclick = () => {
      muted = !muted;
      onMute?.(muted);
      soundButton();
      if (muted) audio?.suspend();
      else {
        wake();
        tone(640, 0.18);
      }
    };
    soundButton();
    $("pause").onclick = pause;
    $("restart").onclick = () => {
      paused = false;
      action();
    };
    $("start").onclick = $("again").onclick = action;
    for (const [j, el] of [...paws, canvas].entries()) {
      el.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const r = el.getBoundingClientRect();
        if (j === 2 && g.phase === "ready") {
          action();
          return;
        }
        input(e.pointerId, j === 2 ? Number(e.clientX > r.left + r.width / 2) : j);
      };
      el.onlostpointercapture = el.onpointerup = el.onpointercancel = (e) => input(e.pointerId, null);
      if (j !== 2)
        el.onclick = (e) => {
          if (!e.detail) {
            input("access", j);
            setTimeout(() => input("access", null), 110);
          }
        };
    }
    const keyMap = { arrowleft: 0, a: 0, z: 0, arrowright: 1, d: 1, "/": 1 };
    listen(window, "keydown", (e) => {
      if (e.metaKey || e.altKey || e.ctrlKey) return;
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      if (k === "tab" || (k === "enter" && ui.activeElement?.tagName === "BUTTON")) return;
      e.preventDefault();
      if (e.repeat) return;
      if (k === "p" || k === "escape") {
        if (paused) action();
        else pause();
        return;
      }
      if ([" ", "enter", "arrowup"].includes(k)) action();
      if (Object.hasOwn(keyMap, k)) input(k, keyMap[k]);
    });
    listen(window, "keyup", (e) => {
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      if (Object.hasOwn(keyMap, k)) input(k, null);
    });
    listen(window, "resize", resize);
    function onBlur() {
      clear();
      if (!["ready", "won", "lost"].includes(g.phase)) pause();
    }
    listen(window, "blur", (e) => {
      if (e.target === window) onBlur();
    });
    listen(document, "visibilitychange", () => {
      if (document.hidden) onBlur();
    });
    function animateNova(now) {
      const dt = prev ? Math.min(0.06, (now - prev) / 1000) : 0;
      prev = now;
      if (!paused && !["won", "lost"].includes(g.phase)) {
        owed += dt;
        while (owed >= 1 / 240) {
          g.update(1 / 240);
          owed -= 1 / 240;
        }
        if (g.phase === "play" || g.phase === "shoot") {
          trail.push([g.ball.x, g.ball.y]);
          if (trail.length > 7) trail.shift();
        }
        fx = fx.filter((f) => {
          f.x += f.dx * dt;
          f.y += f.dy * dt;
          return (f.life -= dt) > 0;
        });
        hud();
        music();
        if (g.phase !== "ready" || now - lastPaint > 33 || !lastPaint) {
          NovaArt.scene(ctx, base, g, fx, trail);
          if ($("logo").clientWidth) NovaArt.logo(logo, g.time, g.phase === "play" ? g.ball.x / 260 : 0.56);
          lastPaint = now;
        }
      }
      frame = requestAnimationFrame(animateNova);
    }
    hud();
    animateNova(performance.now());
    return leave;
  }
  window.NovaPinball = Object.freeze({ open });
})();
