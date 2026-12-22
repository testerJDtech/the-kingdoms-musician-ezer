import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenText, CalendarDays, GraduationCap, Music2, Play, Sparkles, Star, Wrench, RefreshCw, KeyRound } from 'lucide-react';
import { useApp } from '../state/store';
import { OFFICIAL_SETLISTS, LESSONS, STUDIES, STUDY_TOPICS, getSong } from '../content';
import { formatDate, type MessageKey } from '../i18n';
import { Badge, EmptyState, OfflineBadge, ProgressBar, StatusBadge } from '../components/ui';
import { formatKey, parseKey } from '../music';

export function HomePage() {
  const { state, t, isGuest } = useApp();
  const hour = new Date().getHours();
  const part = t(hour < 12 ? 'home.morning' : hour < 18 ? 'home.afternoon' : 'home.evening');
  const next = OFFICIAL_SETLISTS.filter((s) => s.status === 'published').sort((a, b) => a.date.localeCompare(b.date))[0];
  const seen = state.seenSetlistVersions[next.id] ?? 0;
  const changed = seen > 0 && seen < next.version;
  const inProgress = LESSONS.find((l) => state.lessonProgress[l.id] === 'in-progress') ?? LESSONS.find((l) => state.lessonProgress[l.id] !== 'complete') ?? LESSONS[0];
  const completed = LESSONS.filter((l) => state.lessonProgress[l.id] === 'complete').length;
  const study = STUDIES[0];
  const recent = state.recent.map(getSong).filter(Boolean).slice(0, 4);
  const favourites = state.favourites.map(getSong).filter(Boolean).slice(0, 4);
  const download = state.downloads[`setlist:${next.id}`];

  return (
    <div className="page">
      <header className="page-header">
        <div className="eyebrow">{formatDate(state.uiLocale, new Date().toISOString(), { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <h1>{isGuest ? t('home.greetingGuest') : t('home.greeting', { part, name: state.account!.name.split(' ')[0] })}</h1>
        <p className="muted">
          {t('home.playing')}: {state.instruments.map((i) => `${t(`instruments.${i}Short` as MessageKey)}${state.levels[i] ? ` (${t(`levels.${state.levels[i]}` as MessageKey)})` : ''}`).join(' · ')}
        </p>
      </header>

      {isGuest && (
        <div className="notice notice-info" style={{ marginBottom: 'var(--space-6)' }}>
          <Sparkles aria-hidden />
          <div className="spread grow">
            <span>{t('home.guestBenefit')}</span>
            <Link className="btn btn-sm" to="/account">{t('home.guestCta')}</Link>
          </div>
        </div>
      )}

      <div className="home-grid">
        {/* Next service — performance preparation */}
        <section className="card home-next" aria-labelledby="next-h">
          <div className="panel-title">
            <div className="row-tight"><CalendarDays aria-hidden width={18} /><h2 id="next-h">{t('home.nextService')}</h2></div>
            <Badge tone="official">{t('setlists.officialBadge')}</Badge>
          </div>
          <div className="stack-sm">
            <div className="spread">
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-lg)' }}>{next.title} — {formatDate(state.uiLocale, next.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
                <div className="small muted">{next.leader} · {t('common.version', { n: next.version })}</div>
              </div>
              {download && <OfflineBadge state={download.state === 'update' ? 'update' : download.state === 'available' ? 'available' : download.state === 'downloading' ? 'downloading' : 'sync-failed'} />}
            </div>
            {changed && (
              <div className="notice notice-caution">
                <RefreshCw aria-hidden />
                <div><strong>{t('setlists.changed', { n: next.version })}</strong>{next.history[0].summary}</div>
              </div>
            )}
            <ol className="list setlist-mini">
              {next.items.map((it, i) => {
                const song = getSong(it.songId)!;
                return (
                  <li key={i} className="spread" style={{ padding: '8px 0' }}>
                    <span className="row-tight"><span className="song-num" style={{ width: 28 }}>{i + 1}</span><span>{song.title}</span></span>
                    {it.key ? <span className="key-chip" aria-label={`${t('song.officialKey')} ${it.key}`}><KeyRound aria-hidden width={11} height={11} style={{ display: 'inline', marginRight: 3 }} />{formatKey(parseKey(it.key)!, 'unicode')}</span> : <span className="xsmall muted">{t('songbook.metadataOnly')}</span>}
                  </li>
                );
              })}
            </ol>
            <div className="row-tight" style={{ marginTop: 'var(--space-2)' }}>
              <Link className="btn btn-primary" to={`/setlists/official/${next.id}`}>{t('home.prepare')}<ArrowRight aria-hidden /></Link>
              <Link className="btn" to={`/perform/official/${next.id}`}><Play aria-hidden />{t('setlists.start')}</Link>
            </div>
          </div>
        </section>

        {/* Continue learning — education */}
        <section className="card" aria-labelledby="learn-h">
          <div className="panel-title">
            <div className="row-tight"><GraduationCap aria-hidden width={18} /><h2 id="learn-h">{t('home.continueLearning')}</h2></div>
            <Link to="/academy" className="small">{t('common.viewAll')}</Link>
          </div>
          <Link to={`/academy/lesson/${inProgress.id}`} className="card card-link" style={{ background: 'var(--surface-2)' }}>
            <div className="eyebrow">{inProgress.moduleTitle}</div>
            <div style={{ fontWeight: 700, margin: '4px 0 8px' }}>{inProgress.title}</div>
            <div className="row-tight small muted"><span>{t(`difficulty.${inProgress.difficulty}` as MessageKey)}</span>·<span>{t('common.minutes', { n: inProgress.minutes })}</span></div>
          </Link>
          <div className="stack-sm" style={{ marginTop: 'var(--space-4)' }}>
            <div className="spread small"><span>{t('academy.progress')}</span><span className="mono">{completed}/{LESSONS.length}</span></div>
            <ProgressBar value={(completed / LESSONS.length) * 100} label={t('academy.progress')} />
          </div>
          <div className="row-tight" style={{ marginTop: 'var(--space-4)' }}>
            <Link className="btn btn-sm" to="/academy/quiz">{t('academy.tryQuiz')}</Link>
            <Link className="btn btn-sm" to="/academy/ear-training">{t('academy.earTraining')}</Link>
          </div>
        </section>

        {/* Featured study — spiritual foundations */}
        <section className="card" aria-labelledby="study-h">
          <div className="panel-title">
            <div className="row-tight"><BookOpenText aria-hidden width={18} /><h2 id="study-h">{t('home.study')}</h2></div>
            <StatusBadge status="outline" />
          </div>
          <div className="eyebrow">{STUDY_TOPICS.find((x) => x.id === study.topicId)?.title}</div>
          <p style={{ fontFamily: 'var(--font-reading)', fontSize: 'var(--text-lg)', margin: '6px 0' }}>{study.references.join('; ')}</p>
          <p className="small muted">{t('foundations.awaiting')} · {state.translation}</p>
          <Link className="btn btn-sm" style={{ marginTop: 'var(--space-4)' }} to={`/foundations/${study.id}`}>{t('common.open')}</Link>
        </section>

        {/* Songs */}
        <section className="card" aria-labelledby="songs-h">
          <div className="panel-title">
            <div className="row-tight"><Music2 aria-hidden width={18} /><h2 id="songs-h">{recent.length ? t('home.recent') : t('home.favourites')}</h2></div>
            <Link to="/songbook" className="small">{t('nav.songbook')}</Link>
          </div>
          {(recent.length ? recent : favourites).length === 0
            ? <EmptyState title={t('home.noFavourites')} icon={<Star aria-hidden />} />
            : (
              <ul className="list">
                {(recent.length ? recent : favourites).map((s) => (
                  <li key={s!.id}><Link className="song-row" to={`/songbook/${s!.id}`}><span className="song-num">{s!.displayNumber}</span><span className="song-title">{s!.title}</span><span className="key-chip">{s!.originalKey.value ? formatKey(parseKey(s!.originalKey.value)!, 'unicode') : '—'}</span></Link></li>
                ))}
              </ul>
            )}
        </section>

        <section className="card" aria-labelledby="tools-h">
          <div className="panel-title"><div className="row-tight"><Wrench aria-hidden width={18} /><h2 id="tools-h">{t('home.tools')}</h2></div></div>
          <div className="row-tight">
            <Link className="btn btn-sm" to="/toolkit/chords">{t('toolkit.chords')}</Link>
            <Link className="btn btn-sm" to="/toolkit/scales">{t('toolkit.scales')}</Link>
            <Link className="btn btn-sm" to="/toolkit/transpose">{t('toolkit.transpose')}</Link>
            <Link className="btn btn-sm" to="/academy/practice-studio">{t('academy.practiceStudio')}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
