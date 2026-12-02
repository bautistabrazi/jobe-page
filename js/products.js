/*
 * Catálogo de productos (datos de ejemplo, reemplazables).
 *
 * - price: entero en pesos (ARS), sin puntos ni decimales.
 * - featured: true aparece primero en el orden "Destacados".
 * - variants: grupos de opciones (Color, Tamaño, Talle...). Una opción puede
 *   tener su propio "price" (pisa el del producto) y "swatch" (color en hex).
 * - Fotos: si el producto tiene "images": ["img/mate-1.jpg", "img/mate-2.jpg"],
 *   se usan esas (tienen prioridad). Si no, se usan fotos de prueba de
 *   picsum.photos a partir de "seed".
 * - stock: false muestra el producto como "Sin stock" y no deja agregarlo.
 */
window.JOBE_DATA = {
  "categories": [
    { "id": "cocina",  "name": "Cocina" },
    { "id": "mate",    "name": "Mate" },
    { "id": "textil",  "name": "Textil" },
    { "id": "deco",    "name": "Deco" },
    { "id": "cuidado", "name": "Cuidado personal" }
  ],
  "products": [
    { "id": "mate-calabaza", "name": "Mate de calabaza forrado en cuero", "category": "mate", "price": 18500, "featured": true,
      "description": "Calabaza curada a mano, forrada en cuero vacuno con virola de alpaca. Listo para curar en casa.",
      "variants": [{ "name": "Color", "options": [{ "label": "Negro", "swatch": "#1E1E1E" }, { "label": "Suela", "swatch": "#9A5B2E" }] }],
      "seed": "jobe-mate", "stock": true },
    { "id": "bombilla-alpaca", "name": "Bombilla pico de loro de alpaca", "category": "mate", "price": 9800, "featured": true,
      "description": "Alpaca con filtro desmontable para limpiarla fácil. 16 cm.",
      "variants": [], "seed": "jobe-bombilla", "stock": true },
    { "id": "termo-acero", "name": "Termo de acero 1 L con pico cebador", "category": "mate", "price": 46900, "featured": true,
      "description": "Doble pared de acero inoxidable. Mantiene el agua caliente hasta 24 horas.",
      "variants": [{ "name": "Color", "options": [{ "label": "Verde", "swatch": "#2F5D46" }, { "label": "Negro", "swatch": "#1E1E1E" }, { "label": "Arena", "swatch": "#CDBB9A" }] }],
      "seed": "jobe-termo", "stock": true },
    { "id": "yerbera-lata", "name": "Set yerbera y azucarera de lata", "category": "mate", "price": 14200, "featured": false,
      "description": "Dos latas con tapa hermética, de 500 g cada una. Estampa de azulejos.",
      "variants": [], "seed": "jobe-yerbera", "stock": true },
    { "id": "sarten-hierro", "name": "Sartén de hierro fundido 26 cm", "category": "cocina", "price": 38500, "featured": true,
      "description": "Hierro fundido precurado. Sirve para hornalla, horno y parrilla.",
      "variants": [], "seed": "jobe-sarten", "stock": true },
    { "id": "tabla-algarrobo", "name": "Tabla de algarrobo para picada", "category": "cocina", "price": 21900, "featured": false,
      "description": "Madera maciza de algarrobo con canaleta para jugos. Terminación con aceite vegetal.",
      "variants": [{ "name": "Tamaño", "options": [{ "label": "30 × 20 cm" }, { "label": "40 × 25 cm", "price": 28900 }] }],
      "seed": "jobe-tabla", "stock": true },
    { "id": "frascos-vidrio", "name": "Frascos de vidrio con tapa de bambú (x3)", "category": "cocina", "price": 16700, "featured": false,
      "description": "Tres frascos de 800 ml con cierre hermético para guardar legumbres, café o galletitas.",
      "variants": [], "seed": "jobe-frascos", "stock": true },
    { "id": "set-cuchillos", "name": "Set de cuchillos de cocina (x3)", "category": "cocina", "price": 32400, "featured": false,
      "description": "Cuchillo de chef, santoku y para verduras. Acero inoxidable con mango de madera.",
      "variants": [], "seed": "jobe-cuchillos", "stock": true },
    { "id": "repasador-waffle", "name": "Repasador de algodón waffle", "category": "textil", "price": 4500, "featured": false,
      "description": "100% algodón, de 50 × 70 cm. Absorbe bien y seca rápido.",
      "variants": [{ "name": "Color", "options": [{ "label": "Crudo", "swatch": "#E9E2D2" }, { "label": "Gris", "swatch": "#8A8F98" }, { "label": "Azul", "swatch": "#2B44D6" }] }],
      "seed": "jobe-repasador", "stock": true },
    { "id": "manta-telar", "name": "Manta tejida en telar", "category": "textil", "price": 42000, "featured": true,
      "description": "Lana y algodón, de 130 × 170 cm. Tejida en telar con flecos en los bordes.",
      "variants": [{ "name": "Color", "options": [{ "label": "Natural", "swatch": "#DCD3C1" }, { "label": "Gris topo", "swatch": "#6E6660" }] }],
      "seed": "jobe-manta", "stock": true },
    { "id": "funda-almohadon", "name": "Funda de almohadón de lino", "category": "textil", "price": 9900, "featured": false,
      "description": "Lino lavado con cierre invisible, de 45 × 45 cm. No incluye relleno.",
      "variants": [{ "name": "Color", "options": [{ "label": "Crudo", "swatch": "#E9E2D2" }, { "label": "Oliva", "swatch": "#6B6B3A" }, { "label": "Tinta", "swatch": "#16213A" }] }],
      "seed": "jobe-almohadon", "stock": true },
    { "id": "maceta-ceramica", "name": "Maceta de cerámica esmaltada", "category": "deco", "price": 12800, "featured": false,
      "description": "Cerámica hecha a mano con plato incluido y agujero de drenaje.",
      "variants": [{ "name": "Tamaño", "options": [{ "label": "Chica (12 cm)" }, { "label": "Mediana (16 cm)", "price": 16500 }, { "label": "Grande (20 cm)", "price": 21000 }] }],
      "seed": "jobe-maceta", "stock": true },
    { "id": "vela-soja", "name": "Vela de soja en frasco de vidrio", "category": "deco", "price": 8900, "featured": true,
      "description": "Cera de soja con mecha de algodón. Dura unas 40 horas.",
      "variants": [{ "name": "Aroma", "options": [{ "label": "Lavanda" }, { "label": "Vainilla" }, { "label": "Limón y jengibre" }] }],
      "seed": "jobe-vela", "stock": true },
    { "id": "espejo-redondo", "name": "Espejo redondo con marco de madera", "category": "deco", "price": 34500, "featured": false,
      "description": "50 cm de diámetro. Marco de pino con colgador de cuero incluido.",
      "variants": [], "seed": "jobe-espejo", "stock": true },
    { "id": "jabon-artesanal", "name": "Jabón artesanal de glicerina", "category": "cuidado", "price": 3800, "featured": false,
      "description": "Jabón de 120 g hecho con aceites vegetales. Apto para piel sensible.",
      "variants": [{ "name": "Aroma", "options": [{ "label": "Avena" }, { "label": "Romero" }, { "label": "Carbón activado" }] }],
      "seed": "jobe-jabon", "stock": true },
    { "id": "toalla-algodon", "name": "Toallón de algodón peinado", "category": "cuidado", "price": 19500, "featured": false,
      "description": "Algodón peinado de 500 g/m², de 70 × 140 cm. Suave desde el primer lavado.",
      "variants": [{ "name": "Color", "options": [{ "label": "Blanco", "swatch": "#F7F7F5" }, { "label": "Gris", "swatch": "#8A8F98" }, { "label": "Verde salvia", "swatch": "#9CAF94" }] }],
      "seed": "jobe-toallon", "stock": true }
  ]
};
