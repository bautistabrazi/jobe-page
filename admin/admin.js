/*
 * Panel de administración · Jobe Mates
 * Productos, categorías y fotos se guardan en Supabase.
 * Solo pueden modificar los emails cargados en la tabla "admins" (ver supabase/setup.sql).
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const CFG = window.JOBE_CONFIG || {};
const BUCKET = 'productos';
const MAX_SIDE = 1600;     // px del lado más largo al subir fotos
const fmt = new Intl.NumberFormat(CFG.LOCALE || 'es-AR', { style: 'currency', currency: CFG.CURRENCY || 'ARS', maximumFractionDigits: 0 });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- Vistas ---------------- */
const VIEWS = ['setup', 'loading', 'login', 'reset', 'denied', 'app'];
function show(name) { VIEWS.forEach((v) => { $('#view-' + v).hidden = v !== name; }); }

/* ---------------- Toast ---------------- */
let toastTimer;
function toast(msg, isError = false) {
  const t = $('#toast');
  (document.querySelector('dialog[open]') || document.body).appendChild(t); // visible también sobre diálogos
  t.textContent = msg;
  t.classList.toggle('is-error', isError);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, isError ? 6000 : 2800);
}

/* ---------------- Confirmación ---------------- */
function confirmDialog(title, text, yesLabel = 'Eliminar') {
  const d = $('#confirm');
  $('#confirm-title').textContent = title;
  $('#confirm-text').textContent = text;
  $('#confirm-yes').textContent = yesLabel;
  d.returnValue = '';
  d.showModal();
  return new Promise((resolve) => d.addEventListener('close', () => resolve(d.returnValue === 'yes'), { once: true }));
}

/* ---------------- Supabase ---------------- */
if (!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) {
  show('setup');
  throw new Error('Falta configurar Supabase en js/config.js');
}
const sb = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);

function friendlyError(err) {
  const m = (err && (err.message || err.error_description)) || String(err);
  if (/Invalid login credentials/i.test(m)) return 'Email o contraseña incorrectos.';
  if (/Email not confirmed/i.test(m)) return 'Falta confirmar el email (revisá tu correo).';
  if (/row-level security|permission denied|not authorized/i.test(m)) return 'No tenés permiso para hacer esto.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sin conexión. Revisá internet y probá de nuevo.';
  if (/duplicate key/i.test(m)) return 'Ya existe uno con ese nombre.';
  if (/Password should be/i.test(m)) return 'La contraseña tiene que tener al menos 8 caracteres.';
  return 'Algo salió mal: ' + m;
}

/* ---------------- Estado ---------------- */
let categories = [];
let products = [];
let recovering = false;
let booted = false;

/* ---------------- Sesión ---------------- */
async function enter(session) {
  if (recovering) return;
  if (!session) { booted = false; show('login'); return; }
  if (booted) return;
  const { data: ok, error } = await sb.rpc('is_admin');
  if (recovering) return;
  if (error || !ok) {
    $('#denied-email').textContent = session.user.email;
    show('denied');
    return;
  }
  booted = true;
  show('app');
  await loadAll();
}

sb.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') { recovering = true; show('reset'); return; }
  if (event === 'SIGNED_OUT') { booted = false; show('login'); return; }
  // Evitamos llamar a Supabase dentro del callback (recomendación de supabase-js).
  setTimeout(() => enter(session), 0);
});

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const err = $('#login-error');
  err.hidden = true;
  const email = f.elements.email.value.trim();
  const password = f.elements.password.value;
  if (!email || !password) { err.textContent = 'Completá email y contraseña.'; err.hidden = false; return; }
  const btn = f.querySelector('[type=submit]');
  btn.disabled = true; btn.textContent = 'Entrando…';
  const { error } = await sb.auth.signInWithPassword({ email, password });
  btn.disabled = false; btn.textContent = 'Entrar';
  if (error) { err.textContent = friendlyError(error); err.hidden = false; }
});

