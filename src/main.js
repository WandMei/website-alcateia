import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource-variable/jetbrains-mono/wght.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import { WHATSAPP_NUMBER, WHATSAPP_MESSAGES } from './config.js';
import { initEffects, withViewTransition, canViewTransition } from './effects.js';

let currentBillingCycle = 'Anual';
const $ = (id) => document.getElementById(id);

const BTN_ACTIVE =
  'px-3 sm:px-5 py-2 rounded-full text-[11px] sm:text-xs whitespace-nowrap font-bold transition-all duration-300 flex items-center gap-2 bg-white text-[#1E293B] shadow-sm';
const BTN_INACTIVE =
  'px-3 sm:px-5 py-2 rounded-full text-[11px] sm:text-xs whitespace-nowrap font-bold transition-all duration-300 text-[#475569] hover:text-[#1E293B]';

const HERO_TAB_ACTIVE =
  'px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1 bg-white text-[#0091FF] shadow-sm';
const HERO_TAB_INACTIVE =
  'px-2 py-2 rounded-xl text-[11px] sm:text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1 text-[#475569] hover:text-[#1E293B] hover:bg-white/50';

function setBillingCycle(cycle) {
  currentBillingCycle = cycle;
  const annual = cycle === 'Anual';

  withViewTransition(() => {
    $('billingBtnAnnual').className = annual ? BTN_ACTIVE : BTN_INACTIVE;
    $('billingBtnMonthly').className = annual ? BTN_INACTIVE : BTN_ACTIVE;

    $('starterPriceAnnual').classList.toggle('hidden', !annual);
    $('starterPriceMonthly').classList.toggle('hidden', annual);
    $('omniPriceAnnual').classList.toggle('hidden', !annual);
    $('omniPriceMonthly').classList.toggle('hidden', annual);
  });
}

const LEGAL_DOCS = {
  privacy: {
    badge: 'Privacidade e LGPD',
    title: 'Política de Privacidade',
    html: `
      <p>A <strong>Alcateia Tecnologia</strong> trata os dados pessoais coletados neste site em total conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD).</p>
      <p><strong>1. Dados coletados:</strong> Ao entrar em contato pelos nossos canais oficiais (WhatsApp ou e-mail), tratamos apenas as informações compartilhadas voluntariamente por você para atendimento consultivo e agendamento de diagnóstico.</p>
      <p><strong>2. Finalidade:</strong> As informações são utilizadas exclusivamente para análise operacional, retorno comercial pela nossa equipe e elaboração de proposta.</p>
      <p><strong>3. Segurança e compartilhamento:</strong> Adotamos criptografia em trânsito (HTTPS/TLS) e controles de acesso restrito. Não comercializamos nem cedemos seus dados a terceiros para fins publicitários.</p>
      <p><strong>4. Seus direitos:</strong> Você pode solicitar acesso, correção ou exclusão dos seus dados a qualquer momento pelo e-mail <a href="mailto:techalcateia@gmail.com" class="text-[#0091FF] font-semibold hover:underline">techalcateia@gmail.com</a>.</p>
    `
  },
  terms: {
    badge: 'Governança e Uso',
    title: 'Termos de Uso',
    html: `
      <p>Ao acessar o site da <strong>Alcateia Tecnologia</strong>, você concorda com os termos e condições descritos abaixo.</p>
      <p><strong>1. Objeto:</strong> Este portal apresenta informações institucionais sobre nossas soluções de Automação Inteligente, Agentes de IA Conversacionais e Landing Pages de Alta Conversão, bem como canal direto via WhatsApp para solicitação de diagnóstico.</p>
      <p><strong>2. Propriedade intelectual:</strong> Todos os textos, marcas, interfaces, fluxos e elementos visuais exibidos neste site são de propriedade exclusiva da Alcateia Tecnologia, sendo vedada a reprodução sem autorização prévia.</p>
      <p><strong>3. Contratação e SLA:</strong> Escopo técnico, prazos de implantação, integrações com CRM/ERP e níveis de serviço (SLA) são formalizados em proposta comercial e contrato específico após o diagnóstico.</p>
      <p><strong>4. Contato oficial:</strong> Dúvidas sobre estes termos podem ser encaminhadas para <a href="mailto:techalcateia@gmail.com" class="text-[#0091FF] font-semibold hover:underline">techalcateia@gmail.com</a>.</p>
    `
  }
};

function openLegalModal(docKey) {
  const modal = $('legalModal');
  const doc = LEGAL_DOCS[docKey] || LEGAL_DOCS.privacy;
  if (!modal) return;

  $('legalModalBadge').textContent = doc.badge;
  $('legalModalTitle').textContent = doc.title;
  $('legalModalBody').innerHTML = doc.html;

  modal.classList.remove('hidden');
  document.body.style.overflowY = 'hidden';
}

