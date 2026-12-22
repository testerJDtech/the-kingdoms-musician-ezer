import { type Chord, formatSuffix } from './chords';
import { type Key, MAJOR_SCALE_SEMITONES } from './keys';
import { type Note, letterSteps, mod, pitchClass } from './notes';

/**
 * Nashville Number System conversion.
 *
 * Conventions used by this app (see docs/DESIGN_DECISIONS.md, "Nashville"):
 * - Numbers are Arabic numerals 1–7 relative to the tonic of the CURRENT key
 *   (internal modulations change the reference key).
 * - Chromatic degrees are measured against the major scale of the tonic and
 *   prefixed with ♭ or ♯ (e.g. ♭7 in a major key).
 * - Minor keys: 1 is the minor tonic ("1m"), so the relative major is ♭3.
 *   (The alternative "relative-major" convention, where minor songs are
 *   numbered from the relative major's 6m, is a documented future option.)
 * - Chord quality is written after the number: "m" minor, "°" diminished,
 *   "ø" half-diminished, other suffixes as in the chord symbol (maj7, sus4…).
 * - Slash chords express the bass as a degree: 4/5, 1/3.
 * - This is NOT Roman-numeral analysis: no upper/lower-case case semantics.
 */

export interface NashvilleOptions {
  accidentals?: 'ascii' | 'unicode';
}

export function degreeOf(note: Note, key: Key, accidentals: 'ascii' | 'unicode' = 'unicode'): string {
  const steps = letterSteps(key.tonic.letter, note.letter);
  const expected = MAJOR_SCALE_SEMITONES[steps];
  let diff = mod(pitchClass(note) - pitchClass(key.tonic), 12) - expected;
  if (diff > 6) diff -= 12;
  if (diff < -6) diff += 12;
  const flat = accidentals === 'unicode' ? '♭' : 'b';
  const sharp = accidentals === 'unicode' ? '♯' : '#';
  const prefix = diff < 0 ? flat.repeat(-diff) : sharp.repeat(diff);
  return prefix + String(steps + 1);
}

export function toNashville(chord: Chord, key: Key, opts: NashvilleOptions = {}): string {
  const acc = opts.accidentals ?? 'unicode';
  const deg = degreeOf(chord.root, key, acc);
  let suffix = chord.suffix;
  suffix = suffix.replace(/^m7b5/, 'ø7').replace(/^dim7/, '°7').replace(/^dim/, '°');
  const q = formatSuffix(suffix, 'standard', acc);
  const bass = chord.bass ? '/' + degreeOf(chord.bass, key, acc) : '';
  return deg + q + bass;
}
