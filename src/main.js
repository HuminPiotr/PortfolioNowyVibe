import './styles/base.css';
import './styles/sections.css';

import gsap from 'gsap';
import { initI18n } from './js/i18n.js';
import { runPreloader } from './js/preloader.js';
import { initSmoothScroll, initReveals, initManifest } from './js/scroll.js';
import { initCursor } from './js/cursor.js';
import { initMagnetic } from './js/magnetic.js';
import { initScramble } from './js/scramble.js';
import { initProjects } from './js/projects.js';
import { initHeroField } from './js/webgl/hero.js';
import { initThumbs } from './js/webgl/thumbs.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initI18n();
initSmoothScroll();
initCursor();
initMagnetic();
initProjects();

function heroIntro() {
  if (reduced) return;
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.hero__title-line', { yPercent: 108, duration: 1.2 })
    .to('.hero__tagline', { opacity: 1, y: 0, duration: 1 }, '-=0.6')
    .from('.hero__scroll', { opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.nav', { opacity: 0, y: -12, duration: 0.8 }, '-=0.8');
}

// title line hidden behind its own box until intro
if (!reduced) {
  gsap.set('.hero__title', { overflow: 'hidden' });
}

runPreloader(() => {
  heroIntro();
  initHeroField();
  initThumbs();
  initReveals();
  initManifest();
  initScramble();
});

// footer clock — the "living system" detail
const clock = document.querySelector('.footer__clock');
if (clock) {
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}
