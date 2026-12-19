(function () {
  'use strict';

  function getLang() {
    const wrapper = document.querySelector('.master-wrapper-page');
    return wrapper && wrapper.getAttribute('data-cv-lang') === 'ar' ? 'ar' : 'en';
  }

  function getCsrfToken() {
    const input = document.querySelector('input[name="__RequestVerificationToken"]');
    return input ? input.value : '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    let el = document.getElementById('cv-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cv-toast';
      el.style.cssText = 'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);background:#0F172A;color:#F8FAFC;border:1px solid #22D3EE;padding:11px 20px;border-radius:12px;font-size:13.5px;font-weight:600;z-index:1100;box-shadow:0 14px 36px rgba(2,6,23,0.8);transition:opacity .25s ease;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.style.opacity = '0'; }, 2600);
  }

  // 1. Mobile Navigation Toggle, Categories Dropdown, Command Palette (Ctrl+K), Scroll Reveal & Add-to-Cart Micro-UX
  const mobileBtn = document.getElementById('cv-mobile-toggle');
  const headerEl = document.getElementById('cv-header');
  if (mobileBtn && headerEl) {
    mobileBtn.addEventListener('click', () => {
      headerEl.classList.toggle('is-menu-open');
    });
  }

  // Command Palette (Ctrl+K / Cmd+K) with Live Real-Time 60-Script Search
  const cmdOpen = document.getElementById('cv-cmd-open');
  const cmdBackdrop = document.getElementById('cv-cmd-backdrop');
  const cmdInput = document.getElementById('cv-cmd-input');
  const cmdLive = document.getElementById('cv-cmd-live-results');
  if (cmdBackdrop && cmdInput) {
    let searchTimer = null;
    const renderLiveSearch = async (q) => {
      if (!cmdLive) return;
      const ar = getLang() === 'ar';
      try {
        const res = await fetch('/codevault/quick-search?q=' + encodeURIComponent(q || ''));
        if (!res.ok) return;
        const data = await res.json();
        if (!data.items || data.items.length === 0) {
          cmdLive.innerHTML = `<div class="cv-cmd-group-label">${ar ? 'لا توجد نتائج مباشرة — اضغط Enter للبحث الشامل' : 'No instant match — press Enter for full search'}</div>`;
          return;
        }
        const label = q
          ? (ar ? `النتائج الفورية (${data.count})` : `Instant Matches (${data.count})`)
          : (ar ? 'سكربتات مقترحة' : 'Popular Scripts');
        cmdLive.innerHTML = `<div class="cv-cmd-group-label">${label}</div>` + data.items.slice(0, 5).map((item) => `
          <a class="cv-cmd-script-row" href="${escapeHtml(item.url)}">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
            <div class="cv-cmd-script-meta">
              <strong>${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(item.sku)}</small>
            </div>
            <span class="cv-cmd-script-price">${escapeHtml(item.price)}</span>
          </a>`).join('');
      } catch {}
    };

    const setCmdOpen = (open) => {
      cmdBackdrop.classList.toggle('is-open', open);
      if (open) {
        setTimeout(() => cmdInput.focus(), 30);
        if (cmdLive && !cmdLive.innerHTML.trim()) renderLiveSearch('');
      }
    };
    if (cmdOpen) cmdOpen.addEventListener('click', () => setCmdOpen(true));
    cmdBackdrop.addEventListener('click', (e) => {
      if (e.target === cmdBackdrop) setCmdOpen(false);
    });
    cmdInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => renderLiveSearch(cmdInput.value.trim()), 160);
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen(!cmdBackdrop.classList.contains('is-open'));
      } else if (e.key === 'Escape' && cmdBackdrop.classList.contains('is-open')) {
        setCmdOpen(false);
      }
    });
  }

  // Top Reading Progress Hairline
  const progressBar = document.getElementById('cv-scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      progressBar.style.width = pct + '%';
    }, { passive: true });
  }

  // Cursor-Tracking Spotlight Glow on Cards
  document.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.cv-script-card, .cv-cat-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
    card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
  }, { passive: true });

  // Quick Preview Glass Modal for Any Script Card
  const qvBackdrop = document.getElementById('cv-qv-backdrop');
  const qvBody = document.getElementById('cv-qv-body');
  const qvClose = document.getElementById('cv-qv-close');
  if (qvBackdrop && qvBody) {
    const closeQv = () => qvBackdrop.classList.remove('is-open');
    if (qvClose) qvClose.addEventListener('click', closeQv);
    qvBackdrop.addEventListener('click', (e) => { if (e.target === qvBackdrop) closeQv(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && qvBackdrop.classList.contains('is-open')) closeQv(); });

    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-quickview-id]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const id = btn.getAttribute('data-quickview-id');
      const ar = getLang() === 'ar';
      qvBody.innerHTML = `<div style="grid-column:1/-1;padding:48px;text-align:center;color:var(--cv-muted);">${ar ? 'جارٍ تحميل المعاينة السريعة...' : 'Loading script preview...'}</div>`;
      qvBackdrop.classList.add('is-open');
      try {
        const res = await fetch('/codevault/script-preview/' + encodeURIComponent(id));
        if (!res.ok) throw new Error('Preview unavailable');
        const p = await res.json();
        const cartUrl = `/addproducttocart/catalog/${p.id}/1/1`;
        const featsHtml = (p.features || []).slice(0, 5).map((f) => `<li>✓ ${escapeHtml(f)}</li>`).join('');
        qvBody.innerHTML = `
          <div class="cv-qv-media">
            <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
          </div>
          <div>
            <span class="cv-tech-chip" style="margin-bottom:10px;">${escapeHtml(p.sku)}</span>
            <h2 style="font-size:21px;margin:0 0 8px;">${escapeHtml(p.name)}</h2>
            <p style="font-size:13.5px;color:var(--cv-muted);margin:0 0 14px;line-height:1.6;">${escapeHtml(p.shortDescription)}</p>
            <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:12px;">
              <strong style="font-size:28px;font-family:var(--cv-font-display);color:#FAFAFA;direction:ltr;">${escapeHtml(p.price)}</strong>
              ${p.oldPrice ? `<span style="text-decoration:line-through;color:var(--cv-dim);direction:ltr;">${escapeHtml(p.oldPrice)}</span>` : ''}
            </div>
            <ul class="cv-qv-features">${featsHtml}</ul>
            <div class="cv-qv-actions" style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="cv-btn cv-btn-primary cv-btn-cart" style="flex:1;height:42px!important;"
                      onclick="AjaxCart.addproducttocart_catalog('${cartUrl}');return false;">
                ${ar ? 'أضف للسلة الآن' : 'Add to Cart'}
              </button>
              <a href="${escapeHtml(p.url)}" class="cv-btn cv-btn-ghost">${ar ? 'الصفحة الكاملة ←' : 'Full Details →'}</a>
            </div>
          </div>`;
      } catch {
        qvBody.innerHTML = `<div style="grid-column:1/-1;padding:36px;text-align:center;color:var(--cv-rose);">${ar ? 'تعذر تحميل المعاينة.' : 'Unable to load preview.'}</div>`;
      }
    });
  }

  // Build-vs-Buy ROI Savings Calculator on Landing Page
  const roiCalc = document.getElementById('cv-roi-calc');
  if (roiCalc) {
    const ar = getLang() === 'ar';
    const typeBtns = roiCalc.querySelectorAll('.cv-roi-type');
    const rateInput = document.getElementById('cv-roi-rate');
    const rateLabel = document.getElementById('cv-roi-rate-label');
    const customEl = document.getElementById('cv-roi-custom');
    const cvEl = document.getElementById('cv-roi-cv');
    const savEl = document.getElementById('cv-roi-savings');
    const weeksEl = document.getElementById('cv-roi-weeks');
    const ctaEl = document.getElementById('cv-roi-cta');

    let hours = 340, scriptPrice = 189, targetUrl = '/ecommerce-scripts';
    const fmt = (n) => '$' + Number(n).toLocaleString('en-US');
    const updateRoi = () => {
      const rate = Number(rateInput ? rateInput.value : 60);
      const customCost = hours * rate;
      const net = Math.max(0, customCost - scriptPrice);
      const weeks = (hours / 40).toFixed(1);
      if (rateLabel) rateLabel.textContent = `$${rate} / hr`;
      if (customEl) customEl.textContent = fmt(customCost);
      if (cvEl) cvEl.textContent = fmt(scriptPrice);
      if (savEl) savEl.textContent = fmt(net);
      if (weeksEl) weeksEl.textContent = ar
        ? `توفير ~${hours} ساعة تطوير (${weeks} أسابيع عمل)`
        : `Saves ~${hours} engineering hours (${weeks} dev weeks)`;
      if (ctaEl) ctaEl.href = targetUrl;
    };

    typeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        typeBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        hours = Number(btn.getAttribute('data-hours') || 340);
        scriptPrice = Number(btn.getAttribute('data-price') || 189);
        targetUrl = btn.getAttribute('data-url') || '/scripts';
        updateRoi();
      });
    });
    if (rateInput) rateInput.addEventListener('input', updateRoi);
    updateRoi();
  }

  // Scroll-reveal micro-animations
  const revealEls = document.querySelectorAll('.cv-reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Instant visual "Added ✓" feedback on Add-to-Cart buttons + "Saved ♥" on Wishlist buttons
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.cv-btn-cart');
    if (btn) {
      const ar = getLang() === 'ar';
      const orig = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = ar ? 'تمت الإضافة ✓' : 'Added ✓';
      // If inside Quick Preview modal, show an inline "View Cart →" shortcut
      const qvActions = btn.closest('.cv-qv-actions');
      if (qvActions && !qvActions.querySelector('.cv-qv-cart-link')) {
        const link = document.createElement('a');
        link.href = '/cart';
        link.className = 'cv-btn cv-btn-cyan cv-qv-cart-link';
        link.textContent = ar ? 'عرض السلة ←' : 'View Cart →';
        qvActions.appendChild(link);
      }
      setTimeout(() => {
        btn.classList.remove('is-added');
        btn.textContent = orig;
      }, 1800);
      return;
    }

    const wishBtn = e.target.closest('.cv-btn-icon, [id^="add-to-wishlist-button-"]');
    if (wishBtn) {
      const ar = getLang() === 'ar';
      wishBtn.classList.add('is-wishlisted');
      showToast(ar ? 'تم الحفظ في قائمة المفضلة ♥' : 'Saved to your Wishlist ♥');
    }
  });

  const catDropdown = document.getElementById('cv-cat-dropdown');
  if (catDropdown) {
    const trigger = catDropdown.querySelector('.cv-dropdown-trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const open = catDropdown.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', (e) => {
        if (!catDropdown.contains(e.target)) {
          catDropdown.classList.remove('is-open');
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  // 2. Hero Interactive 4-Tab Showcase Switcher
  const showcaseTabs = document.querySelectorAll('.cv-showcase-tab');
  const showcaseImg = document.getElementById('cv-showcase-img');
  const showcaseTitle = document.getElementById('cv-showcase-title');
  const showcaseMeta = document.getElementById('cv-showcase-meta');
  const showcaseLink = document.getElementById('cv-showcase-link');
  if (showcaseTabs.length > 0 && showcaseImg) {
    showcaseTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        showcaseTabs.forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        showcaseImg.style.opacity = '0.35';
        setTimeout(() => {
          showcaseImg.src = tab.getAttribute('data-img') || showcaseImg.src;
          showcaseImg.alt = tab.getAttribute('data-title') || '';
          if (showcaseTitle) showcaseTitle.textContent = tab.getAttribute('data-title') || '';
          if (showcaseMeta) showcaseMeta.textContent = tab.getAttribute('data-meta') || '';
          if (showcaseLink) showcaseLink.href = tab.getAttribute('data-url') || '/scripts';
          showcaseImg.style.opacity = '1';
        }, 120);
      });
    });
  }

  // 3. Click-to-Copy Voucher Tickets with inline feedback
  document.querySelectorAll('[data-copy-code]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-copy-code');
      const ar = getLang() === 'ar';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).catch(() => {});
      }
      const codeBox = btn.querySelector('.cv-voucher-code-box');
      if (codeBox) {
        const orig = codeBox.textContent;
        codeBox.textContent = ar ? 'تم النسخ ✓' : 'Copied ✓';
        setTimeout(() => { codeBox.textContent = orig; }, 1800);
      }
      showToast(ar ? `تم نسخ كود الخصم ${code} — طبّقه في صفحة السلة` : `Copied voucher ${code} — apply it in your Shopping Cart!`);
    });
  });

  // 4. All Scripts Page Live Filtering (/scripts) + Empty State
  const filterInput = document.getElementById('cv-catalog-filter');
  const filterPills = document.querySelectorAll('.cv-filter-pill');
  const catalogItems = document.querySelectorAll('.cv-filterable-item');
  const countBadge = document.getElementById('cv-catalog-count');
  const emptyState = document.getElementById('cv-catalog-empty');
  const resetBtn = document.getElementById('cv-catalog-reset');
  if (catalogItems.length > 0) {
    let activePrefix = '';
    const applyCatalogFilter = () => {
      const q = (filterInput ? filterInput.value : '').trim().toLowerCase();
      let shown = 0;
      catalogItems.forEach((item) => {
        const sku = item.getAttribute('data-sku') || '';
        const txt = item.getAttribute('data-search') || '';
        const matchCat = !activePrefix || sku.startsWith(activePrefix);
        const matchTxt = !q || txt.includes(q);
        const visible = matchCat && matchTxt;
        item.style.display = visible ? 'flex' : 'none';
        if (visible) shown++;
      });
      if (countBadge) countBadge.textContent = String(shown);
      if (emptyState) emptyState.style.display = shown === 0 ? 'block' : 'none';
    };

    if (filterInput) filterInput.addEventListener('input', applyCatalogFilter);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (filterInput) filterInput.value = '';
        activePrefix = '';
        filterPills.forEach((p, idx) => {
          p.classList.toggle('cv-btn-primary', idx === 0);
          p.classList.toggle('cv-btn-ghost', idx !== 0);
        });
        applyCatalogFilter();
      });
    }
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        activePrefix = pill.getAttribute('data-sku-prefix') || '';
        filterPills.forEach((p) => {
          p.classList.remove('cv-btn-primary');
          p.classList.add('cv-btn-ghost');
        });
        pill.classList.remove('cv-btn-ghost');
        pill.classList.add('cv-btn-primary');
        applyCatalogFilter();
      });
    });
  }

  function formatMoney(v) {
    if (v === null || v === undefined || v === '') return '$0.00';
    if (typeof v === 'number') return '$' + v.toFixed(2);
    const num = Number(v);
    if (!Number.isNaN(num) && /^-?\d+(\.\d+)?$/.test(String(v).trim())) {
      return '$' + num.toFixed(2);
    }
    return escapeHtml(String(v));
  }

  async function addScriptIdsToCart(productIds) {
    const token = getCsrfToken();
    let lastPayload = null;
    for (const id of productIds) {
      const body = new URLSearchParams();
      if (token) body.set('__RequestVerificationToken', token);
      const res = await fetch(`/addproducttocart/catalog/${id}/1/1`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: body.toString()
      });
      if (!res.ok) throw new Error('Unable to add script to cart.');
      lastPayload = await res.json();
      if (lastPayload && lastPayload.success === false && lastPayload.message) {
        throw new Error(String(lastPayload.message).replace(/<[^>]+>/g, ''));
      }
    }
    if (lastPayload && lastPayload.updatetopcartsectionhtml) {
      const sel = (window.AjaxCart && AjaxCart.topcartselector) ? AjaxCart.topcartselector : '.cart-qty';
      document.querySelectorAll(sel).forEach((el) => {
        el.innerHTML = lastPayload.updatetopcartsectionhtml;
      });
    }
    return lastPayload;
  }

  // Shared helper to query CodeVault AI endpoint
  async function queryAiArchitect(payload) {
    const form = new URLSearchParams();
    form.set('query', payload.query || '');
    if (payload.budget) form.set('budget', String(payload.budget));
    if (payload.category) form.set('category', payload.category);
    if (payload.stack) form.set('stack', payload.stack);
    if (payload.mode) form.set('mode', payload.mode);
    if (payload.history) form.set('history', payload.history);
    form.set('language', getLang());
    form.set('__RequestVerificationToken', getCsrfToken());

    const res = await fetch('/codevault/ai-recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
      body: form.toString()
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Unable to process request right now.');
    return data;
  }

  // 5. Full-Page AI Script Architect (/ai-architect)
  const aiPage = document.getElementById('cv-ai-page');
  if (aiPage) {
    const ar = getLang() === 'ar';
    const formEl = document.getElementById('cv-architect-form');
    const queryEl = document.getElementById('cv-ai-query');
    const catEl = document.getElementById('cv-ai-category');
    const budgetEl = document.getElementById('cv-ai-budget');
    const stackEl = document.getElementById('cv-ai-stack');
    const modeInputEl = document.getElementById('cv-ai-mode');
    const modeBtns = document.querySelectorAll('.cv-ai-mode-btn');
    const loadingEl = document.getElementById('cv-ai-loading');
    const resultsEl = document.getElementById('cv-ai-results');
    const summaryEl = document.getElementById('cv-ai-summary');
    const roadmapEl = document.getElementById('cv-ai-roadmap');
    const bundleBoxEl = document.getElementById('cv-ai-bundle-box');
    const cardsEl = document.getElementById('cv-ai-cards');
    const compareBtn = document.getElementById('cv-ai-compare-btn');
    const compareBox = document.getElementById('cv-ai-compare-box');
    const compareContent = document.getElementById('cv-ai-compare-content');

    let latestProducts = [];
    let selectedCompareOrder = [];

    function setActiveMode(nextMode) {
      const normalized = nextMode === 'bundle' ? 'bundle' : 'single';
      if (modeInputEl) modeInputEl.value = normalized;
      modeBtns.forEach((b) => {
        const isTarget = b.getAttribute('data-ai-mode') === normalized;
        b.classList.toggle('is-active', isTarget);
        b.setAttribute('aria-pressed', String(isTarget));
      });
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setActiveMode(btn.getAttribute('data-ai-mode'));
        if ((queryEl.value || '').trim().length >= 2 && resultsEl.style.display === 'block') {
          runArchitect();
        }
      });
    });

    function syncCompareButtonState() {
      if (!compareBtn) return;
      const canCompare = latestProducts.length >= 2;
      compareBtn.style.display = canCompare ? 'inline-flex' : 'none';
      if (!canCompare) return;
      const picked = selectedCompareOrder.length >= 2
        ? selectedCompareOrder.slice(-2)
        : [latestProducts[0].id, latestProducts[1].id];
      compareBtn.disabled = picked.length < 2;
      compareBtn.textContent = ar
        ? `⚖ قارن السكربتين المختارين (${picked.length}/2)`
        : `⚖ Compare Selected 2 Scripts`;
    }

    function renderBundleBox(bundle, products) {
      if (!bundleBoxEl) return;
      if (!bundle || !bundle.count || bundle.count < 2 || products.length < 2) {
        bundleBoxEl.style.display = 'none';
        bundleBoxEl.innerHTML = '';
        return;
      }

      const bundleIds = products.slice(0, bundle.count).map((p) => p.id);
      const voucherHtml = bundle.bestVoucher
        ? `<span class="cv-ai-bundle-voucher">${escapeHtml(bundle.bestVoucher)} (−${formatMoney(bundle.savings)})</span>`
        : '';

      bundleBoxEl.innerHTML = `
        <div class="cv-ai-bundle-copy">
          <span class="cv-ai-bundle-eyebrow">✦ ${ar ? 'حزمة الستاك المتكاملة' : 'COMPLETE STACK BUNDLE'}</span>
          <h3>${ar ? `ستاك جاهز من ${bundle.count} سكربتات متكاملة` : `${bundle.count}-Script Cohesive Launch Stack`}</h3>
          <p>${ar
            ? `إجمالي السعر قبل الخصم ${formatMoney(bundle.subtotal)} — أفضل كوبون لك: ${voucherHtml || escapeHtml(bundle.bestVoucher || '')}`
            : `Combined total ${formatMoney(bundle.subtotal)} before savings — optimal voucher: ${voucherHtml || 'Included'}`}</p>
        </div>
        <div class="cv-ai-bundle-metrics">
          <div class="cv-ai-bundle-price">
            <small>${ar ? 'الإجمالي المتوقع بعد الخصم' : 'Estimated After Voucher'}</small>
            <strong>${formatMoney(bundle.finalTotal)}</strong>
          </div>
          <button type="button" class="cv-btn cv-btn-primary" id="cv-ai-add-bundle-btn">
            ${ar ? `أضف كل السكربتات (${bundle.count}) للسلة` : `Add All ${bundle.count} Bundle Scripts to Cart`}
          </button>
        </div>`;
      bundleBoxEl.style.display = 'flex';

      const addAllBtn = document.getElementById('cv-ai-add-bundle-btn');
      if (addAllBtn) {
        addAllBtn.addEventListener('click', async () => {
          addAllBtn.disabled = true;
          const prevText = addAllBtn.textContent;
          addAllBtn.textContent = ar ? 'جارٍ الإضافة للسلة...' : 'Adding stack to cart...';
          try {
            await addScriptIdsToCart(bundleIds);
            showToast(ar
              ? `تمت إضافة ${bundleIds.length} سكربتات إلى سلة المشتريات`
              : `Added all ${bundleIds.length} bundle scripts to your cart.`);
            addAllBtn.textContent = ar ? 'تمت الإضافة ✓ — عرض السلة' : 'Added ✓ — View Cart';
            addAllBtn.disabled = false;
            addAllBtn.onclick = () => { window.location.href = '/cart'; };
          } catch (err) {
            showToast(err.message);
            addAllBtn.textContent = prevText;
            addAllBtn.disabled = false;
          }
        });
      }
    }

    async function runArchitect() {
      const q = (queryEl.value || '').trim();
      if (q.length < 2) {
        showToast(ar ? 'اكتب وصفًا مختصرًا لمشروعك أولًا' : 'Please describe your website idea first.');
        return;
      }
      loadingEl.style.display = 'block';
      resultsEl.style.display = 'none';
      compareBox.style.display = 'none';
      if (bundleBoxEl) bundleBoxEl.style.display = 'none';

      try {
        const currentMode = modeInputEl ? modeInputEl.value : 'single';
        const data = await queryAiArchitect({
          query: q,
          budget: budgetEl.value ? Number(budgetEl.value) : null,
          category: catEl.value,
          stack: stackEl.value,
          mode: currentMode
        });
        latestProducts = data.products || [];
        selectedCompareOrder = latestProducts.slice(0, 2).map((p) => p.id);
        summaryEl.textContent = data.summary || '';

        roadmapEl.innerHTML = (data.roadmap || []).map((step, idx) =>
          `<div class="cv-roadmap-step"><strong>${ar ? `الخطوة 0${idx + 1}` : `STEP 0${idx + 1}`}</strong>${escapeHtml(step)}</div>`
        ).join('');

        renderBundleBox(data.bundle, latestProducts);

        cardsEl.innerHTML = latestProducts.map((p, idx) => {
          const cartUrl = `/addproducttocart/catalog/${p.id}/1/1`;
          const isChecked = idx < 2 ? 'checked' : '';
          const voucherPill = p.bestVoucher
            ? `<div class="cv-ai-voucher-hint"><span>${escapeHtml(p.bestVoucher)}</span> · ${ar ? 'يوفر' : 'Saves'} ${formatMoney(p.voucherSavings)}</div>`
            : '';
          return `
            <div class="item-box">
              <article class="cv-script-card">
                <a class="cv-script-thumb" href="${escapeHtml(p.url)}">
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
                </a>
                <div class="cv-script-body">
                  <div class="cv-card-meta-row">
                    <span class="cv-match-badge">✦ ${p.matchScore}% ${ar ? 'توافق' : 'Match'}</span>
                    <div class="cv-card-meta-right">
                      <label class="cv-compare-check" title="${ar ? 'اختر للمقارنة' : 'Select for comparison'}">
                        <input type="checkbox" class="cv-compare-pick" value="${p.id}" ${isChecked} />
                        <span>${ar ? 'قارن' : 'Compare'}</span>
                      </label>
                      <span class="cv-card-sku">${escapeHtml(p.sku)}</span>
                    </div>
                  </div>
                  <h3 class="cv-script-title"><a href="${escapeHtml(p.url)}">${escapeHtml(p.name)}</a></h3>
                  <div class="cv-script-desc" style="-webkit-line-clamp:4;">${escapeHtml(p.reason)}</div>
                  ${voucherPill}
                  <div class="cv-script-footer">
                    <span class="cv-price-now">${escapeHtml(p.price)}</span>
                    <div class="cv-card-actions">
                      <a href="${escapeHtml(p.url)}" class="cv-btn cv-btn-ghost" style="padding:7px 11px;font-size:12.5px;">${ar ? 'التفاصيل' : 'Details'}</a>
                      <button type="button" class="cv-btn-cart" onclick="AjaxCart.addproducttocart_catalog('${cartUrl}');return false;">${ar ? 'أضف للسلة' : 'Add to Cart'}</button>
                    </div>
                  </div>
                </div>
              </article>
            </div>`;
        }).join('');

        cardsEl.querySelectorAll('.cv-compare-pick').forEach((chk) => {
          chk.addEventListener('change', () => {
            const id = Number(chk.value);
            if (chk.checked) {
              selectedCompareOrder = selectedCompareOrder.filter((x) => x !== id);
              selectedCompareOrder.push(id);
              if (selectedCompareOrder.length > 2) {
                const removedId = selectedCompareOrder.shift();
                const oldBox = cardsEl.querySelector(`.cv-compare-pick[value="${removedId}"]`);
                if (oldBox) oldBox.checked = false;
              }
            } else {
              selectedCompareOrder = selectedCompareOrder.filter((x) => x !== id);
            }
            syncCompareButtonState();
          });
        });

        syncCompareButtonState();
        resultsEl.style.display = 'block';
      } catch (err) {
        showToast(err.message);
      } finally {
        loadingEl.style.display = 'none';
      }
    }

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      runArchitect();
    });

    document.querySelectorAll('.cv-preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const forcedMode = btn.getAttribute('data-force-mode');
        if (forcedMode) setActiveMode(forcedMode);
        queryEl.value = btn.getAttribute('data-q') || '';
        runArchitect();
      });
    });

    if (compareBtn) {
      compareBtn.addEventListener('click', async () => {
        if (latestProducts.length < 2) return;
        const pair = selectedCompareOrder.length >= 2
          ? selectedCompareOrder.slice(-2)
          : [latestProducts[0].id, latestProducts[1].id];
        compareBox.style.display = 'block';
        compareContent.innerHTML = `<p style="color:var(--cv-muted);">${ar ? '✦ جارٍ إعداد المقارنة التقنية بين السكربتين...' : '✦ Generating side-by-side AI architectural comparison...'}</p>`;
        const f = new URLSearchParams();
        f.set('firstId', String(pair[0]));
        f.set('secondId', String(pair[1]));
        f.set('goal', queryEl.value || '');
        f.set('language', getLang());
        f.set('__RequestVerificationToken', getCsrfToken());
        try {
          const r = await fetch('/codevault/ai-compare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: f.toString()
          });
          const cmp = await r.json();
          compareContent.innerHTML = `
            <p style="margin:0 0 12px;font-size:15.5px;color:#fff;"><strong>${ar ? 'الاختيار الأنسب لمشروعك:' : 'Recommended Winner:'}</strong> <span style="color:var(--cv-cyan);">${escapeHtml(cmp.winner)}</span></p>
            <p style="margin:0 0 14px;color:var(--cv-text-secondary);line-height:1.65;">${escapeHtml(cmp.summary)}</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
              <div class="cv-roadmap-step"><strong>${escapeHtml(cmp.firstName)}</strong>${escapeHtml(cmp.bestForFirst)}</div>
              <div class="cv-roadmap-step"><strong>${escapeHtml(cmp.secondName)}</strong>${escapeHtml(cmp.bestForSecond)}</div>
            </div>`;
        } catch (err) {
          compareContent.innerHTML = `<p style="color:var(--cv-rose);">${escapeHtml(err.message)}</p>`;
        }
      });
    }

    const initQ = (aiPage.getAttribute('data-initial-query') || '').trim();
    if (initQ.length >= 2) {
      runArchitect();
    }
  }

  // 6. Global Floating AI Copilot Drawer with Multi-Turn Conversation Memory & Inline Compare
  const fab = document.getElementById('cv-copilot-fab');
  const drawer = document.getElementById('cv-copilot-drawer');
  const closeBtn = document.getElementById('cv-copilot-close');
  const copilotForm = document.getElementById('cv-copilot-form');
  const copilotInput = document.getElementById('cv-copilot-input');
  const messagesEl = document.getElementById('cv-copilot-messages');

  if (fab && drawer && copilotForm && messagesEl) {
    const turnHistory = [];
    const toggleDrawer = (open) => {
      const next = typeof open === 'boolean' ? open : !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', next);
      fab.setAttribute('aria-expanded', String(next));
      if (next && copilotInput) copilotInput.focus();
    };

    fab.addEventListener('click', () => toggleDrawer());
    if (closeBtn) closeBtn.addEventListener('click', () => toggleDrawer(false));

    async function sendCopilotQuery(text) {
      const q = (text || '').trim();
      if (q.length < 2) return;
      const ar = getLang() === 'ar';

      const userMsg = document.createElement('div');
      userMsg.className = 'cv-chat-bubble user';
      userMsg.textContent = q;
      messagesEl.appendChild(userMsg);

      const waitMsg = document.createElement('div');
      waitMsg.className = 'cv-chat-bubble bot';
      waitMsg.textContent = ar ? '✦ جارٍ تحليل طلبك واختيار أفضل السكربتات...' : '✦ Analyzing your request across our script catalog...';
      messagesEl.appendChild(waitMsg);
      messagesEl.scrollTop = messagesEl.scrollHeight;

      try {
        const recentHistory = turnHistory.slice(-2).join(' | ');
        const data = await queryAiArchitect({ query: q, history: recentHistory });
        turnHistory.push(q);

        const topProducts = (data.products || []).slice(0, 3);
        const cardsHtml = topProducts.map((p) => {
          const cartUrl = `/addproducttocart/catalog/${p.id}/1/1`;
          return `
            <div class="cv-mini-card">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
              <div class="cv-mini-card-info">
                <a href="${escapeHtml(p.url)}">${escapeHtml(p.name)}</a>
                <small>${escapeHtml(p.price)} · ${p.matchScore}% ${ar ? 'توافق' : 'match'}</small>
              </div>
              <button type="button" class="cv-btn-cart" style="padding:6px 10px!important;font-size:12px!important;"
                      title="${ar ? 'أضف للسلة' : 'Add to Cart'}"
                      onclick="AjaxCart.addproducttocart_catalog('${cartUrl}');return false;">+</button>
            </div>`;
        }).join('');

        const compareActionHtml = topProducts.length >= 2
          ? `<button type="button" class="cv-chat-compare-btn" data-first="${topProducts[0].id}" data-second="${topProducts[1].id}" data-goal="${escapeHtml(q)}">${ar ? '⚖ قارن بين أعلى خيارين' : '⚖ Compare Top 2'}</button>`
          : '';

        waitMsg.innerHTML = `<div style="margin-bottom:4px;">${escapeHtml(data.summary)}</div>${cardsHtml}${compareActionHtml}`;

        const cmpTrigger = waitMsg.querySelector('.cv-chat-compare-btn');
        if (cmpTrigger) {
          cmpTrigger.addEventListener('click', async () => {
            cmpTrigger.disabled = true;
            cmpTrigger.textContent = ar ? '✦ جارٍ المقارنة...' : '✦ Comparing...';
            const f = new URLSearchParams();
            f.set('firstId', cmpTrigger.getAttribute('data-first'));
            f.set('secondId', cmpTrigger.getAttribute('data-second'));
            f.set('goal', cmpTrigger.getAttribute('data-goal') || '');
            f.set('language', getLang());
            f.set('__RequestVerificationToken', getCsrfToken());
            try {
              const r = await fetch('/codevault/ai-compare', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
                body: f.toString()
              });
              const cmp = await r.json();
              const cmpBubble = document.createElement('div');
              cmpBubble.className = 'cv-chat-bubble bot';
              cmpBubble.innerHTML = `<strong style="color:var(--cv-cyan);display:block;margin-bottom:4px;">${ar ? 'الأنسب:' : 'Best Match:'} ${escapeHtml(cmp.winner)}</strong><div>${escapeHtml(cmp.summary)}</div>`;
              messagesEl.appendChild(cmpBubble);
              messagesEl.scrollTop = messagesEl.scrollHeight;
              cmpTrigger.remove();
            } catch (err) {
              cmpTrigger.disabled = false;
              cmpTrigger.textContent = err.message;
            }
          });
        }
      } catch (err) {
        waitMsg.textContent = err.message;
      }
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    copilotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = copilotInput.value;
      copilotInput.value = '';
      sendCopilotQuery(val);
    });

    document.querySelectorAll('.cv-quick-ask').forEach((btn) => {
      btn.addEventListener('click', () => {
        sendCopilotQuery(btn.getAttribute('data-prompt') || '');
      });
    });
  }

  // 7. Product Details Page Contextual AI Q&A Widget (#cv-pdp-ai)
  const pdpAi = document.getElementById('cv-pdp-ai');
  if (pdpAi) {
    const ar = getLang() === 'ar';
    const productId = parseInt(pdpAi.getAttribute('data-product-id') || '0', 10);
    const qaInput = document.getElementById('cv-pdp-qa-input');
    const qaBtn = document.getElementById('cv-pdp-qa-btn');
    const qaAnswer = document.getElementById('cv-pdp-qa-answer');

    async function askProductAi(questionText) {
      const q = (questionText || '').trim();
      if (!productId || q.length < 2) {
        showToast(ar ? 'اكتب سؤالك عن هذا السكربت أولًا' : 'Please enter a technical or licensing question first.');
        return;
      }
      qaBtn.disabled = true;
      qaAnswer.style.display = 'block';
      qaAnswer.innerHTML = `<div class="cv-pdp-qa-loading">✦ ${ar ? 'جارٍ تحليل مواصفات السكربت والرد على سؤالك...' : 'Analyzing script specifications and preparing answer...'}</div>`;

      try {
        const body = new URLSearchParams();
        body.set('productId', String(productId));
        body.set('question', q);
        body.set('language', getLang());
        body.set('__RequestVerificationToken', getCsrfToken());

        const res = await fetch('/codevault/ai-product-qa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
          body: body.toString()
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Unable to answer right now.');

        const tipHtml = data.tip
          ? `<div class="cv-pdp-qa-tip"><strong>${ar ? 'نصيحة التنفيذ:' : 'Implementation Note:'}</strong> ${escapeHtml(data.tip)}</div>`
          : '';
        const voucherHtml = data.bestVoucher
          ? `<div class="cv-pdp-qa-voucher">
               <span>${ar ? 'أفضل كوبون لهذا السكربت:' : 'Best Voucher for This Script:'} <strong>${escapeHtml(data.bestVoucher)}</strong> (−${formatMoney(data.savings)})</span>
               <button type="button" class="cv-btn cv-btn-ghost cv-copy-voucher-btn" data-code="${escapeHtml(data.bestVoucher)}">${ar ? 'نسخ الكود' : 'Copy Code'}</button>
             </div>`
          : '';

        qaAnswer.innerHTML = `
          <div class="cv-pdp-qa-reply">
            <p>${escapeHtml(data.answer)}</p>
            ${tipHtml}
            ${voucherHtml}
          </div>`;

        const copyBtn = qaAnswer.querySelector('.cv-copy-voucher-btn');
        if (copyBtn) {
          copyBtn.addEventListener('click', async () => {
            const code = copyBtn.getAttribute('data-code') || '';
            try { await navigator.clipboard.writeText(code); } catch {}
            showToast(ar ? `تم نسخ الكوبون ${code}` : `Copied voucher ${code} to clipboard.`);
          });
        }
      } catch (err) {
        qaAnswer.innerHTML = `<div class="cv-pdp-qa-reply" style="color:var(--cv-rose);">${escapeHtml(err.message)}</div>`;
      } finally {
        qaBtn.disabled = false;
      }
    }

    if (qaBtn) {
      qaBtn.addEventListener('click', () => askProductAi(qaInput ? qaInput.value : ''));
    }
    if (qaInput) {
      qaInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          askProductAi(qaInput.value);
        }
      });
    }
    pdpAi.querySelectorAll('.cv-pdp-qa-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        const q = btn.getAttribute('data-q') || '';
        if (qaInput) qaInput.value = q;
        askProductAi(q);
      });
    });
  }

  // 8. Shopping Cart Smart Voucher Coach & Complementary Stack Assistant (#cv-cart-coach)
  const cartCoachEl = document.getElementById('cv-cart-coach');
  if (cartCoachEl) {
    (async function loadCartCoach() {
      const ar = getLang() === 'ar';
      try {
        const res = await fetch('/codevault/ai-cart-coach?language=' + encodeURIComponent(getLang()));
        if (!res.ok) return;
        const data = await res.json();
        if (!data || data.empty) {
          cartCoachEl.style.display = 'none';
          return;
        }

        const appliedNodes = Array.from(document.querySelectorAll('.applied-discount-code'));
        const isVoucherApplied = data.bestVoucher && appliedNodes.some((n) => (n.textContent || '').toUpperCase().includes(String(data.bestVoucher).toUpperCase()));

        let voucherActionHtml = '';
        if (data.bestVoucher) {
          voucherActionHtml = isVoucherApplied
            ? `<span class="cv-coach-applied">✓ ${ar ? `الكوبون ${escapeHtml(data.bestVoucher)} مُفعّل` : `Voucher ${escapeHtml(data.bestVoucher)} Applied`}</span>`
            : `<button type="button" class="cv-btn cv-btn-primary" id="cv-coach-apply-voucher">${ar ? `تطبيق ${escapeHtml(data.bestVoucher)} (−${formatMoney(data.savings)})` : `Apply ${escapeHtml(data.bestVoucher)} (Save ${formatMoney(data.savings)})`}</button>`;
        }

        const companion = data.companion;
        const companionHtml = companion
          ? `<div class="cv-coach-companion">
               <img src="${escapeHtml(companion.image)}" alt="${escapeHtml(companion.name)}" />
               <div class="cv-coach-companion-info">
                 <span class="cv-coach-companion-tag">${ar ? 'إضافة ذكية متوافقة' : 'COMPLEMENTARY STACK PICK'}</span>
                 <a href="${escapeHtml(companion.url)}">${escapeHtml(companion.name)}</a>
                 <p>${escapeHtml(companion.reason || '')}</p>
               </div>
               <div class="cv-coach-companion-cta">
                 <strong>${escapeHtml(companion.price)}</strong>
                 <button type="button" class="cv-btn cv-btn-ghost" id="cv-coach-add-companion" data-id="${companion.id}">${ar ? '+ أضف للسلة' : '+ Add Script'}</button>
               </div>
             </div>`
          : '';

        cartCoachEl.innerHTML = `
          <div class="cv-coach-grid ${companion ? '' : 'is-single'}">
            <div class="cv-coach-savings">
              <div class="cv-coach-eyebrow">✦ ${ar ? 'المساعد الذكي للسلة والخصومات' : 'SMART CART & VOUCHER ADVISOR'}</div>
              <h3>${escapeHtml(data.headline || '')}</h3>
              <p>${escapeHtml(data.bestVoucherReason || '')}</p>
              <div class="cv-coach-actions">${voucherActionHtml}</div>
            </div>
            ${companionHtml}
          </div>`;
        cartCoachEl.style.display = 'block';

        const applyBtn = document.getElementById('cv-coach-apply-voucher');
        if (applyBtn && data.bestVoucher) {
          applyBtn.addEventListener('click', () => {
            const couponInput = document.querySelector('input[name="discountcouponcode"]');
            const couponBtn = document.querySelector('button[name="applydiscountcouponcode"]');
            if (couponInput && couponBtn) {
              couponInput.value = data.bestVoucher;
              couponBtn.click();
            } else {
              showToast(ar ? `استخدم الكوبون ${data.bestVoucher}` : `Enter voucher ${data.bestVoucher} in the coupon box below.`);
            }
          });
        }

        const companionBtn = document.getElementById('cv-coach-add-companion');
        if (companionBtn) {
          companionBtn.addEventListener('click', async () => {
            companionBtn.disabled = true;
            companionBtn.textContent = ar ? 'جارٍ الإضافة...' : 'Adding...';
            try {
              const id = Number(companionBtn.getAttribute('data-id'));
              await addScriptIdsToCart([id]);
              window.location.reload();
            } catch (err) {
              showToast(err.message);
              companionBtn.disabled = false;
              companionBtn.textContent = ar ? '+ أضف للسلة' : '+ Add Script';
            }
          });
        }
      } catch {}
    })();
  }
})();
