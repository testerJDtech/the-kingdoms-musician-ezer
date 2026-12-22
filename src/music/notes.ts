/**
 * Pitch spelling primitives.
 *
 * A note is represented by its letter name and an accidental offset so that
 * enharmonic spelling (F# vs Gb) is preserved through every calculation.
 * Framework-independent: no React, no DOM.
 */

export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

export interface Note {
  letter: Letter;
  /** -2 = double flat, -1 = flat, 0 = natural, 1 = sharp, 2 = double sharp */
  accidental: number;
}

export const LETTERS: Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
/** Pitch class of each natural letter. */
export const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

export function pitchClass(note: Note): number {
  return mod(LETTER_PC[note.letter] + note.accidental, 12);
}

export function letterIndex(letter: Letter): number {
  return LETTERS.indexOf(letter);
}

/** Move a letter by a number of diatonic steps (C + 2 steps = E). */
export function shiftLetter(letter: Letter, steps: number): Letter {
  return LETTERS[mod(letterIndex(letter) + steps, 7)];
}

/** Number of diatonic letter steps from `from` up to `to` (0–6). */
export function letterSteps(from: Letter, to: Letter): number {
  return mod(letterIndex(to) - letterIndex(from), 7);
}

/**
 * Build the note with the given letter whose pitch class equals `pc`,
 * choosing the accidental with the smallest absolute value.
 */
export function noteWithLetter(letter: Letter, pc: number): Note {
  let acc = mod(pc - LETTER_PC[letter], 12);
  if (acc > 6) acc -= 12;
  return { letter, accidental: acc };
}

/**
 * Interval-based spelling: the note `steps` letters and `semitones` above `from`.
 * Example: from D, steps 2, semitones 3 => F (minor third).
 */
export function noteAbove(from: Note, steps: number, semitones: number): Note {
  const letter = shiftLetter(from.letter, steps);
  return noteWithLetter(letter, pitchClass(from) + semitones);
}

/** Replace double accidentals (and E#, B#, Fb, Cb when requested) by the simplest enharmonic. */
export function simplify(note: Note, allowWhiteKeyAccidentals = true): Note {
  const tooComplex = Math.abs(note.accidental) >= 2;
  const whiteKeyAccidental =
    !allowWhiteKeyAccidentals &&
    ((note.letter === 'E' && note.accidental === 1) ||
      (note.letter === 'B' && note.accidental === 1) ||
      (note.letter === 'F' && note.accidental === -1) ||
      (note.letter === 'C' && note.accidental === -1));
  if (!tooComplex && !whiteKeyAccidental) return note;
  return spellPitchClass(pitchClass(note), note.accidental > 0 ? 'sharp' : 'flat');
}

const SHARP_NAMES: Note[] = [
  { letter: 'C', accidental: 0 }, { letter: 'C', accidental: 1 }, { letter: 'D', accidental: 0 },
  { letter: 'D', accidental: 1 }, { letter: 'E', accidental: 0 }, { letter: 'F', accidental: 0 },
  { letter: 'F', accidental: 1 }, { letter: 'G', accidental: 0 }, { letter: 'G', accidental: 1 },
  { letter: 'A', accidental: 0 }, { letter: 'A', accidental: 1 }, { letter: 'B', accidental: 0 },
];
const FLAT_NAMES: Note[] = [
  { letter: 'C', accidental: 0 }, { letter: 'D', accidental: -1 }, { letter: 'D', accidental: 0 },
  { letter: 'E', accidental: -1 }, { letter: 'E', accidental: 0 }, { letter: 'F', accidental: 0 },
  { letter: 'G', accidental: -1 }, { letter: 'G', accidental: 0 }, { letter: 'A', accidental: -1 },
  { letter: 'A', accidental: 0 }, { letter: 'B', accidental: -1 }, { letter: 'B', accidental: 0 },
];

export function spellPitchClass(pc: number, prefer: 'sharp' | 'flat' = 'flat'): Note {
  return { ...(prefer === 'sharp' ? SHARP_NAMES : FLAT_NAMES)[mod(pc, 12)] };
}

const ACC_ASCII: Record<string, string> = { '-2': 'bb', '-1': 'b', '0': '', '1': '#', '2': '##' };
const ACC_UNICODE: Record<string, string> = { '-2': '𝄫', '-1': '♭', '0': '', '1': '♯', '2': '𝄪' };

export function formatNote(note: Note, style: 'ascii' | 'unicode' = 'ascii'): string {
  const table = style === 'unicode' ? ACC_UNICODE : ACC_ASCII;
  return note.letter + (table[String(note.accidental)] ?? '');
}

export function parseNote(text: string): Note | null {
  const m = /^([A-Ga-g])(##|bb|#|b|♯|♭|𝄪|𝄫)?$/.exec(text.trim());
  if (!m) return null;
  const letter = m[1].toUpperCase() as Letter;
  const accMap: Record<string, number> = { '#': 1, '♯': 1, '##': 2, '𝄪': 2, b: -1, '♭': -1, bb: -2, '𝄫': -2 };
  return { letter, accidental: m[2] ? accMap[m[2]] : 0 };
}

export function notesEqual(a: Note, b: Note): boolean {
  return a.letter === b.letter && a.accidental === b.accidental;
}

/** MIDI note number for a note in a given octave (C4 = 60, scientific pitch notation). */
export function midiOf(note: Note, octave: number): number {
  return (octave + 1) * 12 + LETTER_PC[note.letter] + note.accidental;
}

export function frequencyOfMidi(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}
