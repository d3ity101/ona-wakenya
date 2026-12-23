import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, getAnonymousId } from '@/lib/supabase';
import { useOffline } from '@/hooks/useOffline';

export function useViolence() {
  const [incidents, setIncidents] = useState([]);
  const [riskScores, setRiskScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const { queueOperation, online } = useOffline();
  const anonIdRef = useRef(getAnonymousId());

  const load = useCallback(async () => {
    setLoading(true);
    if (supabase) {
      try {
        const [incRes, riskRes] = await Promise.all([
          supabase.from('violence_incidents')
            .select('*')
            .order('incident_date', { ascending: false })
            .limit(200),
          supabase.from('county_risk_scores').select('*'),
        ]);
        if (!incRes.error) setIncidents(incRes.data || []);
        if (!riskRes.error) setRiskScores(riskRes.data || []);
      } catch (err) {
        console.warn('Violence data fetch failed:', err.message);
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Realtime
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('violence-changes-hook')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'violence_incidents' }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const submitIncident = useCallback(async (data) => {
    const payload = {
      ...data,
      source: 'user-reported',
      verification_level: 0,
      reporter_anonymous_id: anonIdRef.current,
    };
    const tempId = 'local-' + Date.now();
    setIncidents(prev => [
      { ...payload, id: tempId, created_at: new Date().toISOString() },
      ...prev,
    ]);

    if (!online || !supabase) {
      await queueOperation('alert', payload); // reuse alert op
      return { offline: true };
    }
    try {
      const { data: inserted, error } = await supabase
        .from('violence_incidents')
        .insert(payload)
        .select();
      if (error) throw error;
      if (inserted?.[0]) {
        setIncidents(prev => prev.map(i => i.id === tempId ? inserted[0] : i));
      }
      return { offline: false };
    } catch (err) {
      await queueOperation('alert', payload);
      return { offline: true, error: err.message };
    }
  }, [online, queueOperation]);

  return { incidents, riskScores, loading, submitIncident, refresh: load };
}