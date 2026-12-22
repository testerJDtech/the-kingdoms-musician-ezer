import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Info, FlaskConical, X, Inbox, CloudOff, Cloud, CloudDownload, Loader2, RefreshCw, Ban, Clock3, CircleAlert, MoreVertical } from 'lucide-react';
import { useT } from '../../state/store';
import type { MessageKey } from '../../i18n';

/* ---------- Brand ---------- */

/** Provisional monogram: an "E" drawn from three staff-like lines. No symbolic meaning is assigned. */
export function BrandMark({ size = 36, variant = 'staff' }: { size?: number; variant?: 'staff' | 'letters' | 'chord' }) {
  if (variant === 'letters') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="9" fill="none" stroke="var(--accent)" strokeWidth="2" />
        <text x="20" y="25" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="var(--text)" fontFamily="var(--font-ui)" letterSpacing="0.5">KME</text>
      </svg>
    );
  }
  if (variant === 'chord') {
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="9" fill="var(--surface-2)" stroke="var(--border-strong)" />
        <text x="17" y="27" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--accent)" fontFamily="var(--font-ui)">E</text>
        <text x="28" y="18" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--text)" fontFamily="var(--font-ui)">zer</text>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="0" y="0" width="40" height="40" rx="10" fill="var(--accent)" />
      <rect x="11" y="9" width="4" height="22" rx="1.5" fill="var(--accent-contrast)" />
      <rect x="11" y="9" width="18" height="3.6" rx="1.5" fill="var(--accent-contrast)" />
      <rect x="11" y="18.2" width="14" height="3.6" rx="1.5" fill="var(--accent-contrast)" />
      <rect x="11" y="27.4" width="18" height="3.6" rx="1.5" fill="var(--accent-contrast)" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand-name">
      The Kingdom’s Musician {compact ? null : <span>Ezer</span>}
    </span>
  );
}

/* ---------- Badges ---------- */

export type BadgeTone = 'neutral' | 'official' | 'personal' | 'demo' | 'success' | 'info' | 'warning' | 'danger';

export function Badge({ tone = 'neutral', icon, children, title }: { tone?: BadgeTone; icon?: ReactNode; children: ReactNode; title?: string }) {
  return <span className={`badge ${tone !== 'neutral' ? `badge-${tone}` : ''}`} title={title}>{icon}{children}</span>;
}

const STATUS_TONE: Record<string, BadgeTone> = { draft: 'neutral', 'in-review': 'info', approved: 'success', published: 'success', archived: 'neutral', outline: 'neutral' };

export function StatusBadge({ status }: { status: string }) {
  const t = useT();
  const icon = status === 'published' || status === 'approved' ? <CheckCircle2 aria-hidden /> : status === 'in-review' ? <Clock3 aria-hidden /> : null;
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'} icon={icon}>{t(`status.${status}` as MessageKey)}</Badge>;
}

export function DemoBadge({ label }: { label?: string }) {
  const t = useT();
  return <Badge tone="demo" icon={<FlaskConical aria-hidden />}>{label ?? t('common.demo')}</Badge>;
}

export function SimulatedBadge() {
  const t = useT();
  return <Badge tone="demo">{t('common.simulated')}</Badge>;
}

export type OfflineState = 'online' | 'offline' | 'available' | 'not-downloaded' | 'downloading' | 'update' | 'sync-pending' | 'sync-failed' | 'restricted';

export function OfflineBadge({ state }: { state: OfflineState }) {
  const t = useT();
  const map: Record<OfflineState, [BadgeTone, ReactNode, MessageKey]> = {
    online: ['success', <Cloud aria-hidden key="i" />, 'offline.online'],
    offline: ['warning', <CloudOff aria-hidden key="i" />, 'offline.offline'],
    available: ['success', <CheckCircle2 aria-hidden key="i" />, 'offline.available'],
    'not-downloaded': ['neutral', <CloudDownload aria-hidden key="i" />, 'offline.notDownloaded'],
    downloading: ['info', <Loader2 aria-hidden key="i" className="spin" />, 'offline.downloading'],
    update: ['warning', <RefreshCw aria-hidden key="i" />, 'offline.update'],
    'sync-pending': ['info', <Clock3 aria-hidden key="i" />, 'offline.syncPending'],
    'sync-failed': ['danger', <CircleAlert aria-hidden key="i" />, 'offline.syncFailed'],
    restricted: ['neutral', <Ban aria-hidden key="i" />, 'offline.restricted'],
  };
  const [tone, icon, key] = map[state];
  return <Badge tone={tone} icon={icon}>{t(key)}</Badge>;
}

/* ---------- Notices ---------- */

