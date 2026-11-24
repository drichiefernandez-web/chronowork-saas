# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- Repositorio remoto sincronizado y versionado en GitHub: https://github.com/drichiefernandez-web/chronowork-saas (rama `main`).
- Despliegue en producción 100% activo y verificado en Vercel: https://chronowork-saas.vercel.app
- Landing Page comercial B2B servida en la raíz `/` con diseño adaptativo móvil Dabang Soft SaaS.
- Dashboard funcional de liquidación y auditoría servido en `/app` con navegación bidireccional.
- Motor de captura de leads con clasificación en 3 tiers comerciales (`Enterprise`, `Mid-Market`, `Growth`).
- Generador de enlaces para Google Calendar y descarga directa de archivos iCalendar (`.ics`).
- Despacho multicanal de webhooks con formato estructurado para Slack/CRM y buffer local de contingencia (`localStorage`).
- Esquema de base de datos relacional ampliado (`database/migrations/001_demo_bookings.sql` y `database/schema.sql`).
- 22 pruebas unitarias en verde con `node --test` (asistencia, teletrabajo, buffer offline, ROI y lead dispatcher).

## Decisiones (y por qué)
- **Configuración `rootDirectory: "web"` en Vercel**: Permite resolver naturalmente todos los archivos estáticos (`landing.css`, `landing.js`, `styles.css`, `app.js`) y activar `cleanUrls` con redirecciones 308 automáticas de `.html`.
- **Generación de Calendar Links en Confirmación**: Incrementa la tasa de asistencia al fijar la demo directamente en la agenda del decisor.
- **Buffer Local de Leads (`chronowork_inbound_leads`)**: Garantiza cero pérdida de prospectos comerciales si hay caídas de red al despachar el webhook.
- **Clasificación por Tiers según Colaboradores**: Permite priorizar la atención comercial de cuentas grandes (Enterprise >= 250 empleados).
- **Cumplimiento Design Doctrine**: Cero emojis (solo SVGs vectoriales nativos con currentColor) y sin `<select>` nativo.

## Aprendizajes y errores a evitar
- En Vercel con proyectos HTML/JS estáticos estructurados en subcarpetas, fijar `rootDirectory` en la subcarpeta evita discrepancias de rutas y advertencias de `vercel.json`.
- Nunca calcular fechas con milisegundos crudos ni parsear fechas con `toISOString()` en horas locales (`America/Bogota`).

## Próximos pasos
- [x] Sincronización completa con repositorio GitHub (`drichiefernandez-web/chronowork-saas`).
- [x] Despliegue en producción verificado en Vercel (`https://chronowork-saas.vercel.app`).
- [ ] Exportador nativo de planos para Siigo Nube y nómina electrónica desde el Dashboard.
- [ ] Fase 2: Configurar cliente ligero en Tauri v2 / Rust con buffer local SQLite.
