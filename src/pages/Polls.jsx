import { useMemo, useState } from 'react';
import { usePolls } from '@/hooks/usePolls';
import { useOffline } from '@/hooks/useOffline';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import PollCard from '@/components/polls/PollCard';
import { ProIcon } from '@/lib/icons';
import '@/styles/polls.css';

const FILTERS = [
  { key: 'all', label: 'All Polls', icon: 'poll' },
  { key: 'pre-election', label: 'Pre-Election', icon: 'vote' },
  { key: 'exit-poll', label: 'Exit Poll', icon: 'chart' },
  { key: 'live-results', label: 'Live Results', icon: 'chart' },
];

export default function Polls() {
  usePageBg('bg-polls');
  const { polls, loading, votes, castVote } = usePolls();
  const { online, pendingCount } = useOffline();
  const { toast, show } = useToast();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return polls;
    return polls.filter(p => (p.type || 'pre-election') === filter);
  }, [polls, filter]);

  const totalVotes = polls.reduce((s, p) => s + (p.total_votes || 0), 0);

  const handleVote = async (pollId, candidateId) => {
    const res = await castVote(pollId, candidateId);
    if (res?.offline) show('Vote saved offline — will sync when online', 'info');
    else show('Vote recorded ✅', 'success');
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="polls-hero">
        <h1>Ona Wakenya Polls</h1>
        <p>Cast your vote anonymously. Every voice matters.</p>
        <div className="badge-container">
          <span className="badge-pill"><ProIcon name="shield" size={18} /> Privacy First</span>
          <span className="badge-pill"><ProIcon name="download" size={18} /> Offline-Capable</span>
          <span className="badge-pill"><ProIcon name="candidate" size={18} /> Anonymous</span>
          <span className="badge-pill"><ProIcon name="chart" size={18} /> Real-Time</span>
        </div>
      </div>

      {!online && (
        <div className="offline-banner">
          <ProIcon name="offline" size={18} />
          You are offline. Your votes will be saved and synced when you reconnect.
        </div>
      )}

      <div className="poll-filters">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={filter === f.key ? 'active' : ''}
            onClick={() => setFilter(f.key)}
          >
            <ProIcon name={f.icon} size={18} /> {f.label}
          </button>
        ))}
      </div>

      <div className="poll-stats">
        <div className="stat-box"><h3>{polls.length}</h3><p>Active Polls</p></div>
        <div className="stat-box"><h3>{totalVotes.toLocaleString()}</h3><p>Total Votes</p></div>
        <div className="stat-box"><h3>{pendingCount}</h3><p>Pending Sync</p></div>
        <div className="stat-box"><h3>{Object.keys(votes).length}</h3><p>Your Votes</p></div>
      </div>

      {loading && polls.length === 0 ? (
        <div className="loading-state"><div className="spinner"></div><p>Loading polls...</p></div>
      ) : filtered.length === 0 ? (
        <div className="loading-state">
          <div style={{ fontSize: '3rem' }}>🗳️</div>
          <p style={{ opacity: 0.7 }}>No polls yet</p>
        </div>
      ) : (
        filtered.map(poll => (
          <PollCard
            key={poll.id}
            poll={poll}
            votedCandidateId={votes[poll.id]}
            onVote={handleVote}
          />
        ))
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}