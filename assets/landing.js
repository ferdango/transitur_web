// Cotización: arma el mensaje en el navegador y abre WhatsApp. Aquí no se guarda nada.
(() => {
  const WHATSAPP = '51966461384';
  const en = document.documentElement.lang === 'en';
  const $ = (id) => document.getElementById(id);

  // En inglés las etiquetas van también en español, para que el equipo en Lima lea el pedido al vuelo.
  const T = en
    ? { hola: 'Hello Transitur, I would like a quote.\n(Solicitud de cotización)', nombre: 'Contact name / Nombre de contacto', pais: 'Country / País', servicio: 'Service / Servicio', fecha: 'Start date / Fecha de inicio', pax: 'Passengers / Pasajeros', programa: 'Program / Programa' }
    : { hola: 'Hola, Transitur. Quiero una cotización.', nombre: 'Nombre de contacto', pais: 'País', servicio: 'Servicio', fecha: 'Fecha de inicio', pax: 'Pasajeros', programa: 'Programa' };

  // El menú va en negativo sobre la portada y pasa a blanco al bajar
  const top = document.querySelector('.top');
  const fijar = () => top.classList.toggle('fija', window.scrollY > 40);
  document.documentElement.classList.add('js');
  addEventListener('scroll', fijar, { passive: true });
  fijar();

  // En el celular, cotizar y WhatsApp quedan a mano; se esconden donde ya hay un botón para eso
  const barra = document.querySelector('.barra');
  const estorba = [document.querySelector('.hero'), document.querySelector('.dest'), document.querySelector('.grupo'), document.querySelector('.cot'), document.querySelector('.pie')];
  const asomar = () => barra.classList.toggle('sale', !estorba.some((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight - 40 && r.bottom > innerHeight * 0.35; }));
  addEventListener('scroll', asomar, { passive: true });

  // Hora de Lima
  const reloj = $('lima-time');
  const hora = () => { reloj.textContent = new Intl.DateTimeFormat(en ? 'en-US' : 'es-PE', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Lima' }).format(new Date()); };
  hora();
  setInterval(hora, 15000);

  // El menú del celular y el de idioma se cierran al elegir, al tocar fuera o con Escape
  const listas = document.querySelectorAll('.menu, .idioma');
  document.addEventListener('click', (e) => listas.forEach((d) => { if (!d.contains(e.target) || e.target.closest('a')) d.open = false; }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    listas.forEach((d) => { if (d.open) { d.open = false; d.querySelector('summary').focus(); } });
  });

  // Desde una ficha de servicio se llega al formulario con ese servicio ya elegido
  const servicio = $('q-service');
  const programa = $('q-details');
  const resalta = (c) => { c.classList.remove('lleno'); void c.offsetWidth; c.classList.add('lleno'); };
  document.querySelectorAll('[data-servicio]').forEach((a) => a.addEventListener('click', () => {
    // Una visita o el hotel se suman al programa; no cambian el servicio que ya se eligió
    const { suma } = a.dataset;
    if (suma && !programa.value.split('\n').includes(suma)) {
      programa.value = `${programa.value}\n${suma}`.trim();
      resalta(programa);
    }
    if (suma && servicio.value) return;
    servicio.value = [...servicio.options].find((o) => o.dataset.es === a.dataset.servicio).value;
    servicio.dispatchEvent(new Event('change', { bubbles: true }));
    resalta(servicio);
  }));

  // País: se escribe para buscar, en español o en inglés y sin importar las tildes, y se elige de la lista
  {
    const campo = $('q-country');
    const lista = $('q-paises');
    const nada = lista.nextElementSibling;
    const codigos = 'AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BR BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN VG VI WF EH YE ZM ZW'.split(' ');
    const otros = { US: 'usa eeuu ee uu america', GB: 'uk inglaterra england escocia scotland gales wales', NL: 'holanda holland', AE: 'uae emiratos', KR: 'corea', CZ: 'checoslovaquia czech' };
    const llano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const nombres = (idioma) => { const n = new Intl.DisplayNames(idioma, { type: 'region' }); const c = new Intl.DisplayNames(idioma, { type: 'region', style: 'short' }); return (k) => (k === 'HK' || k === 'MO' ? c : n).of(k); };
    const [propio, otro] = (en ? ['en', 'es'] : ['es', 'en']).map(nombres);
    const paises = codigos
      .map((k) => ({ nombre: propio(k), clave: llano(propio(k)), busca: ` ${llano(`${propio(k)} ${otro(k)} ${otros[k] || ''}`)} ${k.toLowerCase()} ` }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, en ? 'en' : 'es'));
    let elegido = '';
    let va = -1;

    const marcar = (i) => {
      const filas = lista.children;
      filas[va]?.classList.remove('va');
      va = i;
      const f = filas[va];
      if (!f) { campo.removeAttribute('aria-activedescendant'); return; }
      f.classList.add('va');
      campo.setAttribute('aria-activedescendant', f.id);
      if (f.offsetTop < lista.scrollTop) lista.scrollTop = f.offsetTop - 6;
      else if (f.offsetTop + f.offsetHeight > lista.scrollTop + lista.clientHeight) lista.scrollTop = f.offsetTop + f.offsetHeight - lista.clientHeight + 6;
    };
    const cerrar = () => { lista.hidden = true; nada.hidden = true; campo.setAttribute('aria-expanded', 'false'); marcar(-1); };
    const hallar = (texto) => {
      const q = llano(texto);
      return paises.filter((p) => p.busca.includes(` ${q}`)).sort((a, b) => b.clave.startsWith(q) - a.clave.startsWith(q));
    };
    const abrir = (todos) => {
      const q = todos ? '' : campo.value;
      const hay = llano(q) ? hallar(q) : paises;
      lista.replaceChildren(...hay.map((p, i) => {
        const li = document.createElement('li');
        li.id = `q-pais-${i}`;
        li.role = 'option';
        li.textContent = p.nombre;
        li.ariaSelected = String(p.nombre === elegido);
        return li;
      }));
      lista.hidden = !hay.length;
      nada.hidden = !!hay.length;
      campo.setAttribute('aria-expanded', String(!!hay.length));
      va = -1;
      const i = hay.findIndex((p) => p.nombre === elegido);
      lista.scrollTop = 0;
      marcar(i >= 0 ? i : llano(q) && hay.length ? 0 : -1);
    };
    const validar = () => campo.setCustomValidity(campo.value.trim() && campo.value !== elegido ? (en ? 'Choose a country from the list' : 'Elige un país de la lista') : '');
    const elegir = (nombre) => {
      elegido = nombre;
      campo.value = nombre;
      validar();
      cerrar();
      campo.dispatchEvent(new Event('change', { bubbles: true }));
    };

    campo.addEventListener('focus', () => campo.select());
    campo.addEventListener('click', () => { if (lista.hidden) abrir(campo.value === elegido); });
    campo.addEventListener('input', () => { elegido = ''; validar(); abrir(); });
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lista.hidden) { abrir(campo.value === elegido); return; }
        const n = lista.children.length;
        marcar(e.key === 'ArrowDown' ? (va + 1) % n : (va <= 0 ? n : va) - 1);
      } else if (e.key === 'Enter' && !lista.hidden) {
        e.preventDefault();
        if (lista.children[va]) elegir(lista.children[va].textContent);
      } else if (e.key === 'Escape') cerrar();
    });
    // Tocar una fila no le quita el foco al campo
    lista.addEventListener('mousedown', (e) => e.preventDefault());
    lista.addEventListener('mousemove', (e) => { const li = e.target.closest('li'); if (li && !li.classList.contains('va')) { lista.children[va]?.classList.remove('va'); va = [...lista.children].indexOf(li); li.classList.add('va'); campo.setAttribute('aria-activedescendant', li.id); } });
    lista.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) elegir(li.textContent); });
    // Al salir, un nombre completo o una sola coincidencia se da por elegido
    campo.addEventListener('blur', () => {
      if (campo.value.trim() && campo.value !== elegido) {
        const q = llano(campo.value);
        const hay = q ? hallar(q) : [];
        const p = hay.find((x) => x.clave === q) || (hay.length === 1 && hay[0]);
        if (p) { elegir(p.nombre); return; }
      }
      cerrar();
    });
  }

  // Si el número exacto vino del control de la flota, va junto al rango; elegir otro rango a mano lo borra
  const pax = $('q-pax');
  pax.addEventListener('change', () => { delete pax.dataset.exacto; });

  const hoy = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  $('q-date').min = `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;

  $('quote-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (id) => $(id).value.trim();
    // Mes en letras: 03/04 no significa lo mismo en todos los países.
    const [a, m, d] = val('q-date').split('-').map(Number);
    const fecha = new Intl.DateTimeFormat(en ? 'en-GB' : 'es-PE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(a, m - 1, d));
    const opcion = $('q-service').selectedOptions[0];
    const es = opcion.dataset.es;
    const mensaje = [
      T.hola,
      '',
      `${T.nombre}: ${val('q-name')}`,
      `${T.pais}: ${val('q-country')}`,
      `${T.servicio}: ${opcion.text}${es !== opcion.text ? ` / ${es}` : ''}`,
      `${T.fecha}: ${fecha}`,
      `${T.pax}: ${pax.querySelector(':checked').value}${pax.dataset.exacto ? ` (${pax.dataset.exacto})` : ''}`,
      ...(val('q-details') ? [`${T.programa}: ${val('q-details')}`] : []),
    ].join('\n');
    window.location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  });
})();
