export default function PollCard({ poll, votedCandidateId, onVote }) {
  const total = poll.total_votes || 0;
  const candidates = poll.candidates || [];
  const progressPct = Math.min(100, Math.round((total / 5000) * 100));

  const candidatePct = (c) => total ? Math.round(((c.votes || 0) / total) * 100) : 0;

  return (
    <div className="poll-card" data-poll-id={poll.id}>
      <div className="poll-header">
        <h2>{poll.title}</h2>
        <span className="poll-seat">{poll.seat}</span>
      </div>
      {poll.description && <p className="poll-description">{poll.description}</p>}

      <div className="poll-progress">
        <div className="progress-bar" style={{ ['--progress-width']: `${progressPct}%` }} />
        <span className="vote-count">{total.toLocaleString()} votes</span>
      </div>

      <div className="candidates-grid">
        {candidates.map(c => {
          const isVoted = votedCandidateId === c.id;
          const pct = candidatePct(c);
          return (
            <div
              key={c.id}
              className={`candidate-card ${isVoted ? 'voted' : ''}`}
              onClick={() => !votedCandidateId && onVote(poll.id, c.id)}
              style={{ cursor: votedCandidateId ? 'default' : 'pointer' }}
            >
              <div className="candidate-avatar" style={{ background: c.color || '#2563eb' }}>
                {(c.name || '?').charAt(0)}
              </div>
              <div className="candidate-info">
                <h4>{c.name}</h4>
                <span className="party">{c.party}</span>
                <div className="vote-bar">
                  <div className="vote-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="vote-stats">
                  {Number(c.votes || 0).toLocaleString()} votes ({pct}%)
                </span>
              </div>
              {isVoted && <div className="vote-badge">✓</div>}
            </div>
          );
        })}
      </div>

      {votedCandidateId ? (
        <div className="already-voted">✅ You have already voted in this poll</div>
      ) : (
        <div className="vote-cta">Click a candidate to vote</div>
      )}
    </div>
  );
}