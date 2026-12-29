export interface CabinetStyle {
  slug: string;
  name: string;
  code?: string;
  collection?: string;
  finish?: string;
  finishes?: string[];
  image?: string;
  officialUrl?: string;
}
export interface CabinetBrand {
  slug: string;
  name: string;
  image?: string;
  guide?: string;
  collections?: string[];
  styles: CabinetStyle[];
}
// Style-image URLs reference manufacturer or dealer-managed assets; no dealer pricing or catalog PDFs are exposed.
// Images are intentionally omitted when an exact style or collection could not be verified.
export const cabinetBrands: CabinetBrand[] = [
  { slug: '21st-century', name: '21st Century Cabinetry', image: '/images/cabinets/21st-century/aspen.webp', styles: [
    { slug: 'avalon', name: 'Avalon', code: 'AL', image: '/images/cabinets/21st-century/avalon.jpg' },
    { slug: 'wild-wood', name: 'Wild Wood', code: 'WW', image: '/images/cabinets/21st-century/wild-wood.jpg' },
    { slug: 'aspen', name: 'Aspen', code: 'AN', image: '/images/cabinets/21st-century/aspen.webp' },
    { slug: 'sedona', name: 'Sedona', code: 'SE', image: '/images/cabinets/21st-century/sedona.jpg' },
    { slug: 'gray-stone', name: 'Gray Stone', code: 'GR', image: '/images/cabinets/21st-century/gray-stone.webp' },
    { slug: 'dove-white-shaker', name: 'Dove White Shaker', code: 'DS', image: '/images/cabinets/21st-century/dove-white-shaker.jpg' },
    { slug: 'charlton', name: 'Charlton', code: 'CT', image: '/images/cabinets/21st-century/charlton.jpg' },
    { slug: 'perla', name: 'Perla', code: 'PE', image: '/images/cabinets/21st-century/perla.jpg' },
    { slug: 'glacier', name: 'Glacier', code: 'GL', image: '/images/cabinets/21st-century/glacier.jpg' },
    { slug: 'sterling', name: 'Sterling', code: 'SG', image: '/images/cabinets/21st-century/sterling.jpg' },
    { slug: 'kingston', name: 'Kingston', code: 'KS', image: '/images/cabinets/21st-century/kingston.webp' },
    { slug: 'nova', name: 'Nova', code: 'NV', image: '/images/cabinets/21st-century/nova.webp' },
    { slug: 'white-stone', name: 'White Stone', code: 'WH', image: '/images/cabinets/21st-century/white-stone.webp' },
    { slug: 'vista', name: 'Vista', code: 'VA', image: '/images/cabinets/21st-century/vista.webp' },
    { slug: 'barley', name: 'Barley', code: 'BA', image: '/images/cabinets/21st-century/barley.webp' },
    { slug: 'willow', name: 'Willow', code: 'WO', image: '/images/cabinets/21st-century/willow.webp' },
    { slug: 'sierra', name: 'Sierra', code: 'SA', image: '/images/cabinets/21st-century/sierra.webp' },
  ] },
  // Catalog-sourced Adornus collections; confirm current local availability before quoting.
  { slug: 'adornus', name: 'Adornus Cabinetry', image: '/images/cabinets/adornus/essential-series-fresno.webp', collections: ['Alusso Series', 'Designer Series', 'Essential Series', 'Metropolitan Series'], styles: [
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
    { slug: 'essential-series-hampton', name: 'Hampton', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-hampton.webp' },
    { slug: 'essential-series-fresno', name: 'Fresno', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-fresno.webp' },
    { slug: 'essential-series-vail', name: 'Vail', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-vail.webp' },
    { slug: 'essential-series-providence', name: 'Providence', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-providence.webp' },
    { slug: 'essential-series-artesia', name: 'Artesia', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-artesia.webp' },
    { slug: 'essential-series-belmont', name: 'Belmont', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-belmont.webp' },
    { slug: 'essential-series-chelsea', name: 'Chelsea', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-chelsea.webp' },
    { slug: 'essential-series-empire', name: 'Empire', collection: 'Essential Series', image: '/images/cabinets/adornus/essential-series-empire.webp' },
    { slug: 'essential-series-soho', name: 'Soho', collection: 'Essential Series' },
    { slug: 'metropolitan-series-shaker', name: 'Shaker', collection: 'Metropolitan Series' },
  ] },
  { slug: 'bryce', name: 'Bryce Cabinetry', styles: [{ slug: 'white-shaker', name: 'White Shaker' }] },
  { slug: 'cabinetsall', name: 'Cabinetsall Cabinetry', styles: [] },
  // Public door and finish labels validated from the saved 2026 CNC import; no pricing or private supplier file.
  { slug: 'cnc', name: 'CNC Cabinetry', collections: ["Bedford Collection","Classic Collection","Concord Collection","Luxor Collection"], styles: [
    {"slug":"country-oak","name":"Country Oak","collection":"Bedford Collection","finishes":["C4 - Honey"]},
    {"slug":"dover","name":"Dover","collection":"Bedford Collection","finishes":["D07 - Saddle","D10 - White"]},
    {"slug":"luxor","name":"Luxor","collection":"Luxor Collection","finishes":["L02 - Smoky Grey","L03 - Misty Grey","L05 - Harvest","L10 - White","L11 - Espresso"]},
    {"slug":"luxor-five-piece","name":"Luxor (5-piece drawer upgrade)","collection":"Luxor Collection","finishes":["L02 - Smoky Grey","L03 - Misty Grey","L05 - Harvest","L10 - White","L11 - Espresso"]},
    {"slug":"glencove","name":"Glencove","collection":"Luxor Collection","finishes":["G01 - Sleek White","G07 - Saddle","G10 - White"]},
    {"slug":"elegant","name":"Elegant","collection":"Concord Collection","finishes":["EB02 - Smoky Grey","EB10 - White","EB27 - Ocean"]},
    {"slug":"elegant-stone","name":"Elegant — Stone","collection":"Concord Collection","finishes":["EB23 - Stone"]},
    {"slug":"newport","name":"Newport","collection":"Concord Collection","finishes":["NB10 - White"]},
    {"slug":"fashion","name":"Fashion","collection":"Concord Collection","finishes":["FB10 - White","FB27 - Ocean"]},
    {"slug":"sydney","name":"Sydney","collection":"Concord Collection","finishes":["SB10 - White"]},
    {"slug":"richmond","name":"Richmond","collection":"Concord Collection","finishes":["RB10 - White","RB23 - Stone"]},
    {"slug":"park-avenue","name":"Park Avenue","collection":"Concord Collection","finishes":["PB10 - White","PB27 - Ocean"]},
    {"slug":"broadway","name":"Broadway","collection":"Classic Collection","finishes":["BM600 - Cotton","BM601 - Silk","BM602 - Nimbus","BM603 - Cobalt","BM604 - Graphite","BM650 - Almond","BM651 - Chestnut","BM652 - Walnut","BM653 - Coastal","BM654 - Driftwood","BM655 - Beach","BM656 - Silver Birch"]},
    {"slug":"milano","name":"Milano","collection":"Classic Collection","finishes":["MP400 - Polar White","MP401 - Fossil Grey","MP402 - Sand","MP403 - Seaside","MP404 - Pine","MP405 - Snow","MP406 - Sunset","MP407 - Obsidian","MP450 - Mirage","MP451 - Dune","MP452 - Autumn","MP453 - Ash"]},
    {"slug":"versailles","name":"Versailles","collection":"Classic Collection","finishes":["VB10 - White"]},
    {"slug":"highland","name":"Highland","collection":"Classic Collection","finishes":["HB10 - White"]},
  ] },
  { slug: 'craft', name: 'Craft Cabinetry', styles: [] },
  { slug: 'ecowood-usa', name: 'Ecowood USA INC', styles: [] },
  // Replace the older sample-only collection with actual 2026 catalog styles and finish choices.
  // Only verified, matching photos may be assigned to individual finishes later.
  { slug: 'fabuwood', name: 'Fabuwood', image: '/images/cabinets/fabuwood/brand-hero.jpg', collections: ["Allure","Quest","Frameless Illume","Frameless Ovela"], styles: [
    {"slug":"allure-luxe","name":"Luxe","collection":"Allure","finishes":["Frost","Canyon Oak","Desert Oak"]},
    {"slug":"allure-echo","name":"Echo","collection":"Allure","finishes":["Dove","Mocha","Timber"]},
    {"slug":"allure-galaxy","name":"Galaxy","collection":"Allure","finishes":["Dove","Frost","Indigo","Linen","Nickel","Pitch Black","Pistachio Green","Macadamia Beige","Cobblestone","Horizon","Mocha","Timber","Truffle","Desert Oak","Natural Oak"]},
    {"slug":"allure-luna","name":"Luna","collection":"Allure","finishes":["Dove","Kona","Timber","Truffle","Desert Oak","Natural Oak"]},
    {"slug":"allure-fusion","name":"Fusion","collection":"Allure","finishes":["Dove","Oyster","Stone","Kona","Timber"]},
    {"slug":"allure-nexus","name":"Nexus","collection":"Allure","finishes":["Frost"]},
    {"slug":"quest-metro","name":"Metro","collection":"Quest","finishes":["Frost","Mist","Java"]},
    {"slug":"quest-discovery","name":"Discovery","collection":"Quest","finishes":["Frost"]},
    {"slug":"illume-catalina","name":"Catalina","collection":"Frameless Illume","finishes":["Bianco (ICBG) - Gloss","Grigio (ICGG) - Gloss","Bianco (ICBM) - Matte","Carbone (ICCM) - Matte","COMO ASH 2 - Textured","MURATTI 1 - Textured","MURATTI 4 - Textured","NOCCE 3 - Textured","OLMO 3 - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured","COMO ASH 1 (ICDC) - Textured","FRAPPE 1 (ICDC) - Textured","ICE CREAM 1 (ICDC) - Textured","IDA 1 (ICDC) - Textured","IDA 2 (ICDC) - Textured","NOCCE 1 (ICDC) - Textured","ROSALES 1 (ICDC) - Textured","ROSALES 2 (ICDC) - Textured","ROSALES 3 (ICDC) - Textured","WOODLINE 1 (ICDC) - Textured","WOODLINE 3 (ICDC) - Textured","WOODLINE 4 (ICDC) - Textured","AGUA MARINA (ICDC) - Gloss","AZUL INDIGO (ICDC) - Gloss","AZUL MARINO (ICDC) - Gloss","BLACK (ICDC) - Gloss","BLANCO (ICDC) - Gloss","CASHMERE (ICDC) - Gloss","EUROLINE (ICDC) - Gloss","GRIS NUBE (ICDC) - Gloss","GUAYANA (ICDC) - Gloss","METALLO 1 (ICDC) - Gloss","METALLO 4 (ICDC) - Gloss","OLIVO (ICDC) - Gloss","TEXTIL PLATA (ICDC) - Gloss","AGUA MARINA (ICDC) - Matte","ANTRACITA (ICDC) - Matte","AZUL INDIGO (ICDC) - Matte","AZUL MARINO (ICDC) - Matte","BASALTO (ICDC) - Matte","BLACK (ICDC) - Matte","BLANCO (ICDC) - Matte","CASHMERE (ICDC) - Matte","GRIS PLOMO (ICDC) - Matte","VERDE SALVIA (ICDC) - Matte"]},
    {"slug":"illume-tuscany","name":"Tuscany","collection":"Frameless Illume","finishes":["COMO ASH 1 (ITDC) - Textured","COMO ASH 2 (ITDC) - Textured","FRAPPE 1 (ITDC) - Textured","IDA 1 (ITDC) - Textured","IDA 2 (ITDC) - Textured","MURATTI 1 (ITDC) - Textured","MURATTI 4 (ITDC) - Textured","NOCCE 1 (ITDC) - Textured","NOCCE 3 (ITDC) - Textured","OLMO 3 (ITDC) - Textured","ROSALES 1 (ITDC) - Textured","ROSALES 2 (ITDC) - Textured","ROSALES 3 (ITDC) - Textured","WOODLINE 1 (ITDC) - Textured","WOODLINE 3 (ITDC) - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured","ANTRACITA (ITDC) - Matte","AZUL INDIGO (ITDC) - Matte","AZUL MARINO (ITDC) - Matte","BASALTO (ITDC) - Matte","BLANCO (ITDC) - Matte","CASHMERE (ITDC) - Matte"]},
    {"slug":"illume-siena","name":"Siena","collection":"Frameless Illume","finishes":["COMO ASH 1 (ISDC) - Textured","COMO ASH 2 (ISDC) - Textured","FRAPPE 1 (ISDC) - Textured","IDA 1 (ISDC) - Textured","IDA 2 (ISDC) - Textured","MURATTI 1 (ISDC) - Textured","MURATTI 4 (ISDC) - Textured","NOCCE 1 (ISDC) - Textured","NOCCE 3 (ISDC) - Textured","OLMO 3 (ISDC) - Textured","ROSALES 1 (ISDC) - Textured","ROSALES 2 (ISDC) - Textured","ROSALES 3 (ISDC) - Textured","WOODLINE 1 (ISDC) - Textured","WOODLINE 3 (ISDC) - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured"]},
    {"slug":"ovela-catalina","name":"Catalina","collection":"Frameless Ovela","finishes":["Bianco (ICBG) - Gloss","Grigio (ICGG) - Gloss","Bianco (ICBM) - Matte","Carbone (ICCM) - Matte","COMO ASH 2 - Textured","MURATTI 1 - Textured","MURATTI 4 - Textured","NOCCE 3 - Textured","OLMO 3 - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured","COMO ASH 1 (ICDC) - Textured","FRAPPE 1 (ICDC) - Textured","ICE CREAM 1 (ICDC) - Textured","IDA 1 (ICDC) - Textured","IDA 2 (ICDC) - Textured","NOCCE 1 (ICDC) - Textured","ROSALES 1 (ICDC) - Textured","ROSALES 2 (ICDC) - Textured","ROSALES 3 (ICDC) - Textured","WOODLINE 1 (ICDC) - Textured","WOODLINE 3 (ICDC) - Textured","WOODLINE 4 (ICDC) - Textured","AGUA MARINA (ICDC) - Gloss","AZUL INDIGO (ICDC) - Gloss","AZUL MARINO (ICDC) - Gloss","BLACK (ICDC) - Gloss","BLANCO (ICDC) - Gloss","CASHMERE (ICDC) - Gloss","EUROLINE (ICDC) - Gloss","GRIS NUBE (ICDC) - Gloss","GUAYANA (ICDC) - Gloss","METALLO 1 (ICDC) - Gloss","METALLO 4 (ICDC) - Gloss","OLIVO (ICDC) - Gloss","TEXTIL PLATA (ICDC) - Gloss","AGUA MARINA (ICDC) - Matte","ANTRACITA (ICDC) - Matte","AZUL INDIGO (ICDC) - Matte","AZUL MARINO (ICDC) - Matte","BASALTO (ICDC) - Matte","BLACK (ICDC) - Matte","BLANCO (ICDC) - Matte","CASHMERE (ICDC) - Matte","GRIS PLOMO (ICDC) - Matte","VERDE SALVIA (ICDC) - Matte"]},
    {"slug":"ovela-tuscany","name":"Tuscany","collection":"Frameless Ovela","finishes":["COMO ASH 1 (ISDC) - Textured","COMO ASH 2 (ISDC) - Textured","FRAPPE 1 (ITDC) - Textured","IDA 1 (ITDC) - Textured","IDA 2 (ITDC) - Textured","MURATTI 1 (ITDC) - Textured","MURATTI 4 (ITDC) - Textured","NOCCE 1 (ITDC) - Textured","NOCCE 3 (ITDC) - Textured","OLMO 3 (ITDC) - Textured","ROSALES 1 (ITDC) - Textured","ROSALES 2 (ITDC) - Textured","ROSALES 3 (ITDC) - Textured","WOODLINE 1 (ITDC) - Textured","WOODLINE 3 (ITDC) - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured","ANTRACITA (ITDC) - Matte","AZUL INDIGO (ITDC) - Matte","AZUL MARINO (ITDC) - Matte","BASALTO (ITDC) - Matte","BLANCO (ITDC) - Matte","CASHMERE (ITDC) - Matte"]},
    {"slug":"ovela-siena","name":"Siena","collection":"Frameless Ovela","finishes":["COMO ASH 1 (ISDC) - Textured","COMO ASH 2 (ISDC) - Textured","FRAPPE 1 (ISDC) - Textured","IDA 1 (ISDC) - Textured","IDA 2 (ISDC) - Textured","MURATTI 1 (ISDC) - Textured","MURATTI 4 (ISDC) - Textured","NOCCE 1 (ISDC) - Textured","NOCCE 3 (ISDC) - Textured","OLMO 3 (ISDC) - Textured","ROSALES 1 (ISDC) - Textured","ROSALES 2 (ISDC) - Textured","ROSALES 3 (ISDC) - Textured","WOODLINE 1 (ISDC) - Textured","WOODLINE 3 (ISDC) - Textured","LIGHT ARTWOOD - Textured","SILK FLOW - Textured","CLUBHOUSE OAK - Textured","FERRARA OAK - Textured","NATURAL ELM - Textured","HICKORY ROCK - Textured"]},
  ] },
  { slug: 'forevermore', name: 'Forevermore Cabinetry', styles: [] },
  { slug: 'golden-home', name: 'Golden Home', styles: [] },
  { slug: 'jk', name: 'J&K Cabinetry', image: '/images/cabinets/jk/e-series-dove.jpg', collections: ['S-Series', 'B-Series', 'E-Series'], styles: [
    { slug: 's-series-white', name: 'White', code: 'S8', collection: 'S-Series', image: '/images/cabinets/jk/s-series-white.webp' },
    { slug: 'b-series-pure', name: 'Pure', code: 'B5', collection: 'B-Series', image: '/images/cabinets/jk/b-series-pure.webp' },
    { slug: 'b-series-pebble', name: 'Pebble', code: 'B6', collection: 'B-Series', image: '/images/cabinets/jk/b-series-pebble.webp' },
    { slug: 'b-series-naval', name: 'Naval', code: 'B7', collection: 'B-Series', image: '/images/cabinets/jk/b-series-naval.webp' },
    { slug: 'b-series-butterscotch', name: 'Butterscotch', code: 'B8', collection: 'B-Series', image: '/images/cabinets/jk/b-series-butterscotch.webp' },
    { slug: 'e-series-dove', name: 'Dove', code: 'E1', collection: 'E-Series', image: '/images/cabinets/jk/e-series-dove.webp' },
    { slug: 'e-series-charcoal', name: 'Charcoal', code: 'E2', collection: 'E-Series', image: '/images/cabinets/jk/e-series-charcoal.webp' },
    { slug: 'e-series-sage', name: 'Sage', code: 'E3', collection: 'E-Series', image: '/images/cabinets/jk/e-series-sage.webp' },
  ] },
  { slug: 'k2-kitchen', name: 'K2 Kitchen', styles: [] },
  { slug: 'vita', name: 'Vita Cabinetry', image: '/images/cabinets/vita/emerald-white.jpg', guide: 'https://www.vitacabinetry.com/product/', collections: ['Emerald', 'Trillion'], styles: [
    { slug: 'emerald-white', name: 'Emerald White', collection: 'Emerald', image: '/images/cabinets/vita/emerald-white.jpg' },
    { slug: 'emerald-dove', name: 'Emerald Dove', collection: 'Emerald', image: '/images/cabinets/vita/emerald-dove.jpg' },
    { slug: 'emerald-gray', name: 'Emerald Gray', collection: 'Emerald', image: '/images/cabinets/vita/emerald-gray.webp', officialUrl: 'https://www.vitacabinetry.com/product-detail/emerald-gray/121/' },
    { slug: 'emerald-blue', name: 'Emerald Blue', collection: 'Emerald', image: '/images/cabinets/vita/emerald-blue.jpg' },
    { slug: 'emerald-stone', name: 'Emerald Stone', collection: 'Emerald', image: '/images/cabinets/vita/emerald-stone.jpg' },
    { slug: 'emerald-natural', name: 'Emerald Natural', collection: 'Emerald', image: '/images/cabinets/vita/emerald-natural.webp', officialUrl: 'https://www.vitacabinetry.com/product-detail/emerald-natural-door-style/350/' },
    { slug: 'emerald-pebble', name: 'Emerald Pebble', collection: 'Emerald', image: '/images/cabinets/vita/emerald-pebble.jpg' },
    { slug: 'trillion-white', name: 'Trillion White', collection: 'Trillion', image: '/images/cabinets/vita/trillion-white.webp', officialUrl: 'https://www.vitacabinetry.com/trillion-white/' },
    { slug: 'trillion-gray', name: 'Trillion Gray', collection: 'Trillion', image: '/images/cabinets/vita/trillion-gray.jpg' },
  ] },
];
export function cabinetQuoteHref(brand: CabinetBrand, style?: CabinetStyle, finish?: string) {
  const params = new URLSearchParams({ cabinetBrand: brand.slug });
  if (style) params.set('cabinetStyle', style.slug);
  if (style && finish && style.finishes?.includes(finish)) params.set('cabinetFinish', finish);
  return '/quote?' + params.toString();
}
export function cabinetSelection(brandSlug: string | null, styleSlug: string | null, requestedFinish?: string | null) {
  const brand = cabinetBrands.find(b => b.slug === brandSlug);
  if (!brand) return undefined;
  const style = brand.styles.find(s => s.slug === styleSlug);
  const finish = style?.finishes?.includes(requestedFinish || '') ? requestedFinish : style?.finish;
  return { brand: brand.name, style: style?.name, styleCode: style?.code, collection: style?.collection, finish };
}
export function cabinetSelectionText(selection: NonNullable<ReturnType<typeof cabinetSelection>>) {
  return ['Cabinet brand: ' + selection.brand, selection.collection && 'Collection: ' + selection.collection, selection.style && 'Door style: ' + selection.style, selection.styleCode && 'Style code: ' + selection.styleCode, selection.finish && 'Finish: ' + selection.finish].filter(Boolean).join('\n');
}
