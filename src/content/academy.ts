import type { Difficulty, InstrumentId } from './types';

/**
 * Music Academy demonstration content.
 * The three full lessons are original educational text written for the
 * prototype and should be reviewed by a musical editor before publication.
 * Other curriculum entries are outlines only (status: 'outline').
 */

export type LessonBlock =
  | { type: 'h'; text: string }
  | { type: 'p'; text: string }
  | { type: 'callout'; tone: 'tip' | 'note' | 'caution'; title: string; text: string }
  | { type: 'steps'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][]; caption?: string }
  | { type: 'scale'; tonic: string; scaleId: string; caption: string }
  | { type: 'chords'; chords: string[]; caption: string }
  | { type: 'progression'; key: string; chords: string[]; caption: string }
  | { type: 'instrument'; apply: Partial<Record<InstrumentId, string>> }
  | { type: 'check'; question: string; options: string[]; answer: number; explanation: string }
  | { type: 'song'; songId: string; arrangementId?: string; text: string };

export interface Lesson {
  id: string;
  title: string;
  courseId: string;
  moduleTitle: string;
  difficulty: Difficulty;
  minutes: number;
  objectives: string[];
  prerequisites: string[];
  related: string[];
  quizId?: string;
  exerciseId?: string;
  blocks: LessonBlock[];
  reviewStatus: 'draft' | 'in-review' | 'published';
  author: string;
}

