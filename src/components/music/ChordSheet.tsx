import { Fragment } from 'react';
import { ArrowUpRight, Repeat } from 'lucide-react';
import { type Chord, type Key, formatChord, formatKey, toNashville } from '../../music';
import type { ChordEvent, SheetSection, SongSheet } from '../../content/sheet';
import type { NotationPref } from '../../state/store';
import { useT } from '../../state/store';
import type { MessageKey } from '../../i18n';

export interface ChordSheetProps {
  sheet: SongSheet;
  notation: NotationPref;
  view: 'lyrics' | 'chords';
  onChord?: (chord: Chord, key: Key) => void;
  /** Maps a sounding chord to the chord that should be displayed (e.g. capo shapes). */
  display?: (chord: Chord) => Chord;
  sectionRefs?: (flowId: string, el: HTMLElement | null) => void;
  columns?: boolean;
}

export function ChordLabel({ chord, sectionKey, notation, display }: { chord: Chord; sectionKey: Key; notation: NotationPref; display?: (c: Chord) => Chord }) {
  const shown = display ? display(chord) : chord;
  const name = formatChord(shown, notation === 'jazz' ? 'jazz' : 'standard');
  const nns = toNashville(chord, sectionKey);
  if (notation === 'nashville') return <span className="nns" style={{ color: 'var(--nashville)', fontSize: '1em' }}>{nns}</span>;
  if (notation === 'both') return <><span>{name}</span><span className="nns">{nns}</span></>;
  return <span>{name}</span>;
}

function chordAria(chord: Chord, sectionKey: Key, display?: (c: Chord) => Chord): string {
  const shown = display ? display(chord) : chord;
  const spoken = formatChord(shown, 'standard', 'ascii').replace(/#/g, ' sharp').replace(/b(?=\d|$|\/|m|s|a|d)/g, ' flat');
  return `${spoken} (${toNashville(chord, sectionKey, { accidentals: 'ascii' })}). Open chord explorer`;
}

function ChordButton({ ev, sectionKey, notation, onChord, display }: { ev: ChordEvent; sectionKey: Key; notation: NotationPref; onChord?: ChordSheetProps['onChord']; display?: ChordSheetProps['display'] }) {
  return (
    <button type="button" className="chord-btn" onClick={() => onChord?.(ev.chord, sectionKey)} aria-label={chordAria(ev.chord, sectionKey, display)}>
      <ChordLabel chord={ev.chord} sectionKey={sectionKey} notation={notation} display={display} />
    </button>
  );
}

export function SectionHeading({ section }: { section: SheetSection }) {
  const t = useT();
  const name = section.label ?? `${t(`section.${section.type}` as MessageKey)}${section.number ? ` ${section.number}` : ''}`;
  return (
    <div className="sheet-section-head">
      <h3 className="section-label" data-type={section.type}>{name}</h3>
      {section.repeat && <span className="badge" aria-label={`Repeat ${section.repeat} times`}><Repeat aria-hidden />{t('song.repeat', { n: section.repeat })}</span>}
      {section.keyChange && <span className="key-change"><ArrowUpRight aria-hidden />{t('song.keyChange', { key: formatKey(section.key, 'unicode') })}</span>}
      {section.cue && <span className="section-cue">{section.cue}</span>}
    </div>
  );
}

export function ChordSheet({ sheet, notation, view, onChord, display, sectionRefs, columns }: ChordSheetProps) {
  const t = useT();
  return (
    <div className="sheet">
      <div className={columns ? 'sheet-columns' : undefined}>
        {sheet.sections.map((section) => (
          <section key={section.flowId} className="sheet-section" ref={(el) => sectionRefs?.(section.flowId, el)} id={`sec-${section.flowId}`} aria-label={section.label ?? section.type}>
            <SectionHeading section={section} />
            {section.lines.map((line, li) => {
              if (view === 'chords' || line.instrumental) {
                return (
                  <div key={li} className="sheet-bars" role="group" aria-label={line.instrumental ? t('song.instrumental') : undefined}>
                    {line.bars.map((bar, bi) => (
                      <div className="bar" key={bi}>
                        {bar.slots.every((s, i) => i === 0 || s === null) && bar.slots[0]
                          ? <ChordButton ev={bar.slots[0]} sectionKey={section.key} notation={notation} onChord={onChord} display={display} />
                          : bar.slots.map((slot, si) => slot
                            ? <ChordButton key={si} ev={slot} sectionKey={section.key} notation={notation} onChord={onChord} display={display} />
                            : <span key={si} className="beat-dot" aria-hidden="true">·</span>)}
                      </div>
                    ))}
                  </div>
                );
              }
              return (
                <p key={li} className="sheet-line">
                  {line.segments.map((seg, si) => (
                    <span key={si} className="seg-unit" data-midword={seg.midWord}>
                      <span className="seg-chords">
                        {seg.chords.map((ev, ci) => (
                          <Fragment key={ci}><ChordButton ev={ev} sectionKey={section.key} notation={notation} onChord={onChord} display={display} /></Fragment>
                        ))}
                      </span>
                      <span className="seg-text">{seg.text || '\u00a0'}<span className="extender" aria-hidden="true" /></span>
                    </span>
                  ))}
                </p>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
