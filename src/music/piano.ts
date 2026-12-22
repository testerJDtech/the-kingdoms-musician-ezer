import { type Chord, type ChordTone, type ToneRole, analyseChord } from './chords';
import { type Note, mod, pitchClass } from './notes';

/**
 * Piano voicing generation.
 *
 * Rules (see docs/DESIGN_DECISIONS.md, "Voicing is not arrangement"):
 * - Basic voicings are the default and ALWAYS keep every essential tone of
 *   the written chord (third/suspension, seventh, named extensions and
 *   alterations). Only the natural fifth and, when the left hand plays it,
 *   the root may be omitted from the right hand — and omissions are listed.
 * - Voicings never add tones that are not in the chord symbol.
 * - A simpler harmony is an arrangement decision, never a voicing side-effect.
 */

export interface VoicedNote {
  midi: number;
  note: Note;
  degree: string;
  role: ToneRole | 'bass';
}

export type VoicingComplexity = 'basic' | 'inversion' | 'advanced';

export interface PianoVoicing {
  id: string;
  name: string;
  complexity: VoicingComplexity;
  description: string;
  leftHand: VoicedNote[];
  rightHand: VoicedNote[];
  /** Degrees deliberately not played, with the reason. */
  omitted: { degree: string; reason: string }[];
  /** Suggested fingering (thumb = 1), right hand low→high, left hand low→high. */
  fingering: { left: number[]; right: number[] };
}

const LH_MIN = 43; // G2
const RH_MIN = 60; // C4

function placeAtOrAbove(pc: number, min: number): number {
  return min + mod(pc - min, 12);
}

function voiceStack(tones: ChordTone[], startMin: number): VoicedNote[] {
  const out: VoicedNote[] = [];
  let floor = startMin;
  for (const t of tones) {
    const midi = placeAtOrAbove(pitchClass(t.note), floor);
    out.push({ midi, note: t.note, degree: t.degree, role: t.role });
    floor = midi + 1;
  }
  return out;
}

function rhFingering(count: number): number[] {
  if (count <= 1) return [1];
  if (count === 2) return [1, 5];
  if (count === 3) return [1, 3, 5];
  if (count === 4) return [1, 2, 3, 5];
  return [1, 2, 3, 4, 5].slice(0, count);
}

function lhFingering(count: number): number[] {
  if (count <= 1) return [5];
  if (count === 2) return [5, 1];
  return [5, 3, 1];
}

function bassNote(chord: Chord, tones: ChordTone[]): VoicedNote {
  const bass = chord.bass ?? chord.root;
  const bassTone = tones.find((t) => pitchClass(t.note) === pitchClass(bass));
  return {
    midi: placeAtOrAbove(pitchClass(bass), LH_MIN),
    note: bass,
    degree: bassTone ? bassTone.degree : 'bass',
    role: 'bass',
  };
}

/** Tones the right hand must play for the basic voicing. */
function basicRightHandTones(chord: Chord): { tones: ChordTone[]; omitted: { degree: string; reason: string }[] } {
  const a = analyseChord(chord);
  const omitted: { degree: string; reason: string }[] = [];
  let tones = a.tones;
  const isExtended = tones.length >= 5;
  if (isExtended) {
    tones = tones.filter((t) => {
      if (t.degree === '5') { omitted.push({ degree: '5', reason: 'Least essential tone; omitted to keep the voicing playable.' }); return false; }
      if (t.role === 'root') { omitted.push({ degree: '1', reason: 'Played by the left hand.' }); return false; }
      return true;
    });
  }
  return { tones, omitted };
}

export function basicVoicing(chord: Chord): PianoVoicing {
  const a = analyseChord(chord);
  const { tones, omitted } = basicRightHandTones(chord);
  // Root-position stacking from the lowest right-hand tone.
  const rh = voiceStack(tones, RH_MIN);
  const lh = [bassNote(chord, a.tones)];
  return {
    id: 'basic',
    name: 'Basic',
    complexity: 'basic',
    description: chord.bass
      ? 'Left hand plays the slash bass note; right hand plays the chord in root position.'
      : tones.length < a.tones.length
        ? 'Left hand plays the root; right hand keeps every essential tone (third, seventh and extensions).'
        : 'Left hand plays the root; right hand plays the chord in root position.',
    leftHand: lh,
    rightHand: rh,
    omitted,
    fingering: { left: lhFingering(1), right: rhFingering(rh.length) },
  };
}

/**
 * An extension (9th, 11th, 13th, added tone) voiced a semitone BELOW another chord tone makes a cluster
 * (e.g. E directly under F in Dm9). Lift such extensions an octave so they sit on top, where they belong.
 * Chord tones (e.g. the B–C of a close Cmaj7) are left alone: that colour is part of the chord.
 */
function liftExtensionClusters(rh: VoicedNote[]): VoicedNote[] {
  const out = rh.map((n) => ({ ...n }));
  for (let guard = 0; guard < out.length; guard++) {
    out.sort((a, b) => a.midi - b.midi);
    const i = out.findIndex((n, k) => k < out.length - 1 && out[k + 1].midi - n.midi === 1 && (n.role === 'extension' || n.role === 'added'));
    if (i < 0) break;
    out[i].midi += 12;
  }
  return out.sort((a, b) => a.midi - b.midi);
}

const INVERSION_NAMES = ['Root position', 'First inversion', 'Second inversion', 'Third inversion', 'Fourth inversion'];

