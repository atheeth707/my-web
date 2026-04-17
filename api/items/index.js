import { readItems, addItem } from '../_lib/store.js';
import { requireAdmin } from '../_lib/auth.js';

export const config = {
  api: {
    bodyParser: { sizeLimit: '10mb' },
  },
};

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const items = readItems();
    return res.status(200).json({ items });
  }
  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    let body = req.body;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    const { type, title, src, thumbnail, downloadUrl, monetizedUrl } = body || {};
    if (!title || !src) {
      return res.status(400).json({ error: 'title and src are required' });
    }
    const item = addItem({ type, title, src, thumbnail, downloadUrl, monetizedUrl });
    return res.status(201).json({ item });
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed' });
}
