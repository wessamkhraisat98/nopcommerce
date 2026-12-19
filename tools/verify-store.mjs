import assert from 'node:assert/strict';

const BASE = process.env.CODEVAULT_URL || 'http://localhost:5095';

class CookieJar {
  constructor() { this.map = new Map(); }
  update(res) {
    const setCookies = typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
    for (const c of setCookies) {
      const pair = c.split(';')[0];
      const idx = pair.indexOf('=');
      if (idx > 0) this.map.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
    }
  }
  header() {
    return Array.from(this.map.entries()).map(([k, v]) => `${k}=${v}`).join('; ');
  }
}

async function req(jar, path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const cookie = jar.header();
  if (cookie) headers['Cookie'] = cookie;
  const res = await fetch(`${BASE}${path}`, { redirect: 'manual', ...opts, headers });
  jar.update(res);
  return res;
}

function extractCsrf(html) {
  const m = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/i);
  return m ? m[1] : null;
}

const results = [];
async function check(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, ok: true, detail });
    console.log(`PASS | ${name}${detail ? ' — ' + detail : ''}`);
  } catch (err) {
    results.push({ name, ok: false, error: err.message });
    console.error(`FAIL | ${name} — ${err.message}`);
  }
}

const jar = new CookieJar();
let homeHtml = '';
let sampleProductId = 0;
let secondProductId = 0;

await check('1. Homepage loads with CodeVault theme & zero legacy strings', async () => {
  const res = await req(jar, '/');
  assert.equal(res.status, 200);
  homeHtml = await res.text();
  assert.match(homeHtml, /CodeVault/i);
  assert.match(homeHtml, /VAULT15/);
  assert.match(homeHtml, /Powered by/i);
  assert.doesNotMatch(homeHtml, /MAZAAQ|NAFAS|ABAQ|Ollama|qwen|Sandbox|تجريبي/i);
  assert.match(homeHtml, /\$189\.00/);
  return 'HTTP 200, CodeVault branding, $189.00 prices & zero demo/model labels verified';
});

await check('2. All 4 categories exist and each has 15 scripts', async () => {
  const slugs = ['ecommerce-scripts', 'saas-dashboards', 'booking-lms-portals', 'corporate-landing-kits'];
  const counts = [];
  for (const s of slugs) {
    const res = await req(jar, `/${s}`);
    assert.equal(res.status, 200, `Category ${s} returned ${res.status}`);
    const html = await res.text();
    const matches = html.match(/class="cv-script-card/g) || [];
    assert.equal(matches.length, 15, `Category ${s} expected 15 cards, found ${matches.length}`);
    counts.push(`${s}:${matches.length}`);
  }
  return counts.join(', ');
});

await check('3. /scripts directory lists all 60 scripts with preview images', async () => {
  const res = await req(jar, '/scripts');
  assert.equal(res.status, 200);
  const html = await res.text();
  const cards = html.match(/class="cv-script-card/g) || [];
  assert.equal(cards.length, 60, `Expected 60 scripts on /scripts, found ${cards.length}`);
  const idMatches = [...html.matchAll(/data-productid="(\d+)"/g)].map(m => Number(m[1]));
  sampleProductId = idMatches[0];
  secondProductId = idMatches[1];
  const imgMatch = html.match(/<img[^>]+src="([^"]+)"/i);
  assert.ok(imgMatch, 'No product image found');
  const imgUrl = imgMatch[1].replace(/^https?:\/\/[^/]+/, '');
  const imgRes = await req(jar, imgUrl);
  assert.equal(imgRes.status, 200);
  return `60 cards rendered, sample image HTTP 200 (${imgUrl})`;
});

await check('4. Add to Cart + Apply VAULT15 Voucher (15% off)', async () => {
  const csrf = extractCsrf(homeHtml);
  assert.ok(csrf, 'Missing CSRF token');
  const addRes = await req(jar, `/addproducttocart/catalog/${sampleProductId}/1/1`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `__RequestVerificationToken=${encodeURIComponent(csrf)}`
  });
  assert.equal(addRes.status, 200);
  const addJson = await addRes.json();
  assert.equal(addJson.success, true, 'Add to cart failed: ' + JSON.stringify(addJson));

  const cartRes = await req(jar, '/cart');
  assert.equal(cartRes.status, 200);
  const cartHtml = await cartRes.text();
  const cartCsrf = extractCsrf(cartHtml);

  const form = new URLSearchParams();
  form.set('discountcouponcode', 'VAULT15');
  form.set('applydiscountcouponcode', 'Apply coupon');
  form.set('__RequestVerificationToken', cartCsrf);

  const discRes = await req(jar, '/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString()
  });
  const discHtml = discRes.status === 302 ? await (await req(jar, '/cart')).text() : await discRes.text();
  assert.match(discHtml, /VAULT15/, 'Voucher VAULT15 was not applied on /cart');
  return 'Item added to cart & VAULT15 voucher applied';
});

