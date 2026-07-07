import { projects, t, getLang } from './i18n.js';

const categories = ['websites', 'singlePage', 'games', 'experiments'];
const categoryLabels = {
  websites: 'category.websites',
  singlePage: 'category.singlePage',
  games: 'category.games',
  experiments: 'category.experiments',
};

export function initCatalog() {
  categories.forEach((cat) => {
    const container = document.querySelector(`[data-catalog-category="${cat}"]`);
    if (!container) return;

    const filtered = projects.filter(p => p.category === cat);
    if (filtered.length === 0) {
      container.closest('.catalog-section')?.remove();
      return;
    }

    const list = container.querySelector('.catalog__list') || document.createElement('ul');
    if (!container.querySelector('.catalog__list')) {
      list.className = 'catalog__list works__list'; // reuse .works__list CSS
      container.appendChild(list);
    }
    list.innerHTML = '';

    filtered.forEach((project) => {
      const li = document.createElement('li');
      li.className = 'work';
      li.dataset.project = project.slug;

      const card = document.createElement('button');
      card.className = 'work__card';
      card.setAttribute('data-cursor-view', '');
      card.setAttribute('aria-haspopup', 'dialog');

      const thumb = document.createElement('div');
      thumb.className = 'work__thumb catalog-work__thumb';
      thumb.style.background = `linear-gradient(135deg, rgba(155, 140, 255, 0.15), rgba(232, 163, 61, 0.08))`;

      const info = document.createElement('div');
      info.className = 'work__info';

      const label = document.createElement('span');
      label.className = 'work__label mono';
      label.textContent = project.label[getLang()];

      const title = document.createElement('h3');
      title.className = 'work__title';
      title.textContent = project.title;

      const tags = document.createElement('span');
      tags.className = 'work__tags mono';
      tags.textContent = project.stack;

      info.appendChild(label);
      info.appendChild(title);
      info.appendChild(tags);
      card.appendChild(thumb);
      card.appendChild(info);
      li.appendChild(card);
      list.appendChild(li);
    });
  });

  // Re-apply cursor binding for new cards
  if (window.initCursor) {
    // Rebind cursor to new elements
    const bind = () => {
      document.querySelectorAll('a, button, [data-cursor]').forEach((t) => {
        if (t.dataset.cursorBound) return;
        t.dataset.cursorBound = '1';
        t.addEventListener('mouseenter', () => {
          const cursor = document.querySelector('.cursor');
          if (!cursor) return;
          if (t.hasAttribute('data-cursor-view')) {
            cursor.classList.add('is-view');
            cursor.dataset.label = getLang() === 'pl' ? 'zobacz' : 'view';
          } else {
            cursor.classList.add('is-hover');
          }
        });
        t.addEventListener('mouseleave', () => {
          const cursor = document.querySelector('.cursor');
          if (cursor) cursor.classList.remove('is-hover', 'is-view');
        });
      });
    };
    bind();
  }
}

export function updateCatalogLang() {
  categories.forEach((cat) => {
    const container = document.querySelector(`[data-catalog-category="${cat}"]`);
    if (!container) return;

    const filtered = projects.filter(p => p.category === cat);
    container.querySelectorAll('.work__label').forEach((el, i) => {
      const project = filtered[i];
      if (project) el.textContent = project.label[getLang()];
    });
  });
}
