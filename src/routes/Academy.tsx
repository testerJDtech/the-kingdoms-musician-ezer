import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen, CheckCircle2, ChevronRight, Circle, Dumbbell, Ear, GraduationCap, Library, ListChecks, Music2, Pause, Play, Repeat, Search, SlidersHorizontal, Volume2,
} from 'lucide-react';
import { useApp } from '../state/store';
import { COURSES, LESSONS, QUIZ_THEORY_BASICS, REFERENCE_LIBRARY, getSong, type Lesson, type LessonBlock } from '../content';
import {
  type Chord, type Key, buildScale, chordNotes, formatChord, formatKey, formatNote, keyBySemitones, makeTransposition, mod, parseChord, parseKey, parseNote,
  pitchClass, toNashville, transposeInSong, tryParseChord,
} from '../music';
import { ChordExplorer } from '../components/music/ChordExplorer';
import { KeyControl } from '../components/music/KeyControl';
import { PianoKeyboard, type KeyMarker } from '../components/music/Diagrams';
import { Badge, Dialog, EmptyState, Notice, PageHeader, ProgressBar, SimulatedBadge, StatusBadge } from '../components/ui';
import { click, playNotes, playSequence, stopAll } from '../lib/audio';
import type { MessageKey } from '../i18n';
import { NotFoundPage } from './Misc';

