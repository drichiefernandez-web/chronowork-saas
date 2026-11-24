/**
 * ChronoWork Inbound Lead Dispatcher & Calendar Integration Engine
 * Pure domain functions for tier classification, webhook payloads,
 * Google Calendar links and RFC 5545 iCalendar (.ics) generation.
 */

/**
 * Classifies an inbound lead according to company workforce size.
 * 
 * @param {number} employeeCount - Number of active employees reported
 * @returns {Object} Tier classification details
 */
function classifyLeadTier(employeeCount) {
  const count = parseInt(employeeCount, 10) || 10;
  if (count >= 250) {
    return {
      tier: 'Enterprise',
      priority: 'high',
      label: 'Tier 1 • Enterprise (>250 colab)',
      colorHex: '#e11d48', // Crimson highlight
      suggestedPlan: 'enterprise'
    };
  }
  if (count >= 50) {
    return {
      tier: 'Mid-Market',
      priority: 'medium',
      label: 'Tier 2 • Mid-Market (50-249 colab)',
      colorHex: '#4f46e5', // Brand Indigo
      suggestedPlan: 'pro'
    };
  }
  return {
    tier: 'Growth',
    priority: 'normal',
    label: 'Tier 3 • Growth (<50 colab)',
    colorHex: '#059669', // Emerald
    suggestedPlan: 'starter'
  };
}

/**
 * Parses or formats slot string to normalized dates.
 * Generates ISO strings and iCal timestamps.
 * 
 * @param {string} slotString - e.g. "Próximo Martes - 10:00 AM"
 * @param {Date} [baseDate] - Reference date for calculation
 * @returns {Object} { startISO, endISO, startICal, endICal }
 */
function computeMeetingDates(slotString = '', baseDate = new Date()) {
  // Advance 2 business days as sensible default if text slot is given
  const start = new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000);
  
  // Try extracting hours if mentioned (e.g. 10:00 AM or 03:00 PM)
  const isPM = /PM/i.test(slotString);
  const matchTime = slotString.match(/(\d{1,2}):(\d{2})/);
  if (matchTime) {
    let hours = parseInt(matchTime[1], 10);
    const minutes = parseInt(matchTime[2], 10);
    if (isPM && hours < 12) hours += 12;
    if (!isPM && hours === 12) hours = 0;
    start.setHours(hours, minutes, 0, 0);
  } else {
    start.setHours(10, 0, 0, 0); // Default 10:00 AM
  }

  // 30 minute standard demo duration
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  function toICalString(date) {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  return {
    startDate: start,
    endDate: end,
    startISO: start.toISOString(),
    endISO: end.toISOString(),
    startICal: toICalString(start),
    endICal: toICalString(end)
  };
}

/**
 * Generates a direct Google Calendar web event URL.
 * 
 * @param {Object} booking - Booking lead object
 * @returns {string} URL ready for Google Calendar
 */
