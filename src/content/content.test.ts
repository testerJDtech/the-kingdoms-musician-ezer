import { describe, expect, it } from 'vitest';
import { chordToString, formatKey, guitarShapes, keyBySemitones, parseKey, toNashville } from '../music';
import { DEMO_SONGS } from './demoSongs';
import { CATEGORY_RANGES, SONGBOOK_SONGS, categoryForNumber } from './songbook';
import { OFFICIAL_SETLISTS } from './setlists';
import { attachChords, buildSheet, parseChordLine, parseLyricLine } from './sheet';
import { ALL_SONGS } from './index';
import { canExportSheet, isPermitted } from './permissions';

describe('lyric anchors and chord attachment', () => {
  it('parses beat anchors without altering lyric text', () => {
    const segs = parseLyricLine('[1]Morning [3]light is [5]break[7]ing');
    expect(segs.map((s) => s.beat)).toEqual([1, 3, 5, 7]);
    expect(segs.map((s) => s.text).join('')).toBe('Morning light is breaking');
  });

  it('keeps pickup text before the first anchor', () => {
    const segs = parseLyricLine('And [1]up - hold');
    expect(segs[0]).toEqual({ beat: 0, text: 'And ' });
  });

  it('attaches chords to the syllable sung on their beat and flags mid-word segments', () => {
    const segs = attachChords(parseLyricLine('[1]be[3]longs to You'), parseChordLine('1:C 3:D/F#'));
    expect(segs[0].chords.map((c) => c.source)).toEqual(['C']);
    expect(segs[0].midWord).toBe(true);
    expect(segs[1].chords.map((c) => c.source)).toEqual(['D/F#']);
    expect(segs[1].midWord).toBe(false);
  });

  it('marks chords that fall between anchors instead of moving them silently', () => {
    const segs = attachChords(parseLyricLine('[1]Holy [5]name'), parseChordLine('1:C 3:G 5:F'));
    expect(segs[0].chords.map((c) => c.source)).toEqual(['C', 'G']);
    expect(segs[0].offAnchor).toBe(true);
  });
});

