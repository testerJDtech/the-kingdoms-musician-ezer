import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Bell, ChevronRight, FileMusic, Home, LogOut, RefreshCw, ShieldAlert, UserRound } from 'lucide-react';
import { useApp, type NotationPref, type PerfTheme, type RoleId, type ThemePref } from '../state/store';
import { BIBLE_TRANSLATIONS, OFFICIAL_SETLISTS, SOURCE_PUBLICATION, getSong } from '../content';
import type { ExperienceLevel, InstrumentId, LangCode } from '../content/types';
import { LOCALES, formatDateTime, missingTranslations, type MessageKey, type UiLocale } from '../i18n';
import { Badge, DemoBadge, EmptyState, Notice, PageHeader, Segmented } from '../components/ui';

const INSTRUMENTS: InstrumentId[] = ['piano', 'guitar', 'bass'];
const LEVELS: ExperienceLevel[] = ['complete-beginner', 'beginner', 'intermediate', 'advanced'];
const ROLES: RoleId[] = ['leader', 'editor', 'author', 'admin'];

export function NotFoundPage() {
  const { t } = useApp();
  return (
    <div className="page">
      <h1 className="visually-hidden">{t('errors.notFound')}</h1>
      <EmptyState title={t('errors.notFound')} action={<Link className="btn btn-primary" to="/"><Home aria-hidden />{t('nav.home')}</Link>}>{t('errors.notFoundBody')}</EmptyState>
    </div>
  );
}

/* ================= Settings ================= */

