// Microinteracciones que comparten la portada y las páginas de recorrido. Todo es adorno: sin este archivo nada deja de funcionar.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $$ = (s) => [...document.querySelectorAll(s)];
  const en = document.documentElement.lang === 'en';
  const cursor = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Cuando las escenas terminan de dibujarse se marca .dibujado
  const serv = document.querySelector('.serv');
  if (serv) {
    const o = new MutationObserver(() => {
      if (!serv.classList.contains('ver')) return;
      o.disconnect();
      setTimeout(() => serv.classList.add('dibujado'), 3400);
    });
    o.observe(serv, { attributes: true, attributeFilter: ['class'] });
  }

  // Escenas de servicios: una vuelta completa cada vez, sin cortes a la mitad
  $$('.serv > article').forEach((a) => {
    let fin = 0;
    const anda = () => {
      if (a.classList.contains('anda')) return;
      a.classList.add('anda');
      clearTimeout(fin);
      fin = setTimeout(() => a.classList.remove('anda'), 1650);
    };
    if (cursor) a.addEventListener('pointerenter', anda);
    else if ('IntersectionObserver' in window) new IntersectionObserver((v) => { if (v[0].isIntersecting) setTimeout(anda, 1900); }, { threshold: 0.9 }).observe(a);
  });

  if (!cursor) return;

  // Botones: ceden unos píxeles hacia el cursor
  $$('.btn:not(.viaje__ir)').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--bx', `${((e.clientX - r.left) / r.width - 0.5) * 10}px`);
      b.style.setProperty('--by', `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
    });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--bx'); b.style.removeProperty('--by'); });
  });

  // Recorridos: una etiqueta sigue al cursor sobre la foto
  const fotos = $$('.rec .foto');
  if (!fotos.length) return;
  const sigue = document.createElement('span');
  sigue.className = 'sigue';
  sigue.setAttribute('aria-hidden', 'true');
  sigue.textContent = en ? 'See this trip' : 'Ver recorrido';
  document.body.append(sigue);
  let x = 0, y = 0, px = 0, py = 0, vivo = false;
  const paso = () => {
    px += (x - px) * 0.18;
    py += (y - py) * 0.18;
    sigue.style.translate = `${px.toFixed(1)}px ${py.toFixed(1)}px`;
    if (vivo || Math.abs(x - px) + Math.abs(y - py) > 0.5) requestAnimationFrame(paso); else corre = false;
  };
  let corre = false;
  const mover = (e) => { x = e.clientX + 18; y = e.clientY - 58; };
  fotos.forEach((f) => {
    f.addEventListener('pointerenter', (e) => {
      mover(e);
      if (!corre) { px = x; py = y; corre = true; requestAnimationFrame(paso); }
      vivo = true;
      sigue.classList.add('si');
    });
    f.addEventListener('pointermove', mover);
    f.addEventListener('pointerleave', () => { vivo = false; sigue.classList.remove('si'); });
  });
  addEventListener('scroll', () => { if (vivo && !fotos.some((f) => f.matches(':hover'))) { vivo = false; sigue.classList.remove('si'); } }, { passive: true });
})();
