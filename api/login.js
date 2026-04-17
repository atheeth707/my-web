import { verifyPassword, issueToken, setAuthCookie } from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const password = body?.password;
  if (!verifyPassword(password)) {
    // small delay to slow brute force
    await new Promise((r) => setTimeout(r, 400));
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = issueToken();
  setAuthCookie(res, token);
  return res.status(200).json({ ok: true });
}
