// I Have Never Been Fed · A view of dinner from Epsilon's gray chair.
(() => {
"use strict";
const { PI, sin, cos, min, max, abs, hypot, atan2 } = Math;
const clamp = n => min(1, max(0, n));
const mix = (a,b,t) => a + (b-a)*t;
const smooth = v => { const u = clamp(v); return u*u*(3-2*u); };
const turn = (a,b,t) => a + atan2(sin(b-a),cos(b-a))*t;
function shuffle(items) {
  const copy = items.slice();
  for (let i = copy.length-1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
}

function layout(icon) {
  return `
  <style>
  :host{
    position:fixed;inset:0;z-index:50;display:grid;grid-template-columns:1fr clamp(330px,35%,495px);
    grid-template-rows:100%;color:var(--ink);font:800 clamp(16px,1.36vw,21px)/1.3 Round,system-ui,sans-serif;
    --gold:#ffcf65;--rust:#a74425;--border:#ead5af;
  }
  *{box-sizing:border-box;-webkit-user-select:none;user-select:none}
  [hidden]{display:none!important}
  #lens{position:relative;min-width:0;min-height:0;isolation:isolate;overflow:hidden}
  #lens:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,transparent 46%,#622f121f 100%)}
  canvas{width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
  button{cursor:pointer;font:inherit;border:0;padding:10px 16px;display:flex;align-items:center;justify-content:center;gap:.6em;
    min-height:48px;color:inherit;line-height:1.1;background:var(--cream);border-radius:18px;box-shadow:0 3px 0 #34231530;touch-action:manipulation}
  button:focus-visible{outline:3px solid var(--orange);outline-offset:2px}
  button:active{transform:translateY(2px);box-shadow:none}
  svg{display:block;flex:none;width:1.4em;height:1.4em}
  header{position:absolute;top:var(--top);left:var(--left);right:16px;display:flex;align-items:center;gap:9px}
  header button{padding:0;width:44px;height:44px;min-height:0;border-radius:50%;box-shadow:var(--shadow);font-size:16px}
  #meter{display:flex;align-items:center;background:var(--cream);color:var(--ink);border-radius:24px;min-height:44px;margin-right:auto;
    padding:0 .8em 0 1em;box-shadow:var(--shadow);font-size:clamp(15px,1.5vw,19px)}
  #meter span{margin-right:.45em}
  #meter svg{width:1.38em;height:1.38em;color:#d8c8b0}
  #meter svg.loved{color:#d84932}
  #meter svg.pop{animation:pop .43s ease-out}
  @keyframes pop{50%{transform:scale(1.65) rotate(12deg)}}
  #caption{position:absolute;bottom:24%;left:50%;transform:translateX(-50%) rotate(-3deg);text-wrap:balance;
    background:#fffbee;color:var(--ink);font:900 clamp(20px,3.5vmin,32px)/1.06 Story,Georgia,serif;letter-spacing:-.015em;
    box-shadow:var(--shadow);border-radius:25px;padding:.44em .8em;white-space:nowrap;animation:meow .25s ease-out}
  #caption:after{content:"";position:absolute;top:98%;left:45%;border:10px solid transparent;border-top-color:#fffbee;border-right-width:1px}
  @keyframes meow{from{opacity:0;transform:translate(-50%,15px) scale(.8)}}
  aside{position:relative;display:grid;place-items:center;background:var(--cream);box-shadow:-3px 0 17px #3f210f29;
    padding:var(--top) max(var(--right),2.4vw) var(--bottom) 2.4vw;overflow:auto;touch-action:pan-y;
    background-image:radial-gradient(#ebd2aa88 1px,transparent 1px);background-size:16px 16px}
  article{width:100%;max-width:490px;display:flex;flex-direction:column;gap:clamp(12px,2.2vh,23px)}
  small{display:flex;gap:.45em;align-items:center;color:var(--rust);font-size:.78em;letter-spacing:.1em;text-transform:uppercase}
  h1,h2,p{margin:0;text-wrap:balance}
  h1,h2{font:900 clamp(29px,2.8vw,42px)/1 Story,Georgia,serif;letter-spacing:-.035em}
  h1{font-size:clamp(38px,4.2vw,65px);line-height:.98}
  h1 em{font-style:normal;color:var(--rust)}
  p{line-height:1.42;color:#456453}
  .quote{position:relative;padding:.78em;border-radius:23px;background:#fff;box-shadow:0 3px 0 #5d321123;font-size:1.65em}
  .quote:before{content:"";position:absolute;top:33%;left:-24px;border:14px solid transparent;border-right-color:white}
  .row{display:flex;flex-direction:column;gap:10px}
  .main{background:var(--ink);color:var(--cream);border-radius:40px;min-height:54px}
  .plain{background:transparent;box-shadow:none;min-height:42px;font-size:.92em}
  .answers{display:grid;gap:clamp(10px,1.7vh,16px)}
  .answers button{background:#fffef8;justify-content:flex-start;text-align:left;border:1.5px solid var(--border);
    box-shadow:0 3px #e6cba0;padding:14px 12px;min-height:60px}
  .answers b{display:grid;place-items:center;background:#e2edce;min-width:1.9em;height:1.9em;border-radius:50%;font-size:.87em}
  @media(hover:hover){
    .answers button:hover,header button:hover,.plain:hover{background:#f8e9c7}
    .main:hover{background:#316548}
  }
  @media(max-height:500px) and (orientation:landscape){
    :host{grid-template-columns:1fr clamp(266px,40%,385px);font-size:15px}
    aside{padding:10px max(15px,env(safe-area-inset-right)) 12px 15px}
    article,.answers{gap:9px} .answers button{min-height:44px;padding:7px 9px}
    h1{font-size:34px} h2{font-size:24px} .main{min-height:44px} p{line-height:1.2}
    header{top:max(9px,env(safe-area-inset-top));left:max(9px,env(safe-area-inset-left));right:9px;gap:6px}
    #meter,header button{height:38px;min-height:38px;font-size:14px} header button{width:38px}
  }
  @media(orientation:portrait),(max-width:680px) and (min-height:501px){
    :host{grid-template-columns:100%;grid-template-rows:minmax(0,1fr) min(43%,355px);font-size:clamp(15px,4.25vw,20px)}
    aside{padding:12px var(--right) var(--bottom) var(--left);box-shadow:0 -4px 20px #45231032}
    article{gap:clamp(9px,1.55vh,15px);max-width:530px}
    h1{font-size:clamp(33px,9.3vw,48px)} h2{font-size:clamp(23px,6.5vw,32px)}
    .quote:before{top:-24px;left:28%;border-right-color:transparent;border-bottom-color:#fff}
    p{line-height:1.26} .row{flex-direction:row-reverse;align-items:center;gap:4px}
    .row button{flex:1;padding:10px 4px} .main{min-height:49px}
    .answers{gap:10px}.answers button{padding:8px 10px;min-height:clamp(46px,6.65vh,58px)}
  }
  @media(max-width:360px),(max-height:675px) and (orientation:portrait){
    :host{font-size:14px;grid-template-rows:minmax(0,1fr) max(236px,43%)}
    article,.answers{gap:7px} aside{padding:9px 13px max(10px,env(safe-area-inset-bottom))}
    header{top:max(9px,env(safe-area-inset-top));left:10px;right:10px;gap:6px}
    #meter,header button{height:39px;min-height:39px;font-size:14px} header button{width:39px}
    .answers button{min-height:42px;padding:6px 8px} h1{font-size:30px}h2{font-size:21px}
    .main{min-height:42px}
  }
  @media(prefers-reduced-motion:reduce){*{animation:none!important}}
  </style>
  <div id="lens">
    <canvas aria-hidden="true"></canvas>
    <div id="caption" hidden></div>
    <header>
      <div id="meter" role="img"><span>Eylem</span>${icon("heart").repeat(4)}</div>
      <button id="audio"></button><button id="hold" aria-label="Pause">${icon("pause")}</button>
    </header>
  </div>
  <aside><article aria-live="polite" aria-atomic="true"></article></aside>`;
}

const situations = [
  {
    id: "fridge", station: "fridge",
    prompt: "Eylem opens the fridge. Is that chicken?",
    choices: [
      { text: "Let out a long, tragic meow", action: "meow", mood: 1,
        lines: ["Ay, kıyamam sana!", "Brian, did you feed him? He says you didn’t.", "Oh, are you STARVING?"] },
      { text: "Watch the fridge door", action: "watch", mood: 0, lines: [] },
      { text: "Scratch the gray chair", action: "scratchChair", mood: -1,
        lines: ["No, no, no. NOT the chair!", "Epsilon! Yapma!"] },
    ],
  },
  {
    id: "chop", station: "prep",
    prompt: "Eylem starts chopping vegetables.",
    choices: [
      { text: "Stand on two paws and beg", action: "beg", mood: 1,
        lines: ["Brian, come look at your son!", "Canım benim! Look at those little paws!", "You’re so tall all of a sudden!"] },
      { text: "Sniff the air", action: "sniff", mood: 0,
        lines: ["It’s just carrots, Epsilon.", "Smells good, doesn’t it?"] },
      { text: "Scratch the paper bag", action: "scratchBag", mood: -1,
        lines: ["Leave the bag alone!", "Epsilon, that noise! Please!"] },
    ],
  },
  {
    id: "pass", station: "prep",
    prompt: "Eylem walks right past your chair.",
    choices: [
      { text: "Reach up with both paws", action: "reach", mood: 1,
        lines: ["Oh, you want a hug?", "Brian! Big cat needs attention!", "What happened, my love? What happened?"] },
      { text: "Give her a slow blink", action: "blink", mood: 0, lines: [] },
      { text: "Bite her sleeve", action: "bite", mood: -1,
        lines: ["Epsilon! Let go!", "Ay! That’s my good sweater!"] },
    ],
  },
  {
    id: "can", station: "prep",
    prompt: "A can pops open. You know that sound.",
    choices: [
      { text: "Scream like you’ve never eaten", action: "scream", mood: 1,
        lines: ["Oh my God, listen to him!", "Brian, we’re starving this animal!", "Epsilon, you JUST ate!"] },
      { text: "Prick up your ears", action: "ears", mood: 0, lines: [] },
      { text: "Throw up on the rug", action: "vomit", mood: -1,
        lines: ["Ay Allah’ım! Brian, bring a towel!", "Oh, Epsilon! On the rug?"] },
    ],
  },
  {
    id: "stir", station: "stove",
    prompt: "Eylem stirs the pot. Dinner is taking forever.",
    choices: [
      { text: "Meow louder with every stir", action: "complain", mood: 1,
        lines: ["You have so much to say today!", "Oh, the big cat is VERY upset.", "Brian! He’s doing the thing again!"] },
      { text: "Wash your face", action: "wash", mood: 0, lines: [] },
      { text: "Claw the armrest", action: "scratchChair", mood: -1,
        lines: ["Hey! Paws off the furniture!", "Epsilon! How many times?"] },
    ],
  },
  {
    id: "look", station: "stove",
    prompt: "Eylem looks over at you from the stove.",
    choices: [
      { text: "Flop onto your back", action: "flop", mood: 1,
        lines: ["Ay, şu göbeğe bak!", "Brian, come see this belly!", "You are absolutely ridiculous."] },
      { text: "Purr quietly", action: "purr", mood: 0,
        lines: ["Hi, sleepyhead.", "I hear you, Epsilon."] },
      { text: "Poop on the chair", action: "poop", mood: -1,
        lines: ["BRIAN! Your cat!", "Hay Allah! On the CHAIR?"] },
    ],
  },
  {
    id: "turn", station: "fridge",
    prompt: "Eylem turns her back to put the chicken away.",
    choices: [
      { text: "Chirp in desperation", action: "chirp", mood: 1,
        lines: ["What was that little noise?", "Are you telling me a story?", "Oh, did I forget somebody?"] },
      { text: "Watch her walk away", action: "watch", mood: 0, lines: [] },
      { text: "Swat a spoon off the counter", action: "swat", mood: -1,
        lines: ["I was using that!", "Epsilon! I saw that."] },
    ],
  },
  {
    id: "taste", station: "stove",
    prompt: "Eylem takes a taste. Without you.",
    choices: [
      { text: "Gape in silent disbelief", action: "gape", mood: 1,
        lines: ["Oh, that FACE!", "What? You want a taste too?", "Brian, look at him! He’s speechless!"] },
      { text: "Lick your lips", action: "lick", mood: 0,
        lines: ["It’s still hot.", "Just checking the seasoning."] },
      { text: "Attack the paper bag", action: "scratchBag", mood: -1,
        lines: ["Not the bag again!", "Yapma! You’ll tear it!"] },
    ],
  },
  {
    id: "plate", station: "serve",
    prompt: "Eylem sets out two plates. Where’s yours?",
    choices: [
      { text: "Do an impatient little dance", action: "dance", mood: 1,
        lines: ["Look at those feet go!", "Oh, do we need a third plate?", "Brian, he’s dancing for his dinner!"] },
      { text: "Sit up straight", action: "sit", mood: 0, lines: [] },
      { text: "Jump onto the counter", action: "jump", mood: -1,
        lines: ["Down! Right now!", "Epsilon! Get off the counter!"] },
    ],
  },
  {
    id: "refusal", station: "serve",
    prompt: "“Not for you, Epsilon. You’ve already eaten.”",
    choices: [
      { text: "Howl your saddest protest", action: "howl", mood: 1,
        lines: ["Daha demin yedin!", "I know you ate. I was there.", "What about second breakfast? That didn’t count?"] },
      { text: "Sigh and accept your fate", action: "sigh", mood: 0,
        lines: ["You have food in your bowl, mister.", "That’s what I thought."] },
      { text: "Shred the upholstery", action: "scratchChair", mood: -1,
        lines: ["Hey! That’s my chair!", "Epsilon! Enough!"] },
    ],
  },
];

// Epsilon's view, anchored to the front edge of the grey chair.
// All poses derive from the action clock so pauses and retries stay in sync.
function drawPaws(ctx, x, y, width, height, time, action = '', progress = 0) {
  if (!(width > 0 && height > 0)) return;
  const scale = Math.min(width / 402, height / 300);
  const p = Math.min(1, Math.max(0, progress)), tau = Math.PI * 2;
  const { sin, cos, abs, max, min } = Math;
  function ease(a, b) {
    const t = min(1, max(0, (p - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  const act = ease(0, .24) * ease(1, .78);
  const pulse = (n, d = 0) => .5 - .5 * cos((p * n + d) * tau);
  const scratch = action === 'scratchBag' || action === 'scratchChair';
  function fill(path, paint) {
    ctx.fillStyle = paint;
    ctx.fill(new Path2D(path));
  }
  function oval(x, y, rx, ry, paint, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, tau);
    ctx.fillStyle = paint;
    ctx.fill();
  }
  function shade(x, y, X, Y, ...colors) {
    const gradient = ctx.createLinearGradient(x, y, X, Y);
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function shadow(x, y, radius, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, 'rgba(45,30,29,' + alpha + ')');
    g.addColorStop(1, 'rgba(45,30,29,0)');
    oval(x, y, radius, radius, g);
  }
  function sparkle(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    fill('M0 -1 Q.1 -.09 .8 0 Q.1 .09 0 1 Q-.1 .09 -.8 0 Q-.1 -.09 0 -1', color);
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.translate(x + width * .5, y + height);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';

  // Curved piping and a shallow dip under each paw.
  const edge = -29 - (action === 'scratchChair' ? 35 * act : 0);
  ctx.save();
  ctx.translate(0, edge);
  ctx.scale(width / scale / 400, 1);
  const cushion = new Path2D('M-201 18 Q-158 0 -99 1 Q-52 4 0 0 Q52 4 99 1 Q158 0 201 18 V72 H-201Z');
  ctx.fillStyle = shade(0, 0, 0, 43, '#c5bfb4', '#9e9b96', '#868381');
  ctx.fill(cushion);
  ctx.translate(0, 6);
  ctx.strokeStyle = 'rgba(72,62,56,.36)';
  ctx.lineWidth = 1.7;
  ctx.stroke(cushion);
  ctx.translate(0, 1.6);
  ctx.strokeStyle = 'rgba(248,240,219,.5)';
  ctx.stroke(cushion);
  ctx.restore();

  if (action === 'scratchBag') {
    ctx.save();
    ctx.translate(0, 90 - 107 * act);
    ctx.rotate(.03 * sin(p * tau * 6));
    ctx.scale(1, .95 + .05 * cos(p * tau * 6));
    fill('M-96 26 L-92 -62 L-45 -94 L84 -89 L100 25Z', '#966033');
    fill('M-96 26 L-92 -62 L-69 -56 L-66 26Z', '#b5834a');
    fill('M-92 -62 L-84 -29 L-96 26 L-86 3 L-68 -47 Z', '#d4a15b');
    fill('M-69 -56 L-43 -64 L-7 -58 L30 -65 L54 -60 L84 -65 L100 25 H-66Z',
         shade(-40, -69, -15, 17, '#f4cc89', '#d19a55', '#bd8445'));
    fill('M-69 -56 L-43 -64 L-7 -58 L30 -65 L54 -60 L84 -65 L84 -60 L55 -55 L30 -60 L-7 -53 L-43 -59 L-69 -51Z', '#ffe3a2');
    fill('M53 -55 L64 -20 L88 -47 L61 -9Z M-66 -31 L-41 -4 L-65 -22Z', '#af743c');
    // A little fish printed on the bag.
    fill('M-17 -24 Q0 -41 18 -28 L28 -35 V-14 L18 -21 Q0 -7 -17 -24', '#805b3e');
    oval(-8, -25, 2, 2, '#ffe0a1');
    ctx.restore();
  }

  if (scratch) {
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 47, edge + (action === 'scratchBag' ? -26 : 10));
      ctx.rotate(-s * .18);
      ctx.globalAlpha *= act * .75;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(i * 8, 2 * i);
        fill('M0 0 Q-4 16 0 34 Q-1 11 0 0', '#655546');
        fill('M0 0 Q3 16 0 34 Q-1 11 0 0', '#fff2d6');
        ctx.restore();
      }
      ctx.restore();
      const t = (p * 3 + (s > 0 ? .5 : 0)) % 1;
      sparkle(s * (76 + 27 * t), edge - 9 - t * 26, 10 * act * sin(t * Math.PI), '#ffedbe');
    }
  }

  if (action === 'swat') {
    const fall = max(0, (p - .345) / .4);
    ctx.save();
    ctx.translate(13 - 185 * fall, 73 - 186 * ease(0, .25) + 255 * fall * fall - 101 * fall);
    ctx.rotate(-.35 - 8 * fall);
    fill('M-48 -4 Q-61 0 -48 4 L33 2 V-2Z', shade(0, -4, 0, 4, '#657276', '#fffce8', '#768589'));
    oval(31, 0, 20, 12, shade(0, -11, 0, 12, '#f9f9ed', '#9aafb4', '#5f727c'));
    oval(32, 0, 17, 10, shade(0, -9, 0, 10, '#5a6871', '#b0c1c6', '#fdf5dc'));
    ctx.restore();
    if (fall > 0 && fall < .5)
      sparkle(39, -119, 20 * sin(fall * tau), '#ffe7a0');
  }

  if (action === 'bite') {
    const tug = ease(.29, .47) * ease(.83, .72);
    ctx.save();
    ctx.globalAlpha *= ease(0, .14) * ease(1, .86);
    ctx.translate(0, 130 - 213 * act + 54 * tug);
    ctx.rotate(-.16 + .1 * tug * sin(4 * tau * p));
    fill('M-94 -27 Q-145 -24 -151 -9 Q-157 1 -144 -1 L-128 -6 Q-151 14 -143 15 Q-108 19 -92 11Z',
      shade(0, -26, 0, 15, '#f3c293', '#c68867'));
    fill('M-66 -33 Q-30 -48 63 -37 L610 -49 V33 Q117 24 73 32 Q-11 40 -66 21Z',
      shade(0, -39, 0, 36, '#fffdf2', '#f2e6d4', '#ba9d83'));
    fill('M-68 -29 L-35 3 L-68 -8Z M17 -38 L8 -3 L26 -38Z M77 32 L58 12 L91 31Z', '#d5c1a8');
    for (let i = 0; i < 9; i++)
      oval(-68 - 3.8 * i, -4, 4, 29, shade(0, -33, 0, 25, '#f7ecda', '#e1d4bd', '#ac9177'));
    ctx.restore();
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(19 * s, 8 - 29 * tug);
      ctx.scale(s, 1);
      fill('M-9 24 Q-3 3 3 0 Q1 10 5 24', shade(-6, 0, 4, 0, '#cbb796', '#fffef5'));
      ctx.restore();
      sparkle(38 * s, -44, 13 * tug * pulse(3), '#ffbf49');
    }
  }

  // A blue-rimmed plate and three small bites of chicken.
  if (action === 'eat') {
    ctx.save();
    ctx.translate(0, 51 - 99 * ease(0, .23) * ease(1, .91));
    ctx.scale(1, .5);
    shadow(1, 20, 118, .65);
    oval(0, 9, 90, 73, '#b7c7be');
    oval(0, 0, 92, 75, '#f7f2db');
    oval(0, 0, 87, 70, '#45819b');
    oval(0, 0, 83, 66, '#fff9e7');
    oval(0, 0, 66, 52, shade(0, -49, 0, 39, '#c0cfc8', '#fcf5d9'));
    ctx.scale(1, 2);
    for (let i = 0; i < 3; i++) {
      const a = .32 + i * .18;
      const bite = ease(a, a + .12);
      const X = [-29, 31, 0][i], Y = [1, 4, -10][i];
      if (bite < 1) {
        ctx.save();
        ctx.translate(X * (1 - bite), Y + 93 * bite);
        ctx.rotate([.25, -.28, -.15][i] + .5 * bite);
        oval(0, 7, 18, 6, 'rgba(94,58,36,.22)');
        fill('M-17 -3 Q-10 -10 3 -9 L16 -4 Q18 2 13 7 Q-2 13 -16 6Z', shade(0, -6, 0, 8, '#ffd89b', '#b85f28'));
        fill('M-17 -3 Q-8 -15 8 -10 L16 -4 Q-5 4 -17 -3', '#ffe2af');
        fill('M-12 -4 L1 -9 L-9 -4Z M-4 -1 L9 -7 L5 -4Z', '#d89d60');
        ctx.restore();
      }
      for (const s of [-1, 1])
        sparkle(X + s * 27 * bite, Y - 22 * bite, 11 * sin(bite * Math.PI), '#fff3a5');
    }
    ctx.restore();
  }

  // Pose each wrist independently. The forearm pivots back toward a fixed elbow;
  // the paw turns edge-on before the pads become visible.
  for (const s of [-1, 1]) {
    const right = s > 0;
    const beat = pulse(3, right ? .5 : 0);
    let dx = 0, lift = 0, roll = 0, turn = 0, spread = 0;
    switch (action) {
      case 'beg':
        lift = 78 + 33 * pulse(2.5, s * .05);
        dx = -25 + beat * 8;
        turn = .95;
        roll = s * .16 * (beat - .5);
        spread = .8;
        break;
      case 'dance':
        lift = 46 + beat * 83;
        dx = s * 26 * sin(p * tau * 2);
        roll = s * (.55 * beat - .18);
        turn = .48 + .5 * beat;
        spread = 1;
        break;
      case 'flop':
        lift = 56 + 44 * beat;
        dx = 13 + s * 56 * sin(p * tau);
        roll = .85 * sin(p * tau) + s * .35;
        turn = 1;
        break;
      case 'swat': {
        const swipe = ease(.27, .44) * ease(.83, .51);
        lift = right ? 72 + swipe * 39 : 2;
        dx = right ? 48 - swipe * 164 : 22;
        roll = right ? .46 - 1.3 * swipe : 0;
        spread = 1;
        break;
      }
      case 'bite':
        dx = -6;
        lift = 36 + 38 * (1 - ease(.29, .47)) + 5 * beat;
        roll = -s * .2;
        spread = .8;
        break;
      case 'jump':
        dx = 14;
        lift = 146 - 78 * ease(.43, .8);
        spread = 1;
        break;
      case 'reach':
        dx = 8;
        lift = 106 + 20 * pulse(2);
        turn = .9;
        spread = 1;
        roll = s * (.15 * beat - .18);
        break;
      case 'scratchChair':
      case 'scratchBag':
        lift = 1 + 30 * beat;
        dx = -19 + 9 * beat;
        spread = .86;
        break;
      case 'wash':
        if (!right) {
          lift = 38 + 30 * beat;
          dx = -51;
          roll = .56;
          turn = .92;
        }
        break;
      case 'eat':
        dx = 43;
        lift = 3 + 5 * pulse(5.55);
        break;
      case 'poop':
      case 'vomit':
        lift = -6 + 11 * pulse(4);
        dx = 21 + sin(p * tau * 8) * 4;
        spread = .9;
        break;
      case 'scream':
      case 'howl':
      case 'gape':
        lift = 23 + 26 * pulse(2);
        dx = 10;
        roll = .17 * s;
        spread = .9;
        break;
      case 'complain':
      case 'meow':
      case 'chirp':
        lift = right ? 8 + 31 * beat : 8 * beat;
        dx = -8;
        break;
      case 'purr':
      case 'sniff':
        lift = beat * 8;
        dx = -8;
        break;
      case 'sit':
      case 'sigh':
        lift = -8;
        dx = -22;
        break;
    }
    const X = s * (66 + dx * act), Y = -16 - lift * act + 1.2 * sin(time * 3 + s * .06);
    const angle = Math.atan2(X - 90 * s, 103 - Y);
    const twist = min(1, turn * act), pads = twist > .5;
    const size = 1 + min(1, lift / 92) * .2 * act;

    // Soft contact shadow, shortened as the paw lifts.
    ctx.save();
    ctx.translate(X, -10);
    ctx.scale(1, .39);
    shadow(0, 0, 44, .58 / (1 + Math.abs(lift * act) / 23));
    ctx.restore();
    ctx.save();
    ctx.translate(X, Y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    const forearm = new Path2D('M-20 2 Q-16 28 -22 81 L-32 228 H32 L21 87 Q16 45 20 1 Q0 -25 -20 2');
    ctx.fillStyle = shade(-24, 0, 24, 0, '#c46b2b', '#f6a344', '#ffc971', '#f29a3f', '#b95a22');
    ctx.fill(forearm);
    ctx.save();
    ctx.clip(forearm);
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(0, 13 + i * 23);
      ctx.scale(i % 2 ? s : -s, 1);
      fill('M-28 -7 Q-11 4 8 1 Q-3 7 -14 6 L-9 10 Q-20 9 -28 6Z', 'rgba(168,65,18,.68)');
      fill('M26 5 Q13 12 4 11 Q16 17 27 14Z', 'rgba(178,68,13,.63)');
      ctx.restore();
    }
    ctx.restore();
    ctx.rotate(roll * act);
    ctx.scale(1 - .32 * sin(Math.PI * twist), 1);
    oval(0, 0, 24, 20, shade(-22, -8, 23, 8, '#e78c38', '#ffd488', '#ffc477', '#df7c30'));
    const pink = shade(0, -5, 0, 11, '#f39686', '#bc5550');
    if (pads) {
      ctx.save();
      ctx.globalAlpha *= min(1, (twist - .5) * 5);
      fill('M-15 5 Q-15 1 -8 -2 C-6 -10 5 -10 8 -2 Q16 1 15 6 Q13 13 6 10 Q0 14 -6 10 Q-14 13 -15 5', pink);
      oval(-2, -4, 4, 1.5, '#ffb9a3', -.15);
      ctx.restore();
    } else {
      fill('M-24 0 Q-16 5 -7 4 Q-14 9 -22 7Z M23 5 Q18 9 9 9 Q13 12 20 11Z', 'rgba(184,79,21,.54)');
    }
    for (const i of [-1.5, 1.5, -.5, .5]) {
      ctx.save();
      ctx.translate(i * (11.6 + 2.3 * spread * act), abs(i) > 1 ? -11 : -18);
      ctx.rotate(i * (.19 + .11 * spread * act));
      if (scratch && act > .2)
        fill('M-2 -7 Q-2 -15 3 -19 Q1 -14 2 -8', '#fff1ce');
      oval(0, 0, 8, 11, shade(-8, -5, 7, 3, '#eca452', '#ffdc98', '#ffcf83', '#e68c3f'));
      if (pads) {
        ctx.globalAlpha *= min(1, (twist - .5) * 5);
        oval(0, -1, 4.9, 6.6, shade(0, -7, 0, 6, '#ffad98', '#cc6860'));
        oval(-1, -4, 2, 1.2, '#ffd2b4', -.32);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  if (action === 'lick' || action === 'wash') {
    ctx.save();
    const wash = action === 'wash';
    ctx.translate(wash ? -10 : 35 * sin(p * tau), 15 - act * (wash ? 60 + 31 * pulse(3) : 30 + 25 * pulse(2)));
    ctx.rotate(wash ? -.22 : .3 * sin(p * tau));
    fill('M-17 65 C-17 37 -20 0 0 0 C20 0 17 37 17 65', shade(0, 0, 0, 46, '#ffb7ae', '#da6766'));
    fill('M0 3 Q-3 25 0 43 Q2 21 0 3', '#dd7b77');
    ctx.restore();
  }
  // An offscreen mishap, suggested by a couple of wobbly fumes.
  if (action === 'vomit' || action === 'poop') {
    ctx.save();
    ctx.globalAlpha *= act;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 16, 4 - 24 * pulse(1.5, .2 * s));
      ctx.scale(s, 1);
      fill('M0 0 C-35 -40 35 -34 0 -73 C54 -40 -18 -28 0 0', action === 'vomit' ? '#c6d35e' : '#cfaa70');
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

// Looking into the kitchen from the grey chair. The window is a real opening,
// so the garden shifts behind the frame when Epsilon moves his head.
function drawBackdrop(brush, t) {
  const { box: b, rod: r, ell: e } = brush([0, 0, 0]);
  const plaster = 0xf9e8cf, enamel = 0xfff9e7, sage = 0xa1b9a3, trim = 0xbad0b7,
    oak = 0xc7844d, walnut = 0x85563b, brass = 0xddaa55, teal = 0x367e81,
    clay = 0xca6546, leaf = 0x497854, lime = 0x8ba954, shadow = 0x647867;
  const sway = Math.sin(t * 1.45) * .024;
  const sides = [-1, 1];

  // Oak floorboards with staggered joints, warm walls and crown moulding.
  b(0, -.061, 1.15, 6, .1, 6.2, walnut);
  for (let i = 0; i < 18; i++) {
    const z = -1.775 + .35 * i, seam = (i * 1.73 % 4.8) - 2.4;
    const wood = [0xdd9c61, 0xe6aa71, 0xd49760, 0xe2a66b];
    b((seam - 3) / 2, -.012, z, 2.996 + seam, .024, .346, wood[i % 4]);
    b((seam + 3) / 2, -.012, z, 2.996 - seam, .024, .346, wood[(i + 1) % 4]);
  }
  b(0, 3.25, 1.15, 6, .1, 6.2, enamel);
  for (const s of sides) {
    b(s * 3.05, 1.6, 1.15, .10, 3.2, 6.2, plaster);
    b(s * 2.98, .075, 1.45, .04, .15, 5.6, enamel);
    b(s * 2.966, 3.15, 1.15, .068, .10, 6.2, enamel);
    b(s * 2.982, 3.075, 1.15, .036, .05, 6.2, 0xe2d0b4);
  }
  b(0, 3.13, -1.927, 5.92, .14, .046, enamel);
  b(-2.175, 1.6, -2, 1.65, 3.2, .1, plaster);
  b(1.675, 1.6, -2, 2.65, 3.2, .1, plaster);
  b(-.5, 2.82, -2, 1.7, .76, .1, plaster);
  b(-.5, .54, -2, 1.7, 1.08, .1, plaster);

  // Layers of foliage beyond the garden fence.
  b(0, 2, -7.4, 10, 8, .1, 0xa7e3fc);
  for (let i = 0; i < 4; i++)
    e(-1.66 + i * .41 + sway * 2, 2.65 + Math.sin(i) * .12, -7.1,
      .56, .12 + .08 * Math.sin(i), .2, 0xfffdf1);
  e(-1.6, .02, -6.9, 4, 1.57, .6, 0x9dc889);
  e(.7, .18, -6.2, 2.6, 1.17, .45, 0x77ae75);
  for (const s of sides) {
    const x = -.7 + s * 1.06, y = s > 0 ? 2.01 : 2.46;
    r(x, 0, -4, x - s * .09, y, -4, .116, walnut, .042);
    r(x, y - .77, -4, x - s * .45, y - .14, -4, .048, walnut, .018);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      e(x + Math.cos(a) * .43 + sway * s, y + Math.sin(a) * .29, -4 + i * .045,
        .405, .34, .32, [0x87b64f, 0xaaca56, 0x539b60, 0xb4cb51, 0x619f51, 0x76b652, 0xbed662][i]);
    }
  }
  for (let i = 0; i < 11; i++)
    b(-1.72 + i * .233, .63, -3, .205, 1.26, .063, i % 2 ? 0xd89e62 : 0xe3ab71);
  b(-.55, 1.265, -3, 2.58, .052, .09, 0xffcf8b);
  for (let i = 0; i < 7; i++)
    e(-1.56 + i * .34, 1.06 + .07 * Math.sin(i * 3), -2.61, .27, .26, .18,
      [0x548e51, 0x79ad48, 0x9cbf57][i % 3]);

  // Cream sash and a woven, striped Roman blind.
  for (const s of sides) {
    b(-.5 + .858 * s, 1.76, -1.96, .09, 1.48, .21, enamel);
    b(-.5, 1.76 + .69 * s, -1.96, 1.72, .083, .21, enamel);
  }
  b(-.50, 1.76, -1.94, .046, 1.36, .084, enamel);
  b(-.50, 1.85, -1.94, 1.65, .044, .088, enamel);
  b(-.50, 1.069, -1.827, 1.88, .062, .246, oak);
  b(-.5, 2.49, -1.84, 1.88, .063, .115, walnut);
  for (let i = 0; i < 3; i++) {
    b(-.5, 2.433 - i * .067, -1.841 + i * .018, 1.795, .083, .045, 0xf6d9a9);
    b(-.5, 2.408 - i * .067, -1.816 + i * .018, 1.796, .012, .006, 0xb58b5e);
  }
  b(.314, 2.145, -1.799, .007, .25, .008, walnut);
  e(.314, 2.014, -1.799, .021, .032, .021, oak);

  // Porcelain subway tile. Thin lengths of grout keep adjacent tiles flush.
  b(0, .982, -1.943, 6, .163, .014, 0xf5efdc);
  for (const [left, right] of [[-3, -1.4], [.4, 3]]) {
    const x = (left + right) * .5, w = right - left, grout = 0xd8ceba;
    b(x, 1.269, -1.941, w, .73, .018, 0xfaf6e8);
    for (let row = 0; row < 5; row++) {
      const y = .91 + row * .144;
      b(x, y, -1.928, w, .009, .008, grout);
      for (let j = left + (row % 2 ? .38 : .19); j < right - .03; j += .38)
        b(j, y + .072, -1.928, .009, .144, .008, grout);
    }
  }

  // Recessed Shaker panels with brass knobs and contrasting wooden rails.
  function door(x, y, w, h, z, upper, side) {
    b(x, y, z, w - .012, h, .043, sage);
    for (const s of sides) {
      b(x + s * (w / 2 - .043), y, z + .024, .073, h, .024, trim);
      b(x, y + s * (h / 2 - .036), z + .024, w - .158, .072, .024, trim);
    }
    e(x + side * (w / 2 - .113), y + (upper ? -1 : 1) * (h / 2 - .13),
      z + .05, .031, .031, .031, brass);
  }
  b(0, .055, -1.733, 5.99, .11, .42, 0x506457);
  b(0, .475, -1.712, 5.99, .765, .46, shadow);
  for (let i = 0; i < 10; i++)
    door(-2.70 + .6 * i, .471, .6, .735, -1.466, false, i % 2 ? -1 : 1);
  b(0, .856, -1.659, 5.99, .039, .575, walnut);
  b(0, .891, -1.65, 5.99, .046, .6, oak);
  for (const left of [-3, .452]) {
    b(left + .774, 2.076, -1.794, 1.548, .966, .312, shadow);
    for (let i = 0; i < 2; i++)
      door(left + .387 + i * .774, 2.076, .774, .936, -1.62, true, i ? -1 : 1);
    b(left + .774, 2.577, -1.754, 1.56, .061, .389, trim);
    b(left + .774, 1.588, -1.766, 1.55, .044, .361, oak);
    b(left + .774, 1.56, -1.719, 1.455, .018, .043, 0xffdd8d);
  }

  // Enamel sink, arched tap and lever.
  b(-.5, .922, -1.643, .89, .024, .486, enamel);
  b(-.5, .937, -1.63, .784, .01, .382, 0x799194);
  b(-.5, .944, -1.63, .737, .006, .339, 0xacc9c1);
  const steel = 0xa9b9be;
  r(-.5, .922, -1.819, -.5, 1.109, -1.819, .032, steel);
  r(-.5, .949, -1.819, -.5, .995, -1.819, .046, 0x657476);
  r(-.5, .988, -1.819, -.37, 1.039, -1.819, .016, steel);
  for (let i = 0; i < 7; i++) {
    const a = i * Math.PI / 7, u = (i + 1) * Math.PI / 7;
    r(-.50, 1.109 + .119 * Math.sin(a), -1.70 - .119 * Math.cos(a),
      -.50, 1.109 + .119 * Math.sin(u), -1.70 - .119 * Math.cos(u), .022, steel);
  }
  r(-.5, 1.11, -1.581, -.5, 1.064, -1.581, .026, 0x788e94, .032);

  function herb(x, y, z, color) {
    r(x, y, z, x, y + .141, z, .077, color, .101);
    r(x, y + .121, z, x, y + .151, z, .11, color);
    e(x, y + .153, z, .092, .009, .09, walnut);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4, dx = .082 * Math.cos(a), dz = .082 * Math.sin(a);
      e(x + dx, y + .222 + .048 * Math.sin(i), z + dz, .049, .105, .042,
        [leaf, 0x699348, lime][i % 3], dz * 12, 0, -dx * 12);
    }
  }
  herb(-1.16, 1.10, -1.807, clay);
  herb(.146, 1.10, -1.807, teal);

  // Open shelves with stacked bowls, jars of spices and a little trailing vine.
  for (const y of [1.59, 2.087, 2.58]) b(2.50, y, -1.791, 1, .045, .313, oak);
  for (let i = 0; i < 3; i++) {
    const x = 2.18 + i * .305, y = 1.613, h = [.31, .235, .279][i];
    r(x, y, -1.775, x, y + h, -1.775, .105, [enamel, clay, teal][i]);
    r(x, y + h, -1.775, x, y + h + .032, -1.775, .113, walnut);
    e(x, y + h + .034, -1.775, .028, .025, .028, brass);
    b(x, y + h * .53, -1.669, .104, .058, .01, 0xf3d9a5);
  }
  for (let i = 0; i < 4; i++) {
    const y = 2.11 + .055 * i;
    r(2.291, y, -1.784, 2.291, y + .10, -1.784, .093, i % 2 ? teal : enamel, .176);
    r(2.291, y + .099, -1.784, 2.291, y + .113, -1.784, .178, brass);
  }
  herb(2.771, 2.11, -1.8, 0xdda852);
  for (let i = 0; i < 8; i++)
    e(2.71 + (i % 2) * .074, 2.253 - i * .046, -1.607, .043, .072, .032,
      i % 2 ? leaf : lime, .16, 0, (i % 2 ? 1 : -1) * .68);

  // The stacked Turkish teapot and two tulip glasses.
  for (let i = 0; i < 2; i++) {
    const y = 1.05 + i * .227, q = i ? .74 : 1, x = -2.17, z = -1.644;
    e(x, y, z, .179 * q, .148 * q, .158 * q, clay);
    r(x, y + .084 * q, z, x, y + .135 * q, z, .135 * q, brass, .124 * q);
    r(x - .117 * q, y - .044 * q, z, x - .292 * q, y + .129 * q, z, .058 * q, clay, .025 * q);
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI / 5, u = (j + 1) * Math.PI / 5;
      r(x + (.147 + .102 * Math.sin(a)) * q, y + .091 * Math.cos(a) * q, z,
        x + (.147 + .102 * Math.sin(u)) * q, y + .091 * Math.cos(u) * q, z, .019 * q, walnut);
    }
  }
  e(-2.17, 1.378, -1.644, .1, .034, .1, clay);
  e(-2.17, 1.417, -1.644, .032, .034, .032, brass);
  for (const x of [-1.673, -1.492]) {
    e(x, .921, -1.597, .089, .014, .089, enamel);
    e(x, .977, -1.597, .051, .059, .051, 0xa24225);
    r(x, 1.00, -1.597, x, 1.083, -1.597, .034, 0xb75328, .049);
    r(x, 1.083, -1.597, x, 1.094, -1.597, .05, brass);
  }

  // Lemons, cutting boards and a painted crock of wooden utensils.
  r(.95, .915, -1.634, .95, 1.057, -1.634, .148, teal, .257);
  r(.95, 1.048, -1.634, .95, 1.065, -1.634, .26, enamel);
  for (let i = 0; i < 6; i++)
    e(.95 + Math.sin(i * 2.4) * .129, 1.088 + .065 * (i % 2), -1.633 + .114 * Math.cos(i * 2.4),
      .08, .068, .067, i % 2 ? 0xffc035 : 0xffdf5d, 0, i, .45);
  for (const s of sides) {
    const x = 1.968 + s * .128, z = -1.89 + .034 * s;
    b(x, 1.10, z, .342, .391, .039, s > 0 ? oak : walnut, 0, 0, .071 * s);
    b(x - .017 * s, 1.344, z, .083, .147, .038, s > 0 ? oak : walnut);
    e(x - .017 * s, 1.372, z + .019, .016, .016, .004, walnut);
  }
  r(2.343, .915, -1.578, 2.343, 1.132, -1.578, .106, enamel, .116);
  r(2.343, 1.105, -1.578, 2.343, 1.128, -1.578, .119, teal);
  for (let i = -1; i <= 1; i++) {
    const x = 2.345 + i * .14, z = -1.579 + i * .032, y = 1.429 - .076 * Math.abs(i);
    r(2.345, 1.057, -1.58, x, y, z, .015, walnut);
    e(x, y, z, .043, .076, .018, oak, 0, i * .42, -.44 * i);
  }

  // Round wall clock and an orange branch print on the right wall.
  r(2.995, 2.003, -.897, 2.914, 2.003, -.897, .317, teal);
  r(2.913, 2.003, -.897, 2.898, 2.003, -.897, .279, enamel);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    e(2.894, 2.003 + .241 * Math.cos(a), -.897 + .241 * Math.sin(a),
      .008, .013, .013, walnut);
  }
  r(2.888, 2.003, -.897, 2.888, 1.88, -.86, .014, walnut);
  r(2.886, 2.003, -.897, 2.886, 2.159, -.996, .009, walnut);
  e(2.871, 2.003, -.897, .016, .025, .025, brass);
  b(2.965, 1.687, .229, .068, 1.007, .805, walnut);
  b(2.925, 1.687, .229, .019, .938, .744, enamel);
  b(2.911, 1.687, .229, .012, .801, .606, 0xf2d8b0);
  r(2.898, 1.331, .414, 2.898, 2.021, .117, .012, leaf);
  for (let i = 0; i < 4; i++) {
    const y = 1.48 + i * .15, z = .336 - i * .062, s = i % 2 ? -1 : 1;
    e(2.889, y + .037, z + .08 * s, .009, .046, .116, i % 2 ? leaf : lime, -.61 * s);
    e(2.879, y - .018, z - .087 * s, .012, .096, .096, i % 2 ? 0xe77631 : 0xf69a37);
  }
}

// Fixed at each station even as Eylem walks to the next one. All three
// work surfaces are 90 cm off the floor and 51 cm in front of her feet.
function drawCookware(g, task, t) {
  const { sin, cos, PI } = Math;
  const disc = (x, y, r, h, color, top = r) =>
    g.rod(x, y, 0.51, x, y + h, 0.51, r, color, top);
  if (task === "chop") {
    g.box(0, 0.915, 0.51, 0.51, 0.03, 0.29, 0xc77d41);
    g.box(0, 0.927, 0.51, 0.505, 0.008, 0.285, 0xe9ad64);
    for (const x of [-0.218, 0.218]) g.box(x, 0.932, 0.51, 0.009, 0.003, 0.285, 0xac6443);
    g.rod(-0.158, 0.968, 0.51, 0.008, 0.958, 0.51, 0.039, 0xff711d, 0.026);
    for (let i = -1; i <= 1; i++)
      g.ell(-0.188, 0.958, 0.51 + 0.024 * i, 0.038, 0.012, 0.013, 0x4d8b3d, 0, i * 0.42);
    for (let i = 0; i < 6; i++) {
      const x = 0.051 + 0.022 * i, z = 0.51 + 0.046 * sin(3.8 * i);
      g.rod(x, 0.933, z, x, 0.955, z, 0.028, 0xff7426);
      g.rod(x, 0.955, z, x, 0.957, z, 0.017, 0xffaf3c);
    }
    for (const x of [0.147, 0.2]) {
      g.ell(x, 0.96, 0.614, 0.032, 0.029, 0.032, 0xf44326);
      g.ell(x, 0.989, 0.614, 0.018, 0.005, 0.009, 0x448d38);
    }
  } else if (task === "plate") {
    for (const x of [-0.145, 0.145]) {
      disc(x, 0.9, 0.083, 0.027, 0xfff2d6, 0.133);
      disc(x, 0.927, 0.135, 0.007, 0x21888b);
      disc(x, 0.934, 0.121, 0.002, 0xfff2d6);
      g.ell(x - 0.042, 0.942, 0.502, 0.059, 0.039, 0.075, 0xffdf9e);
      for (let i = -1; i <= 1; i++) {
        g.ell(x + 0.03, 0.966, 0.51 + i * 0.028, 0.057, 0.019, 0.022, 0xc26024, 0, 0.42);
        g.ell(x + 0.03, 0.973, 0.51 + i * 0.028, 0.052, 0.015, 0.019, 0xffb962, 0, 0.42);
        g.ell(x + 0.033 * i, 0.985, 0.525, 0.014, 0.006, 0.009, 0x508a38, 0, i);
      }
    }
  } else if (task === "stir" || task === "season" || task === "taste") {
    const steel = 0xe1d6bd;
    disc(0, 0.9, 0.128, 0.015, 0x503747);
    disc(0, 0.915, 0.13, 0.111, 0xe24d36, 0.154);
    disc(0, 1.026, 0.157, 0.014, steel);
    disc(0, 1.04, 0.145, 0.003, 0xf9992b);
    g.rod(-0.118, 1.01, 0.47, -0.306, 1.038, 0.39, 0.022, 0x372735, 0.028);
    g.rod(0.13, 1.01, 0.51, 0.203, 1.024, 0.51, 0.018, 0x372735);
    for (let i = 0; i < 8; i++) {
      const a = PI * i / 4 - 0.38 * t;
      g.ell(0.095 * sin(a), 1.043, 0.51 + 0.095 * cos(a), 0.02, 0.008, 0.014,
        i % 2 ? 0x73a340 : 0xffdf9a, 0, a);
    }
    // Short curls of steam, staggered so a new one forms as the last lifts.
    for (let i = -1; i <= 1; i++) {
      const u = (t * 0.65 + 1 + i / 3) % 1, r = 0.006 * sin(PI * u);
      if (r < 0.0005) continue;
      const puff = j => [0.066 * i + 0.013 * sin(4 * t + j + i), 1.05 + u * 0.18 + j * 0.018, 0.59];
      for (let j = 0; j < 5; j++) g.rod(...puff(j), ...puff(j + 1), r, 0xffedcc, r * 0.84);
    }
  }
}

// X and Z are in metres, with the chair facing the long edge of the island.
const stations = {
  fridge: [-1.575,.047,-2.31], prep: [.035,-.20,0], stove: [.82,-.20,0], serve: [-.68,-.20,0],
  pass: [-.94,1.57,.65], treat: [0,2.13,0],
};
const tasks = {fridge:"fridge",turn:"fridge",can:"can",pass:"walk",chop:"chop",
  look:"season",stir:"stir",taste:"taste",plate:"plate",refusal:"plate",treat:"walk"};

function drawIsland(brush, t) {
  const g = brush([0,0,0]);
  const oak = 0xb96d38, brass = 0xeab763, cream = 0xffefd7, trim = 0x42665d, jade = 0x599383;
  g.box(.08,.07,.35,2.02,.14,.62,0x304941);
  g.box(.08,.49,.35,2.12,.74,.69,trim);
  for (let i=0;i<4;i++) {
    const x = -.706 + i*.524;
    g.box(x,.493,.702,.511,.728,.04,jade);
    g.box(x,.467,.723,.416,.57,.01,0x477466);
    g.box(x,.462,.732,.402,.555,.012,0x548779);
    const knob = x + (i%2 ? -.16 : .16);
    g.rod(knob,.787,.72,knob,.787,.763,.017,oak);
    g.ell(knob,.787,.769,.023,.023,.014,brass);
  }
  g.box(.08,.85,.35,2.23,.06,.78,oak);
  g.box(.08,.889,.35,2.24,.022,.794,0xffd495);
  g.box(.82,.899,.31,.65,.014,.56,0x302d35);
  for (const x of [.82,1.06]) {
    const r = x>.9 ? .059 : .167;
    g.rod(x,.904,.31,x,.908,.31,r,0xb0a69d);
    g.rod(x,.908,.31,x,.909,.31,r-.006,0x413744);
  }
  for (const x of [1.05,1.11]) g.rod(x,.905,.54,x,.926,.54,.022,0x9b9394);
  for (const [place,task] of [["serve","plate"],["prep","chop"],["stove","stir"]]) {
    const [x,z] = stations[place];
    drawCookware(brush([x,0,z]),task,t);
  }
  // A striped tea towel and a deep bowl of tomatoes on the near corner.
  g.rod(-.7,.79,.798,-.14,.79,.798,.016,brass);
  for (const x of [-.7,-.14]) g.rod(x,.79,.72,x,.79,.798,.017,brass);
  for(let i=0;i<11;i++) {
    const x=-.61+.035*i, h=.326+.012*cos(1.5*i);
    g.box(x,.817-h/2,.812+.006*sin(i*1.5),.036,h,.017,i===1||i===9?0xd95236:cream);
  }
  g.rod(.356,.901,.506,.356,.982,.506,.087,0xc8622f,.133);
  g.rod(.356,.98,.506,.356,.999,.506,.138,0xf9d889);
  for (let i=0;i<5;i++) {
    const x=.356+.067*sin(2*i), y=i===4?1.069:1.014, z=.506+.061*cos(2*i);
    g.ell(x,y,z,.052,.046,.051,i%2?0xe83822:0xff682d);
    g.ell(x,y+.044,z,.026,.009,.015,0x537c28,0,2*i);
  }
}

function fridge(brush,angle) {
  const steel=0xbfc9c7, ink=0x47595e;
  const g=brush([-2.29,0,-.59],PI/2);
  g.box(0,.995,-.342,1,1.99,.68,steel);
  g.box(0,1.306,-.004,.94,1.25,.02,0x7ba6a9);
  g.box(0,1.306,.012,.866,1.185,.02,0xd9f6ee);
  for(const y of [.716,1.03,1.406,1.72]){
    g.box(0,y,.046,.874,.032,.12,0x89b7bd);
    for(let i=0;i<5;i++){
      if (y===1.03 && i>1) continue;
      const x=-.343+.16*i, h=.12+.07*(i%2);
      g.rod(x,y+.02,.054,x,y+h,.054,.061,[0x63a570,0xfbe3b1,0xd65729,0xf6a740,0x528877][i]);
      g.rod(x,y+h,.054,x,y+h+.022,.054,.063,0xfcf4ef);
    }
  }
  g.ell(.205,1.06,.069,.206,.021,.095,0xfdf7d8);
  g.ell(.205,1.142,.072,.154,.097,.075,0xe48939);
  for(const side of [-1,1]){
    g.ell(.205+side*.052,1.107,.113,.054,.048,.044,0xffab52);
    g.rod(.205+side*.077,1.111,.115,.205+side*.128,1.192,.118,.012,0xffefce);
    g.ell(.205+side*.128,1.192,.118,.023,.017,.019,0xffefce);
  }
  g.box(0,.343,.07,.995,.623,.15,steel);
  g.box(0,.588,.166,.764,.029,.049,ink);
  const d=brush([-2.17,0,-1.09],PI/2+angle);
  d.box(-.5,1.33,.046,1,1.314,.089,0xd7dfdd);
  d.box(-.5,.68,.082,1,.02,.022,ink);
  d.box(-.12,1.23,.146,.047,.951,.049,ink);
  // A souvenir photo held up with a little red magnet.
  d.box(-.52,1.39,.106,.383,.416,.014,0xfffaf0,0,0,-.104);
  d.box(-.52,1.41,.117,.334,.301,.014,0x82cce3,0,0,-.104);
  d.ell(-.46,1.47,.129,.042,.044,.007,0xffef8e);
  d.box(-.52,1.317,.13,.33,.10,.012,0x7ab773,0,0,-.104);
  for(const i of [-1,1]) {
    const x=-.52+.07*i, c=i===1?0xff9630:0x715142;
    d.ell(x,1.357,.143,.064,.053,.011,c);
    for(const side of [-1,1])d.rod(x+.04*side,1.38,.144,x+.05*side,1.43,.144,.026,c,.002);
    for(const side of [-1,1])d.ell(x+.025*side,1.363,.155,.006,.01,.004,ink);
  }
  for (const [x,y,c] of [[-.61,1.58,0xcb342a],[-.34,1.09,0x378a7e],[-.77,1.75,0xf6ae37]])
    d.rod(x,y,.096,x,y,.153,.046,c);
}

// Route around the left end of the island on the way to the chair.
function route(from,to){
  const points=[stations[from]];
  let front=stations[from][1] > 1;
  if(front !== (stations[to][1] > 1)){
    const around=[[-1.46,-.28],[-1.46,1.06]];
    points.push(...(front ? around.reverse() : around));
  }
  points.push(stations[to]);
  let length=0;
  const path=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1], b=points[i], dx=b[0]-a[0], dz=b[1]-a[1], d=hypot(dx,dz);
    if(d<.01)continue;
    path.push({a,b,start:length,end:length+d,angle:atan2(dx,dz)});
    length+=d;
  }
  const duration=length ? .42+length/1.64 : .3;
  return {duration, pose(time){
    if(!path.length)return stations[to];
    const at=smooth(time/duration)*length;
    const i=path.findIndex(part=>part.end>=at);
    const {a,b,start,end,angle}=path[i];
    const f=(at-start)/(end-start);
    let yaw=turn(i ? path[i-1].angle : stations[from][2],angle,smooth((at-start)/.20));
    if(i===path.length-1)yaw=turn(yaw,stations[to][2],smooth((at-length+.29)/.29));
    return [mix(a[0],b[0],f),mix(a[1],b[1],f),yaw,at];
  }};
}

const sounds = {
  meow:["Mrrroooooow!","Epsilon",.82], scream:["MRAAAAAAOW!","Epsilon",1.15],
  howl:["Awooooooo!","Epsilon",.68], complain:["Mew! Meow! MEOW!","Epsilon",1.06],
  chirp:["Mrrrp?","Epsilon",1.59], purr:["Prrrrrr…","purr"], wash:["Slurp.","lick"],
  scratchChair:["Rrrrip!","dig"], scratchBag:["Crinkle crinkle…","paper"],
  beg:["Pleeeease?","Epsilon",1.04], reach:["Up! Up!","rub"], blink:["",""],
  sniff:["Sniff sniff…","rub"], watch:["",""], ears:["",""], sit:["","pawWood"],
  swat:["Clink!","clatter"], flop:["Flump!","bed"], bite:["CHOMP","pounce"],
  dance:["Tip tap tip tap","pawWood"], jump:["Hop!","pounce"], gape:["…!",""],
  sigh:["Hhhh…","rub",.7], vomit:["Hurk…","plop",.72], poop:["Oops.","plop",.81],
  lick:["Mlem.","lick"],
};

function open({render, house, drawHuman, audio, muted, icon, onWin, onMute, onReturn}) {
  const host=document.createElement("div");
  host.id="fussGame";
  const root=host.attachShadow({mode:"open"});
  root.innerHTML=layout(icon);
  const find=selector=>root.querySelector(selector);
  const panel=find("article"), lens=find("#lens"), canvas=find("canvas"), ctx=canvas.getContext("2d");
  const meter=find("#meter"), caption=find("#caption"), pauseButton=find("#hold");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stops=[];
  const music=audio.arcadeMusic?.("supper");
  function cue(name,speed=1){
    if(!name || muted || paused)return;
    const stop=audio.arcadeVoice(name,speed);
    if(stop)stops.push(stop);
  }
  function silence(){while(stops.length)stops.pop()();}
  function soundIcon(){
    find("#audio").innerHTML=icon(muted ? "mute" : "sound");
    find("#audio").setAttribute("aria-label",muted ? "Turn sound on" : "Mute sound");
  }
  find("#audio").onclick=()=>{
    muted=!muted;
    if(muted){silence();music?.update(false);}
    onMute(muted);
    soundIcon();
    if(!muted){audio.start(); cue("click");}
  };
  const back='<button class="plain" id="leave">Back to house</button>';
  let stage="intro", paused=false, closed=false, elapsed=0, t=0, love=0;
  let rounds=[], index=0, situation, choices, choice, response, station="stove", path;
  let door=0, lastSpoken="", lastStep=-1, focus=0, face=0, width, height, ratio;
  const question=()=>'<small>Choice '+(index+1)+' of 4</small>';
  const action=()=>stage==="act" ? choice.action : stage==="eat" ? "eat" : "";
  function setStage(next){
    elapsed=0;
    stage=next;
    display();
  }
  function display(){
    let html;
    caption.hidden=true;
    pauseButton.innerHTML=icon(paused?"play":"pause");
    pauseButton.setAttribute("aria-label",paused?"Resume":"Pause");
    meter.setAttribute("aria-label","Eylem’s affection, "+love+" out of 4 hearts");
    meter.querySelectorAll("svg").forEach((heart,i)=>{
      const fresh=!heart.classList.contains("loved") && i<love;
      heart.classList.toggle("loved",i<love);
      heart.classList.toggle("pop",fresh);
    });
    if(paused){
      html='<small>'+icon("pause")+' Dinner paused</small><h2>Hold that thought…</h2>'+
        '<div class="row"><button class="main" id="resume">Resume</button>'+back+'</div>';
    }else if(stage==="intro"){
      html='<small>'+icon("meow")+' Make a Fuss</small><h1>I Have <em>Never</em> Been Fed</h1>'+
        '<p>You’re Epsilon. Eylem’s cooking chicken. Win her over four times for a bite. She loves a little drama.</p>'+
        '<div class="row"><button class="main" id="start">Start begging</button>'+back+'</div>';
    }else if((stage==="move" && station==="treat") || stage==="offer" || stage==="eat"){
      html='<small>'+icon("heart")+' Eylem</small><h2 class="quote">“Tamam, tamam. Just one little piece, aşkım.”</h2>';
    }else if(stage==="move" || stage==="ask"){
      html=question()+'<h2>'+situation.prompt+'</h2>';
      if(stage==="ask")html+='<div class="answers">'+choices.map((c,i)=>
        '<button id="pick'+i+'"><b>'+(i+1)+'</b>'+c.text+'</button>').join("")+'</div>';
    }else if(stage==="act"){
      html='<small>'+icon("meow")+' Epsilon</small><h2>'+choice.text+'</h2>';
      caption.textContent=sounds[choice.action][0];
      caption.hidden=!caption.textContent;
    }else if(stage==="reply"){
      const comment = choice.mood>0 ? "You got her attention!" : choice.mood<0 ?
        "That’s a bit much, Epsilon." : "She goes back to cooking.";
      const next = index<3 ? "Next" : love===4 ? "Claim your bite" : "See how you did";
      html='<small>'+icon(choice.mood>0?"heart":"eye")+' Eylem</small>'+
        (response?'<h2 class="quote">“'+response+'”</h2><p>'+comment+'</p>':'<h2>Eylem keeps cooking.</h2>')+
        '<button class="main" id="next">'+next+'</button>';
    }else if(stage==="lost"){
      html='<small>'+love+' of 4 hearts</small><h2>Still tragically unfed.</h2>'+
        '<p>Try a bigger fuss. Eylem loves the theatrics. Spare the furniture.</p>'+
        '<div class="row"><button class="main" id="again">Try again</button>'+back+'</div>';
    }else if(stage==="won"){
      html='<small>'+icon("check")+' Make a Fuss</small><h1>Fine dining.</h1>'+
        '<p>Four hearts and a bite of chicken. You have now been fed. Allegedly.</p>'+
        '<button class="main" id="leave">Back to house</button>';
    }
    panel.innerHTML=html;
    panel.parentNode.scrollTop=0;
    const buttons={start:begin,again:begin,resume:resume,leave:leave,next:advance};
    for(const button of panel.querySelectorAll("button")){
      button.onclick=buttons[button.id] || (()=>pick(Number(button.id.slice(-1))));
    }
  }
  function begin(){
    silence();
    audio.start();
    cue("click");
    love=0;
    index=0;
    // Sample without replacement, then let the meal progress from prep to plating.
    rounds=shuffle(situations).slice(0,4).sort((a,b)=>situations.indexOf(a)-situations.indexOf(b));
    nextQuestion();
  }
  function moveTo(to){
    path=route(station,to);
    station=to;
    lastStep=-1;
    setStage("move");
  }
  function nextQuestion(){
    situation=rounds[index];
    choices=shuffle(situation.choices);
    moveTo(situation.id==="pass" ? "pass" : situation.station);
  }
  function pick(i){
    if(stage!=="ask" || paused)return;
    choice=choices[i];
    const lines=choice.lines.filter(line=>line!==lastSpoken);
    response=lines[Math.floor(Math.random()*lines.length)] || choice.lines[0] || "";
    lastSpoken=response;
    const [,sound,speed]=sounds[choice.action];
    cue(sound,speed);
    setStage("act");
  }
  function advance(){
    if(index<3){index++; nextQuestion();}
    else if(love===4)moveTo("treat");
    else setStage("lost");
  }
  function pause(){
    if(paused || closed)return;
    paused=true;
    music?.update(false);
    silence();
    display();
  }
  function resume(){
    paused=false;
    audio.start();
    display();
  }
  function keyboard(e){
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(!["escape","p","1","2","3","enter"," "].includes(key))return;
    if((key==="enter"||key===" ") && root.activeElement?.tagName==="BUTTON")return;
    e.preventDefault();
    if(e.repeat)return;
    if(key==="escape"||key==="p")paused ? resume() : pause();
    else if(key==="enter"||key===" ")find(".main")?.click();
    else if(!paused && stage==="ask")pick(Number(key)-1);
  }
  function leave(){
    if(closed)return;
    closed=true;
    music?.close();
    silence();
    window.removeEventListener("keydown",keyboard);
    document.body.classList.remove("fussing");
    document.body.style.removeProperty("--kitchen-width");
    document.body.style.removeProperty("--kitchen-height");
    host.remove();
    onReturn();
  }
  function tick(dt){
    t+=dt;
    const was=elapsed;
    elapsed+=dt;
    const crossed=time=>was<time && elapsed>=time;
    if(stage==="move"){
      const step=Math.floor(path.pose(elapsed)[3]*1.9);
      if(step>lastStep && step>0)cue("pawWood",.86);
      lastStep=step;
      if(elapsed>=path.duration){
        if(station==="treat")setStage("offer");
        else {
          if(situation.id==="can")cue("openTin");
          if(situation.id==="plate")cue("clatter",.87);
          setStage("ask");
        }
      }
    }else if(stage==="act"){
      const move=choice.action;
      if(move==="complain" && (crossed(.5)||crossed(.99)))cue("Epsilon",1.24-.33*elapsed);
      if(move==="dance" && (crossed(.36)||crossed(.69)||crossed(.97)))cue("pawWood",1.2);
      if(elapsed>=1.55){
        if(choice.mood>0){
          love++;
          if(love===4)onWin();
          else cue("chime",.90+.09*love);
        }
        setStage("reply");
      }
    }else if(stage==="offer" && elapsed>=1.42){
      setStage("eat");
      cue("purr");
    }else if(stage==="eat"){
      if(crossed(.96)||crossed(1.5)||crossed(2.04))cue("lick");
      if(elapsed>=3)setStage("won");
    }
  }

  function drawScene(dt){
    const pose=stage==="move" ? path.pose(elapsed) : stations[station];
    const [x,z,heading,stride=0]=pose;
    const moving=stage==="move" && path.duration>.31;
    const id=stage==="intro" ? "stir" : station==="treat" ? "treat" : situation.id;
    const task=moving?"walk":tasks[id];
    const reacting=stage==="reply" && !!response;
    const attention=reacting ? smooth(elapsed/.42) : 0;
    const treat=station==="treat" && !moving;
    const pleased=treat || (reacting && choice.mood===1);
    const offer=stage==="offer"?smooth(elapsed/.93):stage==="eat"?1-smooth(elapsed/.62):0;
    const look=reacting || treat || id==="look" || id==="refusal";
    const gaze=look && !moving ? 1:0;
    face=mix(face,gaze,1-Math.exp(-dt*10));
    focus=mix(focus,reacting || treat ? 1:0,1-Math.exp(-dt*4.2));
    door=mix(door,task==="fridge" && !reacting ? 1.53 : 0,1-Math.exp(-dt*5));
    const move=action();
    const progress=clamp(elapsed/(stage==="eat"?3:1.55));
    const arc=sin(PI*progress)**2, nod=sin(6*PI*progress)*arc;
    let eye=1.266+.005*sin(t*2.1), eyeX=0, pan=0, tilt=0;
    if(!reduced){
      if(["beg","sit","reach"].includes(move))eye+=arc*(move==="sit" ? .12 : .28);
      if(move==="jump")eye+=.58*arc;
      if(move==="flop"){eye-=.23*arc;tilt-=.28*arc;}
      if(move==="sigh"||move==="vomit"||move==="poop")tilt+=.135*arc;
      if(move==="dance"||move==="scratchChair"||move==="scratchBag"){eyeX=.064*nod;eye+=.053*abs(nod);}
      if(move==="eat"){tilt+=.17*arc;eye+=.037*nod;}
      if(move==="sniff"||move==="complain"||move==="wash")tilt+=.04*nod;
      if(move==="ears")pan=.057*nod;
      if(["howl","meow","scream","gape","chirp"].includes(move))tilt-=.073*arc;
    }
    const dist=hypot(x-eyeX,3.42-z);
    const aim=atan2(eyeX-x,3.42-z);
    const aimY=1.205+.08*focus;
    const camera={
      perspective:true,x:eyeX,y:eye,z:3.42,angle:aim+pan,pitch:atan2(eye-aimY,dist)+tilt,
      span:max(1.94-.29*focus,1.27*height/width)/dist,
    };
    const yaw=turn(heading,aim,task==="fridge" ? face*.89 : 0);
    const brian=reacting && /Brian/i.test(response) ? attention*(1-smooth((elapsed-1.35)/.45)) : 0;
    const kitchen={
      task,look:face,brian,offer,bite:stage==="eat"?1-smooth(elapsed/.35):1,
      yaw:moving ? 0 : aim-yaw,pitch:atan2(1.58-eye,dist-.2),
      smile:pleased ? face : love*.075, laugh:pleased?attention*(1-smooth((elapsed-.7)/1.15)):0,
      talk:reacting || stage==="offer" ? 1-smooth((elapsed-1.1)/.45) : 0,
      stern:reacting && choice.mood<0 ? attention:0,
    };
    render(camera,house,brush=>{
      drawBackdrop(brush,t);
      fridge(brush,door);
      drawIsland(brush,t);
      const g=brush([x,0,z],yaw);
      g.ell(0,.008,0,.26,.008,.17,0x976141);
      drawHuman(g,{name:"Supervisor",indoor:true,kitchen,t,action:"cook",
        speed:moving ? 1.42*sin(PI*elapsed/path.duration):0,stride:stride*5.9});
    });
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    drawPaws(ctx,0,0,width,height,t,move,progress);
    if(move==="blink"){
      ctx.fillStyle="#392435";
      const lid=height*.52*min(1,arc*1.4);
      ctx.fillRect(0,0,width,lid);
      ctx.fillRect(0,height-lid,width,lid);
    }
    if((reacting && choice.mood>0) || stage==="eat"){
      // Affection travels from Eylem to her meter.
      for(let i=0;i<5;i++){
        const f=clamp((elapsed-.08*i)/1.10);
        if(!f || f===1)continue;
        const u=smooth(f), r=min(width,height)*.045*sin(PI*f);
        ctx.save();
        ctx.translate(mix(width*(.63+.03*i),125,u)+22*sin(f*PI*3+i),mix(height*.43,37,u)-.14*height*sin(PI*f));
        ctx.scale(r,r);
        ctx.rotate(.37*sin(i+f*6));
        ctx.fillStyle=i%2?"#f76e4b":"#da342a";
        ctx.strokeStyle="#fff3c9";
        ctx.lineWidth=.16;
        ctx.beginPath();
        ctx.moveTo(0,.92);
        ctx.bezierCurveTo(-2,-.46,-.55,-1.35,0,-.48);
        ctx.bezierCurveTo(.55,-1.35,2,-.46,0,.92);
        ctx.stroke();ctx.fill();ctx.restore();
      }
    }
  }
  function frame(dt){
    if(closed)return;
    const w=lens.clientWidth,h=lens.clientHeight,dpr=min(2,devicePixelRatio||1);
    if(!w||!h)return;
    if(width!==w||height!==h||dpr!==ratio){
      width=w;height=h;ratio=dpr;
      document.body.style.setProperty("--kitchen-width",width+"px");
      document.body.style.setProperty("--kitchen-height",height+"px");
      canvas.width=Math.round(w*dpr);
      canvas.height=Math.round(h*dpr);
    }else if(paused)return;
    music?.update(!paused && !muted && !["intro","lost","won"].includes(stage), 1, stage==="act" ? .23 : .68);
    if(!paused)tick(dt);
    drawScene(paused?0:dt);
  }
  pauseButton.onclick=()=>paused?resume():pause();
  document.body.append(host);
  document.body.classList.add("fussing");
  window.addEventListener("keydown",keyboard);
  soundIcon();
  display();
  frame(0);
  return {frame,pause};
}
window.Dinner={open};
})();