$('#forgot-btn').addEventListener('click', async () => {
  const email = $("#login-form").elements.email.value.trim();
  const err = $('#login-error');
  if (!email) { err.textContent = 'Escribí tu email arriba y volvé a tocar "Me olvidé la contraseña".'; err.hidden = false; return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  if (error) { err.textContent = friendlyError(error); err.hidden = false; return; }
  err.hidden = true;
  toast('Te mandamos un email para elegir una contraseña nueva.');
});

$('#reset-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pass = e.currentTarget.elements.password.value;
  const err = $('#reset-error');
  if (pass.length < 8) { err.textContent = 'Tiene que tener al menos 8 caracteres.'; err.hidden = false; return; }
  const { data, error } = await sb.auth.updateUser({ password: pass });
  if (error) { err.textContent = friendlyError(error); err.hidden = false; return; }
  recovering = false;
  history.replaceState(null, '', location.pathname);
  toast('Contraseña actualizada.');
  const { data: s } = await sb.auth.getSession();
  enter(s.session || (data && data.user ? { user: data.user } : null));
});

$$('[data-logout]').forEach((b) => b.addEventListener('click', () => sb.auth.signOut()));

/* ---------------- Pestañas ---------------- */
$$('.tab').forEach((tab) => tab.addEventListener('click', () => {
  $$('.tab').forEach((t) => { const on = t === tab; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on); });
  $('#tab-productos').hidden = tab.dataset.tab !== 'productos';
  $('#tab-categorias').hidden = tab.dataset.tab !== 'categorias';
}));

/* ---------------- Carga de datos ---------------- */
async function loadAll() {
  const [c, p] = await Promise.all([
    sb.from('categories').select('*').order('position').order('name'),
    sb.from('products').select('*').order('created_at', { ascending: false })
  ]);
  if (c.error || p.error) { toast(friendlyError(c.error || p.error), true); return; }
  categories = c.data;
  products = p.data;
  renderFilter();
  renderProducts();
  renderCategories();
}

const catName = (id) => (categories.find((c) => c.id === id) || {}).name || 'Sin categoría';

/* ---------------- Lista de productos ---------------- */
function renderFilter() {
  const sel = $('#product-filter');
  const cur = sel.value;
  sel.innerHTML = '<option value="">Todas las categorías</option>' +
    categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('') +
    '<option value="__none">Sin categoría</option>';
  sel.value = cur;
}

function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

function renderProducts() {
  const q = norm($('#product-search').value);
  const cat = $('#product-filter').value;
  const list = products.filter((p) =>
    (!q || norm(p.name).includes(q)) &&
    (!cat || (cat === '__none' ? !categories.some((c) => c.id === p.category) : p.category === cat)));

  const visible = products.filter((p) => p.active).length;
  $('#product-count').textContent = `${products.length} productos · ${visible} visibles en la tienda`;

  $('#product-list').innerHTML = list.map((p) => {
    const img = p.images && p.images[0];
    const pills = [
      !p.active ? '<span class="pill pill--warn">Oculto</span>' : '',
      !p.stock ? '<span class="pill pill--warn">Sin stock</span>' : '',
      p.featured ? '<span class="pill pill--star">Destacado</span>' : ''
    ].join('');
    return `<li class="pitem${p.active ? '' : ' is-hidden'}" data-id="${esc(p.id)}">
      ${img ? `<img class="pthumb" src="${esc(img)}" alt="" loading="lazy">` : '<span class="pthumb" aria-hidden="true"></span>'}
      <div class="pinfo">
        <p class="pname">${esc(p.name)}</p>
        <p class="pmeta"><span class="pprice">${fmt.format(p.price)}</span><span>${esc(catName(p.category))}</span>${pills}</p>
      </div>
      <div class="pactions">
        <button class="btn btn-ghost btn-sm" data-act="edit">Editar</button>
        <button class="btn btn-ghost btn-sm" data-act="toggle">${p.active ? 'Ocultar' : 'Mostrar'}</button>
        <button class="btn btn-ghost btn-sm" data-act="delete" style="color:var(--danger)">Eliminar</button>
      </div>
    </li>`;
  }).join('');

  const empty = $('#product-empty');
  empty.hidden = list.length > 0;
  empty.textContent = products.length ? 'No hay productos que coincidan con la búsqueda.' : 'Todavía no hay productos. Tocá "+ Agregar producto" para cargar el primero.';
}

