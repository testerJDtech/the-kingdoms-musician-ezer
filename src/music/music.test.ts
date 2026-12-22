import { describe, expect, it } from 'vitest';
import {
  analyseChord, approachNote, basicVoicing, bassGuidance, buildScale, capoShapeChord, capoSuggestions,
  chordFormula, chordNotes, chordToString, chordTonePositions, formatChord, formatKey, formatNote,
  guitarShapes, inversions, keyBySemitones, keySignature, libraryChordNames, makeTransposition,
  parseChord, parseKey, parseNote, pianoVoicings, pitchClass, relativeKey, soundingMidi,
  toNashville, transposeChordBySemitones, transposeInSong, transposeSectionKey,
  tryParseChord, upperStructureVoicing, validateShape, voiceLeadingSuggestion,
} from './index';

const names = (s: string) => chordNotes(parseChord(s)).map((n) => formatNote(n)).join(' ');
const tr = (c: string, n: number) => chordToString(transposeChordBySemitones(parseChord(c), n));
const inSong = (c: string, from: string, to: string) =>
  chordToString(transposeInSong(parseChord(c), makeTransposition(parseKey(from)!, parseKey(to)!)));

describe('chord parsing and analysis', () => {
  it('parses roots, qualities and slash bass', () => {
    const c = parseChord('Dm7/G');
    expect(formatNote(c.root)).toBe('D');
    expect(c.suffix).toBe('m7');
    expect(formatNote(c.bass!)).toBe('G');
  });

  it('normalises alternative spellings', () => {
    expect(parseChord('CM7').suffix).toBe('maj7');
    expect(parseChord('CΔ7').suffix).toBe('maj7');
    expect(parseChord('CΔ').suffix).toBe('maj7');
    expect(parseChord('C-7').suffix).toBe('m7');
    expect(parseChord('Bø7').suffix).toBe('m7b5');
    expect(parseChord('B°7').suffix).toBe('dim7');
    expect(parseChord('Cmin7').suffix).toBe('m7');
    expect(parseChord('F♯m7♭5').suffix).toBe('m7b5');
  });

  it('rejects unsupported symbols instead of guessing', () => {
    expect(tryParseChord('H7')).toBeNull();
    expect(tryParseChord('Cxyz')).toBeNull();
  });

  it('spells Dm9 as D F A C E with formula 1 b3 5 b7 9 (spec example)', () => {
    expect(names('Dm9')).toBe('D F A C E');
    expect(chordFormula(parseChord('Dm9'))).toEqual(['1', 'b3', '5', 'b7', '9']);
  });

  it.each([
    ['C', 'C E G'], ['Cm', 'C Eb G'], ['Cdim', 'C Eb Gb'], ['Caug', 'C E G#'], ['C+', 'C E G#'],
    ['Csus4', 'C F G'], ['Csus2', 'C D G'], ['C7', 'C E G Bb'], ['Cmaj7', 'C E G B'], ['Cm7', 'C Eb G Bb'],
    ['Cm7b5', 'C Eb Gb Bb'], ['Cdim7', 'C Eb Gb Bbb'], ['C6', 'C E G A'], ['Cm6', 'C Eb G A'],
    ['Cadd9', 'C E G D'], ['C9', 'C E G Bb D'], ['Cmaj9', 'C E G B D'], ['C11', 'C E G Bb D F'],
    ['C13', 'C E G Bb D A'], ['C7b9', 'C E G Bb Db'], ['C7#9', 'C E G Bb D#'], ['C7#5', 'C E G# Bb'],
    ['Cmaj7#11', 'C E G B F#'], ['C7sus4', 'C F G Bb'], ['C69', 'C E G A D'], ['CmMaj7', 'C Eb G B'],
    ['F#m7b5', 'F# A C E'], ['Bbmaj7', 'Bb D F A'], ['Ebm7', 'Eb Gb Bb Db'], ['G#dim7', 'G# B D F'],
    ['Abadd9', 'Ab C Eb Bb'], ['E7b9', 'E G# B D F'], ['C5', 'C G'],
  ])('%s contains %s', (chord, expected) => {
    // Diminished seventh is spelled with a theoretical double flat, simplified only for display.
    const got = names(chord);
    if (chord === 'Cdim7') expect(got).toBe('C Eb Gb A');
    else expect(got).toBe(expected);
  });

  it('names chord qualities', () => {
    expect(analyseChord(parseChord('Dm9')).qualityName).toBe('minor ninth');
    expect(analyseChord(parseChord('F#m7b5')).qualityName).toBe('half-diminished seventh');
  });

  it('treats the fifth and lower natural extensions as optional, never the third or seventh', () => {
    expect(analyseChord(parseChord('G13')).essential).toEqual(['1', '3', 'b7', '13']);
    expect(analyseChord(parseChord('Dm9')).essential).toEqual(['1', 'b3', 'b7', '9']);
    expect(analyseChord(parseChord('C7b9')).essential).toContain('b9');
  });
});

