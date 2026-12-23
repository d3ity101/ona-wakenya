import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, getAnonymousId } from '@/lib/supabase';
import { useOffline } from '@/hooks/useOffline';

export function useRallies() {
  const [rallies, setRallies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rsvps, setRsvps] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('ona_rally_rsvps') || '[]'));
    } catch { return new Set(); }
  });
  const { queueOperation, online } = useOffline();
  const anonIdRef = useRef(getAnonymousId());

  const load = useCallback(async () => {
    setLoading(true);
    let loaded = [];
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('rallies')
          .select('*')
          .order('date', { ascending: true });
        if (error) throw error;
        loaded = data || [];
      } catch (err) {
        console.warn('Rallies fetch failed:', err.message);
      }
    }
    if (!loaded.length) {
      try {
        const cached = localStorage.getItem('ona_rallies_cache');
        if (cached) loaded = JSON.parse(cached);
      } catch { /* ignore */ }
    }
    setRallies(loaded);
    localStorage.setItem('ona_rallies_cache', JSON.stringify(loaded));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('rallies-changes-hook')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rallies' }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const rsvp = useCallback(async (rallyId) => {
    if (rsvps.has(rallyId)) return { already: true };

    const rsvpData = {
      rally_id: rallyId,
      anonymous_id: anonIdRef.current,
      status: 'going',
    };

    const next = new Set(rsvps);
    next.add(rallyId);
    setRsvps(next);
    localStorage.setItem('ona_rally_rsvps', JSON.stringify([...next]));

    // Local count bump
    setRallies(rs => rs.map(r =>
      r.id === rallyId ? { ...r, rsvp_count: (r.rsvp_count || 0) + 1 } : r
    ));

    if (!online || !supabase) {
      await queueOperation('rsvp', rsvpData);
      return { offline: true };
    }
    try {
      const { error } = await supabase.from('rally_rsvps').insert(rsvpData);
      if (error && error.code !== '23505') throw error; // 23505 = unique violation (already RSVP'd on server)
      return { offline: false };
    } catch (err) {
      await queueOperation('rsvp', rsvpData);
      return { offline: true, error: err.message };
    }
  }, [rsvps, online, queueOperation]);

  return { rallies, loading, rsvps, rsvp, refresh: load };
}