import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, ChevronRight, CircleDot, Guitar, Library, ListMusic, Music4, Piano, Timer, Waves, Ear } from 'lucide-react';
import { useApp } from '../state/store';
import {
  type Key, SCALES, allKeys, buildScale, formatChord, formatKey, formatNote, keysEqual, makeTransposition, parseKey, parseNote, pitchClass, toNashville,
  transposeInSong, tryParseChord, MAJOR_DIATONIC_SEVENTHS, MAJOR_DIATONIC_TRIADS, mod,
} from '../music';
import { ChordExplorer } from '../components/music/ChordExplorer';
import { PianoKeyboard, type KeyMarker } from '../components/music/Diagrams';
import { Badge, PageHeader } from '../components/ui';
import { playNotes, playSequence } from '../lib/audio';
import type { MessageKey } from '../i18n';

const ROOTS = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const QUALITIES = ['', 'm', '7', 'maj7', 'm7', 'm7b5', 'dim', 'dim7', 'aug', 'sus2', 'sus4', '7sus4', 'add9', '6', 'm6', '9', 'maj9', 'm9', '11', 'm11', '13', '7b9', '7#9', 'mMaj7'];

export function ToolkitPage() {
  const { t } = useApp();
  const tools: { to?: string; icon: React.ReactNode; title: string; desc: string }[] = [
    { to: '/toolkit/chords', icon: <Piano aria-hidden />, title: t('toolkit.chords'), desc: 'Any chord: notes, formula, piano voicings, guitar shapes and bass positions.' },
    { to: '/toolkit/scales', icon: <Waves aria-hidden />, title: t('toolkit.scales'), desc: 'Major, minor, pentatonic, blues and modes in every key, with diatonic chords.' },
    { to: '/toolkit/transpose', icon: <ArrowLeftRight aria-hidden />, title: t('toolkit.transpose'), desc: 'Transpose a list of chords between keys, with Nashville numbers.' },
    { to: '/academy/practice-studio', icon: <Timer aria-hidden />, title: t('toolkit.metronome'), desc: 'Metronome with accent (in the practice studio).' },
    { to: '/academy/ear-training', icon: <Ear aria-hidden />, title: t('toolkit.ear'), desc: 'Interval recognition.' },
    { to: '/academy/reference', icon: <Library aria-hidden />, title: t('academy.reference'), desc: 'Glossary of musical concepts.' },
    { icon: <CircleDot aria-hidden />, title: t('toolkit.circle'), desc: t('common.comingLater') },
    { icon: <ListMusic aria-hidden />, title: t('toolkit.progression'), desc: t('common.comingLater') },
    { icon: <Guitar aria-hidden />, title: t('toolkit.fretboard'), desc: t('common.comingLater') },
  ];
  return (
    <div className="page">
      <PageHeader title={t('toolkit.title')} subtitle="Reference and practice utilities built on the validated music engine." />
      <div className="grid-3">
        {tools.map((tool) => tool.to ? (
          <Link key={tool.title} to={tool.to} className="card card-link stack-sm"><div className="pillar-icon">{tool.icon}</div><h2 className="h-sm">{tool.title}</h2><p className="small muted">{tool.desc}</p></Link>
        ) : (
          <div key={tool.title} className="card stack-sm card-muted" aria-disabled="true"><div className="pillar-icon">{tool.icon}</div><h2 className="h-sm">{tool.title} <Badge tone="neutral">{t('common.future')}</Badge></h2><p className="small muted">{tool.desc}</p></div>
        ))}
      </div>
    </div>
  );
}

