/* Arma la firma con los datos del formulario y la copia como texto con formato. */
(() => {
  'use strict';
  const BASE = 'https://transitur.pe/firma/';
  const $ = id => document.getElementById(id);
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const F = "font-family:Figtree,'Helvetica Neue',Helvetica,Arial,sans-serif;";
  const datos = () => Object.fromEntries([...new FormData($('datos'))].map(([k, v]) => [k, v.trim()]));

  /* Un dato por línea: qué es, y el dato con su enlace */
  const fila = (que, href, texto) => `<tr>
<td valign="top" style="padding:0 18px 6px 0;${F}font-size:13px;line-height:18px;color:#58646A;white-space:nowrap;">${que}</td>
<td valign="top" style="padding:0 0 6px;${F}font-size:13px;line-height:18px;white-space:nowrap;"><a href="${href}" target="_blank" style="color:#0F2F45;font-weight:600;text-decoration:none;">${texto}</a></td>
</tr>`;
  const tabla = 'cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;"';

  const firma = d => {
    const wa = `https://wa.me/${d.tel.replace(/\D/g, '')}`;
    return `<table ${tabla}>
<tr>
<td width="256" valign="middle" style="width:256px;padding:0;"><a href="https://transitur.pe/" target="_blank" style="text-decoration:none;"><img src="${BASE}transitur-firma-2.gif" width="256" height="168" alt="Transitur Perú" style="display:block;width:256px;height:168px;border:0;border-radius:0 0 0 34px;"></a></td>
<td valign="middle" style="padding:0 0 0 30px;">
<table ${tabla}>
<tr><td style="${F}font-size:24px;line-height:28px;font-weight:600;letter-spacing:-0.3px;color:#0F2F45;white-space:nowrap;">${esc(d.nombre)}</td></tr>
${d.cargo ? `<tr><td style="padding:3px 0 0;${F}font-size:14px;line-height:20px;color:#245E7E;white-space:nowrap;">${esc(d.cargo)}</td></tr>` : ''}
<tr><td style="padding:14px 0 0;font-size:0;line-height:0;"><table ${tabla.replace('collapse;', 'collapse;width:100%;')} width="100%"><tr><td height="1" style="height:1px;font-size:0;line-height:0;background:#BFCBD1;">&nbsp;</td></tr></table></td></tr>
<tr><td style="padding:14px 0 0;">
<table ${tabla}>
${fila('WhatsApp', wa, esc(d.tel))}
${fila('Correo', 'mailto:' + esc(d.correo), esc(d.correo))}
${fila('Web', 'https://transitur.pe/', 'transitur.pe')}
</table>
</td></tr>
</table>
</td>
</tr>
<tr><td colspan="2" style="padding:14px 0 0;${F}font-size:11px;line-height:16px;color:#58646A;white-space:nowrap;">Transitur Perú S.A.C. · RUC 20600322703 · Transporte turístico autorizado por el MTC</td></tr>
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
