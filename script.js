/* =============================================
   AXIS — JavaScript
   ============================================= */

// ── Nav scroll state ──────────────────────────
const navHeader = document.querySelector('.nav-header');
window.addEventListener('scroll', () => {
  navHeader.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ── Mobile nav toggle ─────────────────────────
const navToggle = document.querySelector('.nav-toggle');
const navMenu   = document.querySelector('.nav-menu');

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-expanded', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

// ── Product Viewer ────────────────────────────
const PRODUCTS = {
  S: {
    name:  'AXIS S',
    tag:   '機内持ち込み対応',
    spec:  '34L / 55×40×20cm / 2.1kg',
    price: '¥48,000',
    desc:  'クイックアクセスリッドがわずかに開くだけで、ノートPCやタブレットに即アクセス。航空機グレードポリカーボネートと静音360°ホイールで、空港でもストレスフリー。',
    colors: [
      { key: 'black', label: 'マットブラック',   bg: '#1a1a1a', src: 'Black.jpg' },
      { key: 'white', label: 'クラウドホワイト', bg: '#e0ddd8', src: 'white.jpg' },
      { key: 'gray',  label: 'スレートグレー',   bg: '#4a5568', src: 'gray.jpg'  },
    ],
  },
  M: {
    name:  'AXIS M',
    tag:   '3〜5泊対応 / BEST SELLER',
    spec:  '60L / 65×45×25cm / 2.8kg',
    price: '¥64,000',
    desc:  '持ち手グリップに埋め込まれたLED指紋認証スキャナーが、瞬時に解錠。ダークネイビーの滑らかなハードシェルが、高級ホテルのロビーでも映える出張仕様。',
    colors: [
      { key: 'black', label: 'マットブラック',   bg: '#1a1a1a', src: 'Black.jpg' },
      { key: 'white', label: 'クラウドホワイト', bg: '#e0ddd8', src: 'white.jpg' },
      { key: 'gray',  label: 'スレートグレー',   bg: '#4a5568', src: 'gray.jpg'  },
    ],
  },
  L: {
    name:  'AXIS L',
    tag:   '長期旅行向け',
    spec:  '90L / 75×52×30cm / 3.5kg',
    price: '¥78,000',
    desc:  '表面に施した撥水・防水コーティングが都市の雨粒を弾く。スペースグレーのアルミ合金コーナー補強と拡張ジッパー（+15L）で、長期旅行も万全。',
    colors: [
      { key: 'black', label: 'マットブラック',   bg: '#1a1a1a', src: 'Black.jpg' },
      { key: 'white', label: 'クラウドホワイト', bg: '#e0ddd8', src: 'white.jpg' },
      { key: 'gray',  label: 'スレートグレー',   bg: '#4a5568', src: 'gray.jpg'  },
    ],
  },
};

let currentSize  = 'S';
let currentColor = 'black';

const viewerImg       = document.getElementById('viewer-img');
const viewerSizeStamp = document.getElementById('viewer-size-stamp');
const viewerTag       = document.getElementById('viewer-tag');
const viewerName      = document.getElementById('viewer-name');
const viewerSpec      = document.getElementById('viewer-spec');
const viewerDesc      = document.getElementById('viewer-desc');
const viewerPrice     = document.getElementById('viewer-price');
const viewerColorName = document.getElementById('viewer-color-name');
const viewerSwatches  = document.getElementById('viewer-swatches');
const viewerThumbs    = document.getElementById('viewer-thumbs');
const viewerCartBtn   = document.getElementById('viewer-cart-btn');

function switchImage(src, alt) {
  viewerImg.classList.add('switching');
  setTimeout(() => {
    viewerImg.src  = src;
    viewerImg.alt  = alt;
    viewerImg.classList.remove('switching');
  }, 300);
}

function renderSwatches(product) {
  viewerSwatches.innerHTML = '';
  product.colors.forEach(c => {
    const btn = document.createElement('button');
    btn.className  = 'viewer-swatch' + (c.key === currentColor ? ' active' : '');
    btn.style.background = c.bg;
    btn.title      = c.label;
    btn.setAttribute('aria-label', c.label);
    btn.addEventListener('click', () => selectColor(c.key));
    viewerSwatches.appendChild(btn);
  });
}

function renderThumbs(product) {
  viewerThumbs.innerHTML = '';
  product.colors.forEach(c => {
    const div = document.createElement('div');
    div.className = 'viewer-thumb' + (c.key === currentColor ? ' active' : '');
    div.setAttribute('role', 'button');
    div.setAttribute('aria-label', c.label);
    div.title = c.label;
    const img = document.createElement('img');
    img.src     = c.src;
    img.alt     = c.label;
    img.loading = 'lazy';
    div.appendChild(img);
    div.addEventListener('click', () => selectColor(c.key));
    viewerThumbs.appendChild(div);
  });
}

function selectColor(colorKey) {
  const product = PRODUCTS[currentSize];
  const color   = product.colors.find(c => c.key === colorKey);
  if (!color) return;
  currentColor = colorKey;

  switchImage(color.src, `${product.name} ${color.label}`);
  viewerColorName.textContent = color.label;

  viewerSwatches.querySelectorAll('.viewer-swatch').forEach((el, i) => {
    el.classList.toggle('active', product.colors[i].key === colorKey);
  });
  viewerThumbs.querySelectorAll('.viewer-thumb').forEach((el, i) => {
    el.classList.toggle('active', product.colors[i].key === colorKey);
  });
}

function selectSize(sizeKey) {
  const product = PRODUCTS[sizeKey];
  if (!product) return;
  currentSize = sizeKey;

  // Default to first color of the new size
  currentColor = product.colors[0].key;
  const firstColor = product.colors[0];

  viewerTag.textContent       = product.tag;
  viewerName.textContent      = product.name;
  viewerSpec.textContent      = product.spec;
  viewerDesc.textContent      = product.desc;
  viewerPrice.textContent     = product.price;
  viewerColorName.textContent = firstColor.label;
  viewerSizeStamp.textContent = sizeKey;

  switchImage(firstColor.src, `${product.name} ${firstColor.label}`);
  renderSwatches(product);
  renderThumbs(product);
  syncSizeCompare(sizeKey);

  // Update tab states
  document.querySelectorAll('.viewer-tab').forEach(tab => {
    const isActive = tab.dataset.size === sizeKey;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', isActive);
  });

  // Reset cart button
  viewerCartBtn.textContent = 'カートに追加';
  viewerCartBtn.disabled    = false;
  viewerCartBtn.style.background = '';
}

// ── Size Compare section sync ─────────────────
function syncSizeCompare(sizeKey) {
  document.querySelectorAll('.size-compare-item').forEach(item => {
    item.classList.toggle('active', item.dataset.compareSize === sizeKey);
  });
}

// Clicking a compare card also switches the viewer tab
document.querySelectorAll('.size-compare-item').forEach(item => {
  item.addEventListener('click', () => selectSize(item.dataset.compareSize));
});

// Tab clicks
document.querySelectorAll('.viewer-tab').forEach(tab => {
  tab.addEventListener('click', () => selectSize(tab.dataset.size));
});

// Cart button
viewerCartBtn.addEventListener('click', () => {
  const product = PRODUCTS[currentSize];
  const color   = product.colors.find(c => c.key === currentColor);
  viewerCartBtn.textContent  = `${product.name} ${color.label} を追加しました ✓`;
  viewerCartBtn.disabled     = true;
  viewerCartBtn.style.background = '#2d2d2d';
  setTimeout(() => {
    viewerCartBtn.textContent  = 'カートに追加';
    viewerCartBtn.disabled     = false;
    viewerCartBtn.style.background = '';
  }, 2200);
});

// Init
selectSize('S');
