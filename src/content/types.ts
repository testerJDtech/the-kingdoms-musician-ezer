/**
 * Prototype content types. These mirror the conceptual data model in
 * docs/DATA_MODEL.md but are simplified for local demonstration data.
 * No database: all content lives in src/content/*.ts.
 */

export type LangCode = 'en' | 'es';
export type InstrumentId = 'piano' | 'guitar' | 'bass';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type ExperienceLevel = 'complete-beginner' | 'beginner' | 'intermediate' | 'advanced';

export type ReviewStatus = 'draft' | 'in-review' | 'approved' | 'published' | 'archived';

/** How a piece of musical information was obtained — kept separate from whether it is approved. */
export type MusicalProvenance =
  | 'printed-in-source'        // explicitly printed in the source publication
  | 'inferred-from-notation'   // harmony inferred from staff notation by an editor
  | 'manual-transcription'     // chord progression transcribed manually
  | 'original-arrangement'     // created by a musical editor
  | 'unverified'               // interpretation not yet checked
  | 'prototype-demo';          // written for this prototype only

export type PermissionState = 'granted' | 'pending' | 'restricted' | 'public-domain' | 'owned' | 'unknown';

/** Independent permissions per content type. Missing permission is never treated as granted. */
export interface ContentPermissions {
  visibility: 'public' | 'members' | 'restricted';
  lyrics: PermissionState;
  arrangements: PermissionState;
  score: PermissionState;
  audio: PermissionState;
  offline: PermissionState;
  note?: string;
}

export interface SongSource {
  publication: string;
  edition: string;
  year: number;
  publisher: string;
  pdfPage: number;
  originalNumber: number;
  credits?: { words?: string; music?: string; copyright?: string };
  /** What is printed above the first staff (an opening-pitch indication, NOT a chord chart). */
  openingIndication?: string;
  printedKeySignature?: string;
  printedTimeSignature?: string;
  printedChordSymbols: boolean;
  layout: 'SATB' | 'melody-with-chords' | 'two-part' | 'unknown';
  notes?: string[];
  verifiedBy: string;
}

export type SongCategory =
  | 'psalms-kingdom' | 'psalms-traditional' | 'hymns-kingdom' | 'hymns-traditional' | 'hymns-carols'
  | 'spiritual-kingdom' | 'spiritual-traditional' | 'special-kingdom' | 'special-traditional'
  | 'devotional-children' | 'additional' | 'demo';

export type SectionType =
  | 'intro' | 'verse' | 'pre-chorus' | 'chorus' | 'refrain' | 'bridge' | 'instrumental'
  | 'leader' | 'response' | 'tag' | 'coda' | 'ending' | 'interlude';

export interface LyricLine {
  /** Beats in the line (for chord-only and Nashville bar rendering). */
  beats: number;
  /**
   * Per-language lyrics using beat anchors, e.g. "[1]Morning [3]light is…".
   * Anchors are language-specific: each translation places its own anchors
   * on the syllables sung at that beat. An empty object = instrumental line.
   */
  lyrics: Partial<Record<LangCode, string>>;
}

export interface SongSection {
  id: string;
  type: SectionType;
  number?: number;
  /** Sections that share music (hymn stanzas) point at the same chord pattern. */
  music?: string;
  lines: LyricLine[];
  cue?: string;
}

export interface FlowItem {
  id: string;
  section: string;
  /** Internal modulation: key for this occurrence (default: arrangement reference key). */
  key?: string;
  repeat?: number;
  label?: string;
  cue?: string;
}

export interface Arrangement {
  id: string;
  name: string;
  description: string;
  style: string;
  difficulty: Difficulty;
  arranger: string;
  referenceKey: string;
  timeSignature: string;
  tempo: { bpm: number; feel: string };
  instruments: InstrumentId[];
  flow: FlowItem[];
  /**
   * Chord events keyed by "<flowId>.<lineIndex>" (occurrence-specific) or
   * "<sectionId|music>.<lineIndex>" (default). Value: "beat:Chord beat:Chord".
   */
  chords: Record<string, string>;
  notes: string[];
  instrumentNotes: Partial<Record<InstrumentId, string>>;
  provenance: MusicalProvenance;
  reviewStatus: ReviewStatus;
  version: string;
  attribution: string;
}

export interface Song {
  id: string;
  kind: 'songbook' | 'additional' | 'demo';
  number?: number;
  displayNumber: string;
  title: string;
  altTitles: string[];
  firstLine?: string;
  category: SongCategory;
  topics: string[];
  originalKey: { value?: string; status: 'verified' | 'unverified' | 'not-applicable'; note?: string };
  timeSignature?: string;
  tempo?: number;
  lyricLanguages: LangCode[];
  sections: SongSection[];
  arrangements: Arrangement[];
  permissions: ContentPermissions;
  source?: SongSource;
  sheetMusic: 'none' | 'source-reference' | 'digital-demo';
  relatedLessons: string[];
  transcriptionStatus: 'not-started' | 'in-progress' | 'complete' | 'not-applicable';
  demoNotice?: string;
}
