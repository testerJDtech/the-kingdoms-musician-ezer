import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home, Music2, ListMusic, GraduationCap, BookOpenText, Library, Wrench, Download, Bell, Settings, UserRound,
  Users, PenLine, FileMusic, ShieldCheck, Menu, Piano, Guitar, CloudOff, Cloud, LayoutPanelTop, FlaskConical,
} from 'lucide-react';
import { useApp, type RoleId } from '../../state/store';
import type { MessageKey } from '../../i18n';
import type { InstrumentId } from '../../content/types';
import { BrandMark, Dialog, Wordmark } from '../ui';

interface NavItem { to: string; icon: ReactNode; label: MessageKey; short?: MessageKey; role?: RoleId }

export const PRIMARY_NAV: NavItem[] = [
  { to: '/', icon: <Home aria-hidden />, label: 'nav.home' },
  { to: '/songbook', icon: <Music2 aria-hidden />, label: 'nav.songbook' },
  { to: '/setlists', icon: <ListMusic aria-hidden />, label: 'nav.setlists' },
  { to: '/academy', icon: <GraduationCap aria-hidden />, label: 'nav.academy', short: 'nav.academyShort' },
  { to: '/foundations', icon: <BookOpenText aria-hidden />, label: 'nav.foundations', short: 'nav.foundationsShort' },
  { to: '/library', icon: <Library aria-hidden />, label: 'nav.library', short: 'nav.libraryShort' },
];

export const SECONDARY_NAV: NavItem[] = [
  { to: '/toolkit', icon: <Wrench aria-hidden />, label: 'nav.toolkit' },
  { to: '/library/downloads', icon: <Download aria-hidden />, label: 'nav.downloads' },
  { to: '/updates', icon: <Bell aria-hidden />, label: 'nav.notifications' },
  { to: '/settings', icon: <Settings aria-hidden />, label: 'nav.settings' },
];

export const RESTRICTED_NAV: NavItem[] = [
  { to: '/workspace/leader', icon: <Users aria-hidden />, label: 'nav.leader', role: 'leader' },
  { to: '/workspace/editor', icon: <FileMusic aria-hidden />, label: 'nav.editor', role: 'editor' },
  { to: '/workspace/author', icon: <PenLine aria-hidden />, label: 'nav.author', role: 'author' },
  { to: '/workspace/admin', icon: <ShieldCheck aria-hidden />, label: 'nav.admin', role: 'admin' },
];

/** Mobile bottom bar: five items; Library and everything else live in the menu drawer. */
const BOTTOM_NAV = PRIMARY_NAV.slice(0, 5);

function NavItemLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { t } = useApp();
  return (
    <NavLink to={item.to} end={item.to === '/' || item.to === '/library'} className="navlink" onClick={onNavigate}>
      {item.icon}
      <span className="nav-short">{t(item.short ?? item.label)}</span>
      <span className="nav-long">{t(item.label)}</span>
    </NavLink>
  );
}

function useVisibleRestricted() {
  const { hasRole } = useApp();
  return RESTRICTED_NAV.filter((i) => i.role && hasRole(i.role));
}

