const test = require('node:test');
const assert = require('node:assert');
const {
  calculateROI,
  validateBookingLead,
  formatBookingPayload
} = require('../src/engine/roi-calculator.js');

test('calculateROI: calcula retorno financiero positivo para empresa de 150 empleados', () => {
  const result = calculateROI({
    employeeCount: 150,
    monthlyOvertimeSpend: 4000,
    hrHourlyRate: 15,
    plan: 'pro',
    currency: 'USD'
  });

  // Costo: 150 * 2.40 = 360 USD
  assert.strictEqual(result.monthlyCost, 360);
  assert.strictEqual(result.employeeCount, 150);

  // Ahorro en tiempo RRHH y horas extras
  assert.ok(result.hrHoursSaved > 0, 'Debe ahorrar horas operativas de RRHH');
  assert.strictEqual(result.overtimeSavings, 1120); // 4000 * 0.28 = 1120

  // Ahorro neto positivo y multiplicador de ROI
  assert.ok(result.netMonthlySavings > 0, 'El ahorro neto mensual debe ser positivo');
  assert.ok(result.roiMultiplier > 1, 'El multiplicador de ROI debe ser superior a 1x');
  assert.ok(result.paybackDays <= 30, 'El periodo de repago debe ser de días');
});

test('calculateROI: soporta cálculo en COP (Pesos Colombianos)', () => {
  const result = calculateROI({
    employeeCount: 50,
    monthlyOvertimeSpend: 8000000, // 8 millones COP
    hrHourlyRate: 25000,
    plan: 'starter',
    currency: 'COP'
  });

  assert.strictEqual(result.currency, 'COP');
  assert.ok(result.monthlyCost > 0);
  assert.ok(result.netMonthlySavings > 0);
});

test('validateBookingLead: valida campos requeridos y detecta errores', () => {
  const invalidLead = {
    fullName: '',
    company: '',
    workEmail: 'invalido',
    phone: '12',
    employeeCount: 0
  };

  const validation = validateBookingLead(invalidLead);
  assert.strictEqual(validation.isValid, false);
  assert.ok(validation.errors.fullName);
  assert.ok(validation.errors.company);
  assert.ok(validation.errors.workEmail);
  assert.ok(validation.errors.phone);
  assert.ok(validation.errors.employeeCount);
});

test('validateBookingLead: aprueba lead válido corporativo y emite warning para gmail', () => {
  const validLead = {
    fullName: 'Carolina Herrera',
    company: 'Distribuciones Andinas S.A.S.',
    workEmail: 'carolina.herrera@gmail.com',
    phone: '+57 312 456 7890',
    employeeCount: 220,
    preferredSlot: 'Jueves 10:00 AM'
  };

  const validation = validateBookingLead(validLead);
  assert.strictEqual(validation.isValid, true);
  assert.ok(validation.errors.workEmailWarning, 'Emite advertencia cordial para correo personal');
});

test('formatBookingPayload: genera estructura de confirmación de cita con ID único', () => {
  const leadData = {
    fullName: 'Roberto Silva',
    company: 'Logística Global',
    workEmail: 'rsilva@logisticaglobal.co',
    phone: '3001234567',
    employeeCount: 450,
    preferredSlot: 'Viernes 2:30 PM',
    biometricBrand: 'ZKTeco Biopad',
    primaryChallenge: 'Fuga de horas extras en teletrabajo'
  };

  const payload = formatBookingPayload(leadData);
  assert.ok(payload.bookingId.startsWith('DEMO-'));
  assert.strictEqual(payload.status, 'confirmed');
  assert.strictEqual(payload.lead.company, 'Logística Global');
  assert.strictEqual(payload.appointment.format, 'Google Meet / Videollamada 1 a 1');
});
