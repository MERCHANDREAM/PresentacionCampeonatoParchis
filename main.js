// Presentación: revela cada diapositiva al entrar, marca la actual, anima cifras y navega con teclado.
// Sin bucles continuos ni listeners de scroll: todo va por IntersectionObserver.
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('.dots a')];
  const current = document.getElementById('current');
  const progress = document.getElementById('progress');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); // 1612 → 1.612 (Intl es-ES no agrupa 4 cifras)
  let active = 0;

  document.getElementById('total').textContent = pad(slides.length);

  // Contadores: fija el ancho final (lectura en bloque) antes de ponerlos a 0, para que no muevan el texto.
  const counters = [...document.querySelectorAll('.count')];
  if (!reduce) {
    const widths = counters.map(el => el.getBoundingClientRect().width);
    counters.forEach((el, i) => {
      el.style.display = 'inline-block';
      el.style.minWidth = widths[i] + 'px';
      el.textContent = '0';
    });
  }

  const runCounters = slide => {
    if (reduce) return;
    slide.querySelectorAll('.count').forEach(el => {
      const end = +el.dataset.count;
      const t0 = performance.now() + 250;
      const dur = 1400;
      const tick = now => {
        const p = Math.min(Math.max((now - t0) / dur, 0), 1);
        el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  // Revelado: una sola vez por diapositiva, en cuanto su parte superior entra en el 85 % inferior de la pantalla.
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      runCounters(e.target);
      reveal.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -15% 0px' });

  // Diapositiva actual: la que cruza la franja central (funciona también con diapositivas más altas que la pantalla).
  const setActive = i => {
    slides[active].classList.remove('is-current');
    active = i;
    slides[i].classList.add('is-current');
    current.textContent = pad(i + 1);
    progress.style.transform = `scaleX(${i / (slides.length - 1)})`;
    dots.forEach((d, j) => d.setAttribute('aria-current', j === i));
  };
  const center = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(slides.indexOf(e.target)); });
  }, { rootMargin: '-50% 0px -50% 0px' });

  slides.forEach(s => { reveal.observe(s); center.observe(s); });

  // Teclado: salta de diapositiva en diapositiva; si la actual es más alta que la pantalla, deja el scroll normal.
  const go = i => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select')) return;
    const r = slides[active].getBoundingClientRect();
    const down = ['ArrowDown', 'PageDown'].includes(e.key) || (e.key === ' ' && !e.shiftKey);
    const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey);
    if (down && r.bottom > innerHeight + 4) return;
    if (up && r.top < -4) return;
    let target = null;
    if (down) target = active + 1;
    else if (up) target = active - 1;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = slides.length - 1;
    if (target === null) return;
    e.preventDefault();
    go(target);
  });
})();
