import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Star, ListPlus, Download, FileDown, MonitorPlay, FileMusic, GraduationCap, ChevronRight, KeyRound, Volume2, Save, Info } from 'lucide-react';
import { useApp, useSimulatedDownload, type NotationPref } from '../state/store';
import { CATEGORY_RANGES, LESSONS, canExportSheet, OFFICIAL_SETLISTS, SOURCE_PUBLICATION, getSong, type Arrangement, type Song } from '../content';
import { buildSheet, distinctChords } from '../content/sheet';
import {
  type Chord, type Key, basicVoicing, capoShapeChord, capoSuggestions, formatChord, formatKey, guitarShapes, keysEqual, parseKey,
} from '../music';
import { ChordSheet } from '../components/music/ChordSheet';
import { PrintSheet } from '../components/music/PrintSheet';
import { ChordExplorer } from '../components/music/ChordExplorer';
import { KeyControl } from '../components/music/KeyControl';
import { GuitarDiagram } from '../components/music/Diagrams';
import { Badge, DemoBadge, Dialog, EmptyState, Notice, OfflineBadge, Segmented, StatusBadge } from '../components/ui';
import { playProgression } from '../lib/audio';
import type { MessageKey } from '../i18n';
import type { InstrumentId, LangCode } from '../content/types';
import { categoryLabel } from './Songbook';
import { NotFoundPage } from './Misc';

const PERMISSION_LABEL: Record<string, string> = {
  granted: 'Granted', pending: 'Pending', restricted: 'Restricted', 'public-domain': 'Public domain', owned: 'Owned (prototype)', unknown: 'Unknown — treated as not granted',
};

export function SongPage() {
  const { songId } = useParams();
  const song = getSong(songId ?? '');
  if (!song) return <NotFoundPage />;
  return <SongView key={song.id} song={song} />;
}

