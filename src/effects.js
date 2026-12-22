// Efeitos visuais leves (sem impacto em LCP/INP/CLS).
// Tudo é progressivo: sem JS ou com "reduzir movimento", o site funciona normalmente.

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── 1. View Transition (API nativa, 0 KB) ─────────────────────────────
export function canViewTransition() {
  return typeof document.startViewTransition === 'function' && !prefersReducedMotion();
}

export function withViewTransition(update) {
  if (!canViewTransition()) {
    update();
    return false;
  }
  document.startViewTransition(update);
  return true;
}

// ── 2. Texto revelado por máscara (títulos H2 abaixo da dobra) ────────
function initMaskReveal() {
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const headings = Array.from(document.querySelectorAll('main h2'));
  if (!headings.length) return;

  headings.forEach((h) => {
    const inner = document.createElement('span');
    inner.className = 'mask-reveal__inner';
    inner.innerHTML = h.innerHTML;
    h.textContent = '';
    h.appendChild(inner);
    h.classList.add('mask-reveal');
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );

  headings.forEach((h) => io.observe(h));
}

// ── 3. Hero vivo: pausa a animação quando sai da tela ─────────────────
function initHeroLive() {
  const hero = document.querySelector('[data-hero-live]');
  if (!hero || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver(
    ([entry]) => {
      hero.classList.toggle('is-paused', !entry.isIntersecting);
    },
    { threshold: 0 }
  );
  io.observe(hero);
}

export function initEffects() {
  initMaskReveal();
  initHeroLive();
}