describe('demonstration content integrity', () => {
  for (const song of DEMO_SONGS) {
    for (const arr of song.arrangements) {
      it(`${song.title} / ${arr.name}: every chord sits on a lyric anchor in every language`, () => {
        for (const lang of song.lyricLanguages) {
          const sheet = buildSheet(song, arr, { lang });
          for (const sec of sheet.sections) for (const line of sec.lines) {
            for (const seg of line.segments) expect(seg.offAnchor, `${sec.flowId} "${seg.text}" (${lang})`).toBe(false);
          }
        }
      });

      it(`${song.title} / ${arr.name}: transposition to all 12 keys keeps lyrics and Nashville numbers unchanged`, () => {
        const base = buildSheet(song, arr, { lang: 'en' });
        const ref = parseKey(arr.referenceKey)!;
        const numbers = (s: ReturnType<typeof buildSheet>) => s.sections.flatMap((sec) => sec.lines.flatMap((l) => l.chords.map((e) => toNashville(e.chord, sec.key))));
        const lyrics = (s: ReturnType<typeof buildSheet>) => s.sections.flatMap((sec) => sec.lines.flatMap((l) => l.segments.map((g) => g.text)));
        for (let n = 1; n < 12; n++) {
          const target = keyBySemitones(ref, n);
          const t = buildSheet(song, arr, { lang: 'en', key: target });
          expect(lyrics(t)).toEqual(lyrics(base));
          expect(numbers(t)).toEqual(numbers(base));
        }
      });
    }
  }

  it('Morning Light Reflective Piano modulates up a tone for the final chorus, and the modulation transposes too', () => {
    const song = DEMO_SONGS[0];
    const arr = song.arrangements.find((a) => a.id === 'ml-reflective')!;
    const sheet = buildSheet(song, arr, { lang: 'en', key: parseKey('Bb')! });
    const finalChorus = sheet.sections.find((s) => s.flowId === 'c3')!;
    expect(finalChorus.keyChange).toBe(true);
    expect(formatKey(finalChorus.key)).toBe('C');
    expect(chordToString(finalChorus.lines[0].chords[0].chord)).toBe('Fmaj9');
  });

  it('Spanish lyrics use their own anchors but share the arrangement chords', () => {
    const song = DEMO_SONGS[0];
    const es = buildSheet(song, song.arrangements[0], { lang: 'es' });
    const v1 = es.sections.find((s) => s.flowId === 'v1')!;
    expect(v1.lines[0].segments[0].text).toBe('La ');
    expect(es.languageFallback).toBe(true); // verse 2 and bridge are not translated
  });

  it('Congregational Essentials chorus reads 4 1 | 4 5 | 6m 4 | 5 1 (lesson claim)', () => {
    const song = DEMO_SONGS[0];
    const sheet = buildSheet(song, song.arrangements[0], { lang: 'en', key: parseKey('D')! });
    const chorus = sheet.sections.find((s) => s.flowId === 'c1')!;
    expect(chorus.lines.map((l) => l.chords.map((e) => toNashville(e.chord, chorus.key, { accidentals: 'ascii' })).join(' ')))
      .toEqual(['4 1', '4 5', '6m 4', '5 1']);
  });

  it('every chord used in a guitar-supporting arrangement has a validated shape or an explicit fallback', () => {
    for (const song of DEMO_SONGS) for (const arr of song.arrangements) {
      const sheet = buildSheet(song, arr, { lang: 'en' });
      for (const sec of sheet.sections) for (const l of sec.lines) for (const e of l.chords) {
        const res = guitarShapes(e.chord);
        if (arr.instruments.includes('guitar') && arr.difficulty !== 'advanced') {
          expect(res.shapes.length, `${arr.name}: ${chordToString(e.chord)}`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('songbook metadata', () => {
  it('category ranges match the printed General Index', () => {
    expect(CATEGORY_RANGES.map((r) => `${r.from}-${r.to}`)).toEqual([
      '1-4', '100-114', '200-220', '350-478', '550-557', '600-605', '700-739', '800-805', '880-881', '900-933',
    ]);
    expect(categoryForNumber(5)).toBeUndefined(); // numbering is not continuous
    expect(categoryForNumber(359)).toBe('hymns-traditional');
  });

  it('never asserts an unverified original key and never contains lyrics or chords', () => {
    for (const s of SONGBOOK_SONGS) {
      expect(s.originalKey.status).toBe('unverified');
      expect(s.originalKey.value).toBeUndefined();
      expect(s.sections).toHaveLength(0);
      expect(s.arrangements).toHaveLength(0);
      expect(s.permissions.lyrics).not.toBe('granted');
    }
  });

  it('every song id is unique and every setlist item resolves', () => {
    const ids = ALL_SONGS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const sl of OFFICIAL_SETLISTS) for (const it of sl.items) {
      const song = ALL_SONGS.find((s) => s.id === it.songId);
      expect(song, it.songId).toBeDefined();
      if (it.arrangementId) expect(song!.arrangements.some((a) => a.id === it.arrangementId)).toBe(true);
    }
  });
});

describe('PDF export permission', () => {
  it('only granted, owned or public-domain count as permitted; unknown never does', () => {
    expect(['granted', 'owned', 'public-domain'].every((s) => isPermitted(s as never))).toBe(true);
    expect(['unknown', 'pending', 'restricted'].some((s) => isPermitted(s as never))).toBe(false);
    expect(isPermitted(undefined)).toBe(false);
  });

  it('requires lyrics AND arrangements permission; offline permission is irrelevant', () => {
    const demo = DEMO_SONGS[0];
    expect(canExportSheet(demo)).toBe(true);
    expect(canExportSheet({ ...demo, permissions: { ...demo.permissions, lyrics: 'unknown' } })).toBe(false);
    expect(canExportSheet({ ...demo, permissions: { ...demo.permissions, arrangements: 'pending' } })).toBe(false);
    expect(canExportSheet({ ...demo, permissions: { ...demo.permissions, offline: 'restricted' } })).toBe(true);
  });

  it('no songbook (Kingdom) record can be exported', () => {
    expect(SONGBOOK_SONGS.some(canExportSheet)).toBe(false);
  });
});

describe('Nashville export content', () => {
  it('a sheet renders the same chords as numbers relative to each section key', () => {
    const song = DEMO_SONGS[0];
    const sheet = buildSheet(song, song.arrangements[0], { lang: 'en' });
    const first = sheet.sections.flatMap((s) => s.lines.flatMap((l) => l.chords.map((c) => ({ c: c.chord, k: s.key })))).find(Boolean)!;
    expect(toNashville(first.c, first.k)).toMatch(/^[1-7]/);
  });
});
