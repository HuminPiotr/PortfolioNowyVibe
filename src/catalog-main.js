import './styles/base.css';
import './styles/sections.css';
import './styles/catalog.css';

import gsap from 'gsap';
import { initI18n } from './js/i18n.js';
import { initSmoothScroll, initReveals, initManifest } from './js/scroll.js';
import { initCursor } from './js/cursor.js';
import { initMagnetic } from './js/magnetic.js';
import { initScramble } from './js/scramble.js';
import { initProjects } from './js/projects.js';
import { initContourField } from './js/webgl/contours.js';
import { initCatalog, updateCatalogLang } from './js/catalog.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

initI18n();
initSmoothScroll();
initCursor();
initMagnetic();
initProjects();
initCatalog();

function catalogIntro() {
  if (reduced) return;
  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.catalog-hero', { opacity: 0, duration: 0.8 })
    .from('.catalog-section__head', { opacity: 0, y: 20, duration: 0.8 }, '-=0.4');
}

if (!reduced) {
  gsap.set('.catalog-hero', { overflow: 'hidden' });
}

// Run catalog intro and WebGL setup
setTimeout(() => {
  catalogIntro();
  initContourField();
  initReveals();
  initManifest();
  initScramble();
}, 100);

// Update catalog on language change
window.addEventListener('i18n:change', () => {
  updateCatalogLang();
});

// Footer clock — shared detail
const clock = document.querySelector('.footer__clock');
if (clock) {
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
  };
  tick();
  setInterval(tick, 1000);
}