await check('5. AI Script Architect status, Ollama recommend & AI compare', async () => {
  const statusRes = await req(jar, '/codevault/ai-status');
  assert.equal(statusRes.status, 200);
  const status = await statusRes.json();

  const pageRes = await req(jar, '/ai-architect');
  assert.equal(pageRes.status, 200);
  const pageHtml = await pageRes.text();
  assert.doesNotMatch(pageHtml, /Ollama|qwen|Sandbox|تجريبي/i, 'AI page leaked internal model or demo label');
  const csrf = extractCsrf(pageHtml);

  const body = new URLSearchParams({
    query: 'I want to launch a multi-vendor marketplace with Stripe under 200 dollars',
    budget: '200',
    category: 'ecommerce-scripts',
    language: 'en',
    __RequestVerificationToken: csrf
  });
  const aiRes = await req(jar, '/codevault/ai-recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString()
  });
  assert.equal(aiRes.status, 200, `AI recommend returned ${aiRes.status}`);
  const aiData = await aiRes.json();
  assert.ok(Array.isArray(aiData.products) && aiData.products.length >= 2, 'Expected >=2 AI script recommendations');
  assert.equal(aiData.aiActive, true, 'Expected live AI inference to be active');
  assert.doesNotMatch(JSON.stringify(aiData), /Ollama|qwen/i, 'AI JSON leaked model name');

  // Also test Arabic AI query!
  const arBody = new URLSearchParams({
    query: 'أريد منصة دورات تعليمية واختبارات فيديو',
    language: 'ar',
    __RequestVerificationToken: csrf
  });
  const arAiRes = await req(jar, '/codevault/ai-recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: arBody.toString()
  });
  assert.equal(arAiRes.status, 200);
  const arAiData = await arAiRes.json();
  assert.equal(arAiData.aiActive, true, 'Expected live Arabic AI inference');
  assert.ok(arAiData.products.some(p => p.sku === 'CV-BL-001'), 'Expected EduStream Pro LMS in Arabic AI picks');

  const cmpBody = new URLSearchParams({
    firstId: String(aiData.products[0].id),
    secondId: String(aiData.products[1].id),
    goal: 'Multi-vendor marketplace',
    language: 'en',
    __RequestVerificationToken: csrf
  });
  const cmpRes = await req(jar, '/codevault/ai-compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: cmpBody.toString()
  });
  assert.equal(cmpRes.status, 200);
  const cmpData = await cmpRes.json();
  assert.ok(cmpData.winner, 'AI compare missing winner');
  return `Live AI active (EN + AR), EN picks=${aiData.products.length}, AR LMS matched, compare winner=${cmpData.winner}`;
});

