/**
 * Customer-facing, price-free selection of SKU codes verified in the manufacturer's
 * 2026 21st Century Cabinetry catalog, PDF page numbering includes front matter.
 * Codes are identifiers, not a promise that each style/finish is stocked for each SKU.
 * Never import supplier list price columns into this module.
 */
export type CenturyCategory =
  | 'Base cabinets' | 'Wall cabinets' | 'Corner cabinets'
  | 'Tall & pantry cabinets' | 'Vanity cabinets'
  | 'Glass & decorative' | 'Moldings & panels' | 'Accessories';

export type CenturyItem = Readonly<{
  sku: string;
  category: CenturyCategory;
  label: string;
  catalogPage: number;
}>;

type Row = readonly [CenturyCategory, string, number, string];
const rows: readonly Row[] = [
  ['Base cabinets', 'Base cabinet — one drawer and door', 21, 'B09 B12 B15 B18 B21 B24 B27 B30 B33 B36 BFH09'],
  ['Base cabinets', 'Three-drawer base cabinet', 22, 'DB12-3 DB15-3 DB18-3 DB21-3 DB24-3 DB30-3 DB36-3'],
  ['Base cabinets', 'Pot drawer cabinet', 22, 'PD18-2 PD30-2 PD36-2'],
  ['Base cabinets', 'Blind corner base cabinet', 23, 'BBC39 BBC42'],
  ['Base cabinets', 'Base end cabinet and shelf', 23, 'BEC24 BES09'],
  ['Base cabinets', 'Base microwave cabinet', 24, 'BMC24 BMC30'],
  ['Base cabinets', 'Base corner cabinet', 24, 'BLS33N BLS36N'],
  ['Base cabinets', 'Spice rack cabinet', 25, 'BSR06 BSR09 BSR12 UTC12'],
  ['Base cabinets', 'Corner sink cabinet', 25, 'CSB36'],
  ['Base cabinets', 'Farm sink cabinet', 28, 'FSB30 FSB36'],
  ['Base cabinets', 'Sink base cabinet', 28, 'SB24 SB27 SB30 SB33 SB36'],

  ['Wall cabinets', 'Wall cabinet', 29, 'W0930 W1230 W1530 W1830 W2130 W0936 W1236 W1536 W1836 W2136 W0942 W1242 W1542 W1842 W2142'],
  ['Wall cabinets', 'Two-door wall cabinet', 30, 'W2430 W2730 W3030 W3330 W3630 W2436 W2736 W3036 W3336 W3636 W2442 W2742 W3042 W3342 W3642'],
  ['Wall cabinets', 'Short wall cabinet', 31, 'W2412 W3012 W3312 W3612 W2415 W3015 W3315 W3615 W2418 W3018 W3318 W3618'],
  ['Wall cabinets', '21-inch and 24-inch high wall cabinet', 32, 'W3021 W3621 W2424 W3024 W3324 W3624'],
  ['Wall cabinets', 'Refrigerator cabinet', 32, 'W301224 W331224 W361224 W301524 W331524 W361524'],
  ['Wall cabinets', 'Refrigerator cabinet', 33, 'W301824 W331824 W361824 W302124 W332124 W362124 W302424 W332424 W362424'],
  ['Wall cabinets', 'Wall microwave cabinet', 37, 'WMC3030 WMC3036 WMC3042'],
  ['Wall cabinets', 'Wall end shelf', 38, 'WES0930 WES0936 WES0942'],
  ['Wall cabinets', 'Wine rack cabinet', 38, 'WR30 WR36'],

  ['Corner cabinets', 'Wall diagonal corner cabinet', 34, 'WDC2430 WDC2436 WDC2442'],
  ['Corner cabinets', 'Deep diagonal corner cabinet', 35, 'WDC273615 WDC274215'],
  ['Corner cabinets', 'Wall lazy Susan cabinet', 35, 'WLS2430 WLS2436 WLS2442'],
  ['Corner cabinets', 'Wall end cabinet', 36, 'WEC1230 WEC1236 WEC1242'],
  ['Corner cabinets', 'Base angle cabinet', 26, 'BEA12L BEA12R'],
  ['Corner cabinets', 'Standing wall cabinet', 26, 'STW1848 STW1854 STW1860'],

  ['Tall & pantry cabinets', 'Oven cabinet', 39, 'OC338424 OC339024 OC339624'],
  ['Tall & pantry cabinets', '18-inch wide pantry', 40, 'WP188424 WP189024 WP189624'],
  ['Tall & pantry cabinets', '24-inch and 30-inch wide pantry', 41, 'WP248424 WP249024 WP249624 WP308424 WP309024 WP309624'],

  ['Vanity cabinets', 'Vanity sink base', 44, 'FA2421 FA3021'],
  ['Vanity cabinets', 'Vanity sink base with two drawers', 45, 'FA3021DL FA3021DR FA3621DL FA3621DR'],
  ['Vanity cabinets', 'Vanity drawer base', 46, 'SVA12D SVA15D SVA18D'],
  ['Vanity cabinets', 'Vanity knee drawer', 46, 'FD30'],

  ['Glass & decorative', 'Glass door cabinet', 42, 'GW1212 GD1212 GW1512 GD1512 GW1812 GD1812 GW2112 GD2112 GW1215 GD1215 GW1515 GD1515 GW1815 GD1815 GW2115 GD2115'],
  ['Glass & decorative', 'Glass door cabinet', 43, 'GW2412 GD2412 GW2712 GD2712 GW3012 GD3012 GW3312 GD3312 GW3612 GD3612 GW2415 GD2415 GW2715 GD2715 GW3015 GD3015 GW3315 GD3315 GW3615 GD3615'],
  ['Glass & decorative', 'Glass door corner cabinet', 44, 'GWDC2412 GD1512'],
  ['Glass & decorative', 'Decorative wall door', 48, 'D1212W D1215W D1230W D1236W D1242W'],
  ['Glass & decorative', 'Decorative base door and pantry side door', 48, 'D2430B D1249W'],
  ['Glass & decorative', 'Dishwasher panel', 49, 'DWR3'],
  ['Glass & decorative', 'Glass door', 49, 'GD1230 GD1530 GD1830 GD1236 GD1536 GD1836 GD1242 GD1542 GD1842'],

  ['Moldings & panels', 'Crown molding', 52, 'ACM8-2 ACM8-C CM8-C ACM8-S'],
  ['Moldings & panels', 'Crown molding', 53, 'CCM8-1 CCM8-2'],
  ['Moldings & panels', 'Outside corner molding', 51, 'OCM8'],
  ['Moldings & panels', 'Baseboard molding', 55, 'BM8-4.5'],
  ['Moldings & panels', 'Ogee molding and quarter round', 55, 'OGM8 QR8'],
  ['Moldings & panels', 'Back panel', 56, 'BP3696 BP4896'],
  ['Moldings & panels', 'Wall filler', 57, 'WF330 WF336 WF342 WF396 WF153096 WF630 WF636 WF642 WF696'],
  ['Moldings & panels', 'Toe kick and rosette', 57, 'TK8 FB3X3'],
  ['Moldings & panels', 'Decorative corbel', 47, 'CORBEL-1 CORBEL-2'],

  ['Accessories', 'Floating shelf', 58, 'WSF3612 WSF4812'],
  ['Accessories', 'Waste basket', 59, 'WB15 WB18 WB21'],
  ['Accessories', 'Lazy Susan tray', 59, 'BLS-Tray'],
  ['Accessories', 'Roll-out tray', 60, 'RD15 RD18 RD21 RD24 RD27 RD30 RD33 RD36'],
  ['Accessories', 'Drawer accessories', 60, 'SO 15-21|SO 24-30|SR30|TILT OUT TRAYS'],
  ['Accessories', 'Kitchen hood cover', 50, 'HC30 HC36 CHC39'],
  ['Accessories', 'Turned column', 50, 'SPOOL-1 SPOOL-2 SPOOL-3'],
  ['Accessories', 'Split spool', 51, 'SS30'],
  ['Accessories', 'Fluted filler', 51, 'PCVFF396'],
  ['Accessories', 'Wine rack and glass rack', 38, '30GR 36GR'],
];

const splitCodes = (raw: string) => raw.includes('|') ? raw.split('|') : raw.split(/\s+/);

export const centuryCategories: CenturyCategory[] = [
  'Base cabinets', 'Wall cabinets', 'Corner cabinets',
  'Tall & pantry cabinets', 'Vanity cabinets', 'Glass & decorative',
  'Moldings & panels', 'Accessories'
];

export const centuryItems: CenturyItem[] = rows.flatMap(([category,label,catalogPage,values]) =>
  splitCodes(values).map(sku => ({ category, label, sku, catalogPage }))
);
export const centurySkuSet = new Set(centuryItems.map(item => item.sku));

export function centuryQuoteHref(item: CenturyItem, styleSlug?: string) {
  const params = new URLSearchParams({
    productName: '21st Century Cabinetry — ' + item.label + ' (' + item.sku + ')',
    sku: item.sku
  });
  if (styleSlug) {
    params.set('cabinetBrand','21st-century');
    params.set('cabinetStyle',styleSlug);
  }
  return '/quote?' + params.toString();
}
