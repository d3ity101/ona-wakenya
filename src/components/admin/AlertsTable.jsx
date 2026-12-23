import { ProIcon } from '@/lib/icons';
import { timeAgo } from '@/lib/format';

export default function AlertsTable({ alerts, onSetStatus, onDelete, variant = 'admin' }) {
  if (!alerts.length) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
        <ProIcon name="alert" size={42} />
        <p style={{ marginTop: '1rem' }}>No alerts in the queue</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Alert</th>
            <th>Location</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map(a => (
            <tr key={a.id}>
              <td>
                <div style={{ fontWeight: 700 }}>{a.title}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: 2 }}>{timeAgo(a.created_at)}</div>
              </td>
              <td>{a.location}</td>
              <td>
                <span className={`badge ${
                  a.severity === 'critical' || a.severity === 'high' ? 'flagged'
                  : a.severity === 'medium' ? 'pending'
                  : 'active'
                }`}>
                  {a.severity || 'medium'}
                </span>
              </td>
              <td>
                <span className={`badge ${a.status === 'verified' ? 'verified' : 'pending'}`}>
                  {a.status || 'unverified'}
                </span>
              </td>
              <td>
                {variant === 'admin' ? (
                  <>
                    <button className="action-btn edit" onClick={() => onSetStatus(a.id, 'verified')}>
                      <ProIcon name="verify" size={12} /> Verify
                    </button>
                    <button className="action-btn delete" onClick={() => onDelete(a.id)}>
                      <ProIcon name="delete" size={12} /> Close
                    </button>
                  </>
                ) : (
                  <>
                    <button className="mod-btn verify" onClick={() => onSetStatus(a.id, 'verified')}>
                      <ProIcon name="verify" size={12} /> Verify
                    </button>
                    <button className="mod-btn reject" onClick={() => onSetStatus(a.id, 'rejected')}>
                      <ProIcon name="reject" size={12} /> Reject
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}