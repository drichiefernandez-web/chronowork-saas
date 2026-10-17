/**
 * ChronoWork Workstation Agent - Prototipo de Monitoreo No Invasivo
 * Diseñado para medir actividad real vs tiempo muerto en teletrabajo
 * y auditar solicitudes de horas extras sin vulnerar la privacidad (cero keylogging).
 */

const os = require('os');

// Configuración predeterminada del agente
const CONFIG = {
  employeeId: 'EMP-10492',
  employeeName: 'Carlos Mendoza',
  hostname: os.hostname(),
  platform: os.platform(),
  idleThresholdSeconds: 300, // 5 minutos sin interacción = Inactivo
  heartbeatIntervalSeconds: 10,
  serverEndpoint: 'https://api.chronowork.io/v1/telemetry'
};

// Diccionario de clasificación de software corporativo
const APP_RULES = [
  { match: /excel|sheets|calc/i, category: 'productive', weight: 1.0, label: 'Hojas de Cálculo' },
  { match: /chrome|edge|firefox/i, category: 'productive', weight: 0.9, label: 'Navegador Web Laboral' },
  { match: /teams|slack|zoom|meet/i, category: 'productive', weight: 1.0, label: 'Comunicación y Reuniones' },
  { match: /siigo|sap|salesforce|hubspot|erp/i, category: 'productive', weight: 1.0, label: 'Sistema de Gestión / ERP' },
  { match: /code|sublime|studio|terminal|powershell/i, category: 'productive', weight: 1.0, label: 'Desarrollo / TI' },
  { match: /word|docs|notion/i, category: 'productive', weight: 1.0, label: 'Documentación' },
  { match: /explorer|finder|settings/i, category: 'neutral', weight: 0.7, label: 'Utilidades del Sistema' },
  { match: /netflix|youtube|spotify|twitch|steam|game/i, category: 'unproductive', weight: 0.0, label: 'Ocio / Multimedia' }
];

class WorkstationAgent {
  constructor(config = CONFIG) {
    this.config = config;
    this.isRunning = false;
    this.currentSession = {
      startTime: new Date(),
      activeSeconds: 0,
      idleSeconds: 0,
      appTimeSummary: {}
    };
  }

  /**
   * Clasifica una ventana o proceso según las reglas de negocio
   */
  classifyApp(windowTitle, processName) {
    const target = `${processName} ${windowTitle}`.toLowerCase();
    for (const rule of APP_RULES) {
      if (rule.match.test(target)) {
        return { category: rule.category, weight: rule.weight, label: rule.label };
      }
    }
    return { category: 'neutral', weight: 0.6, label: 'Otras Aplicaciones' };
  }

  /**
   * Simula o lee el estado de actividad de los periféricos
   * En producción de Windows se enlaza con GetLastInputInfo de user32.dll
   */
  detectActivitySample(simulatedIdle = false, simulatedApp = null) {
    const isIdle = simulatedIdle;
    const currentApp = simulatedApp || {
      processName: 'EXCEL.EXE',
      windowTitle: 'Libro1 - Presupuesto Anual 2026'
    };

    const classification = this.classifyApp(currentApp.windowTitle, currentApp.processName);

    if (isIdle) {
      this.currentSession.idleSeconds += this.config.heartbeatIntervalSeconds;
    } else {
      this.currentSession.activeSeconds += this.config.heartbeatIntervalSeconds;
      const key = classification.label;
      this.currentSession.appTimeSummary[key] = (this.currentSession.appTimeSummary[key] || 0) + this.config.heartbeatIntervalSeconds;
    }

    return {
      timestamp: new Date().toISOString(),
      isIdle,
      activeApp: currentApp.processName,
      classification: classification.category,
      weight: classification.weight
    };
  }

  /**
   * Calcula el puntaje de confianza laboral (Trust Score)
   */
  calculateTrustScore(totalActive, totalIdle, productiveAppRatio) {
    const totalTime = totalActive + totalIdle;
    if (totalTime === 0) return 0;

    const activityRatio = totalActive / totalTime;
    // Ponderación: 60% actividad física + 40% uso de software productivo
    const score = (activityRatio * 0.6 + productiveAppRatio * 0.4) * 100;
    return Math.min(100, Math.max(0, parseFloat(score.toFixed(1))));
  }

  /**
   * Corrobora una franja de horas extras solicitadas en teletrabajo
   * @param {Date} startTime - Inicio de la hora extra reclamada (ej. 18:00)
   * @param {Date} endTime - Fin de la hora extra reclamada (ej. 20:00)
   * @param {Array} telemetryLogs - Registros de telemetría del agente en esa franja
   */
  static verifyRemoteOvertime(claimedMinutes, telemetryLogs) {
    let activeMinutes = 0;
    let idleMinutes = 0;
    let productiveMinutes = 0;

    telemetryLogs.forEach(log => {
      const durationMins = log.durationSeconds / 60;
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
    
    // Cálculo de Trust Score
    const activityRatio = totalLogged > 0 ? (activeMinutes / totalLogged) : 0;
    const trustScore = Math.round((activityRatio * 0.6 + productiveRatio * 0.4) * 100);

    let status = 'approved';
    let recommendation = 'Horas extras respaldadas con actividad continua comprobada.';

    if (totalLogged < claimedMinutes * 0.5) {
      status = 'rejected';
      recommendation = 'Equipo apagado o sin telemetría durante más del 50% de la franja solicitada.';
    } else if (trustScore < 50 || idleMinutes > (claimedMinutes * 0.4)) {
      status = 'requires_justification';
      recommendation = `Alta inactividad detectada (${Math.round(idleMinutes)} min inactivo de ${claimedMinutes} min reclamados). Requiere justificación.`;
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
}

module.exports = { WorkstationAgent, CONFIG, APP_RULES };
