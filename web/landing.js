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
        const confirmationSummary = document.getElementById('confirm-summary-details');

        if (confirmationSummary) {
          confirmationSummary.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Código de Cita:</span>
              <strong style="color:var(--primary); font-family:var(--font-display);">${bookingId}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
              <span style="color:var(--text-muted);">Empresa:</span>
              <strong>${escapeHtml(company)}</strong>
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
      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.contains('open');
        drawer.classList.toggle('open', !isOpen);
        menuBtn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
      });

      drawer.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          drawer.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  // DOM Content Loaded Execution
  document.addEventListener('DOMContentLoaded', () => {
    initROICalculator();
    initProductTabs();
    initBookingModal();
    initFAQ();
    initMobileMenu();
  });

})();
