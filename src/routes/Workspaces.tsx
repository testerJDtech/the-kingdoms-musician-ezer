import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, History, Lock, Send, ShieldCheck, Users } from 'lucide-react';
import { useApp, type RoleId } from '../state/store';
import { DEMO_SONGS, OFFICIAL_SETLISTS, SONGBOOK_SONGS, STUDIES, getSong } from '../content';
import { buildSheet, parseChordLine, parseLyricLine } from '../content/sheet';
import { formatChord, parseKey, toNashville, tryParseChord } from '../music';
import { Badge, EmptyState, Notice, PageHeader, SimulatedBadge, StatusBadge, Tabs, TabPanel } from '../components/ui';
import { ChordSheet } from '../components/music/ChordSheet';
import type { MessageKey } from '../i18n';

/**
 * Restricted workspaces — representative mockups. Access is gated by the
 * prototype role switcher only; production authorisation is server-side.
 */
function Gate({ role, children }: { role: RoleId; children: ReactNode }) {
  const { hasRole, t } = useApp();
  if (!hasRole(role)) {
    return (
      <div className="page">
        <EmptyState title={t('workspace.restricted')} icon={<Lock aria-hidden />} action={<Link className="btn" to="/settings">{t('roles.switcher')}</Link>}>
          {t('workspace.notPermitted')} ({t(`roles.${role}` as MessageKey)})
        </EmptyState>
      </div>
    );
  }
  return <>{children}</>;
}

function WsHeader({ role, title, subtitle }: { role: RoleId; title: string; subtitle: string }) {
  const { t } = useApp();
  return (
    <>
      <PageHeader eyebrow={<span className="row-tight"><ShieldCheck aria-hidden width={14} />{t('workspace.restricted')} · {t(`roles.${role}` as MessageKey)}</span>} title={title} subtitle={subtitle} actions={<SimulatedBadge />} />
      <Notice tone="demo">{t('workspace.simulatedWorkflow')}</Notice>
    </>
  );
}

/* ================= Worship leader ================= */

export function LeaderWorkspace() {
  const { t } = useApp();
  const [selected, setSelected] = useState(OFFICIAL_SETLISTS[1].id);
  const s = OFFICIAL_SETLISTS.find((x) => x.id === selected)!;
  const [status, setStatus] = useState<Record<string, string>>({});
  const current = status[s.id] ?? s.status;
  const flow = ['draft', 'in-review', 'published', 'archived'];
  return (
    <Gate role="leader">
      <div className="page">
        <WsHeader role="leader" title="Worship leader workspace" subtitle="Create, review and publish official setlists." />
        <div className="ws-grid section-gap">
          <aside className="card stack-sm" aria-label="Official setlists">
            <h2 className="eyebrow">{t('setlists.official')}</h2>
            {OFFICIAL_SETLISTS.map((x) => (
              <button key={x.id} type="button" className="option-card" aria-pressed={x.id === selected} onClick={() => setSelected(x.id)}>
                <span className="grow"><b>{x.title}</b><span className="xsmall muted" style={{ display: 'block' }}>{x.date} · v{x.version}</span></span>
                <StatusBadge status={status[x.id] ?? x.status} />
              </button>
            ))}
            <button type="button" className="btn btn-ghost" disabled>+ New official setlist (mockup)</button>
          </aside>
          <section className="card stack">
            <div className="spread"><h2 className="h-sm">{s.title} · {s.date}</h2><StatusBadge status={current} /></div>
            <ol className="workflow" aria-label="Publishing workflow">
              {flow.map((f) => <li key={f} data-state={f === current ? 'current' : flow.indexOf(f) < flow.indexOf(current) ? 'done' : 'todo'}>{t(`status.${f}` as MessageKey)}</li>)}
            </ol>
            <div className="table-wrap"><table className="data-table">
              <thead><tr><th scope="col">#</th><th scope="col">Song</th><th scope="col">Arrangement</th><th scope="col">Official key</th></tr></thead>
              <tbody>{s.items.map((it, i) => { const song = getSong(it.songId); return (
                <tr key={i}><td>{i + 1}</td><td>{song?.title}</td><td>{song?.arrangements.find((a) => a.id === it.arrangementId)?.name ?? '—'}</td>
                  <td><select className="select select-sm" defaultValue={it.key ?? ''} aria-label={`Official key for ${song?.title}`}>{['', 'C', 'D', 'Eb', 'E', 'F', 'G', 'A', 'Bb', 'Em'].map((k) => <option key={k} value={k}>{k || '—'}</option>)}</select></td></tr>
              ); })}</tbody>
            </table></div>
            <div className="field"><label htmlFor="ld-notes">Rehearsal notes</label><textarea id="ld-notes" className="textarea" defaultValue={s.rehearsal?.notes ?? ''} /></div>
            <div className="field"><label htmlFor="ld-change">Change summary (shown to musicians)</label><input id="ld-change" className="input" placeholder="e.g. Morning Light moved from G to A" /></div>
            <div className="row-tight">
              {current === 'draft' && <button type="button" className="btn" onClick={() => setStatus({ ...status, [s.id]: 'in-review' })}><Send aria-hidden />Submit for review</button>}
              {current === 'in-review' && <button type="button" className="btn btn-primary" onClick={() => setStatus({ ...status, [s.id]: 'published' })}><CheckCircle2 aria-hidden />{t('common.publish')} v{s.version + (s.status === 'published' ? 1 : 0)}</button>}
              {current === 'published' && <button type="button" className="btn" onClick={() => setStatus({ ...status, [s.id]: 'archived' })}>Archive</button>}
              {current !== s.status && <button type="button" className="btn btn-ghost" onClick={() => setStatus({ ...status, [s.id]: s.status })}>{t('common.reset')}</button>}
            </div>
            <p className="xsmall muted">Publishing creates a new immutable version, notifies musicians and marks downloaded copies as “update available”. Musicians’ personal keys and notes are never overwritten.</p>
            <h3 className="h-sm row-tight"><History aria-hidden width={16} />Version history</h3>
            <ul className="list">{s.history.map((h) => <li key={h.version} style={{ padding: '6px 0' }} className="small"><b>v{h.version}</b> {h.summary}</li>)}</ul>
          </section>
        </div>
      </div>
    </Gate>
  );
}

