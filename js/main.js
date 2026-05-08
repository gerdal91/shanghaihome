// ── main.js ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Inject company name everywhere
  document.querySelectorAll('[data-company]').forEach(el => {
    el.textContent = CONFIG.companyName;
  });
  document.querySelectorAll('[data-tagline]').forEach(el => {
    el.textContent = CONFIG.companyTagline;
  });
  document.querySelectorAll('[data-email]').forEach(el => {
    el.textContent = CONFIG.email;
    if (el.tagName === 'A') el.href = 'mailto:' + CONFIG.email;
  });
  document.querySelectorAll('[data-phone]').forEach(el => {
    el.textContent = CONFIG.phone;
    if (el.tagName === 'A') el.href = 'tel:' + CONFIG.phone.replace(/\s/g,'');
  });
  document.querySelectorAll('[data-address]').forEach(el => {
    el.textContent = `${CONFIG.address}, ${CONFIG.city}, ${CONFIG.country}`;
  });
  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = CONFIG.copyrightYear;
  });
  document.querySelectorAll('[data-founded]').forEach(el => {
    el.textContent = CONFIG.founded;
  });
  document.querySelectorAll('[data-warranty]').forEach(el => {
    el.textContent = CONFIG.warrantyYears;
  });
  document.querySelectorAll('[data-countries]').forEach(el => {
    el.textContent = CONFIG.exportCountries;
  });
  document.querySelectorAll('[data-employees]').forEach(el => {
    el.textContent = CONFIG.employees;
  });

  // Page title
  const titleEl = document.querySelector('title');
  if (titleEl && !titleEl.dataset.custom) {
    titleEl.textContent = CONFIG.siteTitle;
  }

  // Sticky header
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header && header.classList.toggle('scrolled', window.scrollY > 40);
    const bt = document.getElementById('backTop');
    bt && bt.classList.toggle('visible', window.scrollY > 300);
  }, { passive: true });

  // Back to top
  document.getElementById('backTop')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Mobile nav toggle
  document.getElementById('navToggle')?.addEventListener('click', () => {
    document.getElementById('navLinks')?.classList.toggle('open');
  });

  // Filter tabs
  document.querySelectorAll('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const group = tab.dataset.group || 'default';
      document.querySelectorAll(`.filter-tab[data-group="${group}"]`).forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.dataset.filter;
      document.querySelectorAll('[data-cat]').forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  // Contact form
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', e => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = '✓ Message Sent!';
    btn.disabled = true;
    btn.style.background = '#2D8A4E';
    setTimeout(() => {
      btn.textContent = 'Send Enquiry';
      btn.disabled = false;
      btn.style.background = '';
      contactForm.reset();
    }, 3500);
  });

  // Fade-up on scroll
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.observe').forEach(el => observer.observe(el));

  // ── Product detail page ──────────────────────────────
  const detailEl = document.getElementById('productDetail');
  if (detailEl) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const product = id ? getProductById(id) : null;
    if (product) renderProductDetail(product);
    else detailEl.innerHTML = '<p class="text-center" style="padding:80px 0;color:var(--text-muted)">Product not found.</p>';
  }

  // ── Category listing pages ───────────────────────────
  const gridEl = document.getElementById('productsGrid');
  if (gridEl) {
    const cat = gridEl.dataset.category;
    const items = cat ? getProductsByCategory(cat) : PRODUCTS;
    renderProductCards(items, gridEl);
  }
});

// ── Render helpers ───────────────────────────────────────
function categoryLabel(cat) {
  return { tubular_motor:'Tubular Motor', curtain_motor:'Curtain Motor', remote_controller:'Remote Controller' }[cat] || cat;
}
function subcategoryLabel(sub) {
  return { '35mm':'35mm Series','45mm':'45mm Series',curtain:'Curtain Motor',emitter:'Emitter',receiver:'Receiver',switch:'Switch',sensor:'Sensor' }[sub] || sub;
}
function motorIcon(cat) {
  return { tubular_motor:'⚙️', curtain_motor:'🏠', remote_controller:'📡' }[cat] || '📦';
}

function renderProductCards(products, container) {
  container.innerHTML = products.map(p => `
    <div class="product-card observe" data-cat="${p.filterType || p.category}">
      <div class="product-card-img" style="background:#f8f5ee;position:relative">
        ${p.img
          ? `<img src="${p.img}" alt="${p.code}" style="width:100%;height:100%;object-fit:contain;padding:16px"
               onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
          : ''}
        <span style="font-size:5rem;opacity:.22;position:absolute;inset:0;display:${p.img?'none':'flex'};align-items:center;justify-content:center">${motorIcon(p.category)}</span>
        <span class="product-cat-badge badge badge-gold">${subcategoryLabel(p.subcategory)}</span>
      </div>
      <div class="product-card-body">
        <div class="product-code">${p.code}</div>
        <h3>${p.name}</h3>
        <p>${p.subtitle || ''}</p>
      </div>
      <div class="product-card-footer">
        <a href="product.html?id=${p.id}" class="product-card-link">View Details <span>→</span></a>
      </div>
    </div>`).join('');
}

function renderProductDetail(p) {
  const detail = document.getElementById('productDetail');
  const breadcrumb = document.getElementById('breadcrumbProduct');
  if (breadcrumb) breadcrumb.textContent = p.code;

  const specsHTML = Object.entries(p.specs).map(([k,v]) => `
    <tr><th>${k}</th><td>${v}</td></tr>`).join('');

  const imgHTML = p.img
    ? `<img src="${p.img}" alt="${p.code}" style="max-width:100%;max-height:360px;object-fit:contain;border-radius:var(--r-lg);background:#f8f5ee;padding:24px" onerror="this.outerHTML='<div class=product-visual>${motorIcon(p.category)}</div>'">`
    : `<div class="product-visual">${motorIcon(p.category)}</div>`;

  detail.innerHTML = `
    <div class="product-detail-grid">
      <div style="text-align:center">${imgHTML}</div>
      <div>
        <div class="badge badge-gold" style="margin-bottom:12px">${categoryLabel(p.category)} · ${subcategoryLabel(p.subcategory)}</div>
        <div class="product-code" style="font-size:.85rem;margin-bottom:6px">${p.code}</div>
        <h1 style="font-size:clamp(1.5rem,3vw,2.2rem);margin-bottom:14px">${p.name}</h1>
        <p style="font-size:1rem;margin-bottom:24px">${p.subtitle || ''}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px">
          <a href="contact.html" class="btn btn-primary">Request a Quote →</a>
          <a href="javascript:history.back()" class="btn btn-outline">← Back</a>
        </div>
      </div>
    </div>
    <div style="margin-top:56px">
      <h2 style="margin-bottom:24px">Technical Specifications</h2>
      <table class="spec-table"><tbody>${specsHTML}</tbody></table>
    </div>`;

  document.title = `${p.code} – ${p.name} | ${CONFIG.companyName}`;
}
