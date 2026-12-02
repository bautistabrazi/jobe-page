# Catálogo Jobe

Catálogo web sin pago online: la gente elige productos, arma un pedido y lo manda por WhatsApp con el mensaje ya escrito.

Es un sitio estático (HTML + CSS + JavaScript). No hay que instalar ni compilar nada.

> **Panel de productos:** los productos se cargan desde `/admin` (sin tocar código). Para configurarlo seguí **[GUIA-PANEL.md](GUIA-PANEL.md)**. Mientras Supabase no esté configurado, la página muestra los productos de ejemplo de `js/products.js`.

```
index.html        página
css/styles.css    estilos
js/config.js      número de WhatsApp, nombre de la tienda, Instagram, moneda
js/products.js    productos de ejemplo (se usan si no hay base de datos)
js/data.js        carga los productos desde Supabase
js/app.js         lógica (no hace falta tocarlo)
admin/            panel de productos
supabase/setup.sql  tablas y seguridad de la base de datos
img/              (opcional) tus fotos
```

## Cambiar el número de WhatsApp

Abrí `js/config.js` y cambiá `WHATSAPP_NUMBER`:

```js
WHATSAPP_NUMBER: "5491123456789",
```

Formato internacional, sin `+`, espacios ni guiones. Para celulares de Argentina: `54` + `9` + código de área sin el 0 + número sin el 15.
Ejemplo: (011) 15 2345-6789 → `5491123456789`.

En el mismo archivo podés cambiar `STORE_NAME` (nombre en el logo, footer y mensaje) e `INSTAGRAM_URL`.

## Cambiar productos y fotos (sin panel)

Con el panel configurado, esto se hace desde `/admin`. Sin panel, todo está en `js/products.js`.

- **Categorías:** lista `categories`, con `id` (sin espacios ni tildes) y `name` (lo que se ve).
- **Productos:** cada uno tiene:
  - `id`: único, sin espacios (ej. `"mate-calabaza"`).
  - `name`, `description`.
  - `category`: el `id` de una categoría.
  - `price`: entero en pesos, sin puntos (ej. `18500`).
  - `featured`: `true` para que aparezca primero.
  - `stock`: `false` lo muestra como "Sin stock" y no deja agregarlo.
  - `variants`: grupos de opciones. Ejemplo:
    ```js
    "variants": [
      { "name": "Color", "options": [
        { "label": "Negro", "swatch": "#1E1E1E" },
        { "label": "Suela", "swatch": "#9A5B2E" }
      ]},
      { "name": "Tamaño", "options": [
        { "label": "Chico" },
        { "label": "Grande", "price": 24000 }
      ]}
    ]
    ```
    `swatch` (opcional) muestra un circulito de color. `price` (opcional) reemplaza el precio del producto para esa opción. Si no tiene variantes, poné `"variants": []`.

### Fotos reales

1. Copiá las fotos a la carpeta `img/` (idealmente cuadradas, unos 1200 × 1200 px, en `.jpg` o `.webp`).
2. En el producto, agregá `images` con las rutas (la primera es la principal; 2 o 3 fotos andan bien):
   ```js
   "images": ["img/mate-negro-1.jpg", "img/mate-negro-2.jpg"],
   ```
   Si un producto tiene `images`, se usan esas; si no, se usan fotos de prueba de picsum.photos a partir de `seed`. Cuando todos tengan fotos propias, podés borrar los `seed`.

Usá rutas relativas (`img/...`, sin `/` al principio) para que funcione tanto abriendo el archivo como publicado en una subcarpeta (por ejemplo en GitHub Pages).

> Si cambiás el `id` de un producto o el nombre de una opción, los pedidos que alguien tenga guardados en su navegador con el valor viejo se descartan solos.

## Probarlo

- **Rápido:** hacé doble clic en `index.html`.
- **Con servidor local** (más parecido a la web real), desde la carpeta del proyecto:
  ```
  python -m http.server 8080
  ```
  y abrí http://localhost:8080. También sirve `npx serve`.

## Publicarlo

Cualquier hosting estático gratis sirve:

- **Netlify:** entrá a https://app.netlify.com/drop y arrastrá la carpeta del proyecto.
- **Vercel:** `npx vercel` desde la carpeta, o importá el repositorio desde vercel.com.
- **GitHub Pages:** subí los archivos a un repositorio, y en *Settings → Pages* elegí la rama `main` y la carpeta raíz.

Después de publicar, probá el botón "Enviar pedido por WhatsApp" desde el celular para confirmar que llega al número correcto.

## Notas

- El pedido, el nombre y las notas se guardan en el navegador de cada persona (`localStorage`, clave `jobe:pedido:v1`). No se envía nada a ningún servidor: el pedido solo sale cuando la persona toca el botón de WhatsApp.
- Los precios son de referencia; el mensaje invita a confirmar stock, envío y pago por WhatsApp.
- El diseño completo está documentado en `DESIGN.md`.

## Logo e íconos

Están en `img/`:

- `logo-jobe.svg` (azul tinta, header) y `logo-jobe-blanco.svg` (footer): vectoriales, se ven nítidos en cualquier tamaño.
- `logo-jobe.png` / `logo-jobe-blanco.png`: versiones PNG con fondo transparente (para redes, impresos, etc.).
- `favicon-64.png`, `apple-touch-icon.png`: ícono de la pestaña y del acceso directo en celulares.
- `og-image.png`: imagen que aparece al compartir el link (WhatsApp, Instagram, etc.). Para que funcione al compartir, una vez publicada la página conviene cambiar en `index.html` la ruta `img/og-image.png` por la URL completa (ej.: `https://tusitio.com/img/og-image.png`).

## Botón flotante de consultas

El botón verde de abajo a la derecha abre WhatsApp con el mensaje definido en `CONSULTA_MESSAGE` (en `js/config.js`).
