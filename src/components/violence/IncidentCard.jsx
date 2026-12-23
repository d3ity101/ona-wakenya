import { ProIcon } from '@/lib/icons';
import { fmtDate, timeAgo } from '@/lib/format';
import { INCIDENT_TYPES } from '@/lib/counties';

const SEVERITY_EMOJI = { low: '🟢', medium: '🔵', high: '🟡', critical: '🔴' };

const TYPE_LABEL = Object.fromEntries(INCIDENT_TYPES.map(t => [t.value, t.label]));

export default function IncidentCard({ incident }) {
  const isExternal = incident.source && incident.source !== 'user-reported';
  const verified = incident.verification_level >= 2;

  return (
    <div className={`incident-card ${incident.severity} ${verified ? 'verified' : ''}`}>
      <div className="incident-head">
        <h3>{incident.title}</h3>
        <span className="incident-type-badge">
          {TYPE_LABEL[incident.incident_type] || incident.incident_type}
        </span>
      </div>

      <p style={{ margin: '0.5rem 0' }}>{incident.description}</p>

      <div className="incident-meta">
        <span>📍 {incident.county}{incident.ward ? ` · ${incident.ward}` : ''}</span>
        <span>{SEVERITY_EMOJI[incident.severity]} {incident.severity?.toUpperCase()}</span>
        <span>📅 {fmtDate(incident.incident_date)}</span>
        {incident.victim_count > 0 && <span>👥 {incident.victim_count} victims</span>}
        <span className={`source ${isExternal ? 'external' : ''}`}>
          {incident.source || 'user-reported'}
        </span>
        {verified && <span>✅ Verified</span>}
        <span style={{ marginLeft: 'auto', opacity: 0.6 }}>{timeAgo(incident.created_at)}</span>
      </div>
    </div>
  );
}