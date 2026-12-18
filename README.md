# Portal Intranet Jirka

Página única para el personal de Jirka: accesos directos a las plataformas y promociones vigentes. Se entra con un PIN general de 4 dígitos.

## Promociones

Se publican desde el mismo portal con el botón **+ Nueva promo** (imagen, título, descripción, fecha de vigencia, condiciones y venta sugerida). Pasada la fecha de vigencia, la promo pasa sola a **Promociones finalizadas**, en gris. Con **Quitar promo** se borra.

Las promos y sus imágenes se guardan en Cloudflare KV (no en este repositorio).

## Accesos directos

En `public/datos.js`, agrega un bloque dentro de `PORTALES` con `nombre`, `descripcion`, `enlace` e `imagen` (en `public/img/portales/`).

## PIN

El repositorio solo guarda la huella del PIN (`PIN_HASH` en `wrangler.jsonc`), no el PIN. Para cambiarlo, genera la huella nueva:

```
node -e "console.log(require('crypto').createHash('sha256').update('jirka-portal:NUEVO_PIN').digest('hex'))"
```

Tras 10 intentos fallidos, ese equipo queda bloqueado 15 minutos.

## Desarrollo y despliegue

- Local: `npm install` y `npm run dev` → http://localhost:8787
- Cloudflare Workers, conectado a este repositorio: cada push a `main` se publica solo. El espacio KV `PROMOS` se crea automáticamente en el primer despliegue.
