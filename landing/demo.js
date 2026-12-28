/**
 * ChronoWork Commercial Demo Controller (Simulated Sales Environment)
 * Runs standalone inside Cloudflare Pages without touching production app/databases.
 */
(function () {
  'use strict';

  function initDemoTabs() {
    const tabBtns = document.querySelectorAll('.demo-tab-btn');
    const panels = document.querySelectorAll('.demo-panel');

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-demo-tab');
        tabBtns.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        panels.forEach((panel) => {
          panel.classList.toggle('active', panel.id === `demo-panel-${target}`);
        });
      });
    });
  }

  function initSimulations() {
    const btnExport = document.getElementById('demo-btn-export');
    const exportFeedback = document.getElementById('demo-export-feedback');
    if (btnExport && exportFeedback) {
      btnExport.addEventListener('click', () => {
        exportFeedback.textContent = 'Simulación lista: Plano CSV generado para 248 colaboradores (HED 1.25x, HEN 1.75x y RN 0.35x) compatible con Siigo Nube y Novasoft.';
        exportFeedback.style.display = 'block';
      });
    }

    const btnDebounce = document.getElementById('demo-btn-run-debounce');
    const bioTbody = document.getElementById('demo-biometric-tbody');
    if (btnDebounce && bioTbody) {
      btnDebounce.addEventListener('click', () => {
        const dupRow = bioTbody.querySelector('tr[data-duplicate="true"]');
        if (dupRow) {
          dupRow.style.background = '#fef2f2';
          dupRow.innerHTML = `
            <td>1001</td>
            <td>Carlos Mendoza</td>
            <td>2026-10-14 07:56:01</td>
            <td>Entrada</td>
            <td><span class="pill-status pill-bad">Descartada (Doble marcación &lt; 3 min)</span></td>
          `;
        }
        btnDebounce.textContent = 'Limpieza Aplicada (1 duplicado depurado)';
        btnDebounce.disabled = true;
        btnDebounce.style.opacity = '0.8';
      });
    }
  }

  function init() {
    initDemoTabs();
    initSimulations();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