function SongView({ song }: { song: Song }) {
  const { state, update, t, isGuest } = useApp();
  const [params] = useSearchParams();
  const download = useSimulatedDownload();

  // Official setlist context (?setlist=<id>&item=<n>)
  const setlist = OFFICIAL_SETLISTS.find((s) => s.id === params.get('setlist'));
  const setItem = setlist?.items[Number(params.get('item') ?? -1)];
  const official = setItem && setItem.songId === song.id ? setItem : undefined;
  const saved = state.songPrefs[song.id];

  const initialArr = song.arrangements.find((a) => a.id === (official?.arrangementId ?? saved?.arrangementId)) ?? song.arrangements[0];
  const [arrId, setArrId] = useState(initialArr?.id);
  const arrangement = song.arrangements.find((a) => a.id === arrId);
  const refKey = arrangement ? parseKey(arrangement.referenceKey)! : undefined;
  const officialKey = official?.key ? parseKey(official.key)! : undefined;
  const [key, setKey] = useState<Key | undefined>(() => officialKey ?? (saved?.key && saved.arrangementId === initialArr?.id ? parseKey(saved.key)! : refKey));
  const [view, setView] = useState<'lyrics' | 'chords'>('lyrics');
  const [capo, setCapo] = useState(saved?.capo ?? 0);
  const [lang, setLang] = useState<LangCode>(song.lyricLanguages.includes(state.lyricLang) ? state.lyricLang : 'en');
  const [explore, setExplore] = useState<{ chord: Chord; key: Key } | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const instrument = state.current;

  useEffect(() => {
    update((s) => ({ recent: [song.id, ...s.recent.filter((x) => x !== song.id)].slice(0, 12) }));
  }, [song.id, update]);

  const sheet = useMemo(() => (arrangement && key ? buildSheet(song, arrangement, { key, lang }) : null), [song, arrangement, key, lang]);
  const chords = useMemo(() => (sheet ? distinctChords(sheet) : []), [sheet]);
  const capoOptions = key ? capoSuggestions(key) : [];
  const display = instrument === 'guitar' && capo > 0 && key ? (c: Chord) => capoShapeChord(c, key, capo) : undefined;
  const fav = state.favourites.includes(song.id);
  const dl = state.downloads[`song:${song.id}`];
  const offlineAllowed = song.permissions.offline === 'granted' || song.permissions.offline === 'owned';

  const exportAllowed = canExportSheet(song);
  const exportPdf = () => {
    if (!sheet) return;
    // Browsers name the saved PDF after the document title.
    const prev = document.title;
    const restore = () => { document.title = prev; window.removeEventListener('afterprint', restore); };
    document.title = `${song.displayNumber} ${song.title} (${state.notation === 'nashville' ? 'Nashville' : formatKey(sheet.key)})`;
    window.addEventListener('afterprint', restore);
    window.print();
  };

  const changeArrangement = (a: Arrangement) => {
    setArrId(a.id);
    // Arrangement and key are independent: keep the chosen sounding key if one was set.
    if (!key || keysEqual(key, refKey!)) setKey(parseKey(a.referenceKey)!);
  };

  const playChords = () => {
    if (!chords.length) return;
    playProgression(chords.slice(0, 8).map((c) => { const v = basicVoicing(c); return { midis: [...v.leftHand, ...v.rightHand].map((n) => n.midi), beats: 2 }; }), arrangement?.tempo.bpm ?? 80);
  };

  const savePrefs = () => {
    if (!arrangement || !key) return;
    update((s) => ({ songPrefs: { ...s.songPrefs, [song.id]: { arrangementId: arrangement.id, key: formatKey(key), capo } } }));
    setSavedMsg(t('common.done'));
    window.setTimeout(() => setSavedMsg(''), 2000);
  };

  const relatedLessons = LESSONS.filter((l) => song.relatedLessons.includes(l.id));
  const performHref = setlist && official ? `/perform/official/${setlist.id}?item=${params.get('item')}&key=${key ? formatKey(key) : ''}` : `/perform/song/${song.id}?arr=${arrId ?? ''}&key=${key ? formatKey(key) : ''}`;

  return (
    <div className="page song-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        {setlist ? <><Link to="/setlists">{t('nav.setlists')}</Link><ChevronRight aria-hidden width={14} /><Link to={`/setlists/official/${setlist.id}`}>{setlist.title}</Link></> : <Link to="/songbook">{t('nav.songbook')}</Link>}
        <ChevronRight aria-hidden width={14} /><span aria-current="page">{song.title}</span>
      </nav>

      <header className="song-header">
        <div className="song-number" aria-label={`Song number ${song.displayNumber}`}>{song.displayNumber}</div>
        <div className="grow stack-sm" style={{ minWidth: 0 }}>
          <div className="row-tight">
            <span className="eyebrow">{categoryLabel(song)}</span>
            {song.kind === 'demo' && <DemoBadge />}
            {setlist && <Badge tone="official">{t('setlists.officialBadge')} · {setlist.title}</Badge>}
          </div>
          <h1>{song.title}</h1>
          {song.altTitles.length > 0 && <p className="small muted">Also: {song.altTitles.join(' · ')}</p>}
        </div>
        <div className="row-tight song-actions">
          <button type="button" className="btn btn-icon" aria-pressed={fav} aria-label={fav ? t('common.unfavourite') : t('common.favourite')} onClick={() => update((s) => ({ favourites: fav ? s.favourites.filter((x) => x !== song.id) : [...s.favourites, song.id] }))}>
            <Star aria-hidden fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="btn btn-icon" aria-label={t('song.addToSetlist')} title={t('song.addToSetlist')} onClick={() => setAddOpen(true)} disabled={!arrangement}><ListPlus aria-hidden /></button>
          <button type="button" className="btn btn-icon" aria-label={t('common.download')} title={offlineAllowed ? t('common.download') : t('offline.restrictedWhy')} disabled={!offlineAllowed || dl?.state === 'downloading'} onClick={() => download(`song:${song.id}`)}><Download aria-hidden /></button>
          <button type="button" className="btn btn-icon" aria-label={t('song.exportPdf')} title={exportAllowed ? `${t('song.exportPdf')} — ${t('song.exportHint')}` : t('song.exportPdfWhy')} disabled={!exportAllowed || !sheet} onClick={exportPdf}><FileDown aria-hidden /></button>
          {arrangement && <Link className="btn btn-primary" to={performHref}><MonitorPlay aria-hidden />{t('song.performance')}</Link>}
        </div>
      </header>

      {song.demoNotice && <Notice tone="demo">{song.demoNotice}</Notice>}

      <div className="row-tight" style={{ margin: 'var(--space-3) 0' }}>
        {!offlineAllowed ? <OfflineBadge state="restricted" /> : dl ? <OfflineBadge state={dl.state === 'available' ? 'available' : dl.state === 'downloading' ? 'downloading' : dl.state === 'update' ? 'update' : 'sync-failed'} /> : <OfflineBadge state="not-downloaded" />}
        {song.timeSignature && <Badge>{t('song.time')} {song.timeSignature}</Badge>}
        {arrangement && <Badge>{t('song.tempo')} {arrangement.tempo.bpm} BPM</Badge>}
        <Badge icon={<KeyRound aria-hidden />}>{t('song.originalKey')}: {song.originalKey.value ? formatKey(parseKey(song.originalKey.value)!, 'unicode') : `— (${song.originalKey.status})`}</Badge>
      </div>

      {!arrangement && <SongbookEntry song={song} />}

      {arrangement && key && refKey && sheet && (
        <div className="song-layout">
          <aside className="song-controls" aria-label="Song controls">
            <section className="stack-sm">
              <h2 className="field-label">{t('song.arrangements')}</h2>
              <div className="stack-sm" role="radiogroup" aria-label={t('song.arrangement')}>
                {song.arrangements.map((a) => (
                  <button key={a.id} type="button" role="radio" aria-checked={a.id === arrId} className="option-card arrangement-card" onClick={() => changeArrangement(a)}>
                    <span className="grow" style={{ minWidth: 0 }}>
                      <b style={{ display: 'block' }}>{a.name}</b>
                      <span className="xsmall muted">{a.style} · {formatKey(parseKey(a.referenceKey)!, 'unicode')}{official?.arrangementId === a.id ? ` · ${t('setlists.officialBadge')}` : ''}</span>
                    </span>
                    <span className={`badge diff-${a.difficulty}`}>{t(`difficulty.${a.difficulty}` as MessageKey)}</span>
                  </button>
                ))}
              </div>
            </section>

            <KeyControl value={key} original={officialKey ?? refKey} onChange={setKey} resetLabel={officialKey ? t('song.resetOfficial') : t('song.resetKey')} />
            {officialKey && !keysEqual(key, officialKey) && (
              <Notice tone="caution" title={t('song.officialKey')}>
                {t('song.practiceKeyWarning', { key: formatKey(key, 'unicode'), official: formatKey(officialKey, 'unicode') })}{' '}
                <button type="button" className="btn btn-sm" style={{ marginTop: 8 }} onClick={() => setKey(officialKey)}>{t('song.resetOfficial')}</button>
              </Notice>
            )}

            <Segmented hideLabel={false} label={t('song.notation')} value={state.notation} onChange={(v) => update({ notation: v })}
              options={([{ value: 'standard', label: 'C' }, { value: 'jazz', label: 'CΔ' }, { value: 'nashville', label: '1' }, { value: 'both', label: 'C/1' }] as { value: NotationPref; label: string }[]).map((o) => ({ ...o, title: t(`notation.${o.value}` as MessageKey) }))} />
            <p className="xsmall muted" style={{ marginTop: -8 }}>{t(`notation.${state.notation}` as MessageKey)}</p>

            <Segmented hideLabel={false} label={t('song.view')} value={view} onChange={setView} options={[{ value: 'lyrics', label: t('song.lyricsChords') }, { value: 'chords', label: t('song.chordsOnly') }]} />

            {song.lyricLanguages.length > 1 && (
              <div className="field">
                <label htmlFor="lyric-lang">{t('song.lyricLanguage')}</label>
                <select id="lyric-lang" className="select" value={lang} onChange={(e) => setLang(e.target.value as LangCode)}>
                  <option value="en">English</option>
                  <option value="es">Español (provisional demo translation)</option>
                </select>
              </div>
            )}

            {instrument === 'guitar' && (
              <div className="field">
                <label htmlFor="capo">{t('song.capo')}</label>
                <select id="capo" className="select" value={capo} onChange={(e) => setCapo(Number(e.target.value))}>
                  <option value={0}>{t('song.capoNone')}</option>
                  {Array.from({ length: 9 }, (_, i) => i + 1).map((c) => {
                    const sug = capoOptions.find((o) => o.capo === c);
                    return <option key={c} value={c}>{c}{sug ? ` — ${formatKey(sug.shapeKey, 'unicode')} shapes ★` : ''}</option>;
                  })}
                </select>
                {capo > 0 && <span className="field-help">{t('song.capoShapes', { n: capo, shape: formatKey(capoShapeKey(key, capo), 'unicode'), key: formatKey(key, 'unicode') })}</span>}
              </div>
            )}
            {instrument === 'piano' && (
              <Segmented hideLabel={false} label={t('song.voicing')} value={state.voicing} onChange={(v) => update({ voicing: v })} options={[{ value: 'basic', label: t('voicing.basic') }, { value: 'advanced', label: t('voicing.advanced') }]} />
            )}

            {!isGuest ? (
              <button type="button" className="btn btn-sm" onClick={savePrefs}><Save aria-hidden />{savedMsg || t('common.save')}</button>
            ) : <p className="xsmall muted">{t('home.guestBenefit')}</p>}
          </aside>

          <div className="song-main stack">
            <div className="spread">
              <div className="row-tight">
                <span className="small muted">{t('song.arrangement')}:</span><b>{arrangement.name}</b>
                <span className={`badge diff-${arrangement.difficulty}`}>{t(`difficulty.${arrangement.difficulty}` as MessageKey)}</span>
                <StatusBadge status={arrangement.reviewStatus} />
              </div>
              <span className="small mono muted">{t('song.performanceKey')}: <b style={{ color: 'var(--text)' }}>{formatKey(key, 'unicode')}</b>{display ? ` · capo ${capo}` : ''}</span>
            </div>

            {arrangement.reviewStatus !== 'published' && <Notice tone="caution">This arrangement is {arrangement.reviewStatus.replace('-', ' ')} — shown to demonstrate review states. In production only approved, published arrangements are visible to musicians.</Notice>}
            {!arrangement.instruments.includes(instrument) && <Notice tone="info">{t('song.supports')}: {arrangement.instruments.map((i) => t(`instruments.${i}Short` as MessageKey)).join(', ')}. {arrangement.instrumentNotes[instrument] ?? ''}</Notice>}
            {sheet.languageFallback && lang !== 'en' && <Notice tone="info">{t('song.languageFallback')}</Notice>}

            <InstrumentStrip chords={chords} instrument={instrument} songKey={key} display={display} onChord={(c) => setExplore({ chord: c, key })} onPlay={playChords} />

            {exportAllowed && <PrintSheet sheet={sheet} notation={state.notation} display={display} capo={capo} />}

            <ChordSheet sheet={sheet} notation={state.notation} view={view} display={display} onChord={(chord, k) => setExplore({ chord, key: k })} />

            <section className="card stack-sm">
              <h2 className="h-sm">{arrangement.name}</h2>
              <p>{arrangement.description}</p>
              {arrangement.notes.map((n, i) => <p key={i} className="small">• {n}</p>)}
              {arrangement.instrumentNotes[instrument] && <p className="small"><b>{t(`instruments.${instrument}Short` as MessageKey)}:</b> {arrangement.instrumentNotes[instrument]}</p>}
              <p className="xsmall muted">{t('song.tempo')}: {arrangement.tempo.bpm} BPM ({arrangement.tempo.feel}) · {t('song.version')} {arrangement.version} · {arrangement.attribution}</p>
            </section>

            <div className="grid-2">
              <SourcePanel song={song} arrangement={arrangement} />
              <section className="card stack-sm">
                <h2 className="h-sm">{t('song.related')}</h2>
                {relatedLessons.map((l) => <Link key={l.id} to={`/academy/lesson/${l.id}`} className="row-tight"><GraduationCap aria-hidden width={16} />{l.title}</Link>)}
                <h2 className="h-sm" style={{ marginTop: 12 }}>{t('song.sheetMusic')}</h2>
                <Link to={`/sheet-music/${song.id}`} className="row-tight"><FileMusic aria-hidden width={16} />Score viewer (representative)</Link>
              </section>
            </div>
          </div>
        </div>
      )}

      <Dialog open={explore !== null} onClose={() => setExplore(null)} title={t('chord.explorer')} drawer>
        {explore && <ChordExplorer chord={explore.chord} songKey={explore.key} instrument={instrument} onInstrument={(i: InstrumentId) => update({ current: i, instruments: state.instruments.includes(i) ? state.instruments : [...state.instruments, i] })} />}
        <button type="button" className="btn" style={{ marginTop: 'var(--space-5)' }} onClick={() => setExplore(null)}>{t('chord.backToSong')}</button>
      </Dialog>

      <AddToSetlistDialog open={addOpen} onClose={() => setAddOpen(false)} song={song} arrangement={arrangement} keyName={key ? formatKey(key) : undefined} />
    </div>
  );
}

