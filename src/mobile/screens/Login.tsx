import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { track, identify } from '@/lib/analytics';
import { Logo } from '../components/Logo';
import { FAINT, MUTED, PillInput, PrimaryPill, Title } from '../components/onboardingUi';
import { PINK, WEB } from '../lib/constants';
import { openExternal } from '../lib/native';

/** Same layout as the first signup screen: logo, centred title, pill fields, actions at the bottom. */
export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !email || !password) return;
    if (!supabase) {
      setError('Login is not available in this build. Please try again later.');
      return;
    }
    setBusy(true);
    setError('');
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(err.message.toLowerCase().includes('invalid') ? 'Wrong email or password.' : err.message);
      track('app_login_failed');
      return;
    }
    if (data.user) identify(data.user.id);
    track('app_login');
    navigate('/home', { replace: true });
  };

  return (
    <form onSubmit={submit} className="flex min-h-[100dvh] flex-col bg-white pt-safe">
      <div className="flex-1 px-5">
        <div className="mt-3 flex h-[30px] items-center justify-center">
          <Logo size={30} textSize={31} gap={10} />
        </div>
        <div className="mt-[104px]">
          <Title sub="Welcome back! 👋">Log In</Title>
        </div>
        <div className="mt-[29px] space-y-4">
          <PillInput
            icon={<User size={19} strokeWidth={1.8} />}
            aria-label="Email"
            placeholder="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <PillInput
            icon={<LockKeyhole size={19} strokeWidth={1.8} />}
            aria-label="Password"
            placeholder="Password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            right={
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
                className="flex h-11 w-11 items-center justify-center"
                style={{ color: FAINT }}
              >
                {show ? <Eye size={20} strokeWidth={1.8} /> : <EyeOff size={20} strokeWidth={1.8} />}
              </button>
            }
          />
        </div>
        {error && (
          <p role="alert" className="mt-4 rounded-2xl bg-[#FDECEC] px-4 py-3 text-center text-[13.5px] font-medium text-[#B42318]">
            {error}
          </p>
        )}
      </div>

      <div className="px-5 pb-safe">
        <PrimaryPill type="submit" disabled={busy || !email || !password}>
          {busy ? 'Logging in...' : 'Log In'}
        </PrimaryPill>
        <button
          type="button"
          onClick={() => openExternal(WEB.forgotPassword)}
          className="mx-auto mt-[6px] flex h-11 items-center px-3 text-[16.5px] font-bold"
          style={{ color: PINK }}
        >
          Forgot Password?
        </button>
        <p className="text-center text-[16.5px] font-medium" style={{ color: MUTED }}>
          Don't have an account?{' '}
          <button type="button" onClick={() => navigate('/signup')} className="inline-flex h-11 items-center font-bold underline underline-offset-2" style={{ color: PINK }}>
            Sign up
          </button>
        </p>
        <p className="mx-auto mb-4 mt-[10px] max-w-[310px] text-center text-[12px] leading-[1.35] tracking-[0.01em]" style={{ color: MUTED }}>
          By logging in, you accept our{' '}
          <button type="button" className="-my-3 py-3 underline" onClick={() => openExternal(WEB.terms)}>
            Terms and Conditions
          </button>
          , and acknowledge you have read our{' '}
          <button type="button" className="-my-3 py-3 underline" onClick={() => openExternal(WEB.privacy)}>
            Privacy Policy
          </button>
          .
        </p>
      </div>
    </form>
  );
}
