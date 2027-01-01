/* Arma la firma con los datos del formulario y la copia como texto con formato. */
(() => {
  'use strict';
  const BASE = 'https://transitur.pe/firma/';
  const $ = id => document.getElementById(id);
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const F = "font-family:Figtree,'Helvetica Neue',Helvetica,Arial,sans-serif;";
  const datos = () => Object.fromEntries([...new FormData($('datos'))].map(([k, v]) => [k, v.trim()]));

  const fila = (icono, alt, href, texto) => `<tr>
<td width="26" valign="middle" style="width:26px;padding:3px 0;"><img src="${BASE}${icono}.png" width="16" height="16" alt="${alt}" style="display:block;width:16px;height:16px;border:0;"></td>
<td valign="middle" style="padding:3px 0;${F}font-size:14px;line-height:18px;white-space:nowrap;"><a href="${href}" target="_blank" style="color:#0F2F45;text-decoration:none;">${texto}</a></td>
</tr>`;

  const firma = d => {
    const wa = `https://wa.me/${d.tel.replace(/\D/g, '')}`;
    return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">
<tr>
<td width="240" valign="middle" style="width:240px;padding:0;"><a href="https://transitur.pe/" target="_blank" style="text-decoration:none;"><img src="${BASE}transitur-firma.gif" width="240" height="200" alt="Transitur Perú: transporte turístico privado" style="display:block;width:240px;height:200px;border:0;border-radius:0 0 0 40px;"></a></td>
<td valign="middle" style="padding:0 0 0 26px;">
<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">
<tr><td colspan="2" style="${F}font-size:22px;line-height:26px;font-weight:700;color:#0F2F45;white-space:nowrap;">${esc(d.nombre)}</td></tr>
<tr><td colspan="2" style="${F}font-size:14px;line-height:20px;color:#245E7E;">${d.cargo ? esc(d.cargo) + ' · ' : ''}Transitur Perú</td></tr>
<tr><td colspan="2" style="padding:5px 0 7px;"><img src="${BASE}pincelada.png" width="84" height="18" alt="" style="display:block;width:84px;height:18px;border:0;"></td></tr>
${fila('whatsapp', 'WhatsApp', wa, esc(d.tel))}
${fila('correo', 'Correo', 'mailto:' + esc(d.correo), esc(d.correo))}
${fila('web', 'Web', 'https://transitur.pe/', 'transitur.pe')}
<tr><td colspan="2" style="padding:10px 0 0;${F}font-size:11px;line-height:16px;color:#58646A;white-space:nowrap;">Transitur Perú S.A.C. · RUC 20600322703<br>Transporte turístico autorizado por el MTC</td></tr>
</table>
</td>
</tr>
</table>`;
  };

  const textoWa = d => `*${d.nombre}*\n${d.cargo ? d.cargo + ' · ' : ''}*Transitur Perú*\nTransporte turístico privado\n\n📲 ${d.tel}\n✉️ ${d.correo}\n🌐 transitur.pe`;

  const pintar = () => { const d = datos(); $('firma').innerHTML = firma(d); $('wa').textContent = textoWa(d); };

  let reloj;
  const avisar = (id, msg) => { $(id).textContent = msg; clearTimeout(reloj); reloj = setTimeout(() => { $(id).textContent = ''; }, 5000); };
  const aMano = el => {
    const r = document.createRange(), s = getSelection();
    r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r);
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* sin permiso */ }
    if (ok) s.removeAllRanges();
    return ok;
  };

  $('copiar').addEventListener('click', async () => {
    const html = firma(datos());
    let ok = false;
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([$('firma').innerText], { type: 'text/plain' })
      })]);
      ok = true;
    } catch (e) { ok = aMano($('firma')); }
    avisar('aviso', ok ? 'Firma copiada. Pégala en Gmail.' : 'La firma quedó seleccionada: cópiala con Cmd + C o Ctrl + C.');
  });
  const copiarTexto = async (texto, id, ok) => {
    try { await navigator.clipboard.writeText(texto); avisar(id, ok); } catch (e) { avisar(id, 'No se pudo copiar. Inténtalo otra vez.'); }
  };
  $('codigo').addEventListener('click', () => copiarTexto(firma(datos()), 'aviso', 'Código copiado.'));
  $('copiar-wa').addEventListener('click', () => copiarTexto(textoWa(datos()), 'aviso-wa', 'Texto copiado.'));
  $('datos').addEventListener('input', pintar);
  $('datos').addEventListener('submit', e => e.preventDefault());
  pintar();
})();
