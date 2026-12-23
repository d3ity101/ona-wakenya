import { ProIcon } from '@/lib/icons';
import { timeAgo } from '@/lib/format';

export default function ReportCard({ report, alreadyVoted, onVote }) {
  const total = (report.truth_votes || 0) + (report.fiction_votes || 0);
  const truthPct = total ? Math.round(((report.truth_votes || 0) / total) * 100) : 0;
  const scoreClass = truthPct >= 70 ? 'high' : truthPct >= 40 ? 'medium' : 'low';
  const scoreLabel = truthPct >= 70 ? 'Likely True' : truthPct >= 40 ? 'Disputed' : 'Likely False';

  const witnessCount = report.witness_count || 0;

  return (
    <div className="report-card" data-report-id={report.id}>
      <div className="report-title-row">
        <h3>{report.title}</h3>
        <span className={`score-badge ${scoreClass}`}>
          <ProIcon name="verify" size={14} /> {scoreLabel} — {truthPct}%
        </span>
      </div>

      <div className="meta">
        <span><ProIcon name="candidate" size={14} /> {report.author_handle || '@anonymous'}</span>
        <span><ProIcon name="calendar" size={14} /> {timeAgo(report.created_at)}</span>
        <span><ProIcon name="chart" size={14} /> {report.category}</span>
        <span><ProIcon name="community" size={14} /> {witnessCount} witnesses</span>
      </div>

      <div className="content">{report.content}</div>

      <div className="witness-chain">
        {witnessCount > 0 ? (
          Array.from({ length: Math.min(6, witnessCount) }).map((_, i) => (
            <span key={i} className="witness-tag">👤 Witness {i + 1}</span>
          ))
        ) : (
          <span className="witness-tag" style={{ opacity: 0.5 }}>No witnesses yet</span>
        )}
      </div>

      <div className="vote-buttons">
        <button
          className="truth-btn"
          disabled={!!alreadyVoted}
          onClick={() => onVote(report.id, 'truth')}
        >
          <ProIcon name="approve" size={16} /> Truth ({report.truth_votes || 0})
        </button>
        <button
          className="fiction-btn"
          disabled={!!alreadyVoted}
          onClick={() => onVote(report.id, 'fiction')}
        >
          <ProIcon name="reject" size={16} /> Fiction ({report.fiction_votes || 0})
        </button>
      </div>
    </div>
  );
}