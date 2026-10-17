# Plan Técnico — Spec 001: Ingesta de Biométricos y Liquidación Automática

## Archivos y responsabilidades
- `src/engine/attendance.js`: Motor de lógica pura para normalización de marcaciones y cálculo de horas (RF-1, RF-2, RF-3, RF-4, RF-5).
- `tests/attendance.test.js`: Suite de pruebas unitarias nativas con `node --test`.
- `web/app.js`: Integración de la vista web con la tabla interactiva de liquidación y exportador (RF-6).

## Funciones puras (sin DOM ni dependencias externas)
```javascript
// Agrupa y calcula horas ordinarias, extras y recargos
calculateDailyAttendance(punches, shiftConfig) -> AttendanceResult
// Filtra dobles marcaciones por error
debouncePunches(rawPunches, thresholdMinutes) -> CleanPunches
```

## Estrategia de tests
- Probar jornada estándar de 8 horas sin horas extras.
- Probar jornada con 2 horas extras diurnas (salida a las 19:00).
- Probar jornada con horas extras mixtas (diurna + nocturna después de las 21:00).
- Probar retardo de entrada superior a tolerancia.
- Todo ejecutado con `node --test tests/attendance.test.js`.
