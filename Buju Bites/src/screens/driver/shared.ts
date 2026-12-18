import type { DemoState } from '../../types';
import { DEMO_DRIVER_ID } from '../../data/seed';
import { daysAgoOf, round2 } from '../../lib/domain';

export interface Trip {
  id: string;
  restaurant: string;
  neighborhood: string;
  daysAgo: number;
  distanceMi: number;
  pay: number;
  tip: number;
  at?: number;
}

/** Completed trips for the demo partner: live deliveries plus seeded history. */
export function trips(s: DemoState): Trip[] {
  const live: Trip[] = s.orders
    .filter((o) => o.driverId === DEMO_DRIVER_ID && o.status === 'delivered')
    .map((o) => {
      const r = s.restaurants.find((x) => x.id === o.restaurantId)!;
      const at = o.history.find((h) => h.status === 'delivered')?.at ?? o.createdAt;
      return {
        id: o.id,
        restaurant: r.name,
        neighborhood: o.address.label === 'Home' ? r.neighborhood : o.address.label,
        daysAgo: daysAgoOf(at),
        distanceMi: o.distanceMi,
        pay: round2(o.driverPay - o.totals.tip),
        tip: o.totals.tip,
        at,
      };
    })
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
  return [...live, ...s.driverHistory];
}

export const earnings = (t: Trip[]) => round2(t.reduce((n, x) => n + x.pay + x.tip, 0));
