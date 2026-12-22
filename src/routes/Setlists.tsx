import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, CalendarDays, Download, History, Lock, MonitorPlay, Plus, Trash2, UserRound, ChevronRight, RefreshCw, Pencil } from 'lucide-react';
import { useApp, useSimulatedDownload } from '../state/store';
import { OFFICIAL_SETLISTS, getSong, resolveKeyTokens, type OfficialSetlist, type PersonalSetlist, type SetlistItem } from '../content';
import { formatDate, formatDateTime, type MessageKey } from '../i18n';
import { formatKey, parseKey } from '../music';
import { Badge, Dialog, EmptyState, Notice, OfflineBadge, PageHeader, StatusBadge, Tabs, TabPanel } from '../components/ui';
import { NotFoundPage } from './Misc';

function keyLabel(k?: string) { return k ? formatKey(parseKey(k)!, 'unicode') : '—'; }

export function SetlistsPage() {
  const { state, update, t, isGuest, hasRole } = useApp();
  const [tab, setTab] = useState<'official' | 'personal'>('official');
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const visible = OFFICIAL_SETLISTS.filter((s) => s.status === 'published' || s.status === 'archived' || hasRole('leader'));
  const upcoming = visible.filter((s) => s.status !== 'archived');
  const archived = visible.filter((s) => s.status === 'archived');

  const create = () => {
    const id = `p-${Date.now()}`;
    update((s) => ({ personalSetlists: [...s.personalSetlists, { id, kind: 'personal', title: name.trim() || 'Untitled setlist', items: [], updatedAt: new Date().toISOString() }] }));
    setNewOpen(false); setName('');
    navigate(`/setlists/personal/${id}`);
  };

  const card = (s: OfficialSetlist) => {
    const seen = state.seenSetlistVersions[s.id];
    return (
      <Link key={s.id} to={`/setlists/official/${s.id}`} className="card card-link setlist-card">
        <div className="spread">
          <div className="row-tight"><Badge tone="official">{t('setlists.officialBadge')}</Badge><StatusBadge status={s.status} /></div>
          {seen && seen < s.version && <Badge tone="warning" icon={<RefreshCw aria-hidden />}>{t('setlists.changed', { n: s.version })}</Badge>}
        </div>
        <h3 style={{ marginTop: 10 }}>{s.title}</h3>
        <div className="row-tight small muted"><CalendarDays aria-hidden width={14} />{formatDate(state.uiLocale, s.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}<span>·</span><UserRound aria-hidden width={14} />{s.leader}</div>
        <p className="small" style={{ marginTop: 8 }}>{s.items.map((i) => getSong(i.songId)?.title).join(' · ')}</p>
      </Link>
    );
  };

  return (
    <div className="page">
      <PageHeader title={t('setlists.title')} subtitle={t('setlists.subtitle')} />
      <Tabs label={t('setlists.title')} value={tab} onChange={setTab} tabs={[{ value: 'official', label: t('setlists.official') }, { value: 'personal', label: t('setlists.personal') }]} />
      {tab === 'official' && (
        <TabPanel value="official">
          <div className="stack-lg">
            <section className="stack-sm"><h2 className="eyebrow">{t('setlists.upcoming')}</h2><div className="grid-2">{upcoming.map(card)}</div></section>
            {hasRole('leader') && <Notice tone="info">Draft setlists are visible because your simulated role includes Worship leader. <Link to="/workspace/leader">Open the worship leader workspace</Link>.</Notice>}
            <section className="stack-sm"><h2 className="eyebrow">{t('setlists.archived')}</h2><div className="grid-2">{archived.map(card)}</div></section>
          </div>
        </TabPanel>
      )}
      {tab === 'personal' && (
        <TabPanel value="personal">
          {isGuest ? (
            <EmptyState title={t('setlists.signInForPersonal')} icon={<Lock aria-hidden />} action={<Link className="btn btn-primary" to="/account">{t('account.signIn')}</Link>}>{t('account.benefits')}</EmptyState>
          ) : (
            <div className="stack">
              <div><button type="button" className="btn btn-primary" onClick={() => setNewOpen(true)}><Plus aria-hidden />{t('setlists.newPersonal')}</button></div>
              {state.personalSetlists.length === 0
                ? <EmptyState title={t('setlists.emptyPersonal')}>{t('setlists.emptyPersonalHelp')}</EmptyState>
                : <div className="grid-2">{state.personalSetlists.map((p) => (
                  <Link key={p.id} to={`/setlists/personal/${p.id}`} className="card card-link setlist-card">
                    <Badge tone="personal">{t('setlists.personalBadge')}</Badge>
                    <h3 style={{ marginTop: 10 }}>{p.title}</h3>
                    <p className="small muted">{t('setlists.songs', { n: p.items.length })} · {t('common.updated', { date: formatDateTime(state.uiLocale, p.updatedAt) })}</p>
                  </Link>
                ))}</div>}
            </div>
          )}
        </TabPanel>
      )}
      <Dialog open={newOpen} onClose={() => setNewOpen(false)} title={t('setlists.newPersonal')}>
        <form className="stack" onSubmit={(e) => { e.preventDefault(); create(); }}>
          <div className="field"><label htmlFor="sl-name">{t('setlists.namePlaceholder')}</label><input id="sl-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <button type="submit" className="btn btn-primary">{t('common.create')}</button>
        </form>
      </Dialog>
    </div>
  );
}

function ItemRow({ item, index, href, children, official, nextKey }: { item: SetlistItem; index: number; href: string; children?: React.ReactNode; official?: boolean; nextKey?: string }) {
  const { t } = useApp();
  const song = getSong(item.songId);
  const arr = song?.arrangements.find((a) => a.id === item.arrangementId);
  return (
    <li className="setlist-item">
      <span className="setlist-index" aria-hidden="true">{index + 1}</span>
      <div className="grow stack-sm" style={{ minWidth: 0 }}>
        <Link to={href} className="setlist-song-title">{song?.title ?? item.songId}</Link>
        <div className="row-tight small muted">
          {arr ? <span>{arr.name} · {t(`difficulty.${arr.difficulty}` as MessageKey)}</span> : <span>{t('songbook.metadataOnly')}</span>}
          {item.tempo && <span>· {item.tempo} BPM</span>}
        </div>
        {item.instructions && <p className="small"><b>{t('setlists.instructions')}:</b> {item.instructions}</p>}
        {item.transition && <p className="small"><b>{t('setlists.transition')}:</b> {resolveKeyTokens(item.transition, { key: item.key ? parseKey(item.key) ?? undefined : undefined, nextKey: nextKey ? parseKey(nextKey) ?? undefined : undefined })}</p>}
        {children}
      </div>
      <span className="key-chip key-chip-lg" aria-label={`${official ? t('song.officialKey') : t('song.performanceKey')} ${item.key ?? 'not set'}`}>{keyLabel(item.key)}</span>
    </li>
  );
}

export function OfficialSetlistPage() {
  const { id } = useParams();
  const { state, update, t } = useApp();
  const download = useSimulatedDownload();
  const setlist = OFFICIAL_SETLISTS.find((s) => s.id === id);
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const seenBefore = setlist ? state.seenSetlistVersions[setlist.id] : undefined;
  const [showChanged] = useState(() => Boolean(seenBefore && setlist && seenBefore < setlist.version));

  useEffect(() => {
    if (setlist) update((s) => ({ seenSetlistVersions: { ...s.seenSetlistVersions, [setlist.id]: setlist.version } }));
  }, [setlist, update]);

  if (!setlist) return <NotFoundPage />;
  const dl = state.downloads[`setlist:${setlist.id}`];

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/setlists">{t('nav.setlists')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{setlist.title}</span></nav>
      <PageHeader
        eyebrow={<span className="row-tight"><Badge tone="official">{t('setlists.officialBadge')}</Badge><StatusBadge status={setlist.status} /><span>{t('common.version', { n: setlist.version })}</span></span>}
        title={`${setlist.title} — ${formatDate(state.uiLocale, setlist.date, { weekday: 'long', day: 'numeric', month: 'long' })}`}
        subtitle={`${setlist.event} · ${t('setlists.leader')}: ${setlist.leader}`}
        actions={<>
          <button type="button" className="btn" onClick={() => download(`setlist:${setlist.id}`)} disabled={dl?.state === 'downloading'}><Download aria-hidden />{dl?.state === 'update' ? t('offline.update') : t('setlists.downloadAll')}</button>
          <Link className="btn btn-primary" to={`/perform/official/${setlist.id}`}><MonitorPlay aria-hidden />{t('setlists.start')}</Link>
        </>}
      >
        <div className="row-tight">
          {dl ? <OfflineBadge state={dl.state === 'available' ? 'available' : dl.state === 'downloading' ? 'downloading' : dl.state === 'update' ? 'update' : 'sync-failed'} /> : <OfflineBadge state="not-downloaded" />}
          <span className="xsmall muted">{t('common.updated', { date: formatDateTime(state.uiLocale, setlist.updatedAt) })}</span>
        </div>
      </PageHeader>

      {dl?.state === 'update' && <Notice tone="caution" title={t('offline.update')}>{t('offline.olderVersion', { a: dl.version, b: setlist.version })} {t('offline.performanceHold')}</Notice>}
      {showChanged && <Notice tone="caution" title={t('setlists.whatChanged')}>{setlist.history.filter((h) => h.version > (seenBefore ?? 0)).map((h) => <span key={h.version} style={{ display: 'block' }}>v{h.version}: {h.summary}</span>)}</Notice>}
      <p className="small muted" style={{ margin: 'var(--space-4) 0' }}><Lock aria-hidden width={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('setlists.readOnly')}</p>
      <p>{setlist.description}</p>
      {setlist.rehearsal && <Notice tone="info" title={`${t('setlists.rehearsal')} · ${formatDateTime(state.uiLocale, setlist.rehearsal.date)}`}>{setlist.rehearsal.notes}</Notice>}

      <ol className="setlist-items" style={{ marginTop: 'var(--space-6)' }}>
        {setlist.items.map((item, i) => {
          const noteKey = `${setlist.id}:${i}`;
          return (
            <ItemRow key={i} item={item} index={i} official nextKey={setlist.items[i + 1]?.key} href={`/songbook/${item.songId}?setlist=${setlist.id}&item=${i}`}>
              {state.setlistNotes[noteKey] && <p className="small personal-note"><b>{t('setlists.myNotes')}:</b> {state.setlistNotes[noteKey]}</p>}
              <div><button type="button" className="btn btn-sm btn-ghost" onClick={() => setNotesFor(noteKey)}><Pencil aria-hidden />{t('setlists.myNotes')}</button></div>
            </ItemRow>
          );
        })}
      </ol>

      <section className="card stack-sm section-gap">
        <h2 className="h-sm row-tight"><History aria-hidden width={16} />Version history</h2>
        <ul className="list">{setlist.history.map((h) => <li key={h.version} style={{ padding: '8px 0' }}><b>v{h.version}</b> · <span className="small muted">{formatDateTime(state.uiLocale, h.date)}</span><br /><span className="small">{h.summary}</span></li>)}</ul>
      </section>

      <Dialog open={notesFor !== null} onClose={() => setNotesFor(null)} title={t('setlists.myNotes')}>
        {notesFor && (
          <div className="stack">
            <label htmlFor="pnote" className="visually-hidden">{t('setlists.myNotes')}</label>
            <textarea id="pnote" className="textarea" placeholder={t('setlists.notesPlaceholder')} value={state.setlistNotes[notesFor] ?? ''} onChange={(e) => update((s) => ({ setlistNotes: { ...s.setlistNotes, [notesFor]: e.target.value } }))} />
            <p className="xsmall muted">Personal notes never modify the official setlist.</p>
            <button type="button" className="btn btn-primary" onClick={() => setNotesFor(null)}>{t('common.done')}</button>
          </div>
        )}
      </Dialog>
    </div>
  );
}