export const LESSONS: Lesson[] = [
  {
    id: 'major-scale',
    title: 'How to construct a major scale',
    courseId: 'scales-keys',
    moduleTitle: 'Scales and keys',
    difficulty: 'beginner',
    minutes: 15,
    objectives: [
      'Tell the difference between a semitone and a whole tone on your instrument.',
      'Build any major scale using the pattern W–W–H–W–W–W–H.',
      'Spell scales correctly using each letter name exactly once.',
      'Name the seven scale degrees and recognise them by number.',
    ],
    prerequisites: ['Musical alphabet (A–G)', 'Sharps and flats'],
    related: ['nashville-number-system', 'extended-chords'],
    quizId: 'theory-basics',
    exerciseId: 'build-scale',
    reviewStatus: 'in-review',
    author: 'Prototype content — awaiting musical editor review',
    blocks: [
      { type: 'h', text: 'Semitones and whole tones' },
      { type: 'p', text: 'A semitone (also called a half step) is the smallest distance between two notes in Western music. On a piano it is the distance from one key to the very next key, black or white. On guitar and bass it is one fret.' },
      { type: 'p', text: 'A whole tone (whole step) is two semitones. From C to D is a whole tone because C♯/D♭ sits between them. From E to F, and from B to C, is only a semitone: there is no black key between those pairs.' },
      { type: 'callout', tone: 'tip', title: 'Find it on your instrument', text: 'Piano: play E then F — neighbouring white keys, one semitone. Guitar or bass: play any note, then move up one fret. That is one semitone; two frets make a whole tone.' },
      { type: 'h', text: 'The major scale pattern' },
      { type: 'p', text: 'Every major scale follows the same pattern of whole tones (W) and semitones (H) between its eight notes, from the starting note (the tonic) up to the same note an octave higher:' },
      { type: 'table', head: ['From', 'To', 'Step'], caption: 'C major uses only white keys because the pattern fits the natural semitones E–F and B–C.', rows: [
        ['C', 'D', 'W'], ['D', 'E', 'W'], ['E', 'F', 'H'], ['F', 'G', 'W'], ['G', 'A', 'W'], ['A', 'B', 'W'], ['B', 'C', 'H'],
      ] },
      { type: 'scale', tonic: 'C', scaleId: 'major', caption: 'C major: tap any note to hear it. Scale degrees are shown under each note.' },
      { type: 'h', text: 'Building a major scale from any note' },
      { type: 'steps', items: [
        'Write the seven letter names in order, starting on the tonic (for G: G A B C D E F).',
        'Check the distance between each pair against W–W–H–W–W–W–H.',
        'Where a distance is wrong, raise or lower the second note with a sharp or flat — never change its letter.',
        'Finish on the tonic an octave higher.',
      ] },
      { type: 'p', text: 'G major: G–A (W), A–B (W), B–C (H), C–D (W), D–E (W). E to F is only a semitone, but the pattern needs a whole tone, so F becomes F♯. Then F♯–G is the final semitone. Result: G A B C D E F♯.' },
      { type: 'scale', tonic: 'G', scaleId: 'major', caption: 'G major has one sharp: F♯.' },
      { type: 'p', text: 'F major: F–G (W), G–A (W). A to B is a whole tone, but the pattern needs a semitone here, so B becomes B♭. Result: F G A B♭ C D E.' },
      { type: 'scale', tonic: 'F', scaleId: 'major', caption: 'F major has one flat: B♭.' },
      { type: 'callout', tone: 'note', title: 'One letter each', text: 'A major scale uses every letter exactly once. That is why F major contains B♭ (not A♯ — A is already used) and why F♯ major contains E♯ rather than F. The spelling tells other musicians which scale degree a note is.' },
      { type: 'check', question: 'Which note is the 7th degree of D major?', options: ['C', 'C♯', 'D♭', 'B'], answer: 1, explanation: 'D major is D E F♯ G A B C♯. The 7th degree is C♯ — a semitone below the tonic.' },
      { type: 'h', text: 'Scale degrees' },
      { type: 'p', text: 'Each note of the scale has a number and a traditional name. The numbers are the foundation of the Nashville Number System and of chord formulas such as 1–3–5.' },
      { type: 'table', head: ['Degree', 'Name', 'In C', 'In G'], rows: [
        ['1', 'Tonic', 'C', 'G'], ['2', 'Supertonic', 'D', 'A'], ['3', 'Mediant', 'E', 'B'], ['4', 'Subdominant', 'F', 'C'],
        ['5', 'Dominant', 'G', 'D'], ['6', 'Submediant', 'A', 'E'], ['7', 'Leading note', 'B', 'F♯'],
      ] },
      { type: 'instrument', apply: {
        piano: 'Right-hand fingering for C major: 1-2-3, thumb under to 1-2-3-4-5. Keep the wrist level as the thumb passes under.',
        guitar: 'One-octave G major from the 3rd fret: 6th string frets 3, 5; 5th string 2, 3, 5; 4th string 2, 4, 5. Move the same shape to start on any note.',
        bass: 'The same shape works on the E, A and D strings: G (E-string fret 3), A (5), B (A-string 2), C (3), D (5), E (D-string 2), F♯ (4), G (5).',
      } },
      { type: 'check', question: 'Why does F major contain B♭ rather than A♯?', options: ['B♭ sounds different from A♯', 'Each letter name is used exactly once in the scale', 'Flats are always preferred', 'A♯ does not exist'], answer: 1, explanation: 'B♭ and A♯ are the same piano key, but F major already has an A. Using B♭ keeps one note per letter.' },
      { type: 'song', songId: 'demo-morning-light', arrangementId: 'ml-essentials', text: 'Morning Light (demonstration song) is in G major. Its verse melody and chords use only notes from the G major scale.' },
    ],
  },
  {
    id: 'extended-chords',
    title: 'How to build extended chords',
    courseId: 'chord-construction',
    moduleTitle: 'Chord construction',
    difficulty: 'intermediate',
    minutes: 25,
    objectives: [
      'Build seventh chords by stacking thirds above a triad.',
      'Explain what the 9th, 11th and 13th are, and how they relate to 2, 4 and 6.',
      'Distinguish add9 and sus2 chords from ninth chords.',
      'Choose which tones to keep and which to omit when voicing an extended chord.',
    ],
    prerequisites: ['How to construct a major scale', 'Major and minor triads'],
    related: ['major-scale', 'nashville-number-system'],
    quizId: 'theory-basics',
    exerciseId: 'build-chord',
    reviewStatus: 'in-review',
    author: 'Prototype content — awaiting musical editor review',
    blocks: [
      { type: 'h', text: 'Chords are built in thirds' },
      { type: 'p', text: 'A triad stacks two thirds: root, third and fifth (1–3–5). Keep stacking thirds and you get the seventh, then the ninth, eleventh and thirteenth. After the 13th the next third is the root again, two octaves up — so the 13th is as far as chord extensions go.' },
      { type: 'table', head: ['Stack', 'Degrees', 'On C (major scale)'], rows: [
        ['Triad', '1 3 5', 'C E G'], ['Seventh', '1 3 5 7', 'C E G B'], ['Ninth', '1 3 5 7 9', 'C E G B D'],
        ['Eleventh', '1 3 5 7 9 11', 'C E G B D F'], ['Thirteenth', '1 3 5 7 9 11 13', 'C E G B D F A'],
      ] },
      { type: 'callout', tone: 'note', title: '9 = 2, 11 = 4, 13 = 6 — an octave higher', text: 'The 9th is the same letter as the 2nd, the 11th the same as the 4th and the 13th the same as the 6th. We use the larger numbers when a seventh is also present, because they sit above the seventh in the stack.' },
      { type: 'h', text: 'The five common seventh chords' },
      { type: 'table', head: ['Symbol', 'Name', 'Formula', 'On C'], rows: [
        ['Cmaj7', 'Major seventh', '1 3 5 7', 'C E G B'],
        ['C7', 'Dominant seventh', '1 3 5 ♭7', 'C E G B♭'],
        ['Cm7', 'Minor seventh', '1 ♭3 5 ♭7', 'C E♭ G B♭'],
        ['Cm7♭5', 'Half-diminished', '1 ♭3 ♭5 ♭7', 'C E♭ G♭ B♭'],
        ['Cdim7', 'Diminished seventh', '1 ♭3 ♭5 𝄫7', 'C E♭ G♭ B𝄫 (sounds as A)'],
      ] },
      { type: 'chords', chords: ['Cmaj7', 'C7', 'Cm7', 'Cm7b5'], caption: 'Tap a chord to open it in the chord explorer and hear it.' },
      { type: 'h', text: 'Ninth chords' },
      { type: 'p', text: 'A ninth chord is a seventh chord with the 9th added on top. The kind of seventh decides the name: Cmaj9 has a major 7th, C9 a ♭7 (dominant), Cm9 a minor third and ♭7.' },
      { type: 'p', text: 'Example: Dm9. Start with D minor (D F A), add the ♭7 (C), then the 9th (E). Dm9 = D F A C E, formula 1 ♭3 5 ♭7 9.' },
      { type: 'chords', chords: ['Dm9', 'Cmaj9', 'G9'], caption: 'Three ninth chords. Notice which seventh each one uses.' },
      { type: 'callout', tone: 'caution', title: 'add9 and sus2 are different chords', text: 'Cadd9 is C E G D — a triad with an added 9th and NO seventh. Csus2 is C D G — the third is replaced by the 2nd. C9 includes B♭. Reading these symbols accurately matters when several musicians play together.' },
      { type: 'check', question: 'Which notes make up Dm9?', options: ['D F A C E', 'D F# A C E', 'D F A C# E', 'D F A E'], answer: 0, explanation: 'Minor third (F), perfect fifth (A), minor seventh (C) and major ninth (E).' },
      { type: 'h', text: 'Elevenths and thirteenths' },
      { type: 'p', text: 'Minor eleventh chords (Am11 = A C E G B D) sound smooth and are common. On major and dominant chords the natural 11th clashes with the major third a semitone below it, so the third is usually left out — which is why C9sus4 (C F G B♭ D) is often written instead of C11.' },
      { type: 'p', text: 'A thirteenth chord such as C13 contains the ♭7 and the 13th (A). The 11th is normally omitted and the 9th is optional. The essential tones are the 3rd, ♭7 and 13th.' },
      { type: 'p', text: 'Alterations (♭9, ♯9, ♯11, ♭13) raise or lower an extension by a semitone. They are most common on dominant chords leading to a new chord, e.g. E7♭9 resolving to A.' },
      { type: 'h', text: 'Voicing extended chords: what to keep, what to leave out' },
      { type: 'steps', items: [
        'Keep the third (or suspension) and the seventh: these “guide tones” define the chord quality.',
        'Keep the extension named in the symbol (the 9 of Dm9, the 13 of G13) and every altered tone.',
        'Omit the fifth first — it adds little colour.',
        'Omit the root from the right hand when the left hand or the bass player is already playing it.',
      ] },
      { type: 'callout', tone: 'tip', title: 'How this app voices chords', text: 'The default “basic” piano voicing follows exactly these rules. It never turns Dm9 into a plain D minor triad; it may only drop the fifth and leave the root to the left hand — and it tells you when it does. A simpler harmony is an arrangement choice, made by a musical editor.' },
      { type: 'check', question: 'When voicing G13 on piano, which tone is usually omitted first?', options: ['The third (B)', 'The seventh (F)', 'The fifth (D)', 'The thirteenth (E)'], answer: 2, explanation: 'The fifth contributes least to the chord’s identity. The third, ♭7 and 13th define G13.' },
      { type: 'instrument', apply: {
        piano: 'Left hand: root. Right hand: 3–7–9 (e.g. Dm9 → F C E). This keeps the hands apart and the harmony complete.',
        guitar: 'Many extended shapes omit the 5th or doubled root. Check the diagram’s note labels to see which tones you are playing.',
        bass: 'Play the root (or the slash note). Extensions belong to the chord instruments — the 9th in the bass usually sounds muddy.',
      } },
      { type: 'song', songId: 'demo-morning-light', arrangementId: 'ml-reflective', text: 'The Reflective Piano arrangement of Morning Light (demonstration) uses Cmaj9, Am9, D9sus4 and E7♭9. Open it and tap any chord to see its tones.' },
    ],
  },
  {
    id: 'nashville-number-system',
    title: 'Understanding the Nashville Number System',
    courseId: 'nashville',
    moduleTitle: 'Nashville Number System',
    difficulty: 'intermediate',
    minutes: 20,
    objectives: [
      'Read a chord chart written in Nashville numbers in any key.',
      'Write chord qualities, slash chords and chromatic chords as numbers.',
      'Use numbers to transpose a progression instantly.',
      'Explain how Nashville numbers differ from Roman-numeral analysis.',
    ],
    prerequisites: ['How to construct a major scale'],
    related: ['major-scale', 'extended-chords'],
    quizId: 'theory-basics',
    exerciseId: 'transpose-progression',
    reviewStatus: 'in-review',
    author: 'Prototype content — awaiting musical editor review',
    blocks: [
      { type: 'h', text: 'Numbers instead of letters' },
      { type: 'p', text: 'The Nashville Number System writes chords as scale degrees of the key. In G major, G is 1, C is 4 and D is 5. If the worship leader moves the song to A, the chart does not change: 1 is now A, 4 is D and 5 is E.' },
      { type: 'table', head: ['Number', '1', '2m', '3m', '4', '5', '6m', '7°'], caption: 'Diatonic chords in three keys. Major is assumed; “m” marks minor.', rows: [
        ['In G', 'G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯°'],
        ['In B♭', 'B♭', 'Cm', 'Dm', 'E♭', 'F', 'Gm', 'A°'],
        ['In D', 'D', 'Em', 'F♯m', 'G', 'A', 'Bm', 'C♯°'],
      ] },
      { type: 'h', text: 'Writing chord qualities' },
      { type: 'p', text: 'A plain number is a major triad. Add the quality after the number exactly as you would after a letter: 2m (minor), 57 (dominant seventh), 4maj7, 1sus4, 6m9. In this app, ° means diminished and ø half-diminished.' },
      { type: 'p', text: 'Slash chords put the bass note’s number after the slash: 1/3 is the 1 chord with the 3rd in the bass (G/B in G); 4/5 is the 4 chord over the 5th (C/D in G).' },
      { type: 'h', text: 'Chords outside the key' },
      { type: 'p', text: 'Chromatic chords take a flat or sharp before the number, measured against the major scale of the key: in G, F is ♭7 and B♭ is ♭3. A secondary dominant is written with its quality: in C, E7 is 37 and D7 is 27.' },
      { type: 'progression', key: 'G', chords: ['G', 'Em7', 'C', 'D/F#', 'F', 'C/E', 'Cm6', 'D7sus4'], caption: 'A progression in G with a slash chord, a ♭7 and a borrowed minor four. Change the key to see that the numbers stay the same.' },
      { type: 'check', question: 'In the key of C, what chord is 4/5?', options: ['F/G', 'G/F', 'F/C', 'Dm/G'], answer: 0, explanation: '4 in C is F; the 5th degree, G, is in the bass.' },
      { type: 'h', text: 'Minor keys' },
      { type: 'p', text: 'This app numbers minor keys from the minor tonic: in E minor, Em is 1m, Am is 4m, B7 is 57, C is ♭6, D is ♭7 and G is ♭3. Some bands instead number minor songs from the relative major (calling Em “6m”); that convention will be offered as a preference in a later phase. Always agree the convention before rehearsal.' },
      { type: 'h', text: 'Rhythm and bars' },
      { type: 'p', text: 'On a number chart each number normally lasts one bar. When a bar holds more than one chord, the chart shows the split. This app’s chord-only and Nashville views draw each bar between bar lines and use a dot for each beat on which the previous chord continues, e.g. | 4 . 1 . | in 4/4.' },
      { type: 'callout', tone: 'note', title: 'Not Roman numerals', text: 'Roman-numeral analysis (I, ii, V⁷) is a tool for studying harmony: letter case shows quality and figures show inversions. Nashville numbers are a practical performance shorthand for players. The app shows Nashville numbers only, and never mixes the two.' },
      { type: 'check', question: 'A chart reads | 1 | 6m | 4 | 5 |. The leader calls the key of D. What do you play?', options: ['D | Bm | G | A', 'D | B | G | A', 'D | Bm | G | Am', 'G | Em | C | D'], answer: 0, explanation: 'In D: 1 = D, 6m = Bm, 4 = G, 5 = A.' },
      { type: 'instrument', apply: {
        piano: 'Learn the shape of 1–4–5–6m in every key; the hand position moves, the relationships stay the same.',
        guitar: 'With a capo, think in the shape key. Capo 3 in B♭ means you play G-shapes: the numbers are still the same.',
        bass: 'Numbers tell you the root immediately. Slash numbers (1/3) tell you exactly which bass note to play.',
      } },
      { type: 'song', songId: 'demo-morning-light', arrangementId: 'ml-essentials', text: 'Switch Morning Light (demonstration) to the Nashville view. The chorus reads 4 1 | 4 5 | 6m 4 | 5 1 — in any key.' },
    ],
  },
];

