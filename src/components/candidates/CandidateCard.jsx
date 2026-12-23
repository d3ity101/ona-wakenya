import { useRef } from 'react';
import { ProIcon } from '@/lib/icons';

export default function CandidateCard({ candidate, selected, onSelect, onOpen, onShare, onLongPress }) {
  const key = candidate.source_id || candidate.id;
  const seat = candidate.seat || candidate.position || 'Unknown';
  const votePercentage = candidate.votes
    ? Math.min(100, Math.round((candidate.votes / 15600) * 100))
    : 0;
  const sc = candidate.scorecard || {};
  const hasScorecard = (sc.pros?.length > 0) || (sc.cons?.length > 0);
  const rating = sc.overall_rating;
  const ratingColor = rating?.startsWith('A') ? 'var(--success)'
    : rating?.startsWith('B') ? 'var(--primary)'
    : rating?.startsWith('C') ? 'var(--accent)'
    : 'var(--live-red)';

  const sourceLabel = {
    'provisional-aspirant': 'Provisional',
    'party-primary-winner': 'Party Primary',
    'iebc-cleared': 'IEBC Confirmed',
    'by-election-gazette': 'Gazetted',
  }[candidate.source] || candidate.source || 'Provisional';

  const sourceClass = candidate.source === 'iebc-cleared' ? 'cleared'
    : candidate.source === 'party-primary-winner' ? 'cleared'
    : candidate.candidate_status === 'speculative' ? 'speculative'
    : 'provisional';

  const imageSrc = candidate.image_url || candidate.image;

  // ----- Long-press detection (touch + mouse) -----
  const timerRef = useRef(null);
  const startPosRef = useRef({ x: 0, y: 0 });
  const longPressedRef = useRef(false);
  const LONG_PRESS_MS = 500;
  const MOVE_THRESHOLD = 12;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startPress = (x, y) => {
    startPosRef.current = { x, y };
    longPressedRef.current = false;
    clearTimer();
    timerRef.current = setTimeout(() => {
      longPressedRef.current = true;
      onLongPress?.(key);
    }, LONG_PRESS_MS);
  };

  const movePress = (x, y) => {
    const dx = Math.abs(x - startPosRef.current.x);
    const dy = Math.abs(y - startPosRef.current.y);
    if (dx > MOVE_THRESHOLD || dy > MOVE_THRESHOLD) clearTimer();
  };

  const endPress = (e) => {
    clearTimer();
    if (longPressedRef.current) {
      // Prevent the click from firing after a long press
      e.preventDefault();
      e.stopPropagation();
      longPressedRef.current = false;
      return true;
    }
    return false;
  };

  const handleClick = (e) => {
    if (e.target.closest('button')) return;
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onOpen(key);
  };

  return (
    <div
      className={`candidate-card ${selected ? 'selected' : ''}`}
      onClick={handleClick}
      onMouseDown={(e) => startPress(e.clientX, e.clientY)}
      onMouseMove={(e) => movePress(e.clientX, e.clientY)}
      onMouseUp={(e) => endPress(e)}
      onMouseLeave={clearTimer}
      onTouchStart={(e) => {
        const t = e.touches[0];
        startPress(t.clientX, t.clientY);
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        movePress(t.clientX, t.clientY);
      }}
      onTouchEnd={(e) => endPress(e)}
    >
      <div className="candidate-card-head">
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
        <div className="candidate-meta">
          <h3>{candidate.name || 'Unknown'}</h3>
          <span className="party-pill">{candidate.party || 'Independent'}</span>
          <span className="candidate-seat">
            🏛️ {seat}
            {candidate.county ? ` · 📍 ${candidate.county}` : ''}
          </span>
          {candidate.slogan && <span className="candidate-slogan">"{candidate.slogan}"</span>}
          <span className={`source-badge ${sourceClass}`}>{sourceLabel}</span>
        </div>
      </div>

      <div className="popularity">
        <div className="popularity-row">
          <span>Popularity</span>
          <span>{votePercentage}%</span>
        </div>
        <div className="popularity-bar">
          <div
            className="popularity-fill"
            style={{ width: `${votePercentage}%`, background: candidate.color || '#2563eb' }}
          />
        </div>
      </div>

      {hasScorecard && (
        <div className="scorecard-strip">
          {sc.pros?.length > 0 && <span className="pro">✅ {sc.pros.length} Pros</span>}
          {sc.cons?.length > 0 && <span className="con">⚠️ {sc.cons.length} Cons</span>}
          {sc.scandals?.length > 0 && <span className="scandal">🚨 {sc.scandals.length} Scandals</span>}
          {rating && <span className="rating" style={{ color: ratingColor }}>Rating: {rating}</span>}
        </div>
      )}

      <div className="candidate-actions">
        <button
          className="btn-compare"
          onClick={(e) => { e.stopPropagation(); onSelect(key); }}
        >
          <ProIcon name="compare" size={14} /> {selected ? 'Selected' : 'Compare'}
        </button>
        <button
          className="btn-share"
          onClick={(e) => { e.stopPropagation(); onShare(key); }}
        >
          <ProIcon name="share" size={14} /> Share
        </button>
        <button
          className="btn-close"
          onClick={(e) => { e.stopPropagation(); onOpen(key); }}
        >
          <ProIcon name="candidate" size={14} /> Details
        </button>
      </div>
    </div>
  );
}