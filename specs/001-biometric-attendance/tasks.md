# Tareas — Spec 001: Ingesta de Biométricos y Liquidación Automática

- [x] **T1. Implementar debounce y limpieza de marcaciones duplicadas.** RF-1, RF-2
  - Hecho cuando: Marcaciones consecutivas < 3 min del mismo empleado se colapsan en una sola y el test pasa en verde.
- [x] **T2. Implementar cálculo puro de horas ordinarias, HED, HEN y recargos.** RF-3, RF-4, RF-5
  - Hecho cuando: `tests/attendance.test.js` pasa en verde con `node --test` para todos los escenarios legales.
- [x] **T3. Conectar motor en la interfaz web con vista previa y exportación CSV a Siigo.** RF-6
  - Hecho cuando: El usuario puede pulsar "Cargar Lote" y descargar el CSV plano formateado para nómina.
