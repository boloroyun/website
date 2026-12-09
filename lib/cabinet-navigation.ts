type MenuLink = { name: string; href: string };
export function cabinetMenu(href: string, existing: MenuLink[] = []): MenuLink[] {
  const labels = ['Custom Cabinets', 'Stock & Semi-Custom Cabinets', 'Vanity Cabinets'];
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const remaining = existing.filter(x => x.href !== href && x.href !== '/cabinets/brands');
  const ordered = labels.flatMap(name => {
    const match = remaining.find(x => normalize(x.name) === normalize(name));
    return match ? [match] : [];
  });
  return [{ name: 'View All Cabinets', href }, { name: 'Shop by Brand', href: '/cabinets/brands' }, ...ordered, ...remaining.filter(x => !ordered.includes(x))];
}
export function withCabinetMenu<T extends { name: string; href: string; hasSubmenu?: boolean; submenu?: MenuLink[] }>(items: T[]): T[] {
  const withCabinets = items.some(item => item.name.toLowerCase() === 'cabinets' || item.href === '/category/cabinets')
    ? items : [...items, { name: 'CABINETS', href: '/category/cabinets' } as T];
  return withCabinets.map(item => item.name.toLowerCase() === 'cabinets' || item.href === '/category/cabinets'
    ? { ...item, hasSubmenu: true, submenu: cabinetMenu(item.href, item.submenu) } : item);
}
