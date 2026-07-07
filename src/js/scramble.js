// Mono labels settle from a scramble of "signal noise" characters.
const CHARS = '·×+-/\\|_01';

export function initScramble() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const timers = new WeakMap();

  const scramble = (el) => {
    const target = el.dataset.scrambleFinal ?? el.textContent;
    el.dataset.scrambleFinal = target;
    clearInterval(timers.get(el));

    let frame = 0;
    const total = Math.max(10, target.length * 1.4);
    const id = setInterval(() => {
      frame++;
      const settled = Math.floor((frame / total) * target.length);
      el.textContent = target
        .split('')
        .map((ch, i) => {
          if (i < settled || ch === ' ') return ch;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      if (frame >= total) {
        clearInterval(id);
        el.textContent = target;
      }
    }, 30);
    timers.set(el, id);
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          scramble(entry.target);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  const observeAll = () => {
    document.querySelectorAll('.scramble').forEach((el) => io.observe(el));
  };

  observeAll();

  window.addEventListener('i18n:change', () => {
    document.querySelectorAll('.scramble').forEach((el) => {
      clearInterval(timers.get(el));
      // i18n just wrote the new final text
      el.dataset.scrambleFinal = el.textContent;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) scramble(el);
    });
  });
}
