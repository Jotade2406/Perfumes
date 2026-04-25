/**
 * LA BÓVEDA CONCEPT STORE — app.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Architecture: Pure-function rendering pipeline + centralized state object.
 * State changes always trigger a single render() call — no direct DOM mutations
 * outside the render pipeline (except toast/modal which are overlays).
 *
 * Future-proof: swap `inventory` import for an async fetch() without changing
 * any rendering logic below.
 */

'use strict';

// ── State ──────────────────────────────────────────────────────────────────
const state = {
  currentMode:     'perfumeria',   // 'perfumeria' | 'moda'
  currentCategory: 'todos',        // 'todos' | 'hombre' | 'mujer' | 'unisex'
  searchFilter:    '',
  wishlist:        new Set(),
  selectedSize:    null,           // active size in modal
  openProductId:   null,           // product currently in modal
};

// ── Cache DOM references ───────────────────────────────────────────────────
const DOM = {
  body:             document.body,
  productsGrid:     document.getElementById('products-grid'),
  searchInput:      document.getElementById('search-input'),
  filterButtons:    document.querySelectorAll('.filter-pill'),
  modeBtns:         document.querySelectorAll('.mode-btn'),
  modeLabelHeader:  document.getElementById('mode-label-header'),
  logoMain:         document.getElementById('logo-main'),
  resultsCount:     document.getElementById('results-count'),
  resultsModeLabel: document.getElementById('results-mode-label'),
  wishlistCount:    document.getElementById('wishlist-count'),
  modalOverlay:     document.getElementById('modal-overlay'),
  modalContainer:   document.getElementById('modal-container'),
  toastContainer:   document.getElementById('toast-container'),
};

// ══════════════════════════════════════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Sanitize a string for use in DOM text nodes (XSS-safe).
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/**
 * Format Bolivianos price.
 * @param {number} price
 * @returns {string}
 */
function formatPrice(price) {
  return price.toLocaleString('es-BO', { minimumFractionDigits: 0 });
}

// ══════════════════════════════════════════════════════════════════════════════
// WISHLIST (localStorage)
// ══════════════════════════════════════════════════════════════════════════════

function loadWishlist() {
  try {
    const saved = localStorage.getItem('laboveda_wishlist');
    if (saved) {
      JSON.parse(saved).forEach(id => state.wishlist.add(id));
    }
  } catch (_) {}
}

function saveWishlist() {
  try {
    localStorage.setItem('laboveda_wishlist', JSON.stringify([...state.wishlist]));
  } catch (_) {}
}

function toggleWishlist(id) {
  if (state.wishlist.has(id)) {
    state.wishlist.delete(id);
    showToast('Eliminado de favoritos', '🤍');
  } else {
    state.wishlist.add(id);
    showToast('Añadido a favoritos', '❤️');
  }
  saveWishlist();
  updateWishlistBadge();
  // Update only the heart icon of this card (micro-update, no full re-render)
  const heartIcon = document.querySelector(`[data-product-id="${id}"] .heart-icon`);
  if (heartIcon) heartIcon.textContent = state.wishlist.has(id) ? '❤️' : '🤍';
}

function updateWishlistBadge() {
  const count = state.wishlist.size;
  DOM.wishlistCount.textContent = count;
  DOM.wishlistCount.classList.add('bump');
  setTimeout(() => DOM.wishlistCount.classList.remove('bump'), 400);
}

// ══════════════════════════════════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Show a non-blocking, temporary notification banner.
 * @param {string} msg   – message text
 * @param {string} icon  – emoji icon
 * @param {number} duration – ms before auto-dismiss (default 3500)
 */
