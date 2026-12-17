import { initPrizeScenes } from './prize-scenes.js';

// Configurações do Campeonato — atualize aqui quando tiver os links finais
const CONFIG = {
  WHATSAPP_GROUP_URL: 'https://chat.whatsapp.com/SEU_LINK_DO_GRUPO_AQUI',
  META_PIXEL_ID: '',
  LEAD_WEBHOOK_URL: '',
};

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
// 1. SIMULADOR DE PATENTE & VIEWS
// ==========================================
const viewsSlider = document.getElementById('views-slider');
const viewsValue = document.getElementById('sim-views-value');
const rankName = document.getElementById('sim-rank-name');
const milestones = Array.from(document.querySelectorAll('.milestone'));

function updateSimulator() {
  if (!viewsSlider) return;
  const views = Number(viewsSlider.value);
  viewsValue.textContent = `${views.toLocaleString('pt-BR')} views`;

  if (views >= 3000000) rankName.textContent = 'Zona Top 10 e Contrato';
  else if (views >= 1000000) rankName.textContent = 'Clube do Milhão';
  else if (views >= 500000) rankName.textContent = 'Em Ascensão';
  else if (views >= 100000) rankName.textContent = 'Clipador Validado';
  else rankName.textContent = 'Iniciante';

  milestones.forEach((pill) => {
    const threshold = Number(pill.dataset.threshold || 0);
    pill.classList.toggle('active', views >= threshold);
  });
}

if (viewsSlider) {
  viewsSlider.addEventListener('input', updateSimulator);
  updateSimulator();
}

// ==========================================
// 2. FORMULÁRIO DE INSCRIÇÃO ACESSÍVEL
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
