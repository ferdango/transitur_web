// Movimiento de la landing. Todo es progresivo: sin este archivo la página se ve completa y quieta.
(() => {
  const root = document.documentElement;
  const en = root.lang === 'en';
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const crea = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };
  const pon = (e, k, v) => e.style.setProperty(k, v);
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = en
    ? { ruta: 'Destinations', cotizar: 'Get a quote for', pax: ['passenger', 'passengers'], programa: 'Destination:', va: ['Any of these three vehicles fits your group.', 'The Renault Master fits your group.', 'The long Sprinter fits your group.'] }
    : { ruta: 'Destinos', cotizar: 'Cotizar', pax: ['pasajero', 'pasajeros'], programa: 'Destino:', va: ['Tu grupo cabe en cualquiera de estas tres.', 'Para tu grupo, la Renault Master.', 'Para tu grupo, la Sprinter larga.'] };

  // ---- Formulario: la ruta avanza con cada dato completo
  const form = $('#quote-form');
  const cotizar = `#${form.closest('section').id}`;
  const avanza = crea('div', 'avanza');
  avanza.setAttribute('aria-hidden', 'true');
  form.append(avanza);
  const pedidos = $$('[required]', form);
  const medir = () => {
    const n = pedidos.filter((c) => c.value.trim() && c.validity.valid).length;
    pon(avanza, '--v', n / pedidos.length);
    form.classList.toggle('lista', n === pedidos.length);
  };
  form.addEventListener('input', medir);
  form.addEventListener('change', medir);
  medir();
  const llenar = (id, valor) => {
    const c = $(id);
    c.value = valor;
    c.classList.remove('lleno');
    void c.offsetWidth;
    c.classList.add('lleno');
    medir();
  };

  // ---- Flota: elegir pasajeros muestra qué unidad va
  const grupo = $('.grupo');
  const rango = $('input', grupo);
  const [num, uni] = $$('output > *', grupo);
  const frase = $('.grupo__va p', grupo);
  const ir = $('.grupo__va .btn', grupo);
  const unidades = $$('.unid figure');
  const marcas = $$('.marcas span', grupo);
  const sprinter = $$('.dentro li').find((li) => li.textContent.includes('Sprinter'));
  const elegir = () => {
    const n = Number(rango.value);
    pon(rango, '--g', (n - rango.min) / (rango.max - rango.min));
    num.textContent = n;
    uni.textContent = T.pax[n === 1 ? 0 : 1];
    frase.textContent = T.va[n <= 6 ? 0 : n <= 8 ? 1 : 2];
    ir.textContent = `${en ? 'Get a quote for' : 'Cotizar para'} ${n}`;
    unidades.forEach((f) => f.classList.toggle('no', n > Number(f.dataset.max)));
    sprinter.classList.toggle('si', n > 8);
    marcas.forEach((m, i) => m.classList.toggle('si', i === (n <= 6 ? 0 : n <= 8 ? 1 : 2)));
    const fila = unidades[0].parentElement;
    if (fila.scrollWidth > fila.clientWidth + 1) {
      const va = unidades.find((f) => n <= Number(f.dataset.max)) || unidades[unidades.length - 1];
      fila.scrollTo({ left: va.offsetLeft - unidades[0].offsetLeft, behavior: quieto ? 'auto' : 'smooth' });
    }
  };
  rango.addEventListener('input', elegir);
  ir.addEventListener('click', () => {
    const n = Number(rango.value);
    const pax = $('#q-pax');
    $$('input', pax)[n <= 4 ? 0 : n <= 9 ? 1 : 2].checked = true;
    pax.dataset.exacto = n;
    medir();
  });
  grupo.hidden = false;
  grupo.closest('.flota').classList.add('con');
  elegir();

  if (quieto || !('IntersectionObserver' in window)) return;
  root.classList.add('mov');

  // ---- Títulos por palabras (el lector de pantalla recibe la frase entera)
  $$('main h2').forEach((h) => {
    const texto = h.textContent.trim();
    const capa = crea('span');
    capa.setAttribute('aria-hidden', 'true');
    texto.split(/\s+/).forEach((w, n) => {
      const pal = crea('span', 'pal');
      const dentro = crea('span', '', w);
      pon(dentro, '--n', n);
      pal.append(dentro);
      capa.append(n ? ' ' : '', pal);
    });
    h.setAttribute('aria-label', texto);
    h.replaceChildren(capa);
  });

  // ---- Lo que se anima al entrar en pantalla, una sola vez
  $$('.serv svg :is(path, circle)').forEach((p) => p.setAttribute('pathLength', '1'));
  $$('.serv > article').forEach((e, i) => { pon(e, '--n', i); pon(e, '--o', i); });
  ['.unid > figure', '.agen li', '.pasos > li', '.filas > li', '.datos > li'].forEach((s) => $$(s).forEach((e) => pon(e, '--n', [...e.parentElement.children].indexOf(e))));
  const contar = (b) => {
    const fin = Number(b.dataset.n);
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = entre((ahora - inicio) / 1800, 0, 1);
      b.textContent = Math.round(fin * (1 - (1 - t) ** 4)).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const vigia = new IntersectionObserver((vistos) => vistos.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    vigia.unobserve(target);
    target.classList.add('ver');
    if (target.matches('.total')) contar($('b', target));
    setTimeout(() => target.classList.add('listo'), 2200);
  }), { rootMargin: '100000px 0px -14% 0px' });
  $$('main h2, .cab, .extras > article, .souma__sello, .rituales, .serv, .total, .filas, .datos, .unid > figure, .dentro, .agen, .agen ul, .pasos, .pie__logo').forEach((e) => { e.classList.add('ve'); vigia.observe(e); });

  // ---- Destinos: las seis fotos pasan a ser un viaje con paradas
  const viaje = $('.dest');
  const paradas = $$('article', viaje);
  const esc = crea('div', 'viaje__esc');
  const ruta = crea('nav', 'ruta');
  ruta.setAttribute('aria-label', T.ruta);
  const nombres = paradas.map((a) => $('h3', a).textContent);
  const botones = nombres.map((nombre, i) => {
    const b = crea('button');
    b.type = 'button';
    b.append(crea('span', '', nombre));
    pon(b, '--i', i);
    b.addEventListener('click', () => scrollTo({ top: viaje.getBoundingClientRect().top + scrollY + i * tramo(), behavior: 'smooth' }));
    return b;
  });
  ruta.append(...botones);
  const pide = crea('a', 'btn btn--b viaje__ir');
  pide.href = cotizar;
  let actual = -1;
  pide.addEventListener('click', () => {
    const c = $('#q-details');
    const linea = `${T.programa} ${nombres[actual]}`;
    const resto = c.value.split('\n').filter((l) => !l.startsWith(T.programa));
    llenar('#q-details', [linea, ...resto].join('\n').trim());
  });
  viaje.className = 'viaje';
  esc.append(...paradas, ruta, pide);
  viaje.append(esc);
  $$('img', viaje).forEach((i) => { i.sizes = '(max-width: 820px) 190vw, 100vw'; });
  const tramo = () => (viaje.offsetHeight - esc.offsetHeight) / (paradas.length - 1);
  const suave = (t) => t * t * (3 - 2 * t);

  let q = 0;
  const pintarViaje = () => {
    const pasos = paradas.map((_, i) => (i ? suave(entre((q - i + 0.82) / 0.64, 0, 1)) : 1));
    paradas.forEach((a, i) => {
      const o = pasos[i + 1] || 0;
      pon(a, '--p', pasos[i].toFixed(4));
      pon(a, '--o', o.toFixed(4));
      a.classList.toggle('fuera', pasos[i] === 0 || o === 1);
    });
    const suma = pasos.reduce((s, p) => s + p, -1);
    pon(ruta, '--r', (suma / (paradas.length - 1)).toFixed(4));
    const nuevo = Math.round(suma);
    if (nuevo === actual) return;
    actual = nuevo;
    botones.forEach((b, i) => (i === nuevo ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
    pide.textContent = `${T.cotizar} ${nombres[nuevo]}`;
  };

  // ---- Un solo ciclo de dibujo para todo lo que sigue al scroll
  const top = $('.top');
  const avance = crea('span', 'avance');
  avance.setAttribute('aria-hidden', 'true');
  top.append(avance);
  const hero = $('.hero');
  const agen = $('.agen');
  const enlaces = $$('.top__nav a').map((a) => [a, $(a.getAttribute('href'))]);
  let pedido = 0;
  const dibujar = () => {
    pedido = 0;
    const y = scrollY;
    const vh = innerHeight;
    pon(avance, '--s', entre(y / (root.scrollHeight - vh), 0, 1).toFixed(4));
    if (y <= vh) pon(hero, '--h', entre(y / vh, 0, 1).toFixed(3));
    const a = agen.getBoundingClientRect();
    if (a.top < vh && a.bottom > 0) pon(agen, '--a', suave(entre((vh - a.top) / (vh * 0.95), 0, 1)).toFixed(3));
    enlaces.forEach(([link, sec]) => { const r = sec.getBoundingClientRect(); link.classList.toggle('aqui', r.top < vh * 0.4 && r.bottom > vh * 0.4); });
    // El viaje sigue al scroll con un poco de inercia
    const meta = entre(-viaje.getBoundingClientRect().top / tramo(), 0, paradas.length - 1);
    const falta = meta - q;
    q = Math.abs(falta) < 0.002 || Math.abs(falta) > 1.5 ? meta : q + falta * 0.2;
    pintarViaje();
    const v = viaje.getBoundingClientRect();
    top.classList.toggle('en-viaje', v.top < vh * 0.5 && v.bottom > vh * 0.5);
    if (q !== meta) pedir();
  };
  const pedir = () => { pedido ||= requestAnimationFrame(dibujar); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  dibujar();

  // ---- Cursor: la foto de portada acompaña y las cruces se encienden
  if (matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', (e) => pon(hero, '--mx', (e.clientX / innerWidth * 2 - 1).toFixed(3)));
    [$('.lugares'), $('.pie')].forEach((zona) => {
      zona.classList.add('brillo');
      zona.addEventListener('pointermove', (e) => {
        const r = zona.getBoundingClientRect();
        pon(zona, '--x', `${e.clientX - r.left}px`);
        pon(zona, '--y', `${e.clientY - r.top}px`);
      });
    });
  }

  // El viaje cambia la altura de la página: si se llegó con un ancla, se vuelve a ella
  if (location.hash.length > 1) addEventListener('load', () => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));
})();