export function inversions(chord: Chord): PianoVoicing[] {
  const a = analyseChord(chord);
  const { tones, omitted } = basicRightHandTones(chord);
  if (tones.length > 4) return [];
  const seen = new Set<string>();
  const result: PianoVoicing[] = [];
  tones.forEach((_, i) => {
    const rotated = [...tones.slice(i), ...tones.slice(0, i)];
    const rh = liftExtensionClusters(voiceStack(rotated, RH_MIN));
    const sig = rh.map((n) => n.midi).join(',');
    if (seen.has(sig)) return; // lifting can turn an inversion into one already listed
    seen.add(sig);
    result.push({
      id: `inv-${i}`,
      name: INVERSION_NAMES[i] ?? `Inversion ${i}`,
      complexity: i === 0 ? 'basic' : 'inversion',
      description: i === 0 ? 'Lowest right-hand note is the root (or first essential tone).' : `Lowest right-hand note is the ${rh[0].degree}.`,
      leftHand: [bassNote(chord, a.tones)],
      rightHand: rh,
      omitted,
      fingering: { left: lhFingering(1), right: rhFingering(rh.length) },
    } satisfies PianoVoicing);
  });
  return result;
}

/** Spread (open) voicing: LH root + fifth or seventh, RH the remaining tones. Same harmony, wider spacing. */
export function spreadVoicing(chord: Chord): PianoVoicing {
  const a = analyseChord(chord);
  const bass = bassNote(chord, a.tones);
  const seventh = a.tones.find((t) => t.role === 'seventh');
  const fifth = a.tones.find((t) => t.role === 'fifth');
  const lhPartner = seventh ?? fifth;
  const lh: VoicedNote[] = [bass];
  if (lhPartner && !chord.bass) {
    lh.push({ midi: placeAtOrAbove(pitchClass(lhPartner.note), bass.midi + 1), note: lhPartner.note, degree: lhPartner.degree, role: lhPartner.role });
  }
  const used = new Set([pitchClass(bass.note), ...(lhPartner && !chord.bass ? [pitchClass(lhPartner.note)] : [])]);
  const rest = a.tones.filter((t) => !used.has(pitchClass(t.note)) && t.role !== 'root');
  const omitted: { degree: string; reason: string }[] = [];
  const rhTones = rest.length > 4 ? rest.filter((t) => { if (t.degree === '5') { omitted.push({ degree: '5', reason: 'Omitted to avoid an overcrowded right hand.' }); return false; } return true; }) : rest;
  const rh = voiceStack(rhTones, Math.max(RH_MIN, lh[lh.length - 1].midi + 3));
  return {
    id: 'spread',
    name: 'Spread (open) voicing',
    complexity: 'advanced',
    description: 'Wider spacing for a fuller, more resonant sound. Same chord tones; nothing added.',
    leftHand: lh,
    rightHand: rh,
    omitted,
    fingering: { left: lhFingering(lh.length), right: rhFingering(rh.length) },
  };
}

/** For chords with extensions: rootless upper structure with the guide tones at the bottom. */
export function upperStructureVoicing(chord: Chord): PianoVoicing | null {
  const a = analyseChord(chord);
  if (!a.tones.some((t) => t.role === 'extension' || t.role === 'added' || t.role === 'seventh')) return null;
  const order: ToneRole[] = ['third', 'suspension', 'seventh', 'sixth', 'extension', 'added', 'fifth'];
  const rhTones = [...a.tones]
    .filter((t) => t.role !== 'root')
    .sort((x, y) => order.indexOf(x.role) - order.indexOf(y.role) || x.semitones - y.semitones)
    .filter((t, _i, arr) => !(t.degree === '5' && arr.length > 4));
  const omitted = a.tones.some((t) => t.degree === '5') && !rhTones.some((t) => t.degree === '5')
    ? [{ degree: '5', reason: 'Omitted: the guide tones and extensions define this chord.' }]
    : [];
  const rh = voiceStack(rhTones, 57);
  return {
    id: 'upper',
    name: 'Guide-tone voicing',
    complexity: 'advanced',
    description: 'Third and seventh at the bottom of the right hand, extensions on top; left hand plays the bass.',
    leftHand: [bassNote(chord, a.tones)],
    rightHand: rh,
    omitted: [...omitted, { degree: '1', reason: 'Played by the left hand.' }],
    fingering: { left: lhFingering(1), right: rhFingering(rh.length) },
  };
}

export function pianoVoicings(chord: Chord): PianoVoicing[] {
  const list: PianoVoicing[] = [basicVoicing(chord)];
  list.push(...inversions(chord).slice(1));
  list.push(spreadVoicing(chord));
  const upper = upperStructureVoicing(chord);
  if (upper) list.push(upper);
  return list;
}

/**
 * Voice-leading suggestion: choose the right-hand inversion of `next`
 * that moves the least total distance from the previous right-hand notes.
 */
export function voiceLeadingSuggestion(prevRightHand: number[], next: Chord): PianoVoicing {
  const options = inversions(next);
  const pool = options.length ? options : [basicVoicing(next)];
  const distance = (v: PianoVoicing) => {
    const a = [...prevRightHand].sort((x, y) => x - y);
    const b = v.rightHand.map((n) => n.midi).sort((x, y) => x - y);
    let sum = 0;
    for (let i = 0; i < Math.max(a.length, b.length); i++) sum += Math.abs((a[Math.min(i, a.length - 1)] ?? 0) - (b[Math.min(i, b.length - 1)] ?? 0));
    return sum;
  };
  // Consider each inversion an octave lower too, to stay near the previous position.
  const candidates = pool.flatMap((v) => [v, { ...v, rightHand: v.rightHand.map((n) => ({ ...n, midi: n.midi - 12 })) }])
    .filter((v) => v.rightHand[0].midi >= 52);
  return candidates.reduce((best, v) => (distance(v) < distance(best) ? v : best), candidates[0]);
}
