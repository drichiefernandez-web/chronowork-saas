# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- **Arquitectura separada en 2 entornos independientes (Spec 005):**
  - `landing/` (Cloudflare Pages): Página de ventas B2B (`index.html`), demo comercial simulada ligera (`demo.html`, `demo.js`), calculadora ROI y captura de leads (`landing.js`), sin enlaces al producto operativo.
  - `app/` (Vercel — `chronowork-saas.vercel.app`): Producto SaaS independiente con Auth Gate, modo prueba interna local y adaptador nativo `fetch` para **Supabase Free** (`config.js`, `supabase-client.js`, `app.js`).
- **Lógica pura probada:** `src/engine/` (`attendance.js`, `telework.js`, `roi-calculator.js`, `lead-dispatcher.js`, `supabase-adapter.js`) con 28 pruebas unitarias en verde via `node --test`.
- **Repositorio GitHub:** `drichiefernandez-web/chronowork-saas` (rama `main`).

## Decisiones (y por qué)
- **Aislamiento físico `landing/` vs `app/`**: Permite desplegar la página de ventas gratis con ancho de banda ilimitado en Cloudflare Pages y operar el producto en Vercel conectado a Supabase Free sin exponer datos ni rutas productivas.
- **Cliente Supabase Free sin bundler (`fetch` + `localStorage`)**: Respeta la Constitución (HTML/CSS/JS nativos sin dependencias pesadas) y permite probar inmediatamente en Modo Prueba Local mientras se configuran `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
- **Demo Comercial Ligera (`landing/demo.html`)**: Satisface el flujo de ventas con simulación visual segura sin requerir autenticación ni BD operativa.

## Aprendizajes y errores a evitar
- En Vercel con `rootDirectory: "app"`, todo script del navegador (`config.js`, `supabase-client.js`, `app.js`) debe residir dentro de `app/`.
- Nunca usar `toISOString()` para fechas de jornada o marcaciones locales (`America/Bogota`); usar `formatLocalDateStr()`.

## Próximos pasos
- [x] Separación física de `landing/` (Cloudflare Pages) y `app/` (Vercel + Supabase Free).
- [ ] Ingresar credenciales de Supabase Free (`URL` + `Anon Key`) y probar registro/login real.
- [ ] Conectar repo `landing/` en Cloudflare Pages para obtener URL `.pages.dev`.
- [ ] Fase 2: Agente Workstation nativo en Tauri v2 / Rust con SQLite local.
