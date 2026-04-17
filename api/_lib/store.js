// Persistent JSON store with committed seed data.
// On Vercel: reads from committed data.json (read-only), writes go to /tmp
// (ephemeral). For full persistence on Vercel, use Vercel KV or Postgres.
// Locally: reads/writes .data/items.json for full persistence.
import fs from 'node:fs';
import path from 'node:path';

const SEED_FILE = path.join(process.cwd(), 'api', '_lib', 'data.json');
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp' : path.join(process.cwd(), '.data'));
const DATA_FILE = path.join(DATA_DIR, 'items.json');

function loadSeed() {
  try {
    if (fs.existsSync(SEED_FILE)) {
      return JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Failed to load seed data:', e.message);
  }
  return [];
}

function ensureDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (e) {
    // ignore — Vercel /tmp always exists
  }
}

/** Read items: merge committed seed + local writes. Local writes take priority. */
export function readItems() {
  const seed = loadSeed();
  ensureDir();

  let localItems = [];
  try {
    if (fs.existsSync(DATA_FILE)) {
      localItems = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
      if (!Array.isArray(localItems)) localItems = [];
    }
  } catch (e) {
    console.error('readItems: failed to parse local data', e.message);
  }

  // Build a map: local items override seed items with same id
  const map = new Map();
  for (const item of seed) map.set(item.id, item);
  for (const item of localItems) map.set(item.id, item);

  // Sort by createdAt descending (newest first)
  return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
}

/** Write items to local file (ephemeral on Vercel, persistent locally). */
export function writeItems(items) {
  ensureDir();
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), 'utf8');
  } catch (e) {
    console.error('writeItems failed:', e.message);
  }
}

export function getItem(id) {
  return readItems().find((i) => i.id === id);
}

export function addItem(input) {
  const items = readItems();
  const item = {
    id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
    type: input.type === 'video' ? 'video' : 'image',
    title: String(input.title || '').slice(0, 200),
    src: String(input.src || ''),
    thumbnail: input.thumbnail ? String(input.thumbnail) : '',
    downloadUrl: String(input.downloadUrl || input.src || ''),
    monetizedUrl: input.monetizedUrl ? String(input.monetizedUrl) : '',
    createdAt: Date.now(),
  };
  const next = [item, ...items];
  writeItems(next);
  return item;
}

export function deleteItem(id) {
  const items = readItems();
  const before = items.length;
  const next = items.filter((i) => i.id !== id);
  if (next.length < before) {
    writeItems(next);
    return true;
  }
  return false;
}
