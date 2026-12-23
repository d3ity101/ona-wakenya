import { ProIcon } from '@/lib/icons';

const SEATS = [
  { value: 'all', label: 'All Seats' },
  { value: 'President', label: 'President' },
  { value: 'Governor', label: 'Governor' },
  { value: 'Senator', label: 'Senator' },
  { value: 'Women Rep', label: 'Women Rep' },
  { value: 'MP', label: 'MP' },
  { value: 'MCA', label: 'MCA' },
];

const PARTIES = [
  { value: 'all', label: 'All Parties' },
  { value: 'UDA', label: 'UDA' },
  { value: 'ODM', label: 'ODM' },
  { value: 'Wiper', label: 'Wiper' },
  { value: 'ANC', label: 'ANC' },
  { value: 'DCP', label: 'DCP' },
  { value: 'Jubilee', label: 'Jubilee' },
];

export default function CandidateFilters({
  filters, onFilterChange, onCompareClick, compareCount,
}) {
  return (
    <div className="filter-bar">
      <select
        value={filters.seat}
        onChange={(e) => onFilterChange('seat', e.target.value)}
      >
        {SEATS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>

      <select
        value={filters.party}
        onChange={(e) => onFilterChange('party', e.target.value)}
      >
        {PARTIES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
      </select>

      <input
        className="search"
        type="text"
        placeholder="Search candidates..."
        value={filters.search}
        onChange={(e) => onFilterChange('search', e.target.value)}
      />

      <button className="compare-toggle" onClick={onCompareClick}>
        <ProIcon name="compare" size={18} />
        Compare {compareCount > 0 ? `(${compareCount})` : 'Selected'}
      </button>
    </div>
  );
}