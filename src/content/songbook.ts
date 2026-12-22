import type { ContentPermissions, Song, SongCategory, SongSource } from './types';

/**
 * SONGS OF THE KINGDOM — REPRESENTATIVE VERIFIED METADATA
 *
 * Source: "Songs of the Kingdom", Second Edition, © 1999 Discipleship
 * Publications International (reference PDF in /references, 335 scanned pages).
 *
 * Only metadata read directly from the scanned pages / printed indexes is
 * recorded here. No lyrics, melodies or chord progressions are transcribed.
 * Original keys are NOT asserted: the printed key signature is recorded as an
 * observation and the musical key awaits a musical editor's verification.
 * See docs/SONGBOOK_SOURCE.md.
 */

export const SOURCE_PUBLICATION = {
  title: 'Songs of the Kingdom',
  edition: 'Second Edition',
  year: 1999,
  publisher: 'Discipleship Publications International',
  projectManager: 'Geoff Fawcett',
  seniorMusicEditor: 'Sherwin Mackintosh',
  managingEditor: 'Larry Wood',
  isbn: '1-57782-120-3',
  pdfPages: 335,
};

export interface CategoryRange {
  id: SongCategory;
  group: 'Psalms' | 'Hymns' | 'Spiritual Songs' | 'Special Arrangements' | 'Devotional & Children’s Songs' | 'Additional' | 'Demonstration';
  subgroup: string;
  from: number;
  to: number;
  dividerPdfPage?: number;
}

/** Verified against the printed General Index (PDF page 6). */
export const CATEGORY_RANGES: CategoryRange[] = [
  { id: 'psalms-kingdom', group: 'Psalms', subgroup: 'Kingdom', from: 1, to: 4, dividerPdfPage: 16 },
  { id: 'psalms-traditional', group: 'Psalms', subgroup: 'Traditional', from: 100, to: 114 },
  { id: 'hymns-kingdom', group: 'Hymns', subgroup: 'Kingdom', from: 200, to: 220, dividerPdfPage: 41 },
  { id: 'hymns-traditional', group: 'Hymns', subgroup: 'Traditional', from: 350, to: 478 },
  { id: 'hymns-carols', group: 'Hymns', subgroup: 'Carols', from: 550, to: 557 },
  { id: 'spiritual-kingdom', group: 'Spiritual Songs', subgroup: 'Kingdom', from: 600, to: 605, dividerPdfPage: 233 },
  { id: 'spiritual-traditional', group: 'Spiritual Songs', subgroup: 'Traditional', from: 700, to: 739 },
  { id: 'special-kingdom', group: 'Special Arrangements', subgroup: 'Kingdom', from: 800, to: 805, dividerPdfPage: 292 },
  { id: 'special-traditional', group: 'Special Arrangements', subgroup: 'Traditional', from: 880, to: 881 },
  { id: 'devotional-children', group: 'Devotional & Children’s Songs', subgroup: '', from: 900, to: 933, dividerPdfPage: 312 },
];

export function categoryForNumber(n: number): SongCategory | undefined {
  return CATEGORY_RANGES.find((r) => n >= r.from && n <= r.to)?.id;
}

const sourcePermissions: ContentPermissions = {
  visibility: 'public',
  lyrics: 'pending',
  arrangements: 'pending',
  score: 'restricted',
  audio: 'unknown',
  offline: 'restricted',
  note: 'Permission not yet established. Source publication: “All rights reserved.” Metadata only.',
};

interface Entry {
  n: number;
  title: string;
  page: number;
  topics?: string[];
  alt?: string[];
  firstLine?: string;
  source?: Partial<SongSource>;
  notes?: string[];
}

/**
 * Entries: number, title and PDF page were read from the scanned pages;
 * first lines and topics from the printed General and Topical indexes.
 */
