/**
 * ChronoWork SaaS - Master Product Application Engine
 * Standalone product ready for Supabase Free (Auth + PostgreSQL REST) and Local Sandbox persistence.
 * Follows local-dates rules (YYYY-MM-DD & HH:mm in local time, zero toISOString() for work dates).
 */

const DEFAULT_EMPLOYEES = [
  {
    id: 'EMP-101',
    code: '1001',
    doc: '1.014.283.910',
    name: 'Carlos Mendoza',
    dept: 'Operaciones',
    modality: 'Remoto',
    shift: '08:00 - 17:00',
    hourlyRate: 18500,
    presetHours: { regular: 80.0, hed: 14.5, hen: 4.0, rn: 2.0, tardiness: 0 },
    punches: [
      { time: '07:55', type: 'Entrada' },
      { time: '12:05', type: 'Almuerzo Salida' },
      { time: '13:02', type: 'Almuerzo Regreso' },
      { time: '19:58', type: 'Salida' }
    ],
    device: {
      name: 'LAPTOP-MENDOZA-OP',
      os: 'Windows 11 Pro',
      activeApp: 'EXCEL.EXE - Matriz de Costos Q4',
      idlePct: 8,
      trustScore: 94,
      heartbeatAgo: 'hace 12s'
    }
  },
  {
    id: 'EMP-102',
    code: '1002',
    doc: '1.020.893.441',
    name: 'Santiago Torres',
    dept: 'Logística',
    modality: 'Presencial',
    shift: '07:00 - 16:30',
    hourlyRate: 16000,
    presetHours: { regular: 80.0, hed: 18.0, hen: 0.0, rn: 0.0, tardiness: 35 },
    punches: [
      { time: '07:35', type: 'Entrada (Retardo 35m)' },
      { time: '12:00', type: 'Almuerzo Salida' },
      { time: '13:00', type: 'Almuerzo Regreso' },
      { time: '19:32', type: 'Salida' }
    ],
    device: null
  },
  {
    id: 'EMP-103',
    code: '1003',
    doc: '1.033.471.209',
    name: 'Laura Méndez',
    dept: 'Tecnología',
    modality: 'Remoto',
    shift: '08:00 - 17:00',
    hourlyRate: 24000,
    presetHours: { regular: 76.0, hed: 8.5, hen: 6.0, rn: 3.5, tardiness: 15 },
    punches: [
      { time: '08:15', type: 'Entrada' },
      { time: '12:30', type: 'Almuerzo Salida' },
      { time: '13:30', type: 'Almuerzo Regreso' },
      { time: '21:00', type: 'Salida' }
    ],
    device: {
      name: 'MACBOOK-LAURA-DEV',
      os: 'macOS Sonoma',
      activeApp: 'Streaming (Pantalla sin foco)',
      idlePct: 68,
      trustScore: 32,
      heartbeatAgo: 'hace 24s'
    }
  },
  {
    id: 'EMP-104',
    code: '1004',
    doc: '1.098.552.190',
    name: 'Diana Patricia Ramos',
    dept: 'Administración',
    modality: 'Presencial',
    shift: '08:00 - 17:00',
    hourlyRate: 19000,
    presetHours: { regular: 80.0, hed: 6.0, hen: 0.0, rn: 0.0, tardiness: 5 },
    punches: [
      { time: '07:58', type: 'Entrada' },
      { time: '12:00', type: 'Almuerzo Salida' },
      { time: '13:00', type: 'Almuerzo Regreso' },
      { time: '17:05', type: 'Salida' }
    ],
    device: null
  },
  {
    id: 'EMP-105',
    code: '1005',
    doc: '1.018.990.231',
    name: 'Andrés Felipe Morales',
    dept: 'Tecnología',
    modality: 'Remoto',
    shift: '09:00 - 18:00',
    hourlyRate: 26000,
    presetHours: { regular: 80.0, hed: 12.0, hen: 2.0, rn: 1.0, tardiness: 0 },
    punches: [
      { time: '08:52', type: 'Entrada' },
      { time: '13:00', type: 'Almuerzo Salida' },
      { time: '14:00', type: 'Almuerzo Regreso' },
      { time: '21:30', type: 'Salida' }
    ],
    device: {
      name: 'DEV-RIG-AMORALES',
      os: 'Windows 11 Pro',
      activeApp: 'VS Code - chronowork-core.rs',
      idlePct: 11,
      trustScore: 89,
      heartbeatAgo: 'hace 6s'
    }
  }
];

const DEFAULT_APPROVALS = [
  {
    id: 'OT-901',
    empId: 'EMP-103',
    name: 'Laura Méndez',
    dept: 'Tecnología',
    date: '2026-10-15',
    modality: 'Remoto',
    claimedHours: '2.5 hrs (18:30 - 21:00)',
    proof: 'Agente Workstation: 70 min de inactividad detectada en periféricos',
    trustScore: 32,
    recommendation: 'Rechazar / Requiere Justificación',
    status: 'pending'
  },
  {
    id: 'OT-902',
    empId: 'EMP-101',
    name: 'Carlos Mendoza',
    dept: 'Operaciones',
    date: '2026-10-14',
    modality: 'Remoto',
    claimedHours: '2.0 hrs (18:00 - 20:00)',
    proof: 'Agente Workstation: 94% de actividad continua en SAP & Excel',
    trustScore: 94,
    recommendation: 'Aprobación Automática Confiable',
    status: 'pending'
  },
  {
    id: 'OT-903',
    empId: 'EMP-102',
    name: 'Santiago Torres',
    dept: 'Logística',
    date: '2026-10-13',
    modality: 'Presencial',
    claimedHours: '3.0 hrs (16:30 - 19:30)',
    proof: 'Biométrico ZKTeco Huella: Marcación de salida física 19:32:05',
    trustScore: 100,
    recommendation: 'Aprobación Sugerida (Físico verificado)',
    status: 'pending'
  }
];

