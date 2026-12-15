import { put } from '@vercel/blob';
import { isAdmin } from './_store.js';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!isAdmin(req)) return res.status(401).json({ error: 'Wrong password' });
  const type = String(req.headers['x-file-type'] || '').split(';')[0];
  const ext = TYPES[type];
  if (!ext) return res.status(400).json({ error: 'Send a JPG, PNG or WebP image' });
  try {
    const body = Buffer.isBuffer(req.body) ? req.body : await readRaw(req);
    if (!body.length) return res.status(400).json({ error: 'Empty file' });
    if (body.length > 4 * 1024 * 1024) return res.status(413).json({ error: 'Image is over 4 MB' });
    const blob = await put(`products/${Date.now()}.${ext}`, body, { access: 'public', contentType: type, addRandomSuffix: true });
    return res.status(200).json({ url: blob.url });
  } catch (e) {
    return res.status(500).json({ error: 'Upload failed: ' + (e.message || 'unknown error') });
  }
}

function readRaw(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
    setTimeout(() => resolve(Buffer.concat(chunks)), 8000);
  });
}
