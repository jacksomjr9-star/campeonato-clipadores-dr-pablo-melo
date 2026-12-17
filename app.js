import { initMorphStage } from './morph-stage.js';

// Configurações do Campeonato — atualize aqui quando tiver os links finais
const CONFIG = {
  WHATSAPP_GROUP_URL: 'https://chat.whatsapp.com/SEU_LINK_DO_GRUPO_AQUI',
  META_PIXEL_ID: '',
  LEAD_WEBHOOK_URL: '',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const morphStage = initMorphStage();

// Inicializa o Meta Pixel se o ID estiver preenchido
if (CONFIG.META_PIXEL_ID) {
  !(function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = !0;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = !0;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', CONFIG.META_PIXEL_ID);
  window.fbq('track', 'PageView');
}

// ==========================================
// 1. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER
// ==========================================
const hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
const hasLenis = typeof window.Lenis !== 'undefined';

if (hasGsap) {
  window.gsap.registerPlugin(window.ScrollTrigger);
}

if (hasLenis && !prefersReducedMotion) {
  const lenis = new window.Lenis({
    duration: 1.05,
    smoothWheel: true,
    wheelMultiplier: 0.95,
  });

  if (hasGsap) {
    lenis.on('scroll', window.ScrollTrigger.update);
    window.gsap.ticker.add((time) => lenis.raf(time * 1000));
    window.gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  // Smooth anchor links via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -72 });
      }
    });
  });
}

// ==========================================
// 2. STICKY SCROLL + THREE.JS MORPH ON SCROLL
// ==========================================
const STEP_META = [
  { label: '1º colocado', value: 'R$ 10.000', hint: 'Morph 3D ativo na rolagem' },
  { label: '2º colocado', value: 'R$ 5.000', hint: 'Morph 3D ativo na rolagem' },
  { label: '3º colocado', value: '1 iPhone novo', hint: 'Arraste o iPhone para girar 360°' },
  { label: 'Top 10 geral', value: 'Contrato garantido', hint: '10 vagas oficiais com @drpablomelo' },
];

const chapters = Array.from(document.querySelectorAll('.chapter'));
const stageLabel = document.getElementById('stage-step-label');
const stageValue = document.getElementById('stage-value');
const stageHint = document.getElementById('stage-hint');
const stageDots = Array.from(document.querySelectorAll('.sdot'));

function setActiveStep(idx) {
  const clamped = Math.max(0, Math.min(STEP_META.length - 1, idx));
  const meta = STEP_META[clamped];
  if (stageLabel) stageLabel.textContent = meta.label;
  if (stageValue) stageValue.textContent = meta.value;
  if (stageHint) stageHint.textContent = meta.hint;

  chapters.forEach((ch, i) => ch.classList.toggle('is-active', i === clamped));
  stageDots.forEach((dot, i) => dot.classList.toggle('active', i === clamped));
}

if (hasGsap) {
  const showcaseEl = document.getElementById('premios');
  if (showcaseEl) {
    window.ScrollTrigger.create({
      trigger: showcaseEl,
      start: 'top center',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        morphStage.setProgress(self.progress);
        const stepIdx = Math.min(3, Math.floor(self.progress * 4));
        setActiveStep(stepIdx);
      },
    });
  }

  // Multi-layer Parallax Scrolling via GSAP ScrollTrigger
  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || '0');
      window.gsap.to(el, {
        y: () => speed * 140,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  }
}

// ==========================================
// 3. FORMULÁRIO DE INSCRIÇÃO ACESSÍVEL
// ==========================================
const form = document.getElementById('signup-form');
const submitBtn = document.getElementById('submit-btn');
const statusBox = document.getElementById('form-status');

const fullNameInput = document.getElementById('full-name');
const whatsappInput = document.getElementById('whatsapp');
const handleInput = document.getElementById('handle');
const acceptRulesInput = document.getElementById('accept-rules');
const categoryRadios = Array.from(document.querySelectorAll('input[name="category"]'));
const platformRadios = Array.from(document.querySelectorAll('input[name="platform"]'));

const errors = {
  fullName: document.getElementById('full-name-error'),
  whatsapp: document.getElementById('whatsapp-error'),
  handle: document.getElementById('handle-error'),
  category: document.getElementById('category-error'),
  platform: document.getElementById('platform-error'),
  rules: document.getElementById('rules-error'),
};

function setFieldError(input, errorEl, message) {
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
  } else {
    input.removeAttribute('aria-invalid');
    errorEl.textContent = '';
  }
}

