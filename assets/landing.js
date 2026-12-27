// Cotización: arma el mensaje en el navegador y abre WhatsApp. Aquí no se guarda nada.
(() => {
  const WHATSAPP = '51966461384';
  const en = document.documentElement.lang === 'en';
  const $ = (id) => document.getElementById(id);

  // En inglés las etiquetas van también en español, para que el equipo en Lima lea el pedido al vuelo.
  const T = en
    ? { hola: 'Hello Transitur, I would like a quote.\n(Solicitud de cotización)', nombre: 'Name and agency / Nombre y agencia', pais: 'Country / País', servicio: 'Service / Servicio', fecha: 'Start date / Fecha de inicio', pax: 'Passengers / Pasajeros', programa: 'Program / Programa' }
    : { hola: 'Hola, Transitur. Quiero una cotización.', nombre: 'Nombre y agencia', pais: 'País', servicio: 'Servicio', fecha: 'Fecha de inicio', pax: 'Pasajeros', programa: 'Programa' };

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
      `${T.pax}: ${val('q-pax')}`,
      ...(val('q-details') ? [`${T.programa}: ${val('q-details')}`] : []),
    ].join('\n');
    window.location.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  });
})();