/* ================= Musical editor ================= */

export function EditorWorkspace() {
  const { state } = useApp();
  const [tab, setTab] = useState<'dashboard' | 'metadata' | 'chart' | 'review'>('dashboard');
  const queue = [
    ...DEMO_SONGS.flatMap((s) => s.arrangements.filter((a) => a.reviewStatus !== 'published').map((a) => ({ song: s.title, item: a.name, status: a.reviewStatus }))),
    { song: 'Song 1 (songbook)', item: 'Transcription: metadata only', status: 'draft' },
  ];
  return (
    <Gate role="editor">
      <div className="page">
        <WsHeader role="editor" title="Musical editor workspace" subtitle="Transcribe, arrange, verify and review musical content." />
        <Tabs label="Editor sections" value={tab} onChange={setTab} tabs={[
          { value: 'dashboard', label: 'Dashboard' }, { value: 'metadata', label: 'Song metadata' }, { value: 'chart', label: 'Chord & lyric editor' }, { value: 'review', label: 'Review' },
        ]} />
        {tab === 'dashboard' && <TabPanel value="dashboard">
          <div className="grid-3">
            <div className="card stat"><b>{SONGBOOK_SONGS.length}</b><span>Songbook entries catalogued (sample)</span></div>
            <div className="card stat"><b>0</b><span>Songbook charts transcribed</span></div>
            <div className="card stat"><b>{queue.length}</b><span>Items awaiting review</span></div>
          </div>
          <div className="card section-gap"><h2 className="h-sm">Review queue</h2>
            <div className="table-wrap"><table className="data-table"><thead><tr><th scope="col">Song</th><th scope="col">Item</th><th scope="col">Status</th></tr></thead>
              <tbody>{queue.map((q, i) => <tr key={i}><td>{q.song}</td><td>{q.item}</td><td><StatusBadge status={q.status} /></td></tr>)}</tbody></table></div>
          </div>
        </TabPanel>}
        {tab === 'metadata' && <TabPanel value="metadata"><MetadataEditor /></TabPanel>}
        {tab === 'chart' && <TabPanel value="chart"><ChartEditor notation={state.notation} /></TabPanel>}
        {tab === 'review' && <TabPanel value="review">
          <div className="card stack">
            <h2 className="h-sm">Review: Morning Light — Reflective Piano (v0.3, in review)</h2>
            <ul className="checklist">
              {['Chords verified against reference recording or score', 'Every chord attached to a lyric anchor (automated check passes)', 'Guitar shapes validated by the engine', 'Key and modulations confirmed', 'Provenance and attribution recorded', 'Permissions for lyrics/arrangement confirmed'].map((c, i) => (
                <li key={c}><label className="check"><input type="checkbox" defaultChecked={i < 3} />{c}</label></li>
              ))}
            </ul>
            <div className="field"><label htmlFor="rv-c">Reviewer comment</label><textarea id="rv-c" className="textarea" /></div>
            <div className="row-tight"><button type="button" className="btn btn-primary">Approve</button><button type="button" className="btn">Request changes</button></div>
          </div>
        </TabPanel>}
      </div>
    </Gate>
  );
}