function showToast(msg, icon = '✦', duration = 3500) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${escapeHTML(msg)}</span>`;
  DOM.toastContainer.appendChild(toast);

  const dismiss = () => {
    toast.classList.add('exit');
    setTimeout(() => toast.remove(), 350);
  };

  const timer = setTimeout(dismiss, duration);
  toast.addEventListener('click', () => { clearTimeout(timer); dismiss(); });
}

// ══════════════════════════════════════════════════════════════════════════════
// FILTERING LOGIC (pure function)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Filter inventory based on current state.
 * Pure function — no side effects.
 * @returns {Array} filtered items
 */
function getFilteredProducts() {
  const typeFilter = state.currentMode === 'perfumeria' ? 'perfume' : 'ropa';
  const search     = state.searchFilter.toLowerCase().trim();
  const cat        = state.currentCategory;

  return inventory.filter(item => {
    if (item.type !== typeFilter) return false;
    if (cat !== 'todos' && item.cat !== cat) return false;
    if (search) {
      const inName = item.name.toLowerCase().includes(search);
      const inNote = item.note.toLowerCase().includes(search);
      const inDesc = item.desc.toLowerCase().includes(search);
      if (!inName && !inNote && !inDesc) return false;
    }
    return true;
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// RENDER — CARD TEMPLATE (pure function → HTML string)
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Generate HTML markup for a single product card.
 * @param {Object} product
 * @returns {string} HTML string
 */
function renderCardHTML(product) {
  const isAgotado    = !product.stock;
  const inWishlist   = state.wishlist.has(product.id);
  const soldOutClass = isAgotado ? ' agotado' : '';
  const heartEmoji   = inWishlist ? '❤️' : '🤍';

  const catLabels = { hombre: 'Hombre', mujer: 'Mujer', unisex: 'Unisex' };
  const typeLabel = product.type === 'perfume' ? 'Fragancia' : 'Prenda';

  return `
    <article
      class="product-card${soldOutClass}"
      data-product-id="${product.id}"
      role="button"
      tabindex="${isAgotado ? '-1' : '0'}"
      aria-label="${escapeHTML(product.name)}${isAgotado ? ' — Agotado' : ''}"
    >
      <!-- SOLD OUT overlay -->
      <div class="sold-out-overlay" aria-hidden="true">
        <span class="sold-out-label">Sold Out</span>
      </div>

      <div class="card-image-wrap">
        <span class="card-type-badge">${typeLabel}</span>

        <!-- Wishlist heart — pointer-events re-enabled via CSS exception -->
        <button
          class="btn-wishlist"
          data-wishlist-id="${product.id}"
          aria-label="${inWishlist ? 'Quitar de favoritos' : 'Añadir a favoritos'}"
          style="pointer-events:all"
        >
          <span class="heart-icon">${heartEmoji}</span>
        </button>

        <img
          src="${escapeHTML(product.img)}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
          decoding="async"
          onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80'"
        >
      </div>

      <div class="card-body">
        <p class="card-cat">${catLabels[product.cat] || product.cat}</p>
        <h3 class="card-name">${escapeHTML(product.name)}</h3>
        <p class="card-note">${escapeHTML(product.note)}</p>
        <div class="card-footer">
          <span class="card-price">${formatPrice(product.price)}</span>
          <span class="card-cta">Ver más <span>→</span></span>
        </div>
      </div>
    </article>
  `;
}

// ══════════════════════════════════════════════════════════════════════════════
// RENDER — GRID (orchestrates full DOM update)
// ══════════════════════════════════════════════════════════════════════════════

/** Intersection Observer for scroll-reveal animations */
let scrollObserver = null;

function initScrollObserver() {
  if (scrollObserver) scrollObserver.disconnect();

  scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, {
    root:       null,
    rootMargin: '0px 0px -40px 0px',
    threshold:  0.08,
  });

  document.querySelectorAll('.product-card:not(.visible)').forEach(card => {
    scrollObserver.observe(card);
  });
}

/**
 * Main render function. Derives view from state, then updates the DOM.
 */
function render() {
  const filtered = getFilteredProducts();

  // Update results meta
  const modeLabel = state.currentMode === 'perfumeria' ? 'La Bóveda' : 'El Armario';
  DOM.resultsModeLabel.textContent = modeLabel;
  DOM.resultsCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'resultado' : 'resultados'}`;

  if (filtered.length === 0) {
    DOM.productsGrid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">✦</span>
        <p>No se encontraron productos para tu búsqueda.</p>
      </div>
    `;
    return;
  }

  // Build HTML, inject staggered animation delays
  const html = filtered
    .map((product, i) => {
      const cardHTML = renderCardHTML(product);
      // Wrap to inject delay via style attribute after insertion
      return { html: cardHTML, id: product.id, delay: i * 60 };
    });

  DOM.productsGrid.innerHTML = html.map(c => c.html).join('');

  // Apply staggered delay for visible items
  DOM.productsGrid.querySelectorAll('.product-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 55}ms`;
  });

  // Init scroll observer for fade-up
  initScrollObserver();

  // Attach card click listeners (delegated)
  attachCardListeners();
}

// ══════════════════════════════════════════════════════════════════════════════
// EVENT DELEGATION — CARDS
// ══════════════════════════════════════════════════════════════════════════════

