// All flight and collision coordinates are fractions of the playable height.
// Resizing, changing orientation and display refresh rate don't affect a bite.
const Flight = (() => {
  "use strict";
  const dt = 1/120, total = 8;
  const clamp = x => Math.max(0,Math.min(1,x));
  // Epsilon starts with a long stare, then learns to pounce in quick pairs.
  // Seconds of tracking, seconds committed to a bite, catch radius.
  const attempts = [
    [1.44,.90,.130], [1.09,.80,.137], [.87,.76,.146], [1.01,.70,.151],
    [.62,.72,.158], [.84,.68,.163], [.58,.66,.168], [.73,.64,.174]
  ];
  function track(g) {
    const [stare,delay,reach] = attempts[g.count];
    g.phase = "track";
    g.age = 0;
    g.duration = stare;
    g.warning = delay;
    g.radius = reach;
    g.target = g.y;
  }
  function fresh() {
    const g = {y:.54, v:0, time:0, count:0, lastFlap:-10};
    track(g);
    return g;
  }
  function flying(g) { return g.phase !== "won" && g.phase !== "lost" }
  function flap(g) {
    if (!flying(g) || g.time - g.lastFlap < .083) return false;
    g.lastFlap = g.time;
    g.v = -1.12;
    return true;
  }
  function step(g) {
    g.time += dt;
    g.age += dt;
    if (!flying(g)) return;
    g.v = Math.min(1.46,g.v + 3.52*dt);
    g.y = clamp(g.y + g.v*dt);
    if (g.y === 0 || g.y === 1) g.v = 0;
    if (g.phase === "track") g.target = g.y;
    if (g.age + 1e-7 < g.duration) return;
    g.age = 0;
    if (g.phase === "miss") {
      track(g);
    } else if (g.phase === "track") {
      g.phase = "lock";
      g.duration = g.warning;
      // If the ring touches the ceiling, even a just-flapped fly needs
      // time to reverse direction and fall out through the lower edge.
      if (g.v < 0 && g.y <= g.radius+.015) g.duration = Math.max(.76,g.warning);
      // Aiming just inside the frame lets him cover a fly hugging the sill.
      g.target = Math.max(g.radius*.62,Math.min(1-g.radius*.62,g.y));
    } else if (Math.abs(g.y - g.target) <= g.radius) {
      g.phase = "lost";
    } else {
      g.count++;
      g.phase = g.count === total ? "won" : "miss";
      g.duration = .64;
    }
  }
  return {dt,total,fresh,flying,flap,step};
})();
if (typeof module !== "undefined") module.exports = Flight;
