import { ProIcon } from '@/lib/icons';
import { timeAgo } from '@/lib/format';

const SEVERITY_EMOJI = { low: '🟢', medium: '🔵', high: '🟡', critical: '🔴' };
const TYPE_EMOJI = { police: '🚓', goon: '👤', protest: '✊', rally: '📢', emergency: '🚨' };

export default function AlertCard({ alert, onVerify, onReport, onShare }) {
  const isVerified = alert.status === 'verified';
  const isHigh = alert.severity === 'high' || alert.severity === 'critical';

  return (
    <div className={`alert-card ${alert.severity || ''} ${alert.status || ''}`}>
      <div className="alert-header">
        <h3>{TYPE_EMOJI[alert.type] || '📢'} {alert.title}</h3>
        <span className={`alert-type ${alert.type}`}>{(alert.type || '').toUpperCase()}</span>
      </div>

      <p style={{ margin: '0.5rem 0' }}>{alert.description}</p>

      <div className="alert-meta">
        <span>📍 {alert.location}</span>
        <span>{SEVERITY_EMOJI[alert.severity] || '🟢'} {(alert.severity || '').toUpperCase()}</span>
        <span>{timeAgo(alert.created_at)}</span>
        <span>{isVerified ? '✅ Verified' : '⏳ Unverified'}</span>
        <span>📊 {alert.report_count || 0} reports</span>
      </div>

      <div className="alert-actions">
        <button className="verify-btn" onClick={() => onVerify(alert.id)}>
          <ProIcon name="approve" size={16} /> Verify
        </button>
        <button className="report-btn" onClick={() => onReport(alert.id)}>
          <ProIcon name="submit" size={16} /> Add Report
        </button>
        <button className="share-btn" onClick={() => onShare(alert.id)}>
          <ProIcon name="share" size={16} /> Share
        </button>
      </div>

      {isHigh && (
        <div style={{
          marginTop: '0.5rem', padding: '0.5rem',
          background: 'rgba(220, 38, 38, 0.1)', borderRadius: 8,
          border: '1px solid var(--live-red)',
          color: 'var(--live-red)', fontWeight: 700, fontSize: '0.9rem',
        }}>
          ⚠️ HIGH SEVERITY — Take caution
        </div>
      )}
    </div>
  );
}