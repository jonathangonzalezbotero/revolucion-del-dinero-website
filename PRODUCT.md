# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

El sitio es de **Revolución del Dinero**, la marca personal de educación financiera en español de Jonathan González. El público cambia según la página (confirmado el 15 dic 2026):

- **Eventos presenciales** (taller, Bootcamp Financiero): latinos que viven en Australia, sobre todo en Gold Coast.
- **Ruta del Revolucionario** (online) y **Revolución 360** (la app): cualquier persona que hable español, en cualquier país.
- **Revolución Base** y **Círculo Privado**: se venden solo en el Bootcamp, por QR en la sala; no se enlazan ni se indexan.
- Hoy llegan a `/360` por cuatro caminos: el contenido orgánico de Jonathan, su comunidad y sus eventos, los enlaces de referido (`/r/<código>`, `?ref=`) y anuncios de Meta (gente que no lo conoce).

Mercados prioritarios para 360: Australia y Estados Unidos. Meta: 500 personas pagando a marzo de 2027 y 4.000 a fin de 2027.

## Product Purpose

Que una persona ponga su dinero en orden y lo sostenga en el tiempo. El sitio vende la escalera de Revolución del Dinero: eventos presenciales, programas de un año (Ruta, Base, Círculo Privado) y la app Revolución 360.

Revolución 360 (`app.revoluciondeldinero.com`) sirve para planear el año y cerrar cada mes: plan anual, lo que hay por pagar, metas, deudas e impuestos, inversiones, cierre de mes, diagnóstico, academia y retos. Cuesta US$1 el primer mes y después US$8 al mes o US$80 al año. Un solo plan, todo incluido.

Éxito de `/360`: que quien llega empiece el primer mes por US$1 y siga pagando después.

## Positioning

Lo que Jonathan confirma como diferente frente a Monarch, YNAB o la app del banco:

- **Español primero.** Pensada y escrita en español neutro; el inglés es la segunda lengua (`/en/360`).
- **El plan del año, no el registro de gastos.** Se planea el año y se cierra el mes; no se anota cada café ni hay categorías.
- **Su método y su voz.** Sale del método de Revolución del Dinero, con academia, retos y comunidad detrás, y con una persona real al frente.

No conectar el banco es un hecho de hoy (se dice en la página), pero no es lo que la posiciona: hay integraciones bancarias en estudio.

## Operating Context

- Los visitantes llegan desde el teléfono en su mayoría (redes, anuncios, QR en la sala del Bootcamp).
- Idioma por el navegador, nunca por el país; país por IP. `/360` y `/en/360` están unidas con hreflang.
- La compra de programas pasa por Stripe Checkout y guarda el contacto en Revolución 360 antes del pago; la comunidad vive en Skool. La compra de 360 ocurre dentro de la app (`/activar`).
- Píxel de Meta en el embudo (Lead, InitiateCheckout, Purchase).

## Capabilities and Constraints

- Sitio en Create React App con prerender, desplegado en Vercel. La app 360 es otro repo (Next.js).
- Solo se afirma lo que la app hace hoy. Las capturas de `public/360/` deben coincidir con la app real.
- El copy de 360 es universal: sin referencias de migrante (dos países, mandar dinero a casa, ABN, super, Colombia, Australia) y en español neutro ("dinero", "alquiler", "auto", "supermercado", "computadora", "teléfono"). Las páginas de programas y eventos sí pueden hablarle al latino en Australia.
- El inglés lo revisa Jonathan antes de publicar.
- Precio por país, contenido en inglés de la academia y app nativa: no decididos.

## Brand Commitments

- **Jonathan González, con su cara y su nombre**, es la persona detrás de todo. La marca es personal.
- **Voz:** tú, nunca usted. Frases cortas, números antes que adjetivos, sin tono de gurú ni de banco. Que no suene escrito por una IA.
- **Logo de 360 y sello negro** (`public/360/logo-360-*.png`, `public/360/sello-negro.png`) se mantienen como están.
- **No es asesoría financiera.** Nunca prometer rendimientos ni recomendar inversiones.

## Evidence on Hand

- Capturas reales de la app: `public/360/m-*.webp` (móvil) y `d-*.webp` (computadora).
- Fotos reales del taller y del Bootcamp en Gold Coast: las tiene Jonathan; pedírselas.
- Cifras reales de comunidad (asistentes, alumnos, seguidores): las tiene Jonathan; pedírselas antes de citar cualquier número.
- Videos testimoniales en `public/videos/` (4): su uso en otras páginas no está confirmado; preguntar antes.
- **Revolución 360 no tiene todavía reseñas, testimonios ni cifras de usuarios.** No se inventan: se omiten.

## Product Principles

1. **Lo real antes que lo pulido.** Personas, fotos, capturas y números verdaderos; nada genérico ni fabricado.
2. **Un plan que se sostiene.** El valor no es registrar, es planear el año y volver cada mes.
3. **Hablar como Jonathan.** Si una frase no la diría él, sobra.
4. **Cada página le habla a su público.** Lo presencial, a Australia; lo online y la app, a cualquier hispanohablante.
5. **Prometer solo lo que existe hoy.**
