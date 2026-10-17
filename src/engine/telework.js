/**
 * ChronoWork - Motor Puro de Teletrabajo y Auditoría de Horas Extras
 * Evalúa tiempo activo vs inactivo y genera el Trust Score objetivo.
 */

const APP_RULES = [
  { match: /netflix|youtube|spotify|twitch|steam|game|tiktok|facebook|instagram/i, category: 'unproductive', weight: 0.0, label: 'Ocio / Streaming' },
  { match: /excel|sheets|calc/i, category: 'productive', weight: 1.0, label: 'Hojas de Cálculo' },
  { match: /chrome|edge|firefox/i, category: 'productive', weight: 0.9, label: 'Navegador Web Laboral' },
  { match: /teams|slack|zoom|meet/i, category: 'productive', weight: 1.0, label: 'Comunicación y Reuniones' },
  { match: /siigo|sap|salesforce|hubspot|erp/i, category: 'productive', weight: 1.0, label: 'Sistema ERP' },
  { match: /code|sublime|studio|terminal|powershell/i, category: 'productive', weight: 1.0, label: 'Desarrollo / TI' },
  { match: /word|docs|notion/i, category: 'productive', weight: 1.0, label: 'Documentación' },
  { match: /explorer|finder|settings/i, category: 'neutral', weight: 0.7, label: 'Utilidades' }
];

function classifyApp(windowTitle = '', processName = '') {
  const target = `${processName} ${windowTitle}`.toLowerCase();
  for (const rule of APP_RULES) {
    if (rule.match.test(target)) {
      return { category: rule.category, weight: rule.weight, label: rule.label };
    }
  }
  return { category: 'neutral', weight: 0.6, label: 'Otras Aplicaciones' };
}

function verifyRemoteOvertime(claimedMinutes, telemetryLogs = []) {
  if (!Array.isArray(telemetryLogs) || telemetryLogs.length === 0) {
    return {
      claimedMinutes,
      activeMinutes: 0,
      idleMinutes: 0,
      trustScore: 0,
      status: 'rejected',
      recommendation: 'Sin telemetría registrada durante la franja reclamada.'
    };
  }

  let activeMinutes = 0;
  let idleMinutes = 0;
  let productiveMinutes = 0;

  telemetryLogs.forEach(log => {
    const durationMins = (log.durationSeconds || 0) / 60;
    if (log.isIdle) {
      idleMinutes += durationMins;
    } else {
      activeMinutes += durationMins;
      if (log.category === 'productive') {
        productiveMinutes += durationMins * (log.weight || 1.0);
      }
    }
  });

  const totalLogged = activeMinutes + idleMinutes;
  const productiveRatio = activeMinutes > 0 ? (productiveMinutes / activeMinutes) : 0;
  const activityRatio = totalLogged > 0 ? (activeMinutes / totalLogged) : 0;

  // Trust Score de 0 a 100%
  const trustScore = Math.min(100, Math.max(0, Math.round((activityRatio * 0.6 + productiveRatio * 0.4) * 100)));

  let status = 'approved';
  let recommendation = 'Horas extras respaldadas con actividad continua comprobada.';

  if (totalLogged < claimedMinutes * 0.5) {
    status = 'rejected';
    recommendation = 'Equipo apagado o desconectado en más del 50% de la franja reclamada.';
  } else if (trustScore < 50 || idleMinutes > (claimedMinutes * 0.4)) {
    status = 'requires_justification';
    recommendation = `Alta inactividad detectada (${Math.round(idleMinutes)} min inactivo de ${claimedMinutes} min). Requiere justificación.`;
  }

  return {
    claimedMinutes,
    activeMinutes: Math.round(activeMinutes),
    idleMinutes: Math.round(idleMinutes),
    trustScore,
    status,
    recommendation
  };
}

module.exports = { classifyApp, verifyRemoteOvertime, APP_RULES };
