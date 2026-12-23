import { useEffect, useState, useCallback, useRef } from 'react';
import { supabase, getAnonymousId, getDeviceHash } from '@/lib/supabase';
import { useOffline } from '@/hooks/useOffline';

export function usePolls() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [votes, setVotes] = useState({}); // { pollId: candidateId }
  const { queueOperation, online } = useOffline();
  const anonIdRef = useRef(getAnonymousId());

  const loadVotes = useCallback(async (pollIds) => {
    if (!supabase || !pollIds.length) return;
    try {
      const { data } = await supabase
        .from('votes')
        .select('poll_id, candidate_id')
        .eq('anonymous_id', anonIdRef.current);
      if (Array.isArray(data)) {
        const map = {};
        for (const v of data) if (pollIds.includes(v.poll_id)) map[v.poll_id] = v.candidate_id;
        setVotes(map);
      }
    } catch { /* ignore */ }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    let loaded = [];
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('polls')
          .select('*, candidates (*)')
          .eq('status', 'active')
          .order('created_at', { ascending: false });
        if (error) throw error;
        loaded = data || [];
      } catch (err) {
        console.warn('Polls fetch failed:', err.message);
      }
    }
    if (!loaded.length) {
      try {
        const cached = localStorage.getItem('ona_polls_cache');
        if (cached) loaded = JSON.parse(cached);
      } catch { /* ignore */ }
    }
    setPolls(loaded);
    localStorage.setItem('ona_polls_cache', JSON.stringify(loaded));
    await loadVotes(loaded.map(p => p.id));
    setLoading(false);
  }, [loadVotes]);

  useEffect(() => { load(); }, [load]);

  // Realtime: refresh on poll/vote changes
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('polls-changes-hook')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'polls' }, () => load())
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes' }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load]);

  const castVote = useCallback(async (pollId, candidateId) => {
    if (votes[pollId]) return; // already voted
    setVotes(v => ({ ...v, [pollId]: candidateId }));

    const vote = {
      poll_id: pollId,
      candidate_id: candidateId,
      anonymous_id: anonIdRef.current,
      device_hash: getDeviceHash() || null,
      is_offline: !online,
    };

    // Optimistic local bump
    setPolls(ps => ps.map(p => p.id !== pollId ? p : ({
      ...p,
      total_votes: (p.total_votes || 0) + 1,
      candidates: (p.candidates || []).map(c =>
        c.id === candidateId ? { ...c, votes: (c.votes || 0) + 1 } : c
      ),
    })));

    if (!online || !supabase) {
      await queueOperation('vote', vote);
      return { offline: true };
    }

    try {
      const { error } = await supabase.from('votes').insert(vote);
      if (error) throw error;
      return { offline: false };
    } catch (err) {
      await queueOperation('vote', vote);
      return { offline: true, error: err.message };
    }
  }, [votes, online, queueOperation]);

  return { polls, loading, votes, castVote, refresh: load };
}