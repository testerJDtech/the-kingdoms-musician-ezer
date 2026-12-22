import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, Moon, Sun } from 'lucide-react';
import { useApp } from '../state/store';
import { DEMO_SONGS } from '../content';
import { buildSheet } from '../content/sheet';
import {
  analyseChord, basicVoicing, formatNote, bassGuidance, capoSuggestions, chordTonePositions, formatChord, formatKey, guitarShapes, parseChord, parseKey, toNashville,
  transposeChordBySemitones,
} from '../music';
import {
  Badge, BrandMark, DemoBadge, EmptyState, LoadingRows, Notice, OfflineBadge, ProgressBar, Segmented, SimulatedBadge, StatusBadge, Tabs, TabPanel, Wordmark,
  type OfflineState,
} from '../components/ui';
import { ChordSheet } from '../components/music/ChordSheet';
import { KeyControl } from '../components/music/KeyControl';
import { BassFretboard, DiagramLegend, GuitarDiagram, PianoKeyboard, voicingMarkers } from '../components/music/Diagrams';

/* ============================================================
 * /design-review — Phase 1 review gallery.
 * Wireframes, variations, tokens, components, navigation and
 * responsive previews. Live previews are iframes of the real
 * prototype with ?embed=1 (embedded frames never write storage).
 * ============================================================ */

const SECTIONS = [
  ['overview', 'Overview & decisions'], ['discovery', 'Discovery'], ['ia', 'Information architecture'], ['wireframes', 'Low-fidelity wireframes'],
  ['variations', 'Visual variations A/B/C'], ['palette', 'Colour & contrast'], ['type', 'Typography & chord sheet'], ['brand', 'Brand concepts'],
  ['components', 'Components'], ['music', 'Music engine checks'], ['navigation', 'Navigation alternatives'], ['songbook', 'Songbook layouts'],
  ['responsive', 'Responsive layouts'], ['performance', 'Performance mode'], ['workflows', 'Restricted workflows'], ['a11y', 'Accessibility'], ['notes', 'Review notes'],
] as const;

type SectionId = (typeof SECTIONS)[number][0];
const NOTES_KEY = 'tkme.review.notes.v1';

