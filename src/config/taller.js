// Taller presencial del sábado 27 de febrero de 2027 (/evento). Jonathan, 16 dic 2026.
// Para la próxima edición: cambia esto, EVENTO_JSON_LD y las descripciones de src/seoData.js, y las
// etiquetas de api/_lib/tallerRegistration.js.
export const TALLER_DIA = '27 de febrero';
export const TALLER_FECHA = 'Sábado 27 de febrero';
export const TALLER_HORARIO = '3:00 a 6:30 pm';
export const TALLER_LUGAR = 'Robina Events Centre';

// Las dos admiten a dos personas. Lo que se cobra lo decide el servidor (api/create-evento-checkout.js).
export const ENTRADAS = {
  general: { nombre: 'General', precio: 10, incluye: 'Entrada para dos personas y el taller completo' },
  vip: { nombre: 'VIP', precio: 20, incluye: 'Lo mismo, más el workbook impreso, asiento al frente y preguntas conmigo al terminar' },
};
