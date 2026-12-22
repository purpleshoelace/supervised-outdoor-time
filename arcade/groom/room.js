// The close-up keeps a few familiar objects from each room. Paint the
// out-of-focus planes at low resolution just once when framing the shot.
window.paintGroomRoom = function (ctx, place, bounds) {
  "use strict";
  const { x, y, w, h } = bounds;
  const { PI, sin, cos, floor, ceil, max, min } = Math;
  const left = x - 40, top = y - 40, right = x + w + 40, bottom = y + h + 40;
  const width = right - left, height = bottom - top;
  let g = ctx, seed = 752;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  function gradient(value, colors) {
    colors.forEach((c, i) => value.addColorStop(i / (colors.length - 1), c));
    return value;
  }
  const shade = (y1, y2, ...colors) => gradient(g.createLinearGradient(0, y1, 0, y2), colors);
  const glow = (x, y, r, ...colors) => gradient(g.createRadialGradient(x, y, 0, x, y, r), colors);
  function rect(x, y, w, h, color, r) {
    g.fillStyle = color;
    if (!r) return g.fillRect(x, y, w, h);
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function oval(x, y, w, h, color, a = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, a, 0, 2 * PI);
    g.fillStyle = color;
    g.fill();
  }
  function draw(d, fill, edge, weight) {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (edge) {
      g.strokeStyle = edge;
      g.lineWidth = weight;
      g.stroke(p);
    }
    return p;
  }
  function local(x, y, angle, paint) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    paint();
    g.restore();
  }
  function soft(pitch, paint) {
    const c = document.createElement("canvas");
    c.width = ceil(width / pitch);
    c.height = ceil(height / pitch);
    g = c.getContext("2d");
    g.scale(c.width / width, c.height / height);
    g.translate(-left, -top);
    paint();
    g = ctx;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "low";
    g.drawImage(c, left, top, width, height);
  }

  function leaves(x, y, radius, colors) {
    for (let i = 0; i < 55; i++) {
      const a = rand() * 2 * PI, d = radius * rand() ** .5;
      const size = radius * (.08 + rand() * .26);
      const px = x + cos(a) * d, py = y + sin(a) * d * .82;
      const n = min(1, max(0, .5 + (py - y) / radius * .62 + .52 * (rand() - .5)));
      oval(px, py, size, size * .86, colors[floor(n * (colors.length - .01))]);
    }
  }

  function garden(outside) {
    rect(left, top, width, height, shade(-550, 250, "#81cecd", "#ffefbc", "#ffdc9e"));
    // The warm rim of the fig tree framing the window.
    for (const [x, y, r] of [[-110, -181, 305], [253, 127, 246], [650, -6, 288],
      [1296, -220, 353], [1060, -508, 213], [1621, -120, 355]]) {
      leaves(x, y, r, ["#ffec99", "#e1e581", "#b7d574", "#93c179", "#65a980"]);
    }
    if (outside) {
      for (let i = floor(left / 103); i < right / 103; i++) {
        const y = 84 + 9 * sin(i * 3.31);
        rect(i * 103, y, 101, 382, shade(y, 410, "#edbb87", "#bb7d5e", "#91585c"), 14);
        rect(i * 103 + 4, y + 3, 91, 9, "#ffe4a5", 5);
      }
      rect(left, 152, width, 42, "#da996b");
      rect(left, 150, width, 7, "#ffd38d");
      draw("M1218 -550 Q1024 -136 1059 179 Q1062 325 985 403 H1219 Q1092 70 1367 -550Z", "#704753");
      for (let i = floor(left / 233); i < right / 233 + 1; i++) {
        leaves(i * 233, 338 + sin(i * 2.56) * 52, 169, ["#d0d858", "#88bc59", "#5ea568", "#3f8a65", "#256867"]);
      }
      leaves(1122, -89, 259, ["#bbd661", "#97cd65", "#66b575", "#469d74", "#32836e"]);
    }
    for (let i = 0; i < 134; i++) {
      oval(rand() * 1640 - 251, rand() * 666 - 478, 6 + 27 * rand(), 6 + 23 * rand(), "#ffffd54d");
    }
    rect(left, top, width, height, glow(143, -136, 894, "#ffffdaef", "#fff4bf54", "#ffdf9000"));
  }

  function interior() {
    garden(false);
    // The deep sill, painted mullions and folded curtains.
    for (const x of [-241, 146, 546]) rect(x, top, 22, 193 - top, "#fffcdf");
    rect(-245, -179, 813, 20, "#fffde1");
    rect(-251, 143, 918, 75, "#fff3cc");
    rect(left, top, -246 - left, height, "#c99a74");
    rect(564, top, right - 564, height, shade(-466, 360, "#c77d6b", "#ffc58d", "#c6735b"));
    for (let i = 0; i < 6; i++) {
      const x = 503 + i * 36;
      draw(`M${x} ${top} q-12 275 42 ${200 - top} h87 L${x + 53} ${top}Z`,
        i % 2 ? "#ebb481" : "#ffda9c");
    }
    // A little framed landscape.
    local(977, -193, -.017, () => {
      rect(-184, -146, 384, 293, "#b76a50", 6);
      rect(-188, -154, 382, 291, "#925246", 6);
      rect(-169, -136, 344, 252, "#fff2ce");
      rect(-142, -110, 288, 200, shade(-110, 68, "#7faba7", "#ffd8a9"));
      oval(47, -45, 34, 34, "#ffefbb");
      draw("M-142 -1 Q-64 -63 23 19 Q70 28 146 -10 V90 H-142Z", "#789e83");
      draw("M-142 44 Q-19 -4 146 62 V90 H-142Z", "#436969");
    });
    rect(1179, 219, 450, 420, "#8f4a47");
    rect(1172, 208, 456, 26, "#bd7256", 11);
    // A reading lamp and a few rounded leaves, kept well behind the ears.
    local(1292, 104, 0, () => {
      rect(-11, -59, 22, 158, "#8e5840");
      oval(0, 93, 81, 16, "#714039");
      draw("M-76 -163 H76 L121 -12 Q0 9 -121 -12Z", shade(-166, 7, "#ffe7a9", "#fff6c8"));
      oval(0, -12, 121, 17, "#ffc981");
      oval(0, -45, 271, 266, glow(0, -45, 265, "#ffef9e88", "#ff9e3500"));
    });
    local(796, 158, 0, () => {
      for (let i = -3; i <= 3; i++) {
        local(0, 0, i * .43, () => {
          const length = 84 + rand() * 62;
          rect(-3, -113, 6, 127, "#5d7b4a");
          oval(0, -length, 24 + 17 * rand(), 73, i % 2 ? "#497a57" : "#759749");
          oval(-4, -length, 4, 60, "#eaf09f55");
        });
      }
      draw("M-61 -10 H61 L42 110 H-42Z", "#cb6650");
      rect(-66, -21, 132, 30, "#e58c62", 7);
    });
    rect(left, top, width, height, glow(92, -42, 1087, "#fffed3ae", "#fff8c14c", "#fbc47500"));
  }

  function pillow(x, y, angle, pattern) {
    local(x, y, angle, () => {
      const shape = "M-270 -120 Q-317 -200 -207 -165 Q-35 -206 184 -171 Q297 -202 260 -131 Q313 29 250 148 Q287 198 183 172 Q4 215 -207 169 Q-287 203 -255 123 Q-300 -23 -270 -120Z";
      const p = draw(shape, shade(-191, 185, "#fff4ce", "#ffe9c4", "#dec2a7", "#926972"), "#74516042", 9);
      g.clip(p);
      if (pattern === "orange") {
        for (let i = -3; i <= 3; i++) {
          for (let j = -2; j <= 2; j++) {
            local(114 * i + 51 * (j % 2), 117 * j, sin(i + j) * .5, () => {
              oval(0, 0, 37, 38, "#ee8541");
              oval(-11, -12, 16, 16, "#ffb453");
              oval(17, -42, 21, 10, "#458675", -.5);
            });
          }
        }
      }
      if (pattern === "check") {
        for (const i of [-1, 1]) {
          rect(i * 143 - 19, -220, 38, 440, i === -1 ? "#a76151" : "#8894a7");
          rect(-340, i * 108 - 15, 680, 30, "#98776294");
          rect(i * 186, -220, 6, 440, "#624f60");
          rect(-340, i * 73, 680, 6, "#624f60");
        }
      }
      draw("M-270 -181 Q-221 -149 -158 -98 Q-212 -127 -240 -104 Q-277 0 -231 137 L-178 112 L-268 188 L-315 -187Z", "#ac677738");
      draw("M241 -158 Q245 -104 179 -78 L258 -103 Q200 23 132 128 Q220 90 268 38 L289 -186Z", "#72416a24");
      draw("M-254 -135 C-149 -196 75 -156 216 -151", null, "#ffffdf92", 8);
    });
  }

  function couch() {
    rect(left, 308, width, 305, "#486756");
    for (let i = floor(left / 687); i <= ceil(right / 687); i++) {
      local(i * 687 + 281, 186 + 16 * sin(1.6 * i), .021 * cos(4 * i), () => {
        draw("M-352 404 Q-391 -34 -286 -50 Q-10 -87 293 -50 Q385 -26 350 404Z",
          shade(-67, 364, "#bac588", "#9ab67d", "#699569", "#416e59", "#284b47"), "#6c885c", 7);
        draw("M-344 249 Q-365 1 -288 -26 Q-55 -72 295 -28 Q355 -11 343 239",
          null, "#375d4d62", 10);
        draw("M-343 221 Q-356 -15 -288 -36 Q-45 -78 298 -36 Q345 -21 344 160",
          null, "#fff6bf85", 8);
      });
    }
    pillow(11, 362, -.15, "orange");
    // Navy five-point cushion from the window end of the sectional.
    local(1151, 341, .26, () => {
      draw("M-44 -134 Q0 -271 44 -134 Q61 -90 94 -80 Q253 -66 143 18 Q98 49 119 110 Q159 228 34 155 Q0 133 -43 158 Q-163 229 -120 103 Q-102 53 -146 17 Q-247 -66 -94 -80 Q-61 -90 -44 -134Z",
        glow(-56, -127, 297, "#6279a2", "#344973", "#252d55"), "#2d3c62", 8);
      for (let i = 0; i < 5; i++) {
        local(0, 0, 2 * PI * i / 5, () => {
          draw("M-42 -107 Q-31 -171 0 -172", null, "#bdcff756", 9);
          draw("M0 -114 L5 -95 L18 -90 L5 -85 L0 -67 L-5 -85 L-18 -90 L-5 -95Z", "#b6c8e9");
        });
      }
    });
    rect(left, top, width, height, glow(25, 26, 1121, "#ffedac9e", "#fff6bc30", "#ffc98c00"));
  }

  function bed(sage) {
    rect(-151, 87, 1482, 530, shade(87, 500, ...(sage ? ["#f3b974", "#a35e46"] : ["#676079", "#403649"])), 46);
    rect(-130, 91, 1430, 9, "#ffdeb65e");
    for (let i = 0; i < 6 && !sage; i++) {
      oval(25 + i * 242, 149, 17, 17, "#423449");
      oval(25 + i * 242, 142, 9, 7, "#796985");
    }
    pillow(162, 378, .16);
    pillow(625, 362, -.07);
    pillow(1108, 395, -.15);
    if (sage) pillow(1056, 453, .21, "check");
    else pillow(932, 500, .15);
    rect(left, top, width, height, glow(64, -91, 997, "#fffac4b2", "#fff5b92d", "#ffca8600"));
  }

  function stitchedCover(sage, plaid) {
    const red = !sage && !plaid;
    const color = plaid ? ["#a3354b", "#df6c63", "#d65b5d", "#90344e", "#622d43"] :
      sage ? ["#69886b", "#b4c996", "#ced5a8", "#83a58a", "#497369"] :
        ["#b67869", "#fce5c0", "#fbe3bc", "#d48a7e", "#a55657"];
    g.save();
    g.beginPath();
    g.moveTo(left, bottom);
    const fold = x => 469 + 12 * sin(x * .009) - 5 * cos(x * .021);
    for (let x = left; x <= right + 8; x += 8) g.lineTo(x, fold(x));
    g.lineTo(right + 8, bottom);
    g.closePath();
    g.clip();
    rect(left, 420, width, height, shade(436, 1110, ...color));
    // Sloping, gently undulating warp and weft. Each band recedes toward
    // the same vanishing point instead of flattening out behind the paws.
    function across(y, size, tint) {
      g.beginPath();
      for (let i = 0; i <= 1; i++) {
        const count = ceil(width / 12);
        for (let j = 0; j <= count; j++) {
          const x = left + 12 * (i ? count - j : j);
          const ripple = sin(x * .011 + y * .003) * 6 + 3 * cos(x * .021) + .045 * (x - 680);
          g.lineTo(x, y + ripple + i * size);
        }
      }
      g.fillStyle = tint;
      g.fill();
    }
    function down(x, size, tint) {
      g.beginPath();
      for (let i = 0; i <= 1; i++) {
        const count = ceil((bottom - 423) / 14);
        for (let j = 0; j <= count; j++) {
          const y = 423 + 14 * (i ? count - j : j);
          const s = 1 + (y - 450) / 873;
          g.lineTo(490 + (x - 490 + i * size) * s + 6 * sin(y * .026 + x * .013), y);
        }
      }
      g.fillStyle = tint;
      g.fill();
    }
    if (plaid) {
      for (let i = floor((left - 200) / 154); i < (right + 230) / 154; i++) {
        const x = i * 154 + 30;
        down(x, 47, i % 2 ? "#66163e60" : "#ffa2776b");
        down(x + 60, 6, "#ffe5a797");
        down(x + 73, 2.5, "#ffdf9875");
      }
      for (let j = -1, y = 424; y < bottom + 185; j++, y += 74 + j * 10) {
        across(y, 29 + j * 2, j % 2 ? "#63133d60" : "#ffa97981");
        across(y + 39 + j * 3, 3 + j * .5, "#ffebac95");
      }
    } else {
      for (let i = floor(left / 256) - 1; i < right / 256 + 2; i++) {
        down(i * 256, 7, "#3b2c4216");
        down(i * 256 + 7, 3, "#fffae641");
      }
      for (let y = 561; y < bottom; y += 182) {
        across(y, 6, "#6b476022");
        across(y + 6, 4, "#fff9de6a");
      }
      if (red) {
        across(675, max(310, bottom - 535), shade(668, 1050, "#c94a50", "#a82b43", "#762943"));
        for (let i = 0; i < 3; i++) across(699 + i * 11, i === 2 ? 6 : 3, "#ffc17cb3");
      }
    }
    for (let i = floor(left / 321); i <= ceil(right / 321); i++) {
      local(i * 321 + 98, 534 - 30 * sin(i * 5), .08 * cos(i), () => {
        draw("M-8 -88 Q-21 27 54 121 Q19 61 18 -88Z", shade(-43, 122, "#46234344", "#78294800"));
        draw("M-8 -52 Q-34 34 50 101 Q-74 41 -50 -35Z", shade(-43, 101, "#ffdd9a47", "#ffd79f00"));
      });
    }
    rect(left, top, width, height, glow(154, 499, 1043, "#ffdf8572", "#ffcc7500"));
    rect(left, top, width, height, shade(681, 1431, "#36173600", "#3012335b"));
    g.restore();
  }

  function lawn() {
    rect(left, 402, width, height, shade(402, 1233, "#79ab58", "#c1cf65", "#89b860", "#429468", "#256260"));
    const grass = ["#e7ed8359", "#ffe69b8f", "#58a05670", "#4d976a64"];
    for (let i = 0; i < 490; i++) {
      const x = left + width * rand(), y = 418 + (bottom - 418) * rand();
      const s = .32 + .001 * (y - 365);
      oval(x, y, 52 * s, 9 * s, grass[i % 4], .12 * sin(i * 7));
      if (i % 4 === 0) local(x, y, .3 * sin(i), () => {
        g.scale(s, s);
        draw("M0 0 Q-7 -19 -27 -27 Q-9 -25 0 -10 Q-5 -33 9 -46 Q3 -26 9 -11 Q21 -31 41 -29 Q22 -23 14 -2Z", grass[i % 3 + 1]);
      });
    }
    for (const [x, y, size] of [[-89, 708, 20], [76, 568, 17], [973, 806, 27], [1154, 763, 24], [102, 760, 27], [17, 809, 32], [76, 893, 36], [267, 962, 36], [1305, 730, 23]]) {
      oval(x, y + size * .6, size * 1.9, size * .52, "#2f6f584d");
      for (let i = 0; i < 6; i++) {
        const a = PI * i / 3 + size;
        oval(x + size * cos(a), y + size * .52 * sin(a), size * .83, size * .42, "#fff8ce", .7 * sin(2 * a));
      }
      oval(x, y, size * .61, size * .47, "#f6a441");
      oval(x - 3, y - 4, size * .39, size * .24, "#ffda54");
    }
    rect(left, top, width, height, glow(86, 450, 891, "#ffe0977a", "#ffe08900"));
  }

  ctx.save();
  if (place === "yard") {
    soft(9, () => garden(true));
    lawn();
  } else {
    soft(9, interior);
    const sage = place === "quilt", plaid = !sage && place !== "duvet";
    soft(4.2, () => plaid ? couch() : bed(sage));
    stitchedCover(sage, plaid);
  }
  // Sunlight falls across the plane of focus from the window on the left.
  rect(left, top, width, height, gradient(g.createLinearGradient(240, 590, 745, 172),
    ["#ffce6800", "#fff6b72b", "#ffec9600", "#fff8bf12", "#fff7b900"]));
  ctx.restore();
};
