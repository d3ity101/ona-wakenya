import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, getAnonymousId } from '@/lib/supabase';
import { useOffline } from '@/hooks/useOffline';

export function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userVotes, setUserVotes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ona_community_votes') || '{}'); }
    catch { return {}; }
  });
  const { queueOperation, online } = useOffline();
  const anonIdRef = useRef(getAnonymousId());

  const load = useCallback(async () => {
    setLoading(true);
    let loaded = [];
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(30);
        if (error) throw error;
        loaded = data || [];
      } catch (err) {
        console.warn('Reports fetch failed:', err.message);
      }
    }
    if (!loaded.length) {
      try {
        const cached = localStorage.getItem('ona_reports_cache');
        if (cached) loaded = JSON.parse(cached);
      } catch { /* ignore */ }
    }
    setReports(loaded);
    localStorage.setItem('ona_reports_cache', JSON.stringify(loaded));
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('reports-changes-hook')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reports' }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const submitReport = useCallback(async ({ title, content, location, category }) => {
    const data = {
      title,
      content,
      location: location || 'Unknown',
      category: category || 'Other',
      author_anonymous_id: anonIdRef.current,
      author_handle: '@anonymous',
      truth_votes: 0,
      fiction_votes: 0,
      witness_count: 1,
      status: 'pending',
    };

    const tempId = 'local-' + Date.now();
    setReports(prev => [{ ...data, id: tempId, created_at: new Date().toISOString() }, ...prev]);

    if (!online || !supabase) {
      await queueOperation('report', data);
      return { offline: true };
    }
    try {
      const { data: inserted, error } = await supabase.from('reports').insert(data).select();
      if (error) throw error;
      if (inserted?.[0]) {
        setReports(prev => prev.map(r => r.id === tempId ? inserted[0] : r));
      }
      return { offline: false };
    } catch (err) {
      await queueOperation('report', data);
      return { offline: true, error: err.message };
    }
  }, [online, queueOperation]);

  const vote = useCallback(async (reportId, kind) => {
    if (userVotes[reportId]) return { already: true };

    const nextVotes = { ...userVotes, [reportId]: kind };
    setUserVotes(nextVotes);
    localStorage.setItem('ona_community_votes', JSON.stringify(nextVotes));

    // Optimistic local bump
    setReports(prev => prev.map(r => r.id !== reportId ? r : (
      kind === 'truth'
        ? { ...r, truth_votes: (r.truth_votes || 0) + 1 }
        : { ...r, fiction_votes: (r.fiction_votes || 0) + 1 }
    )));

    if (!online || !supabase) {
      // community_votes is a separate table; queue isn't wired for it, so treat as local-only
      return { offline: true };
    }
    try {
      await supabase.from('community_votes').insert({
        report_id: reportId,
        anonymous_id: anonIdRef.current,
        vote_type: kind,
      });
      return { offline: false };
    } catch (err) {
      return { offline: true, error: err.message };
    }
  }, [userVotes, online]);

  return { reports, loading, userVotes, submitReport, vote, refresh: load };
}