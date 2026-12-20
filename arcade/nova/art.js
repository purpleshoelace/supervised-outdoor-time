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
    v.addColorStop(0, "#130e2840");
    v.addColorStop(1, "#090a24ab");
    rect(-900, -540, 1800, 1080, 0, v);
    rect(-900, -540, 1800, 1080, 0, "#150d2b52");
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
  const navy = "#140f27",
    honey = "#ffcb68",
    ice = "#afffff";
  const accent = ["#42edee", "#ff6898"];
  const metal = (y, h) => vert(y, h, "#f4ffff", "#94ced2", "#506280", "#243350", "#9db7d1", "#e8ffff");
  const brass = (y, h) => vert(y, h, "#fff7ba", "#ffc96a", "#e68b40", "#a4482c", "#ffe493");
  const sides = (draw) => {
    for (let i = 0; i < 2; i++) {
      tr(i ? 494 : 0, 0, 0, i ? -1 : 1, 1);
      draw(i);
      end();
    }
  };
  function lamp(x, y, r, on, color) {
    dot(x, y + 0.7, r + 1.7, navy);
    dot(x, y, r + 0.35, on ? color : "#676280");
    dot(x, y, r * 0.68, on ? "#ffffe6" : "#292539");
  }
  function chevron(x, y, angle, color, sz = 1) {
    tr(x, y, angle, sz);
    path("M-12 7 V-1 L0 -9 L12 -1 V7 L0 0Z", color, navy, 2);
    end();
  }
  function rug() {
    // Night sky woven into the playfield, with an orbit of little brass stars.
    const weave =
      "M247 114 Q408 114 408 237 L395 286 Q390 325 356 377 Q319 437 367 534 L326 615 L247 668 L168 615 L127 534 Q175 437 138 377 Q104 325 99 286 L86 237 Q86 114 247 114Z";
    path(weave, vert(134, 548, "#20546b", "#166068", "#0e485f", "#1d3355"), "#080e25", 18);
    path(weave, null, "#b45450", 13);
    path(weave, null, "#f5bf63", 6);
    path(weave, null, "#68394a", 2);
    c.save();
    c.clip(new Path2D(weave));
    for (let i = 0; i < 32; i++) {
      tr(247, 493, (i * PI) / 16, 1, 1.55);
      path("M0 0 L-25 -320 L22 -320Z", i % 2 ? "#4df6cf13" : "#01253d14");
      end();
    }
    for (let r = 114; r < 335; r += 16) {
      oval(247, 493, r, r * 1.34, null, "#7bdac51a", 1.4);
    }
    for (let i = 1; i < 205; i++) {
      const x = 103 + ((i * 137) % 311),
        y = 159 + ((i * 313) % 469);
      if (i % 9) dot(x, y, 0.8 + 0.5 * sin(i * 41), "#fef4b174");
      else spark(x, y, (i % 4) + 2, "#edffbdac");
    }
    for (const [x, y, r] of [
      [201, 292, 6],
      [286, 246, 5],
      [303, 406, 6],
      [235, 232, 7],
      [187, 388, 5],
      [252, 604, 6],
    ])
      spark(x, y, r, "#ffc66d");
    c.restore();
    sides(() => {
      const scroll =
        "M88 333 Q125 346 154 404 Q181 456 149 451 Q134 447 146 433 M157 455 Q143 496 166 527 Q187 551 176 574 Q166 589 154 571";
      path(scroll, null, "#e9a058", 3);
      path(
        "M182 543 Q216 597 247 590 M185 565 Q219 609 247 599 M184 583 Q210 613 225 619",
        null,
        "#87d8bb",
        1.75,
      );
      for (let j = 0; j < 3; j++) {
        tr(185 + j * 16, 587 + j * 13, 0.3);
        path("M0 0 L6 8 L0 18 L-6 8Z", j % 2 ? "#ff7978" : "#ffc46a", navy, 1.5);
        end();
      }
    });
  }
  function cabinet() {
    // Layered veneer, screws, black rubber and a polished metal inner lip.
    for (const [n, k, col] of [
      [1, 6, navy],
      [4, 0, brass(4, 798)],
      [7, 0, "#733140"],
      [10, 0, "#af5941"],
      [15, 0, "#571f39"],
      [19, 0, brass(12, 776)],
      [22, 0, navy],
      [25, 0, "#66829a"],
      [28, 0, "#131329"],
    ]) {
      rect(
        n,
        n + k,
        540 - 2 * n,
        812 - 2 * n,
        [124 - n, 124 - n, 44 - n, 44 - n],
        col,
        navy,
        n === 1 ? 2 : 0.3,
      );
    }
    rect(
      29,
      31,
      437,
      748,
      [118, 118, 17, 17],
      vert(100, 667, "#20284a", "#602c52", "#361a40", "#121937"),
      navy,
      3,
    );
    for (let i = 0; i < 2; i++) {
      const x = i ? 527 : 13;
      for (let j = 0; j < 42; j++) rect(x - 3, 127 + j * 14, 6, 8, 3, j % 2 ? "#ffbb71" : "#783346");
      for (let y of [119, 726, 778]) bolt(x, y, 5.5);
    }
    rect(187, 8, 162, 8, 4, navy);
    for (let i = 0; i < 13; i++) dot(196 + i * 12, 12, 2.5, "#f39155");
  }
  function board(ctx) {
    use(ctx);
    cabinet();
    rug();
    // Underpasses and the two lighted tracks over the return lanes.
    sides((i) => {
      const wire = "M91 558 C91 507 50 470 50 335 V190 Q50 56 169 56 L247 55";
      const lift = "M105 415 Q89 381 64 335 Q50 306 50 259";
      const color = accent[i];
      path(wire, null, navy, 41);
      path(wire, null, i ? "#913d7a" : "#237f9d", 35);
      path(wire, null, i ? "#351d4b" : "#0c3556", 30);
      path(lift, null, navy, 55);
      path(lift, null, i ? "#e75b85" : "#59d9df", 49);
      path(lift, null, i ? "#542146" : "#14516b", 42);
      for (let j = 0; j < 6; j++) {
        const u = j / 6;
        tr(105 - 51 * u, 406 - 105 * u, -0.44);
        line(
          [
            [-18, 0],
            [18, 0],
          ],
          "#fff4db64",
          1.3,
        );
        end();
      }
      // Peripheral inlane, outlane and crossover.
      const wall = NovaTable.outer;
      line(wall, navy, 9);
      line(wall, "#9b7372", 5);
      line(wall, "#ffe1ac", 2);
      for (let j = 0; j < 6; j++) dot(47, 529 + j * 16, 2.2, "#cd605f");
      tr(51, 610);
      path("M-8 -9 L0 -3 L8 -9 V0 L0 7 L-8 0Z", "#ff8457", navy, 1.5);
      end();
      for (let j = 0; j < 3; j++) chevron(92 + j * 5, 572 + j * 20, PI - j * 0.21, "#a7b5ce", 0.62);
      for (let j = 0; j < 2; j++) {
        tr(j ? 13 : -13, 0);
        path(wire, null, navy, 8);
        path(wire, null, "#698aa1", 5);
        path(wire, null, "#c8ebfa", 2);
        end();
      }
      for (let j = 0; j < 5; j++) rect(34, 162 + j * 31, 32, 7, 3, i ? "#ed968a" : "#80ffee", navy, 2);
      for (const [x, y, k] of [
        [35, 254, 1],
        [66, 254, 1],
        [62, 404, 1],
        [146, 395, 1],
        [94, 343, 1],
      ]) {
        dot(x, y, k * 7.4, navy);
        bolt(x, y, 5);
      }
      const q = "M82 211 V299 Q83 324 106 334 Q132 346 147 396";
      path(q, null, navy, 12);
      path(q, null, "#657896", 8);
      path(q, null, "#c4f8fa", 3);
      const outside = "M61 407 C53 374 30 362 30 297";
      path(outside, null, navy, 10);
      path(outside, null, "#7d8ba2", 6);
      path(outside, null, ice, 2);
      const guide = NovaTable.inlane;
      line(guide, navy, 13);
      line(guide, "#9da9bc", 8);
      line(guide, "#ebffff", 3);
      for (let [x, y] of [
        [69, 545],
        [69, 594],
        [61, 407],
        [147, 396],
      ]) {
        dot(x, y, 9, navy);
        dot(x, y, 6.2, color);
        bolt(x, y, 4);
      }
      // Curved split-level apron, below the slings.
      path(
        "M31 661 Q50 700 107 711 L166 780 H42 Q28 779 28 753 Z",
        vert(666, 113, "#375474", "#1c2342"),
        navy,
        8,
      );
      path("M35 677 Q61 709 105 717 L147 773 H45 Q35 773 35 760Z", null, "#de985a", 3);
      for (let j = 0; j < 3; j++)
        path("M47 " + (741 + j * 8) + " h" + (24 + j * 8) + " l8 -3", null, "#6794ac", 2);
      spark(60, 717, 8, "#f6bd74");
      tr(107, 747, -0.24);
      star(0, 0, 17, color, navy, 3);
      star(0, 0, 9, cream);
      end();
      // Rubber bands suspended on studs and two lightning flashes.
      const s = NovaTable.sling;
      line(s, navy, 19);
      line(s, "#ce9b68", 13);
      line(s, "#fff4c1", 6);
      path(
        "M114 510 L169 611 L115 580Z",
        vert(512, 100, i ? "#ed6887" : "#3dbec2", i ? "#9f3263" : "#176e84", "#382139"),
        navy,
        3,
      );
      path("M118 538 L130 555 L125 555 L146 586 L125 571 L130 572 L120 563Z", cream, navy, 1.4);
      for (const [x, y] of s.slice(1)) {
        dot(x, y + 1, 10, navy);
        dot(x, y, 8, brass(y - 8, 16));
        bolt(x, y, 4);
      }
    });
    const shooter = "M492 737 V167 C492 84 430 52 354 55";
    for (const [w, col] of [
      [53, navy],
      [48, "#f6c77a"],
      [43, "#9f5538"],
      [38, navy],
      [32, "#30243c"],
    ])
      path(shooter, null, col, w);
    for (let j = 0; j < 17; j++) rect(477, 193 + j * 26, 30, 4, 1, "#663947");
    rect(476, 648, 33, 94, 8, navy, "#af6445", 3);
    rect(473, 745, 39, 38, 10, vert(745, 38, "#ffb486", "#ec5259", "#b01e39"), navy, 4);
    chevron(492, 764, 0, cream, 0.91);
    rect(154, 757, 186, 28, 14, navy, "#b1714a", 3);
    rect(176, 764, 142, 7, 3, "#02091b", "#534358", 2);
    for (let j = 0; j < 23; j++) dot(49 + j * 20, 793, 2.3, j % 2 ? "#f3a261" : "#71384a");
    sofa();
  }
  function sofa() {
    tr(247, 2, 0, 0.92, 0.88);
    c.translate(-247, 0);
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
    path(
      "M307 98 H394 L410 132 V150 Q410 159 400 159 H320 Q311 159 311 150 Z",
      vert(100, 59, "#93ca83", "#32674c"),
      ink,
      4,
    );
    path(
      "M307 96 Q307 86 319 86 H382 Q396 86 398 98 L409 128 Q411 137 400 137 H319 Q309 137 309 129 Z",
      vert(85, 52, "#c2de93", "#77b374"),
      ink,
      4,
    );
    path("M316 90 H368 L378 129 V154 H319 V129Z", "#ffc277", ink, 2);
    for (let i = 0; i < 4; i++)
      path("M" + (322 + i * 13) + " 91 l" + (3 + i * 2) + " 38 v28", null, i % 2 ? "#944152" : "#496086", 4);
    for (let y of [103, 118, 133, 146]) path("M319 " + y + " h" + (y < 118 ? 51 : 58), null, "#9a4852", 3);
    path(
      "M330 34 Q350 25 373 33 L385 87 Q399 109 397 131 L399 153 Q391 162 379 155 L376 129 L365 94 Q336 88 334 65Z",
      vert(34, 111, "#cf5455", "#9b3249"),
      ink,
      3,
    );
    path("M340 37 Q341 77 357 82 M353 36 Q355 74 371 83 L386 128 L389 152", null, "#ff8570", 4);
    path("M197 145 V129 Q197 88 247 89 Q297 88 297 129 V145", ink, "#275051", 5);
    path("M202 143 V130 Q202 94 247 94 Q292 94 292 130 V143", null, "#d1944e", 4);
    oval(247, 146, 50, 8, "#56263555");
    end();
  }
  function bumper(x, y, on, pulse, t) {
    tr(x, y, 0, 1 + 0.12 * pulse);
    const color = on ? "#64ffc5" : "#ff7774";
    glow(0, 0, 60 + pulse * 19, on ? "#13ffb678" : "#ff49776b");
    dot(1, 8, 42, "#130d2678");
    dot(0, 4, 39, navy);
    dot(0, 3, 36, metal(-32, 68));
    dot(0, -1, 36, brass(-37, 72), navy, 2.4);
    dot(0, -1, 30, navy);
    dot(
      0,
      -2,
      26,
      on ? vert(-29, 53, "#90ffb5", "#18bda5", "#107178") : vert(-29, 53, "#ffbb78", "#fe5567", "#b52b58"),
      cream,
      1.7,
    );
    print(0, 0, 21, on ? "#105c69" : "#b83651");
    print(0, -3, 21, on ? "#ffffeb" : "#fffacf");
    path("M-18 -13 Q-14 -24 -3 -24", null, "#fffdeb", 2.5);
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6,
        lit = on || j % 6 === Math.floor(t * 6) % 6;
      dot(33 * cos(a), 33 * sin(a) - 1, 2.05, lit ? "#fffce5" : "#a85830");
    }
    if (pulse) {
      c.globalAlpha = pulse;
      dot(0, 0, 36, null, color, 4);
      dot(0, 0, 40 + 16 * (1 - pulse), null, cream, 2);
      c.globalAlpha = 1;
    }
    end();
  }
  function arm(i, u, active) {
    const [x, y, X, Y] = flipper(i, u);
    tr(x, y, Math.atan2(Y - y, X - x), 1, i ? -1 : 1);
    if (active) glow(70, 0, 84, "#fff470");
    const d = "M0 -16 L86 -11 Q101 -10 100 0 Q101 11 86 12 L0 16 C-22 16 -22 -16 0 -16Z";
    tr(1, 7);
    path(d, "#050f247a", navy, 3);
    end();
    path(d, active ? "#ffe478" : vert(-15, 30, "#fff9ce", "#ffd888", "#ea8b46"), navy, 5);
    path(d, null, active ? cream : accent[i], 2.8);
    path(
      "M45 -12 L53 -6 L54 -11 L62 -5 L65 -11 L87 -9 Q98 -9 97 1 Q97 10 86 10 L65 11 L61 7 L58 10 L48 5 L49 10 L44 7Z",
      vert(-11, 23, "#a96859", "#714351", "#40253d"),
    );
    path("M95 -7 Q87 -7 86 -3 M95 6 Q87 6 86 3", null, "#311829", 2);
    path("M6 -10 L39 -9", null, cream, 3);
    dot(0, 0, 10, navy);
    bolt(0, 0, 7.5);
    end();
  }
  function steel(x, y, r, hot) {
    oval(x + 2, y + r * 0.68, r * 0.99, r * 0.7, "#040616aa");
    if (hot) glow(x, y, 23, "#84efffad");
    const gr = c.createLinearGradient(x - r * 0.35, y - r, x + r * 0.35, y + r);
    for (const [s, col] of [
      [0, "#edfefe"],
      [0.19, "#fff"],
      [0.39, "#a5dbfa"],
      [0.48, "#6792c8"],
      [0.51, "#203256"],
      [0.66, "#263750"],
      [0.85, "#81a8c8"],
      [1, "#fff9e6"],
    ])
      gr.addColorStop(s, col);
    dot(x, y, r + 1.8, navy);
    dot(x, y, r, gr, "#ecffff", 1.6);
    dot(x - r * 0.35, y - r * 0.5, r * 0.34, "#fff");
    oval(x + r * 0.51, y + r * 0.16, r * 0.14, r * 0.32, "#faffffcc");
    dot(x - r * 0.45, y + r * 0.17, r * 0.14, hot ? "#ffa6ba" : "#d0ffec");
  }
  function shooter(g) {
    const armed = g.phase === "ready" || g.phase === "saved",
      pull = armed ? g.power : 0;
    const y = 682 + 31 * pull;
    for (let j = 0; j < 8; j++) {
      const h = (741 - y) / 8;
      line(
        [
          [481, y + (j + 1) * h],
          [503, y + j * h + 2],
        ],
        "#39233c",
        6,
      );
      line(
        [
          [481, y + (j + 1) * h],
          [503, y + j * h + 2],
        ],
        "#ffc36b",
        3.5,
      );
    }
    rect(473, y - 2, 38, 9, 4, metal(y - 2, 10), navy, 2);
    for (let i = 0; i < 11; i++) {
      let lit = armed && (g.charging ? pull * 11 >= i : Math.floor(g.time * 8) % 11 === i);
      const yp = 616 - i * 38;
      if (lit) glow(492, yp, 27, "#ffbf55");
      chevron(492, yp, 0, lit ? "#fffbd0" : armed ? "#ce654c" : "#874852", 0.8);
    }
  }
  function constellation(g) {
    const t = g.time;
    const primary = g.live.find((b) => b.mode === "field");
    const look = primary ? (primary.x - 247) / 195 : sin(t * 1.3) * 0.65;
    // Nova peeks over the illuminated feature insert.
    glow(247, 486, 94, g.multi ? "#ffa93899" : "#39ced568");
    dot(247, 492, 65, navy, "#cd8049", 4);
    dot(247, 492, 60, "#2d2852", "#ffdb89", 2);
    for (let j = 0; j < 17; j++) {
      const a = PI * (j / 16 - 1);
      lamp(247 + 63 * cos(a), 492 + 63 * sin(a), 2.4, g.multi || j % 5 === Math.floor(7 * t) % 5, honey);
    }
    face(247, 486, 0.51, 0.045 * sin(t * 2), look, t);
    const color = g.multi ? honey : g.open ? "#afffd2" : cream;
    const band = "M166 514 Q247 490 328 514 L322 545 Q247 526 172 545Z";
    path(band, "#642544", navy, 8);
    path(band, g.multi ? "#ad3140" : vert(503, 36, "#aa4752", "#762440"), "#ffcb64", 3);
    const word = g.freed
      ? "MOUSE"
      : g.open
        ? "SOFA SHOT"
        : g.multi
          ? "JACKPOT"
          : g.unlocked
            ? "RAMPS"
            : "MULTIBALL";
    const d = word.length;
    for (let i = 0; i < d; i++) {
      const a = (i - (d - 1) / 2) * 0.047;
      tr(247 + 292 * sin(a), 519 + 292 * (1 - cos(a)), a);
      txt(word[i], 0, 0, 18, color, navy, 3);
      end();
    }
    for (let i of [-1, 1]) paw(247 + i * 47, 505, 0.395);
    for (let j = 0; j < 3; j++) {
      const lit = g.lit[[0, 2, 1][j]],
        x = 221 + j * 26;
      dot(x, 553, 11, navy, lit ? "#b1ffbc" : "#bc8469", 2);
      print(x, 553, 8.6, lit ? "#5bffbf" : "#ac6b66");
    }
  }
  function inserts(g) {
    const t = g.time;
    for (let j = 0; j < 4; j++) {
      const x = NovaTable.lanes[j],
        y = 178;
      const target = (g.phase === "ready" || g.phase === "shoot") && j === g.target;
      const aim = g.charging && g.aim === j;
      const lit = g.letters[j] || g.laneFlash[j] > 0.4;
      if (target || lit || aim) glow(x, y, 40, target ? "#ffac4fca" : "#55feeab0");
      tr(x, y, 0, aim ? 1.11 : 1);
      dot(0, 0, 20, navy);
      dot(0, 0, 16.7, target ? "#ffbd52" : lit ? "#6dffcd" : "#172540", target || lit ? cream : "#80a1b2", 2);
      txt("NOVA"[j], 0, 1, 21, target || lit ? navy : "#fcdd96");
      if (target) {
        for (let i of [-1, 1]) spark(i * 23, 0, 4 + sin(8 * t), cream);
      }
      if (aim) chevron(0, 28, 0, ice, 0.72);
      end();
    }
    sides((i) => {
      const col = accent[i],
        lit = g.ramps[i],
        flash = g.rampFlash[i];
      const step = Math.floor((t * (g.multi ? 13 : 7)) % 12);
      for (let j = 0; j < 10; j++) {
        const x = 50 + max(0, 3 - j) * 10,
          y = 472 - j * 35;
        const hot = lit || flash > 0 || step === j;
        lamp(x, y, 3.3, hot, col);
      }
      for (let j = 0; j < 3; j++) {
        const on = lit || Math.floor(t * 5) % 3 === j;
        const x = 106 - 12 * j,
          y = 402 - 22 * j;
        if (on) glow(x, y, 22, col + "b8");
        chevron(x, y, -0.45, on ? cream : col, 1.04);
      }
      for (let j = 0; j < 2; j++) chevron(137 + 14 * j, 453 + 25 * j, -0.53, lit ? "#7efec7" : col, 0.88);
      // A banked ramp lights its star permanently.
      dot(101, 440, 16, navy, lit ? cream : col, 2);
      star(101, 440, 12, lit ? "#ffdb78" : "#373856", lit ? "#fdf1b8" : col, 1.5);
      if (lit || flash) glow(101, 440, 23, "#fffb9d75");
      if (g.roll[i]) glow(92, 569, 46, col + "c4");
      const s = g.sling[i];
      if (s) {
        c.globalAlpha = s;
        line(NovaTable.sling, cream, 7);
        glow(141, 561, 60, col);
        c.globalAlpha = 1;
      }
      for (let j = 0; j < 6; j++)
        lamp(i ? -33 : 13, 178 + 100 * j, 3, g.multi || j === Math.floor(t * 5) % 6, col);
    });
    if (g.open && !g.freed) {
      glow(247, 143, 80, "#ffbe5adb");
      line(
        [
          [193, 139],
          [301, 139],
        ],
        "#fff5b6",
        5,
      );
      for (let j = 0; j < 4; j++) {
        const y = 192 + j * 38 - ((t * 67) % 38);
        chevron(247, y, 0, "#fff291", 1.4);
      }
    } else if (g.unlocked && !g.freed) {
      tr(247, 385);
      dot(0, 0, 36, "#212948", "#7fd0c2", 2);
      for (let j of [-1, 1]) {
        tr(0, 0, 0, j, 1);
        chevron(20, 5, 2, accent[j === 1 ? 1 : 0], 0.98);
        end();
      }
      star(0, 0, 10, honey);
      end();
    }
    // The spinner replaces the center pop when multiball starts.
    if (g.unlocked && !g.freed) {
      const y = 340;
      line(
        [
          [188, y],
          [306, y],
        ],
        navy,
        8,
      );
      line(
        [
          [188, y],
          [306, y],
        ],
        "#cbdbe7",
        3,
      );
      for (let x of [189, 305]) {
        dot(x, y, 7, navy);
        bolt(x, y, 5);
      }
      tr(247, y, 0, 1, max(0.13, abs(cos(g.spinner))));
      rect(-47, -12, 94, 24, 4, brass(-12, 24), navy, 3);
      rect(-42, -9, 84, 18, 3, g.open ? "#9a3043" : "#162b48");
      if (g.open) txt("SOFA", 0, 1, 16, cream, null, 0, "Round");
      else for (let i of [-1, 0, 1]) star(23 * i, 0, 7, i === 0 ? honey : accent[i === 1 ? 1 : 0]);
      end();
    }
    const saved = g.multi ? g.multiSave : g.save;
    const ready = g.phase === "ready";
    const color = saved > 0 ? "#90ffbe" : g.tilt ? "#ff7390" : "#ffd597";
    if (saved > 0 || g.tilt || ready || g.combo > 1 || g.open) {
      const label = g.freed
        ? g.phase === "caught" || g.phase === "won"
          ? "CAUGHT!"
          : "MOUSE RUN"
        : g.tilt
          ? "TILT"
          : g.charging
            ? "POWER " + Math.round(g.power * 100) + "%"
            : ready
              ? "BALL  " + (4 - g.balls)
              : saved > 0
                ? "SAVE  " + Math.ceil(saved) + "s"
                : g.open
                  ? "SHOOT SOFA"
                  : g.combo + "× COMBO";
      rect(179, 766, 136, 21, 8, navy);
      txt(label, 247, 777, 16, color, null, 0, "Round");
    }
  }
  function scene(ctx, base, g, fx) {
    use(ctx);
    c.clearRect(0, 0, 540, 820);
    c.drawImage(base, 0, 0, 540, 820);
    const t = g.time,
      p = g.phase,
      a = g.age,
      hunting = ["chase", "release", "hide"].includes(p);
    if (!g.freed && p !== "escaped" && p !== "lost")
      mouse(247 + sin(t * 1.9) * 4, 113 + sin(t * 4) * 2, 0, 1.17, t);
    shooter(g);
    constellation(g);
    inserts(g);
    for (let i = 0; i < (g.unlocked ? 2 : 3); i++) bumper(...pins[i], g.lit[i], g.flash[i], t);
    for (let i = 0; i < 2; i++) arm(i, g.paws[i], p === "chase" && g.side === i && g.window);
    for (const f of fx) {
      c.globalAlpha = min(1, f.life * 4);
      if (f.text) txt(f.text, clampText(f.x), f.y, 19, cream, navy, 4, "Round");
      else star(f.x, f.y, f.r * f.life, f.col);
    }
    c.globalAlpha = 1;
    if (!g.freed)
      for (const b of g.live) {
        if (b.mode === "feed" || (b.mode === "shoot" && b.y < 132 && b.x > 76 && b.x < 413)) continue;
        if (b.mode === "shooter") glow(b.x, b.y, 36 + 5 * sin(t * 6), "#ffc150ac");
        if (b.mode === "wire" && b.y < 125 && b.x > 87 && b.x < 407) continue;
        const length = b.trail.length;
        for (let j = 1; j < length; j++) {
          const f = j / length;
          c.globalAlpha = f * 0.64;
          line([b.trail[j - 1], b.trail[j]], g.multi ? "#ffba52" : "#65eaff", 3 + 11 * f);
        }
        c.globalAlpha = 1;
        steel(b.x, b.y, b.r + 0.6, g.multi || b.mode === "wire");
      }
    function clampText(x) {
      return min(411, max(75, x));
    }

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
