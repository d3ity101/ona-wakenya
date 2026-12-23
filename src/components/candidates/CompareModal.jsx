import { useEffect } from 'react';
import { ProIcon } from '@/lib/icons';

export default function CompareModal({ candidates, onRemove, onClose }) {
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

  if (candidates.length < 2) return null;

  const seat = candidates[0]?.seat || candidates[0]?.position || 'the same seat';
  const county = candidates[0]?.county ? ` · ${candidates[0].county}` : '';
  const maxVotes = Math.max(...candidates.map(c => c.votes || 0), 1);

  // Compute shared rating scale for visual bars
  const ratingColor = (r) => r?.startsWith('A') ? 'var(--success)'
    : r?.startsWith('B') ? 'var(--primary)'
    : r?.startsWith('C') ? 'var(--accent)'
    : 'var(--live-red)';

  return (
    <div
      className="compare-modal-backdrop"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="compare-modal">
        <div className="compare-modal-head">
          <div>
            <h2>Comparing {candidates.length} candidates for {seat}{county}</h2>
            <p className="subhead">
              All data side-by-side: popularity, stronghold, pros, cons, scandals, and ratings.
            </p>
          </div>
          <button className="compare-close" onClick={onClose} aria-label="Close">
            <ProIcon name="reject" size={20} />
          </button>
        </div>

        <div className="compare-modal-grid" style={{
          gridTemplateColumns: `repeat(${candidates.length}, minmax(240px, 1fr))`,
        }}>
          {candidates.map(c => {
            const key = c.source_id || c.id;
            const img = c.image_url || c.image;
            const sc = c.scorecard || {};
            const hasScore = (sc.pros?.length > 0) || (sc.cons?.length > 0) || (sc.scandals?.length > 0);
            const votesPct = Math.round(((c.votes || 0) / maxVotes) * 100);
            const hasStronghold = c.county || c.constituency || c.ward;

            return (
              <div key={key} className="compare-col">
                {/* Remove button (top-right corner of column) */}
                <button
                  className="compare-remove-btn"
                  onClick={() => onRemove(key)}
                  aria-label={`Remove ${c.name}`}
                  title="Remove from comparison"
                >
                  <ProIcon name="reject" size={14} />
                </button>

                {/* Header: avatar, name, party, seat */}
                <div className="compare-col-head">
                  <div className="candidate-avatar" style={{ background: c.color || '#2563eb' }}>
                    {img ? (
                      <img
                        src={`/${img.replace(/^\/+/, '')}`}
                        alt={c.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          e.currentTarget.parentElement.textContent = (c.name || '?').charAt(0);
                        }}
                      />
                    ) : (c.name || '?').charAt(0)}
                  </div>
                  <h3>{c.name}</h3>
                  <span className="party-pill">{c.party || 'Independent'}</span>
                  <span className="candidate-seat">
                    🏛️ {c.seat || c.position || 'Unknown'}
                  </span>
                  {c.slogan && (
                    <span className="candidate-slogan">"{c.slogan}"</span>
                  )}
                </div>

                {/* Popularity bar */}
                <div className="compare-section">
                  <div className="compare-section-label">📊 Popularity</div>
                  <div className="compare-popularity">
                    <div className="compare-popularity-row">
                      <span>{(c.votes || 0).toLocaleString()} votes</span>
                      <strong>{votesPct}% of max</strong>
                    </div>
                    <div className="popularity-bar">
                      <div className="popularity-fill" style={{
                        width: `${votesPct}%`,
                        background: c.color || '#2563eb',
                      }} />
                    </div>
                  </div>
                </div>

                {/* Stronghold */}
                <div className="compare-section">
                  <div className="compare-section-label">📍 Stronghold</div>
                  {hasStronghold ? (
                    <div className="compare-stronghold">
                      {c.county && <span>🏙️ {c.county}</span>}
                      {c.constituency && <span>🗳️ {c.constituency}</span>}
                      {c.ward && <span>🏘️ {c.ward}</span>}
                      {c.coalition && <span>🤝 {c.coalition}</span>}
                    </div>
                  ) : (
                    <div className="compare-empty">—</div>
                  )}
                </div>

                {/* Overall rating */}
                <div className="compare-section">
                  <div className="compare-section-label">⭐ Overall Rating</div>
                  <div className="compare-rating" style={{ color: ratingColor(sc.overall_rating) }}>
                    {sc.overall_rating || 'N/A'}
                  </div>
                </div>

                {/* Scorecard */}
                {hasScore && (
                  <>
                    {/* Pros */}
                    <div className="compare-section">
                      <div className="compare-section-label" style={{ color: 'var(--success)' }}>
                        ✅ Pros ({sc.pros?.length || 0})
                      </div>
                      {sc.pros?.length > 0 ? (
                        <ul className="compare-list pros">
                          {sc.pros.map((p, i) => (
                            <li key={i}>
                              <strong>{p.category}:</strong> {p.desc}
                              <span className="src">— {p.source || 'Unknown'} {p.verified ? '✅' : '❓'}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="compare-empty">No pros listed</div>
                      )}
                    </div>

                    {/* Cons */}
                    <div className="compare-section">
                      <div className="compare-section-label" style={{ color: 'var(--accent)' }}>
                        ⚠️ Cons ({sc.cons?.length || 0})
                      </div>
                      {sc.cons?.length > 0 ? (
                        <ul className="compare-list cons">
                          {sc.cons.map((c2, i) => (
                            <li key={i}>
                              <strong>{c2.category}:</strong> {c2.desc}
                              <span className="src">— {c2.source || 'Unknown'} {c2.verified ? '✅' : '❓'}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="compare-empty">No cons listed</div>
                      )}
                    </div>

                    {/* Scandals */}
                    <div className="compare-section">
                      <div className="compare-section-label" style={{ color: 'var(--live-red)' }}>
                        🚨 Scandals ({sc.scandals?.length || 0})
                      </div>
                      {sc.scandals?.length > 0 ? (
                        <ul className="compare-list scandals">
                          {sc.scandals.map((s, i) => (
                            <li key={i}>
                              <strong>{s.title}</strong>
                              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>{s.desc}</div>
                              <span className="status">Status: {s.status}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="compare-empty">No scandals</div>
                      )}
                    </div>
                  </>
                )}

                {/* Manifesto snippet */}
                {c.manifesto && (
                  <div className="compare-section">
                    <div className="compare-section-label">📜 Manifesto</div>
                    <p style={{ fontSize: '0.82rem', opacity: 0.85, lineHeight: 1.5 }}>
                      {c.manifesto}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="compare-modal-actions">
          <button className="btn-close-compare" onClick={onClose}>
            <ProIcon name="reject" size={16} /> Close & Clear Selection
          </button>
        </div>
      </div>
    </div>
  );
}