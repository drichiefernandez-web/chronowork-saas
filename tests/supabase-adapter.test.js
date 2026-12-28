const test = require('node:test');
const assert = require('node:assert');
const {
  validateSupabaseConfig,
  buildRestHeaders,
  buildAuthEndpoint,
  buildRestQuery,
  mapEmployeeToRow,
  mapRowToEmployee,
  formatLocalDateStr
} = require('../src/engine/supabase-adapter.js');

test('validateSupabaseConfig: detecta modo local_sandbox cuando faltan credenciales', () => {
  const emptyRes = validateSupabaseConfig({});
  assert.strictEqual(emptyRes.isConfigured, false);
  assert.strictEqual(emptyRes.mode, 'local_sandbox');

  const invalidRes = validateSupabaseConfig({ url: 'http://invalido', anonKey: '123' });
  assert.strictEqual(invalidRes.isConfigured, false);
  assert.strictEqual(invalidRes.mode, 'local_sandbox');
});

test('validateSupabaseConfig: aprueba URL HTTPS de Supabase y anonKey válida', () => {
  const res = validateSupabaseConfig({
    url: 'https://xyzcompany.supabase.co/',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYW5vbiJ9.sig'
  });

  assert.strictEqual(res.isConfigured, true);
  assert.strictEqual(res.mode, 'supabase');
  assert.strictEqual(res.normalizedUrl, 'https://xyzcompany.supabase.co');
});

test('buildRestHeaders: incluye apikey, content-type y Authorization con token o anonKey', () => {
  const anonHeaders = buildRestHeaders('anon-key-123');
  assert.strictEqual(anonHeaders.apikey, 'anon-key-123');
  assert.strictEqual(anonHeaders.Authorization, 'Bearer anon-key-123');
  assert.strictEqual(anonHeaders['Content-Type'], 'application/json');

  const userHeaders = buildRestHeaders('anon-key-123', 'user-jwt-999');
  assert.strictEqual(userHeaders.apikey, 'anon-key-123');
  assert.strictEqual(userHeaders.Authorization, 'Bearer user-jwt-999');
});

test('buildAuthEndpoint y buildRestQuery: generan rutas válidas sin doble barra', () => {
  const loginUrl = buildAuthEndpoint('https://demo.supabase.co/', 'signin');
  assert.strictEqual(loginUrl, 'https://demo.supabase.co/auth/v1/token?grant_type=password');

  const signupUrl = buildAuthEndpoint('https://demo.supabase.co', 'signup');
  assert.strictEqual(signupUrl, 'https://demo.supabase.co/auth/v1/signup');

  const restUrl = buildRestQuery('https://demo.supabase.co/', 'employees', {
    select: 'id,first_name,last_name',
    company_id: 'eq.comp-123',
    order: 'created_at.desc'
  });
  assert.ok(restUrl.startsWith('https://demo.supabase.co/rest/v1/employees?'));
  assert.ok(restUrl.includes('company_id=eq.comp-123'));
  assert.ok(restUrl.includes('order=created_at.desc'));
});

test('mapEmployeeToRow y mapRowToEmployee: mapeo bidireccional exacto con database/schema.sql', () => {
  const uiEmployee = {
    code: '1045',
    doc: '1020555999',
    name: 'Valeria Gómez',
    dept: 'Operaciones',
    modality: 'Remoto',
    shift: '08:00 - 17:00',
    hourlyRate: 21500
  };

  const row = mapEmployeeToRow(uiEmployee, 'uuid-company-1');
  assert.strictEqual(row.company_id, 'uuid-company-1');
  assert.strictEqual(row.document_id, '1020555999');
  assert.strictEqual(row.biometric_device_code, '1045');
  assert.strictEqual(row.first_name, 'Valeria');
  assert.strictEqual(row.last_name, 'Gómez');
  assert.strictEqual(row.is_remote, true);
  assert.strictEqual(row.hourly_rate, 21500);

  const restored = mapRowToEmployee({
    id: 'emp-uuid-1',
    ...row
  });
  assert.strictEqual(restored.id, 'emp-uuid-1');
  assert.strictEqual(restored.name, 'Valeria Gómez');
  assert.strictEqual(restored.modality, 'Remoto');
  assert.strictEqual(restored.doc, '1020555999');
});

test('formatLocalDateStr: formatea fecha local AAAA-MM-DD sin desfase UTC', () => {
  const lateNightLocal = new Date(2026, 11, 28, 23, 30, 0);
  const formatted = formatLocalDateStr(lateNightLocal);
  assert.strictEqual(formatted, '2026-12-28');
});
