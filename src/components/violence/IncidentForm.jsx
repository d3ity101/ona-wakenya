import { useState } from 'react';
import { ProIcon } from '@/lib/icons';
import { COUNTY_NAMES, INCIDENT_TYPES } from '@/lib/counties';

const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export default function IncidentForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [incidentType, setIncidentType] = useState('physical_assault');
  const [severity, setSeverity] = useState('medium');
  const [county, setCounty] = useState('');
  const [ward, setWard] = useState('');
  const [incidentDate, setIncidentDate] = useState(() =>
    new Date().toISOString().slice(0, 16) // local datetime-local format
  );
  const [victimCount, setVictimCount] = useState(0);
  const [busy, setBusy] = useState(false);

  const canSubmit = title.trim().length >= 3
    && description.trim().length >= 20
    && county
    && incidentDate;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        incident_type: incidentType,
        severity,
        county,
        ward: ward.trim() || null,
        incident_date: new Date(incidentDate).toISOString(),
        victim_count: parseInt(victimCount || '0', 10),
        perpetrator_affiliation: 'unknown',
        source_url: null,
        latitude: null,
        longitude: null,
      });
      setTitle('');
      setDescription('');
      setWard('');
      setVictimCount(0);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="violence-form" onSubmit={handleSubmit}>
      <h3><ProIcon name="alert" size={22} /> Report a Violence Incident</h3>
      <p style={{ opacity: 0.75, marginBottom: '1rem', fontSize: '0.9rem' }}>
        Anonymous. Reports are stored against a random local ID — no names or
        contact info are collected. <strong>Do not</strong> include personal
        identifying information about victims or perpetrators.
      </p>

      <input
        type="text"
        placeholder="Short title (e.g. 'Attack on campaign convoy')"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={busy}
        style={{ marginBottom: '1rem' }}
      />

      <textarea
        placeholder="Describe what happened. Include date/time, location, and observable facts. Minimum 20 characters."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={busy}
      />

      <div className="form-row">
        <select value={incidentType} onChange={(e) => setIncidentType(e.target.value)} disabled={busy}>
          {INCIDENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} disabled={busy}>
          {SEVERITIES.map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <select value={county} onChange={(e) => setCounty(e.target.value)} disabled={busy} required>
          <option value="">Select county…</option>
          {COUNTY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      <div className="form-row">
        <input
          type="text"
          placeholder="Ward / area (optional)"
          value={ward}
          onChange={(e) => setWard(e.target.value)}
          disabled={busy}
        />
        <input
          type="datetime-local"
          value={incidentDate}
          onChange={(e) => setIncidentDate(e.target.value)}
          disabled={busy}
          max={new Date().toISOString().slice(0, 16)}
        />
        <input
          type="number"
          min="0"
          placeholder="Victims (approx.)"
          value={victimCount}
          onChange={(e) => setVictimCount(e.target.value)}
          disabled={busy}
        />
      </div>

      <button type="submit" className="submit-violence-btn" disabled={busy || !canSubmit}>
        <ProIcon name="submit" size={18} /> {busy ? 'Submitting…' : 'Submit Incident'}
      </button>
    </form>
  );
}