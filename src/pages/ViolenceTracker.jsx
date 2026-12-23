import { useMemo, useState } from 'react';
import { useViolence } from '@/hooks/useViolence';
import { useToast } from '@/hooks/useToast';
import { usePageBg } from '@/hooks/usePageBg';
import RiskMap from '@/components/violence/RiskMap';
import IncidentForm from '@/components/violence/IncidentForm';
import IncidentCard from '@/components/violence/IncidentCard';
import { COUNTY_NAMES, INCIDENT_TYPES } from '@/lib/counties';
import { ProIcon } from '@/lib/icons';
import '@/styles/violence.css';

const SEVERITIES = ['low', 'medium', 'high', 'critical'];

export default function ViolenceTracker() {
  usePageBg('bg-alerts');
  const { incidents, riskScores, loading, submitIncident } = useViolence();
  const { toast, show } = useToast();

  const [filterCounty, setFilterCounty] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = [...incidents];
    if (filterCounty !== 'all') {
      list = list.filter(i => (i.county || '').toLowerCase() === filterCounty.toLowerCase());
    }
    if (filterType !== 'all') {
      list = list.filter(i => i.incident_type === filterType);
    }
    if (filterSeverity !== 'all') {
      list = list.filter(i => i.severity === filterSeverity);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        (i.title || '').toLowerCase().includes(q) ||
        (i.description || '').toLowerCase().includes(q) ||
        (i.county || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [incidents, filterCounty, filterType, filterSeverity, search]);

  const stats = useMemo(() => {
    const c = { critical: 0, high: 0, medium: 0, low: 0 };
    for (const i of incidents) if (c[i.severity] !== undefined) c[i.severity]++;
    return c;
  }, [incidents]);

  const handleSubmit = async (data) => {
    const res = await submitIncident(data);
    if (res?.offline) show('Incident saved offline — will sync when online', 'success');
    else show('Incident reported', 'success');
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      <div className="violence-hero">
        <h1>Violence Tracker</h1>
        <p>Document electoral violence across Kenya. Community-verified.</p>
      </div>

      <div className="violence-stats">
        <div className="violence-stat critical"><h3>{stats.critical}</h3><div className="label">Critical</div></div>
        <div className="violence-stat high"><h3>{stats.high}</h3><div className="label">High</div></div>
        <div className="violence-stat medium"><h3>{stats.medium}</h3><div className="label">Medium</div></div>
        <div className="violence-stat low"><h3>{stats.low}</h3><div className="label">Low</div></div>
      </div>

      <div className="violence-map-wrap">
        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ProIcon name="chart" size={22} />
          <h3 style={{ margin: 0 }}>County Risk Map</h3>
        </div>
        <RiskMap riskScores={riskScores} incidents={filtered} />
        <p style={{ fontSize: '0.8rem', opacity: 0.65, marginTop: '0.75rem', textAlign: 'center' }}>
          Risk tiers from AFSC, ACLED, and NCIC research (as of 2026). Incident pins update live.
        </p>
      </div>

      <IncidentForm onSubmit={handleSubmit} />

      <div className="violence-filters">
        <select value={filterCounty} onChange={(e) => setFilterCounty(e.target.value)}>
          <option value="all">All Counties</option>
          {COUNTY_NAMES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          {INCIDENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={filterSeverity} onChange={(e) => setFilterSeverity(e.target.value)}>
          <option value="all">All Severities</option>
          {SEVERITIES.map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search title, description, county…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <h3 style={{ marginBottom: '1rem' }}>Incidents ({filtered.length})</h3>

      {loading && incidents.length === 0 ? (
        <div className="loading-state"><div className="spinner"></div><p>Loading incidents...</p></div>
      ) : filtered.length === 0 ? (
        <div className="loading-state">
          <div style={{ fontSize: '3rem' }}>🛡️</div>
          <p style={{ opacity: 0.7 }}>No incidents match these filters.</p>
        </div>
      ) : (
        filtered.map(i => <IncidentCard key={i.id} incident={i} />)
      )}

      {toast && <div className={`auth-toast ${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}