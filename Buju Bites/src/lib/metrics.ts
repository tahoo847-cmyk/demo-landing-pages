import type { DemoState, Order } from '../types';
import { PLATFORM_TODAY_BASE, VENDOR_TODAY_BASE } from '../data/seed';
import { daysAgoOf, isToday, round2 } from './domain';

const counted = (o: Order) => o.status !== 'declined';

/** Vendor gross = food subtotal of non-declined orders. */
export function vendorToday(s: DemoState, restaurantId: string) {
  const live = s.orders.filter((o) => o.restaurantId === restaurantId && isToday(o.createdAt) && counted(o));
  return {
    gross: round2(VENDOR_TODAY_BASE.gross + live.reduce((n, o) => n + o.totals.subtotal, 0)),
    orders: VENDOR_TODAY_BASE.orders + live.length,
  };
}

export function vendorDays(s: DemoState, restaurantId: string, days: number) {
  const today = vendorToday(s, restaurantId);
  const hist = s.vendorHistory.filter((d) => d.daysAgo < days);
  return [{ daysAgo: 0, gross: today.gross, orders: today.orders }, ...hist].sort((a, b) => b.daysAgo - a.daysAgo);
}

export function platformToday(s: DemoState) {
  const live = s.orders.filter((o) => isToday(o.createdAt) && counted(o));
  return {
    gross: round2(PLATFORM_TODAY_BASE.gross + live.reduce((n, o) => n + o.totals.subtotal, 0)),
    orders: PLATFORM_TODAY_BASE.orders + live.length,
  };
}

export function platformDays(s: DemoState, days: number) {
  const today = platformToday(s);
  const hist = s.platformHistory.filter((d) => d.daysAgo < days);
  return [{ daysAgo: 0, gross: today.gross, orders: today.orders }, ...hist].sort((a, b) => b.daysAgo - a.daysAgo);
}

export const ordersWithin = (s: DemoState, days: number) => s.orders.filter((o) => daysAgoOf(o.createdAt) < days);