$('#product-search').addEventListener('input', renderProducts);
$('#product-filter').addEventListener('change', renderProducts);
$('#new-product-btn').addEventListener('click', () => openEditor(null));

$('#product-list').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-act]');
  if (!btn) return;
  const id = btn.closest('.pitem').dataset.id;
  const p = products.find((x) => x.id === id);
  if (!p) return;
  if (btn.dataset.act === 'edit') openEditor(p);
  if (btn.dataset.act === 'toggle') {
    btn.disabled = true;
    const { error } = await sb.from('products').update({ active: !p.active }).eq('id', id);
    btn.disabled = false;
    if (error) return toast(friendlyError(error), true);
    p.active = !p.active;
    renderProducts();
    toast(p.active ? 'Ahora se ve en la tienda.' : 'Producto oculto de la tienda.');
  }
  if (btn.dataset.act === 'delete') {
    const ok = await confirmDialog('¿Eliminar este producto?', `"${p.name}" se borra para siempre, junto con sus fotos. Si solo querés que no se vea por un tiempo, usá "Ocultar".`);
    if (!ok) return;
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) return toast(friendlyError(error), true);
    await removeStoredPhotos(p.images || []);
    products = products.filter((x) => x.id !== id);
    renderProducts();
    renderCategories();
    toast('Producto eliminado.');
  }
});

/* ---------------- Fotos ---------------- */
function storagePath(url) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = String(url).indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}
async function removeStoredPhotos(urls) {
  const paths = urls.map(storagePath).filter(Boolean);
  if (paths.length) await sb.storage.from(BUCKET).remove(paths);
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen "' + file.name + '".')); };
    img.src = url;
  });
}
// Achica la foto (máx. 1600 px) y la convierte a WebP/JPEG para que la página cargue rápido.
async function compress(file) {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise((r) => c.toBlob(r, 'image/webp', 0.85));
  if (blob && blob.type === 'image/webp') return { blob, ext: 'webp', type: 'image/webp' };
  const jpg = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  return { blob: jpg, ext: 'jpg', type: 'image/jpeg' };
}

/* ---------------- Editor de producto ---------------- */
const editor = $('#editor');
const form = $('#product-form');
let editing = null;     // producto que se edita (null = nuevo)
let photos = [];        // URLs en el orden actual
let uploadedNow = [];   // subidas en esta edición (se borran si se cancela)
let removedNow = [];    // quitadas en esta edición (se borran al guardar)
let uploading = 0;
let dirty = false;

function fillCategorySelect(selected) {
  form.category.innerHTML = '<option value="">Sin categoría</option>' +
    categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
  form.category.value = selected || '';
}

function openEditor(p) {
  editing = p;
  dirty = false;
  uploadedNow = []; removedNow = []; uploading = 0;
  $('#editor-title').textContent = p ? 'Editar producto' : 'Nuevo producto';
  $('#editor-error').hidden = true;
  $('#upload-status').textContent = '';
  form.elements.name.value = p ? p.name : '';
  form.price.value = p ? String(p.price) : '';
  form.description.value = p ? p.description : '';
  fillCategorySelect(p ? p.category : ($('#product-filter').value && $('#product-filter').value !== '__none' ? $('#product-filter').value : ''));
  form.active.checked = p ? p.active : true;
  form.stock.checked = p ? p.stock : true;
  form.featured.checked = p ? p.featured : false;
  photos = p ? (p.images || []).slice() : [];
  renderPhotos();
  renderVariants(p ? JSON.parse(JSON.stringify(p.variants || [])) : []);
  editor.showModal();
  editor.querySelector('.editor-body').scrollTop = 0;
  if (!p) setTimeout(() => form.elements.name.focus(), 50);
}

form.addEventListener('input', () => { dirty = true; });

async function closeEditor() {
  if (uploading) { toast('Esperá a que terminen de subir las fotos.'); return; }
  if (dirty) {
    const ok = await confirmDialog('¿Salir sin guardar?', 'Los cambios que hiciste en este producto se van a perder.', 'Salir sin guardar');
    if (!ok) return;
  }
  removeStoredPhotos(uploadedNow); // limpiar fotos subidas que no se guardaron
  uploadedNow = [];
  editor.close();
}
$$('[data-cancel]', editor).forEach((b) => b.addEventListener('click', closeEditor));
editor.addEventListener('cancel', (e) => { e.preventDefault(); closeEditor(); });

