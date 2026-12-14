import { initThreeArena } from './three-scene.js';
import { initPrizeScenes } from './prize-scenes.js';
import { ArenaAudio } from './audio-fx.js';

// Configurações do Campeonato — atualize aqui quando tiver os links finais
const CONFIG = {
  WHATSAPP_GROUP_URL: 'https://chat.whatsapp.com/SEU_LINK_DO_GRUPO_AQUI',
  META_PIXEL_ID: '',
  LEAD_WEBHOOK_URL: '',
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const arena3D = initThreeArena();
initPrizeScenes();
const audio = new ArenaAudio();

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
// 1. AUDIO SFX TOGGLE
// ==========================================
const audioBtn = document.getElementById('audio-toggle');
const audioLabel = document.getElementById('audio-label');
if (audioBtn) {
  audioBtn.addEventListener('click', () => {
    const isOn = audio.toggle();
    audioBtn.setAttribute('aria-pressed', String(isOn));
    if (audioLabel) audioLabel.textContent = isOn ? 'SFX ON' : 'SFX OFF';
    arena3D.triggerBurst(isOn ? 0x00f0ff : 0xff2e93);
  });
}

// ==========================================
// 2. HTML5 2D PARTICLE BURST ENGINE
// ==========================================
const fxCanvas = document.getElementById('fx-canvas');
const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
const fxParticles = [];

function resizeFx() {
  if (!fxCanvas) return;
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
resizeFx();
window.addEventListener('resize', resizeFx);

function spawnSparks(x, y, count = 42, colors = ['#ffd043', '#00f0ff', '#ff2e93']) {
  if (!fxCtx || prefersReducedMotion) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 8.5;
    fxParticles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 2 + Math.random() * 3.5,
      alpha: 1,
      color: colors[i % colors.length],
    });
  }
}

function tickFx() {
  if (fxCtx && fxCanvas) {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    for (let i = fxParticles.length - 1; i >= 0; i--) {
      const p = fxParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.alpha -= 0.02;
      if (p.alpha <= 0) {
        fxParticles.splice(i, 1);
        continue;
      }
      fxCtx.globalAlpha = p.alpha;
      fxCtx.fillStyle = p.color;
      fxCtx.fillRect(p.x, p.y, p.size, p.size);
    }
    fxCtx.globalAlpha = 1;
  }
  requestAnimationFrame(tickFx);
}
tickFx();

// ==========================================
// 3. LIVE HTML5 VIDEO TIMELINE CANVAS
// ==========================================
(function initTimelineVisualizer() {
  const canvas = document.getElementById('timeline-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let playhead = 0;
  const barCount = 46;

  function draw(now) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    const tracks = [
      { y: 42, h: 46, label: 'VIDEO 9:16', color: '#00f0ff', segs: [[18, 170], [200, 140], [352, 185]] },
      { y: 108, h: 38, label: 'LEGENDA DINAMICA', color: '#ffd043', segs: [[26, 95], [130, 110], [250, 130], [392, 135]] },
      { y: 166, h: 32, label: 'SFX & GANCHO', color: '#ff2e93', segs: [[18, 65], [198, 52], [350, 74]] },
    ];

    tracks.forEach((tr) => {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(10, tr.y, w - 20, tr.h);

      tr.segs.forEach(([sx, sw]) => {
        ctx.fillStyle = `${tr.color}28`;
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = 1.5;
        ctx.fillRect(sx, tr.y + 4, sw, tr.h - 8);
        ctx.strokeRect(sx, tr.y + 4, sw, tr.h - 8);
      });

      ctx.fillStyle = '#b0bcd8';
      ctx.font = '700 10px Orbitron, sans-serif';
      ctx.fillText(tr.label, 16, tr.y - 6);
    });

    const t = now * 0.003;
    const baseY = 278;
    const gap = (w - 36) / barCount;
    for (let i = 0; i < barCount; i++) {
      const wave = Math.abs(Math.sin(t + i * 0.35) * Math.cos(t * 0.6 + i * 0.18));
      const bh = 10 + wave * 52;
      ctx.fillStyle = i % 3 === 0 ? '#ffd043' : i % 2 === 0 ? '#00f0ff' : '#ff2e93';
      ctx.fillRect(18 + i * gap, baseY - bh, gap - 4, bh);
    }

    if (!prefersReducedMotion) {
      playhead = (playhead + 1.8) % (w - 36);
    }
    const px = 18 + playhead;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, 16);
    ctx.lineTo(px, h - 16);
    ctx.stroke();

    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.moveTo(px - 6, 12);
    ctx.lineTo(px + 6, 12);
    ctx.lineTo(px, 22);
    ctx.closePath();
    ctx.fill();

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();

// ==========================================
// 4. SCROLL REVEAL + PARALLAX + HUD XP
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
  { threshold: 0.12 }
);

document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
const hudLevel = document.getElementById('hud-level');
const hudXp = document.getElementById('hud-xp');
const hudFill = document.getElementById('hud-bar-fill');
const hudBar = document.getElementById('hud-progressbar');

let bonusXp = 0;

function updateHudAndParallax() {
  const scrollY = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

  const totalXp = Math.min(1000, Math.round(ratio * 750) + bonusXp);
  const pct = Math.max(8, Math.round((totalXp / 1000) * 100));

  if (hudFill) hudFill.style.inlineSize = `${pct}%`;
  if (hudXp) hudXp.textContent = `${totalXp} / 1000 XP`;
  if (hudBar) hudBar.setAttribute('aria-valuenow', String(pct));

  if (hudLevel) {
    if (totalXp >= 850) hudLevel.textContent = 'LVL 04 // ELITE TOP 10';
    else if (totalXp >= 550) hudLevel.textContent = 'LVL 03 // MILIONARIO';
    else if (totalXp >= 250) hudLevel.textContent = 'LVL 02 // CLIPADOR';
    else hudLevel.textContent = 'LVL 01 // RECRUTA';
  }

  if (!prefersReducedMotion && window.innerWidth >= 768) {
    for (const el of parallaxEls) {
      const speed = parseFloat(el.dataset.parallax || '0');
      const offset = scrollY * speed * 0.2;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  }
}

window.addEventListener('scroll', () => requestAnimationFrame(updateHudAndParallax), { passive: true });
updateHudAndParallax();

// ==========================================
// 5. SPOTLIGHT + 3D TILT + MAGNETIC BUTTONS
// ==========================================
if (!prefersReducedMotion) {
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);

      if (card.classList.contains('tilt-card') && window.innerWidth >= 768) {
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      }
    });
    card.addEventListener('pointerleave', () => {
      if (card.classList.contains('tilt-card')) card.style.transform = '';
    });
  });

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      if (window.innerWidth < 768) return;
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

