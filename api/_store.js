import { put, list, del } from '@vercel/blob';

const PREFIX = 'site/data-';

export async function readData() {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix: PREFIX, cursor, limit: 1000 });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  if (!out.length) return { data: null, blobs: [] };
  out.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const res = await fetch(out[0].url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not read saved data');
  return { data: await res.json(), blobs: out };
}

export async function writeData(data) {
  const { blobs } = await readData().catch(() => ({ blobs: [] }));
  const name = `${PREFIX}${Date.now()}.json`;
  const saved = await put(name, JSON.stringify(data), {
    access: 'public',
    addRandomSuffix: false,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
  // keep the 10 newest versions as a simple history, delete the rest
  const old = blobs.slice(9).map(b => b.url);
  if (old.length) await del(old).catch(() => {});
  return saved;
}

export function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD;
  const got = req.headers['x-admin-key'];
  return Boolean(pass) && typeof got === 'string' && got === pass;
}

export function clean(data) {
  const str = (v, max) => String(v ?? '').slice(0, max).trim();
  const products = (Array.isArray(data?.products) ? data.products : []).slice(0, 60).map((p, i) => ({
    id: str(p.id, 40).replace(/[^a-z0-9-]/gi, '') || `p${Date.now()}${i}`,
    name: str(p.name, 80) || 'Untitled hoodie',
    desc: str(p.desc, 400),
    price: Math.max(0, Math.round(Number(p.price) || 0)),
    img: str(p.img, 600),
  }));
  const s = data?.settings || {};
  const settings = {
    whatsapp: str(s.whatsapp, 20).replace(/[^\d+]/g, ''),
    email: str(s.email, 120),
    facebook: str(s.facebook, 300),
    instagram: str(s.instagram, 60).replace(/^@/, ''),
  };
  return { products, settings, updatedAt: new Date().toISOString() };
}
