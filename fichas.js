// Fichas de parchís en 3D detrás del contenido (inspiradas en la portada de jeton.com).
// Cada diapositiva tiene su formación; con el scroll se interpola entre la actual y la siguiente.
// Por frame solo se escribe `transform` en 12 elementos, y el bucle rAF se para cuando las fichas llegan a su sitio.
(() => {
  const N = 12;
  const COLORS = ['#fb2d54', '#1C76F8', '#ffd731', '#34c771'];
  const slides = [...document.querySelectorAll('.slide')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { sin, cos, PI, floor } = Math;

  // Formación = 12 × [x, y (fracción de la pantalla), rotX, rotY, rotZ (grados), escala]
  const F = fn => Array.from({ length: N }, (_, k) => fn(k, k / (N - 1)));
  const helix = (cx, phase) => F((k, t) => [cx + 0.09 * sin(k * 0.75 + phase), 0.06 + t * 0.9, 62, 0, -20 + k * 14 + phase * 40, 1]);
  const corners = F(k => {
    const c = k % 4, j = floor(k / 4);
    const bx = c === 0 || c === 3 ? 0.07 : 0.93, by = c < 2 ? 0.2 : 0.86;
    const sx = bx < 0.5 ? 1 : -1, sy = by < 0.5 ? 1 : -1;
    return [bx + sx * [0, 0.05, 0.015][j], by + sy * [0, 0.035, 0.08][j], 55, 0, k * 30, 0.75];
  });
  const ring = F(k => { const a = (k / N) * 2 * PI; return [0.5 + 0.45 * cos(a), 0.52 + 0.4 * sin(a), 70, 0, (a * 180) / PI, 0.7]; });
  const wave = F((k, t) => [0.04 + t * 0.92, 0.88 + 0.05 * sin(k * 0.9), 50 + 20 * sin(k), 0, k * 25, 0.75]);
  const diagonal = F((k, t) => [0.7 + t * 0.32, 0.04 + t * 0.94, 65, 10, -30 + k * 6, 0.45 + t * 0.5]);
  const stack = F((k, t) => [0.88 + 0.012 * sin(k * 2), 0.14 + t * 0.78, 78, 0, 8 * sin(k), 1]);
  const perimeter = s => F(k => {
    const u = (k / N) * 4, side = floor(u), f = u - side, m = 0.06;
    const pts = [[m + f * (1 - 2 * m), 0.14], [1 - m, 0.14 + f * 0.8], [1 - m - f * (1 - 2 * m), 0.94], [m, 0.94 - f * 0.8]];
    return [...pts[side], 40, 0, k * 30, s];
  });
  const columns = F(k => [k % 2 ? 0.975 : 0.025, 0.12 + (floor(k / 2) / 5) * 0.8, 60, k % 2 ? -20 : 20, k * 20, 0.6]);
  const spiral = F((k, t) => { const r = 0.05 + t * 0.34, a = k * 0.95; return [0.74 + r * cos(a) * 0.7, 0.5 + r * sin(a), 58, 0, k * 32, 0.55 + t * 0.4]; });
  const arc = F((k, t) => { const a = -PI / 2.6 + t * (PI / 1.3); return [1.1 - 0.3 * cos(a), 0.5 + 0.46 * sin(a), 55, -15, k * 18, 1]; });

  // Una formación por diapositiva, en orden (portada → cierre).
  const forms = [helix(0.72, 0), corners, ring, wave, diagonal, stack, perimeter(0.65), columns, spiral, helix(0.75, 1.5), perimeter(0.5), arc];

  const layer = document.createElement('div');
  layer.className = 'fichas';
  layer.setAttribute('aria-hidden', 'true');
  const els = Array.from({ length: N }, (_, k) => {
    const el = document.createElement('span');
    el.className = 'ficha';
    el.style.setProperty('--c', COLORS[k % 4]);
    el.style.setProperty('--d', `${4 + ((k * 1.3) % 3)}s`);
    el.style.setProperty('--dl', `${-k * 0.7}s`);
    el.innerHTML = '<span class="ficha__float"><span class="ficha__disc"></span></span>';
    layer.appendChild(el);
    return el;
  });
  document.body.appendChild(layer); // tras <main>: pinta sobre los fondos de las diapositivas y bajo .wrap (z-index 1)

  let tops = [], W = innerWidth, H = innerHeight;
  const measure = () => { W = innerWidth; H = innerHeight; tops = slides.map(s => s.offsetTop); };

  // Posición objetivo según el scroll: índice de diapositiva + fracción hacia la siguiente.
  const target = () => {
    const y = scrollY;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    if (i === tops.length - 1) return i;
    const f = Math.min(Math.max((y - tops[i]) / (tops[i + 1] - tops[i]), 0), 1);
    return i + f * f * (3 - 2 * f); // smoothstep: se asientan al encajar la diapositiva
  };

  const cur = forms[0].map(p => [...p]);
  const render = pos => {
    const i = Math.min(floor(pos), forms.length - 1), f = pos - i;
    const a = forms[i], b = forms[Math.min(i + 1, forms.length - 1)];
    let moving = false;
    for (let k = 0; k < N; k++) {
      const c = cur[k];
      for (let p = 0; p < 6; p++) {
        const goal = a[k][p] + (b[k][p] - a[k][p]) * f;
        const d = goal - c[p];
        c[p] = reduce ? goal : c[p] + d * 0.12; // inercia suave
        if (Math.abs(d) > (p < 2 ? 0.0005 : 0.05)) moving = true;
      }
      // En pantallas estrechas el texto ocupa todo el ancho: se pegan a los bordes conservando la forma.
      const x = W < 820 ? (c[0] < 0.5 ? c[0] * 0.12 : 1 - (1 - c[0]) * 0.12) : c[0];
      els[k].style.transform =
        `translate3d(${x * W}px,${c[1] * H}px,0) rotateX(${c[2]}deg) rotateY(${c[3]}deg) rotateZ(${c[4]}deg) scale(${c[5]})`;
    }
    return moving && !reduce;
  };

  let raf = 0;
  const loop = () => { raf = render(target()) ? requestAnimationFrame(loop) : 0; };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  measure();
  render(target());
  if (reduce) return; // con movimiento reducido se colocan una vez y no siguen el scroll
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', () => { measure(); kick(); });
  addEventListener('load', () => { measure(); kick(); });
})();
