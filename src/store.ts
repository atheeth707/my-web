import { useEffect, useState, useSyncExternalStore } from 'react';
import type { MediaItem } from './types';

// ---------------- Hybrid persistence ----------------
// The API is the source of truth for seed data.
// localStorage persists admin uploads & deletes across page refreshes
// (needed because Vercel serverless /tmp is ephemeral).

const LS_KEY = 'pv_local_items';
const LS_DELETED_KEY = 'pv_deleted_ids';

function getLocalItems(): MediaItem[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function setLocalItems(items: MediaItem[]) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(items)); } catch {}
}

function getDeletedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LS_DELETED_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch { return new Set(); }
}

function addDeletedId(id: string) {
  try {
    const ids = getDeletedIds();
    ids.add(id);
    localStorage.setItem(LS_DELETED_KEY, JSON.stringify([...ids]));
  } catch {}
}

// ---------------- Items state ----------------
const itemsListeners = new Set<() => void>();
function notifyItems() { itemsListeners.forEach((l) => l()); }

let itemsCache: MediaItem[] = [];
let itemsLoaded = false;
let itemsLoading: Promise<void> | null = null;

/** Merge API items with local uploads, filter out deleted IDs. */
function mergeItems(apiItems: MediaItem[]): MediaItem[] {
  const localItems = getLocalItems();
  const deletedIds = getDeletedIds();

  // Build map: local items override API items with same id
  const map = new Map<string, MediaItem>();

  // Add API items (filter deleted)
  for (const item of apiItems) {
    if (!deletedIds.has(item.id)) {
      map.set(item.id, item);
    }
  }

  // Add local items (filter deleted)
  for (const item of localItems) {
    if (!deletedIds.has(item.id)) {
      map.set(item.id, item);
    }
  }

  return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
}

async function fetchItems(): Promise<void> {
  try {
    const res = await fetch('/api/items', { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Failed to load items');
    const data = await res.json();
    const apiItems = Array.isArray(data.items) ? data.items : [];
    itemsCache = mergeItems(apiItems);
    itemsLoaded = true;
    notifyItems();
  } catch (e) {
    console.error('fetchItems failed, using local cache', e);
    // Fallback to localStorage only
    itemsCache = mergeItems([]);
    itemsLoaded = true;
    notifyItems();
  }
}

export function ensureItemsLoaded(): Promise<void> {
  if (itemsLoaded) return Promise.resolve();
  if (!itemsLoading) itemsLoading = fetchItems().finally(() => { itemsLoading = null; });
  return itemsLoading;
}

export function refreshItems(): Promise<void> {
  itemsLoading = fetchItems().finally(() => { itemsLoading = null; });
  return itemsLoading;
}

export function useItems(): { items: MediaItem[]; loading: boolean } {
  const items = useSyncExternalStore(
    (cb) => { itemsListeners.add(cb); return () => itemsListeners.delete(cb); },
    () => itemsCache,
    () => itemsCache,
  );
  const [loading, setLoading] = useState(!itemsLoaded);
  useEffect(() => {
    if (itemsLoaded) { setLoading(false); return; }
    let mounted = true;
    ensureItemsLoaded().finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);
  return { items, loading };
}

export function useItem(id: string | undefined): { item: MediaItem | undefined; loading: boolean } {
  const { items, loading } = useItems();
  const item = id ? items.find((i) => i.id === id) : undefined;
  return { item, loading };
}

// ---------------- Admin actions (server-validated) ----------------
export async function adminAddItem(input: Omit<MediaItem, 'id' | 'createdAt'>): Promise<MediaItem> {
  const res = await fetch('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(input),
  });
  if (res.status === 401) throw new Error('Not authenticated');
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to add item');
  }
  const data = await res.json();
  const newItem = data.item;

  // Persist locally so it survives Vercel cold starts
  const localItems = getLocalItems();
  setLocalItems([newItem, ...localItems]);

  // Optimistic local update
  itemsCache = mergeItems([newItem, ...itemsCache]);
  notifyItems();
  return newItem;
}

export async function adminDeleteItem(id: string): Promise<void> {
  // Call API (may fail on Vercel cold start, that's OK)
  try {
    const res = await fetch(`/api/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
    });
    if (res.status === 401) throw new Error('Not authenticated');
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      // Don't throw — we'll still delete locally
      console.warn('API delete returned', res.status, data.error);
    }
  } catch (e) {
    console.warn('API delete failed, deleting locally only', e);
  }

  // Always mark as deleted in localStorage
  addDeletedId(id);

  // Remove from local items cache
  const localItems = getLocalItems();
  setLocalItems(localItems.filter((i) => i.id !== id));

  // Optimistic UI update
  itemsCache = itemsCache.filter((i) => i.id !== id);
  notifyItems();
}

// ---------------- Auth ----------------
export async function apiLogin(password: string): Promise<boolean> {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ password }),
  });
  return res.ok;
}

export async function apiLogout(): Promise<void> {
  await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
}

export async function apiCheckAuth(): Promise<boolean> {
  try {
    const res = await fetch('/api/me', { credentials: 'same-origin' });
    return res.ok;
  } catch {
    return false;
  }
}