function capoShapeKey(key: Key, capo: number): Key {
  // The key whose shapes are played with this capo.
  const c = capoShapeChord({ root: key.tonic, suffix: key.mode === 'minor' ? 'm' : '' }, key, capo);
  return { tonic: c.root, mode: key.mode };
}

function InstrumentStrip({ chords, instrument, songKey, display, onChord, onPlay }: { chords: Chord[]; instrument: InstrumentId; songKey: Key; display?: (c: Chord) => Chord; onChord: (c: Chord) => void; onPlay: () => void }) {
  const { t } = useApp();
  return (
    <section className="card instrument-strip" aria-label={t('song.chordsInSong')}>
      <div className="spread" style={{ marginBottom: 8 }}>
        <h2 className="h-sm">{t('song.chordsInSong')} <span className="muted small">· {t(`instruments.${instrument}Short` as MessageKey)}</span></h2>
        <button type="button" className="btn btn-sm btn-ghost" onClick={onPlay} title="Generated demo audio"><Volume2 aria-hidden />{t('common.play')}</button>
      </div>
      <div className="strip-scroll">
        {chords.map((c, i) => {
          const shown = display ? display(c) : c;
          const name = formatChord(shown);
          if (instrument === 'guitar') {
            const res = guitarShapes(shown);
            return (
              <button key={i} type="button" className="strip-item" onClick={() => onChord(c)} aria-label={`${name}: open chord explorer`}>
                <b className="chord-name">{name}</b>
                {res.shapes[0] ? <GuitarDiagram shape={res.shapes[0]} title={name} width={78} /> : <span className="xsmall muted" style={{ padding: 8 }}>No validated shape</span>}
              </button>
            );
          }
          if (instrument === 'bass') {
            const bass = c.bass ?? c.root;
            return (
              <button key={i} type="button" className="strip-item" onClick={() => onChord(c)} aria-label={`${name}: bass note ${formatChord({ root: bass, suffix: '' }, 'standard', 'ascii')}`}>
                <b className="chord-name">{name}</b>
                <span className="bass-root">{formatChord({ root: bass, suffix: '' })}</span>
                <span className="xsmall muted">{c.bass ? 'slash bass' : 'root'}</span>
              </button>
            );
          }
          const v = basicVoicing(c);
          return (
            <button key={i} type="button" className="strip-item" onClick={() => onChord(c)} aria-label={`${name}: open chord explorer`}>
              <b className="chord-name">{name}</b>
              <span className="xsmall">{v.rightHand.map((n) => formatChord({ root: n.note, suffix: '' })).join(' ')}</span>
              <span className="xsmall muted">LH {formatChord({ root: v.leftHand[0].note, suffix: '' })}</span>
            </button>
          );
        })}
      </div>
      <p className="xsmall muted" style={{ marginTop: 6 }}>{t('song.tapChord')} {instrument === 'bass' ? `· ${t('chord.generated')}` : ''} · Key {formatKey(songKey, 'unicode')}</p>
    </section>
  );
}

