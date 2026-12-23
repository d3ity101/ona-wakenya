import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import '@/styles/auth.css';

const EYE_OPEN = '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const { toast, show } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  // Already signed in → bounce to home
  useEffect(() => {
    if (session) navigate('/', { replace: true });
  }, [session, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) { show('Enter email and password', 'warning'); return; }
    if (!EMAIL_RE.test(email)) { show('Enter a valid email address', 'warning'); return; }
    if (!supabase) { show('Supabase not configured', 'error'); return; }

    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      show('✅ Signed in — redirecting…', 'success');
      setTimeout(() => navigate('/', { replace: true }), 500);
    } catch (err) {
      const msg = String(err?.message || err);
      if (/invalid.*credentials/i.test(msg)) show('Incorrect email or password', 'error');
      else if (/email.*not.*confirmed/i.test(msg)) show('Please confirm your email first', 'warning');
      else show(msg, 'error');
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + '/' },
      });
      if (error) throw error;
    } catch (err) {
      show(String(err?.message || err), 'error');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            <svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>
          </div>
          <h1>Welcome back</h1>
          <p className="auth-sub">Log in to cast votes, file reports, and track your impact.</p>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="auth-field">
            <span className="field-icon">
              <svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg>
            </span>
            <input
              type="email"
              placeholder="Email address"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={busy}
            />
          </div>

          <div className="auth-field">
            <span className="field-icon">
              <svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>
            </span>
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
            />
            <button
              type="button"
              className="field-toggle"
              aria-label={showPw ? 'Hide password' : 'Show password'}
              onClick={() => setShowPw(v => !v)}
              dangerouslySetInnerHTML={{ __html: showPw ? EYE_OFF : EYE_OPEN }}
            />
          </div>

          <button type="submit" className="auth-btn auth-btn-primary" disabled={busy}>
            <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
            <span>{busy ? 'Signing in…' : 'Log In'}</span>
          </button>

          <div className="auth-divider">or continue with</div>

          <button type="button" className="auth-btn auth-btn-google" onClick={google}>
            <svg viewBox="0 0 24 24">
              <path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5c-.2 1.2-.9 2.2-1.9 2.9v2.4h3.1c1.8-1.7 2.8-4.1 2.8-7.1z" fill="#4285F4" stroke="none"/>
              <path d="M12 22c2.6 0 4.8-.9 6.4-2.4l-3.1-2.4c-.9.6-2 .9-3.3.9-2.5 0-4.6-1.7-5.4-4H3.4v2.5C5 19.4 8.3 22 12 22z" fill="#34A853" stroke="none"/>
              <path d="M6.6 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.5H3.4C2.5 9 2 10.9 2 13s.5 4 1.4 5.5L6.6 14z" fill="#FBBC05" stroke="none"/>
              <path d="M12 5.5c1.4 0 2.7.5 3.7 1.4l2.8-2.8C16.8 2.6 14.6 2 12 2 8.3 2 5 4.6 3.4 7.5l3.2 2.5c.8-2.3 2.9-4 5.4-4z" fill="#EA4335" stroke="none"/>
            </svg>
            <span>Continue with Google</span>
          </button>
        </form>

        <p className="auth-foot">
          New to Ona Wakenya?<Link to="/signup">Create an account</Link>
        </p>

        <p className="auth-fine">
          🔐 Anonymous-friendly · End-to-end encrypted votes<br />
          Auth handled securely by Supabase
        </p>
      </div>

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}