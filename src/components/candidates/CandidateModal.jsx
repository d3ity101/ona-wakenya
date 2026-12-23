import { useEffect } from 'react';
import { ProIcon } from '@/lib/icons';

export default function CandidateModal({ candidate, onClose, onCompare, onShare }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  if (!candidate) return null;

  const key = candidate.source_id || candidate.id;
  const seat = candidate.seat || candidate.position || 'Unknown';
  const sc = candidate.scorecard || {};
  const hasScorecard = (sc.pros?.length > 0) || (sc.cons?.length > 0);
  const hasScandals = sc.scandals?.length > 0;
  const rating = sc.overall_rating;
  const ratingColor = rating?.startsWith('A') ? 'var(--success)'
    : rating?.startsWith('B') ? 'var(--primary)'
    : rating?.startsWith('C') ? 'var(--accent)'
    : 'var(--live-red)';

  const imageSrc = candidate.image_url || candidate.image;

  return (
    <div className="candidate-modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="candidate-modal">
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-head">
          <div className="candidate-avatar" style={{ background: candidate.color || '#2563eb' }}>
            {imageSrc ? (
              <img
                src={`/${imageSrc.replace(/^\/+/, '')}`}
                alt={candidate.name}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.textContent = (candidate.name || '?').charAt(0);
                }}
              />
            ) : (
              (candidate.name || '?').charAt(0)
            )}
          </div>
          <h2>{candidate.name}</h2>
          <div className="modal-pills">
            <span>{candidate.party || 'Independent'}</span>
            <span>🏛️ {seat}</span>
          </div>
          {candidate.slogan && <p className="modal-slogan">"{candidate.slogan}"</p>}
          {(candidate.county || candidate.constituency || candidate.ward) && (
            <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>
              📍 {[candidate.county, candidate.constituency, candidate.ward].filter(Boolean).join(' • ')}
            </p>
          )}
          {candidate.coalition && (
            <p style={{ opacity: 0.5, fontSize: '0.8rem' }}>{candidate.coalition}</p>
          )}
        </div>

        <div className="modal-stats">
          <div className="modal-stat">
            <div className="value">{Number(candidate.votes || 0).toLocaleString()}</div>
            <div className="label">Total Votes</div>
          </div>
          <div className="modal-stat">
            <div className="value" style={{ color: ratingColor }}>{rating || 'N/A'}</div>
            <div className="label">Overall Rating</div>
          </div>
        </div>

        {candidate.manifesto && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontWeight: 700, marginBottom: '0.3rem' }}>📜 Manifesto</h4>
            <p style={{ opacity: 0.8, lineHeight: 1.6 }}>{candidate.manifesto}</p>
          </div>
        )}

        {candidate.track_record && (
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontWeight: 700, marginBottom: '0.3rem' }}>📋 Track Record</h4>
            <p style={{ opacity: 0.8 }}>{candidate.track_record}</p>
          </div>
        )}

        {hasScorecard && (
          <div className="scorecard-section">
            <h4>📊 The Scorecard</h4>
            <div className="scorecard-cols">
              {sc.pros?.length > 0 && (
                <div className="scorecard-col pros">
                  <h5>✅ Pros ({sc.pros.length})</h5>
                  <ul>
                    {sc.pros.map((p, i) => (
                      <li key={i}>
                        <span>{p.desc}</span>
                        <span className="src">
                          Source: {p.source || 'Unknown'} {p.verified ? '✅' : '❓'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {sc.cons?.length > 0 && (
                <div className="scorecard-col cons">
                  <h5>⚠️ Cons ({sc.cons.length})</h5>
                  <ul>
                    {sc.cons.map((c, i) => (
                      <li key={i}>
                        <span>{c.desc}</span>
                        <span className="src">
                          Source: {c.source || 'Unknown'} {c.verified ? '✅' : '❓'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {hasScandals && (
          <div className="scandals-section">
            <h5>🚨 Scandals</h5>
            {sc.scandals.map((s, i) => (
              <div key={i} className="scandal-item">
                <div className="title">{s.title}</div>
                <div className="desc">{s.desc}</div>
                <div className="status">Status: {s.status}</div>
              </div>
            ))}
          </div>
        )}

        <div className="candidate-actions" style={{ marginTop: '1.5rem' }}>
          <button className="btn-compare" onClick={() => { onCompare(key); onClose(); }}>
            <ProIcon name="compare" size={16} /> Compare
          </button>
          <button className="btn-share" onClick={() => onShare(key)}>
            <ProIcon name="share" size={16} /> Share
          </button>
          <button className="btn-close" onClick={onClose}>
            <ProIcon name="reject" size={16} /> Close
          </button>
        </div>
      </div>
    </div>
  );
}