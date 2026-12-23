import { useEffect, useRef } from 'react';
import { useElection } from '@/hooks/useElection';
import { usePageBg } from '@/hooks/usePageBg';
import Leaderboard from '@/components/election/Leaderboard';
import { timeAgo } from '@/lib/format';
import '@/styles/election.css';

export default function ElectionHQ() {
  usePageBg('bg-election');
  const {
    presidential, totalVotes, turnoutPct,
    countiesReported, totalCounties, reportingPct,
    feed, loading, lastUpdated, countdown,
  } = useElection();

  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = 0;
  }, [feed.length]);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="election-hero">
        <h1>📊 Election Headquarters</h1>
        <p>Live tracking, real-time results, and community-verified data</p>
        <div className="countdown">
          <span className="live-indicator"></span>
          Election Day: <span>{countdown.text}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-title">📈 Voter Turnout</div>
          <div className="turnout-display">
            <div className="percentage">{turnoutPct}%</div>
            <div className="label">of registered voters</div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', opacity: 0.7 }}>
              {totalVotes.toLocaleString()} votes cast
            </div>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-title">🏆 Presidential Race</div>
          {loading && presidential.length === 0 ? (
            <div style={{ textAlign: 'center', opacity: 0.5, padding: '1rem' }}>
              Loading results…
            </div>
          ) : (
            <Leaderboard candidates={presidential} totalVotes={totalVotes} />
          )}
        </div>

        <div className="dashboard-card">
          <div className="card-title">📍 Counties Reporting</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ fontWeight: 700 }}>{countiesReported}/{totalCounties}</span>
            <span style={{ opacity: 0.7 }}>{reportingPct}%</span>
          </div>
          <div className="counties-bar">
            <div className="fill" style={{ width: `${reportingPct}%` }} />
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.9rem', opacity: 0.7 }}>
            Last updated:{' '}
            <span>
              {lastUpdated ? timeAgo(lastUpdated) : 'just now'}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="card-title">📡 Live Updates</div>
        <div className="live-feed-scroll" ref={feedRef}>
          {feed.length === 0 ? (
            <div style={{ textAlign: 'center', opacity: 0.5, padding: '2rem' }}>
              Waiting for updates…
            </div>
          ) : (
            feed.map(entry => (
              <div key={entry.id} className="feed-entry">
                <span className="time">{entry.time.toLocaleTimeString()}</span>
                <span>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}