function validateName() {
  if (fullNameInput.value.trim().length < 3) {
    setFieldError(fullNameInput, errors.fullName, 'Digite seu nome completo.');
    return false;
  }
  setFieldError(fullNameInput, errors.fullName, '');
  return true;
}

function validateWhatsapp() {
  const digits = whatsappInput.value.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    setFieldError(whatsappInput, errors.whatsapp, 'Digite um WhatsApp válido com DDD.');
    return false;
  }
  setFieldError(whatsappInput, errors.whatsapp, '');
  return true;
}

function validateHandle() {
  if (handleInput.value.trim().length < 2) {
    setFieldError(handleInput, errors.handle, 'Informe o @ do seu perfil.');
    return false;
  }
  setFieldError(handleInput, errors.handle, '');
  return true;
}

function validateCategory() {
  const selected = categoryRadios.some((r) => r.checked);
  errors.category.textContent = selected ? '' : 'Escolha sua categoria de participação.';
  return selected;
}

function validatePlatform() {
  const selected = platformRadios.some((r) => r.checked);
  errors.platform.textContent = selected ? '' : 'Escolha a plataforma principal.';
  return selected;
}

function validateRules() {
  if (!acceptRulesInput.checked) {
    setFieldError(acceptRulesInput, errors.rules, 'Você precisa aceitar as regras para participar.');
    return false;
  }
  setFieldError(acceptRulesInput, errors.rules, '');
  return true;
}

[
  [fullNameInput, validateName, errors.fullName],
  [whatsappInput, validateWhatsapp, errors.whatsapp],
  [handleInput, validateHandle, errors.handle],
].forEach(([input, validator, errorEl]) => {
  let touched = false;
  input.addEventListener('blur', () => {
    if (input.value.trim() !== '') touched = true;
    if (touched) validator();
  });
  input.addEventListener('input', () => {
    if (input.getAttribute('aria-invalid') === 'true') validator();
    else errorEl.textContent = '';
  });
});

categoryRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    errors.category.textContent = '';
  });
});

platformRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    errors.platform.textContent = '';
  });
});

acceptRulesInput.addEventListener('change', () => {
  if (acceptRulesInput.checked) setFieldError(acceptRulesInput, errors.rules, '');
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const honeypot = document.getElementById('company-website');
  if (honeypot && honeypot.value.trim() !== '') return;

  const checks = [
    [validateName(), fullNameInput],
    [validateWhatsapp(), whatsappInput],
    [validateHandle(), handleInput],
    [validateCategory(), categoryRadios[0]],
    [validatePlatform(), platformRadios[0]],
    [validateRules(), acceptRulesInput],
  ];

  const firstInvalid = checks.find(([ok]) => !ok);
  if (firstInvalid) {
    firstInvalid[1].focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Confirmando inscrição...';

  const selectedCategory = categoryRadios.find((r) => r.checked)?.value || '';
  const selectedPlatform = platformRadios.find((r) => r.checked)?.value || '';

  const payload = {
    nome: fullNameInput.value.trim(),
    whatsapp: whatsappInput.value.trim(),
    handle: handleInput.value.trim().startsWith('@')
      ? handleInput.value.trim()
      : `@${handleInput.value.trim()}`,
    categoria: selectedCategory,
    plataforma: selectedPlatform,
    inscrito_em: new Date().toISOString(),
  };

  if (CONFIG.LEAD_WEBHOOK_URL) {
    try {
      await fetch(CONFIG.LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Continua para o WhatsApp
    }
  }

  if (typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', { content_name: 'Campeonato Clipadores Dr Pablo Melo' });
  }

  statusBox.hidden = false;
  statusBox.textContent = '';

  const strongTitle = document.createElement('strong');
  strongTitle.textContent = `Inscrição confirmada, ${payload.nome}.`;

  const catLine = document.createElement('span');
  catLine.textContent = `Categoria selecionada: ${selectedCategory}. `;

  const waLink = document.createElement('a');
  waLink.href = CONFIG.WHATSAPP_GROUP_URL;
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  waLink.textContent = 'Entrar agora na Comunidade Oficial do WhatsApp';

  statusBox.append(
    strongTitle,
    document.createElement('br'),
    catLine,
    document.createElement('br'),
    waLink
  );

  submitBtn.textContent = 'Inscrição confirmada';

  if (!CONFIG.WHATSAPP_GROUP_URL.includes('SEU_LINK_DO_GRUPO_AQUI')) {
    setTimeout(() => {
      window.location.href = CONFIG.WHATSAPP_GROUP_URL;
    }, 1200);
  }
});