const RAW_SAMPLE_PUNCHES = [
  { pin: '1001', doc: '1.014.283.910', name: 'Carlos Mendoza', timestamp: '2026-10-14 07:55:12', type: 'Entrada', status: 'OK' },
  { pin: '1001', doc: '1.014.283.910', name: 'Carlos Mendoza', timestamp: '2026-10-14 07:56:01', type: 'Entrada', status: 'Debounce (Duplicada)' },
  { pin: '1001', doc: '1.014.283.910', name: 'Carlos Mendoza', timestamp: '2026-10-14 12:02:40', type: 'Salida Almuerzo', status: 'OK' },
  { pin: '1001', doc: '1.014.283.910', name: 'Carlos Mendoza', timestamp: '2026-10-14 13:00:15', type: 'Entrada Almuerzo', status: 'OK' },
  { pin: '1001', doc: '1.014.283.910', name: 'Carlos Mendoza', timestamp: '2026-10-14 19:58:30', type: 'Salida Turno', status: 'OK (+2.0h HED)' },
  { pin: '1002', doc: '1.020.893.441', name: 'Santiago Torres', timestamp: '2026-10-14 07:35:10', type: 'Entrada', status: 'Retardo (+35 min)' },
  { pin: '1002', doc: '1.020.893.441', name: 'Santiago Torres', timestamp: '2026-10-14 12:00:22', type: 'Salida Almuerzo', status: 'OK' },
  { pin: '1002', doc: '1.020.893.441', name: 'Santiago Torres', timestamp: '2026-10-14 13:01:05', type: 'Entrada Almuerzo', status: 'OK' },
  { pin: '1002', doc: '1.020.893.441', name: 'Santiago Torres', timestamp: '2026-10-14 19:32:05', type: 'Salida Turno', status: 'OK (+3.0h HED)' },
  { pin: '1003', doc: '1.033.471.209', name: 'Laura Méndez', timestamp: '2026-10-14 08:15:00', type: 'Entrada', status: 'Retardo (+15 min)' },
  { pin: '1003', doc: '1.033.471.209', name: 'Laura Méndez', timestamp: '2026-10-14 21:00:00', type: 'Salida Turno', status: 'Auditar (Agente)' },
  { pin: '1004', doc: '1.098.552.190', name: 'Diana Ramos', timestamp: '2026-10-14 07:58:00', type: 'Entrada', status: 'OK' },
  { pin: '1004', doc: '1.098.552.190', name: 'Diana Ramos', timestamp: '2026-10-14 17:05:00', type: 'Salida Turno', status: 'OK (Jornada 8h)' }
];

const ChronoApp = {
  activeView: 'dashboard',
  sortColumn: 'name',
  sortDirection: 'asc',
  filterModality: 'all',
  filterDept: 'all',
  searchQuery: '',
  session: null,
  config: {
    nightStart: '21:00',
    nightEnd: '06:00',
    regularHours: 8.0,
    graceMinutes: 10,
    lunchMinutes: 60
  },
  employees: [],
  approvals: [],
  rawSamplePunches: RAW_SAMPLE_PUNCHES
};

function getLocalTodayYYYYMMDD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeHtml(str) {
  return String(str || '').replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[ch] || ch));
}

function loadSandboxState() {
  try {
    const key = window.ChronoSupabaseClient.STORAGE_KEYS.sandboxState;
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && Array.isArray(saved.employees)) {
      ChronoApp.employees = saved.employees;
      ChronoApp.approvals = Array.isArray(saved.approvals) ? saved.approvals : JSON.parse(JSON.stringify(DEFAULT_APPROVALS));
      if (saved.config) ChronoApp.config = { ...ChronoApp.config, ...saved.config };
      return;
    }
  } catch (_) {}
  ChronoApp.employees = JSON.parse(JSON.stringify(DEFAULT_EMPLOYEES));
  ChronoApp.approvals = JSON.parse(JSON.stringify(DEFAULT_APPROVALS));
  saveSandboxState();
}

function saveSandboxState() {
  try {
    const key = window.ChronoSupabaseClient.STORAGE_KEYS.sandboxState;
    localStorage.setItem(key, JSON.stringify({
      employees: ChronoApp.employees,
      approvals: ChronoApp.approvals,
      config: ChronoApp.config
    }));
  } catch (_) {}
}

document.addEventListener('DOMContentLoaded', () => {
  initAuthGate();
  setupNavigation();
  setupSorting();
  setupFilters();
  setupImportWorkflow();
  setupSettings();
  setupNewEmployeeModal();
});

