// “Five Licks and a Question” • a little 6/8 for felt piano, pizzicato and celesta.
window.makeGroomAudio = function () {
  "use strict";
  const { PI, sin, cos, exp, abs, max, min } = Math;
  const tau = PI * 2, rate = 24000, pitch = n => 2 ** (n / 12);
  let ac, master, music, left, right, bank, purr, warningGrowl, recording;
  let muted = false, paused = false, closed = false, stage, step = 0, next = 0;
  let growlAt = 0, volume = -1, speed = 1;
  const random = () => Math.random() * 2 - 1;
  const unit = x => min(1, max(0, x));

  // Pre-render the instruments and close-up sounds once. Nothing gets synthesized
  // on the frames where the tongue or teeth make contact.
  function render(length, fn) {
    const buffer = ac.createBuffer(1, Math.round(length * rate), rate);
    const data = buffer.getChannelData(0);
    let peak = .0001;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      data[i] = fn(t, t / length) * min(1, t * 900, (length - t) * 100);
      peak = max(peak, abs(data[i]));
    }
    for (let i = 0; i < data.length; i++) data[i] /= peak;
    return buffer;
  }
  function resonance(width) {
    const r = exp(-PI * width / rate);
    let y = 0, z = 0;
    return (x, hz) => {
      const a = tau * hz / rate;
      const out = (1 - r) * sin(a) * x + 2 * r * cos(a) * y - r * r * z;
      z = y;
      return y = out;
    };
  }
  function contour(values, u) {
    const x = u * (values.length - 1), i = Math.floor(x), f = x - i;
    return values[i] + (values[i + 1] - values[i]) * f * f * (3 - 2 * f);
  }
  // The same two moving formants as Nova's house voice, here with much
  // shorter calls. The growl breaks up into irregular pulses low in her throat.
  function call(duration, pitches, mouth, rough = false) {
    const low = resonance(330), high = resonance(540);
    let phase = 0, flutter = 0, jitter = 0;
    return render(duration, (t, u) => {
      const open = contour(mouth, u);
      jitter += .03 * (random() - jitter);
      flutter += tau / rate * (32 - 9 * open + 45 * jitter);
      phase += tau / rate * contour(pitches, u) * (1 + .017 * sin(46 * t) +
        (rough ? .13 * sin(flutter) + .77 * jitter : .14 * jitter));
      const pulse = sin(phase + .92 * sin(phase)) + .44 * sin(3 * phase + 1.32 * sin(phase));
      const source = pulse + random() * (rough ? .92 : .17);
      const cry = low(source, (rough ? 405 : 660) + 705 * open) +
        .65 * high(source, (rough ? 940 : 1410) + 1240 * open);
      const trill = rough ? .62 + .31 * cos(flutter) + jitter : 1 + .1 * sin(phase / 2);
      return (.4 + .6 * open) * trill * min(1, 16 * u, 4 * (1 - u)) *
        (cry + .18 * sin(phase) + (rough ? .09 * sin(phase / 2) : 0));
    });
  }
  function breathing() {
    // Each breath has two distinct halves with a catch at the change of direction.
    const throat = resonance(120), nose = resonance(380);
    let phase = 0, flutter = 0;
    return render(4.76, (t, u) => {
      const inhale = sin(2 * tau * u + .23 * sin(tau * u));
      flutter += .008 * (random() - flutter);
      phase += tau / rate * (24.7 + 1.55 * inhale + .6 * sin(13 * t) + 9 * flutter);
      const air = random() * (.25 + .75 * (.5 + .5 * sin(phase)) ** 2);
      const buzz = sin(3 * phase) + .76 * sin(4 * phase) + .54 * sin(7 * phase);
      return (.25 + .75 * abs(inhale) ** .55) * (.9 + .1 * inhale) *
        (throat(air, 162 + 36 * inhale) + .28 * nose(air, 530) + .031 * buzz);
    });
  }
  function contact(bite) {
    const brush = resonance(1850), mouth = resonance(430);
    // A raspy pull through the coat, then a wet release. Each tiny bite
    // compresses that gesture into a double click.
    return render(bite ? .093 : .263, (t, u) => {
      const noise = random(), pull = sin(PI * u);
      const rasp = brush(noise, (bite ? 3850 : 1900) + 1820 * pull);
      const lip = mouth(noise, 630 + 1120 * u * u);
      const release = (u - .69) * 17;
      if (bite) return (rasp + lip) * (exp(-12 * u) + .52 * exp(-release * release)) +
        .17 * sin(tau * t * (1520 - 2400 * t)) * exp(-99 * t);
      return pull * (rasp * .36 * (.8 + .2 * sin(251 * t)) + lip * 1.2) +
        exp(-release * release) * (.09 * sin(tau * t * (2740 * t - 270)) + .22 * noise);
    });
  }
  function hiss() {
    const chest = resonance(750), teeth = resonance(1950), air = resonance(2600);
    return render(.885, (t, u) => {
      const x = random(), onset = exp(-19 * u);
      return min(1, t * 130, 3 * (1 - u)) * (.89 + .11 * cos(t * 32) + onset) *
        (chest(x, 1230 - 520 * u) + 1.12 * teeth(x, 4550 - 2100 * u) +
          .62 * air(x, 7200) + .17 * onset * sin(tau * t * 227));
    });
  }
  function paw() {
    const gust = resonance(820);
    return render(.24, (t, u) => {
      const slap = max(0, t - .039);
      return gust(random(), 2300 - 1940 * u) * sin(PI * u) +
        (sin(tau * slap * (211 - 450 * slap)) + .36 * random()) * min(1, 720 * slap) * exp(-42 * slap);
    });
  }

  function instruments() {
    function pluck(hz, decay, harmonics) {
      return render(1.48, t => {
        const a = tau * hz * t + .055 * (1 - exp(-83 * t));
        let s = .09 * random() * exp(-225 * t);
        for (let i = 0; i < harmonics.length; i++)
          s += harmonics[i] * sin(a * (i + 1) * (1 + i * .0005)) * exp(-decay * t * (1 + .55 * i));
        return min(1, t * 260) * s;
      });
    }
    return {
      bass: pluck(98, 4.7, [.85, .62, .27, .05, .15]),
      strings: pluck(293.665, 8.8, [.76, .5, .26, .23]),
      piano: pluck(523.251, 3.6, [.92, .36, .3, .07, .07]),
      celesta: render(1.49, t => {
        const a = tau * 1046.502 * t;
        return exp(-3.8 * t) * (sin(a) + .53 * sin(1.004 * a)) +
          exp(-11 * t) * (.47 * sin(a * 2.67) + .31 * sin(a * 3.13));
      }),
      brush: render(.18, t => random() * min(1, 112 * t) * exp(-25 * t)),
      wood: render(.16, t => (.8 * sin(5410 * t) + .37 * sin(12004 * t) + .82 * random()) * exp(-51 * t)),
      purr: breathing(), lick: contact(false), bite: contact(true), hiss: hiss(), swat: paw(),
      chirp: call(.23, [391, 412, 682, 696, 578], [.1, .18, .48, .12]),
      protest: call(.31, [480, 625, 643, 552, 320], [.04, .8, .47, .1]),
      yelp: call(.49, [479, 747, 766, 624, 451, 335], [.3, .94, .71, .28, .02]),
      growl: call(1.14, [188, 145, 171, 152, 192, 232, 132], [.02, .12, .21, .56, .1], true),
      query: call(.58, [268, 303, 446, 389, 357, 528], [.03, .31, .73, .14, .04]),
    };
  }
  // The house can supply its own recording of Epsilon. Keep a synthesized
  // questioning mew for direct arcade launches and older versions of the house.
  function voiceMessage(e) {
    if (e.source !== window.parent || window.parent === window ||
        (location.protocol !== "file:" && e.origin !== location.origin) ||
        e.data?.type !== "groom-voice" || typeof e.data.meow !== "string" || e.data.meow.length > 512000) return;
    try { recording = atob(e.data.meow); } catch { return; }
    if (bank) useRecording();
  }
  function useRecording() {
    if (!recording || recording.length % 4) return;
    const b = ac.createBuffer(2, recording.length / 4, 48000);
    for (let c = 0; c < 2; c++) {
      const samples = b.getChannelData(c);
      for (let i = 0, k = c * 2; i < samples.length; i++, k += 4) {
        const word = recording.charCodeAt(k) | recording.charCodeAt(k + 1) << 8;
        samples[i] = (word << 16 >> 16) / 32768;
      }
    }
    bank.epsilon = b;
    recording = null;
  }
  window.addEventListener("message", voiceMessage);

  function bus(to, pan = 0) {
    const node = pan && ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    if (node.pan) node.pan.value = pan;
    node.connect(to);
    return node;
  }
  function unlock() {
    if (closed) return;
    try {
      if (!ac) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ac = new Context({ latencyHint: "interactive" });
        master = bus(ac.destination);
        master.gain.value = muted ? 0 : .76;
        music = bus(master);
        left = bus(master, -.29);
        right = bus(master, .26);
        bank = instruments();
        useRecording();
      }
      if (!paused && ac.state !== "running") ac.resume().catch(() => {});
    } catch {
      // A blocked device should never prevent the game from starting.
      ac?.close().catch(() => {});
      ac = null;
    }
  }
  function mute(value) {
    muted = value;
    if (ac) master.gain.value = muted ? 0 : .76;
  }
  function pause(value) {
    paused = value;
    if (!ac) return;
    // Suspending this game's private clock freezes events already scheduled,
    // including the second and third notes of a pending nibble warning.
    if (paused) ac.suspend().catch(() => {});
    else ac.resume().catch(() => {});
  }
  function close() {
    closed = true;
    window.removeEventListener("message", voiceMessage);
    ac?.close().catch(() => {});
    ac = bank = purr = warningGrowl = null;
  }
  function sound(name, to, at, level, rate = 1, length) {
    const source = ac.createBufferSource(), amp = ac.createGain();
    source.buffer = bank[name];
    source.loop = length === Infinity;
    source.playbackRate.value = rate;
    source.connect(amp);
    amp.connect(to);
    amp.gain.value = level;
    source.start(at);
    if (length && !source.loop) {
      amp.gain.setTargetAtTime(0, at + length - .028, .009);
      source.stop(at + length + .035);
    }
    return { source, gain: amp.gain };
  }
  function duck(at, duration, gain) {
    music.gain.cancelScheduledValues(at);
    music.gain.setTargetAtTime(gain, at, .013);
    if (duration) music.gain.setTargetAtTime(1, at + duration, .13);
  }

  // One row per bar. The two cats trade a five-note figure. In the middle
  // eight the answer is always one eighth earlier than the question.
  const F = [41, 57, 60, 67], Dm = [38, 57, 60, 65], Gm = [43, 58, 62, 65],
    C = [36, 58, 64, 67], A = [45, 55, 61, 64], Bb = [34, 57, 62, 65],
    Am = [45, 55, 60, 64], G = [43, 59, 62, 65], Bbm = [34, 56, 61, 65];
  const bars = [
    [F,  72, 0, 69, 77, 76, 72], [Dm, 74, 0, 0, 69, 0, 65],
    [Gm, 70, 0, 67, 74, 72, 70], [C,  67, 0, 0,  0, 0, 70],
    [Am, 72, 0, 69, 76, 77, 79], [A,  76, 0, 0, 73, 0, 76],
    [Dm, 77, 0, 81, 79, 77, 76], [C,  72, 0, 0,  0, 0, 67],
    [F,  72, 0, 69, 77, 76, 72], [Dm, 74, 0, 0, 69, 0, 65],
    [Gm, 70, 0, 67, 74, 72, 70], [C,  67, 0, 0, 76, 0, 79],
    [Bb, 81, 0, 77, 74,  0, 70], [Bbm,73, 0, 0, 68, 0, 65],
    [F,  72, 0, 69, 67,  0, 65], [F,   0, 0, 0, 72, 0, 69],
    [Bb, 74, 0, 0, 77, 0, 74],   [Am, 72, 0, 76, 0, 72, 0],
    [Gm, 70, 0, 0, 74, 0, 70],   [F,  69, 0, 72, 0, 69, 0],
    [Dm, 77, 0, 0, 81, 0, 77],   [G,  79, 0, 74, 0, 71, 0],
    [Gm, 70, 0, 67, 65, 67, 70], [C,  72, 0, 0,  0, 0, 67],
    [F,  72, 0, 69, 77, 76, 72], [Dm, 74, 0, 0, 69, 0, 72],
    [Gm, 74, 0, 70, 79, 77, 74], [C,  76, 0, 0, 72, 0, 70],
    [Bb, 69, 0, 70, 74,  0, 77], [Bbm,80, 0, 0, 77, 0, 73],
    [F,  72, 0, 69, 67,  0, 65], [C,   0, 0, 0, 64, 0, 67],
  ];
  function score(t, progress) {
    if (!next || next < t - .06) next = t + .01;
    while (next < t + .14) {
      const bar = Math.floor(step / 6), i = step % 6;
      const row = bars[bar % bars.length], chord = row[0], note = row[1 + i];
      const beat = 20 / (72 + 17 * progress), at = next + (i % 3 === 2 ? .014 : 0);
      if (i === 0 || i === 3)
        sound("bass", music, at, i ? .064 : .104, pitch(chord[0] - 43 + (i ? 7 : 0)), beat * (i ? 1.2 : 2.2));
      if (i === 2 || i === 5) {
        for (let j = 1; j <= 3; j++)
          sound("strings", music, at + .009 * j, i === 2 ? .043 : .03, pitch(chord[j] - 62), beat * .71);
      }
      if (note) {
        const short = i === 5 || row[i + 2];
        sound("piano", music, at, i ? .058 : .083, pitch(note - 72), beat * (short ? .9 : 1.85));
        if ((bar % 4 === 1 && i === 0) || (progress > .48 && !short))
          sound("celesta", music, at + .012, .023, pitch(note - 72));
      }
      if (progress >= .22 && (i === 3 || i === 5))
        sound("wood", music, at, i === 3 ? .051 : .031, i === 3 ? .72 : .89);
      if (progress >= .49) sound("brush", music, at, i % 3 ? .018 : .038, 1 + random() * .1);
      if (progress >= .74 && (i === 1 || i === 4))
        sound("strings", music, next, .051, pitch(chord[i === 1 ? 3 : 2] - 50), beat * .77);
      next += beat;
      step++;
    }
  }
  function play(id) {
    if (!ac || muted || paused) return;
    const t = ac.currentTime;
    function notes(sequence, gap, level, delay = 0, tone = "celesta") {
      const root = { celesta: 84, piano: 72, strings: 62, bass: 43 }[tone];
      sequence.forEach((n, i) => sound(tone, master, t + delay + gap * i, level, pitch(n - root)));
    }
    switch (id) {
      case "button": sound("strings", master, t, .11, 1.86, .106); break;
      case "lick": sound("lick", master, t, .183, speed + .096 * random()); break;
      case "bite": sound("bite", left, t, .216, .98 + .15 * random()); break;
      case "chirp": sound("chirp", right, t, .136, 1 + .07 * random()); break;
      case "offended":
      case "eye":
        duck(t, .36, .32);
        sound(id === "eye" ? "yelp" : "protest", right, t, id === "eye" ? .29 : .185, 1 + .05 * random());
        break;
      case "warning":
        duck(t, .83, .21);
        notes([81, 81, 86], .137, .142);
        notes([69, 69, 74], .137, .103, 0, "strings");
        break;
      case "inspect": notes([76, 82], .16, .099, .09, "piano"); break;
      case "burst": notes([69, 72, 74, 77, 81], .046, .108, 0, "strings"); break;
      case "region": notes([84, 89, 93], .064, .094); break;
      case "win":
        duck(t, 0, 0);
        notes([72, 69, 77, 76, 72, 77], .143, .114, 0, "piano");
        notes([41, 48], .025, .13, .715, "bass");
        notes([65, 69, 72, 74, 77, 81], .088, .092, .728, "celesta");
        break;
      case "hiss": sound("hiss", right, t, .408); break;
      case "swat": sound("swat", master, t, .386); break;
      case "confused":
        if (bank.epsilon) sound("epsilon", left, t, .197);
        else sound("query", left, t, .184);
        break;
    }
  }
  function update(time, progress, patience, mode) {
    if (!ac || paused) return;
    const t = ac.currentTime;
    if (stage !== mode) {
      stage = mode;
      step = next = growlAt = 0;
      duck(t, 0, mode === "play" ? 1 : 0);
    }
    if (mode === "play" && !muted) score(t, progress);
    const warn = mode === "play" && patience > 0 && patience <= 20;
    if (warn && time >= growlAt && !muted) {
      growlAt = time + 3.7;
      warningGrowl = sound("growl", right, t + .19, .21, .91 + .05 * random());
    } else if (!warn && warningGrowl) {
      warningGrowl.gain.setTargetAtTime(0, t, .04);
      warningGrowl = null;
      growlAt = 0;
    }
    speed = mode === "play" ? 1 + .19 * progress : 1;
    const comfort = mode === "won" ? 1.25 : mode === "play" && patience > 60 ? (patience - 40) / 60 : 0;
    if (!purr) purr = sound("purr", right, t, 0, 1, Infinity);
    if (comfort !== volume) {
      purr.gain.setTargetAtTime(.161 * comfort, t, comfort ? .14 : .052);
      purr.source.playbackRate.setTargetAtTime(1.08 - .09 * comfort, t, .3);
      volume = comfort;
    }
  }
  return { unlock, mute, pause, update, play, close };
};
