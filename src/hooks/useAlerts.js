import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, getAnonymousId } from '@/lib/supabase';
import { useOffline } from '@/hooks/useOffline';

export function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { queueOperation, online } = useOffline();
  const anonIdRef = useRef(getAnonymousId());

  const load = useCallback(async () => {
    setLoading(true);
    let loaded = [];
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('alerts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(50);
        if (error) throw error;
        loaded = data || [];
      } catch (err) {
        console.warn('Alerts fetch failed:', err.message);
      }
    }
    if (!loaded.length) {
      try {
        const cached = localStorage.getItem('ona_alerts_cache');
        if (cached) loaded = JSON.parse(cached);
      } catch { /* ignore */ }
    }
    setAlerts(loaded);
    localStorage.setItem('ona_alerts_cache', JSON.stringify(loaded));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Realtime: subscribe to inserts
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('alerts-changes-hook')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, (payload) => {
        setAlerts(prev => [payload.new, ...prev].slice(0, 50));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const submitAlert = useCallback(async ({ type, severity, location, description }) => {
    const data = {
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Alert - ${location}`,
      description,
      location,
      severity,
      status: 'unverified',
      reporter_anonymous_id: anonIdRef.current,
      report_count: 1,
      ai_confidence: 0,   // RLS requires 0 from client
    };

    // Optimistic local insert
    const tempId = 'local-' + Date.now();
    setAlerts(prev => [{ ...data, id: tempId, created_at: new Date().toISOString() }, ...prev]);

    if (!online || !supabase) {
      await queueOperation('alert', data);
      return { offline: true };
    }
    try {
      const { data: inserted, error } = await supabase.from('alerts').insert(data).select();
      if (error) throw error;
      if (inserted?.[0]) {
        setAlerts(prev => prev.map(a => a.id === tempId ? inserted[0] : a));
      }
      return { offline: false };
    } catch (err) {
      await queueOperation('alert', data);
      return { offline: true, error: err.message };
    }
  }, [online, queueOperation]);

  const verifyAlert = useCallback(async (alertId) => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('alerts')
        .update({ status: 'verified', updated_at: new Date().toISOString() })
        .eq('id', alertId)
        .select();
      if (error) throw error;
      if (data?.[0]) {
        setAlerts(prev => prev.map(a => a.id === alertId ? data[0] : a));
      }
      return true;
    } catch (err) {
      return false;
    }
  }, []);

  const bumpReportCount = useCallback((alertId) => {
    setAlerts(prev => prev.map(a =>
      a.id === alertId ? { ...a, report_count: (a.report_count || 0) + 1 } : a
    ));
  }, []);

  return { alerts, loading, submitAlert, verifyAlert, bumpReportCount, refresh: load };
}