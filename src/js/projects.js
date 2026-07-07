import { projects, getLang, t } from './i18n.js';

export function initProjects() {
  const overlay = document.querySelector('.overlay');
  if (!overlay) return;

  const panel = overlay.querySelector('.overlay__panel');
  const fields = {
    label: overlay.querySelector('[data-ov="label"]'),
    title: overlay.querySelector('[data-ov="title"]'),
    desc: overlay.querySelector('[data-ov="desc"]'),
    role: overlay.querySelector('[data-ov="role"]'),
    stack: overlay.querySelector('[data-ov="stack"]'),
    year: overlay.querySelector('[data-ov="year"]'),
    status: overlay.querySelector('[data-ov="status"]'),
  };

  const bySlug = new Map(projects.map(p => [p.slug, p]));
  let openSlug = null;
  let lastFocus = null;

  const fill = (slug) => {
    const p = bySlug.get(slug);
    if (!p) return;
    const lang = getLang();
    fields.label.textContent = p.label[lang];
    fields.title.textContent = p.title;
    fields.desc.textContent = p.desc[lang];
    fields.role.textContent = p.role[lang];
    fields.stack.textContent = p.stack;
    fields.year.textContent = p.year;
    fields.status.textContent = p.status[lang];
  };

  const open = (slug) => {
    if (!bySlug.has(slug)) return;
    openSlug = slug;
    fill(slug);
    lastFocus = document.activeElement;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    panel.focus({ preventScroll: true });
    document.documentElement.style.overflow = 'hidden';
  };

  const close = () => {
    openSlug = null;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  document.querySelectorAll('[data-project]').forEach((el) => {
    const card = el.querySelector('[data-cursor-view]') || el;
    if (card.tagName === 'BUTTON' || card.tagName === 'A') {
      card.addEventListener('click', () => {
        open(el.dataset.project);
      });
    } else if (el.tagName === 'BUTTON' || el.tagName === 'A') {
      el.addEventListener('click', () => {
        open(el.dataset.project);
      });
    }
  });

  overlay.querySelectorAll('[data-overlay-close]').forEach((el) => {
    el.addEventListener('click', close);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openSlug !== null) close();
  });

  window.addEventListener('i18n:change', () => {
    if (openSlug !== null) fill(openSlug);
  });
}
