# Portal Intranet Jirka

Página única para el personal de Jirka: accesos directos a las plataformas y promociones vigentes. Sin login; solo quien tiene el enlace la ve (no aparece en buscadores).

## Cómo agregar una promoción

1. Guarda la imagen en `public/img/promos/` (ej. `combo-navidad.jpg`).
2. Abre `public/datos.js` y agrega un bloque dentro de `PROMOS`:

   ```js
   {
     titulo: "Combo Navidad",
     descripcion: "2 makis + 2 bebidas a S/ 59.",
     imagen: "img/promos/combo-navidad.jpg",
     hasta: "2026-12-31", // opcional: se oculta sola después de esta fecha
   },
   ```
3. Sube el cambio a GitHub. Cloudflare publica la nueva versión solo.

## Cómo agregar un acceso directo

En `public/datos.js`, agrega un bloque dentro de `PORTALES` con `nombre`, `descripcion`, `enlace` e `imagen` (en `public/img/portales/`).

## Despliegue

Cloudflare Workers (archivos estáticos), conectado a este repositorio: cada push a `main` se publica automáticamente. Configuración en `wrangler.jsonc`.