// ==========================================
// 6. CATEGORIAS INTERATIVAS (VÍDEO JÁ EDITADO vs CLIP NOVO)
// ==========================================
const catTabs = Array.from(document.querySelectorAll('.cat-tab'));
const catCards = Array.from(document.querySelectorAll('[data-cat-card]'));

catTabs.forEach((tab) => {
  tab.addEventListener('click', (e) => {
    const selected = tab.dataset.cat;
    catTabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    catCards.forEach((card) => {
      card.classList.toggle('active-cat', card.dataset.catCard === selected);
    });
    arena3D.triggerBurst(selected === 'novo' ? 0xffd043 : 0x00f0ff);
    audio.playClick();
    spawnSparks(e.clientX, e.clientY, 24);
    if (bonusXp < 150) {
      bonusXp = 150;
      updateHudAndParallax();
    }
  });
});

// ==========================================
// 7. SIMULADOR DE PATENTE & VIEWS
// ==========================================
const viewsSlider = document.getElementById('views-slider');
const viewsValue = document.getElementById('sim-views-value');
const rankName = document.getElementById('sim-rank-name');
const unlockPills = Array.from(document.querySelectorAll('.unlock-pill'));
let lastTier = 1;

function updateSimulator() {
  if (!viewsSlider) return;
  const views = Number(viewsSlider.value);
  viewsValue.textContent = `${views.toLocaleString('pt-BR')} views`;

  let tier = 0;
  if (views >= 3000000) {
    rankName.textContent = 'ELITE TOP 10 // CONTRATO';
    tier = 4;
  } else if (views >= 1000000) {
    rankName.textContent = 'CLUBE DO MILHAO';
    tier = 3;
  } else if (views >= 500000) {
    rankName.textContent = 'EM ASCENSAO';
    tier = 2;
  } else if (views >= 100000) {
    rankName.textContent = 'CLIPADOR VALIDADO';
    tier = 1;
  } else {
    rankName.textContent = 'INICIANTE NA ARENA';
    tier = 0;
  }

  if (tier > lastTier) {
    audio.playLevelUp();
    arena3D.triggerBurst(tier === 4 ? 0xffd043 : 0x00f0ff);
  }
  lastTier = tier;

  unlockPills.forEach((pill) => {
    const threshold = Number(pill.dataset.threshold || 0);
    pill.classList.toggle('active', views >= threshold);
  });
}

if (viewsSlider) {
  viewsSlider.addEventListener('input', () => {
    updateSimulator();
    if (bonusXp < 200) {
      bonusXp = 200;
      updateHudAndParallax();
    }
  });
  updateSimulator();
}

// ==========================================
// 8. FORMULÁRIO DE INSCRIÇÃO ACESSÍVEL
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
    audio.playClick();
  });
});

platformRadios.forEach((radio) => {
  radio.addEventListener('change', () => {
    errors.platform.textContent = '';
    audio.playClick();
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
  submitBtn.textContent = 'Entrando na Arena...';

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

  bonusXp = 1000;
  updateHudAndParallax();
  audio.playVictory();
  arena3D.triggerBurst(0xffd043);
  const btnRect = submitBtn.getBoundingClientRect();
  spawnSparks(btnRect.left + btnRect.width / 2, btnRect.top, 85);

  statusBox.hidden = false;
  statusBox.textContent = '';

  const strongTitle = document.createElement('strong');
  strongTitle.textContent = `INSCRIÇÃO CONFIRMADA, ${payload.nome.toUpperCase()}!`;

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

  submitBtn.textContent = 'Inscrição Confirmada!';

  if (!CONFIG.WHATSAPP_GROUP_URL.includes('SEU_LINK_DO_GRUPO_AQUI')) {
    setTimeout(() => {
      window.location.href = CONFIG.WHATSAPP_GROUP_URL;
    }, 1400);
  }
});
