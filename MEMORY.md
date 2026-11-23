# MEMORY.md — ChronoWork
Memoria viva del proyecto entre sesiones (máximo ~50 líneas).

## Estado actual
- Landing Page B2B de alta conversión publicada en `web/index.html` y `web/landing.html`, con diseño Dabang Soft SaaS.
- Dashboard funcional del producto preservado en `web/app.html` con enlace directo de demo interactiva.
- Simulador interactivo de ROI dinámico en tiempo real (en USD y COP) con motor testeado en `src/engine/roi-calculator.js`.
- Modal accesible de agendamiento de demostración 1 a 1 con formulario de calificación, validación en vivo y sin `<select>` nativo.
- 16 pruebas unitarias automáticas en verde con `node --test` (asistencia, teletrabajo, buffer offline y lógica comercial de ROI).
- Base de datos relacional multi-tenant (`database/schema.sql`) en PostgreSQL/Supabase con RLS y despliegue en Vercel.

## Decisiones (y por qué)
- **Landing como Puerta de Entrada (`web/index.html`)**: El tráfico entrante al dominio SaaS debe convertirse comercialmente antes de navegar por el software interno.
- **Demo Interactiva Integrada (`web/app.html`)**: Permite que prospectos calificados prueben el producto real de inmediato, reduciendo el ciclo de venta.
- **Calculadora de ROI Dinámica**: Sustenta la propuesta económica mostrando recuperación de inversión en menos de 10 días y 85% de ahorro en tiempo de nómina.
- **Cumplimiento Design Doctrine**: Cero emojis (solo SVGs limpios con currentColor), diseño mobile-first y controles select accesibles.

## Aprendizajes y errores a evitar
- Nunca calcular fechas con milisegundos crudos ni parsear fechas con `toISOString()` en horas locales (`America/Bogota`).
- Mantener validación sin selectores nativos para asegurar coherencia visual y paridad de accesibilidad por teclado.

## Próximos pasos
- [x] Especificación SDD (`specs/003-sales-landing-page/`) completada y aprobada.
- [x] Landing page persuasiva con identidad corporativa Dabang Soft SaaS implementada.
- [x] Calculadora de ROI y agendador de llamadas de demostración funcionales.
- [ ] Conectar webhook del agendador con Google Calendar / CRM y continuar con Fase 2 (cliente de escritorio Tauri v2 / Rust).