export function SettingsPage() {
  const { state, update, t, reset, isGuest } = useApp();
  const [confirm, setConfirm] = useState(false);
  const toggleInstrument = (i: InstrumentId) => update((s) => {
    const has = s.instruments.includes(i);
    if (has && s.instruments.length === 1) return {};
    const instruments = has ? s.instruments.filter((x) => x !== i) : [...s.instruments, i];
    const primary = instruments.includes(s.primary) ? s.primary : instruments[0];
    return { instruments, primary, current: instruments.includes(s.current) ? s.current : primary, levels: { ...s.levels, [i]: s.levels[i] ?? 'beginner' } };
  });
  return (
    <div className="page page-narrow">
      <PageHeader title={t('settings.title')} />
      <div className="stack-lg">
        <section className="card stack" aria-labelledby="set-appearance">
          <h2 id="set-appearance" className="h-sm">{t('settings.appearance')}</h2>
          <Segmented<ThemePref> label={t('settings.appearance')} value={state.theme} onChange={(v) => update({ theme: v })}
            options={[{ value: 'dark', label: t('theme.dark') }, { value: 'light', label: t('theme.light') }, { value: 'system', label: t('theme.system') }]} />
          <Segmented<PerfTheme> label={t('settings.performanceAppearance')} hideLabel={false} value={state.perfTheme} onChange={(v) => update({ perfTheme: v })}
            options={[{ value: 'dark', label: t('theme.dark') }, { value: 'light', label: t('theme.light') }, { value: 'high-contrast', label: t('performance.contrast') }]} />
          <Segmented<NotationPref> label={t('onboarding.notation')} hideLabel={false} value={state.notation} onChange={(v) => update({ notation: v })}
            options={(['standard', 'jazz', 'nashville', 'both'] as NotationPref[]).map((n) => ({ value: n, label: t(`notation.${n}` as MessageKey) }))} />
          <Segmented<'basic' | 'advanced'> label={t('onboarding.voicing')} hideLabel={false} value={state.voicing} onChange={(v) => update({ voicing: v })}
            options={[{ value: 'basic', label: t('voicing.basic') }, { value: 'advanced', label: t('voicing.advanced') }]} />
        </section>

        <section className="card stack" aria-labelledby="set-lang">
          <h2 id="set-lang" className="h-sm">{t('common.language')}</h2>
          <div className="field"><label htmlFor="ui-lang">{t('settings.interfaceLanguage')}</label>
            <select id="ui-lang" className="select" value={state.uiLocale} onChange={(e) => update({ uiLocale: e.target.value as UiLocale })}>
              {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.nativeName} — {l.name}</option>)}
            </select>
            {state.uiLocale === 'es' && <span className="field-help">{t('settings.provisional')}</span>}
            {state.uiLocale === 'pseudo' && <span className="field-help">{t('settings.pseudo')}</span>}
          </div>
          <div className="field"><label htmlFor="lyr-lang">{t('settings.lyricLanguage')}</label>
            <select id="lyr-lang" className="select" value={state.lyricLang} onChange={(e) => update({ lyricLang: e.target.value as LangCode })}><option value="en">English</option><option value="es">Español (provisional)</option></select></div>
          <div className="field"><label htmlFor="cnt-lang">{t('settings.contentLanguage')}</label>
            <select id="cnt-lang" className="select" value={state.contentLang} onChange={(e) => update({ contentLang: e.target.value as LangCode })}><option value="en">English</option><option value="es">Español (provisional)</option></select></div>
          <div className="grid-2">
            <div className="field"><label htmlFor="scr-lang">{t('onboarding.scriptureLanguage')}</label>
              <select id="scr-lang" className="select" value={state.scriptureLang} onChange={(e) => { const lang = e.target.value; update({ scriptureLang: lang, translation: BIBLE_TRANSLATIONS.find((b) => b.languageCode === lang)!.id }); }}><option value="en">English</option><option value="es">Español</option></select></div>
            <div className="field"><label htmlFor="bible-tr">{t('onboarding.translation')}</label>
              <select id="bible-tr" className="select" value={state.translation} onChange={(e) => update({ translation: e.target.value })}>
                {BIBLE_TRANSLATIONS.filter((b) => b.languageCode === state.scriptureLang).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select></div>
          </div>
          <p className="xsmall muted">{t('onboarding.bibleNotice')}</p>
          {state.uiLocale !== 'en' && <details><summary className="small">Untranslated interface keys ({missingTranslations().length} so far)</summary><p className="xsmall mono">{missingTranslations().join(', ') || '—'}</p></details>}
        </section>

        <section className="card stack" aria-labelledby="set-inst">
          <h2 id="set-inst" className="h-sm">{t('settings.instruments')}</h2>
          {INSTRUMENTS.map((i) => {
            const on = state.instruments.includes(i);
            return (
              <div key={i} className="instrument-setting">
                <label className="check grow"><input type="checkbox" checked={on} onChange={() => toggleInstrument(i)} disabled={on && state.instruments.length === 1} />{t(`instruments.${i}` as MessageKey)}</label>
                {on && <>
                  <label htmlFor={`set-lvl-${i}`} className="visually-hidden">{t(`instruments.${i}` as MessageKey)} — experience</label>
                  <select id={`set-lvl-${i}`} className="select" value={state.levels[i] ?? 'beginner'} onChange={(e) => update((s) => ({ levels: { ...s.levels, [i]: e.target.value as ExperienceLevel } }))}>
                    {LEVELS.map((l) => <option key={l} value={l}>{t(`levels.${l}` as MessageKey)}</option>)}
                  </select>
                  {state.primary === i ? <Badge tone="official">{t('onboarding.primary')}</Badge>
                    : <button type="button" className="btn btn-sm btn-ghost" onClick={() => update({ primary: i })}>{t('onboarding.makePrimary')}</button>}
                </>}
              </div>
            );
          })}
        </section>

        <section className="card stack" aria-labelledby="set-notif">
          <h2 id="set-notif" className="h-sm">{t('settings.notifications')}</h2>
          {isGuest && <p className="small muted">{t('account.benefits')}</p>}
          {(['setlists', 'arrangements', 'content', 'downloads'] as const).map((k) => (
            <label key={k} className="check"><input type="checkbox" checked={state.notifications[k]} disabled={isGuest} onChange={(e) => update((s) => ({ notifications: { ...s.notifications, [k]: e.target.checked } }))} />
              {t(`settings.notif${k[0].toUpperCase()}${k.slice(1)}` as MessageKey)}</label>
          ))}
          <p className="xsmall muted">In-app only in Phase 1. Push notifications are deferred.</p>
        </section>

        <section className="card stack" aria-labelledby="set-roles">
          <h2 id="set-roles" className="h-sm row-tight"><ShieldAlert aria-hidden width={18} />{t('roles.switcher')}</h2>
          <Notice tone="caution">{t('roles.switcherNote')}</Notice>
          {isGuest ? <p className="small">Sign in (simulated) to try restricted roles. <Link to="/account">{t('account.signIn')}</Link></p> : (
            <div className="stack-sm">
              <span className="small">{t('roles.musician')} — always on for signed-in users</span>
              {ROLES.map((r) => (
                <label key={r} className="check"><input type="checkbox" checked={state.roles.includes(r)} onChange={(e) => update((s) => ({ roles: e.target.checked ? [...s.roles, r] : s.roles.filter((x) => x !== r) }))} />{t(`roles.${r}` as MessageKey)}</label>
              ))}
            </div>
          )}
        </section>

        <section className="card stack" aria-labelledby="set-reset">
          <h2 id="set-reset" className="h-sm">{t('settings.resetPrototype')}</h2>
          <p className="small muted">{t('settings.resetHelp')}</p>
          <div className="row-tight">
            {!confirm ? <button type="button" className="btn btn-danger" onClick={() => setConfirm(true)}>{t('settings.resetPrototype')}</button> : <>
              <button type="button" className="btn btn-danger" onClick={() => { reset(); setConfirm(false); }}>{t('common.yes')}, {t('common.reset').toLowerCase()}</button>
              <button type="button" className="btn" onClick={() => setConfirm(false)}>{t('common.cancel')}</button>
            </>}
            <Link className="btn btn-ghost" to="/welcome?replay=1">Replay onboarding</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ================= Account (simulated) ================= */

export function AccountPage() {
  const { state, update, t } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'create'>('create');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  if (state.account) {
    return (
      <div className="page page-narrow">
        <PageHeader title={t('account.title')} />
        <div className="card stack">
          <div className="row-tight"><div className="avatar" aria-hidden="true"><UserRound /></div><div><b>{state.account.name}</b><div className="small muted">{state.account.email}</div></div></div>
          <p className="small">{t('account.signedInAs', { name: state.account.name })}</p>
          <p className="small">Roles: {[t('roles.musician'), ...state.roles.map((r) => t(`roles.${r}` as MessageKey))].join(', ')}</p>
          <div className="row-tight"><Link className="btn" to="/settings">{t('nav.settings')}</Link><button type="button" className="btn btn-danger" onClick={() => { update({ account: null, roles: [] }); navigate('/landing'); }}><LogOut aria-hidden />{t('account.signOut')}</button></div>
          <p className="xsmall muted">{t('account.simulated')}</p>
        </div>
      </div>
    );
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter an email address in the format name@example.com.'); return; }
    if (password.length < 8) { setError('Use at least 8 characters for the password.'); return; }
    update((s) => ({ account: { name: name.trim() || 'Musician', email }, personalSetlists: s.personalSetlists }));
  };
  return (
    <div className="page page-narrow">
      <PageHeader title={t('account.title')} subtitle={t('account.benefits')} />
      <Notice tone="demo" title={t('common.simulated')}>{t('account.simulated')} Do not enter a real password.</Notice>
      <form className="card stack section-gap" onSubmit={submit} noValidate>
        <Segmented label={t('account.title')} value={mode} onChange={(m) => { setMode(m); setError(''); }} options={[{ value: 'create', label: t('account.create') }, { value: 'signin', label: t('account.signIn') }]} />
        {mode === 'create' && <div className="field"><label htmlFor="acc-name">{t('account.name')}</label><input id="acc-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" /></div>}
        <div className="field"><label htmlFor="acc-email">{t('account.email')}</label><input id="acc-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" aria-invalid={!!error && error.includes('email')} /></div>
        <div className="field"><label htmlFor="acc-pw">{t('account.password')}</label><input id="acc-pw" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" aria-invalid={!!error && error.includes('password')} /></div>
        <div aria-live="assertive">{error && <p className="feedback-no">{error}</p>}</div>
        <button type="submit" className="btn btn-primary">{mode === 'create' ? t('account.create') : t('account.signIn')}</button>
        <p className="xsmall muted">Guests can browse all published content without an account.</p>
      </form>
    </div>
  );
}

/* ================= Updates (in-app notifications) ================= */

export function UpdatesPage() {
  const { state, t } = useApp();
  const sunday = OFFICIAL_SETLISTS[0];
  const items = [
    { id: 'n1', icon: <RefreshCw aria-hidden />, title: `${sunday.title}: ${t('setlists.changed', { n: sunday.version })}`, body: sunday.history[0].summary, date: sunday.updatedAt, to: `/setlists/official/${sunday.id}`, kind: 'setlists' as const },
    { id: 'n2', icon: <FileMusic aria-hidden />, title: 'New arrangement: Morning Light — Reflective Piano', body: 'Advanced arrangement with extended harmony (demonstration).', date: '2026-12-18T12:00:00Z', to: '/songbook/demo-morning-light', kind: 'arrangements' as const },
    { id: 'n3', icon: <Bell aria-hidden />, title: 'Downloaded setlist has an update', body: t('offline.olderVersion', { a: 2, b: 3 }), date: '2026-12-21T18:41:00Z', to: '/library/downloads', kind: 'downloads' as const },
  ].filter((n) => state.notifications[n.kind]);
  return (
    <div className="page page-narrow">
      <PageHeader title={t('nav.notifications')} actions={<DemoBadge label="Simulated notifications" />} />
      {items.length === 0 ? <EmptyState title={t('library.empty')} /> : (
        <ul className="list card" style={{ padding: 0 }}>
          {items.map((n) => (
            <li key={n.id} className="notif-row"><span className="pillar-icon" aria-hidden="true">{n.icon}</span>
              <div className="grow"><Link to={n.to}><b>{n.title}</b></Link><p className="small">{n.body}</p><p className="xsmall muted">{formatDateTime(state.uiLocale, n.date)}</p></div>
            </li>
          ))}
        </ul>
      )}
      <p className="xsmall muted section-gap">Notification categories can be changed in <Link to="/settings">{t('nav.settings')}</Link>.</p>
    </div>
  );
}

/* ================= Sheet music (representative) ================= */

export function SheetMusicPage() {
  const { songId } = useParams();
  const { t } = useApp();
  const song = getSong(songId ?? '');
  if (!song) return <NotFoundPage />;
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/songbook">{t('nav.songbook')}</Link><ChevronRight aria-hidden width={14} /><Link to={`/songbook/${song.id}`}>{song.title}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('song.sheetMusic')}</span></nav>
      <PageHeader title={`${t('song.sheetMusic')} · ${song.title}`} />
      {song.sheetMusic === 'source-reference' && song.source ? (
        <div className="stack">
          <Notice tone="caution" title="Scanned source — not reproduced">
            {SOURCE_PUBLICATION.title} ({SOURCE_PUBLICATION.edition}), song {song.source.originalNumber}, PDF page {song.source.pdfPage}. The scanned page is not displayed in the app until reproduction permission is confirmed. Score permission: {song.permissions.score}.
          </Notice>
          <div className="score-placeholder" role="img" aria-label="Placeholder for a scanned score page">
            <span>Scanned page viewer (future)</span><small>Zoom, page turn and dark-mode inversion will apply to permitted scans.</small>
          </div>
        </div>
      ) : song.sheetMusic === 'digital-demo' ? (
        <div className="stack">
          <Notice tone="demo" title="Representative digital score">Illustrates the planned engraved-score viewer (from MusicXML in a later phase). The staff below is decorative and does not encode the song’s melody.</Notice>
          <div className="score-sheet" role="img" aria-label="Representative engraved score layout, decorative">
            {[0, 1, 2].map((sys) => (
              <svg key={sys} viewBox="0 0 600 70" preserveAspectRatio="none" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((l) => <line key={l} x1="0" x2="600" y1={15 + l * 10} y2={15 + l * 10} stroke="currentColor" strokeWidth="1" />)}
                {[150, 300, 450, 599].map((x) => <line key={x} x1={x} x2={x} y1="15" y2="55" stroke="currentColor" strokeWidth="1" />)}
                <text x="6" y="52" fontSize="44" fill="currentColor" fontFamily="serif">𝄞</text>
              </svg>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState title="No sheet music for this song" icon={<FileMusic aria-hidden />}>Use the chord chart, or ask a musical editor to add a score.</EmptyState>
      )}
    </div>
  );
}