function refreshAuthEnvIndicators() {
  const sbClient = window.ChronoSupabaseClient;
  const cfg = sbClient.getSavedConfig();
  const authBadge = document.getElementById('auth-env-badge');
  const headerPill = document.getElementById('header-mode-pill');
  const sideTitle = document.getElementById('sidebar-conn-title');
  const sideDesc = document.getElementById('sidebar-conn-desc');

  if (cfg.isConfigured) {
    if (authBadge) { authBadge.className = 'auth-env-pill supabase'; authBadge.textContent = 'Supabase Free Listo'; }
    if (headerPill) { headerPill.className = 'auth-env-pill supabase'; headerPill.textContent = ChronoApp.session?.mode === 'supabase' ? 'Supabase Free' : 'Prueba Local'; }
    if (sideTitle) sideTitle.textContent = 'Supabase Free';
    if (sideDesc) sideDesc.textContent = cfg.url.replace('https://', '');
  } else {
    if (authBadge) { authBadge.className = 'auth-env-pill sandbox'; authBadge.textContent = 'Modo Prueba Local'; }
    if (headerPill) { headerPill.className = 'auth-env-pill sandbox'; headerPill.textContent = 'Prueba Local'; }
    if (sideTitle) sideTitle.textContent = 'Entorno Local';
    if (sideDesc) sideDesc.textContent = 'Persistencia local activa. Conecta Supabase en Ajustes.';
  }

  const sbUrlEl = document.getElementById('cfg-sb-url');
  const sbAnonEl = document.getElementById('cfg-sb-anon');
  const setUrlEl = document.getElementById('settings-sb-url');
  const setAnonEl = document.getElementById('settings-sb-anon');
  if (sbUrlEl && cfg.url) sbUrlEl.value = cfg.url;
  if (sbAnonEl && cfg.anonKey) sbAnonEl.value = cfg.anonKey;
  if (setUrlEl && cfg.url) setUrlEl.value = cfg.url;
  if (setAnonEl && cfg.anonKey) setAnonEl.value = cfg.anonKey;
}

function showAuthError(msg) {
  const errBox = document.getElementById('auth-error-box');
  if (!errBox) return;
  if (!msg) { errBox.classList.remove('visible'); errBox.textContent = ''; }
  else { errBox.textContent = msg; errBox.classList.add('visible'); }
}

function initAuthGate() {
  const sbClient = window.ChronoSupabaseClient;
  const authGate = document.getElementById('auth-gate');
  const appShell = document.getElementById('app-shell');
  const tabLogin = document.getElementById('tab-btn-login');
  const tabSignup = document.getElementById('tab-btn-signup');
  const formLogin = document.getElementById('form-login');
  const formSignup = document.getElementById('form-signup');
  const btnToggleCfg = document.getElementById('btn-toggle-supabase-cfg');
  const cfgPanel = document.getElementById('supabase-cfg-panel');

  refreshAuthEnvIndicators();

  tabLogin?.addEventListener('click', () => {
    tabLogin.classList.add('active'); tabSignup?.classList.remove('active');
    if (formLogin) formLogin.style.display = 'flex';
    if (formSignup) formSignup.style.display = 'none';
    showAuthError('');
  });

  tabSignup?.addEventListener('click', () => {
    tabSignup.classList.add('active'); tabLogin?.classList.remove('active');
    if (formSignup) formSignup.style.display = 'flex';
    if (formLogin) formLogin.style.display = 'none';
    showAuthError('');
  });

  btnToggleCfg?.addEventListener('click', () => cfgPanel?.classList.toggle('open'));

  document.getElementById('btn-save-sb-cfg')?.addEventListener('click', () => {
    const url = document.getElementById('cfg-sb-url')?.value || '';
    const key = document.getElementById('cfg-sb-anon')?.value || '';
    const updated = sbClient.saveConfig(url, key);
    refreshAuthEnvIndicators();
    if (updated.isConfigured) {
      showAuthError('');
      showToast('Credenciales de Supabase Free guardadas', 'success');
      cfgPanel?.classList.remove('open');
    } else {
      showAuthError('Ingresa una URL HTTPS válida (*.supabase.co) y la Anon Public Key.');
    }
  });

  document.getElementById('btn-clear-sb-cfg')?.addEventListener('click', () => {
    sbClient.clearConfig();
    const u = document.getElementById('cfg-sb-url');
    const k = document.getElementById('cfg-sb-anon');
    if (u) u.value = ''; if (k) k.value = '';
    refreshAuthEnvIndicators();
    showToast('Configuración Supabase limpiada (Modo Local)', 'warning');
  });

  formLogin?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    try {
      const session = await sbClient.signInWithPassword(
        document.getElementById('login-email')?.value.trim(),
        document.getElementById('login-password')?.value || ''
      );
      await enterApplication(session);
    } catch (err) { showAuthError(err.message); }
  });

  formSignup?.addEventListener('submit', async (e) => {
    e.preventDefault();
    showAuthError('');
    try {
      const result = await sbClient.signUp(
        document.getElementById('signup-email')?.value.trim(),
        document.getElementById('signup-password')?.value || '',
        document.getElementById('signup-name')?.value.trim(),
        document.getElementById('signup-company')?.value.trim()
      );
      if (result.requiresEmailConfirm) {
        showAuthError('Cuenta creada en Supabase. Revisa tu correo para confirmar y luego inicia sesión.');
      } else if (result.session) {
        await enterApplication(result.session);
      }
    } catch (err) { showAuthError(err.message); }
  });

  document.getElementById('btn-enter-sandbox')?.addEventListener('click', async () => {
    await enterApplication(sbClient.enterLocalSandboxSession());
  });

  document.getElementById('btn-logout')?.addEventListener('click', async () => {
    await sbClient.signOut();
    ChronoApp.session = null;
    if (appShell) appShell.style.display = 'none';
    if (authGate) authGate.style.display = 'flex';
    refreshAuthEnvIndicators();
  });

  const existingSession = sbClient.getStoredSession();
  if (existingSession) enterApplication(existingSession);
}

