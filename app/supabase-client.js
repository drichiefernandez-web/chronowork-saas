/**
 * ChronoWork Product - Lightweight Browser Client for Supabase Free & Local Sandbox
 * Zero external packages or bundlers required. Uses native fetch + localStorage.
 */
(function (window) {
  'use strict';

  const STORAGE_KEYS = {
    cfg: 'chronowork_supabase_cfg',
    session: 'chronowork_auth_session',
    sandboxState: 'chronowork_sandbox_state_v1'
  };

  function getSavedConfig() {
    let local = {};
    try {
      local = JSON.parse(localStorage.getItem(STORAGE_KEYS.cfg) || '{}');
    } catch (_) {
      local = {};
    }
    const base = window.CHRONOWORK_CONFIG || {};
    const url = (local.supabaseUrl || base.supabaseUrl || '').trim().replace(/\/+$/, '');
    const anonKey = (local.supabaseAnonKey || base.supabaseAnonKey || '').trim();
    const valid = /^https:\/\/[a-z0-9.-]+$/i.test(url) && anonKey.length >= 20;

    return {
      url,
      anonKey,
      isConfigured: valid,
      mode: valid ? 'supabase' : 'local_sandbox'
    };
  }

  function saveConfig(url, anonKey) {
    const cleanUrl = String(url || '').trim().replace(/\/+$/, '');
    const cleanKey = String(anonKey || '').trim();
    localStorage.setItem(
      STORAGE_KEYS.cfg,
      JSON.stringify({ supabaseUrl: cleanUrl, supabaseAnonKey: cleanKey })
    );
    return getSavedConfig();
  }

  function clearConfig() {
    localStorage.removeItem(STORAGE_KEYS.cfg);
    return getSavedConfig();
  }

  function getHeaders(anonKey, accessToken, extra = {}) {
    return {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken || anonKey}`,
      'Content-Type': 'application/json',
      ...extra
    };
  }

  function getStoredSession() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || 'null');
    } catch (_) {
      return null;
    }
  }

  function setStoredSession(session) {
    if (!session) {
      localStorage.removeItem(STORAGE_KEYS.session);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  }

  async function signInWithPassword(email, password) {
    const cfg = getSavedConfig();
    if (!cfg.isConfigured) {
      throw new Error('Supabase Free no está configurado todavía.');
    }

    const res = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: getHeaders(cfg.anonKey, null),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || 'Credenciales inválidas en Supabase Auth.');
    }

    const session = {
      mode: 'supabase',
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      user: {
        id: data.user?.id,
        email: data.user?.email || email,
        name: data.user?.user_metadata?.full_name || email.split('@')[0],
        companyName: data.user?.user_metadata?.company_name || 'Mi Empresa'
      }
    };
    setStoredSession(session);
    return session;
  }

  async function signUp(email, password, fullName, companyName) {
    const cfg = getSavedConfig();
    if (!cfg.isConfigured) {
      throw new Error('Configura tu URL y Anon Key de Supabase Free primero.');
    }

    const res = await fetch(`${cfg.url}/auth/v1/signup`, {
      method: 'POST',
      headers: getHeaders(cfg.anonKey, null),
      body: JSON.stringify({
        email,
        password,
        data: { full_name: fullName, company_name: companyName }
      })
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error_description || data.msg || 'No fue posible registrar el usuario.');
    }

    if (data.access_token) {
      const session = {
        mode: 'supabase',
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        user: {
          id: data.user?.id,
          email,
          name: fullName || email.split('@')[0],
          companyName: companyName || 'Mi Empresa'
        }
      };
      setStoredSession(session);
      return { session, requiresEmailConfirm: false };
    }

    return { session: null, requiresEmailConfirm: true };
  }

  function enterLocalSandboxSession(userName = 'Evaluador Interno', companyName = 'ChronoWork Pruebas') {
    const session = {
      mode: 'local_sandbox',
      accessToken: null,
      user: {
        id: 'sandbox-local-user',
        email: 'pruebas@chronowork.local',
        name: userName,
        companyName
      }
    };
    setStoredSession(session);
    return session;
  }

  async function signOut() {
    const cfg = getSavedConfig();
    const session = getStoredSession();
    if (cfg.isConfigured && session?.accessToken) {
      try {
        await fetch(`${cfg.url}/auth/v1/logout`, {
          method: 'POST',
          headers: getHeaders(cfg.anonKey, session.accessToken)
        });
      } catch (_) {}
    }
    setStoredSession(null);
  }

  async function fetchEmployeesFromSupabase() {
    const cfg = getSavedConfig();
    const session = getStoredSession();
    if (!cfg.isConfigured || !session?.accessToken) return null;

    const url = `${cfg.url}/rest/v1/employees?select=*&order=created_at.desc`;
    const res = await fetch(url, {
      method: 'GET',
      headers: getHeaders(cfg.anonKey, session.accessToken)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase (${res.status}): ${errText}`);
    }
    return res.json();
  }

  async function insertEmployeeToSupabase(row) {
    const cfg = getSavedConfig();
    const session = getStoredSession();
    if (!cfg.isConfigured || !session?.accessToken) return null;

    const res = await fetch(`${cfg.url}/rest/v1/employees`, {
      method: 'POST',
      headers: getHeaders(cfg.anonKey, session.accessToken, {
        Prefer: 'return=representation'
      }),
      body: JSON.stringify(row)
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Error guardando colaborador (${res.status}): ${errText}`);
    }
    return res.json();
  }

  window.ChronoSupabaseClient = {
    STORAGE_KEYS,
    getSavedConfig,
    saveConfig,
    clearConfig,
    getStoredSession,
    setStoredSession,
    signInWithPassword,
    signUp,
    enterLocalSandboxSession,
    signOut,
    fetchEmployeesFromSupabase,
    insertEmployeeToSupabase
  };
})(window);
