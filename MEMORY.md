# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- Landing Page B2B publicada en `web/index.html` y `web/landing.html` con estética Dabang Soft SaaS.
- Motor de captura de leads con clasificación en 3 tiers comerciales (`Enterprise`, `Mid-Market`, `Growth`).
- Generador de enlaces para Google Calendar y descarga directa de archivos iCalendar (`.ics`).
- Despacho multicanal de webhooks con formato estructurado para Slack/CRM y buffer local de contingencia (`localStorage`).
- Esquema de base de datos relacional ampliado (`database/migrations/001_demo_bookings.sql` y `database/schema.sql`).
- 22 pruebas unitarias en verde con `node --test` (asistencia, teletrabajo, buffer offline, ROI y lead dispatcher).
- Dashboard interactivo funcional preservado en `web/app.html` con enlace bidireccional.

## Decisiones (y por qué)
- **Generación de Calendar Links en Confirmación**: Incrementa la tasa de asistencia al fijar la demo directamente en la agenda del decisor.
- **Buffer Local de Leads (`chronowork_inbound_leads`)**: Garantiza cero pérdida de prospectos comerciales si hay fallos o caídas de red al despachar el webhook.
- **Clasificación por Tiers según Colaboradores**: Permite priorizar la atención comercial de cuentas grandes (Enterprise >= 250 empleados).
- **Cumplimiento Design Doctrine**: Cero emojis (solo SVGs vectoriales nativos con currentColor) y sin `<select>` nativo.

## Aprendizajes y errores a evitar
- Nunca calcular fechas con milisegundos crudos ni parsear fechas con `toISOString()` en horas locales (`America/Bogota`).
- Mantener validación sin selectores nativos para asegurar coherencia visual y paridad de accesibilidad por teclado.

## Próximos pasos
- [x] Especificación SDD (`specs/004-lead-capture-notifications/`) completada y aprobada.
- [x] Persistencia de leads en tabla `demo_bookings` con RLS.
- [x] Despachador de webhooks y generador de enlaces de calendario implementado.
- [ ] Exportador nativo de planos para Siigo Nube y nómina electrónica desde el Dashboard.
- [ ] Fase 2: Configurar cliente ligero en Tauri v2 / Rust con buffer local SQLite.
