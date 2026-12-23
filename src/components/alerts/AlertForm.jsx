import { useState } from 'react';
import { ProIcon } from '@/lib/icons';

const TYPES = [
  { value: 'police', label: 'Police Deployment' },
  { value: 'goon', label: 'Goon Sighting' },
  { value: 'protest', label: 'Protest / March' },
  { value: 'rally', label: 'Political Rally' },
  { value: 'emergency', label: 'Emergency' },
];
const SEVERITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export default function AlertForm({ onSubmit }) {
  const [type, setType] = useState('police');
  const [severity, setSeverity] = useState('medium');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    setBusy(true);
    try {
      await onSubmit({ type, severity, location: location || 'Unknown', description });
      setDescription('');
      setLocation('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="report-alert" onSubmit={handleSubmit}>
      <h3><ProIcon name="alert" size={22} /> Report an Incident</h3>
      <p style={{ opacity: 0.7, marginBottom: '1rem' }}>
        Help the community stay safe. Reports are anonymous.
      </p>
      <div className="form-row">
        <select value={type} onChange={(e) => setType(e.target.value)} disabled={busy}>
          {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={severity} onChange={(e) => setSeverity(e.target.value)} disabled={busy}>
          {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>
      <input
        type="text"
        placeholder="Location (e.g., Nairobi CBD, Kasarani)"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        disabled={busy}
        style={{ width: '100%', marginBottom: '1rem' }}
      />
      <textarea
        placeholder="Describe what's happening..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        disabled={busy}
      />
      <button type="submit" className="submit-alert-btn" disabled={busy || !description.trim()}>
        <ProIcon name="submit" size={18} /> {busy ? 'Submitting…' : 'Submit Alert'}
      </button>
    </form>
  );
}