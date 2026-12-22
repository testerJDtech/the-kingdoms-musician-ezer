import { useId } from 'react';
import {
  type GuitarShape, type Note, type PianoVoicing, BASS_STRING_NAMES_4, BASS_TUNING_4, STRING_NAMES, STANDARD_TUNING,
  type FretPosition, formatNote, mod, spellPitchClass,
} from '../../music';

/* =====================================================================
 * Piano keyboard (SVG).
 * Note functions are shown by SHAPE and TEXT, not colour alone:
 *  - root: gold circle labelled "R"
 *  - other chord tones: ivory circle labelled with the degree (3, b7, 9…)
 *  - left-hand bass note: blue rounded square labelled "B"
 * ===================================================================== */

const WHITE_PCS = [0, 2, 4, 5, 7, 9, 11];
/** Black keys are centred on the boundary between their neighbouring white keys. */
const BLACK_BOUNDARY: Record<number, number> = { 1: 1, 3: 2, 6: 4, 8: 5, 10: 6 };

export interface KeyMarker { midi: number; label: string; kind: 'root' | 'tone' | 'bass'; name?: string }

export function PianoKeyboard({
  from = 48, to = 83, markers = [], selected = [], onKeyPress, label, showNames = false, height = 120, spelling,
}: {
  from?: number; to?: number; markers?: KeyMarker[]; selected?: number[]; onKeyPress?: (midi: number) => void;
  label: string; showNames?: boolean; height?: number; spelling?: 'sharp' | 'flat';
}) {
  const ww = 24;
  const startWhite = whiteIndex(from);
  const endWhite = whiteIndex(to);
  const whites = endWhite - startWhite + 1;
  const width = whites * ww;
  const keys: { midi: number; black: boolean; x: number }[] = [];
  for (let m = from; m <= to; m++) {
    const pc = mod(m, 12);
    const octave = Math.floor(m / 12);
    if (WHITE_PCS.includes(pc)) keys.push({ midi: m, black: false, x: (whiteIndex(m) - startWhite) * ww });
    else keys.push({ midi: m, black: true, x: (octave * 7 + BLACK_BOUNDARY[pc] - startWhite) * ww - ww * 0.31 });
  }
  const interactive = Boolean(onKeyPress);
  const markerFor = (midi: number) => markers.find((k) => k.midi === midi);
  const nameOf = (midi: number) => formatNote(spellPitchClass(midi, spelling ?? 'flat'), 'unicode');
  const render = (k: (typeof keys)[number]) => {
    const marker = markerFor(k.midi);
    const isSel = selected.includes(k.midi);
    const w = k.black ? ww * 0.62 : ww;
    const h = k.black ? height * 0.62 : height;
    const cx = k.x + w / 2;
    const cy = k.black ? h - 14 : h - 16;
    const label = `${nameOf(k.midi)}${marker ? `, ${marker.kind === 'root' ? 'root' : marker.kind === 'bass' ? 'bass note' : `degree ${marker.label}`}` : ''}${isSel ? ', selected' : ''}`;
    return (
      <g
        key={k.midi}
        className="kb-key"
        data-selected={isSel}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? label : undefined}
        aria-pressed={interactive ? isSel : undefined}
        onClick={interactive ? () => onKeyPress!(k.midi) : undefined}
        onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onKeyPress!(k.midi); } } : undefined}
      >
        <rect className={k.black ? 'kb-black' : 'kb-white'} x={k.x} y={0} width={w} height={h} rx={3} />
        {showNames && !k.black && <text className="kb-name" x={cx} y={height - 4} fill="var(--studio-black)">{nameOf(k.midi)}</text>}
        {marker && (marker.kind === 'bass'
          ? <rect className="kb-marker bass" x={cx - 9} y={cy - 9} width={18} height={18} rx={4} />
          : <circle className={`kb-marker ${marker.kind}`} cx={cx} cy={cy} r={9.5} />)}
        {marker && <text className="kb-label" x={cx} y={cy}>{marker.kind === 'root' ? 'R' : marker.kind === 'bass' ? 'B' : marker.label.replace('b', '♭').replace('#', '♯')}</text>}
      </g>
    );
  };
  return (
    <svg className="diagram" viewBox={`-1 -1 ${width + 2} ${height + 2}`} role={interactive ? 'group' : 'img'} aria-label={label} style={{ width: '100%', maxWidth: width * 1.6 }}>
      {keys.filter((k) => !k.black).map(render)}
      {keys.filter((k) => k.black).map(render)}
    </svg>
  );
}

