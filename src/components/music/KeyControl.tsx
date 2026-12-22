import { Minus, Plus, RotateCcw } from 'lucide-react';
import { type Key, allKeys, formatKey, keyBySemitones, keysEqual, parseKey, semitoneDistance } from '../../music';
import { useT } from '../../state/store';

/** Performance-key control: target key selection, ± semitone, reset. */
export function KeyControl({ value, original, onChange, resetLabel, id = 'perf-key', compact = false }: {
  value: Key; original: Key; onChange: (k: Key) => void; resetLabel?: string; id?: string; compact?: boolean;
}) {
  const t = useT();
  const keys = allKeys(original.mode);
  const diff = semitoneDistance(original, value);
  return (
    <div className="stack-sm" style={{ gap: 4 }}>
      {!compact && <label htmlFor={id} className="field-label">{t('song.performanceKey')}</label>}
      <div className="row-tight" style={{ flexWrap: 'nowrap' }}>
        <button type="button" className="btn btn-icon" onClick={() => onChange(keyBySemitones(value, -1))} aria-label={t('song.down')}><Minus aria-hidden /></button>
        <select id={id} className="select" style={{ width: 96, fontWeight: 700 }} value={formatKey(value)} onChange={(e) => onChange(parseKey(e.target.value)!)} aria-label={compact ? t('song.performanceKey') : undefined}>
          {keys.map((k) => <option key={formatKey(k)} value={formatKey(k)}>{formatKey(k, 'unicode')}{keysEqual(k, original) ? ' •' : ''}</option>)}
        </select>
        <button type="button" className="btn btn-icon" onClick={() => onChange(keyBySemitones(value, 1))} aria-label={t('song.up')}><Plus aria-hidden /></button>
        <button type="button" className="btn btn-ghost btn-icon" onClick={() => onChange(original)} disabled={keysEqual(value, original)} aria-label={resetLabel ?? t('song.resetKey')} title={resetLabel ?? t('song.resetKey')}><RotateCcw aria-hidden /></button>
      </div>
      {!compact && <span className="field-help mono" aria-live="polite">{diff === 0 ? '±0' : diff > 0 ? `+${diff}` : diff} semitones · • = {formatKey(original, 'unicode')}</span>}
    </div>
  );
}
