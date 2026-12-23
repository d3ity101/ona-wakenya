import { ProIcon } from '@/lib/icons';
import { fmtDateTime } from '@/lib/format';

const STATUS_LABEL = {
  upcoming: { text: '📅 Upcoming', cls: 'upcoming' },
  ongoing:  { text: '🔴 Live Now',  cls: 'ongoing' },
  completed:{ text: '✅ Completed', cls: 'completed' },
};

export default function RallyCard({ rally, rsvped, onRsvp, onShare }) {
  const status = rally.status || 'upcoming';
  const label = STATUS_LABEL[status] || STATUS_LABEL.upcoming;
  const going = Math.max(0, Math.round((rally.rsvp_count || 0) / 10));

  return (
    <div className={`rally-card ${status}`}>
      <div className="rally-header">
        <h2>{rally.title}</h2>
        <span className={`rally-status ${label.cls}`}>{label.text}</span>
      </div>

      {rally.description && (
        <p style={{ margin: '0.5rem 0', opacity: 0.8 }}>{rally.description}</p>
      )}

      <div className="rally-details">
        <div className="rally-detail"><span>📍</span><span>{rally.location}</span></div>
        <div className="rally-detail"><span>📅</span><span>{fmtDateTime(rally.date)}</span></div>
        <div className="rally-detail"><span>🏛️</span><span>{rally.party}</span></div>
        <div className="rally-detail"><span>👥</span><span>{(rally.rsvp_count || 0).toLocaleString()} RSVPs</span></div>
      </div>

      {Array.isArray(rally.candidates) && rally.candidates.length > 0 && (
        <div style={{ margin: '0.5rem 0' }}>
          <strong>Expected Candidates:</strong>
          <div className="rally-candidates">
            {rally.candidates.map((c, i) => (
              <span key={i} className="candidate-tag">{c}</span>
            ))}
          </div>
        </div>
      )}

      <div className="rally-rsvp">
        <button className={`rsvp-btn ${rsvped ? 'rsvped' : ''}`} onClick={() => onRsvp(rally.id)}>
          {rsvped ? '✅ RSVPed' : '📝 RSVP'}
        </button>
        <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>
          {rsvped ? "You're going!" : `${going} people going`}
        </span>
        <button
          onClick={() => onShare(rally.id)}
          style={{
            background: 'none', border: 'none', color: 'var(--primary)',
            fontWeight: 600, cursor: 'pointer', marginLeft: 'auto',
          }}
        >
          🔗 Share
        </button>
      </div>

      {status === 'ongoing' && (
        <div style={{
          marginTop: '0.5rem', padding: '0.5rem',
          background: 'rgba(220, 38, 38, 0.1)', borderRadius: 8,
          border: '1px solid var(--live-red)',
        }}>
          🔴 <strong>Live coverage ongoing!</strong>
          <button
            onClick={() => (window.location.href = '/reels')}
            style={{
              background: 'var(--live-red)', color: 'white', border: 'none',
              padding: '0.2rem 1rem', borderRadius: 5, fontWeight: 600,
              cursor: 'pointer', marginLeft: '0.5rem',
            }}
          >
            Watch Live
          </button>
        </div>
      )}
    </div>
  );
}