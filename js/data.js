/*
 * Carga de productos.
 * - Si js/config.js tiene SUPABASE_URL y SUPABASE_ANON_KEY, los productos y
 *   categorías se leen de la base de datos (lo que se carga desde /admin).
 * - Si no, se usan los productos de ejemplo de js/products.js.
 */
(function () {
  'use strict';
  var CFG = window.JOBE_CONFIG || {};
  var url = (CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  var key = CFG.SUPABASE_ANON_KEY || '';

  function start() { window.JOBE_START(); }

  if (!url || !key) { start(); return; }

  // Las claves nuevas (sb_publishable_...) van solo en el header apikey.
  var headers = { apikey: key };
  function get(path) {
    return fetch(url + '/rest/v1/' + path, { headers: headers, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  Promise.all([
    get('categories?select=id,name&order=position.asc,name.asc'),
    get('products?select=id,name,category,price,description,variants,images,featured,stock&active=eq.true&order=created_at.desc')
  ]).then(function (res) {
    var cats = res[0], prods = res[1];
    // Solo mostramos categorías que tienen productos visibles.
    var used = {};
    prods.forEach(function (p) { used[p.category] = true; });
    window.JOBE_DATA = {
      categories: cats.filter(function (c) { return used[c.id]; }),
      products: prods.map(function (p) {
        return {
          id: p.id, name: p.name, category: p.category, price: p.price,
          description: p.description || '', variants: [], // el panel no maneja opciones
          images: p.images || [], featured: !!p.featured, stock: p.stock !== false
        };
      })
    };
    start();
  }).catch(function (err) {
    console.error('No se pudieron cargar los productos:', err);
    var grid = document.getElementById('grid');
    if (grid) grid.innerHTML = '<p class="grid-error">No pudimos cargar los productos. Revisá tu conexión.<br>' +
      '<button type="button" class="grid-retry">Reintentar</button></p>';
    var retry = grid && grid.querySelector('.grid-retry');
    if (retry) retry.addEventListener('click', function () { location.reload(); });
  });
})();
