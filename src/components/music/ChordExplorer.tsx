import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, GraduationCap } from 'lucide-react';
import {
  type Chord, type Key, analyseChord, basicVoicing, bassGuidance, chordTonePositions, formatChord, formatKey, formatNote,
  guitarShapes, pianoVoicings, spellPitchClass, toNashville, pitchClass, mod,
} from '../../music';
import type { InstrumentId } from '../../content/types';
import { LESSONS } from '../../content/academy';
import { playNotes } from '../../lib/audio';
import { useApp } from '../../state/store';
import { Badge, Notice, Tabs, TabPanel } from '../ui';
import { BassFretboard, DiagramLegend, GuitarDiagram, PianoKeyboard, shapeNoteNames, voicingMarkers } from './Diagrams';

/** Lessons relevant to a chord quality (used to connect Songbook ↔ Academy). */
function relatedLessonIds(chord: Chord): string[] {
  const ids = ['nashville-number-system'];
  if (/7|9|11|13|6|add|sus/.test(chord.suffix)) ids.unshift('extended-chords');
  else ids.push('major-scale');
  return ids;
}

/** `compact` omits links that leave the page (used in performance mode so the performer never loses their place). */
export function ChordExplorer({ chord, songKey, instrument, onInstrument, compact = false }: { chord: Chord; songKey?: Key; instrument: InstrumentId; onInstrument?: (i: InstrumentId) => void; compact?: boolean }) {
  const { t, state } = useApp();
  const a = useMemo(() => analyseChord(chord), [chord]);
  const voicings = useMemo(() => pianoVoicings(chord), [chord]);
  const [voicingId, setVoicingId] = useState(() => (state.voicing === 'advanced' ? voicings.find((v) => v.complexity === 'advanced')?.id : undefined) ?? 'basic');
  const voicing = voicings.find((v) => v.id === voicingId) ?? basicVoicing(chord);
  const shapes = useMemo(() => guitarShapes(chord), [chord]);
  const positions = useMemo(() => chordTonePositions(chord, 12), [chord]);
  const guidance = songKey ? bassGuidance(chord, songKey) : null;
  const tonePcs = new Map(a.tones.map((tn) => [pitchClass(tn.note), tn.note]));
  const spell = (midi: number) => tonePcs.get(mod(midi, 12)) ?? (chord.bass && pitchClass(chord.bass) === mod(midi, 12) ? chord.bass : spellPitchClass(midi));
  const name = formatChord(chord);

  const play = () => playNotes([...voicing.leftHand, ...voicing.rightHand].map((n) => n.midi));

  return (
    <div className="stack">
      <div className="spread" style={{ alignItems: 'flex-end' }}>
        <div>
          <div className="chord-title">{name}</div>
          <div className="muted" style={{ marginTop: 6 }}>{a.qualityName}{chord.bass ? ` · bass ${formatNote(chord.bass, 'unicode')}` : ''}</div>
          {songKey && <div className="small" style={{ color: 'var(--nashville)', fontWeight: 700, marginTop: 4 }}>{t('chord.inKey', { key: formatKey(songKey, 'unicode'), number: toNashville(chord, songKey) })}</div>}
        </div>
        <button type="button" className="btn" onClick={play}><Volume2 aria-hidden />{t('chord.listen')}</button>
      </div>

      <div className="stack-sm">
        <div className="eyebrow">{t('chord.notes')} · {t('chord.formula')}</div>
        <div className="tone-list">
          {a.tones.map((tn) => (
            <div className="tone" key={tn.degree}>
              <b>{formatNote(tn.note, 'unicode')}</b>
              <small>{tn.degree.replace('bb', '𝄫').replace('b', '♭').replace('#', '♯')}</small>
            </div>
          ))}
        </div>
        <p className="xsmall muted">Formula: {a.tones.map((x) => x.degree).join(' – ')} · Generated demo audio (synthesised in the browser)</p>
      </div>

      <Tabs<InstrumentId>
        label={t('song.instrument')}
        value={instrument}
        onChange={(i) => onInstrument?.(i)}
        tabs={[
          { value: 'piano', label: t('instruments.pianoShort') },
          { value: 'guitar', label: t('instruments.guitarShort') },
          { value: 'bass', label: t('instruments.bassShort') },
        ]}
      />

      {instrument === 'piano' && (
        <TabPanel value="piano">
          <div className="stack">
            <div className="field">
              <label htmlFor="voicing-select">{t('chord.voicings')}</label>
              <select id="voicing-select" className="select" value={voicing.id} onChange={(e) => setVoicingId(e.target.value)}>
                {voicings.map((v) => <option key={v.id} value={v.id}>{v.name}{v.complexity === 'advanced' ? ' (advanced)' : ''}</option>)}
              </select>
              <span className="field-help">{voicing.description}</span>
            </div>
            <PianoKeyboard from={36} to={83} markers={voicingMarkers(voicing)} label={`${name}, ${voicing.name}: left hand ${voicing.leftHand.map((n) => formatNote(n.note)).join(' ')}, right hand ${voicing.rightHand.map((n) => formatNote(n.note)).join(' ')}`} />
            <DiagramLegend />
            <div className="grid-2">
              <div><div className="eyebrow">{t('chord.leftHand')}</div><p>{voicing.leftHand.map((n) => `${formatNote(n.note, 'unicode')} (${n.degree === 'bass' ? 'bass' : n.degree})`).join(', ')}</p></div>
              <div><div className="eyebrow">{t('chord.rightHand')}</div><p>{voicing.rightHand.map((n) => `${formatNote(n.note, 'unicode')} (${n.degree})`).join(', ')}</p></div>
            </div>
            {voicing.omitted.length > 0 && (
              <Notice tone="info" title={t('chord.omitted')}>
                <ul style={{ paddingLeft: 18 }}>{voicing.omitted.map((o) => <li key={o.degree}><b>{o.degree}</b>: {o.reason}</li>)}</ul>
              </Notice>
            )}
            <p className="small muted">{t('chord.fingering')}: RH {voicing.fingering.right.join('-')} · LH {voicing.fingering.left.join('-')}</p>
          </div>
        </TabPanel>
      )}

      {instrument === 'guitar' && (
        <TabPanel value="guitar">
          <div className="stack">
            {shapes.bassOmitted && <Notice tone="caution">{t('chord.bassOmitted', { bass: formatNote(chord.bass!, 'unicode'), chord: formatChord({ root: chord.root, suffix: chord.suffix }) })}</Notice>}
            {shapes.shapes.length === 0
              ? <Notice tone="caution">{t('chord.noShape')}</Notice>
              : (
                <div className="row" style={{ alignItems: 'flex-start', gap: 'var(--space-5)' }}>
                  {shapes.shapes.slice(0, 4).map((s, i) => (
                    <div key={i} className="stack-sm" style={{ alignItems: 'center' }}>
                      <GuitarDiagram shape={s} title={`${name} — ${s.label}`} noteNames={shapeNoteNames(s, spell)} />
                      <span className="xsmall muted">{s.label}</span>
                    </div>
                  ))}
                </div>
              )}
            <p className="xsmall muted">Every diagram is validated against its sounding notes in standard tuning. Numbers on dots are suggested fingers (T = thumb).</p>
          </div>
        </TabPanel>
      )}

      {instrument === 'bass' && (
        <TabPanel value="bass">
          <div className="stack">
            <Badge tone="info">{t('chord.generated')}</Badge>
            {guidance && (
              <p>
                {t('chord.bassNote')}: <b>{formatNote(guidance.bassNote, 'unicode')}</b> (degree {guidance.bassDegreeInKey} in {formatKey(songKey!, 'unicode')}).
                {' '}Suggested: {['E', 'A', 'D', 'G'][guidance.position.string]} string, fret {guidance.position.fret}.
              </p>
            )}
            <div className="table-wrap"><BassFretboard positions={positions} label={`Bass fretboard showing ${name} chord tones`} highlight={guidance?.position} /></div>
            <DiagramLegend />
          </div>
        </TabPanel>
      )}

      {!compact && <div className="stack-sm">
        <div className="eyebrow">{t('chord.lessons')}</div>
        <div className="row-tight">
          {relatedLessonIds(chord).map((id) => {
            const l = LESSONS.find((x) => x.id === id)!;
            return <Link key={id} className="btn btn-sm" to={`/academy/lesson/${id}`}><GraduationCap aria-hidden />{l.title}</Link>;
          })}
          <Link className="btn btn-sm btn-ghost" to={`/toolkit/chords?chord=${encodeURIComponent(formatChord(chord, 'standard', 'ascii'))}`}>Chord dictionary</Link>
        </div>
      </div>}
    </div>
  );
}
