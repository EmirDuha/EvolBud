// EvolBud's voice. No audio files: every sound is a few synthesized 8-bit notes.
window.EvolSound = (() => {
  // Each form mumbles in its own voice: [wave, pitch in Hz, seconds per syllable, pitch range]
  const VOICES = {
    egg: ['square', 190, 0.09, 1.1],
    baby: ['square', 330, 0.075, 1.5],
    iron: ['sawtooth', 125, 0.09, 1.25],
    coffee: ['triangle', 175, 0.12, 1.2],
    charge: ['sine', 880, 0.08, 1.5],
    spark: ['square', 520, 0.05, 1.7],
    moss: ['triangle', 260, 0.1, 1.4],
    theorem: ['square', 210, 0.085, 1.3],
    shadow: ['sawtooth', 150, 0.13, 1.15]
  };

  // [pitch, start, length, wave, pitch to slide to]
  const CUES = {
    pet: Array.from({ length: 9 }, (_, i) => [i % 2 ? 150 : 175, i * 0.045, 0.04, 'triangle']),
    hatch: [[392, 0, 0.09], [523, 0.1, 0.09], [659, 0.2, 0.2]],
    evolve: [[392, 0, 0.1], [523, 0.11, 0.1], [659, 0.22, 0.1], [784, 0.33, 0.1], [1047, 0.44, 0.32]],
    mega: [[262, 0, 0.12], [392, 0.13, 0.12], [523, 0.26, 0.12], [659, 0.39, 0.12], [784, 0.52, 0.12], [1047, 0.65, 0.5], [1319, 0.67, 0.5]],
    rise: [[131, 0, 1.9, 'triangle', 523], [165, 0.6, 1.3, 'triangle', 659]],
    level: [[523, 0, 0.05], [659, 0.06, 0.05], [784, 0.12, 0.05], [1047, 0.18, 0.18]],
    commit: [[988, 0, 0.07], [1319, 0.08, 0.3]],
    pass: [[659, 0, 0.06], [784, 0.07, 0.06], [988, 0.14, 0.2]],
    fail: [[311, 0, 0.12], [233, 0.14, 0.3, 'square', 165]],
    panic: [[740, 0, 0.09], [740, 0.16, 0.09]],
    sleep: [[330, 0, 0.55, 'triangle', 165]],
    on: [[660, 0, 0.06], [880, 0.07, 0.1]]
  };

  let ctx;

  // Browsers keep audio locked until the page is clicked. Sounds from before that are dropped, not queued.
  async function ready() {
    ctx = ctx || new AudioContext();
    if (ctx.state === 'running') return true;
    const asked = performance.now();
    await ctx.resume();
    return performance.now() - asked < 500;
  }

  function note(out, start, [pitch, at, length, wave = 'square', slide]) {
    const t = start + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // Square and sawtooth sound much louder than sine and triangle
    const loud = wave === 'square' || wave === 'sawtooth' ? 0.35 : 1;
    osc.type = wave;
    osc.frequency.setValueAtTime(pitch, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + length);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(loud, t + 0.008);
    gain.gain.linearRampToValueAtTime(0, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.02);
  }

  function mumble(text, form) {
    const [wave, pitch, step, range] = VOICES[form];
    const syllables = Math.max(2, Math.min(7, Math.ceil(text.length / 6)));
    return Array.from({ length: syllables }, (_, i) => {
      const letter = text.charCodeAt((i * 5) % text.length) % 8;
      return [pitch * range ** (letter / 7), i * step, step * 0.8, wave];
    });
  }

  // cue: a name from CUES, text: a line to mumble after it. Both are optional.
  async function play({ cue, text, form, volume }) {
    if (!(await ready())) return;
    const out = ctx.createGain();
    out.gain.value = (volume / 100) ** 2 * 0.6;
    out.connect(ctx.destination);
    const start = ctx.currentTime + 0.02;
    const notes = cue ? CUES[cue] : [];
    notes.forEach((n) => note(out, start, n));
    if (!text) return;
    const last = notes[notes.length - 1];
    const wait = last ? last[1] + last[2] + 0.12 : 0;
    mumble(text, form).forEach((n) => note(out, start + wait, n));
  }

  return { play, unlock: () => { ready(); } };
})();