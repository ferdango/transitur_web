# transitur.pe

Sitio público de Transitur Perú SAC en GitHub Pages (dominio `transitur.pe`, DNS en RCP).

| Ruta | Qué hace |
|---|---|
| `/` | Landing en inglés (`index.html`), para agencias y operadores del exterior |
| `/es/` | La misma landing en español (`es/index.html`). Si cambia un texto o un dato, cambiarlo en las dos |
| `/tours/colonial-lima/` y `/es/tours/lima-clasica-y-colonial/` | Recorrido Lima Clásica y Colonial. Usa además `assets/recorrido.css` y `assets/recorrido.js` |
| `/tours/paracas-ica-day-trip/` y `/es/tours/full-day-paracas-ica/` | Full Day Paracas–Ica, con la misma plantilla. Sin precios publicados |
| `/login` | Redirige a `admin.transitur.pe/login` |
| `/reclamos` | Libro de Reclamaciones virtual (Ley N° 29571). Guarda en el proyecto Supabase de reclamaciones con la clave pública; solo puede insertar mediante la RPC `registrar_reclamacion` |
| `/firma/` | Firma de correo animada para copiar en Gmail (sin indexar). Los correos enviados cargan sus imágenes desde aquí: no mover ni borrar `firma/*.gif` y `firma/*.png` |
| cualquier otra | `404.html` con enlaces al inicio, al sistema y al libro |

La landing usa `assets/landing.css` y `assets/landing.js`. El formulario arma un mensaje de WhatsApp en el navegador: no guarda ni envía datos. El país y el prefijo del celular usan la misma lista de `landing.js`; las banderas están en `assets/banderas/` (country-flag-icons, licencia MIT).

Sigue el manual de marca v3.1 «T en ruta · Ruta pintada» (Figtree, azul profundo y arcilla; la arcilla solo en formas, nunca como texto sobre blanco). Los colores están en `:root` de `landing.css`; logo, ilustraciones y unidades son los `assets/*.svg`. Las imágenes para compartir son los `assets/og-*.jpg` (1200×630). Al agregar una página: título, descripción, canonical, hreflang en ambos idiomas, Open Graph y su entrada en `sitemap.xml`; si trae fotos de terceros, sumarlas a los créditos. Servicios, capacidades y condiciones salen del Tarifario 2027 (sin precios).

Íconos: retícula 48 × 48, trazo de 3, cantos rectos y un solo tramo de arcilla (`.r`), con una capa de luz en niebla (`.n`). Las microinteracciones comunes están en `assets/micro.js` y `assets/movimiento.css`; se apagan con «reducir movimiento». Figtree se sirve desde `assets/fuentes/` (licencia OFL), sin Google Fonts. Al cambiar una página, actualizar su `lastmod` en `sitemap.xml`.

Velocidad: las fotos se sirven en AVIF desde `assets/fotos/avif/`, con el WebP como respaldo. Al agregar o cambiar una foto, poner el `<img>` con su `sizes` y ejecutar `python3 herramientas/fotos.py`, que crea los tamaños y arma el `<picture>`. En el celular, las fotos a pantalla completa usan un recorte vertical: si cambia su `object-position`, cambiarlo también en `VERTICAL`. GitHub Pages ya entrega el sitio con caché Varnish (Fastly), con un nodo en Lima.

No publicar aquí documentos internos (reservas, calendarios, reportes): este repositorio es público y su historial también.

`320984146fc0e8e8955ad48b2a196303.txt` es la clave pública de IndexNow (avisa a Bing y otros buscadores) y `google86205f1f61584e6b.html` verifica Google Search Console: no borrarlos.
