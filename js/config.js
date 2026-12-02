/*
 * Configuración de la tienda.
 * Editá estos valores y guardá el archivo: no hace falta compilar nada.
 */
window.JOBE_CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+", espacios ni guiones.
  // Celulares de Argentina: 54 9 + código de área (sin 0) + número (sin 15).
  // Ejemplo para un celular de CABA: "5491123456789"
  WHATSAPP_NUMBER: "5491100000000",

  // Mensaje inicial del botón flotante de consultas (abajo a la derecha).
  // Dejalo vacío ("") para que el chat se abra sin texto.
  CONSULTA_MESSAGE: "¡Hola! Tengo una consulta sobre un producto del catálogo.",

  // Nombre de la tienda (se usa en el logo, el footer y el mensaje de WhatsApp).
  STORE_NAME: "Jobe",

  // Link de Instagram del footer.
  INSTAGRAM_URL: "https://www.instagram.com/jobemates/",

  // Base de datos de productos (Supabase). Mientras estén vacíos, la página
  // muestra los productos de ejemplo de js/products.js.
  // Se sacan de Supabase → Project Settings → API (o "Connect").
  SUPABASE_URL: "https://ybrnwechxztqwhjnjrsc.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_Y0cn0lSToHuGF4ux1ZXBvA_G4-F3dna",

  // Moneda y formato de precios.
  LOCALE: "es-AR",
  CURRENCY: "ARS",

  // Clave donde se guarda el pedido en el navegador (localStorage).
  STORAGE_KEY: "jobe:pedido:v1"
};
