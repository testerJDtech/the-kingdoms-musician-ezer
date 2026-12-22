import { type Note, formatNote, noteAbove, parseNote, pitchClass, simplify } from './notes';
import type { Interval } from './keys';

/**
 * Structured chord representation.
 *
 * The suffix (quality) is stored in a canonical ASCII form and is never
 * altered by transposition — only the root and slash-bass notes move.
 */
export interface Chord {
  root: Note;
  /** Canonical ASCII quality, e.g. "", "m", "maj7", "m7b5", "7sus4", "add9". */
  suffix: string;
  /** Slash-chord bass note, if different from the root. */
  bass?: Note;
}

export type ToneRole = 'root' | 'third' | 'fifth' | 'sixth' | 'seventh' | 'extension' | 'added' | 'suspension';

export interface ChordTone {
  /** Formula label, e.g. "1", "b3", "5", "b7", "9". */
  degree: string;
  /** Letter steps above the root (0–6). */
  steps: number;
  /** Semitones above the root (may exceed 12 for compound intervals). */
  semitones: number;
  role: ToneRole;
  note: Note;
}

export interface ChordAnalysis {
  chord: Chord;
  /** Human-readable quality name, e.g. "minor ninth". */
  qualityName: string;
  tones: ChordTone[];
  /** Degrees that are considered essential to the chord's identity (never dropped by basic voicings). */
  essential: string[];
}

const DEGREES: Record<string, { steps: number; semitones: number; role: ToneRole }> = {
  '1': { steps: 0, semitones: 0, role: 'root' },
  '2': { steps: 1, semitones: 2, role: 'suspension' },
  b3: { steps: 2, semitones: 3, role: 'third' },
  '3': { steps: 2, semitones: 4, role: 'third' },
  '4': { steps: 3, semitones: 5, role: 'suspension' },
  b5: { steps: 4, semitones: 6, role: 'fifth' },
  '5': { steps: 4, semitones: 7, role: 'fifth' },
  '#5': { steps: 4, semitones: 8, role: 'fifth' },
  '6': { steps: 5, semitones: 9, role: 'sixth' },
  bb7: { steps: 6, semitones: 9, role: 'seventh' },
  b7: { steps: 6, semitones: 10, role: 'seventh' },
  '7': { steps: 6, semitones: 11, role: 'seventh' },
  b9: { steps: 1, semitones: 13, role: 'extension' },
  '9': { steps: 1, semitones: 14, role: 'extension' },
  '#9': { steps: 1, semitones: 15, role: 'extension' },
  '11': { steps: 3, semitones: 17, role: 'extension' },
  '#11': { steps: 3, semitones: 18, role: 'extension' },
  b13: { steps: 5, semitones: 20, role: 'extension' },
  '13': { steps: 5, semitones: 21, role: 'extension' },
};

const DEGREE_ORDER = ['1', '2', 'b3', '3', '4', 'b5', '5', '#5', '6', 'bb7', 'b7', '7', 'b9', '9', '#9', '11', '#11', 'b13', '13'];

export class ChordParseError extends Error {}

/** Normalise unicode and alternative spellings to the canonical ASCII suffix. */
export function normaliseSuffix(raw: string): string {
  let s = raw.trim()
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/[–−]/g, '-')
    .replace(/ø7?/g, 'm7b5')
    .replace(/°7/g, 'dim7')
    .replace(/°/g, 'dim')
    .replace(/Δ(?=\d)/g, 'maj')
    .replace(/Δ/g, 'maj7')
    .replace(/^maj$/i, '');
  s = s.replace(/^M(?=7|9|11|13)/, 'maj').replace(/^Maj/, 'maj').replace(/^min(?!or)/, 'm').replace(/^mi(?!n)/, 'm');
  s = s.replace(/^-/, 'm');
  if (/^maj(?!7|9|11|13)./.test(s)) s = s.replace(/^maj/, 'maj7');
  s = s.replace(/^m\(maj/, 'mmaj').replace(/^mM(?=7|9)/, 'mmaj').replace(/^mMaj/, 'mmaj');
  return s.replace(/\s+/g, '');
}

