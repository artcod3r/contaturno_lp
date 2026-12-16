/**
 * Conta Turno — Landing Page Interactive Logic
 * Config: Atualize GOOGLE_PLAY_URL quando o app estiver publicado na loja.
 */
const GOOGLE_PLAY_URL = 'https://play.google.com/store/apps/details?id=br.com.artcoder.conta_turno';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const pctFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Analytics helper (GA4 via GTM dataLayer)
function trackEvent(eventName, params = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });
}

function getSalaryBracket(salary) {
  if (salary <= 1600) return 'ate_1600';
  if (salary <= 2500) return '1601_2500';
  if (salary <= 4000) return '2501_4000';
  if (salary <= 7000) return '4001_7000';
  return 'acima_7000';
}

// 1. Mobile Navigation
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  if (!toggleBtn || !mobileMenu) return;

  const setMenuState = (open) => {
    toggleBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('hidden', !open);
    if (iconOpen && iconClose) {
      iconOpen.classList.toggle('hidden', open);
      iconClose.classList.toggle('hidden', !open);
    }
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isExpanded);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenuState(false);
  });
}

// 2. Hero Mockup Live Chronometer
function initHeroChronometer() {
  const timerEl = document.getElementById('hero-live-timer');
  if (!timerEl) return;

  // Starts at 08:24:12 (matching 08:00-12:00 + 13:00-17:24 active shift)
  let totalSeconds = 8 * 3600 + 24 * 60 + 12;

  const pad = (n) => String(n).padStart(2, '0');

  setInterval(() => {
    totalSeconds += 1;
    const h = Math.floor(totalSeconds / 3600) % 24;
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    timerEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  }, 1000);
}

