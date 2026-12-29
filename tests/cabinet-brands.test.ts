import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cabinetBrands, cabinetQuoteHref, cabinetSelection, cabinetSelectionText } from '../lib/cabinet-brands';
import { cabinetMenu, withCabinetMenu } from '../lib/cabinet-navigation';
import { cabinetDoorOptions, cabinetColorFamily, filterCabinetDoors, cabinetFinderLinks, catalogHasFinderSelection } from '../lib/cabinet-style-finder';

test('catalog-supported manufacturers are unique and alphabetically ordered', () => {
  assert.equal(cabinetBrands.length, 13);
  assert.deepEqual(cabinetBrands.map(b => b.name), [...cabinetBrands.map(b => b.name)].sort((a,b) => a.localeCompare(b, 'en', { numeric: true })));
  assert.equal(new Set(cabinetBrands.map(b => b.slug)).size, cabinetBrands.length);
});

test('legacy cabinet menu destinations are preserved', () => {
  const existing = [
    { name: 'Vanity Cabinets', href: '/category/cabinets/vanities' },
    { name: 'Custom Cabinets', href: '/category/cabinets/custom' },
    { name: 'Stock & Semi-Custom Cabinets', href: '/category/cabinets/stock' },
    { name: 'Other Existing Link', href: '/category/cabinets/other' },
  ];
  const items = cabinetMenu('/category/cabinets', existing);
  assert.deepEqual(items.map(i => i.name), ['View All Cabinets', 'Shop by Brand', 'Custom Cabinets', 'Stock & Semi-Custom Cabinets', 'Vanity Cabinets', 'Other Existing Link']);
  assert.deepEqual(items.map(i => i.href), ['/category/cabinets', '/cabinets/brands', '/category/cabinets/custom', '/category/cabinets/stock', '/category/cabinets/vanities', '/category/cabinets/other']);
  assert.deepEqual(withCabinetMenu(withCabinetMenu([{name:'CABINETS', href:'/category/cabinets', submenu:existing}])), withCabinetMenu([{name:'CABINETS', href:'/category/cabinets', submenu:existing}]));
});

test('Bryce White Shaker quote selection survives querystring', () => {
  const bryce = cabinetBrands.find(b => b.slug === 'bryce');
  assert.ok(bryce);
  const white = bryce.styles.find(s => s.slug === 'white-shaker');
  assert.ok(white);
  const href = cabinetQuoteHref(bryce,white);
  const params = new URL(href, 'https://isolated.test').searchParams;
  const selected = cabinetSelection(params.get('cabinetBrand'), params.get('cabinetStyle'));
  assert.ok(selected);
  assert.match(cabinetSelectionText(selected), /Cabinet brand: Bryce Cabinetry/);
  assert.match(cabinetSelectionText(selected), /Door style: White Shaker/);
});

test('Fabuwood collection names are grouped under one manufacturer', () => {
  const fabuwood = cabinetBrands.find(b => b.slug === 'fabuwood');
  assert.deepEqual(fabuwood?.collections, ['Allure', 'Quest', 'Frameless Illume', 'Frameless Ovela']);
  assert.equal(fabuwood?.styles.length, 14);
});

test('invalid manufacturer and style are not invented', () => {
  assert.equal(cabinetSelection('unknown',null), undefined);
  assert.equal(cabinetSelection('bryce','unknown')?.style, undefined);
});


test('2026 21st Century catalog door names and codes remain available without list prices', () => {
  const brand = cabinetBrands.find(b => b.slug === '21st-century');
  assert.ok(brand);
  assert.equal(brand.styles.length, 17);
  assert.equal(new Set(brand.styles.map(style => style.code)).size, 17);
  assert.equal(brand.styles.find(style => style.code === 'DS')?.name, 'Dove White Shaker');
  assert.equal(brand.styles.find(style => style.code === 'WH')?.name, 'White Stone');
  const selection = cabinetSelection('21st-century', 'dove-white-shaker');
  assert.ok(selection);
  assert.match(cabinetSelectionText(selection), /Style code: DS/);
  assert.ok(!('price' in brand.styles[0]));
});


