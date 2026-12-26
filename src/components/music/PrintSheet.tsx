import { createPortal } from 'react-dom';
import { formatKey, type Chord } from '../../music';
import type { SongSheet } from '../../content/sheet';
import type { NotationPref } from '../../state/store';
import { useT } from '../../state/store';
import type { MessageKey } from '../../i18n';
import { ChordSheet } from './ChordSheet';

/**
 * Print-only rendering of the current sheet (hidden on screen; shown by `@media print`).
 * It reuses ChordSheet so the PDF matches the on-screen notation choice (chord symbols,
 * Nashville numbers, or both) and keeps beat-anchored alignment of chords over lyrics.
 */
export function PrintSheet({ sheet, notation, display, capo }: { sheet: SongSheet; notation: NotationPref; display?: (c: Chord) => Chord; capo: number }) {
  const t = useT();
  const { song, arrangement } = sheet;
  return createPortal(
    <div className="print-root" aria-hidden="true">
      <header className="print-head">
        <h1>{song.displayNumber} · {song.title}</h1>
        <p>
          {t('song.exportKey', { key: formatKey(sheet.key, 'unicode') })}
          {display && capo > 0 ? ` · ${t('song.exportCapo', { capo })}` : ''}
          {' · '}{t('song.exportNotation', { notation: t(`notation.${notation}` as MessageKey) })}
          {' · '}{arrangement.name}
        </p>
        {song.demoNotice && <p className="print-demo">{song.demoNotice}</p>}
      </header>
      <ChordSheet sheet={sheet} notation={notation} view="lyrics" display={display} />
      <footer className="print-foot">{t('song.exportFooter')}</footer>
    </div>,
    document.body,
  );
}
