import { getAuthFromReq } from './_lib/auth.js';

export default function handler(req, res) {
  const auth = getAuthFromReq(req);
  if (!auth) return res.status(401).json({ authenticated: false });
  return res.status(200).json({ authenticated: true, role: auth.role });
}
