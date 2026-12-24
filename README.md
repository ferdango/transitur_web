# transitur.pe

Sitio público de Transitur Perú SAC en GitHub Pages (dominio `transitur.pe`, DNS en RCP).

| Ruta | Qué hace |
|---|---|
| `/` | Landing en inglés (`index.html`), para agencias y operadores del exterior |
| `/es/` | La misma landing en español (`es/index.html`). Si cambia un texto o un dato, cambiarlo en las dos |
| `/login` | Redirige al inicio de sesión del sistema interno. Cuando `admin.transitur.pe` esté activo, cambiar ahí la dirección y el hash del script en la CSP |
| `/reclamos` | Libro de Reclamaciones virtual (Ley N° 29571). Guarda en el proyecto Supabase de reclamaciones con la clave pública; solo puede insertar mediante la RPC `registrar_reclamacion` |
| cualquier otra | `404.html` con enlaces al inicio, al sistema y al libro |

La landing usa `assets/landing.css` y `assets/landing.js`. El formulario arma un mensaje de WhatsApp en el navegador: no guarda ni envía datos.

Sigue el manual de marca v3.1 «T en ruta · Ruta pintada» (Figtree, azul profundo y arcilla; la arcilla solo en formas, nunca como texto sobre blanco). Los colores están en `:root` de `landing.css`; logo, ilustraciones y unidades son los `assets/*.svg`. Las imágenes para compartir son `assets/og-en.png` y `assets/og-es.png`. Servicios, capacidades y condiciones salen del Tarifario 2027 (sin precios).

No publicar aquí documentos internos (reservas, calendarios, reportes): este repositorio es público y su historial también.