await check('6. Branded PDF Invoice & Interactive Presentation routes', async () => {
  const pdfRes = await req(jar, '/codevault/sample-invoice');
  assert.equal(pdfRes.status, 200);
  const ct = pdfRes.headers.get('content-type') || '';
  assert.match(ct, /application\/pdf/i);
  const buf = Buffer.from(await pdfRes.arrayBuffer());
  assert.equal(buf.subarray(0, 5).toString('ascii'), '%PDF-');

  const presRes = await req(jar, '/codevault/presentation');
  assert.equal(presRes.status, 200);
  const presHtml = await presRes.text();
  assert.match(presHtml, /CodeVault/);
  assert.doesNotMatch(presHtml, /Ollama|qwen|llama|Sandbox|تجريبي/i);

  for (const slug of ['/about-us', '/digital-licensing', '/privacy-policy', '/terms-of-use']) {
    const tRes = await req(jar, slug);
    assert.equal(tRes.status, 200, `Topic ${slug} returned ${tRes.status}`);
  }
  const sRes = await req(jar, '/search?q=Next.js&advs=true&sid=true');
  assert.equal(sRes.status, 200);
  const sHtml = await sRes.text();
  const sCards = sHtml.match(/class="cv-script-card/g) || [];
  assert.ok(sCards.length >= 5, `Expected >=5 Next.js search results, found ${sCards.length}`);
  return `PDF (${buf.length}B), 4 Topics 200 OK, Next.js search=${sCards.length} scripts`;
});

await check('7. Bilingual Arabic RTL switch works cleanly', async () => {
  const langMatches = [...homeHtml.matchAll(/changelanguage\/(\d+)/gi)].map(m => m[1]);
  assert.ok(langMatches.length >= 2, 'Arabic language selector option not found');
  const arId = langMatches[1];
  const sw = await req(jar, `/changelanguage/${arId}?returnUrl=%2F`);
  assert.ok(sw.status === 302 || sw.status === 200);
  const arHome = await req(jar, '/');
  const arHtml = await arHome.text();
  assert.match(arHtml, /dir="rtl"/i, 'Arabic RTL dir attribute missing');
  assert.match(arHtml, /أطلق موقعك الاحترافي|&#x643;&#x648;&#x62F;|كود فولت/);
  return `Switched to Arabic (langId=${arId}), dir="rtl" & localized Arabic UI confirmed`;
});

await check('8. Admin Panel login works cleanly', async () => {
  const adminJar = new CookieJar();
  const loginPage = await req(adminJar, '/login');
  const loginHtml = await loginPage.text();
  const csrf = extractCsrf(loginHtml);
  const form = new URLSearchParams({
    Email: 'admin@codevault.local',
    Password: 'CodeVault@2026!',
    RememberMe: 'false',
    __RequestVerificationToken: csrf
  });
  const loginPost = await req(adminJar, '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString()
  });
  assert.equal(loginPost.status, 302, `Expected 302 redirect after login, got ${loginPost.status}`);
  const adminRes = await req(adminJar, '/Admin');
  assert.equal(adminRes.status, 200, `Expected 200 on /Admin, got ${adminRes.status}`);
  const adminHtml = await adminRes.text();
  assert.match(adminHtml, /Dashboard|لوحة/i);
  return 'Admin login & /Admin dashboard HTTP 200';
});

await check('9. AI Bundle Mode, PDP Technical Q&A & Smart Cart Coach', async () => {
  const aiJar = new CookieJar();
  const pageRes = await req(aiJar, '/');
  const pageHtml = await pageRes.text();
  const csrf = extractCsrf(pageHtml);
  assert.ok(csrf, 'Missing CSRF token for AI suite');

  const noLeak = (payload, label) => {
    const raw = JSON.stringify(payload);
    assert.doesNotMatch(raw, /ollama|qwen|llama|sandbox|تجريبي|\bdemo\b/i, `${label} leaked forbidden term`);
  };

  // 9a. Complete Stack Bundle Mode
  const bundleBody = new URLSearchParams({
    query: 'Complete online course academy + billing CRM stack',
    mode: 'bundle',
    budget: '600',
    language: 'en',
    __RequestVerificationToken: csrf
  });
  const bRes = await req(aiJar, '/codevault/ai-recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: bundleBody.toString()
  });
  assert.equal(bRes.status, 200, `/codevault/ai-recommend bundle returned ${bRes.status}`);
  const bData = await bRes.json();
  noLeak(bData, 'ai-recommend bundle');
  assert.ok(bData.bundle && bData.bundle.count >= 2, 'Expected bundle object with >= 2 scripts');
  assert.ok(bData.bundle.bestVoucher, 'Expected bundle.bestVoucher');
  assert.ok(bData.products.every(p => p.bestVoucher), 'Expected per-card bestVoucher hint');

  // 9b. Contextual Product Q&A on PDP
  const pdpHtml = await (await req(aiJar, '/cartpulse-pro-multi-vendor-marketplace-cv-ec-001')).text();
  assert.match(pdpHtml, /id="cv-pdp-ai"/, 'PDP page missing #cv-pdp-ai widget');
  const qaBody = new URLSearchParams({
    productId: String(sampleProductId),
    question: 'Does this script include Docker deployment and REST API support?',
    language: 'en',
    __RequestVerificationToken: csrf
  });
  const qaRes = await req(aiJar, '/codevault/ai-product-qa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: qaBody.toString()
  });
  assert.equal(qaRes.status, 200, `/codevault/ai-product-qa returned ${qaRes.status}`);
  const qaData = await qaRes.json();
  noLeak(qaData, 'ai-product-qa');
  assert.ok(qaData.answer && qaData.answer.length > 20, 'Expected detailed PDP AI answer');
  assert.ok(qaData.bestVoucher, 'Expected PDP AI voucher recommendation');

  // 9c. Smart Cart Coach with active cart item
  await req(aiJar, `/addproducttocart/catalog/${sampleProductId}/1/1`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Requested-With': 'XMLHttpRequest' },
    body: new URLSearchParams({ __RequestVerificationToken: csrf }).toString()
  });
  const cartHtml = await (await req(aiJar, '/cart')).text();
  assert.match(cartHtml, /id="cv-cart-coach"/, 'Cart page missing #cv-cart-coach container');
  const coachRes = await req(aiJar, '/codevault/ai-cart-coach?language=en');
  assert.equal(coachRes.status, 200, `/codevault/ai-cart-coach returned ${coachRes.status}`);
  const coachData = await coachRes.json();
  noLeak(coachData, 'ai-cart-coach');
  assert.equal(coachData.empty, false, 'Expected non-empty cart coach advice');
  assert.ok(coachData.bestVoucher && coachData.headline, 'Expected cart coach voucher & headline');
  assert.ok(coachData.companion && coachData.companion.id, 'Expected complementary script recommendation');

  return `Bundle(${bData.bundle.count} scripts, ${bData.bundle.bestVoucher}), PDP Q&A (${qaData.answer.length} chars), CartCoach(${coachData.bestVoucher} + ${coachData.companion.sku})`;
});

const failed = results.filter(r => !r.ok);
console.log(`\nSummary: ${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length > 0) process.exit(1);
