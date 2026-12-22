import { type Note, noteAbove, pitchClass, simplify, spellPitchClass } from './notes';

export interface ScaleDefinition {
  id: string;
  name: string;
  /** Degree labels relative to the major scale, e.g. ["1","2","b3",…]. */
  degrees: string[];
  /** Step pattern for teaching, W = whole tone, H = semitone, m3 = minor third. */
  pattern: string[];
  family: 'major' | 'minor' | 'pentatonic' | 'blues' | 'mode' | 'chromatic';
}

const D: Record<string, [number, number]> = {
  '1': [0, 0], b2: [1, 1], '2': [1, 2], '#2': [1, 3], b3: [2, 3], '3': [2, 4], '4': [3, 5], '#4': [3, 6],
  b5: [4, 6], '5': [4, 7], '#5': [4, 8], b6: [5, 8], '6': [5, 9], bb7: [6, 9], b7: [6, 10], '7': [6, 11],
};

export const SCALES: ScaleDefinition[] = [
  { id: 'major', name: 'Major (Ionian)', degrees: ['1', '2', '3', '4', '5', '6', '7'], pattern: ['W', 'W', 'H', 'W', 'W', 'W', 'H'], family: 'major' },
  { id: 'natural-minor', name: 'Natural minor (Aeolian)', degrees: ['1', '2', 'b3', '4', '5', 'b6', 'b7'], pattern: ['W', 'H', 'W', 'W', 'H', 'W', 'W'], family: 'minor' },
  { id: 'harmonic-minor', name: 'Harmonic minor', degrees: ['1', '2', 'b3', '4', '5', 'b6', '7'], pattern: ['W', 'H', 'W', 'W', 'H', 'W+H', 'H'], family: 'minor' },
  { id: 'melodic-minor', name: 'Melodic minor (ascending)', degrees: ['1', '2', 'b3', '4', '5', '6', '7'], pattern: ['W', 'H', 'W', 'W', 'W', 'W', 'H'], family: 'minor' },
  { id: 'major-pentatonic', name: 'Major pentatonic', degrees: ['1', '2', '3', '5', '6'], pattern: ['W', 'W', 'W+H', 'W', 'W+H'], family: 'pentatonic' },
  { id: 'minor-pentatonic', name: 'Minor pentatonic', degrees: ['1', 'b3', '4', '5', 'b7'], pattern: ['W+H', 'W', 'W', 'W+H', 'W'], family: 'pentatonic' },
  { id: 'blues', name: 'Blues (minor)', degrees: ['1', 'b3', '4', 'b5', '5', 'b7'], pattern: ['W+H', 'W', 'H', 'H', 'W+H', 'W'], family: 'blues' },
  { id: 'dorian', name: 'Dorian', degrees: ['1', '2', 'b3', '4', '5', '6', 'b7'], pattern: ['W', 'H', 'W', 'W', 'W', 'H', 'W'], family: 'mode' },
  { id: 'mixolydian', name: 'Mixolydian', degrees: ['1', '2', '3', '4', '5', '6', 'b7'], pattern: ['W', 'W', 'H', 'W', 'W', 'H', 'W'], family: 'mode' },
  { id: 'lydian', name: 'Lydian', degrees: ['1', '2', '3', '#4', '5', '6', '7'], pattern: ['W', 'W', 'W', 'H', 'W', 'W', 'H'], family: 'mode' },
  { id: 'phrygian', name: 'Phrygian', degrees: ['1', 'b2', 'b3', '4', '5', 'b6', 'b7'], pattern: ['H', 'W', 'W', 'W', 'H', 'W', 'W'], family: 'mode' },
  { id: 'locrian', name: 'Locrian', degrees: ['1', 'b2', 'b3', '4', 'b5', 'b6', 'b7'], pattern: ['H', 'W', 'W', 'H', 'W', 'W', 'W'], family: 'mode' },
];

export function getScale(id: string): ScaleDefinition {
  const s = SCALES.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown scale ${id}`);
  return s;
}

/** Spell a scale from a tonic: every heptatonic scale uses each letter exactly once. */
export function buildScale(tonic: Note, scaleId: string): { degree: string; note: Note; semitones: number }[] {
  const scale = getScale(scaleId);
  return scale.degrees.map((degree) => {
    const [steps, semitones] = D[degree];
    const raw = noteAbove(tonic, steps, semitones);
    // Keep theoretical spelling (E# in F# major) but avoid double accidentals in display.
    return { degree, note: Math.abs(raw.accidental) >= 2 ? simplify(raw) : raw, semitones };
  });
}

/** Chromatic scale spelled with sharps ascending, flats descending (teaching convention). */
export function chromaticScale(tonic: Note, direction: 'up' | 'down' = 'up'): Note[] {
  const out: Note[] = [tonic];
  const base = pitchClass(tonic);
  for (let i = 1; i < 12; i++) {
    const pc = direction === 'up' ? base + i : base - i;
    out.push(spellPitchClass(pc, direction === 'up' ? 'sharp' : 'flat'));
  }
  return out;
}

/** Diatonic triads/sevenths of a major key — used by lessons and the progression builder. */
export const MAJOR_DIATONIC_TRIADS = ['', 'm', 'm', '', '', 'm', 'dim'];
export const MAJOR_DIATONIC_SEVENTHS = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'];
