import { ProIcon } from '@/lib/icons';
import { timeAgo } from '@/lib/format';

export default function ReportsTable({ reports, onSetStatus, variant = 'admin' }) {
  if (!reports.length) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
        <ProIcon name="submit" size={42} />
        <p style={{ marginTop: '1rem' }}>No reports in the queue</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Location</th>
            <th>Status</th>
            <th>Age</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {reports.map(r => (
            <tr key={r.id}>
              <td>
                <div style={{ fontWeight: 700 }}>{r.title}</div>
                <div style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: 2 }}>
                  {(r.content || '').slice(0, 80)}
                  {(r.content || '').length > 80 ? '…' : ''}
                </div>
              </td>
              <td>{r.location || '—'}</td>
              <td>
                <span className={`badge ${
                  r.status === 'verified' ? 'verified'
                  : r.status === 'rejected' ? 'flagged'
                  : 'pending'
                }`}>
                  {r.status || 'pending'}
                </span>
              </td>
              <td style={{ fontSize: '0.8rem', opacity: 0.6 }}>{timeAgo(r.created_at)}</td>
              <td>
                {variant === 'admin' ? (
                  <>
                    <button className="action-btn approve" onClick={() => onSetStatus(r.id, 'verified')}>
                      <ProIcon name="approve" size={12} /> Approve
                    </button>
                    <button className="action-btn reject" onClick={() => onSetStatus(r.id, 'rejected')}>
                      <ProIcon name="reject" size={12} /> Reject
                    </button>
                  </>
                ) : (
                  <>
                    <button className="mod-btn verify" onClick={() => onSetStatus(r.id, 'verified')}>
                      <ProIcon name="verify" size={12} /> Verify
                    </button>
                    <button className="mod-btn reject" onClick={() => onSetStatus(r.id, 'rejected')}>
                      <ProIcon name="reject" size={12} /> Reject
                    </button>
                    <button className="mod-btn flag" onClick={() => onSetStatus(r.id, 'flagged')}>
                      <ProIcon name="flag" size={12} /> Flag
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