test('VITA 2026 catalog includes nine Emerald and Trillion door style/finish options without prices', () => {
  const vita = cabinetBrands.find(brand => brand.slug === 'vita');
  assert.ok(vita);
  assert.deepEqual(vita.collections, ['Emerald', 'Trillion']);
  assert.deepEqual(vita.styles.map(style => style.name), ["Emerald White","Emerald Dove","Emerald Gray","Emerald Blue","Emerald Stone","Emerald Natural","Emerald Pebble","Trillion White","Trillion Gray"]);
  assert.equal(vita.styles.filter(style => style.collection === 'Emerald').length, 7);
  assert.equal(vita.styles.filter(style => style.collection === 'Trillion').length, 2);
  assert.ok(vita.styles.every(style => !('price' in style) && !('cost' in style)));
  const quote = new URL(cabinetQuoteHref(vita, vita.styles.find(style => style.slug === 'emerald-stone')), 'https://isolated.test');
  const selected = cabinetSelection(quote.searchParams.get('cabinetBrand'), quote.searchParams.get('cabinetStyle'));
  assert.ok(selected);
  assert.match(cabinetSelectionText(selected), /Cabinet brand: Vita Cabinetry/);
  assert.match(cabinetSelectionText(selected), /Collection: Emerald/);
  assert.match(cabinetSelectionText(selected), /Door style: Emerald Stone/);
});


test('J&K VA Spring 2026 door styles and codes are price-free and quote-selectable', () => {
  const jk = cabinetBrands.find(brand => brand.slug === 'jk');
  assert.ok(jk);
  assert.deepEqual(jk.collections, ['S-Series', 'B-Series', 'E-Series']);
  assert.equal(jk.styles.length, 8);
  assert.deepEqual(jk.styles.map(style => style.code), ['S8', 'B5', 'B6', 'B7', 'B8', 'E1', 'E2', 'E3']);
  assert.ok(jk.styles.every(style => !('price' in style) && !('cost' in style)));
  const quote = new URL(cabinetQuoteHref(jk, jk.styles.find(style => style.code === 'E3')), 'https://isolated.test');
  const selection = cabinetSelection(quote.searchParams.get('cabinetBrand'), quote.searchParams.get('cabinetStyle'));
  assert.ok(selection);
  assert.match(cabinetSelectionText(selection), /Cabinet brand: J&K Cabinetry/);
  assert.match(cabinetSelectionText(selection), /Collection: E-Series/);
  assert.match(cabinetSelectionText(selection), /Style code: E3/);
});


test('Adornus four specbooks supply distinct series and door styles without prices', () => {
 const adornus = cabinetBrands.find(b => b.slug === 'adornus');
 assert.ok(adornus);
 assert.deepEqual(adornus.collections, ['Alusso Series','Designer Series','Essential Series','Metropolitan Series']);
 assert.equal(adornus.styles.length, 20);
 assert.equal(new Set(adornus.styles.map(s => s.slug)).size, adornus.styles.length);
 assert.ok(adornus.styles.every(s => !('price' in s) && !('cost' in s)));
 const alusso = adornus.styles.find(s => s.slug === 'alusso-series-soho');
 assert.ok(alusso);
 assert.equal(alusso.finishes?.length,23);
 const chosen = adornus.styles.find(s => s.slug === 'metropolitan-series-shaker');
 const href = new URL(cabinetQuoteHref(adornus, chosen),'https://isolated.test');
 const selection = cabinetSelection(href.searchParams.get('cabinetBrand'),href.searchParams.get('cabinetStyle'));
 assert.ok(selection);
 assert.match(cabinetSelectionText(selection),/Collection: Metropolitan Series/);
 assert.match(cabinetSelectionText(selection),/Door style: Shaker/);
});

test('cabinet photo data stays price-free and maps exact styles', () => {
  const featuredBrands = ['adornus', 'fabuwood', 'jk', 'vita'];
  for (const slug of featuredBrands) {
    const brand = cabinetBrands.find(item => item.slug === slug);
    assert.ok(brand, slug + ' is present');
    assert.ok(brand.image?.startsWith('/images/cabinets/'), slug + ' has a self-hosted photo URL');
  }
  assert.ok(cabinetBrands.every(brand => !('price' in brand) && !('cost' in brand)));
  assert.ok(cabinetBrands.every(brand => brand.styles.every(style => !('price' in style) && !('cost' in style))));
  const vita = cabinetBrands.find(brand => brand.slug === 'vita');
  assert.ok(vita?.styles.find(style => style.slug === 'emerald-white')?.image);
  assert.equal(vita?.styles.find(style => style.slug === 'emerald-gray')?.image, '/images/cabinets/vita/emerald-gray.webp');
  const jk = cabinetBrands.find(brand => brand.slug === 'jk');
  assert.ok(jk?.styles.find(style => style.slug === 'e-series-dove')?.image);
  const adornus = cabinetBrands.find(brand => brand.slug === 'adornus');
  assert.ok(adornus?.styles.find(style => style.slug === 'essential-series-fresno')?.image);
});

