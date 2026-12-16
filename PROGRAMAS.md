# Programas de un año — `/ruta`, `/base`, `/circulo`

Los tres productos que se venden desde el Bootcamp Financiero del **sábado 28 de noviembre
de 2026**. Fuente de la oferta: las fichas de *Qué incluye cada producto* en
`claude/estado-del-negocio.md` (proyecto Revolución del Dinero en Claude, 26 nov 2026) y
el copy de *Producto único* en `claude/creativo-y-contenido.md`. **No Notion.**

| Programa | URL | Individual | Para dos | 6 cuotas (ind. / dos) |
|---|---|---|---|---|
| Ruta del Revolucionario | `/ruta` | $700 (cobra $713) | $1.000 (cobra $1.018) | $126 / $180 al mes |
| Revolución Base | `/base` | $1.000 (cobra $1.018) | $1.500 (cobra $1.527) | $180 / $270 al mes |
| Círculo Privado | `/circulo` | $3.000 (cobra $3.054) | $4.500 (cobra $4.580) | $540 / $810 al mes |

**Los niveles NO se suman**: la Ruta tiene el Q&A mensual y el bono de 3 meses de
Revolución 360, que Base no lleva; Base y el Círculo tienen WhatsApp y 1:1, que la Ruta no
lleva. Cada nivel tiene su lista completa en `src/config/programas.js`.

**Visibilidad (Jonathan, 26 nov):** Base y el Círculo Privado se venden solo en el
Bootcamp. `/base` y `/circulo` funcionan (QR de la sala) pero no se enlazan desde la home,
el menú ni el pie, no están en el sitemap y llevan `noindex` (meta, prerender, middleware
y cabecera `X-Robots-Tag` en `vercel.json`). `/ruta` es pública y no enlaza a las otras
dos. Lo controla `publico` en `src/config/programas.js`.

**Garantías (en `/terminos`):** Ruta — 30 días (si hizo Despertar y Claridad y no tiene
claro a dónde se va su plata). Base y Círculo — la garantía doble.

**`/circulo` cambió de producto.** Antes era el "Círculo Presencial" de $1.000; ese
producto de Stripe se renombró a Revolución Base y ahora se vende en `/base`. `/circulo` es
el Círculo Privado de $3.000.

## Variables de entorno en Vercel

Hay que añadir **8** y redesplegar (el prefijo `REACT_APP_` se inyecta en el build).

| Variable | Price ID | Importe |
|---|---|---|
| `REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL` | `price_1Ufs0nEZnXZf6H7Bt57LBKun` | AUD 713,00 |
| `REACT_APP_STRIPE_PRICE_RUTA_PAREJA` | `price_1Ufs15EZnXZf6H7B2JqJHckO` | AUD 1.018,00 |
| `REACT_APP_STRIPE_PRICE_RUTA_INDIVIDUAL_CUOTAS` | `price_1Ufs15EZnXZf6H7BCGnB3jY8` | AUD 126,00/mes |
| `REACT_APP_STRIPE_PRICE_RUTA_PAREJA_CUOTAS` | `price_1Ufs16EZnXZf6H7BbkrP6wBz` | AUD 180,00/mes |
| `REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL` | `price_1Ufs0oEZnXZf6H7BF2iwIkOL` | AUD 3.054,00 |
| `REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA` | `price_1Ufs16EZnXZf6H7BWZz7U2yX` | AUD 4.580,00 |
| `REACT_APP_STRIPE_PRICE_PRIVADO_INDIVIDUAL_CUOTAS` | `price_1Ufs17EZnXZf6H7BkTF9OyzE` | AUD 540,00/mes |
| `REACT_APP_STRIPE_PRICE_PRIVADO_PAREJA_CUOTAS` | `price_1Ufs18EZnXZf6H7B7PR2W0fI` | AUD 810,00/mes |

**Revolución Base no necesita variables nuevas**: usa las cuatro
`REACT_APP_STRIPE_PRICE_CIRCULO_*` que ya están puestas (son los mismos precios). No las
borres ni las cambies.

El Círculo Privado usa variables `PRIVADO`, no `CIRCULO`, a propósito: las `CIRCULO_*`
apuntan a los precios de $1.000.

Si falta una variable, esa forma de pago aparece deshabilitada con un mensaje en español.
Si una variable apunta a un precio equivocado, `api/create-programa-checkout.js` lo detecta
(compara el importe contra Stripe) y **no cobra**.

## Flujo de compra desde la página

```
Elige individual o para dos, pago único o 6 cuotas, y llena el formulario
   ↓
1. POST /api/programa-lead → contacto en Revolución 360 con `<programa>-no-pago`
   (fire-and-forget; si el CRM falla, el checkout se abre igual)
2. Píxel → Lead
3. POST /api/create-programa-checkout → Stripe Checkout Session
   metadata: { nombre, tel, tier, plan, amigoNombre, amigoTel, amigoEmail, oferta, origen: 'web' }
   Sin códigos de descuento.
4. Píxel → InitiateCheckout → Stripe
   ↓
success_url → <ruta>/gracias     cancel_url → <ruta>
   ↓
5. /api/stripe-webhook (por `metadata.oferta`):
   · pone `acceso-comunidad` + el tag del programa, quita `<programa>-no-pago`
   · crea a la segunda persona como contacto propio, con los mismos tags
   · si es en cuotas, fija `cancel_at` para que se cobren exactamente 6 y se apague sola
6. <ruta>/gracias → Píxel Purchase + link de Calendly (solo Base y Círculo)
```

