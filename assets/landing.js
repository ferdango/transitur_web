// Cotización: arma el mensaje en el navegador y abre WhatsApp. Aquí no se guarda nada.
(() => {
  const WHATSAPP = '51966461384';
  const en = document.documentElement.lang === 'en';
  const $ = (id) => document.getElementById(id);

  // En inglés las etiquetas van también en español, para que el equipo en Lima lea el pedido al vuelo.
  const T = en
    ? { hola: 'Hello Transitur, I would like a quote.\n(Solicitud de cotización)', nombre: 'Contact name / Nombre de contacto', pais: 'Country / País', celular: 'Mobile / Celular', correo: 'Email / Correo', servicio: 'Service / Servicio', fecha: 'Start date / Fecha de inicio', pax: 'Passengers / Pasajeros', programa: 'Program / Programa' }
    : { hola: 'Hola, Transitur. Quiero una cotización.', nombre: 'Nombre de contacto', pais: 'País', celular: 'Celular', correo: 'Correo', servicio: 'Servicio', fecha: 'Fecha de inicio', pax: 'Pasajeros', programa: 'Programa' };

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

  // País y prefijo: se escribe para buscar, en español o en inglés y sin importar las tildes, y se elige de la lista
  const llano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const paises = (() => {
    const datos = 'AF93 AX358 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BQ599 BA387 BW267 BR55 BN673 BG359 BF226 BI257 CV238 KH855 CM237 CA1 KY1 CF236 TD235 CL56 CN86 CX61 CC61 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GP590 GU1 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1 JP81 JE44 JO962 KZ7 KE254 KI686 KP850 KR82 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 MK389 MP1 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 BL590 SH290 KN1 LC1 MF590 PM508 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1 TN216 TR90 TM993 TC1 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VG1 VI1 WF681 EH212 YE967 ZM260 ZW263';
    const otros = { US: 'usa eeuu ee uu america', GB: 'uk inglaterra england escocia scotland gales wales', NL: 'holanda holland', AE: 'uae emiratos', KR: 'corea', CZ: 'checoslovaquia czech' };
    const nombres = (idioma) => { const n = new Intl.DisplayNames(idioma, { type: 'region' }); const c = new Intl.DisplayNames(idioma, { type: 'region', style: 'short' }); return (k) => (k === 'HK' || k === 'MO' ? c : n).of(k); };
    const [propio, otro] = (en ? ['en', 'es'] : ['es', 'en']).map(nombres);
    return datos.split(' ').map((d) => {
      const k = d.slice(0, 2);
      const tel = d.slice(2);
      const nombre = propio(k);
      return { k, tel, nombre, clave: llano(nombre), busca: ` ${llano(`${nombre} ${otro(k)} ${otros[k] || ''}`)} ${k.toLowerCase()} ${tel} ` };
    }).sort((a, b) => a.nombre.localeCompare(b.nombre, en ? 'en' : 'es'));
  })();
  // Varios países comparten prefijo: este es el que va primero
  const primero = { 1: 'US', 7: 'RU', 39: 'IT', 44: 'GB', 47: 'NO', 61: 'AU', 64: 'NZ', 212: 'MA', 262: 'RE', 290: 'SH', 358: 'FI', 590: 'GP', 599: 'CW' };
  const esPrimero = (p) => !primero[p.tel] || primero[p.tel] === p.k;
  const hallar = (texto) => {
    const q = llano(texto);
    const peso = (p) => (p.tel === q ? 4 + esPrimero(p) : 0) + p.clave.startsWith(q);
    return paises.filter((p) => p.busca.includes(` ${q}`)).sort((a, b) => peso(b) - peso(a));
  };

  // Lista con buscador: la usan el país y el prefijo del celular
  const buscador = (campo, { fila, actual, elegir }) => {
    const lista = $(campo.getAttribute('aria-controls'));
    const nada = lista.nextElementSibling;
    let hay = [];
    let va = -1;
    const marcar = (i, mover = true) => {
      lista.children[va]?.classList.remove('va');
      va = i;
      const f = lista.children[va];
      if (!f) { campo.removeAttribute('aria-activedescendant'); return; }
      f.classList.add('va');
      campo.setAttribute('aria-activedescendant', f.id);
      if (!mover) return;
      if (f.offsetTop < lista.scrollTop) lista.scrollTop = f.offsetTop - 6;
      else if (f.offsetTop + f.offsetHeight > lista.scrollTop + lista.clientHeight) lista.scrollTop = f.offsetTop + f.offsetHeight - lista.clientHeight + 6;
    };
    const cerrar = () => { lista.hidden = true; nada.hidden = true; campo.setAttribute('aria-expanded', 'false'); marcar(-1); };
    const abrir = (todos) => {
      const q = todos ? '' : llano(campo.value);
      hay = q ? hallar(q) : paises;
      const ya = actual();
      lista.replaceChildren(...hay.map((p, i) => {
        const li = document.createElement('li');
        li.id = `${lista.id}-${i}`;
        li.role = 'option';
        li.ariaSelected = String(p === ya);
        li.append(...fila(p));
        return li;
      }));
      lista.hidden = !hay.length;
      nada.hidden = !!hay.length;
      campo.setAttribute('aria-expanded', String(!!hay.length));
      va = -1;
      lista.scrollTop = 0;
      const i = hay.indexOf(ya);
      marcar(q ? 0 : i);
    };
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (lista.hidden) { if (nada.hidden) abrir(!!actual()); return; }
        marcar(e.key === 'ArrowDown' ? (va + 1) % hay.length : (va <= 0 ? hay.length : va) - 1);
      } else if (e.key === 'Enter' && !(lista.hidden && nada.hidden)) {
        e.preventDefault();
        if (hay[va]) elegir(hay[va]);
      }
    });
    // Tocar una fila no le quita el foco al campo
    const cual = (e) => [...lista.children].indexOf(e.target.closest('li'));
    lista.addEventListener('mousedown', (e) => e.preventDefault());
    lista.addEventListener('mousemove', (e) => { const i = cual(e); if (i >= 0 && i !== va) marcar(i, false); });
    lista.addEventListener('click', (e) => { const i = cual(e); if (i >= 0) elegir(hay[i]); });
    return { abrir, cerrar, abierto: () => !(lista.hidden && nada.hidden) };
  };

  // Celular: el prefijo sale del idioma del navegador, sigue al país elegido y se puede cambiar a mano
  const numero = $('q-phone');
  const prefijo = $('q-prefix');
  const caja = $('q-prefix-box');
  const busca = $('q-prefix-find');
  let pre;
  let aMano = false;
  const bandera = (p) => { const i = new Image(24, 16); i.loading = 'lazy'; i.alt = ''; i.src = `/assets/banderas/${p.k.toLowerCase()}.svg`; return i; };
  const texto = (t, c) => { const e = document.createElement('span'); e.textContent = t; if (c) e.className = c; return e; };
  const ponPrefijo = (p) => {
    pre = p;
    const b = bandera(p);
    b.loading = 'eager';
    prefijo.replaceChildren(b, texto(`+${p.tel}`));
    prefijo.setAttribute('aria-label', `${en ? 'Country code' : 'Prefijo'}: ${p.nombre} +${p.tel}`);
  };
  const region = (navigator.languages || []).map((l) => l.split('-').pop()).find((r) => /^[A-Z]{2}$/.test(r) && paises.some((p) => p.k === r));
  ponPrefijo(paises.find((p) => p.k === (region || (en ? 'US' : 'PE'))));
  const cerrarCaja = () => { caja.hidden = true; prefijo.setAttribute('aria-expanded', 'false'); lp.cerrar(); };
  const lp = buscador(busca, {
    actual: () => pre,
    fila: (p) => [bandera(p), texto(p.nombre), texto(`+${p.tel}`, 'cel__n')],
    elegir: (p) => { aMano = true; ponPrefijo(p); cerrarCaja(); numero.focus(); },
  });
  prefijo.addEventListener('click', () => {
    if (!caja.hidden) { cerrarCaja(); return; }
    caja.hidden = false;
    prefijo.setAttribute('aria-expanded', 'true');
    busca.value = '';
    lp.abrir(true);
    busca.focus({ preventScroll: true });
  });
  busca.addEventListener('input', (e) => { e.stopPropagation(); lp.abrir(); });
  busca.addEventListener('change', (e) => e.stopPropagation());
  caja.addEventListener('keydown', (e) => { if (e.key === 'Escape') { cerrarCaja(); prefijo.focus(); } });
  caja.parentElement.addEventListener('focusout', (e) => { if (!caja.hidden && !caja.parentElement.contains(e.relatedTarget)) cerrarCaja(); });
  document.addEventListener('pointerdown', (e) => { if (!caja.hidden && !caja.parentElement.contains(e.target)) cerrarCaja(); });
  // Si pegan el número completo (+56 9…), el prefijo pasa a su botón
  const separar = () => {
    const t = numero.value.trim();
    const inicio = /^\(?(\+|00)/;
    if (!inicio.test(t)) return;
    const d = t.replace(inicio, '').replace(/\D/g, '');
    const de = [3, 2, 1].map((n) => paises.filter((p) => p.tel === d.slice(0, n))).find((l) => l.length);
    if (!de || d.length < 8) return;
    const p = de.includes(pre) ? pre : de.find(esPrimero) || de[0];
    aMano = true;
    ponPrefijo(p);
    let quita = p.tel.length;
    numero.value = t.replace(inicio, '').replace(/\d/g, (c) => (quita-- > 0 ? '' : c)).replace(/^[\s).-]+/, '').trim();
  };
  const validarNumero = () => {
    const t = numero.value.trim();
    const n = t.replace(/\D/g, '').length;
    numero.setCustomValidity(t && (n < 6 || n > 14 || /[^\d\s().+-]/.test(t)) ? (en ? 'Enter a valid mobile number' : 'Escribe un número de celular válido') : '');
  };
  numero.addEventListener('input', () => { separar(); validarNumero(); });

  {
    const campo = $('q-country');
    let elegido = null;
    const validar = () => campo.setCustomValidity(campo.value.trim() && !elegido ? (en ? 'Choose a country from the list' : 'Elige un país de la lista') : '');
    const elegir = (p) => {
      elegido = p;
      campo.value = p.nombre;
      validar();
      l.cerrar();
      if (!aMano) ponPrefijo(p);
      campo.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const l = buscador(campo, { actual: () => elegido, fila: (p) => [p.nombre], elegir });
    campo.addEventListener('focus', () => campo.select());
    campo.addEventListener('click', () => { if (!l.abierto()) l.abrir(!!elegido); });
    campo.addEventListener('input', () => { elegido = null; validar(); l.abrir(); });
    campo.addEventListener('keydown', (e) => { if (e.key === 'Escape') l.cerrar(); });
    // Al salir, un nombre completo o una sola coincidencia se da por elegido
    campo.addEventListener('blur', () => {
      const q = llano(campo.value);
      if (q && !elegido) {
        const hay = hallar(q);
        const p = hay.find((x) => x.clave === q) || (hay.length === 1 && hay[0]);
        if (p) { elegir(p); return; }
      }
      l.cerrar();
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
      `${T.celular}: +${pre.tel} ${val('q-phone')}`,
      ...(val('q-email') ? [`${T.correo}: ${val('q-email')}`] : []),
      `${T.servicio}: ${opcion.text}${es !== opcion.text ? ` / ${es}` : ''}`,
      `${T.fecha}: ${fecha}`,
      `${T.pax}: ${pax.querySelector(':checked').value}${pax.dataset.exacto ? ` (${pax.dataset.exacto})` : ''}`,
      ...(val('q-details') ? [`${T.programa}: ${val('q-details')}`] : []),
    ].join('\n');
    window.location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  });
})();
