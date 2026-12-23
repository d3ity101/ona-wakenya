import { useMemo, useState } from 'react';
import { useRallies } from '@/hooks/useRallies';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import RallyCard from '@/components/rallies/RallyCard';
import { ProIcon } from '@/lib/icons';
import '@/styles/rallies.css';

const FILTERS = [
  { key: 'all', label: 'All', icon: 'poll' },
  { key: 'upcoming', label: 'Upcoming', icon: 'calendar' },
  { key: 'ongoing', label: 'Ongoing', icon: 'alert' },
  { key: 'completed', label: 'Completed', icon: 'approve' },
];

export default function Rallies() {
  usePageBg('bg-rallies');
  const { rallies, loading, rsvps, rsvp } = useRallies();
  const { toast, show } = useToast();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return rallies;
    return rallies.filter(r => (r.status || 'upcoming') === filter);
  }, [rallies, filter]);

  const handleRsvp = async (rallyId) => {
    const res = await rsvp(rallyId);
    if (res?.already) return;
    if (res?.offline) show('RSVP saved offline — will sync when online', 'success');
    else show('✅ RSVP confirmed!', 'success');
  };

  const handleShare = async (rallyId) => {
    const r = rallies.find(x => x.id === rallyId);
    if (!r) return;
    const text = `Join the ${r.party} rally at ${r.location} on ${new Date(r.date).toLocaleDateString()}. ${r.description || ''}`;
    if (navigator.share) {
      navigator.share({ title: `${r.title} - ${r.party}`, text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      show('📋 Copied to clipboard!', 'success');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="rallies-hero">
        <h1>Campaign Rallies</h1>
        <p>Track campaign tours and rally dates across Kenya</p>
      </div>

      <div className="calendar-nav">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={filter === f.key ? 'active' : ''}
            onClick={() => setFilter(f.key)}
          >
            <ProIcon name={f.icon} size={16} /> {f.label}
          </button>
        ))}
      </div>

      {loading && rallies.length === 0 ? (
        <div className="loading-state"><div className="spinner"></div><p>Loading rallies...</p></div>
      ) : filtered.length === 0 ? (
        <div className="loading-state">
          <div style={{ fontSize: '3rem' }}>📅</div>
          <h3>No rallies found</h3>
          <p style={{ opacity: 0.7 }}>Check back for upcoming campaign tours</p>
        </div>
      ) : (
        filtered.map(r => (
          <RallyCard
            key={r.id}
            rally={r}
            rsvped={rsvps.has(r.id)}
            onRsvp={handleRsvp}
            onShare={handleShare}
          />
        ))
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}