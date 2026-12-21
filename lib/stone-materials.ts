// Public catalog material taxonomy; kept in sync with the supplier manifest by tests.
export const countertopMaterials: string[] = [
  "Granite",
  "Marble",
  "Quartz",
  "Quartzite",
  "Porcelain",
  "Soapstone",
  "Travertine",
  "Dolomite",
  "Limestone",
  "Basalt",
  "Engineered Marble",
  "Mineral Surfaces",
  "Ultracompact Surfaces",
  "Natural Stone",
  "Semi-Precious Stone",
  "Calcite",
  "Onyx",
  "Slate"
];

export const STONE_CATALOG_HREF = '/countertops/supplier-catalog';

const materialKey = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function countertopMaterial(value?: string | null): string {
  if (!value) return '';
  const key = materialKey(value);
  return countertopMaterials.find(material => materialKey(material) === key) ?? '';
}

export function countertopMaterialHref(value?: string | null): string {
  const material = countertopMaterial(value);
  return material ? STONE_CATALOG_HREF + '?' + new URLSearchParams({ material }).toString() : STONE_CATALOG_HREF;
}
