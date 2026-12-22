import {
  type Chord, type Key, type Transposition, makeTransposition, parseChord, parseKey, transposeInSong, transposeSectionKey,
} from '../music';
import type { Arrangement, LangCode, Song, SectionType } from './types';

/**
 * Builds a render-ready song sheet from structured song + arrangement data.
 * Framework-independent; used by the song page, performance mode and tests.
 *
 * Chords are attached to lyric segments by musical position (beat anchors),
 * never by character columns or whitespace, so alignment survives wrapping,
 * font-size changes, transposition and longer chord symbols.
 */

export interface ChordEvent { beat: number; chord: Chord; source: string }

export interface SheetSegment {
  beat: number;
  text: string;
  chords: ChordEvent[];
  /** True when the segment ends inside a word (the next segment continues it). */
  midWord: boolean;
  /** Chords whose beat is not exactly a lyric anchor (editor warning). */
  offAnchor: boolean;
}

export interface SheetBar { slots: (ChordEvent | null)[]; continuesFrom: ChordEvent | null }

export interface SheetLine {
  instrumental: boolean;
  segments: SheetSegment[];
  chords: ChordEvent[];
  bars: SheetBar[];
}

export interface SheetSection {
  flowId: string;
  sectionId: string;
  type: SectionType;
  number?: number;
  label?: string;
  repeat?: number;
  cue?: string;
  key: Key;
  keyChange: boolean;
  lines: SheetLine[];
}

export interface SongSheet {
  song: Song;
  arrangement: Arrangement;
  referenceKey: Key;
  key: Key;
  transposition: Transposition;
  lang: LangCode;
  /** Requested lyric language was missing for at least one line. */
  languageFallback: boolean;
  beatsPerBar: number;
  sections: SheetSection[];
}

const MARKER = /\[(\d+(?:\.\d+)?)\]/g;

export function parseLyricLine(text: string): { beat: number; text: string }[] {
  const out: { beat: number; text: string }[] = [];
  let last = 0;
  let beat = 0;
  let m: RegExpExecArray | null;
  MARKER.lastIndex = 0;
  while ((m = MARKER.exec(text))) {
    if (m.index > last || out.length === 0) {
      const chunk = text.slice(last, m.index);
      if (chunk.length > 0) out.push({ beat, text: chunk });
    }
    beat = Number(m[1]);
    last = m.index + m[0].length;
  }
  out.push({ beat, text: text.slice(last) });
  return out.filter((s, i) => s.text.length > 0 || i === out.length - 1 || s.beat > 0);
}

export function parseChordLine(text: string | undefined): ChordEvent[] {
  if (!text) return [];
  return text.trim().split(/\s+/).filter(Boolean).map((tok) => {
    const idx = tok.indexOf(':');
    if (idx < 0) throw new Error(`Chord event "${tok}" needs a beat (beat:Chord)`);
    const source = tok.slice(idx + 1);
    return { beat: Number(tok.slice(0, idx)), chord: parseChord(source), source };
  }).sort((a, b) => a.beat - b.beat);
}

function chordsFor(arr: Arrangement, flowId: string, sectionId: string, music: string | undefined, line: number): string | undefined {
  return arr.chords[`${flowId}.${line}`] ?? arr.chords[`${sectionId}.${line}`] ?? (music ? arr.chords[`${music}.${line}`] : undefined);
}

function buildBars(events: ChordEvent[], beats: number, beatsPerBar: number): SheetBar[] {
  const bars: SheetBar[] = [];
  const count = Math.max(1, Math.ceil(beats / beatsPerBar));
  let current: ChordEvent | null = null;
  for (let b = 0; b < count; b++) {
    const slots: (ChordEvent | null)[] = [];
    const continuesFrom = current;
    for (let s = 0; s < beatsPerBar; s++) {
      const beat = b * beatsPerBar + s + 1;
      const ev = events.find((e) => Math.floor(e.beat) === beat) ?? null;
      if (ev) current = ev;
      slots.push(ev);
    }
    bars.push({ slots, continuesFrom });
  }
  return bars;
}

export function attachChords(segments: { beat: number; text: string }[], events: ChordEvent[]): SheetSegment[] {
  const segs: SheetSegment[] = segments.map((s, i) => ({
    beat: s.beat,
    text: s.text,
    chords: [],
    midWord: i < segments.length - 1 && /[^\s—–-]$/.test(s.text) && /^[^\s]/.test(segments[i + 1].text) && /\p{L}$/u.test(s.text),
    offAnchor: false,
  }));
  for (const ev of events) {
    let target = 0;
    for (let i = 0; i < segs.length; i++) if (segs[i].beat <= ev.beat) target = i;
    segs[target].chords.push(ev);
    if (segs[target].beat !== ev.beat) segs[target].offAnchor = true;
  }
  return segs;
}

export function buildSheet(song: Song, arrangement: Arrangement, opts: { key?: Key; lang: LangCode }): SongSheet {
  const referenceKey = parseKey(arrangement.referenceKey)!;
  const key = opts.key ?? referenceKey;
  const transposition = makeTransposition(referenceKey, key);
  const beatsPerBar = Number(arrangement.timeSignature.split('/')[0]) || 4;
  let languageFallback = false;

  const sections: SheetSection[] = arrangement.flow.map((flow) => {
    const section = song.sections.find((s) => s.id === flow.section);
    if (!section) throw new Error(`Arrangement ${arrangement.id} references missing section ${flow.section}`);
    const localRef = flow.key ? parseKey(flow.key)! : referenceKey;
    const sectionKey = transposeSectionKey(localRef, transposition);
    const lines: SheetLine[] = section.lines.map((line, i) => {
      const raw = chordsFor(arrangement, flow.id, section.id, section.music, i);
      const events = parseChordLine(raw).map((e) => ({ ...e, chord: transposeInSong(e.chord, transposition) }));
      const hasLyrics = Object.keys(line.lyrics).length > 0;
      let lyricText = line.lyrics[opts.lang];
      if (hasLyrics && lyricText === undefined) {
        languageFallback = true;
        lyricText = line.lyrics.en ?? Object.values(line.lyrics)[0];
      }
      const segments = hasLyrics && lyricText !== undefined ? attachChords(parseLyricLine(lyricText), events) : [];
      return { instrumental: !hasLyrics, segments, chords: events, bars: buildBars(events, line.beats, beatsPerBar) };
    });
    return {
      flowId: flow.id,
      sectionId: section.id,
      type: section.type,
      number: section.number,
      label: flow.label,
      repeat: flow.repeat,
      cue: flow.cue ?? section.cue,
      key: sectionKey,
      keyChange: Boolean(flow.key && flow.key !== arrangement.referenceKey),
      lines,
    };
  });

  return { song, arrangement, referenceKey, key, transposition, lang: opts.lang, languageFallback, beatsPerBar, sections };
}

/** Distinct chords in order of first appearance (for the "chords in this song" strip). */
export function distinctChords(sheet: SongSheet): Chord[] {
  const seen = new Map<string, Chord>();
  for (const s of sheet.sections) for (const l of s.lines) for (const e of l.chords) {
    const k = `${e.chord.root.letter}${e.chord.root.accidental}${e.chord.suffix}${e.chord.bass ? e.chord.bass.letter + e.chord.bass.accidental : ''}`;
    if (!seen.has(k)) seen.set(k, e.chord);
  }
  return [...seen.values()];
}
