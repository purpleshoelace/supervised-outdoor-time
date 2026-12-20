// Original canvas artwork. Cache the room and playfield, draw actors at display rate.
(() => {
  const { sin, cos, PI, min, max, abs } = Math,
    { pins, mirror, flipper } = NovaTable;
  const ink = "#432338",
    cream = "#fff2c3",
    gold = "#ffc354",
    teal = "#15474e",
    walnut = "#783f32";
  let c;
  const use = (ctx) => {
    c = ctx;
    c.lineJoin = "round";
    c.lineCap = "round";
  };
  function paint(p, f, s, w = 2) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function path(d, ...a) {
    paint(new Path2D(d), ...a);
  }
  function rect(x, y, w, h, r, ...a) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, ...a);
  }
  function oval(x, y, r, h, ...a) {
    const p = new Path2D();
    p.ellipse(x, y, r, h, 0, 0, 2 * PI);
    paint(p, ...a);
  }
  function dot(x, y, r, ...a) {
    oval(x, y, r, r, ...a);
  }
  function line(pts, s, w) {
    const p = new Path2D();
    for (let [x, y] of pts) p.lineTo(x, y);
    paint(p, null, s, w);
  }
  function tr(x, y, a = 0, s = 1, v = s) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, v);
  }
  function end() {
    c.restore();
  }
  function grad(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((k, i) => g.addColorStop(i / (colors.length - 1), k));
    return g;
  }
  function vert(y, h, ...a) {
    return grad(0, y, 0, y + h, ...a);
  }
  function txt(t, x, y, size, f, s, w = 2, font = "Story") {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = (font === "Story" ? 900 : 800) + " " + size + "px " + font + ",sans-serif";
    if (s) {
      c.lineWidth = w;
      c.strokeStyle = s;
      c.strokeText(t, x, y);
    }
    c.fillStyle = f;
    c.fillText(t, x, y);
  }
  function spark(x, y, r, f = cream) {
    tr(x, y, 0, r / 10);
    path("M0 -13 Q1 0 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 0 0 -13", f);
    end();
  }
  function star(x, y, r, f, s, w) {
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      let a = (i * PI) / 5 - PI / 2,
        k = i % 2 ? 0.5 : 1;
      p.lineTo(x + r * k * cos(a), y + r * k * sin(a));
    }
    p.closePath();
    paint(p, f, s, w);
  }
  function print(x, y, r, f) {
    tr(x, y, 0, r / 20);
    path("M-13 9 C-13 4 -7 -3 0 -3 C7 -3 13 4 13 9 C13 18 5 14 0 14 C-5 14 -13 18 -13 9", f);
    for (let s of [-1, 1]) {
      tr(6 * s, -10, 0.22 * s);
      oval(0, 0, 4.25, 6.2, f);
      end();
      tr(15 * s, -3, 0.43 * s);
      oval(0, 0, 3.7, 5.2, f);
      end();
    }
    end();
  }
  function glow(x, y, r, color) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    dot(x, y, r, g);
  }
  function face(x, y, size, tilt, look, t, blink = false) {
    tr(x, y, tilt, size);
    for (const i of [-1, 1]) {
      tr(0, 0, 0, i, 1);
      path("M32 -47 Q72 -99 82 -80 Q94 -54 76 -6Z", vert(-86, 69, "#352237", "#69404a"), ink, 5);
      path("M45 -44 Q74 -80 76 -71 Q81 -48 70 -22Z", "#e58077", ink, 3);
      path("M56 -44 L68 -55 L67 -45 L76 -47 L66 -26 Z", "#ffb186");
      end();
    }
    path(
      "M-76 -14 Q-61 -65 0 -61 Q63 -65 76 -14 L85 -17 L81 -2 L91 -2 L84 12 C86 56 37 65 0 64 C-38 65 -85 56 -84 12 L-91 -2 L-81 -2 L-85 -17Z",
      vert(-65, 130, "#fff5ce", "#f3c08a", "#cc835a"),
      ink,
      5,
    );
    path(
      "M-68 3 Q-66 -45 -29 -39 Q-9 -36 0 -24 Q13 -40 32 -39 Q69 -42 69 5 Q67 31 43 37 Q21 56 0 55 Q-23 56 -42 37 Q-69 29 -68 3",
      vert(-39, 93, "#885451", "#492e3d", "#382536"),
    );
    for (let i of [-1, 1]) {
      tr(i * 34, 1, 0, i, 1);
      if (blink || t % 4.7 < 0.12) {
        path("M-18 4 Q-1 15 18 1", null, ink, 6);
      } else {
        oval(0, 0, 21, 23, vert(-21, 44, "#295382", "#51c7eb", "#c6ffff"), "#241727", 4);
        oval(look * i * 5, -2, 14, 18, "#201528");
        dot(-6 * i + look * i * 4, -10, 5.5, "white");
        dot(7 * i, 6, 2.4, "#fffde0");
      }
      path("M-10 -28 Q-4 -32 4 -30", null, "#b3775a", 3);
      oval(10, 24, 10, 4, "#ea8980");
      for (let j = 0; j < 3; j++)
        path("M45 " + (17 + j * 5) + " q12 " + (j * 4 - 3) + " 27 " + (j * 9 - 8), null, "#fff1bf", 2.6);
      end();
    }
    oval(-11, 29, 16, 12, "#a77364");
    oval(11, 29, 16, 12, "#a77364");
    path("M-6 20 Q0 17 6 20 Q6 24 0 27 Q-6 24 -6 20", "#ffa49a", "#321c2a", 2);
    path("M0 27 Q-4 37 -13 32 M0 27 Q4 37 13 32", null, "#271728", 3);
    end();
  }
  function paw(x, y, r) {
    tr(x, y, 0, r);
    path(
      "M-26 -3 Q-26 -28 0 -27 Q26 -28 26 -3 C37 15 21 24 12 22 Q0 30 -12 22 C-24 25 -34 13 -26 -3",
      vert(-26, 50, "#93615a", "#5b3840", "#442938"),
      ink,
      4,
    );
    path("M-12 21 Q-16 17 -14 10 M12 21 Q16 17 14 10", null, "#311d2c", 3);
    path("M-15 -15 Q-8 -21 1 -20", null, "#b78165", 3);
    end();
  }
  function mouse(x, y, a, s, t) {
    tr(x, y, a, s);
    path("M-12 4 Q-33 11 -38 " + sin(t * 13) * 6 + " T-54 -3", null, ink, 5);
    path("M-12 4 Q-33 11 -38 " + sin(t * 13) * 6 + " T-54 -3", null, "#ff9790", 2.5);
    oval(-6, 0, 17, 13, "#978899", ink, 2.7);
    for (let i of [-1, 1]) {
      oval(i * 10, 11 + sin(t * 18) * i * 2, 5, 3, "#ef9285", ink, 2);
      dot(6 + i * 11, -11, 10, "#b9a6a6", ink, 2.7);
      dot(6 + i * 11, -11, 6.4, "#f58e8f");
    }
    path(
      "M-3 -1 Q1 -17 15 -10 L29 3 Q24 12 8 12 Q-3 12 -3 -1",
      vert(-10, 23, "#d2c5bf", "#a295a6"),
      ink,
      2.5,
    );
    oval(17, 7, 8, 4, "#fff2d5");
    dot(28, 2, 3.5, "#592738");
    dot(13, -2, 3.6, "#261323");
    dot(14, -3, 1.3, "white");
    oval(6, 4, 4, 2, "#fd9289");
    end();
  }
  function logo(ctx, t, look) {
    use(ctx);
    c.clearRect(0, 0, 370, 361);
    tr(185, 190, -0.065);
    for (let i of [-1, 1]) {
      spark(131 * i, -105, 12 + sin(t * 4 + i) * 3, "#ffe193");
      spark(151 * i, -85, 6);
      path("M" + 106 * i + " -77 l" + 12 * i + " -7", null, cream, 5);
    }
    face(0, -84, 1.03, 0.06 + sin(t * 1.4) * 0.035, look, t);
    function word(text, y, size, col, stroke) {
      c.font = "900 " + size + "px Story";
      let z = min(1, 310 / c.measureText(text).width);
      tr(0, y, 0, z, 1);
      for (let [off, fill, ln, w] of [
        [7, ink, "#ffe5a4", stroke + 5],
        [8, "#8c3d32", ink, stroke],
        [2, ink, ink, stroke],
        [3, "#cf633e", null, 0],
        [-2, col, null, 0],
      ])
        txt(text, 0, off, size, fill, ln, w);
      end();
    }
    word("NOVA’S", -22, 44, cream, 11);
    paw(-106, -33, 0.7);
    paw(106, -33, 0.7);
    word("Mouse", 40, 92, vert(5, 62, "#fff7b2", "#ffc44d"), 14);
    word("Trap", 112, 96, vert(78, 60, "#ffed92", "#ffad34"), 14);
    spark(-128, 122, 13, gold);
    spark(129, 110, 12, gold);
    end();
  }
  function room(ctx, w, h) {
    use(ctx);
    const k = max(w / 1680, h / 980);
    tr(w / 2, h / 2, 0, k);
    rect(-900, -540, 1800, 1080, 0, vert(-490, 840, "#18474d", "#448681", "#255a5a"));
    for (let x = -880; x < 850; x += 52)
      for (let y = -530; y < 230; y += 74) {
        tr(x, y + ((x + 880) % 104 ? 37 : 0));
        path(
          "M0 -19 Q-17 1 0 15 Q17 1 0 -19 M-4 20 Q-24 17 -19 0 Q-5 4 -4 20 M4 20 Q24 17 19 0 Q5 4 4 20",
          "#9fcd9e21",
        );
        end();
      }
    rect(-900, 126, 1800, 270, 4, "#713d39");
    rect(-900, 124, 1800, 17, 4, "#aa6044", ink, 3);
    for (let x = -880; x < 900; x += 86) rect(x, 148, 77, 190, 6, "#804639", "#563236", 4);
    rect(-900, 326, 1800, 230, 0, vert(326, 205, "#d5834d", "#874639"));
    for (let j = 0; j < 7; j++) rect(-900, 325 + j * 36, 1800, 4, 1, "#683734");
    // Evening light through the window.
    const out = min(w / (2 * k), 825);
    tr(-out - 95, -460);
    rect(0, 0, 385, 565, 13, "#944e3c", ink, 9);
    rect(14, 13, 358, 532, 7, vert(13, 524, "#ed8969", "#ffd387", "#fff4b0"), "#eca865", 10);
    dot(170, 241, 71, "#fff5bc");
    glow(170, 249, 190, "#ffefb0");
    for (let j = 0; j < 10; j++) oval(((j * 123) % 279) + 54, 157 + ((j * 119) % 210), 44, 7, "#ffedbc9c");
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 12; i++)
        oval(i * 25 + 55, 445 + 63 * j + 42 * sin(i * 16 + j), 34, 71, j ? "#94734f" : "#cb9154");
    rect(178, 3, 19, 549, 5, "#9c5941");
    rect(3, 267, 372, 18, 5, "#9c5941");
    rect(-12, 541, 416, 28, 7, "#d8874d", ink, 6);
    path("M295 -60 Q268 27 328 296 Q277 433 297 575 L425 574 L437 -60Z", "#af4240", "#642d34", 5);
    path(
      "M327 -14 Q304 87 350 293 Q318 431 330 564 M368 16 Q367 146 373 296 Q358 454 365 552",
      null,
      "#d7674d",
      16,
    );
    rect(311, 277, 105, 24, 9, gold, ink, 4);
    end();
    path("M" + -out + " -285 L120 491 L-230 491 L" + -out + " -19Z", "#ffde8126");
    function plant(x, y, s) {
      tr(x, y, 0, s);
      for (let j = -4; j <= 4; j++) {
        tr(0, -12, j * 0.35, 1, 0.83 + 0.22 * sin(j * 43));
        path("M0 0 Q-10 -74 0 -160", null, "#30493b", 7);
        path("M0 -30 Q-85 -109 0 -220 Q74 -93 0 -30", j % 2 ? "#387663" : "#5a975b", "#243937", 4);
        path("M0 -32 L0 -181 M0 -80 L24 -117 M0 -115 L-22 -148", null, "#94b955", 4);
        end();
      }
      path("M-75 -12 H75 L57 128 H-57Z", grad(-75, 0, 75, 0, "#b45135", "#ee9250", "#9c442f"), ink, 6);
      rect(-83, -19, 166, 33, 7, "#fa9e60", ink, 6);
      end();
    }
    plant(-out + 73, 240, 1.32);
    tr(out - 125, 15);
    rect(-140, 0, 350, 370, 15, "#a95337", ink, 7);
    for (let j = 0; j < 3; j++) {
      rect(-126, 17 + j * 116, 302, 100, 4, "#512c30");
      for (let i = 0; i < 10; i++) {
        let high = 57 + 31 * abs(sin(i * 91 + j));
        tr(-109 + i * 28, 115 + j * 116, i === 1 ? -0.18 : 0);
        rect(-13, -high, 26, high, 3, ["#b44544", "#417d73", "#d78b48", "#744154"][(j + i) % 4], ink, 2);
        rect(-11, -high + 10, 22, 4, 1, gold);
        end();
      }
    }
    rect(-159, -16, 380, 30, 8, "#bc7044", ink, 6);
    plant(39, -82, 0.49);
    tr(-82, -198);
    rect(-70, -86, 140, 172, 3, "#dfa052", ink, 7);
    rect(-57, -74, 114, 148, 2, "#f1cc8d", "#803d32", 6);
    oval(0, 0, 46, 60, "#235559");
    print(0, 0, 36, gold);
    end();
    end();
    // Sofa and rug in the foreground.
    oval(0, 444, 553, 101, "#994439", "#dfa45a", 7);
    for (let i of [-1, 1]) {
      tr(i * out, 477, 0, -i, 1);
      rect(-75, -225, 317, 326, 65, "#21494c", ink, 6);
      rect(-71, -121, 372, 240, 52, "#386260", ink, 7);
      rect(-80, -108, 360, 24, 12, "#5d8270");
      end();
    }
    const v = c.createRadialGradient(0, 0, 270, 0, 0, 930);
    v.addColorStop(0, "#1e102538");
    v.addColorStop(1, "#1b0d257e");
    rect(-900, -540, 1800, 1080, 0, v);
    end();
  }
  function bolt(x, y, r = 5) {
    dot(x, y + 1, r + 1, ink);
    dot(x, y, r, vert(y - r, r * 2, cream, "#dda24c", "#ab592f"));
    line(
      [
        [x - r * 0.52, y + r * 0.46],
        [x + r * 0.52, y - r * 0.46],
      ],
      walnut,
      1.4,
    );
  }
  function board(ctx) {
    use(ctx);
    // Laminated walnut cabinet with a narrow brass lip.
    for (const [n, k, col] of [
      [1, 6, ink],
      [5, 0, "#803b30"],
      [9, 0, "#f3a452"],
      [13, 0, "#b75b33"],
      [19, 0, ink],
      [22, 0, "#ffe09a"],
      [25, 0, "#8e4530"],
    ]) {
      rect(
        n,
        n + k,
        540 - 2 * n,
        813 - 2 * n,
        [122 - n, 122 - n, 46 - n, 46 - n],
        col,
        ink,
        n === 1 ? 2 : 0.01,
      );
    }
    const field =
      "M34 562 V175 Q34 53 155 53 H350 Q460 53 460 175 V562 L452 600 L434 632 L405 662 L362 693 L342 765 H152 L132 693 L89 662 L60 632 L42 600Z";
    path(field, vert(90, 683, "#d07237", "#ffd088", "#eda253"), ink, 8);
    c.save();
    c.clip(new Path2D(field));
    for (let i = 0; i < 17; i++) {
      let y = i * 47;
      rect(20, y, 450, 47, 0, i % 2 ? "#e7873928" : "#ffde8d32", "#9f4a283e", 2);
      line(
        [
          [22, y + 2],
          [467, y + 2],
        ],
        "#ffefad66",
        2,
      );
      for (let j = 0; j < 5; j++) {
        const x = 25 + ((i * 147 + j * 111) % 406);
        path("M" + x + " " + (y + 7 + ((j * 29) % 32)) + " q-41 -6 -87 0 t-81 2", null, "#ac5b262b", 1.5);
      }
      rect(32 + ((115 * i) % 409), y, 2, 46, 0, "#a355303f");
    }
    // A woven oval rug. Its interior matches the region with extra drag.
    for (let [r, col, stroke, w] of [
      [158, "#743f37", "#8d3f2b", 3],
      [154, "#c44538", "#ffdf81", 4],
      [143, "#184e5b", "#702c33", 3],
      [137, "#277173", "#ffae54", 3],
      [119, "#1e6067", "#62aba0", 2],
      [99, "#22585e", "#347b77", 3],
    ]) {
      oval(247, 389, r, r + 60, col, stroke, w);
    }
    for (let i = 0; i < 52; i++) {
      let a = (PI * i) / 26;
      tr(247 + 128 * sin(a), 389 - 188 * cos(a), a);
      path("M0 -6 L5 0 L0 6 L-5 0Z", i % 2 ? "#ffd17b" : "#9fddae");
      end();
    }
    for (let i = 0; i < 16; i++) {
      let a = (i * PI) / 8;
      tr(247, 387, a, 1, 1);
      path("M-13 -50 L0 -95 L13 -50 L0 -34Z", i % 2 ? "#327777" : "#398380");
      dot(0, -103, 3, "#62a693");
      end();
    }
    for (let i = 0; i < 2; i++) {
      tr(mirror(247, i), 0, 0, i ? -1 : 1, 1);
      path("M-68 493 Q-17 522 0 535 L0 484 Q-32 518 -68 493", "#338285");
      path(
        "M-116 332 Q-145 347 -145 376 Q-138 408 -114 407 Q-98 391 -113 383 Q-132 383 -128 396",
        null,
        "#87bba1",
        3,
      );
      end();
    }
    for (let [x, y, r] of [
      [247, 241, 13],
      [221, 264, 6],
      [274, 264, 6],
      [247, 516, 13],
      [226, 498, 6],
      [269, 498, 6],
      [140, 402, 6],
      [354, 402, 6],
    ])
      spark(x, y, r, "#f6c87e");
    for (let i = 0; i < 2; i++) {
      tr(i ? 494 : 0, 0, 0, i ? -1 : 1, 1);
      for (let j = 0; j < 3; j++) {
        tr(65 + j * 19, 526 + j * 37, -0.48, 0.5);
        print(0, 0, 16, "#a35433a3");
        end();
      }
      path("M34 193 V562 L42 600 L60 632 L89 662 L132 693", null, "#764132", 10);
      path("M34 193 V562 L42 600 L60 632 L89 662 L132 693", null, "#fff0a4", 4);
      end();
    }
    end();
    // The launch rail.
    const rail = "M492 734 V179 C492 15 72 15 72 179";
    path(rail, null, ink, 53);
    path(rail, null, "#ffce6e", 46);
    path(rail, null, "#7d453b", 40);
    path(rail, null, "#3e2934", 32);
    for (let i = 0; i < 9; i++) {
      tr(492, 247 + i * 46);
      path("M-9 4 L0 -4 L9 4", null, "#ae6650", 5);
      end();
    }
    rect(476, 689, 32, 58, 11, "#4c3336", ink, 3);
    for (let j = 0; j < 8; j++)
      line(
        [
          [481, 694 + j * 6],
          [503, 690 + j * 6],
        ],
        "#ffda8b",
        4,
      );
    rect(472, 684, 40, 10, 4, gold, ink, 3);
    rect(471, 738, 42, 40, 12, vert(739, 42, "#fe9970", "#d53230"), ink, 4);
    path("M481 761 L492 751 L503 761", null, cream, 5);
    // Tufted sage sofa, throw blanket and pillows.
    rect(70, 56, 355, 114, 39, "#51273063");
    for (let x of [99, 392]) rect(x, 128, 20, 36, 6, walnut, ink, 4);
    rect(80, 28, 335, 114, 31, vert(31, 110, "#98d49d", "#398172"), ink, 5);
    for (let x of [96, 197, 298]) {
      rect(x, 38, 100, 62, 21, vert(37, 55, "#b3df8b", "#66ac78", "#429575"), "#285550", 3);
      path("M" + (x + 7) + " 70 q0 -25 23 -25 h42", null, "#daf3ac", 3);
      for (let k of [-1, 1]) {
        let X = x + 50 + k * 19;
        path("M" + (X - 5) + " 59 l10 11 m-10 0 l10 -11", null, "#569a69", 2);
        dot(X, 65, 3, "#31695f");
      }
      rect(x, 91, 100, 26, 10, vert(91, 26, "#b4d989", "#69ad76"), "#336858", 3);
    }
    rect(77, 112, 341, 33, 13, vert(112, 33, "#609e64", "#2c6760"), ink, 4);
    for (let i = 0; i < 2; i++) {
      tr(i ? 494 : 0, 0, 0, i ? -1 : 1, 1);
      rect(64, 77, 42, 66, 17, vert(77, 65, "#a8d990", "#63ab7c", "#358376"), ink, 4);
      oval(84, 88, 19, 13, "#96ce8d", "#28534b", 3);
      tr(143, 78, -0.23);
      path(
        "M-30 -23 Q-2 -18 30 -23 Q25 0 30 20 Q-3 17 -30 20 Q-26 -3 -30 -23",
        i ? "#ffd26e" : "#f17958",
        ink,
        3,
      );
      for (let j = -1; j <= 1; j++)
        path("M" + 14 * j + " -13 l8 12 -8 12 -8 -12Z", i ? "#dc773a" : "#ffd490");
      end();
      end();
    }
    // Foreshorten the window-side chaise to keep the mouse gate and rollovers clear.
    path("M307 98 H394 L410 132 V150 Q410 159 400 159 H320 Q311 159 311 150 Z",
      vert(100, 59, "#93ca83", "#32674c"), ink, 4);
    path("M307 96 Q307 86 319 86 H382 Q396 86 398 98 L409 128 Q411 137 400 137 H319 Q309 137 309 129 Z",
      vert(85, 52, "#c2de93", "#77b374"), ink, 4);
    path("M316 90 H368 L378 129 V154 H319 V129Z", "#ffc277", ink, 2);
    for (let i = 0; i < 4; i++)
      path("M" + (322 + i * 13) + " 91 l" + (3 + i * 2) + " 38 v28", null, i % 2 ? "#944152" : "#496086", 4);
    for (let y of [103, 118, 133, 146]) path("M319 " + y + " h" + (y < 118 ? 51 : 58), null, "#9a4852", 3);
    path("M330 34 Q350 25 373 33 L385 87 Q399 109 397 131 L399 153 Q391 162 379 155 L376 129 L365 94 Q336 88 334 65Z",
      vert(34, 111, "#cf5455", "#9b3249"), ink, 3);
    path("M340 37 Q341 77 357 82 M353 36 Q355 74 371 83 L386 128 L389 152", null, "#ff8570", 4);
    path("M197 145 V129 Q197 88 247 89 Q297 88 297 129 V145", ink, "#275051", 5);
    path("M202 143 V130 Q202 94 247 94 Q292 94 292 130 V143", null, "#d1944e", 4);
    oval(247, 146, 50, 8, "#56263555");
    // Cardboard tubes and rubbers.
    for (let i = 0; i < 2; i++) {
      tr(i ? 494 : 0, 0, 0, i ? -1 : 1, 1);
      tr(79, 449, -0.36);
      rect(-33, -109, 69, 118, 29, "#64382966");
      rect(
        -31,
        -107,
        62,
        105,
        [24, 24, 4, 4],
        grad(-32, 0, 32, 0, "#b66335", "#ffd889", "#eb9a48", "#b66132"),
        ink,
        4,
      );
      for (let j = 0; j < 3; j++) {
        path("M-29 " + (-90 + j * 25) + " q29 27 58 26", null, "#9c4d2e", 2);
      }
      rect(-31, -74, 62, 41, 2, "#b94539", ink, 3);
      for (let j of [-59, -47]) path("M-13 " + (j + 4) + " l13 -8 13 8", null, "#ffe08e", 5);
      oval(0, 0, 32, 24, "#ffca71", ink, 4);
      oval(0, 0, 25, 17, vert(-17, 34, "#2a1929", "#7a3831"), walnut, 3);
      end();
      const d = "M99 525 L164 635 L101 599Z";
      path(d, "#71383a", ink, 17);
      path(d, "#267b77", "#f7b64b", 10);
      path(d, "#2f9a89", "#ffea9a", 3);
      path("M108 560 L108 594 L141 614Z", "#145564");
      bolt(99, 525, 6);
      bolt(164, 635, 6);
      bolt(101, 599, 5);
      for (let j = 0; j < 3; j++) {
        tr(148 + j * 16, 498 + j * 28, -0.5);
        path("M-10 6 L0 -4 L10 6 L10 -2 L0 -12 L-10 -2Z", "#ffdf7f", "#a05330", 2);
        end();
      }
      path("M32 601 L85 663 L132 693 L175 780 H52 Q27 780 27 755 V599Z", "#215664", ink, 5);
      path("M38 625 L78 671 L122 699 L155 772 H54 Q36 772 36 752Z", "#1b434f", "#e19148", 3);
      for (let j = 0; j < 3; j++) spark(56 + j * 13, 679 + j * 25, 5 + j * 2, "#f5ab5c");
      end();
    }
    rect(166, 763, 162, 27, 12, ink);
    rect(173, 770, 148, 4, 2, "#a45639");
    for (let x of [27, 513]) for (let y of [87, 773]) bolt(x, y, 6);
    for (let i = 0; i < 11; i++) {
      let y = 139 + 53 * i;
      dot(14, y, 5, ink);
      dot(14, y, 3.5, gold);
    }
  }
  function bumper(x, y, on, pulse, t) {
    tr(x, y, 0, 1 + pulse * 0.105);
    oval(1, 10, 46, 44, "#4c19295c");
    if (on || pulse) glow(0, 0, 81, "#caff8bb8");
    dot(0, 6, 44, ink);
    dot(0, 4, 40, "#a25537");
    dot(0, 0, 41, vert(-42, 86, "#fffac2", "#ffad36", "#cc5a31"), ink, 3.5);
    dot(0, 0, 34, "#67322c", ink, 2);
    dot(
      0,
      0,
      31,
      on ? vert(-29, 62, "#abf88e", "#1eb489", "#188279") : vert(-29, 62, "#ff9663", "#ed5142", "#b52a34"),
      "#ffdf78",
      2,
    );
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5;
      dot(37 * cos(a), 37 * sin(a), 2.25, on || j === Math.floor(t * 6) % 10 ? "#ffffd0" : "#bd6331");
    }
    print(0, 3, 25, "#902d33");
    print(0, 0, 25, on ? "#efffd3" : "#ffed9f");
    path("M-22 -14 Q-15 -25 -5 -25", null, "#fff7ca", 3);
    end();
  }
  function arm(i, u, active) {
    const [x, y, X, Y] = flipper(i, u),
      a = Math.atan2(Y - y, X - x);
    tr(x, y, a, 1, i ? -1 : 1);
    if (active) glow(70, 0, 79, "#fff470");
    const d =
      "M-14 -14 Q-23 0 -14 15 Q-4 23 22 17 L68 16 C79 25 96 23 99 14 Q119 0 101 -14 Q96 -25 69 -17 L13 -20 Q-7 -24 -14 -14";
    tr(0, 6);
    path(d, "#421e2c60");
    end();
    path(d, vert(-20, 42, "#ffeba8", "#e7b279", "#b8784f"), ink, 4);
    path(
      "M38 -18 L47 -11 L51 -17 L61 -9 L65 -16 Q93 -26 101 -14 Q119 0 100 14 Q95 25 67 16 L51 17 L47 10 L40 16 L33 9 L28 15Z",
      vert(-21, 44, "#97635a", "#684043", "#3b2534"),
    );
    path("M97 -17 Q85 -15 86 -8 M98 15 Q86 13 87 7", null, "#321c2b", 3);
    path("M-7 -11 Q3 -16 24 -12", null, cream, 4);
    bolt(0, 0, 8);
    end();
  }
  function marble(x, y, r) {
    oval(x + 1, y + r * 0.78, r * 0.99, r * 0.62, "#6e302c70");
    const g = c.createRadialGradient(x - r * 0.34, y - r * 0.47, 1, x, y, r);
    g.addColorStop(0, "#ffd2ce");
    g.addColorStop(0.27, "#ff7173");
    g.addColorStop(0.66, "#fb244a");
    g.addColorStop(1, "#ab0a40");
    dot(x, y, r, g, "#fff9c6", 2.5);
    dot(x - r * 0.33, y - r * 0.42, r * 0.25, "white");
  }
  function scene(ctx, base, g, fx, trail) {
    use(ctx);
    c.clearRect(0, 0, 540, 820);
    c.drawImage(base, 0, 0, 540, 820);
    const t = g.time,
      b = g.ball,
      p = g.phase,
      a = g.age;
    const hunting = p === "chase" || p === "release" || p === "hide";
    if (!g.freed && p !== "escaped" && p !== "lost") mouse(247 + sin(t * 1.9) * 5, 128 + sin(t * 4) * 2, 0, 1.24, t);
    if (g.open && !g.freed) {
      path("M158 150 H336", null, "#fff4a6", 7);
      glow(247, 152, 89, "#fffb87bf");
      for (let j = 0; j < 4; j++) {
        let y = 194 + j * 49 - ((t * 65) % 49);
        path("M222 " + y + " l25 -17 25 17", null, ink, 14);
        path("M222 " + y + " l25 -17 25 17", null, "#ffee71", 9);
      }
    }
    if (!g.open)
      for (let j = -2; j <= 2; j++) {
        dot(247 + 18 * j, 151, 7, ink);
        dot(247 + 18 * j, 151, 4, abs(j) === 2 ? "#e69241" : g.lit[[0, 2, 1][j + 1]] ? "#a7ff82" : "#ff7964");
      }
    for (let i = 0; i < 3; i++) {
      if (g.open && i === 2) continue;
      bumper(...pins[i], g.lit[i], g.flash[i], t);
    }
    for (let j = 0; j < 2; j++) arm(j, g.paws[j], p === "chase" && g.side === j && g.window);
    if (p === "tunnel") {
      let z = a / 0.58;
      const x = mirror(79 + 336 * z, g.from);
      glow(x, 449 - 264 * z - 181 * sin(PI * z), 52, "#ffcb62");
      spark(x, 449 - 264 * z - 181 * sin(PI * z), 13);
    }
    if (p === "ready" || p === "play" || p === "shoot") {
      // The launch track passes behind the upholstered back of the sofa.
      c.save();
      if (p === "shoot") {
        let clip = new Path2D();
        clip.rect(0, 0, 540, 820);
        clip.roundRect(64, 24, 366, 124, 22);
        c.clip(clip, "evenodd");
      }
      if (p === "ready") {
        glow(b.x, b.y, 41 + 6 * sin(t * 5), "#ffcc55");
        for (let i = 0; i < 3; i++) {
          let y = 615 - i * 46;
          path("M483 " + y + " l9 -8 9 8", null, i === Math.floor(t * 4) % 3 ? "#fffabb" : "#ef9f53", 5);
        }
      } else
        for (let j = 0; j < trail.length; j++) {
          c.globalAlpha = (0.42 * j) / trail.length;
          dot(...trail[j], (j * 10) / trail.length, "#ff5470");
        }
      c.globalAlpha = 1;
      marble(b.x, b.y, 13);
      c.restore();
    }
    for (let f of fx) {
      c.globalAlpha = min(1, f.life * 3);
      if (f.text) txt(f.text, f.x, f.y, 28, cream, ink, 6);
      else star(f.x, f.y, f.r * f.life, f.col);
    }
    c.globalAlpha = 1;
    if (hunting) {
      rect(27, 20, 436, 755, 48, "#26102f77");
      if (p === "chase") {
        const [x, y] = g.mouse;
        if (a > 1.31) {
          tr(mirror(172, g.side), 670);
          dot(
            0,
            0,
            45 + 11 * sin(a * 21),
            g.window ? "#ffdf6477" : "#f7cd642e",
            g.window ? "#fff6b3" : "#e7be64",
            5,
          );
          end();
        }
        glow(x, y, 76, "#ffefb4");
        tr(x, y + 3 * sin(t * 34), 0, g.facing, 1);
        mouse(0, 0, 0.16, 1.27, t);
        end();
        if (g.window) txt(g.side ? "RIGHT!" : "LEFT!", mirror(166, g.side), 575, 39, "#fff698", ink, 8);
      } else mouse(247, 122 + sin(t * 16) * 3, 0, 1.5, t);
    }
    function banner(y, label, sub) {
      rect(63, y - 36, 370, sub ? 105 : 72, 21, "#2b1c2b", ink, 6);
      rect(63, y - 39, 370, sub ? 105 : 72, 21, "#174d52", gold, 4);
      txt(label, 248, y - 1, 32, cream, ink, 4);
      if (sub) txt(sub, 248, y + 36, 19, gold, null, 0, "Round");
    }
    if (p === "release") banner(345, "Catch the mouse!", "Tap one paw when it lights up.");
    if (p === "hide")
      banner(353, "It got away!", 3 - g.passes + " more " + (g.passes === 2 ? "try" : "tries"));
    if (p === "drain")
      banner(
        380,
        g.freed ? "Too quick!" : "Ball lost",
        g.balls ? g.balls + (g.balls === 1 ? " ball left" : " balls left") : "No balls left",
      );
    if (p === "saved") banner(380, "Ball saved!");
    if (p === "escaped" || p === "lost") {
      // Nova watches the successful escape, right up to the last inch of tail.
      const u = min(1, a / 3.1),
        x = 45 + 470 * u,
        y = 566 + 16 * sin(u * PI) - 14 * abs(sin(u * PI * 6));
      c.globalAlpha = min(1, a * 4);
      rect(26, 18, 483, 774, 69, "#201325bd");
      txt("So close…", 269, 169, 49, cream, ink, 8);
      oval(269, 479, 192, 50, "#c25740", "#ffcb78", 6);
      face(250 + 37 * u, 380 + 22 * u, 1.61, (u - 0.5) * 0.34, u * 2 - 1, t, a > 2.81);
      paw(174, 465, 1.8);
      paw(353, 465, 1.8);
      if (u < 0.99) {
        tr(x, y, 0.12 * cos(u * PI * 6), 1.54);
        mouse(0, 0, 0, 1, t);
        end();
      }
      c.globalAlpha = 1;
    }
    if (p === "caught" || p === "won") ending(p === "won" ? 6 : a, g.caught, t);
  }
  function ending(t, i, clock) {
    const step = (a, b) => min(1, max(0, (t - a) / (b - a)));
    const ease = (a, b) => 0.5 - 0.5 * cos(PI * step(a, b));
    const up = ease(1.12, 1.68) - ease(3, 3.38),
      other = ease(3.52, 4.08) - ease(5, 5.5);
    const run = ease(1.72, 2.73),
      d = i ? -1 : 1;
    c.globalAlpha = step(0, 0.27);
    rect(26, 18, 483, 774, 69, "#201325aa");
    tr(267, 404, 0, 0.78 + 0.22 * ease(0, 0.43));
    oval(0, 88, 218, 126, "#602934", ink, 9);
    oval(0, 80, 218, 126, "#bf5340", "#f8a252", 6);
    oval(0, 81, 193, 102, "#cf6848", "#f7bf68", 3);
    for (let j = 0; j < 35; j++)
      dot(204 * cos((j * 2 * PI) / 35), 80 + 113 * sin((j * 2 * PI) / 35), 4, cream);
    oval(0, 12, 132, 112, "#ffe0a5", ink, 6);
    const look = d * (-1 + 2 * ease(3, 3.6)),
      dip = sin(step(2.9, 4.8) * PI);
    face(look * 18, -67 + dip * 25 + 8 * sin(clock * 3), 1.68, look * 0.16, look, clock, t < 0.67);
    for (let j of [-1, 1]) oval(76 * j, 119, 61, 19, "#61283666");
    if (t < 2.8) {
      tr(-d * (74 + 240 * run), 99 + 40 * run - 12 * abs(sin(PI * run * 4)), 0, -d, 1);
      mouse(0, 0, 0, 1.55, clock);
      end();
    }
    for (let j of [-1, 1]) {
      let y = (j === -d ? up : other) * 88;
      paw(j * 76, 86 - y, 2.04);
    }
    if (t > 2.85) {
      txt("?", look * 159, -165 + sin(t * 6) * 7, 84, gold, ink, 9);
    }
    if (t < 1.55) txt("Gotcha!", 0, -265, 53, "#ffe080", ink, 9);
    else if (t > 3.48) txt("Other paw?", 0, -265, 48, cream, ink, 8);
    if (t > 5) txt("She definitely had it.", 0, 261, 27, cream, ink, 6, "Round");
    end();
    c.globalAlpha = 1;
  }
  window.NovaArt = { scene, board, room, logo };
})();