function MetadataEditor() {
  const song = SONGBOOK_SONGS[0];
  return (
    <form className="card stack" onSubmit={(e) => e.preventDefault()}>
      <h2 className="h-sm">{song.displayNumber} · {song.title}</h2>
      <div className="grid-2">
        <div className="field"><label htmlFor="md-title">Title</label><input id="md-title" className="input" defaultValue={song.title} /></div>
        <div className="field"><label htmlFor="md-num">Original number</label><input id="md-num" className="input" defaultValue={song.number} inputMode="numeric" /></div>
        <div className="field"><label htmlFor="md-key">Original key (verified)</label>
          <select id="md-key" className="select" defaultValue=""><option value="">Not yet verified</option>{['C', 'D', 'Eb', 'F', 'G', 'A', 'Bb', 'Dm', 'Em'].map((k) => <option key={k}>{k}</option>)}</select>
          <span className="field-help">{song.originalKey.note}</span></div>
        <div className="field"><label htmlFor="md-page">Source PDF page</label><input id="md-page" className="input" defaultValue={song.source?.pdfPage} /></div>
      </div>
      <fieldset className="stack-sm"><legend className="field-label">Permissions (independent per content type — never default to granted)</legend>
        <div className="grid-3">{(['lyrics', 'arrangements', 'score', 'audio', 'offline'] as const).map((p) => (
          <div className="field" key={p}><label htmlFor={`pm-${p}`}>{p}</label><select id={`pm-${p}`} className="select" defaultValue={song.permissions[p]}>{['unknown', 'pending', 'restricted', 'granted', 'public-domain', 'owned'].map((v) => <option key={v}>{v}</option>)}</select></div>
        ))}</div>
      </fieldset>
      <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>Save draft (simulated)</button>
    </form>
  );
}

function ChartEditor({ notation }: { notation: ReturnType<typeof useApp>['state']['notation'] }) {
  const song = DEMO_SONGS[0];
  const [lyric, setLyric] = useState('[1]Morning [3]light is [1]rising');
  const [chords, setChords] = useState('1:C 3:G/B 5:Am7');
  const preview = useMemo(() => {
    try {
      const segs = parseLyricLine(lyric);
      const evs = parseChordLine(chords);
      const maxBeat = Math.max(4, ...segs.map((s) => s.beat), ...evs.map((e) => e.beat));
      const beats = Math.ceil(maxBeat / 4) * 4;
      const fake = { ...song, sections: [{ id: 'x', type: 'verse' as const, lines: [{ beats, lyrics: { en: lyric } }] }] };
      const arr = { ...song.arrangements[0], flow: [{ id: 'f', section: 'x' }], chords: { 'x.0': chords } };
      return { sheet: buildSheet(fake, arr, { key: parseKey('G')!, lang: 'en' }), error: '' };
    } catch (e) { return { sheet: null, error: (e as Error).message }; }
  }, [lyric, chords, song]);
  const invalid = chords.trim().split(/\s+/).filter((tok) => tok.includes(':') && !tryParseChord(tok.split(':')[1]));
  const offAnchor = preview.sheet?.sections[0].lines[0].segments.filter((sg) => sg.offAnchor) ?? [];
  return (
    <div className="card stack">
      <p className="small">Chords are stored as structured events (beat → chord) attached to beat anchors in the lyric — never positioned with spaces. Each language has its own anchors.</p>
      <div className="field"><label htmlFor="ce-lyric">Lyric line with beat anchors</label><input id="ce-lyric" className="input mono" value={lyric} onChange={(e) => setLyric(e.target.value)} /></div>
      <div className="field"><label htmlFor="ce-chords">Chord events (beat:chord)</label><input id="ce-chords" className="input mono" value={chords} onChange={(e) => setChords(e.target.value)} aria-invalid={invalid.length > 0} /></div>
      <div aria-live="polite" className="stack-sm">
        {preview.error && <p className="feedback-no">{preview.error}</p>}
        {invalid.length > 0 && <p className="feedback-no">Unrecognised chord: {invalid.join(', ')}</p>}
        {offAnchor.length > 0 && <p className="feedback-no">Warning: {offAnchor.length} chord(s) fall between anchors and attach to the preceding syllable.</p>}
      </div>
      {preview.sheet && <div className="card-flat"><div className="eyebrow">Preview · key of G</div><ChordSheet sheet={preview.sheet} notation={notation} view="lyrics" /></div>}
      {preview.sheet && <p className="xsmall muted">Detected: {preview.sheet.sections[0].lines[0].segments.flatMap((s) => s.chords).map((c) => `${formatChord(c.chord)} (${toNashville(c.chord, parseKey('G')!)})`).join(', ')}</p>}
    </div>
  );
}

