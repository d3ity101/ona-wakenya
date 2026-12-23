import { useMemo } from 'react';
import { useReports } from '@/hooks/useReports';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import ReportForm from '@/components/community/ReportForm';
import ReportCard from '@/components/community/ReportCard';
import '@/styles/community.css';

export default function Community() {
  usePageBg('bg-community');
  const { reports, loading, userVotes, submitReport, vote } = useReports();
  const { toast, show } = useToast();

  const stats = useMemo(() => {
    const verified = reports.filter(r => r.status === 'verified').length;
    const verifiers = new Set(reports.map(r => r.author_anonymous_id).filter(Boolean));
    const accuracy = reports.length ? Math.round((verified / reports.length) * 100) : 0;
    return { total: reports.length, verified, verifiers: verifiers.size, accuracy };
  }, [reports]);

  const handleSubmit = async (data) => {
    const res = await submitReport(data);
    if (res?.offline) show('Report saved offline — will sync when online', 'success');
    else show('Report submitted for verification', 'success');
  };

  const handleVote = async (reportId, kind) => {
    const res = await vote(reportId, kind);
    if (res?.already) { show('You already rated this report', 'info'); return; }
    show(kind === 'truth' ? '✅ Marked as truth' : '🚩 Marked as fiction', 'success');
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="community-hero">
        <h1>Community Verification</h1>
        <p>Rate the credibility of reports. Only the truth survives.</p>
      </div>

      <div className="community-stats">
        <div className="community-stat"><h3>{stats.total}</h3><p>Total Reports</p></div>
        <div className="community-stat"><h3>{stats.verified}</h3><p>Verified</p></div>
        <div className="community-stat"><h3>{stats.verifiers}</h3><p>Active Verifiers</p></div>
        <div className="community-stat"><h3>{stats.accuracy}%</h3><p>Accuracy Rate</p></div>
      </div>

      <ReportForm onSubmit={handleSubmit} />

      {loading && reports.length === 0 ? (
        <div className="loading-state"><div className="spinner"></div><p>Loading reports...</p></div>
      ) : reports.length === 0 ? (
        <div className="loading-state">
          <div style={{ fontSize: '3rem' }}>📰</div>
          <p style={{ opacity: 0.7 }}>No reports yet. Submit the first one.</p>
        </div>
      ) : (
        reports.map(r => (
          <ReportCard
            key={r.id}
            report={r}
            alreadyVoted={userVotes[r.id]}
            onVote={handleVote}
          />
        ))
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}