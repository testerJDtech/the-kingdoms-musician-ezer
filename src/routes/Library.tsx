import { Link } from 'react-router-dom';
import { BookmarkCheck, ChevronRight, Download, HardDrive, ListMusic, RefreshCw, Star, Trash2 } from 'lucide-react';
import { useApp, useSimulatedDownload } from '../state/store';
import { LESSONS, OFFICIAL_SETLISTS, STUDIES, getSong } from '../content';
import { formatKey, parseKey } from '../music';
import { Badge, EmptyState, Notice, OfflineBadge, PageHeader, ProgressBar, type OfflineState } from '../components/ui';
import type { DownloadState } from '../state/store';

const toBadge = (s: DownloadState): OfflineState => (s === 'failed' ? 'sync-failed' : s);

function resolveDownload(id: string): { title: string; href: string; kind: string; latest: number; sizeKb: number } | null {
  const [kind, ref] = id.split(':');
  if (kind === 'setlist') { const s = OFFICIAL_SETLISTS.find((x) => x.id === ref); return s ? { title: `${s.title} (${s.date})`, href: `/setlists/official/${s.id}`, kind: 'Official setlist', latest: s.version, sizeKb: 640 } : null; }
  if (kind === 'song') { const s = getSong(ref); return s ? { title: s.title, href: `/songbook/${s.id}`, kind: 'Song', latest: 1, sizeKb: 120 } : null; }
  if (kind === 'lesson') { const l = LESSONS.find((x) => x.id === ref); return l ? { title: l.title, href: `/academy/lesson/${l.id}`, kind: 'Lesson', latest: 1, sizeKb: 210 } : null; }
  return null;
}

export function LibraryPage() {
  const { state, t, isGuest } = useApp();
  const favs = state.favourites.map(getSong).filter((s) => !!s);
  const recent = state.recent.map(getSong).filter((s) => !!s).slice(0, 6);
  const prefs = Object.entries(state.songPrefs);
  return (
    <div className="page">
      <PageHeader title={t('library.title')} subtitle={t('library.subtitle')} actions={<Link className="btn" to="/library/downloads"><HardDrive aria-hidden />{t('library.downloads')}</Link>} />
      {isGuest && <Notice tone="caution" title={t('roles.guest')} >{t('library.guest')} <Link to="/account">{t('account.create')}</Link></Notice>}
      <div className="grid-2 section-gap">
        <section className="card stack-sm">
          <h2 className="h-sm row-tight"><Star aria-hidden width={16} />{t('library.favourites')}</h2>
          {favs.length ? <ul className="list">{favs.map((s) => <li key={s.id} className="lib-row"><Link to={`/songbook/${s.id}`}>{s.title}</Link><span className="xsmall muted">{s.displayNumber}</span></li>)}</ul> : <p className="small muted">{t('home.noFavourites')}</p>}
        </section>
        <section className="card stack-sm">
          <h2 className="h-sm row-tight"><ListMusic aria-hidden width={16} />{t('library.setlists')}</h2>
          {isGuest ? <p className="small muted">{t('setlists.signInForPersonal')}</p> : state.personalSetlists.length ? (
            <ul className="list">{state.personalSetlists.map((p) => <li key={p.id} className="lib-row"><Link to={`/setlists/personal/${p.id}`}>{p.title}</Link><span className="xsmall muted">{t('setlists.songs', { n: p.items.length })}</span></li>)}</ul>
          ) : <p className="small muted">{t('setlists.emptyPersonal')}</p>}
        </section>
        <section className="card stack-sm">
          <h2 className="h-sm">{t('library.progress')}</h2>
          {LESSONS.map((l) => {
            const p = state.lessonProgress[l.id];
            return <div key={l.id} className="stack-sm" style={{ gap: 4 }}><Link to={`/academy/lesson/${l.id}`} className="small">{l.title}</Link><ProgressBar value={p === 'complete' ? 100 : p === 'in-progress' ? 50 : 0} label={p === 'complete' ? t('academy.completed') : p === 'in-progress' ? 'In progress' : 'Not started'} /></div>;
          })}
          {state.quizScores['theory-basics'] && <p className="small">Theory basics quiz: {state.quizScores['theory-basics'].score}/{state.quizScores['theory-basics'].total}</p>}
        </section>
        <section className="card stack-sm">
          <h2 className="h-sm row-tight"><BookmarkCheck aria-hidden width={16} />{t('library.bookmarks')}</h2>
          {state.bookmarks.length ? <ul className="list">{state.bookmarks.map((b) => { const s = STUDIES.find((x) => `study:${x.id}` === b); return s ? <li key={b} className="lib-row"><Link to={`/foundations/${s.id}`}>{s.references.join('; ')}</Link></li> : null; })}</ul> : <p className="small muted">{t('library.empty')}</p>}
        </section>
        <section className="card stack-sm">
          <h2 className="h-sm">{t('library.recent')}</h2>
          {recent.length ? <ul className="list">{recent.map((s) => <li key={s.id} className="lib-row"><Link to={`/songbook/${s.id}`}>{s.title}</Link></li>)}</ul> : <p className="small muted">{t('home.noRecent')}</p>}
        </section>
        <section className="card stack-sm">
          <h2 className="h-sm">{t('library.songPrefs')}</h2>
          {prefs.length ? <ul className="list">{prefs.map(([id, p]) => { const s = getSong(id); return s ? <li key={id} className="lib-row"><Link to={`/songbook/${id}`}>{s.title}</Link><span className="xsmall muted">{s.arrangements.find((a) => a.id === p.arrangementId)?.name}{p.key ? ` · ${formatKey(parseKey(p.key)!, 'unicode')}` : ''}{p.capo ? ` · capo ${p.capo}` : ''}</span></li> : null; })}</ul> : <p className="small muted">{t('library.empty')}</p>}
        </section>
      </div>
    </div>
  );
}

