const { test } = require('node:test');
const assert = require('node:assert');
const { classifyApp, verifyRemoteOvertime } = require('../src/engine/telework.js');

test('classifyApp: clasifica correctamente software de trabajo y ocio', () => {
  const excel = classifyApp('Libro1 - Presupuesto', 'EXCEL.EXE');
  assert.strictEqual(excel.category, 'productive');

  const netflix = classifyApp('Netflix - Stranger Things', 'chrome.exe');
  assert.strictEqual(netflix.category, 'unproductive');

  const teams = classifyApp('Reunión Operaciones', 'Teams.exe');
  assert.strictEqual(teams.category, 'productive');
});

test('verifyRemoteOvertime: aprueba solicitud de trabajador diligente (Trust Score >= 80%)', () => {
  const logs = [\n    { durationSeconds: 3000, isIdle: false, category: 'productive', weight: 1.0 },\n    { durationSeconds: 3600, isIdle: false, category: 'productive', weight: 1.0 },\n    { durationSeconds: 600,  isIdle: true,  category: 'neutral',    weight: 0.0 }\n  ];

  const result = verifyRemoteOvertime(120, logs);
  assert.strictEqual(result.status, 'approved');
  assert(result.trustScore >= 80, `Trust Score debe ser >= 80, obtenido: ${result.trustScore}`);
});

test('verifyRemoteOvertime: alerta y requiere justificación en empleado con alta inactividad', () => {
  const logs = [\n    { durationSeconds: 1200, isIdle: false, category: 'productive',   weight: 0.9 },\n    { durationSeconds: 4800, isIdle: true,  category: 'unproductive', weight: 0.0 }, // 80 min idle\n    { durationSeconds: 1200, isIdle: false, category: 'unproductive', weight: 0.0 }\n  ];

  const result = verifyRemoteOvertime(120, logs);
  assert.strictEqual(result.status, 'requires_justification');
  assert(result.trustScore < 50, `Trust Score debe ser bajo, obtenido: ${result.trustScore}`);
});

test('verifyRemoteOvertime: rechaza automáticamente si la máquina estuvo apagada', () => {
  const logs = [\n    { durationSeconds: 600, isIdle: false, category: 'productive', weight: 1.0 }\n  ]; // Solo 10 min de 120 reclamados\n\n  const result = verifyRemoteOvertime(120, logs);
  assert.strictEqual(result.status, 'rejected');
});
