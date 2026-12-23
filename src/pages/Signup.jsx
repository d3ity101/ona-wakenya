import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import '@/styles/auth.css';

const EYE_OPEN = '<svg viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function strengthOf(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}

export default function Signup() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const { toast, show } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => strengthOf(password), [password]);

  useEffect(() => {
    if (session) navigate('/', { replace: true });
  }, [session, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) { show('Email and password are required', 'warning'); return; }
    if (!EMAIL_RE.test(email)) { show('Enter a valid email address', 'warning'); return; }
    if (password.length < 6) { show('Password must be at least 6 characters', 'warning'); return; }
    if (password !== confirm) { show('Passwords do not match', 'warning'); return; }
    if (!supabase) { show('Supabase not configured', 'error'); return; }

    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: name || email.split('@')[0],
            role: 'user', // forced — role is server-side only
          },
        },
      });
      if (error) throw error;

      if (data?.user && !data?.session) {
        show('✅ Check your email to confirm the account', 'success');
        setBusy(false);
        return;
      }
      show('✅ Account created — redirecting…', 'success');
      setTimeout(() => navigate('/', { replace: true }), 800);
    } catch (err) {
      const msg = String(err?.message || err);
      if (/already registered|already exists/i.test(msg)) {
        show('That email already has an account — try logging in', 'warning');
      } else if (/password.*weak/i.test(msg)) {
        show('Password is too weak — try a longer one', 'warning');
      } else {
        show(msg, 'error');
      }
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
            <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
          </div>
          <h1>Create your account</h1>
          <p className="auth-sub">Join thousands casting anonymous, encrypted votes.</p>
        </div>

        <form onSubmit={submit} noValidate>
          <div className="auth-field">
            <span className="field-icon">
              <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            </span>
            <input
              type="text"
              placeholder="Display name"
              autoComplete="nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={busy}
            />
          </div>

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
              placeholder="Password (min 6 characters)"
              autoComplete="new-password"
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

          <div className={`pw-strength ${strength ? `s${strength}` : ''}`}>
            <div className="pw-fill" />
          </div>

          <div className="auth-field">
            <span className="field-icon">
              <svg viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>
            </span>
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="Confirm password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={busy}
            />
          </div>

          <button type="submit" className="auth-btn auth-btn-primary" disabled={busy}>
            <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
            <span>{busy ? 'Creating account…' : 'Create Account'}</span>
          </button>

          <div className="auth-divider">or continue with</div>

          <button type="button" className="auth-btn auth-btn-google" onClick={google}>
            <svg viewBox="0 0 24 24">
              <path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5c-.2 1.2-.9 2.2-1.9 2.9v2.4h3.1c1.8-1.7 2.8-4.1 2.8-7.1z" fill="#4285F4" stroke="none"/>
              <path d="M12 22c2.6 0 4.8-.9 6.4-2.4l-3.1-2.4c-.9.6-2 .9-3.3.9-2.5 0-4.6-1.7-5.4-4H3.4v2.5C5 19.4 8.3 22 12 22z" fill="#34A853" stroke="none"/>
              <path d="M6.6 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.5H3.4C2.5 9 2 10.9 2 13s.5 4 1.4 5.5L6.6 14z" fill="#FBBC05" stroke="none"/>
              <path d="M12 5.5c1.4 0 2.7.5 3.7 1.4l2.8-2.8C16.8 2.6 14.6 2 12 2 8.3 2 5 4.6 3.4 7.5l3.2 2.5c.8-2.3 2.9-4 5.4-4z" fill="#EA4335" stroke="none"/>
            </svg>
            <span>Sign up with Google</span>
          </button>
        </form>

        <p className="auth-foot">
          Already have an account?<Link to="/login">Log in</Link>
        </p>

        <p className="auth-fine">
          🔐 By signing up you agree to our community guidelines.<br />
          Anonymous-friendly · No phone number required
        </p>
      </div>

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}