/*
 * Single shared demo store. Every role reads and writes the same state, so one order moves
 * through customer, vendor, delivery partner and admin screens with one ID and one history.
 * State persists to localStorage and syncs between browser tabs.
 */
import { useSyncExternalStore } from 'react';
import type { Address, CartLine, DemoState, Driver, MenuItem, Order, OrderStatus, Restaurant, Role } from '../types';
import { createSeed, DEMO_CUSTOMER_ID, DEMO_CUSTOMER_NAME, DEMO_DRIVER_ID, SEED_VERSION } from '../data/seed';
import { cartSubtotal, computeTotals, driverPayFor, round2, STATUS_LABEL, uid } from '../lib/domain';
import { routeDistance } from '../lib/geo';

const KEY = 'buju-bites-demo-state';

export interface Result {
  ok: boolean;
  message: string;
  id?: string;
}
const ok = (message: string, id?: string): Result => ({ ok: true, message, id });
const fail = (message: string): Result => ({ ok: false, message });

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === SEED_VERSION) return parsed;
    }
  } catch {
    /* fall through to a fresh seed */
  }
  return createSeed();
}

let state: DemoState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage may be unavailable (private mode); the demo still works in memory */
  }
}

function set(next: DemoState) {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

function update(fn: (s: DemoState) => DemoState) {
  set(fn(state));
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    state = e.newValue ? (JSON.parse(e.newValue) as DemoState) : createSeed();
    listeners.forEach((l) => l());
  });
}

export function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const getState = () => state;

/** Whole-state hook. Derive lists in components (with useMemo) so snapshots stay stable. */
export function useStore(): DemoState {
  return useSyncExternalStore(subscribe, getState);
}

/* ---------------- helpers ---------------- */

const patchOrder = (id: string, fn: (o: Order) => Order) =>
  update((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) }));

const findOrder = (id: string) => state.orders.find((o) => o.id === id);
export const findRestaurant = (s: DemoState, id: string | null | undefined) =>
  s.restaurants.find((r) => r.id === id);

function transition(id: string, from: OrderStatus[], to: OrderStatus, by: Role, extra: Partial<Order> = {}, note?: string): Result {
  const o = findOrder(id);
  if (!o) return fail(`Order ${id} was not found.`);
  if (!from.includes(o.status)) {
    return fail(`${id} is ${STATUS_LABEL[o.status]}, so it can’t move to ${STATUS_LABEL[to]}.`);
  }
  patchOrder(id, (cur) => ({
    ...cur,
    ...extra,
    status: to,
    history: [...cur.history, { status: to, at: Date.now(), by, note }],
  }));
  return ok(`${id} is now ${STATUS_LABEL[to]}.`, id);
}

export const activeDeliveryFor = (s: DemoState, driverId: string) =>
  s.orders.find((o) => o.driverId === driverId && (o.status === 'assigned' || o.status === 'picked_up'));

/** Offers: ready orders without a driver. Declined orders never reach this state. */
export const openOffers = (s: DemoState) =>
  s.orders
    .filter((o) => o.status === 'ready' && !o.driverId)
    // Walkthrough orders first so the live demo order is always the top offer.
    .sort((a, b) => Number(!!b.walkthrough) - Number(!!a.walkthrough) || b.createdAt - a.createdAt);

/* ---------------- actions ---------------- */