const ENTRIES: Entry[] = [
  {
    n: 1, title: 'Create in Me a Pure Heart', page: 17, alt: ['Create in Me a Pure Heart (SATB)'],
    source: {
      credits: {
        words: 'Kevin Darby (paraphrased from Psalm 51:10–14), 1983',
        music: 'Kevin Darby, 1999',
        copyright: '© 1998 LITA Music. Admin. by Songs for the Planet, Inc. All rights reserved. Used by permission.',
      },
      openingIndication: 'Dm/D', printedKeySignature: '1 flat, changing to 2 sharps at “Jubilant!”', printedTimeSignature: '4/4',
      layout: 'SATB',
    },
    notes: ['Internal key-signature change part-way through (verified visually).', 'Opening indication “Dm/D” is a pitch cue, not evidence of the tonic.'],
  },
  { n: 2, title: 'Be Still and Know I Am God', page: 18, topics: ['Courage'], firstLine: 'The Lord Almighty is with us' },
  { n: 3, title: 'Have You Not Heard?', page: 20 },
  { n: 4, title: 'His Love Endures Forever', page: 23, firstLine: 'Give thanks to the Lord, for he is good' },
  { n: 100, title: 'Unto Thee, O Lord', page: 26 },
  { n: 101, title: 'The Law of the Lord', page: 27, topics: ['Bible / Word of God'] },
  { n: 104, title: 'Humble Yourself in the Sight of the Lord', page: 30, topics: ['Confession'] },
  { n: 113, title: 'How Majestic Is Your Name', page: 39 },
  { n: 114, title: 'The Lord’s My Shepherd', page: 40, topics: ['Comfort'] },
  { n: 200, title: 'O Increase My Love', page: 43, firstLine: 'I pray, O Lord Jesus, my love you’d increase' },
  { n: 202, title: 'Hallelujah', page: 46, topics: ['Bible / Word of God', 'Blood of Christ', 'Church'], firstLine: 'Lord, we sing your praises loud' },
  { n: 206, title: 'Great Among the Nations', page: 54, topics: ['Church'], firstLine: 'Isaiah saw that it would come' },
  { n: 210, title: 'Prayer for Boldness', page: 63, firstLine: 'Father God, whom we seek first' },
  { n: 220, title: 'Be Strong, Take Heart', page: 84, topics: ['Courage'] },
  { n: 350, title: 'There’s Power in the Blood', page: 85, topics: ['Baptism', 'Blood of Christ'], firstLine: 'Would you be free from your burden of sin?' },
  { n: 358, title: 'The Old Rugged Cross', page: 94, topics: ['Communion / Cross'], firstLine: 'On a hill far away stood an old rugged cross' },
  {
    n: 359, title: 'Amazing Grace', page: 95, alt: ['Amazing Grace (Traditional)'], topics: ['Communion / Cross'],
    source: {
      credits: { words: 'John Newton, 1779', music: 'Southern melody; arr. E. Sherwin Mackintosh, 1999' },
      openingIndication: 'G/D', printedKeySignature: '1 sharp', printedTimeSignature: '3/4', layout: 'SATB',
    },
    notes: ['Six stanzas printed. Words are public domain; this 1999 arrangement is not.', 'A separate special arrangement is No. 800.'],
  },
  { n: 360, title: 'A Mighty Fortress', page: 96, topics: ['Courage'] },
  { n: 390, title: 'What a Friend We Have in Jesus', page: 126 },
  { n: 436, title: 'Great Is Thy Faithfulness', page: 175 },
  { n: 442, title: 'Holy, Holy, Holy', page: 183 },
  { n: 456, title: 'It Is Well with My Soul', page: 199, topics: ['Comfort', 'Communion / Cross'], firstLine: 'When peace like a river' },
  { n: 550, title: 'O Come, All Ye Faithful', page: 223, topics: ['Birth of Christ'] },
  { n: 552, title: 'Joy to the World', page: 225, topics: ['Birth of Christ'] },
  { n: 556, title: 'Silent Night', page: 230, topics: ['Birth of Christ'] },
  { n: 600, title: 'Lord, I Thank You', page: 234, firstLine: 'Father, if not for your mercy' },
  { n: 604, title: 'The Glory Song', page: 239, topics: ['Church'], firstLine: 'Well, the war began in ’seventy-nine' },
  { n: 605, title: 'In the Kingdom', page: 241, topics: ['Bible / Word of God'], firstLine: 'Are you standing in the place that will stand forever?' },
  { n: 700, title: 'Thank You, Lord', page: 243 },
  { n: 716, title: 'I Have Decided to Follow Jesus', page: 264, topics: ['Baptism'] },
  { n: 736, title: 'We Shall Overcome', page: 288 },
  { n: 737, title: 'I Tried and I Tried', page: 289, notes: ['The same title also appears as No. 906. Numbers, not titles, identify songs.'] },
  { n: 800, title: 'Amazing Grace', page: 293, topics: ['Communion / Cross'], notes: ['Special arrangement; distinct from No. 359.'] },
  { n: 804, title: 'Create in Me a Pure Heart', page: 301, alt: ['Create in Me a Pure Heart (for men)'], notes: ['Distinct arrangement of the title used for No. 1.'] },
  { n: 880, title: 'Hallelujah Chorus', page: 304 },
  { n: 881, title: 'All Hail the Power', page: 311, notes: ['A traditional version is No. 476.'] },
  { n: 900, title: 'Ain’t No Rock', page: 314 },
  { n: 906, title: 'I Tried and I Tried', page: 319 },
  { n: 908, title: 'This Little Light of Mine', page: 320 },
  {
    n: 931, title: 'I’m in the Lord’s Army', page: 334, firstLine: 'I may never march in the infantry',
    source: {
      credits: { words: 'Traditional', music: 'Traditional' },
      openingIndication: 'D/D', printedKeySignature: '2 sharps', printedChordSymbols: true, layout: 'melody-with-chords',
    },
    notes: ['This page prints chord symbols above the melody (explicitly printed musical information).'],
  },
  {
    n: 932, title: 'Building Up the Kingdom', page: 334,
    source: { credits: { words: 'Traditional', music: 'Traditional' }, openingIndication: 'D/A', printedKeySignature: '2 sharps', printedTimeSignature: '12/8', printedChordSymbols: true, layout: 'melody-with-chords' },
  },
  {
    n: 933, title: 'Jesus Is Well and Alive Today', page: 335, firstLine: 'Blue skies and rainbows',
    source: {
      credits: { words: 'Gary L. Mabry, 1971', music: 'Gary L. Mabry, 1971', copyright: '© 1971 Boston Music Co. This arrangement © 1974 Boston Music Company. All rights reserved. Used by permission.' },
      openingIndication: 'F/C', printedKeySignature: '1 flat', printedChordSymbols: true, layout: 'melody-with-chords',
    },
    notes: ['Source discrepancy: the General Index lists this title as 932, but the page prints 933 (verified visually). Song number follows the printed page.'],
  },
];

