import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Settings2, X, WifiOff, RefreshCw } from 'lucide-react';
import { useApp, type PerfTheme } from '../state/store';
import { OFFICIAL_SETLISTS, getSong, resolveKeyTokens, type SetlistItem } from '../content';
import { buildSheet } from '../content/sheet';
import { formatChord, formatKey, parseKey, type Chord, type Key } from '../music';
import type { InstrumentId } from '../content/types';
import { ChordSheet } from '../components/music/ChordSheet';
import { ChordExplorer } from '../components/music/ChordExplorer';
import { KeyControl } from '../components/music/KeyControl';
import { Dialog, Segmented } from '../components/ui';
import type { MessageKey } from '../i18n';

/**
 * Performance mode — full screen, no app shell. Large chords and lyrics,
 * section navigation, previous/next song, auto-scroll, own appearance.
 * Updates are never applied mid-performance (see OFFLINE_STRATEGY.md).
 */
export function PerformancePage() {
  const { kind, id } = useParams();
  const [params, setParams] = useSearchParams();
  const { state, update, t } = useApp();
  const navigate = useNavigate();

  // Resolve the list of items being performed.
  const { items, title, exitTo } = useMemo(() => {
    if (kind === 'official') {
      const s = OFFICIAL_SETLISTS.find((x) => x.id === id);
      return { items: s?.items ?? [], title: s?.title ?? '', exitTo: `/setlists/official/${id}` };
    }
    if (kind === 'personal') {
      const s = state.personalSetlists.find((x) => x.id === id);
      return { items: (s?.items ?? []) as SetlistItem[], title: s?.title ?? '', exitTo: `/setlists/personal/${id}` };
    }
    const song = getSong(id ?? '');
    const arr = params.get('arr') ?? song?.arrangements[0]?.id;
    return { items: song ? [{ songId: song.id, arrangementId: arr, key: params.get('key') ?? undefined }] : [], title: song?.title ?? '', exitTo: `/songbook/${id}` };
  }, [kind, id, params, state.personalSetlists]);

  const index = Math.min(Math.max(Number(params.get('item') ?? 0), 0), Math.max(items.length - 1, 0));
  const item = items[index];
  const song = item ? getSong(item.songId) : undefined;
  const arrangement = song?.arrangements.find((a) => a.id === item?.arrangementId) ?? song?.arrangements[0];
  const baseKey: Key | undefined = item?.key ? parseKey(item.key)! : arrangement ? parseKey(arrangement.referenceKey)! : undefined;
  const [keyOverride, setKeyOverride] = useState<{ index: number; key: Key } | null>(() => {
    const k = kind !== 'song' && params.get('key') ? parseKey(params.get('key')!) : null;
    return k ? { index, key: k } : null;
  });
  const key = keyOverride && keyOverride.index === index ? keyOverride.key : baseKey;
  // Key in use for any item (a changed key is kept per item while it is the one being adjusted).
  const keyOfItem = (i: number): Key | undefined => {
    if (keyOverride && keyOverride.index === i) return keyOverride.key;
    const it = items[i]; if (!it) return undefined;
    const a = getSong(it.songId)?.arrangements.find((x) => x.id === it.arrangementId);
    return it.key ? parseKey(it.key) ?? undefined : a ? parseKey(a.referenceKey) ?? undefined : undefined;
  };
  const transition = item?.transition ? resolveKeyTokens(item.transition, { key, nextKey: keyOfItem(index + 1) }) : '';
  const transitionAdjusted = !!item?.transition && !!key && !!baseKey && formatKey(key) !== formatKey(baseKey);
  const [controlsOpen, setControlsOpen] = useState(false);
  // Tap a chord to preview ways to play it; starts on the user's selected instrument.
  const [preview, setPreview] = useState<{ chord: Chord; key: Key; instrument: InstrumentId } | null>(null);
  const [view, setView] = useState<'lyrics' | 'chords'>('lyrics');
  const sectionEls = useRef(new Map<string, HTMLElement>());
  const bodyRef = useRef<HTMLDivElement>(null);
  const dl = kind === 'official' ? state.downloads[`setlist:${id}`] : undefined;

  const sheet = useMemo(() => (song && arrangement && key ? buildSheet(song, arrangement, { key, lang: song.lyricLanguages.includes(state.lyricLang) ? state.lyricLang : 'en' }) : null), [song, arrangement, key, state.lyricLang]);

  // Auto-scroll: gentle continuous scroll; stops at the end.
  useEffect(() => {
    if (!state.perf.autoscroll || preview) return; // never scroll under an open chord preview
    let raf = 0; let last = performance.now();
    const step = (now: number) => {
      const dy = ((now - last) / 1000) * state.perf.speed * 8;
      last = now;
      window.scrollBy(0, dy);
      if (window.innerHeight + window.scrollY < document.body.scrollHeight - 2) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [state.perf.autoscroll, state.perf.speed, index, preview]);

  // Keyboard / foot-pedal style shortcuts (page-turner pedals emit arrow or page keys).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, select, textarea, [role="dialog"]')) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { if (index < items.length - 1) go(index + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { if (index > 0) go(index - 1); }
      if (e.key === 'Escape') navigate(exitTo);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const go = (n: number) => {
    const next = new URLSearchParams(params);
    next.set('item', String(n));
    next.delete('key');
    setParams(next, { replace: true });
    window.scrollTo({ top: 0 });
  };
  const setPerf = (patch: Partial<typeof state.perf>) => update((s) => ({ perf: { ...s.perf, ...patch } }));
  const perfThemeAttr = state.perfTheme === 'high-contrast' ? 'dark' : state.perfTheme;

  if (!item || !song) {
    return (
      <div className="perf" data-theme={perfThemeAttr}>
        <div className="perf-body"><p>{t('errors.songMissing')}</p><Link className="btn" to="/setlists">{t('common.back')}</Link></div>
      </div>
    );
  }

  return (
    <div className="perf" data-theme={perfThemeAttr} data-perf={state.perfTheme === 'high-contrast' ? 'high-contrast' : undefined}
      style={{ ['--chord-scale' as string]: state.perf.chordScale, ['--lyric-scale' as string]: state.perf.lyricScale }}>
      <header className="perf-top">
        <Link to={exitTo} className="btn btn-ghost" aria-label={t('performance.exit')}><X aria-hidden /><span className="hide-sm">{t('performance.exit')}</span></Link>
        <div className="grow" style={{ minWidth: 0 }}>
          <h1 className="perf-title">{song.title}</h1>
          <div className="xsmall muted">{title && kind !== 'song' ? `${title} · ` : ''}{t('performance.position', { a: index + 1, b: items.length })}{arrangement ? ` · ${arrangement.name}` : ''}</div>
        </div>
        {state.simulateOffline && <span className="badge badge-warning" title={t('offline.offline')}><WifiOff aria-hidden />{t('offline.offline')}</span>}
        {dl?.state === 'update' && <span className="badge badge-info" title={t('offline.performanceHold')}><RefreshCw aria-hidden /><span className="hide-sm">{t('offline.update')}</span></span>}
        {key && <span className="key-chip key-chip-lg" aria-label={`${t('song.performanceKey')} ${formatKey(key)}`}>{formatKey(key, 'unicode')}</span>}
        <button type="button" className="btn btn-icon" onClick={() => setControlsOpen(true)} aria-label={t('performance.controls')}><Settings2 aria-hidden /></button>
      </header>

      <main className="perf-body" ref={bodyRef} id="main">
        {sheet ? (
          <ChordSheet sheet={sheet} notation={state.notation} view={view} columns onChord={(chord, k) => setPreview({ chord, key: k, instrument: state.current })}
            sectionRefs={(fid, el) => { if (el) sectionEls.current.set(fid, el); else sectionEls.current.delete(fid); }} />
        ) : (
          <div className="card stack-sm" style={{ maxWidth: 640 }}>
            <h2>{song.displayNumber} · {song.title}</h2>
            <p>{t('song.notTranscribedBody')}</p>
            {item.instructions && <p><b>{t('setlists.instructions')}:</b> {item.instructions}</p>}
          </div>
        )}
        {transition && <p className="perf-transition"><b>{t('setlists.transition')}:</b> {transition}{transitionAdjusted && <span className="xsmall muted" style={{ display: 'block', marginTop: 4 }}>{t('performance.transitionAdjusted')}</span>}</p>}
      </main>

      <nav className="perf-bottom" aria-label={t('performance.sections')}>
        <button type="button" className="btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t('performance.prevSong')}><ChevronLeft aria-hidden /><span className="hide-sm">{t('performance.prevSong')}</span></button>
        <div className="perf-sections">
          {sheet?.sections.map((s) => (
            <button key={s.flowId} type="button" className="btn btn-sm" onClick={() => sectionEls.current.get(s.flowId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              {s.label ?? `${t(`section.${s.type}` as MessageKey)}${s.number ? ` ${s.number}` : ''}`}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-primary" onClick={() => go(index + 1)} disabled={index >= items.length - 1} aria-label={t('performance.nextSong')}><span className="hide-sm">{t('performance.nextSong')}</span><ChevronRight aria-hidden /></button>
      </nav>

      <Dialog open={!!preview} onClose={() => setPreview(null)} drawer wide title={preview ? `${formatChord(preview.chord)} · ${t('chord.explorer')}` : ''}>
        {preview && <ChordExplorer compact chord={preview.chord} songKey={preview.key} instrument={preview.instrument} onInstrument={(i) => setPreview({ ...preview, instrument: i })} />}
      </Dialog>

      <Dialog open={controlsOpen} onClose={() => setControlsOpen(false)} title={t('performance.controls')} drawer>
        <div className="stack">
          {key && baseKey && <KeyControl value={key} original={baseKey} onChange={(k) => setKeyOverride({ index, key: k })} resetLabel={kind === 'official' ? t('song.resetOfficial') : t('song.resetKey')} />}
          {kind === 'official' && key && baseKey && formatKey(key) !== formatKey(baseKey) && <p className="small" style={{ color: 'var(--accent-text)' }}>{t('song.practiceKeyWarning', { key: formatKey(key, 'unicode'), official: formatKey(baseKey, 'unicode') })}</p>}
          <Segmented label={t('song.view')} hideLabel={false} value={view} onChange={setView} options={[{ value: 'lyrics', label: t('song.lyricsChords') }, { value: 'chords', label: t('song.chordsOnly') }]} />
          <div className="field">
            <label htmlFor="chord-size">{t('performance.chordSize')} ({Math.round(state.perf.chordScale * 100)}%)</label>
            <input id="chord-size" type="range" min={1} max={2.4} step={0.05} value={state.perf.chordScale} onChange={(e) => setPerf({ chordScale: Number(e.target.value) })} />
          </div>
          <div className="field">
            <label htmlFor="lyric-size">{t('performance.lyricSize')} ({Math.round(state.perf.lyricScale * 100)}%)</label>
            <input id="lyric-size" type="range" min={0.9} max={2.2} step={0.05} value={state.perf.lyricScale} onChange={(e) => setPerf({ lyricScale: Number(e.target.value) })} />
          </div>
          <label className="check"><input type="checkbox" checked={state.perf.autoscroll} onChange={(e) => setPerf({ autoscroll: e.target.checked })} />{t('performance.autoscroll')}</label>
          <div className="field">
            <label htmlFor="scroll-speed">{t('performance.speed')} ({state.perf.speed})</label>
            <input id="scroll-speed" type="range" min={1} max={10} step={1} value={state.perf.speed} onChange={(e) => setPerf({ speed: Number(e.target.value) })} />
          </div>
          <Segmented<PerfTheme> label={t('settings.performanceAppearance')} hideLabel={false} value={state.perfTheme} onChange={(v) => update({ perfTheme: v })}
            options={[{ value: 'dark', label: t('theme.dark') }, { value: 'light', label: t('theme.light') }, { value: 'high-contrast', label: t('performance.contrast') }]} />
          {dl?.state === 'update' && <p className="small muted">{t('offline.performanceHold')}</p>}
          <p className="xsmall muted">{t('performance.wakeLock')} · {t('performance.pedal')}. Arrow and Page keys already move between songs, as most Bluetooth page-turner pedals send them.</p>
        </div>
      </Dialog>
    </div>
  );
}
