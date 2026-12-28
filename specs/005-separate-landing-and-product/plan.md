# PLAN-005: Separación de Landing (Cloudflare Pages) y Producto (Vercel + Supabase Free)

- `landing/`: Sitio comercial independiente para Cloudflare Pages (`index.html`, `demo.html`, `demo.js`, `landing.css`, `landing.js`, `_headers`).
- `app/`: Producto SaaS independiente para Vercel (`index.html`, `styles.css`, `config.js`, `supabase-client.js`, `app.js`, `vercel.json`).
- `src/engine/supabase-adapter.js`: Funciones puras para payloads, headers Auth/REST y mapeo BD <-> UI.
- `tests/supabase-adapter.test.js`: Pruebas unitarias con `node --test`.
