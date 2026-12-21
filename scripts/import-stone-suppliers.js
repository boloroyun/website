#!/usr/bin/env node
'use strict';

// Deliberately never runs at startup/build. Validate offline first.
// --plan reads the target DB only; --apply requires an explicit confirmation.
const crypto = require('node:crypto');
const manifest = require('../data/stone-supplier-catalog.json');

const norm = (s) => s.normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const materialSlug = (s) => 'countertops-' + slugify(s);
const supplierDomains = {
  'East West Marble': 'ewmarble.com',
  'MSI Surfaces': 'msisurfaces.com',
  'Cosmos Surfaces': 'cosmossurfaces.com',
  'Cosentino': 'cosentino.com',
};
function makeRows(m = manifest) {
  const materials = new Set(m.categories);
  const rows = [];
  const keys = new Set(), titles = new Set(), skus = new Set();
  for (const group of m.groups) {
    if (!materials.has(group.material)) throw Error('Unknown material: ' + group.material);
    const source = new URL(group.source);
    const domain = supplierDomains[group.supplier];
    if (!domain || source.protocol !== 'https:' || !(source.hostname === domain || source.hostname.endsWith('.' + domain))) throw Error('Invalid source: ' + group.source);
    if (!group.location || !group.locationStatus) throw Error('Missing location provenance');
    for (const name of group.names) {
      if (typeof name !== 'string' || !name.trim() || /[\r\n【】]/.test(name)) throw Error('Invalid name: ' + name);
      const identity = [group.supplier, group.brand, group.material, name].map(norm).join('|');
      const hash = crypto.createHash('sha256').update(identity).digest('hex').slice(0, 16);
      const sku = 'LUX-STONE-' + hash.toUpperCase();
      const slug = 'stone-' + slugify([group.supplier, group.brand, group.material, name].join('-')).slice(0, 120) + '-' + hash;
      const supplierLabel = group.brand ? group.supplier + ' / ' + group.brand : group.supplier;
      const title = name + ' — ' + supplierLabel + ' (' + group.material + ')';
      if (keys.has(identity) || titles.has(norm(title)) || skus.has(sku)) throw Error('Duplicate catalog identity: ' + title);
      keys.add(identity); titles.add(norm(title)); skus.add(sku);
      rows.push({
        material: group.material, originalName: name,
        title, slug, sku, brand: supplierLabel,
        description: group.material + ' from ' + supplierLabel + '. Request a quote to confirm current slab availability and specifications.',
        longDescription: 'Supplier: ' + group.supplier + '\n' +
          (group.brand ? 'Collection / brand: ' + group.brand + '\n' : '') +
          'Supplier location: ' + group.location + '\n' +
          'Location status: ' + group.locationStatus + '\n' +
          'Source catalog: ' + group.source + '\n' +
          'Catalog checked: ' + m.verifiedDate + '\n' +
          'Slab appearance, stock, thickness and price must be confirmed before ordering.',
        location: group.location + ' — ' + group.locationStatus,
        pricingType: 'quote',
        images: [], // No supplier images copied or hotlinked without verified permission.
        sizes: [], colors: [], benefits: [], ingredients: [],
        rating: 0, numReviews: 0, featured: false, bestSeller: false, sold: 0
      });
    }
  }
  return rows;
}
function summary(rows) {
  const bySupplier = {};
  for (const row of rows) {
    const supplier = row.brand.split(' / ')[0];
    bySupplier[supplier] = (bySupplier[supplier] || 0) + 1;
  }
  return { total: rows.length, bySupplier, materials: manifest.categories };
}
function existingProductMatches(row, existing) {
  // Match prior imported identities and existing same-brand/source stone names.
  // Never overwrite existing records, prices, or imagery.
  const brand = norm(existing.brand || '');
  return existing.slug === row.slug || existing.sku === row.sku ||
    norm(existing.title) === norm(row.title) ||
    ((brand && (brand === norm(row.brand) || brand === norm(row.brand.split(' / ')[0]))) &&
      norm(existing.title) === norm(row.originalName));
}
async function importCatalog(prisma, rows, apply) {
  const categories = await prisma.category.findMany({ select: { id: true, name: true, slug: true } });
  let parent = categories.find(c => c.slug === 'countertops');
  if (!parent && categories.some(c => norm(c.name) === 'countertops')) throw Error('Countertops category exists under a different slug; review manually.');
  const subcats = await prisma.subCategory.findMany({ select: { id: true, name: true, slug: true, parentId: true } });
  const plan = new Map();
  for (const name of manifest.categories) {
    const hits = subcats.filter(c => norm(c.name) === norm(name) || c.slug === materialSlug(name));
    if (hits.length > 1 || hits.some(c => !parent || c.parentId !== parent.id || norm(c.name) !== norm(name))) {
      throw Error('Conflicting existing subcategory for ' + name + '; review manually before any write.');
    }
    plan.set(name, hits[0] || null);
  }
  const existing = await prisma.product.findMany({ select: { id: true, title: true, slug: true, sku: true, brand: true } });
  const pending = rows.filter(r => !existing.some(e => existingProductMatches(r, e)));
  const planned = { ...summary(rows), createParent: !parent, createSubcategories: [...plan.entries()].filter(([,v])=>!v).map(([n])=>n), createProducts: pending.length, skipExisting: rows.length - pending.length, mode: apply ? 'apply' : 'read-only plan' };
  console.log(JSON.stringify(planned, null, 2));
  if (!apply) return planned;
  if (!parent) parent = await prisma.category.create({ data: { name: 'Countertops', slug: 'countertops', images: [] } });
  for (const [name, subcat] of plan) {
    if (!subcat) plan.set(name, await prisma.subCategory.create({ data: { name, slug: materialSlug(name), parentId: parent.id, images: [] } }));
  }
  let created = 0;
  for (const row of pending) {
    // Each product and its link are atomic. A failed insertion stops the batch;
    // re-running the plan reskips completed products.
    await prisma.$transaction(async tx => {
      const { material, originalName, ...product } = row;
      const saved = await tx.product.create({ data: { ...product, categoryId: parent.id } });
      await tx.productSubCategory.create({ data: { productId: saved.id, subCategoryId: plan.get(material).id } });
    });
    created++;
  }
  console.log(JSON.stringify({ created, skipped: rows.length - pending.length }));
  return { ...planned, created };
}
async function main() {
  const args = process.argv.slice(2);
  const rows = makeRows();
  if (!args.length || (args.length === 1 && args[0] === '--validate')) {
    console.log(JSON.stringify(summary(rows), null, 2)); return;
  }
  const apply = args.length === 2 && args.includes('--apply') && args.includes('--confirm-countertops-import');
  if (!apply && !(args.length === 1 && args[0] === '--plan')) throw Error('Usage: node scripts/import-stone-suppliers.js --validate | --plan | --apply --confirm-countertops-import');
  if (!process.env.DATABASE_URL) throw Error('DATABASE_URL must be set securely for the authorized target environment.');
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  try { await importCatalog(prisma, rows, apply); }
  finally { await prisma.$disconnect(); }
}
module.exports = { makeRows, summary, existingProductMatches, importCatalog };
if (require.main === module) main().catch(err => { console.error('Stone import stopped:', err.message); process.exitCode = 1; });
