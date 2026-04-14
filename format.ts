export function formatKES(cents: number): string {
  const shillings = cents / 100;
  return `KSh ${shillings.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export const PERISHABLE_TYPES = ['Fresh Produce', 'Bakery', 'Dairy'];

export function isPerishable(product: any): boolean {
  if (!product) return false;
  if (product.tags?.includes('perishable')) return true;
  if (product.product_type && PERISHABLE_TYPES.includes(product.product_type)) return true;
  return false;
}
