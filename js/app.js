/*
 * Catálogo Jobe · lógica de la app.
 * Script clásico (sin módulos ni build): funciona desde un servidor estático
 * o abriendo index.html directamente.
 */
window.JOBE_START = function () {
  'use strict';

  /* =====================================================
     Config y datos
     ===================================================== */
  var CFG = Object.assign({
    WHATSAPP_NUMBER: '5491100000000',
    STORE_NAME: 'Jobe',
    INSTAGRAM_URL: 'https://www.instagram.com/',
    LOCALE: 'es-AR',
    CURRENCY: 'ARS',
    STORAGE_KEY: 'jobe:pedido:v1'
  }, window.JOBE_CONFIG || {});

  var DATA = window.JOBE_DATA || { categories: [], products: [] };
  var CATEGORIES = DATA.categories || [];
  var CAT_NAME = {};
  CATEGORIES.forEach(function (c) { CAT_NAME[c.id] = c.name; });

  var PRODUCTS = (DATA.products || []).map(function (p, i) {
    return Object.assign({}, p, {
      _index: i,
      variants: Array.isArray(p.variants) ? p.variants : [],
      stock: p.stock !== false
    });
  });
  var BY_ID = {};
  PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  var MAX_QTY = 99;
  var NOTES_MAX = 300;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqDesktopDialog = window.matchMedia('(min-width: 900px)');

  /* =====================================================
     Utilidades
     ===================================================== */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var moneyFmt = new Intl.NumberFormat(CFG.LOCALE, {
    style: 'currency', currency: CFG.CURRENCY,
    minimumFractionDigits: 0, maximumFractionDigits: 0
  });
  function money(n) { return moneyFmt.format(n); }

  function normalize(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function clampQty(n) {
    n = Math.round(Number(n) || 0);
    return Math.max(0, Math.min(MAX_QTY, n));
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function safeColor(hex) {
    return /^#[0-9a-f]{3,8}$/i.test(hex || '') ? hex : null;
  }

  function animDuration(ms) { return reduceMotion.matches ? 120 : ms; }
  function isVisible(n) { return !!(n && n.getClientRects().length); }

  var ICONS = {
    plus: '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    plusSm: '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    minusSm: '<svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    trash: '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* =====================================================
     Imágenes y precios
     ===================================================== */
  // Si el producto tiene "images", se usan esas. Si no, fotos de picsum por seed.
  function productImages(p, size) {
    if (Array.isArray(p.images) && p.images.length) return p.images.slice();
    var seed = p.seed || p.id;
    return [seed, seed + '-2', seed + '-3'].map(function (s) {
      return 'https://picsum.photos/seed/' + encodeURIComponent(s) + '/' + size + '/' + size;
    });
  }
  function hasCustomImages(p) { return Array.isArray(p.images) && p.images.length > 0; }

  function imgAttrs(p, index, displaySize) {
    // src + srcset (solo para picsum, que acepta tamaños)
    var small = productImages(p, 400)[index];
    if (hasCustomImages(p)) return 'src="' + esc(small) + '"';
    var large = productImages(p, 800)[index];
    return 'src="' + esc(small) + '" srcset="' + esc(small) + ' 400w, ' + esc(large) + ' 800w" sizes="' + displaySize + '"';
  }

  // Precio unitario de una combinación: gana la última opción elegida que tenga precio.
  function unitPrice(p, opts) {
    var price = p.price;
    p.variants.forEach(function (g, gi) {
      var label = opts && opts[gi];
      if (label == null) return;
      var o = g.options.find(function (o) { return o.label === label; });
      if (o && typeof o.price === 'number') price = o.price;
    });
    return price;
  }

  function priceRange(p) {
    var prices = [];
    (function walk(gi, opts) {
      if (gi === p.variants.length) { prices.push(unitPrice(p, opts)); return; }
      var options = p.variants[gi].options || [];
      if (!options.length) { walk(gi + 1, opts.concat([null])); return; }
      options.forEach(function (o) { walk(gi + 1, opts.concat([o.label])); });
    })(0, []);
    return { min: Math.min.apply(null, prices), max: Math.max.apply(null, prices) };
  }

  function priceTagHTML(p, extraClass) {
    var r = priceRange(p);
    var inner = r.min !== r.max
      ? '<span class="tag-from">desde</span>' + esc(money(r.min))
      : esc(money(r.min));
    return '<span class="tag' + (extraClass ? ' ' + extraClass : '') + '">' + inner + '</span>';
  }

  /* =====================================================
     Estado del pedido (persistido)
     ===================================================== */
  var state = { items: [], name: '', notes: '', sent: false };

  function itemKey(id, opts) { return [id].concat(opts || []).join('|'); }

  function loadState() {
    try {
      var raw = localStorage.getItem(CFG.STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      var items = Array.isArray(data.items) ? data.items : [];
      state.items = items.map(function (it) {
        var p = BY_ID[it && it.id];
        if (!p || !p.stock) return null;
        var opts = Array.isArray(it.options) ? it.options : [];
        if (opts.length !== p.variants.length) return null;
        var valid = p.variants.every(function (g, gi) {
          return g.options.some(function (o) { return o.label === opts[gi]; });
        });
        if (!valid) return null;
        var qty = clampQty(it.qty);
        if (!qty) return null;
        return { key: itemKey(p.id, opts), id: p.id, options: opts, qty: qty };
      }).filter(Boolean);
      state.name = typeof data.name === 'string' ? data.name.slice(0, 80) : '';
      state.notes = typeof data.notes === 'string' ? data.notes.slice(0, NOTES_MAX) : '';
      state.sent = !!data.sent && state.items.length > 0;
    } catch (e) { /* datos corruptos: arrancamos de cero */ }
  }

  function saveState() {
    try {
      localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify({
        items: state.items.map(function (i) { return { id: i.id, options: i.options, qty: i.qty }; }),
        name: state.name,
        notes: state.notes,
        sent: state.sent
      }));
    } catch (e) { /* almacenamiento no disponible */ }
  }

  function findItem(key) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].key === key) return state.items[i];
    return null;
  }
  function itemPrice(it) { return unitPrice(BY_ID[it.id], it.options); }
  function totals() {
    var units = 0, amount = 0;
    state.items.forEach(function (it) { units += it.qty; amount += it.qty * itemPrice(it); });
    return { lines: state.items.length, units: units, amount: amount };
  }

  function addItem(id, opts, qty) {
    var key = itemKey(id, opts);
    var it = findItem(key);
    if (it) it.qty = clampQty(it.qty + qty) || 1;
    else state.items.push({ key: key, id: id, options: opts.slice(), qty: clampQty(qty) || 1 });
    cartChanged();
  }
  function setQty(key, qty) {
    var it = findItem(key);
    if (!it) return;
    qty = clampQty(qty);
    if (qty === 0) state.items = state.items.filter(function (i) { return i !== it; });
    else it.qty = qty;
    cartChanged();
  }
  function removeItem(key) {
    var idx = state.items.findIndex(function (i) { return i.key === key; });
    if (idx < 0) return null;
    var item = state.items.splice(idx, 1)[0];
    cartChanged();
    return { item: item, index: idx };
  }

  var prevUnits = 0;
  function cartChanged() {
    state.sent = false;
    saveState();
    renderCartUI();
  }

  /* =====================================================
     Mensaje de WhatsApp
     ===================================================== */
  function plainMoney(n) { return money(n).replace(/ /g, ' '); }

  function buildMessage() {
    var t = totals();
    var lines = [];
    lines.push('🛒 *Nuevo pedido – ' + CFG.STORE_NAME + '*');
    lines.push('');
    lines.push('Hola! Quiero hacer este pedido:');
    lines.push('');
    state.items.forEach(function (it) {
      var p = BY_ID[it.id];
      var variant = it.options.length ? ' (' + it.options.join(', ') + ')' : '';
      lines.push('• ' + it.qty + ' × ' + p.name + variant + ' — ' + plainMoney(it.qty * itemPrice(it)));
    });
    lines.push('');
    lines.push('*Total: ' + plainMoney(t.amount) + '*');
    lines.push('(' + plural(t.lines, 'producto', 'productos') + ', ' + plural(t.units, 'unidad', 'unidades') + ')');
    var name = state.name.trim();
    var notes = state.notes.trim();
    if (name || notes) {
      lines.push('');
      if (name) lines.push('Nombre: ' + name);
      if (notes) lines.push('Notas: ' + notes);
    }
    lines.push('');
    lines.push('¿Me confirmás disponibilidad y forma de entrega? Gracias!');
    return lines.join('\n');
  }

  function waNumber() { return String(CFG.WHATSAPP_NUMBER || '').replace(/\D/g, ''); }
  function waLink(text) {
    var base = 'https://wa.me/' + waNumber();
    return text ? base + '?text=' + encodeURIComponent(text) : base;
  }

  /* =====================================================
     Referencias al DOM
     ===================================================== */
  var el = {
    header: $('#site-header'),
    searchForm: $('#search-form'),
    search: $('#search-input'),
    searchClear: $('#search-clear'),
    cartBtn: $('#cart-btn'),
    badge: $('#cart-badge'),
    chips: $('#chips'),
    count: $('#result-count'),
    sort: $('#sort-select'),
    grid: $('#grid'),
    empty: $('#empty-results'),
    catalog: $('#catalogo'),
    floatbar: $('#floatbar'),
    floatCount: $('#floatbar-count'),
    floatTotal: $('#floatbar-total'),
    floatUnits: $('#floatbar-units-label'),
    toastRegion: $('#toast-region'),
    modalLayer: $('#modal-layer'),
    modal: $('#modal-producto'),
    modalContent: $('#modal-content'),
    drawerLayer: $('#drawer-layer'),
    drawer: $('#drawer-pedido'),
    drawerCount: $('#drawer-count'),
    drawerScroll: $('#drawer-scroll'),
    ticket: $('#ticket'),
    ticketDate: $('#ticket-date'),
    sentBanner: $('#sent-banner'),
    sentClear: $('#sent-clear'),
    fields: $('#order-fields'),
    name: $('#order-name'),
    notes: $('#order-notes'),
    notesCounter: $('#notes-counter'),
    foot: $('#drawer-foot'),
    sendBtn: $('#send-btn'),
    clearRow: $('#clear-row')
  };

  /* Guarda/restaura el foco entre re-renders usando data-fid. */
  function captureFocus() {
    var a = document.activeElement;
    return a && a.dataset ? a.dataset.fid || null : null;
  }
  function restoreFocus(fid, root, fallback) {
    if (!fid) return false;
    var target = $$('[data-fid]', root || document).find(function (n) { return n.dataset.fid === fid; });
    if (target && !target.disabled) { target.focus({ preventScroll: true }); return true; }
    if (fallback) { fallback.focus({ preventScroll: true }); return true; }
    return false;
  }

  /* =====================================================
     Catálogo: filtros, orden, grilla
     ===================================================== */
  var ui = { category: 'all', query: '', sort: 'featured' };

  function visibleProducts() {
    var tokens = normalize(ui.query).split(/\s+/).filter(Boolean);
    var list = PRODUCTS.filter(function (p) {
      if (ui.category !== 'all' && p.category !== ui.category) return false;
      if (!tokens.length) return true;
      var hay = normalize(p.name + ' ' + (p.description || ''));
      return tokens.every(function (t) { return hay.indexOf(t) !== -1; });
    });
    var byFeatured = function (a, b) {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a._index - b._index;
    };
    var sorters = {
      'featured': byFeatured,
      'price-asc': function (a, b) { return priceRange(a).min - priceRange(b).min || byFeatured(a, b); },
      'price-desc': function (a, b) { return priceRange(b).min - priceRange(a).min || byFeatured(a, b); },
      'name': function (a, b) { return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }); }
    };
    return list.sort(sorters[ui.sort] || byFeatured);
  }

  function renderChips() {
    var all = [{ id: 'all', name: 'Todo', count: PRODUCTS.length }].concat(CATEGORIES.map(function (c) {
      return { id: c.id, name: c.name, count: PRODUCTS.filter(function (p) { return p.category === c.id; }).length };
    }));
    el.chips.innerHTML = all.map(function (c) {
      var on = c.id === ui.category;
      return '<button type="button" class="chip" role="radio" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) +
        '" data-cat="' + esc(c.id) + '">' + esc(c.name) + ' <span class="chip-count">' + c.count + '</span></button>';
    }).join('');
  }

  function setCategory(id, focus) {
    ui.category = id;
    $$('.chip', el.chips).forEach(function (c) {
      var on = c.dataset.cat === id;
      c.setAttribute('aria-checked', String(on));
      c.tabIndex = on ? 0 : -1;
      if (on && focus) {
        c.focus();
        c.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    });
    renderGrid();
  }

  function cardActionHTML(p) {
    if (!p.stock) {
      return '<button type="button" class="quick-add" disabled aria-label="' + esc(p.name) + ': sin stock">' + ICONS.plus + '</button>';
    }
    if (p.variants.length) {
      return '<button type="button" class="quick-add" data-open="' + esc(p.id) + '" data-fid="card:' + esc(p.id) + ':add" aria-label="Elegir opciones de ' + esc(p.name) + '">' + ICONS.plus + '</button>';
    }
    var it = findItem(itemKey(p.id, []));
    if (it) return stepperHTML({ key: it.key, qty: it.qty, name: p.name, variant: 'card', fid: 'card:' + p.id });
    return '<button type="button" class="quick-add" data-quick-add="' + esc(p.id) + '" data-fid="card:' + esc(p.id) + ':add" aria-label="Agregar ' + esc(p.name) + ' al pedido">' + ICONS.plus + '</button>';
  }

  function stepperHTML(o) {
    // o: { key, qty, name, variant: 'card'|'line'|'lg', fid, minDisabled }
    var minusDisabled = o.minDisabled && o.qty <= 1;
    var plusDisabled = o.qty >= MAX_QTY;
    var keyAttr = o.key != null ? ' data-key="' + esc(o.key) + '"' : '';
    return '<div class="stepper stepper--' + o.variant + '" role="group" aria-label="Cantidad de ' + esc(o.name) + '">' +
      '<button type="button" class="stepper-btn" data-step="-1"' + keyAttr + ' data-fid="' + esc(o.fid) + ':minus" aria-label="Restar uno"' + (minusDisabled ? ' disabled' : '') + '>' + ICONS.minusSm + '</button>' +
      '<output class="stepper-val" aria-live="polite">' + o.qty + '</output>' +
      '<button type="button" class="stepper-btn" data-step="1"' + keyAttr + ' data-fid="' + esc(o.fid) + ':plus" aria-label="Sumar uno"' + (plusDisabled ? ' disabled' : '') + '>' + ICONS.plusSm + '</button>' +
      '</div>';
  }

  function cardHTML(p) {
    var cat = CAT_NAME[p.category] || '';
    var price = p.stock ? priceTagHTML(p) : '<span class="soldout-chip">Sin stock</span>';
    return '<article class="card' + (p.stock ? '' : ' is-soldout') + '" data-id="' + esc(p.id) + '">' +
      '<div class="card-top">' +
        '<div class="card-media">' +
          '<img ' + imgAttrs(p, 0, '(min-width: 1024px) 300px, (min-width: 640px) 33vw, 50vw') + ' width="400" height="400" loading="lazy" decoding="async" alt="' + esc(p.name) + '">' +
        '</div>' +
        '<div class="card-action" data-action-for="' + esc(p.id) + '">' + cardActionHTML(p) + '</div>' +
      '</div>' +
      '<div class="card-body">' +
        (cat ? '<p class="eyebrow">' + esc(cat) + '</p>' : '') +
        '<h3 class="card-name"><button type="button" class="card-link" data-open="' + esc(p.id) + '" data-fid="card:' + esc(p.id) + ':open">' + esc(p.name) + '</button></h3>' +
        '<div class="card-price">' + price + '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var list = visibleProducts();
    el.count.textContent = plural(list.length, 'producto', 'productos');
    if (!list.length) {
      el.grid.innerHTML = '';
      el.grid.hidden = true;
      renderEmptyResults();
      return;
    }
    el.empty.hidden = true;
    el.empty.innerHTML = '';
    el.grid.hidden = false;
    el.grid.innerHTML = list.map(cardHTML).join('');
    markLoadedImages(el.grid);
  }

  function renderEmptyResults() {
    var q = ui.query.trim();
    var html;
    if (q) {
      html = '<p class="empty-title">No encontramos productos para “' + esc(q) + '”.</p><div class="empty-actions">' +
        '<button type="button" class="btn btn-secondary" data-empty="clear">Limpiar búsqueda</button>' +
        (ui.category !== 'all' ? '<button type="button" class="btn btn-primary" data-empty="all">Buscar en todas las categorías</button>' : '') +
        '</div>';
    } else {
      html = '<p class="empty-title">Todavía no hay productos en esta categoría.</p><div class="empty-actions">' +
        '<button type="button" class="btn btn-secondary" data-empty="all">Ver todos los productos</button></div>';
    }
    el.empty.innerHTML = html;
    el.empty.hidden = false;
  }

  function refreshCardAction(id) {
    var slot = $$('[data-action-for]', el.grid).find(function (n) { return n.dataset.actionFor === id; });
    if (!slot) return;
    var fid = slot.contains(document.activeElement) ? captureFocus() : null;
    slot.innerHTML = cardActionHTML(BY_ID[id]);
    if (fid) {
      // si el botón "+" pasó a stepper (o al revés), mover el foco al control equivalente
      restoreFocus(fid, slot, slot.querySelector('[data-step="1"]') || slot.querySelector('button'));
    }
  }

  /* Imágenes: quitar el brillo de carga al terminar */
  function onImgDone(img) {
    img.classList.add('is-loaded');
    var media = img.closest('.card-media, .media');
    if (media) media.classList.add('is-loaded');
  }
  function markLoadedImages(root) {
    $$('img', root).forEach(function (img) { if (img.complete && img.naturalWidth) onImgDone(img); });
  }
  document.addEventListener('load', function (e) {
    if (e.target && e.target.tagName === 'IMG') onImgDone(e.target);
  }, true);
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') onImgDone(e.target);
  }, true);

  /* =====================================================
     UI del carrito: badge, barra flotante, cards, drawer
     ===================================================== */
  function renderCartUI() {
    var t = totals();
    // Badge
    el.badge.textContent = t.units > 99 ? '99+' : String(t.units);
    el.badge.hidden = t.units === 0;
    el.cartBtn.setAttribute('aria-label', 'Ver pedido, ' + plural(t.units, 'producto', 'productos'));
    if (t.units > prevUnits && !reduceMotion.matches) {
      el.badge.classList.remove('is-bumping');
      void el.badge.offsetWidth;
      el.badge.classList.add('is-bumping');
    }
    prevUnits = t.units;

    // Barra flotante
    el.floatCount.textContent = t.units > 99 ? '99+' : String(t.units);
    el.floatUnits.textContent = t.units === 1 ? 'unidad,' : 'unidades,';
    el.floatTotal.textContent = money(t.amount);
    updateFloatbar();

    // Cards sin variantes (botón + / stepper)
    PRODUCTS.forEach(function (p) { if (!p.variants.length) refreshCardAction(p.id); });

    // Drawer
    renderDrawer(false);
  }

  function updateFloatbar() {
    var show = state.items.length > 0 && !activeDialog;
    el.floatbar.hidden = !show;
    document.body.classList.toggle('has-floatbar', show);
  }

  /* =====================================================
     Toast
     ===================================================== */
  var toastTimer = null, toastRemaining = 0, toastStart = 0, toastCurrent = null;

  function showToast(opts) {
    // opts: { img, html, actionLabel, onAction, duration }
    clearTimeout(toastTimer);
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = (opts.img ? '<img class="toast-thumb" src="' + esc(opts.img) + '" alt="" width="32" height="32">' : '') +
      '<p class="toast-text">' + opts.html + '</p>' +
      (opts.actionLabel ? '<button type="button" class="toast-action" data-fid="toast-action">' + esc(opts.actionLabel) + '</button>' : '');
    var hadFocus = toastCurrent && toastCurrent.contains(document.activeElement);
    el.toastRegion.innerHTML = '';
    el.toastRegion.appendChild(t);
    toastCurrent = t;
    if (opts.actionLabel) {
      t.querySelector('.toast-action').addEventListener('click', function () {
        hideToast(true);
        opts.onAction();
      });
    }
    if (hadFocus && opts.actionLabel) t.querySelector('.toast-action').focus();
    toastRemaining = opts.duration || 2800;
    startToastTimer();
    t.addEventListener('mouseenter', pauseToast);
    t.addEventListener('mouseleave', resumeToast);
    t.addEventListener('focusin', pauseToast);
    t.addEventListener('focusout', function (e) { if (!t.contains(e.relatedTarget)) resumeToast(); });
  }
  function startToastTimer() {
    toastStart = Date.now();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { hideToast(false); }, toastRemaining);
  }
  function pauseToast() {
    if (!toastCurrent || toastCurrent.dataset.paused) return;
    toastCurrent.dataset.paused = '1';
    clearTimeout(toastTimer);
    toastRemaining = Math.max(800, toastRemaining - (Date.now() - toastStart));
  }
  function resumeToast() {
    if (!toastCurrent || !toastCurrent.dataset.paused) return;
    delete toastCurrent.dataset.paused;
    startToastTimer();
  }
  function hideToast(immediate) {
    clearTimeout(toastTimer);
    var t = toastCurrent;
    if (!t) return;
    toastCurrent = null;
    var hadFocus = t.contains(document.activeElement);
    if (immediate || reduceMotion.matches) { t.remove(); }
    else {
      t.classList.add('is-leaving');
      setTimeout(function () { t.remove(); }, 160);
    }
    if (hadFocus && activeDialog) activeDialog.dialog.focus();
  }

  function toastAdded(p, verb) {
    showToast({
      img: productImages(p, 400)[0],
      html: (verb || 'Agregaste') + ' <strong>' + esc(p.name) + '</strong>',
      actionLabel: activeDialog && activeDialog.dialog === el.drawer ? null : 'Ver pedido',
      onAction: function () { openDrawer(el.cartBtn); }
    });
  }

  /* =====================================================
     Diálogos (modal y drawer): foco, inert, scroll
     ===================================================== */
  var activeDialog = null; // { layer, dialog, opener, onClose }

  function setShellInert(on) {
    $$('[data-shell]').forEach(function (n) {
      if (on) n.setAttribute('inert', ''); else n.removeAttribute('inert');
    });
  }

  function openDialog(layer, dialog, opener, onClose) {
    if (activeDialog) {
      // reemplazar el diálogo abierto conservando a quién devolver el foco
      opener = activeDialog.opener;
      closeDialog({ restoreFocus: false, silent: true });
    }
    clearTimeout(layer._hideTimer);
    hideToast(true);
    activeDialog = { layer: layer, dialog: dialog, opener: opener, onClose: onClose };
    layer.hidden = false;
    void layer.offsetWidth; // forzar reflow para la transición
    layer.classList.add('is-open');
    dialog.style.transform = '';
    setShellInert(true);
    document.documentElement.classList.add('is-locked');
    updateFloatbar();
    syncExpanded();
    dialog.focus({ preventScroll: true });
  }

  function closeDialog(opts) {
    opts = opts || {};
    if (!activeDialog) return;
    var d = activeDialog;
    activeDialog = null;
    d.layer.classList.remove('is-open');
    var hideAfter = opts.silent ? 0 : animDuration(240);
    d.layer._hideTimer = setTimeout(function () { d.layer.hidden = true; }, hideAfter);
    setShellInert(false);
    document.documentElement.classList.remove('is-locked');
    updateFloatbar();
    syncExpanded();
    if (d.onClose) d.onClose();
    if (opts.restoreFocus !== false) {
      var target = d.opener && document.contains(d.opener) && isVisible(d.opener) ? d.opener : null;
      if (!target && d.opener && d.opener.dataset && d.opener.dataset.fid) {
        target = $$('[data-fid]').find(function (n) { return n.dataset.fid === d.opener.dataset.fid; }) || null;
      }
      if (!target || !isVisible(target)) target = isVisible(el.cartBtn) ? el.cartBtn : null;
      if (target) target.focus({ preventScroll: true });
    }
  }

  function syncExpanded() {
    var open = !!(activeDialog && activeDialog.dialog === el.drawer);
    el.cartBtn.setAttribute('aria-expanded', String(open));
    el.floatbar.setAttribute('aria-expanded', String(open));
  }

  function focusables(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter(function (n) { return isVisible(n) || n === document.activeElement; })
      .filter(function (n) { return !n.closest('[hidden]'); });
  }

  document.addEventListener('keydown', function (e) {
    if (!activeDialog) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDialog();
      return;
    }
    if (e.key !== 'Tab') return;
    // trampa de foco: el diálogo + el toast (para poder usar "Deshacer")
    var list = focusables(activeDialog.dialog).concat(focusables(el.toastRegion));
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    var idx = list.indexOf(document.activeElement);
    if (e.shiftKey && (idx <= 0)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (idx === -1 || idx === list.length - 1)) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('focusin', function (e) {
    if (!activeDialog) return;
    if (activeDialog.dialog.contains(e.target) || el.toastRegion.contains(e.target)) return;
    activeDialog.dialog.focus({ preventScroll: true });
  });

  [el.modalLayer, el.drawerLayer].forEach(function (layer) {
    layer.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeDialog();
    });
  });

  // Arrastrar la manija hacia abajo para cerrar (mobile)
  $$('[data-drag-handle]').forEach(function (handle) {
    var dialog = handle.parentElement;
    var startY = 0, dy = 0, dragging = false;
    handle.addEventListener('pointerdown', function (e) {
      if (mqDesktopDialog.matches) return;
      dragging = true; startY = e.clientY; dy = 0;
      handle.setPointerCapture(e.pointerId);
      dialog.style.transition = 'none';
    });
    handle.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dy = Math.max(0, e.clientY - startY);
      dialog.style.transform = 'translateY(' + dy + 'px)';
    });
    function end() {
      if (!dragging) return;
      dragging = false;
      dialog.style.transition = '';
      if (dy > 100) { dialog.style.transform = 'translateY(100%)'; closeDialog(); }
      else dialog.style.transform = '';
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  });

  /* =====================================================
     Detalle de producto
     ===================================================== */
  var detail = null; // { p, sel: [], qty, lastKey }

  function openDetail(id, opener) {
    var p = BY_ID[id];
    if (!p) return;
    var sel = p.variants.map(function (g) { return g.options.length === 1 ? g.options[0].label : null; });
    var qty = 1;
    var lastKey = null;
    if (sel.every(function (s) { return s != null; })) {
      var existing = findItem(itemKey(p.id, sel));
      if (existing) { qty = existing.qty; lastKey = existing.key; }
    }
    detail = { p: p, sel: sel, qty: qty, lastKey: lastKey };
    renderDetail();
    el.modalContent.scrollTop = 0;
    openDialog(el.modalLayer, el.modal, opener, function () { detail = null; });
  }

  function renderDetail() {
    var p = detail.p;
    var cat = CAT_NAME[p.category] || '';
    var big = productImages(p, 800);
    var small = productImages(p, 400);
    var slides = big.map(function (src, i) {
      var alt = p.name + (i > 0 ? ' – vista ' + (i + 1) : '');
      return '<div class="gallery-slide"><div class="media"><img src="' + esc(src) + '" width="800" height="800" ' + (i ? 'loading="lazy" ' : '') + 'decoding="async" alt="' + esc(alt) + '"></div></div>';
    }).join('');
    var multi = big.length > 1;
    var dots = multi ? '<div class="gallery-dots" aria-hidden="true">' + big.map(function (_, i) { return '<span class="' + (i === 0 ? 'is-active' : '') + '"></span>'; }).join('') + '</div>' : '';
    var thumbs = multi ? '<div class="gallery-thumbs">' + small.map(function (src, i) {
      return '<button type="button" class="gallery-thumb" data-thumb="' + i + '" aria-label="Ver foto ' + (i + 1) + ' de ' + big.length + '" aria-current="' + (i === 0) + '"><img src="' + esc(src) + '" width="56" height="56" alt="" loading="lazy"></button>';
    }).join('') + '</div>' : '';

    var groups = p.variants.map(function (g, gi) {
      var selected = detail.sel[gi];
      var focusIdx = Math.max(0, g.options.findIndex(function (o) { return o.label === selected; }));
      var opts = g.options.map(function (o, oi) {
        var on = o.label === selected;
        var sw = safeColor(o.swatch);
        return '<button type="button" class="vopt" role="radio" aria-checked="' + on + '" tabindex="' + (oi === focusIdx ? 0 : -1) +
          '" data-g="' + gi + '" data-o="' + oi + '">' +
          (sw ? '<span class="swatch" style="background:' + sw + '" aria-hidden="true"></span>' : '') + esc(o.label) + '</button>';
      }).join('');
      return '<div class="vgroup" data-group="' + gi + '">' +
        '<p class="vgroup-label" id="vg-label-' + gi + '">' + esc(g.name) + '</p>' +
        '<div class="vopts" role="radiogroup" aria-labelledby="vg-label-' + gi + '" aria-describedby="vg-err-' + gi + '">' + opts + '</div>' +
        '<p class="vgroup-error" id="vg-err-' + gi + '" hidden>Elegí un ' + esc(g.name.toLowerCase()) + '</p>' +
      '</div>';
    }).join('');

    var actions = p.stock
      ? '<button type="button" class="btn btn-primary btn-block detail-add" id="detail-add"></button>'
      : '<button type="button" class="btn btn-primary btn-block detail-add" disabled>Sin stock</button><p class="detail-soldout">Este producto no está disponible por ahora.</p>';

    el.modalContent.innerHTML =
      '<div class="detail">' +
        '<div class="gallery">' +
          '<div class="gallery-track" id="gallery-track">' + slides + '</div>' + dots + thumbs +
        '</div>' +
        '<div class="detail-info">' +
          (cat ? '<p class="eyebrow">' + esc(cat) + '</p>' : '') +
          '<h2 class="detail-name" id="modal-title">' + esc(p.name) + '</h2>' +
          '<p class="detail-price" id="detail-price"></p>' +
          (p.description ? '<p class="detail-desc">' + esc(p.description) + '</p>' : '') +
          groups +
          (p.stock ? '<div class="detail-qty"><span class="field-label" aria-hidden="true">Cantidad</span><div id="detail-qty"></div></div>' : '') +
          '<div class="detail-actions">' + actions + '</div>' +
        '</div>' +
      '</div>';

    markLoadedImages(el.modalContent);
    bindGallery();
    updateDetail();
  }

  function bindGallery() {
    var track = $('#gallery-track', el.modalContent);
    if (!track) return;
    var dots = $$('.gallery-dots span', el.modalContent);
    var thumbs = $$('.gallery-thumb', el.modalContent);
    var setActive = function (i) {
      dots.forEach(function (d, di) { d.classList.toggle('is-active', di === i); });
      thumbs.forEach(function (t, ti) { t.setAttribute('aria-current', String(ti === i)); });
    };
    track.addEventListener('scroll', debounce(function () {
      setActive(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
    }, 60), { passive: true });
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        var i = Number(t.dataset.thumb);
        track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        setActive(i);
      });
    });
  }

  function detailComplete() { return detail.sel.every(function (s) { return s != null; }); }

  function updateDetail() {
    if (!detail) return;
    var p = detail.p;
    var complete = detailComplete();
    var range = priceRange(p);
    var unit = unitPrice(p, detail.sel);
    var priceEl = $('#detail-price', el.modalContent);
    if (!p.stock) {
      priceEl.innerHTML = '<span class="soldout-chip">Sin stock</span>';
      return;
    }
    if (!complete && range.min !== range.max) {
      priceEl.innerHTML = '<span class="tag tag--lg"><span class="tag-from">desde</span>' + esc(money(range.min)) + '</span>';
    } else {
      priceEl.innerHTML = '<span class="tag tag--lg">' + esc(money(unit)) + '</span>';
    }
    var qtyWrap = $('#detail-qty', el.modalContent);
    var fid = qtyWrap.contains(document.activeElement) ? captureFocus() : null;
    qtyWrap.innerHTML = stepperHTML({ qty: detail.qty, name: p.name, variant: 'lg', fid: 'detail-qty', minDisabled: true });
    if (fid) restoreFocus(fid, qtyWrap, qtyWrap.querySelector('button:not([disabled])'));

    var exists = complete && findItem(itemKey(p.id, detail.sel));
    $('#detail-add', el.modalContent).textContent =
      (exists ? 'Actualizar pedido' : 'Agregar al pedido') + ' · ' + money(unit * detail.qty);
  }

  function selectVariant(gi, oi, focus) {
    var g = detail.p.variants[gi];
    detail.sel[gi] = g.options[oi].label;
    var group = $('.vgroup[data-group="' + gi + '"]', el.modalContent);
    $$('.vopt', group).forEach(function (b, bi) {
      b.setAttribute('aria-checked', String(bi === oi));
      b.tabIndex = bi === oi ? 0 : -1;
      if (bi === oi && focus) b.focus();
    });
    group.classList.remove('has-error');
    $('.vgroup-error', group).hidden = true;
    if (detailComplete()) {
      var key = itemKey(detail.p.id, detail.sel);
      if (key !== detail.lastKey) {
        var existing = findItem(key);
        if (existing) detail.qty = existing.qty;
        detail.lastKey = key;
      }
    }
    updateDetail();
  }

  function submitDetail() {
    var p = detail.p;
    var missing = [];
    p.variants.forEach(function (g, gi) { if (detail.sel[gi] == null) missing.push(gi); });
    if (missing.length) {
      missing.forEach(function (gi) {
        var group = $('.vgroup[data-group="' + gi + '"]', el.modalContent);
        group.classList.add('has-error');
        $('.vgroup-error', group).hidden = false;
      });
      var firstGroup = $('.vgroup[data-group="' + missing[0] + '"]', el.modalContent);
      var target = $('.vopt[tabindex="0"]', firstGroup);
      firstGroup.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      target.focus({ preventScroll: true });
      return;
    }
    var key = itemKey(p.id, detail.sel);
    var exists = findItem(key);
    if (exists) setQty(key, detail.qty);
    else addItem(p.id, detail.sel, detail.qty);
    closeDialog();
    toastAdded(p, exists ? 'Actualizaste' : 'Agregaste');
  }

  el.modalContent.addEventListener('click', function (e) {
    if (!detail) return;
    var opt = e.target.closest('.vopt');
    if (opt) { selectVariant(Number(opt.dataset.g), Number(opt.dataset.o), false); return; }
    var step = e.target.closest('[data-step]');
    if (step) {
      detail.qty = Math.max(1, Math.min(MAX_QTY, detail.qty + Number(step.dataset.step)));
      updateDetail();
      return;
    }
    if (e.target.closest('#detail-add')) submitDetail();
  });

  /* Radiogroups con flechas (chips y variantes) */
  function radioKeys(e, items, currentIndex, onSelect) {
    var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    var next = null;
    if (e.key in keys) next = (currentIndex + keys[e.key] + items.length) % items.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    if (next === null) return;
    e.preventDefault();
    onSelect(next);
  }

  el.modalContent.addEventListener('keydown', function (e) {
    var opt = e.target.closest('.vopt');
    if (!opt || !detail) return;
    var group = opt.parentElement;
    var items = $$('.vopt', group);
    radioKeys(e, items, items.indexOf(opt), function (i) { selectVariant(Number(opt.dataset.g), i, true); });
  });

  /* =====================================================
     Drawer del pedido
     ===================================================== */
  var clearConfirming = false;

  function openDrawer(opener) {
    clearConfirming = false;
    renderDrawer(true);
    el.drawerScroll.scrollTop = 0;
    openDialog(el.drawerLayer, el.drawer, opener || el.cartBtn);
    autoGrow();
  }

  function lineHTML(it, i, stagger) {
    var p = BY_ID[it.id];
    var sub = it.qty * itemPrice(it);
    var delay = stagger && i < 8 && !reduceMotion.matches ? ' style="animation-delay:' + (i * 30) + 'ms"' : '';
    return '<li class="tline' + (stagger && !reduceMotion.matches ? ' is-entering' : '') + '" data-key="' + esc(it.key) + '"' + delay + '>' +
      '<img class="tline-img" src="' + esc(productImages(p, 400)[0]) + '" width="56" height="56" alt="" loading="lazy" decoding="async">' +
      '<div class="tline-main">' +
        '<div class="tline-top"><p class="tline-name">' + esc(p.name) + '</p>' +
          '<button type="button" class="tline-remove" data-remove="' + esc(it.key) + '" data-fid="line:' + esc(it.key) + ':remove" aria-label="Quitar ' + esc(p.name) + (it.options.length ? ' (' + esc(it.options.join(', ')) + ')' : '') + ' del pedido">' + ICONS.trash + '</button>' +
        '</div>' +
        (it.options.length ? '<p class="tline-variant">' + esc(it.options.join(', ')) + '</p>' : '') +
        '<div class="tline-bottom">' +
          stepperHTML({ key: it.key, qty: it.qty, name: p.name, variant: 'line', fid: 'line:' + it.key }) +
          '<span class="tline-dots" aria-hidden="true"></span>' +
          '<span class="tline-sub">' + esc(money(sub)) + '</span>' +
        '</div>' +
      '</div>' +
    '</li>';
  }

  function renderDrawer(stagger) {
    var t = totals();
    var empty = t.lines === 0;
    var fid = el.drawer.contains(document.activeElement) ? captureFocus() : null;

    el.ticketDate.textContent = 'PEDIDO · ' + new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    el.drawerCount.textContent = empty ? '' : plural(t.lines, 'producto', 'productos');

    if (empty) {
      el.ticket.innerHTML = '<div class="ticket-empty"><div class="ticket-empty-rule" aria-hidden="true"></div>' +
        '<p class="ticket-empty-title">Tu pedido está vacío</p>' +
        '<p class="ticket-empty-text">Agregá productos desde el catálogo y vas a verlos acá.</p>' +
        '<button type="button" class="btn btn-secondary" id="see-products" data-fid="see-products">Ver productos</button></div>';
    } else {
      el.ticket.innerHTML = '<ul class="ticket-lines" aria-label="Productos del pedido">' +
        state.items.map(function (it, i) { return lineHTML(it, i, stagger); }).join('') + '</ul>' +
        '<div class="ticket-total"><span class="ticket-total-label">TOTAL</span><span class="ticket-total-amount">' + esc(money(t.amount)) + '</span></div>';
    }

    el.fields.hidden = empty;
    el.foot.hidden = empty;
    el.sentBanner.hidden = empty || !state.sent;
    if (empty) clearConfirming = false;
    renderClearRow();
    updateSendLink();

    if (fid) restoreFocus(fid, el.drawer, null);
  }

  function renderClearRow() {
    if (clearConfirming) {
      el.clearRow.innerHTML = '<span class="clear-q">¿Vaciar el pedido?</span>' +
        '<button type="button" class="link-btn link-btn--danger" id="clear-yes" data-fid="clear-yes">Sí, vaciar</button>' +
        '<button type="button" class="link-btn" id="clear-no" data-fid="clear-no">Cancelar</button>';
    } else {
      el.clearRow.innerHTML = '<button type="button" class="link-btn" id="clear-btn" data-fid="clear-btn">Vaciar pedido</button>';
    }
  }

  function updateSendLink() {
    el.sendBtn.href = state.items.length ? waLink(buildMessage()) : '#';
  }

  function clearOrder() {
    var snapshot = state.items.slice();
    state.items = [];
    clearConfirming = false;
    cartChanged();
    var target = $('#see-products');
    if (target) target.focus();
    showToast({
      html: 'Vaciaste el pedido',
      actionLabel: 'Deshacer',
      duration: 5000,
      onAction: function () {
        state.items = snapshot;
        cartChanged();
        if (activeDialog && activeDialog.dialog === el.drawer) el.drawer.focus();
      }
    });
  }

  function removeLineAnimated(key) {
    var li = $$('.tline', el.ticket).find(function (n) { return n.dataset.key === key; });
    var it = findItem(key);
    if (!it) return;
    var p = BY_ID[it.id];
    var idx = state.items.indexOf(it);
    // a dónde mover el foco después
    var nextItem = state.items[idx + 1] || state.items[idx - 1];
    var nextFid = nextItem ? 'line:' + nextItem.key + ':remove' : 'see-products';

    var finish = function () {
      var removed = removeItem(key);
      restoreFocus(nextFid, el.drawer, el.drawer);
      if (!removed) return;
      showToast({
        img: productImages(p, 400)[0],
        html: 'Quitaste <strong>' + esc(p.name) + '</strong>',
        actionLabel: 'Deshacer',
        duration: 5000,
        onAction: function () {
          if (findItem(removed.item.key)) return;
          state.items.splice(Math.min(removed.index, state.items.length), 0, removed.item);
          cartChanged();
          restoreFocus('line:' + removed.item.key + ':remove', el.drawer, el.drawer);
        }
      });
    };

    if (!li || reduceMotion.matches) { finish(); return; }
    li.style.height = li.offsetHeight + 'px';
    void li.offsetHeight;
    li.classList.add('is-removing');
    li.style.height = '0px';
    setTimeout(finish, 220);
  }

  el.drawer.addEventListener('click', function (e) {
    var step = e.target.closest('[data-step]');
    if (step && step.dataset.key != null) {
      var it = findItem(step.dataset.key);
      if (!it) return;
      var next = it.qty + Number(step.dataset.step);
      if (next <= 0) removeLineAnimated(it.key);
      else setQty(it.key, next);
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) { removeLineAnimated(rm.dataset.remove); return; }
    if (e.target.closest('#see-products')) {
      closeDialog({ restoreFocus: false });
      el.catalog.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      el.catalog.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('#clear-btn')) {
      clearConfirming = true; renderClearRow(); $('#clear-no').focus(); return;
    }
    if (e.target.closest('#clear-no')) {
      clearConfirming = false; renderClearRow(); $('#clear-btn').focus(); return;
    }
    if (e.target.closest('#clear-yes') || e.target.closest('#sent-clear')) { clearOrder(); return; }
  });

  el.sendBtn.addEventListener('click', function (e) {
    if (!state.items.length) { e.preventDefault(); return; }
    updateSendLink();
    state.sent = true;
    saveState();
    el.sentBanner.hidden = false;
  });

  el.name.addEventListener('input', function () {
    state.name = el.name.value.slice(0, 80);
    saveState();
    updateSendLink();
  });

  function autoGrow() {
    var ta = el.notes;
    var cs = getComputedStyle(ta);
    var lh = parseFloat(cs.lineHeight) || 24;
    var extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    var min = lh * 3 + extra, max = lh * 6 + extra;
    ta.style.height = 'auto';
    var h = Math.max(min, Math.min(ta.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth), max));
    ta.style.height = h + 'px';
    ta.style.overflowY = ta.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) > max ? 'auto' : 'hidden';
  }
  function updateNotesCounter() {
    el.notesCounter.textContent = el.notes.value.length + '/' + NOTES_MAX;
  }
  el.notes.addEventListener('input', function () {
    state.notes = el.notes.value.slice(0, NOTES_MAX);
    updateNotesCounter();
    autoGrow();
    saveState();
    updateSendLink();
  });

  /* =====================================================
     Eventos del catálogo
     ===================================================== */
  el.grid.addEventListener('click', function (e) {
    var add = e.target.closest('[data-quick-add]');
    if (add) {
      var p = BY_ID[add.dataset.quickAdd];
      addItem(p.id, [], 1);
      toastAdded(p);
      return;
    }
    var step = e.target.closest('[data-step]');
    if (step) {
      var it = findItem(step.dataset.key);
      if (it) setQty(it.key, it.qty + Number(step.dataset.step));
      return;
    }
    var open = e.target.closest('[data-open]');
    if (open) openDetail(open.dataset.open, open);
  });

  el.chips.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (chip) setCategory(chip.dataset.cat, false);
  });
  el.chips.addEventListener('keydown', function (e) {
    var chip = e.target.closest('.chip');
    if (!chip) return;
    var items = $$('.chip', el.chips);
    radioKeys(e, items, items.indexOf(chip), function (i) { setCategory(items[i].dataset.cat, true); });
  });

  el.sort.addEventListener('change', function () { ui.sort = el.sort.value; renderGrid(); });

  var applySearch = debounce(function () {
    ui.query = el.search.value;
    renderGrid();
  }, 150);
  el.search.addEventListener('input', function () {
    el.searchClear.hidden = !el.search.value;
    applySearch();
  });
  el.search.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.search.value) { e.preventDefault(); clearSearch(); }
  });
  el.searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    ui.query = el.search.value;
    renderGrid();
    el.search.blur();
    el.catalog.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
  });
  function clearSearch() {
    el.search.value = '';
    el.searchClear.hidden = true;
    ui.query = '';
    renderGrid();
    el.search.focus();
  }
  el.searchClear.addEventListener('click', clearSearch);

  el.empty.addEventListener('click', function (e) {
    var b = e.target.closest('[data-empty]');
    if (!b) return;
    if (b.dataset.empty === 'clear') { clearSearch(); return; }
    if (b.dataset.empty === 'all') {
      setCategory('all', false);
      var active = $('.chip[aria-checked="true"]', el.chips);
      if (active) active.focus();
    }
  });

  el.cartBtn.addEventListener('click', function () {
    if (activeDialog && activeDialog.dialog === el.drawer) closeDialog();
    else openDrawer(el.cartBtn);
  });
  el.floatbar.addEventListener('click', function () { openDrawer(el.floatbar); });

  // Borde del header recién después de 8px de scroll
  var onScroll = function () { el.header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* =====================================================
     Inicio
     ===================================================== */
  function init() {
    // Nombre de la tienda y links
    $$('[data-store-name]').forEach(function (n) { n.textContent = CFG.STORE_NAME.toUpperCase(); });
    $('#footer-wa').href = waLink();
    $('#wa-fab').href = waLink(CFG.CONSULTA_MESSAGE || '');
    var ig = $('#footer-ig');
    ig.href = CFG.INSTAGRAM_URL || '#';
    ig.setAttribute('aria-label', 'Instagram de ' + CFG.STORE_NAME);
    $('#footer-copy').textContent = '© ' + new Date().getFullYear() + ' ' + CFG.STORE_NAME;
    $('.logo').setAttribute('aria-label', CFG.STORE_NAME + ', ir al inicio');

    loadState();
    prevUnits = totals().units;
    el.name.value = state.name;
    el.notes.value = state.notes;
    updateNotesCounter();

    renderChips();
    renderGrid();
    renderCartUI();
    onScroll();
  }

  init();
};