function attachCardListeners() {
  DOM.productsGrid.addEventListener('click', handleGridClick, { once: true });
  DOM.productsGrid.addEventListener('keydown', handleGridKeydown, { once: true });
}

function handleGridClick(e) {
  // Re-attach delegation listener
  DOM.productsGrid.addEventListener('click', handleGridClick, { once: true });

  const wishlistBtn = e.target.closest('.btn-wishlist');
  if (wishlistBtn) {
    e.stopPropagation();
    const id = Number(wishlistBtn.dataset.wishlistId);
    toggleWishlist(id);
    return;
  }

  const card = e.target.closest('.product-card');
  if (!card) return;

  // Double validation: never open modal for agotado
  if (card.classList.contains('agotado')) return;

  const productId = Number(card.dataset.productId);
  if (!productId) return;

  openModal(productId);
}

function handleGridKeydown(e) {
  DOM.productsGrid.addEventListener('keydown', handleGridKeydown, { once: true });
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.product-card');
  if (!card || card.classList.contains('agotado')) return;
  e.preventDefault();
  openModal(Number(card.dataset.productId));
}

// ══════════════════════════════════════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Build the inner HTML for the modal given a product.
 * Pure function.
 * @param {Object} product
 * @returns {string} HTML string
 */
function buildModalHTML(product) {
  const catLabels = { hombre: 'Hombre', mujer: 'Mujer', unisex: 'Unisex' };
  const typeLabel = product.type === 'perfume' ? 'Fragancia' : 'Prenda';

  // Fragrance section (perfume only)
  const fragranceSection = product.type === 'perfume' ? `
    <div class="fragrance-box">
      <span class="fragrance-box-label">✦ Inspiración Aromática</span>
      <span class="fragrance-box-value">${escapeHTML(product.note)}</span>
    </div>
  ` : '';

  // Size selector (ropa only)
  const sizeSection = product.type === 'ropa' ? `
    <div class="size-selector">
      <span class="size-label">Selecciona tu talla</span>
      <div class="size-grid" id="size-grid">
        ${['XS','S','M','L','XL'].map(s => `
          <button class="size-btn" data-size="${s}">${s}</button>
        `).join('')}
      </div>
    </div>
  ` : `
    <div class="fragrance-box" style="font-size:0.82rem">
      <span class="fragrance-box-label">✦ Material</span>
      <span class="fragrance-box-value">${escapeHTML(product.note)}</span>
    </div>
  `;

  return `
    <!-- Close button -->
    <button class="modal-close" id="modal-close-btn" aria-label="Cerrar">✕</button>

    <!-- Image Panel -->
    <div class="modal-image-panel">
      <img
        src="${escapeHTML(product.img)}"
        alt="${escapeHTML(product.name)}"
        loading="eager"
        onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80'"
      >
    </div>

    <!-- Info Panel -->
    <div class="modal-info-panel">
      <div class="modal-eyebrow">
        <span class="modal-cat-badge">${catLabels[product.cat] || product.cat}</span>
        <span class="modal-type-badge">— ${typeLabel}</span>
      </div>

      <h2 class="modal-title">${escapeHTML(product.name)}</h2>
      <p class="modal-price">${formatPrice(product.price)}</p>

      <p class="modal-desc">${escapeHTML(product.desc)}</p>

      ${product.type === 'perfume' ? fragranceSection : sizeSection}
      ${product.type === 'ropa'    ? '' : ''}

      <button class="btn-whatsapp" id="btn-whatsapp">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        Consultar por WhatsApp
      </button>
    </div>
  `;
}

/**
 * Open product detail modal.
 * Double-validates stock before proceeding.
 * @param {number} productId
 */
function openModal(productId) {
  const product = inventory.find(p => p.id === productId);
  if (!product) return;

  // ── DOUBLE VALIDATION: never open for out-of-stock ──────────────────────
  if (!product.stock) {
    showToast('Este producto está agotado.', '🚫');
    return;
  }

  state.openProductId = productId;
  state.selectedSize  = null;

  DOM.modalContainer.innerHTML = buildModalHTML(product);
  DOM.modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Bind modal events
  document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  document.getElementById('btn-whatsapp').addEventListener('click', () => handleWhatsApp(product));

  if (product.type === 'ropa') {
    const sizeGrid = document.getElementById('size-grid');
    sizeGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.size-btn');
      if (!btn) return;
      sizeGrid.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedSize = btn.dataset.size;
    });
  }
}

