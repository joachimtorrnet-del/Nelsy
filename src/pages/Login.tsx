import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { track } from '../lib/analytics';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!supabase) throw new Error('Supabase not configured');

      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) throw error;
      if (data.user) {
        track('login_succeeded');
        // ?next= lets the mobile app send a pro back to the trial step after signing in.
        // Only same-site paths are accepted (no "//host" or absolute URLs).
        const next = new URLSearchParams(window.location.search).get('next') ?? '';
        navigate(next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid credentials';
      // No email or password is sent: only the kind of failure
      track('login_failed', {
        error_type: /invalid login credentials/i.test(message) ? 'wrong_credentials'
          : /not confirmed/i.test(message) ? 'email_not_confirmed'
          : /fetch|network/i.test(message) ? 'network' : 'other',
      });
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F52B8C] to-[#E0167A] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Welcome back! 👋</h1>
        <p className="text-gray-600 mb-8 text-center">Sign in to your Nelsy dashboard</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-[#F52B8C] focus:outline-none transition"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-4 border-2 border-gray-200 rounded-2xl focus:border-[#F52B8C] focus:outline-none transition"
            required
          />

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#F52B8C] text-white rounded-2xl font-bold text-lg hover:bg-[#E0167A] transition active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center text-sm text-gray-600">
          <p>
            <Link to="/forgot-password" className="text-[#F52B8C] font-semibold hover:opacity-75">
              Forgot your password?
            </Link>
          </p>
          <p>
            No account yet?{' '}
            <Link to="/onboarding" className="text-[#F52B8C] font-semibold">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
