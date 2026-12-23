import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

async function safeSelect(table, anonId, orderBy = 'created_at') {
  if (!supabase || !anonId) return [];
  try {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('anonymous_id', anonId)
      .order(orderBy, { ascending: false })
      .limit(15);
    if (error) return [];
    return data || [];
  } catch { return []; }
}

function getAnonId() {
  let id = localStorage.getItem('ona_anonymous_id');
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : 'anon-' + Date.now();
    localStorage.setItem('ona_anonymous_id', id);
  }
  return id;
}

export function useUserActivity() {
  const [activity, setActivity] = useState({ votes: [], reports: [], alerts: [], rsvps: [] });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const anonId = getAnonId();
    const [votes, reports, alerts, rsvps] = await Promise.all([
      safeSelect('votes', anonId),
      safeSelect('reports', anonId),
      safeSelect('alerts', anonId),
      safeSelect('rally_rsvps', anonId),
    ]);
    setActivity({ votes, reports, alerts, rsvps });
    // Keep localStorage counters in sync for the AuthControl popover
    const lsNum = (k, d = 0) => {
      const v = parseInt(localStorage.getItem(k), 10);
      return Number.isFinite(v) ? v : d;
    };
    localStorage.setItem('ona_user_votes', String(votes.length || lsNum('ona_user_votes')));
    localStorage.setItem('ona_user_reports', String(reports.length || lsNum('ona_user_reports')));
    localStorage.setItem('ona_user_alerts', String(alerts.length || lsNum('ona_user_alerts')));
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { activity, loading, refresh };
}