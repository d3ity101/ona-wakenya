// ============================================================
// scripts/seed-candidates.mjs
//
// One-time seed of the candidates table from public/data/candidates.json.
// Idempotent — re-running updates existing rows (via source_id upsert),
// doesn't create duplicates.
//
// Prerequisites:
//   1. Run the batch-8 SQL migration in Supabase (adds source_id, seat,
//      seat_slug, county, constituency, ward, slogan, coalition, source,
//      candidate_status, verified, scorecard columns).
//   2. Add SUPABASE_SERVICE_ROLE_KEY to .env.local — get it from
//      Supabase Dashboard → Settings → API → service_role secret.
//      ⚠️ THIS KEY BYPASSES RLS. Never commit it. Never ship it to the client.
//
// Run:
//   node scripts/seed-candidates.mjs
//
// After it runs: 74 candidates are in the candidates table with source_id
// values matching the seed JSON. The admin candidates editor becomes useful.
// ============================================================

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const JSON_PATH = resolve(ROOT, 'public/data/candidates.json');

// --- Load env from .env.local (no dotenv dep needed) ---
function loadEnv(path) {
  try {
    const raw = readFileSync(path, 'utf8');
    for (const line of raw.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = value;
    }
  } catch { /* file missing — env comes from shell */ }
}
loadEnv(resolve(ROOT, '.env.local'));
loadEnv(resolve(ROOT, '.env'));

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL) {
  console.error('❌ VITE_SUPABASE_URL missing from .env.local');
  process.exit(1);
}
if (!SERVICE_KEY) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY missing.');
  console.error('   Add it to .env.local:');
  console.error('   SUPABASE_SERVICE_ROLE_KEY=sb_secret_...');
  console.error('   Get it from Supabase Dashboard → Settings → API → service_role');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// --- Read the seed JSON ---
let seed;
try {
  seed = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
} catch (e) {
  console.error(`❌ Could not read ${JSON_PATH}`);
  console.error(e.message);
  process.exit(1);
}

const raw = seed.candidates || [];
if (!raw.length) {
  console.error('❌ candidates.json has no candidates array');
  process.exit(1);
}
console.log(`📦 Loaded ${raw.length} candidates from ${JSON_PATH}`);

// --- Map seed shape → candidates table columns ---
// DB columns (from schema.sql + batch 8 migration):
//   id (uuid), poll_id, name, party, position, manifesto, track_record,
//   image_url, votes, percentage, color, created_at,
//   seat, seat_slug, county, constituency, ward, slogan, coalition,
//   source, candidate_status, verified, scorecard, source_id
const rows = raw.map((c) => ({
  source_id: c.id,                       // "pres-001" — the merge key
  name: c.name,
  party: c.party,
  seat: c.seat || null,
  seat_slug: c.seat_slug || null,
  county: c.county || null,
  constituency: c.constituency || null,
  ward: c.ward || null,
  image_url: c.image || null,            // JSON `image` → DB `image_url`
  color: c.color || '#2563eb',
  slogan: c.slogan || null,
  coalition: c.coalition || null,
  manifesto: c.manifesto || null,
  track_record: c.track_record || null,
  votes: c.votes ?? 0,
  scorecard: c.scorecard || null,
  source: c.source || 'provisional-aspirant',
  candidate_status: c.candidate_status || 'announced',
  verified: c.verified === true,
}));

// --- Dedupe by source_id (defensive — JSON shouldn't have dupes but) ---
const byId = new Map();
for (const r of rows) {
  if (!r.source_id) { console.warn('⚠️  Skipping row with no source_id:', r.name); continue; }
  byId.set(r.source_id, r);
}
const deduped = [...byId.values()];
if (deduped.length !== rows.length) {
  console.log(`🧹 Dropped ${rows.length - deduped.length} duplicate source_ids`);
}

// --- Upsert in chunks of 100 (Supabase has request size limits) ---
const CHUNK = 100;
let inserted = 0;
let errors = 0;

for (let i = 0; i < deduped.length; i += CHUNK) {
  const chunk = deduped.slice(i, i + CHUNK);
  const { data, error } = await supabase
    .from('candidates')
    .upsert(chunk, { onConflict: 'source_id', ignoreDuplicates: false })
    .select('source_id');

  if (error) {
    console.error(`❌ Chunk ${i / CHUNK + 1} failed:`, error.message);
    errors += chunk.length;
    continue;
  }
  inserted += data?.length || 0;
  console.log(`✅ Upserted chunk ${i / CHUNK + 1}: ${data?.length || 0} rows`);
}

console.log('');
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`  Seeded:  ${inserted} candidates`);
if (errors) console.log(`  Errors:  ${errors}`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log('');
console.log('Next steps:');
console.log('  • Visit /candidates — should show 74 candidates, source = "remote"');
console.log('  • Visit /admin → Candidates tab — should show all 74 editable');
console.log('  • Edit a candidate → Save → reload /candidates → edit appears');
console.log('');

// Verify
const { count, error: countErr } = await supabase
  .from('candidates')
  .select('*', { count: 'exact', head: true });

if (!countErr) {
  console.log(`📊 candidates table now has ${count} total rows`);
}