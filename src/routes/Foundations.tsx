import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, BookOpenText, ChevronRight, PenLine } from 'lucide-react';
import { useApp } from '../state/store';
import { BIBLE_TRANSLATIONS, STUDIES, STUDY_TOPICS, type StudyField } from '../content';
import { Badge, Notice, PageHeader, StatusBadge } from '../components/ui';
import type { MessageKey } from '../i18n';
import { NotFoundPage } from './Misc';

/**
 * Spiritual Foundations. Structure only: every explanation, conviction,
 * application and reflection is written by the spiritual author. This UI
 * shows explicit placeholders and never generates spiritual content.
 */
export function FoundationsPage() {
  const { state, t } = useApp();
  const [topic, setTopic] = useState<string>('all');
  const list = STUDIES.filter((s) => topic === 'all' || s.topicId === topic);
  return (
    <div className="page">
      <PageHeader title={t('foundations.title')} subtitle={t('foundations.subtitle')} />
      <Notice tone="info" title="Authored content only">{t('foundations.authorship')}</Notice>
      <section className="section-gap stack-sm">
        <h2 className="eyebrow">{t('foundations.topics')}</h2>
        <div className="chip-row" role="group" aria-label={t('foundations.topics')}>
          <button type="button" className="chip" aria-pressed={topic === 'all'} onClick={() => setTopic('all')}>{t('common.all')}</button>
          {STUDY_TOPICS.map((tp) => (
            <button key={tp.id} type="button" className="chip" aria-pressed={topic === tp.id} onClick={() => setTopic(tp.id)}>
              {tp.title}{STUDIES.some((s) => s.topicId === tp.id) ? '' : ' ·'}
            </button>
          ))}
        </div>
        <p className="xsmall muted">Topics marked “·” have no study outline yet.</p>
      </section>
      <section className="section-gap stack-sm">
        <h2 className="eyebrow">{t('foundations.studies')}</h2>
        {list.length === 0 ? <p className="muted">No study outlines for this topic yet.</p> : (
          <div className="grid-2">
            {list.map((s) => (
              <Link key={s.id} to={`/foundations/${s.id}`} className="card card-link stack-sm">
                <div className="row-tight"><StatusBadge status={s.status} />{state.bookmarks.includes(`study:${s.id}`) && <Badge tone="info" icon={<BookmarkCheck aria-hidden />}>{t('foundations.bookmarked')}</Badge>}</div>
                <h3 className="h-sm">{s.references.join('; ')}</h3>
                <p className="small muted">{STUDY_TOPICS.find((tp) => tp.id === s.topicId)?.title} · {t('foundations.awaiting')}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

const FIELDS: { key: keyof (typeof STUDIES)[number]['fields']; label: MessageKey }[] = [
  { key: 'biblicalContext', label: 'foundations.context' },
  { key: 'historicalContext', label: 'foundations.historical' },
  { key: 'principle', label: 'foundations.principle' },
  { key: 'conviction', label: 'foundations.conviction' },
  { key: 'application', label: 'foundations.application' },
  { key: 'reflection', label: 'foundations.reflection' },
];

function FieldBody({ field }: { field: StudyField }) {
  const { t } = useApp();
  if (field.state === 'published' && field.text) return <p>{field.text}</p>;
  return (
    <p className="placeholder-text">
      <PenLine aria-hidden width={16} />
      {field.state === 'awaiting-review' ? t('foundations.awaitingReview') : t('foundations.awaiting')}
    </p>
  );
}

export function StudyPage() {
  const { id } = useParams();
  const { state, update, t } = useApp();
  const study = STUDIES.find((s) => s.id === id);
  if (!study) return <NotFoundPage />;
  const bm = `study:${study.id}`;
  const marked = state.bookmarks.includes(bm);
  const translation = BIBLE_TRANSLATIONS.find((b) => b.id === state.translation) ?? BIBLE_TRANSLATIONS[0];
  return (
    <div className="page page-narrow study">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/foundations">{t('nav.foundations')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{study.references.join('; ')}</span></nav>
      <PageHeader
        eyebrow={<span className="row-tight"><StatusBadge status={study.status} /><span>{STUDY_TOPICS.find((tp) => tp.id === study.topicId)?.title}</span></span>}
        title={study.references.join('; ')}
        subtitle={`${t('foundations.outlineOnly')} · ${study.author}`}
        actions={<button type="button" className="btn" aria-pressed={marked} onClick={() => update((s) => ({ bookmarks: marked ? s.bookmarks.filter((b) => b !== bm) : [...s.bookmarks, bm] }))}>
          {marked ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}{marked ? t('foundations.bookmarked') : t('foundations.bookmark')}
        </button>}
      />
      <section className="scripture-block" aria-label={t('foundations.scripture')}>
        <div className="spread"><span className="eyebrow"><BookOpenText aria-hidden width={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('foundations.scripture')}</span><span className="badge">{translation.id}</span></div>
        <p className="scripture-ref">{study.references.join('; ')}</p>
        <p className="placeholder-text">{t('foundations.scripturePlaceholder', { translation: translation.id })}</p>
      </section>
      <div className="stack-lg section-gap">
        {FIELDS.map((f) => (
          <section key={f.key} className="study-field">
            <h2 className="h-sm">{t(f.label)}</h2>
            <FieldBody field={study.fields[f.key]} />
          </section>
        ))}
        <section className="study-field">
          <h2 className="h-sm">{t('foundations.related')}</h2>
          {study.relatedReferences.length ? <ul className="bullets">{study.relatedReferences.map((r) => <li key={r}>{r}</li>)}</ul> : <p className="placeholder-text"><PenLine aria-hidden width={16} />{t('foundations.awaiting')}</p>}
        </section>
      </div>
      <p className="xsmall muted section-gap">Scripture references come from the product specification. Translation preference: {translation.name}. Licensed scripture text is not reproduced in Phase 1.</p>
    </div>
  );
}
