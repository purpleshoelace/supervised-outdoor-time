// A 540 × 820 cabinet. All geometry and velocities use table units and seconds.
(() => {
  const { min, max, abs, hypot, cos, sin, PI } = Math;
  const clamp = (x, lo = 0, hi = 1) => max(lo, min(x, hi));
  const mix = (a, b, t) => a + (b - a) * t;
  const mirror = (x, i) => (i ? 494 - x : x);
  const pins = [
    [155, 251],
    [339, 251],
    [247, 355],
  ];
  const lanes = [132, 208, 286, 362];
  const sling = [
    [114, 510],
    [169, 611],
    [115, 580],
    [114, 510],
  ];
  const inlane = [
    [69, 545],
    [69, 592],
    [75, 615],
    [87, 638],
    [105, 658],
    [134, 677],
  ];
  const outline = [
    [247, 134],
    [131, 134],
    [107, 140],
    [88, 155],
    [77, 176],
    [75, 202],
    [75, 301],
    [82, 321],
    [102, 337],
    [126, 355],
    [147, 396],
  ];
  const outer = [
    [62, 387],
    [40, 414],
    [32, 452],
    [32, 613],
    [38, 646],
    [56, 687],
    [114, 766],
  ];
  const leftRamp = [
    [61, 408],
    [42, 361],
    [42, 309],
  ];
  const rails = [];
  for (const side of [0, 1]) {
    for (const [points, r, kind] of [
      [outline, 3, "rail"],
      [outer, 3, "rail"],
      [inlane, 5, "guide"],
      [leftRamp, 5, "rail"],
      [sling, 6, "sling"],
    ]) {
      for (let j = 1; j < points.length; j++) {
        const [x, y] = points[j - 1],
          [X, Y] = points[j];
        rails.push([
          mirror(x, side),
          y,
          mirror(X, side),
          Y,
          r,
          kind === "sling" && j !== 1 ? "rubber" : kind,
          side,
        ]);
      }
    }
  }
  // Rails above the playfield. The wireform is also used to draw the actual ball path.
  const rampRoute = [
    [105, 414],
    [86, 374],
    [65, 338],
    [52, 298],
    [50, 243],
    [51, 190],
    [57, 147],
    [76, 109],
    [109, 77],
    [145, 62],
    [205, 54],
    [285, 54],
    [349, 62],
    [385, 77],
    [418, 109],
    [437, 147],
    [443, 190],
    [444, 243],
    [444, 319],
    [441, 389],
    [431, 451],
    [411, 505],
    [404, 558],
  ];
  const distance = [0];
  for (let j = 1; j < rampRoute.length; j++) {
    const [x, y] = rampRoute[j - 1],
      [X, Y] = rampRoute[j];
    distance.push(distance[j - 1] + hypot(X - x, Y - y));
  }
  function onWire(u, side) {
    const d = clamp(u) * distance[distance.length - 1];
    let j = 1;
    while (distance[j] < d) j++;
    const v = (d - distance[j - 1]) / (distance[j] - distance[j - 1]);
    return [
      mirror(mix(rampRoute[j - 1][0], rampRoute[j][0], v), side),
      mix(rampRoute[j - 1][1], rampRoute[j][1], v),
    ];
  }
  const length = 88,
    stroke = 0.955;
  function flipper(i, lift) {
    const a = 0.462 - lift * stroke;
    return [mirror(134, i), 690, mirror(134 + length * cos(a), i), 690 + length * sin(a)];
  }
  // Resolve a circular ball against a capsule. Relative velocity includes the surface's
  // motion, tangential friction and spin. Paws taper from the pivot toward the tip.
  function contact(b, x, y, X, Y, r, bounce, omega = 0, friction = 0.035, tip = r, kick = 0) {
    const dx = X - x,
      dy = Y - y,
      l2 = dx * dx + dy * dy;
    let u = l2 ? clamp(((b.x - x) * dx + (b.y - y) * dy) / l2) : 0;
    if (tip !== r) u = clamp(u + ((tip - r) * (r + b.r)) / l2);
    const nx = b.x - x - dx * u,
      ny = b.y - y - dy * u,
      R = mix(r, tip, u) + b.r;
    const d2 = nx * nx + ny * ny;
    if (d2 >= R * R || !d2) return 0;
    const d = Math.sqrt(d2),
      a = nx / d,
      h = ny / d;
    b.x += a * (R - d);
    b.y += h * (R - d);
    const vx = b.vx + omega * (dy * u + h * (R - b.r)),
      vy = b.vy - omega * (dx * u + a * (R - b.r));
    const approach = -(a * vx + h * vy);
    if (approach <= 0) return 0;
    const impulse = (1 + (approach < 56 ? 0 : bounce)) * approach + kick;
    const slip = -h * vx + a * vy - b.spin * b.r;
    const drag = clamp(-slip / 3.5, -friction * impulse, friction * impulse);
    b.vx += impulse * a - drag * h;
    b.vy += impulse * h + drag * a;
    b.spin -= (2.5 * drag) / b.r;
    return approach;
  }
  function pair(a, b) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.sqrt(dx * dx + dy * dy);
    if (!d || d >= a.r + b.r) return false;
    const nx = dx / d,
      ny = dy / d,
      delta = (a.r + b.r - d) * 0.5;
    a.x -= nx * delta;
    a.y -= ny * delta;
    b.x += nx * delta;
    b.y += ny * delta;
    const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (v <= 0) return false;
    a.vx -= nx * v * 0.96;
    a.vy -= ny * v * 0.96;
    b.vx += nx * v * 0.96;
    b.vy += ny * v * 0.96;
    return v > 140;
  }
  const ball = () => ({
    x: 492,
    y: 669,
    vx: 0,
    vy: 0,
    r: 11,
    spin: 0,
    angle: 0,
    mode: "shooter",
    trail: [],
    timer: 0,
    rail: 0,
    still: 0,
    sx: 0,
    sy: 0,
    skill: false,
  });
  function create(event = () => {}, random = Math.random) {
    const g = {
      phase: "ready",
      time: 0,
      age: 0,
      score: 0,
      balls: 3,
      live: [ball()],
      held: [false, false],
      paws: [0, 0],
      lit: [false, false, false],
      flash: [0, 0, 0],
      ramps: [false, false],
      rampFlash: [0, 0],
      letters: [false, false, false, false],
      laneFlash: [0, 0, 0, 0],
      sling: [0, 0],
      roll: [0, 0],
      combo: 1,
      comboTime: 0,
      topCombo: 1,
      save: 0,
      saves: 0,
      multiSave: 0,
      tubes: 0,
      names: 0,
      jackpots: 0,
      charging: false,
      power: 0,
      aim: 1,
      target: 0,
      tilt: 0,
      heat: 0,
      bump: 0,
      spinner: 0,
      spinRate: 0,
      superJackpot: false,
      cradle: 0,
      multi: false,
      unlocked: false,
      open: false,
      freed: false,
      window: false,
      passes: 0,
      side: 0,
      mouse: [247, 128],
      caught: 0,
      facing: 1,
      get ball() {
        return g.live[0] || idle;
      },
    };
    const idle = ball(),
      paws = g.paws,
      held = g.held;
    const swings = [0, 0],
      speed = [0, 0],
      locks = [0, 0, 0],
      rubbers = [0, 0];
    let chargeTime = 0,
      previousShot = "",
      lastNudge = -10,
      serve = 0;
    function state(key) {
      g.phase = key;
      g.age = 0;
      event("state", key);
    }
    function points(n, x, y) {
      g.score += n;
      event("score", n, x, y);
    }
    function shot(id, n, x, y) {
      if (g.comboTime > 0 && id !== previousShot) g.combo = min(5, g.combo + 1);
      else if (!g.comboTime) g.combo = 1;
      g.topCombo = max(g.combo, g.topCombo);
      previousShot = id;
      g.comboTime = 3.25;
      points(n * g.combo, x, y);
    }
    function cueGate() {
      if (g.open || !g.unlocked || !g.ramps.every(Boolean)) return;
      g.open = true;
      event("gate");
    }
    function addBall(side, delay) {
      const b = ball();
      b.mode = "feed";
      b.rail = side;
      b.timer = delay;
      g.live.push(b);
    }
    function bumper(i) {
      const [x, y] = pins[i],
        fresh = !g.lit[i];
      locks[i] = 0.13;
      g.flash[i] = 1;
      g.lit[i] = true;
      shot("paw" + i, fresh ? 500 : 100, x, y - 38);
      event("pin", i, x, y);
      startMulti();
    }
    function startMulti() {
      if (!g.unlocked && g.lit.every(Boolean) && g.ramps.some(Boolean)) {
        g.unlocked = g.multi = true;
        g.multiSave = 4.3;
        g.save = 0;
        addBall(0, 0.22);
        addBall(1, 0.85);
        event("multi");
        cueGate();
      }
    }
    function letter(i, b) {
      const skill = b.skill && i === g.target;
      b.skill = false;
      if (g.laneFlash[i] > 0.28) return;
      g.laneFlash[i] = 1;
      points(skill ? 2500 : g.letters[i] ? 100 : 300, lanes[i], 162);
      g.letters[i] = true;
      event(skill ? "skill" : "lane", i);
      if (g.letters.every(Boolean)) {
        g.names++;
        points(5000, 247, 227);
        g.letters.fill(false);
        if (g.multi) g.multiSave = max(g.multiSave, 6);
        else g.save = max(g.save, 6);
        event("name");
      }
    }
    function ramp(b, i) {
      b.mode = "wire";
      b.rail = i;
      b.offset = b.x - mirror(105, i);
      b.through = false;
      b.timer = 0;
      b.skill = false;
      b.duration = clamp(1.51 - hypot(b.vx, b.vy) * 0.00046, 0.73, 1.12);
      g.tubes++;
      g.rampFlash[i] = 1;
      g.ramps[i] = true;
      if (g.multi) g.jackpots++;
      shot("ramp" + i, g.multi ? 3000 : 1000, mirror(105, i), 409);
      event("ramp", i);
      startMulti();
      cueGate();
    }
    function charge(on) {
      if (g.phase !== "ready") return;
      if (on) {
        if (g.freed) {
          launch();
          return;
        }
        if (g.charging) return;
        chargeTime = 0;
        g.charging = true;
        g.power = 0;
        g.aim = 3;
        event("pull");
      } else if (g.charging) launch();
    }
    function launch() {
      if (g.phase !== "ready" && g.phase !== "saved") return;
      if (g.freed) {
        g.superJackpot = false;
        chase();
        return;
      }
      const b = g.ball;
      if (!g.charging || chargeTime < 0.115) {
        g.power = 0.595;
        g.aim = 1;
      }
      g.charging = false;
      g.save = g.phase === "saved" ? 0 : 4.5;
      b.mode = "shoot";
      b.timer = 0;
      b.skill = g.phase !== "saved";
      b.trail = [];
      b.power = g.power;
      b.lane = g.aim;
      b.y = 669 + 31 * g.power;
      state("shoot");
    }
    function press(i, down) {
      if (held[i] === down) return;
      held[i] = down;
      if (!down || g.tilt > 0 || !["play", "shoot", "chase"].includes(g.phase)) return;
      if (paws[i] < 0.9) event("flip", i);
      swings[i] = g.time + 0.071;
      if (g.phase === "chase") {
        if (g.window && g.side === i && paws[i] < 0.5 && !held[1 - i]) {
          g.caught = i;
          points(3000 + 1000 * (2 - g.passes), mirror(189, i), 610);
          state("caught");
        }
      } else if (g.phase === "play") {
        // Lane change. A flipper button rotates already lit N-O-V-A lamps.
        if (i) g.letters.unshift(g.letters.pop());
        else g.letters.push(g.letters.shift());
      }
    }
    function nudge(dir = 0) {
      if (g.phase !== "play" || g.tilt > 0 || g.time - lastNudge < 0.26) return;
      lastNudge = g.time;
      g.heat += 1;
      if (g.heat > 2.6) {
        g.tilt = 1.65;
        g.heat = 0;
        g.save = 0;
        g.multiSave = 0;
        g.comboTime = 0;
        event("tilt");
        return;
      }
      g.bump = 0.22;
      for (const b of g.live)
        if (b.mode === "field") {
          b.vx += (dir || (b.x < 247 ? 1 : -1)) * 142;
          b.vy -= 161;
          b.spin *= 0.5;
        }
      event("nudge");
    }
    function chase() {
      g.freed = true;
      g.window = false;
      g.live.length = 0;
      g.multi = false;
      g.multiSave = g.save = g.comboTime = 0;
      g.passes = 0;
      g.side = random() < 0.5 ? 0 : 1;
      g.mouse = [247, 127];
      state("release");
    }
    function drain() {
      g.balls--;
      g.comboTime = 0;
      g.combo = 1;
      g.cradle = 0;
      g.heat = g.tilt = 0;
      g.multi = g.charging = false;
      state("drain");
    }
    function next() {
      const b = ball();
      g.live = [b];
      g.power = 0;
      g.saves = 0;
      g.save = g.multiSave = 0;
      g.target = [3, 2, 0][serve++ % 3];
      g.aim = 1;
      state("ready");
    }
    function lost(b) {
      if (g.multi && g.multiSave > 0) {
        b.mode = "feed";
        b.through = false;
        b.timer = 0.44;
        b.trail = [];
        b.rail = +(b.x < 247);
        event("recycle");
        return;
      }
      g.live.splice(g.live.indexOf(b), 1);
      if (g.live.length) {
        if (g.live.length === 1) {
          g.multi = false;
          event("single");
        } else event("drop");
        return;
      }
      if (g.save > 0) {
        g.saves++;
        g.save = 0;
        g.live = [ball()];
        state("saved");
        return;
      }
      drain();
    }
    function guide(b, dt) {
      if (b.mode === "feed") {
        b.timer -= dt;
        if (b.timer <= 0) {
          b.mode = "wire";
          b.duration = 1.07;
          b.timer = b.duration * 0.58;
          event("feed", b.rail);
        } else return;
      }
      b.timer += dt;
      if (b.mode === "rollback") {
        const u = clamp(b.timer / 0.46);
        [b.x, b.y] = onWire(0.045 * sin(PI * u), b.rail);
        b.x += b.offset * max(0, 1 - u * 4) ** 2;
        if (u >= 1) {
          b.mode = "field";
          b.vx = b.rail ? -125 : 125;
          b.vy = 265;
          b.spin = 0;
        }
        return;
      }
      if (b.mode === "wire") {
        const u = b.timer / b.duration;
        [b.x, b.y] = onWire(u, b.rail);
        b.x += (b.offset || 0) * max(0, 1 - u * 13) ** 2;
        if (u >= 1) {
          const side = 1 - b.rail;
          b.mode = "field";
          b.vx = side ? 18 : -18;
          b.vy = 238 + random() * 133;
          b.spin = 0;
          b.still = 0;
          g.roll[side] = 1;
          event("return", side);
        }
        return;
      }
      // Distance down the physical spring determines the rollover it can reach.
      const fast = 0.5 - 0.16 * b.power;
      const finish = lanes[b.lane],
        sweep = 0.23 + (428 - finish) / 1090;
      if (b.timer < fast) {
        b.x = 492;
        b.y = mix(669 + 31 * b.power, 166, b.timer / fast);
      } else {
        const u = clamp((b.timer - fast) / sweep),
          a = u * PI;
        b.x = finish + (492 - finish) * (0.5 + 0.5 * cos(a));
        b.y = 166 - 111 * sin(a);
        if (u === 1) {
          b.mode = "field";
          b.y = 161;
          b.vy = 310 + 110 * b.power;
          b.vx = (b.lane < 2 ? 1 : -1) * (random() * 174 - 23 + 28 * b.power);
          b.spin = 0;
          state("play");
        }
      }
    }
    function cap(b) {
      const v = b.vx * b.vx + b.vy * b.vy;
      if (v > 1480 ** 2) {
        const scale = 1480 / Math.sqrt(v);
        b.vx *= scale;
        b.vy *= scale;
      }
    }
    function physics(b, dt) {
      const prevY = b.y;
      const rug = ((b.x - 247) / 148) ** 2 + ((b.y - 387) / 206) ** 2 < 1;
      const drag = 1 - dt * (rug ? 0.205 : 0.073);
      b.vx *= drag;
      b.vy = (b.vy + 1160 * dt) * drag;
      b.spin *= 1 - 2.4 * dt;
      b.angle += b.spin * dt;
      cap(b);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y > 769) return lost(b);
      // A direct shot must pass the spinner before entering the mouse hole.
      // A ball already rattling around upstairs can't skip the final shot.
      if (g.unlocked && b.y <= 340 && prevY > 340 && abs(b.x - 247) < 63) {
        b.through = g.open;
        g.spinRate = clamp(-b.vy * 0.044, 10, 60);
        points(250, 247, 337);
        event("spinner");
      }
      if (b.y > 375 || b.vy > 0) b.through = false;
      if (g.open && b.through && b.y < 160 && abs(b.x - 247) < 55 && b.vy < 0) {
        g.superJackpot = g.multi;
        points(g.multi ? 25000 : 5000, 247, 174);
        if (g.multi) g.jackpots++;
        chase();
        return;
      }
      if (prevY < 178 !== b.y < 178) {
        for (let i = 0; i < 4; i++)
          if (abs(lanes[i] - b.x) < 32) {
            letter(i, b);
            break;
          }
        b.skill = false;
      }
      for (let i = 0; i < 2; i++) {
        const x = mirror(b.x, i);
        if (b.y <= 410 && prevY > 410 && x > 63 && x < 147 && b.vy < 0) {
          if (-b.vy > 530) return ramp(b, i);
          b.rail = i;
          b.mode = "rollback";
          b.offset = b.x - mirror(105, i);
          b.timer = 0;
          event("short", i);
          return;
        }
        if (b.y > 548 && prevY <= 548 && x > 70 && x < 112) {
          g.roll[i] = 1;
          points(75, b.x, b.y);
          event("return", i);
        }
        if (b.y > 590 && x > 98 && x < 247) {
          const hit = contact(
            b,
            ...flipper(i, paws[i]),
            15,
            abs(speed[i]) > 10 ? 0.5 : 0.29,
            speed[i],
            0.121,
            10.5,
          );
          if (hit > 155 && (!b.lastBat || g.time - b.lastBat > 0.09)) {
            b.lastBat = g.time;
            event("bat", i, b.x, b.y);
          }
        }
      }
      for (const [x, y, X, Y, r, kind, i] of rails) {
        if (
          b.y < min(y, Y) - r - b.r ||
          b.y > max(y, Y) + r + b.r ||
          b.x < min(x, X) - r - b.r ||
          b.x > max(x, X) + r + b.r
        )
          continue;
        const kick = kind === "sling" && rubbers[i] <= 0 && g.tilt === 0;
        const hit = contact(
          b,
          x,
          y,
          X,
          Y,
          r,
          kind === "guide" ? 0.23 : kind === "rail" ? 0.665 : 0.74,
          0,
          0.035,
          r,
          kick ? 368 : 0,
        );
        if (kick && hit) {
          rubbers[i] = 0.18;
          g.sling[i] = 1;
          points(40, b.x, b.y);
          event("sling", i, b.x, b.y);
        } else if (hit > 125) event("wood", hit, b.x, b.y);
      }
      for (let i = 0; i < (g.unlocked ? 2 : 3); i++) {
        const [x, y] = pins[i],
          fire = locks[i] <= 0 && g.tilt === 0;
        const hit = contact(b, x, y, x, y, 34, 0.8, 0, 0.028, 34, fire ? 334 : 0);
        if (hit && fire) bumper(i);
      }
      cap(b);
      // Don't eject a trapped ball from a deliberately raised paw.
      const cradled = b.y > 614 && b.y < 688 && paws[+(b.x > 247)] > 0.9 && abs(b.x - 247) < 151;
      if (cradled || hypot(b.x - b.sx, b.y - b.sy) > 16) {
        b.still = 0;
        b.sx = b.x;
        b.sy = b.y;
      } else if ((b.still += dt) > 1.36) {
        b.vx = b.x < 247 ? 174 : -174;
        b.vy = -271;
        b.still = 0;
        event("search");
      }
    }
    function update(dt) {
      g.time += dt;
      g.age += dt;
      const t = g.age;
      for (let i = 0; i < 2; i++) {
        const v = paws[i],
          up = (held[i] || g.time < swings[i]) && g.tilt <= 0;
        paws[i] = clamp(v + dt * (up ? 16.4 : -8.7));
        speed[i] = ((i ? 1 : -1) * stroke * (paws[i] - v)) / dt;
        rubbers[i] -= dt;
      }
      for (let i = 0; i < 3; i++) locks[i] -= dt;
      for (const a of [g.flash, g.sling, g.roll, g.rampFlash, g.laneFlash])
        for (let i = 0; i < a.length; i++) a[i] = max(0, a[i] - 3.3 * dt);
      g.bump = max(0, g.bump - dt);
      // The wire spinner coasts and settles on its nearest face.
      g.spinner += g.spinRate * dt;
      g.spinRate -= dt * (g.spinRate * 3.4 + 27 * sin(2 * g.spinner));
      g.heat = max(0, g.heat - 0.48 * dt);
      g.tilt = max(0, g.tilt - dt);
      switch (g.phase) {
        case "ready":
          if (g.charging) {
            chargeTime += dt;
            const power = (chargeTime / 0.93) % 2;
            g.power = power > 1 ? 2 - power : power;
            g.aim = 3 - min(3, Math.floor(g.power * 4));
            g.ball.y = 669 + 31 * g.power;
          }
          return;
        case "shoot":
          guide(g.ball, dt);
          return;
        case "play": {
          for (const key of ["save", "multiSave", "comboTime"]) g[key] = max(0, g[key] - dt);
          if (!g.comboTime) g.combo = 1;
          const count = g.live.length;
          for (let j = count - 1; j >= 0 && g.phase === "play"; j--) {
            const b = g.live[j];
            if (b.mode === "field") physics(b, dt);
            else guide(b, dt);
          }
          const heldBall = g.live.some(
            (b) =>
              b.mode === "field" &&
              b.y > 630 &&
              b.y < 675 &&
              abs(b.x - 247) > 86 &&
              paws[+(b.x > 247)] > 0.96 &&
              abs(b.vy) + abs(b.vx) < 88,
          );
          g.cradle = heldBall ? g.cradle + dt : 0;
          for (let j = 0; j < g.live.length; j++) {
            const a = g.live[j];
            if (a.mode !== "field") continue;
            for (let k = 0; k < j; k++) if (g.live[k].mode === "field" && pair(a, g.live[k])) event("steel");
          }
          return;
        }
        case "saved":
          if (t > 0.88) launch();
          return;
        case "drain":
          if (t > 1.13) {
            if (g.balls) next();
            else state("escaped");
          }
          return;
        case "escaped":
          if (t > 3.15) state("lost");
          return;
        case "release":
          if (t > 1.65) state("chase");
          return;
        case "chase": {
          const u = clamp(t / 2.14);
          const x =
            u < 0.33
              ? 247 - 165 * sin(((u / 0.33) * PI) / 2)
              : u < 0.61
                ? 82 + 202 * sin((((u - 0.33) / 0.28) * PI) / 2)
                : u < 0.79
                  ? 284 - (112 * (u - 0.61)) / 0.18
                  : 172 - 135 * clamp((u - 0.91) * 11.2);
          const y = 129 + 544 * min(1, u / 0.84) - 101 * clamp((u - 0.91) * 11.2);
          g.facing = (g.side ? -1 : 1) * (u > 0.33 && u < 0.61 ? 1 : -1);
          g.mouse = [mirror(x, g.side), y];
          g.window = t >= 1.55 && t < 2;
          if (t >= 2.28) {
            g.window = false;
            g.passes++;
            if (g.passes === 3) drain();
            else {
              g.side = 1 - g.side;
              g.mouse = [247, 127];
              state("hide");
            }
          }
          return;
        }
        case "hide":
          if (t > 0.67) state("chase");
          return;
        case "caught":
          if (t > 5.65) state("won");
          return;
      }
    }
    return Object.assign(g, { update, launch, charge, press, nudge });
  }
  window.NovaTable = {
    create,
    flipper,
    pins,
    mirror,
    lanes,
    rampRoute,
    outline,
    outer,
    inlane,
    sling,
    leftRamp,
  };
})();