function whiteIndex(midi: number): number {
  const pc = mod(midi, 12);
  const oct = Math.floor(midi / 12);
  const idx = WHITE_PCS.indexOf(pc);
  return oct * 7 + (idx >= 0 ? idx : WHITE_PCS.indexOf(pc - 1));
}

export function voicingMarkers(v: PianoVoicing): KeyMarker[] {
  return [
    ...v.leftHand.map((n) => ({ midi: n.midi, label: n.degree, kind: 'bass' as const })),
    ...v.rightHand.map((n) => ({ midi: n.midi, label: n.degree, kind: (n.role === 'root' ? 'root' : 'tone') as 'root' | 'tone' })),
  ];
}

/* =====================================================================
 * Guitar chord diagram (vertical, low E on the left).
 * ===================================================================== */

export function GuitarDiagram({ shape, title, noteNames, width = 150 }: { shape: GuitarShape; title: string; noteNames?: (string | null)[]; width?: number }) {
  const id = useId();
  const fretted = shape.frets.filter((f): f is number => f !== null && f > 0);
  const maxFret = fretted.length ? Math.max(...fretted) : 0;
  const minFret = fretted.length ? Math.min(...fretted) : 0;
  const base = maxFret <= 4 ? 1 : minFret;
  const frets = 5;
  const sx = 22, sy = 36, gap = 20, fh = 24;
  const w = sx * 2 + gap * 5;
  const h = sy + fh * frets + 34;
  const desc = shape.frets.map((f, i) => `${STRING_NAMES[i]} string ${f === null ? 'muted' : f === 0 ? 'open' : `fret ${f}${shape.fingers[i] ? `, finger ${shape.fingers[i]}` : ''}`}`).join('; ');
  return (
    <figure style={{ margin: 0 }}>
      <svg className="diagram" viewBox={`0 0 ${w} ${h}`} width={width} role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{desc}</desc>
        {base === 1 ? <line className="fb-nut" x1={sx} x2={sx + gap * 5} y1={sy} y2={sy} /> : <text className="fb-label" x={sx - 12} y={sy + fh / 2 + 4} style={{ fontSize: 11, fontWeight: 700 }}>{base}fr</text>}
        {Array.from({ length: frets + 1 }, (_, i) => <line key={`f${i}`} className="fb-fret" x1={sx} x2={sx + gap * 5} y1={sy + i * fh} y2={sy + i * fh} />)}
        {Array.from({ length: 6 }, (_, i) => <line key={`s${i}`} className="fb-string" x1={sx + i * gap} x2={sx + i * gap} y1={sy} y2={sy + fh * frets} strokeWidth={1 + (5 - i) * 0.25} />)}
        {shape.barre && (
          <rect x={sx + shape.barre.fromString * gap - 8} y={sy + (shape.barre.fret - base) * fh + fh / 2 - 8} width={(shape.barre.toString - shape.barre.fromString) * gap + 16} height={16} rx={8} className="fb-dot" opacity={0.9} />
        )}
        {shape.frets.map((f, i) => {
          const x = sx + i * gap;
          if (f === null) return <g key={i}><line className="fb-mute" x1={x - 5} x2={x + 5} y1={sy - 17} y2={sy - 7} /><line className="fb-mute" x1={x + 5} x2={x - 5} y1={sy - 17} y2={sy - 7} /></g>;
          if (f === 0) return <circle key={i} className="fb-open" cx={x} cy={sy - 12} r={5.5} />;
          const y = sy + (f - base) * fh + fh / 2;
          const finger = shape.fingers[i];
          return (
            <g key={i}>
              <circle className="fb-dot" cx={x} cy={y} r={8.5} />
              {finger && <text className="fb-dot-text" x={x} y={y} style={{ fill: 'var(--bg)' }}>{finger}</text>}
            </g>
          );
        })}
        {noteNames && noteNames.map((n, i) => n && <text key={`n${i}`} className="fb-label" x={sx + i * gap} y={sy + fh * frets + 16}>{n}</text>)}
        {!noteNames && STRING_NAMES.map((n, i) => <text key={`n${i}`} className="fb-label" x={sx + i * gap} y={sy + fh * frets + 16}>{n}</text>)}
      </svg>
    </figure>
  );
}

