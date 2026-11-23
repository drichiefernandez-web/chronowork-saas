/**
 * ChronoWork ROI & Lead Qualification Engine
 * Pure domain functions for financial return-on-investment calculation
 * and lead qualification for demo booking.
 */

/**
 * Calculates financial and operational ROI based on workforce metrics.
 * 
 * @param {Object} params
 * @param {number} params.employeeCount - Number of active employees
 * @param {number} params.monthlyOvertimeSpend - Current monthly overtime spend (in given currency)
 * @param {number} [params.hrHourlyRate=12] - Estimated hourly cost of HR / Payroll analyst
 * @param {string} [params.plan='pro'] - Plan tier ('starter', 'pro', 'enterprise')
 * @param {string} [params.currency='USD'] - Currency ('USD' or 'COP')
 * @returns {Object} ROI Breakdown
 */
function calculateROI({
  employeeCount = 100,
  monthlyOvertimeSpend = 3500,
  hrHourlyRate = 12,
  plan = 'pro',
  currency = 'USD'
}) {
  const employees = Math.max(1, parseInt(employeeCount, 10) || 100);
  const otSpend = Math.max(0, parseFloat(monthlyOvertimeSpend) || 0);

  // Pricing per tier in USD
  const planPricesUSD = {
    starter: 1.20,
    pro: 2.40,
    enterprise: 4.00
  };

  // Currency multiplier if COP
  const copMultiplier = currency === 'COP' ? 4200 : 1;
  const unitPrice = (planPricesUSD[plan] || planPricesUSD.pro) * copMultiplier;
  const hrRate = hrHourlyRate * copMultiplier;

  // Monthly software investment
  const monthlyCost = Math.round(employees * unitPrice);

  // Operational HR hours saved:
  // Baseline: 16 hours of manual spreadsheet reconciliation per 100 employees per month.
  // ChronoWork automates 80% of this time.
  const baselineHrHours = (employees / 100) * 16;
  const hrHoursSaved = Math.round(baselineHrHours * 0.80);
  const hrFinancialSavings = Math.round(hrHoursSaved * hrRate);

  // Overtime leakage savings:
  // Industry average of unverified / idle overtime claims in hybrid/remote setups is 25-35%.
  // ChronoWork's biometric debounce + Trust Score eliminates approx. 28% of unjustified overtime.
  const overtimeSavings = Math.round(otSpend * 0.28);

  // Total gross savings
  const totalGrossSavings = hrFinancialSavings + overtimeSavings;

  // Net monthly savings (Gross savings minus software cost)
  const netMonthlySavings = Math.max(0, totalGrossSavings - monthlyCost);

  // Annual net savings
  const annualNetSavings = netMonthlySavings * 12;

  // ROI Percentage: (Net Monthly Savings / Monthly Cost) * 100
  const roiMultiplier = monthlyCost > 0 ? parseFloat((totalGrossSavings / monthlyCost).toFixed(1)) : 0;
  const roiPercentage = monthlyCost > 0 ? Math.round((netMonthlySavings / monthlyCost) * 100) : 0;

  // Payback period in days: How many days to recover monthly cost
  const dailyGrossSavings = totalGrossSavings / 30;
  const paybackDays = dailyGrossSavings > 0 ? Math.min(30, Math.max(1, Math.round(monthlyCost / dailyGrossSavings))) : 30;

  return {
    currency,
    employeeCount: employees,
    monthlyCost,
    hrHoursSaved,
    hrFinancialSavings,
    overtimeSavings,
    totalGrossSavings,
    netMonthlySavings,
    annualNetSavings,
    roiMultiplier,
    roiPercentage,
    paybackDays
  };
}

/**
 * Validates lead booking input data.
 * 
 * @param {Object} data - Lead submission data
 * @returns {Object} { isValid: boolean, errors: Object }
 */
function validateBookingLead(data = {}) {
  const errors = {};

  const fullName = (data.fullName || '').trim();
  if (!fullName || fullName.length < 3) {
    errors.fullName = 'Por favor ingresa tu nombre completo (mínimo 3 caracteres).';
  }

  const company = (data.company || '').trim();
  if (!company || company.length < 2) {
    errors.company = 'Por favor ingresa el nombre de tu empresa u organización.';
  }

  const workEmail = (data.workEmail || '').trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!workEmail || !emailRegex.test(workEmail)) {
    errors.workEmail = 'Por favor ingresa un correo electrónico corporativo válido.';
  } else {
    // Discourage free generic emails for B2B demo
    const freeDomains = ['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'live.com'];
    const domain = workEmail.split('@')[1];
    if (freeDomains.includes(domain)) {
      errors.workEmailWarning = 'Recomendado usar tu correo corporativo para habilitar acceso prioritario.';
    }
  }

  const phone = (data.phone || '').trim().replace(/[\s\-\(\)]/g, '');
  if (!phone || phone.length < 7 || !/^\+?\d{7,15}$/.test(phone)) {
    errors.phone = 'Por favor ingresa un número de contacto válido (mínimo 7 dígitos).';
  }

  const employees = parseInt(data.employeeCount, 10);
  if (!employees || employees < 5) {
    errors.employeeCount = 'Por favor indica la cantidad aproximada de colaboradores (mínimo 5).';
  }

  const preferredSlot = (data.preferredSlot || '').trim();
  if (!preferredSlot) {
    errors.preferredSlot = 'Por favor selecciona un horario de demostración preferido.';
  }

  const isValid = Object.keys(errors).filter(k => !k.endsWith('Warning')).length === 0;

  return {
    isValid,
    errors
  };
}

/**
 * Formats a clean booking confirmation payload.
 * 
 * @param {Object} data 
 * @returns {Object}
 */
function formatBookingPayload(data = {}) {
  return {
    bookingId: 'DEMO-' + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toISOString(),
    status: 'confirmed',
    lead: {
      fullName: (data.fullName || '').trim(),
      company: (data.company || '').trim(),
      workEmail: (data.workEmail || '').trim().toLowerCase(),
      phone: (data.phone || '').trim(),
      employeeCount: parseInt(data.employeeCount, 10) || 50,
      biometricBrand: data.biometricBrand || 'ZKTeco / Otro',
      primaryChallenge: data.primaryChallenge || 'Control de horas extras y liquidación manual'
    },
    appointment: {
      slot: data.preferredSlot || 'Mañana a las 10:00 AM',
      durationMinutes: 30,
      format: 'Google Meet / Videollamada 1 a 1',
      assignedSpecialist: 'Especialista en Nómina y Legislación Laboral ChronoWork'
    }
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateROI,
    validateBookingLead,
    formatBookingPayload
  };
}
