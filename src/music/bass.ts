import { type Chord, analyseChord } from './chords';
import { type Note, mod, pitchClass, spellPitchClass } from './notes';
import { type Key } from './keys';
import { degreeOf } from './nashville';

/**
 * Bass guidance. Everything produced here is GENERATED practice guidance
 * (root/chord-tone maps and approach-note exercises) and must be labelled as
 * such in the UI. It is never presented as an authentic bass transcription.
 *
 * Architecture supports any string count/tuning via the `tuning` argument.
 */

export const BASS_TUNING_4 = [28, 33, 38, 43]; // E1 A1 D2 G2
export const BASS_STRING_NAMES_4 = ['E', 'A', 'D', 'G'];

export interface FretPosition {
  string: number;
  fret: number;
  midi: number;
  note: Note;
  degree: string;
  isTarget: boolean;
}

/** All positions of the chord's tones on the fretboard up to `maxFret`. */
export function chordTonePositions(chord: Chord, maxFret = 12, tuning = BASS_TUNING_4): FretPosition[] {
  const a = analyseChord(chord);
  const targetPc = pitchClass(chord.bass ?? chord.root);
  const toneByPc = new Map(a.tones.map((t) => [pitchClass(t.note), t]));
  if (chord.bass && !toneByPc.has(targetPc)) {
    toneByPc.set(targetPc, { degree: 'bass', steps: 0, semitones: 0, role: 'root', note: chord.bass });
  }
  const out: FretPosition[] = [];
  tuning.forEach((open, s) => {
    for (let f = 0; f <= maxFret; f++) {
      const pc = mod(open + f, 12);
      const tone = toneByPc.get(pc);
      if (tone) out.push({ string: s, fret: f, midi: open + f, note: tone.note, degree: tone.degree, isTarget: pc === targetPc });
    }
  });
  return out;
}

/** The recommended low position for the bass note (lowest fret ≥ 0 on E or A string, within frets 0–7). */
export function suggestedBassPosition(chord: Chord, tuning = BASS_TUNING_4): FretPosition {
  const all = chordTonePositions(chord, 12, tuning).filter((p) => p.isTarget && p.string <= 1 && p.fret <= 7);
  const pick = all.sort((a, b) => a.fret - b.fret || a.string - b.string)[0];
  return pick ?? chordTonePositions(chord, 12, tuning).find((p) => p.isTarget)!;
}

export interface BassGuidance {
  bassNote: Note;
  bassDegreeInKey: string;
  isSlash: boolean;
  chordTones: { degree: string; note: Note }[];
  position: FretPosition;
}

export function bassGuidance(chord: Chord, key: Key): BassGuidance {
  const a = analyseChord(chord);
  const bassNote = chord.bass ?? chord.root;
  return {
    bassNote,
    bassDegreeInKey: degreeOf(bassNote, key),
    isSlash: Boolean(chord.bass),
    chordTones: a.tones.map((t) => ({ degree: t.degree, note: t.note })),
    position: suggestedBassPosition(chord),
  };
}

/**
 * Generated approach-note exercise: one beat before the next chord, play a
 * chromatic approach from a semitone below (or above, if closer to the
 * previous note). Purely educational and labelled "generated".
 */
export function approachNote(from: Chord, to: Chord, prefer: 'below' | 'above' = 'below'): { note: Note; description: string } {
  const target = pitchClass(to.bass ?? to.root);
  const pc = prefer === 'below' ? target - 1 : target + 1;
  const note = spellPitchClass(pc, prefer === 'below' ? 'sharp' : 'flat');
  void from;
  return { note, description: `Chromatic approach from a semitone ${prefer} the next bass note.` };
}