function closeModal() {
  DOM.modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  state.openProductId = null;
  state.selectedSize  = null;
  // Clean up after transition
  setTimeout(() => {
    DOM.modalContainer.innerHTML = '';
  }, 450);
}

// ══════════════════════════════════════════════════════════════════════════════
// WHATSAPP CHECKOUT ENGINE
// ══════════════════════════════════════════════════════════════════════════════

const WA_NUMBER = '59167972211';

/**
 * Build and navigate to a WhatsApp deep link.
 * VALIDATION: ropa requires a selected size.
 * @param {Object} product
 */
function handleWhatsApp(product) {
  // ── CRITICAL VALIDATION: ropa must have size ─────────────────────────────
  if (product.type === 'ropa' && !state.selectedSize) {
    showToast('Por favor, selecciona una talla antes de continuar.', '📏', 4000);
    // Visually shake the size grid
    const sizeGrid = document.getElementById('size-grid');
    if (sizeGrid) {
      sizeGrid.style.animation = 'none';
      sizeGrid.offsetHeight; // reflow
      sizeGrid.style.animation = 'shakeX 500ms ease';
      sizeGrid.addEventListener('animationend', () => { sizeGrid.style.animation = ''; }, { once: true });
    }
    return; // ← STOP EXECUTION
  }

  const mode     = state.currentMode === 'perfumeria' ? 'La Bóveda Perfumería' : 'El Armario Moda';
  const sizeInfo = product.type === 'ropa' ? ` | Talla: *${state.selectedSize}*` : '';

  const message = [
    `¡Hola! Me interesa hacer una consulta desde *${mode}*:`,
    ``,
    `🛍️ *Producto:* ${product.name}`,
    `💰 *Precio:* Bs. ${formatPrice(product.price)}${sizeInfo}`,
    `✨ *Referencia:* ${product.note}`,
    ``,
    `¿Está disponible?`,
  ].join('\n');

  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ══════════════════════════════════════════════════════════════════════════════
// MODE SWITCH
// ══════════════════════════════════════════════════════════════════════════════

function setMode(mode) {
  state.currentMode     = mode;
  state.currentCategory = 'todos';
  state.searchFilter    = '';

  // Update root attribute (triggers CSS variable swap)
  DOM.body.dataset.mode = mode === 'moda' ? 'moda' : '';

  // Update mode buttons
  DOM.modeBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  // Update labels
  const isPerfumeria = mode === 'perfumeria';
  DOM.logoMain.textContent       = isPerfumeria ? 'La Bóveda' : 'El Armario';
  DOM.modeLabelHeader.textContent = isPerfumeria ? 'Concept Store' : 'Editorial Fashion';

  // Reset search UI
  DOM.searchInput.value = '';
  DOM.searchInput.placeholder = isPerfumeria
    ? 'Buscar fragancia, nota olfativa…'
    : 'Buscar prenda, material…';

  // Reset filter pills to "Todos"
  DOM.filterButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cat === 'todos');
  });

  render();
}

// ══════════════════════════════════════════════════════════════════════════════
// EVENT LISTENERS — SETUP
// ══════════════════════════════════════════════════════════════════════════════

function setupEventListeners() {
  // Mode toggle buttons
  DOM.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  // Filter pills
  DOM.filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.currentCategory = btn.dataset.cat;
      DOM.filterButtons.forEach(b => b.classList.toggle('active', b === btn));
      render();
    });
  });

  // Search input (debounced)
  let searchTimeout;
  DOM.searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      state.searchFilter = e.target.value;
      render();
    }, 200);
  });

  // Modal overlay background click
  DOM.modalOverlay.addEventListener('click', (e) => {
    if (e.target === DOM.modalOverlay) closeModal();
  });

  // Keyboard: Escape closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && DOM.modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// INJECT shake keyframes (for size validation UX)
// ══════════════════════════════════════════════════════════════════════════════

function injectKeyframes() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shakeX {
      0%,100% { transform: translateX(0); }
      15%      { transform: translateX(-8px); }
      30%      { transform: translateX(8px); }
      45%      { transform: translateX(-6px); }
      60%      { transform: translateX(6px); }
      75%      { transform: translateX(-3px); }
      90%      { transform: translateX(3px); }
    }
  `;
  document.head.appendChild(style);
}

// ══════════════════════════════════════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════════════════════════════════════

function init() {
  injectKeyframes();
  loadWishlist();
  updateWishlistBadge();
  setupEventListeners();
  setMode('perfumeria'); // initial mode triggers first render()
}

// Boot on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}