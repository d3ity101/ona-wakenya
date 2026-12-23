import { useMemo } from 'react';

export default function Leaderboard({ candidates, totalVotes }) {
  const sorted = useMemo(
    () => [...candidates].sort((a, b) => (b.votes || 0) - (a.votes || 0)),
    [candidates]
  );
  const maxVotes = sorted[0]?.votes || 1;

  if (!sorted.length) {
    return (
      <div style={{ textAlign: 'center', opacity: 0.5, padding: '1rem' }}>
        Loading results…
      </div>
    );
  }

  return (
    <div>
      {sorted.map((c, i) => {
        const pct = totalVotes ? Math.round((c.votes / totalVotes) * 100) : 0;
        const barWidth = Math.round((c.votes / maxVotes) * 100);
        return (
          <div
            key={c.id}
            className="leaderboard-item"
            style={{ animation: `fadeInUp 0.5s ease ${i * 0.1}s both` }}
          >
            <span className="rank">#{i + 1}</span>
            <span className="name">{c.name}</span>
            <div className="bar">
              <div
                className="fill"
                style={{ width: `${barWidth}%`, background: c.color || '#2563eb' }}
              />
            </div>
            <span className="votes">{pct}%</span>
          </div>
        );
      })}
    </div>
  );
}