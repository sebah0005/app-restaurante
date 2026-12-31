/* Configuración de la demostración.
   Casi todo esto también se puede cambiar dentro de la app:
   Cuenta > Personalizar la demo. */
window.CONFIG = {
  nombre: 'Casa Nueve',          // nombre del restaurante
  whatsapp: '',                  // número con código de país, solo dígitos. Ej: 50760000000. Vacío = WhatsApp pregunta a quién enviarlo
  tema: 'rojo',                  // rojo, azul, verde, naranja, carbon

  // Programa de puntos
  compraMinima: 10,              // la compra debe ser de este monto o más para sumar puntos
  puntosPorDolar: 10,            // puntos por cada $1
  puntosBienvenida: 100,         // al crear la cuenta (0 = ninguno)

  // Premios que se pagan con puntos (id del producto en menu.js)
  premios: [
    { producto: 'te-limon', puntos: 250 },
    { producto: 'papas', puntos: 400 },
    { producto: 'brownie', puntos: 650 },
    { producto: 'clasica', puntos: 1000 },
    { producto: 'pepperoni', puntos: 1600 },
  ],

  costoDomicilio: 2.5,

  // Conexión con el panel del restaurante en otros aparatos (ver "Conectar varios aparatos" en README.md).
  // Vacío = la app y el panel se comunican solo dentro del mismo navegador.
  // Son datos públicos de Supabase: la dirección del proyecto y su clave "publishable". Nunca pongas aquí la clave "secret".
  nube: { url: '', clave: '' },
};