export function ChordDictionaryPage() {
  const { state, update, t } = useApp();
  const [params, setParams] = useSearchParams();
  const initial = tryParseChord(params.get('chord') ?? 'Dm9');
  const [root, setRoot] = useState(initial ? formatNote(initial.root) : 'D');
  const [quality, setQuality] = useState(initial?.suffix ?? 'm9');
  const [text, setText] = useState('');
  const chord = useMemo(() => tryParseChord(`${root}${quality}`), [root, quality]);
  const typed = text ? tryParseChord(text) : null;

  const set = (r: string, q: string) => { setRoot(r); setQuality(q); setParams({ chord: `${r}${q}` }, { replace: true }); };

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/toolkit">{t('nav.toolkit')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('toolkit.chords')}</span></nav>
      <PageHeader title={t('toolkit.chords')} subtitle="Choose a root and type, or type any chord symbol." />
      <div className="card toolkit-controls">
        <div className="field"><label htmlFor="cd-root">{t('toolkit.root')}</label>
          <select id="cd-root" className="select" value={root} onChange={(e) => set(e.target.value, quality)}>{ROOTS.map((r) => <option key={r} value={r}>{formatNote(parseNote(r)!, 'unicode')}</option>)}</select></div>
        <div className="field"><label htmlFor="cd-type">{t('toolkit.type')}</label>
          <select id="cd-type" className="select" value={quality} onChange={(e) => set(root, e.target.value)}>
            {[...new Set([...QUALITIES, quality])].map((q) => <option key={q} value={q}>{q === '' ? 'major' : formatChord({ root: parseNote('C')!, suffix: q }).slice(1)}</option>)}
          </select></div>
        <form className="field" onSubmit={(e) => { e.preventDefault(); if (typed) { set(formatNote(typed.root), typed.suffix); setText(''); } }}>
          <label htmlFor="cd-text">Chord symbol</label>
          <div className="row-tight" style={{ flexWrap: 'nowrap' }}>
            <input id="cd-text" className="input mono" placeholder="e.g. F#m7b5, Bb/D, G13" value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!text && !typed} aria-describedby="cd-text-help" />
            <button type="submit" className="btn" disabled={!typed}>{t('common.open')}</button>
          </div>
          <span id="cd-text-help" className="field-help">{text && !typed ? t('toolkit.invalid', { chord: text }) : '\u00a0'}</span>
        </form>
      </div>
      <div className="card section-gap">
        {chord ? <ChordExplorer key={`${root}${quality}`} chord={chord} instrument={state.current} onInstrument={(i) => update({ current: i })} /> : <p>{t('toolkit.invalid', { chord: `${root}${quality}` })}</p>}
      </div>
    </div>
  );
}