function generateGoogleCalendarUrl(booking = {}) {
  const dates = computeMeetingDates(booking.preferredSlot);
  const company = booking.companyName || booking.company || 'Empresa';
  const title = `Demostración ChronoWork: Liquidación y Teletrabajo - ${company}`;
  
  const description = [
    `Hola ${booking.fullName || 'Equipo'},`,
    '',
    `Sesión de Demostración 1 a 1 de ChronoWork para ${company}.`,
    '',
    `Objetivos de la reunión:`,
    `1. Diagnóstico de tu archivo biométrico actual (${booking.biometricBrand || 'ZKTeco / Otro'}).`,
    `2. Demostración en vivo del cálculo automático de horas extras (8h, HED, HEN, RN).`,
    `3. Auditoría de teletrabajo con Trust Score (sin keylogger ni invasión).`,
    `4. Proyección de ahorro y retorno de inversión para tu equipo (${booking.employeeCount || 50} colaboradores).`,
    '',
    `Enlace de Videollamada: https://meet.google.com/cw-demo-session`,
    `ID de Reserva: ${booking.bookingCode || 'DEMO-CHRONOWORK'}`
  ].join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${dates.startICal}/${dates.endICal}`,
    details: description,
    location: 'Google Meet (meet.google.com/cw-demo-session)'
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates an RFC 5545 compliant iCalendar (.ics) string for Outlook, Apple Calendar, etc.
 * 
 * @param {Object} booking - Booking lead object
 * @returns {string} VCALENDAR content
 */
function generateICalContent(booking = {}) {
  const dates = computeMeetingDates(booking.preferredSlot);
  const bookingCode = booking.bookingCode || 'DEMO-' + Date.now();
  const company = booking.companyName || booking.company || 'Empresa';
  const summary = `Demostración ChronoWork: Liquidación y Teletrabajo - ${company}`;
  
  const description = `Demostración 1 a 1 de ChronoWork para ${company}. ID de Cita: ${bookingCode}. Enlace Meet: meet.google.com/cw-demo-session`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ChronoWork Technologies//Inbound Sales Engine//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${bookingCode}@chronowork.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${dates.startICal}`,
    `DTEND:${dates.endICal}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'LOCATION:Google Meet (meet.google.com/cw-demo-session)',
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Recordatorio Demostración ChronoWork en 15 minutos',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

/**
 * Builds standard webhook payload (compatible with Slack, Discord, CRM and Zapier/n8n).
 * 
 * @param {Object} booking - Normalized booking data
 * @param {Object} [options] - Metadata options
 * @returns {Object} Structured webhook payload
 */
function buildWebhookPayload(booking = {}, options = {}) {
  const tierInfo = classifyLeadTier(booking.employeeCount);
  const bookingCode = booking.bookingCode || ('CW-' + Math.floor(100000 + Math.random() * 900000));
  const dates = computeMeetingDates(booking.preferredSlot);

  return {
    eventType: 'inbound_lead.demo_booked',
    eventId: 'EVT-' + Date.now(),
    timestamp: new Date().toISOString(),
    source: options.source || 'chronowork_sales_landing',
    booking: {
      bookingCode,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    },
    lead: {
      fullName: booking.fullName || '',
      companyName: booking.companyName || booking.company || '',
      workEmail: booking.workEmail || '',
      phone: booking.phone || '',
      employeeCount: parseInt(booking.employeeCount, 10) || 10,
      tier: tierInfo.tier,
      tierPriority: tierInfo.priority,
      tierLabel: tierInfo.label,
      biometricBrand: booking.biometricBrand || 'No especificado',
      primaryChallenge: booking.primaryChallenge || 'Control de horas extras y liquidación manual'
    },
    appointment: {
      slotRequested: booking.preferredSlot || 'Próximo Martes 10:00 AM',
      durationMinutes: 30,
      startISO: dates.startISO,
      endISO: dates.endISO,
      format: 'Google Meet (1 a 1)'
    },
    // Slack Incoming Webhook Block Kit payload
    slackPayload: {
      text: `[ChronoWork Lead] Nueva Demo Agendada: ${booking.companyName || 'Empresa'} (${tierInfo.tier})`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `[ChronoWork] Nueva Demostración Agendada • ${tierInfo.tier.toUpperCase()}`,
            emoji: false
          }
        },
        {
          type: 'section',
          fields: [
            { type: 'mrkdwn', text: `*Empresa:*\n${booking.companyName || 'N/A'}` },
            { type: 'mrkdwn', text: `*Contacto:*\n${booking.fullName || 'N/A'}` },
            { type: 'mrkdwn', text: `*Correo Corporativo:*\n${booking.workEmail || 'N/A'}` },
            { type: 'mrkdwn', text: `*Celular / WhatsApp:*\n${booking.phone || 'N/A'}` },
            { type: 'mrkdwn', text: `*Colaboradores:*\n${booking.employeeCount || 0} (${tierInfo.label})` },
            { type: 'mrkdwn', text: `*Biométrico Actual:*\n${booking.biometricBrand || 'ZKTeco'}` },
            { type: 'mrkdwn', text: `*Horario:*\n${booking.preferredSlot || 'A coordinar'}` },
            { type: 'mrkdwn', text: `*Código Reserva:*\n\`${bookingCode}\`` }
          ]
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Principal Desafío:*\n_${booking.primaryChallenge || 'Automatización general de nómina biométrica'}_`
          }
        }
      ]
    }
  };
}

/**
 * Dispatches the webhook to an external URL with timeout and fallback handling.
 * 
 * @param {Object} bookingData - Booking lead object
 * @param {Object} [options]
 * @param {string} [options.webhookUrl] - Target HTTP endpoint
 * @param {number} [options.timeoutMs=3500] - Request timeout
 * @param {Function} [fetchFn=fetch] - Injected fetch function for testability
 * @returns {Promise<Object>} Dispatch result
 */
async function dispatchLeadWebhook(bookingData, options = {}, fetchFn) {
  const webhookUrl = options.webhookUrl || process.env.LEADS_WEBHOOK_URL;
  const timeoutMs = options.timeoutMs || 3500;
  const fetchClient = fetchFn || (typeof fetch !== 'undefined' ? fetch : null);

  const payload = buildWebhookPayload(bookingData, options);

  if (!webhookUrl || !fetchClient) {
    // Graceful offline / simulated mode
    return {
      success: true,
      statusCode: 200,
      simulated: true,
      bookingCode: payload.booking.bookingCode,
      message: 'Lead registrado en modo local / buffer (sin URL de webhook configurada).'
    };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetchClient(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-ChronoWork-Event': 'inbound_lead.demo_booked'
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    });

    if (timer) clearTimeout(timer);

    return {
      success: response.ok,
      statusCode: response.status,
      bookingCode: payload.booking.bookingCode,
      message: response.ok ? 'Webhook despachado exitosamente.' : `Error HTTP ${response.status} en webhook.`
    };
  } catch (err) {
    if (timer) clearTimeout(timer);
    return {
      success: false,
      statusCode: 0,
      bookingCode: payload.booking.bookingCode,
      error: err.name === 'AbortError' ? 'Timeout excedido al despachar webhook.' : err.message,
      fallbackQueued: true
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    classifyLeadTier,
    computeMeetingDates,
    generateGoogleCalendarUrl,
    generateICalContent,
    buildWebhookPayload,
    dispatchLeadWebhook
  };
}
