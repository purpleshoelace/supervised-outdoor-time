// Coordinates are in table units. Run at a fixed 240 Hz even on 60 Hz screens.
(() => {
  const { abs, min, max, sin, cos, hypot, PI } = Math;
  const clamp = (n) => max(0, min(1, n));
  const mirror = (x, i) => (i ? 494 - x : x);
  const pins = [
    [144, 254],
    [350, 254],
    [247, 385],
  ];
  const rails = [];
  const edge = [
    [34, 562],
    [34, 203],
    [39, 180],
    [51, 161],
    [72, 147],
    [105, 140],
    [247, 140],
  ];
  const drain = [
    [34, 562],
    [42, 600],
    [60, 632],
    [89, 662],
    [132, 693],
  ];
  const sling = [
    [99, 525],
    [164, 635],
    [101, 599],
    [99, 525],
  ];
  for (let i = 0; i < 2; i++) {
    for (const [path, kind] of [
      [edge, 0],
      [drain, 0],
      [sling, 1],
    ]) {
      const pts = path.map(([x, y]) => [mirror(x, i), y]);
      for (let j = 1; j < pts.length; j++)
        rails.push([...pts[j - 1], ...pts[j], kind && j === 1 ? 1 : kind ? 2 : 0]);
    }
  }
  function flipper(i, lift) {
    const x = mirror(130, i),
      y = 693,
      sign = i ? -1 : 1,
      a = 0.395 - lift * 0.94;
    return [x, y, x + sign * cos(a) * 91, y + sin(a) * 91];
  }
  function create(event = () => {}, random = Math.random) {
    const ball = { x: 492, y: 673, vx: 0, vy: 0, r: 12 };
    const swingUntil = [0, 0],
      paws = [0, 0],
      held = [false, false],
      lit = [false, false, false],
      flash = [0, 0, 0];
    const g = {
      open: false,
      freed: false,
      window: false,
      facing: 1,
      ball,
      paws,
      held,
      lit,
      flash,
      score: 0,
      balls: 3,
      time: 0,
      phase: "ready",
      age: 0,
      saves: 0,
      tubes: 0,
      passes: 0,
      side: 0,
      mouse: [247, 128],
      caught: 0,
    };
    let live = 0,
      cooldown = 0,
      from = 0,
      bumperLock = [0, 0, 0],
      still = 0,
      lastX = 0,
      lastY = 0;
    function state(key) {
      g.phase = key;
      g.age = 0;
      event("state", key);
    }
    function points(n, x, y) {
      g.score += n;
      event("score", n, x, y);
    }
    function launch() {
      if (g.phase !== "ready") return;
      if (g.freed) return chase();
      live = 0;
      still = 0;
      g.saves = 0;
      state("shoot");
    }
    function press(i, down) {
      if (held[i] === down) return;
      held[i] = down;
      if (!down || !["play", "shoot", "tunnel", "chase"].includes(g.phase)) return;
      // Give even a tap shorter than one frame a complete upstroke.
      swingUntil[i] = g.time + 0.08;
      event("flip", i);
      if (g.phase === "chase" && g.window && g.side === i && paws[i] < 0.48 && !held[1 - i]) {
        g.caught = i;
        points(1000 + 250 * (2 - g.passes), mirror(189, i), 620);
        state("caught");
      }
    }
    function chase() {
      g.freed = true;
      g.passes = 0;
      g.mouse = [247, 127];
      g.window = false;
      g.side = random() < 0.5 ? 0 : 1;
      state("release");
    }
    function drainBall() {
      if (!g.saves && live < 3 && !g.freed) {
        g.saves++;
        state("saved");
        return;
      }
      g.balls--;
      state("drain");
    }
    // Capsule contact in the moving surface's reference frame. The point on
    // a rotating paw has a higher velocity the closer it is to the tip.
    function collide(x, y, X, Y, r, bounce, omega = 0, kick = 0) {
      const dx = X - x,
        dy = Y - y,
        d2 = dx * dx + dy * dy;
      const u = d2 ? clamp(((ball.x - x) * dx + (ball.y - y) * dy) / d2) : 0;
      const nx = ball.x - (x + dx * u),
        ny = ball.y - (y + dy * u),
        dist = hypot(nx, ny);
      const overlap = r + ball.r - dist;
      if (overlap <= 0 || !dist) return false;
      const ax = nx / dist,
        ay = ny / dist;
      ball.x += ax * overlap;
      ball.y += ay * overlap;
      const vn = (ball.vx + omega * dy * u) * ax + (ball.vy - omega * dx * u) * ay;
      if (vn >= 0) return false;
      const impulse = -(1 + bounce) * vn + kick;
      ball.vx += impulse * ax;
      ball.vy += impulse * ay;
      return -vn;
    }
    function cap() {
      const v = hypot(ball.vx, ball.vy);
      if (v > 1200) {
        ball.vx *= 1200 / v;
        ball.vy *= 1200 / v;
      }
    }
    function update(dt) {
      g.time += dt;
      g.age += dt;
      cooldown -= dt;
      const t = g.age;
      const rates = paws.map((v, i) => {
        paws[i] = clamp(v + dt * (held[i] || g.time < swingUntil[i] ? 13 : -8.3));
        return ((i ? 1 : -1) * 0.94 * (paws[i] - v)) / dt;
      });
      for (let i = 0; i < 3; i++) {
        flash[i] = max(0, flash[i] - dt * 3);
        bumperLock[i] -= dt;
      }
      switch (g.phase) {
        case "ready":
          ball.x = 492;
          ball.y = 673;
          return;
        case "shoot": {
          // A guided launch curves behind the sofa and drops into the left orbit.
          const a = clamp((t - 0.49) / 0.47) * PI;
          ball.x = 282 + 210 * cos(a);
          ball.y = t < 0.49 ? 673 - (494 * t) / 0.49 : 179 - 121 * sin(a);
          if (t >= 0.96) {
            ball.vx = 180 + random() * 140;
            ball.vy = 330 + random() * 90;
            state("play");
          }
          return;
        }
        case "tunnel": {
          if (t > 0.58) {
            g.tubes++;
            points(250, mirror(78, 1 - from), 192);
            ball.x = mirror(63, 1 - from);
            ball.y = 185;
            ball.vx = (from ? -1 : 1) * (360 + random() * 230);
            ball.vy = 145;
            cooldown = 0.7;
            state("play");
          }
          return;
        }
        case "release":
          if (t > 1.65) state("chase");
          return;
        case "chase": {
          // Each pass changes hiding place. Only a fresh, single paw swipe counts.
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
          g.window = t >= 1.59 && t < 1.99;
          if (t >= 2.28) {
            g.window = false;
            g.passes++;
            if (g.passes === 3) drainBall();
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
        case "saved":
          if (t > 1) state("shoot");
          return;
        case "drain":
          if (t > 1.1) state(g.balls ? "ready" : "escaped");
          return;
        case "escaped":
          if (t > 3.35) state("lost");
          return;
        case "play":
          break;
        default:
          return;
      }
      live += dt;
      const b = ball;
      const rug = ((b.x - 247) / 144) ** 2 + ((b.y - 389) / 204) ** 2 < 1;
      const drag = Math.exp(-dt * (rug ? 0.57 : 0.075));
      b.vy = (b.vy + 890 * dt) * drag;
      b.vx *= drag;
      cap();
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (g.open && abs(b.x - 247) < 87 && b.y < 164) {
        points(500, 247, 163);
        chase();
        return;
      }
      if (b.y > 772 || (b.y > 705 && (b.x < 125 || b.x > 369))) return drainBall();
      for (let i = 0; i < 2; i++) {
        if (cooldown < 0 && hypot(b.x - mirror(79, i), 449 - b.y) < 28 && b.vy < 0) {
          from = g.from = i;
          state("tunnel");
          return;
        }
        const hit = collide(...flipper(i, paws[i]), 16, 0.48, rates[i]);
        if (hit > 130) {
          if ((i ? 1 : -1) * rates[i] > 0 && b.vy < 0) b.vy = min(b.vy, -960);
          event("bat", i);
        }
      }
      for (const [x, y, X, Y, kind] of rails) {
        const hit = collide(x, y, X, Y, kind ? 6 : 0, kind === 1 ? 0.88 : 0.66, 0, kind === 1 ? 45 : 0);
        if (hit > 90) event(kind ? "sling" : "wood", hit, b.x, b.y);
      }
      for (let i = 0; i < 3; i++) {
        if (g.open && i === 2) continue;
        const [x, y] = pins[i];
        const hit = collide(x, y, x, y, 38, 0.93, 0, bumperLock[i] <= 0 ? 330 : 0);
        if (hit && bumperLock[i] <= 0) {
          flash[i] = 1;
          bumperLock[i] = 0.15;
          points(lit[i] ? 50 : 200, x, y - 43);
          lit[i] = true;
          event("pin", i, x, y);
          if (!g.open && lit.every(Boolean)) {
            g.open = true;
            event("gate");
          }
        }
      }
      cap();
      // Nudge out of a balance point if the ball settles on a seam.
      if (hypot(b.x - lastX, b.y - lastY) > 13) {
        lastX = b.x;
        lastY = b.y;
        still = 0;
      } else if ((still += dt) > 1.25) {
        b.vx = b.x < 247 ? 310 : -310;
        b.vy = -60;
        still = 0;
      }
    }
    return Object.assign(g, { update, launch, press });
  }
  window.NovaTable = { create, flipper, mirror, pins };
})();