export const SONGBOOK_SONGS: Song[] = ENTRIES.map((e) => {
  const category = categoryForNumber(e.n)!;
  const source: SongSource = {
    publication: SOURCE_PUBLICATION.title,
    edition: SOURCE_PUBLICATION.edition,
    year: SOURCE_PUBLICATION.year,
    publisher: SOURCE_PUBLICATION.publisher,
    pdfPage: e.page,
    originalNumber: e.n,
    printedChordSymbols: false,
    layout: 'unknown',
    verifiedBy: 'Phase 1 source assessment (visual inspection of scanned page)',
    ...e.source,
    notes: e.notes,
  };
  return {
    id: `sotk-${e.n}`,
    kind: 'songbook',
    number: e.n,
    displayNumber: String(e.n),
    title: e.title,
    altTitles: e.alt ?? [],
    firstLine: e.firstLine,
    category,
    topics: e.topics ?? [],
    originalKey: {
      status: 'unverified',
      note: source.printedKeySignature
        ? `Printed key signature: ${source.printedKeySignature}. Musical key awaits editor verification.`
        : 'Not yet verified by a musical editor.',
    },
    timeSignature: source.printedTimeSignature,
    lyricLanguages: [],
    sections: [],
    arrangements: [],
    permissions: sourcePermissions,
    source,
    sheetMusic: 'source-reference',
    relatedLessons: [],
    transcriptionStatus: 'not-started',
  } satisfies Song;
});

/** One example of an additional church song that is not in the source publication. */
export const ADDITIONAL_SONGS: Song[] = [
  {
    id: 'add-placeholder-1',
    kind: 'additional',
    displayNumber: 'A-001',
    title: 'Additional church song (placeholder)',
    altTitles: [],
    category: 'additional',
    topics: [],
    originalKey: { status: 'unverified', note: 'Placeholder record showing how songs outside the publication are catalogued.' },
    lyricLanguages: [],
    sections: [],
    arrangements: [],
    permissions: { visibility: 'members', lyrics: 'unknown', arrangements: 'unknown', score: 'unknown', audio: 'unknown', offline: 'unknown', note: 'Placeholder record — no content.' },
    sheetMusic: 'none',
    relatedLessons: [],
    transcriptionStatus: 'not-started',
  },
];
