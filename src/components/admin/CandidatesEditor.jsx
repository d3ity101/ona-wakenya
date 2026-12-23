import { useMemo, useState } from 'react';
import { ProIcon } from '@/lib/icons';

const SOURCES = ['provisional-aspirant', 'party-primary-winner', 'iebc-cleared', 'by-election-gazette'];
const STATUSES = ['announced', 'speculative', 'cleared', 'withdrawn', 'disqualified', 'deleted'];

function CandidateEditorCard({ candidate, onSave }) {
  const [edit, setEdit] = useState({
    name: candidate.name || '',
    party: candidate.party || '',
    seat: candidate.seat || candidate.position || '',
    county: candidate.county || '',
    constituency: candidate.constituency || '',
    manifesto: candidate.manifesto || '',
    votes: candidate.votes ?? 0,
    source: candidate.source || 'provisional-aspirant',
    candidate_status: candidate.candidate_status || 'announced',
    verified: !!candidate.verified,
  });
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked
      : e.target.type === 'number' ? parseInt(e.target.value || '0', 10)
      : e.target.value;
    setEdit(s => ({ ...s, [key]: value }));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    await onSave(candidate.id, edit);
    setSaving(false);
    setDirty(false);
  };

  const reset = () => {
    setEdit({
      name: candidate.name || '',
      party: candidate.party || '',
      seat: candidate.seat || candidate.position || '',
      county: candidate.county || '',
      constituency: candidate.constituency || '',
      manifesto: candidate.manifesto || '',
      votes: candidate.votes ?? 0,
      source: candidate.source || 'provisional-aspirant',
      candidate_status: candidate.candidate_status || 'announced',
      verified: !!candidate.verified,
    });
    setDirty(false);
  };

  return (
    <div className="candidate-editor-card">
      <div className="head">
        <div className="avatar" style={{ background: candidate.color || '#2563eb' }}>
          {candidate.image ? (
            <img
              src={`/${candidate.image}`}
              alt={candidate.name}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement.textContent = (candidate.name || '?').charAt(0);
              }}
            />
          ) : (candidate.name || '?').charAt(0)}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="name">{candidate.name}</div>
          <div className="sub">ID: {candidate.id}</div>
        </div>
        {dirty && <span className="badge pending">Unsaved</span>}
      </div>

      <label>Name</label>
      <input type="text" value={edit.name} onChange={set('name')} />

      <label>Party</label>
      <input type="text" value={edit.party} onChange={set('party')} />

      <label>Seat</label>
      <input type="text" value={edit.seat} onChange={set('seat')} />

      <label>County</label>
      <input type="text" value={edit.county} onChange={set('county')} placeholder="e.g. Nairobi" />

      <label>Constituency (MP only)</label>
      <input type="text" value={edit.constituency} onChange={set('constituency')} />

      <label>Votes</label>
      <input type="number" value={edit.votes} onChange={set('votes')} min="0" />

      <label>Source</label>
      <select value={edit.source} onChange={set('source')}>
        {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <label>Status</label>
      <select value={edit.candidate_status} onChange={set('candidate_status')}>
        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
      </select>

      <label>Manifesto</label>
      <textarea value={edit.manifesto} onChange={set('manifesto')} rows={3} />

      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textTransform: 'none', letterSpacing: 0 }}>
        <input
          type="checkbox"
          checked={edit.verified}
          onChange={set('verified')}
          style={{ width: 'auto' }}
        />
        Verified against official source
      </label>

      <div className="actions">
        <button
          className="action-btn edit"
          onClick={save}
          disabled={saving || !dirty}
          style={{ opacity: saving || !dirty ? 0.5 : 1 }}
        >
          <ProIcon name="approve" size={12} /> {saving ? 'Saving…' : 'Save'}
        </button>
        <button
          className="action-btn reject"
          onClick={reset}
          disabled={!dirty}
          style={{ opacity: dirty ? 1 : 0.4 }}
        >
          <ProIcon name="reject" size={12} /> Reset
        </button>
      </div>
    </div>
  );
}

export default function CandidatesEditor({ candidates, onUpdate, onRefresh }) {
  const [query, setQuery] = useState('');
  const [seatFilter, setSeatFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    let list = [...candidates];
    if (seatFilter !== 'all') list = list.filter(c => (c.seat || c.position || '').toLowerCase() === seatFilter.toLowerCase());
    if (sourceFilter !== 'all') list = list.filter(c => (c.source || 'provisional-aspirant') === sourceFilter);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.party || '').toLowerCase().includes(q) ||
        (c.county || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [candidates, query, seatFilter, sourceFilter]);

  const seats = useMemo(() => {
    const s = new Set(candidates.map(c => c.seat || c.position).filter(Boolean));
    return ['all', ...Array.from(s)];
  }, [candidates]);

  const handleSave = async (id, patch) => {
    setBusy(true);
    const ok = await onUpdate(id, patch);
    setBusy(false);
    return ok;
  };

  return (
    <div className="admin-card">
      <div className="card-header">
        <h3><ProIcon name="candidate" size={22} /> Candidates Editor ({filtered.length}/{candidates.length})</h3>
        <button
          className="action-btn edit"
          onClick={onRefresh}
          disabled={busy}
          style={{ opacity: busy ? 0.5 : 1 }}
        >
          <ProIcon name="submit" size={12} /> {busy ? 'Refreshing…' : 'Reload'}
        </button>
      </div>

      <div style={{
        display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem',
      }}>
        <input
          type="text"
          placeholder="Search by name, party, or county…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            flex: 1, minWidth: 200, padding: '0.6rem 0.9rem',
            border: '1px solid var(--glass-border)', borderRadius: 8,
            background: 'var(--surface)', color: 'var(--text-color)',
          }}
        />
        <select
          value={seatFilter}
          onChange={(e) => setSeatFilter(e.target.value)}
          style={{
            padding: '0.6rem 0.9rem', border: '1px solid var(--glass-border)',
            borderRadius: 8, background: 'var(--surface)', color: 'var(--text-color)',
          }}
        >
          {seats.map(s => <option key={s} value={s}>{s === 'all' ? 'All Seats' : s}</option>)}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          style={{
            padding: '0.6rem 0.9rem', border: '1px solid var(--glass-border)',
            borderRadius: 8, background: 'var(--surface)', color: 'var(--text-color)',
          }}
        >
          <option value="all">All Sources</option>
          {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', opacity: 0.6 }}>
          <ProIcon name="candidate" size={42} />
          <p style={{ marginTop: '1rem' }}>No candidates match these filters</p>
        </div>
      ) : (
        <div className="candidate-editor-list">
          {filtered.map(c => (
            <CandidateEditorCard
              key={c.id}
              candidate={c}
              onSave={handleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}