function SourcePanel({ song, arrangement }: { song: Song; arrangement?: Arrangement }) {
  const { t } = useApp();
  const p = song.permissions;
  return (
    <section className="card stack-sm">
      <h2 className="h-sm">{t('song.source')}</h2>
      {song.source ? (
        <dl className="meta-list">
          <dt>Publication</dt><dd>{song.source.publication}, {song.source.edition} (© {song.source.year} {song.source.publisher})</dd>
          <dt>Original number</dt><dd>{song.source.originalNumber}</dd>
          <dt>PDF page</dt><dd>{song.source.pdfPage} of {SOURCE_PUBLICATION.pdfPages} (reference only — not redistributed)</dd>
          {song.source.credits?.words && <><dt>Words</dt><dd>{song.source.credits.words}</dd></>}
          {song.source.credits?.music && <><dt>Music</dt><dd>{song.source.credits.music}</dd></>}
          {song.source.credits?.copyright && <><dt>Copyright</dt><dd>{song.source.credits.copyright}</dd></>}
          {song.source.openingIndication && <><dt>Opening indication</dt><dd>“{song.source.openingIndication}” — a printed pitch cue, not a chord chart</dd></>}
          {song.source.printedKeySignature && <><dt>Printed key signature</dt><dd>{song.source.printedKeySignature}</dd></>}
          <dt>Printed chord symbols</dt><dd>{song.source.printedChordSymbols ? 'Yes' : 'No'}</dd>
          <dt>Verified by</dt><dd>{song.source.verifiedBy}</dd>
        </dl>
      ) : (
        <dl className="meta-list">
          <dt>Source</dt><dd>{song.kind === 'demo' ? 'Written for the prototype (not from the songbook)' : 'Additional church song'}</dd>
          {arrangement && <><dt>{t('song.provenance')}</dt><dd>{arrangement.provenance}</dd><dt>{t('song.review')}</dt><dd>{arrangement.reviewStatus}</dd></>}
        </dl>
      )}
      {song.source?.notes?.map((n, i) => <Notice key={i} tone="info" icon={<Info aria-hidden />}>{n}</Notice>)}
      <h3 className="eyebrow" style={{ marginTop: 8 }}>Permissions (independent)</h3>
      <dl className="meta-list">
        <dt>Visibility</dt><dd>{p.visibility}</dd>
        <dt>Lyrics</dt><dd>{PERMISSION_LABEL[p.lyrics]}</dd>
        <dt>Arrangements</dt><dd>{PERMISSION_LABEL[p.arrangements]}</dd>
        <dt>Score</dt><dd>{PERMISSION_LABEL[p.score]}</dd>
        <dt>Audio</dt><dd>{PERMISSION_LABEL[p.audio]}</dd>
        <dt>Offline download</dt><dd>{PERMISSION_LABEL[p.offline]}</dd>
      </dl>
    </section>
  );
}