/* ================= Spiritual author ================= */

export function AuthorWorkspace() {
  const { t } = useApp();
  const [studyId, setStudyId] = useState(STUDIES[0].id);
  const study = STUDIES.find((s) => s.id === studyId)!;
  return (
    <Gate role="author">
      <div className="page">
        <WsHeader role="author" title="Spiritual author workspace" subtitle="Write, revise and submit scripture studies." />
        <Notice tone="info">This editor is where the spiritual author writes. The app never drafts or suggests spiritual content.</Notice>
        <div className="ws-grid section-gap">
          <aside className="card stack-sm" aria-label="Studies">
            <h2 className="eyebrow">{t('foundations.studies')}</h2>
            {STUDIES.map((s) => <button key={s.id} type="button" className="option-card" aria-pressed={s.id === studyId} onClick={() => setStudyId(s.id)}><span className="grow">{s.references.join('; ')}</span><StatusBadge status={s.status} /></button>)}
          </aside>
          <form className="card stack" onSubmit={(e) => e.preventDefault()}>
            <h2 className="h-sm">{study.references.join('; ')}</h2>
            <div className="grid-2">
              <div className="field"><label htmlFor="au-refs">Scripture references</label><input id="au-refs" className="input" defaultValue={study.references.join('; ')} /></div>
              <div className="field"><label htmlFor="au-tr">Translation studied</label><select id="au-tr" className="select" defaultValue="NIV"><option>NIV</option><option>ESV</option><option>NKJV</option><option>KJV</option></select></div>
            </div>
            {(['context', 'historical', 'principle', 'conviction', 'application', 'reflection'] as const).map((f) => (
              <div className="field" key={f}><label htmlFor={`au-${f}`}>{t(`foundations.${f}` as MessageKey)}</label><textarea id={`au-${f}`} className="textarea" placeholder={t('foundations.awaiting')} /></div>
            ))}
            <div className="row-tight"><button type="submit" className="btn">Save draft</button><button type="submit" className="btn btn-primary"><Send aria-hidden />Submit for review</button></div>
            <p className="xsmall muted">Translation preview: Spanish versions are prepared by an approved translator and reviewed by the author before publication (see INTERNATIONALISATION.md).</p>
          </form>
        </div>
      </div>
    </Gate>
  );
}

/* ================= Administration ================= */

const MATRIX: [string, ...string[]][] = [
  ['Browse published content', '✓', '✓', '✓', '✓', '✓', '✓'],
  ['Save favourites, personal setlists, progress', 'device only', '✓', '✓', '✓', '✓', '✓'],
  ['View draft official setlists', '—', '—', '✓', '—', '—', '✓'],
  ['Create / publish official setlists', '—', '—', '✓', '—', '—', '✓'],
  ['Edit songs, arrangements, chords', '—', '—', '—', '✓', '—', '✓'],
  ['Write / submit studies', '—', '—', '—', '—', '✓', '✓'],
  ['Manage roles and permissions', '—', '—', '—', '—', '—', '✓'],
];

