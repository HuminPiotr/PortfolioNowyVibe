import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initSmoothScroll() {
  if (reduced()) return null;

  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // anchor links through lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
    });
  });

  return lenis;
}

export function initReveals() {
  if (reduced()) return;

  document.querySelectorAll('[data-reveal]:not(.hero [data-reveal])').forEach((el) => {
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // nav background after leaving hero
  const nav = document.querySelector('.nav');
  ScrollTrigger.create({
    start: '60 top',
    onUpdate: (self) => nav.classList.toggle('is-scrolled', self.progress > 0 || self.scroll() > 60),
  });
}

// Manifest: word-by-word opacity scrub. Rebuilt on language change.
export function initManifest() {
  const el = document.querySelector('[data-words]');
  if (!el) return;

  let trigger = null;

  const build = () => {
    if (trigger) {
      trigger.kill();
      trigger = null;
    }
    if (reduced()) return;

    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');

    trigger = gsap.to(el.querySelectorAll('.w'), {
      opacity: 1,
      stagger: 0.06,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top 80%',
        end: 'bottom 45%',
        scrub: 0.4,
      },
    }).scrollTrigger;
  };

  build();
  window.addEventListener('i18n:change', () => {
    // i18n already reset textContent; rebuild spans on next frame
    requestAnimationFrame(build);
  });
}
