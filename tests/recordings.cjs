// Run with node tests/recordings.cjs. No audio device or packages required.
"use strict";
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Original stereo PCM, in take order. A sound-effects update must leave
// both the family recordings and the choice of call for each scene intact.
const originals = {
  Nova: [
    "a9d5e69633120123ece5fea1319056028572c25ca1b6afb5c834414e6d8aa66a",
    "8296c800205bf0047650a9539f66325ed664e1a23438ae2f2ec9f500aeca2a9e",
    "d734ab89c181421a3fa7cc58ec7b18c3abed328aded883eca952e5458f98f0de",
  ],
  Epsilon: [
    "d400bec144d6b90a8a181d38a3ba049a343ce00f77cf7ce61a959a694f9dad83",
    "03227552970384baad47f0f8c81ccb810090f610c07586132581a27d7e4dfbe9",
    "d4f3fc52b54379b2642c14cf0b68c9f9eb2af26dff39c7643e7f32fdf9b81f2b",
    "7fd7b64208ccc65a497abb13a6d53a2e1534d5b2e0fe160b8f724539d8cdff2a",
  ],
};
const file = process.argv[2] || path.join(__dirname, "..", "index.html");
const html = fs.readFileSync(file, "utf8");
const recordings = JSON.parse(html.match(/^const recordings\s*=\s*(.+);$/m)[1]);
const start = html.indexOf("function makeAudio()"), end = html.indexOf("const bellyTiming", start);
assert(start >= 0 && end > start, "Missing house mixer");

// Capture the sources scheduled by the game's own mixer, including the
// modal games that request a different playback speed for their effects.
const started = [];
let ctx;
class AudioContext {
  constructor() { ctx = this; this.currentTime = 0; this.state = "running"; }
  createBuffer(numberOfChannels, length, sampleRate) {
    const channels = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
    return { numberOfChannels, sampleRate, length, duration: length / sampleRate,
      getChannelData: i => channels[i] };
  }
  createGain() { return { gain: {}, connect() {}, disconnect() {} }; }
  createBufferSource() {
    return { playbackRate: { value: 1 }, connect(node) { this.output = node; },
      start() { started.push(this); }, disconnect() {} };
  }
}
const audio = vm.runInNewContext(html.slice(start, end) + "\nmakeAudio()", {
  window: { AudioContext }, recordings, atob, setTimeout() {}, clearTimeout() {},
  Math: Object.assign(Object.create(Math), { random: () => 0 }),
});
audio.setIndoors(true);
audio.start();
audio.pause(false);
started.length = 0; // Discard the silent unlock buffer.

for (const [name, hashes] of Object.entries(originals)) {
  const takes = recordings[name].map(data => Buffer.from(data, "base64"));
  assert.deepEqual(takes.map(bytes => createHash("sha256").update(bytes).digest("hex")),
    hashes, name + " original recordings");
  function check(i) {
    const label = name + " take " + i, bytes = takes[i];
    assert.equal(started.length, 1, label);
    const source = started.pop(), b = source.buffer;
    assert.equal(source.playbackRate.value, 1, label);
    assert.equal(source.output.gain.value, name === "Nova" ? 0.107 : 0.155, label);
    assert.equal(b.numberOfChannels, 2, label);
    assert.equal(b.sampleRate, 48000, label);
    assert.equal(b.length, bytes.length / 4, label);
    for (let ch = 0; ch < 2; ch++) {
      const channel = b.getChannelData(ch);
      for (let j = 0; j < b.length; j++)
        assert.equal(channel[j], bytes.readInt16LE(4 * j + 2 * ch) / 32768, label);
    }
    source.onended();
    ctx.currentTime += 2;
  }
  for (let i = 0; i <= takes.length; i++) {
    audio.play(name);
    check(i % takes.length);
  }
  for (const i of [0, takes.length - 1, 1]) {
    audio.play(name, i);
    check(i);
  }
  audio.pause(true);
  audio.arcadeVoice(name, 1.3, false);
  check(2);
  audio.pause(false);
}
console.log("All seven original meows passed PCM, stereo playback and take selection checks.");
