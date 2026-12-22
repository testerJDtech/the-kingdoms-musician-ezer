import { type Chord, transposeChord } from './chords';
import { type Interval, type Key, intervalBetween, preferredKey, transposeKey } from './keys';
import { mod, pitchClass } from './notes';

/**
 * Song-level transposition.
 *
 * A transposition is defined by (source key → target key). The same diatonic
 * interval is applied to every chord, slash-bass and internal key change, so
 * enharmonic spelling follows the target key (e.g. F#m7b5 in G → Gm7b5 in Ab).
 * Lyrics and arrangement structure are never touched.
 */
export interface Transposition {
  from: Key;
  to: Key;
  interval: Interval;
}

export function makeTransposition(from: Key, to: Key): Transposition {
  return { from, to, interval: intervalBetween(from.tonic, to.tonic) };
}

/** Target key `semitones` away from `from`, spelled conventionally. */
export function keyBySemitones(from: Key, semitones: number): Key {
  return preferredKey(pitchClass(from.tonic) + semitones, from.mode);
}

export function transposeInSong(chord: Chord, t: Transposition): Chord {
  return transposeChord(chord, t.interval);
}

export function transposeSectionKey(key: Key, t: Transposition): Key {
  return transposeKey(key, t.interval);
}

/**
 * Transpose a stand-alone chord by semitones (Toolkit). The chord's own root
 * is treated as a tonic so the new root gets a conventional key spelling and
 * slash-bass notes keep their interval relationship to the root.
 */
export function transposeChordBySemitones(chord: Chord, semitones: number): Chord {
  const mode = /^m(?!aj)|^dim|^m7b5/.test(chord.suffix) ? 'minor' : 'major';
  const from: Key = { tonic: chord.root, mode };
  const to = preferredKey(pitchClass(chord.root) + semitones, mode);
  return transposeChord(chord, intervalBetween(from.tonic, to.tonic));
}

export interface CapoSuggestion {
  capo: number;
  shapeKey: Key;
}

const FRIENDLY_SHAPE_KEYS_MAJOR = ['C', 'G', 'D', 'A', 'E'];
const FRIENDLY_SHAPE_KEYS_MINOR = ['A', 'E', 'D'];

/** Capo positions (1–7) that let a guitarist use open-position shapes for a sounding key. */
export function capoSuggestions(sounding: Key): CapoSuggestion[] {
  const friendly = sounding.mode === 'major' ? FRIENDLY_SHAPE_KEYS_MAJOR : FRIENDLY_SHAPE_KEYS_MINOR;
  const out: CapoSuggestion[] = [];
  for (let capo = 0; capo <= 7; capo++) {
    const shapeKey = preferredKey(pitchClass(sounding.tonic) - capo, sounding.mode);
    if (shapeKey.tonic.accidental === 0 && friendly.includes(shapeKey.tonic.letter)) out.push({ capo, shapeKey });
  }
  return out;
}

/** Shapes to play with a capo: the sounding chord moved down by the capo fret, spelled in the shape key. */
export function capoShapeChord(chord: Chord, sounding: Key, capo: number): Chord {
  if (capo === 0) return chord;
  const shapeKey = preferredKey(pitchClass(sounding.tonic) - capo, sounding.mode);
  return transposeChord(chord, intervalBetween(sounding.tonic, shapeKey.tonic));
}

export function semitoneDistance(a: Key, b: Key): number {
  let d = mod(pitchClass(b.tonic) - pitchClass(a.tonic), 12);
  if (d > 6) d -= 12;
  return d;
}