export function PersonalSetlistPage() {
  const { id } = useParams();
  const { state, update, t } = useApp();
  const navigate = useNavigate();
  const setlist = state.personalSetlists.find((p) => p.id === id);
  const [addOpen, setAddOpen] = useState(false);
  if (!setlist) return <NotFoundPage />;

  const sid = setlist.id;
  const mutate = (fn: (items: PersonalSetlist['items']) => PersonalSetlist['items']) =>
    update((s) => ({ personalSetlists: s.personalSetlists.map((p) => (p.id === sid ? { ...p, items: fn(p.items), updatedAt: new Date().toISOString() } : p)) }));
  const move = (i: number, d: -1 | 1) => mutate((items) => { const n = [...items]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); return n; });
  const remove = (i: number) => mutate((items) => items.filter((_, j) => j !== i));
  const rename = (title: string) => update((s) => ({ personalSetlists: s.personalSetlists.map((p) => (p.id === setlist.id ? { ...p, title } : p)) }));
  const del = () => { update((s) => ({ personalSetlists: s.personalSetlists.filter((p) => p.id !== setlist.id) })); navigate('/setlists'); };
  const demoSongs = [...new Set(['demo-morning-light', 'demo-quiet-hour', 'demo-hands-to-serve', 'demo-through-the-valley'])].map(getSong);

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/setlists">{t('nav.setlists')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{setlist.title}</span></nav>
      <header className="page-header">
        <div className="eyebrow"><Badge tone="personal">{t('setlists.personalBadge')}</Badge></div>
        <h1 className="visually-hidden">{setlist.title}</h1>
        <div className="field">
          <label htmlFor="pl-title" className="visually-hidden">{t('setlists.rename')}</label>
          <input id="pl-title" className="input title-input" value={setlist.title} onChange={(e) => rename(e.target.value)} />
        </div>
        <div className="row-tight">
          <button type="button" className="btn" onClick={() => setAddOpen(true)}><Plus aria-hidden />{t('setlists.addSong')}</button>
          {setlist.items.length > 0 && <Link className="btn btn-primary" to={`/perform/personal/${setlist.id}`}><MonitorPlay aria-hidden />{t('setlists.start')}</Link>}
          <button type="button" className="btn btn-danger" onClick={del}><Trash2 aria-hidden />{t('setlists.delete')}</button>
        </div>
      </header>
      <Notice tone="info">Personal setlists use approved arrangements and your own keys. They never change shared songs or official setlists.</Notice>
      {setlist.items.length === 0 ? <EmptyState title={t('library.empty')} /> : (
        <ol className="setlist-items" style={{ marginTop: 'var(--space-5)' }}>
          {setlist.items.map((item, i) => {
            const song = getSong(item.songId);
            return (
              <ItemRow key={`${item.songId}-${i}`} item={item} index={i} href={`/songbook/${item.songId}`}>
                {'note' in item && item.note && <p className="small personal-note">{item.note}</p>}
                <div className="row-tight" role="group" aria-label={`${song?.title} actions`}>
                  <button type="button" className="btn btn-sm btn-icon" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${t('common.moveUp')}: ${song?.title}`}><ArrowUp aria-hidden /></button>
                  <button type="button" className="btn btn-sm btn-icon" onClick={() => move(i, 1)} disabled={i === setlist.items.length - 1} aria-label={`${t('common.moveDown')}: ${song?.title}`}><ArrowDown aria-hidden /></button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => remove(i)} aria-label={`${t('common.remove')}: ${song?.title}`}><Trash2 aria-hidden />{t('common.remove')}</button>
                </div>
              </ItemRow>
            );
          })}
        </ol>
      )}
      <Dialog open={addOpen} onClose={() => setAddOpen(false)} title={t('setlists.addSong')}>
        <div className="stack-sm">
          {demoSongs.map((s) => s && (
            <button key={s.id} type="button" className="option-card" onClick={() => { mutate((items) => [...items, { songId: s.id, arrangementId: s.arrangements[0].id, key: s.arrangements[0].referenceKey }]); setAddOpen(false); }}>
              <span className="song-num">{s.displayNumber}</span><span className="grow"><b>{s.title}</b><span className="xsmall muted" style={{ display: 'block' }}>{s.arrangements[0].name} · {keyLabel(s.arrangements[0].referenceKey)}</span></span>
            </button>
          ))}
          <p className="xsmall muted">Prototype: only demonstration songs with charts can be added here. Use “Add to setlist” on any song page to choose arrangement and key.</p>
        </div>
      </Dialog>
    </div>
  );
}
