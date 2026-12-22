import { frequencyOfMidi } from '../music';

/**
 * SMALL ORIGINAL SYNTHESISED AUDIO DEMONSTRATION (Phase 1).
 * Generated in the browser with the Web Audio API: a soft electric-piano-like
 * tone. No recordings, no samples, no network. Scope: individual notes,
 * chords, scales, intervals and simple progression playback.
 * See docs/AUDIO_ARCHITECTURE.md for the production audio plan.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const active = new Set<AudioScheduledSourceNode>();

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.22;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function audioSupported(): boolean {
  return typeof window !== 'undefined' && Boolean(window.AudioContext ?? (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
}

function tone(c: AudioContext, midi: number, start: number, duration: number, velocity = 0.8) {
  const f = frequencyOfMidi(midi);
  const g = c.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(velocity, start + 0.012);
  g.gain.exponentialRampToValueAtTime(velocity * 0.35, start + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = Math.min(6000, f * 6);
  g.connect(filter).connect(master!);
  for (const [type, mult, amp] of [['triangle', 1, 1], ['sine', 2, 0.25]] as const) {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.value = f * mult;
    const og = c.createGain();
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(start);
    o.stop(start + duration + 0.05);
    active.add(o);
    o.onended = () => active.delete(o);
  }
}

export function stopAll() {
  for (const n of active) { try { n.stop(); } catch { /* already stopped */ } }
  active.clear();
}

/** Play notes together (or as an arpeggio when `spread` > 0 seconds). */
export function playNotes(midis: number[], opts: { duration?: number; spread?: number; at?: number } = {}) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + 0.02 + (opts.at ?? 0);
  const sorted = [...midis].sort((a, b) => a - b);
  sorted.forEach((m, i) => tone(c, m, t0 + i * (opts.spread ?? 0.025), opts.duration ?? 1.8, 0.7 / Math.sqrt(sorted.length)));
}

export function playSequence(midis: number[], step = 0.32) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + 0.02;
  midis.forEach((m, i) => tone(c, m, t0 + i * step, step * 2.2, 0.6));
}

/** Progression playback: one chord per entry, `beats` long at `bpm`. Returns total seconds. */
export function playProgression(chords: { midis: number[]; beats: number }[], bpm: number): number {
  const c = audio();
  if (!c) return 0;
  let t = 0;
  const beat = 60 / bpm;
  for (const ch of chords) {
    const t0 = c.currentTime + 0.05 + t;
    ch.midis.forEach((m) => tone(c, m, t0, ch.beats * beat * 0.95, 0.55 / Math.sqrt(ch.midis.length)));
    t += ch.beats * beat;
  }
  return t;
}

/** Metronome click (for the practice studio). */
export function click(accent = false) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = accent ? 1600 : 1100;
  g.gain.setValueAtTime(0.6, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.05);
  o.connect(g).connect(master!);
  o.start();
  o.stop(c.currentTime + 0.06);
}
