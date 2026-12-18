// Browser smoke tests run ONLY against the local, isolated Next.js server.
// Never permit access to external websites or send a real quote.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';

const host = 'http://127.0.0.1:3100';
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
const page = await browser.newPage();
const captured = [];
const browserErrors = [];
page.on('pageerror', error => browserErrors.push(String(error)));
page.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text().slice(0,350)); });
await page.setRequestInterception(true);
page.on('request', async request => {
  const url = request.url();
  if (request.method() === 'POST' && url === host + '/api/quotes') {
    captured.push(JSON.parse(request.postData() || '{}'));
    return request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, id: 'mock-quote-only' }) });
  }
  // Use a tiny local mock response for approved supplier image URLs; no external network calls.
  if (request.resourceType() === 'image' && /^https:\/\/(www\.ewmarble\.com|cdn\.msisurfaces\.com|assetstools\.cosentino\.com|cosmosgranite\.nyc3\.cdn\.digitaloceanspaces\.com|s3\.us-east-1\.amazonaws\.com)\//.test(url)) {
    return request.respond({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+VZnQAAAAASUVORK5CYII=', 'base64') });
  }
  if (url.startsWith(host + '/') || url.startsWith('data:') || url.startsWith('blob:')) return request.continue();
  return request.abort('blockedbyclient');
});
const goto = async path => {
  const response = await page.goto(host + path, { waitUntil: 'domcontentloaded', timeout: 30000 });
  assert.ok(response && response.ok(), path + ' should be available: ' + response?.status());
};
const clickByText = async (selector, label) => {
  await page.waitForFunction((sel, text) => [...document.querySelectorAll(sel)].some(node => node.textContent?.trim() === text), {}, selector, label);
  const clicked = await page.evaluate((sel, text) => {
    const el = [...document.querySelectorAll(sel)].find(node => node.textContent?.trim() === text);
    if (!el) return false;
    el.click();
    return true;
  }, selector, label);
  assert.ok(clicked, 'Could not click ' + label);
};

