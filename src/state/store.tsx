import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ExperienceLevel, InstrumentId, LangCode } from '../content/types';
import { SAMPLE_PERSONAL_SETLISTS, type PersonalSetlist } from '../content/setlists';
import { LOCALES, translate, type MessageKey, type UiLocale } from '../i18n';

/**
 * PROTOTYPE STATE — simulated accounts, roles, downloads and offline status.
 * Persisted to localStorage on this device only. This is NOT production
 * authentication or authorisation; see docs/ROLES_AND_PERMISSIONS.md.
 */

export type RoleId = 'musician' | 'leader' | 'editor' | 'author' | 'admin';
export type ThemePref = 'dark' | 'light' | 'system';
export type PerfTheme = 'dark' | 'light' | 'high-contrast';
export type NotationPref = 'standard' | 'jazz' | 'nashville' | 'both';
export type DownloadState = 'available' | 'downloading' | 'update' | 'failed';

export interface SongPreference { arrangementId?: string; key?: string; capo?: number }

export interface AppState {
  onboarded: boolean;
  uiLocale: UiLocale;
  lyricLang: LangCode;
  contentLang: LangCode;
  scriptureLang: string;
  translation: string;
  theme: ThemePref;
  perfTheme: PerfTheme;
  instruments: InstrumentId[];
  primary: InstrumentId;
  current: InstrumentId;
  levels: Partial<Record<InstrumentId, ExperienceLevel>>;
  notation: NotationPref;
  voicing: 'basic' | 'advanced';
  approach: 'structured' | 'reference' | 'practical' | 'mixed';
  account: { name: string; email: string } | null;
  roles: RoleId[];
  favourites: string[];
  recent: string[];
  bookmarks: string[];
  lessonProgress: Record<string, 'in-progress' | 'complete'>;
  quizScores: Record<string, { score: number; total: number }>;
  personalSetlists: PersonalSetlist[];
  setlistNotes: Record<string, string>;
  songPrefs: Record<string, SongPreference>;
  downloads: Record<string, { state: DownloadState; version: number }>;
  simulateOffline: boolean;
  syncPending: number;
  seenSetlistVersions: Record<string, number>;
  perf: { chordScale: number; lyricScale: number; autoscroll: boolean; speed: number };
  notifications: { setlists: boolean; arrangements: boolean; content: boolean; downloads: boolean };
}

export const DEFAULT_STATE: AppState = {
  onboarded: false,
  uiLocale: 'en',
  lyricLang: 'en',
  contentLang: 'en',
  scriptureLang: 'en',
  translation: 'NIV',
  theme: 'dark',
  perfTheme: 'dark',
  instruments: ['piano'],
  primary: 'piano',
  current: 'piano',
  levels: { piano: 'intermediate' },
  notation: 'standard',
  voicing: 'basic',
  approach: 'mixed',
  account: null,
  roles: [],
  favourites: ['demo-morning-light'],
  recent: [],
  bookmarks: [],
  lessonProgress: { 'major-scale': 'complete', 'extended-chords': 'in-progress' },
  quizScores: {},
  personalSetlists: [],
  setlistNotes: {},
  songPrefs: {},
  downloads: {
    'setlist:sunday-2027-01-03': { state: 'update', version: 2 },
    'song:demo-morning-light': { state: 'available', version: 1 },
    'lesson:major-scale': { state: 'available', version: 1 },
  },
  simulateOffline: false,
  syncPending: 0,
  seenSetlistVersions: { 'sunday-2027-01-03': 2 },
  perf: { chordScale: 1.4, lyricScale: 1.25, autoscroll: false, speed: 3 },
  notifications: { setlists: true, arrangements: true, content: false, downloads: true },
};

const STORAGE_KEY = 'tkme.prototype.v1';

interface UrlOverrides { embed: boolean; patch: Partial<AppState> }

