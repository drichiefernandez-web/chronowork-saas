/**
 * ChronoWork SaaS - Pure Supabase Auth & PostgREST Adapter
 * Zero external dependencies, pure functions tested with node --test.
 * Aligns strictly with database/schema.sql and local date rules (America/Bogota).
 */

/**
 * Validates a Supabase Free/Pro client configuration.
 * @param {object} config - { url, anonKey }
 * @returns {{ isConfigured: boolean, mode: 'supabase'|'local_sandbox', normalizedUrl: string, reason?: string }}
 */
function validateSupabaseConfig(config = {}) {
  const rawUrl = typeof config.url === 'string' ? config.url.trim().replace(/\/+$/, '') : '';
  const anonKey = typeof config.anonKey === 'string' ? config.anonKey.trim() : '';

  if (!rawUrl || !anonKey) {
    return {
      isConfigured: false,
      mode: 'local_sandbox',
      normalizedUrl: '',
      reason: 'Falta SUPABASE_URL o SUPABASE_ANON_KEY. Operando en modo prueba local.'
    };
  }

  const isHttpsSupabase = /^https:\/\/[a-z0-9.-]+$/i.test(rawUrl);
  const isValidKey = anonKey.length >= 20;

  if (!isHttpsSupabase || !isValidKey) {
    return {
      isConfigured: false,
      mode: 'local_sandbox',
      normalizedUrl: '',
      reason: 'Formato de URL HTTPS o Anon Key inválido.'
    };
  }

  return {
    isConfigured: true,
    mode: 'supabase',
    normalizedUrl: rawUrl
  };
}

/**
 * Builds standard headers for Supabase Auth & PostgREST requests.
 * @param {string} anonKey
 * @param {string|null} accessToken
 * @param {object} extraHeaders
 */
function buildRestHeaders(anonKey, accessToken = null, extraHeaders = {}) {
  const bearer = accessToken || anonKey;
  return {
    apikey: anonKey,
    Authorization: `Bearer ${bearer}`,
    'Content-Type': 'application/json',
    ...extraHeaders
  };
}

/**
 * Builds Supabase GoTrue Auth endpoint URL.
 * @param {string} baseUrl
 * @param {'signin'|'signup'|'logout'|'user'|'refresh'} action
 */
function buildAuthEndpoint(baseUrl, action) {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  const routes = {
    signin: '/auth/v1/token?grant_type=password',
    refresh: '/auth/v1/token?grant_type=refresh_token',
    signup: '/auth/v1/signup',
    logout: '/auth/v1/logout',
    user: '/auth/v1/user'
  };
  return cleanBase + (routes[action] || '/auth/v1/user');
}

/**
 * Builds a clean PostgREST query URL.
 * @param {string} baseUrl
 * @param {string} table
 * @param {object} queryParams
 */
function buildRestQuery(baseUrl, table, queryParams = {}) {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  const cleanTable = String(table || '').replace(/^\/+/, '');
  const params = new URLSearchParams();

  Object.keys(queryParams).forEach((key) => {
    const val = queryParams[key];
    if (val !== undefined && val !== null && val !== '') {
      params.append(key, String(val));
    }
  });

  const qs = params.toString();
  return `${cleanBase}/rest/v1/${cleanTable}${qs ? '?' + qs : ''}`;
}

/**
 * Maps UI employee model to PostgreSQL `employees` table row (`database/schema.sql`).
 */
function mapEmployeeToRow(emp = {}, companyId) {
  const parts = String(emp.name || '').trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || 'Colaborador';
  const lastName = parts.slice(1).join(' ') || 'Sin Apellido';

  return {
    company_id: companyId,
    document_id: String(emp.doc || emp.document_id || '').trim(),
    biometric_device_code: String(emp.code || emp.biometric_device_code || '').trim(),
    first_name: firstName,
    last_name: lastName,
    position: String(emp.dept || emp.position || 'Operaciones').trim(),
    is_remote: emp.modality === 'Remoto' || Boolean(emp.is_remote),
    hourly_rate: Number(emp.hourlyRate ?? emp.hourly_rate ?? 0) || 0
  };
}

/**
 * Maps PostgreSQL `employees` row back to UI employee object.
 */
function mapRowToEmployee(row = {}, punches = [], device = null) {
  const fullName = [row.first_name, row.last_name].filter(Boolean).join(' ').trim();
  const isRemote = Boolean(row.is_remote);

  return {
    id: row.id || `EMP-${row.biometric_device_code || Math.floor(100 + Math.random() * 900)}`,
    code: row.biometric_device_code || '',
    doc: row.document_id || '',
    name: fullName || 'Colaborador',
    dept: row.position || 'Operaciones',
    modality: isRemote ? 'Remoto' : 'Presencial',
    shift: row.shift || '08:00 - 17:00',
    hourlyRate: Number(row.hourly_rate || 0),
    punches: Array.isArray(punches) && punches.length > 0 ? punches : [
      { time: '08:00', type: 'Entrada' },
      { time: '17:00', type: 'Salida' }
    ],
    device: device || (isRemote ? {
      name: `WS-${(row.biometric_device_code || 'REMOTE').toUpperCase()}`,
      os: 'Windows / macOS',
      activeApp: 'Navegador Corporativo / ERP',
      idlePct: 12,
      trustScore: 88,
      heartbeatAgo: 'En espera'
    } : null)
  };
}

/**
 * Formats a Date into local YYYY-MM-DD without UTC drift.
 * Strictly avoids toISOString().
 */
function formatLocalDateStr(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const exported = {
  validateSupabaseConfig,
  buildRestHeaders,
  buildAuthEndpoint,
  buildRestQuery,
  mapEmployeeToRow,
  mapRowToEmployee,
  formatLocalDateStr
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = exported;
}
if (typeof window !== 'undefined') {
  window.ChronoSupabaseAdapter = exported;
}
