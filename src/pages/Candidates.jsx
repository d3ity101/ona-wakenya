import { useEffect, useMemo, useState } from 'react';
import { useCandidates } from '@/hooks/useCandidates';
import { usePageBg } from '@/hooks/usePageBg';
import CandidateFilters from '@/components/candidates/CandidateFilters';
import CandidateCard from '@/components/candidates/CandidateCard';
import CandidateModal from '@/components/candidates/CandidateModal';
import ComparePanel from '@/components/candidates/ComparePanel';
import SeatPicker from '@/components/candidates/SeatPicker';
import { ProIcon } from '@/lib/icons';
import '@/styles/candidates.css';

export default function Candidates() {
  usePageBg('bg-candidates');
  const { candidates, loading, source } = useCandidates();
  const [filters, setFilters] = useState({ seat: 'all', party: 'all', search: '' });
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [modalCandidateId, setModalCandidateId] = useState(null);
  const [seatPickerAnchor, setSeatPickerAnchor] = useState(null);
  const [toast, setToast] = useState(null);

  const keyOf = (c) => c.source_id || c.id;

  const filtered = useMemo(() => {
    let list = [...candidates];
    if (filters.seat !== 'all') {
      list = list.filter(c => (c.seat || c.position || '').toLowerCase() === filters.seat.toLowerCase());
    }
    if (filters.party !== 'all') {
      list = list.filter(c => (c.party || '').toLowerCase() === filters.party.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.party || '').toLowerCase().includes(q) ||
        (c.seat || c.position || '').toLowerCase().includes(q) ||
        (c.county || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [candidates, filters]);

  const modalCandidate = useMemo(
    () => candidates.find(c => keyOf(c) === modalCandidateId) || null,
    [candidates, modalCandidateId]
  );

  const compareCandidates = useMemo(
    () => candidates.filter(c => selectedForCompare.includes(keyOf(c))),
    [candidates, selectedForCompare]
  );

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleFilterChange = (key, value) => {
    setFilters(f => ({ ...f, [key]: value }));
  };

  // Enforce same-seat: only candidates for the same seat can be compared.
  // Uses `seat` string (not seat_slug) so it's more forgiving if slugs differ.
  const toggleCompare = (id) => {
    const incoming = candidates.find(c => keyOf(c) === id);
    if (!incoming) return;

    setSelectedForCompare(prev => {
      // If already selected → remove (deselect)
      if (prev.includes(id)) return prev.filter(x => x !== id);

      // Seat check: only enforce when there's already a selection
      if (prev.length > 0) {
        const firstSelected = candidates.find(c => keyOf(c) === prev[0]);
        const incomingSeat = (incoming.seat || incoming.position || '').toLowerCase();
        const firstSeat = (firstSelected?.seat || firstSelected?.position || '').toLowerCase();
        // Only reject if both have a seat and they differ
        if (incomingSeat && firstSeat && incomingSeat !== firstSeat) {
          showToast('You can only compare candidates for the same seat', 'warning');
          return prev;
        }
      }

      if (prev.length >= 4) {
        showToast('Maximum 4 candidates for comparison', 'warning');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleLongPress = (id) => {
    const anchor = candidates.find(c => keyOf(c) === id);
    if (!anchor) return;
    setSeatPickerAnchor(anchor);
  };

  const handleSeatPickerConfirm = (ids) => {
    setSelectedForCompare(ids);
    setCompareOpen(true);
  };

  // Compare modal close → deselect everything + close
  const closeCompare = () => {
    setCompareOpen(false);
    setSelectedForCompare([]);
  };

  const shareCandidate = (id) => {
    const c = candidates.find(x => keyOf(x) === id);
    if (!c) return;
    const text = `Check out ${c.name} (${c.party}) for ${c.seat || c.position || 'seat'}. ${c.slogan ? `"${c.slogan}"` : ''}`;
    if (navigator.share) {
      navigator.share({ title: `${c.name} - ${c.party}`, text, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${text}\n${window.location.href}`).then(() =>
        showToast('📋 Copied to clipboard!', 'success')
      );
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="candidates-hero">
        <h1>Candidate Profiles</h1>
        <p>Compare candidates side-by-side. Long-press or click Compare to select.</p>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <span className="status-badge" style={{ background: 'var(--success)', color: 'white' }}>
            <ProIcon name="compare" size={16} /> Full Comparison
          </span>
          <span className="status-badge" style={{ background: 'var(--accent)', color: 'var(--secondary)' }}>
            <ProIcon name="chart" size={16} /> Detailed Analysis
          </span>
        </div>
        <p style={{ marginTop: '1rem', fontSize: '0.8rem', opacity: 0.65 }}>
          Source: {source === 'remote' ? 'Live (Supabase)' : source === 'cache' ? 'Cached' : 'Provisional aspirant list'}
          {' · '}
          {candidates.length} candidates loaded
        </p>
      </div>

      <CandidateFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onCompareClick={() => {
          if (compareCandidates.length < 2) {
            showToast('Select at least 2 candidates first (try long-pressing one)', 'info');
            return;
          }
          setCompareOpen(true);
        }}
        compareCount={selectedForCompare.length}
      />

      {compareOpen && compareCandidates.length >= 2 && (
        <ComparePanel
          candidates={compareCandidates}
          onRemove={(id) => toggleCompare(id)}
          onClose={closeCompare}
        />
      )}

      {loading && candidates.length === 0 ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading candidates...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-candidates">
          <div className="icon">🔍</div>
          <h3>No candidates found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="candidates-grid">
          {filtered.map(c => {
            const key = keyOf(c);
            return (
              <CandidateCard
                key={key}
                candidate={c}
                selected={selectedForCompare.includes(key)}
                onSelect={toggleCompare}
                onOpen={setModalCandidateId}
                onShare={shareCandidate}
                onLongPress={handleLongPress}
              />
            );
          })}
        </div>
      )}

      {modalCandidate && (
        <CandidateModal
          candidate={modalCandidate}
          onClose={() => setModalCandidateId(null)}
          onCompare={toggleCompare}
          onShare={shareCandidate}
        />
      )}

      {seatPickerAnchor && (
        <SeatPicker
          anchor={seatPickerAnchor}
          allCandidates={candidates}
          onClose={() => setSeatPickerAnchor(null)}
          onCompare={handleSeatPickerConfirm}
        />
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}