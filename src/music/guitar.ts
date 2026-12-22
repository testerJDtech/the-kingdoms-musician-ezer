import { type Chord, analyseChord, chordToString, parseChord } from './chords';
import { mod, pitchClass } from './notes';

/**
 * Guitar chord shapes.
 *
 * Every shape returned to the UI has been validated against the chord's
 * actual sounding notes (standard tuning) — see `validateShape`. Shapes that
 * fail validation are never shown. Unit tests validate the entire library.
 *
 * String order everywhere: index 0 = low E (6th string) … index 5 = high E.
 */

export const STANDARD_TUNING = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4 (MIDI)
export const STRING_NAMES = ['E', 'A', 'D', 'G', 'B', 'e'];

export interface GuitarShape {
  /** null = muted string, 0 = open string, n = fret number. */
  frets: (number | null)[];
  /** Finger per string: 1–4, 'T' (thumb), 0/null for open/muted. */
  fingers: (number | 'T' | null)[];
  barre?: { fret: number; fromString: number; toString: number };
  kind: 'open' | 'barre' | 'movable';
  label: string;
}

export interface ShapeValidation {
  valid: boolean;
  soundingMidi: number[];
  missingDegrees: string[];
  foreignPitchClasses: number[];
  lowestIsBass: boolean;
}

export function soundingMidi(frets: (number | null)[], tuning = STANDARD_TUNING): number[] {
  return frets.flatMap((f, i) => (f === null ? [] : [tuning[i] + f]));
}

/** Essential tones must sound, nothing foreign may sound, and the lowest note must be the bass. */
export function validateShape(frets: (number | null)[], chord: Chord, tuning = STANDARD_TUNING): ShapeValidation {
  const a = analyseChord(chord);
  const midi = soundingMidi(frets, tuning);
  const pcs = new Set(midi.map((m) => mod(m, 12)));
  const allowed = new Set(a.tones.map((t) => pitchClass(t.note)));
  if (chord.bass) allowed.add(pitchClass(chord.bass));
  const missingDegrees = a.tones
    .filter((t) => a.essential.includes(t.degree) || t.role === 'root')
    .filter((t) => !pcs.has(pitchClass(t.note)))
    .map((t) => t.degree);
  const foreign = [...pcs].filter((pc) => !allowed.has(pc));
  const bassPc = pitchClass(chord.bass ?? chord.root);
  const lowestIsBass = midi.length > 0 && mod(Math.min(...midi), 12) === bassPc;
  return {
    valid: midi.length >= 3 && missingDegrees.length === 0 && foreign.length === 0 && lowestIsBass,
    soundingMidi: midi,
    missingDegrees,
    foreignPitchClasses: foreign,
    lowestIsBass,
  };
}

function parseFrets(s: string): (number | null)[] {
  // Single characters; use letters a,b,c… for frets ≥10 is unnecessary for the open library.
  return s.split('').map((c) => (c === 'x' ? null : Number(c)));
}
function parseFingers(s: string): (number | 'T' | null)[] {
  return s.split('').map((c) => (c === 'x' ? null : c === 'T' ? 'T' : Number(c) || null));
}

