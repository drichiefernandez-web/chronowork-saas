const { test } = require('node:test');
const assert = require('node:assert');
const { debouncePunches, calculateDailyAttendance } = require('../src/engine/attendance.js');

test('debouncePunches: colapsa marcas consecutivas menores al umbral de 3 minutos', () => {
  const punches = [\n    { timestamp: '2026-10-14T07:59:00' },\n    { timestamp: '2026-10-14T08:00:10' }, // Marca accidental 1 min después\n    { timestamp: '2026-10-14T17:05:00' }\n  ];

  const clean = debouncePunches(punches, 3);
  assert.strictEqual(clean.length, 2, 'Debe quedar solo 1 entrada y 1 salida');
  assert.strictEqual(clean[0].timestamp, '2026-10-14T07:59:00');
});

test('calculateDailyAttendance: liquida jornada regular exacta de 8 horas sin extras', () => {
  const punches = [\n    { timestamp: '2026-10-14T08:00:00' },\n    { timestamp: '2026-10-14T17:00:00' } // 9 horas brutas - 1 hora almuerzo = 8 horas netas\n  ];

  const result = calculateDailyAttendance(punches);
  assert.strictEqual(result.regularHours, 8.0);
  assert.strictEqual(result.hed, 0);
  assert.strictEqual(result.hen, 0);
  assert.strictEqual(result.tardinessMinutes, 0);
  assert.strictEqual(result.hasAnomaly, false);
});

test('calculateDailyAttendance: liquida horas extras diurnas (HED) cuando sale a las 19:00', () => {
  const punches = [\n    { timestamp: '2026-10-14T08:00:00' },\n    { timestamp: '2026-10-14T19:00:00' } // 11 horas brutas - 1h almuerzo = 10h netas (8h reg + 2h HED)\n  ];

  const result = calculateDailyAttendance(punches);
  assert.strictEqual(result.regularHours, 8.0);
  assert.strictEqual(result.hed, 2.0);
  assert.strictEqual(result.hen, 0);
});

test('calculateDailyAttendance: liquida horas extras nocturnas (HEN) si supera las 21:00', () => {
  const punches = [\n    { timestamp: '2026-10-14T08:00:00' },\n    { timestamp: '2026-10-14T22:00:00' } // 14 horas brutas - 1h almuerzo = 13h netas (8h reg + 4h HED + 1h HEN)\n  ];

  const result = calculateDailyAttendance(punches);
  assert.strictEqual(result.regularHours, 8.0);
  assert.strictEqual(result.hed, 4.0);
  assert.strictEqual(result.hen, 1.0); // De 21:00 a 22:00 es nocturna\n});

test('calculateDailyAttendance: detecta retardo superior a la tolerancia de 10 min', () => {
  const punches = [\n    { timestamp: '2026-10-14T08:35:00' }, // Entrada 35 min tarde\n    { timestamp: '2026-10-14T17:35:00' }\n  ];

  const result = calculateDailyAttendance(punches, { shiftStart: '08:00', graceMinutes: 10 });
  assert.strictEqual(result.tardinessMinutes, 35);
});
