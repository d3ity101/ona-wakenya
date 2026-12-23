import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(__dirname, '../public/data/candidates.json');

const data = JSON.parse(readFileSync(FILE, 'utf8'));
const seen = new Map();
const keep = [];
const dropped = [];

for (const c of data.candidates) {
  if (seen.has(c.id)) {
    dropped.push({ id: c.id, name: c.name, party: c.party });
    // Make this a unique id by suffixing
    c.id = `${c.id}-dup-${keep.length}`;
    console.log(`⚠️  Duplicate id "${c.id.split('-dup-')[0]}" — renamed to "${c.id}" (${c.name})`);
  }
  seen.set(c.id, true);
  keep.push(c);
}

if (dropped.length === 0) {
  console.log('✅ No duplicates found');
} else {
  data.candidates = keep;
  data._meta.total = keep.length;
  data._meta.note = (data._meta.note || '') + ' (duplicates renamed)';
  writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(`✅ Fixed ${dropped.length} duplicate id(s), wrote ${keep.length} candidates`);
  for (const d of dropped) console.log(`   - ${d.name} (${d.party})`);
}