import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';

// IEBC General Election date — change this one constant if it's revised
const ELECTION_DATE = new Date('2027-08-10T06:00:00+03:00');
const REGISTERED_VOTERS = 47_000_000; // approx — update when IEBC publishes the 2027 register

function useCountdown(target) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return useMemo(() => {
    const diff = target.getTime() - now;
    if (diff <= 0) return { done: true, text: '🎉 Election Day!' };
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return { done: false, text: `${days}d ${hours}h ${minutes}m ${seconds}s` };
  }, [now, target]);
}

export function useElection() {
  const [presidential, setPresidential] = useState([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [countiesReported, setCountiesReported] = useState(0);
  const [totalCounties] = useState(47);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const countdown = useCountdown(ELECTION_DATE);

  const addFeed = useCallback((message) => {
    setFeed(prev => [
      { id: `${Date.now()}-${Math.random()}`, time: new Date(), message },
      ...prev,
    ].slice(0, 20));
    setLastUpdated(new Date());
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    let loaded = [];
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('polls')
          .select('id, title, candidates (id, name, party, votes, color)')
          .eq('seat', 'President')
          .eq('status', 'active')
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (data?.candidates) loaded = data.candidates;
      } catch (err) {
        console.warn('Election load failed:', err.message);
      }
    }

    if (!loaded.length) {
      // Fallback sample data — same shape as before
      loaded = [
        { id: 's1', name: 'William Ruto', party: 'UDA', votes: 12450, color: '#1e40af' },
        { id: 's2', name: 'Kalonzo Musyoka', party: 'Wiper', votes: 11820, color: '#16a34a' },
        { id: 's3', name: 'Edwin Sifuna', party: 'ODM', votes: 5670, color: '#dc2626' },
        { id: 's4', name: 'Fred Matiang\'i', party: 'Jubilee', votes: 4320, color: '#8b5cf6' },
      ];
    }

    setPresidential(loaded);
    setTotalVotes(loaded.reduce((s, c) => s + (c.votes || 0), 0));
    // Simulated county reporting progress; wire to real table when available
    setCountiesReported(prev => prev || Math.floor(Math.random() * 20) + 10);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Realtime: refresh when a vote is inserted
  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel('election-hq-hook')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes' }, (payload) => {
        setPresidential(prev => prev.map(c =>
          c.id === payload.new.candidate_id
            ? { ...c, votes: (c.votes || 0) + 1 }
            : c
        ));
        setTotalVotes(t => t + 1);
        addFeed('🗳️ New vote recorded');
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [addFeed]);

  const turnoutPct = Math.min(100, Math.round((totalVotes / REGISTERED_VOTERS) * 100));
  const reportingPct = Math.round((countiesReported / totalCounties) * 100);

  return {
    presidential,
    totalVotes,
    turnoutPct,
    countiesReported,
    totalCounties,
    reportingPct,
    feed,
    loading,
    lastUpdated,
    countdown,
    refresh: load,
  };
}