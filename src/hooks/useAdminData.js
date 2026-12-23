import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export function useAdminData() {
  const [reports, setReports] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    try {
      const [r, a, c] = await Promise.all([
        supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('alerts').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('candidates').select('*').order('votes', { ascending: false }).limit(500),
      ]);
      setReports(r.data || []);
      setAlerts(a.data || []);
      setCandidates(c.data || []);
    } catch (err) {
      console.error('Admin data load failed:', err.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Reports: update status
  const setReportStatus = useCallback(async (id, status) => {
    if (!supabase) return false;
    try {
      const { error } = await supabase
        .from('reports')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      setReports(rs => rs.map(r => r.id === id ? { ...r, status } : r));
      return true;
    } catch (err) {
      console.error('setReportStatus failed:', err.message);
      return false;
    }
  }, []);

  // Alerts: update status
  const setAlertStatus = useCallback(async (id, status) => {
    if (!supabase) return false;
    try {
      const { error } = await supabase
        .from('alerts')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      setAlerts(as => as.map(a => a.id === id ? { ...a, status } : a));
      return true;
    } catch (err) {
      console.error('setAlertStatus failed:', err.message);
      return false;
    }
  }, []);

  // Alerts: delete (close)
  const deleteAlert = useCallback(async (id) => {
    if (!supabase) return false;
    try {
      const { error } = await supabase.from('alerts').delete().eq('id', id);
      if (error) throw error;
      setAlerts(as => as.filter(a => a.id !== id));
      return true;
    } catch (err) {
      console.error('deleteAlert failed:', err.message);
      return false;
    }
  }, []);

  // Candidates: update partial
  const updateCandidate = useCallback(async (id, patch) => {
    if (!supabase) return false;
    try {
      const { data, error } = await supabase
        .from('candidates')
        .update(patch)
        .eq('id', id)
        .select();
      if (error) throw error;
      if (data?.[0]) {
        setCandidates(cs => cs.map(c => c.id === id ? data[0] : c));
      }
      return true;
    } catch (err) {
      console.error('updateCandidate failed:', err.message);
      return false;
    }
  }, []);

  return {
    reports, alerts, candidates, loading,
    refresh: load,
    setReportStatus, setAlertStatus, deleteAlert, updateCandidate,
  };
}