// 3. Simulador "Fim da 6x1"
function initSimulator() {
  const salaryInput = document.getElementById('sim-salary');
  const currentSelect = document.getElementById('sim-current-journey');
  const targetSelect = document.getElementById('sim-target-journey');
  const presetButtons = document.querySelectorAll('[data-sim-preset]');

  if (!salaryInput || !currentSelect || !targetSelect) return;

  const els = {
    currentNormal: document.getElementById('res-current-normal'),
    currentHe50: document.getElementById('res-current-he50'),
    currentHe100: document.getElementById('res-current-he100'),
    currentNight: document.getElementById('res-current-night'),
    targetNormal: document.getElementById('res-target-normal'),
    targetHe50: document.getElementById('res-target-he50'),
    targetHe100: document.getElementById('res-target-he100'),
    targetNight: document.getElementById('res-target-night'),
    gainBadge: document.getElementById('sim-gain-badge'),
    alertTitle: document.getElementById('sim-alert-title'),
    alertBody: document.getElementById('sim-alert-body'),
    alertBox: document.getElementById('sim-alert-box'),
  };

  // Parse Brazilian currency string or raw numbers into float
  function parseSalary(raw) {
    const cleaned = raw.replace(/[^\d,]/g, '').replace(',', '.');
    const val = parseFloat(cleaned);
    return Number.isFinite(val) && val > 0 ? val : 0;
  }

  // Format input as user types (keeps cursor natural with digits)
  function formatCurrencyInput(value) {
    const digits = value.replace(/\D/g, '');
    if (!digits) return '';
    const cents = parseInt(digits, 10) / 100;
    return cents.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function calcRates(salary, divisor) {
    const normal = salary / divisor;
    const he50 = normal * 1.5;
    const he100 = normal * 2.0;
    // Hora noturna efetiva: +20% adicional * redução ficta (60 / 52.5 = 8/7)
    const night = normal * 1.2 * (60 / 52.5);
    return { normal, he50, he100, night };
  }

  function updateSimulator() {
    const salary = parseSalary(salaryInput.value);
    const currentDivisor = parseInt(currentSelect.value, 10);
    const targetDivisor = parseInt(targetSelect.value, 10);

    const curr = calcRates(salary, currentDivisor);
    const targ = calcRates(salary, targetDivisor);

    if (els.currentNormal) els.currentNormal.textContent = brlFormatter.format(curr.normal);
    if (els.currentHe50) els.currentHe50.textContent = brlFormatter.format(curr.he50);
    if (els.currentHe100) els.currentHe100.textContent = brlFormatter.format(curr.he100);
    if (els.currentNight) els.currentNight.textContent = brlFormatter.format(curr.night);

    if (els.targetNormal) els.targetNormal.textContent = brlFormatter.format(targ.normal);
    if (els.targetHe50) els.targetHe50.textContent = brlFormatter.format(targ.he50);
    if (els.targetHe100) els.targetHe100.textContent = brlFormatter.format(targ.he100);
    if (els.targetNight) els.targetNight.textContent = brlFormatter.format(targ.night);

    const pctDiff = ((targ.normal - curr.normal) / (curr.normal || 1)) * 100;
    const he50Diff = targ.he50 - curr.he50;
    const he100Diff = targ.he100 - curr.he100;

    if (currentDivisor === targetDivisor) {
      if (els.gainBadge) {
        els.gainBadge.textContent = 'Mesmo divisor';
        els.gainBadge.className =
          'inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums';
      }
      if (els.alertTitle) {
        els.alertTitle.textContent = 'Selecione uma nova jornada diferente para comparar';
      }
      if (els.alertBody) {
        els.alertBody.textContent =
          'Escolha acima sua jornada atual (ex: 44h — Divisor 220) e compare com a nova escala de 42h ou 40h semanais para ver a diferença real no seu holerite.';
      }
      return;
    }

    const sign = pctDiff >= 0 ? '+' : '';
    if (els.gainBadge) {
      els.gainBadge.textContent = `${sign}${pctFormatter.format(pctDiff)}% por hora`;
      els.gainBadge.className =
        pctDiff >= 0
          ? 'inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 tabular-nums'
          : 'inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 tabular-nums';
    }

    if (els.alertTitle && els.alertBody) {
      if (pctDiff > 0) {
        els.alertTitle.textContent = `Sua hora trabalhada valoriza +${pctFormatter.format(pctDiff)}% na transição`;
        els.alertBody.innerHTML =
          `Na mudança do divisor <strong>${currentDivisor}</strong> para <strong>${targetDivisor}</strong>, cada hora extra 50% sobe <strong>+${brlFormatter.format(he50Diff)}</strong> (e <strong>+${brlFormatter.format(he100Diff)}</strong> na hora extra 100%). ` +
          `Se o RH mantiver o divisor ${currentDivisor} no seu holerite, você perde dinheiro todo mês.`;
      } else {
        els.alertTitle.textContent = `Comparação entre divisor ${currentDivisor} e divisor ${targetDivisor}`;
        els.alertBody.textContent =
          `Com o divisor ${targetDivisor}, o valor base da hora fica em ${brlFormatter.format(targ.normal)} e a hora extra 50% em ${brlFormatter.format(targ.he50)}.`;
      }
    }
  }

  let simDebounce;
  function trackSimulatorCalculation() {
    clearTimeout(simDebounce);
    simDebounce = setTimeout(() => {
      const salary = parseSalary(salaryInput.value);
      trackEvent('simulator_calculate', {
        current_divisor: parseInt(currentSelect.value, 10),
        target_divisor: parseInt(targetSelect.value, 10),
        salary_bracket: getSalaryBracket(salary),
      });
    }, 800);
  }

  salaryInput.addEventListener('input', (e) => {
    const formatted = formatCurrencyInput(e.target.value);
    e.target.value = formatted;
    updateSimulator();
    trackSimulatorCalculation();
  });

  currentSelect.addEventListener('change', () => {
    updateSimulator();
    trackSimulatorCalculation();
  });

  targetSelect.addEventListener('change', () => {
    updateSimulator();
    trackSimulatorCalculation();
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const [curr, targ] = btn.dataset.simPreset.split(':');
      currentSelect.value = curr;
      targetSelect.value = targ;
      presetButtons.forEach((b) => {
        b.classList.remove('bg-slate-900', 'text-white', 'border-slate-900');
        b.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
      });
      btn.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');
      btn.classList.add('bg-slate-900', 'text-white', 'border-slate-900');
      updateSimulator();
      trackEvent('simulator_preset_click', {
        preset: btn.dataset.simPreset,
        current_divisor: parseInt(curr, 10),
        target_divisor: parseInt(targ, 10),
      });
    });
  });

  // Initial calculation
  updateSimulator();
}