const CHORD_RE = /^([A-G])(##|bb|#|b|♯|♭)?([^/]*?)(?:\/([A-G](?:##|bb|#|b|♯|♭)?))?$/;

export function parseChord(text: string): Chord {
  const m = CHORD_RE.exec(text.trim());
  if (!m) throw new ChordParseError(`Unrecognised chord symbol: "${text}"`);
  const root = parseNote(m[1] + (m[2] ?? ''))!;
  const suffix = normaliseSuffix(m[3] ?? '');
  const bass = m[4] ? parseNote(m[4])! : undefined;
  const chord: Chord = { root, suffix, ...(bass ? { bass } : {}) };
  analyseChord(chord); // validates the quality grammar; throws on unsupported qualities
  return chord;
}

export function tryParseChord(text: string): Chord | null {
  try {
    return parseChord(text);
  } catch {
    return null;
  }
}

interface QualityState {
  third: string | null;
  fifth: string | null;
  sixth: boolean;
  seventh: string | null;
  extensions: Set<string>;
  added: Set<string>;
  power: boolean;
}

function parseQuality(suffix: string): QualityState {
  const st: QualityState = {
    third: '3', fifth: '5', sixth: false, seventh: null,
    extensions: new Set(), added: new Set(), power: false,
  };
  if (suffix === '5') {
    st.third = null;
    st.power = true;
    return st;
  }
  let s = suffix.replace(/[(),]/g, '');
  const take = (re: RegExp): RegExpExecArray | null => {
    const m = re.exec(s);
    if (m) s = s.slice(m[0].length);
    return m;
  };
  const addExtensionsUpTo = (n: number) => {
    if (n >= 9) st.extensions.add('9');
    if (n === 11) st.extensions.add('11');
    if (n === 13) st.extensions.add('13');
  };
  let guard = 0;
  while (s.length > 0) {
    if (guard++ > 20) throw new ChordParseError(`Unsupported chord quality: "${suffix}"`);
    let m: RegExpExecArray | null;
    if (take(/^m7b5/)) { st.third = 'b3'; st.fifth = 'b5'; st.seventh = 'b7'; continue; }
    if (take(/^dim7/)) { st.third = 'b3'; st.fifth = 'b5'; st.seventh = 'bb7'; continue; }
    if (take(/^dim/)) { st.third = 'b3'; st.fifth = 'b5'; continue; }
    if (take(/^(aug|\+)(?![0-9])/)) { st.fifth = '#5'; continue; }
    if ((m = take(/^mmaj(7|9|11|13)/))) { st.third = 'b3'; st.seventh = '7'; addExtensionsUpTo(Number(m[1])); continue; }
    if ((m = take(/^maj(7|9|11|13)/))) { st.seventh = '7'; addExtensionsUpTo(Number(m[1])); continue; }
    if (take(/^m(?!aj)/)) { st.third = 'b3'; continue; }
    if (take(/^(69|6\/9)/)) { st.sixth = true; st.added.add('9'); continue; }
    if ((m = take(/^add(9|2|11|4|13)/))) {
      const d = m[1];
      st.added.add(d === '13' ? '13' : d);
      continue;
    }
    if ((m = take(/^sus(2|4)?/))) { st.third = m[1] === '2' ? '2' : '4'; continue; }
    if ((m = take(/^(b5|#5|b9|#9|#11|b13)/))) {
      const alt = m[1];
      if (alt === 'b5' || alt === '#5') st.fifth = alt;
      else st.extensions.add(alt);
      continue;
    }
    if ((m = take(/^(13|11|9|7|6)/))) {
      const n = Number(m[1]);
      if (n === 6) { st.sixth = true; continue; }
      if (!st.seventh) st.seventh = 'b7';
      addExtensionsUpTo(n);
      continue;
    }
    if (take(/^no3/)) { st.third = null; continue; }
    if (take(/^no5/)) { st.fifth = null; continue; }
    throw new ChordParseError(`Unsupported chord quality: "${suffix}"`);
  }
  // Altered extensions replace their natural counterparts.
  // A 13(b9) chord does not also contain a natural 9.
  if (st.extensions.has('b9') || st.extensions.has('#9')) st.extensions.delete('9');
  if (st.extensions.has('#11')) st.extensions.delete('11');
  if (st.extensions.has('b13')) st.extensions.delete('13');
  return st;
}

const QUALITY_NAMES: Record<string, string> = {
  '': 'major', m: 'minor', '5': 'power chord (root and fifth)', dim: 'diminished', aug: 'augmented', '+': 'augmented',
  '7': 'dominant seventh', maj7: 'major seventh', m7: 'minor seventh', m7b5: 'half-diminished seventh',
  dim7: 'diminished seventh', mmaj7: 'minor-major seventh', '6': 'major sixth', m6: 'minor sixth',
  '9': 'dominant ninth', maj9: 'major ninth', m9: 'minor ninth', '11': 'dominant eleventh', m11: 'minor eleventh',
  '13': 'dominant thirteenth', maj13: 'major thirteenth', m13: 'minor thirteenth', sus4: 'suspended fourth',
  sus2: 'suspended second', sus: 'suspended fourth', '7sus4': 'dominant seventh, suspended fourth',
  '9sus4': 'dominant ninth, suspended fourth', add9: 'major, added ninth', madd9: 'minor, added ninth',
  add2: 'major, added second', '69': 'six-nine', '7b9': 'dominant seventh, flat ninth', '7#9': 'dominant seventh, sharp ninth',
  '7#5': 'augmented seventh', 'maj7#11': 'major seventh, sharp eleventh', '7b5': 'dominant seventh, flat fifth',
  '2': 'added second',
};

export function analyseChord(chord: Chord): ChordAnalysis {
  const st = parseQuality(chord.suffix);
  const degrees: string[] = ['1'];
  if (st.third) degrees.push(st.third);
  if (st.fifth) degrees.push(st.fifth);
  if (st.sixth) degrees.push('6');
  if (st.seventh) degrees.push(st.seventh);
  for (const e of st.extensions) degrees.push(e);
  for (const a of st.added) degrees.push(a === '2' ? '2' : a === '4' ? '4' : a);
  const unique = Array.from(new Set(degrees)).sort((a, b) => DEGREE_ORDER.indexOf(a) - DEGREE_ORDER.indexOf(b));
  const tones: ChordTone[] = unique.map((degree) => {
    const d = DEGREES[degree];
    const role: ToneRole = st.added.has(degree) && d.role === 'extension' ? 'added' : d.role;
    return {
      degree,
      steps: d.steps,
      semitones: d.semitones,
      role: degree === '2' && st.added.has('2') ? 'added' : degree === '4' && st.added.has('4') ? 'added' : role,
      note: simplify(noteAbove(chord.root, d.steps, d.semitones % 12)),
    };
  });
  // Essential tones (never dropped by basic voicings or guitar shapes):
  // root, third or suspension, sixth, seventh, every altered or added tone,
  // and the HIGHEST natural extension. Lower natural extensions (9 under a
  // 13) and the natural fifth are conventionally optional.
  const naturalExt = ['13', '11', '9'].find((d) => st.extensions.has(d));
  const essential = tones
    .filter((t) => t.degree !== '5')
    .filter((t) => t.role !== 'extension' || /[b#]/.test(t.degree) || t.degree === naturalExt)
    .map((t) => t.degree);
  return {
    chord,
    qualityName: QUALITY_NAMES[chord.suffix] ?? describeQuality(st),
    tones,
    essential,
  };
}

function describeQuality(st: QualityState): string {
  const parts: string[] = [];
  parts.push(st.third === 'b3' ? 'minor' : st.third === '3' ? 'major' : st.third === '2' || st.third === '4' ? `suspended ${st.third === '2' ? 'second' : 'fourth'}` : 'no third');
  if (st.seventh === '7') parts.push('major seventh');
  if (st.seventh === 'b7') parts.push('seventh');
  if (st.fifth && st.fifth !== '5') parts.push(st.fifth === 'b5' ? 'flat fifth' : 'sharp fifth');
  for (const e of st.extensions) parts.push(e.replace('b', 'flat ').replace('#', 'sharp ') + 'th');
  for (const a of st.added) parts.push(`added ${a}`);
  return parts.join(', ');
}

/** The formula as displayed to musicians, e.g. "1 – b3 – 5 – b7 – 9". */
export function chordFormula(chord: Chord): string[] {
  return analyseChord(chord).tones.map((t) => t.degree);
}

export function chordNotes(chord: Chord): Note[] {
  return analyseChord(chord).tones.map((t) => t.note);
}

/** Transpose a chord by a diatonic interval, preserving its quality. */
export function transposeChord(chord: Chord, interval: Interval): Chord {
  const move = (n: Note) => simplify(noteAbove(n, interval.steps, interval.semitones));
  return { root: move(chord.root), suffix: chord.suffix, ...(chord.bass ? { bass: move(chord.bass) } : {}) };
}

export type ChordSymbolStyle = 'standard' | 'jazz';

/** Render the quality for display. Accidentals inside the suffix use proper symbols when requested. */
export function formatSuffix(suffix: string, style: ChordSymbolStyle = 'standard', accidentals: 'ascii' | 'unicode' = 'unicode'): string {
  let s = suffix;
  if (style === 'jazz') {
    s = s
      .replace(/^m7b5/, 'ø7')
      .replace(/^dim7/, '°7')
      .replace(/^dim/, '°')
      .replace(/^mmaj/, 'm(Δ')
      .replace(/^maj/, 'Δ')
      .replace(/^m(?!\()/, '–')
      .replace(/^aug/, '+');
    if (s.startsWith('m(Δ')) s = s + ')';
  }
  if (accidentals === 'unicode') s = s.replace(/b(?=\d)/g, '♭').replace(/#/g, '♯');
  return s;
}

export function formatChord(chord: Chord, style: ChordSymbolStyle = 'standard', accidentals: 'ascii' | 'unicode' = 'unicode'): string {
  const root = formatNote(chord.root, accidentals);
  const bass = chord.bass ? '/' + formatNote(chord.bass, accidentals) : '';
  return root + formatSuffix(chord.suffix, style, accidentals) + bass;
}

/** ASCII form used for data storage and tests, e.g. "F#m7b5". */
export function chordToString(chord: Chord): string {
  return formatChord(chord, 'standard', 'ascii');
}

export function chordPitchClasses(chord: Chord): Set<number> {
  return new Set(chordNotes(chord).map(pitchClass));
}