function renderPhotos() {
  const box = $('#photos');
  box.innerHTML = photos.map((url, i) => `
    <div class="photo" data-i="${i}">
      <img src="${esc(url)}" alt="Foto ${i + 1}">
      ${i === 0 ? '<span class="photo-main">Principal</span>' : ''}
      <div class="photo-tools">
        <button type="button" data-ph="left" aria-label="Mover a la izquierda" ${i === 0 ? 'disabled' : ''}>←</button>
        <button type="button" data-ph="right" aria-label="Mover a la derecha" ${i === photos.length - 1 ? 'disabled' : ''}>→</button>
        <button type="button" class="del" data-ph="del" aria-label="Quitar foto">✕</button>
      </div>
    </div>`).join('') +
    Array.from({ length: uploading }, () => '<div class="photo is-uploading">Subiendo…</div>').join('');
}

$('#photos').addEventListener('click', (e) => {
  const b = e.target.closest('[data-ph]');
  if (!b) return;
  const i = Number(b.closest('.photo').dataset.i);
  if (b.dataset.ph === 'left' && i > 0) [photos[i - 1], photos[i]] = [photos[i], photos[i - 1]];
  if (b.dataset.ph === 'right' && i < photos.length - 1) [photos[i + 1], photos[i]] = [photos[i], photos[i + 1]];
  if (b.dataset.ph === 'del') {
    const [url] = photos.splice(i, 1);
    if (uploadedNow.includes(url)) { uploadedNow = uploadedNow.filter((u) => u !== url); removeStoredPhotos([url]); }
    else removedNow.push(url);
  }
  dirty = true;
  renderPhotos();
});

$('#photo-input').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
  e.target.value = '';
  if (!files.length) return;
  dirty = true;
  uploading += files.length;
  renderPhotos();
  $('#upload-status').textContent = files.length === 1 ? 'Subiendo 1 foto…' : `Subiendo ${files.length} fotos…`;
  let failed = 0;
  await Promise.all(files.map(async (file) => {
    try {
      const { blob, ext, type } = await compress(file);
      const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: type, cacheControl: '31536000' });
      if (error) throw error;
      const url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      photos.push(url);
      uploadedNow.push(url);
    } catch (err) {
      console.error(err);
      failed++;
    } finally {
      uploading--;
      renderPhotos();
    }
  }));
  $('#upload-status').textContent = failed ? `No se pudieron subir ${failed} foto(s). Probá de nuevo.` : '';
});

/* ----- Opciones (variantes) ----- */
function renderVariants(groups) {
  const box = $('#variants');
  box.innerHTML = '';
  groups.forEach((g) => box.appendChild(groupEl(g)));
}
function groupEl(g = { name: '', options: [] }) {
  const el = document.createElement('div');
  el.className = 'vgroup';
  el.innerHTML = `
    <div class="vgroup-head">
      <label class="field"><span class="label">Tipo de opción</span>
        <input class="input" data-v="gname" maxlength="30" placeholder="Ej.: Color, Talle, Tamaño" value="${esc(g.name)}"></label>
      <button type="button" class="icon-btn danger" data-v="delgroup" aria-label="Quitar este tipo de opción">🗑</button>
    </div>
    <div class="vopt-head"><span>Opción</span><span>Precio distinto</span><span>Color</span><span></span></div>
    <div class="vopts"></div>
    <button type="button" class="btn btn-ghost btn-sm" data-v="addopt" style="justify-self:start">+ Agregar opción</button>`;
  const opts = el.querySelector('.vopts');
  (g.options.length ? g.options : [{ label: '' }]).forEach((o) => opts.appendChild(optEl(o)));
  return el;
}
function optEl(o = { label: '' }) {
  const el = document.createElement('div');
  el.className = 'vopt';
  const hasColor = typeof o.swatch === 'string' && /^#[0-9a-f]{6}$/i.test(o.swatch);
  el.innerHTML = `
    <input class="input" data-v="label" maxlength="40" placeholder="Ej.: Negro" value="${esc(o.label)}" aria-label="Nombre de la opción">
    <input class="input" data-v="price" inputmode="numeric" placeholder="—" value="${typeof o.price === 'number' ? o.price : ''}" aria-label="Precio de esta opción (opcional)">
    <span class="vopt-color${hasColor ? '' : ' is-off'}" title="Color de muestra (opcional)">
      <input type="color" data-v="swatch" value="${hasColor ? o.swatch : '#1e1e1e'}" aria-label="Color de muestra (opcional)">
    </span>
    <button type="button" class="icon-btn danger" data-v="delopt" aria-label="Quitar opción">✕</button>`;
  el.dataset.color = hasColor ? '1' : '';
  return el;
}

