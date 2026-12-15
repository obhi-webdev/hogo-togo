import { isAdmin, writeData, clean } from './_store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong password' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const data = clean(body);
    if (!data.products.length) return res.status(400).json({ error: 'Add at least one product' });
    await writeData(data);
    return res.status(200).json({ ok: true, data });
  } catch (e) {
    return res.status(500).json({ error: 'Save failed: ' + (e.message || 'unknown error') });
  }
}