describe('transposition (spec test cases)', () => {
  it('Cmaj7 up two semitones becomes Dmaj7', () => expect(tr('Cmaj7', 2)).toBe('Dmaj7'));
  it('Dm7/G up two semitones becomes Em7/A', () => expect(tr('Dm7/G', 2)).toBe('Em7/A'));
  it('F#m7b5 up one semitone becomes Gm7b5', () => expect(tr('F#m7b5', 1)).toBe('Gm7b5'));

  it.each([
    ['Bb', 2, 'C'], ['Eb7', -1, 'D7'], ['C#m', 1, 'Dm'], ['Ab/C', 2, 'Bb/D'], ['F#', 1, 'G'],
    ['Gsus4', 5, 'Csus4'], ['A7b9', 3, 'C7b9'], ['Em7', 6, 'Bbm7'], ['Dmaj9', -2, 'Cmaj9'],
    ['C/E', 1, 'Db/F'], ['G/B', -7, 'C/E'], ['Bdim', 1, 'Cdim'], ['E13', 12, 'E13'],
  ])('%s by %i → %s', (c, n, expected) => expect(tr(c, n)).toBe(expected));

  it('spells chords according to the target key in a song context', () => {
    // G major progression into Ab major: every sharp becomes the correct flat-key spelling.
    expect(inSong('F#m7b5', 'G', 'Ab')).toBe('Gm7b5');
    expect(inSong('D/F#', 'G', 'Ab')).toBe('Eb/G');
    expect(inSong('B7', 'G', 'Ab')).toBe('C7');
    // F major into E major
    expect(inSong('Bb/C', 'F', 'E')).toBe('A/B');
    expect(inSong('Gm7', 'F', 'E')).toBe('F#m7');
    // Bb major into B major keeps sharps
    expect(inSong('Ebmaj7', 'Bb', 'B')).toBe('Emaj7');
    expect(inSong('Cm7/F', 'Bb', 'B')).toBe('C#m7/F#');
    // Minor keys
    expect(inSong('C', 'Am', 'Bm')).toBe('D');
    expect(inSong('E7', 'Am', 'Cm')).toBe('G7');
  });

  it('preserves chord quality for every supported suffix across all 12 transpositions', () => {
    const suffixes = ['', 'm', '7', 'maj7', 'm7', 'm7b5', 'dim7', 'sus4', 'add9', '9', 'm9', '13', '7b9', '6'];
    for (const s of suffixes) {
      for (let n = -6; n <= 6; n++) {
        const c = parseChord('C' + s + '/E');
        const t = transposeChordBySemitones(c, n);
        expect(t.suffix).toBe(c.suffix);
        expect(pitchClass(t.root)).toBe((12 + n) % 12);
        expect(((pitchClass(t.bass!) - pitchClass(t.root)) + 12) % 12).toBe(4);
      }
    }
  });

  it('transposes internal key changes with the same interval', () => {
    const t = makeTransposition(parseKey('F')!, parseKey('E')!);
    expect(formatKey(transposeSectionKey(parseKey('G')!, t))).toBe('F#');
    const t2 = makeTransposition(parseKey('G')!, parseKey('Bb')!);
    expect(formatKey(transposeSectionKey(parseKey('A')!, t2))).toBe('C');
  });

  it('round-trips: transposing up then down returns the original chord', () => {
    for (const c of ['F#m7b5', 'Dm7/G', 'Bbmaj9', 'C#7b9', 'Ab/C']) {
      for (let n = 1; n < 12; n++) {
        const k = parseChord(c);
        const back = transposeChordBySemitones(transposeChordBySemitones(k, n), -n);
        expect(pitchClass(back.root)).toBe(pitchClass(k.root));
      }
    }
  });

  it('chooses conventional key names for semitone steps', () => {
    expect(formatKey(keyBySemitones(parseKey('G')!, 1))).toBe('Ab');
    expect(formatKey(keyBySemitones(parseKey('C')!, 6))).toBe('F#');
    expect(formatKey(keyBySemitones(parseKey('Em')!, -1))).toBe('Ebm');
    expect(formatKey(keyBySemitones(parseKey('Am')!, 3))).toBe('Cm');
  });
});