// 4. Google Play CTA Handling (Pre-launch / Live URL switch)
function initStoreCtas() {
  const ctaButtons = document.querySelectorAll('[data-play-cta]');
  const toast = document.getElementById('store-toast');
  let toastTimeout;

  ctaButtons.forEach((btn) => {
    const location = btn.dataset.ctaLocation || 'unknown';

    if (GOOGLE_PLAY_URL) {
      btn.setAttribute('href', GOOGLE_PLAY_URL);
      btn.setAttribute('target', '_blank');
      btn.setAttribute('rel', 'noopener noreferrer');
      btn.addEventListener('click', () => {
        trackEvent('cta_google_play_click', {
          cta_location: location,
          store_live: true,
        });
      });
      return;
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      trackEvent('cta_google_play_click', {
        cta_location: location,
        store_live: false,
      });
      if (!toast) return;
      toast.classList.remove('hidden', 'opacity-0', 'translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');

      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.classList.add('hidden'), 200);
      }, 4500);
    });
  });
}

// 5. LGPD Consent Banner (Google Consent Mode v2)
function initConsentBanner() {
  const banner = document.getElementById('consent-banner');
  const acceptBtn = document.getElementById('consent-accept');
  const rejectBtn = document.getElementById('consent-reject');

  if (!banner || !acceptBtn || !rejectBtn) return;

  let saved = null;
  try {
    saved = localStorage.getItem('ct_consent');
  } catch (e) {}

  if (!saved) {
    banner.classList.remove('hidden');
  }

  function applyConsent(status) {
    try {
      localStorage.setItem('ct_consent', status);
    } catch (e) {}

    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: status,
      });
    }

    trackEvent('consent_update', { consent_status: status });
    banner.classList.add('hidden');
  }

  acceptBtn.addEventListener('click', () => applyConsent('granted'));
  rejectBtn.addEventListener('click', () => applyConsent('denied'));
}

// 6. Engagement Tracking (Sections, FAQ, Outbound/Support)
function initEngagementTracking() {
  // Simulator CTA in Hero
  const simCta = document.querySelector('[data-cta-simulator]');
  if (simCta) {
    simCta.addEventListener('click', () => {
      trackEvent('cta_simulator_scroll', { cta_location: 'hero' });
    });
  }

  // FAQ Accordion opens
  document.querySelectorAll('#faq details').forEach((detailsEl) => {
    detailsEl.addEventListener('toggle', () => {
      if (!detailsEl.open) return;
      const summary = detailsEl.querySelector('summary span');
      trackEvent('faq_open', {
        faq_question: summary ? summary.textContent.trim() : 'unknown',
      });
    });
  });

  // Contact / Outbound links
  document.querySelectorAll('a[href^="mailto:"], a[href*="artcoder.com.br"]').forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('contact_click', {
        link_url: link.getAttribute('href'),
      });
    });
  });

  // Section visibility (once per page load)
  if ('IntersectionObserver' in window) {
    const seenSections = new Set();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!id || seenSections.has(id)) return;
          seenSections.add(id);
          trackEvent('section_view', { section_id: id });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    ['simulador', 'funcionalidades', 'auditoria-pdf', 'planos', 'faq'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroChronometer();
  initSimulator();
  initStoreCtas();
  initConsentBanner();
  initEngagementTracking();
});
