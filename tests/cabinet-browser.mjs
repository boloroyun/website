// Browser smoke tests run ONLY against the local, isolated Next.js server.
// Never permit access to external websites or send a real quote.
import assert from 'node:assert/strict';
import {readFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer';
import {createRequire} from 'node:module';
const {validatePrivateCabinetPhotos} = createRequire(import.meta.url)('../lib/cabinet-private-photos.ts');

const host = 'http://127.0.0.1:3100';
const assertSingleHeader = async page => {
  await page.waitForFunction(() => document.querySelectorAll('[data-site-header]').length === 1 &&
    document.querySelectorAll('[data-site-navbar]').length === 1 &&
    document.querySelectorAll('[data-site-category-nav]').length === 1);
  assert.equal(await page.$$eval('[data-site-navbar]', nodes => nodes.length), 1, 'one main site navigation');
  assert.equal(await page.$$eval('[data-site-category-nav]', nodes => nodes.length), 1, 'one category row');
  assert.ok(await page.$eval('[data-site-header]', header => !header.innerText.includes('Countertops & Stones')));
};
const assertUniformStoneCards = async page => {
  const tiles = await page.$$eval('[data-stone-card]', cards => cards.map(card => {
    const rect = card.getBoundingClientRect();
    const name = card.querySelector('[data-stone-name]');
    const photo = card.querySelector('img');
    return {
      width: rect.width, height: rect.height,
      singleLine: getComputedStyle(name).whiteSpace === 'nowrap',
      photoFill: !photo || (getComputedStyle(photo).objectFit === 'cover' &&
        Math.abs(photo.getBoundingClientRect().width - (rect.width - 2)) <= 2),
      hiddenDetails: !card.innerText.includes('Supplier location'),
      actionsVisible: (() => {
        const quote = card.querySelector('[data-stone-quote]');
        const more = card.querySelector('[data-stone-more]');
        return quote?.innerText === 'Get Quote' && quote.getAttribute('href')?.startsWith('/quote?productName=') &&
          quote.getBoundingClientRect().height >= 39 && more?.getAttribute('aria-haspopup') === 'dialog' &&
          more.getBoundingClientRect().height >= 39 && more.getBoundingClientRect().width >= 39 &&
          quote.getBoundingClientRect().right <= more.getBoundingClientRect().left &&
          more.getBoundingClientRect().right <= rect.right + 1;
      })()
    };
  }));
  assert.ok(tiles.length > 1, 'multiple stone cards');
  assert.ok(tiles.every(tile => Math.abs(tile.width - tiles[0].width) <= 2 && Math.abs(tile.height - tiles[0].height) <= 2), 'stone cards are uniform');
  assert.ok(tiles.every(tile => tile.singleLine && tile.photoFill && tile.hiddenDetails && tile.actionsVisible), 'full-bleed tile photos, one-line details and visible quote/more actions');
};
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
const page = await browser.newPage();
const reviewDir = process.env.LUX_REVIEW_DIR;
if (reviewDir) mkdirSync(reviewDir,{recursive:true});
const snapshot = async (name,fullPage=false) => {
  if (!reviewDir) return;
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:join(reviewDir,name+'.png'),fullPage});
};
const captured = [];
const capturedMixed = [];
const jkFixture={brand:{slug:'jk',name:'J&K Cabinetry',styles:[
  {slug:'s-series-white',name:'White',code:'S8',collection:'S-Series',image:'/images/cabinets/jk/s-series-white.webp'},
  {slug:'e-series-dove',name:'Dove',code:'E1',collection:'E-Series',image:'/images/cabinets/jk/e-series-dove.webp'}
]},items:JSON.parse(readFileSync(new URL('./jk-catalog-fixture.json',import.meta.url),'utf8')),specifications:['Catalog construction specification'],source:'J&K VA Spring 2026 Specbook'};
let mockUploadCount = 0;
const unavailableOriginal = 'https://cdn.msisurfaces.com/images/colornames/fullslab/african-rainbow-granite.jpg';
const browserErrors = [];
page.on('pageerror', error => browserErrors.push(String(error)));
page.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text().slice(0,350)); });
await page.setRequestInterception(true);
page.on('request', async request => {
  const url = request.url();
  if (request.method() === 'GET' && url === host + '/api/jk/catalog') {
    return request.respond({status:200,contentType:'application/json',body:JSON.stringify(jkFixture)});
  }
  if(request.method()==='GET'&&url.startsWith(host+'/api/cabinets/')&&url.endsWith('/catalog')){
    const slug=url.split('/').at(-2);
    if(slug==='vita')return request.respond({status:200,contentType:'application/json',body:JSON.stringify({
      brand:{slug:'vita',name:'Vita Cabinetry',styles:[{slug:'emerald-white',name:'Emerald White',image:'/images/cabinets/vita/emerald-white.jpg'}]},
      items:[{sku:'CI-TEST-SKU',category:'Wall cabinets',label:'Test verified item',dimensions:'30W x 42H x 12D',catalogPage:1}],source:'Isolated test fixture',specifications:[]
    })});
    if(slug==='adornus')return request.respond({status:200,contentType:'application/json',body:JSON.stringify({
      brand:{slug:'adornus',name:'Adornus Cabinetry',styles:[
        {slug:'essential-series-fresno',name:'Fresno',collection:'Essential Series',image:'/images/cabinets/adornus/essential-series-fresno.webp'},
        {slug:'metropolitan-series-shaker',name:'Shaker',collection:'Metropolitan Series'}
      ]},
      items:[
        {sku:'essential:CI-WALL',manufacturerSku:'CI-WALL',styleSlugs:['essential-series-fresno'],category:'Wall cabinets',label:'Test cabinet',dimensions:'30 W x 42 H x 13 D',catalogPage:1,catalogSource:'Essential fixture'},
        {sku:'metropolitan:CI-WALL',manufacturerSku:'CI-WALL',styleSlugs:['metropolitan-series-shaker'],category:'Wall cabinets',label:'Test cabinet',dimensions:'30 W x 42 H x 12 D',catalogPage:1,catalogSource:'Metropolitan fixture'}
      ],source:'Isolated test fixture',specifications:[]
    })});
    return request.respond({status:404,contentType:'application/json',body:JSON.stringify({message:'No detailed catalog imported'})});
  }
  if(request.method()==='POST'&&url===host+'/api/cabinets/estimate'){
    const payload=JSON.parse(request.postData()||'{}');
    capturedMixed.push(payload);
    const cnc=payload.items.some(i=>i.brandSlug==='cnc');
    const failed=capturedMixed.length===1||(cnc&&capturedMixed.filter(p=>p.items.some(i=>i.brandSlug==='cnc')).length===1);
    return request.respond({status:failed?503:200,contentType:'application/json',body:JSON.stringify(failed?{success:false,message:'Mock database failure; cart retained'}:{success:true,saved:true,quoteId:'mock-cabinet-estimate',notification:'failed',confirmation:'accepted'})});
  }
  if (request.method() === 'POST' && url === host + '/api/quotes') {
    captured.push(JSON.parse(request.postData() || '{}'));
    return request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, id: 'mock-quote-only' }) });
  }

  if (request.method() === 'POST' && url === host + '/api/uploads/sign') {
    mockUploadCount++;
    return request.respond({status:200,contentType:'application/json',body:JSON.stringify({publicId:'ci-upload-'+mockUploadCount,secureUrl:'https://res.cloudinary.com/lux-test/image/upload/ci-upload-'+mockUploadCount+'.jpg',width:1920,height:1440})});
  }
  if (url === unavailableOriginal) return request.respond({status: 404, body: 'mock unavailable original'});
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
  await goto('/');
  await assertSingleHeader(page);
  await page.waitForSelector('[data-lux-hero] img',{visible:true});
  await page.waitForFunction(()=>document.querySelector('[data-lux-hero] img')?.naturalWidth>0);
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"main h1"),1,'one homepage headline');
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"[data-lux-simple-footer]"),1,'one compact footer');
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"[data-site-category-nav] [data-site-category]"),2,'only cabinet and countertop submenu categories');
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"main section[aria-labelledby]"),3,'only three named content sections after the hero');
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"main [data-stone-card]"),0,'no repeated product grid on homepage');
  assert.equal(await page.evaluate(selector=>document.querySelectorAll(selector).length,"[data-estimate-cart-nav]"),1,'one guest estimate cart in navigation');
  assert.equal(await page.$eval('[data-estimate-cart-count]',el=>el.textContent),'0');
  await page.$eval('[data-lux-showroom] img', img=>img.scrollIntoView({block:'center'}));
  await page.waitForFunction(()=>document.querySelector('[data-lux-showroom] img')?.naturalWidth>0);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await snapshot('01-home-desktop',true);
  for(const [legacy,canonical] of [['/shop','/cabinets/styles'],['/products','/cabinets/styles'],['/cart','/cabinets/estimate-cart']]){
    await goto(legacy);
    assert.equal(new URL(page.url()).pathname,canonical,'legacy shortcut redirects to current catalog');
  }
  await goto('/cabinets/brands/21st-century');
  await page.waitForSelector('[data-add-century-sku="B09"]:not(:disabled)');
  await page.waitForFunction(() => Object.keys(document.querySelector('[data-add-century-sku="B09"]')||{}).some(key=>key.startsWith('__reactProps')));
  assert.equal(await page.$eval('[data-add-century-sku="B09"]',el=>el.disabled),false,'Add to Cart must not be silently disabled when style is missing');
  await page.click('[data-add-century-sku="B09"]');
  await page.waitForSelector('[role="alert"]');
  assert.match(await page.$eval('[role="alert"]',el=>el.textContent),/select a door style/i);
  // The missing-style hint scrolls smoothly. Wait for a clickable, stable target.
  const firstStyle = '#century-door-styles button:not(:disabled)';
  await page.waitForSelector(firstStyle);
  await page.$eval(firstStyle, button => button.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(selector => {
    const button = document.querySelector(selector);
    const box = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2));
  }, {}, firstStyle);
  await page.click(firstStyle);
  await page.waitForFunction(()=>document.querySelector('#century-door-styles [aria-pressed="true"]'));
  await snapshot('03-door-selection-desktop');
  await page.click('[data-add-century-sku="B09"]');
  await page.waitForFunction(()=>document.querySelector('[data-estimate-cart-count]')?.textContent==='1');
  await page.waitForFunction(()=>document.querySelector('#estimate-cart')?.textContent?.includes('B09'));
  assert.ok(await page.$eval('#estimate-cart [data-cart-style-photo]', img => img.complete && img.naturalWidth > 0 && img.getAttribute('alt')?.includes('cabinet door sample')), 'selected door photo renders in estimate cart');
  assert.match(await page.$eval('#estimate-cart [data-cart-style-name]', el => el.textContent), /Avalon|Wild Wood|Aspen|Sedona|Gray Stone|Dove White Shaker|Charlton|Perla|Glacier|Sterling|Kingston|Nova|White Stone|Vista|Barley|Willow|Sierra/);
  await page.evaluate(() => [...document.querySelectorAll('#century-door-styles button')].find(el => el.textContent.includes('Vista'))?.click());
  await page.click('[data-add-century-sku="B09"]');
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===2);
  assert.ok(await page.$eval('[data-cart-style="vista"] [data-cart-style-photo]',img=>img.src.includes('/vista.')));
  assert.ok(await page.$('[data-cart-style="avalon"]'));
  await page.reload({waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===2);
  await page.$eval('[data-cart-style="avalon"] button',el=>el.click());
  await page.waitForSelector('[data-cart-style="avalon"]',{hidden:true});
  assert.equal(await page.$eval('[data-cart-style="vista"] input',el=>el.value),'1');
  if (reviewDir) {
    await page.waitForFunction(()=>document.querySelector('[data-cart-style="vista"] [data-cart-style-photo]')?.naturalWidth>0);
    const cartSection = await page.$('#estimate-cart');
    await cartSection.screenshot({path:join(reviewDir,'04-estimate-cart-desktop.png')});
  }
  await page.type('#cabinet-estimate-contact input[autocomplete="name"]','CI Test Customer');
  await page.type('#cabinet-estimate-contact input[autocomplete="email"]','ci-example@invalid.test');
  await page.type('#cabinet-estimate-contact input[autocomplete="tel"]','2025550101');
  // Simulate several high-resolution project photos without sending real files.
  await page.evaluate(async () => {
    const canvas=document.createElement('canvas');
    canvas.width=1800; canvas.height=2200;
    const ctx=canvas.getContext('2d'); ctx.fillStyle='#d4c2a5'; ctx.fillRect(0,0,1800,2200);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.9));
    const data=new DataTransfer();
    for(let i=0;i<4;i++) data.items.add(new File([blob],'large-project-photo-'+i+'.jpg',{type:'image/jpeg'}));
    const input=document.querySelector('#cabinet-estimate-contact input[type="file"]');
    input.files=data.files; input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.querySelector('#cabinet-estimate-contact')?.innerText.includes('4 file(s) ready to include.')&& !document.querySelector('#cabinet-estimate-contact button[type="submit"]')?.disabled,{timeout:30000});
  const assertUploadLayout=async()=>{
    const layout=await page.evaluate(()=>{
      const form=document.querySelector('#cabinet-estimate-contact'), uploader=form.querySelector('[data-file-uploader]'), list=form.querySelector('[data-upload-preview-list]'), submit=form.querySelector('button[type="submit"]');
      const img=list.querySelector('img'), listBox=list.getBoundingClientRect(), submitBox=submit.getBoundingClientRect(), uploaderBox=uploader.getBoundingClientRect();
      submit.scrollIntoView({block:'center'});
      const box=submit.getBoundingClientRect(), hit=document.elementFromPoint(box.left+box.width/2,box.top+box.height/2);
      return {listHeight:listBox.height,scrollable:list.scrollHeight>list.clientHeight,thumbWidth:img.getBoundingClientRect().width,thumbHeight:img.getBoundingClientRect().height,belowUploader:submitBox.top>=uploaderBox.bottom,clickable:hit===submit||submit.contains(hit)};
    });
    assert.ok(layout.listHeight<=193&&layout.scrollable&&layout.thumbWidth<=65&&layout.thumbHeight<=65&&layout.belowUploader&&layout.clickable, 'large uploads are compact and cannot obscure submit: '+JSON.stringify(layout));
  };
  assert.equal(mockUploadCount,0,'preparation did not call the signed upload endpoint');
  assert.equal(capturedMixed.length,0,'private photos are not transmitted until form submission');
  await assertUploadLayout();
  await page.setViewport({width:390,height:844});
  await assertUploadLayout();
  await page.setViewport({width:1365,height:900});
  // Compression may change the filename extension/name; select the first rendered attachment's actual control.
  await page.$eval('#cabinet-estimate-contact [data-upload-preview-list] button[aria-label^="Remove "]',button=>button.click());
  await page.waitForFunction(()=>document.querySelector('#cabinet-estimate-contact')?.innerText.includes('3 file(s) ready to include.'));
  await page.click('#cabinet-estimate-contact button[type="submit"]');
  await page.waitForFunction(()=>document.querySelector('#cabinet-estimate-contact [role="alert"]')?.textContent?.includes('cart retained'));
  assert.equal(await page.$eval('[data-cart-style="vista"] input',el=>el.value),'1','failed request leaves the cabinet cart intact');
  await page.click('#cabinet-estimate-contact button[type="submit"]');
  await page.waitForSelector('[data-estimate-result]');
  assert.match(await page.$eval('[data-estimate-result]',el=>el.textContent),/mock-cabinet-estimate/);
  assert.match(await page.$eval('[data-estimate-result]',el=>el.textContent),/notification email could not be sent/);
  assert.equal(capturedMixed.length,2);
  assert.equal(capturedMixed[0].requestId,capturedMixed[1].requestId);
  assert.equal(capturedMixed[1].items[0].styleSlug,'vista');
  assert.equal(capturedMixed[1].privatePhotos.length,3,'removed images are not included in the request');
  const prepared=validatePrivateCabinetPhotos(capturedMixed[1].privatePhotos);
  assert.equal(prepared.length,3);assert.ok(prepared.every(p=>p.width<=1600&&p.height<=1600&&p.bytes<=400*1024),'actual browser JPEGs pass the server validator');
  assert.ok(!capturedMixed[1].images,'no third-party photo links in request');
  assert.equal(mockUploadCount,0,'no external or signed upload before submission');
  assert.deepEqual(capturedMixed[0].privatePhotos,capturedMixed[1].privatePhotos,'retry retains exact prepared photos');
  for(const photo of capturedMixed[1].privatePhotos){const b=Buffer.from(photo.jpegBase64,'base64');assert.ok(b.length<=400*1024&&b[0]===255&&b[1]===216);assert.deepEqual(Object.keys(photo),['jpegBase64']);}
  assert.deepEqual(capturedMixed[1].items,[{kind:'catalog',brandSlug:'21st-century',styleSlug:'vista',sku:'B09',quantity:1}]);
  await page.reload({waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>document.querySelector('#estimate-cart')?.textContent?.includes('Your cart is empty'));
  console.log('PASS: cabinet cart refresh persistence, failure retention, honest saved notification and retry reference');
  await goto('/cabinets/brands/21st-century?style=willow#cabinet-sizes');
  await page.waitForFunction(()=>document.querySelector('#century-door-styles [aria-pressed="true"]')?.textContent?.includes('Willow'));
  await goto('/cabinets/brands');
  await assertSingleHeader(page);
  await page.waitForSelector('a[href="/cabinets/brands/bryce"]');
  assert.equal(await page.$eval('[data-ready-brand-gallery] a, [data-additional-brands] a',nodes=>nodes.length),13);
  assert.equal(await page.$eval('[data-ready-brand-gallery] [role="img"]',nodes=>nodes.length),0,'verified photo gallery contains no large blank placeholders');
  assert.equal(await page.$eval('[data-ready-brand-gallery] img',nodes=>nodes.filter(img=>getComputedStyle(img).objectFit==='contain').length),await page.$eval('[data-ready-brand-gallery] img',nodes=>nodes.length),'brand door images display uncropped');
  await snapshot('02-brands-desktop',true);
  const cards = await page.$$eval('a[href^="/cabinets/brands/"]', nodes => nodes.length);
  assert.equal(cards, 13, '13 catalog-supported manufacturers visible');
  await page.waitForFunction(() => Object.keys(document.querySelector('[data-site-category="CABINETS"]') || {}).some(key => key.startsWith('__reactProps')));
  await page.click('[data-site-category="CABINETS"]');
  await page.waitForSelector('[role="dialog"][data-state="open"] a[href="/cabinets/brands"]', {visible:true});
  await page.keyboard.press('Escape');
  await page.click('[data-site-category="COUNTERTOPS"]');
  await page.waitForSelector('a[href="/countertops/supplier-catalog"]', {visible:true});
  const stoneMenu = await page.$$eval('[role="dialog"] a[href^="/countertops/supplier-catalog"]', links => links.map(link => ({ name: link.textContent.trim(), material: new URL(link.href).searchParams.get('material') })));
  const materials = ['Granite','Marble','Quartz','Quartzite','Porcelain','Soapstone','Travertine','Dolomite','Limestone','Basalt','Engineered Marble','Mineral Surfaces','Ultracompact Surfaces','Natural Stone','Semi-Precious Stone','Calcite','Onyx','Slate'];
  assert.deepEqual(stoneMenu, [{name:'View All Countertops',material:null}, ...materials.map(material => ({name:material,material}))], 'desktop menu contains all 18 material types without duplicates');
  await page.click('a[href="/countertops/supplier-catalog?material=Granite"]');
  const assertMaterial = async material => {
    await page.waitForFunction(expected => {
      const cards = [...document.querySelectorAll('[data-stone-card]')];
      return location.pathname === '/countertops/supplier-catalog' &&
        new URLSearchParams(location.search).get('material') === expected &&
        document.querySelector('#stone-material')?.value === expected &&
        document.querySelector('main h1')?.textContent.trim() === expected + ' Countertops' &&
        cards.length > 0 && cards.every(card => card.dataset.stoneMaterial === expected);
    }, {timeout:20000}, material);
  };
  await assertMaterial('Granite');
  await page.click('[data-site-category="COUNTERTOPS"]');
  await page.waitForSelector('a[href="/countertops/supplier-catalog?material=Marble"]', {visible:true});
  await page.click('a[href="/countertops/supplier-catalog?material=Marble"]');
  await assertMaterial('Marble');
  await page.click('[data-site-category="COUNTERTOPS"]');
  await page.waitForSelector('a[href="/countertops/supplier-catalog"]', {visible:true});
  await page.click('a[href="/countertops/supplier-catalog"]');
  const assertAllMaterials = async () => {
    await page.waitForFunction(() => location.pathname === '/countertops/supplier-catalog' &&
      !location.search && document.querySelector('#stone-material')?.value === '' &&
      document.querySelector('main h1')?.textContent.trim() === 'Countertops' &&
      document.querySelector('main')?.innerText.includes('1,499 listings across 18 subcategories') &&
      document.querySelectorAll('[data-stone-subcategory]').length === 18, {timeout:20000});
  };
  await assertAllMaterials();
  const subcategories = await page.$$eval('[data-stone-subcategory]', sections => sections.map(section => ({
    material: section.dataset.stoneSubcategory,
    count: Number(section.querySelector('p').textContent.replace(/[^0-9]/g, '')),
    cards: [...section.querySelectorAll('[data-stone-card]')].map(card => card.dataset.stoneMaterial),
    target: new URL(section.querySelector('[data-stone-subcategory-link]').href).searchParams.get('material'),
  })));
  assert.deepEqual(subcategories.map(group => group.material), materials);
  assert.equal(subcategories.reduce((sum, group) => sum + group.count, 0), 1499);
  assert.ok(subcategories.every(group => group.cards.length > 0 && group.cards.length <= 4 && group.cards.every(material => material === group.material) && group.target === group.material));
  await page.click('[data-stone-subcategory="Granite"] [data-stone-subcategory-link]');
  await assertMaterial('Granite');
  await page.goBack({waitUntil:'domcontentloaded',timeout:20000});
  await assertAllMaterials();
  await page.select('#stone-material', 'Mineral Surfaces');
  await assertMaterial('Mineral Surfaces');
  await page.goBack({waitUntil:'domcontentloaded',timeout:20000});
  await assertAllMaterials();
  await goto('/category/countertops/quartzite');
  await assertMaterial('Quartzite');
  await goto('/category/countertops');
  await assertAllMaterials();
  await goto('/category/cabinets');
  await page.waitForFunction(() => location.pathname === '/cabinets/brands');
  await goto('/products/cabinets');
  await page.waitForFunction(() => location.pathname === '/cabinets/brands');
  await goto('/cabinets/brands/bryce');
  await assertSingleHeader(page);
  const bryceQuoteLink = 'a[href*="brand=bryce"][href*="style=white-shaker"][href*="help=1"]';
  await page.waitForSelector(bryceQuoteLink,{visible:true});
  await page.$eval(bryceQuoteLink,link=>link.click());
  await page.waitForFunction(()=>location.pathname==='/cabinets/estimate-cart'&&location.search.includes('brand=bryce'));
  await page.waitForFunction(()=>document.body.innerText.includes('Preferred brand: Bryce Cabinetry')&&document.body.innerText.includes('White Shaker'));
  await page.type('#cabinet-estimate-contact input[autocomplete="name"]','CI Test Customer');
  await page.type('#cabinet-estimate-contact input[autocomplete="email"]','ci-example@invalid.test');
  await page.type('#cabinet-estimate-contact input[autocomplete="tel"]','2025550101');
  await page.waitForSelector('#cabinet-estimate-contact button[type="submit"]:not(:disabled)');
  await page.$eval('#cabinet-estimate-contact button[type="submit"]',el=>el.click());
  await page.waitForSelector('[data-estimate-result]');
  assert.equal(capturedMixed.at(-1).mode,'help');assert.equal(capturedMixed.at(-1).privatePhotos.length,0);
  assert.equal(capturedMixed.at(-1).preference.brandSlug,'bryce');
  assert.equal(capturedMixed.at(-1).preference.styleSlug,'white-shaker');
  assert.equal(capturedMixed.at(-1).email,'ci-example@invalid.test');

  await page.setViewport({width: 390, height: 844, isMobile: true, hasTouch: true});
  await goto('/cabinets/brands');
  await assertSingleHeader(page);
  await page.waitForSelector('button[aria-label="Open navigation menu"]');
  await snapshot('05-brands-mobile');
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
  const stoneToggle = '[role="dialog"] button[aria-label="Toggle COUNTERTOPS submenu"]';
  await page.waitForFunction(selector => [...document.querySelectorAll(selector)].some(el => el.getClientRects().length > 0), {timeout:20000}, stoneToggle);
  const clickedStoneToggle = await page.evaluate(selector => {
    const el = [...document.querySelectorAll(selector)].find(el => el.getClientRects().length > 0);
    if (!el) return false;
    el.scrollIntoView({block:'center'});
    el.click();
    return true;
  }, stoneToggle);
  assert.ok(clickedStoneToggle, 'mobile countertop submenu toggle is visible');
  await page.waitForSelector('[role="dialog"] ul a[href="/countertops/supplier-catalog"]', {visible:true});
  const mobileStoneMenu = await page.$$eval('[role="dialog"] ul a[href^="/countertops/supplier-catalog"]', links => links.map(link => ({name:link.textContent.trim(),material:new URL(link.href).searchParams.get('material')})));
  assert.deepEqual(mobileStoneMenu, stoneMenu, 'mobile menu matches desktop');
  const clickedSlate = await page.evaluate(() => {
    const link = [...document.querySelectorAll('[role="dialog"] a[href="/countertops/supplier-catalog?material=Slate"]')].find(el => el.getClientRects().length > 0);
    if (!link) return false;
    link.scrollIntoView({block:'center'});
    link.click();
    return true;
  });
  assert.ok(clickedSlate, 'mobile Slate link is accessible in the scrollable drawer');
  await assertMaterial('Slate');
  await page.setViewport({width:1365,height:900});
  await goto('/countertops/supplier-catalog');
  await assertSingleHeader(page);
  assert.equal(await page.$eval('main h1', h => h.textContent.trim()), 'Countertops');
  await page.waitForSelector('article img[alt*="catalog photo"]');
  await page.waitForFunction(() => document.querySelector('article img')?.naturalWidth > 0);
  assert.ok(await page.$eval('article img', img => img.src.startsWith('https://')));
  await page.waitForFunction(() => {
    const el = document.querySelector('#stone-search');
    return el && Object.keys(el).some(key => key.startsWith('__reactProps'));
  });
  await assertUniformStoneCards(page);
  await page.click('[data-stone-more]');
  await page.waitForSelector('[role="dialog"]', {visible:true});
  assert.ok(await page.$eval('[role="dialog"]', el => el.innerText.includes('Supplier location') && el.innerText.includes('Get Quote') && el.querySelector('img') && getComputedStyle(el.querySelector('img')).objectFit === 'contain'));
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  await page.waitForFunction(() => document.activeElement?.hasAttribute('data-stone-more'));
  const firstPhotoSrc = await page.$eval('[data-stone-photo] img', img => img.src);
  assert.equal(firstPhotoSrc, 'https://cdn.msisurfaces.com/images/colornames/absolute-black-granite.jpg');
  const expectedSlab = 'https://cdn.msisurfaces.com/images/colornames/fullslab/absolute-black-granite.jpg';
  const tileWidth = await page.$eval('[data-stone-card]', card => card.getBoundingClientRect().width);
  await page.click('[data-stone-photo]');
  await page.waitForSelector('[role="dialog"] [data-stone-photo-viewer] img', {visible:true});
  await page.waitForFunction(() => document.querySelector('[data-stone-photo-viewer] img')?.naturalWidth > 0);
  assert.ok(await page.$eval('[role="dialog"]', (dialog, src, cardWidth) => {
    const image = dialog.querySelector('[data-stone-photo-viewer] img');
    return image?.src === src && getComputedStyle(image).objectFit === 'contain' &&
      dialog.getBoundingClientRect().width > cardWidth * 2 &&
      image.getBoundingClientRect().height <= window.innerHeight * .75 &&
      !dialog.innerText.includes('Supplier location');
  }, expectedSlab, tileWidth), 'photo click opens a larger uncropped original image, distinct from details');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  await page.waitForFunction(() => document.activeElement?.hasAttribute('data-stone-photo'));
  // A missing full-slab asset must gracefully fall back to the matched close-up.
  await page.select('#stone-supplier', 'MSI Surfaces');
  await page.type('#stone-search', 'African Rainbow', {delay:20});
  await page.waitForFunction(() => document.querySelector('[data-stone-name]')?.textContent.trim() === 'African Rainbow');
  await page.click('[data-stone-photo]');
  await page.waitForSelector('[role="dialog"] [data-stone-photo-viewer] img', {visible:true});
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-stone-photo-viewer] img');
    return img?.src === 'https://cdn.msisurfaces.com/images/colornames/african-rainbow-granite.jpg' && img.naturalWidth > 0;
  });
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  await clickByText('button', 'Clear filters');
  await page.waitForFunction(() => document.querySelector('#stone-search')?.value === '');
  await page.select('#stone-supplier', 'Cosmos Surfaces');
  await page.waitForFunction(() => [...document.querySelectorAll('main article')].length > 0 &&
    [...document.querySelectorAll('main article')].every(art => art.querySelector('button')?.getAttribute('aria-label')?.includes('Cosmos Surfaces')));
  await page.click('#stone-search');
  await page.type('#stone-search','Calacatta Silver SJ CQ 3CM', {delay:20});
  await page.waitForFunction(() => [...document.querySelectorAll('[data-stone-name]')].some(h => h.textContent.trim() === 'Calacatta Silver SJ CQ 3CM'));
  const missing = await page.evaluate(() => {
    const name = [...document.querySelectorAll('[data-stone-name]')].find(h => h.textContent.trim() === 'Calacatta Silver SJ CQ 3CM');
    return name?.closest('article')?.innerText.includes('Supplier photo not available');
  });
  assert.ok(missing);
  await page.evaluate(() => [...document.querySelectorAll('[data-stone-card]')].find(card => card.innerText.includes('Calacatta Silver SJ CQ 3CM'))?.querySelector('[data-stone-photo]')?.click());
  await page.waitForSelector('[role="dialog"] [data-stone-photo-viewer]', {visible:true});
  assert.ok(await page.$eval('[data-stone-photo-viewer]', el => el.innerText.includes('Supplier photo not available')));
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  await page.evaluate(() => [...document.querySelectorAll('[data-stone-card]')].find(card => card.innerText.includes('Calacatta Silver SJ CQ 3CM'))?.querySelector('[data-stone-more]')?.click());
  await page.waitForSelector('[role="dialog"] a[href^="/quote?"]', {visible:true});
  assert.ok(await page.$eval('[role="dialog"] a[href^="/quote?"]', el => el.href.includes('productName=')));
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  await page.setViewport({width:390,height:844,isMobile:true});
  await goto('/countertops/supplier-catalog');
  await assertSingleHeader(page);
  assert.equal(await page.$eval('main h1', h => h.textContent.trim()), 'Countertops');
  await page.waitForSelector('article img[alt*="catalog photo"]');
  await assertUniformStoneCards(page);
  assert.ok(await page.evaluate(() => document.querySelector('main').scrollWidth <= window.innerWidth + 2));
  await page.waitForFunction(() => {
    const el = document.querySelector('[data-stone-photo]');
    return el && Object.keys(el).some(key => key.startsWith('__reactProps'));
  });
  await page.click('[data-stone-photo]');
  await page.waitForSelector('[role="dialog"] [data-stone-photo-viewer] img', {visible:true});
  assert.ok(await page.$eval('[role="dialog"]', dialog => {
    const image = dialog.querySelector('[data-stone-photo-viewer] img');
    const box = dialog.getBoundingClientRect();
    return getComputedStyle(image).objectFit === 'contain' && box.width <= window.innerWidth &&
      image.getBoundingClientRect().width <= box.width && image.getBoundingClientRect().height <= window.innerHeight * .75;
  }), 'uncropped photo viewer fits on mobile');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[role="dialog"]', {hidden:true});
  const cardQuote = await page.$eval('[data-stone-quote]', el => new URL(el.href).searchParams.get('productName'));
  assert.ok(cardQuote);
  await page.click('[data-stone-quote]');
  await page.waitForFunction(expected => location.pathname === '/quote' && new URLSearchParams(location.search).get('productName') === expected, {timeout:20000}, cardQuote);
  await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
  await goto('/cabinets/brands/jk?style=e-series-dove#cabinet-sizes');
  await page.waitForSelector('[data-add-jk-sku="B30"]:not(:disabled)');
  await page.$eval('[data-add-jk-sku="B30"]',el=>el.click());
  await page.waitForSelector('[data-cart-brand="jk"]');
  assert.ok(await page.$eval('[data-cart-brand="jk"] [data-cart-style-photo]',img=>img.src.includes('e-series-dove.webp')));
  const brandSlugs=['21st-century','adornus','bryce','cabinetsall','cnc','craft','ecowood-usa','fabuwood','forevermore','golden-home','jk','k2-kitchen','vita'];
  for(const slug of brandSlugs){
    await goto('/cabinets/brands/'+slug);
    await page.waitForSelector('[data-build-cabinet-estimate="'+slug+'"]');
    await page.waitForSelector('#cabinet-sizes');
  }
  await goto('/cabinets/brands/vita?style=emerald-white#cabinet-sizes');
  await page.waitForSelector('[data-add-brand-sku="CI-TEST-SKU"]:not(:disabled)');
  await page.$eval('[data-add-brand-sku="CI-TEST-SKU"]',el=>el.click());
  await page.waitForSelector('[data-cart-brand="vita"]');
  await page.waitForSelector('[data-cart-brand="jk"]');
  await goto('/cabinets/brands/adornus?style=essential-series-fresno#cabinet-sizes');
  await page.waitForSelector('[data-add-brand-sku="essential:CI-WALL"]:not(:disabled)');
  assert.equal(await page.$('[data-add-brand-sku="metropolitan:CI-WALL"]'),null);
  await page.$eval('[data-add-brand-sku="essential:CI-WALL"]',el=>el.click());
  await page.waitForSelector('[data-cart-style="essential-series-fresno"]');
  await page.evaluate(()=>[...document.querySelectorAll('#century-door-styles button')].find(el=>el.textContent.includes('Shaker'))?.click());
  await page.waitForSelector('[data-add-brand-sku="metropolitan:CI-WALL"]');
  assert.equal(await page.$('[data-add-brand-sku="essential:CI-WALL"]'),null);
  await page.$eval('[data-add-brand-sku="metropolitan:CI-WALL"]',el=>el.click());
  await page.waitForSelector('[data-cart-style="metropolitan-series-shaker"]');
  assert.match(await page.$eval('[data-cart-style="essential-series-fresno"]',el=>el.innerText),/13 D/);
  assert.match(await page.$eval('[data-cart-style="metropolitan-series-shaker"]',el=>el.innerText),/12 D/);
  await goto('/cabinets/brands/cnc#cabinet-sizes');
  await page.waitForSelector('[data-add-measured-cabinet]:not(:disabled)');
  // CNC now has actual catalog door styles. An unselected customer can choose help explicitly.
  await clickByText('[data-manual-estimate="cnc"] fieldset button','Help me choose a door style');
  await page.waitForFunction(()=>[...document.querySelectorAll('[data-manual-estimate="cnc"] fieldset button[aria-pressed="true"]')].some(el=>el.textContent.includes('Help me choose')));
  assert.match(await page.$eval('[data-manual-estimate="cnc"] fieldset button[aria-pressed="true"]',el=>el.textContent),/Help me choose/);
  await page.select('[data-manual-type]','Wall cabinet');
  for(const [dimension,value] of [['width','30'],['height','42'],['depth','12']])await page.type('[data-manual-dimension="'+dimension+'"]',value);
  await page.$eval('[data-add-measured-cabinet]',el=>el.click());
  await page.waitForSelector('[data-manual-cart-line]');
  await goto('/cabinets/estimate-cart');
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===5);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===5);
  assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=window.innerWidth+2));
  assert.match(await page.$eval('[data-manual-cart-line]',el=>el.innerText),/W 30 in/);
  await page.click('[data-add-vanity]');
  await page.type('#estimate-cart input[name="width"]','36');
  await page.click('[data-save-vanity]');
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===6);
  await page.click('[data-add-stone]');
  await page.waitForSelector('[data-stone-search]',{visible:true});
  await page.type('[data-stone-search]','African Rainbow');
  await page.waitForFunction(()=>document.querySelector('[data-pick-stone]')?.textContent.includes('African Rainbow'));
  await page.waitForSelector('[data-pick-stone]');
  await page.click('[data-pick-stone]');
  await page.waitForSelector('[data-cart-brand="countertops"]');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelectorAll('[data-mixed-cart-line]').length===7);
  assert.match(await page.$eval('#estimate-cart',el=>el.innerText),/Vanity cabinet/);
  assert.match(await page.$eval('[data-cart-brand="countertops"]',el=>el.innerText),/African Rainbow/);
  assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=window.innerWidth+2));
  const form='#cabinet-estimate-contact';
  await page.type(form+' input[autocomplete="name"]','CI Mixed Customer');
  await page.type(form+' input[autocomplete="email"]','ci-mixed@example.test');
  await page.type(form+' input[autocomplete="tel"]','2025550101');
  await page.$eval(form+' button[type="submit"]',el=>el.click());
  await page.waitForFunction(()=>document.querySelector('#cabinet-estimate-contact [role="alert"]')?.textContent.includes('Mock database failure'));
  assert.equal(await page.$$eval('[data-mixed-cart-line]',nodes=>nodes.length),7);
  await page.$eval(form+' button[type="submit"]',el=>el.click());
  await page.waitForSelector('[data-estimate-result]');
  const mixed=capturedMixed.filter(p=>p.items.some(i=>i.brandSlug==='cnc'));
  assert.equal(mixed.length,2);assert.equal(mixed[0].requestId,mixed[1].requestId);
  assert.equal(mixed[1].items.length,7);assert.equal(new Set(mixed[1].items.map(i=>i.brandSlug)).size,5);
  assert.ok(mixed[1].items.some(i=>i.category==='Countertop'&&i.stoneKey));
  assert.ok(mixed[1].items.some(i=>i.category==='Vanity cabinet'&&i.width===36));
  assert.ok(mixed[1].items.some(i=>i.kind==='manual'&&i.brandSlug==='cnc'&&i.width===30));
  assert.ok(!/priceCents|dealerCost|"display"/i.test(JSON.stringify(mixed)));
  await page.waitForFunction(()=>document.querySelector('#estimate-cart')?.innerText.includes('Your cart is empty'));
  await goto('/cabinets/estimate-cart?help=1&brand=jk');
  await page.waitForSelector('[data-request-help][aria-pressed="true"]');
  await page.type(form+' input[autocomplete="name"]','CI Help Customer');
  await page.type(form+' input[autocomplete="email"]','ci-help@example.test');
  await page.type(form+' input[autocomplete="tel"]','2025550101');
  await page.type(form+' textarea','Need help measuring.');
  await page.evaluate(async () => {
    const canvas=document.createElement('canvas');canvas.width=600;canvas.height=400;
    canvas.getContext('2d').fillRect(0,0,600,400);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg'));
    const transfer=new DataTransfer();transfer.items.add(new File([blob],'synthetic-help.jpg',{type:'image/jpeg'}));
    const input=document.querySelector('#cabinet-estimate-contact input[type="file"]');input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
  });
  await page.waitForFunction(()=>document.querySelector('#cabinet-estimate-contact')?.innerText.includes('1 file(s) ready to include.'));
  await page.waitForSelector(form+' button[type="submit"]:not(:disabled)');
  await page.$eval(form+' button[type="submit"]',el=>el.click());
  await page.waitForSelector('[data-estimate-result]');
  assert.equal(capturedMixed.at(-1).mode,'help');assert.equal(capturedMixed.at(-1).privatePhotos.length,1);
  assert.equal(capturedMixed.at(-1).items.length,0);
  assert.equal(capturedMixed.at(-1).preference.brandSlug,'jk');
  assert.equal(validatePrivateCabinetPhotos(capturedMixed.at(-1).privatePhotos).length,1);
  console.log('PASS: all 13 estimate entry points; catalog and manual selections across brands in one cart; retry, refresh and unknown-size form');
  // Cross-brand finder passes a verified style/finish to the shared cart;
  // the mock detailed catalog omits SOHO, so its selected finish must survive in manual mode.
  await page.setViewport({width:1365,height:900,isMobile:false});
  await goto('/cabinets/brands');
  await page.click('main a[href="/cabinets/styles"]');
  await page.waitForFunction(() => location.pathname === '/cabinets/styles');
  await page.waitForFunction(() => {
    const select = document.querySelector('#finder-brand');
    return select && Object.keys(select).some(key => key.startsWith('__reactProps'));
  });
  await page.select('#finder-brand','adornus');
  await page.select('#finder-collection','Alusso Series');
  await page.select('#finder-door','SOHO');
  await page.select('#finder-color','White');
  await page.select('#finder-finish','Sunny White (Matte)');
  await page.waitForFunction(() => document.querySelectorAll('[data-cabinet-result]').length === 1);
  const finderSize = await page.$eval('[data-cabinet-result] a[href*="#cabinet-sizes"]',link=>link.href);
  const finderUrl = new URL(finderSize);
  assert.equal(finderUrl.pathname,'/cabinets/brands/adornus');
  assert.equal(finderUrl.searchParams.get('style'),'alusso-series-soho');
  assert.equal(finderUrl.searchParams.get('finish'),'Sunny White (Matte)');
  const finderHelp=await page.$eval('[data-cabinet-result] a[href^="/cabinets/estimate-cart?"]',link=>link.href);
  assert.equal(new URL(finderHelp).searchParams.get('finish'),'Sunny White (Matte)');
  await page.click('[data-cabinet-result] a[href*="#cabinet-sizes"]');
  await page.waitForSelector('[data-manual-estimate="adornus"]');
  await page.waitForFunction(() => document.querySelector('[data-manual-estimate] button[aria-pressed="true"]')?.textContent.includes('SOHO'));
  assert.equal(await page.$eval('[data-manual-estimate] select:not([data-manual-type])',el=>el.value),'Sunny White (Matte)');
  await page.waitForSelector('[data-add-measured-cabinet]:not(:disabled)');
  await page.type('[data-manual-code]','CI-FINDER-CODE');
  await page.$eval('[data-add-measured-cabinet]',el=>el.click());
  await page.waitForSelector('[data-cart-style="alusso-series-soho"]');
  assert.match(await page.$eval('[data-cart-style="alusso-series-soho"]',el=>el.innerText),/Sunny White \(Matte\)/);
  await goto('/cabinets/estimate-cart');
  await page.waitForSelector('[data-cart-style="alusso-series-soho"]');
  assert.match(await page.$eval('[data-cart-style="alusso-series-soho"]',el=>el.innerText),/Sunny White \(Matte\)/);
  await goto('/cabinets/styles');
  await page.waitForFunction(() => Object.keys(document.querySelector('#finder-brand')||{}).some(key=>key.startsWith('__reactProps')));
  await clickByText('button','Reset all filters');
  await page.type('#cabinet-search','white shaker');
  await page.waitForFunction(() => document.querySelectorAll('[data-cabinet-result]').length === 2);
  assert.ok(await page.$eval('[data-cabinet-result-count]',el=>el.innerText.includes('2 door options')));
  assert.ok(await page.$eval('[data-cabinet-result] a[href*="cabinet-sizes"]',el=>el.href.includes('style=dove-white-shaker')));
  await page.setViewport({width:390,height:844,isMobile:true});
  assert.ok(await page.evaluate(() => document.querySelector('main').scrollWidth <= window.innerWidth + 2),'finder fits on mobile');
  await clickByText('button','Reset all filters');
  await page.select('#finder-brand','cnc');
  await page.waitForFunction(() => document.querySelector('[data-cabinet-result-count]')?.innerText.includes('54 door options'));
  await page.select('#finder-door','Dover');
  await page.waitForFunction(()=>document.querySelectorAll('[data-cabinet-result]').length===2);
  assert.ok(await page.$eval('main',el=>el.innerText.includes('D10 - White')));
  await clickByText('button','Reset all filters');
  await page.select('#finder-brand','craft');
  await page.waitForFunction(() => document.querySelector('[data-cabinet-result-count]')?.innerText.includes('0 door options'));
  assert.ok(await page.$eval('main',el=>el.innerText.includes('door catalog is not yet available online')));
  await clickByText('button','Clear filters');
  await page.waitForFunction(() => document.querySelectorAll('[data-cabinet-result]').length > 2);
  console.log('PASS: unified cabinet style finder, selection, cart persistence and desktop/mobile uniform supplier cards, visible quote actions, distinct full-photo viewer, three-dot details, photo fallback, cabinet redirects, style prefill and mocked quote flow');
} finally {
  await page.close();
  await browser.close();
}
