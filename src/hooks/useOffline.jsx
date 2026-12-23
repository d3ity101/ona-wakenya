// ============================================================
// OFFLINE PROVIDER — queue + online status
// Ported from js/offline-sync.js (singleton → provider)
// ============================================================
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

const QUEUE_KEY = 'ona_offline_queue';
const OfflineContext = createContext(null);

function loadQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveQueue(queue) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.warn('Offline queue save failed:', e?.message);
  }
}

export function OfflineProvider({ children }) {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queue, setQueue] = useState(loadQueue);
  const [syncing, setSyncing] = useState(false);
  const syncingRef = useRef(false);

  // Persist whenever queue changes
  useEffect(() => { saveQueue(queue); }, [queue]);

  // Online / offline listeners
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Sync function
  const sync = async () => {
    if (syncingRef.current || !navigator.onLine || queue.length === 0) return;
    if (!supabase) return;

    syncingRef.current = true;
    setSyncing(true);
    const nextQueue = [...queue];

    for (const entry of nextQueue) {
      try {
        entry.attempts = (entry.attempts || 0) + 1;
        let result;
        switch (entry.operation) {
          case 'vote':   result = await supabase.from('votes').insert(entry.data);   break;
          case 'report': result = await supabase.from('reports').insert(entry.data); break;
          case 'alert':  result = await supabase.from('alerts').insert(entry.data);  break;
          case 'rsvp':   result = await supabase.from('rally_rsvps').insert(entry.data); break;
          default: throw new Error(`Unknown operation: ${entry.operation}`);
        }
        if (result.error) throw result.error;
        entry.status = 'synced';
      } catch (err) {
        console.error(`Sync failed for ${entry.id}:`, err?.message || err);
        entry.status = entry.attempts >= 5 ? 'failed' : 'pending';
      }
    }

    const remaining = nextQueue.filter(e => e.status !== 'synced');
    setQueue(remaining);
    saveQueue(remaining);
    syncingRef.current = false;
    setSyncing(false);

    window.dispatchEvent(new CustomEvent('sync-complete', {
      detail: { results: nextQueue },
    }));
  };

  // Auto-sync on reconnect + every 30s
  useEffect(() => {
    if (online) sync();
    const id = setInterval(() => { if (navigator.onLine) sync(); }, 30000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const queueOperation = async (operation, data) => {
    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : 'q-' + Date.now() + Math.random(),
      operation,
      data,
      attempts: 0,
      created_at: new Date().toISOString(),
      status: 'pending',
    };
    const next = [...queue, entry];
    setQueue(next);
    saveQueue(next);
    if (navigator.onLine) await sync();
    return entry;
  };

  const pendingCount = queue.filter(e => e.status === 'pending').length;
  const failedCount = queue.filter(e => e.status === 'failed').length;

  const value = {
    online, syncing, queue, pendingCount, failedCount,
    queueOperation, sync,
    clearFailed: () => setQueue(q => q.filter(e => e.status !== 'failed')),
  };

  return <OfflineContext.Provider value={value}>{children}</OfflineContext.Provider>;
}

export function useOffline() {
  const ctx = useContext(OfflineContext);
  if (!ctx) throw new Error('useOffline must be used inside <OfflineProvider>');
  return ctx;
}