export function AdminWorkspace() {
  const { t } = useApp();
  const [tab, setTab] = useState<'roles' | 'matrix' | 'content' | 'i18n'>('roles');
  const users = [
    { name: 'Demo musician (you)', roles: ['musician'] }, { name: 'A. Mensah (demo)', roles: ['musician', 'leader'] },
    { name: 'K. Osei (demo)', roles: ['musician', 'editor'] }, { name: 'Spiritual author (TBC)', roles: ['author'] },
  ];
  return (
    <Gate role="admin">
      <div className="page">
        <WsHeader role="admin" title="Administration" subtitle="Users, roles, content permissions and translations." />
        <Tabs label="Administration sections" value={tab} onChange={setTab} tabs={[
          { value: 'roles', label: <><Users aria-hidden />Users & roles</> }, { value: 'matrix', label: 'Permission matrix' },
          { value: 'content', label: 'Content permissions' }, { value: 'i18n', label: 'Translations' },
        ]} />
        {tab === 'roles' && <TabPanel value="roles"><div className="table-wrap"><table className="data-table">
          <thead><tr><th scope="col">User</th>{(['musician', 'leader', 'editor', 'author', 'admin'] as const).map((r) => <th key={r} scope="col">{t(`roles.${r}`)}</th>)}</tr></thead>
          <tbody>{users.map((u) => <tr key={u.name}><th scope="row">{u.name}</th>{(['musician', 'leader', 'editor', 'author', 'admin']).map((r) => <td key={r}><input type="checkbox" defaultChecked={u.roles.includes(r)} aria-label={`${u.name}: ${r}`} /></td>)}</tr>)}</tbody>
        </table></div></TabPanel>}
        {tab === 'matrix' && <TabPanel value="matrix"><div className="table-wrap"><table className="data-table">
          <thead><tr><th scope="col">Capability</th>{['Guest', 'Musician', 'Leader', 'Editor', 'Author', 'Admin'].map((r) => <th key={r} scope="col">{r}</th>)}</tr></thead>
          <tbody>{MATRIX.map(([cap, ...cells]) => <tr key={cap}><th scope="row">{cap}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table></div><p className="xsmall muted">Full matrix: docs/ROLES_AND_PERMISSIONS.md</p></TabPanel>}
        {tab === 'content' && <TabPanel value="content"><div className="table-wrap"><table className="data-table">
          <thead><tr><th scope="col">Song</th><th scope="col">Lyrics</th><th scope="col">Arrangements</th><th scope="col">Score</th><th scope="col">Audio</th><th scope="col">Offline</th></tr></thead>
          <tbody>{[...DEMO_SONGS.slice(0, 2), ...SONGBOOK_SONGS.slice(0, 4)].map((s) => <tr key={s.id}><th scope="row">{s.displayNumber} {s.title}</th>{(['lyrics', 'arrangements', 'score', 'audio', 'offline'] as const).map((p) => <td key={p}><Badge tone={s.permissions[p] === 'owned' || s.permissions[p] === 'granted' ? 'success' : s.permissions[p] === 'restricted' ? 'danger' : 'warning'}>{s.permissions[p]}</Badge></td>)}</tr>)}</tbody>
        </table></div></TabPanel>}
        {tab === 'i18n' && <TabPanel value="i18n"><div className="table-wrap"><table className="data-table">
          <thead><tr><th scope="col">Content</th><th scope="col">English</th><th scope="col">Español (provisional)</th></tr></thead>
          <tbody>
            <tr><th scope="row">Interface strings</th><td><StatusBadge status="published" /></td><td><StatusBadge status="draft" /> partial</td></tr>
            <tr><th scope="row">Morning Light lyrics</th><td><StatusBadge status="published" /></td><td><StatusBadge status="draft" /> verse 1 & chorus</td></tr>
            <tr><th scope="row">Lessons</th><td><StatusBadge status="in-review" /></td><td>—</td></tr>
            <tr><th scope="row">Studies</th><td><StatusBadge status="outline" /></td><td>—</td></tr>
          </tbody>
        </table></div></TabPanel>}
        <p className="xsmall muted section-gap row-tight"><ClipboardList aria-hidden width={14} /> Audit log, bulk import and approval queues are deferred.</p>
      </div>
    </Gate>
  );
}
