# TASKS-004: Inbound Lead Capture & Multi-Channel Webhook Implementation

- [x] **T01**: Crear archivo de migración `database/migrations/001_demo_bookings.sql` y actualizar `database/schema.sql`
- [x] **T02**: Crear módulo de dominio puro `src/engine/lead-dispatcher.js` (clasificación por tiers, generador Google Calendar / iCal `.ics`, payload de webhook)
- [x] **T03**: Crear suite de pruebas unitarias en `tests/lead-dispatcher.test.js` y verificar con `node --test`
- [x] **T04**: Conectar el generador de calendario y el despachador en `web/landing.js`
- [x] **T05**: Actualizar la vista de confirmación del modal en `web/index.html` y `web/landing.html` con botones de "Añadir a Google Calendar" y "Descargar .ics"
- [x] **T06**: Ejecutar batería de pruebas completa con `node --test`
- [x] **T07**: Actualizar `MEMORY.md` con el estado final