export interface Course {
  id: string;
  title: string;
  area: 'fundamentals' | 'scales-keys' | 'chords' | 'harmony' | 'nashville' | 'voicings' | 'kingdom' | 'instrument';
  description: string;
  lessons: { id?: string; title: string; status: 'available' | 'outline' }[];
  instrument?: InstrumentId;
}

export const COURSES: Course[] = [
  { id: 'fundamentals', title: 'Music fundamentals', area: 'fundamentals', description: 'The musical alphabet, pitch, rhythm, tempo, time signatures and dynamics.', lessons: [
    { title: 'The musical alphabet', status: 'outline' }, { title: 'Pitch and the keyboard', status: 'outline' },
    { title: 'Whole tones and semitones', status: 'outline' }, { title: 'Intervals', status: 'outline' },
    { title: 'Rhythm, tempo and time signatures', status: 'outline' }, { title: 'Dynamics', status: 'outline' },
  ] },
  { id: 'scales-keys', title: 'Scales and keys', area: 'scales-keys', description: 'Major and minor scales, modes, key signatures and the circle of fifths.', lessons: [
    { id: 'major-scale', title: 'How to construct a major scale', status: 'available' },
    { title: 'Natural, harmonic and melodic minor', status: 'outline' }, { title: 'Pentatonic and blues scales', status: 'outline' },
    { title: 'Key signatures and the circle of fifths', status: 'outline' }, { title: 'Relative keys', status: 'outline' }, { title: 'Modes', status: 'outline' },
  ] },
  { id: 'chord-construction', title: 'Chord construction', area: 'chords', description: 'Triads, sevenths, extensions, alterations, inversions and slash chords.', lessons: [
    { title: 'Major and minor triads', status: 'outline' }, { title: 'Diminished, augmented and suspended chords', status: 'outline' },
    { title: 'Seventh chords', status: 'outline' }, { id: 'extended-chords', title: 'How to build extended chords', status: 'available' },
    { title: 'Inversions and slash chords', status: 'outline' },
  ] },
  { id: 'harmony', title: 'Harmony', area: 'harmony', description: 'Diatonic harmony, function, cadences, secondary dominants, borrowed chords and modulation.', lessons: [
    { title: 'Diatonic harmony', status: 'outline' }, { title: 'Tonic, predominant and dominant', status: 'outline' }, { title: 'Cadences', status: 'outline' },
    { title: 'Secondary dominants', status: 'outline' }, { title: 'Borrowed chords', status: 'outline' }, { title: 'Modulation', status: 'outline' }, { title: 'Reharmonisation', status: 'outline' },
  ] },
  { id: 'nashville', title: 'Nashville Number System', area: 'nashville', description: 'Reading, writing and communicating with number charts.', lessons: [
    { id: 'nashville-number-system', title: 'Understanding the Nashville Number System', status: 'available' },
    { title: 'Writing number charts', status: 'outline' }, { title: 'Rhythmic notation on number charts', status: 'outline' },
  ] },
  { id: 'voicings', title: 'Voicings and accompaniment', area: 'voicings', description: 'Voice leading, accompanying singers, dynamics, space and playing in a band.', lessons: [
    { title: 'Basic voicings and inversions', status: 'outline' }, { title: 'Voice leading', status: 'outline' },
    { title: 'Accompanying congregational singing', status: 'outline' }, { title: 'Listening and musical space', status: 'outline' },
  ] },
  { id: 'kingdom-musicianship', title: 'Kingdom musicianship', area: 'kingdom', description: 'Rehearsal preparation, supporting congregational singing, communication and adaptability.', lessons: [
    { title: 'Preparing for rehearsal', status: 'outline' }, { title: 'Supporting congregational singing', status: 'outline' },
    { title: 'Musical communication in the band', status: 'outline' },
  ] },
  { id: 'piano-path', title: 'Piano pathway', area: 'instrument', instrument: 'piano', description: 'Applies the shared theory to the keyboard.', lessons: [{ title: 'Hand position and basic voicings', status: 'outline' }, { title: 'Left-hand patterns', status: 'outline' }] },
  { id: 'guitar-path', title: 'Guitar pathway', area: 'instrument', instrument: 'guitar', description: 'Open chords, barre chords, capo use and strumming.', lessons: [{ title: 'Open chords', status: 'outline' }, { title: 'Barre chords and the capo', status: 'outline' }] },
  { id: 'bass-path', title: 'Bass pathway', area: 'instrument', instrument: 'bass', description: 'Roots, chord tones, approach notes and locking with the drums.', lessons: [{ title: 'Roots and fifths', status: 'outline' }, { title: 'Approach notes', status: 'outline' }] },
];

