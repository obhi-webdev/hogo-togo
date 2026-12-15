# hogo-togo

HOGO TOGO — premium hoodie store website (Brand CO. Bangladesh).

- `index.html` — the store
- `admin.html` — admin dashboard (product photos, names, prices, footer links)
- `api/` — Vercel serverless functions; data and photos are kept in Vercel Blob
- `img/` — default product photos and logos

## Setup on Vercel (once)
1. Project → Storage → Create → Blob → connect it to this project.
2. Project → Settings → Environment Variables → add `ADMIN_PASSWORD`.
3. Redeploy (`vercel --prod`).

Admin: https://<your-domain>/admin.html
