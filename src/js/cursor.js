import gsap from 'gsap';
import { getLang } from './i18n.js';

export function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const el = document.querySelector('.cursor');
  if (!el) return;

  const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

  window.addEventListener('pointermove', (e) => {
    el.classList.add('is-active');
    xTo(e.clientX);
    yTo(e.clientY);
  });

  document.addEventListener('mouseleave', () => el.classList.remove('is-active'));

  const bind = () => {
    document.querySelectorAll('a, button, [data-cursor]').forEach((t) => {
      if (t.dataset.cursorBound) return;
      t.dataset.cursorBound = '1';
      t.addEventListener('mouseenter', () => {
        if (t.hasAttribute('data-cursor-view')) {
          el.classList.add('is-view');
          el.dataset.label = getLang() === 'pl' ? 'zobacz' : 'view';
        } else {
          el.classList.add('is-hover');
        }
      });
      t.addEventListener('mouseleave', () => {
        el.classList.remove('is-hover', 'is-view');
      });
    });
  };

  bind();
}