export interface QuizQuestion {
  id: string;
  kind: 'multiple-choice' | 'note-identification' | 'interval' | 'chord-construction' | 'scale-construction' | 'nashville';
  prompt: string;
  options?: string[];
  answer: number | string;
  /** For note-identification: the pitch class to tap on the keyboard. */
  targetPc?: number;
  explanation: string;
}

export const QUIZ_THEORY_BASICS: QuizQuestion[] = [
  { id: 'q1', kind: 'note-identification', prompt: 'Tap E♭ on the keyboard.', answer: 'Eb', targetPc: 3, explanation: 'E♭ is the black key between D and E.' },
  { id: 'q2', kind: 'interval', prompt: 'What is the interval from C up to G?', options: ['Major third', 'Perfect fourth', 'Perfect fifth', 'Major sixth'], answer: 2, explanation: 'C D E F G — five letter names, seven semitones: a perfect fifth.' },
  { id: 'q3', kind: 'chord-construction', prompt: 'Which chord is spelled A C E G?', options: ['Am7', 'Amaj7', 'C6', 'A7'], answer: 0, explanation: 'Minor third (C), perfect fifth (E), minor seventh (G): A minor seventh. (C6 has the same notes, but with C as the root.)' },
  { id: 'q4', kind: 'scale-construction', prompt: 'Which note completes E major: E F♯ G♯ A __ C♯ D♯?', options: ['B♭', 'B', 'C', 'A♯'], answer: 1, explanation: 'A to B is a whole tone, as the pattern requires (W–W–H–W–W–W–H).' },
  { id: 'q5', kind: 'nashville', prompt: 'In the key of F, which chord is 2m?', options: ['G', 'Gm', 'Dm', 'Am'], answer: 1, explanation: 'The 2nd degree of F major is G; “m” makes it G minor.' },
  { id: 'q6', kind: 'multiple-choice', prompt: 'Which tone is usually omitted first in a basic voicing of an extended chord?', options: ['Third', 'Seventh', 'Fifth', 'Highest extension'], answer: 2, explanation: 'The fifth contributes least to the chord’s quality.' },
];

