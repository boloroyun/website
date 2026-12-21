import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterStoneCatalog, groupStoneCatalogByMaterial, stoneCatalog, stoneCatalogKey, stoneMaterials, stoneQuoteHref, stonePhotoSources } from '../lib/stone-catalog';
import { withStoneMenu, STONE_CATALOG_HREF } from '../lib/cabinet-navigation';
import { countertopMaterial, countertopMaterialHref } from '../lib/stone-materials';
import manifest from '../data/stone-supplier-catalog.json';

test('expanded stone catalog has 1,499 unique quote-only entries and all materials are populated', () => {
  assert.equal(stoneCatalog.length, 1499);
  assert.equal(new Set(stoneCatalog.map(stoneCatalogKey)).size, 1499);
  assert.equal(stoneMaterials.length, 18);
  assert.deepEqual(stoneMaterials, manifest.categories);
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

test('countertop menu opens the complete catalog and all 18 canonical material collections', () => {
  const base = [{name:'COUNTERTOPS',href:'/category/countertops',submenu:[{name:'Granite',href:'/category/countertops/granite'},{name:'Custom Legacy',href:'/category/countertops/custom-legacy'}]}];
  const menu = withStoneMenu(base);
  assert.equal(menu[0].name, 'COUNTERTOPS');
  assert.equal(menu[0].href, STONE_CATALOG_HREF);
  assert.equal(menu[0].submenu?.[0].name, 'View All Countertops');
  assert.equal(menu[0].submenu?.[0].href, STONE_CATALOG_HREF);
  assert.deepEqual(menu[0].submenu?.slice(1,19).map(x=>x.name), stoneMaterials);
  assert.deepEqual(menu[0].submenu?.slice(1,19).map(x=>x.href), stoneMaterials.map(countertopMaterialHref));
  assert.equal(menu[0].submenu?.length, 20);
  assert.equal(menu[0].submenu?.[19].href, '/category/countertops/custom-legacy');
  assert.equal(withStoneMenu([{name:'Countertops & Stones',href:'/category/countertops'}])[0].name,'COUNTERTOPS');
  assert.deepEqual(withStoneMenu(menu), menu);
  assert.equal(withStoneMenu([])[0].href, STONE_CATALOG_HREF);
  assert.equal(withStoneMenu([])[0].submenu?.length,19);
  assert.equal(countertopMaterial('semi-precious-stone'), 'Semi-Precious Stone');
  assert.equal(countertopMaterial('unknown'), '');
  assert.equal(countertopMaterialHref('unknown'), STONE_CATALOG_HREF);
  for (const material of stoneMaterials) {
    const url = new URL(countertopMaterialHref(material), 'https://isolated.test');
    assert.equal(url.searchParams.get('material'), material);
    const rows = filterStoneCatalog('', '', material);
    assert(rows.length > 0 && rows.every(item => item.material === material));
  }
});


test('supplier images are exact-listing matched, HTTPS, and missing photos are not fabricated', () => {
  const counts = Object.fromEntries(['East West Marble','MSI Surfaces','Cosentino','Cosmos Surfaces'].map(supplier =>
    [supplier, stoneCatalog.filter(item => item.supplier === supplier && item.image).length]
  ));
  assert.deepEqual(counts, {'East West Marble':526,'MSI Surfaces':286,'Cosentino':215,'Cosmos Surfaces':403});
  const allowed = new Set(['www.ewmarble.com','cdn.msisurfaces.com','assetstools.cosentino.com','cosmosgranite.nyc3.cdn.digitaloceanspaces.com','s3.us-east-1.amazonaws.com']);
  for (const item of stoneCatalog) {
    if (!item.image) continue;
    const url = new URL(item.image);
    assert.equal(url.protocol,'https:');
    assert(allowed.has(url.hostname));
    if (url.hostname === 's3.us-east-1.amazonaws.com') assert(url.pathname.startsWith('/cosmosdc-sps-files/'));
    assert(!/\bUSD\b|\$|image-soon|placeholder/i.test(item.image));
  }
  const find = (supplier: string, name: string) => stoneCatalog.find(item => item.supplier === supplier && item.name === name);
  assert.ok(find('East West Marble','ABSOLUTE BLACK')?.image?.endsWith('thumb_absolute_20black_20granite_20polished.jpg'));
  assert.ok(find('MSI Surfaces','Absolute Black')?.image?.endsWith('absolute-black-granite.jpg'));
  assert.ok(find('Cosentino','Adia')?.image?.includes('/PIT/detalle/PIT-thumb.jpg'));
  assert.ok(find('Cosmos Surfaces','Absolute Black BG 3CM')?.image?.includes('PurchaseProduct_80065_Black%20forest.JPG') || find('Cosmos Surfaces','Absolute Black BG 3CM')?.image?.includes('PurchaseProduct_80065_Black forest.JPG'));
  assert.equal(find('Cosmos Surfaces','Calacatta Silver SJ CQ 3CM')?.image,undefined);
});

test('supplier image variants preserve exact matched assets and retain the thumbnail fallback', () => {
  const find = (supplier: string, name: string) => {
    const item = stoneCatalog.find(row => row.supplier === supplier && row.name === name);
    assert.ok(item);
    return item;
  };
  const msi = find('MSI Surfaces', 'African Rainbow');
  assert.deepEqual(stonePhotoSources(msi, 'viewer'), [
    'https://cdn.msisurfaces.com/images/colornames/fullslab/african-rainbow-granite.jpg',
    'https://cdn.msisurfaces.com/images/colornames/african-rainbow-granite.jpg',
    msi.image,
  ]);
  assert.equal(stonePhotoSources(msi, 'card')[0], 'https://cdn.msisurfaces.com/images/colornames/african-rainbow-granite.jpg');
  const quartz = find('MSI Surfaces', 'Alabaster White');
  assert.equal(stonePhotoSources(quartz, 'viewer')[0], 'https://cdn.msisurfaces.com/images/mineral-surfaces/products/slab/large/alabaster-white-mineral-surfaces.jpg');
  const ew = find('East West Marble', 'ABSOLUTE BLACK');
  assert.equal(stonePhotoSources(ew, 'viewer')[0], 'https://www.ewmarble.com/components/com_jshopping/files/img_products/full_absolute_20black_20granite_20polished.jpg');
  const cosentino = find('Cosentino', 'Adia');
  assert.equal(stonePhotoSources(cosentino, 'viewer')[0], 'https://assetstools.cosentino.com/api/v1/bynder/color/PIT/tablahd/PIT-fullslab.jpg?auto=format&h=2200&q=75&w=2200');
  const cosmos = find('Cosmos Surfaces', 'African Rainbow 3CM');
  assert.equal(stonePhotoSources(cosmos, 'viewer')[0], 'https://cosmosgranite.nyc3.cdn.digitaloceanspaces.com/COSMOS/prod/img/productImages/Item_Img_54558_african_rainbow_close.jpg');
  assert.deepEqual(stonePhotoSources(cosmos), [cosmos.image]);
  for (const item of stoneCatalog) {
    for (const view of ['viewer', 'card', 'details'] as const) {
      const candidates = stonePhotoSources(item, view);
      if (!item.image) { assert.deepEqual(candidates, []); continue; }
      assert.equal(candidates.at(-1), item.image);
      assert.equal(new Set(candidates).size, candidates.length);
      assert(candidates.every(candidate => new URL(candidate).origin === new URL(item.image!).origin));
    }
  }
});


test('all 1,499 slabs belong to exactly one material subcategory in canonical menu order', () => {
  const groups = groupStoneCatalogByMaterial(stoneCatalog);
  assert.deepEqual(groups.map(group => group.material), stoneMaterials);
  assert.equal(groups.reduce((sum, group) => sum + group.items.length, 0), 1499);
  assert.equal(new Set(groups.flatMap(group => group.items.map(stoneCatalogKey))).size, 1499);
  for (const group of groups) {
    assert(group.items.every(item => item.material === group.material));
    assert.deepEqual(group.items, filterStoneCatalog('', '', group.material));
  }
  const filtered = filterStoneCatalog('calacatta', 'Cosmos Surfaces', '');
  const filteredGroups = groupStoneCatalogByMaterial(filtered);
  assert.equal(filteredGroups.reduce((sum, group) => sum + group.items.length, 0), filtered.length);
  assert(filteredGroups.every(group => group.items.every(item => item.supplier === 'Cosmos Surfaces' && item.material === group.material)));
  assert.deepEqual(groupStoneCatalogByMaterial([]), []);
});
