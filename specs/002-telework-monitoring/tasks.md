# Tareas — Spec 002: Auditoría y Validación de Horas Extras en Teletrabajo

- [x] **T1. Implementar clasificador puro de aplicaciones y dominios laborales.** RF-1, RF-2
  - Hecho cuando: Clasifica correctamente herramientas de trabajo como productivas y plataformas de streaming como no productivas.
- [x] **T2. Implementar motor de validación de horas extras y cálculo de Trust Score.** RF-3, RF-4, RF-5
  - Hecho cuando: `tests/telework.test.js` pasa en verde con `node --test` para todos los casos límite.
- [x] **T3. Integrar monitor visual y modal de auditoría en la plataforma web.** RF-3
  - Hecho cuando: Al hacer clic en "Auditar Sesión" en la interfaz web se muestra el desglose exacto de minutos activos vs inactivos y la sugerencia de aprobación.
