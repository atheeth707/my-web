import { getItem, deleteItem } from '../_lib/store.js';
import { requireAdmin } from '../_lib/auth.js';

export default function handler(req, res) {
  const { id } = req.query;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Missing id' });
  }
  if (req.method === 'GET') {
    const item = getItem(id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json({ item });
  }
  if (req.method === 'DELETE') {
    if (!requireAdmin(req, res)) return;
    const ok = deleteItem(id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    return res.status(200).json({ ok: true });
  }
  res.setHeader('Allow', 'GET, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
