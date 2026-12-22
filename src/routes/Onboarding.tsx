import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, BookOpenText, GraduationCap, ListMusic, Piano, Guitar } from 'lucide-react';
import { useApp, type AppState } from '../state/store';
import { LOCALES, type MessageKey, type UiLocale } from '../i18n';
import { BIBLE_TRANSLATIONS } from '../content';
import type { ExperienceLevel, InstrumentId } from '../content/types';
import { BrandMark, Notice } from '../components/ui';
import { SAMPLE_PERSONAL_SETLISTS } from '../content/setlists';

const STEPS = ['language', 'welcome', 'bible', 'instruments', 'levels', 'prefs', 'account', 'finish'] as const;
const INSTRUMENTS: InstrumentId[] = ['piano', 'guitar', 'bass'];
const LEVELS: ExperienceLevel[] = ['complete-beginner', 'beginner', 'intermediate', 'advanced'];

export function OnboardingPage() {
  const { state, update, t } = useApp();
  const navigate = useNavigate();
  const replay = useSearchParams()[0].get('replay') === '1';
  const [step, setStep] = useState(0);
  const [pendingAccount, setPendingAccount] = useState<'create' | 'guest'>('guest');
  const [acc, setAcc] = useState({ name: '', email: '', password: '' });
  const [accError, setAccError] = useState<{ field: 'email' | 'password'; text: string } | null>(null);
  // New users choose their instruments themselves: nothing is pre-selected (only a settings replay is pre-filled).
  const [draft, setDraft] = useState<Partial<AppState>>({
    instruments: replay ? state.instruments : [], primary: replay ? state.primary : undefined, levels: replay ? state.levels : {}, notation: state.notation,
    voicing: state.voicing, theme: state.theme, approach: state.approach, scriptureLang: state.scriptureLang, translation: state.translation,
  });
  const set = (p: Partial<AppState>) => setDraft((d) => ({ ...d, ...p }));
  const instruments = draft.instruments ?? [];
  const id = STEPS[step];

  const finish = (account: AppState['account']) => {
    const hasInstruments = instruments.length > 0 && !!draft.primary; // "Skip setup" may leave this empty
    update({ ...draft, ...(hasInstruments ? {} : { instruments: state.instruments, primary: state.primary, levels: state.levels }), current: hasInstruments ? draft.primary : state.primary, onboarded: true, account, roles: account ? ['musician'] : [], personalSetlists: account ? SAMPLE_PERSONAL_SETLISTS : [] });
    navigate('/');
  };
  const toggleInstrument = (i: InstrumentId) => {
    const has = instruments.includes(i);
    const next = has ? instruments.filter((x) => x !== i) : [...instruments, i];
    set({ instruments: next, primary: draft.primary && next.includes(draft.primary) ? draft.primary : next[0], levels: { ...draft.levels, [i]: draft.levels?.[i] ?? 'beginner' } });
  };
  const canNext = id !== 'instruments' || instruments.length > 0;
  const submitAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(acc.email)) { setAccError({ field: 'email', text: t('signin.emailInvalid') }); return; }
    if (acc.password.length < 8) { setAccError({ field: 'password', text: 'Use at least 8 characters for the password.' }); return; }
    setAccError(null); setPendingAccount('create'); setStep(step + 1);
  };
  const translations = BIBLE_TRANSLATIONS.filter((b) => b.languageCode === draft.scriptureLang);

  return (
    <div className="onboarding">
      <div className="onboarding-card">
        <div className="spread">
          <div className="row-tight"><BrandMark size={32} /><span className="small muted">{t('onboarding.step', { n: step + 1, total: STEPS.length })}</span></div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => finish(null)}>{t('onboarding.skipAll')}</button>
        </div>
        <div className="steps-dots" aria-hidden="true">{STEPS.map((s, i) => <span key={s} data-done={i <= step} />)}</div>

        <div className="onboarding-body" aria-live="polite">
          {id === 'language' && (
            <div className="stack">
              <h1>{t('onboarding.languageTitle')}</h1>
              <p className="muted">{t('onboarding.languageHelp')}</p>
              <div className="stack-sm" role="radiogroup" aria-label={t('onboarding.languageTitle')}>
                {LOCALES.filter((l) => l.code !== 'pseudo').map((l) => (
                  <button key={l.code} type="button" role="radio" aria-checked={state.uiLocale === l.code} className="option-card"
                    onClick={() => update({ uiLocale: l.code as UiLocale, lyricLang: l.code === 'es' ? 'es' : 'en', contentLang: l.code === 'es' ? 'es' : 'en' })}>
                    <span><b>{l.nativeName}</b>{l.provisional && <span className="xsmall muted" style={{ display: 'block' }}>{t('settings.provisional')}</span>}</span>
                    <span className="tick">{state.uiLocale === l.code && <Check aria-hidden />}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {id === 'welcome' && (
            <div className="stack">
              <div className="stack-sm">
                <div className="eyebrow">{t('app.name')}</div>
                <h1>{t('onboarding.welcomeTitle')}</h1>
                <p className="muted">{t('onboarding.welcomeBody')}</p>
              </div>
              <div className="stack-sm">
                {([['spiritual', <BookOpenText key="b" aria-hidden />], ['education', <GraduationCap key="g" aria-hidden />], ['practice', <ListMusic key="l" aria-hidden />]] as const).map(([k, icon]) => (
                  <div key={k} className="card row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                    <span className="pillar-icon">{icon}</span>
                    <div><b>{t(`pillars.${k}` as MessageKey)}</b><p className="small muted">{t(`pillars.${k}Desc` as MessageKey)}</p></div>
                  </div>
                ))}
              </div>
              <p className="small muted" style={{ fontStyle: 'italic' }}>“{t('app.tagline')}” — {t('app.taglineNote')}</p>
            </div>
          )}

          {id === 'bible' && (
            <div className="stack">
              <h1>{t('onboarding.bibleTitle')}</h1>
              <p className="muted">{t('onboarding.bibleHelp')}</p>
              <div className="field">
                <label htmlFor="scripture-lang">{t('onboarding.scriptureLanguage')}</label>
                <select id="scripture-lang" className="select" value={draft.scriptureLang} onChange={(e) => {
                  const lang = e.target.value;
                  set({ scriptureLang: lang, translation: BIBLE_TRANSLATIONS.find((b) => b.languageCode === lang)!.id });
                }}>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="translation">{t('onboarding.translation')}</label>
                <select id="translation" className="select" value={draft.translation} onChange={(e) => set({ translation: e.target.value })}>
                  {translations.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <span className="field-help">NIV is the default.</span>
              </div>
              <Notice tone="info">{t('onboarding.bibleNotice')}</Notice>
            </div>
          )}

          {id === 'instruments' && (
            <div className="stack">
              <h1>{t('onboarding.instrumentsTitle')}</h1>
              <p className="muted">{t('onboarding.instrumentsHelp')}</p>
              {instruments.length === 0 && <p className="small" role="status" style={{ color: 'var(--accent-text)' }}>{t('onboarding.instrumentsRequired')}</p>}
              <div className="stack-sm">
                {INSTRUMENTS.map((i) => {
                  const on = instruments.includes(i);
                  return (
                    <div key={i} className="row" style={{ flexWrap: 'nowrap' }}>
                      <button type="button" className="option-card grow" aria-pressed={on} onClick={() => toggleInstrument(i)}>
                        {i === 'piano' ? <Piano aria-hidden /> : <Guitar aria-hidden style={i === 'bass' ? { transform: 'scaleX(-1)' } : undefined} />}
                        <b>{t(`instruments.${i}` as MessageKey)}</b>
                        <span className="tick">{on && <Check aria-hidden />}</span>
                      </button>
                      {on && instruments.length > 1 && (
                        <button type="button" className="btn btn-sm" aria-pressed={draft.primary === i} onClick={() => set({ primary: i })}>
                          {draft.primary === i ? t('onboarding.primary') : t('onboarding.makePrimary')}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {id === 'levels' && (
            <div className="stack">
              <h1>{t('onboarding.levelTitle')}</h1>
              <p className="muted">{t('onboarding.levelHelp')}</p>
              {instruments.map((i) => (
                <div className="field" key={i}>
                  <label htmlFor={`lvl-${i}`}>{t(`instruments.${i}` as MessageKey)}{draft.primary === i ? ` · ${t('onboarding.primary')}` : ''}</label>
                  <select id={`lvl-${i}`} className="select" value={draft.levels?.[i] ?? 'beginner'} onChange={(e) => set({ levels: { ...draft.levels, [i]: e.target.value as ExperienceLevel } })}>
                    {LEVELS.map((l) => <option key={l} value={l}>{t(`levels.${l}` as MessageKey)}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}

          {id === 'prefs' && (
            <div className="stack">
              <h1>{t('onboarding.prefsTitle')}</h1>
              <div className="field">
                <label htmlFor="pref-notation">{t('onboarding.notation')}</label>
                <select id="pref-notation" className="select" value={draft.notation} onChange={(e) => set({ notation: e.target.value as AppState['notation'] })}>
                  {(['standard', 'jazz', 'nashville', 'both'] as const).map((v) => <option key={v} value={v}>{t(`notation.${v}` as MessageKey)}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="pref-voicing">{t('onboarding.voicing')}</label>
                <select id="pref-voicing" className="select" value={draft.voicing} onChange={(e) => set({ voicing: e.target.value as AppState['voicing'] })}>
                  <option value="basic">{t('voicing.basic')}</option>
                  <option value="advanced">{t('voicing.advanced')}</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pref-theme">{t('onboarding.appearance')}</label>
                <select id="pref-theme" className="select" value={draft.theme} onChange={(e) => { const v = e.target.value as AppState['theme']; set({ theme: v }); update({ theme: v }); }}>
                  {(['dark', 'light', 'system'] as const).map((v) => <option key={v} value={v}>{t(`theme.${v}` as MessageKey)}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="pref-approach">{t('onboarding.approach')}</label>
                <select id="pref-approach" className="select" value={draft.approach} onChange={(e) => set({ approach: e.target.value as AppState['approach'] })}>
                  {(['structured', 'reference', 'practical', 'mixed'] as const).map((v) => <option key={v} value={v}>{t(`approach.${v}` as MessageKey)}</option>)}
                </select>
              </div>
            </div>
          )}

          {id === 'account' && (
            <div className="stack">
              <h1>{t('onboarding.accountTitle')}</h1>
              <p className="muted">{t('onboarding.accountBody')}</p>
              <Notice tone="demo">{t('account.simulated')} Do not enter a real password.</Notice>
              <form className="stack" onSubmit={submitAccount} noValidate>
                <div className="field"><label htmlFor="ob-name">{t('onboarding.accountName')}</label><input id="ob-name" className="input" autoComplete="off" value={acc.name} onChange={(e) => setAcc({ ...acc, name: e.target.value })} /></div>
                <div className="field"><label htmlFor="ob-email">{t('account.email')}</label><input id="ob-email" className="input" type="email" autoComplete="off" value={acc.email} onChange={(e) => setAcc({ ...acc, email: e.target.value })} aria-invalid={accError?.field === 'email'} aria-describedby={accError?.field === 'email' ? 'ob-err' : undefined} /></div>
                <div className="field"><label htmlFor="ob-pw">{t('account.password')}</label><input id="ob-pw" className="input" type="password" autoComplete="off" value={acc.password} onChange={(e) => setAcc({ ...acc, password: e.target.value })} aria-invalid={accError?.field === 'password'} aria-describedby={accError?.field === 'password' ? 'ob-err' : undefined} /></div>
                <div aria-live="assertive">{accError && <p id="ob-err" className="feedback-no">{accError.text}</p>}</div>
                <button type="submit" className="btn btn-primary btn-lg">{t('onboarding.createAccount')}</button>
              </form>
              <button type="button" className="btn btn-ghost btn-lg" onClick={() => { setPendingAccount('guest'); setStep(step + 1); }}>{t('onboarding.guest')}</button>
              <p className="small" style={{ textAlign: 'center' }}>{t('onboarding.alreadyHave')} <Link to="/sign-in">{t('onboarding.signIn')}</Link></p>
            </div>
          )}

          {id === 'finish' && (
            <div className="stack">
              <h1>{t('onboarding.finishTitle')}</h1>
              <ul className="stack-sm" style={{ listStyle: 'none' }}>
                <li>✓ {instruments.map((i) => t(`instruments.${i}Short` as MessageKey)).join(', ')} — {t('onboarding.primary')}: {t(`instruments.${draft.primary}Short` as MessageKey)}</li>
                <li>✓ {t('onboarding.translation')}: {draft.translation}</li>
                <li>✓ {t('onboarding.notation')}: {t(`notation.${draft.notation}` as MessageKey)}</li>
                <li>✓ {pendingAccount === 'guest' ? t('roles.guest') : `${t('roles.musician')} (${t('common.simulated')})`}</li>
              </ul>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => finish(pendingAccount === 'guest' ? null : { name: acc.name.trim() || 'Musician', email: acc.email })}>{t('onboarding.finish')}</button>
            </div>
          )}
        </div>

        {id !== 'account' && id !== 'finish' && (
          <div className="spread">
            <button type="button" className="btn btn-ghost" onClick={() => (step === 0 ? navigate(replay ? '/settings' : '/landing') : setStep(step - 1))}><ChevronLeft aria-hidden />{t('common.back')}</button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)} disabled={!canNext}>{t('common.continue')}<ChevronRight aria-hidden /></button>
          </div>
        )}
        {(id === 'account' || id === 'finish') && (
          <button type="button" className="btn btn-ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setStep(step - 1)}><ChevronLeft aria-hidden />{t('common.back')}</button>
        )}
      </div>
    </div>
  );
}