export function Notice({ tone = 'info', title, children, icon }: { tone?: 'info' | 'caution' | 'success' | 'danger' | 'demo'; title?: ReactNode; children?: ReactNode; icon?: ReactNode }) {
  const defaultIcon = tone === 'caution' ? <AlertTriangle aria-hidden /> : tone === 'success' ? <CheckCircle2 aria-hidden /> : tone === 'danger' ? <CircleAlert aria-hidden /> : tone === 'demo' ? <FlaskConical aria-hidden /> : <Info aria-hidden />;
  return (
    <div className={`notice notice-${tone}`} role={tone === 'danger' ? 'alert' : undefined}>
      {icon ?? defaultIcon}
      <div>{title && <strong>{title}</strong>}{children}</div>
    </div>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({ title, children, icon, action }: { title: string; children?: ReactNode; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      {icon ?? <Inbox aria-hidden />}
      <strong>{title}</strong>
      {children && <p className="small">{children}</p>}
      {action}
    </div>
  );
}

export function LoadingRows({ rows = 3 }: { rows?: number }) {
  const t = useT();
  return (
    <div className="stack-sm" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">{t('common.loading')}</span>
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skeleton" style={{ height: 52 }} />)}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={label}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

/* ---------- Segmented control ---------- */

export function Segmented<T extends string>({ label, value, options, onChange, hideLabel = true }: {
  label: string; value: T; options: { value: T; label: ReactNode; icon?: ReactNode; title?: string }[]; onChange: (v: T) => void; hideLabel?: boolean;
}) {
  const id = useId();
  return (
    <div className="stack-sm" style={{ gap: 4 }}>
      <span id={id} className={hideLabel ? 'visually-hidden' : 'field-label'}>{label}</span>
      <div className="seg" role="group" aria-labelledby={id}>
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} title={o.title}>
            {o.icon}{o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Tabs (WAI-ARIA tabs pattern with arrow-key navigation) ---------- */

export function Tabs<T extends string>({ label, value, tabs, onChange }: { label: string; value: T; tabs: { value: T; label: ReactNode; icon?: ReactNode }[]; onChange: (v: T) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = tabs.length - 1;
    else return;
    e.preventDefault();
    onChange(tabs[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, i) => (
        <button
          key={tab.value}
          ref={(el) => { refs.current[i] = el; }}
          role="tab"
          type="button"
          id={`tab-${tab.value}`}
          aria-selected={tab.value === value}
          aria-controls={`panel-${tab.value}`}
          tabIndex={tab.value === value ? 0 : -1}
          onClick={() => onChange(tab.value)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {tab.icon}{tab.label}
        </button>
      ))}
    </div>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  return <div role="tabpanel" id={`panel-${value}`} aria-labelledby={`tab-${value}`} tabIndex={0} style={{ outline: 'none', paddingTop: 'var(--space-5)' }}>{children}</div>;
}

/* ---------- Dialog / drawer with focus management ---------- */

export function Dialog({ open, onClose, title, children, drawer = false, labelledBy, wide = false }: {
  open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; drawer?: boolean; labelledBy?: string; wide?: boolean;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const node = ref.current;
    const focusables = () => Array.from(node?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? []).filter((el) => !el.hasAttribute('disabled'));
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
      if (e.key === 'Tab') {
        const els = focusables();
        if (!els.length) return;
        const first = els[0], last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className={`dialog-backdrop ${drawer ? 'drawer' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} className="dialog" role="dialog" aria-modal="true" aria-labelledby={labelledBy ?? titleId} style={wide ? { width: 'min(760px, 96vw)' } : undefined}>
        <div className="dialog-header">
          <h2 id={titleId} style={{ fontSize: 'var(--text-lg)' }}>{title}</h2>
          <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label={t('nav.close')}><X aria-hidden /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions, children }: { eyebrow?: ReactNode; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-header">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="grow stack-sm">
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {actions && <div className="row-tight">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

/* ---------- Action menu (three-dot "more" menu, WAI-ARIA menu button pattern) ---------- */

export interface MenuItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  onSelect?: () => void;
  to?: string;
  disabled?: boolean;
  /** Small explanatory line (e.g. why an action is unavailable). */
  hint?: string;
  pressed?: boolean;
}

export function ActionMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top?: number; bottom?: number; right: number }>({ right: 8 });
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback((refocus = false) => { setOpen(false); if (refocus) btn.current?.focus(); }, []);

  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const r = btn.current.getBoundingClientRect();
    const right = Math.max(8, window.innerWidth - r.right);
    const flip = r.bottom + 220 > window.innerHeight && r.top > 220;
    setPos(flip ? { bottom: window.innerHeight - r.top + 4, right } : { top: r.bottom + 4, right });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    const outside = (e: MouseEvent) => { if (!menu.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) close(); };
    const away = () => close();
    document.addEventListener('mousedown', outside);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    return () => { document.removeEventListener('mousedown', outside); window.removeEventListener('scroll', away, true); window.removeEventListener('resize', away); };
  }, [open, close]);

  const onKey = (e: React.KeyboardEvent) => {
    const els = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); els[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); els[els.length - 1]?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'Tab') close();
  };

  return (
    <>
      <button ref={btn} type="button" className="btn btn-ghost btn-icon action-menu-trigger" aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); } }}>
        <MoreVertical aria-hidden />
      </button>
      {open && (
        <div ref={menu} id={menuId} role="menu" aria-label={label} className="action-menu" style={pos} onKeyDown={onKey}>
          {items.map((it) => {
            const inner = <>{it.icon}<span className="action-menu-text"><span>{it.label}</span>{it.hint && <span className="xsmall muted">{it.hint}</span>}</span></>;
            if (it.to && !it.disabled) {
              return <Link key={it.key} to={it.to} role="menuitem" className="action-menu-item" onClick={() => close()}>{inner}</Link>;
            }
            return (
              <button key={it.key} type="button" role="menuitem" className="action-menu-item" aria-disabled={it.disabled || undefined}
                onClick={() => { if (it.disabled) return; it.onSelect?.(); close(true); }}>{inner}</button>
            );
          })}
        </div>
      )}
    </>
  );
}