test('Adornus finish selection carries into a quote and rejects unlisted finishes', () => {
  const brand = cabinetBrands.find(b => b.slug === 'adornus');
  assert.ok(brand);
  const style = brand.styles.find(s => s.slug === 'alusso-series-soho');
  assert.ok(style);
  const selectedFinish = 'Tortora (Matte)';
  const url = new URL(cabinetQuoteHref(brand, style, selectedFinish), 'https://isolated.test');
  assert.equal(url.searchParams.get('cabinetFinish'), selectedFinish);
  const selected = cabinetSelection(url.searchParams.get('cabinetBrand'), url.searchParams.get('cabinetStyle'), url.searchParams.get('cabinetFinish'));
  assert.ok(selected);
  assert.match(cabinetSelectionText(selected), /Finish: Tortora \(Matte\)/);
  const invalid = cabinetSelection('adornus', 'alusso-series-soho', 'Not a real finish');
  assert.ok(invalid);
  assert.doesNotMatch(cabinetSelectionText(invalid), /Not a real finish/);
  assert.ok(!cabinetQuoteHref(brand, style, 'Not a real finish').includes('cabinetFinish='));
});


test('Fabuwood 2026 source catalog publishes fourteen current door styles with verified named finishes',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='fabuwood')!;
  assert.equal(brand.styles.length,14);
  assert.equal(brand.styles.flatMap(s=>s.finishes??[]).length,233);
  const galaxy=brand.styles.find(s=>s.slug==='allure-galaxy')!;
  assert.ok(galaxy.finishes?.includes('Dove'));
  assert.equal(cabinetSelection('fabuwood',galaxy.slug,'Dove')?.finish,'Dove');
  assert.equal(cabinetSelection('fabuwood',galaxy.slug,'unknown')?.finish,undefined);
  assert.ok(brand.styles.every(s=>!('price' in s)&&!('cost' in s)));
});
test('CNC 2026 source catalog publishes sixteen styles and 54 exact finish choices',()=>{
  const brand=cabinetBrands.find(b=>b.slug==='cnc')!;
  assert.equal(brand.styles.length,16);
  assert.equal(brand.styles.flatMap(s=>s.finishes??[]).length,54);
  assert.equal(cabinetSelection('cnc','dover','D10 - White')?.finish,'D10 - White');
  assert.equal(cabinetSelection('cnc','dover','unknown')?.finish,undefined);
});


test('All eight approved J&K VA cabinet door photos map to their own local assets', () => {
 const brand = cabinetBrands.find(b=>b.slug==='jk');
 assert.ok(brand);
 assert.equal(brand.styles.length,8);
 for (const style of brand.styles) {
   assert.equal(style.image,'/images/cabinets/jk/'+style.slug+'.webp');
   assert.ok(!('price' in style) && !('cost' in style));
 }
});


test('VITA catalog provides exact photos for every listed door style without prices', () => {
  const vita = cabinetBrands.find(brand => brand.slug === 'vita');
  assert.ok(vita, 'VITA manufacturer must exist');
  assert.equal(vita.styles.length, 9);
  for (const style of vita.styles) {
    assert.ok(style.image?.startsWith('/images/cabinets/vita/'), style.name + ' must have a local manufacturer-approved photo');
  }
  assert.equal(JSON.stringify(vita).includes('price'), false);
});

test('cross-brand finder exposes every published door and named finish without inventing products', () => {
  const options = cabinetDoorOptions();
  const expected = cabinetBrands.reduce((count,brand) => count + brand.styles.reduce((n,style) => n + (style.finishes?.length || 1),0),0);
  assert.equal(options.length, expected);
  assert.equal(new Set(options.map(o => o.id)).size, expected);
  assert.ok(options.every(o => !('price' in o) && !('cost' in o)));
  assert.equal(filterCabinetDoors(options,{brand:'cnc'}).length,54);
  assert.equal(filterCabinetDoors(options,{brand:'craft'}).length,0);
});

