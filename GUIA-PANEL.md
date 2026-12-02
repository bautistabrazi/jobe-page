# Panel de productos · Guía

El panel está en **`/admin`** (por ejemplo `https://tusitio.com/admin/`). Desde ahí se agregan, editan, ocultan y eliminan productos, fotos y categorías. Los cambios se ven en la tienda apenas se recarga la página.

Los datos se guardan en **Supabase** (gratis para este uso). Solo pueden entrar al panel los emails que figuren en la lista de administradores.

---

## Parte 1 · Configuración (la hace una sola vez quien administra la página)

### 1. Crear el proyecto en Supabase
1. Entrá a <https://supabase.com>, creá una cuenta y tocá **New project**.
2. Nombre: `jobe`. Elegí una contraseña de base de datos (guardala) y la región **South America (São Paulo)**.
3. Esperá un par de minutos a que termine de crearse.

### 2. Crear las tablas
1. En Supabase andá a **SQL Editor → New query**, pegá **todo** `supabase/setup.sql` y tocá **Run**.
   Esto crea las tablas, la seguridad, el lugar para las fotos y carga los 16 productos de ejemplo (después se pueden borrar desde el panel).
2. En otra consulta, habilitá a la persona que va a usar el panel (una línea por email):
   ```sql
   insert into public.admins (email) values ('email@ejemplo.com');
   ```

### 3. Cerrar el registro público
En **Authentication → Sign In / Providers**, desactivá **Allow new users to sign up**. Así nadie puede crearse una cuenta por su cuenta.

### 4. Crear el usuario de la persona
1. **Authentication → Users → Add user → Create new user**.
2. Poné el mismo email que cargaste en el paso 2 y una contraseña. Marcá **Auto Confirm User**.
3. Pasale a la persona el link del panel, su email y esa contraseña. Si se la olvida, desde el panel puede tocar "Me olvidé la contraseña".

### 5. Conectar la página
1. En Supabase tocá **Connect** (o **Project Settings → API**) y copiá:
   - **Project URL** (algo como `https://abcd1234.supabase.co`)
   - **anon / publishable key** (una clave larga). Esta clave **es pública a propósito**: solo permite leer los productos visibles. Para modificar hace falta estar logueado con un email habilitado.
   - ⚠️ **Nunca** uses la `service_role` / `secret` key en la página.
2. Pegalos en `js/config.js`:
   ```js
   SUPABASE_URL: "https://abcd1234.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi...",
   ```

### 6. Publicar la página
Con **GitHub Pages** (repositorio `jobe-page`):
1. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
2. En un minuto queda en `https://bautistabrazi.github.io/jobe-page/` y el panel en `https://bautistabrazi.github.io/jobe-page/admin/`.

Después, en Supabase → **Authentication → URL Configuration**:
- **Site URL**: la dirección de la página publicada.
- **Redirect URLs**: agregá la dirección del panel (ej.: `https://bautistabrazi.github.io/jobe-page/admin/`). Esto hace falta para "Me olvidé la contraseña".

> El panel no funciona abriendo el archivo con doble clic: tiene que estar publicado (o servido con un servidor local).

### Dar o sacar acceso
- **Dar acceso**: en Supabase → **Table Editor → admins → Insert row** con el email, y creale el usuario como en el paso 4.
- **Sacar acceso**: borrá la fila de ese email en **admins** (y si querés, el usuario en **Authentication → Users**). Deja de poder modificar al instante.

---

## Parte 2 · Cómo usar el panel (para quien carga los productos)

1. Entrá al link del panel con tu email y contraseña.
2. **Agregar un producto**: tocá **+ Agregar producto**, subí las fotos (podés sacarlas con el celular), completá nombre, precio y categoría, y tocá **Guardar**.
   - La **primera foto** es la que se ve en el catálogo. Con las flechas ← → cambiás el orden.
   - Las fotos se achican solas para que la página cargue rápido.
   - **Precio**: solo números, sin puntos (ej.: `18500`).
3. **Opciones** (color, talle, tamaño…): en "Opciones", tocá **+ Agregar tipo de opción**, poné el nombre (ej.: *Color*) y cada opción (*Negro*, *Suela*…). Si una opción cuesta distinto, completá su precio; si no, dejalo vacío. El color de muestra es opcional.
4. **Editar**: tocá **Editar** en el producto, cambiá lo que necesites y **Guardar**.
5. **Ocultar / Mostrar**: saca el producto de la tienda sin borrarlo (ideal si es de temporada).
6. **Sin stock**: dentro del producto, apagá **Hay stock**. Se sigue viendo, pero no se puede pedir.
7. **Eliminar**: lo borra para siempre, con sus fotos.
8. **Categorías**: en la pestaña **Categorías** podés agregar, renombrar (escribís y listo), ordenar con las flechas o eliminar. En la tienda solo aparecen las categorías que tienen productos visibles.

Para ver cómo queda, tocá **Ver tienda** arriba a la derecha.