export interface GlossaryEntry { term: string; definition: string; lessonId?: string; tool?: string }

export const REFERENCE_LIBRARY: GlossaryEntry[] = [
  { term: 'Semitone', definition: 'The smallest interval in Western music: one piano key to the next, or one fret.', lessonId: 'major-scale' },
  { term: 'Whole tone', definition: 'Two semitones.', lessonId: 'major-scale' },
  { term: 'Interval', definition: 'The distance between two notes, named by letter count (third, fifth…) and quality (major, minor, perfect…).' },
  { term: 'Major scale', definition: 'Seven notes following W–W–H–W–W–W–H, using each letter name once.', lessonId: 'major-scale', tool: '/toolkit/scales' },
  { term: 'Key signature', definition: 'The sharps or flats at the start of each staff showing which notes are altered throughout.' },
  { term: 'Relative keys', definition: 'A major and a minor key sharing the same key signature, e.g. C major and A minor.' },
  { term: 'Circle of fifths', definition: 'The 12 keys arranged so each is a perfect fifth from its neighbours; adjacent keys differ by one sharp or flat.' },
  { term: 'Triad', definition: 'A three-note chord built from a root, third and fifth.' },
  { term: 'Seventh chord', definition: 'A triad with a seventh added above the root (maj7, 7, m7, m7♭5, dim7).', lessonId: 'extended-chords' },
  { term: 'Extended chord', definition: 'A chord containing a 9th, 11th or 13th above a seventh chord.', lessonId: 'extended-chords', tool: '/toolkit/chords' },
  { term: 'Inversion', definition: 'A chord voiced with a tone other than the root as its lowest note.' },
  { term: 'Slash chord', definition: 'A chord with a specified bass note, written chord/bass (e.g. D/F♯).' },
  { term: 'Voicing', definition: 'How the notes of a chord are arranged and spaced on an instrument. Voicing never changes the chord itself.' },
  { term: 'Voice leading', definition: 'Moving each note of one chord smoothly to the nearest note of the next.' },
  { term: 'Nashville numbers', definition: 'Chords written as scale-degree numbers of the key, e.g. 1 4 5 6m.', lessonId: 'nashville-number-system', tool: '/toolkit/transpose' },
  { term: 'Capo', definition: 'A clamp across the guitar fretboard that raises the pitch of open strings. Shapes stay the same; the sounding key rises.' },
  { term: 'Cadence', definition: 'A chord progression that ends a phrase, e.g. 5–1 (perfect/authentic) or 4–1 (plagal).' },
  { term: 'Modulation', definition: 'A change of key within a piece, such as a final chorus a tone higher.' },
];
