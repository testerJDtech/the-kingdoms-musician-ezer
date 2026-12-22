import { type Note, formatNote, letterSteps, mod, parseNote, pitchClass, noteAbove } from './notes';

export type Mode = 'major' | 'minor';

export interface Key {
  tonic: Note;
  mode: Mode;
}

/**
 * Conventional key spellings used when a key must be chosen from a pitch class
 * (e.g. "transpose up one semitone"). Chosen to minimise accidentals; the
 * six-accidental ties are resolved towards the spelling most common in
 * worship-band practice (F# major for guitar-friendliness, Eb minor).
 * Documented in docs/DESIGN_DECISIONS.md.
 */
const MAJOR_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_KEYS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

export function preferredKey(pc: number, mode: Mode): Key {
  const name = (mode === 'major' ? MAJOR_KEYS : MINOR_KEYS)[mod(pc, 12)];
  return { tonic: parseNote(name)!, mode };
}

export function allKeys(mode: Mode): Key[] {
  return Array.from({ length: 12 }, (_, pc) => preferredKey(pc, mode));
}

/** Parse "Bb", "F#m", "Ebmin", "A minor". */
export function parseKey(text: string): Key | null {
  const m = /^([A-G](?:#|b|♯|♭)?)\s*(m|min|minor|maj|major)?$/i.exec(text.trim());
  if (!m) return null;
  const tonic = parseNote(m[1]);
  if (!tonic) return null;
  const q = (m[2] ?? '').toLowerCase();
  const mode: Mode = q === 'm' || q === 'min' || q === 'minor' ? 'minor' : 'major';
  // Preserve "M" vs "m": a lone capital M is not used for keys in this app.
  return { tonic, mode };
}

export function formatKey(key: Key, style: 'ascii' | 'unicode' = 'ascii', long = false): string {
  const t = formatNote(key.tonic, style);
  if (long) return `${t} ${key.mode}`;
  return key.mode === 'minor' ? `${t}m` : t;
}

export function keysEqual(a: Key, b: Key): boolean {
  return pitchClass(a.tonic) === pitchClass(b.tonic) && a.mode === b.mode;
}

/** A transposition expressed as a diatonic interval: letter steps + semitones. */
export interface Interval {
  steps: number;
  semitones: number;
}

export function intervalBetween(from: Note, to: Note): Interval {
  return { steps: letterSteps(from.letter, to.letter), semitones: mod(pitchClass(to) - pitchClass(from), 12) };
}

export function transposeKey(key: Key, interval: Interval): Key {
  return { tonic: noteAbove(key.tonic, interval.steps, interval.semitones), mode: key.mode };
}

/** Semitone distance (−6…+5) used for the "± semitones" readout. */
export function signedSemitones(from: Key, to: Key): number {
  let d = mod(pitchClass(to.tonic) - pitchClass(from.tonic), 12);
  if (d > 6) d -= 12;
  return d;
}

/** Number of sharps (positive) or flats (negative) in the key signature. */
export function keySignature(key: Key): number {
  // Position on the circle of fifths of the relative major.
  const majorTonic = key.mode === 'minor' ? noteAbove(key.tonic, 2, 3) : key.tonic;
  const order = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
  return order.indexOf(majorTonic.letter) - 1 + majorTonic.accidental * 7;
}

export function relativeKey(key: Key): Key {
  return key.mode === 'major'
    ? { tonic: noteAbove(key.tonic, 5, 9), mode: 'minor' }
    : { tonic: noteAbove(key.tonic, 2, 3), mode: 'major' };
}

/** Major scale intervals used as the reference for scale degrees (Nashville, formulas). */
export const MAJOR_SCALE_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