export function DownloadsPage() {
  const { state, update, t } = useApp();
  const download = useSimulatedDownload();
  const entries = Object.entries(state.downloads).map(([id, d]) => ({ id, d, info: resolveDownload(id) })).filter((e) => e.info);
  const used = entries.filter((e) => e.d.state !== 'downloading').reduce((n, e) => n + (e.info?.sizeKb ?? 0), 0);
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/library">{t('nav.library')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('library.downloads')}</span></nav>
      <PageHeader title={t('library.downloads')} subtitle="Content saved on this device for rehearsal and performance without a connection." />
      <Notice tone="demo" title={t('common.simulated')}>Downloads are simulated in Phase 1: nothing is cached for real and there is no service worker. See docs/OFFLINE_STRATEGY.md.</Notice>
      <div className="card stack section-gap">
        <div className="spread">
          <label className="check"><input type="checkbox" checked={state.simulateOffline} onChange={(e) => update({ simulateOffline: e.target.checked })} />{t('offline.simulateOffline')}</label>
          <OfflineBadge state={state.simulateOffline ? 'offline' : 'online'} />
        </div>
        <ProgressBar value={(used / 4096) * 100} label={`${t('offline.storage')}: ${(used / 1024).toFixed(1)} MB of 4 MB prototype quota`} />
        {state.syncPending > 0 && <OfflineBadge state="sync-pending" />}
      </div>
      {entries.length === 0 ? <EmptyState title={t('library.empty')} icon={<Download aria-hidden />} /> : (
        <ul className="list card section-gap" style={{ padding: 0 }}>
          {entries.map(({ id, d, info }) => (
            <li key={id} className="download-row">
              <div className="grow stack-sm" style={{ gap: 2 }}>
                <Link to={info!.href}>{info!.title}</Link>
                <span className="xsmall muted">{info!.kind} · v{d.version}{d.state === 'update' ? ` → v${info!.latest}` : ''} · {info!.sizeKb} KB</span>
              </div>
              <OfflineBadge state={toBadge(d.state)} />
              {(d.state === 'update' || d.state === 'failed') && <button type="button" className="btn btn-sm" onClick={() => download(id)} disabled={state.simulateOffline} title={state.simulateOffline ? t('offline.offline') : undefined}><RefreshCw aria-hidden />{d.state === 'failed' ? t('common.retry') : t('offline.update')}</button>}
              <button type="button" className="btn btn-sm btn-ghost btn-icon" aria-label={`${t('common.remove')}: ${info!.title}`}
                onClick={() => update((s) => { const n = { ...s.downloads }; delete n[id]; return { downloads: n }; })}><Trash2 aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
      <section className="card stack-sm section-gap">
        <h2 className="h-sm">All offline states (reference)</h2>
        <div className="row-tight">{(['online', 'offline', 'available', 'not-downloaded', 'downloading', 'update', 'sync-pending', 'sync-failed', 'restricted'] as OfflineState[]).map((s) => <OfflineBadge key={s} state={s} />)}</div>
        <p className="xsmall muted">{t('offline.restrictedWhy')} Restricted songbook entries show <Badge tone="danger">{t('offline.restricted')}</Badge> instead of a download button.</p>
      </section>
      {entries.length > 0 && <button type="button" className="btn btn-danger section-gap" onClick={() => update({ downloads: {} })}><Trash2 aria-hidden />{t('offline.removeAll')}</button>}
    </div>
  );
}
