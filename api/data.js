import { readData } from './_store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { data } = await readData();
    if (!data) return res.status(404).json({ error: 'No saved data yet' });
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Could not load data' });
  }
}
