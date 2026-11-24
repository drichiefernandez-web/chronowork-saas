const test = require('node:test');
const assert = require('node:assert');
const {
  classifyLeadTier,
  computeMeetingDates,
  generateGoogleCalendarUrl,
  generateICalContent,
  buildWebhookPayload,
  dispatchLeadWebhook
} = require('../src/engine/lead-dispatcher.js');

test('classifyLeadTier: clasifica correctamente empresas por cantidad de empleados', () => {
  // Enterprise
  const ent = classifyLeadTier(350);
  assert.strictEqual(ent.tier, 'Enterprise');
  assert.strictEqual(ent.priority, 'high');
  assert.strictEqual(ent.suggestedPlan, 'enterprise');

  // Mid-Market
  const mid = classifyLeadTier(120);
  assert.strictEqual(mid.tier, 'Mid-Market');
  assert.strictEqual(mid.priority, 'medium');

  // Growth
  const growth = classifyLeadTier(25);
  assert.strictEqual(growth.tier, 'Growth');
  assert.strictEqual(growth.priority, 'normal');
});

test('generateGoogleCalendarUrl: genera URL válida con título, fechas y detalles', () => {
  const booking = {
    bookingCode: 'DEMO-AB12',
    fullName: 'Mariana Duarte',
    companyName: 'Logística Andina S.A.S.',
    employeeCount: 180,
    preferredSlot: 'Próximo Martes - 10:00 AM',
    biometricBrand: 'ZKTeco'
  };

  const url = generateGoogleCalendarUrl(booking);
  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?'));
  assert.ok(url.includes('action=TEMPLATE'));
  assert.ok(url.includes('Log%C3%ADstica+Andina'));
  assert.ok(url.includes('ZKTeco'));
});

test('generateICalContent: genera formato RFC 5545 iCalendar estándar (.ics)', () => {
  const booking = {
    bookingCode: 'DEMO-ICAL77',
    fullName: 'Jorge Rueda',
    companyName: 'Industrias del Valle',
    employeeCount: 400,
    preferredSlot: 'Próximo Miércoles - 03:00 PM'
  };

  const ics = generateICalContent(booking);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('VERSION:2.0'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('UID:DEMO-ICAL77@chronowork.com'));
  assert.ok(ics.includes('Industrias del Valle'));
  assert.ok(ics.includes('END:VEVENT'));
  assert.ok(ics.includes('END:VCALENDAR'));
});

test('buildWebhookPayload: construye estructura JSON completa con bloques de Slack', () => {
  const booking = {
    bookingCode: 'CW-882194',
    fullName: 'Camila Ospina',
    companyName: 'Fintech Soluciones',
    workEmail: 'cospina@fintechsoluciones.com',
    phone: '+573105559988',
    employeeCount: 320,
    preferredSlot: 'Jueves 10:00 AM',
    biometricBrand: 'Hikvision',
    primaryChallenge: 'Reducción de costos en horas extras'
  };

  const payload = buildWebhookPayload(booking);
  assert.strictEqual(payload.eventType, 'inbound_lead.demo_booked');
  assert.strictEqual(payload.lead.companyName, 'Fintech Soluciones');
  assert.strictEqual(payload.lead.tier, 'Enterprise');
  assert.strictEqual(payload.slackPayload.blocks.length >= 2, true);
  assert.ok(payload.slackPayload.text.includes('Fintech Soluciones'));
});

test('dispatchLeadWebhook: despacha exitosamente cuando webhook responde 200', async () => {
  const mockBooking = {
    bookingCode: 'DEMO-SUCCESS',
    companyName: 'Alpha Tech',
    fullName: 'Sara Gómez',
    employeeCount: 80
  };

  const mockFetch = async (url, opts) => {
    assert.strictEqual(url, 'https://hooks.slack.com/services/TEST/MOCK');
    assert.strictEqual(opts.method, 'POST');
    return { ok: true, status: 200 };
  };

  const res = await dispatchLeadWebhook(
    mockBooking,
    { webhookUrl: 'https://hooks.slack.com/services/TEST/MOCK' },
    mockFetch
  );

  assert.strictEqual(res.success, true);
  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.bookingCode, 'DEMO-SUCCESS');
});

test('dispatchLeadWebhook: maneja timeout o fallos de red sin romper la ejecución', async () => {
  const mockBooking = {
    bookingCode: 'DEMO-FALLBACK',
    companyName: 'Beta Logistics',
    employeeCount: 50
  };

  const mockFailingFetch = async () => {
    throw new Error('Network Connection Refused');
  };

  const res = await dispatchLeadWebhook(
    mockBooking,
    { webhookUrl: 'https://failing-webhook.example.com' },
    mockFailingFetch
  );

  assert.strictEqual(res.success, false);
  assert.strictEqual(res.fallbackQueued, true);
  assert.ok(res.error.includes('Network Connection Refused'));
});
