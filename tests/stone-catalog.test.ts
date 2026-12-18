import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterStoneCatalog, stoneCatalog, stoneCatalogKey, stoneMaterials, stoneQuoteHref } from '../lib/stone-catalog';
import { withStoneMenu, STONE_CATALOG_HREF } from '../lib/cabinet-navigation';

test('expanded stone catalog has 1,499 unique quote-only entries and all materials are populated', () => {
  assert.equal(stoneCatalog.length, 1499);
  assert.equal(new Set(stoneCatalog.map(stoneCatalogKey)).size, 1499);
  assert.equal(stoneMaterials.length, 18);
  assert.equal(new Set(stoneCatalog.map(row => row.material)).size, 18);
  assert(stoneCatalog.every(row => !('price' in row) && !('cost' in row) && row.location && row.source.startsWith('https://')));
});

test('filtering and quote link retain the exact supplier variant without inventing a database identifier', () => {
  assert.equal(filterStoneCatalog('', 'MSI Surfaces', 'Granite').length, 82);
  assert.equal(filterStoneCatalog('', 'Cosmos Surfaces', '').length, 472);
  const hit = filterStoneCatalog('calacatta silver sj cq 3cm', 'Cosmos Surfaces', 'Quartz').find(row => row.name === 'Calacatta Silver SJ CQ 3CM');
  assert.ok(hit);
  const url = new URL(stoneQuoteHref(hit), 'https://isolated.test');
  assert.equal(url.pathname, '/quote');
  assert.equal(url.searchParams.get('productName'), 'Calacatta Silver SJ CQ 3CM — Quartz — Cosmos Surfaces');
  assert.equal(url.searchParams.get('productId'), null);
  assert.equal(filterStoneCatalog('eclos','Cosentino','Mineral Surfaces').length,6);
  assert.equal(filterStoneCatalog('xyzznonexisting','','').length,0);
});

test('countertop menu is added if missing, preserves existing destinations and is idempotent', () => {
  const base = [{name:'COUNTERTOPS',href:'/category/countertops',submenu:[{name:'Granite',href:'/category/countertops/granite'}]}];
  const menu = withStoneMenu(base);
  assert.deepEqual(menu[0].submenu?.map(x=>x.href), ['/category/countertops', STONE_CATALOG_HREF, '/category/countertops/granite']);
  assert.deepEqual(withStoneMenu(menu), menu);
  assert.equal(withStoneMenu([])[0].href, '/category/countertops');
});
