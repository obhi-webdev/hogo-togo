import { isAdmin } from './_store.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set on Vercel' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong password' });
  return res.status(200).json({ ok: true });
}
