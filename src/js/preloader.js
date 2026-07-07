import gsap from 'gsap';

// Short counter intro (<1.5s), then hands control back so hero can enter.
export function runPreloader(onDone) {
  const el = document.querySelector('.preloader');
  if (!el) return onDone();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    el.remove();
    return onDone();
  }

  const count = el.querySelector('.preloader__count');
  const state = { v: 0 };

  document.documentElement.style.overflow = 'hidden';

  gsap.timeline({
    onComplete: () => {
      document.documentElement.style.overflow = '';
      el.remove();
      onDone();
    },
  })
    .to(state, {
      v: 100,
      duration: 1.1,
      ease: 'power2.inOut',
      onUpdate: () => {
        count.textContent = String(Math.round(state.v)).padStart(2, '0');
      },
    })
    .to(el, { yPercent: -100, duration: 0.7, ease: 'power3.inOut' }, '+=0.15');
}
