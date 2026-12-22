import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, FastForward } from 'lucide-react';
import { useApp } from '../state/store';
import { SAMPLE_PERSONAL_SETLISTS } from '../content/setlists';
import { Badge, BrandMark, Notice } from '../components/ui';

/** First screen for people who have not entered the app: logo, slogan, sign in / create account. */
export function LandingPage() {
  const { update, t } = useApp();
  const navigate = useNavigate();
  return (
    <main className="landing" id="main">
      <div className="landing-card">
        <BrandMark size={96} />
        <div className="stack-sm" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h1 className="landing-title">{t('app.name')}</h1>
          <p className="landing-tagline">{t('app.tagline')}</p>
          <p className="xsmall muted">{t('app.taglineNote')}</p>
        </div>
        <div className="landing-actions">
          <Link className="btn btn-primary btn-lg" to="/welcome">{t('landing.createAccount')}</Link>
          <Link className="btn btn-lg" to="/sign-in">{t('landing.signIn')}</Link>
        </div>
        <p className="xsmall muted" style={{ textAlign: 'center' }}>{t('landing.simulated')}</p>
        <div className="landing-skip">
          <Badge tone="demo">{t('landing.prototypeOnly')}</Badge>
          <button type="button" className="btn btn-ghost" onClick={() => { update({ onboarded: true, account: null, roles: [] }); navigate('/'); }}>
            <FastForward aria-hidden />{t('landing.skip')}
          </button>
          <p className="xsmall muted">{t('landing.skipNote')}</p>
        </div>
      </div>
    </main>
  );
}

/** Simulated sign-in for returning users. Any well-formed email and a password of 8+ characters works. */
export function SignInPage() {
  const { update, t } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<{ field: 'email' | 'password'; text: string } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError({ field: 'email', text: t('signin.emailInvalid') }); return; }
    if (password.length < 8) { setError({ field: 'password', text: t('signin.passwordShort') }); return; }
    const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    update({
      onboarded: true, account: { name, email }, roles: [], personalSetlists: SAMPLE_PERSONAL_SETLISTS,
      instruments: ['piano', 'guitar'], primary: 'piano', current: 'piano', levels: { piano: 'intermediate', guitar: 'beginner' },
    });
    navigate('/');
  };

  return (
    <main className="landing" id="main">
      <div className="landing-card" style={{ alignItems: 'stretch' }}>
        <Link to="/landing" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}><ChevronLeft aria-hidden />{t('signin.back')}</Link>
        <div className="stack-sm">
          <BrandMark size={48} />
          <h1>{t('signin.title')}</h1>
          <p className="muted">{t('signin.help')}</p>
        </div>
        <Notice tone="demo" title={t('common.simulated')}>{t('landing.simulated')} {t('signin.restored')} Do not enter a real password.</Notice>
        <form className="stack" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="si-email">{t('account.email')}</label>
            <input id="si-email" className="input" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error?.field === 'email'} aria-describedby={error?.field === 'email' ? 'si-err' : undefined} />
          </div>
          <div className="field">
            <label htmlFor="si-pw">{t('account.password')}</label>
            <input id="si-pw" className="input" type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error?.field === 'password'} aria-describedby={error?.field === 'password' ? 'si-err' : undefined} />
          </div>
          <div aria-live="assertive">{error && <p id="si-err" className="feedback-no">{error.text}</p>}</div>
          <button type="submit" className="btn btn-primary btn-lg">{t('signin.submit')}</button>
        </form>
        <p className="small" style={{ textAlign: 'center' }}>{t('signin.newHere')} <Link to="/welcome">{t('landing.createAccount')}</Link></p>
      </div>
    </main>
  );
}