function closeLegalModal() {
  const modal = $('legalModal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflowY = '';
}

let currentWaOrigin = 'general';

function openWaPreModal(context = 'general') {
  const modal = $('waPreModal');
  const previewEl = $('waMessageText');
  const appLink = $('waAppLink');
  const webLink = $('waWebLink');
  if (!modal || !previewEl || !appLink || !webLink) return;

  currentWaOrigin = context;
  const message = WHATSAPP_MESSAGES[context] || WHATSAPP_MESSAGES.general;
  const encodedMessage = encodeURIComponent(message);

  previewEl.textContent = message;
  appLink.href = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;
  webLink.href = `https://web.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedMessage}`;

  modal.classList.remove('hidden');
  document.body.style.overflowY = 'hidden';
}

function closeWaPreModal() {
  const modal = $('waPreModal');
  if (!modal) return;
  modal.classList.add('hidden');
  document.body.style.overflowY = '';
}

function trackWhatsappClick(buttonType) {
  window.gtag?.('event', 'whatsapp_click', {
    button_type: buttonType,
    origin_cta: currentWaOrigin
  });
}

function initWhatsappLinks() {
  const links = document.querySelectorAll('a[data-wa-context]');
  links.forEach((link) => {
    const context = link.dataset.waContext || 'general';
    const message = WHATSAPP_MESSAGES[context] || WHATSAPP_MESSAGES.general;
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    link.addEventListener('click', (e) => {
      e.preventDefault();
      openWaPreModal(context);
    });
  });

  $('waAppLink')?.addEventListener('click', () => trackWhatsappClick('app'));
  $('waWebLink')?.addEventListener('click', () => trackWhatsappClick('web'));
}

function initHeroSegmentTabs() {
  const tabs = Array.from(document.querySelectorAll('[data-hero-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-hero-panel]'));
  const chatTitle = $('heroChatTitle');
  const chatChannel = $('heroChatChannel');
  if (!tabs.length || !panels.length) return;

  const applyHeroTab = (tabKey, { animate = true } = {}) => {
    let activeBtn = null;

    tabs.forEach((btn) => {
      const isSelected = btn.dataset.heroTab === tabKey;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.tabIndex = isSelected ? 0 : -1;
      btn.className = isSelected ? HERO_TAB_ACTIVE : HERO_TAB_INACTIVE;
      if (isSelected) activeBtn = btn;
    });

    if (activeBtn) {
      if (chatTitle && activeBtn.dataset.agentTitle) {
        chatTitle.textContent = activeBtn.dataset.agentTitle;
      }
      if (chatChannel && activeBtn.dataset.agentChannel) {
        chatChannel.textContent = activeBtn.dataset.agentChannel;
      }
    }

    panels.forEach((panel) => {
      panel.classList.add('hidden');
      panel.classList.remove('hero-chat-animate');
    });

    const target = panels.find((panel) => panel.dataset.heroPanel === tabKey);
    if (target) {
      target.classList.remove('hidden');
      if (animate) {
        void target.offsetWidth;
        target.classList.add('hero-chat-animate');
      }
    }
  };

  // Troca de aba com View Transition (cross-fade nativo); fallback: animação CSS antiga.
  const activateHeroTab = (tabKey, { animate = true } = {}) => {
    if (!animate) return applyHeroTab(tabKey, { animate: false });
    if (canViewTransition()) {
      withViewTransition(() => applyHeroTab(tabKey, { animate: false }));
    } else {
      applyHeroTab(tabKey, { animate: true });
    }
  };

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateHeroTab(btn.dataset.heroTab, { animate: true });
    });
  });

  const tablist = tabs[0].closest('[role="tablist"]');
  tablist?.addEventListener('keydown', (e) => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex < 0) return;

    let nextIndex = null;
    if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex === null) return;
    e.preventDefault();
    const nextTab = tabs[nextIndex];
    nextTab.focus();
    activateHeroTab(nextTab.dataset.heroTab, { animate: true });
  });

  const initialTab =
    tabs.find((btn) => btn.getAttribute('aria-selected') === 'true')?.dataset.heroTab ||
    tabs[0].dataset.heroTab;
  activateHeroTab(initialTab, { animate: false });
}

// Handlers referenciados pelos atributos inline do HTML
Object.assign(window, {
  setBillingCycle,
  openLegalModal,
  closeLegalModal,
  openWaPreModal,
  closeWaPreModal
});

document.documentElement.style.overflow = '';
document.body.style.overflowY = '';
initWhatsappLinks();
initHeroSegmentTabs();
initEffects();

$('waPreModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeWaPreModal();
});
$('legalModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeLegalModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('waPreModal')?.classList.contains('hidden')) closeWaPreModal();
    if (!$('legalModal')?.classList.contains('hidden')) closeLegalModal();
  }
});