export const actions = {
  reset() {
    const fresh = createSeed();
    set(fresh);
    return ok('Demo data restored to the starting point.');
  },

  setLastRestaurant(id: string) {
    if (state.lastRestaurantId !== id) update((s) => ({ ...s, lastRestaurantId: id }));
  },

  /* ----- cart ----- */
  addToCart(item: MenuItem, qty: number, options: CartLine['options'], note: string, replace = false): Result & { conflict?: boolean } {
    const r = findRestaurant(state, item.restaurantId);
    if (!r) return fail('Restaurant not found.');
    if (!item.available) return fail(`${item.name} is sold out right now.`);
    if (state.cart.restaurantId && state.cart.restaurantId !== item.restaurantId && state.cart.lines.length && !replace) {
      return { ...fail('Your cart has items from another restaurant.'), conflict: true };
    }
    const unitPrice = round2(item.price + options.reduce((n, o) => n + o.price, 0));
    const key = `${item.id}|${options.map((o) => o.choice).join(',')}|${note.trim()}`;
    update((s) => {
      const base = replace || s.cart.restaurantId !== item.restaurantId ? [] : s.cart.lines;
      const existing = base.find((l) => l.lineId === key);
      const lines = existing
        ? base.map((l) => (l.lineId === key ? { ...l, qty: l.qty + qty } : l))
        : [...base, { lineId: key, itemId: item.id, name: item.name, unitPrice, qty, options, note: note.trim() || undefined, image: item.image }];
      return { ...s, cart: { restaurantId: item.restaurantId, lines } };
    });
    return ok(`Added ${qty} × ${item.name} to your cart.`);
  },

  setQty(lineId: string, qty: number) {
    update((s) => {
      const lines = s.cart.lines
        .map((l) => (l.lineId === lineId ? { ...l, qty } : l))
        .filter((l) => l.qty > 0);
      return { ...s, cart: { restaurantId: lines.length ? s.cart.restaurantId : null, lines } };
    });
  },

  clearCart() {
    update((s) => ({ ...s, cart: { restaurantId: null, lines: [] } }));
  },

  setCheckout(patch: Partial<DemoState['checkout']>) {
    update((s) => ({ ...s, checkout: { ...s.checkout, ...patch } }));
  },

  placeOrder(): Result {
    const s = state;
    const r = findRestaurant(s, s.cart.restaurantId);
    const customer = s.customers.find((c) => c.id === DEMO_CUSTOMER_ID);
    if (!r || !s.cart.lines.length) return fail('Your cart is empty.');
    if (customer?.accountStatus === 'suspended') return fail('This demo account is suspended by an admin. Reactivate it in Super Admin → People.');
    if (!r.isOpen || r.paused) return fail(`${r.name} isn’t taking orders right now.`);
    const unavailable = s.cart.lines.filter((l) => !s.menu.find((m) => m.id === l.itemId)?.available);
    if (unavailable.length) return fail(`${unavailable.map((l) => l.name).join(', ')} just sold out. Remove it to continue.`);
    const address = s.addresses.find((a) => a.id === s.checkout.addressId);
    if (!address) return fail('Choose a delivery address.');
    const subtotal = cartSubtotal(s.cart);
    if (subtotal < r.minOrder) return fail(`${r.name} has a $${r.minOrder} minimum. Add a little more.`);
    const { promo, ...totals } = computeTotals(subtotal, r, s.checkout.tipPct, s.promotions);
    const id = `BB-${s.nextOrderNumber}`;
    const distanceMi = routeDistance(r.mapPoint, address.mapPoint);
    const now = Date.now();
    const order: Order = {
      id,
      restaurantId: r.id,
      customerId: DEMO_CUSTOMER_ID,
      customerName: DEMO_CUSTOMER_NAME,
      lines: s.cart.lines,
      totals,
      promoCode: promo?.code,
      address: { ...address, instructions: s.checkout.note.trim() || address.instructions },
      status: 'placed',
      createdAt: now,
      history: [{ status: 'placed', at: now, by: 'customer' }],
      distanceMi,
      driverPay: driverPayFor(distanceMi, totals.tip),
      walkthrough: true,
    };
    set({
      ...s,
      orders: [order, ...s.orders],
      nextOrderNumber: s.nextOrderNumber + 1,
      cart: { restaurantId: null, lines: [] },
      checkout: { ...s.checkout, note: '' },
      promotions: promo ? s.promotions.map((p) => (p.id === promo.id ? { ...p, redemptions: p.redemptions + 1 } : p)) : s.promotions,
      customers: s.customers.map((c) =>
        c.id === DEMO_CUSTOMER_ID ? { ...c, orderCount: c.orderCount + 1, lifetimeSpend: round2(c.lifetimeSpend + totals.total) } : c,
      ),
    });
    return ok(`Order ${id} placed.`, id);
  },

  reorder(orderId: string): Result {
    const o = findOrder(orderId);
    if (!o) return fail('Order not found.');
    const r = findRestaurant(state, o.restaurantId);
    if (!r || !r.isOpen || r.paused) return fail(`${r?.name ?? 'This restaurant'} is closed right now.`);
    const lines = o.lines.filter((l) => state.menu.find((m) => m.id === l.itemId)?.available);
    if (!lines.length) return fail('None of those items are available right now.');
    const menuPrice = (l: CartLine) => {
      const item = state.menu.find((m) => m.id === l.itemId)!;
      return round2(item.price + l.options.reduce((n, x) => n + x.price, 0));
    };
    update((s) => ({
      ...s,
      cart: { restaurantId: o.restaurantId, lines: lines.map((l) => ({ ...l, unitPrice: menuPrice(l) })) },
    }));
    const skipped = o.lines.length - lines.length;
    return ok(skipped ? `Added ${lines.length} items. ${skipped} unavailable item skipped.` : `Added ${lines.length} items from ${r.name}.`);
  },

  rateOrder(id: string, stars: number, comment: string): Result {
    const o = findOrder(id);
    if (!o) return fail('Order not found.');
    if (o.status !== 'delivered') return fail('You can rate an order once it’s delivered.');
    if (o.rating) return fail('You already rated this order.');
    if (stars < 1) return fail('Choose a star rating.');
    patchOrder(id, (cur) => ({ ...cur, rating: { stars, comment: comment.trim(), at: Date.now() } }));
    return ok('Thanks! Your rating was shared with the restaurant.');
  },

  /* ----- addresses ----- */
  saveAddress(a: Address): Result {
    if (!a.label.trim() || !a.line1.trim()) return fail('Add a label and a street address.');
    update((s) => {
      const exists = s.addresses.some((x) => x.id === a.id);
      return { ...s, addresses: exists ? s.addresses.map((x) => (x.id === a.id ? a : x)) : [...s.addresses, a] };
    });
    return ok(`Saved “${a.label}”.`);
  },
  removeAddress(id: string): Result {
    if (state.addresses.length <= 1) return fail('Keep at least one address.');
    update((s) => ({
      ...s,
      addresses: s.addresses.filter((a) => a.id !== id),
      checkout: s.checkout.addressId === id ? { ...s.checkout, addressId: null } : s.checkout,
    }));
    return ok('Address removed.');
  },

  /* ----- vendor ----- */
  vendorAccept: (id: string) => transition(id, ['placed'], 'accepted', 'vendor'),
  vendorDecline: (id: string, reason: string) =>
    transition(id, ['placed'], 'declined', 'vendor', { declineReason: reason }, reason),
  vendorStartPreparing: (id: string) => transition(id, ['accepted'], 'preparing', 'vendor'),
  vendorMarkReady: (id: string) => transition(id, ['preparing'], 'ready', 'vendor'),

  updateMenuItem(id: string, patch: Partial<MenuItem>): Result {
    if (patch.name !== undefined && !patch.name.trim()) return fail('Item name can’t be empty.');
    if (patch.price !== undefined && (!Number.isFinite(patch.price) || patch.price <= 0)) return fail('Enter a price above $0.');
    update((s) => ({ ...s, menu: s.menu.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
    return ok('Menu updated. Customers see the change right away.');
  },

  addMenuItem(restaurantId: string, item: Pick<MenuItem, 'name' | 'price' | 'category' | 'description'>): Result {
    if (!item.name.trim()) return fail('Item name is required.');
    if (!(item.price > 0)) return fail('Enter a price above $0.');
    const id = uid('item');
    update((s) => ({ ...s, menu: [...s.menu, { ...item, id, restaurantId, available: true }] }));
    return ok(`${item.name} added to the menu.`, id);
  },

  updateRestaurant(id: string, patch: Partial<Restaurant>): Result {
    if (patch.name !== undefined && !patch.name.trim()) return fail('Store name can’t be empty.');
    update((s) => ({ ...s, restaurants: s.restaurants.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));
    return ok('Store settings saved.');
  },

  /* ----- driver ----- */
  setDriverOnline(online: boolean): Result {
    const d = state.drivers.find((x) => x.id === DEMO_DRIVER_ID)!;
    if (online && d.accountStatus !== 'active') return fail('This partner account is suspended. Reactivate it in Super Admin → People.');
    if (!online && activeDeliveryFor(state, DEMO_DRIVER_ID)) return fail('Finish your active delivery before going offline.');
    update((s) => ({
      ...s,
      drivers: s.drivers.map((x) => (x.id === DEMO_DRIVER_ID ? { ...x, online } : x)),
      shiftStartedAt: online ? s.shiftStartedAt ?? Date.now() : null,
    }));
    return ok(online ? 'You’re online. New offers will appear in Offers.' : 'You’re offline.');
  },

  driverAccept(id: string): Result {
    const s = state;
    const d = s.drivers.find((x) => x.id === DEMO_DRIVER_ID)!;
    const o = findOrder(id);
    if (!d.online) return fail('Go online to accept offers.');
    if (activeDeliveryFor(s, DEMO_DRIVER_ID)) return fail('Finish your active delivery first.');
    if (!o) return fail('Offer not found.');
    if (o.driverId) return fail(`${id} was already assigned to another partner.`);
    if (o.status !== 'ready') return fail(`${id} is ${STATUS_LABEL[o.status]} and can’t be accepted.`);
    return transition(id, ['ready'], 'assigned', 'driver', { driverId: DEMO_DRIVER_ID }, `Assigned to ${d.name}`);
  },

  driverPickup(id: string): Result {
    const o = findOrder(id);
    if (o?.driverId !== DEMO_DRIVER_ID) return fail('This delivery isn’t assigned to you.');
    return transition(id, ['assigned'], 'picked_up', 'driver');
  },

  driverDeliver(id: string): Result {
    const o = findOrder(id);
    if (o?.driverId !== DEMO_DRIVER_ID) return fail('This delivery isn’t assigned to you.');
    const res = transition(id, ['picked_up'], 'delivered', 'driver');
    if (res.ok) {
      update((s) => ({
        ...s,
        drivers: s.drivers.map((x) => (x.id === DEMO_DRIVER_ID ? { ...x, lifetimeDeliveries: x.lifetimeDeliveries + 1 } : x)),
      }));
    }
    return res;
  },

  updateDriver(id: string, patch: Partial<Driver>): Result {
    if (patch.name !== undefined && !patch.name.trim()) return fail('Name is required.');
    if (patch.phone !== undefined && patch.phone.replace(/\D/g, '').length < 10) return fail('Enter a 10-digit phone number.');
    update((s) => ({ ...s, drivers: s.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
    return ok('Profile saved.');
  },

  /* ----- partner onboarding (public landing page) ----- */
  submitApplication(input: { name: string; cuisine: string; contact: string; neighborhood: string; note: string }): Result {
    const name = input.name.trim();
    const contact = input.contact.trim();
    if (!name) return fail('Enter your restaurant or food business name.');
    if (!input.cuisine.trim()) return fail('Tell us what kind of food you serve.');
    if (!contact) return fail('Enter a contact name.');
    if (state.applications.some((a) => a.status === 'pending' && a.name.toLowerCase() === name.toLowerCase()))
      return fail(`${name} already has an application under review.`);
    const id = uid('app');
    update((s) => ({
      ...s,
      applications: [
        { id, name, cuisine: input.cuisine.trim(), contact, neighborhood: input.neighborhood.trim() || 'West Palm Beach', submitted: 'Just now', note: input.note.trim() || 'Submitted from the Buju Bites partner page.', status: 'pending' },
        ...s.applications,
      ],
    }));
    return ok(`Thanks — ${name} is now in the Buju Bites review queue.`, id);
  },

  /* ----- admin ----- */
  setApplication(id: string, status: 'approved' | 'declined'): Result {
    const a = state.applications.find((x) => x.id === id);
    if (!a || a.status !== 'pending') return fail('This application was already reviewed.');
    update((s) => ({ ...s, applications: s.applications.map((x) => (x.id === id ? { ...x, status } : x)) }));
    return ok(`${a.name} ${status === 'approved' ? 'approved and moved to onboarding' : 'declined'}.`);
  },

  setCustomerStatus(id: string, accountStatus: 'active' | 'suspended'): Result {
    update((s) => ({ ...s, customers: s.customers.map((c) => (c.id === id ? { ...c, accountStatus } : c)) }));
    return ok(accountStatus === 'active' ? 'Customer reactivated.' : 'Customer suspended.');
  },

  setDriverStatus(id: string, accountStatus: Driver['accountStatus']): Result {
    if (accountStatus !== 'active' && activeDeliveryFor(state, id)) return fail('This partner has an active delivery. Try again after it’s delivered.');
    update((s) => ({
      ...s,
      drivers: s.drivers.map((d) => (d.id === id ? { ...d, accountStatus, online: accountStatus === 'active' ? d.online : false } : d)),
    }));
    return ok(accountStatus === 'active' ? 'Partner activated.' : 'Partner suspended.');
  },

  togglePromotion(id: string): Result {
    const p = state.promotions.find((x) => x.id === id)!;
    update((s) => ({ ...s, promotions: s.promotions.map((x) => (x.id === id ? { ...x, active: !x.active } : x)) }));
    return ok(`${p.title} ${p.active ? 'paused' : 'is live for customers'}.`);
  },
};
