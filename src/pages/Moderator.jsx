import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdminData } from '@/hooks/useAdminData';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import ReportsTable from '@/components/admin/ReportsTable';
import AlertsTable from '@/components/admin/AlertsTable';
import { ProIcon } from '@/lib/icons';
import '@/styles/admin.css';

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'chart' },
  { key: 'reports', label: 'Reports Queue', icon: 'submit' },
  { key: 'alerts', label: 'Alerts Queue', icon: 'alert' },
];

export default function Moderator() {
  usePageBg('bg-community');
  const { isModerator, isAdmin, loading: authLoading } = useAuth();
  const { reports, alerts, loading, setReportStatus, setAlertStatus } = useAdminData();
  const { toast, show } = useToast();
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    document.body.classList.add('admin-layout');
    return () => document.body.classList.remove('admin-layout');
  }, []);

  if (authLoading) {
    return (
      <div className="loading-state" style={{ padding: '4rem 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }
  if (!isModerator && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  const pending = reports.filter(r => !r.status || r.status === 'pending');
  const unverifiedAlerts = alerts.filter(a => a.status === 'unverified');

  const handleReportStatus = async (id, status) => {
    const ok = await setReportStatus(id, status);
    show(ok ? `Report → ${status}` : 'Failed', ok ? 'success' : 'error');
  };
  const handleAlertStatus = async (id, status) => {
    const ok = await setAlertStatus(id, status);
    show(ok ? `Alert → ${status}` : 'Failed', ok ? 'success' : 'error');
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="mod-hero">
        <h1>Moderator Dashboard</h1>
        <p>Verify reports, validate alerts, and maintain community integrity.</p>
      </div>

      <div className="mod-stats">
        <div className="mod-stat"><h3>{pending.length}</h3><p>Pending Reports</p></div>
        <div className="mod-stat"><h3>{unverifiedAlerts.length}</h3><p>Alerts to Verify</p></div>
        <div className="mod-stat"><h3>{reports.filter(r => r.status === 'verified').length}</h3><p>Verified Reports</p></div>
        <div className="mod-stat">
          <h3>{reports.length ? Math.round((reports.filter(r => r.status === 'verified').length / reports.length) * 100) : 0}%</h3>
          <p>Accuracy Rate</p>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map(t => (
          <button
            key={t.key}
            className={tab === t.key ? 'active' : ''}
            onClick={() => setTab(t.key)}
          >
            <ProIcon name={t.icon} size={18} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="mod-card">
            <div className="card-header">
              <h3><ProIcon name="submit" size={22} /> Verification Queue — Reports</h3>
              <span className="badge pending">{pending.length} pending</span>
            </div>
            <ReportsTable
              reports={pending.slice(0, 10)}
              onSetStatus={handleReportStatus}
              variant="mod"
            />
          </div>

          <div className="mod-card">
            <div className="card-header">
              <h3><ProIcon name="alert" size={22} /> Alerts to Verify</h3>
              <span className="badge active">{unverifiedAlerts.length} unverified</span>
            </div>
            <AlertsTable
              alerts={unverifiedAlerts.slice(0, 10)}
              onSetStatus={handleAlertStatus}
              variant="mod"
            />
          </div>
        </>
      )}

      {tab === 'reports' && (
        <div className="mod-card">
          <div className="card-header">
            <h3><ProIcon name="submit" size={22} /> Reports Queue</h3>
            <span className="badge pending">{pending.length} pending</span>
          </div>
          <ReportsTable
            reports={pending}
            onSetStatus={handleReportStatus}
            variant="mod"
          />
        </div>
      )}

      {tab === 'alerts' && (
        <div className="mod-card">
          <div className="card-header">
            <h3><ProIcon name="alert" size={22} /> Alerts Queue</h3>
            <span className="badge active">{unverifiedAlerts.length} unverified</span>
          </div>
          <AlertsTable
            alerts={unverifiedAlerts}
            onSetStatus={handleAlertStatus}
            variant="mod"
          />
        </div>
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}