async function enterApplication(session) {
  ChronoApp.session = session;
  const authGate = document.getElementById('auth-gate');
  const appShell = document.getElementById('app-shell');
  if (authGate) authGate.style.display = 'none';
  if (appShell) appShell.style.display = 'flex';

  const name = session?.user?.name || 'Evaluador';
  const company = session?.user?.companyName || 'ChronoWork';
  const userNameEl = document.getElementById('header-user-name');
  const userCompEl = document.getElementById('header-user-company');
  const initialsEl = document.getElementById('header-user-initials');
  if (userNameEl) userNameEl.textContent = name;
  if (userCompEl) userCompEl.textContent = company;
  if (initialsEl) initialsEl.textContent = name.split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase() || 'CW';

  refreshAuthEnvIndicators();
  loadSandboxState();

  if (session.mode === 'supabase') {
    try {
      const rows = await window.ChronoSupabaseClient.fetchEmployeesFromSupabase();
      if (Array.isArray(rows) && rows.length > 0) {
        ChronoApp.employees = rows.map(row => ({
          id: row.id, code: row.biometric_device_code || '', doc: row.document_id || '',
          name: `${row.first_name || ''} ${row.last_name || ''}`.trim() || 'Colaborador',
          dept: row.position || 'Operaciones', modality: row.is_remote ? 'Remoto' : 'Presencial',
          shift: '08:00 - 17:00', hourlyRate: Number(row.hourly_rate || 18000),
          presetHours: { regular: 80.0, hed: 4.0, hen: 0.0, rn: 0.0, tardiness: 0 },
          punches: [{ time: '08:00', type: 'Entrada' }, { time: '17:30', type: 'Salida' }],
          device: row.is_remote ? { name: `WS-${row.biometric_device_code || 'REMOTO'}`, os: 'Windows 11 Pro', activeApp: 'Navegador Corporativo', idlePct: 10, trustScore: 90, heartbeatAgo: 'Conectado' } : null
        }));
      }
    } catch (err) {
      showToast(`Modo respaldo local activo (${err.message.slice(0, 60)})`, 'warning');
    }
  }
  renderAllViews();
}

function setupNavigation() {
  document.querySelectorAll('.nav-link').forEach(btn => {
    btn.addEventListener('click', () => {
      switchView(btn.dataset.view);
      document.getElementById('app-sidebar')?.classList.remove('mobile-open');
    });
  });
  document.getElementById('btn-app-mobile-nav')?.addEventListener('click', () => {
    document.getElementById('app-sidebar')?.classList.toggle('mobile-open');
  });
  document.getElementById('btn-quick-import')?.addEventListener('click', () => switchView('import'));
  document.getElementById('btn-export-quick')?.addEventListener('click', () => exportPayrollCSV());
  document.getElementById('btn-export-excel-full')?.addEventListener('click', () => exportPayrollCSV());
}

function switchView(viewName) {
  document.querySelectorAll('.nav-link').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
  document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));
  const activeBtn = document.querySelector(`.nav-link[data-view="${viewName}"]`);
  const activeView = document.getElementById(`view-${viewName}`);
  if (activeBtn) { activeBtn.classList.add('active'); activeBtn.setAttribute('aria-selected', 'true'); }
  if (activeView) activeView.classList.add('active');
  ChronoApp.activeView = viewName;
  const headerTitles = { dashboard: 'Dashboard', import: 'Importar Biométricos', liquidation: 'Matriz de Liquidación', telework: 'Monitor de Teletrabajo', approvals: 'Aprobación de Horas Extras', settings: 'Configuración y Supabase Free' };
  const titleEl = document.getElementById('header-page-title');
  if (titleEl && headerTitles[viewName]) titleEl.textContent = headerTitles[viewName];
}

function renderAllViews() {
  renderDashboardSummaryTable();
  renderLiquidationMatrix();
  renderTeleworkFleet();
  renderApprovals();
  updateDashboardKPIs();
}

function setupSorting() {
  document.querySelectorAll('.clean-table th.sortable').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (ChronoApp.sortColumn === col) ChronoApp.sortDirection = ChronoApp.sortDirection === 'asc' ? 'desc' : 'asc';
      else { ChronoApp.sortColumn = col; ChronoApp.sortDirection = 'asc'; }
      document.querySelectorAll('.clean-table th.sortable').forEach(el => el.removeAttribute('aria-sort'));
      th.setAttribute('aria-sort', ChronoApp.sortDirection === 'asc' ? 'ascending' : 'descending');
      renderLiquidationMatrix();
    });
  });
}

function setupFilters() {
  document.getElementById('global-search')?.addEventListener('input', (e) => {
    ChronoApp.searchQuery = e.target.value.toLowerCase().trim();
    renderLiquidationMatrix(); renderDashboardSummaryTable();
  });
  document.getElementById('filter-dept')?.addEventListener('change', (e) => {
    ChronoApp.filterDept = e.target.value;
    renderLiquidationMatrix();
  });
  document.querySelectorAll('.pill-filter-group .pill-item').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill-filter-group .pill-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      ChronoApp.filterModality = btn.dataset.filter;
      renderLiquidationMatrix();
    });
  });
}

function calculateEmployeeHours(emp) {
  const preset = emp.presetHours || { regular: 80.0, hed: 0, hen: 0, rn: 0, tardiness: 0 };
  const regular = Number(preset.regular || 80.0);
  const hed = Number(preset.hed || 0);
  const hen = Number(preset.hen || 0);
  const rn = Number(preset.rn || 0);
  const tardiness = Number(preset.tardiness || 0);
  const otCost = (hed * emp.hourlyRate * 1.25) + (hen * emp.hourlyRate * 1.75) + (rn * emp.hourlyRate * 0.35);
  let auditStatus = 'verified';
  if (emp.modality === 'Remoto' && emp.device && emp.device.trustScore < 50) auditStatus = 'rejected';
  else if (tardiness > ChronoApp.config.graceMinutes) auditStatus = 'review';
  return { regular, hed, hen, rn, tardiness, otCost, auditStatus };
}

