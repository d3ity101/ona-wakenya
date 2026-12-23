// ============================================================
// SUPABASE CLIENT
// Ported from js/supabase-config.js
// ============================================================
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error(
    '❌ Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
    'Copy .env.example → .env.local and fill in the values.'
  );
}

export const supabase = url && key ? createClient(url, key) : null;

/* ---------- Anonymous user tracking ---------- */
export function getAnonymousId() {
  let id = localStorage.getItem('ona_anonymous_id');
  if (!id) {
    id = crypto.randomUUID
      ? crypto.randomUUID()
      : 'anon-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('ona_anonymous_id', id);
  }
  return id;
}

/* ---------- Device hash (fixed async race) ---------- */
let cachedDeviceHash = localStorage.getItem('ona_device_hash') || null;
let pendingDeviceHash = null;

export function getDeviceHash() {
  // Return cached value synchronously if available
  if (cachedDeviceHash) return cachedDeviceHash;

  // Kick off the async computation once
  if (!pendingDeviceHash) {
    const fingerprint = `${navigator.userAgent}${screen.width}x${screen.height}${navigator.language}`;
    const encoder = new TextEncoder();
    pendingDeviceHash = crypto.subtle
      .digest('SHA-256', encoder.encode(fingerprint))
      .then(buffer => {
        const hash = Array.from(new Uint8Array(buffer))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
        cachedDeviceHash = hash;
        localStorage.setItem('ona_device_hash', hash);
        pendingDeviceHash = null;
        return hash;
      })
      .catch(() => {
        pendingDeviceHash = null;
        return null;
      });
  }
  // First call returns null — caller should not rely on the value synchronously
  // on the very first vote. The cache is populated by the time a second vote happens.
  return cachedDeviceHash;
}