// ============================================================
// useCandidates — hybrid seed JSON + Supabase override
// Seed:  /data/candidates.json (bundled in public/, precached by SW)
// Merge: Supabase candidates row overrides seed row by source_id
// Cache: localStorage key ona_candidates_cache_v2
// ============================================================
import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

const CACHE_KEY = 'ona_candidates_cache_v2';
const SEED_URL = '/data/candidates.json';

/**
 * Merge strategy:
 *   base    = seed JSON (string id, e.g. "pres-001")
 *   remote  = Supabase rows (uuid id + source_id text col holding "pres-001")
 *   keyOf   = source_id || id  → matches seed rows to remote rows
 *   merged  = base keyed by source_id, remote overrides/extends
 *   rows with candidate_status === 'deleted' are dropped from the view
 */
function keyOf(c) {
  return c.source_id || c.id;
}

function merge(base, remote) {
  const byKey = new Map();
  for (const c of base) byKey.set(keyOf(c), c);
  for (const r of remote) {
    if (r.candidate_status === 'deleted') {
      byKey.delete(keyOf(r));
      continue;
    }
    const prev = byKey.get(keyOf(r)) || {};
    byKey.set(keyOf(r), { ...prev, ...r });
  }
  return [...byKey.values()];
}

export function useCandidates() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('seed'); // 'seed' | 'cache' | 'remote'

  const refresh = useCallback(async () => {
    // 1. Cache (instant paint if we've loaded before)
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length) {
          setCandidates(parsed);
          setSource('cache');
        }
      }
    } catch { /* ignore */ }

    // 2. Seed JSON (bundled in public/, works offline)
    let seed = [];
    try {
      const res = await fetch(SEED_URL);
      if (res.ok) {
        const json = await res.json();
        seed = json.candidates || [];
        // First-paint fallback if we have no cache/remote yet
        setCandidates(prev => (prev.length ? prev : seed));
      }
    } catch (e) {
      console.warn('Seed candidates.json fetch failed:', e.message);
    }

    // 3. Supabase override (authoritative when rows exist)
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('candidates')
          .select('*')
          .order('votes', { ascending: false });
        if (error) throw error;

        if (Array.isArray(data) && data.length > 0) {
          const merged = merge(seed, data);
          setCandidates(merged);
          setSource('remote');
          localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
        } else if (seed.length) {
          setSource('seed');
          localStorage.setItem(CACHE_KEY, JSON.stringify(seed));
        }
      } catch (err) {
        console.warn('Supabase candidates fetch failed:', err.message);
        if (seed.length) {
          setCandidates(seed);
          setSource('seed');
        }
      }
    } else if (seed.length) {
      setCandidates(seed);
      setSource('seed');
    }

    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { candidates, loading, source, refresh };
}