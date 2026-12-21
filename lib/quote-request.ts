// Shared quote form options and server-side validation.
export const categories = ['Countertops', 'Cabinets', 'Both', 'Other'] as const;
export type QuoteCategory = typeof categories[number];
export const projectTypes = ['Kitchen', 'Kitchen island', 'Bathroom / vanity', 'Laundry room', 'Commercial', 'Other / not sure'] as const;
export const timelines = ['As soon as possible', 'Within 1 month', '1–3 months', '3+ months', 'Just planning'] as const;
export function serviceOptions(category: string): string[] {
  if (category === 'Countertops') return ['Slab / material only', 'Fabrication only', 'Installation only', 'Fabrication & installation', 'Material, fabrication & installation', 'Not sure'];
  if (category === 'Cabinets') return ['Cabinets only', 'Cabinets & assembly', 'Cabinets & delivery', 'Cabinets & installation', 'Cabinets, assembly, delivery & installation', 'Not sure'];
  return ['Materials only', 'Materials & installation', 'Installation only', 'Not sure'];
}
export const needsZip = (service: string) => /installation|delivery/i.test(service);
export type QuoteImage = {
  publicId: string; secureUrl: string; width?: number; height?: number;
  bytes?: number; format?: string; originalName?: string;
};
export type QuoteInput = {
  name: string; email: string; phone: string; zipCode: string; productName: string;
  productId: string; sku: string; notes: string; material: string; dimensions: string;
  images: QuoteImage[];
};
function field(data: Record<string, unknown>, key: string, max: number): string {
  const value = data[key];
  if (value == null) return '';
  if (typeof value !== 'string' || value.length > max) throw new Error('Invalid ' + key);
  return value.trim();
}
function choice(value: string, options: readonly string[], label: string, required = false) {
  if ((required || value) && !options.includes(value)) throw new Error('Invalid ' + label);
  return value;
}
export function validateQuote(raw: unknown): QuoteInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Invalid request');
  const data = raw as Record<string, unknown>;
  const modern = data.formVersion === 2;
  const name = field(data, 'name', 120), email = field(data, 'email', 254);
  const phone = field(data, 'phone', 40), zipCode = field(data, 'zipCode', 12);
  if (!name || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\r\n]/.test(email)) throw new Error('Enter a valid name and email address.');
  if (modern && (phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15)) throw new Error('Enter a valid phone number.');
  const category = choice(field(data, 'category', 40), categories, 'category', modern);
  const project = choice(field(data, 'projectType', 80), projectTypes, 'project type', modern);
  const service = choice(field(data, 'service', 100), serviceOptions(category), 'service', modern);
  if ((modern && needsZip(service) && !zipCode) || (zipCode && modern && !/^\d{5}(?:-\d{4})?$/.test(zipCode))) throw new Error('Enter a valid project ZIP code.');
  const timeline = choice(field(data, 'timeline', 80), timelines, 'timeline');
  const squareFeet = field(data, 'squareFeet', 30);
  if (squareFeet && (!/^\d+(?:\.\d+)?$/.test(squareFeet) || +squareFeet <= 0 || +squareFeet > 100000)) throw new Error('Enter a valid approximate square footage.');
  const material = field(data, 'material', 120);
  const supplier = field(data, 'supplier', 200);
  const location = field(data, 'supplierLocation', 400);
  const productId = field(data, 'productId', 200), productName = field(data, 'productName', 400), sku = field(data, 'sku', 120);
  const dimensions = field(data, 'dimensions', 500);
  const cabinetDetails = field(data, 'cabinetDetails', 1200);
  const extra = field(data, 'notes', 5000);
  const details = [
    category && 'Category: ' + category,
    project && 'Project type: ' + project,
    service && 'Services needed: ' + service,
    squareFeet && 'Approximate countertop area: ' + squareFeet + ' sq ft',
    timeline && 'Timeline: ' + timeline,
    material && 'Material: ' + material,
    supplier && 'Supplier: ' + supplier,
    location && 'Supplier location (confirm availability): ' + location,
    productId && !/^[0-9a-f]{24}$/i.test(productId) && 'Product reference: ' + productId,
    cabinetDetails,
    extra && 'Additional information: ' + extra,
  ].filter(Boolean).join('\n');
  const rawImages = data.images ?? [];
  if (!Array.isArray(rawImages) || rawImages.length > 8) throw new Error('Upload at most 8 files.');
  const images: QuoteImage[] = rawImages.map((image: unknown) => {
    if (!image || typeof image !== 'object' || Array.isArray(image)) throw new Error('Invalid uploaded file.');
    const item = image as Record<string, unknown>;
    const publicId = field(item, 'publicId', 500);
    const secureUrl = field(item, 'secureUrl', 2000);
    let url: URL;
    try { url = new URL(secureUrl); } catch { throw new Error('Invalid uploaded file link.'); }
    if (!publicId || url.protocol !== 'https:' || url.hostname !== 'res.cloudinary.com' || url.username || url.password || url.port || !/\/(?:image|raw|video)\/upload\//.test(url.pathname)) throw new Error('Invalid uploaded file link.');
    const numeric = (key: string) => typeof item[key] === 'number' && Number.isSafeInteger(item[key]) && Number(item[key]) >= 0 && Number(item[key]) <= 2147483647 ? Number(item[key]) : undefined;
    return { publicId, secureUrl: url.href, width: numeric('width'), height: numeric('height'), bytes: numeric('bytes'), format: field(item, 'format', 30) || undefined, originalName: field(item, 'originalName', 255) || undefined };
  });
  return {name,email,phone,zipCode,productId,productName,sku,notes:details,material,dimensions:dimensions || (squareFeet ? squareFeet + ' sq ft' : ''),images};
}
export function formatQuote(input: QuoteInput, reference?: string): string {
  return [
    reference && 'Quote reference: ' + reference,
    'Product: ' + (input.productName || 'General quote'),
    input.sku && 'SKU: ' + input.sku,
    'Name: ' + input.name,
    'Email: ' + input.email,
    input.phone && 'Phone: ' + input.phone,
    input.zipCode && 'Project ZIP code: ' + input.zipCode,
    input.dimensions && 'Dimensions / area: ' + input.dimensions,
    '',
    input.notes,
    input.images.length ? '\nUploaded files:\n' + input.images.map((image,i) => (i+1) + '. ' + (image.originalName || 'Project file') + ': ' + image.secureUrl).join('\n') : '',
  ].filter(Boolean).join('\n');
}
