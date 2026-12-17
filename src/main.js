import 'lenis/dist/lenis.css';
import './styles.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initMorphEngine } from './morph-engine.js';

gsap.registerPlugin(ScrollTrigger);

// Configurações do Campeonato — atualize aqui quando tiver os links finais
const CONFIG = {
  WHATSAPP_GROUP_URL: 'https://chat.whatsapp.com/SEU_LINK_DO_GRUPO_AQUI',
  META_PIXEL_ID: '',
  LEAD_WEBHOOK_URL: '',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const morphEngine = initMorphEngine();

// Meta Pixel opcional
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
// 1. LENIS SMOOTH SCROLL SYNCED WITH GSAP
// ==========================================
let lenis = null;
if (!prefersReducedMotion) {
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.3,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

function smoothScrollTo(target) {
  if (lenis) {
    lenis.scrollTo(target, { offset: 0 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else if (target) {
    target.scrollIntoView({ behavior: 'smooth' });
  }
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const el = document.querySelector(link.getAttribute('href'));
    if (el) {
      e.preventDefault();
      smoothScrollTo(el);
    }
  });
});

// ==========================================
// 2. PINNED HERO: CLIP-PATH MORPH + SPLIT PARALLAX
// ==========================================
const mm = gsap.matchMedia();

mm.add('(min-width: 960px)', () => {
  if (prefersReducedMotion) return;

  const heroTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: '+=130%',
      pin: true,
      scrub: 1,
      anticipatePin: 1,
    },
  });

  heroTl
    .to('#hero-mask', { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
    .to('#hero-img', { scale: 1.0, ease: 'none' }, 0)
    .to('#hero-scrim', { backgroundColor: 'rgba(5,5,6,0.42)', ease: 'none' }, 0)
    .to('#hero-line-1', { xPercent: -28, ease: 'none' }, 0)
    .to('#hero-line-2', { xPercent: 28, ease: 'none' }, 0)
    .to('#hero-rail', { yPercent: 100, ease: 'none' }, 0.35);

  // ==========================================
  // 3. HORIZONTAL PINNED GALLERY (CATEGORIES) + SNAP
  // ==========================================
  const track = document.getElementById('horiz-track');
  if (track) {
    const horizTween = gsap.to(track, {
      xPercent: -66.666666,
      ease: 'none',
      scrollTrigger: {
        trigger: '#categorias',
        start: 'top top',
        end: '+=2200',
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        snap: {
          snapTo: [0, 0.5, 1],
          duration: { min: 0.25, max: 0.6 },
          delay: 0.1,
          ease: 'power2.inOut',
        },
      },
    });

    // Subtle inner image parallax while scrolling horizontally
    document.querySelectorAll('.h-img-parallax').forEach((img) => {
      gsap.to(img, {
        scale: 1.0,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.h-panel'),
          containerAnimation: horizTween,
          start: 'left right',
          end: 'right left',
          scrub: true,
        },
      });
    });
  }
});

// ==========================================
// 4. FULL-VIEWPORT PINNED 3D MORPHING PRIZES + SNAP
// ==========================================
const slides = Array.from(document.querySelectorAll('.prize-slide'));
const jumpBtns = Array.from(document.querySelectorAll('.prize-jump'));
const counterEl = document.getElementById('prize-counter');
const instructionEl = document.getElementById('prize-instruction');
const railFill = document.getElementById('prize-rail-fill');

const INSTRUCTIONS = [
  'Role para transformar em 3D',
  'Role para revelar o iPhone 360°',
  'Arraste o iPhone para girar 360°',
  '10 vagas oficiais com @drpablomelo',
];

let currentSlide = 0;

function activateSlide(idx) {
  if (idx === currentSlide) return;
  currentSlide = idx;
  slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
  jumpBtns.forEach((b, i) => {
    const active = i === idx;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
  if (counterEl) counterEl.textContent = `0${idx + 1} de 04`;
  if (instructionEl) instructionEl.textContent = INSTRUCTIONS[idx] || '';
}

const prizeTrigger = ScrollTrigger.create({
  trigger: '#premios',
  start: 'top top',
  end: '+=3000',
  pin: true,
  scrub: 1,
  anticipatePin: 1,
  snap: prefersReducedMotion
    ? false
    : {
        snapTo: [0, 1 / 3, 2 / 3, 1],
        duration: { min: 0.25, max: 0.55 },
        delay: 0.08,
        ease: 'power2.inOut',
      },
  onUpdate: (self) => {
    morphEngine.setProgress(self.progress);
    const idx = Math.min(3, Math.round(self.progress * 3));
    activateSlide(idx);
    if (railFill) {
      railFill.style.inlineSize = `${Math.max(25, self.progress * 100)}%`;
    }
  },
});

// Clickable chapter jump buttons
jumpBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.jump || 0);
    const targetY = prizeTrigger.start + (prizeTrigger.end - prizeTrigger.start) * (idx / 3);
    smoothScrollTo(targetY);
  });
});

// ==========================================
// 5. DRAMATIC PARALLAX ON BIO PORTRAIT (SEPARATE FROM CSS WATERMARK)
// ==========================================
if (!prefersReducedMotion) {
  const bioFrame = document.getElementById('bio-parallax');
  if (bioFrame) {
    gsap.fromTo(
      bioFrame,
      { y: -60 },
      {
        y: 60,
        ease: 'none',
        scrollTrigger: {
          trigger: '#sobre',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }
}

// ==========================================
// 6. CATEGORY PICKER -> PRE-SELECT FORM RADIO
// ==========================================
document.querySelectorAll('.pick-cat').forEach((btn) => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.pick;
    const radio = document.querySelector(`input[name="category"][value="${val}"]`);
    if (radio) radio.checked = true;
    const formSec = document.getElementById('inscricao');
    if (formSec) smoothScrollTo(formSec);
  });
});

// ==========================================
// 7. ACCESSIBLE SIGNUP FORM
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
  errors.category.textContent = selected ? '' : 'Escolha sua categoria.';
  return selected;
}

function validatePlatform() {
  const selected = platformRadios.some((r) => r.checked);
  errors.platform.textContent = selected ? '' : 'Escolha a plataforma principal.';
  return selected;
}

function validateRules() {
  if (!acceptRulesInput.checked) {
    setFieldError(acceptRulesInput, errors.rules, 'Aceite as regras para participar.');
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

categoryRadios.forEach((r) => r.addEventListener('change', () => { errors.category.textContent = ''; }));
platformRadios.forEach((r) => r.addEventListener('change', () => { errors.platform.textContent = ''; }));
acceptRulesInput.addEventListener('change', () => { if (acceptRulesInput.checked) setFieldError(acceptRulesInput, errors.rules, ''); });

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
  catLine.textContent = `Categoria: ${selectedCategory}. `;

  const waLink = document.createElement('a');
  waLink.href = CONFIG.WHATSAPP_GROUP_URL;
  waLink.target = '_blank';
  waLink.rel = 'noopener noreferrer';
  waLink.textContent = 'Entrar agora na Comunidade Oficial do WhatsApp';

  statusBox.append(strongTitle, document.createElement('br'), catLine, document.createElement('br'), waLink);
  submitBtn.textContent = 'Inscrição confirmada';

  if (!CONFIG.WHATSAPP_GROUP_URL.includes('SEU_LINK_DO_GRUPO_AQUI')) {
    setTimeout(() => {
      window.location.href = CONFIG.WHATSAPP_GROUP_URL;
    }, 1200);
  }
});
