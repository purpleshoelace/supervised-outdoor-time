// Standalone or embedded. All input, graphics and audio belong to one visit.
(() => {
  const styles = `
  :host{all:initial;display:block;position:fixed;inset:0;z-index:2147483646;overflow:hidden;background:#17152a;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;color:#fff4cc;font:800 16px/1.22 Round,system-ui,sans-serif}
  *{box-sizing:border-box;touch-action:none} [hidden]{display:none!important}
  canvas{display:block} #room{position:absolute;width:100%;height:100%;inset:0}
  main{--top:env(safe-area-inset-top,0px);--bottom:env(safe-area-inset-bottom,0px);position:absolute;inset:var(--top) env(safe-area-inset-right,0px) var(--bottom) env(safe-area-inset-left,0px);display:grid;align-items:center;justify-content:center;grid-template-columns:356em 540em 356em;gap:35em;font-size:min(.074vw,.117vh);text-align:center}
  .side{display:flex;align-items:center;justify-content:center;flex-direction:column;position:relative}
  #table{width:540em;height:820em;filter:drop-shadow(0 14em 14em #090419b0)}
  #logo{width:366em;height:357em;filter:drop-shadow(0 10em 6em #18091c99)}
  #left{gap:16em}
  #tip{font-size:25em;line-height:1.22;min-height:3.7em;width:13.5em;margin:0;color:#fff8db;text-shadow:0 .1em .15em #170d27,0 .03em .5em #09061a;-webkit-text-stroke:.16em #251330;paint-order:stroke fill;display:block;align-content:center;text-wrap:balance}
  #tip b{font-weight:inherit;color:#ffdb72}#tip.hot{color:#9ffff0}
  button{position:relative;cursor:pointer;font:inherit;color:inherit;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center;transition:transform 70ms,filter 100ms}
  button:focus-visible{outline:3px solid #fffae1;outline-offset:4px}
  @media(hover:hover){button:hover{filter:brightness(1.12);transform:translateY(-2px)}}
  button:active,button.down{transform:translateY(4px);filter:brightness(.9)}
  #start,#again{gap:.48em;min-width:9em;color:#422039;font:900 28em/1 Story,serif;border:.11em solid #2e1532;box-shadow:inset 0 .13em #fff6bb,0 .16em #d46630,0 .28em #31132c,0 .5em .53em #16092099;background:linear-gradient(#ffeb93,#ffad37);padding:.57em .81em;border-radius:1.45em}
  #start{overflow:hidden;isolation:isolate}
  #start:before{content:"";position:absolute;inset:0;background:linear-gradient(#a9ffdf,#2ce3cf);transform-origin:0;transform:scaleX(var(--power,0));z-index:-1}
  kbd{font:800 .57em/1 Round,sans-serif;border:.12em solid currentColor;border-bottom-width:.21em;border-radius:.38em;padding:.27em .45em;letter-spacing:.03em}
  #action{height:132em;display:grid;place-content:start center;gap:22em;justify-items:center}
  #help{font-size:18em;color:#fff0c9;text-shadow:0 2px 3px #170c20;-webkit-text-stroke:.18em #26152c;paint-order:stroke fill;white-space:nowrap}
  #right{gap:30em}
  #scoreboard{width:321em;border:5em solid #251432;border-radius:35em;padding:12em;background:linear-gradient(#ffe4a0,#ec9660 9%,#a43d47 60%,#d37343);box-shadow:inset 0 4em #ffedb0,inset 0 0 0 6em #e7955a,0 6em #7d3a37,0 11em #26182e,0 25em 30em #16091e99}
  #glass{background:linear-gradient(133deg,#27435a,#1c213e 67%,#2a1d3d);border:4em solid #381b39;border-radius:23em;padding:22em 18em 18em;box-shadow:inset 0 0 0 2em #ffcd73,inset 0 7em 14em #06101d99}
  .label{font:900 19em/1 Story,serif;color:#ffdf94;letter-spacing:.12em;text-shadow:0 .08em #351832}
  #digits{display:block;width:100%;height:auto}
  #score{width:252em;background:#150f21;border-radius:13em;padding:10em 6em;margin:10em auto;border:3em solid #5a3e50;box-shadow:inset 0 1em 9em #090511}
  #best{font-size:16em;color:#ffc575;text-transform:uppercase;letter-spacing:.08em;margin-bottom:1.08em}
  .row{padding:13em 2em;border-top:2em solid #95a0ac40;display:flex;align-items:center;justify-content:space-between}
  .row .label{font:800 18em/1 Round,sans-serif;letter-spacing:.02em;color:#fff0c9}
  .lights{display:flex;gap:7em;align-items:center;justify-content:flex-end}
  .lights i{display:grid;place-items:center;width:28em;height:28em;border-radius:100%;border:2em solid #150b21;background:#0b1327;box-shadow:0 1em #747699}
  #balls i{width:24em;height:24em}
  #balls .on{background:radial-gradient(circle at 34% 23%,white 0 12%,transparent 16%),linear-gradient(160deg,white,#c6edff 30%,#367aac 51%,#1c3051 53%,#446b91 75%,#edfaff);border-color:#cdddeb}
  #pins i{background:linear-gradient(#ff9c66,#cc3043);border-color:#ffd07b}
  #pins i.on{background:linear-gradient(#9fffd6,#008678);border-color:#ceffbe;box-shadow:0 0 9em #5eecc0}
  .lights svg{width:21em;height:21em}
  #ramps i{color:#52e5e2;border-color:currentColor}
  #ramps i+i{color:#ff71a5}
  #ramps i.on{background:currentColor;box-shadow:0 0 10em currentColor}
  #ramps i.on svg{fill:#fffece;color:#28213e}
  #meter{position:relative;isolation:isolate;padding:11em 0;background:#0c1023;border-radius:12em;box-shadow:0 2em #536280;overflow:hidden}
  #meter:before{content:"";position:absolute;inset:0;z-index:-1;transform-origin:0;transform:scaleX(var(--fill,0));background:linear-gradient(to right,#036373,#237f88)}
  #mode{font:800 17em/1.25 Round,sans-serif;color:#ffdc88;text-transform:uppercase;letter-spacing:.06em}
  #controls{--spacing:11em;display:flex;justify-content:center;align-items:flex-start}
  /* Include the two gaps in the paw buttons so nearby taps don't snap to Nudge. */
  #leftPaw{padding-right:var(--spacing)} #rightPaw{padding-left:var(--spacing)}
  .flip{display:flex;flex-direction:column;gap:13em}
  .key,.tool{border:3em solid #271433;border-radius:18em;background:linear-gradient(#fff8dc,#ffd59b);color:#271535;box-shadow:inset 0 3em #fffce8,0 4em #af5848,0 7em #271332,0 12em 14em #11082178}
  .key{width:98em;height:61em;display:grid;place-items:center}
  #leftPaw .key{background:linear-gradient(#bcfff2,#4ae5eb);box-shadow:inset 0 3em #e3ffff,0 4em #2c81a7,0 7em #281531,0 12em 16em #12051d9c}
  #rightPaw .key{background:linear-gradient(#ffcad6,#ff7ca0);box-shadow:inset 0 3em #ffedec,0 4em #b73568,0 7em #281531,0 12em 16em #12051d9c}
  #nudge .key{width:80em}#nudge.warn .key{background:#ff7356}
  .flip.lit .key{filter:brightness(1.38);outline:5em solid #ffe461}
  .flip strong{font-size:17em;text-shadow:0 2px 3px #271b29;-webkit-text-stroke:.18em #27142f;paint-order:stroke fill}
  .key svg{width:37em;height:33em}
  #tools{display:flex;gap:13em;justify-content:center;position:absolute;right:23em;top:20em;align-items:center}
  .tool{width:50em;height:50em;border-radius:100%;color:#fff3c4;background:linear-gradient(#345474,#201939);box-shadow:inset 0 0 0 2em #f7bb69,0 3em #29122e,0 7em 8em #180c2270}
  .tool svg{width:25em;height:25em}
  #veil{position:absolute;inset:0;background:#140e27bd;display:grid;place-items:center;z-index:3}
  #panel{font-size:clamp(13px,min(3.65vw,2.35vh),24px);width:min(23em,92vw);max-height:94%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;background:linear-gradient(150deg,#243e57,#241837);border:.2em solid #ffcc70;box-shadow:0 0 0 .25em #281430,0 .75em 2em #130b2099;border-radius:1.5em;display:flex;align-items:center;flex-direction:column;gap:.84em;padding:1.42em}
  #panel>*{flex:none;touch-action:pan-y}
  h1{font:900 2em/1.1 Story,sans-serif;color:#ffdf7d;text-shadow:0 .08em #391c32;margin:0}
  #summary{font-size:1em;line-height:1.38;margin:0;text-wrap:pretty}#summary b{color:#ffda82}
  #again{font-size:1.2em;margin:.16em 0 .38em}
  #back,#restart,#music{font-size:1em;text-decoration:underline;text-underline-offset:.23em;padding:.27em}
  #links{display:flex;flex-wrap:wrap;justify-content:center;gap:.5em}#mini{display:none}
  @media(max-aspect-ratio: 11/10){
    main{--pad-height:clamp(60px,10vh,108px);--pad-height:clamp(60px,10dvh,108px);inset:var(--top) 0 var(--bottom);display:flex;flex-direction:column;gap:6em;font-size:min(.182vw,.087vh);font-size:min(.182vw,calc((100dvh - var(--top) - var(--bottom) - var(--pad-height)) / 1016));justify-content:center}
    #logo,.row .label,#glass>.label,#best,.flip strong,#start kbd,#meter{display:none}
    #mini{display:block;color:#ffde86;font:900 28em Story,sans-serif;text-shadow:0 .1em #341c2c;-webkit-text-stroke:.18em #281332;paint-order:stroke fill;margin-right:auto}
    #right,#left{display:contents}
    #scoreboard{order:-2;width:534em;border-width:3em;padding:4em;border-radius:19em;box-shadow:0 3em #21162a}
    #glass{padding:5em 12em;display:flex;align-items:center;justify-content:space-between;border-radius:14em;border-width:2em}
    #score{width:182em;margin:0;padding:3em 5em;border-width:1em;border-radius:7em}
    .row{padding:0;border:0}.lights{gap:5em}.lights i,#balls i{width:28em;height:28em}
    #tools{position:static;order:-3;width:532em;padding:0 4em;margin-bottom:3em}
    .tool{width:53em;height:53em}
    #tip{order:1;width:22.6em;font-size:23em;min-height:2.43em}
    #action,#controls{order:2;height:var(--pad-height);flex:none;align-items:center;padding-bottom:8px}
    #action{gap:0;display:flex;justify-content:center;width:526em}
    #help{display:none}main:not(.ready) #action{display:none}
    #start{font-size:31em;padding:.42em 1.3em;min-width:11em}
    #controls{width:min(calc(100% - 16px),780em);--spacing:9px}main.ready #controls{display:none}
    #leftPaw,#rightPaw{flex:1;height:100%}
    .key{width:100%;height:100%;border-radius:23em}
    #nudge .key{width:clamp(48px,14vw,97em);height:max(44px,72em)}
    .key svg{width:max(29px,44em);height:max(26px,39em)}
  }
  @media(min-aspect-ratio:11/10) and (max-height:550px){
    main{font-size:min(.070vw,.115vh);font-size:min(calc((100vw - env(safe-area-inset-right,0px) - env(safe-area-inset-left,0px)) / 1340),calc((100dvh - var(--top) - var(--bottom)) / 848))}
    #tools{right:26em;top:8em}.tool{width:74em;height:74em}.tool svg{width:37em;height:37em}
    #tip{font-size:29em;width:12em}#right{margin-top:64em}.key{width:121em;height:86em}#start{font-size:34em;white-space:nowrap}
    #panel{font-size:clamp(11px,3.33vh,14px);width:min(45em,93vw);padding:.96em 1.6em;gap:.68em}#links{gap:1.35em}
    #help{font-size:21em}#start kbd{display:none}#controls{--spacing:12em}
  }
  @media(min-aspect-ratio:11/10) and (any-pointer:coarse){
    #leftPaw .key,#rightPaw .key{width:max(54px,122em);height:max(48px,82em)}
  }
  main:not(.ready) #action{height:54em}
  main:not(.ready) #help{border:2px solid #ffd19f70;border-radius:1.8em;background:#180e29a8;padding:.43em .92em;color:#ffe4a1}
  #help{pointer-events:none}
  .flip:disabled{opacity:.68}
  @media(max-height:360px) and (min-aspect-ratio:11/10){
    #panel{display:grid;grid-template-columns:1.8fr 1fr;width:94%;gap:1em;font-size:min(2.05vw,3.8vh)}
    #panel h1{grid-column:2;font-size:1.8em}#summary{grid-column:1;grid-row:1/4}#links{gap:.38em}#again{min-width:0}
  }
  @media(prefers-reduced-motion:reduce){button{transition:none}#table{transform:none!important}}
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
    window.Foley?.prime(["plunger", "flip"]);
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
        <div id="action"><button id="start"><span>Launch ball</span><kbd>SPACE</kbd></button><span id="help"></span></div>
      </section>
      <canvas id="table" width="1080" height="1640" aria-label="Pinball table. Tap the left or right half to bat with Nova’s paw."></canvas>
      <section class="side" id="right">
        <div id="scoreboard"><div id="glass">
          <div class="label">✦ SCORE ✦</div><div id="score" role="img"><canvas id="digits" width="504" height="84"></canvas></div>
          <div id="best"></div>
          <div class="row"><span class="label">Balls left</span><div class="lights" id="balls">${"<i></i>".repeat(3)}</div></div>
          <div class="row"><span class="label">Paw bumpers</span><div class="lights" id="pins">${("<i>" + print + "</i>").repeat(3)}</div></div>
          <div class="row"><span class="label">Ramps</span><div class="lights" id="ramps">${("<i>" + icon("M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z") + "</i>").repeat(2)}</div></div>
          <div id="meter"><span id="mode"></span></div>
        </div></div>
        <div id="controls">
          <button class="flip" id="leftPaw" aria-label="Left paw"><span class="key">${icon("M20 12H4M11 5l-7 7 7 7")}</span><strong>Left paw</strong></button>
          <button class="flip" id="nudge" aria-label="Nudge table" title="Nudge (Space)"><span class="key">${icon("M12 21V5M6 11L12 4L18 11M3 17V14M21 17V14")}</span><strong>Nudge</strong></button>
          <button class="flip" id="rightPaw" aria-label="Right paw"><span class="key">${icon("M4 12H20M13 5l7 7-7 7")}</span><strong>Right paw</strong></button>
        </div>
      </section>
      <div id="tools"><div id="mini">Nova’s Mouse Trap</div>
        <button class="tool" id="sound"></button>
        <button class="tool" id="pause" aria-label="Pause and rules" title="Pause and rules">${icon("M8 5v14m8-14v14")}</button>
        <button class="tool" id="exit" aria-label="Back to house" title="Back to house">${icon("M5 5l14 14M5 19L19 5")}</button>
      </div>
      <div id="veil" hidden><section role="dialog" aria-modal="true" aria-labelledby="headline" id="panel">
        <h1 id="headline"></h1><p id="summary"></p>
        <button id="again"></button><div id="links"><button id="music"></button><button id="restart">Restart</button><button id="back">Back to house</button></div>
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
    document.fonts.ready.then(() => {
      if (host.isConnected) NovaArt.board(surface);
    });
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
      music,
      song = true,
      noiseBuffer;
    try {
      song = localStorage.getItem("nova.music") !== "off";
    } catch {}
    let fx = [],
      g = NovaTable.create(onEvent),
      last = "",
      prev = 0,
      owed = 0,
      lastPaint = 0;
    let notice = "",
      noticeUntil = 0,
      priority = 0,
      launcher = null;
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
      if (muted || paused) return;
      try {
        if (!audio) {
          audio = new AudioContext();
          noiseBuffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.4), audio.sampleRate);
          const a = noiseBuffer.getChannelData(0);
          for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
          window.Foley?.prepare(audio, ["flip", "bumper", "spinner", "plunger", "ramp"]);
          music = window.CatMusic?.create(audio, audio.destination, "pinball");
        }
        if (audio.state === "suspended") audio.resume();
      } catch {}
    }
    // Mechanical contacts must land on this frame, even on a cold load.
    function mechanism(id, level, rate = 1) {
      if (!audio || muted || paused) return false;
      return window.Foley?.play(audio, id, audio.destination, level, rate);
    }
    function noise(hz, dur, gain, delay = 0) {
      if (!audio || paused || muted || !noiseBuffer) return;
      const s = audio.createBufferSource(),
        v = audio.createGain(),
        filter = audio.createBiquadFilter(),
        at = audio.currentTime + delay;
      s.buffer = noiseBuffer;
      filter.type = "bandpass";
      filter.frequency.value = hz;
      v.gain.setValueAtTime(gain, at);
      v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      s.connect(filter);
      filter.connect(v);
      v.connect(audio.destination);
      s.start(at);
      s.stop(at + dur);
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
      v.gain.linearRampToValueAtTime(volume, at + 0.004);
      v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(v);
      v.connect(audio.destination);
      o.start(at);
      o.stop(at + dur + 0.01);
    }
    const tune = (notes, d = 0.095) => notes.forEach((n, j) => tone(n, 0.345, 0.065, "triangle", n, j * d));
    function updateMusic() {
      const active = song && !paused && !muted && !document.hidden && ["play", "shoot", "chase"].includes(g.phase);
      music?.update(active, g.multi || g.phase === "chase" ? 1.05 : 1);
    }
    function flash(text, life = 1.22, rank = 1) {
      if (g.time < noticeUntil && rank < priority) return;
      notice = text;
      noticeUntil = g.time + life;
      priority = rank;
    }
    function onEvent(type, n, x, y) {
      switch (type) {
        case "score": {
          if (n >= 100) fx.push({ x, y: y - 10, text: "+" + n, life: 0.59, dx: 0, dy: -47 });
          for (let j = 0; j < (n < 100 ? 4 : 9); j++)
            fx.push({
              x,
              y,
              r: 5 + (j % 4),
              dx: Math.sin(34 * j) * 93,
              dy: Math.cos(34 * j) * 83 - 37,
              life: 0.45,
              col: ["#fff6cd", "#ffb24a", "#88fff4"][j % 3],
            });
          return;
        }
        case "flip":
          if (mechanism("flip", 0.12, n ? 1.04 : 0.98)) return;
          noise(1570, 0.062, 0.22);
          tone(213, 0.09, 0.066, "triangle", 66);
          noise(720, 0.08, 0.11, 0.044);
          return;
        case "bat":
          tone(305, 0.09, 0.073, "sine", 111);
          noise(984, 0.077, 0.31);
          return;
        case "spinner":
          if (mechanism("spinner", 0.1)) return;
          for (let j = 0; j < 4; j++) noise(2650, 0.039, 0.15, j * 0.039 + j * j * 0.006);
          return;
        case "pin":
          if (!mechanism("bumper", 0.12, 0.94 + 0.06 * n)) noise(410, 0.08, 0.25);
          tune(
            [
              [523, 784],
              [659, 988],
              [784, 1175],
            ][n],
            0.044,
          );
          return;
        case "sling":
          if (mechanism("bumper", 0.11, 0.8)) return;
          tone(191, 0.12, 0.072, "triangle", 80);
          noise(1520, 0.061, 0.28);
          return;
        case "wood":
          if (g.time - lastSound > 0.065) {
            noise(540, 0.058, 0.15);
            tone(182, 0.07, 0.046, "sine", 94);
            lastSound = g.time;
          }
          return;
        case "steel":
          noise(3800, 0.05, 0.13);
          tone(1470, 0.073, 0.03);
          return;
        case "multi":
          flash("MULTIBALL!  Three balls in play.", 2.35, 4);
          tune([392, 523, 659, 784, 1047, 1319], 0.075);
          return;
        case "gate":
          flash("Sofa open! Shoot up the middle.", 1.8, 3);
          tune([659, 784, 988, 1319]);
          return;
        case "lane":
          tone([587, 740, 880, 1175][n], 0.16, 0.05);
          return;
        case "skill":
          tune([988, 1319, 1568]);
          flash("Skill shot!  +2,500", 1.36, 2);
          return;
        case "name":
          tune([587, 740, 880, 1175]);
          flash("NOVA!  +5,000 and ball save", 1.48, 2);
          return;
        case "return":
          tone(n ? 880 : 660, 0.17, 0.045);
          return;
        case "pull":
          noise(2200, 0.11, 0.1);
          return;
        case "feed":
          tone(293, 0.21, 0.03, "sine", 880);
          return;
        case "ramp":
          flash(g.multi ? "Ramp jackpot!" : n ? "Right ramp!" : "Left ramp!");
          if (!mechanism("ramp", 0.105)) {
            tone(202, 0.53, 0.047, "triangle", 1018);
            noise(910, 0.34, 0.086);
          }
          tune(n ? [740, 880, 1175] : [587, 740, 880], 0.058);
          return;
        case "short":
          tone(330, 0.28, 0.034, "sine", 152);
          return;
        case "tilt":
          flash("Tilt!  Paws locked briefly.", 1.65, 6);
          tone(151, 0.55, 0.054, "sawtooth", 63);
          return;
        case "nudge":
          noise(350, 0.15, 0.32);
          tone(91, 0.2, 0.105, "sine", 55);
          if (g.heat >= 1.45) flash("Careful! Let the table settle.", 1.1, 3);
          return;
        case "single":
          flash("Last ball in play", 0.85);
          tone(329, 0.14, 0.05);
          return;
        case "drop":
          tone(247, 0.18, 0.055);
          return;
        case "recycle":
          tone(494, 0.21, 0.035, "sine", 783);
          return;
        case "state":
          break;
        default:
          return;
      }
      if (n === "shoot") {
        if (!mechanism("plunger", 0.14)) {
          noise(980, 0.19, 0.34);
          tone(110, 0.43, 0.075, "triangle", 740);
        }
        noticeUntil = 0;
      }
      if (n === "release") {
        if (g.superJackpot) tune([262, 392, 523, 784], 0.07);
        tune([988, 1319, 1568, 1976]);
        tone(1235, 0.11, 0.053, "sine", 2080, 0.56);
        tone(1470, 0.11, 0.048, "sine", 2330, 0.72);
      }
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
    // Seven 5 × 7 digits on smoked glass. The score is also available as text.
    const glyphs = [
      "0e11111111110e",
      "040c040404040e",
      "0e11010204081f",
      "1e01010e01011e",
      "02060a121f0202",
      "1f10101e01011e",
      "0e10101e11110e",
      "1f010204080808",
      "0e11110e11110e",
      "0e11110f01010e",
    ];
    function digits(value) {
      const a = $("digits").getContext("2d");
      a.clearRect(0, 0, 504, 84);
      const text = String(value).padStart(7, "0");
      $("score").setAttribute("aria-label", "Score " + value);
      for (let d = 0; d < 7; d++) {
        for (let row = 0; row < 7; row++) {
          const bits = parseInt(glyphs[+text[d]].slice(row * 2, row * 2 + 2), 16);
          for (let col = 0; col < 5; col++) {
            const on = bits & (16 >> col);
            a.fillStyle = on
              ? d < 7 - String(value).length
                ? "#b35c37"
                : row < 3
                  ? "#fff2a8"
                  : "#ffc35b"
              : "#42212a";
            a.beginPath();
            a.arc(12 + d * 72 + col * 12, 6 + 12 * row, on ? 5.18 : 3.68, 0, 2 * Math.PI);
            a.fill();
          }
        }
      }
    }
    let shown = -1;
    function hud() {
      const p = g.phase,
        ready = p === "ready",
        goal = "NOVA"[g.target],
        aim = "NOVA"[g.aim];
      const alert = g.time < noticeUntil && p === "play" ? notice : "";
      const hot = g.comboTime > 0 && g.combo > 1;
      const caught = g.cradle > 0.24 && p === "play" && !g.tilt;
      const key = [
        p,
        g.score,
        best,
        g.balls,
        g.window,
        g.side,
        g.multi,
        g.open,
        alert,
        g.charging,
        g.aim,
        g.combo,
        g.live.length,
        g.heat > 1.33,
        g.tilt > 0,
        caught,
        ...g.held,
        ...g.ramps,
        ...g.lit,
      ].join();
      if (g.charging) $("start").style.setProperty("--power", g.power.toFixed(3));
      $("meter").style.setProperty("--fill", hot ? (g.comboTime / 3.25).toFixed(3) : 0);
      if (key === last) return;
      last = key;
      main.classList.toggle("ready", ready);
      $("start").hidden = !ready;
      if (!g.charging) $("start").style.setProperty("--power", "0");
      $("start").firstChild.textContent = g.freed
        ? "Chase again"
        : g.charging
          ? "Release · " + aim
          : g.balls === 3
            ? "Launch ball"
            : "Next ball";
      $("help").textContent = g.freed
        ? "One paw at a time"
        : ready
          ? "Tap for a quick launch"
          : p === "play"
            ? g.multi
              ? "Ramp jackpot · 3,000 × combo"
              : "Space to nudge"
            : "←  Left paw    ·    Right paw  →";
      if (shown !== g.score) {
        shown = g.score;
        digits(shown);
      }
      $("best").textContent = "Best  " + best.toLocaleString("en-US");
      for (const [id, arr] of [
        ["pins", g.lit],
        ["balls", [0, 1, 2].map((j) => j < g.balls)],
        ["ramps", g.ramps],
      ]) {
        arr.forEach((v, i) => $(id).children[i].classList.toggle("on", v));
        $(id).setAttribute(
          "aria-label",
          arr.filter(Boolean).length +
            { pins: " bumpers lit", balls: " balls left", ramps: " ramps lit" }[id],
        );
      }
      paws.forEach((el, i) => {
        el.classList.toggle("down", g.held[i]);
        el.classList.toggle("lit", p === "chase" && g.window && g.side === i);
      });
      $("nudge").classList.toggle("warn", g.heat > 1.33);
      $("nudge").disabled = p !== "play" || g.tilt > 0 || !$("veil").hidden;
      const r = g.ramps.filter(Boolean).length,
        l = g.lit.filter(Boolean).length;
      let hint = "Hit the <b>3 paw bumpers</b> and shoot <b>both ramps.</b>";
      if (l === 3 && !r) hint = "Shoot either <b>ramp</b> for multiball!";
      else if (r && l < 3)
        hint =
          "Light " + (3 - l === 1 ? "the last <b>paw bumper</b>" : "the remaining <b>paw bumpers</b>") + ".";
      else if (r === 1) hint = "Shoot the <b>" + (g.ramps[0] ? "pink right" : "blue left") + " ramp!</b>";
      if (g.open) hint = "Shoot <b>up the middle</b> under the sofa!";
      if (caught) hint = "Roll to the <b>tip</b> for the far ramp. Flip earlier for center.";
      if (ready && g.balls === 3) hint = "Hold to aim. Release on the <b>gold " + goal + "</b>.";
      if (g.charging)
        hint =
          aim === goal
            ? "<b>Release now!</b>  Skill shot · " + goal
            : "Aim for the gold <b>" + goal + "</b> · Now on " + aim;
      if (alert) hint = alert;
      if (g.freed)
        hint =
          p === "release" && g.superJackpot
            ? "<b>Super jackpot!  +25,000</b>"
            : "Tap the <b>glowing paw</b> as the mouse runs past.";
      if (p === "caught" || p === "won") hint = "A <b>flawless</b> catch. Obviously.";
      if (p === "escaped" || p === "lost") hint = "The mouse lives to squeak another day.";
      $("tip").classList.toggle("hot", !!alert);
      if ($("tip").innerHTML !== hint) $("tip").innerHTML = hint;
      $("mode").textContent =
        p === "caught" || p === "won"
          ? "Mouse caught"
          : g.freed
            ? "Mouse chase"
            : g.tilt
              ? "Tilt"
              : ready
                ? "Skill shot · " + goal
                : g.multi
                  ? g.live.length + " balls · " + g.combo + "×"
                  : hot
                    ? g.combo + "× combo"
                    : g.open
                      ? "Sofa open"
                      : g.unlocked
                        ? "Shoot ramp"
                        : "Ball " + (4 - g.balls) + " of 3";
    }
    function clear() {
      inputs.clear();
      launcher = null;
      if (g.charging) {
        g.charging = false;
        g.power = 0;
        g.ball.y = 669;
      }
      for (let i = 0; i < 2; i++) g.press(i, false);
    }
    function modal(p) {
      clear();
      const won = p === "won",
        pause = p === "pause";
      $("headline").textContent = pause ? "Paws on pause" : won ? "Gotcha!" : "It got away!";
      $("summary").innerHTML = pause
        ? "<b>Hold Launch or Space</b> and release on the gold letter. Tap for a quick launch.<br><br><b>Flip</b> with ← and → or tap either half. Hold a paw to trap the ball. Use Space or the middle button to nudge. Too many nudges cause a tilt.<br><br>Hit <b>all 3 paws</b> and <b>one ramp</b> for multiball. Make both ramps to open the sofa. Shoot through the spinner up the middle. Tap the glowing paw to catch the mouse.<br><br>Chain shots for up to <b>5×</b>. Flips move the lit letters. Spell NOVA for 5,000 and a ball save."
        : (won
            ? "Nova caught the mouse. Keeping it was never part of the plan."
            : g.freed
              ? "The mouse slipped past both paws. Try tapping just as one paw lights up."
              : "The mouse is still under the sofa.") +
          "<br><br><b>" +
          g.score.toLocaleString("en-US") +
          " points</b> · Best " +
          best.toLocaleString("en-US") +
          "<br>" +
          g.tubes +
          " ramp" +
          (g.tubes === 1 ? "" : "s") +
          " · " +
          g.topCombo +
          "× combo · " +
          g.jackpots +
          " jackpot" +
          (g.jackpots === 1 ? "" : "s");
      $("music").hidden = $("restart").hidden = !pause;
      $("again").textContent = pause ? "Resume" : won ? "Play again" : "Try again";
      $("veil").hidden = false;
      main.querySelectorAll("button").forEach((el) => (el.disabled = !$("veil").contains(el)));
      $("again").focus({ preventScroll: true });
      $("panel").scrollTop = 0;
    }
    function action() {
      if (!$("veil").hidden) {
        $("veil").hidden = true;
        main.querySelectorAll("button").forEach((el) => (el.disabled = false));
        if (!paused) {
          noticeUntil = 0;
          g = NovaTable.create(onEvent);
          fx = [];
          lastSound = 0;
        }
        last = "";
        paused = false;
        prev = 0;
        owed = 0;
        wake();
      } else {
        wake();
        g.launch();
      }
      hud();
    }
    function leave() {
      if (!host.isConnected) return;
      events.abort();
      cancelAnimationFrame(frame);
      music?.close();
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
    function pull(id) {
      if (launcher != null || !$("veil").hidden || g.phase !== "ready") return;
      wake();
      launcher = id;
      g.charge(true);
      hud();
    }
    function release(id, cancel = false) {
      if (launcher !== id) return;
      launcher = null;
      if (cancel) clear();
      else g.charge(false);
      hud();
    }
    $("back").textContent = $("exit").title = returnLabel;
    $("exit").setAttribute("aria-label", returnLabel);
    $("exit").hidden = $("back").hidden = !onReturn;
    $("exit").onclick = $("back").onclick = leave;
    $("sound").onclick = () => {
      muted = !muted;
      onMute?.(muted);
      soundButton();
      updateMusic();
      if (muted) audio?.suspend();
      else {
        wake();
        tone(640, 0.18);
      }
    };
    const songButton = () => {
      $("music").textContent = song ? "Music on" : "Music off";
      $("music").setAttribute("aria-pressed", song);
    };
    $("music").onclick = () => {
      song = !song;
      songButton();
      try {
        localStorage.setItem("nova.music", song ? "on" : "off");
      } catch {}
    };
    soundButton();
    songButton();
    $("pause").onclick = () => {
      if (paused || !$("veil").hidden) return;
      paused = true;
      updateMusic();
      audio?.suspend();
      modal("pause");
    };
    $("restart").onclick = () => {
      paused = false;
      action();
    };
    $("again").onclick = action;
    $("start").onclick = (e) => {
      if (!e.detail && g.phase === "ready") action();
    };
    $("nudge").onclick = () => g.nudge();
    // Let thumbs land in the gutters, on the hint or below the buttons.
    // Capture on the table so each finger keeps its own paw until release.
    listen(ui, "pointerdown", (e) => {
      if (e.pointerType === "mouse" || e.button !== 0 || !$("veil").hidden) return;
      if (!["shoot", "play", "chase"].includes(g.phase)) return;
      if (e.target.closest("button, #table, #tools, #scoreboard, #veil")) return;
      const bounds = (e.target.closest("#controls") ? $("nudge") : canvas).getBoundingClientRect();
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      input(e.pointerId, Number(e.clientX > bounds.left + bounds.width / 2));
    });
    for (const [j, el] of [...paws, canvas, $("start")].entries()) {
      el.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        if (j >= 2 && g.phase === "ready") {
          pull(e.pointerId);
          return;
        }
        const r = el.getBoundingClientRect();
        if (j <= 2) input(e.pointerId, j === 2 ? Number(e.clientX > r.left + r.width / 2) : j);
      };
      el.onlostpointercapture =
        el.onpointerup =
        el.onpointercancel =
          (e) => {
            release(e.pointerId, e.type !== "pointerup");
            input(e.pointerId, null);
          };
      if (j < 2)
        el.onclick = (e) => {
          // Touch-generated clicks can also have detail zero. Only synthesize
          // a short press for activation without a preceding pointer gesture.
          if (!e.detail && !e.pointerType) {
            input("access", j);
            setTimeout(() => input("access", null), 100);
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
      if (!$("veil").hidden) {
        if (k === " " || k === "enter" || (paused && (k === "p" || k === "escape"))) action();
        return;
      }
      if ([" ", "enter", "arrowup"].includes(k)) {
        if (g.phase === "ready") pull(k);
        else if (k !== "enter") g.nudge();
      } else if (k === "n" || k === "shift") g.nudge();
      if (Object.hasOwn(keyMap, k)) input(k, keyMap[k]);
    });
    listen(window, "keyup", (e) => {
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      release(k);
      if (Object.hasOwn(keyMap, k)) input(k, null);
    });
    listen(window, "resize", resize);
    // A missed tap can move focus to the browser. Release held controls
    // without interrupting play. Only the top button opens the pause menu.
    listen(window, "blur", (e) => {
      if (e.target === window) clear();
    });
    listen(document, "visibilitychange", () => {
      if (document.hidden) clear();
      updateMusic();
    });
    function animateNova(now) {
      const dt = prev ? Math.min(0.066, Math.max(0, (now - prev) / 1000)) : 0;
      prev = now;
      if (!paused && !["won", "lost"].includes(g.phase)) {
        owed += dt;
        while (owed >= 1 / 240) {
          g.update(1 / 240);
          owed -= 1 / 240;
        }
        for (const b of g.live) {
          if (b.mode === "shooter" || b.mode === "feed" || b.y < 130) {
            b.trail.length = 0;
            continue;
          }
          b.trail.push([b.x, b.y]);
          if (b.trail.length > 5) b.trail.shift();
        }
        fx = fx.filter((f) => {
          f.x += f.dx * dt;
          f.y += f.dy * dt;
          return (f.life -= dt) > 0;
        });
        hud();
        const shake = g.bump > 0 ? Math.sin(g.bump * 72) * g.bump * 20 : 0;
        if (shake || canvas.style.transform)
          canvas.style.transform = shake ? "translateY(" + shake + "px)" : "";
        if (g.phase !== "ready" || g.charging || now - lastPaint > 32 || !lastPaint) {
          NovaArt.scene(ctx, base, g, fx);
          if ($("logo").clientWidth)
            NovaArt.logo(logo, g.time, g.phase === "play" ? (g.ball.x - 247) / 240 : 0.56);
          lastPaint = now;
        }
      }
      updateMusic();
      frame = requestAnimationFrame(animateNova);
    }
    hud();
    animateNova(performance.now());
    return leave;
  }
  window.NovaPinball = Object.freeze({ open });
})();
