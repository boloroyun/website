export interface CabinetStyle {
  slug: string;
  name: string;
  code?: string;
  collection?: string;
  finish?: string;
  finishes?: string[];
  image?: string;
}
export interface CabinetBrand {
  slug: string;
  name: string;
  image?: string;
  guide?: string;
  collections?: string[];
  styles: CabinetStyle[];
}
// Verified door-style photos link to manufacturer-controlled assets; no dealer pricing or catalog PDFs are exposed.
// Images are intentionally omitted when an exact style or collection could not be verified.
export const cabinetBrands: CabinetBrand[] = [
  { slug: '21st-century', name: '21st Century Cabinetry', styles: [
    { slug: 'avalon', name: 'Avalon', code: 'AL' },
    { slug: 'wild-wood', name: 'Wild Wood', code: 'WW' },
    { slug: 'aspen', name: 'Aspen', code: 'AN' },
    { slug: 'sedona', name: 'Sedona', code: 'SE' },
    { slug: 'gray-stone', name: 'Gray Stone', code: 'GR' },
    { slug: 'dove-white-shaker', name: 'Dove White Shaker', code: 'DS' },
    { slug: 'charlton', name: 'Charlton', code: 'CT' },
    { slug: 'perla', name: 'Perla', code: 'PE' },
    { slug: 'glacier', name: 'Glacier', code: 'GL' },
    { slug: 'sterling', name: 'Sterling', code: 'SG' },
    { slug: 'kingston', name: 'Kingston', code: 'KS' },
    { slug: 'nova', name: 'Nova', code: 'NV' },
    { slug: 'white-stone', name: 'White Stone', code: 'WH' },
    { slug: 'vista', name: 'Vista', code: 'VA' },
    { slug: 'barley', name: 'Barley', code: 'BA' },
    { slug: 'willow', name: 'Willow', code: 'WO' },
    { slug: 'sierra', name: 'Sierra', code: 'SA' },
  ] },
  // Catalog-sourced Adornus collections; confirm current local availability before quoting.
  { slug: 'adornus', name: 'Adornus Cabinetry', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/3a15d00d-cc7e-48c5-bd78-73ff23ed6961/FRESNO.png?format=700w', collections: ['Alusso Series', 'Designer Series', 'Essential Series', 'Metropolitan Series'], styles: [
    { slug: 'alusso-series-soho', name: 'SOHO', collection: 'Alusso Series', finishes: ["Walnut (Textured)","Java (Textured)","Sunset (Textured)","Ice (Textured)","Rift (Textured)","Pebble (Textured)","Marigold (Textured)","Noir (Textured)","Canella (Textured)","Realm (Textured)","Lofty (Textured)","Fad (Textured)","Flaxen (Textured)","Bruno (Textured)","Impulse (Textured)","Black (Gloss)","Cashmere (Gloss)","Sunny White (Gloss)","Tortora (Gloss)","Black (Matte)","Cashmere (Matte)","Sunny White (Matte)","Tortora (Matte)"] },
    { slug: 'designer-series-hampton', name: 'Hampton', collection: 'Designer Series' },
    { slug: 'designer-series-quincy', name: 'Quincy', collection: 'Designer Series' },
    { slug: 'designer-series-vail', name: 'Vail', collection: 'Designer Series' },
    { slug: 'designer-series-kingsley', name: 'Kingsley', collection: 'Designer Series' },
    { slug: 'designer-series-blakeney', name: 'Blakeney', collection: 'Designer Series' },
    { slug: 'designer-series-providence', name: 'Providence', collection: 'Designer Series' },
    { slug: 'designer-series-fresno', name: 'Fresno', collection: 'Designer Series' },
    { slug: 'designer-series-soho', name: 'SoHo', collection: 'Designer Series' },
    { slug: 'designer-series-manhattan', name: 'Manhattan', collection: 'Designer Series' },
    { slug: 'essential-series-hampton', name: 'Hampton', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/ec3a9efd-8b85-48d1-837a-e227e107dc32/HAMPTON.png?format=700w' },
    { slug: 'essential-series-fresno', name: 'Fresno', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/3a15d00d-cc7e-48c5-bd78-73ff23ed6961/FRESNO.png?format=700w' },
    { slug: 'essential-series-vail', name: 'Vail', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/ddd05f28-7699-40e3-900b-a12e32eefa2d/VAIL.png?format=700w' },
    { slug: 'essential-series-providence', name: 'Providence', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/150366f6-4f5c-444a-8379-cdc4e72f9a3a/PROVIDENCE.png?format=700w' },
    { slug: 'essential-series-artesia', name: 'Artesia', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/13313792-0dab-4b6b-b8da-f82a6c63af02/ARTESIA.jpg?format=700w' },
    { slug: 'essential-series-belmont', name: 'Belmont', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/514a7ac7-4f00-4605-a656-43239668c680/BELMONT.jpg?format=700w' },
    { slug: 'essential-series-chelsea', name: 'Chelsea', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/46b2bb0e-38e6-4fac-b9bc-b940cccace23/CHELSEA.jpg?format=700w' },
    { slug: 'essential-series-empire', name: 'Empire', collection: 'Essential Series', image: 'https://images.squarespace-cdn.com/content/v1/6080624b9a059244d6bfaf24/a5f1e829-d62f-4274-84bf-c9f69ef55115/EMPIRE.jpg?format=700w' },
    { slug: 'essential-series-soho', name: 'Soho', collection: 'Essential Series' },
    { slug: 'metropolitan-series-shaker', name: 'Shaker', collection: 'Metropolitan Series' },
  ] },
  { slug: 'bryce', name: 'Bryce Cabinetry', styles: [{ slug: 'white-shaker', name: 'White Shaker' }] },
  { slug: 'cabinetsall', name: 'Cabinetsall Cabinetry', styles: [] },
  { slug: 'cnc', name: 'CNC Cabinetry', styles: [] },
  { slug: 'craft', name: 'Craft Cabinetry', styles: [] },
  { slug: 'ecowood-usa', name: 'Ecowood USA INC', styles: [] },
  { slug: 'fabuwood', name: 'Fabuwood', image: 'https://images.ctfassets.net/79jq1weass0y/6yFRG3IuXZTZKWmsVzapnP/114e0dd9299f27d2590548854763f713/d6d75633-c794-4d87-858d-16e562f2f6d1_Illume_Grigio_Bianco.jpg', collections: ['Valencia Vanity', 'Frameless Illume', 'Frameless Ovela'], styles: [] },
  { slug: 'forevermore', name: 'Forevermore Cabinetry', styles: [] },
  { slug: 'golden-home', name: 'Golden Home', styles: [] },
  { slug: 'jk', name: 'J&K Cabinetry', image: 'https://assets-global.website-files.com/658e0f2023ee3a398167cfff/65977885b438dfcdd0c5945b_Dove%20-%20J%26K%20Cabinetry%20Door%20with%20Shadow.jpg', collections: ['S-Series', 'B-Series', 'E-Series'], styles: [
    { slug: 's-series-white', name: 'White', code: 'S8', collection: 'S-Series' },
    { slug: 'b-series-pure', name: 'Pure', code: 'B5', collection: 'B-Series' },
    { slug: 'b-series-pebble', name: 'Pebble', code: 'B6', collection: 'B-Series' },
    { slug: 'b-series-naval', name: 'Naval', code: 'B7', collection: 'B-Series' },
    { slug: 'b-series-butterscotch', name: 'Butterscotch', code: 'B8', collection: 'B-Series' },
    { slug: 'e-series-dove', name: 'Dove', code: 'E1', collection: 'E-Series', image: 'https://assets-global.website-files.com/658e0f2023ee3a398167cfff/65977885b438dfcdd0c5945b_Dove%20-%20J%26K%20Cabinetry%20Door%20with%20Shadow.jpg' },
    { slug: 'e-series-charcoal', name: 'Charcoal', code: 'E2', collection: 'E-Series' },
    { slug: 'e-series-sage', name: 'Sage', code: 'E3', collection: 'E-Series' },
  ] },
  { slug: 'k2-kitchen', name: 'K2 Kitchen', styles: [] },
  { slug: 'vita', name: 'Vita Cabinetry', image: 'https://sales.vitacabinetry.com/Upload/Post/DDB44004758C478CB17CE21FBDDE16D8/emerald-white_big.jpg', collections: ['Emerald', 'Trillion'], styles: [
    { slug: 'emerald-white', name: 'Emerald White', collection: 'Emerald', image: 'https://sales.vitacabinetry.com/Upload/Post/DDB44004758C478CB17CE21FBDDE16D8/emerald-white_big.jpg' },
    { slug: 'emerald-dove', name: 'Emerald Dove', collection: 'Emerald', image: 'https://sales.vitacabinetry.com/Upload/Post/08621AE76BBB4C86A106A888BA96D80E/dove_big.jpg' },
    { slug: 'emerald-gray', name: 'Emerald Gray', collection: 'Emerald' },
    { slug: 'emerald-blue', name: 'Emerald Blue', collection: 'Emerald', image: 'https://sales.vitacabinetry.com/Upload/Post/23B74763AABF4FD48DB12480F4D163C1/emerald_big.jpg' },
    { slug: 'emerald-stone', name: 'Emerald Stone', collection: 'Emerald', image: 'https://sales.vitacabinetry.com/Upload/Post/952F03209D974DADB5E73D8FD0A777B0/stone_big.jpg' },
    { slug: 'emerald-natural', name: 'Emerald Natural', collection: 'Emerald' },
    { slug: 'emerald-pebble', name: 'Emerald Pebble', collection: 'Emerald', image: 'https://sales.vitacabinetry.com/Upload/Post/58C29BDB9FEF421FAC9592F8D55ED89B/pebble_big.jpg' },
    { slug: 'trillion-white', name: 'Trillion White', collection: 'Trillion' },
    { slug: 'trillion-gray', name: 'Trillion Gray', collection: 'Trillion', image: 'https://sales.vitacabinetry.com/Upload/Post/A3B22C7C6206441BB3D160E57D2B151F/trillion-grey-door_big.jpg' },
  ] },
];
export function cabinetQuoteHref(brand: CabinetBrand, style?: CabinetStyle) {
  const params = new URLSearchParams({ cabinetBrand: brand.slug });
  if (style) params.set('cabinetStyle', style.slug);
  return '/quote?' + params.toString();
}
export function cabinetSelection(brandSlug: string | null, styleSlug: string | null) {
  const brand = cabinetBrands.find(b => b.slug === brandSlug);
  if (!brand) return undefined;
  const style = brand.styles.find(s => s.slug === styleSlug);
  return { brand: brand.name, style: style?.name, styleCode: style?.code, collection: style?.collection, finish: style?.finish };
}
export function cabinetSelectionText(selection: NonNullable<ReturnType<typeof cabinetSelection>>) {
  return ['Cabinet brand: ' + selection.brand, selection.collection && 'Collection: ' + selection.collection, selection.style && 'Door style: ' + selection.style, selection.styleCode && 'Style code: ' + selection.styleCode, selection.finish && 'Finish: ' + selection.finish].filter(Boolean).join('\n');
}