export default function DesignReviewPage() {
  const { resolvedTheme, update } = useApp();
  const [notes, setNotes] = useState<Record<string, string>>(() => { try { return JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}'); } catch { return {}; } });
  useEffect(() => { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch { /* ignore */ } }, [notes]);
  useEffect(() => { document.title = 'Design review · The Kingdom’s Musician Ezer'; }, []);
  const note = (id: SectionId) => <ReviewNote id={id} value={notes[id] ?? ''} onChange={(v) => setNotes((n) => ({ ...n, [id]: v }))} />;

  return (
    <div className="dr">
      <a href="#dr-main" className="skip-link">Skip to content</a>
      <header className="dr-top">
        <Link to="/" className="btn btn-ghost btn-sm"><ArrowLeft aria-hidden />Prototype</Link>
        <div className="grow"><h1 className="dr-title">Design review</h1> <span className="small muted">· Phase 1 · The Kingdom’s Musician Ezer</span></div>
        <button type="button" className="btn btn-sm" onClick={() => update({ theme: resolvedTheme === 'dark' ? 'light' : 'dark' })} aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}>
          {resolvedTheme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}{resolvedTheme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </header>
      <div className="dr-layout">
        <nav className="dr-toc" aria-label="Review sections">
          <ol>{SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ol>
        </nav>
        <main id="dr-main" className="dr-main">
          <Overview />{note('overview')}
          <Discovery />{note('discovery')}
          <InformationArchitecture />{note('ia')}
          <Wireframes />{note('wireframes')}
          <Variations />{note('variations')}
          <Palette />{note('palette')}
          <Typography />{note('type')}
          <Brand />{note('brand')}
          <Components />{note('components')}
          <MusicChecks />{note('music')}
          <Navigation />{note('navigation')}
          <SongbookLayouts />{note('songbook')}
          <Responsive />{note('responsive')}
          <PerformanceReview />{note('performance')}
          <Workflows />{note('workflows')}
          <Accessibility />{note('a11y')}
          <NotesExport notes={notes} />
        </main>
      </div>
    </div>
  );
}

function Section({ id, title, intro, children }: { id: SectionId; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="dr-section" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="dr-h">{title}</h2>
      {intro && <p className="dr-intro">{intro}</p>}
      {children}
    </section>
  );
}

function ReviewNote({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <details className="dr-note" open={!!value}>
      <summary>Reviewer notes for this section{value ? ' (saved)' : ''}</summary>
      <label htmlFor={`note-${id}`} className="visually-hidden">Reviewer notes</label>
      <textarea id={`note-${id}`} className="textarea" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Notes are saved in this browser only. Export them at the end of the page." />
    </details>
  );
}

/* ---------- Scaled live frame ---------- */

function Frame({ src, width, height, title, maxScale = 1 }: { src: string; width: number; height: number; title: string; maxScale?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [avail, setAvail] = useState(width);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setAvail(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scale = Math.min(maxScale, avail / width);
  return (
    <figure className="dr-frame">
      <div ref={ref} className="dr-frame-box" style={{ height: height * scale }}>
        <iframe src={src} title={title} width={width} height={height} loading="lazy" style={{ transform: `scale(${scale})` }} />
      </div>
      <figcaption className="xsmall muted spread"><span>{title} · {width}×{height}{scale < 1 ? ` · shown at ${Math.round(scale * 100)}%` : ''}</span><a href={src.replace('embed=1&', '')} target="_blank" rel="noreferrer">Open <ExternalLink aria-hidden width={12} style={{ display: 'inline' }} /></a></figcaption>
    </figure>
  );
}

const q = (path: string, extra = '') => `${path}${path.includes('?') ? '&' : '?'}embed=1&onboarded=1${extra}`;

/* ================= Overview ================= */

function Overview() {
  return (
    <Section id="overview" title="Overview & decisions" intro="Phase 1 delivers product architecture, wireframes, the Musician’s Studio visual system and an interactive prototype. Nothing here is production infrastructure.">
      <div className="grid-3">
        <div className="card stack-sm"><h3 className="h-sm">Selected direction</h3><p className="small"><b>Variation C — Refined Learning Studio</b> for the app shell, with Variation B’s rules (larger type, 52px targets, bold weights) applied to Performance mode. <Badge tone="success">Approved by owner · 22 Dec 2026</Badge></p></div>
        <div className="card stack-sm"><h3 className="h-sm">Content honesty</h3><p className="small">Demo songs are wholly original and labelled. Songbook entries are metadata only — no chords, keys or lyrics are invented. Spiritual content is placeholders only.</p></div>
        <div className="card stack-sm"><h3 className="h-sm">Simulated</h3><p className="small">Accounts, roles, downloads, offline, notifications, stems and scripture text. Each is labelled <SimulatedBadge /> where it appears.</p></div>
      </div>
      <div className="card section-gap"><h3 className="h-sm">Key decisions (full log: docs/DESIGN_DECISIONS.md)</h3>
        <ul className="bullets small">
          <li>Chord-over-lyric layout uses structured beat anchors per language; chords are never placed with whitespace.</li>
          <li>Transposition is diatonic (letter + semitone), so qualities never change and spelling follows the target key.</li>
          <li>Nashville numbers only (never Roman numerals); minor keys numbered from the minor tonic.</li>
          <li>Piano basic voicing keeps third, seventh and named extensions; only the fifth (and RH root) may be omitted, and the UI says so.</li>
          <li>Guitar shapes are accepted only after the engine checks their sounding notes; capo is a separate display mapping.</li>
          <li>Official setlists are versioned, read-only for musicians and never overwritten by personal keys or notes.</li>
          <li>Plain CSS custom-property tokens (no CSS framework); custom typed i18n; Spanish as provisional second language plus a pseudo-locale.</li>
          <li>Mobile bottom bar: Home, Songbook, Setlists, Academy, Foundations; Library in the menu (alternatives below).</li>
        </ul>
      </div>
    </Section>
  );
}

/* ================= Discovery ================= */

function Discovery() {
  const personas = [
    ['Ama — Sunday keyboardist', 'Intermediate piano, beginner bass. Prepares the official setlist on her phone the night before; plays from a tablet on a music stand.', 'Correct key, basic voicings, clear modulations, offline reliability.'],
    ['Daniel — new guitarist', 'Complete beginner. Wants to join the band within months.', 'Capo help, validated open shapes, structured lessons, no jargon.'],
    ['Grace — worship leader', 'Plans services weekly, changes keys for singers.', 'Publish versioned setlists, communicate changes, keep musicians in sync.'],
    ['Musical editor', 'Transcribes and reviews songs.', 'Structured chord entry, validation, review workflow, provenance.'],
    ['Spiritual author', 'Writes the scripture studies.', 'An editor that never writes for them; translation and review workflow.'],
    ['Guest', 'Visitor or musician from another congregation.', 'Browse published content without an account.'],
  ];
  return (
    <Section id="discovery" title="Discovery" intro="Product brief, personas, source assessment, assumptions and risks are documented in docs/ (README links each).">
      <div className="grid-3">{personas.map(([n, d, need]) => <div key={n} className="card stack-sm"><h3 className="h-sm">{n}</h3><p className="small">{d}</p><p className="xsmall muted"><b>Needs:</b> {need}</p></div>)}</div>
      <div className="card section-gap stack-sm">
        <h3 className="h-sm">Source assessment — Songs of the Kingdom (2nd ed., 1999)</h3>
        <ul className="bullets small">
          <li>335-page image-only scan (no text layer). Every value must be read and verified by a person.</li>
          <li>Most songs are four-part (SATB) notation with an opening-pitch indication such as “Dm/D” — <b>not</b> chord charts. Chord symbols appear only in some later songs (e.g. 931–933).</li>
          <li>Sections: Psalms, Hymns, Spiritual Songs, Special Arrangements, Devotional & Children’s Songs; topical and general indexes; duplicate titles under different numbers; one index discrepancy noted (932/933).</li>
          <li>Copyright notice forbids duplication without permission; lyrics, arrangements, scores and audio therefore default to pending/restricted.</li>
        </ul>
        <p className="xsmall muted">Full assessment: docs/SONGBOOK_SOURCE.md</p>
      </div>
    </Section>
  );
}

/* ================= IA ================= */

function InformationArchitecture() {
  const tree: [string, string[]][] = [
    ['Landing & access', ['Landing: logo, slogan, create account, sign in', 'Sign in (simulated) for returning users', 'Create account → onboarding from language', 'Prototype-only skip (removed before production)']],
    ['Home', ['Playing today', 'Next service', 'Continue learning', 'Recent', 'Favourites', 'Featured study', 'Offline readiness']],
    ['Songbook', ['Search & filters', 'Song row ⋮ menu: favourite, download, learn', 'Song detail → arrangement, key, instrument, chord explorer', 'Sheet music', 'Performance mode (tap a chord → preview for your instrument)']],
    ['Setlists', ['Official (versioned, read-only) → song in setlist context → performance', 'My setlists (signed in)']],
    ['Music Academy', ['Courses & pathways → lessons', 'Reference library', 'Quizzes, exercises, ear training, practice studio']],
    ['Spiritual Foundations', ['Topics', 'Studies (author-written)']],
    ['My Library', ['Favourites, setlists, progress, bookmarks, song preferences', 'Downloads']],
    ['Secondary', ['Musical Toolkit', 'Downloads', 'Updates', 'Account', 'Settings']],
    ['Restricted', ['Worship leader', 'Musical editor', 'Spiritual author', 'Administration']],
  ];
  return (
    <Section id="ia" title="Information architecture" intro="Six primary sections, secondary tools, and role-gated workspaces. Full sitemap, journeys and screen inventory: docs/INFORMATION_ARCHITECTURE.md.">
      <div className="dr-tree">{tree.map(([h, items]) => <div key={h} className="card-flat"><b>{h}</b><ul>{items.map((i) => <li key={i} className="small">{i}</li>)}</ul></div>)}</div>
      <div className="card section-gap"><h3 className="h-sm">Primary journey: prepare and perform an official setlist</h3>
        <ol className="journey small">{['Home: “Next service” card shows a change badge', 'Official setlist: what changed (v2 → v3), rehearsal notes', 'Song in setlist context: official key A, arrangement fixed', 'Chord explorer for an unfamiliar chord → back to song', 'Private notes (never change the official setlist)', 'Download setlist (simulated)', 'Performance mode: large chords, sections, next song; updates held'].map((s) => <li key={s}>{s}</li>)}</ol>
      </div>
    </Section>
  );
}

/* ================= Wireframes ================= */

/** Tiny wireframe DSL: each row is "a|b|c"; "!" prefix = tall block, "~" = text lines, "#" = header bar. */
function Wire({ title, rows, kind = 'mobile' }: { title: string; rows: string[]; kind?: 'mobile' | 'desktop' | 'landscape' }) {
  return (
    <figure className={`wire wire-${kind}`}>
      <div className="wire-screen" role="img" aria-label={`Wireframe: ${title}. ${rows.join('. ').replace(/[!~#|]/g, ' ')}`}>
        {rows.map((r, i) => {
          const tall = r.startsWith('!'); const text = r.startsWith('~'); const head = r.startsWith('#');
          const cells = r.replace(/^[!~#]/, '').split('|');
          return (
            <div key={i} className="wire-row" data-tall={tall} data-head={head}>
              {cells.map((c, j) => <div key={j} className="wire-cell" data-text={text}>{text ? <><span /><span /><span style={{ width: '60%' }} /></> : c}</div>)}
            </div>
          );
        })}
      </div>
      <figcaption className="small">{title}</figcaption>
    </figure>
  );
}

function Wireframes() {
  return (
    <Section id="wireframes" title="Low-fidelity wireframes" intro="Structure before styling. These informed the high-fidelity screens; each links to its live counterpart in the responsive section.">
      <div className="wire-grid">
 <Wire title="Landing (mobile)" rows={['!Logo', 'App name · slogan', 'Create account', 'Sign in', 'Skip for now (prototype only)']} />
        <Wire title="Home (mobile)" rows={['#Logo|Instrument|Account', 'Greeting', '!Next service · setlist · changed badge', 'Continue learning|Featured study', '~', 'Favourites', '#Home|Songs|Sets|Learn|Faith']} />
        <Wire title="Songbook (mobile) — ⋮ menu: favourite, download, learn" rows={['#Back|Songbook|Filter', 'Search title / number / first line', 'Source chips', '!Song row: № · title · key · badges · ⋮ menu', '!Song row · ⋮', '!Song row · ⋮', '#Home|Songs|Sets|Learn|Faith']} />
        <Wire title="Song detail (mobile)" rows={['#Back|Title|★', 'Arrangement selector', 'Key −|A|+|Reset', 'Notation|View|Capo', 'Instrument strip: chords in song', '!Chord over lyric sheet', '~', 'Perform|Add to setlist']} />
        <Wire title="Official setlist (mobile)" rows={['#Back|Sunday Worship|⋯', 'Official · v3 · what changed', 'Rehearsal notes', '!1 · Song · arrangement · key', '!2 · Song · key', 'Download|Start performance']} />
        <Wire title="Lesson (mobile)" rows={['#Back|Lesson|✓', 'Objectives|Prerequisites', '~', '!Interactive keyboard / table', 'Check your understanding', 'On your instrument', 'Related lessons']} />
        <Wire title="Study (mobile)" rows={['#Back|Study|Bookmark', 'Scripture reference · translation', '!Scripture text placeholder', 'Context — awaiting author', 'Conviction — awaiting author', 'Application — awaiting author']} />
        <Wire kind="desktop" title="Song detail (desktop)" rows={['#Sidebar|Title · arrangement · key|Actions', 'Sidebar|Controls: arrangement, key, notation, instrument|!Chord sheet', 'Sidebar|Instrument strip|Chord sheet', 'Sidebar|Source & permissions|Chord sheet']} />
        <Wire kind="landscape" title="Performance (tablet landscape)" rows={['#Exit|Song 2 of 4 · title|Key|Controls', '!Column 1: verse, chorus|Column 2: bridge, chorus', '#Prev|Verse · Chorus · Bridge|Next']} />
      </div>
    </Section>
  );
}

/* ================= Variations ================= */

function Variations() {
  const [screen, setScreen] = useState<'song' | 'home' | 'setlist'>('song');
  const paths = { song: '/songbook/demo-morning-light', home: '/', setlist: '/setlists/official/sunday-2027-01-03' };
  const variants = [
    ['studio', 'A — Professional Studio', 'Restrained, technical, compact. Small radii, uppercase labels, denser cards. Strong for editors and experienced players; can feel austere for learners.'],
    ['performance', 'B — Modern Performance', 'Large type, 52px touch targets, heavy weights. Best on stage; too loud for long reading and lessons.'],
    ['learning', 'C — Refined Learning Studio (approved)', 'Serif display headings, balanced density, calm hierarchy. Supports reading lessons and studies while keeping music data in the sans UI face.'],
  ] as const;
  return (
    <Section id="variations" title="Visual variations A/B/C" intro="All three use the Musician’s Studio palette and the same components; they differ in typographic voice, density, radius and target size. Compared on the same screens with the same data.">
      <Segmented label="Screen" hideLabel={false} value={screen} onChange={setScreen} options={[{ value: 'song', label: 'Song detail' }, { value: 'home', label: 'Home' }, { value: 'setlist', label: 'Official setlist' }]} />
      <div className="dr-variants section-gap">
        {variants.map(([v, name, desc]) => (
          <div key={v} className="stack-sm">
            <h3 className="h-sm">{name}</h3>
            <Frame src={q(paths[screen], `&variant=${v}&instrument=piano`)} width={390} height={760} title={name} />
            <p className="small">{desc}</p>
          </div>
        ))}
      </div>
      <div className="table-wrap section-gap"><table className="data-table">
        <caption>Comparison against product priorities</caption>
        <thead><tr><th scope="col">Criterion</th><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th></tr></thead>
        <tbody>
          {[['Long-form reading (lessons, studies)', '●●○', '●○○', '●●●'], ['Stage readability', '●●○', '●●●', '●●○ (B rules in Performance)'], ['Information density (editors)', '●●●', '●○○', '●●○'], ['Beginner friendliness', '●○○', '●●○', '●●●'], ['Spiritual tone without decoration', '●●○', '●○○', '●●●']].map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}
        </tbody>
      </table></div>
    </Section>
  );
}

/* ================= Palette ================= */

function lum(hex: string) {
  const c = hex.replace('#', '').match(/../g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string) { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); }

const PALETTE = [
  ['Studio Black', '#111318'], ['Graphite', '#1C2028'], ['Slate', '#303744'], ['Slate strong', '#5E6879'], ['Steel', '#A3ABB8'], ['Muted Gold', '#D3A66B'],
  ['Ivory', '#F3F0E9'], ['Soft White', '#F9FAFB'], ['Studio Green', '#65AA91'], ['Muted Blue', '#829BC4'], ['Gold deep', '#7A5319'], ['Green deep', '#2A6F57'], ['Blue deep', '#3D5F99'],
];
const PAIRS: [string, string, string, string][] = [
  ['Ivory text on Studio Black', '#F3F0E9', '#111318', 'Body text (dark)'], ['Ivory on Graphite', '#F3F0E9', '#1C2028', 'Card text (dark)'],
  ['Steel on Graphite', '#A3ABB8', '#1C2028', 'Secondary text (dark)'], ['Muted Gold on Studio Black', '#D3A66B', '#111318', 'Chord symbols (dark)'],
  ['Muted Gold on Graphite', '#D3A66B', '#1C2028', 'Chords on cards'], ['Muted Blue on Studio Black', '#829BC4', '#111318', 'Nashville numbers'],
  ['Studio Green on Studio Black', '#65AA91', '#111318', 'Success'], ['Slate on Studio Black', '#303744', '#111318', 'Dividers only — not for text or control borders'],
  ['Slate strong on Graphite', '#5E6879', '#1C2028', 'Control borders (non-text 3:1)'], ['Studio Black on Muted Gold', '#111318', '#D3A66B', 'Primary button'],
  ['Studio Black on Soft White', '#111318', '#F9FAFB', 'Body text (light)'], ['Gold deep on Soft White', '#7A5319', '#F9FAFB', 'Chords (light)'],
  ['Blue deep on White', '#3D5F99', '#FFFFFF', 'Nashville (light)'], ['Green deep on Soft White', '#2A6F57', '#F9FAFB', 'Success (light)'],
];

function Palette() {
  return (
    <Section id="palette" title="Colour & contrast" intro="Confirmed Musician’s Studio palette plus derived tokens required to pass WCAG 2.2 AA. Ratios are computed live from the hex values.">
      <div className="swatches">{PALETTE.map(([n, h]) => <div key={n} className="swatch"><span style={{ background: h }} aria-hidden="true" /><b>{n}</b><code>{h}</code></div>)}</div>
      <div className="table-wrap section-gap"><table className="data-table">
        <thead><tr><th scope="col">Pair</th><th scope="col">Sample</th><th scope="col">Ratio</th><th scope="col">Result</th><th scope="col">Use</th></tr></thead>
        <tbody>{PAIRS.map(([n, fg, bg, use]) => { const r = contrast(fg, bg); const nonText = use.includes('non-text') || use.includes('Dividers'); return (
          <tr key={n}><th scope="row">{n}</th><td><span className="contrast-sample" style={{ color: fg, background: bg }}>Aa G♯m7</span></td><td className="mono">{r.toFixed(2)}:1</td>
            <td>{nonText ? (r >= 3 ? <Badge tone="success">≥ 3:1 non-text</Badge> : <Badge tone="danger">Decorative only</Badge>) : r >= 7 ? <Badge tone="success">AAA</Badge> : r >= 4.5 ? <Badge tone="success">AA</Badge> : <Badge tone="danger">Fail</Badge>}</td><td className="small">{use}</td></tr>
        ); })}</tbody>
      </table></div>
    </Section>
  );
}

/* ================= Typography ================= */

function Typography() {
  const { state } = useApp();
  const song = DEMO_SONGS[0];
  const sheet = useMemo(() => buildSheet(song, song.arrangements[1], { key: parseKey('A')!, lang: 'en' }), [song]);
  const short = { ...sheet, sections: sheet.sections.slice(0, 2) };
  return (
    <Section id="type" title="Typography & chord sheet" intro="Inter for interface and music data (tabular numerals, clear accidentals); Source Serif 4 for long reading and Variation C headings.">
      <div className="grid-2">
        <div className="card stack-sm">
          <div className="h-display" style={{ fontSize: 'var(--text-2xl)' }}>Display · Source Serif 4</div>
          <div style={{ fontSize: 'var(--text-xl)', fontWeight: 650 }}>Heading XL · Inter 650</div>
          <div style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>Heading L · Inter 600</div>
          <p>Body · Inter 400 · 16px/1.55. Accidentals render as ♯ ♭ 𝄫; numbers are tabular.</p>
          <p style={{ fontFamily: 'var(--font-reading)', fontSize: '1.1rem' }}>Reading · Source Serif 4 · used for lesson prose and studies.</p>
          <p className="small muted">Small · secondary · 14px</p>
          <p className="xsmall muted">Extra small · captions · 12.5px</p>
        </div>
        <div className="card">
          <div className="eyebrow">Live chord sheet (Morning Light, A, notation from your settings)</div>
          <ChordSheet sheet={short} notation={state.notation === 'standard' ? 'both' : state.notation} view="lyrics" />
        </div>
      </div>
    </Section>
  );
}

/* ================= Brand ================= */

function Brand() {
  return (
    <Section id="brand" title="Brand concepts" intro="Three provisional marks. None assigns symbolic meaning to “Ezer”; no affiliation with the songbook’s publisher is implied. Final brand work is deferred.">
      <div className="grid-3">
        {(['staff', 'letters', 'chord'] as const).map((v, i) => (
          <div key={v} className="card stack-sm" style={{ alignItems: 'flex-start' }}>
            <BrandMark size={64} variant={v} />
            <h3 className="h-sm">Concept {i + 1}: {v === 'staff' ? 'Staff E' : v === 'letters' ? 'Monogram' : 'Chord block'}</h3>
            <p className="small muted">{v === 'staff' ? 'An “E” formed by staff lines — musical, simple at 16px. Used in the prototype.' : v === 'letters' ? 'Typographic monogram; most neutral, weakest musical cue.' : 'Stacked chord-tone bars; distinctive but abstract.'}</p>
          </div>
        ))}
      </div>
      <div className="card section-gap row" style={{ gap: 'var(--space-8)', flexWrap: 'wrap' }}><Wordmark /><Wordmark compact /><span className="small muted">Tagline is provisional and shown with that label.</span></div>
    </Section>
  );
}

/* ================= Components ================= */

function Components() {
  const [seg, setSeg] = useState<'a' | 'b' | 'c'>('a');
  const [tab, setTab] = useState<'one' | 'two'>('one');
  const [key, setKey] = useState(parseKey('G')!);
  const chord = parseChord('Dm9');
  const shapes = guitarShapes(parseChord('Cadd9')).shapes;
  return (
    <Section id="components" title="Components" intro="Reusable components from src/components. All interactive states have visible focus (try Tab).">
      <div className="dr-comp-grid">
        <Comp title="Buttons"><div className="row-tight"><button type="button" className="btn btn-primary">Primary</button><button type="button" className="btn">Secondary</button><button type="button" className="btn btn-ghost">Ghost</button><button type="button" className="btn btn-danger">Danger</button><button type="button" className="btn" disabled>Disabled</button><button type="button" className="btn btn-sm">Small</button></div></Comp>
        <Comp title="Badges"><div className="row-tight"><Badge tone="official">Official</Badge><Badge tone="personal">Personal</Badge><DemoBadge /><SimulatedBadge /><StatusBadge status="draft" /><StatusBadge status="in-review" /><StatusBadge status="published" /><StatusBadge status="archived" /></div></Comp>
        <Comp title="Offline states"><div className="row-tight">{(['online', 'offline', 'available', 'not-downloaded', 'downloading', 'update', 'sync-pending', 'sync-failed', 'restricted'] as OfflineState[]).map((s) => <OfflineBadge key={s} state={s} />)}</div></Comp>
        <Comp title="Notices"><div className="stack-sm"><Notice tone="info" title="Info">Neutral information.</Notice><Notice tone="caution" title="Caution">Practice key differs from the official key.</Notice><Notice tone="demo" title="Demonstration">Clearly labelled demo content.</Notice></div></Comp>
        <Comp title="Segmented & tabs"><div className="stack-sm"><Segmented label="Example" value={seg} onChange={setSeg} options={[{ value: 'a', label: 'Lyrics' }, { value: 'b', label: 'Chords' }, { value: 'c', label: 'Numbers' }]} />
          <Tabs label="Example tabs" value={tab} onChange={setTab} tabs={[{ value: 'one', label: 'Official' }, { value: 'two', label: 'Personal' }]} /><TabPanel value={tab}><p className="small">Panel {tab}</p></TabPanel></div></Comp>
        <Comp title="Form fields"><div className="stack-sm"><div className="field"><label htmlFor="c-in">Label</label><input id="c-in" className="input" placeholder="Placeholder" /><span className="field-help">Help text</span></div><div className="field"><label htmlFor="c-err">Invalid</label><input id="c-err" className="input" aria-invalid="true" defaultValue="H#" /></div><label className="check"><input type="checkbox" defaultChecked />Checkbox</label></div></Comp>
        <Comp title="Key control"><KeyControl value={key} original={parseKey('G')!} onChange={setKey} id="dr-key" /></Comp>
        <Comp title="Progress, loading, empty"><div className="stack-sm"><ProgressBar value={62} label="62% complete" /><LoadingRows rows={2} /><EmptyState title="Nothing here yet">Empty-state copy explains the next step.</EmptyState></div></Comp>
        <Comp title="Piano keyboard (Dm9 basic voicing)"><div className="diagram-scroll"><PianoKeyboard from={36} to={83} markers={voicingMarkers(basicVoicing(chord))} label="Dm9 basic voicing" /></div><DiagramLegend /></Comp>
        <Comp title="Guitar diagram (validated Cadd9)"><div className="row-tight">{shapes.slice(0, 2).map((s, i) => <GuitarDiagram key={i} shape={s} title={`Cadd9 shape ${i + 1}`} />)}</div></Comp>
        <Comp title="Bass fretboard (generated)"><div className="diagram-scroll"><BassFretboard positions={chordTonePositions(parseChord('G7'), 7)} maxFret={7} label="G7 chord tones on 4-string bass" /></div></Comp>
      </div>
    </Section>
  );
}
function Comp({ title, children }: { title: string; children: ReactNode }) { return <div className="card stack-sm dr-comp"><h3 className="eyebrow">{title}</h3>{children}</div>; }

/* ================= Music engine checks ================= */

function MusicChecks() {
  const G = parseKey('G')!; const Em = parseKey('Em')!; const Bb = parseKey('Bb')!;
  const checks: [string, string, string][] = [
    ['Cmaj7 + 2 semitones', formatChord(transposeChordBySemitones(parseChord('Cmaj7'), 2), 'standard', 'ascii'), 'Dmaj7'],
    ['Dm7/G + 2 semitones', formatChord(transposeChordBySemitones(parseChord('Dm7/G'), 2), 'standard', 'ascii'), 'Em7/A'],
    ['F#m7b5 + 1 semitone', formatChord(transposeChordBySemitones(parseChord('F#m7b5'), 1), 'standard', 'ascii'), 'Gm7b5'],
    ['Dm9 notes', analyseChord(parseChord('Dm9')).tones.map((x) => formatNote(x.note)).join(' '), 'D F A C E'],
    ['Dm9 formula', analyseChord(parseChord('Dm9')).tones.map((x) => x.degree).join(' '), '1 b3 5 b7 9'],
    ['D/F# in G (Nashville)', toNashville(parseChord('D/F#'), G, { accidentals: 'ascii' }), '5/7'],
    ['Am in Em (minor key)', toNashville(parseChord('Am'), Em, { accidentals: 'ascii' }), '4m'],
    ['Capo options for B♭', capoSuggestions(Bb).slice(0, 3).map((c) => `${c.capo}:${formatKey(c.shapeKey)}`).join(' '), '1:A 3:G 6:E'],
    ['Basic Dm9 keeps 3rd, 7th, 9th', (() => { const v = basicVoicing(parseChord('Dm9')); return v.omitted.map((o) => o.degree).join(',') || 'none'; })(), '5'],
    ['Bass for G7 in C', (() => { const g = bassGuidance(parseChord('G7'), parseKey('C')!); return `${g.bassDegreeInKey} · E-string fret ${g.position.string === 0 ? g.position.fret : '?'}`; })(), '5 · E-string fret 3'],
  ];
  return (
    <Section id="music" title="Music engine checks (live)" intro="Computed now by the same engine the app uses. The full suite (npm test) covers 100+ cases including every demo chord in all 12 keys.">
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Expected</th><th scope="col">Status</th></tr></thead>
        <tbody>{checks.map(([n, got, exp]) => <tr key={n}><th scope="row">{n}</th><td className="mono">{got}</td><td className="mono">{exp}</td><td>{got === exp ? <Badge tone="success">Pass</Badge> : <Badge tone="danger">Check</Badge>}</td></tr>)}</tbody>
      </table></div>
    </Section>
  );
}

/* ================= Navigation alternatives ================= */

function Navigation() {
  const bars: [string, string[], string][] = [
    ['Approved: 5 tabs, Library in menu', ['Home', 'Songbook', 'Setlists', 'Academy', 'Foundations'], 'All three pillars reachable in one tap. Library and secondary tools in the top-bar menu.'],
    ['Alternative 1: 4 tabs + More', ['Home', 'Songbook', 'Setlists', 'Academy', 'More'], 'Larger targets, but Spiritual Foundations is hidden — conflicts with the equal-pillar principle.'],
    ['Alternative 2: 6 tabs', ['Home', 'Songs', 'Sets', 'Learn', 'Faith', 'Library'], 'Everything visible, but labels must be shortened and targets drop below 64px on 360px screens.'],
  ];
  return (
    <Section id="navigation" title="Navigation alternatives" intro="Desktop (≥1200px) shows a full sidebar; tablets (768–1199px) a labelled rail; phones the bottom bar below.">
      <div className="grid-3">{bars.map(([t, items, d]) => (
        <div key={t} className="stack-sm">
          <h3 className="h-sm">{t}</h3>
          <div className="nav-mock" role="img" aria-label={`${t}: ${items.join(', ')}`}>{items.map((i, n) => <span key={i} data-on={n === 1}>{i}</span>)}</div>
          <p className="small">{d}</p>
        </div>
      ))}</div>
    </Section>
  );
}

/* ================= Songbook layouts ================= */

function SongbookLayouts() {
  return (
    <Section id="songbook" title="Songbook layout alternatives" intro="All three are live in the Songbook (layout switch). List is the default; Table suits desktop editors; By section mirrors the printed book.">
      <div className="dr-variants">
        {(['list', 'table', 'grouped'] as const).map((l) => <Frame key={l} src={q(`/songbook?layout=${l}`)} width={l === 'table' ? 1024 : 390} height={700} title={`Songbook — ${l}`} />)}
      </div>
    </Section>
  );
}

/* ================= Responsive ================= */

const SCREENS: Record<string, string> = {
  Home: '/', Songbook: '/songbook', 'Song detail': '/songbook/demo-morning-light', 'Official setlist': '/setlists/official/sunday-2027-01-03',
  Lesson: '/academy/lesson/extended-chords', Study: '/foundations/col-3-16', Toolkit: '/toolkit/chords?chord=Dm9', Landing: '/landing', 'Sign in': '/sign-in', Onboarding: '/welcome',
};

function Responsive() {
  const [screen, setScreen] = useState('Song detail');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lang, setLang] = useState<'en' | 'es' | 'pseudo'>('en');
  const [inst, setInst] = useState<'piano' | 'guitar' | 'bass'>('piano');
  const [role, setRole] = useState<'guest' | 'musician'>('musician');
  const widths: [number, number, string][] = [[390, 844, 'Phone'], [768, 1024, 'Tablet portrait'], [1024, 768, 'Tablet landscape'], [1440, 900, 'Desktop']];
  const extra = `&theme=${theme}&lang=${lang}&instrument=${inst}&role=${role}`;
  return (
    <Section id="responsive" title="Responsive layouts" intro="The real prototype at the four required widths. Change screen, theme, language (including the long-label pseudo-locale), instrument and role.">
      <div className="dr-controls">
        <div className="field"><label htmlFor="rs-screen">Screen</label><select id="rs-screen" className="select" value={screen} onChange={(e) => setScreen(e.target.value)}>{Object.keys(SCREENS).map((s) => <option key={s}>{s}</option>)}</select></div>
        <Segmented label="Theme" hideLabel={false} value={theme} onChange={setTheme} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }]} />
        <Segmented label="Language" hideLabel={false} value={lang} onChange={setLang} options={[{ value: 'en', label: 'EN' }, { value: 'es', label: 'ES' }, { value: 'pseudo', label: 'Pseudo' }]} />
        <Segmented label="Instrument" hideLabel={false} value={inst} onChange={setInst} options={[{ value: 'piano', label: 'Piano' }, { value: 'guitar', label: 'Guitar' }, { value: 'bass', label: 'Bass' }]} />
        <Segmented label="Account" hideLabel={false} value={role} onChange={setRole} options={[{ value: 'musician', label: 'Signed in' }, { value: 'guest', label: 'Guest' }]} />
      </div>
      <div className="dr-responsive section-gap">
        {widths.map(([w, h, n]) => <Frame key={`${w}-${screen}-${extra}`} src={q(SCREENS[screen], extra)} width={w} height={h} title={`${screen} · ${n}`} />)}
      </div>
    </Section>
  );
}

/* ================= Performance ================= */

function PerformanceReview() {
  const [perf, setPerf] = useState<'dark' | 'light' | 'high-contrast'>('dark');
  const src = q('/perform/official/sunday-2027-01-03?item=0', `&perfTheme=${perf}`);
  return (
    <Section id="performance" title="Performance mode" intro="Variation B rules: large chords, 52px controls, section jump bar, previous/next song. Landscape tablets show two columns. Updates are held during performance.">
      <Segmented label="Performance appearance" hideLabel={false} value={perf} onChange={setPerf} options={[{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }, { value: 'high-contrast', label: 'High contrast' }]} />
      <div className="dr-perf section-gap">
        <Frame key={`p-${perf}`} src={src} width={390} height={844} title="Phone portrait" />
        <Frame key={`l-${perf}`} src={src} width={1180} height={820} title="Tablet landscape" />
      </div>
    </Section>
  );
}

/* ================= Workflows ================= */

function Workflows() {
  const ws: [string, string][] = [['Worship leader', '/workspace/leader?role=leader'], ['Musical editor', '/workspace/editor?role=editor'], ['Spiritual author', '/workspace/author?role=author'], ['Administration', '/workspace/admin?role=admin']];
  const [sel, setSel] = useState(0);
  return (
    <Section id="workflows" title="Restricted workflows" intro="Representative mockups, gated by the prototype role switcher (Settings). Production authorisation is server-side (deferred).">
      <div className="row-tight" role="group" aria-label="Workspace">{ws.map(([n], i) => <button key={n} type="button" className="btn btn-sm" aria-pressed={sel === i} onClick={() => setSel(i)}>{n}</button>)}</div>
      <div className="section-gap"><Frame key={sel} src={q(ws[sel][1])} width={1280} height={860} title={ws[sel][0]} /></div>
      <p className="small">Without the role: <Link to="/workspace/admin">/workspace/admin</Link> shows a “restricted workspace” message.</p>
    </Section>
  );
}

/* ================= Accessibility ================= */

function Accessibility() {
  const items = [
    'Skip link, landmark regions and one h1 per page', 'Visible focus ring on every interactive element (--focus token)', 'Tabs follow the WAI-ARIA pattern with arrow keys; dialogs trap and restore focus; Esc closes',
    'Chord buttons have spoken labels (e.g. “F sharp m7 flat 5 (7ø)”)', 'Diagrams carry text alternatives and note names; meaning never relies on colour alone (R/degree labels, shapes)',
    'Touch targets ≥ 44px (52px in Performance)', 'Text and control contrast meet AA in both themes (see palette)', 'Respects prefers-reduced-motion', 'Live regions announce quiz feedback and key changes',
    'App screens reflow without horizontal scrolling at 320 CSS px (WCAG 1.4.10) and were checked with the pseudo-locale (≈40% longer labels)',
  ];
  return (
    <Section id="a11y" title="Accessibility" intro="Target: WCAG 2.2 AA. Automated and manual checks are recorded in README → Verification.">
      <ul className="checklist">{items.map((i) => <li key={i}>✓ {i}</li>)}</ul>
    </Section>
  );
}

/* ================= Notes export ================= */

function NotesExport({ notes }: { notes: Record<string, string> }) {
  const count = Object.values(notes).filter(Boolean).length;
  const exportNotes = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), notes }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ezer-design-review-notes.json'; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <section id="notes" className="dr-section" aria-labelledby="notes-h">
      <h2 id="notes-h" className="dr-h">Review notes</h2>
      <p className="dr-intro">{count} section{count === 1 ? '' : 's'} with notes. Notes stay in this browser until exported.</p>
      <button type="button" className="btn btn-primary" onClick={exportNotes} disabled={!count}><Download aria-hidden />Export notes (JSON)</button>
    </section>
  );
}