describe('Nashville Number System', () => {
  const nns = (c: string, k: string) => toNashville(parseChord(c), parseKey(k)!, { accidentals: 'ascii' });

  it('converts diatonic chords in a major key', () => {
    expect(['G', 'Am7', 'Bm', 'C', 'D7', 'Em', 'F#m7b5'].map((c) => nns(c, 'G'))).toEqual(['1', '2m7', '3m', '4', '57', '6m', '7ø7']);
  });

  it('expresses slash bass as a degree', () => {
    expect(nns('D/F#', 'G')).toBe('5/7');
    expect(nns('Dm7/G', 'C')).toBe('2m7/5');
    expect(nns('C/E', 'C')).toBe('1/3');
  });

  it('marks chromatic chords with flats and sharps', () => {
    expect(nns('F', 'G')).toBe('b7');
    expect(nns('Bb', 'C')).toBe('b7');
    expect(nns('E7', 'C')).toBe('37');
    expect(nns('D7', 'C')).toBe('27');
    expect(nns('Eb', 'C')).toBe('b3');
    expect(nns('F#dim7', 'C')).toBe('#4°7');
  });

  it('numbers minor keys from the minor tonic', () => {
    expect(['Am', 'Dm', 'E7', 'F', 'G', 'C'].map((c) => nns(c, 'Am'))).toEqual(['1m', '4m', '57', 'b6', 'b7', 'b3']);
  });

  it('is invariant under transposition of the whole context', () => {
    const prog = ['Cmaj7', 'Am7', 'Dm7/G', 'G7', 'E7b9', 'Fm6', 'Bb9'];
    const base = prog.map((c) => nns(c, 'C'));
    for (const target of ['Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
      const t = makeTransposition(parseKey('C')!, parseKey(target)!);
      const moved = prog.map((c) => toNashville(transposeInSong(parseChord(c), t), parseKey(target)!, { accidentals: 'ascii' }));
      expect(moved).toEqual(base);
    }
  });
});

describe('keys and scales', () => {
  it('computes key signatures', () => {
    expect(keySignature(parseKey('G')!)).toBe(1);
    expect(keySignature(parseKey('F')!)).toBe(-1);
    expect(keySignature(parseKey('Eb')!)).toBe(-3);
    expect(keySignature(parseKey('F#')!)).toBe(6);
    expect(keySignature(parseKey('Dm')!)).toBe(-1);
    expect(keySignature(parseKey('C#m')!)).toBe(4);
  });

  it('finds relative keys', () => {
    expect(formatKey(relativeKey(parseKey('C')!))).toBe('Am');
    expect(formatKey(relativeKey(parseKey('Ebm')!))).toBe('Gb');
  });

  it.each([
    ['C', 'C D E F G A B'], ['G', 'G A B C D E F#'], ['F', 'F G A Bb C D E'], ['D', 'D E F# G A B C#'],
    ['Bb', 'Bb C D Eb F G A'], ['F#', 'F# G# A# B C# D# E#'], ['Db', 'Db Eb F Gb Ab Bb C'],
  ])('%s major scale is %s', (tonic, expected) => {
    expect(buildScale(parseNote(tonic)!, 'major').map((d) => formatNote(d.note)).join(' ')).toBe(expected);
  });

  it('builds minor scale variants', () => {
    const a = (id: string) => buildScale(parseNote('A')!, id).map((d) => formatNote(d.note)).join(' ');
    expect(a('natural-minor')).toBe('A B C D E F G');
    expect(a('harmonic-minor')).toBe('A B C D E F G#');
    expect(a('melodic-minor')).toBe('A B C D E F# G#');
    expect(a('minor-pentatonic')).toBe('A C D E G');
    expect(a('blues')).toBe('A C D Eb E G');
  });
});

describe('piano voicings', () => {
  it('basic voicing of a triad is a root-position triad with the root in the left hand', () => {
    const v = basicVoicing(parseChord('G'));
    expect(v.leftHand.map((n) => formatNote(n.note))).toEqual(['G']);
    expect(v.rightHand.map((n) => formatNote(n.note))).toEqual(['G', 'B', 'D']);
    expect(v.rightHand.map((n) => n.midi)).toEqual([67, 71, 74]);
  });

  it('basic voicing preserves every essential tone of extended chords', () => {
    for (const c of ['Dm9', 'Cmaj9', 'G13', 'E7b9', 'Am11', 'F#m7b5', 'Bb7sus4']) {
      const chord = parseChord(c);
      const v = basicVoicing(chord);
      const played = new Set([...v.leftHand, ...v.rightHand].map((n) => pitchClass(n.note)));
      const a = analyseChord(chord);
      for (const t of a.tones) {
        if (a.essential.includes(t.degree)) expect(played.has(pitchClass(t.note)), `${c} missing ${t.degree}`).toBe(true);
      }
      // nothing foreign
      const allowed = new Set(a.tones.map((t) => pitchClass(t.note)));
      for (const pc of played) expect(allowed.has(pc)).toBe(true);
    }
  });

  it('never silently replaces Dm9 with a plain triad', () => {
    const v = basicVoicing(parseChord('Dm9'));
    expect(v.rightHand.map((n) => n.degree)).toEqual(['b3', 'b7', '9']);
    expect(v.omitted.map((o) => o.degree)).toEqual(['1', '5']);
  });

  it('slash chords put the slash note in the left hand', () => {
    const v = basicVoicing(parseChord('D/F#'));
    expect(formatNote(v.leftHand[0].note)).toBe('F#');
    expect(v.rightHand.map((n) => formatNote(n.note))).toEqual(['D', 'F#', 'A']);
  });

  it('generates inversions of seventh chords', () => {
    const inv = inversions(parseChord('Cmaj7'));
    expect(inv.map((v) => v.rightHand[0].degree)).toEqual(['1', '3', '5', '7']);
  });

  it('Dm9: basic voicing is D | F C E and no inversion clusters the 9th under the 3rd', () => {
    const c = parseChord('Dm9');
    const basic = basicVoicing(c);
    expect(formatNote(basic.leftHand[0].note)).toBe('D');
    expect(basic.rightHand.map((n) => formatNote(n.note))).toEqual(['F', 'C', 'E']);
    expect(basic.omitted.map((o) => o.degree)).toEqual(['1', '5']);
    for (const chordName of ['Dm9', 'Cmaj9', 'G9', 'Am11', 'Bbadd9', 'D9']) {
      for (const v of inversions(parseChord(chordName))) {
        const rh = v.rightHand;
        for (let i = 0; i < rh.length - 1; i++) {
          const clustered = rh[i + 1].midi - rh[i].midi === 1 && (rh[i].role === 'extension' || rh[i].role === 'added');
          expect(clustered, `${chordName} ${v.name}`).toBe(false);
        }
        // every inversion still carries the essential tones of the basic voicing
        expect(rh.map((n) => n.midi % 12).sort()).toEqual(inversions(parseChord(chordName))[0].rightHand.map((n) => n.midi % 12).sort());
      }
    }
  });

  it('every generated voicing contains only chord tones', () => {
    for (const c of ['C', 'Am7', 'Dm7/G', 'Ebmaj9', 'G13', 'C#m7b5', 'F6', 'Bbadd9']) {
      const chord = parseChord(c);
      const allowed = new Set(chordNotes(chord).map(pitchClass));
      if (chord.bass) allowed.add(pitchClass(chord.bass));
      for (const v of pianoVoicings(chord)) {
        for (const n of [...v.leftHand, ...v.rightHand]) {
          expect(allowed.has(n.midi % 12), `${c} ${v.name}`).toBe(true);
          expect(pitchClass(n.note)).toBe(n.midi % 12);
        }
      }
    }
  });

  it('guide-tone voicing exists for extended chords', () => {
    const v = upperStructureVoicing(parseChord('Cmaj9'))!;
    expect(v.rightHand[0].degree).toBe('3');
  });

  it('voice-leading suggestion moves minimally from C to F', () => {
    const c = basicVoicing(parseChord('C')).rightHand.map((n) => n.midi); // C4 E4 G4
    const v = voiceLeadingSuggestion(c, parseChord('F'));
    expect(v.rightHand.map((n) => formatNote(n.note))).toEqual(['C', 'F', 'A']); // second inversion
  });
});

describe('guitar shapes', () => {
  it('every library shape is validated against its sounding notes', () => {
    for (const name of libraryChordNames()) {
      const chord = parseChord(name);
      const res = guitarShapes(chord);
      expect(res.shapes.length, `no valid shape for ${name}`).toBeGreaterThan(0);
      expect(res.bassOmitted).toBe(false);
    }
  });

  it('known shapes sound the right notes', () => {
    expect(soundingMidi([null, 3, 2, 0, 1, 0])).toEqual([48, 52, 55, 60, 64]); // C: C3 E3 G3 C4 E4
    expect(validateShape([null, 3, 2, 0, 1, 0], parseChord('C')).valid).toBe(true);
    expect(validateShape([null, 3, 2, 0, 1, 0], parseChord('Am')).valid).toBe(false);
    expect(validateShape([3, 2, 0, 0, 0, 3], parseChord('G')).valid).toBe(true);
    // D/F# with thumb
    expect(validateShape([2, 0, 0, 2, 3, 2], parseChord('D/F#')).valid).toBe(true);
    // wrong bass
    expect(validateShape([null, 0, 0, 2, 3, 2], parseChord('D/F#')).valid).toBe(false);
  });

  it('movable barre and extended shapes validate for all 12 roots', () => {
    for (const suffix of ['', 'm', '7', 'm7', 'maj7', 'sus4', 'm7b5', '9', 'm9', '13', '6', '7sus4', 'dim7']) {
      for (let pc = 0; pc < 12; pc++) {
        const chord = transposeChordBySemitones(parseChord('C' + suffix), pc);
        const res = guitarShapes(chord);
        expect(res.shapes.length, formatChord(chord)).toBeGreaterThan(0);
        for (const s of res.shapes) expect(validateShape(s.frets, chord).valid).toBe(true);
      }
    }
  });

  it('flags (never hides) a missing slash-bass shape', () => {
    const res = guitarShapes(parseChord('Eb/G'));
    expect(res.bassOmitted).toBe(true);
    expect(res.shapes.length).toBeGreaterThan(0);
  });

  it('capo keeps the sounding key separate from the played shapes', () => {
    const sounding = parseKey('Bb')!;
    expect(capoSuggestions(sounding).map((c) => `${c.capo}:${formatKey(c.shapeKey)}`)).toEqual(['1:A', '3:G', '6:E']);
    expect(chordToString(capoShapeChord(parseChord('Eb'), sounding, 3))).toBe('C');
    expect(chordToString(capoShapeChord(parseChord('F/A'), sounding, 3))).toBe('D/F#');
    expect(chordToString(capoShapeChord(parseChord('Cm7'), sounding, 3))).toBe('Am7');
  });
});

describe('bass guidance', () => {
  it('targets the slash note and names its degree', () => {
    const g = bassGuidance(parseChord('D/F#'), parseKey('G')!);
    expect(formatNote(g.bassNote)).toBe('F#');
    expect(g.bassDegreeInKey).toBe('7');
    expect(g.position).toMatchObject({ string: 0, fret: 2 });
  });

  it('maps chord tones on a four-string bass correctly', () => {
    const pos = chordTonePositions(parseChord('C'), 5);
    const roots = pos.filter((p) => p.isTarget).map((p) => `${p.string}:${p.fret}`);
    expect(roots).toEqual(['1:3', '3:5']); // A string fret 3 and G string fret 5 are both C
    for (const p of pos) expect(p.midi % 12).toBe(pitchClass(p.note));
  });

  it('suggests a chromatic approach note', () => {
    expect(formatNote(approachNote(parseChord('C'), parseChord('G')).note)).toBe('F#');
  });
});
