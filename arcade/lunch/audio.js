// Lunch Rush. Music ducks under pickups, collisions and the bell.
window.makeLunchAudio = function () {
  "use strict";
  const { sin, PI, exp, min, max } = Math;
  const tau = PI * 2, pitch = n => 2 ** (n / 12);
  let ac, master, music, track, kit, wind, chain, skid;
  let muted = false, closed = false, stage = "menu";
  const playing = new Set(), last = Object.create(null);

  // Render a small instrument bank once. Higher overtones decay faster than
  // the fundamental, so a sustained note opens with a pick and settles softly.
  function sample(seconds, waveform) {
    const b = ac.createBuffer(1, Math.ceil(24000 * seconds), 24000);
    const a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = waveform(i / 24000);
    return b;
  }
  function instruments() {
    let seed = 319;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    }
    function string(hz, decay, overtones) {
      return sample(1.15, t => {
        const p = tau * hz * t + .14 * (1 - exp(-90 * t));
        let s = .12 * noise() * exp(-300 * t);
        for (let i = 0; i < overtones.length; i++)
          s += overtones[i] * sin(p * (i + 1) * (1 + .00015 * i * i)) * exp(-decay * (1 + i * .62) * t);
        return s * min(1, t * 450);
      });
    }
    return {
      bass: string(82.407, 4.3, [.8, .34, .14, .07]),
      pick: string(293.665, 8.8, [.64, .3, .05, .18, .09, .025]),
      lead: string(659.255, 4.8, [.76, .22, .14, .04, .06]),
      bell: sample(1.24, t => {
        const p = tau * 988 * t;
        return min(1, 1100 * t) * (.45 * (sin(p) + .73 * sin(p * 1.005)) * exp(-4.85 * t)
          + .25 * sin(p * 2.61) * exp(-10 * t) + .23 * sin(p * 4.28) * exp(-28 * t)
          + .42 * noise() * exp(-420 * t));
      }),
      kick: sample(.28, t => sin(tau * (55 * t + 2.7 * (1 - exp(-61 * t)))) * exp(-17 * t)),
      rim: sample(.18, t => (.57 * sin(1219 * t) + .2 * sin(3333 * t)) * exp(-40 * t)
        + noise() * .52 * exp(-27 * t)),
      air: sample(2, noise),
      chain: sample(1, t => noise() * exp(-9 * ((t * 24) % 1)) * (.7 + .3 * sin(tau * 4 * t))),
    };
  }

  function bus(to) {
    const node = ac.createGain();
    node.connect(to);
    return node;
  }
  function unlock() {
    if (closed) return;
    try {
      if (!ac) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ac = new Context();
        master = bus(ac.destination);
        music = bus(master);
        track = window.CatMusic?.create(ac, music, "lunch");
        kit = instruments();
        const effects = ["chain", "bikeBell", "zoom", "plop", "board"];
        window.Foley?.prepare(ac, effects).then(() => {
          if (closed) return;
          for (const id of effects) kit[id] = window.Foley.sample(ac, id) || kit[id];
        });
        volume();
      }
      if (ac.state !== "running") ac.resume().catch(() => {});
    } catch {
      // A blocked audio device must not stop the race.
      ac = null;
    }
  }
  function volume() {
    if (!ac) return;
    const quiet = muted || stage === "pause";
    master.gain.value = quiet ? 0 : .78;
    if (quiet) {
      for (const s of playing) s.stop();
      playing.clear();
      wind = chain = skid = null;
      track?.update(false);
    }
  }
  function mute(value) {
    muted = value;
    volume();
  }
  function voice(name, to, t, level, rate = 1, duration, filter) {
    const s = ac.createBufferSource(), v = ac.createGain();
    s.buffer = kit[name];
    s.playbackRate.value = rate;
    s.connect(filter || v);
    if (filter) filter.connect(v);
    v.connect(to);
    v.gain.value = level;
    s.loop = duration === Infinity;
    s.onended = () => playing.delete(s);
    playing.add(s);
    s.start(t);
    if (duration && !s.loop) {
      v.gain.setTargetAtTime(0, t + duration - .022, .005);
      s.stop(t + duration + .01);
    }
    return { s, gain: v.gain, filter };
  }
  function band(hz, q) {
    const f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = hz;
    f.Q.value = q;
    return f;
  }
  function riding(t, speed, drift, boost, progress) {
    if (!wind) {
      wind = voice("air", master, t, 0, 1, Infinity, band(240, .68));
      chain = voice("chain", master, t, 0, 1, Infinity, band(2900, 1.4));
      skid = voice("air", master, t, 0, 1.72, Infinity, band(1370, 1.7));
    }
    const v = min(1, max(0, speed / 28));
    const under = (progress > .73 && progress < .762) || (progress > .799 && progress < .839);
    wind.filter.frequency.setTargetAtTime(190 + 560 * v + 480 * boost, t, .09);
    wind.gain.setTargetAtTime(v * (.088 + .048 * boost + (under ? .038 : 0)), t, .09);
    chain.s.playbackRate.setTargetAtTime(.35 + 1.42 * v, t, .05);
    chain.gain.setTargetAtTime(.067 * v, t, .06);
    skid.gain.setTargetAtTime(.106 * drift * v, t, .035);
  }

  function fx(id) {
    if (!ac || muted || stage === "pause") return;
    const t = ac.currentTime;
    if (t - last[id] < (id === "bonk" ? .19 : .055)) return;
    last[id] = t;
    if (id !== "click") {
      music.gain.cancelScheduledValues(t);
      music.gain.setTargetAtTime(.46, t, .012);
      music.gain.setTargetAtTime(1, t + .15, .11);
    }
    function hit(name, rate, gain, delay = 0) {
      return voice(name, master, t + delay, gain, rate);
    }
    function run(notes, gap, gain = .164) {
      notes.forEach((n, i) => hit("lead", pitch(n - 76), gain, gap * i));
    }
    function whoosh(low, high, length, gain) {
      const f = band(low, 1.1);
      const v = voice("air", master, t, 0, 1, length, f);
      f.frequency.exponentialRampToValueAtTime(high, t + length);
      v.gain.linearRampToValueAtTime(gain, t + length * .32);
      v.gain.linearRampToValueAtTime(0, t + length - .028);
    }
    switch (id) {
      case "click": hit("pick", 2.08, .115); break;
      case "bell": hit("bell", .75, .217); hit("rim", 2.4, .091); break;
      case "go": hit("bell", 1.5, .225); run([69,74,78,81], .052); break;
      case "pickup": run([81,86], .075); hit("bell", 1.19, .084, .076); break;
      case "turbo":
        if (kit.zoom) hit("zoom", 1.1, .16);
        else whoosh(170,2400,.58,.275);
        run([62,69,74,78], .049, .125); break;
      case "bonk":
        if (kit.board) { hit("board", .86, .19); break; }
        hit("kick", .81, .3); hit("rim", .7, .24); hit("rim", .5, .1, .087); break;
      case "ring":
        if (kit.bikeBell) hit("bikeBell", 1, .218);
        else { hit("bell", 1.14, .225); hit("bell", 1.17, .189, .108); }
        break;
      case "jam":
        if (kit.plop) { hit("plop", .83, .23); break; }
        for (let i = 0; i < 3; i++) {
          const pop = hit("pick", 1.85 - i * .3, .179, i * .084);
          pop.s.playbackRate.exponentialRampToValueAtTime(.44, t + i * .084 + .106);
        }
        break;
      case "draft": whoosh(350,1540,.38,.148); run([71,78], .072, .093); break;
      case "finish": hit("bell", 1.33, .2); run([76,80,83,88], .056); break;
      case "won":
        run([71,76,80,83,81,83,88], .106, .184);
        [52,59,64,68,71].forEach((n, i) => hit("pick", pitch(n - 62), .17, .632 + .015 * i));
        hit("bass", 1, .214, .632);
        hit("bell", 1.33, .128, .685);
        break;
      case "lost":
        run([76,73,71,68], .154, .144);
        hit("pick", 1.12, .133, .62);
        hit("bass", 1, .16, .62);
        break;
    }
  }

  function update(state, speed = 0, progress = 0, drift = 0, boost = 0) {
    if (stage !== state) {
      stage = state;
      if (stage !== "pause" && stage !== "race") {
        track?.update(false);
        if (wind) {
          for (const v of [wind, chain, skid]) {
            v.gain.setTargetAtTime(0, ac.currentTime, .05);
            v.s.stop(ac.currentTime + .25);
          }
          wind = chain = skid = null;
        }
      }
      volume();
    }
    if (!ac || muted || stage !== "race") return;
    const t = ac.currentTime;
    track?.update(true, progress >= .8 ? 1.04 : 1);
    riding(t, speed, drift, boost, progress);
  }
  function close() {
    if (closed) return;
    closed = true;
    window.removeEventListener("pagehide", pagehide);
    update("pause");
    track?.close();
    ac?.close().catch(() => {});
    ac = track = null;
  }
  function pagehide(event) {
    if (!event.persisted) close();
  }
  window.addEventListener("pagehide", pagehide);
  return { unlock, mute, fx, update, close };
};
