import { useState } from 'react';
import { ProIcon } from '@/lib/icons';

const CATEGORIES = ['Politics', 'Security', 'Economy', 'Health', 'Environment', 'Other'];

export default function ReportForm({ onSubmit }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('Politics');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (content.trim().length < 20) return;
    setBusy(true);
    try {
      await onSubmit({ title, content, location, category });
      setTitle('');
      setContent('');
      setLocation('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="submit-report" onSubmit={handleSubmit}>
      <h3><ProIcon name="submit" size={22} /> Submit a Report</h3>
      <p style={{ opacity: 0.7, marginBottom: '1rem' }}>
        Share news for community verification. Anonymous by default.
      </p>
      <input
        type="text"
        placeholder="Report Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={busy}
        style={{ marginBottom: '1rem' }}
      />
      <textarea
        placeholder="What happened? Be specific..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        disabled={busy}
      />
      <div className="form-row">
        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          disabled={busy}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={busy}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <button type="submit" className="submit-btn" disabled={busy || !title.trim() || content.trim().length < 20}>
        <ProIcon name="submit" size={18} /> {busy ? 'Submitting…' : 'Submit Report'}
      </button>
    </form>
  );
}