## Los QR del Bootcamp

Decisión de Jonathan (26 nov 2026): **los QR apuntan a las páginas**, no a los payment
links, para que la compra pida el correo de la segunda persona, guarde el contacto antes
del pago y termine en la página de gracias.

- `https://www.revoluciondeldinero.com/ruta`
- `https://www.revoluciondeldinero.com/base`
- `https://www.revoluciondeldinero.com/circulo`

Los payment links quedan como respaldo (por ejemplo, si la web falla en la sala).

## Los payment links de Stripe (respaldo)

Los 12 payment links creados el 25 nov llevan `metadata.oferta`
(`ruta-del-revolucionario`, `revolucion-base`, `circulo-privado`), la misma que usan las
páginas. El webhook los trata igual:

- pone los tags de pago (nombre y teléfono salen de lo que la persona escribe en Stripe);
- **apaga las cuotas al sexto cobro** y copia la metadata a la suscripción.

Lo que un QR **no** hace: no guarda el contacto antes del pago, no pide los datos de la
segunda persona (hay que mandarle el acceso a mano) y no pasa por la página de gracias.

🔴 Esto solo funciona con el código desplegado. Con la versión anterior del webhook, una
venta en cuotas por QR **no se apaga sola** y el comprador no llega al CRM.

## Tags de Revolución 360

| Momento | Ruta | Base | Privado |
|---|---|---|---|
| Llenó el formulario | `ruta-revolucionario-no-pago` | `revolucion-base-no-pago` | `circulo-privado-no-pago` |
| Pagó | `acceso-comunidad` + `ruta-revolucionario` | `acceso-comunidad` + `revolucion-base` | `acceso-comunidad` + `circulo-privado` |

Los tags se crean solos la primera vez. `acceso-comunidad` (el que dispara el correo con
el acceso a Skool) se pone **solo con el pago confirmado**, nunca al llenar el formulario.

## Archivos

**Nuevos**

| Archivo | Qué hace |
|---|---|
| `src/config/programas.js` | Nombres, precios, qué incluye. Fuente única del navegador. |
| `src/pages/Programa.js` / `.css` | La página de venta, una sola para los tres. |
| `src/pages/ProgramaGracias.js` | `<ruta>/gracias`. |
| `api/_lib/programas.js` | Price IDs, importes y tags. Fuente única del servidor. |
| `api/_lib/programaRegistration.js` | Revolución 360: lead y compra confirmada. |
| `api/programa-lead.js` | Guarda el contacto antes del pago. |
| `api/create-programa-checkout.js` | Crea la Stripe Checkout Session. |

**Modificados** — `api/stripe-webhook.js`, `src/App.js`, `src/seoData.js`,
`middleware.js`, `vercel.json`, `public/sitemap.xml`, `.env.example`,
`src/pages/Home.js` (tarjetas, botones y preguntas) y `src/pages/Terminos.js`.

**Se conservan sin ruta, como referencia** — `src/pages/Circulo.js`,
`src/pages/CirculoGracias.js`, `src/config/circulo.js`, y los endpoints
`api/circulo-lead.js` y `api/create-circulo-checkout.js` (siguen respondiendo, por si
alguien tiene abierta la página vieja).

## Pendientes para Jonathan

1. Añadir las 8 variables en Vercel y redesplegar **antes del sábado**.
2. Hacer una compra de prueba real de punta a punta (ver abajo "Cómo probar").
Resuelto el 26 nov: el texto sale de las fichas del proyecto (sin "grabadas": se promete
una carpeta nueva cada dos semanas) · garantías de 30 días y doble en `/terminos` · la Ruta
no lleva Calendly en gracias (no tiene 1:1); Base y el Círculo sí · la entrada al Bootcamp
es presencial o en vivo, y quien compra el día del Bootcamp ya la usó · el `cancel_at`
automático del webhook se queda (si la suscripción ya trae fecha, no la toca).

Fuera de alcance antes del Bootcamp: el order bump de Revolución 360 en el checkout de la
Ruta (360 cobra en USD y la Ruta en AUD; Stripe Checkout no mezcla monedas).

## Cómo probar

- Sin tocar nada real: `node scripts/test-programas.js` simula el webhook y el checkout
  con Stripe y Revolución 360 falsos (18 casos: página, QR, cuotas, precio equivocado…).
- De punta a punta: en producción, comprar la Ruta individual en cuotas ($126), comprobar
  en Revolución 360 los tags y en Stripe que la suscripción tiene fecha de cancelación a seis
  meses, y reembolsar.
