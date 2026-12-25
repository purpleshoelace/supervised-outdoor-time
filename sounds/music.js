// The house and each arcade use their own audio context. Load just the current
// instrumental, even on file: URLs, and keep its gain separate from cat calls.
window.CatMusic = (() => {
  "use strict";
  const root = new URL(".", document.currentScript.src);
  const tracks = new Map(), pending = new Map();
  const levels = {
    house: .063, night: .117, supper: .124, groom: .15,
    lunch: .158, pinball: .116, ants: .114, fly: .105,
  };
  const setting = new URLSearchParams(location.search).get("music");
  let enabled = true;
  try { enabled = localStorage.getItem("sot.music") !== "off"; } catch {}
  if (setting !== null) enabled = setting !== "0";

  function register(name, start, end, data) {
    tracks.set(name, { start, end, data });
  }

  function load(name) {
    if (!pending.has(name)) {
      pending.set(name, new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL(name + ".js?v=1", root);
        script.onload = () => resolve(tracks.get(name));
        script.onerror = reject;
        document.head.appendChild(script);
      }));
    }
    return pending.get(name);
  }

  // Loop between matching phrases inside the performance. A short blend
  // before the wrap avoids clicks and excludes MP3 padding at both ends.
  async function decode(ctx, name) {
    const { data, start, end } = await load(name);
    const raw = atob(data), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const buffer = await ctx.decodeAudioData(bytes.buffer);
    const rate = buffer.sampleRate, a = Math.round(start * rate), b = Math.round(end * rate);
    const n = Math.round(rate * (name === "house" ? .32 : .1));
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const y = buffer.getChannelData(ch);
      for (let i = 0; i < n; i++) {
        const mix = .5 - .5 * Math.cos(Math.PI * i / (n - 1));
        y[b - n + i] = (1 - mix) * y[b - n + i] + mix * y[a - n + i];
      }
    }
    return { buffer, start, end };
  }

  function create(ctx, destination, name) {
    let clip, loading, source, gain, closed = false;
    let active = false, rate = 1, volume = 1, offset = 0, since = 0;
    function remember(now) {
      offset += (now - since) * rate;
      since = now;
      if (offset >= clip.end) offset = clip.start + (offset - clip.start) % (clip.end - clip.start);
    }
    function stop() {
      if (!source) return;
      const now = ctx.currentTime;
      remember(now);
      gain.setTargetAtTime(0, now, .017);
      source.stop(now + .09);
      source = gain = null;
    }
    function sync() {
      if (closed || ctx.state === "closed") return;
      if (!active || !enabled || document.hidden) return stop();
      if (!clip) {
        // A missing track must not prevent play or mute the sound effects.
        loading ??= decode(ctx, name).then(result => {
          if (!closed) { clip = result; sync(); }
        }).catch(() => {});
        return;
      }
      if (source) return;
      source = ctx.createBufferSource();
      source.buffer = clip.buffer;
      source.loop = true;
      source.loopStart = clip.start;
      source.loopEnd = clip.end;
      source.playbackRate.value = rate;
      const amp = ctx.createGain();
      gain = amp.gain;
      gain.value = 0;
      source.connect(amp).connect(destination);
      source.onended = () => amp.disconnect();
      since = ctx.currentTime;
      gain.setTargetAtTime(levels[name] * volume, since, name === "house" ? .42 : .09);
      source.start(since, offset);
    }
    function update(on, speed = 1, level = 1) {
      if (closed) return;
      active = on;
      if (source && speed !== rate) {
        remember(ctx.currentTime);
        source.playbackRate.setTargetAtTime(speed, since, .24);
      }
      if (source && volume !== level)
        gain.setTargetAtTime(levels[name] * level, ctx.currentTime, level < volume ? .044 : .24);
      rate = speed;
      volume = level;
      sync();
    }
    function close() {
      if (closed) return;
      document.removeEventListener("visibilitychange", sync);
      stop();
      closed = true;
      clip = null;
    }
    document.addEventListener("visibilitychange", sync);
    return { update, close };
  }

  return {
    create, register,
    get enabled() { return enabled; },
    set enabled(on) {
      enabled = !!on;
      try { localStorage.setItem("sot.music", enabled ? "on" : "off"); } catch {}
    },
  };
})();