$('#add-group-btn').addEventListener('click', () => {
  const g = groupEl();
  $('#variants').appendChild(g);
  g.querySelector('[data-v=gname]').focus();
  dirty = true;
});
$('#variants').addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]');
  if (!b) return;
  if (b.dataset.v === 'delgroup') { b.closest('.vgroup').remove(); dirty = true; }
  if (b.dataset.v === 'addopt') {
    const o = optEl();
    b.closest('.vgroup').querySelector('.vopts').appendChild(o);
    o.querySelector('[data-v=label]').focus();
    dirty = true;
  }
  if (b.dataset.v === 'delopt') { b.closest('.vopt').remove(); dirty = true; }
});
$('#variants').addEventListener('input', (e) => {
  if (e.target.dataset.v === 'swatch') {
    const row = e.target.closest('.vopt');
    row.dataset.color = '1';
    e.target.parentElement.classList.remove('is-off');
  }
});

function parsePrice(v) {
  const digits = String(v || '').replace(/[^\d]/g, '');
  return digits ? parseInt(digits, 10) : NaN;
}

function readVariants() {
  const groups = [];
  for (const g of $$('.vgroup', $('#variants'))) {
    const name = g.querySelector('[data-v=gname]').value.trim();
    const options = [];
    for (const row of $$('.vopt', g)) {
      const label = row.querySelector('[data-v=label]').value.trim();
      const priceRaw = row.querySelector('[data-v=price]').value.trim();
      if (!label) { if (priceRaw) throw new Error(`Hay una opción con precio pero sin nombre${name ? ` en "${name}"` : ''}.`); continue; }
      const o = { label };
      if (priceRaw) {
        const pr = parsePrice(priceRaw);
        if (isNaN(pr)) throw new Error(`El precio de "${label}" no es válido.`);
        o.price = pr;
      }
      if (row.dataset.color) o.swatch = row.querySelector('[data-v=swatch]').value;
      if (options.some((x) => x.label.toLowerCase() === label.toLowerCase())) throw new Error(`La opción "${label}" está repetida.`);
      options.push(o);
    }
    if (!name && !options.length) continue; // grupo vacío: se ignora
    if (!name) throw new Error('Poné el nombre del tipo de opción (ej.: Color).');
    if (!options.length) throw new Error(`Agregá al menos una opción en "${name}".`);
    groups.push({ name, options });
  }
  return groups;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#editor-error');
  err.hidden = true;
  const fail = (msg, field) => { err.textContent = msg; err.hidden = false; if (field) field.focus(); };

  if (uploading) return fail('Esperá a que terminen de subir las fotos.');
  const name = form.elements.name.value.trim();
  if (!name) return fail('Falta el nombre del producto.', form.elements.name);
  const price = parsePrice(form.price.value);
  if (isNaN(price)) return fail('Poné el precio en números (ej.: 18500).', form.price);
  let variants;
  try { variants = readVariants(); } catch (ex) { return fail(ex.message); }

  const row = {
    name, price, variants,
    category: form.category.value || null,
    description: form.description.value.trim(),
    images: photos,
    active: form.active.checked,
    stock: form.stock.checked,
    featured: form.featured.checked
  };

  const btn = $('#save-btn');
  btn.disabled = true; btn.textContent = 'Guardando…';
  const res = editing
    ? await sb.from('products').update(row).eq('id', editing.id).select().single()
    : await sb.from('products').insert(row).select().single();
  btn.disabled = false; btn.textContent = 'Guardar';
  if (res.error) return fail(friendlyError(res.error));

  await removeStoredPhotos(removedNow);
  uploadedNow = []; removedNow = []; dirty = false;
  if (editing) products = products.map((p) => (p.id === editing.id ? res.data : p));
  else products.unshift(res.data);
  editor.close();
  renderProducts();
  renderCategories();
  toast(editing ? 'Cambios guardados.' : 'Producto agregado a la tienda.');
});

