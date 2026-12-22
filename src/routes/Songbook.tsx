import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Star, FlaskConical, FileText, CheckCircle2, X, Download, GraduationCap } from 'lucide-react';
import { useApp, useSimulatedDownload } from '../state/store';
import { ALL_SONGS, CATEGORY_RANGES, type Song } from '../content';
import { formatKey, parseKey } from '../music';
import type { MessageKey } from '../i18n';
import { ActionMenu, Dialog, EmptyState, PageHeader, Segmented } from '../components/ui';

type SourceFilter = 'all' | 'songbook' | 'demo' | 'additional';
type Layout = 'list' | 'table' | 'grouped';

export function canShowLyrics(song: Song): boolean {
  return ['owned', 'granted', 'public-domain'].includes(song.permissions.lyrics);
}

export function categoryLabel(song: Song): string {
  if (song.kind === 'demo') return 'Prototype demonstration';
  if (song.kind === 'additional') return 'Additional church song';
  const r = CATEGORY_RANGES.find((c) => c.id === song.category);
  return r ? `${r.group}${r.subgroup ? ` · ${r.subgroup}` : ''}` : '';
}

export function matchesQuery(song: Song, q: string): boolean {
  const query = q.trim().toLowerCase();
  if (!query) return true;
  if (/^\d+$/.test(query)) return song.number === Number(query) || song.displayNumber.toLowerCase() === query;
  const hay = [song.title, ...song.altTitles, song.displayNumber, canShowLyrics(song) ? song.firstLine ?? '' : ''].join(' ').toLowerCase().replace(/[’']/g, "'");
  return query.replace(/[’']/g, "'").split(/\s+/).every((w) => hay.includes(w));
}

export function SongbookPage() {
  const { state, update, t } = useApp();
  const download = useSimulatedDownload();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [source, setSource] = useState<SourceFilter>('all');
  const [group, setGroup] = useState('all');
  const [topic, setTopic] = useState('all');
  const [key, setKey] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [style, setStyle] = useState('all');
  const [instrumentRes, setInstrumentRes] = useState('all');
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [layout, setLayout] = useState<Layout>(() => { const l = params.get('layout'); return l === 'table' || l === 'grouped' ? l : 'list'; });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const topics = useMemo(() => [...new Set(ALL_SONGS.flatMap((s) => s.topics))].sort(), []);
  const keys = useMemo(() => [...new Set(ALL_SONGS.map((s) => s.originalKey.value).filter(Boolean) as string[])], []);
  const styles = useMemo(() => [...new Set(ALL_SONGS.flatMap((s) => s.arrangements.map((a) => a.style)))], []);
  const groups = [...new Set(CATEGORY_RANGES.map((c) => c.group))];

  const results = ALL_SONGS.filter((s) => matchesQuery(s, q))
    .filter((s) => source === 'all' || s.kind === source)
    .filter((s) => group === 'all' || CATEGORY_RANGES.find((c) => c.id === s.category)?.group === group)
    .filter((s) => topic === 'all' || s.topics.includes(topic))
    .filter((s) => key === 'all' || s.originalKey.value === key)
    .filter((s) => difficulty === 'all' || s.arrangements.some((a) => a.difficulty === difficulty))
    .filter((s) => style === 'all' || s.arrangements.some((a) => a.style === style))
    .filter((s) => instrumentRes === 'all' || s.arrangements.some((a) => a.instruments.includes(instrumentRes as 'piano')))
    .filter((s) => !offlineOnly || state.downloads[`song:${s.id}`]?.state === 'available')
    .sort((a, b) => (a.kind === 'demo' ? -1 : 0) - (b.kind === 'demo' ? -1 : 0) || (a.number ?? 0) - (b.number ?? 0));

  const activeFilters = [source !== 'all', group !== 'all', topic !== 'all', key !== 'all', difficulty !== 'all', style !== 'all', instrumentRes !== 'all', offlineOnly].filter(Boolean).length;
  const clearAll = () => { setSource('all'); setGroup('all'); setTopic('all'); setKey('all'); setDifficulty('all'); setStyle('all'); setInstrumentRes('all'); setOfflineOnly(false); };
  const toggleFav = (id: string) => update((s) => ({ favourites: s.favourites.includes(id) ? s.favourites.filter((x) => x !== id) : [...s.favourites, id] }));

  const select = (id: string, label: string, value: string, set: (v: string) => void, options: [string, string][]) => (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => set(e.target.value)}>
        <option value="all">{t('common.all')}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  const filters = (p: string) => (
    <div className="filters-grid">
      {select(`${p}-source`, t('songbook.source'), source, (v) => setSource(v as SourceFilter), [['songbook', t('songbook.source')], ['demo', t('songbook.demo')], ['additional', t('songbook.additional')]])}
      {select(`${p}-group`, t('songbook.category'), group, setGroup, groups.map((g) => [g, g]))}
      {select(`${p}-topic`, t('songbook.topic'), topic, setTopic, topics.map((x) => [x, x]))}
      {select(`${p}-key`, t('songbook.key'), key, setKey, keys.map((k) => [k, formatKey(parseKey(k)!, 'unicode')]))}
      {select(`${p}-diff`, t('songbook.difficulty'), difficulty, setDifficulty, (['beginner', 'intermediate', 'advanced'] as const).map((d) => [d, t(`difficulty.${d}` as MessageKey)]))}
      {select(`${p}-style`, t('songbook.style'), style, setStyle, styles.map((x) => [x, x]))}
      {select(`${p}-inst`, t('songbook.instrument'), instrumentRes, setInstrumentRes, (['piano', 'guitar', 'bass'] as const).map((i) => [i, t(`instruments.${i}Short` as MessageKey)]))}
      <label className="check" style={{ alignSelf: 'end' }}><input type="checkbox" checked={offlineOnly} onChange={(e) => setOfflineOnly(e.target.checked)} />{t('songbook.offline')}</label>
    </div>
  );

  const row = (s: Song) => {
    const fav = state.favourites.includes(s.id);
    const dlState = state.downloads[`song:${s.id}`]?.state;
    const offline = dlState === 'available';
    const offlineAllowed = s.permissions.offline === 'granted' || s.permissions.offline === 'owned';
    return (
      <div className="song-row-wrap" key={s.id}>
        <Link to={`/songbook/${s.id}`} className="song-row">
          <span className="song-num">{s.displayNumber}</span>
          <span style={{ minWidth: 0 }}>
            <span className="song-title" style={{ display: 'block' }}>{s.title}{fav && <Star aria-label={t('common.favourite')} role="img" width={13} height={13} fill="currentColor" style={{ color: 'var(--accent-text)', marginLeft: 6, verticalAlign: '-1px', display: 'inline-block' }} />}</span>
            <span className="song-meta">
              <span>{categoryLabel(s)}</span>
              {s.arrangements.length > 0
                ? <span>· {s.arrangements.length === 1 ? t('songbook.arrangementOne') : t('songbook.arrangements', { n: s.arrangements.length })}</span>
                : <span className="row-tight" style={{ gap: 3 }}>· <FileText aria-hidden width={12} />{t('songbook.metadataOnly')}</span>}
              {s.kind === 'demo' && <span className="row-tight" style={{ gap: 3 }}>· <FlaskConical aria-hidden width={12} />{t('common.demo')}</span>}
              {offline && <span className="row-tight" style={{ gap: 3, color: 'var(--success)' }}>· <CheckCircle2 aria-hidden width={12} />{t('offline.available')}</span>}
            </span>
          </span>
          <span className="key-chip" aria-label={s.originalKey.value ? `${t('song.originalKey')} ${s.originalKey.value}` : `${t('song.originalKey')}: —`}>{s.originalKey.value ? formatKey(parseKey(s.originalKey.value)!, 'unicode') : '—'}</span>
        </Link>
        <ActionMenu label={t('songbook.moreActions', { title: s.title })} items={[
          { key: 'fav', icon: <Star aria-hidden fill={fav ? 'currentColor' : 'none'} />, label: fav ? t('common.unfavourite') : t('common.favourite'), onSelect: () => toggleFav(s.id) },
          offlineAllowed
            ? { key: 'dl', icon: <Download aria-hidden />, label: dlState === 'available' ? t('offline.available') : dlState === 'downloading' ? t('offline.downloading') : t('common.download'), disabled: dlState === 'available' || dlState === 'downloading', onSelect: () => download(`song:${s.id}`) }
            : { key: 'dl', icon: <Download aria-hidden />, label: t('offline.restricted'), disabled: true, hint: t('offline.restrictedWhy') },
          { key: 'learn', icon: <GraduationCap aria-hidden />, label: t('songbook.learn'), to: s.relatedLessons[0] ? `/academy/lesson/${s.relatedLessons[0]}` : '/academy' },
        ]} />
      </div>
    );
  };

  return (
    <div className="page">
      <PageHeader title={t('songbook.title')} subtitle={t('songbook.subtitle')} />
      <div className="songbook-toolbar">
        <div className="input-icon grow" style={{ minWidth: 220 }}>
          <Search aria-hidden />
          <label htmlFor="song-search" className="visually-hidden">{t('common.search')}</label>
          <input id="song-search" className="input" type="search" placeholder={t('songbook.searchPlaceholder')} value={q}
            onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} />
        </div>
        <button type="button" className="btn filters-toggle" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
          <SlidersHorizontal aria-hidden />{t('common.filters')}{activeFilters > 0 && <span className="badge badge-official">{activeFilters}</span>}
        </button>
        <Segmented label="Layout" value={layout} onChange={setLayout} options={[{ value: 'list', label: t('songbook.layoutList') }, { value: 'table', label: t('songbook.layoutTable') }, { value: 'grouped', label: t('songbook.layoutGrouped') }]} />
      </div>
      <div className="filters-inline" role="group" aria-label={t('common.filters')}>{filters('fi')}</div>

      <div className="spread" style={{ margin: 'var(--space-4) 0 var(--space-2)' }}>
        <p className="small muted" aria-live="polite">{t('songbook.results', { n: results.length })}</p>
        {activeFilters > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}><X aria-hidden />{t('common.clear')}</button>}
      </div>

      {results.length === 0 && <EmptyState title={t('songbook.noResults')}>{t('songbook.noResultsHelp')}</EmptyState>}

      {results.length > 0 && layout === 'list' && <div className="song-list">{results.map(row)}</div>}

      {results.length > 0 && layout === 'grouped' && (
        <div className="stack-lg">
          {['Demonstration', ...groups, 'Additional'].map((g) => {
            const items = results.filter((s) => (s.kind === 'demo' ? 'Demonstration' : s.kind === 'additional' ? 'Additional' : CATEGORY_RANGES.find((c) => c.id === s.category)?.group) === g);
            if (!items.length) return null;
            return <section key={g}><h2 className="eyebrow" style={{ marginBottom: 8 }}>{g}</h2><div className="song-list">{items.map(row)}</div></section>;
          })}
        </div>
      )}

      {results.length > 0 && layout === 'table' && (
        <div className="table-wrap card" style={{ padding: 0 }}>
          <table className="data-table">
            <thead><tr><th scope="col">{t('songbook.number')}</th><th scope="col">{t('songbook.titleCol')}</th><th scope="col">{t('songbook.category')}</th><th scope="col">{t('songbook.key')}</th><th scope="col">{t('song.arrangements')}</th><th scope="col">PDF p.</th></tr></thead>
            <tbody>
              {results.map((s) => (
                <tr key={s.id}>
                  <td className="mono"><b>{s.displayNumber}</b></td>
                  <td><Link to={`/songbook/${s.id}`}>{s.title}</Link></td>
                  <td className="muted">{categoryLabel(s)}</td>
                  <td>{s.originalKey.value ? formatKey(parseKey(s.originalKey.value)!, 'unicode') : <span className="muted">unverified</span>}</td>
                  <td>{s.arrangements.length || '—'}</td>
                  <td className="mono muted">{s.source?.pdfPage ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={filtersOpen} onClose={() => setFiltersOpen(false)} title={t('common.filters')}>
        <div className="stack">
          {filters('fd')}
          <div className="spread"><button type="button" className="btn btn-ghost" onClick={clearAll}>{t('common.clear')}</button><button type="button" className="btn btn-primary" onClick={() => setFiltersOpen(false)}>{t('songbook.results', { n: results.length })}</button></div>
        </div>
      </Dialog>
    </div>
  );
}