const uni = (s: string) => s.replace(/bb/g, '𝄫').replace(/b(?=\d)|(?<=[A-G])b/g, '♭').replace(/#/g, '♯');

/* ================= Academy home ================= */

export function AcademyPage() {
  const { state, t } = useApp();
  const available = LESSONS.length;
  const done = LESSONS.filter((l) => state.lessonProgress[l.id] === 'complete').length;
  const inProgress = LESSONS.find((l) => state.lessonProgress[l.id] === 'in-progress');
  return (
    <div className="page">
      <PageHeader title={t('academy.title')} subtitle={t('academy.subtitle')} />
      <div className="grid-3">
        <div className="card stack-sm">
          <div className="pillar-icon"><GraduationCap aria-hidden /></div>
          <h2 className="h-sm">{t('academy.structured')}</h2>
          <p className="small muted">Courses from fundamentals to reharmonisation, with instrument pathways.</p>
          <ProgressBar value={(done / available) * 100} label={`${done} / ${available} ${t('academy.completed').toLowerCase()}`} />
          {inProgress && <Link className="btn btn-primary" to={`/academy/lesson/${inProgress.id}`}>{t('common.continue')}: {inProgress.title}</Link>}
        </div>
        <div className="card stack-sm">
          <div className="pillar-icon"><Library aria-hidden /></div>
          <h2 className="h-sm">{t('academy.reference')}</h2>
          <p className="small muted">Look up any concept freely, without following a course order.</p>
          <div className="row-tight"><Link className="btn" to="/academy/reference">{t('academy.reference')}</Link><Link className="btn btn-ghost" to="/toolkit/chords">{t('toolkit.chords')}</Link></div>
        </div>
        <div className="card stack-sm">
          <div className="pillar-icon"><Dumbbell aria-hidden /></div>
          <h2 className="h-sm">{t('academy.practical')}</h2>
          <p className="small muted">Quizzes, exercises, ear training and a practice studio.</p>
          <div className="row-tight">
            <Link className="btn btn-sm" to="/academy/quiz"><ListChecks aria-hidden />{t('academy.quiz')}</Link>
            <Link className="btn btn-sm" to="/academy/exercise/build-scale"><Dumbbell aria-hidden />{t('academy.exercise')}</Link>
            <Link className="btn btn-sm" to="/academy/ear-training"><Ear aria-hidden />{t('academy.earTraining')}</Link>
            <Link className="btn btn-sm" to="/academy/practice-studio"><SlidersHorizontal aria-hidden />{t('academy.practiceStudio')}</Link>
          </div>
        </div>
      </div>

      <section className="section-gap stack-sm">
        <h2 className="eyebrow">Available lessons</h2>
        <div className="grid-3">
          {LESSONS.map((l) => <LessonCard key={l.id} lesson={l} />)}
        </div>
      </section>

      <section className="section-gap stack-sm">
        <h2 className="eyebrow">{t('academy.courses')}</h2>
        <div className="grid-2">
          {COURSES.filter((c) => c.area !== 'instrument').map((c) => (
            <Link key={c.id} to={`/academy/course/${c.id}`} className="card card-link">
              <div className="spread"><h3 className="h-sm">{c.title}</h3><span className="xsmall muted">{t('academy.lessons', { n: c.lessons.length })}</span></div>
              <p className="small muted">{c.description}</p>
              <p className="xsmall" style={{ marginTop: 6 }}>{c.lessons.filter((l) => l.status === 'available').length} {t('academy.available').toLowerCase()} · {c.lessons.filter((l) => l.status === 'outline').length} {t('academy.outline').toLowerCase()}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-gap stack-sm">
        <h2 className="eyebrow">{t('academy.pathways')}</h2>
        <div className="grid-3">
          {COURSES.filter((c) => c.area === 'instrument').map((c) => (
            <Link key={c.id} to={`/academy/course/${c.id}`} className="card card-link">
              <div className="row-tight"><h3 className="h-sm">{c.title}</h3>{c.instrument === state.current && <Badge tone="info">Current instrument</Badge>}</div>
              <p className="small muted">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const { state, t } = useApp();
  const p = state.lessonProgress[lesson.id];
  return (
    <Link to={`/academy/lesson/${lesson.id}`} className="card card-link stack-sm">
      <div className="row-tight">
        <Badge tone="neutral">{t(`difficulty.${lesson.difficulty}` as MessageKey)}</Badge>
        <span className="xsmall muted">{t('common.minutes', { n: lesson.minutes })}</span>
        {p === 'complete' && <Badge tone="success" icon={<CheckCircle2 aria-hidden />}>{t('academy.completed')}</Badge>}
        {p === 'in-progress' && <Badge tone="info">In progress</Badge>}
      </div>
      <h3 className="h-sm">{lesson.title}</h3>
      <p className="xsmall muted">{lesson.moduleTitle}</p>
    </Link>
  );
}

/* ================= Course ================= */

export function CoursePage() {
  const { id } = useParams();
  const { state, t } = useApp();
  const course = COURSES.find((c) => c.id === id);
  if (!course) return <NotFoundPage />;
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{course.title}</span></nav>
      <PageHeader title={course.title} subtitle={course.description} />
      <ol className="list card" style={{ padding: 0 }}>
        {course.lessons.map((l, i) => {
          const done = l.id && state.lessonProgress[l.id] === 'complete';
          return (
            <li key={i} className="course-row">
              <span aria-hidden="true">{done ? <CheckCircle2 color="var(--success)" /> : <Circle color="var(--border-strong)" />}</span>
              <span className="grow">{l.id ? <Link to={`/academy/lesson/${l.id}`}>{l.title}</Link> : <span>{l.title}</span>}</span>
              {l.status === 'outline' ? <Badge tone="neutral">{t('academy.outline')}</Badge> : <Badge tone="success">{t('academy.available')}</Badge>}
            </li>
          );
        })}
      </ol>
      <p className="xsmall muted" style={{ marginTop: 12 }}>Outline lessons show the planned curriculum. Their content is written in a later phase.</p>
    </div>
  );
}

/* ================= Lesson ================= */

export function LessonPage() {
  const { id } = useParams();
  const { state, update, t } = useApp();
  const lesson = LESSONS.find((l) => l.id === id);
  const [explore, setExplore] = useState<{ chord: Chord; key?: Key } | null>(null);
  useEffect(() => {
    if (lesson && !state.lessonProgress[lesson.id]) update((s) => ({ lessonProgress: { ...s.lessonProgress, [lesson.id]: 'in-progress' } }));
  }, [lesson, state.lessonProgress, update]);
  if (!lesson) return <NotFoundPage />;
  const complete = state.lessonProgress[lesson.id] === 'complete';
  const course = COURSES.find((c) => c.id === lesson.courseId);

  return (
    <div className="page page-narrow lesson">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} />{course && <><Link to={`/academy/course/${course.id}`}>{course.title}</Link><ChevronRight aria-hidden width={14} /></>}<span aria-current="page">{lesson.title}</span></nav>
      <PageHeader
        eyebrow={<span className="row-tight"><span>{lesson.moduleTitle}</span><Badge tone="neutral">{t(`difficulty.${lesson.difficulty}` as MessageKey)}</Badge><span>{t('common.minutes', { n: lesson.minutes })}</span></span>}
        title={lesson.title}
      />
      <Notice tone="demo" title={t('academy.notReviewed')}>Original lesson text written for the prototype. {lesson.author}.</Notice>
      {state.uiLocale === 'es' && <Notice tone="info">{t('academy.contentLanguage')}</Notice>}

      <div className="grid-2 section-gap">
        <section className="card stack-sm"><h2 className="h-sm">{t('academy.objectives')}</h2><ul className="bullets">{lesson.objectives.map((o) => <li key={o}>{o}</li>)}</ul></section>
        <section className="card stack-sm"><h2 className="h-sm">{t('academy.prerequisites')}</h2><ul className="bullets">{lesson.prerequisites.map((o) => <li key={o}>{o}</li>)}</ul></section>
      </div>

      <article className="lesson-body section-gap">
        {lesson.blocks.map((b, i) => <Block key={i} block={b} onChord={(chord, key) => setExplore({ chord, key })} />)}
      </article>

      <div className="card spread section-gap">
        <div className="row-tight">
          {lesson.quizId && <Link className="btn" to="/academy/quiz"><ListChecks aria-hidden />{t('academy.tryQuiz')}</Link>}
          {lesson.exerciseId && <Link className="btn" to={`/academy/exercise/${lesson.exerciseId}`}><Dumbbell aria-hidden />{t('academy.tryExercise')}</Link>}
        </div>
        <button type="button" className={complete ? 'btn' : 'btn btn-primary'} aria-pressed={complete}
          onClick={() => update((s) => ({ lessonProgress: { ...s.lessonProgress, [lesson.id]: complete ? 'in-progress' : 'complete' } }))}>
          <CheckCircle2 aria-hidden />{complete ? t('academy.completed') : t('academy.markComplete')}
        </button>
      </div>

      <section className="section-gap stack-sm">
        <h2 className="eyebrow">{t('academy.related')}</h2>
        <div className="grid-2">{lesson.related.map((rid) => { const r = LESSONS.find((l) => l.id === rid); return r ? <LessonCard key={rid} lesson={r} /> : null; })}</div>
      </section>

      <Dialog open={!!explore} onClose={() => setExplore(null)} title={t('chord.explorer')} drawer wide>
        {explore && <ChordExplorer chord={explore.chord} songKey={explore.key} instrument={state.current} onInstrument={(i) => update({ current: i })} />}
      </Dialog>
    </div>
  );
}

function Block({ block, onChord }: { block: LessonBlock; onChord: (c: Chord, k?: Key) => void }) {
  const { state, t } = useApp();
  switch (block.type) {
    case 'h': return <h2 className="lesson-h">{block.text}</h2>;
    case 'p': return <p>{block.text}</p>;
    case 'callout': return <Notice tone={block.tone === 'caution' ? 'caution' : block.tone === 'tip' ? 'success' : 'info'} title={block.title}>{block.text}</Notice>;
    case 'steps': return <ol className="steps">{block.items.map((s) => <li key={s}>{s}</li>)}</ol>;
    case 'table': return (
      <div className="table-wrap"><table className="data-table">
        {block.caption && <caption>{block.caption}</caption>}
        <thead><tr>{block.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{block.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table></div>
    );
    case 'scale': return <ScaleBlock tonic={block.tonic} scaleId={block.scaleId} caption={block.caption} />;
    case 'chords': return (
      <figure className="card stack-sm">
        <div className="row-tight">{block.chords.map((c) => { const ch = parseChord(c); return <button key={c} type="button" className="chord-btn chord-chip" onClick={() => onChord(ch)}>{formatChord(ch)}</button>; })}</div>
        <figcaption className="small muted">{block.caption}</figcaption>
      </figure>
    );
    case 'progression': return <ProgressionBlock keyName={block.key} chords={block.chords} caption={block.caption} onChord={onChord} />;
    case 'instrument': {
      const text = block.apply[state.current];
      return (
        <section className="card instrument-apply stack-sm" aria-label="On your instrument">
          <div className="eyebrow">On your instrument · {t(`instruments.${state.current}` as MessageKey)}</div>
          <p>{text}</p>
          <details><summary className="small">Other instruments</summary>
            {(Object.keys(block.apply) as (keyof typeof block.apply)[]).filter((k) => k !== state.current).map((k) => <p key={k} className="small"><b>{t(`instruments.${k}` as MessageKey)}:</b> {block.apply[k]}</p>)}
          </details>
        </section>
      );
    }
    case 'check': return <CheckBlock question={block.question} options={block.options} answer={block.answer} explanation={block.explanation} />;
    case 'song': {
      const s = getSong(block.songId);
      return (
        <div className="card stack-sm">
          <div className="eyebrow"><Music2 aria-hidden width={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t('academy.inSong')}</div>
          <p>{block.text}</p>
          {s && <Link className="btn btn-sm" to={`/songbook/${s.id}`}>{t('common.open')}: {s.title}</Link>}
        </div>
      );
    }
  }
}

function ScaleBlock({ tonic, scaleId, caption }: { tonic: string; scaleId: string; caption: string }) {
  const note = parseNote(tonic)!;
  const scale = buildScale(note, scaleId);
  const base = 60 + pitchClass(note) - (pitchClass(note) > 6 ? 12 : 0);
  const midis = [...scale.map((s) => base + s.semitones), base + 12];
  const markers: KeyMarker[] = midis.map((m, i) => ({ midi: m, label: i === 7 ? '1' : scale[i].degree, kind: i === 0 || i === 7 ? 'root' : 'tone', name: formatNote(i === 7 ? scale[0].note : scale[i].note, 'unicode') }));
  return (
    <figure className="card stack-sm">
      <div className="spread">
        <div className="scale-notes" aria-label="Scale notes">{scale.map((s) => <span key={s.degree} className="tone"><b>{formatNote(s.note, 'unicode')}</b><small>{uni(s.degree)}</small></span>)}</div>
        <button type="button" className="btn btn-sm" onClick={() => playSequence(midis)}><Volume2 aria-hidden />Play</button>
      </div>
      <div className="diagram-scroll"><PianoKeyboard from={base - (base % 12 === 0 ? 0 : mod(base, 12))} to={base - mod(base, 12) + 23} markers={markers} onKeyPress={(m) => playNotes([m])} label={`${tonic} scale on piano keyboard`} /></div>
      <figcaption className="small muted">{caption}</figcaption>
    </figure>
  );
}

function ProgressionBlock({ keyName, chords, caption, onChord }: { keyName: string; chords: string[]; caption: string; onChord: (c: Chord, k?: Key) => void }) {
  const original = parseKey(keyName)!;
  const [key, setKey] = useState(original);
  const tr = makeTransposition(original, key);
  const list = chords.map((c) => transposeInSong(parseChord(c), tr));
  return (
    <figure className="card stack">
      <KeyControl value={key} original={original} onChange={setKey} id={`prog-${keyName}`} />
      <div className="progression">
        {list.map((c, i) => (
          <button key={i} type="button" className="prog-cell" onClick={() => onChord(c, key)}>
            <span className="chord-name">{formatChord(c)}</span><span className="nns">{toNashville(c, key)}</span>
          </button>
        ))}
      </div>
      <figcaption className="small muted">{caption}</figcaption>
    </figure>
  );
}

function CheckBlock({ question, options, answer, explanation }: { question: string; options: string[]; answer: number; explanation: string }) {
  const { t } = useApp();
  const [choice, setChoice] = useState<number | null>(null);
  const name = useRef(`chk-${Math.random().toString(36).slice(2)}`).current;
  return (
    <fieldset className="card check-block stack-sm">
      <legend className="eyebrow">{t('academy.check')}</legend>
      <p style={{ fontWeight: 650 }}>{question}</p>
      <div className="stack-sm">
        {options.map((o, i) => (
          <label key={o} className="option-card" data-state={choice === null ? undefined : i === answer ? 'correct' : i === choice ? 'wrong' : undefined}>
            <input type="radio" name={name} checked={choice === i} onChange={() => setChoice(i)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      <div aria-live="polite">
        {choice !== null && (
          <p className={choice === answer ? 'feedback-ok' : 'feedback-no'}>
            <b>{choice === answer ? `✓ ${t('academy.correct')}` : `✗ ${t('academy.incorrect')}`}.</b> {explanation}
          </p>
        )}
      </div>
    </fieldset>
  );
}

/* ================= Quiz ================= */

export function QuizPage() {
  const { state, update, t } = useApp();
  const qs = QUIZ_THEORY_BASICS;
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [picked, setPicked] = useState<number | string | null>(null);
  const finished = i >= qs.length;
  const score = Object.values(answers).filter(Boolean).length;
  const q = qs[i];

  const submit = (value: number | string) => {
    if (picked !== null) return;
    setPicked(value);
    const ok = q.kind === 'note-identification' ? mod(Number(value), 12) === q.targetPc : value === q.answer;
    setAnswers((a) => ({ ...a, [q.id]: ok }));
  };
  const next = () => {
    setPicked(null);
    const n = i + 1;
    setI(n);
    if (n >= qs.length) update((s) => ({ quizScores: { ...s.quizScores, 'theory-basics': { score: Object.values(answers).filter(Boolean).length, total: qs.length } } }));
  };

  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('academy.quiz')}</span></nav>
      <PageHeader title="Theory basics quiz" subtitle="Six questions on notes, intervals, chords, scales and Nashville numbers." />
      {finished ? (
        <div className="card stack" role="status">
          <h2>{t('academy.score', { a: score, b: qs.length })}</h2>
          <ProgressBar value={(score / qs.length) * 100} label={t('academy.score', { a: score, b: qs.length })} />
          <ul className="list">{qs.map((x) => <li key={x.id} style={{ padding: '8px 0' }}>{answers[x.id] ? '✓' : '✗'} {x.prompt}<br /><span className="small muted">{x.explanation}</span></li>)}</ul>
          <button type="button" className="btn btn-primary" onClick={() => { setI(0); setAnswers({}); setPicked(null); }}>{t('academy.restart')}</button>
        </div>
      ) : (
        <div className="card stack">
          <ProgressBar value={(i / qs.length) * 100} label={t('common.of', { a: i + 1, b: qs.length })} />
          <h2 className="h-sm">{q.prompt}</h2>
          {q.kind === 'note-identification' ? (
            <div className="diagram-scroll">
              <PianoKeyboard from={48} to={71} label="Answer keyboard: press a key" onKeyPress={(m) => { playNotes([m]); submit(m); }}
                markers={picked !== null ? [{ midi: 51, label: '✓', kind: 'root' }, ...(mod(Number(picked), 12) !== 3 ? [{ midi: Number(picked), label: '✗', kind: 'bass' as const }] : [])] : []} />
            </div>
          ) : (
            <div className="stack-sm" role="group" aria-label={q.prompt}>
              {q.options!.map((o, oi) => (
                <button key={o} type="button" className="option-card" disabled={picked !== null}
                  data-state={picked === null ? undefined : oi === q.answer ? 'correct' : oi === picked ? 'wrong' : undefined} onClick={() => submit(oi)}>{o}</button>
              ))}
            </div>
          )}
          <div aria-live="polite">{picked !== null && <p className={answers[q.id] ? 'feedback-ok' : 'feedback-no'}><b>{answers[q.id] ? `✓ ${t('academy.correct')}` : `✗ ${t('academy.incorrect')}`}.</b> {q.explanation}</p>}</div>
          <div><button type="button" className="btn btn-primary" disabled={picked === null} onClick={next}>{t('common.next')}</button></div>
        </div>
      )}
      {state.quizScores['theory-basics'] && !finished && <p className="small muted" style={{ marginTop: 12 }}>Last score: {state.quizScores['theory-basics'].score}/{state.quizScores['theory-basics'].total}</p>}
    </div>
  );
}

/* ================= Exercises ================= */

const EXERCISES: Record<string, { title: string; brief: string }> = {
  'build-scale': { title: 'Build the D major scale', brief: 'Choose the correct spelling for each degree of D major.' },
  'build-chord': { title: 'Build Em7 on the keyboard', brief: 'Select every note of E minor seventh, then check your answer.' },
  'transpose-progression': { title: 'Transpose a progression', brief: 'Transpose G – Em7 – C – D/F♯ from G to D. Type each chord.' },
};

export function ExercisePage() {
  const { id } = useParams();
  const { t } = useApp();
  const ex = id ? EXERCISES[id] : undefined;
  if (!ex || !id) return <NotFoundPage />;
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('academy.exercise')}</span></nav>
      <PageHeader title={ex.title} subtitle={ex.brief} actions={<div className="row-tight">{Object.keys(EXERCISES).filter((k) => k !== id).map((k) => <Link key={k} className="btn btn-sm" to={`/academy/exercise/${k}`}>{EXERCISES[k].title}</Link>)}</div>} />
      {id === 'build-scale' && <BuildScale />}
      {id === 'build-chord' && <BuildChord />}
      {id === 'transpose-progression' && <TransposeExercise />}
    </div>
  );
}

function BuildScale() {
  const scale = buildScale(parseNote('D')!, 'major');
  // Each degree keeps its letter; the learner chooses natural, sharp or flat.
  const choices = (i: number) => [-1, 0, 1].map((acc) => ({ letter: scale[i].note.letter, accidental: acc }));
  const [sel, setSel] = useState<Record<number, string>>({ 0: 'D' });
  const [checked, setChecked] = useState(false);
  const correct = scale.every((s, i) => sel[i] === formatNote(s.note));
  return (
    <div className="card stack">
      <div className="scale-builder">
        {scale.map((s, i) => (
          <div key={i} className="field">
            <label htmlFor={`deg-${i}`}>Degree {s.degree}</label>
            <select id={`deg-${i}`} className="select" value={sel[i] ?? ''} disabled={i === 0} onChange={(e) => { setSel({ ...sel, [i]: e.target.value }); setChecked(false); }}
              aria-invalid={checked && sel[i] !== formatNote(s.note)}>
              <option value="">—</option>
              {choices(i).map((c) => <option key={formatNote(c)} value={formatNote(c)}>{formatNote(c, 'unicode')}</option>)}
            </select>
          </div>
        ))}
      </div>
      <div className="row-tight"><button type="button" className="btn btn-primary" onClick={() => setChecked(true)}>Check</button><button type="button" className="btn" onClick={() => playSequence(scale.map((s) => 62 + s.semitones))}><Volume2 aria-hidden />Hear D major</button></div>
      <div aria-live="polite">{checked && (correct
        ? <p className="feedback-ok"><b>✓ Correct.</b> D major: D E F♯ G A B C♯ — two sharps.</p>
        : <p className="feedback-no"><b>✗ Not yet.</b> Check the highlighted degrees. Remember W–W–H–W–W–W–H and one letter per degree.</p>)}</div>
    </div>
  );
}

function BuildChord() {
  const target = parseChord('Em7');
  const targetPcs = new Set(chordNotes(target).map(pitchClass));
  const [sel, setSel] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const pcs = new Set(sel.map((m) => mod(m, 12)));
  const correct = pcs.size === targetPcs.size && [...pcs].every((p) => targetPcs.has(p));
  return (
    <div className="card stack">
      <p className="small">Selected: {sel.length ? sel.map((m) => formatNote(chordNotes(target).find((n) => pitchClass(n) === mod(m, 12)) ?? parseNote(['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'][mod(m, 12)])!, 'unicode')).join(' ') : 'none'}</p>
      <div className="diagram-scroll">
        <PianoKeyboard from={48} to={71} label="Select the notes of Em7" selected={sel}
          onKeyPress={(m) => { playNotes([m]); setChecked(false); setSel((s) => (s.includes(m) ? s.filter((x) => x !== m) : [...s, m])); }}
          markers={sel.map((m) => ({ midi: m, label: '●', kind: 'tone' }))} />
      </div>
      <div className="row-tight">
        <button type="button" className="btn btn-primary" onClick={() => setChecked(true)}>Check</button>
        <button type="button" className="btn" onClick={() => playNotes(sel)} disabled={!sel.length}><Volume2 aria-hidden />Play selection</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setSel([]); setChecked(false); }}>{'Clear'}</button>
      </div>
      <div aria-live="polite">{checked && (correct
        ? <p className="feedback-ok"><b>✓ Correct.</b> Em7 = E G B D (1 ♭3 5 ♭7).</p>
        : <p className="feedback-no"><b>✗ Not yet.</b> Em7 needs a root, minor third, perfect fifth and minor seventh — four different notes.</p>)}</div>
    </div>
  );
}

function TransposeExercise() {
  const from = parseKey('G')!; const to = parseKey('D')!;
  const source = ['G', 'Em7', 'C', 'D/F#'];
  const expected = source.map((c) => transposeInSong(parseChord(c), makeTransposition(from, to)));
  const [vals, setVals] = useState<string[]>(source.map(() => ''));
  const [checked, setChecked] = useState(false);
  const ok = (i: number) => { const c = tryParseChord(vals[i].trim()); return !!c && formatChord(c, 'standard', 'ascii') === formatChord(expected[i], 'standard', 'ascii'); };
  return (
    <div className="card stack">
      <p>From <b>G</b> to <b>D</b> (up a perfect fourth / down a perfect fifth). Numbers: {source.map((c) => toNashville(parseChord(c), from)).join(' – ')}</p>
      <div className="grid-4">
        {source.map((c, i) => (
          <div className="field" key={c}>
            <label htmlFor={`tr-${i}`}>{uni(c)} →</label>
            <input id={`tr-${i}`} className="input mono" value={vals[i]} autoComplete="off" spellCheck={false} aria-invalid={checked && !ok(i)}
              onChange={(e) => { const n = [...vals]; n[i] = e.target.value; setVals(n); setChecked(false); }} />
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-primary" onClick={() => setChecked(true)} style={{ justifySelf: 'start' }}>Check</button>
      <div aria-live="polite">{checked && (source.every((_, i) => ok(i))
        ? <p className="feedback-ok"><b>✓ Correct.</b> {expected.map((c) => formatChord(c)).join(' – ')}. The quality of every chord is unchanged.</p>
        : <p className="feedback-no"><b>✗ Not yet.</b> {source.map((_, i) => ok(i) ? '✓' : '✗').join(' ')}. Move every root and slash bass by the same interval; keep each chord’s quality.</p>)}</div>
    </div>
  );
}

/* ================= Ear training ================= */

const INTERVALS = [
  { name: 'Minor second', semis: 1 }, { name: 'Major second', semis: 2 }, { name: 'Minor third', semis: 3 }, { name: 'Major third', semis: 4 },
  { name: 'Perfect fourth', semis: 5 }, { name: 'Perfect fifth', semis: 7 }, { name: 'Major sixth', semis: 9 }, { name: 'Octave', semis: 12 },
];

export function EarTrainingPage() {
  const { t } = useApp();
  const [round, setRound] = useState(() => ({ root: 60, iv: INTERVALS[5] }));
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const play = () => playSequence([round.root, round.root + round.iv.semis], 0.6);
  const next = () => { setAnswer(null); setRound({ root: 55 + Math.floor(Math.random() * 10), iv: INTERVALS[Math.floor(Math.random() * INTERVALS.length)] }); };
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('academy.earTraining')}</span></nav>
      <PageHeader title="Interval recognition" subtitle="Listen to two notes and name the interval. Representative ear-training activity." />
      <Notice tone="demo">Generated audio (synthesised in your browser). Chord-quality, progression and melodic exercises are planned for a later phase.</Notice>
      <div className="card stack section-gap">
        <div className="row-tight"><button type="button" className="btn btn-primary btn-lg" onClick={play}><Play aria-hidden />Play interval</button><span className="small muted">Score {score.right}/{score.total}</span></div>
        <div className="grid-4" role="group" aria-label="Interval answers">
          {INTERVALS.map((iv) => (
            <button key={iv.name} type="button" className="option-card" disabled={answer !== null}
              data-state={answer === null ? undefined : iv.name === round.iv.name ? 'correct' : iv.name === answer ? 'wrong' : undefined}
              onClick={() => { setAnswer(iv.name); setScore((s) => ({ right: s.right + (iv.name === round.iv.name ? 1 : 0), total: s.total + 1 })); }}>{iv.name}</button>
          ))}
        </div>
        <div aria-live="polite">{answer && <p className={answer === round.iv.name ? 'feedback-ok' : 'feedback-no'}><b>{answer === round.iv.name ? '✓ Correct' : `✗ It was a ${round.iv.name.toLowerCase()}`}.</b> {round.iv.semis} semitones.</p>}</div>
        <div><button type="button" className="btn" onClick={next} disabled={answer === null}>{t('common.next')}</button></div>
      </div>
    </div>
  );
}

/* ================= Practice studio ================= */

export function PracticeStudioPage() {
  const { t } = useApp();
  const [bpm, setBpm] = useState(76);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const [loop, setLoop] = useState<'none' | 'verse' | 'chorus'>('none');
  const [stems, setStems] = useState({ click: true, piano: true, guitar: false, bass: true, vocal: false });
  const [speed, setSpeed] = useState(100);
  const [semis, setSemis] = useState(0);
  const songKey = parseKey('G')!;

  useEffect(() => {
    if (!running) return;
    let b = 0;
    const id = window.setInterval(() => { if (stems.click) click(b % 4 === 0); setBeat(b % 4); b++; }, 60000 / ((bpm * speed) / 100));
    return () => { window.clearInterval(id); stopAll(); };
  }, [running, bpm, speed, stems.click]);

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('academy.practiceStudio')}</span></nav>
      <PageHeader title={t('academy.practiceStudio')} subtitle="Representative interface for rehearsing with backing parts." actions={<SimulatedBadge />} />
      <Notice tone="demo" title="Simulated">The metronome works. Stems, looping and pitch-shift show the planned interface only — no recorded audio exists in Phase 1. See docs/AUDIO_ARCHITECTURE.md.</Notice>
      <div className="grid-2 section-gap">
        <section className="card stack">
          <h2 className="h-sm">Morning Light · Acoustic Worship <Badge tone="demo">Demo</Badge></h2>
          <div className="row-tight">
            <button type="button" className="btn btn-primary btn-lg" onClick={() => setRunning((r) => !r)} aria-pressed={running}>{running ? <Pause aria-hidden /> : <Play aria-hidden />}{running ? t('common.stop') : t('common.play')}</button>
            <div className="beat-dots" aria-label={`Beat ${beat + 1} of 4`} role="img">{[0, 1, 2, 3].map((b) => <span key={b} data-on={running && b === beat} data-accent={b === 0} />)}</div>
          </div>
          <div className="field"><label htmlFor="bpm">Tempo ({bpm} BPM)</label><input id="bpm" type="range" min={40} max={180} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} /></div>
          <div className="field"><label htmlFor="spd">Practice speed ({speed}%)</label><input id="spd" type="range" min={50} max={120} step={5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /></div>
          <div className="field"><span className="field-label">Loop</span>
            <div className="seg" role="group" aria-label="Loop section">{(['none', 'verse', 'chorus'] as const).map((l) => <button key={l} type="button" aria-pressed={loop === l} onClick={() => setLoop(l)}><Repeat aria-hidden />{l === 'none' ? 'Off' : l[0].toUpperCase() + l.slice(1)}</button>)}</div>
          </div>
          <div className="field">
            <span className="field-label">Pitch (simulated): {semis > 0 ? `+${semis}` : semis} → {formatKey(keyBySemitones(songKey, semis), 'unicode')}</span>
            <div className="row-tight"><button type="button" className="btn btn-icon" aria-label="Pitch down" onClick={() => setSemis((s) => Math.max(-6, s - 1))}>−</button><button type="button" className="btn btn-icon" aria-label="Pitch up" onClick={() => setSemis((s) => Math.min(6, s + 1))}>+</button></div>
          </div>
        </section>
        <section className="card stack">
          <h2 className="h-sm">Parts (stems)</h2>
          <ul className="list">
            {(Object.keys(stems) as (keyof typeof stems)[]).map((k) => (
              <li key={k} className="stem-row">
                <label className="check grow"><input type="checkbox" checked={stems[k]} onChange={(e) => setStems({ ...stems, [k]: e.target.checked })} />{k === 'click' ? 'Click (works)' : `${k[0].toUpperCase()}${k.slice(1)}`}</label>
                {k !== 'click' && <span className="xsmall muted">no audio in Phase 1</span>}
                <div className="stem-meter" aria-hidden="true"><span style={{ width: stems[k] && running ? `${40 + ((beat * 17 + k.length * 9) % 50)}%` : '0%' }} /></div>
              </li>
            ))}
          </ul>
          <p className="xsmall muted">Mute a part to play it yourself — e.g. mute piano to practise the piano part with the band.</p>
        </section>
      </div>
    </div>
  );
}

/* ================= Reference library ================= */

export function ReferencePage() {
  const { t } = useApp();
  const [q, setQ] = useState('');
  const list = useMemo(() => REFERENCE_LIBRARY.filter((g) => (g.term + g.definition).toLowerCase().includes(q.toLowerCase())), [q]);
  return (
    <div className="page page-narrow">
      <nav className="breadcrumb" aria-label="Breadcrumb"><Link to="/academy">{t('nav.academy')}</Link><ChevronRight aria-hidden width={14} /><span aria-current="page">{t('academy.reference')}</span></nav>
      <PageHeader title={t('academy.reference')} subtitle="Concepts explained briefly, linked to lessons and tools." />
      <div className="input-icon"><Search aria-hidden /><label htmlFor="ref-q" className="visually-hidden">{t('common.search')}</label><input id="ref-q" className="input" type="search" placeholder={t('common.search')} value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {list.length === 0 ? <EmptyState title={t('songbook.noResults')} /> : (
        <dl className="glossary section-gap">
          {list.map((g) => (
            <div key={g.term} className="glossary-item">
              <dt>{g.term}</dt>
              <dd>{g.definition}
                <span className="row-tight" style={{ marginTop: 6 }}>
                  {g.lessonId && <Link className="small" to={`/academy/lesson/${g.lessonId}`}><BookOpen aria-hidden width={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> Lesson</Link>}
                  {g.tool && <Link className="small" to={g.tool}>Tool</Link>}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="xsmall muted section-gap"><StatusBadge status="in-review" /> Reference entries are prototype text awaiting musical editor review.</p>
    </div>
  );
}
