import { CONFIG, UTM_KEYS } from './config.js';

const STORAGE_KEY = 'alc_utms';
const MIN_HUMAN_SUBMIT_MS = 2500;
let modalOpenedAt = 0;

const $ = (id) => document.getElementById(id);

export function markModalOpened() {
  modalOpenedAt = Date.now();
}

/** Lê UTMs da URL atual e persiste na sessão para sobreviver a navegação interna */
export function captureUtms() {
  let stored = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
  } catch (_) {
    stored = {};
  }

  const params = new URLSearchParams(window.location.search);
  UTM_KEYS.forEach((key) => {
    const value = params.get(key);
    if (value) stored[key] = value.slice(0, 200);
  });

  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch (_) {
    /* storage indisponível: segue só com a URL */
  }

  return UTM_KEYS.reduce((acc, key) => {
    acc[key] = stored[key] || '';
    return acc;
  }, {});
}

export function pushAnalyticsEvent(plan, utms) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'generate_lead', plan, ...utms });
  } catch (_) {
    /* analytics nunca deve quebrar a conversão */
  }
}

export function buildWhatsappUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export async function handleLeadSubmit(event) {
  event.preventDefault();

  const formContainer = $('modalFormContainer');
  const loadingState = $('modalLoadingState');
  const successState = $('modalSuccessState');
  const successLink = $('successWhatsappLink');
  const errorState = $('modalErrorState');
  const errorLink = $('errorFallbackLink');

  // Camada 1 (Honeypot): bloqueia silenciosamente e simula sucesso sem disparar webhook
  if ($('leadHoneypot')?.value.trim()) {
    formContainer.classList.add('hidden');
    successState.classList.remove('hidden');
    $('leadCaptureForm').reset();
    return;
  }

  // Camada 2 (Trava de tempo humano): bloqueia envios automatizados em menos de 2,5s
  if (!modalOpenedAt || Date.now() - modalOpenedAt < MIN_HUMAN_SUBMIT_MS) {
    return;
  }

  const name = $('leadName').value.trim();
  const email = $('leadEmail').value.trim();
  const phone = $('leadPhone').value.trim();
  const company = $('leadCompany').value.trim();
  const plan = $('formTierInput').value;

  formContainer.classList.add('hidden');
  loadingState.classList.remove('hidden');

  const utms = captureUtms();

  // Camada 3: disparo direto com metadado source_domain para validação de origem
  const payload = {
    nome: name,
    email,
    whatsapp: phone,
    empresa: company,
    plano: plan,
    utm_source: utms.utm_source,
    utm_medium: utms.utm_medium,
    utm_campaign: utms.utm_campaign,
    source_domain: window.location.hostname,
    pagina: window.location.href.split('#')[0],
    timestamp: new Date().toISOString(),
    origem: CONFIG.leadSource
  };

  try {
    const response = await fetch(CONFIG.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) throw new Error('Falha no envio do lead: ' + response.status);

    if (successLink) {
      successLink.href = buildWhatsappUrl(CONFIG.whatsappDefaultMessage);
    }
    loadingState.classList.add('hidden');
    successState.classList.remove('hidden');
    $('leadCaptureForm').reset();
    pushAnalyticsEvent(plan, utms);
  } catch (err) {
    console.warn('Alcateia Webhook Dispatch fallback:', err);
    loadingState.classList.add('hidden');
    errorLink.href = buildWhatsappUrl(CONFIG.whatsappDefaultMessage);
    errorState.classList.remove('hidden');
  }
}