/** Hand-entered open and common shapes. Validated by tests and at runtime. */
const OPEN_SHAPES: [chord: string, frets: string, fingers: string, barre?: [number, number, number]][] = [
  ['C', 'x32010', 'x32010'], ['Cmaj7', 'x32000', 'x32000'], ['C7', 'x32310', 'x32410'], ['Cadd9', 'x32033', 'x21034'],
  ['Csus2', 'x30013', 'x30014'], ['C/E', '032010', '032010'], ['C/G', '332010', '342010'],
  ['D', 'xx0232', 'xx0132'], ['Dm', 'xx0231', 'xx0231'], ['D7', 'xx0212', 'xx0213'], ['Dmaj7', 'xx0222', 'xx0111', [2, 2, 4]],
  ['Dm7', 'xx0211', 'xx0211', [1, 4, 5]], ['Dsus4', 'xx0233', 'xx0134'], ['Dsus2', 'xx0230', 'xx0130'],
  ['D/F#', '200232', 'T00132'], ['D/A', 'x00232', 'x00132'],
  ['E', '022100', '023100'], ['Em', '022000', '023000'], ['E7', '020100', '020100'], ['Em7', '022030', '023040'],
  ['Esus4', '022200', '023400'], ['Emaj7', '021100', '031200'], ['E7sus4', '020200', '020300'],
  ['F', '133211', '134211', [1, 0, 5]], ['Fmaj7', 'xx3210', 'xx3210'], ['F/C', 'x33211', 'x34211', [1, 4, 5]], ['F/A', 'x03211', 'x03211', [1, 4, 5]],
  ['G', '320003', '210003'], ['G7', '320001', '320001'], ['Gmaj7', '320002', '320001'], ['G/B', 'x20003', 'x10003'],
  ['Gsus4', '330013', '230014'],
  ['A', 'x02220', 'x01230'], ['Am', 'x02210', 'x02310'], ['A7', 'x02020', 'x02030'], ['Am7', 'x02010', 'x02010'],
  ['Amaj7', 'x02120', 'x02130'], ['Asus4', 'x02230', 'x01230'], ['Asus2', 'x02200', 'x01200'], ['A7sus4', 'x02030', 'x02030'],
  ['Am/G', '302210', '302310'],
  ['B7', 'x21202', 'x21304'], ['Bm7', 'x20202', 'x20304'],
];

/** Movable templates. Offsets are relative to the root fret on the template's root string. */
interface Template { suffix: string; rootString: 0 | 1; offsets: (number | null)[]; fingers: string; barre: boolean }
const TEMPLATES: Template[] = [
  // E-shape (root on 6th string)
  { suffix: '', rootString: 0, offsets: [0, 2, 2, 1, 0, 0], fingers: '134211', barre: true },
  { suffix: 'm', rootString: 0, offsets: [0, 2, 2, 0, 0, 0], fingers: '134111', barre: true },
  { suffix: '7', rootString: 0, offsets: [0, 2, 0, 1, 0, 0], fingers: '131211', barre: true },
  { suffix: 'm7', rootString: 0, offsets: [0, 2, 0, 0, 0, 0], fingers: '131111', barre: true },
  { suffix: 'maj7', rootString: 0, offsets: [0, null, 1, 1, 0, null], fingers: '1x341x', barre: false },
  { suffix: 'sus4', rootString: 0, offsets: [0, 2, 2, 2, 0, 0], fingers: '134411', barre: true },
  { suffix: '7sus4', rootString: 0, offsets: [0, 2, 0, 2, 0, 0], fingers: '131411', barre: true },
  { suffix: 'm7b5', rootString: 0, offsets: [0, null, 0, 0, -1, null], fingers: '2x341x', barre: false },
  { suffix: 'dim7', rootString: 0, offsets: [0, null, -1, 0, -1, null], fingers: '2x131x', barre: false },
  { suffix: '9', rootString: 0, offsets: [0, null, 0, 1, 0, 2], fingers: '1x1214', barre: false },
  { suffix: 'm9', rootString: 0, offsets: [0, null, 0, 0, 0, 2], fingers: '1x1114', barre: false },
  { suffix: '13', rootString: 0, offsets: [0, null, 0, 1, 2, null], fingers: '1x234x', barre: false },
  { suffix: '6', rootString: 0, offsets: [0, null, -1, 1, 0, null], fingers: '2x143x', barre: false },
  // A-shape (root on 5th string)
  { suffix: '', rootString: 1, offsets: [null, 0, 2, 2, 2, 0], fingers: 'x12341', barre: true },
  { suffix: 'm', rootString: 1, offsets: [null, 0, 2, 2, 1, 0], fingers: 'x13421', barre: true },
  { suffix: '7', rootString: 1, offsets: [null, 0, 2, 0, 2, 0], fingers: 'x13141', barre: true },
  { suffix: 'm7', rootString: 1, offsets: [null, 0, 2, 0, 1, 0], fingers: 'x13121', barre: true },
  { suffix: 'maj7', rootString: 1, offsets: [null, 0, 2, 1, 2, 0], fingers: 'x13241', barre: true },
  { suffix: 'sus4', rootString: 1, offsets: [null, 0, 2, 2, 3, 0], fingers: 'x12341', barre: true },
  { suffix: 'sus2', rootString: 1, offsets: [null, 0, 2, 2, 0, 0], fingers: 'x13411', barre: true },
  { suffix: '7sus4', rootString: 1, offsets: [null, 0, 2, 0, 3, 0], fingers: 'x13141', barre: true },
  { suffix: 'm7b5', rootString: 1, offsets: [null, 0, 1, 0, 1, null], fingers: 'x1324x', barre: false },
  { suffix: 'dim7', rootString: 1, offsets: [null, 0, 1, -1, 1, null], fingers: 'x2314x', barre: false },
  { suffix: '9', rootString: 1, offsets: [null, 0, -1, 0, 0, 0], fingers: 'x21333', barre: false },
  { suffix: 'm9', rootString: 1, offsets: [null, 0, -2, 0, 0, null], fingers: 'x2133x', barre: false },
  { suffix: 'maj9', rootString: 1, offsets: [null, 0, -1, 1, 0, null], fingers: 'x2143x', barre: false },
  { suffix: '6', rootString: 1, offsets: [null, 0, 2, 2, 2, 2], fingers: 'x11111', barre: true },
  { suffix: '7b9', rootString: 1, offsets: [null, 0, -1, 0, -1, null], fingers: 'x2131x', barre: false },
  { suffix: '7#9', rootString: 1, offsets: [null, 0, -1, 0, 1, null], fingers: 'x2134x', barre: false },
];

