// Adapted from the public Supervised Outdoor Time build ed6667c.
const bluffTiming = { duration: 2.3, stare: 1, licks: [0.48, 0.81, 1.14] };
const chaise = { foot: 7.74, edge: 2.51, end: 3.47, seatZ: 2.92 };
function drawCrow(g, b) {
  const { sin, cos, PI, min, max } = Math;
  const t = b.t || 0,
    air = min(1, max(0, b.flap || 0)),
    age = b.age || 0;
  // Reach the rail once per actual pickup, then lift the load before leaving.
  const contact = Math.min(Math.abs(age - b.nextBite), age - b.lastBite);
  const peck = b.action === "peck" ? max(0, 1 - (contact / 0.29) ** 2) ** 2 : 0;
  const pulse = onset => max(0, 1 - ((age - onset - 0.105) / 0.135) ** 2);
  const call = b.action !== "call" ? 0 :
    b.callLength > 0.7 ? pulse(0.12) + pulse(0.48) : pulse(0.11);
  const flap = t * 23,
    beat = sin(flap);
  const pitch = 0.04 - 0.19 * (1 - air) + 0.64 * peck - 0.11 * call + (b.look != null ? 0.19 : 0);
  const flex = b.gripping ? b.flex || 0 : 0;
  const y = 0.155 + 0.004 * sin(t * 3) - 0.029 * peck - 0.032 * flex;
  const pc = cos(pitch),
    ps = sin(pitch);
  const p = (x, h, z) => [x, y + pc * h - ps * z, ps * h + pc * z];
  const night = 0x222330,
    inky = 0x141522,
    plum = 0x303244,
    blue = 0x40455d;
  g.ell(...p(0, 0, 0), 0.081, 0.091, 0.171, night, pitch);
  g.ell(...p(0, 0.022, 0.112), 0.069, 0.074, 0.092, night, pitch);
  const yaw = b.look ??
    (0.22 * sin(t * 2) + 0.24 * sin(t * 3.3)) * (1 - peck) * (1 - air);
  const head = p(0, 0.07 - 0.06 * peck, 0.131);
  const beak = (x, h, z) => [
    head[0] + x * cos(yaw) + z * sin(yaw),
    head[1] + h,
    head[2] + z * cos(yaw) - x * sin(yaw),
  ];
  g.ell(...head, 0.069, 0.068, 0.083, inky, 0, yaw);
  g.rod(
    ...beak(0, -0.002, 0.055),
    ...beak(0, -0.01 - 0.041 * peck, 0.155),
    0.026,
    night,
    0.003,
  );
  g.rod(
    ...beak(0, -0.019, 0.055),
    ...beak(0, -0.013 - 0.045 * call - 0.043 * peck, 0.145),
    0.018,
    inky,
    0.002,
  );
  for (let sign = -1; sign <= 1; sign += 2) {
    g.ell(...beak(0.051 * sign, 0.008, 0.045), 0.013, 0.013, 0.013, 0x0d1018);
    g.ell(...beak(0.058 * sign, 0.012, 0.051), 0.005, 0.005, 0.005, 0xffefd0);
    const ankle = [sign * 0.032, 0.012 + air * 0.057, b.gripping ? -0.015 : 0.027 - air * 0.147];
    g.rod(...ankle, ...p(sign * 0.033, -0.062, 0), 0.01, inky, 0.014);
    g.rod(
      ...ankle,
      ...[
        ankle[0] + sign * 0.021,
        ankle[1] - 0.005,
        ankle[2] + 0.043 - air * 0.105,
      ],
      0.006,
      night,
      0.004,
    );
    if (b.gripping) {
      const toe = sign * 0.053;
      g.rod(toe, 0.007, 0.028, toe, -0.018, 0.014, 0.004, inky, 0.002);
    }
    g.tri(
      p(0, 0, -0.09),
      p(sign * 0.069, 0.018, -0.291),
      p(0, 0.016, -0.315),
      inky,
    );
    g.ell(
      ...p(0.056 * sign, 0.013, -0.055),
      0.045,
      0.064,
      0.151,
      plum,
      pitch,
      sign * 0.117,
    );
    if (air > 0.018) {
      const a = 0.89 * beat,
        bend = 0.96 * sin(flap - 0.75);
      const tip = (r, z, f) =>
        p(
          sign * air * (0.056 + 0.26 * cos(a) + r * cos(bend)),
          0.042 + air * (0.26 * sin(a) + r * sin(bend) + f),
          z,
        );
      const front = p(sign * 0.044, 0.034, 0.097),
        tail = p(sign * 0.026, 0, -0.188);
      const wrist = tip(0, 0.102, 0),
        trailing = tip(0, -0.126, -0.013);
      g.tri(front, wrist, trailing, blue);
      g.tri(front, trailing, tail, plum);
      g.tri(wrist, trailing, tip(0.215, -0.084, -0.017), night);
      for (let i = 0; i < 3; i++)
        g.tri(
          wrist,
          tip(0.243 - 0.024 * i, -0.05 - i * 0.075, -0.01 * i),
          tip(0.112, -0.12 - i * 0.051, -0.023),
          i === 1 ? night : inky,
        );
    }
  }
}
function drawCat(g, c) {
  const { sin, cos, min, max, PI } = Math;
  const E = c.name === "Epsilon",
    t = c.t || 0,
    age = c.age ?? 1;
  const tau = 2 * PI,
    phase = c.stride || 0;
  const ease = (v) => ((v = min(1, max(0, v))), v * v * (3 - 2 * v));
  // Ear, eyes, then chin. The head can follow a call without steering the cat.
  const listen = c.listen;
  const heard = listen ? t - listen.start : -2;
  const release = listen ? heard - listen.hold : -2;
  const sideOfCall = Math.sign(listen?.turn || 1);
  const listening = ease((heard - 0.17) / 0.32) - ease(release / 0.72);
  const chin = ease((heard - 0.25) / 0.39) - ease((release - 0.08) / 0.66);
  const glanceAtCall = ease((heard - 0.09) / 0.1) - ease((heard - 0.33) / 0.28);
  const tracking = c.action === "idle" && c.trackedAt != null
    ? ease(age / 0.15) * (1 - ease((t - c.trackedAt) / 0.26)) : 0;
  const easeIn = ease(age / 0.18);
  // Lift a wet paw, flick twice and set it down. A move or action wins
  // immediately because the reaction never replaces the current pose.
  const wet = c.shookAt != null && c.action === "idle" && !c.watchingNova ? t - c.shookAt : -1;
  const shake = ease(wet / 0.24) - ease((wet - 0.82) / 0.28);
  const pose = (key) => (c.action === key ? easeIn : 0);
  // A leap uses the caller's foot trajectory. Load the haunches, extend
  // the forelegs, then swing the hind feet under the belly for landing.
  const gathering = c.action === "gather",
    leaping = c.action === "leap",
    landing = c.action === "land",
    balancing = c.action === "balance";
  const jumping = gathering || leaping || landing;
  const f = landing ? 1 : leaping ? max(0, min(1, c.flight ?? 0)) : 0;
  const slope = max(-1, min(1, (c.rise ?? 0.8) / 0.8));
  const up = max(0, slope),
    down = max(0, -slope);
  const gather = gathering
    ? ease(age / 0.29)
    : leaping
      ? 1 - ease(f / 0.18)
      : 0;
  const launch = ease(f / 0.24) - ease((f - 0.24) / 0.4);
  const tuck = ease((f - 0.24) / 0.3) - ease((f - 0.61) / 0.3);
  const touch = landing ? 1 - ease(age / 0.08) : ease((f - 0.71) / 0.29);
  const absorb = landing ? ease(age / 0.08) - ease((age - 0.08) / 0.19) : 0;
  const focus = gathering
    ? ease(age / 0.22)
    : leaping
      ? 1
      : landing
        ? 1 - ease((age - 0.08) / 0.19)
        : 0;

  // Stagger the paws on the rail. They come together before touching down
  // on an ascent and spread after takeoff on the way down.
  const narrow = balancing
    ? 1
    : !jumping
      ? 0
      : slope < 0
        ? 1 - ease((f - 0.12) / 0.55)
        : ease((f - 0.35) / 0.46);
  const balance = narrow * (1 - focus);
  const shift = balance * sin(t * 3.1 + (E ? 0 : 1.7));
  // The spring starts in the same low crouch that ends the stalk. The game
  // moves the pouncing cat through the air. The sidestep has its own hop.
  const spring = c.action === "pounce" ? min(1, age / 0.56) : 0;
  const stalk =
    c.action === "stalk"
      ? ease(age / 0.23)
      : c.action === "pounce" || (c.action === "bat" && c.swipe?.ready)
        ? 1 - ease(age / 0.13)
        : 0;
  const wiggle =
    c.action === "stalk" ? 0.034 * stalk * sin((tau * 3 * age) / 0.87) : 0;
  const reach = sin(PI * spring) ** 2;
  const land = ease((spring - 0.68) / 0.2) - ease((spring - 0.88) / 0.12);
  const sidestep = c.action === "dodge" ? min(1, age / 0.52) : 0;
  const dodge = sin(PI * sidestep);
  const hop = 0.097 * dodge ** 3;
  const bank = dodge * sin(tau * sidestep);
  const growl = pose("growl") * (1 - ease((age - 0.85) / 0.2));

  // Freeze, overdo the alibi, then sneak a look to see if it worked.
  const acting = pose("innocent") * ease((bluffTiming.duration - age) / 0.22);
  const mime = acting * ease((age - 0.19) / 0.2) * (1 - ease((age - 1.3) / 0.2));
  const drink = null;
  const dip = drink?.dip || 0;
  const wash = drink ? drink.wash : c.alibi === "wash" ? mime : 0;
  const sniff = c.alibi === "sniff" ? mime : 0;
  const sky = c.alibi === "sky" ? mime : 0;
  const glance = acting * ease((age - 1.33) / 0.12);
  const guilty = acting - mime + (c.alibi === "statue" ? mime : 0);
  const washSide = E && !drink ? 1 : -1;
  const peekSide = c.alibi === "wash" ? 1 : c.alibi === "sniff" ? -1 : washSide;
  let pawLick = E && drink ? drink.tongue : 0;
  if (wash && !drink) {
    for (const beat of bluffTiming.licks)
      pawLick += wash * ease(1 - Math.abs(age - beat) / 0.165);
  }

  // Load the opposite paw, then reach forward a beat before sweeping across.
  // The body settles last so the striking paw has time to plant again.
  const batting = c.action === "bat" || c.action === "leaf",
    side = c.paw < 0 ? -1 : 1,
    bat = batting ? ease(age / 0.16) - ease((age - 0.4) / 0.28) : 0,
    thrust = batting ? ease((age - 0.15) / 0.2) - ease((age - 0.39) / 0.22) : 0,
    swing = batting ? ease((age - 0.2) / 0.2) - ease((age - 0.42) / 0.22) : 0,
    lean = 0.032 * thrust - 0.008 * bat;

  // At 1.23x scale the cats face each other 0.78 m apart. Three short
  // upward strokes follow the curve of the lowered forehead.
  const turn = 1 - ease((age - 1.33) / 0.17);
  const lick = pose("lick") * turn,
    groomed = pose("groomed") * turn;
  const stroke = (age * 2) % 1;
  const tongue =
    (drink ? drink.tongue : pawLick) + lick * (ease((stroke - 0.08) / 0.22) - ease((stroke - 0.64) / 0.26));
  const strokeY = tongue * sin(tau * (stroke - 0.44));
  const social = stalk + reach + land + dodge + growl + lick + groomed;
  // Flop onto one shoulder, rock on the back and tuck the feet in to rise.
  const cuddle = c.cuddle;
  const rolling = c.action === "roll" && (cuddle || age < 2.4);
  const flop = cuddle ? ease((age - 0.2) / 0.43) - ease((age - cuddle.until - 0.63) / 0.48)
    : rolling ? ease(age / 0.4) - ease((age - 1.98) / 0.42) : 0;
  const belly = 0, tilt = 0;
  const offered = cuddle ? belly : 0;
  const uncurl = cuddle ? 1 - ease(age / 0.39) : 0;
  const rest = pose("sleep") + pose("lap") + (cuddle?.from === "sleep" ? uncurl : 0);
  const watching = c.watchingNova && c.action === "idle" ? listening : 0;
  const sit = pose("sit") + watching + acting - sniff + (drink?.wash || 0) + (cuddle?.from === "sit" ? uncurl : 0),
    curl = sit + rest;
  const squish = pose("squeeze"),
    alarm = pose("startle");
  // Carry the preceding garden pose through both transitions. The hind
  // legs fold after the last dig and straighten before the first sweep.
  const settle = c.action === "squat" ? ease(age / 0.32) : 0;
  const bury = c.action === "bury" ? ease(age / 0.25) : 0;
  const squat = settle + (c.action === "bury" ? 1 - bury : 0);
  const catnip = c.action === "catnip" ? ease(age / 0.28) : 0;
  const brush = catnip * sin(4.4 * age);
  const sweep = age * 8.8;
  const eat = pose("eat") + 0.67 * (drink?.lap || 0) + sniff * (0.64 + 0.075 * sin(19 * age)),
    rub = pose("rub"),
    dig = pose("dig") + (c.action === "squat" ? 1 - settle : 0),
    push = pose("push");
  const meow = pose("meow"),
    low = eat + rub + dig * 0.55 + push * 0.3 + bury * 0.73;
  const pace = min(1, (c.speed || 0) / 0.9);
  // On the thin fence, preserve a full footfall even at low speeds. Stride
  // controls the cadence so the leading paw can clear the planted paw.
  const step =
    c.action === "pounce" || c.action === "dodge" || jumping || batting
      ? 0
      : balancing
        ? Number(pace > 0)
        : ease((c.speed || 0) / 0.42) * (1 - curl) * (1 - low);
  const breath =
    0.004 * sin(t * (rest ? 3.5 : 2.68) + (E ? 0 : 1.9)) * (1 - lick - groomed);
  const surprise = alarm * max(0, sin(min(PI, (age * PI) / 0.38)));
  const bounce = 0.008 * step * cos(2 * phase - 0.7) + surprise * 0.065 + hop;
  const shrink = (E ? 1 : 0.959) * (1 - 0.24 * squish);
  const fur = E ? 0xf5a149 : 0xe1bf91,
    pale = E ? 0xffda96 : 0xffe4bb;
  const back = E ? 0xed903c : 0xb18769,
    stripe = E ? 0xc66124 : 0x835848;
  const point = E ? 0xe48232 : 0x513c38,
    paw = E ? 0xffc975 : 0x463539;
  const chest = E ? 0xffbb63 : 0xf8d4a3;
  const sway =
    -0.024 * shake +
    0.016 * sideOfCall * listening +
    0.012 * step * sin(phase) -
    0.009 * brush +
    0.013 * bury * sin(sweep) +
    0.027 * bank +
    0.009 * shift -
    0.017 * side * bat;
  const hipZ =
    -0.119 +
    0.045 * curl +
    0.022 * squat -
    0.024 * reach +
    0.019 * gather +
    0.014 * up * launch +
    0.016 * down * tuck +
    0.012 * absorb;
  const shoulderZ =
    0.097 -
    0.1 * sit -
    0.047 * rest +
    0.024 * (push + dig) +
    0.032 * catnip +
    0.018 * bury +
    0.039 * reach -
    0.026 * gather +
    0.015 * tuck +
    0.019 * absorb +
    lean;
  const hipY =
    0.205 -
    0.106 * curl -
    0.049 * squish -
    0.044 * alarm +
    bounce -
    0.084 * squat +
    0.01 * bury -
    0.038 * stalk -
    0.025 * land +
    0.018 * growl -
    0.072 * gather -
    0.012 * up * launch +
    0.032 * down * tuck +
    0.022 * touch -
    0.052 * absorb -
    0.013 * balance -
    0.019 * bat;
  const shoulderY =
    0.023 * chin +
    0.215 +
    0.055 * sit -
    0.122 * rest -
    0.072 * squish -
    0.083 * low -
    0.061 * alarm +
    breath +
    bounce +
    0.028 * catnip -
    0.019 * squat +
    0.007 * bury * cos(2 * sweep) -
    0.078 * stalk +
    0.039 * reach * cos(PI * spring) -
    0.063 * land -
    0.029 * groomed +
    0.023 * lick -
    0.056 * gather +
    0.078 * up * launch -
    0.047 * down * tuck -
    0.011 * touch -
    0.069 * absorb -
    0.024 * balance -
    0.052 * bat -
    0.014 * thrust;
  const bellyZ = (hipZ + shoulderZ) * 0.5;
  const bellyY = (hipY + shoulderY) * 0.5 - 0.012;
  const pitch = -Math.atan2(shoulderY - hipY, shoulderZ - hipZ);
  // Hips, rib cage and chest overlap through a deep crouch.
  g.ell(
    wiggle - sway,
    hipY,
    hipZ,
    0.114 * shrink,
    0.114 - 0.019 * rest,
    0.123,
    back,
  );
  g.ell(
    0,
    bellyY,
    bellyZ,
    0.107 * shrink,
    0.111 - 0.022 * rest,
    0.183 - 0.022 * curl,
    fur,
    pitch,
  );
  g.ell(
    sway,
    shoulderY,
    shoulderZ,
    0.104 * shrink,
    0.111 - 0.022 * rest,
    0.106,
    chest,
  );
  g.ell(
    sway,
    shoulderY + 0.005,
    shoulderZ + 0.036,
    0.081 * shrink,
    0.1 - 0.022 * rest,
    0.085,
    pale,
    -0.25,
  );
  if (offered) {
    g.ell(0, bellyY - 0.077, bellyZ, 0.077, 0.045, 0.143, pale, pitch);
  }
  // Colored saddle, with tabby bars curving down the flanks.
  const ridgeY = bellyY + 0.056 + 0.021 * growl,
    ridgeZ = bellyZ - 0.023;
  g.ell(
    0,
    ridgeY,
    ridgeZ,
    0.093 * shrink,
    0.066,
    0.168 - 0.03 * curl,
    back,
    pitch,
  );
  if (E && !sit) {
    for (let j = -1; j <= 1; j++) {
      const z = ridgeZ + j * 0.054;
      const y = ridgeY - 0.03 * j * j * 0.37 + j * (shoulderY - hipY) * 0.217;
      for (let s of [-1, 1]) {
        g.rod(
          0,
          y + 0.06,
          z,
          s * 0.058 * shrink,
          y + 0.049,
          z + 0.005,
          0.014,
          stripe,
          0.012,
        );
        g.rod(
          s * 0.058 * shrink,
          y + 0.049,
          z + 0.005,
          s * 0.079 * shrink,
          y + 0.033,
          z + 0.008,
          0.012,
          stripe,
          0.012,
        );
        g.rod(
          s * 0.079 * shrink,
          y + 0.033,
          z + 0.008,
          s * 0.103 * shrink,
          y - 0.034,
          z - 0.015,
          0.012,
          stripe,
          0.003,
        );
      }
    }
  }
  // The paws on each side arrive a quarter cycle apart. Only lift them
  // on the forward swing. Bent knees and hocks follow the contact point.
  for (let s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const fore = k === 1,
        a = phase + (s < 0 ? PI : 0) - k * PI * 0.49;
      const pawWave = age * 10 + (s < 0 ? PI : 0);
      const rake = fore ? (dig + push) * cos(pawWave) : 0;
      // Pull each forepaw back through the soil and lift it on the return.
      const pull = fore ? bury * s * cos(sweep) : 0;
      const lift = fore ? bury * max(0, -s * sin(sweep)) : 0;
      const paddle = (flop - 0.87 * offered) * sin(13 * age + s * 1.53 + k * 1.25);
      const rise =
        step * (0.044 + 0.015 * pace + 0.006 * balance) * max(0, -sin(a));
      const inboard = (fore ? 0.046 : 0.057) * narrow;
      let x =
        s *
        ((fore ? 0.056 + 0.013 * lift : 0.067 + 0.016 * squat) +
          0.017 * belly +
          0.007 * paddle +
          0.024 * dodge +
          0.01 * stalk -
          inboard +
          0.014 * narrow * step * max(0, -sin(a))) *
        shrink;
      const upperX = x + s * inboard * shrink;
      const z0 = fore ? shoulderZ - lean : hipZ;
      let footZ =
        z0 +
        (fore ? 0.022 : 0.012) +
        step * (0.069 + 0.031 * pace - 0.009 * balance) * cos(a) +
        (fore ? 0.067 : 0.046) * sit +
        (fore ? 0.086 : 0.049) * rest +
        (fore ? 0.035 * low + 0.073 * push + 0.067 * dig + 0.076 * rub : 0) +
        0.067 * rake +
        (fore ? 0.026 * bury + 0.114 * pull : 0.028 * squat) +
        (fore ? 0.038 : 0.045) * flop +
        0.056 * paddle +
        (fore
          ? 0.052 * stalk + 0.165 * reach + 0.059 * land
          : 0.024 * stalk - 0.123 * reach + 0.017 * land) +
        s * (fore ? 0.071 : -0.051) * dodge +
        s * (fore ? 0.046 : -0.046) * narrow * (1 - step) +
        (fore
          ? 0.026 * gather + 0.134 * launch + 0.062 * tuck - 0.019 * absorb
          : -0.019 * gather - 0.103 * launch + 0.056 * tuck - 0.012 * absorb);
      footZ += pose("carried") * 0.021 * sin(6 * age + s + k);
      let footY =
        0.025 +
        rise +
        hop +
        (fore ? 0.088 : 0.069) * reach +
        (0.056 + 0.021 * s) * dodge +
        (fore
          ? (0.117 + 0.069 * up) * launch + (0.057 - 0.039 * down) * tuck
          : 0.029 * launch + 0.085 * tuck + 0.046 * touch) +
        surprise * 0.1 +
        0.052 * lift +
        flop * (0.034 + 0.025 * cos(13 * age + s * 1.53 + k * 1.25)) +
        (fore
          ? 0.073 * push + 0.051 * (dig + push) * max(0, -sin(pawWave))
          : 0);
      if (offered) {
        const knead = 0.013 * sin(6 * age + s * 1.51);
        x = mix(x, s * (fore ? 0.074 + knead : 0.108), offered);
        footY = mix(footY, (fore ? 0.048 + 0.014 * s : 0.073) + knead, offered);
        footZ = mix(footZ, (fore ? 0.087 : -0.191) + knead, offered);
      }
      if (fore) {
        const swat = batting && s === side;
        const rootX = upperX + sway;
        const rootZ = shoulderZ + (swat ? 0.044 * thrust : 0);
        let elbowX = (x + upperX) * 0.5;
        let elbow = shoulderY * 0.48 + footY * 0.52;
        let elbowZ = 0.64 * shoulderZ + 0.36 * footZ - 0.029;
        // Blend between fixed endpoints so the wrist clears the lip on both passes.
        if (drink && E && s === washSide) {
          const down = 1 - dip - wash;
          x = x * down + s * (0.04 * dip + 0.023 * wash);
          footY = footY * down + 0.077 * dip + 0.207 * wash + 0.097 * drink.clear + 0.01 * pawLick;
          footZ = footZ * down + 0.297 * dip + 0.155 * wash + 0.026 * (drink.reach - dip);
          elbowX = elbowX * down + s * (0.069 * dip + 0.075 * wash);
          elbow = elbow * down + 0.121 * dip + 0.15 * wash + 0.037 * drink.clear;
          elbowZ = elbowZ * down + 0.184 * dip + 0.035 * wash;
          const v = drink.drip;
          if (v >= 0 && v < 1)
            g.ell(s * 0.04, 0.081 + 0.098 * (1 - v * v), 0.29, 0.009, 0.015, 0.009, 0x67d9f6);
        } else if (wash && s === washSide) {
          // Fold the wrist under the chin and leave the other forepaw planted.
          x += wash * (s * 0.019 - x);
          footY += wash * (0.213 - footY) + 0.014 * pawLick;
          footZ += wash * (0.153 - footZ);
          elbowX += wash * (s * 0.073 - elbowX);
          elbow += wash * (0.147 - elbow);
          elbowZ += wash * (0.036 - elbowZ);
        }
        if (shake && s === 1) {
          const flick = sin(25 * (wet - 0.21));
          x += shake * (0.041 + 0.045 * flick);
          footY += shake * (0.096 + 0.018 * cos(25 * wet));
          footZ += shake * (0.088 - 0.022 * flick);
          elbow += 0.051 * shake;
          elbowZ -= 0.021 * shake;
          for (const at of [0.24, 0.49]) {
            const u = (wet - at) / 0.32;
            if (u >= 0 && u < 1)
              g.ell(0.126 + 0.185 * u, 0.122 + 0.075 * u - 0.189 * u * u, 0.2 + 0.068 * u,
                0.011, 0.016, 0.011, 0x92dbee);
          }
        }
        if (swat) {
          // Paw center at 0.30 s is [side * 0.05, 0.03, 0.30] before scaling.
          const wind = ease((age - 0.02) / 0.14) - ease((age - 0.16) / 0.14);
          const liftBack = ease((age - 0.34) / 0.1) - ease((age - 0.47) / 0.16);
          x += s * (0.094 * bat - 0.2 * swing);
          footY += 0.005 * bat + 0.087 * wind + 0.047 * liftBack;
          footZ += 0.224 * thrust - 0.021 * bat;

          // Solve the two-link foreleg from shoulder to wrist. The elbow
          // folds back as the wrist lifts, then extends through the strike.
          const dx = x - rootX,
            dy = shoulderY - footY,
            dz = footZ - rootZ;
          const d2 = dx * dx + dy * dy + dz * dz;
          const along = (d2 + 0.1 ** 2 - 0.115 ** 2) / (2 * d2);
          const bend = Math.sqrt(
            max(0, 0.1 ** 2 - d2 * along ** 2) / (dy * dy + dz * dz),
          );
          elbowX += bat * (rootX + dx * along - elbowX);
          elbow += bat * (shoulderY - dy * along - dz * bend - elbow);
          elbowZ += bat * (rootZ + dz * along - dy * bend - elbowZ);
        }
        g.rod(
          rootX,
          shoulderY,
          rootZ,
          elbowX,
          elbow,
          elbowZ,
          0.045,
          chest,
          0.034,
        );
        g.rod(
          elbowX,
          elbow,
          elbowZ,
          x,
          footY,
          footZ,
          0.035,
          E ? fur : 0x785244,
          0.024,
        );
        if (!E)
          g.rod(
            (elbowX + x) * 0.5,
            elbow * 0.5 + footY * 0.5,
            (elbowZ + footZ) * 0.5,
            x,
            footY,
            footZ,
            0.03,
            point,
            0.026,
          );
      } else {
        const hockX = x + s * 0.016 * narrow;
        const kneeY = hipY * 0.69 + footY * 0.31;
        const hock = footY + (hipY - footY) * 0.27;
        const hockZ = 0.53 * footZ + 0.47 * hipZ - 0.045;
        g.ell(
          upperX - sway + wiggle,
          kneeY + 0.024,
          hipZ + 0.024,
          0.059 * shrink,
          0.083,
          0.071,
          fur,
          0.14,
        );
        g.rod(
          upperX,
          kneeY,
          hipZ + 0.03,
          hockX,
          hock,
          hockZ,
          0.044,
          back,
          0.029,
        );
        g.rod(hockX, hock, hockZ, x, footY, footZ, 0.03, point, 0.023);
      }
      g.ell(
        x,
        footY,
        footZ + 0.013,
        (0.035 - 0.005 * narrow) * shrink,
        0.026,
        0.046,
        paw,
      );
      if (offered) {
        g.ell(x, footY - 0.024, footZ + 0.005, 0.017, 0.005, 0.015, 0xc78279);
        for (let j = -1; j <= 1; j++)
          g.ell(x + j * 0.014, footY - 0.019, footZ + 0.035 - j*j*0.004,
            0.006, 0.005, 0.008, 0xe39a8c);
      }
    }
  }

  // A segmented, ringed tail curls in front of the paws when resting.
  const hand = E ? 1 : -1,
    cheek = c.snuggleSide || hand,
    flag =
      (E ? .63 : .09) +
      0.22 * step -
      0.42 * low -
      0.56 * squish +
      0.31 * alarm +
      0.16 * catnip +
      0.13 * squat -
      0.51 * flop -
      0.44 * stalk -
      0.54 * reach -
      0.24 * land +
      0.23 * dodge -
      0.32 * growl -
      0.24 * gather -
      0.42 * launch -
      0.38 * tuck +
      0.1 * touch -
      0.2 * absorb -
      (0.39 + 0.18 * step) * balance -
      0.28 * bat;
  let x0 = wiggle - sway,
    y0 = hipY + 0.021,
    z0 = hipZ - 0.072;
  for (let i = 1; i <= 9; i++) {
    const u = i / 9,
      arc = u * 3.5 - 0.41;
    const flick = heard - u * 0.19;
    const tipWag =
      0.13 * sideOfCall * u * u * sin(11 * flick) *
        (ease((flick - 0.18) / 0.25) - ease((flick - 0.55) / 0.64)) +
      0.02 * sin(t * 3.6 + u * 2.5) +
      acting * 0.084 * u * u * sin(18 * age - 4 * u);
    const x =
      (1 - curl) * (0.116 * u * sin(t * 2.04 - u * 2.37) + tipWag * u) +
      curl * hand * (0.153 * sin(arc) + tipWag * u * u) -
      squat * 0.088 * u * sin(t * 2.04 - u * 2.37) +
      wiggle * (1 - u) +
      u *
        u *
        (0.062 * stalk * sin(24 * age - 3 * u) +
          0.089 * growl * sin(12 * age - 2 * u) -
          0.12 * bank) -
      0.096 * shift * u * u +
      0.083 * side * bat * u * u * sin(14 * age - 2 * u);
    const y =
      (1 - curl) *
        (hipY +
          0.021 +
          flag * 0.41 * u -
          0.115 * sin(PI * u) +
          0.015 * u * sin(3 * t + u * 4)) +
      curl *
        (0.034 + 0.073 * (1 - u) ** 5 + 0.014 * u ** 3 * (1 + sin(t * 2))) +
      0.119 * squat * sin(PI * u) +
      0.035 * u * flop * sin(13 * age - u * 4) * (1 - offered) +
      offered * (0.14 * sin(PI * u) - 0.015 * u);
    const z =
      (1 - curl) * (hipZ - 0.072 - 0.24 * sin(u * 2.48) - 0.058 * u) +
      curl * (bellyZ - 0.163 * cos(arc)) +
      squat * (0.06 * sin(u * 2.48) + 0.04 * u) -
      (0.135 * launch + 0.091 * tuck + 0.095 * balance) * u * u;
    const rad = (E ? 0.034 : 0.024) * (1 - 0.2 * u ** 4);
    const col = E ? (i === 9 ? 0xffdf9e : i % 2 ? stripe : fur) : 0x463538;
    g.rod(x0, y0, z0, x, y, z, rad, col, rad * 0.97);
    if (i === 9 || i >= 5 || i % 2 === 0)
      g.ell(x, y, z, rad, rad, rad, col, 0, 0, 0);
    x0 = x;
    y0 = y;
    z0 = z;
  }

  // The whole face rides one rigid local transform, so the eyes, cheeks
  // and whiskers stay attached during a head turn or cheek rub.
  const curious =
    (1 -
      squish -
      low -
      rest -
      alarm -
      catnip -
      0.68 * squat -
      0.27 * bury -
      flop -
      min(1, social) -
      focus -
      bat -
      0.64 * balance) *
    (1 - step) * (1 - acting) * (drink ? 0 : 1);
  const cycle = t * 1.18 + (E ? 0.12 : 2.24);
  const nibble = drink ? 0 : eat * sin(age * 13);
  let yaw =
    (listen?.turn || 0) * listening +
    0.18 * washSide * wash +
    0.52 * sky * sin(age * 5.7) +
    0.46 * glance * peekSide +
    0.32 * sin(cycle) * curious * (1 - listening) * (1 - tracking) +
    rub * 0.77 * sin(5 * age) +
    0.87 * brush +
    0.23 * flop * sin(age * 6) +
    0.16 * groomed -
    0.34 * dodge +
    side * (0.12 * bat - 0.31 * swing) +
    0.41 * shake + rest * 0.88 * cheek +
    0.055 * step * sin(phase);
  const roll =
    -0.17 * sideOfCall * (ease((heard - 0.37) / 0.36) - ease((heard - 1.07) / 0.56)) +
    washSide * (0.35 * guilty - 0.72 * glance) +
    0.19 * stalk * sin(6 * age) +
    0.066 * curious * sin(t * 1.84) +
    rub * 0.94 * sin(age * 5) +
    0.57 * brush +
    0.13 * flop * cos(age * 8) +
    0.13 * groomed +
    0.24 * bank +
    rest * 0.35 * cheek -
    0.075 * shift;
  let nod =
    0.55 * shake + 0.42 * tracking - 0.1 -
    (listen?.rise || 0) * chin -
    0.07 * curious * sin(t * 1.83) * (1 - chin) -
    0.81 * sky - 0.23 * guilty + 0.34 * wash + 0.16 * pawLick +
    0.073 * step * sin(phase * 2) +
    0.77 * eat + 0.48 * dip + (drink ? 0.083 * drink.lap * tongue : 0) +
    0.089 * nibble +
    0.68 * dig +
    0.56 * bury +
    0.19 * squat -
    0.24 * catnip +
    0.35 * rub +
    0.33 * push +
    0.12 * rest -
    0.28 * meow +
    0.44 * groomed +
    0.13 * lick +
    0.17 * stalk +
    0.18 * reach +
    0.18 * land +
    growl * (0.08 + 0.035 * sin(29 * age)) -
    0.27 * slope * (gather + launch) +
    0.29 * down * tuck +
    0.25 * touch +
    0.19 * absorb +
    0.61 * bat -
    0.14 * swing +
    0.16 * balance;
  const hx =
    sway +
    0.016 * curious * sin(cycle) +
    0.042 * rest * cheek +
    0.035 * rub * sin(age * 5) -
    0.022 * brush;
  const hy =
    shoulderY +
    0.097 + 0.02 * guilty - 0.012 * wash -
    0.102 * eat - 0.023 * dip -
    0.115 * rub -
    0.063 * dig -
    0.031 * push -
    0.064 * rest +
    0.011 * nibble +
    0.011 * dig * cos(age * 10) +
    0.033 * alarm +
    catnip * (0.01 + 0.015 * cos(age * 4.4)) -
    0.021 * squat -
    0.073 * bury -
    0.108 * flop -
    0.039 * offered -
    0.069 * stalk -
    0.053 * reach -
    0.047 * land -
    0.023 * growl +
    0.017 * lick -
    0.047 * groomed +
    0.01 * strokeY -
    0.014 * gather -
    0.039 * launch -
    0.035 * tuck -
    0.023 * absorb -
    0.021 * balance;
  const hz =
    shoulderZ +
    0.093 -
    0.041 * sit +
    0.036 * low +
    0.025 * rub * cos(age * 5) -
    0.039 * rest +
    0.048 * catnip +
    0.019 * lick +
    0.032 * stalk +
    0.02 * growl -
    0.034 * bat;
  if (offered) {
    // Undo body and head roll before aiming. Nova is upside down, so a
    // positive nod looks UP at the eyes of the person leaning over her.
    const eyes = cuddle.eyes;
    const dx = eyes ? eyes[0] - c.spot[0] : -0.6;
    const dz = eyes ? eyes[2] - c.spot[2] : -0.57;
    const x = dx * cos(c.yaw) - dz * sin(c.yaw);
    const y = eyes ? eyes[1] - (c.spot[1] + 0.18) : 0.78;
    const z = dx * sin(c.yaw) + dz * cos(c.yaw) - hz * 1.19;
    const a = roll + tilt;
    const u = x * cos(a) + y * sin(a), v = y * cos(a) - x * sin(a);
    yaw = mix(yaw, Math.atan2(u, max(z, 0.022)), offered);
    nod = mix(nod, Math.atan2(-v, Math.hypot(u,z)), offered);
  }
  const cosy = Math.cos(yaw),
    siny = Math.sin(yaw),
    cosx = Math.cos(nod),
    sinx = Math.sin(nod);
  const cosz = Math.cos(roll),
    sinz = Math.sin(roll);
  const head = (x, y, z) => {
    let a = y * cosx - z * sinx,
      b = y * sinx + z * cosx,
      d = x * cosy + b * siny;
    return [
      hx + d * cosz - a * sinz,
      hy + d * sinz + a * cosz,
      hz + b * cosy - x * siny,
    ];
  };
  function ball(x, y, z, w, h, d, col) {
    const q = head(x, y, z);
    g.ell(q[0], q[1], q[2], w, h, d, col, nod, yaw, roll);
  }
  function line(x, y, z, X, Y, Z, w, col, v) {
    const a = head(x, y, z),
      b = head(X, Y, Z);
    g.rod(a[0], a[1], a[2], b[0], b[1], b[2], w, col, v);
  }
  g.rod(sway, shoulderY, shoulderZ, hx, hy, hz, 0.085 * shrink, chest, 0.068);
  const mask = E ? fur : 0x473036;
  ball(0, 0, 0, 0.121, 0.105, 0.102, E ? fur : 0x725145);
  if (!E) ball(0, -0.009, 0.038, 0.113, 0.099, 0.076, mask);
  if (c.level) groom(g,head,ball,E,c);
  const blink =
    1 - ease((Math.abs(((t + (E ? 0.68 : 1.7)) % 4.07) - 2) - 0.039) / 0.075);
  const open =
    1 -
    max(
      rest,
      blink * (1 - focus - bat - acting) * (1 - listening) * (1 - offered),
      ease((release - 0.17) / 0.08) - ease((release - 0.35) / 0.21),
      0.96 * sniff,
      0.97 * pawLick,
      0.98 * rub,
      0.45 * eat,
      0.98 * catnip,
      cuddle ? flop * (1 - offered) : flop,
      cuddle?.rubbing ? ease((age - 3.85) / 0.26) - ease((age - 4.47) / 0.39) : 0,
      groomed,
      0.95 * lick,
      0.35 * growl,
    );
  const voice =
    meow * ease((sin(age * 8 - 0.86) + 1) * 0.57) +
    growl * (0.86 + 0.14 * sin(age * 26)) +
    0.55 * tongue;
  for (let s of [-1, 1]) {
    // Ears with two planes of fur and a recessed warm lining.
    const ear = heard - (s === sideOfCall ? 0 : 0.105);
    const twitch =
      max(0, sin(t * 2 + s * 1.79)) ** 22 * (1 - listening) +
      2.3 * (ease((ear - 0.03) / 0.105) - ease((ear - 0.16) / 0.17)) +
      0.48 * listening;
    const lay =
      0.039 * guilty +
      0.027 * alarm +
      0.025 * rest +
      0.036 * squish +
      0.013 * twitch +
      0.038 * flop +
      0.074 * growl +
      0.027 * dodge +
      0.018 * reach;
    const apex = head(
      s * (0.094 + 0.53 * lay),
      0.16 - lay,
      -0.041 - 0.021 * twitch - 0.074 * growl,
    );
    const a = head(0.033 * s, 0.07, 0.046),
      b = head(0.117 * s, 0.026, 0.011),
      d = head(0.067 * s, 0.054, -0.071);
    if (c.level) earTufts(g,a,b,apex,E,c);
    g.tri(a, b, apex, point);
    g.tri(b, d, apex, E ? back : 0x3d2c34);
    g.tri(d, a, apex, E ? fur : 0x493039);
    g.tri(
      head(0.048 * s, 0.076, 0.047),
      head(0.105 * s, 0.048, 0.021),
      head(
        (0.091 + 0.53 * lay) * s,
        0.14 - lay,
        -0.019 - 0.019 * twitch - 0.074 * growl,
      ),
      E ? 0xf09a76 : 0xbf8173,
    );
    if (E && !c.level)
      line(
        0.023 * s,
        0.094,
        0.029,
        0.035 * s,
        0.047,
        0.092,
        0.01,
        stripe,
        0.003,
      );
    // Tiny crescent eyelids replace the pupils entirely at full closure.
    if (open > 0.1) {
      const look = 0.009 * (peekSide * glance + sideOfCall * glanceAtCall);
      ball(
        s * 0.05,
        0.006,
        0.089 + (E ? 0 : 0.011),
        0.026,
        0.029 * open,
        0.016,
        0x2a2026,
      );
      ball(
        s * 0.05,
        0.004,
        0.095 + (E ? 0 : 0.011),
        0.023,
        0.024 * open,
        0.014,
        E ? 0x98b958 : 0x7ecff3,
      );
      ball(
        s * 0.049 + look,
        0.008,
        0.099 + (E ? 0 : 0.011),
        0.015 + 0.006 * guilty + 0.006 * (c.bigEyes || 0),
        0.022 * open,
        0.014,
        0x241c22,
      );
      ball(
        s * 0.049 - 0.006 + look,
        0.018,
        0.113 + (E ? 0 : 0.011),
        0.006,
        0.006 * open,
        0.004,
        0xffffec,
      );
    } else {
      line(
        0.029 * s,
        0.003,
        0.095 + (E ? 0 : 0.012),
        0.05 * s,
        -0.004,
        0.096 + (E ? 0 : 0.011),
        0.0035,
        0x211a1e,
        0.004,
      );
      line(
        0.05 * s,
        -0.004,
        0.096 + (E ? 0 : 0.011),
        0.073 * s,
        0.003,
        0.08 + (E ? 0 : 0.012),
        0.004,
        0x211a1e,
        0.002,
      );
    }
    ball(
      0.023 * s,
      -0.032,
      0.095 + (E ? 0 : 0.007),
      0.035,
      0.026,
      0.025,
      E ? 0xffe5ad : 0x936958,
    );
    if (!c.level) for (let j = 0; j < 2; j++)
      line(
        s * 0.046,
        -0.028 - j * 0.01,
        0.105,
        s * (0.145 - j * 0.01),
        -0.015 - j * 0.034,
        0.107,
        0.0026,
        0xfff3d2,
        0.0004,
      );
  }
  if (E && !c.level) line(0, 0.1, 0.033, 0, 0.04, 0.098, 0.009, stripe, 0.003);
  ball(
    0,
    -0.057 - 0.004 * growl,
    0.101 + 0.011 * growl,
    0.024 + 0.01 * growl,
    0.005 + 0.017 * voice,
    0.014,
    0x4c2932,
  );
  if (tongue > 0.02) {
    const y = -0.06 - 0.007 * tongue + 0.015 * strokeY;
    const z = 0.109 + 0.032 * tongue + 0.011 * strokeY;
    line(0, -0.057, 0.109, 0, y, z, 0.013, 0xf26885, 0.012);
    ball(0, y, z, 0.016, 0.01, 0.012, 0xff91a1);
  }
  if (voice > 0.24)
    ball(
      0,
      -0.059 - 0.01 * voice - 0.002 * growl,
      0.113 + 0.013 * growl,
      0.013 + 0.005 * growl,
      0.007 * voice + 0.002 * growl,
      0.008,
      0xff8b83,
    );
  if (growl > 0.24) {
    for (const s of [-1, 1]) {
      g.tri(
        head(0.014 * s, -0.049, 0.128),
        head(0.026 * s, -0.049, 0.128),
        head(0.02 * s, -0.049 - 0.016 * growl, 0.13),
        0xfff3d2,
      );
    }
  }
  g.tri(
    head(-0.016, -0.016, E ? .125 : .134),
    head(0.016, -0.016, E ? .125 : .134),
    head(0, -0.031, E ? .13 : .137),
    E ? 0x9e5249 : 0x1e161f,
  );
}
function sectional(g) {
    const coffee = 0x684335;
    const { box: b, ell: e, rod: d } = g;
    // The window end of the sectional extends toward the TV. Keep the
    // inside corner open so Brian can get to the middle seat from the hall.
    const { foot, edge, end } = chaise;
    b(9.15, 0.263, 2.19, 0.973, 0.263, 2.56, 0x436448);
    b(9.509, 0.586, 2.19, 0.247, 0.682, 2.51, 0x5a7a55);
    for (const z of [1.46, 2.15, 2.84]) {
      if (z < edge) {
        b(9.062, 0.406, z, 0.799, 0.144, 0.669, 0x799362);
        e(9.044, 0.459, z, 0.386, 0.032, 0.337, 0x90a977);
        d(8.661, 0.439, z - 0.321, 8.661, 0.439, z + 0.321, 0.034, 0x88a870);
        for (let i = 0; i < 9; i++)
          e(8.667, 0.37, z - 0.29 + i * 0.072, 0.019, 0.079, 0.024, 0x668853, -0.07);
      }
      b(9.435, 0.694, z, 0.217, 0.491, 0.67, 0x799860, 0, 0, -0.12);
      e(9.392, 0.718, z, 0.112, 0.287, 0.34, 0x89a56f, 0, 0, -0.14);
      e(9.443, 0.952, z, 0.104, 0.061, 0.323, 0x89a56f);
    }
    for (const z of [1.018, 3.354]) {
      b(9.158, 0.477, z, 0.946, 0.53, 0.221, 0x668654);
      d(8.694, 0.725, z, 9.529, 0.725, z, 0.116, 0x94b478);
      e(8.694, 0.725, z, 0.024, 0.106, 0.105, 0x85a56e);
    }
    // A single long cushion over a raised base. The gap between the wooden
    // feet is the entrance to Nova's pinball table.
    for (const z of [edge + 0.089, end - 0.089])
      d(foot + 0.09, 0, z, foot + 0.09, 0.18, z, 0.042, coffee, 0.057);
    b((foot + 8.67) / 2, 0.256, 2.99, 8.67 - foot, 0.208, end - edge, 0x436448);
    b((foot + 9.41) / 2, 0.406, 2.99, 9.41 - foot, 0.164, end - edge, 0x799362);
    d(foot + 0.012, 0.441, edge + 0.032, foot + 0.012, 0.441, end - 0.032, 0.042, 0x94ac78);
    d(foot + 0.014, 0.441, edge, 8.66, 0.441, edge, 0.032, 0x94ac78);
}
