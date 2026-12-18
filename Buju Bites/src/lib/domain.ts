import type { Cart, CartLine, OrderStatus, Promotion, Restaurant, Role, Totals } from '../types';

export const STATUS_FLOW: OrderStatus[] = [
  'placed',
  'accepted',
  'preparing',
  'ready',
  'assigned',
  'picked_up',
  'delivered',
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  placed: 'Placed',
  accepted: 'Accepted',
  preparing: 'Preparing',
  ready: 'Ready for pickup',
  assigned: 'Assigned',
  picked_up: 'Picked up',
  delivered: 'Delivered',
  declined: 'Declined',
};

/** Short explanation shown to customers alongside each status. */
export const STATUS_CUSTOMER_NOTE: Record<OrderStatus, string> = {
  placed: 'Waiting for the restaurant to accept.',
  accepted: 'The restaurant accepted your order.',
  preparing: 'Your food is being prepared.',
  ready: 'Packed and waiting for a delivery partner.',
  assigned: 'A delivery partner is heading to the restaurant.',
  picked_up: 'Your order is on its way.',
  delivered: 'Delivered. Enjoy your meal!',
  declined: 'The restaurant could not take this order. No charge was made.',
};

export const ROLE_LABEL: Record<Role | 'system', string> = {
  customer: 'Customer',
  vendor: 'Restaurant',
  driver: 'Delivery partner',
  admin: 'Super admin',
  system: 'System',
};

export const TERMINAL: OrderStatus[] = ['delivered', 'declined'];
export const isActive = (s: OrderStatus) => !TERMINAL.includes(s);

export const stepIndex = (s: OrderStatus) => STATUS_FLOW.indexOf(s);

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (n: number) => usd.format(n);
export const round2 = (n: number) => Math.round(n * 100) / 100;

export const TAX_RATE = 0.07; // illustrative
export const SERVICE_RATE = 0.08; // illustrative
export const SERVICE_MIN = 1.5;
export const COMMISSION_RATE = 0.15; // illustrative vendor commission
export const PROCESSING_RATE = 0.029; // illustrative
export const PROCESSING_FLAT = 0.3;

export const lineTotal = (l: CartLine) => round2(l.unitPrice * l.qty);
export const cartCount = (c: Cart) => c.lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (c: Cart) => round2(c.lines.reduce((n, l) => n + lineTotal(l), 0));

export function activePromo(promos: Promotion[], subtotal: number): Promotion | undefined {
  return promos.find((p) => p.active && subtotal >= p.minSubtotal);
}

export function computeTotals(
  subtotal: number,
  restaurant: Restaurant | undefined,
  tipPct: number,
  promos: Promotion[],
): Totals & { promo?: Promotion } {
  const deliveryFee = restaurant ? restaurant.deliveryFee : 0;
  const serviceFee = subtotal > 0 ? round2(Math.max(SERVICE_MIN, subtotal * SERVICE_RATE)) : 0;
  const promo = subtotal > 0 ? activePromo(promos, subtotal) : undefined;
  let promoDiscount = 0;
  if (promo?.kind === 'free_delivery') promoDiscount = deliveryFee;
  if (promo?.kind === 'percent') promoDiscount = round2(subtotal * (promo.value / 100));
  const tax = round2(subtotal * TAX_RATE);
  const tip = round2(subtotal * (tipPct / 100));
  const total = round2(subtotal + deliveryFee + serviceFee - promoDiscount + tax + tip);
  return { subtotal, deliveryFee, serviceFee, promoDiscount, tax, tip, total, promo };
}

/** Illustrative driver pay: base + per-mile + 100% of tip. */
export const driverPayFor = (distanceMi: number, tip: number) => round2(3.5 + distanceMi * 0.85 + tip);

export const vendorNet = (gross: number) =>
  round2(gross - gross * COMMISSION_RATE - (gross * PROCESSING_RATE + PROCESSING_FLAT));

export function timeAgo(ts: number, now = Date.now()): string {
  const m = Math.round((now - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

export const clock = (ts: number) =>
  new Date(ts).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

export const shortDate = (ts: number) =>
  new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export const dayLabel = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const weekdayShort = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
};

export const isToday = (ts: number) => new Date(ts).toDateString() === new Date().toDateString();
export const daysAgoOf = (ts: number) => {
  const a = new Date(ts);
  a.setHours(0, 0, 0, 0);
  const b = new Date();
  b.setHours(0, 0, 0, 0);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
};

export const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

export function to12h(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hr = h % 12 || 12;
  return m ? `${hr}:${String(m).padStart(2, '0')} ${suffix}` : `${hr} ${suffix}`;
}

export const itemCount = (lines: { qty: number }[]) => {
  const n = lines.reduce((a, l) => a + l.qty, 0);
  return `${n} item${n === 1 ? '' : 's'}`;
};