/* ---------------- Categorías ---------------- */
function slugify(s) {
  return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'categoria';
}

function renderCategories() {
  $('#cat-list').innerHTML = categories.map((c, i) => {
    const n = products.filter((p) => p.category === c.id).length;
    return `<li class="citem" data-id="${esc(c.id)}">
      <button type="button" class="icon-btn" data-c="up" aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" class="icon-btn" data-c="down" aria-label="Bajar" ${i === categories.length - 1 ? 'disabled' : ''}>↓</button>
      <input class="input" data-c="name" value="${esc(c.name)}" maxlength="40" aria-label="Nombre de la categoría">
      <span class="ccount">${n} prod.</span>
      <button type="button" class="icon-btn danger" data-c="del" aria-label="Eliminar categoría">🗑</button>
    </li>`;
  }).join('') || '<li class="empty">No hay categorías todavía.</li>';
}

$('#cat-add-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = e.currentTarget.elements.name;
  const name = input.value.trim();
  if (!name) return;
  if (categories.some((c) => norm(c.name) === norm(name))) return toast('Ya existe una categoría con ese nombre.', true);
  let id = slugify(name), n = 2;
  while (categories.some((c) => c.id === id)) id = slugify(name) + '-' + n++;
  const position = categories.length ? Math.max(...categories.map((c) => c.position)) + 1 : 0;
  const { data, error } = await sb.from('categories').insert({ id, name, position }).select().single();
  if (error) return toast(friendlyError(error), true);
  categories.push(data);
  input.value = '';
  renderCategories(); renderFilter();
  toast('Categoría agregada.');
});

$('#cat-list').addEventListener('change', async (e) => {
  if (e.target.dataset.c !== 'name') return;
  const id = e.target.closest('.citem').dataset.id;
  const c = categories.find((x) => x.id === id);
  const name = e.target.value.trim();
  if (!name) { e.target.value = c.name; return; }
  if (name === c.name) return;
  const { error } = await sb.from('categories').update({ name }).eq('id', id);
  if (error) { e.target.value = c.name; return toast(friendlyError(error), true); }
  c.name = name;
  renderFilter(); renderProducts();
  toast('Nombre actualizado.');
});

$('#cat-list').addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-c]');
  if (!b) return;
  const id = b.closest('.citem').dataset.id;
  const i = categories.findIndex((x) => x.id === id);
  const c = categories[i];

  if (b.dataset.c === 'up' || b.dataset.c === 'down') {
    const j = b.dataset.c === 'up' ? i - 1 : i + 1;
    if (j < 0 || j >= categories.length) return;
    [categories[i], categories[j]] = [categories[j], categories[i]];
    categories.forEach((x, k) => { x.position = k; });
    renderCategories(); renderFilter();
    const results = await Promise.all(categories.map((x) => sb.from('categories').update({ position: x.position }).eq('id', x.id)));
    const bad = results.find((r) => r.error);
    if (bad) toast(friendlyError(bad.error), true);
  }

  if (b.dataset.c === 'del') {
    const n = products.filter((p) => p.category === id).length;
    const text = n
      ? `Tiene ${n} producto(s). No se borran: quedan "Sin categoría" y los podés reasignar después.`
      : 'La categoría no tiene productos.';
    const ok = await confirmDialog(`¿Eliminar "${c.name}"?`, text);
    if (!ok) return;
    const { error } = await sb.from('categories').delete().eq('id', id);
    if (error) return toast(friendlyError(error), true);
    categories.splice(i, 1);
    products.forEach((p) => { if (p.category === id) p.category = null; });
    renderCategories(); renderFilter(); renderProducts();
    toast('Categoría eliminada.');
  }
});

/* ---------------- Inicio ---------------- */
// Si la sesión ya existía, onAuthStateChange dispara INITIAL_SESSION y entra solo.
