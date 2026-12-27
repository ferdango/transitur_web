// Páginas de recorrido: menú, botones del celular y entrada de las secciones. Sin este archivo la página se ve completa.
(() => {
  const root = document.documentElement;
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  root.classList.add('js');

  const top = $('.top');
  const barra = $('.barra');
  const avance = document.createElement('span');
  avance.className = 'avance';
  avance.setAttribute('aria-hidden', 'true');
  top.append(avance);
  const estorba = [$('.hero'), $('.agen'), $('.pie')];
  const mirar = () => {
    top.classList.toggle('fija', scrollY > 40);
    avance.style.setProperty('--s', Math.min(1, Math.max(0, scrollY / (root.scrollHeight - innerHeight))).toFixed(4));
    barra.classList.toggle('sale', !estorba.some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight - 40 && r.bottom > innerHeight * 0.35; }));
  };
  addEventListener('scroll', mirar, { passive: true });
  mirar();

  const listas = $$('.menu, .idioma');
  document.addEventListener('click', (e) => listas.forEach((d) => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    listas.forEach((d) => { if (d.open) { d.open = false; $('summary', d).focus(); } });
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  root.classList.add('mov');
  const vigia = new IntersectionObserver((vistos) => vistos.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    vigia.unobserve(target);
    target.classList.add('ver');
  }), { rootMargin: '100000px 0px -14% 0px' });
  $$('.cab, .dia > li, .agen, .pie__logo').forEach((e) => { e.classList.add('ve'); vigia.observe(e); });
})();