function readUrlOverrides(): UrlOverrides {
  if (typeof window === 'undefined') return { embed: false, patch: {} };
  const q = new URLSearchParams(window.location.search);
  const patch: Partial<AppState> = {};
  const theme = q.get('theme');
  if (theme === 'dark' || theme === 'light') patch.theme = theme;
  const lang = q.get('lang');
  if (lang === 'en' || lang === 'es' || lang === 'pseudo') { patch.uiLocale = lang; if (lang === 'es') patch.lyricLang = 'es'; }
  const inst = q.get('instrument');
  if (inst === 'piano' || inst === 'guitar' || inst === 'bass') { patch.current = inst; patch.instruments = ['piano', 'guitar', 'bass']; }
  const role = q.get('role');
  if (role === 'guest') { patch.account = null; patch.roles = []; patch.onboarded = true; }
  else if (role) {
    const roles = role.split(',').filter((r): r is RoleId => ['musician', 'leader', 'editor', 'author', 'admin'].includes(r));
    patch.account = { name: 'Demo Musician', email: 'demo@example.invalid' };
    patch.roles = roles.length ? roles : ['musician'];
    patch.onboarded = true;
    patch.personalSetlists = SAMPLE_PERSONAL_SETLISTS;
  }
  if (q.get('onboarded') === '1') patch.onboarded = true;
  if (q.get('offline') === '1') patch.simulateOffline = true;
  const perf = q.get('perfTheme');
  if (perf === 'dark' || perf === 'light' || perf === 'high-contrast') patch.perfTheme = perf;
  return { embed: q.get('embed') === '1', patch };
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch { /* storage unavailable or corrupt: fall back to defaults */ }
  return DEFAULT_STATE;
}

interface Ctx {
  state: AppState;
  embed: boolean;
  update: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  isGuest: boolean;
  hasRole: (r: RoleId) => boolean;
  resolvedTheme: 'dark' | 'light';
  reset: () => void;
}

const AppContext = createContext<Ctx | null>(null);

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [{ embed, initial }] = useState(() => {
    const o = readUrlOverrides();
    return { embed: o.embed, initial: { ...loadState(), ...o.patch } };
  });
  const [state, setState] = useState<AppState>(initial);
  const [sysDark, setSysDark] = useState(systemPrefersDark);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const fn = () => setSysDark(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  useEffect(() => {
    if (embed) return; // embedded review frames never overwrite saved prototype state
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore quota errors in prototype */ }
  }, [state, embed]);

  const resolvedTheme: 'dark' | 'light' = state.theme === 'system' ? (sysDark ? 'dark' : 'light') : state.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    // Visual variation (design review only): A studio, B performance, C learning (selected default).
    const v = new URLSearchParams(window.location.search).get('variant');
    root.dataset.variant = v === 'studio' || v === 'performance' ? v : 'learning';
    const info = LOCALES.find((l) => l.code === state.uiLocale);
    root.lang = state.uiLocale === 'pseudo' ? 'en' : state.uiLocale;
    root.dir = info?.dir ?? 'ltr';
  }, [resolvedTheme, state.uiLocale]);

  const update = useCallback<Ctx['update']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const t = useCallback<Ctx['t']>((key, vars) => translate(state.uiLocale, key, vars), [state.uiLocale]);

  const value = useMemo<Ctx>(() => ({
    state,
    embed,
    update,
    t,
    isGuest: state.account === null,
    hasRole: (r) => state.account !== null && (r === 'musician' || state.roles.includes(r)),
    resolvedTheme,
    reset: () => { localStorage.removeItem(STORAGE_KEY); setState(DEFAULT_STATE); },
  }), [state, embed, update, t, resolvedTheme]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useT() {
  return useApp().t;
}

/** Simulated download: progress then "available" (or "restricted" when permission is missing). */
export function useSimulatedDownload() {
  const { update } = useApp();
  return useCallback((id: string) => {
    // The version to download is recorded up front (an "update" moves to the next version).
    update((s) => {
      const prev = s.downloads[id];
      const version = (prev?.version ?? 1) + (prev?.state === 'update' ? 1 : 0);
      return { downloads: { ...s.downloads, [id]: { state: 'downloading', version } } };
    });
    window.setTimeout(() => {
      update((s) => ({ downloads: { ...s.downloads, [id]: { state: s.simulateOffline ? 'failed' : 'available', version: s.downloads[id]?.version ?? 1 } } }));
    }, 1400);
  }, [update]);
}
