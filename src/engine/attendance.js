/**
 * ChronoWork - Motor Puro de Liquidación de Asistencia y Turnos
 * Funciones puras sin dependencias externas, testeables con node --test.
 */

/**
 * Filtra marcaciones dobles por error involuntario dentro del umbral de minutos (debounce)
 */
function debouncePunches(punches, thresholdMinutes = 3) {
  if (!Array.isArray(punches) || punches.length === 0) return [];

  // Ordenar cronológicamente
  const sorted = [...punches].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  const filtered = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const prevTime = new Date(filtered[filtered.length - 1].timestamp).getTime();
    const currTime = new Date(sorted[i].timestamp).getTime();
    const diffMinutes = (currTime - prevTime) / (1000 * 60);

    if (diffMinutes >= thresholdMinutes) {
      filtered.push(sorted[i]);
    }
  }

  return filtered;
}

/**
 * Calcula la liquidación legal diaria para un conjunto de marcas y configuración de turno
 * @param {Array} punches - Lista de marcaciones del día
 * @param {Object} config - Configuración de turnos (regularHours, shiftStart, shiftEnd, nightStart, graceMinutes)
 */
function calculateDailyAttendance(punches, config = {}) {
  const {
    regularHours = 8.0,
    shiftStart = '08:00',
    shiftEnd = '17:00',
    nightStartHour = 21, // 21:00 (9 PM)
    graceMinutes = 10,
    lunchMinutesDeduction = 60
  } = config;

  const clean = debouncePunches(punches);
  if (clean.length < 2) {
    return {
      totalWorkedHours: 0,
      regularHours: 0,
      hed: 0,
      hen: 0,
      rn: 0,
      tardinessMinutes: 0,
      hasAnomaly: true,
      anomalyReason: 'Marcación incompleta (falta entrada o salida)'
    };
  }

  const firstIn = new Date(clean[0].timestamp);
  const lastOut = new Date(clean[clean.length - 1].timestamp);

  // Minutos brutos trabajados menos descanso
  const grossMinutes = (lastOut.getTime() - firstIn.getTime()) / (1000 * 60);
  const netMinutes = Math.max(0, grossMinutes - lunchMinutesDeduction);
  const totalWorkedHours = parseFloat((netMinutes / 60).toFixed(2));

  // Cálculo de tardanza
  const [shiftStartH, shiftStartM] = shiftStart.split(':').map(Number);
  const scheduledInTime = new Date(firstIn);
  scheduledInTime.setHours(shiftStartH, shiftStartM, 0, 0);

  const diffEntryMinutes = Math.round((firstIn.getTime() - scheduledInTime.getTime()) / (1000 * 60));
  const tardinessMinutes = diffEntryMinutes > graceMinutes ? diffEntryMinutes : 0;

  // Distribución de horas ordinarias vs extras
  let regular = Math.min(totalWorkedHours, regularHours);
  let overtimeTotal = Math.max(0, totalWorkedHours - regularHours);

  let hed = 0; // Extras diurnas
  let hen = 0; // Extras nocturnas
  let rn = 0;  // Recargo nocturno ordinario

  // Evaluar si la salida superó la franja nocturna (21:00)
  const nightThreshold = new Date(lastOut);
  nightThreshold.setHours(nightStartHour, 0, 0, 0);

  if (lastOut > nightThreshold) {
    const nightMinutes = (lastOut.getTime() - nightThreshold.getTime()) / (1000 * 60);
    const nightHours = parseFloat((nightMinutes / 60).toFixed(2));

    if (overtimeTotal > 0) {
      hen = Math.min(overtimeTotal, nightHours);
      hed = parseFloat((overtimeTotal - hen).toFixed(2));
    } else {
      // Las horas nocturnas estuvieron dentro de la jornada regular ordinaria
      rn = nightHours;
    }
  } else {
    hed = overtimeTotal;
  }

  return {
    totalWorkedHours,
    regularHours: regular,
    hed: parseFloat(hed.toFixed(2)),
    hen: parseFloat(hen.toFixed(2)),
    rn: parseFloat(rn.toFixed(2)),
    tardinessMinutes,
    hasAnomaly: false,
    anomalyReason: null
  };
}

module.exports = { debouncePunches, calculateDailyAttendance };