try {
  await page.setViewport({width: 1365, height: 900});
  await goto('/cabinets/brands');
  await page.waitForSelector('a[href="/cabinets/brands/bryce"]');
  const cards = await page.$$eval('a[href^="/cabinets/brands/"]', nodes => nodes.length);
  assert.equal(cards, 13, '13 catalog-supported manufacturers visible');
  await page.waitForSelector('button');
  await clickByText('button', 'Cabinets ▾');
  await page.waitForSelector('a[href="/cabinets/brands"]');
  await goto('/category/cabinets');
  await page.waitForFunction(() => location.pathname === '/cabinets/brands');
  await goto('/products/cabinets');
  await page.waitForFunction(() => location.pathname === '/cabinets/brands');
  await goto('/cabinets/brands/bryce');
  await page.waitForSelector('a[href*="cabinetBrand=bryce"][href*="cabinetStyle=white-shaker"]');
  await page.click('a[href*="cabinetBrand=bryce"][href*="cabinetStyle=white-shaker"]');
  await page.waitForFunction(() => location.pathname === '/quote' && location.search.includes('cabinetBrand=bryce'), {timeout:20000});
  await page.waitForFunction(() => document.body.innerText.includes('Door style: White Shaker'));
  await page.type('#name', 'CI Test Customer');
  await page.type('#email', 'ci-example@invalid.test');
  await page.click('button[type="submit"]');
  // The isolated environment intentionally has no real database backing the
  // destination homepage. Verify the quote was sent and the form reset rather
  // than requiring the follow-up homepage to resolve successfully.
  const started = Date.now();
  while (captured.length === 0 && Date.now() - started < 20000) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  if (captured.length !== 1) {
    const details = await page.evaluate(() => ({
      pathname: location.pathname,
      valid: document.querySelector('form')?.checkValidity(),
      invalidFields: [...document.querySelectorAll('input,textarea')].filter(e => !e.checkValidity()).map(e => ({id:e.id,message:e.validationMessage})),
      body: document.body.innerText.slice(-400)
    }));
    throw new Error('Expected one mocked quote POST: ' + JSON.stringify({details,browserErrors,captured:captured.length}));
  }
  await page.waitForFunction(() => document.querySelector('#name')?.value === '' && document.querySelector('#email')?.value === '', { timeout: 20000 });
  assert.match(captured[0].notes, /Cabinet brand: Bryce Cabinetry/);
  assert.match(captured[0].notes, /Door style: White Shaker/);
  assert.equal(captured[0].email, 'ci-example@invalid.test');

  await page.setViewport({width: 390, height: 844, isMobile: true, hasTouch: true});
  await goto('/cabinets/brands');
  await page.waitForSelector('button[aria-label="Open navigation menu"]');
  await page.click('button[aria-label="Open navigation menu"]');
  const mobileToggle = 'button[aria-label="Toggle CABINETS submenu"]';
  await page.waitForFunction(selector => [...document.querySelectorAll(selector)].some(el => el.getClientRects().length > 0 && el.closest('[role="dialog"]')), { timeout: 20000 }, mobileToggle);
  const clickedMobile = await page.evaluate(selector => {
    const visible = [...document.querySelectorAll(selector)].find(el => el.getClientRects().length > 0 && el.closest('[role="dialog"]'));
    if (!visible) return false;
    visible.click();
    return true;
  }, mobileToggle);
  assert.ok(clickedMobile, 'mobile cabinet submenu toggle should be available in the open drawer');
  await page.waitForFunction(() => [...document.querySelectorAll('a[href="/cabinets/brands"]')].some(el => el.getClientRects().length > 0 && el.closest('[role="dialog"]')), { timeout: 20000 });
  const visible = await page.evaluate(() => [...document.querySelectorAll('a[href="/cabinets/brands"]')].some(el => el.getClientRects().length > 0 && el.closest('[role="dialog"]')));
  assert.ok(visible, 'mobile Shop by Brand submenu link is visible');
  await page.setViewport({width:1365,height:900});
  await goto('/countertops/supplier-catalog');
  await page.waitForSelector('article img[alt*="catalog photo"]');
  await page.waitForFunction(() => document.querySelector('article img')?.naturalWidth > 0);
  assert.ok(await page.$eval('article img', img => img.src.startsWith('https://')));
  // SSR renders inputs before React has attached their event handlers. Wait for
  // client hydration before interacting; verify the supplier filter actually changed.
  await page.waitForFunction(() => {
    const el = document.querySelector('#stone-search');
    return el && Object.keys(el).some(key => key.startsWith('__reactProps
  await page.setViewport({width:390,height:844,isMobile:true});
  await goto('/countertops/supplier-catalog');
  await page.waitForSelector('article img[alt*="catalog photo"]');
  assert.ok(await page.evaluate(() => document.querySelector('main').scrollWidth <= window.innerWidth + 2));
  console.log('PASS: desktop, mobile, legacy redirects, style prefill, mocked quote flow, supplier gallery and missing-photo fallback');
} finally {
  await page.close();
  await browser.close();
}
));
  });
  await page.select('#stone-supplier', 'Cosmos Surfaces');
  await page.waitForFunction(() => [...document.querySelectorAll('main article')].length > 0 &&
    [...document.querySelectorAll('main article')].every(art => art.textContent.includes('Cosmos Surfaces')));
  await page.click('#stone-search');
  await page.type('#stone-search','Calacatta Silver SJ CQ 3CM', {delay:20});
  await page.waitForFunction(() => [...document.querySelectorAll('main article h2')].some(h => h.textContent.trim() === 'Calacatta Silver SJ CQ 3CM'));
  const selected = await page.evaluate(() => {
    const heading = [...document.querySelectorAll('main article h2')].find(h => h.textContent.trim() === 'Calacatta Silver SJ CQ 3CM');
    const art = heading?.closest('article');
    return {missing: art?.innerText.includes('Supplier photo not available'), href: art?.querySelector('a[href^="/quote?"]')?.getAttribute('href')};
  });
  assert.ok(selected.missing);
  assert.ok(selected.href?.includes('productName='));
  await page.setViewport({width:390,height:844,isMobile:true});
  await goto('/countertops/supplier-catalog');
  await page.waitForSelector('article img[alt*="catalog photo"]');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 2));
  console.log('PASS: desktop, mobile, legacy redirects, style prefill, mocked quote flow, supplier gallery and missing-photo fallback');
} finally {
  await page.close();
  await browser.close();
}
