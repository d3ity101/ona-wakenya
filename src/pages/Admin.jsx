import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdminData } from '@/hooks/useAdminData';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import ReportsTable from '@/components/admin/ReportsTable';
import AlertsTable from '@/components/admin/AlertsTable';
import CandidatesEditor from '@/components/admin/CandidatesEditor';
import { ProIcon } from '@/lib/icons';
import '@/styles/admin.css';

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'chart' },
  { key: 'reports', label: 'Reports', icon: 'submit' },
  { key: 'alerts', label: 'Alerts', icon: 'alert' },
  { key: 'candidates', label: 'Candidates', icon: 'candidate' },
];

export default function Admin() {
  usePageBg('bg-alerts');
  const { isAdmin, loading: authLoading } = useAuth();
  const {
    reports, alerts, candidates, loading, refresh,
    setReportStatus, setAlertStatus, deleteAlert, updateCandidate,
  } = useAdminData();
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
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  const pendingReports = reports.filter(r => !r.status || r.status === 'pending').length;
  const pendingAlerts = alerts.filter(a => a.status === 'unverified').length;

  const handleReportStatus = async (id, status) => {
    const ok = await setReportStatus(id, status);
    show(ok ? `Report → ${status}` : 'Failed to update report', ok ? 'success' : 'error');
  };
  const handleAlertStatus = async (id, status) => {
    const ok = await setAlertStatus(id, status);
    show(ok ? `Alert → ${status}` : 'Failed to update alert', ok ? 'success' : 'error');
  };
  const handleDeleteAlert = async (id) => {
    const ok = await deleteAlert(id);
    show(ok ? 'Alert closed' : 'Failed to close alert', ok ? 'success' : 'error');
  };
  const handleUpdateCandidate = async (id, patch) => {
    const ok = await updateCandidate(id, patch);
    show(ok ? 'Candidate saved' : 'Save failed', ok ? 'success' : 'error');
    return ok;
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="admin-hero">
        <h1>Admin Dashboard</h1>
        <p>Manage content, moderate reports, and oversee platform operations.</p>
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
          <div className="admin-stats">
            <div className="admin-stat"><h3>{reports.length}</h3><p>Reports</p></div>
            <div className="admin-stat"><h3>{pendingReports}</h3><p>Reports Pending</p></div>
            <div className="admin-stat"><h3>{alerts.length}</h3><p>Alerts</p></div>
            <div className="admin-stat"><h3>{pendingAlerts}</h3><p>Alerts Unverified</p></div>
            <div className="admin-stat"><h3>{candidates.length}</h3><p>Candidates</p></div>
          </div>

          {loading && reports.length === 0 && alerts.length === 0 ? (
            <div className="loading-state"><div className="spinner"></div></div>
          ) : (
            <>
              <div className="admin-card">
                <div className="card-header">
                  <h3><ProIcon name="submit" size={22} /> Reports Pending Review</h3>
                  <span className="badge pending">{pendingReports} Pending</span>
                </div>
                <ReportsTable
                  reports={reports.filter(r => !r.status || r.status === 'pending').slice(0, 5)}
                  onSetStatus={handleReportStatus}
                  variant="admin"
                />
              </div>

              <div className="admin-card">
                <div className="card-header">
                  <h3><ProIcon name="alert" size={22} /> Active Security Alerts</h3>
                  <span className="badge active">{pendingAlerts} Unverified</span>
                </div>
                <AlertsTable
                  alerts={alerts.slice(0, 5)}
                  onSetStatus={handleAlertStatus}
                  onDelete={handleDeleteAlert}
                  variant="admin"
                />
              </div>
            </>
          )}
        </>
      )}

      {tab === 'reports' && (
        <div className="admin-card">
          <div className="card-header">
            <h3><ProIcon name="submit" size={22} /> All Reports</h3>
            <span className="badge pending">{reports.length} total</span>
          </div>
          <ReportsTable reports={reports} onSetStatus={handleReportStatus} variant="admin" />
        </div>
      )}

      {tab === 'alerts' && (
        <div className="admin-card">
          <div className="card-header">
            <h3><ProIcon name="alert" size={22} /> All Alerts</h3>
            <span className="badge active">{alerts.length} total</span>
          </div>
          <AlertsTable alerts={alerts} onSetStatus={handleAlertStatus} onDelete={handleDeleteAlert} variant="admin" />
        </div>
      )}

      {tab === 'candidates' && (
        <CandidatesEditor
          candidates={candidates}
          onUpdate={handleUpdateCandidate}
          onRefresh={refresh}
        />
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}