import { type Key, formatKey } from '../music';

/**
 * Demonstration setlists. Official setlists are versioned and owned by worship
 * leaders; personal setlists live in prototype state (localStorage).
 * Names, dates and people are fictional demonstration data.
 */

export interface SetlistItem {
  songId: string;
  arrangementId?: string;
  /** Approved performance (sounding) key for the service. */
  key?: string;
  tempo?: number;
  instructions?: string;
  /**
   * Free text. Key references are tokens so they follow the key actually being
   * played: `{key}` = this song's current key, `{nextKey}` = the next song's key.
   */
  transition?: string;
}

/** Replaces `{key}` / `{nextKey}` with the keys in use (unknown keys read generically). */
export function resolveKeyTokens(text: string, keys: { key?: Key; nextKey?: Key }): string {
  const name = (k: Key | undefined, fallback: string) => (k ? formatKey(k, 'unicode') : fallback);
  return text
    .replace(/\{key\}/g, name(keys.key, 'the key'))
    .replace(/\{nextKey\}/g, name(keys.nextKey, 'the next key'));
}

export interface SetlistVersionNote {
  version: number;
  date: string;
  summary: string;
}

export interface OfficialSetlist {
  id: string;
  kind: 'official';
  title: string;
  event: string;
  date: string; // ISO date
  leader: string;
  description: string;
  status: 'draft' | 'in-review' | 'published' | 'archived';
  version: number;
  updatedAt: string; // ISO timestamp
  items: SetlistItem[];
  history: SetlistVersionNote[];
  rehearsal?: { date: string; notes: string };
}

export const OFFICIAL_SETLISTS: OfficialSetlist[] = [
  {
    id: 'sunday-2027-01-03',
    kind: 'official',
    title: 'Sunday Worship',
    event: 'Sunday Service',
    date: '2027-01-03',
    leader: 'Demo worship leader (A. Mensah)',
    description: 'Opening service of the new year. Demonstration setlist.',
    status: 'published',
    version: 3,
    updatedAt: '2026-12-21T18:40:00Z',
    rehearsal: { date: '2027-01-02T10:00:00Z', notes: 'Run transitions twice. Bass and piano lock the slash-bass line in Morning Light.' },
    items: [
      {
        songId: 'demo-morning-light', arrangementId: 'ml-acoustic', key: 'A', tempo: 76,
        instructions: 'Start with acoustic guitar alone for the intro. Full band from chorus 1.',
        transition: 'Hold the final {key}; piano moves to {nextKey} for the hymn.',
      },
      {
        songId: 'demo-quiet-hour', arrangementId: 'qh-hymn', key: 'F', tempo: 92,
        instructions: 'Stanzas 1 and 3 only. Refrain after each.',
        transition: 'Short pause for prayer.',
      },
      {
        songId: 'demo-hands-to-serve', arrangementId: 'hs-gospel', key: 'Bb', tempo: 96,
        instructions: 'Leader calls are sung solo; congregation responds. Vamp the tag.',
      },
      { songId: 'sotk-359', instructions: 'Songbook entry: chart not yet transcribed — play from the printed hymnal.' },
    ],
    history: [
      { version: 3, date: '2026-12-21T18:40:00Z', summary: 'Hands to Serve changed from Congregational Essentials to Contemporary Gospel.' },
      { version: 2, date: '2026-12-19T09:15:00Z', summary: 'Morning Light performance key changed from G to A.' },
      { version: 1, date: '2026-12-17T20:02:00Z', summary: 'First published.' },
    ],
  },
  {
    id: 'midweek-2027-01-06',
    kind: 'official',
    title: 'Midweek Devotional',
    event: 'Midweek Service',
    date: '2027-01-06',
    leader: 'Demo worship leader (A. Mensah)',
    description: 'Reflective set. Still in draft — visible to worship leaders only.',
    status: 'draft',
    version: 1,
    updatedAt: '2026-12-20T11:00:00Z',
    items: [
      { songId: 'demo-through-the-valley', arrangementId: 'tv-acoustic', key: 'Em' },
      { songId: 'demo-morning-light', arrangementId: 'ml-reflective', key: 'G' },
    ],
    history: [{ version: 1, date: '2026-12-20T11:00:00Z', summary: 'Draft created.' }],
  },
  {
    id: 'sunday-2026-12-20',
    kind: 'official',
    title: 'Sunday Worship',
    event: 'Sunday Service',
    date: '2026-12-20',
    leader: 'Demo worship leader (J. Okafor)',
    description: 'Previous service (archived).',
    status: 'archived',
    version: 2,
    updatedAt: '2026-12-20T14:00:00Z',
    items: [
      { songId: 'demo-hands-to-serve', arrangementId: 'hs-essentials', key: 'C' },
      { songId: 'demo-quiet-hour', arrangementId: 'qh-hymn', key: 'F' },
    ],
    history: [{ version: 2, date: '2026-12-20T14:00:00Z', summary: 'Archived after the service.' }],
  },
];

export interface PersonalSetlist {
  id: string;
  kind: 'personal';
  title: string;
  items: (SetlistItem & { note?: string })[];
  updatedAt: string;
}

export const SAMPLE_PERSONAL_SETLISTS: PersonalSetlist[] = [
  {
    id: 'p-practice-1',
    kind: 'personal',
    title: 'My practice — extended chords',
    updatedAt: '2026-12-21T08:00:00Z',
    items: [
      { songId: 'demo-morning-light', arrangementId: 'ml-reflective', key: 'G', note: 'Work on the bridge voicings.' },
      { songId: 'demo-hands-to-serve', arrangementId: 'hs-gospel', key: 'Bb' },
    ],
  },
];