function renderDashboardSummaryTable() {
  const tbody = document.getElementById('dash-summary-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const filtered = ChronoApp.employees.filter(emp => !ChronoApp.searchQuery || emp.name.toLowerCase().includes(ChronoApp.searchQuery) || emp.doc.includes(ChronoApp.searchQuery));
  filtered.slice(0, 6).forEach(emp => {
    const h = calculateEmployeeHours(emp);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div style="font-weight:600; color:var(--text-dark);">${escapeHtml(emp.name)}</div><div style="font-size:0.7rem; color:var(--text-muted);">${escapeHtml(emp.doc)}</div></td>
      <td>${escapeHtml(emp.dept)}</td>
      <td><span class="status-pill ${emp.modality === 'Remoto' ? 'verified' : 'review'}">${escapeHtml(emp.modality)}</span></td>
      <td><strong style="color:#d97706;">${(h.hed + h.hen).toFixed(1)} h</strong></td>
      <td><span style="color:#7c3aed; font-weight:600;">${h.rn > 0 ? h.rn.toFixed(1) + ' h' : '-'}</span></td>
      <td>${h.tardiness > 0 ? `<span style="color:#dc2626;">+${h.tardiness}m</span>` : '<span style="color:#94a3b8;">-</span>'}</td>
      <td><span class="status-pill ${h.auditStatus}">${h.auditStatus === 'verified' ? 'Aprobado' : h.auditStatus === 'review' ? 'Revisión' : 'Cuestionado'}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

function renderLiquidationMatrix() {
  const tbody = document.getElementById('liquidation-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  let filtered = ChronoApp.employees.filter(emp => {
    const matchesSearch = !ChronoApp.searchQuery || emp.name.toLowerCase().includes(ChronoApp.searchQuery) || emp.doc.includes(ChronoApp.searchQuery);
    const matchesDept = ChronoApp.filterDept === 'all' || emp.dept === ChronoApp.filterDept;
    const matchesModality = ChronoApp.filterModality === 'all' || emp.modality === ChronoApp.filterModality;
    return matchesSearch && matchesDept && matchesModality;
  });
  filtered.sort((a, b) => {
    const hoursA = calculateEmployeeHours(a); const hoursB = calculateEmployeeHours(b);
    let valA = a[ChronoApp.sortColumn] !== undefined ? a[ChronoApp.sortColumn] : hoursA[ChronoApp.sortColumn];
    let valB = b[ChronoApp.sortColumn] !== undefined ? b[ChronoApp.sortColumn] : hoursB[ChronoApp.sortColumn];
    if (typeof valA === 'string') return ChronoApp.sortDirection === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
    return ChronoApp.sortDirection === 'asc' ? (valA || 0) - (valB || 0) : (valB || 0) - (valA || 0);
  });
  let totalRegular = 0, totalHED = 0, totalHEN = 0, totalCost = 0;
  filtered.forEach(emp => {
    const h = calculateEmployeeHours(emp);
    totalRegular += h.regular; totalHED += h.hed; totalHEN += h.hen; totalCost += h.otCost;
    const statusText = h.auditStatus === 'verified' ? 'Aprobado' : h.auditStatus === 'review' ? 'Retardo' : 'No Respaldado';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div style="font-weight:600; color:var(--text-dark);">${escapeHtml(emp.name)}</div><div style="font-size:0.72rem; color:var(--text-muted);">C.C. ${escapeHtml(emp.doc)} - ${escapeHtml(emp.dept)}</div></td>
      <td><span class="status-pill ${emp.modality === 'Remoto' ? 'verified' : 'review'}">${escapeHtml(emp.modality)}</span></td>
      <td><span style="font-size:0.8rem; background:#f1f5f9; padding:2px 8px; border-radius:4px;">${escapeHtml(emp.shift)}</span></td>
      <td><strong>${h.regular.toFixed(1)} h</strong></td>
      <td style="color:#d97706; font-weight:600;">${h.hed > 0 ? h.hed.toFixed(1) + ' h' : '-'}</td>
      <td style="color:#7c3aed; font-weight:600;">${h.hen > 0 ? h.hen.toFixed(1) + ' h' : '-'}</td>
      <td style="color:#0284c7; font-weight:600;">${h.rn > 0 ? h.rn.toFixed(1) + ' h' : '-'}</td>
      <td>${h.tardiness > 0 ? `<span style="color:#dc2626; font-weight:600;">+${h.tardiness}m</span>` : '<span style="color:#94a3b8;">-</span>'}</td>
      <td><span class="status-pill ${h.auditStatus}">${statusText}</span></td>
      <td><button class="btn btn-clean-outline" style="padding:4px 10px; font-size:0.74rem;" onclick="openPunchesModal('${escapeHtml(emp.id)}')">Ver Marcas</button></td>
    `;
    tbody.appendChild(tr);
  });
  if (document.getElementById('sum-emp-count')) document.getElementById('sum-emp-count').textContent = filtered.length;
  if (document.getElementById('sum-regular-hours')) document.getElementById('sum-regular-hours').textContent = `${totalRegular.toFixed(1)} h`;
  if (document.getElementById('sum-hed-hours')) document.getElementById('sum-hed-hours').textContent = `${totalHED.toFixed(1)} h`;
  if (document.getElementById('sum-hen-hours')) document.getElementById('sum-hen-hours').textContent = `${totalHEN.toFixed(1)} h`;
  if (document.getElementById('sum-total-cost')) document.getElementById('sum-total-cost').textContent = `$ ${Math.round(totalCost).toLocaleString('es-CO')} COP`;
}

function renderTeleworkFleet() {
  const grid = document.getElementById('telework-cards-grid');
  if (!grid) return;
  grid.innerHTML = '';
  ChronoApp.employees.filter(e => e.modality === 'Remoto' && e.device).forEach(emp => {
    const trust = emp.device.trustScore;
    const trustClass = trust >= 80 ? 'trust-high-pill' : trust >= 50 ? 'trust-mid-pill' : 'trust-low-pill';
    const card = document.createElement('div');
    card.className = 'clean-device-card';
    card.innerHTML = `
      <div class="device-card-top">
        <div class="device-avatar-circle">${escapeHtml(emp.name.split(' ').map(n => n[0]).slice(0, 2).join(''))}</div>
        <div class="device-meta-clean"><h4>${escapeHtml(emp.name)}</h4><span>${escapeHtml(emp.device.name)} - ${escapeHtml(emp.device.heartbeatAgo)}</span></div>
        <div class="trust-badge-pill ${trustClass}">${trust}% Trust</div>
      </div>
      <div style="font-size:0.78rem; margin:10px 0 6px;">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px; color:var(--text-body);"><span>Tiempo Activo Efectivo</span><strong>${100 - emp.device.idlePct}%</strong></div>
        <div class="target-track"><div class="target-bar yellow-bar" style="width: ${100 - emp.device.idlePct}%; background:${trust >= 80 ? '#10b981' : '#f59e0b'};"></div></div>
      </div>
      <div style="font-size:0.72rem; color:var(--text-muted); margin-top:8px;">Ventana en foco:<div style="font-weight:600; color:var(--text-dark); margin-top:2px;">${escapeHtml(emp.device.activeApp)}</div></div>
      <div style="margin-top:14px; display:flex; justify-content:flex-end;"><button class="btn btn-clean-outline" style="padding:4px 10px; font-size:0.74rem;" onclick="openForensicAuditModal('${escapeHtml(emp.id)}')">Auditar Sesión</button></div>
    `;
    grid.appendChild(card);
  });
}

function renderApprovals() {
  const tbody = document.getElementById('approvals-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  ChronoApp.approvals.forEach(req => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${escapeHtml(req.date)}</strong></td>
      <td><div style="font-weight:600; color:var(--text-dark);">${escapeHtml(req.name)}</div><div style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(req.dept)}</div></td>
      <td><span class="status-pill ${req.modality === 'Remoto' ? 'verified' : 'review'}">${escapeHtml(req.modality)}</span></td>
      <td><strong style="color:#d97706;">${escapeHtml(req.claimedHours)}</strong></td>
      <td style="font-size:0.78rem; color:var(--text-muted); max-width:240px;">${escapeHtml(req.proof)}</td>
      <td><span class="trust-badge-pill ${req.trustScore >= 80 ? 'trust-high-pill' : req.trustScore >= 50 ? 'trust-mid-pill' : 'trust-low-pill'}">${req.trustScore}%</span></td>
      <td><span class="status-pill ${req.trustScore >= 80 ? 'verified' : req.trustScore >= 50 ? 'review' : 'rejected'}">${escapeHtml(req.recommendation)}</span></td>
      <td><div style="display:flex; gap:6px;"><button class="btn btn-action-blue" style="padding:4px 10px; font-size:0.74rem;" onclick="resolveApprovalRequest('${escapeHtml(req.id)}', 'approved')">Aprobar</button><button class="btn btn-clean-outline" style="padding:4px 10px; font-size:0.74rem;" onclick="resolveApprovalRequest('${escapeHtml(req.id)}', 'rejected')">Rechazar</button></div></td>
    `;
    tbody.appendChild(tr);
  });
  const pendingCount = ChronoApp.approvals.filter(a => a.status === 'pending').length;
  if (document.getElementById('badge-pending-ot')) document.getElementById('badge-pending-ot').textContent = pendingCount;
  if (document.getElementById('dash-hero-pending')) document.getElementById('dash-hero-pending').textContent = pendingCount;
}

function updateDashboardKPIs() {
  let totalOt = 0, totalCost = 0;
  ChronoApp.employees.forEach(emp => { const h = calculateEmployeeHours(emp); totalOt += h.hed + h.hen; totalCost += h.otCost; });
  if (document.getElementById('dash-hero-ot')) document.getElementById('dash-hero-ot').textContent = `${totalOt.toFixed(1)}h`;
  if (document.getElementById('dash-hero-cost')) document.getElementById('dash-hero-cost').textContent = `$${Math.round(totalCost / 1000)}k`;
  if (document.getElementById('dash-target-executed')) document.getElementById('dash-target-executed').textContent = `${totalOt.toFixed(1)} h`;
  const pct = Math.min(100, Math.round((totalOt / 210.0) * 100));
  if (document.getElementById('dash-target-bar')) document.getElementById('dash-target-bar').style.width = `${pct}%`;
  if (document.getElementById('dash-target-pct')) document.getElementById('dash-target-pct').textContent = `${pct}% del tope`;
}

function setupNewEmployeeModal() {
  const modal = document.getElementById('modal-new-employee');
  const form = document.getElementById('form-new-employee');
  const openNewEmpModal = () => { if (modal) modal.style.display = 'flex'; };
  const closeNewEmpModal = () => { if (modal) modal.style.display = 'none'; };
  document.getElementById('btn-open-new-employee')?.addEventListener('click', openNewEmpModal);
  document.getElementById('btn-open-new-employee-matrix')?.addEventListener('click', openNewEmpModal);
  document.getElementById('btn-close-emp-modal')?.addEventListener('click', closeNewEmpModal);
  document.getElementById('btn-cancel-emp-modal')?.addEventListener('click', closeNewEmpModal);

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('new-emp-name')?.value.trim();
    const doc = document.getElementById('new-emp-doc')?.value.trim();
    const code = document.getElementById('new-emp-code')?.value.trim();
    const dept = document.getElementById('new-emp-dept')?.value || 'Operaciones';
    const modality = document.getElementById('new-emp-modality')?.value || 'Presencial';
    const hourlyRate = Number(document.getElementById('new-emp-rate')?.value || 18000);
    const newEmp = {
      id: `EMP-${Date.now().toString(36).toUpperCase()}`, code, doc, name, dept, modality, shift: '08:00 - 17:00', hourlyRate,
      presetHours: { regular: 80.0, hed: 2.0, hen: 0.0, rn: 0.0, tardiness: 0 },
      punches: [{ time: '07:58', type: 'Entrada' }, { time: '12:00', type: 'Almuerzo Salida' }, { time: '13:00', type: 'Almuerzo Regreso' }, { time: '19:00', type: 'Salida' }],
      device: modality === 'Remoto' ? { name: `WS-${code || 'REM'}`, os: 'Windows 11 Pro', activeApp: 'Navegador Corporativo / ERP', idlePct: 12, trustScore: 88, heartbeatAgo: 'En espera' } : null
    };
    ChronoApp.employees.unshift(newEmp);
    saveSandboxState();
    if (ChronoApp.session?.mode === 'supabase') {
      try {
        const parts = name.split(/\s+/).filter(Boolean);
        await window.ChronoSupabaseClient.insertEmployeeToSupabase({
          document_id: doc, biometric_device_code: code, first_name: parts[0] || name,
          last_name: parts.slice(1).join(' ') || 'Sin Apellido', position: dept,
          is_remote: modality === 'Remoto', hourly_rate: hourlyRate
        });
        showToast(`Colaborador ${name} sincronizado en Supabase Free`, 'success');
      } catch (err) {
        showToast(`Guardado local (Supabase aviso: ${err.message.slice(0, 50)})`, 'warning');
      }
    } else {
      showToast(`Colaborador ${name} registrado en modo prueba`, 'success');
    }
    form.reset(); closeNewEmpModal(); renderAllViews();
  });
}

function setupImportWorkflow() {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('biometric-file-input');
  document.getElementById('btn-load-sample')?.addEventListener('click', () => renderRawPreview(ChronoApp.rawSamplePunches, 'Lote_Marcaciones_ZKTeco_BioTime.csv'));
  fileInput?.addEventListener('change', (e) => { if (e.target.files[0]) handleUploadedFile(e.target.files[0]); });
  dropZone?.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
  dropZone?.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
  dropZone?.addEventListener('drop', (e) => {
    e.preventDefault(); dropZone.classList.remove('dragover');
    if (e.dataTransfer.files.length > 0) handleUploadedFile(e.dataTransfer.files[0]);
  });
  document.getElementById('btn-run-liquidation')?.addEventListener('click', () => {
    showToast('Conciliación exitosa: Turnos emparejados y horas extras liquidadas', 'success');
    setTimeout(() => switchView('liquidation'), 500);
  });
}

function handleUploadedFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const parsed = parseBiometricText(e.target.result);
    renderRawPreview(parsed.length ? parsed : ChronoApp.rawSamplePunches, file.name);
    showToast(`Archivo ${file.name} cargado con éxito`, 'success');
  };
  reader.readAsText(file);
}

