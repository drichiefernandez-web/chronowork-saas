/**
 * ChronoWork SaaS - Landing Page Client Engine
 * Interactive ROI Calculator, Accessible Demo Booking Modal,
 * Custom Accessible Dropdowns, and Feature Walkthrough Tabs.
 */

(function () {
  'use strict';

  // State Management
  const LandingState = {
    currency: 'USD', // 'USD' | 'COP'
    employeeCount: 120,
    monthlyOvertimeSpend: 3600,
    activeTab: 'biometrics',
    isModalOpen: false,
    selectedBiometric: 'ZKTeco (ZKTime / BioTime)',
    selectedSlot: 'Próximo Martes - 10:00 AM (COT / UTC-5)'
  };

  // Pricing constants
  const PLAN_PRICES_USD = { starter: 1.20, pro: 2.40, enterprise: 4.00 };
  const COP_RATE = 4200;

  /**
   * Pure ROI calculation for browser
   */
  function computeBrowserROI(employees, otSpend, currency) {
    const isCOP = currency === 'COP';
    const mult = isCOP ? COP_RATE : 1;
    const unitPrice = PLAN_PRICES_USD.pro * mult;
    const hrHourlyRate = 12 * mult;

    const monthlyCost = Math.round(employees * unitPrice);
    const baselineHrHours = (employees / 100) * 16;
    const hrHoursSaved = Math.round(baselineHrHours * 0.80);
    const hrFinancialSavings = Math.round(hrHoursSaved * hrHourlyRate);
    const overtimeSavings = Math.round(otSpend * 0.28);
    const totalGrossSavings = hrFinancialSavings + overtimeSavings;
    const netMonthlySavings = Math.max(0, totalGrossSavings - monthlyCost);
    const annualNetSavings = netMonthlySavings * 12;
    const roiMultiplier = monthlyCost > 0 ? (totalGrossSavings / monthlyCost).toFixed(1) : '1.0';
    const dailySavings = totalGrossSavings / 30;
    const paybackDays = dailySavings > 0 ? Math.min(30, Math.max(1, Math.round(monthlyCost / dailySavings))) : 30;

    return {
      monthlyCost,
      hrHoursSaved,
      hrFinancialSavings,
      overtimeSavings,
      totalGrossSavings,
      netMonthlySavings,
      annualNetSavings,
      roiMultiplier,
      paybackDays
    };
  }

  function formatMoney(amount, currency) {
    if (currency === 'COP') {
      return '$' + Math.round(amount).toLocaleString('es-CO') + ' COP';
    }
    return '$' + Math.round(amount).toLocaleString('en-US') + ' USD';
  }

  /**
   * Updates ROI Calculator DOM
   */
  function updateROIDisplay() {
    const { employeeCount, monthlyOvertimeSpend, currency } = LandingState;
    const res = computeBrowserROI(employeeCount, monthlyOvertimeSpend, currency);

    // Update Slider Displays
    const empDisplay = document.getElementById('slider-val-employees');
    if (empDisplay) empDisplay.textContent = employeeCount.toLocaleString('es-CO') + ' empleados';

    const otDisplay = document.getElementById('slider-val-overtime');
    if (otDisplay) otDisplay.textContent = formatMoney(monthlyOvertimeSpend, currency) + ' / mes';

    // Update Result Cards
    const netSavingsEl = document.getElementById('roi-net-monthly');
    if (netSavingsEl) netSavingsEl.textContent = formatMoney(res.netMonthlySavings, currency);

    const annualSavingsEl = document.getElementById('roi-annual-savings');
    if (annualSavingsEl) annualSavingsEl.textContent = formatMoney(res.annualNetSavings, currency);

    const hrHoursEl = document.getElementById('roi-hr-hours');
    if (hrHoursEl) hrHoursEl.textContent = res.hrHoursSaved + ' horas / mes';

    const multiplierEl = document.getElementById('roi-multiplier');
    if (multiplierEl) multiplierEl.textContent = res.roiMultiplier + 'x Retorno';

    const paybackEl = document.getElementById('roi-payback-days');
    if (paybackEl) paybackEl.textContent = res.paybackDays + ' días de operación';

    const costEl = document.getElementById('roi-estimated-cost');
    if (costEl) costEl.textContent = formatMoney(res.monthlyCost, currency) + ' / mes';
  }

  /**
   * Initializes ROI slider and currency toggle listeners
   */
  function initROICalculator() {
    const empSlider = document.getElementById('roi-slider-employees');
    const otSlider = document.getElementById('roi-slider-overtime');
    const btnUSD = document.getElementById('btn-currency-usd');
    const btnCOP = document.getElementById('btn-currency-cop');

    if (empSlider) {
      empSlider.addEventListener('input', function (e) {
        LandingState.employeeCount = parseInt(e.target.value, 10);
        updateROIDisplay();
      });
    }

    if (otSlider) {
      otSlider.addEventListener('input', function (e) {
        LandingState.monthlyOvertimeSpend = parseFloat(e.target.value);
        updateROIDisplay();
      });
    }

    if (btnUSD && btnCOP) {
      btnUSD.addEventListener('click', function () {
        if (LandingState.currency === 'USD') return;
        LandingState.currency = 'USD';
        btnUSD.classList.add('active');
        btnCOP.classList.remove('active');
        // adjust ot slider bounds
        if (otSlider) {
          otSlider.min = '500';
          otSlider.max = '20000';
          otSlider.step = '250';
          otSlider.value = '3500';
          LandingState.monthlyOvertimeSpend = 3500;
        }
        updateROIDisplay();
      });

      btnCOP.addEventListener('click', function () {
        if (LandingState.currency === 'COP') return;
        LandingState.currency = 'COP';
        btnCOP.classList.add('active');
        btnUSD.classList.remove('active');
        // adjust ot slider bounds
        if (otSlider) {
          otSlider.min = '2000000';
          otSlider.max = '80000000';
          otSlider.step = '1000000';
          otSlider.value = '15000000';
          LandingState.monthlyOvertimeSpend = 15000000;
        }
        updateROIDisplay();
      });
    }

    updateROIDisplay();
  }

  /**
   * Product Tour Tabs Switcher
   */
  function initProductTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
      button.addEventListener('click', () => {
        const targetTab = button.getAttribute('data-tab');
        LandingState.activeTab = targetTab;

        tabButtons.forEach(btn => {
          const isActive = btn === button;
          btn.classList.toggle('active', isActive);
          btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        tabPanels.forEach(panel => {
          const match = panel.id === `tab-panel-${targetTab}`;
          panel.classList.toggle('active', match);
          panel.hidden = !match;
        });
      });
    });
  }

  /**
   * Accessible Custom Dropdown (No native <select>)
   */
  function setupCustomSelect(wrapperId, triggerId, dropdownId, hiddenInputId, onSelectCallback) {
    const wrapper = document.getElementById(wrapperId);
    const trigger = document.getElementById(triggerId);
    const dropdown = document.getElementById(dropdownId);
    const hiddenInput = document.getElementById(hiddenInputId);

    if (!trigger || !dropdown) return;

    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = dropdown.classList.contains('open');
      closeAllCustomSelects();
      if (!isOpen) {
        dropdown.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    const options = dropdown.querySelectorAll('.custom-select-option');
    options.forEach(opt => {
      opt.addEventListener('click', () => {
        const val = opt.getAttribute('data-value') || opt.textContent.trim();
        const displayLabel = trigger.querySelector('.selected-text');
        if (displayLabel) displayLabel.textContent = val;
        if (hiddenInput) hiddenInput.value = val;

        options.forEach(o => o.setAttribute('aria-selected', 'false'));
        opt.setAttribute('aria-selected', 'true');

        dropdown.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();

        if (typeof onSelectCallback === 'function') {
          onSelectCallback(val);
        }
      });
    });
  }

  function closeAllCustomSelects() {
    document.querySelectorAll('.custom-select-dropdown.open').forEach(dd => {
      dd.classList.remove('open');
      const trigger = dd.parentElement.querySelector('.custom-select-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', 'false');
    });
  }

  /**
   * Demo Booking Modal Controller
   */
  function initBookingModal() {
    const modalOverlay = document.getElementById('demo-modal');
    const closeBtn = document.getElementById('btn-close-modal');
    const openBtns = document.querySelectorAll('.btn-open-demo-modal');
    const bookingForm = document.getElementById('booking-form');
    const confirmationView = document.getElementById('modal-confirmation');
    const formView = document.getElementById('modal-form-view');

    function openModal(defaultSlot) {
      if (!modalOverlay) return;
      modalOverlay.classList.add('open');
      document.body.style.overflow = 'hidden';
      LandingState.isModalOpen = true;

      if (defaultSlot) {
        const slotTrigger = document.querySelector('#trigger-select-slot .selected-text');
        if (slotTrigger) slotTrigger.textContent = defaultSlot;
        LandingState.selectedSlot = defaultSlot;
      }

      // focus on first field
      setTimeout(() => {
        const firstInput = document.getElementById('lead-fullname');
        if (firstInput) firstInput.focus();
      }, 100);
    }

    function closeModal() {
      if (!modalOverlay) return;
      modalOverlay.classList.remove('open');
      document.body.style.overflow = '';
      LandingState.isModalOpen = false;
      closeAllCustomSelects();
    }

    openBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const slot = btn.getAttribute('data-slot') || null;
        openModal(slot);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && LandingState.isModalOpen) {
        closeModal();
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.custom-select-wrapper')) {
        closeAllCustomSelects();
      }
    });

    // Custom Selects in Modal
    setupCustomSelect(
      'select-wrapper-biometric',
      'trigger-select-biometric',
      'dropdown-select-biometric',
      'hidden-biometric',
      (val) => { LandingState.selectedBiometric = val; }
    );

    setupCustomSelect(
      'select-wrapper-slot',
      'trigger-select-slot',
      'dropdown-select-slot',
      'hidden-slot',
      (val) => { LandingState.selectedSlot = val; }
    );

    // Form Submission & Validation
    if (bookingForm) {
      bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const fullName = (document.getElementById('lead-fullname')?.value || '').trim();
        const company = (document.getElementById('lead-company')?.value || '').trim();
        const workEmail = (document.getElementById('lead-email')?.value || '').trim().toLowerCase();
        const phone = (document.getElementById('lead-phone')?.value || '').trim();
        const employeeCount = parseInt(document.getElementById('lead-employees')?.value, 10);
        const challenge = document.getElementById('lead-challenge')?.value || 'Control general de horas extras y biometría';

        // Validation flags
        let hasErrors = false;

        function setError(fieldId, errorId, show, msg) {
          const input = document.getElementById(fieldId);
          const errEl = document.getElementById(errorId);
          if (input) input.classList.toggle('error', show);
          if (errEl) {
            errEl.textContent = msg || '';
            errEl.classList.toggle('visible', show);
          }
          if (show) hasErrors = true;
        }

        // Validate Full Name
        setError('lead-fullname', 'err-fullname', fullName.length < 3, 'Por favor ingresa tu nombre completo.');

        // Validate Company
        setError('lead-company', 'err-company', company.length < 2, 'Por favor ingresa el nombre de tu empresa.');

        // Validate Email
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail);
        setError('lead-email', 'err-email', !emailValid, 'Por favor ingresa un correo corporativo válido.');

        // Warning for generic email
        const warnEl = document.getElementById('warn-email');
        if (warnEl) {
          const freeDomains = ['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'live.com'];
          const domain = workEmail.split('@')[1];
          const isFree = freeDomains.includes(domain);
          warnEl.classList.toggle('visible', isFree && emailValid);
        }

        // Validate Phone
        const phoneDigits = phone.replace(/[\s\-\(\)\+]/g, '');
        setError('lead-phone', 'err-phone', phoneDigits.length < 7, 'Por favor ingresa un teléfono de contacto válido.');

        // Validate Employees
        setError('lead-employees', 'err-employees', !employeeCount || employeeCount < 5, 'Indica la cantidad aproximada de empleados (mínimo 5).');

        if (hasErrors) {
          const firstErr = bookingForm.querySelector('.form-input.error');
          if (firstErr) firstErr.focus();
          return;
        }

        // Success: Format Lead Payload and Show Confirmation
        const bookingId = 'CW-' + Math.floor(100000 + Math.random() * 900000);
        const tierInfo = classifyLeadTierClient(employeeCount);
        
        const bookingData = {
          bookingCode: bookingId,
          fullName,
          companyName: company,
          workEmail,
          phone,
          employeeCount,
          tier: tierInfo.tier,
          tierLabel: tierInfo.label,
          biometricBrand: LandingState.selectedBiometric,
          preferredSlot: LandingState.selectedSlot,
          primaryChallenge: challenge,
          createdAt: new Date().toISOString()
        };

        // Persist locally in buffer and attempt webhook
        saveLeadToLocalStorage(bookingData);
        dispatchLeadWebhookClient(bookingData);

        // Update Google Calendar Link
        const btnGoogleCal = document.getElementById('btn-add-google-cal');
        if (btnGoogleCal) {
          btnGoogleCal.href = generateGoogleCalendarUrlClient(bookingData);
        }

        // Setup .ics file download button
        const btnDownloadIcs = document.getElementById('btn-download-ics');
        if (btnDownloadIcs) {
          btnDownloadIcs.onclick = function (ev) {
            ev.preventDefault();
            const icsContent = generateICalContentClient(bookingData);
            const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
            const downloadUrl = URL.createObjectURL(blob);
            const tempLink = document.createElement('a');
            tempLink.href = downloadUrl;
            tempLink.download = `demostracion-chronowork-${bookingId}.ics`;
            document.body.appendChild(tempLink);
            tempLink.click();
            document.body.removeChild(tempLink);
            URL.revokeObjectURL(downloadUrl);
          };
        }

        const confirmationSummary = document.getElementById('confirm-summary-details');
        if (confirmationSummary) {
          confirmationSummary.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="color:var(--text-muted);">Código de Cita:</span>
              <strong style="color:var(--primary); font-family:var(--font-display); font-size:1.05rem;">${bookingId}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="color:var(--text-muted);">Segmento Empresa:</span>
              <span class="tier-badge ${tierInfo.class}">${tierInfo.label}</span>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Empresa:</span>
              <strong>${escapeHtml(company)} (${employeeCount} empleados)</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Contacto:</span>
              <strong>${escapeHtml(fullName)} (${escapeHtml(workEmail)})</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Horario Seleccionado:</span>
              <strong style="color:#059669;">${escapeHtml(LandingState.selectedSlot)}</strong>
            </div>
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--text-muted);">Hardware / Biométrico:</span>
              <strong>${escapeHtml(LandingState.selectedBiometric)}</strong>
            </div>
          `;
        }

        if (formView) formView.style.display = 'none';
        if (confirmationView) confirmationView.style.display = 'flex';
      });
    }

    // Reset Form when returning
    const btnNewBooking = document.getElementById('btn-reset-booking');
    if (btnNewBooking) {
      btnNewBooking.addEventListener('click', () => {
        if (formView) formView.style.display = 'block';
        if (confirmationView) confirmationView.style.display = 'none';
        if (bookingForm) bookingForm.reset();
      });
    }
  }

  // Inbound Lead Helpers
  function classifyLeadTierClient(employeeCount) {
    const count = parseInt(employeeCount, 10) || 10;
    if (count >= 250) return { tier: 'Enterprise', label: 'Tier 1 • Enterprise (>250 colab)', class: 'enterprise' };
    if (count >= 50) return { tier: 'Mid-Market', label: 'Tier 2 • Mid-Market (50-249 colab)', class: 'mid-market' };
    return { tier: 'Growth', label: 'Tier 3 • Growth (<50 colab)', class: 'growth' };
  }

  function computeMeetingDatesClient(slotString = '') {
    const start = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const isPM = /PM/i.test(slotString);
    const matchTime = slotString.match(/(\d{1,2}):(\d{2})/);
    if (matchTime) {
      let hours = parseInt(matchTime[1], 10);
      const minutes = parseInt(matchTime[2], 10);
      if (isPM && hours < 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;
      start.setHours(hours, minutes, 0, 0);
    } else {
      start.setHours(10, 0, 0, 0);
    }
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const toICal = (d) => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    return {
      start,
      end,
      startICal: toICal(start),
      endICal: toICal(end)
    };
  }

  function generateGoogleCalendarUrlClient(booking) {
    const dates = computeMeetingDatesClient(booking.preferredSlot);
    const company = booking.companyName || 'Empresa';
    const title = `Demostración ChronoWork: Liquidación y Teletrabajo - ${company}`;
    const description = `Demostración 1 a 1 de ChronoWork para ${company}.\n\nObjetivos:\n1. Diagnóstico de archivo biométrico (${booking.biometricBrand}).\n2. Cálculo legal de horas extras y recargos.\n3. Auditoría de teletrabajo con Trust Score.\n\nID Reserva: ${booking.bookingCode}\nEnlace Meet: https://meet.google.com/cw-demo-session`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${dates.startICal}/${dates.endICal}`,
      details: description,
      location: 'Google Meet (meet.google.com/cw-demo-session)'
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function generateICalContentClient(booking) {
    const dates = computeMeetingDatesClient(booking.preferredSlot);
    const code = booking.bookingCode;
    const company = booking.companyName || 'Empresa';
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ChronoWork Technologies//Inbound Sales Engine//ES',
      'CALSCALE:GREGORIAN',
      'METHOD:REQUEST',
      'BEGIN:VEVENT',
      `UID:${code}@chronowork.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${dates.startICal}`,
      `DTEND:${dates.endICal}`,
      `SUMMARY:Demostración ChronoWork: Liquidación y Teletrabajo - ${company}`,
      `DESCRIPTION:Demostración 1 a 1 de ChronoWork para ${company}. ID de Cita: ${code}. Enlace Meet: meet.google.com/cw-demo-session`,
      'LOCATION:Google Meet (meet.google.com/cw-demo-session)',
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Recordatorio Demostración ChronoWork',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function saveLeadToLocalStorage(booking) {
    try {
      const existing = JSON.parse(localStorage.getItem('chronowork_inbound_leads') || '[]');
      existing.unshift(booking);
      localStorage.setItem('chronowork_inbound_leads', JSON.stringify(existing.slice(0, 50)));
    } catch (e) {
      console.warn('Could not save lead to localStorage', e);
    }
  }

  function dispatchLeadWebhookClient(booking) {
    const webhookUrl = window.CHRONOWORK_WEBHOOK_URL;
    if (!webhookUrl) {
      console.info('ChronoWork: Lead guardado en buffer local. Configura window.CHRONOWORK_WEBHOOK_URL para despacho a Slack/CRM.', booking);
      return;
    }
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'inbound_lead.demo_booked',
        booking
      })
    }).catch(err => console.warn('ChronoWork: Fallo despacho de webhook (lead retenido en buffer)', err));
  }

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  /**
   * Accessible FAQ Accordion
   */
  function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
      const btn = item.querySelector('.faq-question-btn');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        // Close others for clean accordion
        faqItems.forEach(other => {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-question-btn');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /**
   * Mobile Hamburger Menu
   */
  function initMobileMenu() {
    const menuBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');

    if (menuBtn && drawer) {
      function toggleMenu(e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        const isOpen = drawer.classList.contains('open');
        if (isOpen) {
          drawer.classList.remove('open');
          menuBtn.classList.remove('active');
          menuBtn.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        } else {
          drawer.classList.add('open');
          menuBtn.classList.add('active');
          menuBtn.setAttribute('aria-expanded', 'true');
          document.body.style.overflow = 'hidden';
        }
      }

      menuBtn.addEventListener('click', toggleMenu);

      // Close drawer when clicking any link or button inside drawer
      drawer.querySelectorAll('a, button').forEach(el => {
        el.addEventListener('click', () => {
          drawer.classList.remove('open');
          menuBtn.classList.remove('active');
          menuBtn.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        });
      });

      // Close drawer when clicking outside
      document.addEventListener('click', (e) => {
        if (drawer.classList.contains('open')) {
          if (!drawer.contains(e.target) && !menuBtn.contains(e.target)) {
            drawer.classList.remove('open');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
          }
        }
      });
    }
  }

  /**
   * Mobile Sticky Bar Scroll Controller
   */
  function initMobileStickyBar() {
    const stickyBar = document.getElementById('mobile-sticky-bar');
    if (!stickyBar) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY || window.pageYOffset;
          const heroEl = document.querySelector('.hero-section');
          const heroHeight = heroEl ? heroEl.offsetHeight : 400;
          
          if (scrollY > heroHeight * 0.65 && !LandingState.isModalOpen) {
            stickyBar.classList.add('visible');
          } else {
            stickyBar.classList.remove('visible');
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // Resilient Execution across all loading states
  function initAll() {
    initROICalculator();
    initProductTabs();
    initBookingModal();
    initFAQ();
    initMobileMenu();
    initMobileStickyBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

})();