test('finder combines manufacturer, collection, door, finish and color without losing the selected quote finish', () => {
  const options = cabinetDoorOptions();
  const filtered = filterCabinetDoors(options,{brand:'adornus',collection:'Alusso Series',door:'SOHO',color:'White',finish:'Sunny White (Matte)'});
  assert.equal(filtered.length,1);
  const url = new URL(filtered[0].href,'https://isolated.test');
  assert.equal(url.pathname,'/cabinets/brands/adornus');
  assert.equal(url.hash,'#cabinet-sizes');
  const selected = cabinetSelection('adornus',url.searchParams.get('style'),url.searchParams.get('finish'));
  assert.equal(selected?.finish,'Sunny White (Matte)');
  const help=new URL(filtered[0].helpHref,'https://isolated.test');
  assert.equal(help.pathname,'/cabinets/estimate-cart');
  assert.equal(help.searchParams.get('help'),'1');
  assert.equal(help.searchParams.get('brand'),'adornus');
  assert.equal(help.searchParams.get('style'),'alusso-series-soho');
  assert.equal(help.searchParams.get('finish'),'Sunny White (Matte)');
  assert.equal(selected?.collection,'Alusso Series');
  assert.equal(filterCabinetDoors(options,{brand:'vita',color:'White',collection:'Emerald'}).length,1);
  assert.equal(filterCabinetDoors(options,{brand:'vita',color:'White',collection:'Trillion'}).length,1);
});

test('finder searches catalog codes and multi-word door names across manufacturers, preserving size estimate links', () => {
  const options = cabinetDoorOptions();
  const match = filterCabinetDoors(options,{brand:'21st-century',query:'ds'});
  assert.equal(match.length,1);
  assert.equal(match[0].href,'/cabinets/brands/21st-century?style=dove-white-shaker#cabinet-sizes');
  assert.deepEqual(filterCabinetDoors(options,{query:' WHITE shaker '}).map(o=>o.brand.slug).sort(),['21st-century','bryce']);
  assert.equal(filterCabinetDoors(options,{query:'a door that does not exist'}).length,0);
});

test('color families are conservative and unclassified items remain browseable', () => {
  assert.equal(cabinetColorFamily('Emerald Blue'),'Blue');
  assert.equal(cabinetColorFamily('Dove White Shaker'),'White');
  assert.equal(cabinetColorFamily('Avalon'),'Not specified');
  assert.equal(cabinetColorFamily('Frost'),'Not specified');
  assert.equal(cabinetColorFamily('Graystone'),'Not specified');
  const options = cabinetDoorOptions();
  assert.ok(filterCabinetDoors(options,{color:'Not specified'}).some(o=>o.style.slug==='avalon'));
  const sorted = filterCabinetDoors(options,{sort:'color'});
  assert.equal(sorted.at(-1)?.color,'Not specified');
  const firstUnclassified = sorted.findIndex(o=>o.color==='Not specified');
  assert.ok(firstUnclassified>0 && sorted.slice(firstUnclassified).every(o=>o.color==='Not specified'));
  assert.ok(filterCabinetDoors(options,{photoOnly:true}).every(o=>!!o.style.image));
});

test('all published styles link to their exact brand and preserve valid multi-finish choices', () => {
  for(const option of cabinetDoorOptions()){
    const url=new URL(option.href,'https://isolated.test');
    assert.equal(url.pathname,'/cabinets/brands/'+option.brand.slug);
    assert.equal(url.hash,'#cabinet-sizes');
    assert.equal(url.searchParams.get('style'),option.style.slug);
    const selection=cabinetSelection(option.brand.slug,url.searchParams.get('style'),url.searchParams.get('finish'));
    assert.equal(selection?.style,option.style.name);
    assert.equal(selection?.finish,option.finish);
  }
  const brand=cabinetBrands.find(b=>b.slug==='adornus')!;
  const style=brand.styles.find(s=>s.slug==='alusso-series-soho')!;
  assert.ok(!cabinetFinderLinks(brand,style,'Invalid Finish').href.includes('finish='));
});
test('an unimported door or finish stays selected in manual estimate instead of silently losing selection',()=>{
  const publicBrand=cabinetBrands.find(b=>b.slug==='adornus')!;
  const soho=publicBrand.styles.find(s=>s.slug==='alusso-series-soho')!;
  assert.equal(catalogHasFinderSelection(publicBrand,{...publicBrand,styles:[]},soho.slug,'Sunny White (Matte)'),false);
  assert.equal(catalogHasFinderSelection(publicBrand,{...publicBrand,styles:[{...soho,finishes:['Tortora (Matte)']}]},soho.slug,'Sunny White (Matte)'),false);
  assert.equal(catalogHasFinderSelection(publicBrand,publicBrand,soho.slug,'Sunny White (Matte)'),true);
  assert.equal(catalogHasFinderSelection(publicBrand,publicBrand,'invalid','invalid'),true);
});
