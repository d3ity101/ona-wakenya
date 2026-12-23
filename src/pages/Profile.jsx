import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUserActivity } from '@/hooks/useUserActivity';
import { usePageBg } from '@/hooks/usePageBg';
import { ProIcon } from '@/lib/icons';
import { fmtNum, fmtDate } from '@/lib/format';
import '@/styles/profile.css';

const ACTIVITY_KIND_ICON = {
  vote: 'vote',
  report: 'submit',
  alert: 'alert',
  rsvp: 'calendar',
};

export default function Profile() {
  usePageBg('bg-profile');
  const navigate = useNavigate();
  const { session, user, role, displayName, isAdmin, isModerator, signOut } = useAuth();
  const { activity, loading } = useUserActivity();

  useEffect(() => {
    if (!session) return;
    localStorage.setItem('userDisplayName', displayName);
  }, [session, displayName]);

  if (!session) {
    return (
      <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
        <div className="guest-card">
          <div className="guest-icon">
            <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </div>
          <h1>You're not signed in</h1>
          <p>Create a free account to cast votes, submit reports, and track your credibility score.</p>
          <div className="guest-actions">
            <Link to="/login" className="btn-login">
              <svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 4l3 3"/><path d="M15 6l3 3"/></svg>
              <span>Log In</span>
            </Link>
            <Link to="/signup" className="btn-signup">
              <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const initials = displayName.slice(0, 2).toUpperCase();
  const isStaff = isAdmin || isModerator;
  const votesCount = activity.votes.length;
  const reportsCount = activity.reports.length;
  const alertsCount = activity.alerts.length;
  const credibility = parseInt(localStorage.getItem('ona_user_credibility') || '75', 10) || 75;
  const totalItems = votesCount + reportsCount + alertsCount + activity.rsvps.length;

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <section className="profile-hero">
        <div className="avatar-wrap">{initials}</div>
        <h1>{displayName}</h1>
        <span className="profile-badge">
          {isStaff ? '🛡️' : '✅'} {role.toUpperCase()}
        </span>
        <div className="profile-meta">
          <span>
            <svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg>
            {user.email || '—'}
          </span>
          <span>
            <svg viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
            Joined {fmtDate(user.created_at)}
          </span>
        </div>
      </section>

      <section className="profile-stats">
        <div className="profile-stat">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z"/><path d="M9 19V9a2 2 0 012-2h2a2 2 0 012 2v10"/><path d="M15 19V5a2 2 0 012-2h2a2 2 0 012 2v14"/></svg>
          </div>
          <h3>{fmtNum(votesCount)}</h3>
          <p>Votes Cast</p>
        </div>
        <div className="profile-stat">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24"><path d="M4 4v16"/><path d="M4 6h12l-2 4 2 4H4"/></svg>
          </div>
          <h3>{fmtNum(reportsCount)}</h3>
          <p>Reports Submitted</p>
        </div>
        <div className="profile-stat">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          </div>
          <h3>{fmtNum(alertsCount)}</h3>
          <p>Alerts Reported</p>
        </div>
        <div className="profile-stat">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
          <h3>{credibility}%</h3>
          <p>Credibility Score</p>
        </div>
      </section>

      <section className="profile-card">
        <div className="card-head">
          <h2>
            <svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Account Details
          </h2>
        </div>
        <div className="acct-row">
          <div className="acct-icon"><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
          <div className="acct-label">Name</div>
          <div className="acct-value">{displayName}</div>
        </div>
        <div className="acct-row">
          <div className="acct-icon"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M22 6l-10 7L2 6"/></svg></div>
          <div className="acct-label">Email</div>
          <div className="acct-value">{user.email || '—'}</div>
        </div>
        <div className="acct-row">
          <div className="acct-icon"><svg viewBox="0 0 24 24"><path d="M12 3l8 4v6c0 5-3.5 8-8 8s-8-3-8-8V7l8-4z"/></svg></div>
          <div className="acct-label">Role</div>
          <div className="acct-value">{role.toUpperCase()}</div>
        </div>
        <div className="acct-row">
          <div className="acct-icon"><svg viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg></div>
          <div className="acct-label">Joined</div>
          <div className="acct-value">{fmtDate(user.created_at)}</div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>
          <span>Log Out</span>
        </button>
      </section>

      <section className="profile-card">
        <div className="card-head">
          <h2>
            <svg viewBox="0 0 24 24"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2z"/><path d="M9 19V9a2 2 0 012-2h2a2 2 0 012 2v10"/><path d="M15 19V5a2 2 0 012-2h2a2 2 0 012 2v14"/></svg>
            My Activity
          </h2>
          <span className="count-badge">{totalItems} items</span>
        </div>
        {loading ? (
          <div className="activity-empty">
            <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
            <p>Loading activity…</p>
          </div>
        ) : totalItems === 0 ? (
          <div className="activity-empty">
            <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M8 15h8"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/></svg>
            <p>No activity yet. Cast your first vote or file a report.</p>
          </div>
        ) : (
          <div className="activity-list">
            {[
              ...activity.votes.map(v => ({
                kind: 'vote',
                title: 'Voted in a poll',
                sub: `${v.candidate_name ? v.candidate_name + ' · ' : ''}${v.is_offline ? 'Offline · ' : ''}${fmtDate(v.created_at)}`,
              })),
              ...activity.reports.map(r => ({
                kind: 'report',
                title: r.title || 'Submitted a report',
                sub: `${r.category || 'General'} · ${r.status || 'pending'} · ${fmtDate(r.created_at)}`,
              })),
              ...activity.alerts.map(a => ({
                kind: 'alert',
                title: a.title || 'Filed an alert',
                sub: `${a.location || 'Unknown'} · ${a.severity || 'medium'} · ${fmtDate(a.created_at)}`,
              })),
              ...activity.rsvps.map(r => ({
                kind: 'rsvp',
                title: 'RSVPed to a rally',
                sub: `${r.rally_id || 'Rally'} · ${fmtDate(r.created_at)}`,
              })),
            ].map((row, idx) => (
              <div key={idx} className={`activity-item ${row.kind}`}>
                <div className="activity-icon">
                  <ProIcon name={ACTIVITY_KIND_ICON[row.kind]} size={16} />
                </div>
                <div className="activity-body">
                  <div className="activity-title">{row.title}</div>
                  <div className="activity-sub">{row.sub}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isStaff ? (
        <section className="staff-access">
          <h3>
            <svg viewBox="0 0 24 24"><path d="M12 3l8 4v6c0 5-3.5 8-8 8s-8-3-8-8V7l8-4z"/></svg>
            Staff Access
          </h3>
          <p>You have {role.toUpperCase()} privileges.</p>
          <div className="staff-btns">
            {isAdmin && (
              <Link to="/admin" className="btn-admin">
                <svg viewBox="0 0 24 24"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>
                <span>Admin Dashboard</span>
              </Link>
            )}
            {isModerator && (
              <Link to="/moderator" className="btn-moderator">
                <svg viewBox="0 0 24 24"><path d="M12 3l8 4v6c0 5-3.5 8-8 8s-8-3-8-8V7l8-4z"/></svg>
                <span>Moderator Dashboard</span>
              </Link>
            )}
          </div>
        </section>
      ) : (
        <section className="staff-access">
          <h3>
            <svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 4l3 3"/><path d="M15 6l3 3"/></svg>
            Staff Access
          </h3>
          <p>Contact admin to request moderator or admin privileges.</p>
        </section>
      )}
    </div>
  );
}