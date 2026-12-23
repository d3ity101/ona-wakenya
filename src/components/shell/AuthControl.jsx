import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useOffline } from '@/hooks/useOffline';

const ICON = {
  vote: <svg viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z"/><path d="M9 19V9a2 2 0 012-2h2a2 2 0 012 2v10"/><path d="M15 19V5a2 2 0 012-2h2a2 2 0 012 2v14"/></svg>,
  report: <svg viewBox="0 0 24 24"><path d="M4 4v16"/><path d="M4 6h12l-2 4 2 4H4"/></svg>,
  alert: <svg viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>,
  star: <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  user: <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  out: <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>,
  arrow: <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>,
  download: <svg viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
};

export default function AuthControl() {
  const { session, displayName, loading, signOut } = useAuth();
  const { online } = useOffline();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Close popover on outside click or Escape
  useEffect(() => {
    const onClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const isAndroid = /Android/i.test(navigator.userAgent);
  const initials = displayName.slice(0, 2).toUpperCase();

  const stats = {
    votes: parseInt(localStorage.getItem('ona_user_votes') || '0', 10) || 0,
    reports: parseInt(localStorage.getItem('ona_user_reports') || '0', 10) || 0,
    alerts: parseInt(localStorage.getItem('ona_user_alerts') || '0', 10) || 0,
    credibility: (parseInt(localStorage.getItem('ona_user_credibility') || '75', 10) || 75) + '%',
  };

  return (
    <div id="authControl" ref={containerRef}>
      <a
        className="download-chip"
        href="/apps/ona-wakenya.apk"
        download="ona-wakenya.apk"
        title="Download the Android app"
      >
        {ICON.download}
        <span className="label-full">Download for Android</span>
        <span className="label-short">{isAndroid ? 'Get App' : 'APK'}</span>
      </a>

      {!loading && !session && (
        <div className="auth-pill">
          <button className="auth-text-btn" onClick={() => navigate('/login')}>
            Log in
          </button>
          <button className="auth-text-btn primary" onClick={() => navigate('/signup')}>
            Sign up
          </button>
        </div>
      )}

      {!loading && session && (
        <>
          <div className="auth-pill">
            <button
              type="button"
              className="auth-avatar-btn"
              aria-label="Open account menu"
              title={displayName}
              onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
            >
              {initials}
              <span className={`presence-dot ${!online ? 'offline' : ''}`} title={online ? 'Online' : 'Offline'} />
            </button>
          </div>

          <div
            id="authPopover"
            className={open ? 'open' : ''}
            role="dialog"
            aria-label="Account menu"
          >
            <div className="popover-head">
              <div className="auth-avatar-btn" style={{ cursor: 'default', width: 38, height: 38, fontSize: '.8rem' }}>
                {initials}
              </div>
              <div className="who">
                <span className="name">{displayName}</span>
                <span className="role">voter</span>
              </div>
            </div>

            <div className="snapshot">
              <div className="row">{ICON.vote}<span>Votes cast</span><strong>{stats.votes}</strong></div>
              <div className="row">{ICON.report}<span>Reports</span><strong>{stats.reports}</strong></div>
              <div className="row">{ICON.alert}<span>Alerts</span><strong>{stats.alerts}</strong></div>
              <div className="row">{ICON.star}<span>Credibility</span><strong>{stats.credibility}</strong></div>
            </div>

            <div className="popover-actions">
              <a className="view-full" href="/profile" onClick={(e) => { e.preventDefault(); setOpen(false); navigate('/profile'); }}>
                {ICON.user}<span>View Full Profile</span>{ICON.arrow}
              </a>
              <button
                type="button"
                className="signout"
                onClick={async () => {
                  await signOut();
                  setOpen(false);
                }}
              >
                {ICON.out}<span>Sign out</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}