export function InstrumentSwitcher() {
  const { state, update, t } = useApp();
  const icon: Record<InstrumentId, ReactNode> = { piano: <Piano aria-hidden />, guitar: <Guitar aria-hidden />, bass: <Guitar aria-hidden style={{ transform: 'scaleX(-1)' }} /> };
  const list = state.instruments.length ? state.instruments : (['piano'] as InstrumentId[]);
  if (list.length === 1) {
    return <span className="badge" title={t('song.instrument')}>{icon[list[0]]}{t(`instruments.${list[0]}Short` as MessageKey)}</span>;
  }
  return (
    <div className="instrument-switch">
      <div className="seg" role="group" aria-label={t('song.instrument')}>
        {list.map((i) => (
          <button key={i} type="button" aria-pressed={state.current === i} onClick={() => update({ current: i })} title={t(`instruments.${i}` as MessageKey)}>
            {icon[i]}<span className="label-text">{t(`instruments.${i}Short` as MessageKey)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function OfflineToggle() {
  const { state, update, t } = useApp();
  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon"
      aria-pressed={state.simulateOffline}
      onClick={() => update({ simulateOffline: !state.simulateOffline })}
      title={`${t('offline.simulateOffline')} (${t('common.simulated')})`}
      aria-label={`${state.simulateOffline ? t('offline.offline') : t('offline.online')} — ${t('offline.simulateOffline')}`}
    >
      {state.simulateOffline ? <CloudOff aria-hidden style={{ color: 'var(--accent-text)' }} /> : <Cloud aria-hidden />}
    </button>
  );
}

function AccountButton() {
  const { state, t } = useApp();
  return (
    <Link to="/account" className="btn btn-ghost btn-icon" aria-label={state.account ? t('account.signedInAs', { name: state.account.name }) : t('roles.guest')} title={state.account ? state.account.name : t('roles.guest')}>
      <UserRound aria-hidden />
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, state } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const restricted = useVisibleRestricted();
  const location = useLocation();

  return (
    <div className="shell">
      <a className="skip-link" href="#main">{t('app.skip')}</a>
      <div className="prototype-banner" role="note">
        <FlaskConical aria-hidden width={14} height={14} />
        <span>{t('app.prototypeNotice')}</span>
        <Link to="/design-review">{t('nav.designReview')}</Link>
        {state.simulateOffline && <strong style={{ color: 'var(--accent-text)' }}>· {t('offline.offline')} ({t('common.simulated')})</strong>}
      </div>

      <nav className="sidenav" aria-label={t('nav.primary')}>
        <Link to="/" className="brand" aria-label={t('app.name')}>
          <BrandMark size={34} />
          <Wordmark />
        </Link>
        {PRIMARY_NAV.map((i) => <NavItemLink key={i.to} item={i} />)}
        <div className="nav-sep" />
        <div className="nav-group-label eyebrow">{t('nav.secondary')}</div>
        {SECONDARY_NAV.map((i) => <NavItemLink key={i.to} item={i} />)}
        {restricted.length > 0 && <>
          <div className="nav-sep" />
          <div className="nav-group-label eyebrow">{t('nav.restricted')}</div>
          {restricted.map((i) => <NavItemLink key={i.to} item={i} />)}
        </>}
        <div style={{ marginTop: 'auto' }} />
        <NavLink to="/design-review" className="navlink"><LayoutPanelTop aria-hidden /><span className="nav-short">Review</span><span className="nav-long">{t('nav.designReview')}</span></NavLink>
      </nav>

      <div className="shell-body">
        <header className="topbar">
          <button type="button" className="btn btn-ghost btn-icon menu-button" onClick={() => setMenuOpen(true)} aria-label={t('nav.menu')} aria-expanded={menuOpen}>
            <Menu aria-hidden />
          </button>
          <Link to="/" className="brand brand-compact" aria-label={t('app.name')}>
            <BrandMark size={30} />
            <Wordmark />
          </Link>
          <div className="topbar-actions">
            <InstrumentSwitcher />
            <OfflineToggle />
            <AccountButton />
          </div>
        </header>
        <main id="main" className="shell-main" tabIndex={-1} key={location.pathname}>
          {children}
        </main>
      </div>

      <nav className="bottomnav" aria-label={t('nav.primary')}>
        {BOTTOM_NAV.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'}>
            {i.icon}<span>{t(i.short ?? i.label)}</span>
          </NavLink>
        ))}
      </nav>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={t('nav.menu')} drawer>
        <nav className="drawer-nav" aria-label={t('nav.secondary')}>
          <NavItemLink item={PRIMARY_NAV[5]} onNavigate={() => setMenuOpen(false)} />
          {SECONDARY_NAV.map((i) => <NavItemLink key={i.to} item={i} onNavigate={() => setMenuOpen(false)} />)}
          <NavItemLink item={{ to: '/account', icon: <UserRound aria-hidden />, label: 'nav.account' }} onNavigate={() => setMenuOpen(false)} />
          {restricted.length > 0 && <div className="eyebrow" style={{ padding: '12px 12px 4px' }}>{t('nav.restricted')}</div>}
          {restricted.map((i) => <NavItemLink key={i.to} item={i} onNavigate={() => setMenuOpen(false)} />)}
          <div className="divider" style={{ margin: '8px 0' }} />
          <NavItemLink item={{ to: '/design-review', icon: <LayoutPanelTop aria-hidden />, label: 'nav.designReview' }} onNavigate={() => setMenuOpen(false)} />
        </nav>
      </Dialog>
    </div>
  );
}