export function ScaleExplorerPage() {
  const { t } = useApp();
  const [tonic, setTonic] = useState('G');
  const [scaleId, setScaleId] = useState('major');
  const note = parseNote(tonic)!;
  const scale = buildScale(note, scaleId);
  const base = 60 + pitchClass(note) - (pitchClass(note) > 6 ? 12 : 0);
  const midis = [...scale.map((s) => base + s.semitones), base + 12];
  const markers: KeyMarker[] = midis.map((m, i) => ({ midi: m, label: i === midis.length - 1 ? '1' : scale[i].degree.replace('b', '♭').replace('#', '♯'), kind: i === 0 || i === midis.length - 1 ? 'root' : 'tone' }));
  const def = SCALES.find((s) => s.id === scaleId)!;
  const diatonic = scaleId === 'major';
  const key: Key = { tonic: note, mode: 'major' };
  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/toolkit">{t('nav.toolkit')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('toolkit.scales')}</span></nav>
      <PageHeader title={t('toolkit.scales')} />
      <div className="card toolkit-controls">
        <div className="field"><label htmlFor="sc-root">{t('toolkit.root')}</label>
          <select id="sc-root" className="select" value={tonic} onChange={(e) => setTonic(e.target.value)}>{ROOTS.map((r) => <option key={r} value={r}>{formatNote(parseNote(r)!, 'unicode')}</option>)}</select></div>
        <div className="field"><label htmlFor="sc-type">Scale</label>
          <select id="sc-type" className="select" value={scaleId} onChange={(e) => setScaleId(e.target.value)}>{SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      </div>
      <div className="card stack section-gap">
        <div className="spread">
          <div className="scale-notes">{scale.map((s) => <span key={s.degree} className="tone"><b>{formatNote(s.note, 'unicode')}</b><small>{s.degree.replace('b', '♭').replace('#', '♯')}</small></span>)}</div>
          <button type="button" className="btn" onClick={() => playSequence(midis)}>{t('common.play')}</button>
        </div>
        <p className="small muted">Pattern: {def.pattern.join(' – ')}</p>
        <div className="diagram-scroll"><PianoKeyboard from={base - mod(base, 12)} to={base - mod(base, 12) + 23} markers={markers} onKeyPress={(m) => playNotes([m])} label={`${tonic} ${def.name} on keyboard`} /></div>
      </div>
      {diatonic && (
        <div className="card stack-sm section-gap">
          <h2 className="h-sm">Diatonic chords in {formatKey(key, 'unicode')}</h2>
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th scope="col">Nashville</th>{scale.map((s, i) => <th key={i} scope="col">{toNashville({ root: s.note, suffix: MAJOR_DIATONIC_TRIADS[i] }, key)}</th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">Triads</th>{scale.map((s, i) => <td key={i}><Link to={`/toolkit/chords?chord=${encodeURIComponent(formatNote(s.note) + MAJOR_DIATONIC_TRIADS[i])}`}>{formatChord({ root: s.note, suffix: MAJOR_DIATONIC_TRIADS[i] })}</Link></td>)}</tr>
              <tr><th scope="row">Sevenths</th>{scale.map((s, i) => <td key={i}><Link to={`/toolkit/chords?chord=${encodeURIComponent(formatNote(s.note) + MAJOR_DIATONIC_SEVENTHS[i])}`}>{formatChord({ root: s.note, suffix: MAJOR_DIATONIC_SEVENTHS[i] })}</Link></td>)}</tr>
            </tbody>
          </table></div>
        </div>
      )}
    </div>
  );
}

export function TransposePage() {
  const { t } = useApp();
  const [input, setInput] = useState('G D/F# Em7 Cadd9');
  const [from, setFrom] = useState('G');
  const [to, setTo] = useState('A');
  const fromKey = parseKey(from)!; const toKey = parseKey(to)!;
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  const tr = makeTransposition(fromKey, toKey);
  const rows = tokens.map((tok) => { const c = tryParseChord(tok); return { tok, c, out: c ? transposeInSong(c, tr) : null }; });
  const keys = [...allKeys('major'), ...allKeys('minor')];
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/toolkit">{t('nav.toolkit')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('toolkit.transpose')}</span></nav>
      <PageHeader title={t('toolkit.transpose')} subtitle="Chord quality never changes — only roots and bass notes move, spelled for the target key." />
      <div className="card stack">
        <div className="field"><label htmlFor="tp-in">{t('toolkit.input')}</label>
          <input id="tp-in" className="input mono" value={input} onChange={(e) => setInput(e.target.value)} aria-describedby="tp-help" /><span id="tp-help" className="field-help">{t('toolkit.inputHelp')}</span></div>
        <div className="toolkit-controls" style={{ padding: 0 }}>
          <div className="field"><label htmlFor="tp-from">{t('toolkit.from')}</label><select id="tp-from" className="select" value={from} onChange={(e) => setFrom(e.target.value)}>{keys.map((k) => <option key={formatKey(k)} value={formatKey(k)}>{formatKey(k, 'unicode', true)}</option>)}</select></div>
          <div className="field"><label htmlFor="tp-to">{t('toolkit.to')}</label><select id="tp-to" className="select" value={to} onChange={(e) => setTo(e.target.value)}>{keys.filter((k) => k.mode === fromKey.mode).map((k) => <option key={formatKey(k)} value={formatKey(k)}>{formatKey(k, 'unicode', true)}{keysEqual(k, fromKey) ? ' •' : ''}</option>)}</select></div>
        </div>
      </div>
      <div className="table-wrap section-gap"><table className="data-table" aria-live="polite">
        <caption>{formatKey(fromKey, 'unicode', true)} → {formatKey(toKey, 'unicode', true)}</caption>
        <thead><tr><th scope="col">{formatKey(fromKey, 'unicode')}</th><th scope="col">{formatKey(toKey, 'unicode')}</th><th scope="col">Nashville</th></tr></thead>
        <tbody>{rows.map((r, i) => (
          <tr key={i}>{r.c && r.out ? <>
            <td className="chord-name">{formatChord(r.c)}</td>
            <td className="chord-name"><Link to={`/toolkit/chords?chord=${encodeURIComponent(formatChord(r.out, 'standard', 'ascii'))}`}>{formatChord(r.out)}</Link></td>
            <td className="nns">{toNashville(r.c, fromKey)}</td>
          </> : <td colSpan={3} className="feedback-no">{t('toolkit.invalid', { chord: r.tok })}</td>}</tr>
        ))}</tbody>
      </table></div>
      <p className="xsmall muted section-gap"><Music4 aria-hidden width={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('notation.nashville' as MessageKey)} are shown relative to the original key and are identical in the new key.</p>
    </div>
  );
}
