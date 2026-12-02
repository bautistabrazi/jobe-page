-- =====================================================================
--  Catálogo Jobe · configuración de la base de datos (Supabase)
--  Pegá TODO este archivo en Supabase → SQL Editor → New query → Run.
--  Se puede ejecutar más de una vez sin romper nada.
-- =====================================================================

-- ---------- Tablas ----------
create table if not exists public.categories (
  id         text primary key,                 -- ej.: "mate" (se usa internamente)
  name       text not null,                    -- ej.: "Mate" (lo que se ve)
  position   integer not null default 0,       -- orden en los filtros
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id          text primary key default gen_random_uuid()::text,
  name        text not null check (char_length(name) between 1 and 120),
  category    text references public.categories(id) on update cascade on delete set null,
  price       integer not null check (price >= 0),          -- en pesos, sin decimales
  description text not null default '',
  variants    jsonb not null default '[]'::jsonb,           -- [{name, options:[{label, price?, swatch?}]}]
  images      text[] not null default '{}',                 -- URLs públicas, la primera es la principal
  featured    boolean not null default false,               -- aparece primero
  stock       boolean not null default true,                -- false = "Sin stock"
  active      boolean not null default true,                -- false = oculto en la página
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Quiénes pueden entrar al panel (por email).
create table if not exists public.admins (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- updated_at automático
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ¿El usuario logueado es administrador?
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Seguridad (Row Level Security) ----------
alter table public.categories enable row level security;
alter table public.products   enable row level security;
alter table public.admins     enable row level security;

-- Público: puede LEER categorías y productos visibles. Nada más.
drop policy if exists "categorias: lectura publica" on public.categories;
create policy "categorias: lectura publica" on public.categories
  for select using (true);

drop policy if exists "productos: lectura publica" on public.products;
create policy "productos: lectura publica" on public.products
  for select using (active or public.is_admin());

-- Administradores: pueden todo.
drop policy if exists "categorias: admin" on public.categories;
create policy "categorias: admin" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "productos: admin" on public.products;
create policy "productos: admin" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- La lista de admins no se puede leer ni modificar desde la página
-- (solo desde el panel de Supabase).

-- ---------- Fotos (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "fotos: admin sube" on storage.objects;
create policy "fotos: admin sube" on storage.objects
  for insert to authenticated with check (bucket_id = 'productos' and public.is_admin());

drop policy if exists "fotos: admin modifica" on storage.objects;
create policy "fotos: admin modifica" on storage.objects
  for update to authenticated using (bucket_id = 'productos' and public.is_admin());

drop policy if exists "fotos: admin borra" on storage.objects;
create policy "fotos: admin borra" on storage.objects
  for delete to authenticated using (bucket_id = 'productos' and public.is_admin());

-- ---------- Administradores ----------
-- Los emails habilitados NO se guardan en este archivo (queda en GitHub).
-- Después de correr este script, ejecutá aparte en el SQL Editor:
--   insert into public.admins (email) values ('email@ejemplo.com');
-- (una línea por cada persona). También se pueden agregar desde
-- Table Editor → admins → Insert row.

-- Datos de ejemplo (podés borrarlos desde el panel cuando cargues los reales)
insert into public.categories (id, name, position) values
  ('cocina', 'Cocina', 0),
  ('mate', 'Mate', 1),
  ('textil', 'Textil', 2),
  ('deco', 'Deco', 3),
  ('cuidado', 'Cuidado personal', 4)
on conflict (id) do nothing;

insert into public.products (id, name, category, price, description, variants, images, featured, stock, created_at) values
  ('mate-calabaza', 'Mate de calabaza forrado en cuero', 'mate', 18500, 'Calabaza curada a mano, forrada en cuero vacuno con virola de alpaca. Listo para curar en casa.', '[{"name":"Color","options":[{"label":"Negro","swatch":"#1E1E1E"},{"label":"Suela","swatch":"#9A5B2E"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-mate/800/800', 'https://picsum.photos/seed/jobe-mate-2/800/800', 'https://picsum.photos/seed/jobe-mate-3/800/800'], true, true, now() - interval '0 minutes'),
  ('bombilla-alpaca', 'Bombilla pico de loro de alpaca', 'mate', 9800, 'Alpaca con filtro desmontable para limpiarla fácil. 16 cm.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-bombilla/800/800', 'https://picsum.photos/seed/jobe-bombilla-2/800/800', 'https://picsum.photos/seed/jobe-bombilla-3/800/800'], true, true, now() - interval '1 minutes'),
  ('termo-acero', 'Termo de acero 1 L con pico cebador', 'mate', 46900, 'Doble pared de acero inoxidable. Mantiene el agua caliente hasta 24 horas.', '[{"name":"Color","options":[{"label":"Verde","swatch":"#2F5D46"},{"label":"Negro","swatch":"#1E1E1E"},{"label":"Arena","swatch":"#CDBB9A"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-termo/800/800', 'https://picsum.photos/seed/jobe-termo-2/800/800', 'https://picsum.photos/seed/jobe-termo-3/800/800'], true, true, now() - interval '2 minutes'),
  ('yerbera-lata', 'Set yerbera y azucarera de lata', 'mate', 14200, 'Dos latas con tapa hermética, de 500 g cada una. Estampa de azulejos.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-yerbera/800/800', 'https://picsum.photos/seed/jobe-yerbera-2/800/800', 'https://picsum.photos/seed/jobe-yerbera-3/800/800'], false, true, now() - interval '3 minutes'),
  ('sarten-hierro', 'Sartén de hierro fundido 26 cm', 'cocina', 38500, 'Hierro fundido precurado. Sirve para hornalla, horno y parrilla.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-sarten/800/800', 'https://picsum.photos/seed/jobe-sarten-2/800/800', 'https://picsum.photos/seed/jobe-sarten-3/800/800'], true, true, now() - interval '4 minutes'),
  ('tabla-algarrobo', 'Tabla de algarrobo para picada', 'cocina', 21900, 'Madera maciza de algarrobo con canaleta para jugos. Terminación con aceite vegetal.', '[{"name":"Tamaño","options":[{"label":"30 × 20 cm"},{"label":"40 × 25 cm","price":28900}]}]'::jsonb, array['https://picsum.photos/seed/jobe-tabla/800/800', 'https://picsum.photos/seed/jobe-tabla-2/800/800', 'https://picsum.photos/seed/jobe-tabla-3/800/800'], false, true, now() - interval '5 minutes'),
  ('frascos-vidrio', 'Frascos de vidrio con tapa de bambú (x3)', 'cocina', 16700, 'Tres frascos de 800 ml con cierre hermético para guardar legumbres, café o galletitas.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-frascos/800/800', 'https://picsum.photos/seed/jobe-frascos-2/800/800', 'https://picsum.photos/seed/jobe-frascos-3/800/800'], false, true, now() - interval '6 minutes'),
  ('set-cuchillos', 'Set de cuchillos de cocina (x3)', 'cocina', 32400, 'Cuchillo de chef, santoku y para verduras. Acero inoxidable con mango de madera.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-cuchillos/800/800', 'https://picsum.photos/seed/jobe-cuchillos-2/800/800', 'https://picsum.photos/seed/jobe-cuchillos-3/800/800'], false, true, now() - interval '7 minutes'),
  ('repasador-waffle', 'Repasador de algodón waffle', 'textil', 4500, '100% algodón, de 50 × 70 cm. Absorbe bien y seca rápido.', '[{"name":"Color","options":[{"label":"Crudo","swatch":"#E9E2D2"},{"label":"Gris","swatch":"#8A8F98"},{"label":"Azul","swatch":"#2B44D6"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-repasador/800/800', 'https://picsum.photos/seed/jobe-repasador-2/800/800', 'https://picsum.photos/seed/jobe-repasador-3/800/800'], false, true, now() - interval '8 minutes'),
  ('manta-telar', 'Manta tejida en telar', 'textil', 42000, 'Lana y algodón, de 130 × 170 cm. Tejida en telar con flecos en los bordes.', '[{"name":"Color","options":[{"label":"Natural","swatch":"#DCD3C1"},{"label":"Gris topo","swatch":"#6E6660"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-manta/800/800', 'https://picsum.photos/seed/jobe-manta-2/800/800', 'https://picsum.photos/seed/jobe-manta-3/800/800'], true, true, now() - interval '9 minutes'),
  ('funda-almohadon', 'Funda de almohadón de lino', 'textil', 9900, 'Lino lavado con cierre invisible, de 45 × 45 cm. No incluye relleno.', '[{"name":"Color","options":[{"label":"Crudo","swatch":"#E9E2D2"},{"label":"Oliva","swatch":"#6B6B3A"},{"label":"Tinta","swatch":"#16213A"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-almohadon/800/800', 'https://picsum.photos/seed/jobe-almohadon-2/800/800', 'https://picsum.photos/seed/jobe-almohadon-3/800/800'], false, true, now() - interval '10 minutes'),
  ('maceta-ceramica', 'Maceta de cerámica esmaltada', 'deco', 12800, 'Cerámica hecha a mano con plato incluido y agujero de drenaje.', '[{"name":"Tamaño","options":[{"label":"Chica (12 cm)"},{"label":"Mediana (16 cm)","price":16500},{"label":"Grande (20 cm)","price":21000}]}]'::jsonb, array['https://picsum.photos/seed/jobe-maceta/800/800', 'https://picsum.photos/seed/jobe-maceta-2/800/800', 'https://picsum.photos/seed/jobe-maceta-3/800/800'], false, true, now() - interval '11 minutes'),
  ('vela-soja', 'Vela de soja en frasco de vidrio', 'deco', 8900, 'Cera de soja con mecha de algodón. Dura unas 40 horas.', '[{"name":"Aroma","options":[{"label":"Lavanda"},{"label":"Vainilla"},{"label":"Limón y jengibre"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-vela/800/800', 'https://picsum.photos/seed/jobe-vela-2/800/800', 'https://picsum.photos/seed/jobe-vela-3/800/800'], true, true, now() - interval '12 minutes'),
  ('espejo-redondo', 'Espejo redondo con marco de madera', 'deco', 34500, '50 cm de diámetro. Marco de pino con colgador de cuero incluido.', '[]'::jsonb, array['https://picsum.photos/seed/jobe-espejo/800/800', 'https://picsum.photos/seed/jobe-espejo-2/800/800', 'https://picsum.photos/seed/jobe-espejo-3/800/800'], false, true, now() - interval '13 minutes'),
  ('jabon-artesanal', 'Jabón artesanal de glicerina', 'cuidado', 3800, 'Jabón de 120 g hecho con aceites vegetales. Apto para piel sensible.', '[{"name":"Aroma","options":[{"label":"Avena"},{"label":"Romero"},{"label":"Carbón activado"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-jabon/800/800', 'https://picsum.photos/seed/jobe-jabon-2/800/800', 'https://picsum.photos/seed/jobe-jabon-3/800/800'], false, true, now() - interval '14 minutes'),
  ('toalla-algodon', 'Toallón de algodón peinado', 'cuidado', 19500, 'Algodón peinado de 500 g/m², de 70 × 140 cm. Suave desde el primer lavado.', '[{"name":"Color","options":[{"label":"Blanco","swatch":"#F7F7F5"},{"label":"Gris","swatch":"#8A8F98"},{"label":"Verde salvia","swatch":"#9CAF94"}]}]'::jsonb, array['https://picsum.photos/seed/jobe-toallon/800/800', 'https://picsum.photos/seed/jobe-toallon-2/800/800', 'https://picsum.photos/seed/jobe-toallon-3/800/800'], false, true, now() - interval '15 minutes')
on conflict (id) do nothing;