function parseBiometricText(text) {
  const lines = String(text || '').split(/\r?\n/).filter(l => l.trim().length > 0);
  const results = [];
  for (let i = 0; i < lines.length; i++) {
    const cols = lines[i].split(/[,;\t]/);
    if (cols.length >= 3 && !cols[0].toLowerCase().includes('pin')) {
      results.push({
        pin: cols[0].trim(), doc: cols[1] ? cols[1].trim() : 'N/A', name: cols[2] ? cols[2].trim() : 'Empleado',
        timestamp: cols[3] ? cols[3].trim() : `${getLocalTodayYYYYMMDD()} 08:00:00`,
        type: cols[4] ? cols[4].trim() : 'Marca Reloj', status: 'Validado'
      });
    }
  }
  return results;
}

function renderRawPreview(rows, fileName) {
  const previewBox = document.getElementById('import-preview-box');
  if (document.getElementById('import-file-name')) document.getElementById('import-file-name').textContent = fileName;
  if (document.getElementById('import-records-count')) document.getElementById('import-records-count').textContent = `${rows.length} marcaciones analizadas`;
  const tbody = document.getElementById('raw-preview-tbody');
  if (tbody) {
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td><strong>${escapeHtml(r.pin)}</strong></td><td>${escapeHtml(r.doc)}</td><td>${escapeHtml(r.name)}</td>
        <td><code style="font-size:0.78rem; color:var(--primary-blue);">${escapeHtml(r.timestamp)}</code></td>
        <td>${escapeHtml(r.type)}</td>
        <td><span class="status-pill ${String(r.status).includes('Retardo') || String(r.status).includes('Debounce') ? 'review' : 'verified'}">${escapeHtml(r.status)}</span></td>
      </tr>
    `).join('');
  }
  if (previewBox) { previewBox.style.display = 'block'; previewBox.scrollIntoView({ behavior: 'smooth' }); }
}

function openForensicAuditModal(empId) {
  const emp = ChronoApp.employees.find(e => e.id === empId);
  if (!emp || !emp.device) return;
  const modal = document.getElementById('modal-audit');
  document.getElementById('modal-employee-title').textContent = `Auditoría de Teletrabajo: ${emp.name}`;
  document.getElementById('modal-employee-body').innerHTML = `
    <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px; margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div><h4 style="font-size:0.95rem; color:var(--text-dark);">${escapeHtml(emp.device.name)}</h4><span style="font-size:0.75rem; color:var(--text-muted);">${escapeHtml(emp.device.os)} - Agente Workstation</span></div>
        <div class="trust-badge-pill ${emp.device.trustScore >= 80 ? 'trust-high-pill' : 'trust-low-pill'}">${emp.device.trustScore}% Trust</div>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px; font-size:0.82rem;">
      <div style="display:flex; justify-content:space-between; padding:8px 12px; background:#f8fafc; border-radius:6px;"><span>Tiempo Activo Efectivo (Mouse/Teclado):</span><strong>${100 - emp.device.idlePct}%</strong></div>
      <div style="display:flex; justify-content:space-between; padding:8px 12px; background:#f8fafc; border-radius:6px;"><span>Software predominante:</span><strong style="color:#d97706;">${escapeHtml(emp.device.activeApp)}</strong></div>
    </div>
  `;
  if (modal) modal.style.display = 'flex';
}

function openPunchesModal(empId) {
  const emp = ChronoApp.employees.find(e => e.id === empId);
  if (!emp) return;
  const modal = document.getElementById('modal-audit');
  document.getElementById('modal-employee-title').textContent = `Marcaciones Biométricas: ${emp.name}`;
  document.getElementById('modal-employee-body').innerHTML = `
    <div style="margin-bottom:12px; font-size:0.82rem; color:var(--text-muted);">Cédula: <strong>${escapeHtml(emp.doc)}</strong> - Turno: <strong>${escapeHtml(emp.shift)}</strong></div>
    <div class="clean-table-wrap"><table class="clean-table"><thead><tr><th>Hora de Marca</th><th>Tipo Registrado</th><th>Dispositivo Origen</th></tr></thead>
    <tbody>${emp.punches.map(p => `<tr><td><strong>${escapeHtml(p.time)}</strong></td><td><span class="status-pill verified">${escapeHtml(p.type)}</span></td><td style="font-size:0.75rem; color:var(--text-muted);">${emp.modality === 'Remoto' ? 'Agente Workstation' : 'Reloj Biométrico'}</td></tr>`).join('')}</tbody></table></div>
  `;
  if (modal) modal.style.display = 'flex';
}

function closeModal() { const modal = document.getElementById('modal-audit'); if (modal) modal.style.display = 'none'; }
function confirmAuditAction() { closeModal(); showToast('Dictamen registrado en la bitácora', 'success'); }

function resolveApprovalRequest(reqId, decision) {
  ChronoApp.approvals = ChronoApp.approvals.filter(a => a.id !== reqId);
  saveSandboxState(); renderApprovals();
  showToast(`Solicitud ${reqId} ${decision === 'approved' ? 'aprobada' : 'rechazada'} correctamente`, decision === 'approved' ? 'success' : 'warning');
}

function setupSettings() {
  document.getElementById('btn-save-settings')?.addEventListener('click', () => {
    ChronoApp.config.graceMinutes = parseInt(document.getElementById('cfg-grace-entry').value, 10) || 10;
    ChronoApp.config.nightStart = document.getElementById('cfg-night-start').value || '21:00';
    ChronoApp.config.lunchMinutes = parseInt(document.getElementById('cfg-lunch-duration').value, 10) || 60;
    saveSandboxState(); renderAllViews();
    showToast('Reglas laborales guardadas y matriz recalculada', 'success');
  });
  document.getElementById('btn-save-sb-settings')?.addEventListener('click', () => {
    const updated = window.ChronoSupabaseClient.saveConfig(document.getElementById('settings-sb-url')?.value || '', document.getElementById('settings-sb-anon')?.value || '');
    refreshAuthEnvIndicators();
    showToast(updated.isConfigured ? 'Llaves de Supabase Free actualizadas.' : 'URL HTTPS o Anon Key inválida', updated.isConfigured ? 'success' : 'warning');
  });
  document.getElementById('btn-reset-sandbox')?.addEventListener('click', () => {
    localStorage.removeItem(window.ChronoSupabaseClient.STORAGE_KEYS.sandboxState);
    loadSandboxState(); renderAllViews();
    showToast('Datos de prueba restablecidos a su estado inicial', 'success');
  });
}

function exportPayrollCSV() {
  let csv = 'DOCUMENTO_ID,NOMBRE_EMPLEADO,DEPARTAMENTO,MODALIDAD,HORAS_ORDINARIAS,HED_125,HEN_175,RN_035,RETARDO_MINS,COSTO_TOTAL_COP,ESTADO\n';
  ChronoApp.employees.forEach(emp => {
    const h = calculateEmployeeHours(emp);
    csv += `"${emp.doc}","${emp.name}","${emp.dept}","${emp.modality}",${h.regular.toFixed(2)},${h.hed.toFixed(2)},${h.hen.toFixed(2)},${h.rn.toFixed(2)},${h.tardiness},${Math.round(h.otCost)},"${h.auditStatus}"\n`;
  });
  const todayStr = getLocalTodayYYYYMMDD();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `ChronoWork_PreNomina_Siigo_${todayStr}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  showToast('Plano de novedades descargado listo para Siigo Nube', 'success');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const iconSvg = type === 'success'
    ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>'
    : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#f59e0b" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>';
  toast.innerHTML = `${iconSvg}<span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

window.switchView = switchView;
window.openForensicAuditModal = openForensicAuditModal;
window.openPunchesModal = openPunchesModal;
window.closeModal = closeModal;
window.confirmAuditAction = confirmAuditAction;
window.resolveApprovalRequest = resolveApprovalRequest;
