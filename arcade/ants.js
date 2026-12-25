/* Epsilon vs. the Ants — one kitchen race at home, best of three in Arcade.
   The shadow root keeps controls separate from the paused house. */
(() => {
  "use strict";
  const base = document.currentScript.src;
  const images = {};
  const loaded = Promise.all(
    ["run", "leap", "hero", "feast", "sulk"].map(
      (id) =>
        new Promise((resolve) => {
          const img = (images[id] = new Image());
          img.onload = () => resolve(true);
          img.onerror = () => resolve(false);
          img.src = new URL(id + ".webp", base);
        }),
    ),
  );
  const { PI, sin, cos, min, max, abs, round, floor } = Math,
    TAU = PI * 2;
  const clip = (v, l = 0, h = 1) => max(l, min(h, v));
  const smooth = (a, b, t) => {
    const u = clip((t - a) / (b - a));
    return u * u * (3 - 2 * u);
  };
  // Epsilon makes contact with the food on frames 8, 18, 28 and 38 at 16 fps.
  // The ant helpers take bites just before and after their leader.
  const catBites = [0.5, 1.125, 1.75, 2.375];
  const antBites = [0.63, 1.13, 1.63, 2.13, 2.63];
  const cream = "#fff9e6",
    ink = "#173f36",
    orange = "#c94921",
    plum = "#492f50";
  const courses = [
    [
      [570, "milk"],
      [1260, "orange"],
      [1910, "milk"],
      [2520, "toast"],
      [3180, "orange"],
    ],
    [
      [500, "orange"],
      [1040, "milk"],
      [1610, "toast"],
      [2280, "milk"],
      [2810, "orange"],
      [3390, "toast"],
    ],
    [
      [500, "toast"],
      [1170, "orange"],
      [1680, "milk"],
      [2200, "orange"],
      [2770, "toast"],
      [3440, "milk"],
      [4010, "toast"],
    ],
  ];
  // Each race introduces one more high fish. The ant pace is fixed per course.
  const pace = [
    { run: 332, ants: 1.025 },
    { run: 349, ants: 1.065 },
    { run: 364, ants: 1.075 },
  ];
  const soundIcon = '<path d="M3 9h4l5-4v14l-5-4H3Z"/>';
  const icon = (path) =>
    '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4" fill="none">' +
    path +
    "</svg>";
  const css = `
    *{box-sizing:border-box;touch-action:none;-webkit-tap-highlight-color:transparent}
    section{position:absolute;inset:0;overflow:hidden;background:#fce0ac;color:#173f36;
      font:800 16px/1.25 Round,system-ui,sans-serif;user-select:none;-webkit-user-select:none}
    canvas{display:block;width:100%;height:100%}
    nav{display:flex;gap:9px;align-items:center}
    header{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));z-index:2}
    button{display:inline-flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;
      font:inherit;color:inherit;padding:12px 22px;background:#fff8e4;box-shadow:0 4px #d3b984,0 6px 18px #50230027;
      border:0;min-height:46px;border-radius:48px}
    svg{width:1.1em;height:1.1em}
    header button{padding:0;width:45px;height:45px;min-height:0;font-size:21px}
    button:active{translate:0 3px;box-shadow:0 1px #79460033}
    button:focus-visible{outline:4px solid #169aa4;outline-offset:4px}
    button:hover{filter:brightness(1.05)}
    button[hidden], [hidden]{display:none!important}
    footer{position:absolute;bottom:0;left:0;width:100%;padding:0 12px max(12px,env(safe-area-inset-bottom));display:flex;
      align-items:center;flex-direction:column;justify-content:center;gap:clamp(7px,1.5vh,16px);height:24%;pointer-events:none}
    footer button{pointer-events:auto}
    p{margin:0;text-align:center;max-width:min(92vw,940px);font-size:clamp(16px,2.5vh,24px);text-shadow:0 1px #fff4cc}
    #go,.primary{font-size:clamp(21px,3.3vh,34px);padding:0 1.65em;height:clamp(52px,8vh,78px);gap:14px;
      color:#fff9e6;background:linear-gradient(#e7642b,#c8471d);box-shadow:0 6px #912e15,0 10px 20px #87381644;
      letter-spacing:.01em;border:2px solid #f48448}
    #go:active,.primary:active{box-shadow:0 2px #912e15}
    #back:where(:not(.primary)){background:#205140;color:#fff7df;box-shadow:0 5px #13352a;font-size:clamp(16px,2.5vh,24px)}
    .playing footer{height:13%;flex-direction:row;gap:3vw;background:#173f36;color:#fff7dd;padding:4px 14px max(7px,env(safe-area-inset-bottom));border-top:4px solid #563820}
    .playing #go{font-size:clamp(18px,2.6vh,26px);height:clamp(40px,7.5vh,66px);min-height:0}
    .playing p{text-shadow:none;text-align:left;font-size:clamp(15px,2.15vh,21px)}
    #status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    @media(max-aspect-ratio:4/5){
      footer{gap:14px;height:25%}p{font-size:clamp(15px,4.1vw,21px);max-width:28em}
      .playing footer{height:20%;flex-direction:column;gap:10px}.playing p{text-align:center;max-width:24em}
      .playing #go{width:55vw;height:clamp(44px,6.7vh,68px)}
      #go,#back{font-size:18px;padding:0 18px;min-height:46px;height:54px}
      header{top:max(9px,env(safe-area-inset-top));right:10px}header button{width:37px;height:37px;font-size:18px}
    }
    @media(max-height:540px) and (orientation:landscape){
      header{top:7px;right:max(8px,env(safe-area-inset-right))}header button{width:34px;height:34px;font-size:16px}
      footer{height:24%;padding-bottom:6px;gap:20px;flex-direction:row}
      footer p,.playing footer p{font-size:clamp(12px,2vw,16px);max-width:46vw;text-align:left}
      .playing footer{height:16%}
      #go,#back,.playing #go{font-size:16px;min-height:34px;height:40px;padding:0 15px}
    }`;
  let running = false;
  function open({ onReturn, onMute, muted = false, singleRace = false, returnLabel = "Back to house" } = {}) {
    if (running) throw Error("A kitchen race is already open");
    running = true;
    const goal = singleRace ? 1 : 2;
    const objective = singleRace ? "Beat the ants to the bowl!" : "Win two races for breakfast!";
    const host = document.createElement("div"),
      focus = document.activeElement;
    host.style.cssText = "position:fixed;inset:0;display:block;z-index:2147483647;overflow:hidden";
    const siblings = [...document.body.children].filter((el) => !el.inert);
    if (onReturn) for (const el of siblings) el.inert = true;
    const ui = host.attachShadow({ mode: "open" });
    ui.innerHTML =
      "<style>" +
      css +
      '</style><section aria-label="Epsilon vs. the Ants">' +
      '<header><nav><button id="replay" aria-label="Replay ending" title="Replay ending" hidden>' +
      icon('<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>') +
      '</button><button id="sound"></button><button id="pause" aria-label="Pause race" title="Pause (P)">' +
      icon('<path d="M9 6v12M15 6v12" stroke-width="4"/>') +
      "</button>" +
      '<button id="exit" aria-label="Exit to house" title="Exit to house">' +
      icon('<path d="m6 6 12 12M6 18 18 6"/>') +
      "</button></nav></header>" +
      '<canvas aria-label="Epsilon runs in the upper lane. The ants race below. ' + objective + '"></canvas>' +
      '<footer><p id="hint"></p><nav><button id="back" hidden>Back to house</button><button id="go">Loading…</button></nav></footer>' +
      '<span id="status" role="status"></span></section>';
    document.body.appendChild(host);
    const $ = (id) => ui.getElementById(id),
      section = ui.querySelector("section");
    const canvas = ui.querySelector("canvas");
    let c = canvas.getContext("2d", { alpha: false }),
      W,
      H,
      X,
      Y,
      portrait,
      short,
      narrow,
      ratio,
      D,
      top,
      baseY,
      antY,
      uiScale;
    const gradient = (y, h, ...cols) => {
      const g = c.createLinearGradient(0, y, 0, y + h);
      cols.forEach((cl, i) => g.addColorStop(i / (cols.length - 1), cl));
      return g;
    };
    const circle = (x, y, rx, ry, col, rot = 0) => {
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, TAU);
      c.fillStyle = col;
      c.fill();
    };
    const block = (x, y, w, h, col, r = 0) => {
      c.fillStyle = col;
      if (!r) {
        c.fillRect(x, y, w, h);
        return;
      }
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fill();
    };
    const poly = (pts, col) => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
    const line = (pts, col, width = 3) => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.strokeStyle = col;
      c.lineWidth = width;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.stroke();
    };
    function local(x, y, s, fn, angle = 0, flip = 1) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(s * flip, s);
      fn();
      c.restore();
    }
    function words(str, x, y, size, col = ink, border = 0, font = "Round", stroke = cream) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = (font === "Story" ? "900 " : "800 ") + size + "px " + font + ", sans-serif";
      if (border) {
        c.lineWidth = border;
        c.lineJoin = "round";
        c.strokeStyle = stroke;
        c.strokeText(str, x, y);
      }
      c.fillStyle = col;
      c.fillText(str, x, y);
    }
    const sparkle = (x, y, r, color = cream) =>
      poly(
        [
          [x, y - r],
          [x + r * 0.27, y - r * 0.25],
          [x + r * 0.8, y],
          [x + r * 0.27, y + r * 0.23],
          [x, y + r],
          [x - r * 0.25, y + r * 0.23],
          [x - r * 0.8, y],
          [x - r * 0.25, y - r * 0.25],
        ],
        color,
      );
    function shadow(x, y, w, h = 10) {
      circle(x, y, w, h, "#753f251c");
      circle(x, y, w * 0.8, h * 0.68, "#753f2529");
      circle(x, y, w * 0.55, h * 0.43, "#753f2538");
    }
    function ball(x, y, w, h, hi, mid, lo, angle = 0) {
      const g = c.createRadialGradient(x - w * 0.32, y - h * 0.46, 0, x, y, max(w, h));
      g.addColorStop(0, hi);
      g.addColorStop(0.58, mid);
      g.addColorStop(1, lo);
      circle(x, y, w, h, g, angle);
    }
    function ant(x, y, s, phase, leader = false, flip = 1, lost = false, bite = 0, dining = false) {
      local(
        x,
        y,
        s,
        () => {
          const bob = sin(phase * 2) * 1.4,
            headY = -32 + bob + (lost ? 7 : 0) + 3 * bite;
          const body = (x, y, w, h, r = 0) => ball(x, y, w, h, "#856078", "#452e4a", "#201c30", r);
          function legs(shift, color) {
            // The front pair are animated separately when carrying food.
            for (let j = -1; j <= (dining ? 0 : 1); j++) {
              const a = sin(phase + shift + j * 2.8),
                b = cos(phase + shift + j * 2.8);
              const foot = j * 23 + 8 * a - 5,
                ht = -2 - max(0, b) * 7;
              line(
                [
                  [-4, -17 + bob],
                  [j * 14 - 4 + a * 3, -14 + bob],
                  [foot, ht],
                  [foot + 4, ht],
                ],
                color,
                4,
              );
            }
          }
          legs(PI, "#36213b");
          body(-24, -25 - bob, 19, 15, -0.28);
          body(-4, -21 + bob, 12, 11);
          circle(-31, -32 - bob, 6, 2.7, "#c99baf75", -0.51);
          legs(0, "#281d31");
          for (let i of [-1, 1]) {
            const x = 20 + i * 16 + sin(phase + i) * 3;
            line(
              [
                [17 + i * 7, headY - 16],
                [20 + i * 10, headY - 27],
                [x, headY - 32],
              ],
              "#38223c",
              2.6,
            );
            body(x, headY - 32, 3.6, 3.6);
          }
          if (leader) {
            poly(
              [
                [-1, headY - 10],
                [-26, headY - 19 + bob],
                [-21, headY - 12],
                [-36, headY - 8 + bob],
                [-12, headY - 4],
                [-1, headY - 6],
              ],
              "#d53426",
            );
            poly(
              [
                [-1, headY - 10],
                [-22, headY - 17 + bob],
                [-21, headY - 13],
                [-2, headY - 7],
              ],
              "#ffbb42",
            );
          }
          body(17, headY, 21, 20);
          if (leader) {
            c.save();
            c.beginPath();
            c.ellipse(17, headY, 21, 20, 0, 0, TAU);
            c.clip();
            block(-6, headY - 15, 47, 9, gradient(headY - 15, 10, "#ff7952", "#e02a21", "#aa2c23"));
            block(-5, headY - 12, 46, 2, "#ffcb54");
            c.restore();
          }
          for (const [x, r] of [
            [15, 6.1],
            [31, 4.6],
          ]) {
            if (lost || bite > 0.54) {
              line(
                [
                  [x - 4, headY + 3],
                  [x, headY + 1],
                  [x + 4, headY + 3],
                ],
                cream,
                2,
              );
              continue;
            }
            circle(x, headY + 1, r, 7, cream);
            circle(x + 1.8, headY + 2, r * 0.58, 5, "#281d35");
            circle(x + 2, headY, 1.6, 1.6, "white");
          }
          if (bite > 0) {
            circle(25, headY + 11, 4.2, 1 + 4.3 * bite, "#231925");
            circle(25, headY + 11 + bite * 2.4, 3 * bite, 1.7 * bite, "#ff8d8e");
          } else
            line(
              [
                [21, headY + 11],
                [25, headY + (lost ? 10 : 12)],
                [29, headY + 10],
              ],
              "#f3ba9f",
              1.4,
            );
          circle(6, headY + 8, 3 + 1.5 * bite, 1.6 + bite, "#ed7c6a");
        },
        0,
        flip,
      );
    }
    function epsilon(x, y, height, mode, frame) {
      const hero = mode === "hero",
        img = images[mode],
        w = hero ? 496 : 320,
        h = hero ? 372 : 240;
      const scale = height / h;
      c.drawImage(
        img,
        (frame % 8) * w,
        floor(frame / 8) * h,
        w,
        h,
        x - (hero ? 261 : 189) * scale,
        y - (hero ? 359 : 203) * scale,
        w * scale,
        h * scale,
      );
    }
    function fish(x, y, s, rot = 0) {
      local(
        x,
        y,
        s,
        () => {
          for (const [n, col] of [
            [3, "#913618"],
            [1.3, "#ffd35e"],
            [0, "#ed8820"],
          ]) {
            poly(
              [
                [-8, 0],
                [-20 - n, -9 - n],
                [-20 - n, 9 + n],
              ],
              col,
            );
            circle(2, 0, 14 + n, 9 + n, col);
          }
          circle(2, -1, 12, 7, gradient(-8, 14, "#fff388", "#ffc937", "#ffa21d"));
          circle(9, -2, 2, 2, "#763716");
          circle(-3, -5, 4, 1.6, "#fff8b1", -0.3);
          line(
            [
              [2, -4],
              [0, 0],
              [2, 4],
            ],
            "#f29a21",
            1.6,
          );
        },
        rot,
      );
    }
    function bowl(x, y, s, serve) {
      local(x, y, s, () => {
        shadow(0, -3, 104, 15);
        block(-89, -19, 178, 17, "#952e24", 8);
        poly(
          [
            [-76, -56],
            [-88, -13],
            [88, -13],
            [76, -56],
          ],
          gradient(-56, 45, "#a3241e", "#ef5133", "#cd3825"),
        );
        circle(0, -13, 88, 10, "#d03926");
        circle(0, -57, 77, 20, "#ff9a66");
        circle(0, -58, 71, 16, "#852920");
        if (serve) return;
        for (let i = 0; i < 33; i++) {
          const a = i * 2.4,
            r = Math.sqrt(i / 33);
          const bx = cos(a) * 63 * r,
            by = -61 + sin(a) * 11 * r - (1 - r) * 25;
          ball(bx, by, 9, 7, "#ffba66", "#bc5e31", "#692f22", a);
        }
      });
      // The muzzle and the food both pass behind the near rim.
      if (serve) {
        c.save();
        c.beginPath();
        c.rect(x - 560, y - 400, 1000, 500);
        c.moveTo(x + 76 * s, y - 56 * s);
        c.ellipse(x, y - 56 * s, 76 * s, 17 * s, 0, 0, PI);
        c.lineTo(x - 89 * s, y - 8 * s);
        c.lineTo(x + 89 * s, y - 8 * s);
        c.closePath();
        c.clip("evenodd");
        serve();
        c.restore();
      }
      local(x, y, s, () => {
        c.beginPath();
        c.ellipse(0, -56, 76, 17, 0, 0, PI);
        c.lineWidth = 8;
        c.strokeStyle = "#fc7044";
        c.stroke();
        c.beginPath();
        c.ellipse(0, -56, 76, 17, 0, 0.55, 2.82);
        c.lineWidth = 2.5;
        c.strokeStyle = "#ffb06d";
        c.stroke();
        circle(2, -23, 15, 8, cream);
        poly(
          [
            [-9, -23],
            [-21, -31],
            [-21, -15],
          ],
          cream,
        );
        circle(9, -25, 1.7, 1.7, "#aa3620");
      });
    }
    // A repeating kitchen panorama, painted once. Table and window move at different speeds.
    let kitchen, table;
    function plant(x, y, s) {
      local(x, y, s, () => {
        for (let i = -3; i <= 3; i++) {
          const h = 62 + (3 - abs(i)) * 22,
            a = i * 0.33;
          const bx = sin(a) * h,
            by = -32 - cos(a) * h;
          line(
            [
              [0, -42],
              [bx, by],
            ],
            "#427654",
            4,
          );
          circle(bx, by, 16, 36, i % 2 ? "#4c8d51" : "#75a945", a);
          line(
            [
              [bx * 0.75, by * 0.75 - 8],
              [bx + sin(a) * 21, by - cos(a) * 21],
            ],
            "#356b4c",
            1.8,
          );
          if (i % 2 === 0) circle(bx * 0.75 + 20, by * 0.75 - 8, 11, 22, "#8fba50", 1);
        }
        poly(
          [
            [-46, -49],
            [-34, 0],
            [34, 0],
            [46, -49],
          ],
          gradient(-49, 49, "#ac4630", "#ef784d", "#c85232"),
        );
        block(-50, -58, 100, 16, "#f58b54", 5);
        block(-48, -56, 91, 3, "#ffb980", 2);
        line(
          [
            [-34, -40],
            [-26, -8],
          ],
          "#ffa16c",
          4,
        );
      });
    }
    function paintKitchen() {
      const old = c;
      function layer(w, h) {
        const el = document.createElement("canvas");
        el.width = 2 * w;
        el.height = 2 * h;
        c = el.getContext("2d");
        c.scale(2, 2);
        return el;
      }
      kitchen = layer(1380, 600);
      block(0, 0, 1380, 600, "#e3b890");
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 12; j++)
          block(i * 92 + 1, j * 55, 90, 53, gradient(j * 55, 55, "#f6d9b4", "#ffebc8"), 5);
      for (const x of [0, 1104]) {
        block(x, 0, 276, 275, "#ae6c4a");
        for (let j = 0; j < 2; j++) {
          const l = x + j * 138;
          block(l, 0, 137, 269, "#2c7469", 3);
          block(l + 4, -10, 128, 271, gradient(0, 270, "#65b3a0", "#539b86"), 5);
          block(l + 15, -25, 105, 266, "#8ec4a8", 6);
          block(l + 15, -30, 105, 265, "#387d6a", 6);
          block(l + 20, -32, 97, 263, gradient(0, 260, "#468e7e", "#66ad92"), 4);
          ball(l + (j ? 33 : 104), 210, 10, 10, "#fff0a5", "#d89251", "#854d2e");
        }
        block(x, 268, 276, 12, "#a66842");
        block(x, 268, 276, 4, "#e2a567");
        block(x + 6, 279, 269, 11, "#8b3b2335");
        line(
          [
            [x + 10, 313],
            [x + 267, 313],
          ],
          "#96624c",
          7,
        );
        for (let i = 0; i < 4; i++) {
          const l = x + 46 + 61 * i;
          line(
            [
              [l, 312],
              [l, 342],
            ],
            "#80604d",
            5,
          );
          const col = ["#b95036", "#fff6cc", "#339489", "#efac48"][i];
          c.beginPath();
          c.arc(l + 19, 350, 12, 0, TAU);
          c.strokeStyle = col;
          c.lineWidth = 6;
          c.stroke();
          block(l - 18, 332, 35, 41, col, 7);
          block(l - 14, 336, 4, 26, "#ffffff5e", 3);
        }
      }
      block(291, -16, 798, 426, "#cf8b56", 9);
      block(300, -26, 780, 430, "#fff0cc");
      block(321, 0, 738, 389, gradient(0, 395, "#65c8dd", "#afe6e2", "#fdf2bc"));
      for (let i = 0; i < 5; i++) {
        const x = 372 + i * 146,
          y = 88 + (i % 3) * 65;
        circle(x, y, 51, 14, "#fffce6b5");
        circle(x + 28, y - 7, 28, 19, "#fffce6");
        circle(x - 6, y - 11, 22, 22, "#fffce6");
      }
      for (let i = 0; i < 28; i++) {
        const x = 332 + i * 26,
          h = 303 + sin(i * 0.73) * 29;
        circle(x, h, 59, 60, i % 3 ? "#81b570" : "#73a771");
        circle(x + 3, h + 25, 51, 54, "#97c66d");
        circle(x + 6, h + 54, 44, 36, "#589960");
        circle(x + 15, h + 15, 12, 6, "#c7dc7d", i);
      }
      for (let i = 0; i < 17; i++) {
        const x = 315 + i * 45;
        poly(
          [
            [x, 399],
            [x, 327],
            [x + 16, 311],
            [x + 32, 327],
            [x + 32, 399],
          ],
          "#fff2ce",
        );
      }
      block(306, 360, 756, 14, "#f9dda2");
      for (const x of [321, 520, 838, 1040]) {
        block(x, 0, 22, 402, "#e3b778");
        block(x + 3, 0, 18, 402, "#fff7d9");
      }
      block(321, 177, 738, 23, "#e4b77b");
      block(321, 177, 738, 18, "#fff4d3");
      block(288, 386, 803, 19, "#ffefcc");
      block(275, 404, 830, 14, "#ce905d");
      block(277, 402, 826, 5, "#ffcd8b");
      for (const dir of [1, -1])
        local(
          dir === 1 ? 290 : 1090,
          0,
          1,
          () => {
            for (let j = 0; j < 7; j++) {
              const x = j * 25,
                l = 368 - 26 * j;
              poly(
                [
                  [x, -5],
                  [x + 33, -5],
                  [49 + j * 5, 278 - j * 10],
                  [50 + j * 5, l],
                  [x * 0.34, l + 8],
                ],
                j % 2 ? "#ba4f42" : "#dd6752",
              );
              line(
                [
                  [x + 9, -5],
                  [33 + j * 6, 250 - j * 7],
                ],
                "#ffe3ac57",
                10,
              );
              for (let k = 0; k < 10; k++)
                block(x * (1 - k * 0.065) + k * 3.1, 27 * k, 22, 10, "#ffedc233");
            }
            line(
              [
                [8, 264],
                [80, 239],
              ],
              "#fff1c3",
              22,
            );
            circle(67, 242, 12, 11, "#e4ab57");
          },
          0,
          dir,
        );
      plant(374, 400, 0.83);
      plant(1016, 400, 1.01);
      block(0, 482, 1380, 118, "#4a8274");
      for (let i = 0; i < 10; i++) {
        const x = i * 138;
        block(x, 488, 135, 120, "#80b9a4", 4);
        block(x + 7, 500, 121, 99, "#519985", 3);
        block(x + 42, 514, 55, 12, "#925637", 5);
        block(x + 42, 512, 55, 8, "#ebbc71", 5);
      }
      block(0, 465, 1380, 25, "#a9623b");
      block(0, 462, 1380, 12, "#fbb977");
      for (let i = 0; i < 2; i++) {
        const x = i ? 1124 : 16;
        for (let j = 0; j < 3; j++) {
          const t = 460 - 45 - j * 13;
          block(x + j * 62, t, 57, 463 - t, gradient(t, 463 - t, "#f6dfb0", "#fff6dc", "#dfae79"), 8);
          block(x + j * 62, t - 6, 57, 10, "#b06a42", 4);
          block(x + j * 62 + 10, t + 15, 37, 21, "#72a78d", 4);
        }
      }
      poly(
        [
          [375, 0],
          [798, 0],
          [1090, 600],
          [568, 600],
        ],
        "#ffedb84d",
      );
      poly(
        [
          [863, 0],
          [965, 0],
          [1260, 600],
          [1168, 600],
        ],
        "#fff4be40",
      );
      // Soft focus behind the racing lanes.
      block(0, 0, 1380, 600, "#fff4cc22");
      table = layer(1000, 420);
      block(0, 0, 1000, 420, gradient(0, 420, "#f0ad60", "#ffe1a1", "#fbc375", "#e29854"));
      let seed = 21;
      const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 7; i++) {
        block(0, i * 64, 1000, 2, "#a95d3438");
        block(0, i * 64 + 2, 1000, 2, "#fff3ba88");
        const x = rng() * 960 + 15;
        block(x, i * 64, 2, 63, "#a95d3430");
        for (let j = 0; j < 23; j++) {
          const y = i * 64 + 58 * rng(),
            a = rng() * 960;
          circle(a, y, min(1000 - a, a, 5 + rng() * 74), rng() * 1.4, j % 2 ? "#ab532012" : "#fff0c447");
        }
      }
      c = old;
    }
    function backdrop(scroll, tableY, endY, intro) {
      const size = max(W / 1110, tableY / 556),
        dy = tableY - 600 * size;
      const width = size * 1380,
        offset = (scroll * 0.23) % width;
      for (let x = X - width * 1.5 - offset; x < W; x += width)
        c.drawImage(kitchen, round(x), dy, Math.ceil(width) + 1, tableY - dy + 1);
      if (!intro) block(0, 0, W, tableY, "#fffbdf6e");
      else {
        const glow = c.createRadialGradient(X, tableY * 0.55, 20, X, tableY * 0.55, W * 0.49);
        glow.addColorStop(0, "#fff6daac");
        glow.addColorStop(1, "#fff6da00");
        block(0, 0, W, tableY, glow);
      }
      const u = scroll % 1000;
      for (let x = -u - 1000; x < W; x += 1000)
        c.drawImage(table, floor(x), tableY, 1001, endY - tableY + 1);
      block(0, tableY - 3, W, 8, "#ffe4a7");
    }
    function flag(x, y, s, flip = 1) {
      local(
        x,
        y,
        s,
        () => {
          line(
            [
              [0, 8],
              [0, -86],
            ],
            "#704631",
            5,
          );
          ball(0, -88, 5, 5, "#fff6c1", "#ffc33c", "#b16321");
          for (let i = 0; i < 6; i++)
            for (let j = 0; j < 4; j++) {
              const a = sin(i * 1.16) * 4,
                b = sin((i + 1) * 1.16) * 4,
                yy = j * 11 - 82;
              poly(
                [
                  [i * 11, yy + a],
                  [(i + 1) * 11 + 0.5, yy + b],
                  [(i + 1) * 11 + 0.5, yy + b + 11.5],
                  [i * 11, yy + a + 11.5],
                ],
                (i + j) % 2 ? "#253a35" : cream,
              );
            }
        },
        flip * 0.28,
        flip,
      );
    }
    function title(str, x, y, sz, color) {
      words(str, x, y + sz * 0.07, sz, "#593929", sz * 0.19, "Story", "#704328");
      words(str, x, y, sz, color, sz * 0.16, "Story", cream);
    }
    function intro() {
      const m = min(W / 1000, H / 630),
        t = clock,
        ground = 0.72 * H;
      backdrop(0, 0.59 * H, H, true);
      const unit = min(W / 1000, H / 650);
      // The folded checkered towel sits under the bowl.
      local(X, ground, unit, () => {
        c.save();
        c.transform(1, 0, -0.36, 1, 0, 0);
        block(-155, -70, 310, 117, "#ffecd0");
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 6; j++)
            if ((i + j) % 2 === 0) block(-155 + i * 25.8, -70 + j * 19.5, 26, 19.6, "#df544462");
        block(-155, 42, 310, 7, "#bc433974");
        c.restore();
      });
      const u = portrait ? min(W / 660, H / 970) : m;
      const at = portrait ? H * 0.22 : H * 0.117;
      local(
        X,
        at,
        u,
        () => {
          flag(-222, 48, 1, -1);
          flag(222, 48, 1);
          title("Epsilon", 0, -1, 100, ink);
          title("vs. the Ants", 0, 87, 85, orange);
        },
        -0.045,
      );
      const s = min(W / 950, H / 650);
      const left = X - min(308 * s, W * 0.3),
        right = X + min(268 * s, W * 0.28);
      const catSize = portrait ? min(s * 412, H * 0.257) : min(s * 322, H * 0.398);
      shadow(left, ground, catSize * 0.34, catSize * 0.055);
      epsilon(left, ground, catSize, "hero", round(3.5 - 3.47 * cos(t * 1.74)));
      bowl(X, ground + 9 * s, s * 1.18);
      for (let i = 0; i < 3; i++)
        sparkle(
          X + sin(i * 2.28) * 93 * s,
          ground - (112 + 28 * cos(i * 2)) * s,
          (8 + 3 * sin(t * 4 + i)) * s,
        );
      ant(right + 118 * s, ground - 42 * s, 1.1 * s, t * 6, false, -1);
      ant(right + 139 * s, ground + 7 * s, 1.12 * s, t * 6.5, false, -1);
      shadow(right, ground, 90 * s, 14 * s);
      ant(right, ground, s * 2.33, t * 4.8, true, -1);
      if (portrait) {
        words(
          objective,
          X,
          H * 0.428,
          min(W * 0.049, H * 0.036),
          ink,
          7,
          "Round",
          cream,
        );
      } else {
        const yy = H * 0.391,
          fs = min(25 * m, H * 0.042);
        block(X - 186 * m, yy - 22 * m, 372 * m, 44 * m, ink, 40 * m);
        words(objective, X, yy + 1 * m, fs, cream);
      }
      block(0, H * 0.765, W, H * 0.235, gradient(H * 0.765, H * 0.235, "#ffedbf29", "#ffedbf", "#ffe8b9"));
    }
    let state = "loading",
      clock = 0,
      then = performance.now(),
      frameId,
      match,
      best = null,
      roundNo,
      phase = 0,
      pausedFrom;
    let x, ax, y, vy, jumps, catBoost, antBoost, stun, objects, particles, toast, finish, terrain;
    let winner,
      margin,
      streak,
      elapsed,
      stride,
      antStride,
      music,
      scroll,
      audio = null;
    function resize() {
      const w = host.clientWidth,
        h = host.clientHeight;
      if (!w || !h || canvas.dataset.size === w + "x" + h) return;
      canvas.dataset.size = w + "x" + h;
      ratio = w / h;
      portrait = ratio < 0.8;
      short = h <= 540 && w > h;
      narrow = !portrait && w < (short ? 600 : 890);
      W = portrait ? 800 : max(1100, ratio * 585);
      H = W / ratio;
      X = W / 2;
      Y = H / 2;
      D = min(2, devicePixelRatio || 1, Math.sqrt(3200000 / (w * h)));
      canvas.width = round(w * D);
      canvas.height = round(h * D);
      c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      top = H * (portrait ? 0.8 : short ? 0.84 : 0.87);
      uiScale = portrait ? 1.17 : clip(H / 645, 0.92, 1.33);
      baseY = top * (portrait ? 0.667 : 0.699);
      antY = top * 0.944;
    }
    function sound() {
      $("sound").innerHTML = icon(
        soundIcon + (muted ? '<path d="m16 9 6 6m0-6-6 6"/>' : '<path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>'),
      );
      $("sound").title = muted ? "Turn sound on" : "Mute";
      $("sound").setAttribute("aria-label", $("sound").title);
    }
    function wake() {
      if (muted) return;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!audio && AC) {
          audio = new AC();
          window.Foley?.prepare(audio, ["crunch"]);
          music = window.CatMusic?.create(audio, audio.destination, "ants");
        }
        audio?.resume().catch(() => {});
      } catch {}
    }
    function note(freq, d = 0.13, delay = 0, volume = 0.055, type = "triangle") {
      if (!audio || muted) return;
      const o = audio.createOscillator(),
        g = audio.createGain(),
        start = audio.currentTime + delay;
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(volume, start);
      g.gain.exponentialRampToValueAtTime(0.00001, start + d);
      o.connect(g).connect(audio.destination);
      o.start(start);
      o.stop(start + d);
    }
    // Short, uneven crackles timed to each bite. No delayed callbacks survive a replay.
    function crunch(small) {
      if (window.Foley?.play(audio, "crunch", audio.destination, small ? 0.08 : 0.16, small ? 1.65 : 1))
        return;
      const length = small ? 0.087 : 0.145;
      const buf = audio.createBuffer(1, round(audio.sampleRate * length), audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        const crackle =
          Math.exp(-t * 20) + 0.55 * Math.exp(-abs(t - 0.27) * 27) + 0.3 * Math.exp(-abs(t - 0.53) * 33);
        data[i] = (Math.random() * 2 - 1) * crackle * (small ? 0.12 : 0.26);
      }
      const noise = audio.createBufferSource(),
        filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = (small ? 2550 : 1500) + Math.random() * 480;
      noise.buffer = buf;
      noise.connect(filter).connect(audio.destination);
      noise.start();
      note(small ? 460 : 186, length, 0, 0.043);
    }
    function mealSounds(before, now) {
      if (!audio || muted || before > 3.6) return;
      const crosses = (t) => before < t && now >= t;
      if (winner) {
        if (catBites.some(crosses)) crunch(false);
        if (crosses(3.03)) note(784, 0.21);
        if (crosses(3.17)) note(988, 0.2);
        if (crosses(3.31)) note(1319, 0.46);
      } else {
        if (antBites.some(crosses)) crunch(true);
        if (antBites.some((t) => crosses(t + 0.14))) note(660, 0.085, 0, 0.024);
        if (crosses(1.26)) note(329, 0.46);
        if (crosses(1.49)) note(247, 0.55);
        if (crosses(2.99)) note(932, 0.22);
        if (crosses(3.17)) note(1245, 0.34);
      }
    }
    function updateMusic() {
      music?.update(state === "run" && !muted && !document.hidden);
    }
    function returningHome() {
      return singleRace && !!onReturn && (state === "win" || state === "loss");
    }
    function change(next) {
      state = next;
      const done = next === "win" || next === "loss";
      const results = done || next === "between";
      const playing = ["count", "run", "finish"].includes(next);
      section.classList.toggle("playing", playing);
      const returnOnly = returningHome();
      $("replay").hidden = !results || returnOnly;
      $("go").hidden = returnOnly;
      $("pause").hidden = !playing || next === "finish";
      $("exit").hidden = !onReturn || done;
      $("back").hidden = !onReturn || !done;
      const action = {
        ready: "Start race",
        count: "Get ready",
        run: "Jump",
        pause: "Resume",
        finish: "Finish!",
        between: "Next race",
        win: "Race again",
        loss: "Try again",
      }[next];
      $("go").textContent = returnOnly ? "" : action;
      $("go").disabled = next === "count" || next === "finish";
      if (!playing && !returnOnly) $("go").insertAdjacentHTML("beforeend", icon('<path d="M4 12h16m-7-7 7 7-7 7"/>'));
      $("hint").textContent = {
        ready: "Jump to catch fish for a speed boost. Miss one and the ants get it!",
        count: "Epsilon runs on top. Beat the ants to the bowl!",
        run: "Tap or press Space to jump. Jump again over toasters!",
        pause: "The kitchen is on hold. Tap Resume or press P.",
        finish: winner ? "Epsilon gets the bowl!" : "The ants take this bowl!",
        between:
          match?.cat === match?.ants
            ? "One bowl each. The next race decides breakfast."
            : winner
              ? "Win one more race to save breakfast."
              : "Catch the fish above each obstacle to steal the lead.",
      }[next];
      if (done) {
        $("hint").textContent =
          match.fish +
          " fish caught · " +
          match.missed +
          " stolen · " +
          match.hits +
          (match.hits === 1 ? " bump" : " bumps");
      } else if (next === "between") {
        const lead = margin < 13 ? "Photo finish!" : "Won by " + (margin / 128).toFixed(1) + " m.";
        $("hint").textContent = lead + " " + $("hint").textContent;
      }
      $("status").textContent =
        (results
          ? winner
            ? "Epsilon wins the bowl, eats every bite and licks his nose. "
            : "The ants eat the whole bowl. Epsilon's ears droop. "
          : "") + $("hint").textContent;
    }
    function startRound() {
      roundNo = match.cat + match.ants + 1;
      objects = courses[roundNo - 1].map(([pos, kind]) => ({
        pos,
        kind,
        hit: false,
        claim: "",
        fall: 0,
        // Leave room for the second jump to lift Epsilon past the toaster.
        fishX: pos + (kind === "toast" ? 42 : 0),
        fishY: kind === "toast" ? 234 : 178,
      }));
      finish = objects.at(-1).pos + 505;
      phase =
        x =
        ax =
        y =
        vy =
        jumps =
        catBoost =
        antBoost =
        stun =
        elapsed =
        stride =
        antStride =
        scroll =
          0;
      streak = 0;
      particles = [];
      toast = null;
      terrain = pace[roundNo - 1].run;
      then = performance.now();
      change("count");
      note(330, 0.24);
    }
    function act() {
      wake();
      if (state === "pause") {
        change(pausedFrom);
        then = performance.now();
        return;
      }
      if (state === "loading" || state === "count" || state === "finish") return;
      if (state !== "run") {
        if (state !== "ready" && phase < 0.25) return;
        if (returningHome()) return;
        if (state !== "between") match = { cat: 0, ants: 0, fish: 0, missed: 0, hits: 0, time: 0 };
        startRound();
        return;
      }
      if (jumps < 2) {
        vy = jumps ? 408 : 621;
        jumps++;
        note(jumps === 1 ? 440 : 660);
        note(jumps === 1 ? 587 : 880, 0.09, 0.055);
        burst(x, y, "#fffadd", 7);
      }
    }
    function pause() {
      if (state === "run" || state === "count") {
        pausedFrom = state;
        change("pause");
        updateMusic();
      }
    }
    function say(msg, who) {
      toast = { msg, who, life: 0.8 };
      $("status").textContent = msg;
    }
    function burst(at, height, col, n) {
      for (let i = 0; i < n; i++)
        particles.push({
          at,
          height,
          vx: Math.random() * 300 - 156,
          vy: Math.random() * 252 - 54,
          col,
          life: 0.48,
          size: Math.random() * 6 + 3,
        });
    }
    function complete(cat) {
      winner = cat;
      phase = 0;
      margin = abs(x - ax);
      match[cat ? "cat" : "ants"]++;
      match.time += elapsed;
      change("finish");
      (cat ? [523, 659, 784, 1047] : [392, 330, 262, 196]).forEach((n, i) =>
        note(n, 0.36, 0.13 * i, 0.095),
      );
      if (max(match.cat, match.ants) === goal) {
        const res = {
          game: "ants",
          status: cat ? "won" : "lost",
          fish: match.fish,
          spills: match.hits,
          seconds: +match.time.toFixed(2),
          bowls: match.cat,
          antBowls: match.ants,
          antFish: match.missed,
        };
        if (!best || best.status !== "won" || (cat && best.fish < res.fish)) best = res;
      }
    }
    // Constant-step physics. Neither runner gets a hidden catch-up multiplier.
    function widthScale() {
      return min(1, W / 1150, (W * 0.275) / max(1, abs(ax - x)));
    }
    function step(dt) {
      if (state === "count") {
        const i = floor(phase / 0.56);
        phase += dt;
        if (phase >= 1.68) {
          phase = 0;
          change("run");
          note(784, 0.35);
        } else if (i !== floor(phase / 0.56)) note(330, 0.24);
        return;
      }
      if (state === "finish") {
        phase += dt;
        if (phase > 1.08) {
          phase = 0;
          change(max(match.cat, match.ants) === goal ? (winner ? "win" : "loss") : "between");
        }
        return;
      }
      if (state !== "run") {
        if (state === "win" || state === "loss" || state === "between") mealSounds(phase, phase + dt);
        phase += dt;
        return;
      }
      elapsed += dt;
      stun = max(0, stun - dt);
      catBoost = max(0, catBoost - dt);
      antBoost = max(0, antBoost - dt);
      if (toast) toast.life -= dt;
      const catSpeed = terrain * (stun ? 0.49 : catBoost ? 1.37 : 1);
      const antSpeed =
        terrain * (pace[roundNo - 1].ants + 0.064 * cos(elapsed * 2.25) + (antBoost ? 0.34 : 0));
      const stepTime = min(dt, (finish - x) / catSpeed, (finish - ax) / antSpeed);
      const oldTrail = min(x, ax);
      x += catSpeed * stepTime;
      ax += antSpeed * stepTime;
      // Integrate motion so a widening gap never makes the kitchen scroll backwards.
      const k = widthScale(),
        trail = min(x, ax);
      if ((finish - trail) * k > W * (portrait ? 0.483 : 0.54)) scroll += (trail - oldTrail) * k;
      stride += (catSpeed * stepTime) / 123;
      antStride += (antSpeed * stepTime) / 58;
      vy -= 1330 * stepTime;
      y += vy * stepTime;
      if (y <= 0) y = vy = jumps = 0;
      for (const o of objects) {
        const delta = o.pos - x;
        if (!o.claim) {
          const toFish = o.fishX - x;
          if (abs(toFish - 27) < 47 && abs(y + 41 - o.fishY) < 31) {
            o.claim = "cat";
            match.fish++;
            catBoost = 0.73;
            streak++;
            say(streak > 1 ? streak + " in a row!" : "Fish boost!", "cat");
            note(780);
            note(1047, 0.18, 0.075);
            burst(o.fishX, o.fishY, "#ffda3f", 16);
          } else if (toFish < -21) {
            o.claim = "fall";
            streak = 0;
          }
        } else if (o.claim === "fall") {
          o.fall += dt;
          if (o.fall > 0.43) {
            o.claim = "ants";
            match.missed++;
            antBoost = 0.75;
            say("Ants got the fish!", "ants");
            note(247);
            note(370, 0.16, 0.065);
          }
        }
        const h = { orange: 45, milk: 5, toast: 66 }[o.kind];
        if (!o.hit && abs(delta) < (o.kind === "milk" ? 50 : 39) && y < h) {
          o.hit = true;
          match.hits++;
          stun = 0.5;
          catBoost = 0;
          streak = 0;
          burst(x + 18, 15, o.kind === "milk" ? "#fcffff" : "#f4842c", 15);
          say(o.kind === "milk" ? "Slipped!" : "Bumped!", "cat");
          note(147, 0.2);
          note(98, 0.25, 0.08);
        }
      }
      for (const p of particles) {
        p.at += p.vx * dt;
        p.height += p.vy * dt;
        p.vy -= 664 * dt;
        p.life -= dt;
      }
      particles = particles.filter((p) => p.life > 0);
      if (x >= finish - 1e-7 || ax >= finish - 1e-7) complete(x >= ax);
    }
    function obstacle(o, z, s) {
      local(z, baseY, s, () => {
        if (o.hit) {
          circle(0, 0, 42, 7, "#9b551a38");
          for (let i = 0; i < 5; i++)
            circle(i * 15 - 32, -4 - sin(i) * 4, 4, 3, o.kind === "milk" ? "white" : "#b55227");
          return;
        }
        shadow(0, 0, 49, 9);
        if (o.kind === "milk") {
          circle(-6, -4, 54, 12, "#8abbbb");
          circle(-8, -6, 52, 11, "#f4ffff");
          circle(33, -10, 25, 9, "#e4fbff");
          circle(11, -7, 13, 5, "#b9e3f7");
          for (let i = 0; i < 3; i++) circle(23 + i * 9, -20 - abs(sin(clock * 4 + i)) * 9, 3, 5, cream);
          sparkle(-31, -17, 11);
        } else if (o.kind === "orange") {
          ball(0, -31, 32, 32, "#ffd872", "#ff801b", "#bd3b13");
          circle(-13, -46, 4, 7, "#fff7bc", 0.65);
          line(
            [
              [1, -58],
              [3, -69],
            ],
            "#77371e",
            4,
          );
          circle(17, -67, 17, 7, "#3b8237", -0.36);
        } else {
          const u = sin(clock * 6) * 4;
          block(-22, -80 + u, 44, 30, "#a45123", 7);
          block(-27, -82 + u, 54, 18, "#b8612d", 9);
          block(-18, -76 + u, 36, 25, "#ffd780", 6);
          block(-32, -16, 64, 16, "#532d2a", 6);
          block(-38, -59, 76, 53, gradient(-60, 54, "#ff7953", "#db3426", "#991e25"), 14);
          block(-29, -52, 50, 4, "#ffe8b3", 4);
          ball(17, -24, 8, 8, "#fff9df", "#f0c588", "#90522e");
          block(36, -43, 11, 8, "#693d31", 4);
          block(-28, -22, 22, 5, "#7d1b21", 3);
        }
      });
    }
    function scoreTeam(px, py, s, cat) {
      const n = cat ? match.cat : match.ants;
      local(px, py, s, () => {
        block(-102, -31, 204, 62, cat ? ink : plum, 32);
        words(cat ? "Epsilon" : "Ants", -44, 1, 22, cream);
        for (let j = 0; j < goal; j++) {
          const dx = singleRace ? 48 : 21 + 46 * j;
          circle(dx, 0, 20, 20, "#ffffff2b");
          if (n > j) bowl(dx, 9, 0.205);
          else circle(dx, 0, 12, 12, "#0000002a");
        }
      });
    }
    function scoreboard() {
      const delta = x - ax,
        d = abs(delta),
        left = max(0, Math.ceil((finish - max(x, ax)) / 128));
      const msg =
        state === "finish"
          ? winner
            ? "Epsilon wins!"
            : "Ants win!"
          : d < 13
            ? "Neck and neck!"
            : delta > 0
              ? "Epsilon leads"
              : "Ants lead";
      const s = uiScale,
        yy = portrait ? 172 : short ? 58 : 60;

      const compact = portrait;
      const mid = compact ? X : X - (short ? 82 : host.clientWidth < 840 ? 84 : 45);
      const gap = short ? 202 : 225 * min(s, host.clientWidth < 900 ? 1.02 : 1.21);
      const q = portrait ? 1.34 : short ? 0.8 : min(s, host.clientWidth < 900 ? 1.02 : 1.21) * 0.88;
      if (portrait) {
        scoreTeam(X - 161, yy, q, true);
        scoreTeam(X + 161, yy, q, false);
      } else {
        scoreTeam(mid - gap, yy, q, true);
        scoreTeam(mid + gap, yy, q, false);
      }
      const h = portrait ? yy + 111 : yy;
      words(msg, mid, h - 11, portrait ? 47 : 31 * q, delta < -13 ? plum : ink, portrait ? 12 : 8, "Story");
      const detail = (singleRace ? "" : "Race " + roundNo + "  ·  ") + left + " m left";
      words(detail, mid, h + (portrait ? 43 : 19 * q), portrait ? 30 : 20 * q, ink, portrait ? 10 : 6);
      const w = portrait ? 460 : 260 * q;
      const y0 = h + (portrait ? 82 : 44 * q);
      block(mid - w / 2 - 3, y0 - 3, w + 6, 14, cream, 7);
      block(mid - w / 2, y0, w, 8, "#bfb18f", 5);
      block(mid - w / 2, y0, (w * max(x, ax)) / finish, 8, delta >= 0 ? ink : plum, 5);
    }
    function race() {
      // A shared scale keeps the true order visible, including at the finish line.
      const scale = widthScale();
      const start = W * (portrait ? 0.292 : 0.235),
        finishX = finish * scale,
        startX = min(x, ax) * scale;
      const camera = min(startX - start, finishX - W * 0.775);
      const pos = (a) => a * scale - camera,
        catX = pos(x),
        antX = pos(ax),
        flagX = pos(finish) + min(W * 0.052, 56);
      const h = min((antY - baseY) * 0.78, W * (portrait ? 0.185 : 0.139)),
        catHeight = h * (portrait ? 1.33 : 1.26);
      const vertical = portrait ? 1.31 : clip(top / 585, 0.83, 1.28);
      const catY = baseY - y * vertical;
      const middle = (baseY + antY) * 0.5 - 7;
      backdrop(scroll, baseY - 0.44 * (antY - baseY), top, false);
      block(0, middle, W, antY - middle + top - antY, "#cc683630");
      for (let i = -1; i < W / 80 + 1; i++) block(i * 80 - (scroll % 80), middle, 48, 5, "#fff7d8da", 3);
      block(0, top - 9, W, 9, "#ae602b");
      // Course markers and the shared finish run through both lanes.
      for (const z of [pos(0) + min(W * 0.052, 56), flagX]) {
        if (z < -45 || z > W + 45) continue;
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 2; j++) {
            const step = (top - baseY + 40) / 12;
            block(z - 16 + j * 16, baseY - 48 + i * step, 16, step + 1, (i + j) % 2 ? cream : "#333439");
          }
        if (z === flagX) {
          flag(z, baseY - 42, 1.15);
          bowl(z + W * 0.085, middle + 38, min(1, W / 1050));
        }
      }
      const itemScale = clip(W / 1100, 0.83, 1.16),
        jumpTo = objects.find((o) => o.pos > x + 24);
      for (const o of objects) {
        const z = pos(o.pos),
          fx = pos(o.fishX);
        if (fx < -90 || z > W + 90) continue;
        obstacle(o, z, itemScale);
        if (!o.claim) {
          const r = itemScale * 1.56,
            fy = baseY - o.fishY * vertical + sin(clock * 5) * 4;
          circle(fx, fy, 34 * r, 34 * r, "#ffd1524d");
          circle(fx, fy, 24 * r, 24 * r, "#fff4a6b0");
          fish(fx, fy, r, sin(clock * 4) * 0.1);
          sparkle(fx + 31 * r, fy - 13 * r, 7 + 3 * cos(clock * 7));
          if (o.kind === "toast") {
            for (const offset of [26, 34]) {
              const cy = fy + offset * r;
              const arrow = [
                [fx - 9 * r, cy + 5 * r],
                [fx, cy],
                [fx + 9 * r, cy + 5 * r],
              ];
              line(arrow, cream, 7 * r);
              line(arrow, orange, 3.5 * r);
            }
          }
        } else if (o.claim === "fall") {
          const f = o.fall / 0.43;
          fish(
            fx + (antX - fx) * f,
            baseY - o.fishY * vertical + (antY - baseY + o.fishY * vertical - 45) * f * f,
            1.55 - f * 0.67,
            f * 6,
          );
        }
      }
      for (let i = 0; i < 5; i++) {
        const xx = antX - (i + 1) * h * 0.72,
          yy = antY + (i % 2 ? 9 : -9);
        if (xx < -55) break;
        shadow(xx, yy, h * 0.3, 6);
        ant(xx, yy, h * 0.0077, antStride * TAU + i);
      }
      shadow(antX, antY, h * 0.51, 10);
      if (antBoost || catBoost) {
        for (let j = 0; j < 6; j++) {
          const offset = (36 * (clock * 9 + j * 0.493)) % 36;
          const z = (antBoost ? antX : catX) - h * (antBoost ? 0.58 : 0.76) - offset;
          block(z - 38, (antBoost ? antY : catY) - 18 - j * 8, 28 + 10 * sin(j), 4, "#fff8ad", 4);
        }
      }
      ant(antX - 5, antY, h / 87, antStride * TAU, true);
      shadow(catX, baseY, (h * 0.65) / (1 + y * 0.004), 10);
      if (stun > 0) {
        for (let j = 0; j < 3; j++)
          sparkle(catX + cos(clock * 10 + j * 2) * 38, catY - catHeight * 0.79 + sin(j) * 6, 10, "#fffcba");
      }
      const flight = clampFlight(vy);
      epsilon(catX, catY, catHeight, y > 0 ? "leap" : "run", y > 0 ? flight : floor(stride * 16) % 16);
      for (const p of particles)
        sparkle(pos(p.at), baseY - p.height * vertical, p.size * min(1, p.life * 5), p.col);
      scoreboard();
      const badge = (str, z, yy, col, fs) => {
        const width = fs * (str.length * 0.55 + 1.45);
        z = clip(z, width / 2 + 6, W - width / 2 - 6);
        block(z - width / 2, yy - fs * 0.85, width, fs * 1.7, col, 12);
        words(str, z, yy + 1, fs, cream);
      };
      if (toast?.life > 0) {
        const antWon = toast.who === "ants",
          z = antWon ? antX : catX;
        const yy = antWon ? middle - 27 : max(portrait ? 407 : 132, catY - catHeight * 0.77 - 12);
        badge(toast.msg, z, yy, antWon ? plum : ink, portrait ? 27 : 21);
      }
      let cue = "";
      if (state === "run" && jumpTo) {
        const dt = (jumpTo.pos - x) / terrain;
        const high = jumpTo.kind === "toast";
        if (!jumps && dt < (high ? 0.71 : 0.66) && dt > 0.29) {
          cue = "jump";
        } else if (high && jumps === 1 && y >= 80 && dt < 0.58 && vy > -90) {
          cue = "again";
        }
        if (cue === "jump") badge("Jump!", catX, baseY - catHeight * 0.94 - 19, orange, portrait ? 35 : 26);
        if (cue === "again")
          badge("Again!", catX - catHeight * 0.64, catY - catHeight * 0.72, orange, portrait ? 35 : 26);
      }
      if (canvas.dataset.cue !== cue) {
        canvas.dataset.cue = cue;
        if (cue) $("status").textContent = cue === "again" ? "Jump again!" : "Jump!";
      }
      if (state === "count" || (state === "run" && elapsed < 0.46)) {
        const n = state === "run" ? "Go!" : String(3 - floor(phase / 0.56));
        const yy = baseY - 154 * vertical;
        title(n, X, yy, portrait ? 119 : 90, orange);
        badge("You", catX, baseY - catHeight * 0.92 - 22, ink, portrait ? 28 : 20);
        badge("Ants", antX + h * 1.03, antY - h * 0.38, plum, portrait ? 28 : 20);
      }
    }
    function clampFlight(speed) {
      return round(1 + clip((590 - speed) / 1170) * 10);
    }
    // The result is a little scene on the counter. Coordinates are relative to
    // the prize bowl so the actors can touch the food at any viewport size.
    function placemat() {
      c.save();
      c.transform(1, 0, -0.23, 1, 0, 0);
      block(-163, -59, 326, 112, "#8a452434", 10);
      block(-163, -63, 326, 110, "#bc4938", 9);
      block(-163, -66, 326, 108, "#fff3d5", 8);
      c.beginPath();
      c.roundRect(-163, -66, 326, 108, 8);
      c.clip();
      for (let i = -6; i < 7; i++) block(i * 28 - 7, -66, 14, 108, "#dc483e66");
      for (let i = -4; i < 4; i++) block(-163, i * 18 - 7, 326, 9, "#dc483e66");
      line(
        [
          [-160, 35],
          [160, 35],
        ],
        "#fff5d6",
        2,
      );
      c.restore();
    }
    function kibble(x, y, r, k) {
      ball(
        x,
        y,
        r,
        r * 0.83,
        k % 3 === 0 ? "#ffda81" : "#ffb659",
        k % 3 === 1 ? "#a64321" : "#bf5921",
        "#6c2b1e",
        k * 1.72,
      );
      circle(x - r * 0.38, y - r * 0.45, r * 0.25, r * 0.11, "#ffe4a09c", -0.55);
    }
    // The rows settle from the top. A few pieces in the front pass in
    // front of Epsilon's chin, while the rest sit behind his muzzle.
    function pile(left, front) {
      if (left <= 0) return;
      for (let row = 4; row >= 0; row--) {
        if ((row === 0) !== front) continue;
        const count = [8, 9, 8, 6, 4][row];
        for (let i = 0; i < count; i++) {
          const k = i + row * 9;
          const size = clip(left * 5 - row - sin(k * 12) * 0.19, 0, 1);
          if (!size) continue;
          const x = (i - (count - 1) / 2) * 20 + sin(k * 4) * 2.6;
          const y = -43 - row * 11 + cos(k * 7) * 2 - x * x * 0.001 + 4 * (1 - size);
          kibble(x, y, (12.4 + cos(k)) * Math.sqrt(size), k);
        }
      }
    }
    function crumbs(x, y, t, scale, seed) {
      if (t < 0 || t >= 0.4) return;
      for (let i = 0; i < 8; i++) {
        const a = seed * 7 + i * 2.4;
        const u = t / 0.4,
          size = (4.5 + sin(a) * 1.5) * (1 - u * u) * scale;
        const dx = sin(a) * u * (92 + 26 * cos(a)) * scale;
        const dy = (u * u * 152 - (115 + cos(a * 3) * 37) * u) * scale;
        local(
          x + dx,
          y + dy,
          size,
          () => {
            block(-0.95, -0.7, 1.9, 1.4, i % 2 ? "#ffc86b" : "#a04c24", 0.5);
          },
          a + t * 11,
        );
      }
    }
    function heart(x, y, s, part = 0, angle = 0) {
      local(
        x,
        y,
        s,
        () => {
          if (part !== 0) {
            c.beginPath();
            c.moveTo(part * 1.5, -1.5);
            for (const [xx, yy] of [
              [0.15, -1.5],
              [-0.12, -0.13],
              [0.14, -0.06],
              [-0.12, 0.36],
              [0.07, 0.43],
              [-0.09, 1.5],
              [part * 1.5, 1.5],
            ])
              c.lineTo(xx, yy);
            c.clip();
          }
          c.beginPath();
          c.moveTo(0, 0.94);
          c.bezierCurveTo(-0.46, 0.62, -1, 0.19, -1, -0.31);
          c.bezierCurveTo(-1, -0.96, -0.36, -1.13, 0, -0.61);
          c.bezierCurveTo(0.36, -1.13, 1, -0.96, 1, -0.31);
          c.bezierCurveTo(1, 0.19, 0.46, 0.62, 0, 0.94);
          c.lineWidth = 0.2;
          c.lineJoin = "round";
          c.strokeStyle = cream;
          c.stroke();
          c.fillStyle = gradient(-0.92, 1.8, "#ff8b70", "#f6454b", "#be233b");
          c.fill();
          circle(-0.55, -0.47, 0.2, 0.098, "#ffddc7", -0.87);
        },
        angle,
      );
    }
    // Allow the ending pose to breathe, without restarting the meal.
    function reactionFrame(t, fps, last, hold) {
      const f = round(t * fps);
      if (f <= last) return f;
      return last - hold + abs(((f - last) % (2 * hold)) - hold);
    }
    function reaction(sprite, frame, x, scale) {
      const eating = sprite === "feast",
        w = eating ? 512 : 304,
        h = eating ? 336 : 376;
      c.drawImage(
        images[sprite],
        (frame % 8) * w,
        floor(frame / 8) * h,
        w,
        h,
        x,
        -(eating ? 316 : 359) * scale,
        w * scale,
        h * scale,
      );
    }
    function catMeal(t, left) {
      shadow(-215, -2, 162, 19);
      shadow(-138, -2, 50, 8);
      shadow(-262, -7, 38, 8);
      const frame = reactionFrame(t, 16, 63, 10);
      bowl(0, 28, 1.43, () => {
        pile(left, false);
        reaction("feast", frame, -467, 1);
        pile(left, true);
      });
      // A morsel follows each bite, then scatters into crumbs.
      const heights = [-81, -67, -43, -33];
      catBites.forEach((beat, i) => {
        const dt = t - beat;
        if (dt < -0.18 || dt > 0.4) return;
        const x = -34 + i * 1.4,
          y = heights[i];
        if (dt < 0.065) {
          const take = smooth(-0.18, 0, dt);
          kibble(
            x + (1 - take) * (57 - 10 * i),
            y - sin(take * PI) * 17,
            11 * (1 - smooth(0, 0.065, dt)),
            i,
          );
        }
        crumbs(x, y, dt, 1, i + 1);
      });
      // The little runner gets there one bite too late.
      const stepBack = smooth(0.54, 0.91, t);
      const xx = portrait ? 102 + 31 * stepBack : 204 + 42 * stepBack;
      const yy = (portrait ? 105 : 0) - 20 * sin(PI * stepBack);
      shadow(xx, portrait ? 104 : 5, 75, 11);
      ant(xx, yy, portrait ? 1.6 : 1.98, t < 0.91 ? t * 8 : 7.28 + 0.14 * sin(t * 4), true, -1, t > 0.59);
      if (t > 0.53 && t < 1.71) {
        const k = smooth(0.53, 0.81, t) * (1 - smooth(1.35, 1.71, t));
        local(
          xx + (portrait ? 23 : -13),
          yy - 150 - 21 * k,
          k,
          () => words("?", 0, 0, 57, plum, 8, "Story"),
          0.18,
        );
      }
      for (let i = 0; i < 3; i++) {
        const q = (t - 2.75 - i * 0.22) / 1.36;
        if (q <= 0 || q >= 1) continue;
        const size = smooth(0, 0.16, q) * (1 - smooth(0.65, 1, q));
        heart(
          -6 + 53 * i + sin(q * 6 + i) * 8,
          -138 - 100 * q - (i === 1 ? 20 : 0),
          (i === 1 ? 27 : 18) * size,
          0,
          0.15 * sin(i * 2 + q * 4),
        );
      }
    }
    // Each ant reaches from the rim into the pile, brings a piece up
    // between its forelegs and closes its eyes on contact.
    function diner(t, x, y, s, flip, offset, leader = false) {
      const age = t - offset;
      const k = clip(round((age - antBites[0]) / 0.5), 0, antBites.length - 1);
      const dt = age - antBites[k];
      const grab = smooth(-0.25, -0.18, dt) - smooth(-0.17, -0.015, dt);
      const chomp = smooth(-0.13, -0.015, dt) - smooth(0.025, 0.16, dt);
      const enter = smooth(0, 0.38, age);
      const jump = clip((age - 2.84) / 0.5);
      const celebrate = 4 * jump * (1 - jump);
      const px = x + flip * (grab * 7 * s - (1 - enter) * (leader ? 102 : -21));
      const py =
        y - sin(enter * PI) * s * 10 + (leader ? 0 : 73) * (1 - enter) - s * (chomp * 2 + 21 * celebrate);
      const stride = enter * 5 + sin(age * 6) * 0.26;
      ant(px, py, s, stride, leader, flip, false, chomp, true);
      const mx = px + flip * 25 * s,
        my = py + (-21 + sin(stride * 2) * 1.4 + 3 * chomp) * s;
      const h = smooth(-0.17, -0.01, dt);
      const fx = mx + flip * (16 * grab + 1) * s,
        fy = my + grab * (leader ? -7 + 1.5 * k : 13) * s - sin(PI * h) * s * 5;
      const size = (1 - smooth(-0.02, 0.075, dt)) * smooth(-0.22, -0.17, dt);
      if (size > 0) kibble(fx, fy, 8 * s * size, k + 1);
      const reach = smooth(-0.25, -0.17, dt) - smooth(0.065, 0.25, dt);
      for (const side of [-1, 1]) {
        const restX = px + (flip * 15 + side * 7) * s;
        const palm = restX + (fx + side * s * 6.4 - restX) * reach + side * 10 * s * celebrate;
        const palmY = py - 2 * s + (fy - py + 6 * s) * reach - 21 * s * celebrate;
        const elbowX = px + (flip * 10 + side * 4) * s;
        line(
          [
            [px, py - 17 * s],
            [elbowX, py - (11 + celebrate * 4) * s],
            [palm, palmY],
          ],
          "#392039",
          3.4 * s,
        );
        circle(palm, palmY, 2.5 * s, 2.5 * s, "#4a2f49");
      }
      crumbs(mx, my, dt, s * 0.38, k + 3);
    }
    function antMeal(t, left) {
      shadow(-247, 0, 103, 16);
      reaction("sulk", reactionFrame(t, 12, 47, 9), -380, 0.89);
      const split = smooth(1.02, 1.64, t);
      const size = smooth(0.48, 0.84, t) * (1 - smooth(1.48, 2, t));
      if (size > 0) {
        const hx = -103,
          hy = -216 - 24 * size + 49 * split * split;
        if (split === 0) heart(hx, hy, 29 * size);
        else
          for (const side of [-1, 1])
            heart(hx + side * split * 17, hy, 29 * size, side, side * split * 0.52);
      }
      // Two little helpers pop up on the back rim.
      diner(t, -79, -69, 1.28, 1, -0.11);
      diner(t, 33, -71, 1.36, -1, 0.14);
      bowl(0, 28, 1.43, () => {
        pile(left, false);
        pile(left, true);
      });
      shadow(188 + 102 * (1 - smooth(0, 0.38, t)), 0, 100, 14);
      diner(t, 191, 0, 2.65, -1, 0, true);
      for (let i = 0; i < 5; i++) {
        const k = clip((t - 2.82 - i * 0.05) / 0.88);
        if (k > 0 && k < 1)
          sparkle(123 + sin(i * 1.9) * 153, -128 - 85 * k - 24 * cos(i * 2.4), sin(PI * k) * 17);
      }
    }
    function result() {
      const over = state !== "between";
      const beats = winner ? catBites : antBites;
      const left =
        1 -
        beats.reduce((count, beat) => count + smooth(beat - 0.07, beat + 0.14, phase), 0) / beats.length;
      const s = min(W / (winner && !portrait ? 820 : 693), H / (portrait ? 960 : 728));
      const g = H * (portrait ? (winner ? 0.63 : 0.655) : 0.7);
      backdrop(0, g - min(H * 0.165, s * 137), H, true);
      const zoom = 0.96 + 0.04 * smooth(0, 0.6, phase);
      local(X + (winner ? (portrait ? 117 : 52) : 22) * s, g, s * zoom, () => {
        placemat();
        if (winner) catMeal(phase, left);
        else antMeal(phase, left);
        if (left < 0.001) {
          const shine = smooth(2.68, 3.05, phase);
          for (const [x, y, k] of [
            [-67, -47, 0],
            [44, -58, 2],
            [68, -49, 3],
          ])
            sparkle(x, y, shine * (6 + 4 * sin(phase * 3 + k)), cream);
        }
      });
      const caption = over
        ? winner
          ? "Breakfast saved!"
          : "The ants win!"
        : winner
          ? "Epsilon wins!"
          : "Ants win!";
      const q = portrait ? 1.38 : min(W / 807, H / 688);
      const scoreY = H * (portrait ? 0.266 : 0.222);
      const fs = portrait ? min(W / 758, H / 865) : min(W / 950, H / 672);
      const headingY = portrait ? H * 0.155 : narrow ? H * 0.122 : H * 0.096;
      title(caption, X, headingY, fs * (narrow ? 60 : 72), winner ? ink : orange);
      scoreTeam(X - 130 * q, scoreY, q, true);
      scoreTeam(X + 130 * q, scoreY, q, false);
      words("–", X, scoreY, 39 * q, ink, 6);
      block(0, H * 0.758, W, H * 0.242, gradient(H * 0.758, H * 0.242, "#ffedbf00", "#ffedbf", "#ffe8b9"));
    }
    function draw(now) {
      if (!host.isConnected) return;
      const dt = clip((now - then) * 0.001, 0, 0.09);
      then = now;
      if (state !== "pause") {
        clock += dt;
        for (let left = dt; left > 0; left -= 1 / 120) step(min(left, 1 / 120));
      }
      if (state === "ready") intro();
      else if (["win", "loss", "between"].includes(state)) result();
      else if (state === "loading") {
        block(0, 0, W, H, "#ffe7b8");
      } else {
        race();
        if (state === "pause") {
          block(0, 0, W, H, "#19382b7a");
          title("Paused", X, Y, 88, ink);
        }
      }
      updateMusic();
      frameId = requestAnimationFrame(draw);
    }
    const events = new AbortController();
    function listen(el, event, fn) {
      el.addEventListener(event, fn, { capture: true, signal: events.signal });
    }
    function leave() {
      if (!host.isConnected) return;
      running = false;
      events.abort();
      cancelAnimationFrame(frameId);
      music?.close();
      audio?.close();
      host.remove();
      if (onReturn) for (const el of siblings) el.inert = false;
      focus?.focus({ preventScroll: true });
      onReturn?.(best || { game: "ants", status: "quit", fish: 0, spills: 0, seconds: 0 });
    }
    $("exit").onclick = $("back").onclick = leave;
    $("replay").onclick = () => {
      wake();
      phase = 0;
      then = performance.now();
    };
    $("sound").onclick = () => {
      muted = !muted;
      onMute?.(muted);
      wake();
      updateMusic();
      sound();
      note(620);
    };
    $("pause").onclick = pause;
    for (const el of [canvas, $("go")])
      el.onpointerdown = (e) => {
        if (e.button === 0) {
          e.preventDefault();
          act();
        }
      };
    $("go").onclick = (e) => {
      if (!e.detail) act();
    };
    listen(window, "keydown", (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      if (k === "tab" || (k === "enter" && ui.activeElement?.tagName === "BUTTON")) return;
      e.preventDefault();
      if (e.repeat) return;
      if (returningHome()) {
        if (k === " " || k === "enter") leave();
        return;
      }
      if ([" ", "arrowup", "w", "enter"].includes(k)) act();
      if (k === "p" || k === "escape") {
        if (state === "pause") act();
        else pause();
      }
    });
    listen(window, "resize", resize);
    listen(window, "blur", (e) => {
      // A focused button can lose focus as the next race hides the results.
      if (e.target === window) pause();
    });
    listen(document, "visibilitychange", () => {
      if (document.hidden) pause();
    });
    $("go").disabled = true;
    $("pause").hidden = true;
    $("back").textContent = returnLabel;
    $("back").classList.toggle("primary", singleRace);
    if (returnLabel !== "Back to house") {
      $("exit").title = returnLabel;
      $("exit").setAttribute("aria-label", returnLabel);
    }
    $("exit").hidden = !onReturn;
    paintKitchen();
    resize();
    sound();
    draw(then);
    Promise.all([
      loaded,
      document.fonts.load("900 32px Story"),
      document.fonts.load("800 20px Round"),
    ]).then(([ok]) => {
      if (!host.isConnected) return;
      if (!ok.every(Boolean)) {
        $("hint").textContent = "Epsilon’s artwork is missing. Keep the five WebP files beside ants.js.";
        $("go").hidden = true;
        return;
      }
      $("go").disabled = false;
      change("ready");
    });
    return leave;
  }
  window.KitchenRace = Object.freeze({ open, ready: loaded.then((ok) => ok.every(Boolean)) });
})();
