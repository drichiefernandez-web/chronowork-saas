/**
 * Test de Verificación de Horas Extras en Teletrabajo
 * Compara dos escenarios reales de teletrabajo frente al algoritmo de auditoría.
 */

const { WorkstationAgent } = require('./agent.js');

console.log('================================================================');
console.log('🧪 CHRONOWORK AGENT - SIMULADOR DE VERIFICACIÓN DE HORAS EXTRAS');
console.log('================================================================\n');

// 120 minutos reclamados (6:00 PM - 8:00 PM)
const CLAIMED_MINUTES = 120;

// Caso 1: Empleado A (Trabajador diligente en SAP y Excel con descansos normales)
const logsTrabajadorDiligente = [
  { durationSeconds: 3000, isIdle: false, category: 'productive', weight: 1.0, app: 'EXCEL.EXE' },
  { durationSeconds: 2400, isIdle: false, category: 'productive', weight: 1.0, app: 'SAP Logon' },
  { durationSeconds: 600,  isIdle: true,  category: 'neutral',    weight: 0.0, app: 'Ninguna (Pausa activa)' },
  { durationSeconds: 1200, isIdle: false, category: 'productive', weight: 1.0, app: 'Outlook' }
];

// Caso 2: Empleado B (Reclamó 2 horas, pero dejó la laptop quieta o estuvo en ocio)
const logsTrabajadorSospechoso = [
  { durationSeconds: 600,  isIdle: false, category: 'productive',   weight: 0.9, app: 'Chrome (Intranet)' },
  { durationSeconds: 4200, isIdle: true,  category: 'unproductive', weight: 0.0, app: 'Pantalla Inactiva (Idle)' },
  { durationSeconds: 2400, isIdle: false, category: 'unproductive', weight: 0.0, app: 'YouTube Video' }
];

console.log('📌 CASO 1: Empleado A (Carlos Mendoza) - Reclama 2 horas extras (120 min)');
const resultadoA = WorkstationAgent.verifyRemoteOvertime(CLAIMED_MINUTES, logsTrabajadorDiligente);
console.log(JSON.stringify(resultadoA, null, 2));
console.log(`=> DICTAMEN: ${resultadoA.status.toUpperCase()} | Trust Score: ${resultadoA.trustScore}%\n`);

console.log('----------------------------------------------------------------\n');

console.log('📌 CASO 2: Empleado B (Juan Pérez) - Reclama 2 horas extras (120 min)');
const resultadoB = WorkstationAgent.verifyRemoteOvertime(CLAIMED_MINUTES, logsTrabajadorSospechoso);
console.log(JSON.stringify(resultadoB, null, 2));
console.log(`=> DICTAMEN: ${resultadoB.status.toUpperCase()} | Trust Score: ${resultadoB.trustScore}%\n`);

console.log('================================================================');
console.log('✅ Verificación completada con éxito.');
