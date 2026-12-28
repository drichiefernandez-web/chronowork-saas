# TASKS-005: Separación de Landing (Cloudflare Pages) y Producto (Vercel + Supabase Free)

- [x] **T1. Crear pruebas unitarias del adaptador puro de Supabase (Rojo).** RF-5, RF-6, RF-7
- [x] **T2. Implementar el adaptador puro `src/engine/supabase-adapter.js` (Verde).** RF-5, RF-6, RF-7
- [x] **T3. Extraer y aislar la Página de Ventas en `landing/` con `demo.html` ligera para Cloudflare Pages.** RF-1, RF-2, RF-3
- [x] **T4. Construir el Producto independiente en `app/` con Auth Gate, CRUD de colaboradores y cliente Supabase Free.** RF-1, RF-4, RF-5, RF-6
- [x] **T5. Actualizar configuración de despliegue (`vercel.json`), servidor local (`scripts/serve.js`) y verificar todo con `node --test`.** RF-1
