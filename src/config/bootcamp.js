// Single source of truth for the Bootcamp Financiero (sábado 1 de mayo de 2027; Jonathan, 16 dic 2026: puede cambiar).
// Para cambiar la fecha: las tres constantes de abajo y BOOTCAMP_* en src/seoData.js.
// Imported by src/pages/Bootcamp.js and src/pages/BootcampGracias.js so no date, price
// or link is ever typed twice.
//
// Ruta canónica de venta: https://www.revoluciondeldinero.com/bootcamp
// Página de gracias:      https://www.revoluciondeldinero.com/bootcamp/gracias

export const FECHA_LARGA = 'Sábado 1 de mayo de 2027';
export const FECHA_CORTA = 'Sáb 1 de mayo de 2027';
export const FECHA_DIA = '1 de mayo'; // portada
// Horario decidido por Jonathan el 9 nov: 10:00–20:00 (de 20:00 a 21:00 se recoge).
export const HORARIO = '10:00 a 8:00pm';
export const REGISTRO = '09:30';
export const LUGAR = 'Gold Coast, Australia';

// Precios anunciados. Lo que se cobra en Stripe es $255 / $408: el cliente asume la
// comisión de la pasarela, igual que con las entradas del evento ($10 → $10,50). La
// diferencia se nombra debajo de cada botón, nunca se esconde.
export const PRECIO_INDIVIDUAL = 250;
export const PRECIO_PAREJA = 400;
export const COBRO_INDIVIDUAL = 255;
export const COBRO_PAREJA = 408;

// Los price IDs viven SOLO en variables de entorno. Nunca se hardcodean, y no hay
// fallback: si falta la variable, la página muestra un error en español y no intenta
// cobrar. El servidor (api/create-bootcamp-checkout.js) lee estas mismas variables y es
// la autoridad sobre qué precio se cobra — el navegador nunca manda un price ID.
export const PRICE_IDS = {
  'bootcamp-individual': process.env.REACT_APP_STRIPE_PRICE_BOOTCAMP_INDIVIDUAL,
  'bootcamp-pareja': process.env.REACT_APP_STRIPE_PRICE_BOOTCAMP_PAREJA,
};

export const TIERS = {
  'bootcamp-individual': {
    id: 'bootcamp-individual',
    nombre: 'Entrada individual',
    precio: PRECIO_INDIVIDUAL,
    cobro: COBRO_INDIVIDUAL,
    personas: 1,
  },
  'bootcamp-pareja': {
    id: 'bootcamp-pareja',
    nombre: 'Entrada para dos',
    precio: PRECIO_PAREJA,
    cobro: COBRO_PAREJA,
    personas: 2,
  },
};

// El curso que va incluido con cualquier entrada. Antes el bono era una sesión 1:1 de 30
// minutos con Jonathan; se retiró en septiembre de 2026 y no debe volver a aparecer en
// ninguna página del Bootcamp. Los detalles de acceso al curso se comunican por correo.
export const CURSO_NOMBRE = 'Proyección anual financiera';

// Cada asistente debe llevar este monto en efectivo el día del Bootcamp: se usa en un
// ejercicio práctico con plata real. Se anuncia en /bootcamp (sección práctica, nota
// lateral y FAQ) y en /bootcamp/gracias.
export const EFECTIVO_DIA = 50;
