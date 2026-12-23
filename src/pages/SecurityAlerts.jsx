import { useMemo } from 'react';
import { useAlerts } from '@/hooks/useAlerts';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import AlertCard from '@/components/alerts/AlertCard';
import AlertForm from '@/components/alerts/AlertForm';
import { ProIcon } from '@/lib/icons';
import '@/styles/alerts.css';

const SEVERITIES = [
  { key: 'critical', label: 'Critical', icon: 'offline' },
  { key: 'high', label: 'High', icon: 'alert' },
  { key: 'medium', label: 'Medium', icon: 'police' },
  { key: 'low', label: 'Low', icon: 'online' },
];

export default function SecurityAlerts() {
  usePageBg('bg-alerts');
  const { alerts, loading, submitAlert, verifyAlert, bumpReportCount } = useAlerts();
  const { toast, show } = useToast();

  const counts = useMemo(() => {
    const c = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const a of alerts) if (c[a.severity] !== undefined) c[a.severity]++;
    return c;
  }, [alerts]);

  const handleSubmit = async (data) => {
    const res = await submitAlert(data);
    if (res?.offline) show('Alert saved offline — will sync when online', 'info');
    else show('Alert submitted 🚨', 'success');
  };

  const handleVerify = async (id) => {
    const ok = await verifyAlert(id);
    show(ok ? 'Alert verified ✅' : 'Could not verify alert', ok ? 'success' : 'error');
  };

  const handleReport = (id) => {
    bumpReportCount(id);
    show('Thank you for reporting! 🙏', 'success');
  };

  const handleShare = async (id) => {
    const a = alerts.find(x => x.id === id);
    if (!a) return;
    const text = `${a.description}\n📍 ${a.location}\n${(a.severity || '').toUpperCase()} severity`;
    if (navigator.share) {
      navigator.share({ title: `🚨 ${a.title}`, text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      show('📋 Copied to clipboard!', 'success');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="alerts-hero">
        <h1>Security Alerts</h1>
        <p>Real-time alerts on police, goon movements, and emergencies</p>
        <div className="severity-row">
          {SEVERITIES.map(s => (
            <span key={s.key} className="severity-pill">
              <ProIcon name={s.icon} size={14} /> {s.label}
            </span>
          ))}
        </div>
      </div>

      <div className="alert-stats">
        <div className="alert-stat critical"><h3>{counts.critical}</h3><div className="label">Critical Alerts</div></div>
        <div className="alert-stat high"><h3>{counts.high}</h3><div className="label">High Priority</div></div>
        <div className="alert-stat medium"><h3>{counts.medium}</h3><div className="label">Medium Priority</div></div>
        <div className="alert-stat low"><h3>{counts.low}</h3><div className="label">Low Priority</div></div>
      </div>

      <AlertForm onSubmit={handleSubmit} />

      {loading && alerts.length === 0 ? (
        <div className="loading-state"><div className="spinner"></div><p>Loading alerts...</p></div>
      ) : alerts.length === 0 ? (
        <div className="loading-state">
          <div style={{ fontSize: '3rem' }}>🛡️</div>
          <p style={{ opacity: 0.7 }}>No alerts yet. Be the first to report an incident.</p>
        </div>
      ) : (
        alerts.slice(0, 20).map(a => (
          <AlertCard
            key={a.id}
            alert={a}
            onVerify={handleVerify}
            onReport={handleReport}
            onShare={handleShare}
          />
        ))
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}