function SongbookEntry({ song }: { song: Song }) {
  const { t } = useApp();
  const range = CATEGORY_RANGES.find((c) => c.id === song.category);
  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="stack">
        <EmptyState title={t('song.notTranscribed')} icon={<FileMusic aria-hidden />}>{t('song.notTranscribedBody')}</EmptyState>
        <section className="card stack-sm">
          <h2 className="h-sm">Catalogue</h2>
          <dl className="meta-list">
            <dt>Section</dt><dd>{range ? `${range.group}${range.subgroup ? ` / ${range.subgroup}` : ''} (${range.from}–${range.to})` : '—'}</dd>
            <dt>Topics</dt><dd>{song.topics.length ? song.topics.join(', ') : '—'}</dd>
            <dt>{t('song.originalKey')}</dt><dd>{song.originalKey.note}</dd>
            <dt>Transcription</dt><dd>{song.transcriptionStatus}</dd>
          </dl>
        </section>
      </div>
      <SourcePanel song={song} />
    </div>
  );
}

function AddToSetlistDialog({ open, onClose, song, arrangement, keyName }: { open: boolean; onClose: () => void; song: Song; arrangement?: Arrangement; keyName?: string }) {
  const { state, update, t, isGuest } = useApp();
  const [done, setDone] = useState<string | null>(null);
  const add = (id: string) => {
    update((s) => ({ personalSetlists: s.personalSetlists.map((p) => p.id === id ? { ...p, updatedAt: new Date().toISOString(), items: [...p.items, { songId: song.id, arrangementId: arrangement?.id, key: keyName }] } : p) }));
    setDone(id);
  };
  return (
    <Dialog open={open} onClose={() => { setDone(null); onClose(); }} title={t('song.addToSetlist')}>
      {isGuest ? (
        <div className="stack"><p>{t('setlists.signInForPersonal')}</p><Link className="btn btn-primary" to="/account">{t('account.signIn')}</Link></div>
      ) : (
        <div className="stack-sm">
          <p className="small muted">{t('setlists.personal')} · {arrangement?.name} · {keyName && formatKey(parseKey(keyName)!, 'unicode')}</p>
          {state.personalSetlists.length === 0 && <p>{t('setlists.emptyPersonal')}</p>}
          {state.personalSetlists.map((p) => (
            <button key={p.id} type="button" className="option-card" aria-pressed={done === p.id} onClick={() => add(p.id)}>
              <span className="grow"><b>{p.title}</b><span className="xsmall muted" style={{ display: 'block' }}>{t('setlists.songs', { n: p.items.length })}</span></span>
              <span className="tick">{done === p.id && '✓'}</span>
            </button>
          ))}
          <Link to="/setlists" className="btn btn-ghost">{t('setlists.newPersonal')}</Link>
          <p className="xsmall muted">{t('setlists.readOnly')}</p>
        </div>
      )}
    </Dialog>
  );
}