export function shapeNoteNames(shape: GuitarShape, spell: (midi: number) => Note): (string | null)[] {
  return shape.frets.map((f, i) => (f === null ? null : formatNote(spell(STANDARD_TUNING[i] + f), 'unicode')));
}

/* =====================================================================
 * Bass fretboard (horizontal, 4 strings; G on top as seen by the player).
 * Target (bass) notes are squares labelled "B"/"R"; other chord tones are
 * circles labelled with their degree.
 * ===================================================================== */

export function BassFretboard({ positions, maxFret = 12, label, highlight }: { positions: FretPosition[]; maxFret?: number; label: string; highlight?: FretPosition }) {
  const fw = 44, sh = 26, ox = 34, oy = 18;
  const strings = BASS_TUNING_4.length;
  const w = ox + fw * (maxFret + 0.5);
  const h = oy * 2 + sh * (strings - 1) + 16;
  const yOf = (s: number) => oy + (strings - 1 - s) * sh;
  const xOf = (f: number) => (f === 0 ? ox - 16 : ox + (f - 0.5) * fw);
  return (
    <svg className="diagram" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} style={{ width: '100%', minWidth: 520 }}>
      {[3, 5, 7, 9, 12].filter((f) => f <= maxFret).map((f) => <circle key={f} className="fb-inlay" cx={ox + (f - 0.5) * fw} cy={oy + sh * 1.5} r={f === 12 ? 7 : 6} />)}
      <line className="fb-nut" x1={ox} x2={ox} y1={oy - 6} y2={oy + sh * (strings - 1) + 6} />
      {Array.from({ length: maxFret }, (_, i) => <line key={i} className="fb-fret" x1={ox + (i + 1) * fw} x2={ox + (i + 1) * fw} y1={oy - 6} y2={oy + sh * (strings - 1) + 6} />)}
      {BASS_STRING_NAMES_4.map((n, s) => (
        <g key={n}>
          <line className="fb-string" x1={ox} x2={w} y1={yOf(s)} y2={yOf(s)} strokeWidth={1.2 + (strings - s) * 0.5} />
          <text className="fb-label" x={10} y={yOf(s) + 4}>{n}</text>
        </g>
      ))}
      {Array.from({ length: maxFret }, (_, i) => <text key={`l${i}`} className="fb-label" x={ox + (i + 0.5) * fw} y={h - 2}>{i + 1}</text>)}
      {positions.map((p) => {
        const x = xOf(p.fret), y = yOf(p.string);
        const isHi = highlight && highlight.string === p.string && highlight.fret === p.fret;
        return (
          <g key={`${p.string}-${p.fret}`}>
            {p.isTarget
              ? <rect x={x - 10} y={y - 10} width={20} height={20} rx={4} className="kb-marker bass" style={isHi ? { stroke: 'var(--focus)', strokeWidth: 3 } : undefined} />
              : <circle cx={x} cy={y} r={9.5} className={`kb-marker ${p.degree === '1' ? 'root' : 'tone'}`} />}
            <text className="kb-label" x={x} y={y}>{p.isTarget ? (p.degree === '1' ? 'R' : 'B') : p.degree.replace('b', '♭').replace('#', '♯')}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function DiagramLegend() {
  return (
    <div className="legend" aria-hidden="true">
      <span><i className="root">R</i>Root</span>
      <span><i className="chordtone">3</i>Chord tone (degree)</span>
      <span><i className="bass">B</i>Bass / left hand</span>
    </div>
  );
}
