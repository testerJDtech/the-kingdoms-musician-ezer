import en, { type Messages } from './locales/en';
import es from './locales/es';

/**
 * Lightweight structured localisation.
 * - Stable dotted keys, type-checked against the English source.
 * - Per-key fallback to English, with missing keys recorded for review.
 * - Locale-aware dates and numbers via Intl.
 * - A pseudo-locale expands strings ~40% to test longer translated labels.
 * A full library (e.g. i18next/FormatJS) can replace this behind the same API.
 */

export type UiLocale = 'en' | 'es' | 'pseudo';

export interface LocaleInfo { code: UiLocale; name: string; nativeName: string; provisional: boolean; dir: 'ltr' | 'rtl'; intl: string }

export const LOCALES: LocaleInfo[] = [
  { code: 'en', name: 'English', nativeName: 'English', provisional: false, dir: 'ltr', intl: 'en-GB' },
  { code: 'es', name: 'Spanish (provisional)', nativeName: 'Español', provisional: true, dir: 'ltr', intl: 'es-ES' },
  { code: 'pseudo', name: 'Pseudo-locale (testing)', nativeName: 'Ƥšéûðö', provisional: true, dir: 'ltr', intl: 'en-GB' },
];

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;

const missing = new Set<string>();
export function missingTranslations(): string[] { return [...missing].sort(); }

function lookup(obj: unknown, key: string): string | undefined {
  let cur: unknown = obj;
  for (const part of key.split('.')) {
    if (cur && typeof cur === 'object' && part in (cur as Record<string, unknown>)) cur = (cur as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof cur === 'string' ? cur : undefined;
}

const PSEUDO_MAP: Record<string, string> = { a: 'á', e: 'é', i: 'í', o: 'ö', u: 'û', c: 'ç', n: 'ñ', s: 'š', y: 'ý', A: 'Å', E: 'É', O: 'Ö', U: 'Ü', S: 'Š' };
function pseudo(s: string): string {
  const body = s.replace(/\{[^}]+\}|[aeioucnsyAEOUS]/g, (m) => (m.startsWith('{') ? m : PSEUDO_MAP[m] ?? m));
  const pad = '·'.repeat(Math.max(2, Math.round(s.length * 0.4)));
  return `⟦${body} ${pad}⟧`;
}

export function translate(locale: UiLocale, key: MessageKey, vars?: Record<string, string | number>): string {
  let s: string | undefined;
  if (locale === 'es') {
    s = lookup(es, key);
    if (s === undefined) missing.add(`es:${key}`);
  }
  if (s === undefined) s = lookup(en, key) ?? key;
  if (locale === 'pseudo') s = pseudo(s);
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, v: string) => (vars[v] !== undefined ? String(vars[v]) : `{${v}}`));
  return s;
}

export function intlLocale(locale: UiLocale): string {
  return LOCALES.find((l) => l.code === locale)?.intl ?? 'en-GB';
}

export function formatDate(locale: UiLocale, iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }): string {
  return new Intl.DateTimeFormat(intlLocale(locale), opts).format(new Date(iso));
}

export function formatDateTime(locale: UiLocale, iso: string): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}
