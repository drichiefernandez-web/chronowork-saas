# Plan Técnico — Spec 002: Auditoría y Validación de Horas Extras en Teletrabajo

## Archivos y responsabilidades
- `src/engine/telework.js`: Motor de lógica pura de clasificación de software y cálculo de Trust Score (RF-1, RF-2, RF-3, RF-4, RF-5).
- `tests/telework.test.js`: Suite de pruebas unitarias nativas con `node --test`.
- `agent/agent.js`: Cliente de telemetría de escritorio no invasivo.
- `web/app.js`: Renderizado del Monitor de Teletrabajo y modal de auditoría en la web.

## Funciones puras (sin DOM ni dependencias externas)
```javascript
// Clasifica aplicaciones por expresión regular
classifyApplication(appName, windowTitle) -> { category, weight, label }\n// Audita la franja reclamada y emite veredicto
verifyRemoteOvertime(claimedMinutes, telemetryLogs) -> { trustScore, status, recommendation }
```

## Estrategia de tests
- Escenario colaborador productivo (SAP + Excel, 95% Trust Score -> 'approved').
- Escenario colaborador con alta inactividad (70 min idle de 120 min reclamados -> 'requires_justification').
- Escenario colaborador con máquina apagada (< 50% de datos -> 'rejected').
