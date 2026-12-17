import { initPrizeScenes } from './prize-scenes.js';

// Configurações do Campeonato — atualize aqui quando tiver os links finais
const CONFIG = {
  WHATSAPP_GROUP_URL: 'https://chat.whatsapp.com/SEU_LINK_DO_GRUPO_AQUI',
  META_PIXEL_ID: '',
  LEAD_WEBHOOK_URL: '',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js-ready');
initPrizeScenes();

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
// 1. SCROLL REVEAL
// ==========================================
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// ==========================================
// 2. CATEGORY SWITCHER + EDITORIAL TIMELINE CANVAS
// ==========================================
let activeMode = 'editado';
const switchBtns = Array.from(document.querySelectorAll('.cat-switch-btn'));
const catPanels = Array.from(document.querySelectorAll('[data-cat-panel]'));
const boardTitle = document.getElementById('board-title');

switchBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    activeMode = btn.dataset.mode || 'editado';
    switchBtns.forEach((b) => {
      const isAct = b === btn;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });
    catPanels.forEach((p) => {
      p.classList.toggle('active', p.dataset.catPanel === activeMode);
    });
    if (boardTitle) {
      boardTitle.textContent =
        activeMode === 'novo'
          ? 'Fluxo de Clip Novo (Edição Original)'
          : 'Fluxo de Vídeo Já Editado';
    }
  });
});

(function initEditorialTimeline() {
  const canvas = document.getElementById('timeline-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let playhead = 0;
  const barCount = 42;

  function draw(now) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle vertical beat lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const tracks =
      activeMode === 'novo'
        ? [
            { y: 34, h: 36, label: 'MATERIAL BRUTO', color: '#ffffff', segs: [[18, 120], [148, 130], [288, 110], [408, 112]] },
            { y: 88, h: 32, label: 'LEGENDA + GANCHO', color: '#ff4d00', segs: [[18, 70], [98, 95], [204, 115], [330, 185]] },
            { y: 136, h: 28, label: 'TRILHA & CORTES', color: '#b5b1aa', segs: [[24, 160], [196, 145], [352, 160]] },
          ]
        : [
            { y: 34, h: 42, label: 'VÍDEO PRONTO 9:16', color: '#ff4d00', segs: [[18, 504]] },
            { y: 94, h: 32, label: 'CAPA + TÍTULO VIRAL', color: '#ffffff', segs: [[18, 160], [190, 330]] },
            { y: 140, h: 26, label: 'POSTAGEM + HASHTAG', color: '#b5b1aa', segs: [[18, 504]] },
          ];

    tracks.forEach((tr) => {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(12, tr.y, w - 24, tr.h);
      tr.segs.forEach(([sx, sw]) => {
        ctx.fillStyle = tr.color === '#ff4d00' ? 'rgba(255,77,0,0.22)' : 'rgba(255,255,255,0.08)';
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 1.5;
        ctx.fillRect(sx, tr.y + 4, sw, tr.h - 8);
        ctx.strokeRect(sx, tr.y + 4, sw, tr.h - 8);
      });
      ctx.fillStyle = '#b5b1aa';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(tr.label, 16, tr.y - 6);
    });

    // Audio waveform bars at bottom
    const t = now * 0.003;
    const baseY = 248;
    const gap = (w - 36) / barCount;
    for (let i = 0; i < barCount; i++) {
      const wave = Math.abs(Math.sin(t + i * 0.34) * Math.cos(t * 0.55 + i * 0.2));
      const bh = 8 + wave * 46;
      ctx.fillStyle = i % 3 === 0 ? '#ff4d00' : '#f7f4ef';
      ctx.fillRect(18 + i * gap, baseY - bh, gap - 4, bh);
    }

    if (!prefersReducedMotion) {
      playhead = (playhead + 1.6) % (w - 36);
    }
    const px = 18 + playhead;
    ctx.strokeStyle = '#ff4d00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 12);
    ctx.lineTo(px, h - 12);
    ctx.stroke();

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// ==========================================
// 3. SIMULADOR DE PATENTE & VIEWS
// ==========================================
const viewsSlider = document.getElementById('views-slider');
const viewsValue = document.getElementById('sim-views-value');
const rankName = document.getElementById('sim-rank-name');
const progressFill = document.getElementById('sim-progress-fill');
const tiers = Array.from(document.querySelectorAll('.tier'));

function updateSimulator() {
  if (!viewsSlider) return;
  const views = Number(viewsSlider.value);
  viewsValue.textContent = `${views.toLocaleString('pt-BR')} views`;

  const pct = Math.min(100, Math.max(4, Math.round((views / 5000000) * 100)));
  if (progressFill) progressFill.style.inlineSize = `${pct}%`;

  if (views >= 3000000) rankName.textContent = 'Zona Top 10 e Contrato';
  else if (views >= 1000000) rankName.textContent = 'Clube do Milhão';
  else if (views >= 500000) rankName.textContent = 'Em Ascensão';
  else if (views >= 100000) rankName.textContent = 'Clipador Validado';
  else rankName.textContent = 'Iniciante';

  tiers.forEach((pill) => {
    const threshold = Number(pill.dataset.threshold || 0);
    pill.classList.toggle('active', views >= threshold);
  });
}

if (viewsSlider) {
  viewsSlider.addEventListener('input', updateSimulator);
  updateSimulator();
}

// ==========================================
// 4. CONFETTI BURST (ORANGE + BLACK + WHITE)
// ==========================================
const confCanvas = document.getElementById('confetti-canvas');
const confCtx = confCanvas ? confCanvas.getContext('2d') : null;
const pieces = [];

function resizeConf() {
  if (!confCanvas) return;
  confCanvas.width = window.innerWidth;
  confCanvas.height = window.innerHeight;
}
resizeConf();
window.addEventListener('resize', resizeConf);

function fireConfetti(x, y) {
  if (!confCtx || prefersReducedMotion) return;
  const colors = ['#ff4d00', '#0d0d0d', '#f7f4ef', '#ff8547'];
  for (let i = 0; i < 65; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 3 + Math.random() * 9;
    pieces.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 3,
      size: 4 + Math.random() * 5,
      alpha: 1,
      color: colors[i % colors.length],
    });
  }
}

function tickConfetti() {
  if (confCtx && confCanvas && pieces.length > 0) {
    confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.alpha -= 0.018;
      if (p.alpha <= 0) {
        pieces.splice(i, 1);
        continue;
      }
      confCtx.globalAlpha = p.alpha;
      confCtx.fillStyle = p.color;
      confCtx.fillRect(p.x, p.y, p.size, p.size);
    }
    confCtx.globalAlpha = 1;
  }
  requestAnimationFrame(tickConfetti);
}
tickConfetti();

// ==========================================
// 5. FORMULÁRIO DE INSCRIÇÃO ACESSÍVEL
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

  const rect = submitBtn.getBoundingClientRect();
  fireConfetti(rect.left + rect.width / 2, rect.top);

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