function sameChord(a: Chord, b: Chord): boolean {
  return pitchClass(a.root) === pitchClass(b.root) && a.suffix === b.suffix &&
    (a.bass ? pitchClass(a.bass) : -1) === (b.bass ? pitchClass(b.bass) : -1);
}

function fromTemplate(t: Template, chord: Chord): GuitarShape | null {
  const rootFret = mod(pitchClass(chord.root) - mod(STANDARD_TUNING[t.rootString], 12), 12);
  // Prefer positions where every fretted note is ≥1 (open-position duplicates come from the open library).
  const base = rootFret + (t.offsets.some((o) => o !== null && rootFret + o < 1) ? 12 : 0);
  if (base === 0) return null;
  const frets = t.offsets.map((o) => (o === null ? null : base + o));
  if (frets.some((f) => f !== null && (f < 1 || f > 15))) return null;
  return {
    frets,
    fingers: parseFingers(t.fingers),
    barre: t.barre ? { fret: base, fromString: t.rootString, toString: 5 } : undefined,
    kind: t.barre ? 'barre' : 'movable',
    label: `${t.rootString === 0 ? 'E' : 'A'}-shape, fret ${base}`,
  };
}

export interface ShapeResult {
  shapes: GuitarShape[];
  /** True when a slash chord has no validated shape and the bass note is left to the bassist/piano. */
  bassOmitted: boolean;
}

export function guitarShapes(chord: Chord): ShapeResult {
  const out: GuitarShape[] = [];
  for (const [name, frets, fingers, barre] of OPEN_SHAPES) {
    const c = parseChord(name);
    if (!sameChord(c, chord)) continue;
    out.push({
      frets: parseFrets(frets), fingers: parseFingers(fingers),
      barre: barre ? { fret: barre[0], fromString: barre[1], toString: barre[2] } : undefined,
      kind: barre ? 'barre' : 'open', label: 'Open position',
    });
  }
  if (!chord.bass) {
    for (const t of TEMPLATES) {
      if (t.suffix !== chord.suffix) continue;
      const s = fromTemplate(t, chord);
      if (s) out.push(s);
    }
  }
  const valid = out.filter((s) => validateShape(s.frets, chord).valid);
  if (valid.length === 0 && chord.bass) {
    const withoutBass = guitarShapes({ root: chord.root, suffix: chord.suffix });
    return { shapes: withoutBass.shapes, bassOmitted: true };
  }
  return { shapes: valid, bassOmitted: false };
}

/** All library entries, for tests and the design review. */
export function libraryChordNames(): string[] {
  return OPEN_SHAPES.map(([n]) => n);
}

export function describeShape(shape: GuitarShape): string {
  return shape.frets.map((f) => (f === null ? 'x' : String(f))).join(' ');
}

export { chordToString };
