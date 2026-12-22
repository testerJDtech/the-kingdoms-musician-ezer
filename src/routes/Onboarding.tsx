import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, BookOpenText, GraduationCap, ListMusic, Piano, Guitar } from 'lucide-react';
import { useApp, type AppState } from '../state/store';
import { LOCALES, type MessageKey, type UiLocale } from '../i18n';
import { BIBLE_TRANSLATIONS } from '../content';
import type { ExperienceLevel, InstrumentId } from '../content/types';
import { BrandMark, Notice, Segmented } from '../components/ui';
import { SAMPLE_PERSONAL_SETLISTS } from '../content/setlists';

const STEPS = ['language', 'welcome', 'bible', 'instruments', 'levels', 'prefs', 'account', 'finish'] as const;
const INSTRUMENTS: InstrumentId[] = ['piano', 'guitar', 'bass'];
const LEVELS: ExperienceLevel[] = ['complete-beginner', 'beginner', 'intermediate', 'advanced'];

export function OnboardingPage() {
  const { state, update, t } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [pendingAccount, setPendingAccount] = useState<'create' | 'signin' | 'guest'>('guest');
  const [draft, setDraft] = useState<Partial<AppState>>({
    instruments: state.instruments, primary: state.primary, levels: state.levels, notation: state.notation,
    voicing: state.voicing, theme: state.theme, approach: state.approach, scriptureLang: state.scriptureLang, translation: state.translation,
  });
  const set = (p: Partial<AppState>) => setDraft((d) => ({ ...d, ...p }));
  const instruments = draft.instruments ?? [];
  const id = STEPS[step];

  const finish = (account: AppState['account']) => {
    update({ ...draft, current: draft.primary, onboarded: true, account, roles: account ? ['musician'] : [], personalSetlists: account ? SAMPLE_PERSONAL_SETLISTS : [] });
    navigate('/');
  };
  const toggleInstrument = (i: InstrumentId) => {
    const has = instruments.includes(i);
    const next = has ? instruments.filter((x) => x !== i) : [...instruments, i];
    if (next.length === 0) return;
    set({ instruments: next, primary: next.includes(draft.primary!) ? draft.primary : next[0], levels: { ...draft.levels, [i]: draft.levels?.[i] ?? 'beginner' } });
  };
  const canNext = id !== 'instruments' || instruments.length > 0;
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
              <Segmented hideLabel={false} label={t('onboarding.notation')} value={draft.notation!} onChange={(v) => set({ notation: v })}
                options={(['standard', 'jazz', 'nashville', 'both'] as const).map((v) => ({ value: v, label: t(`notation.${v}` as MessageKey) }))} />
              <Segmented hideLabel={false} label={t('onboarding.voicing')} value={draft.voicing!} onChange={(v) => set({ voicing: v })}
                options={[{ value: 'basic', label: t('voicing.basic') }, { value: 'advanced', label: t('voicing.advanced') }]} />
              <Segmented hideLabel={false} label={t('onboarding.appearance')} value={draft.theme!} onChange={(v) => { set({ theme: v }); update({ theme: v }); }}
                options={(['dark', 'light', 'system'] as const).map((v) => ({ value: v, label: t(`theme.${v}` as MessageKey) }))} />
              <Segmented hideLabel={false} label={t('onboarding.approach')} value={draft.approach!} onChange={(v) => set({ approach: v })}
                options={(['structured', 'reference', 'practical', 'mixed'] as const).map((v) => ({ value: v, label: t(`approach.${v}` as MessageKey) }))} />
            </div>
          )}

          {id === 'account' && (
            <div className="stack">
              <h1>{t('onboarding.accountTitle')}</h1>
              <p className="muted">{t('onboarding.accountBody')}</p>
              <Notice tone="demo">{t('account.simulated')}</Notice>
              <div className="stack-sm">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => { setStep(step + 1); setPendingAccount('create'); }}>{t('onboarding.createAccount')}</button>
                <button type="button" className="btn btn-lg" onClick={() => { setStep(step + 1); setPendingAccount('signin'); }}>{t('onboarding.signIn')}</button>
                <button type="button" className="btn btn-ghost btn-lg" onClick={() => { setStep(step + 1); setPendingAccount('guest'); }}>{t('onboarding.guest')}</button>
              </div>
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
              <button type="button" className="btn btn-primary btn-lg" onClick={() => finish(pendingAccount === 'guest' ? null : { name: 'Demo Musician', email: 'demo@example.invalid' })}>{t('onboarding.finish')}</button>
            </div>
          )}
        </div>

        {id !== 'account' && id !== 'finish' && (
          <div className="spread">
            <button type="button" className="btn btn-ghost" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}><ChevronLeft aria-hidden />{t('common.back')}</button>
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
