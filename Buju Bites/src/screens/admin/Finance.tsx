import { useState } from 'react';
import { actions, useStore } from '../../store/store';
import { COMMISSION_RATE, money, round2 } from '../../lib/domain';
import { platformDays } from '../../lib/metrics';
import { DemoNote, PageHead, Segmented, Stat, Switch, Thumb, useAct } from '../../components/ui';

type Range = '1' | '7' | '30';

/** Restaurant share of platform volume (illustrative, sums to 1). */
const SHARE: Record<string, number> = {
  'ember-lime': 0.22,
  'stack-house': 0.19,
  'hot-honey': 0.17,
  gulfline: 0.16,
  sunroom: 0.12,
  'guava-crumb': 0.08,
  'sol-press': 0.06,
};

export function AdminFinance() {
  const s = useStore();
  const act = useAct();
  const [range, setRange] = useState<Range>('7');
  const days = platformDays(s, Number(range));
  const gmv = round2(days.reduce((n, d) => n + d.gross, 0));
  const orders = days.reduce((n, d) => n + d.orders, 0);
  const commission = round2(gmv * COMMISSION_RATE);
  const customerFees = round2(orders * (2.49 + 1.95));
  const driverPay = round2(orders * 6.4);
  const vendorPayouts = round2(gmv - commission - gmv * 0.029 - orders * 0.3);
  const net = round2(commission + customerFees - driverPay);

  return (
    <>
      <PageHead eyebrow="Super admin · Finance & Promotions" title="Finance & promotions">
        <Segmented
          label="Date range"
          value={range}
          onChange={setRange}
          options={[
            { value: '1', label: 'Today' },
            { value: '7', label: '7 days' },
            { value: '30', label: '30 days' },
          ]}
        />
      </PageHead>
      <div className="stats stats--3">
        <Stat label="Food sales (GMV)" value={money(gmv)} hint={`${orders} orders`} />
        <Stat label="Commissions (15%)" value={money(commission)} />
        <Stat label="Customer fees" value={money(customerFees)} hint="Delivery + service" />
        <Stat label="Partner payouts" value={money(driverPay)} hint="Base + mileage, excl. tips" />
        <Stat label="Restaurant payouts" value={money(vendorPayouts)} />
        <Stat label="Platform net" value={money(net)} hint="Before promotions" />
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <section className="card" aria-labelledby="com-h">
          <div className="card__title">
            <h2 id="com-h">Commission by restaurant</h2>
          </div>
          <div className="table-wrap" style={{ border: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Restaurant</th>
                  <th scope="col" className="num">
                    Sales
                  </th>
                  <th scope="col" className="num">
                    Commission
                  </th>
                </tr>
              </thead>
              <tbody>
                {s.restaurants.map((r) => {
                  const sales = round2(gmv * (SHARE[r.id] ?? 0.05));
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="cell-flex">
                          <Thumb src={r.image} alt="" size={34} />
                          {r.name}
                        </div>
                      </td>
                      <td className="num">{money(sales)}</td>
                      <td className="num">
                        <strong>{money(sales * COMMISSION_RATE)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card" aria-labelledby="promo-h">
          <div className="card__title">
            <h2 id="promo-h">Promotions</h2>
            <span className="muted small">Applied automatically at checkout</span>
          </div>
          <div className="stack">
            {s.promotions.map((p) => (
              <div key={p.id} className="app-card" style={{ background: p.active ? 'var(--tangerine-50)' : undefined }}>
                <div className="row row--between">
                  <div>
                    <strong>{p.title}</strong>
                    <div className="muted small">
                      Code {p.code} · {p.redemptions} redemptions
                    </div>
                  </div>
                  <Switch checked={p.active} onChange={() => act(actions.togglePromotion(p.id))} label={p.active ? 'Live' : 'Off'} />
                </div>
                <p className="small">{p.description}</p>
              </div>
            ))}
          </div>
          <DemoNote>Turn a promotion on, then check the customer Discover offers and checkout total.</DemoNote>
        </section>
      </div>
      <DemoNote>All financial figures are illustrative samples. No real payments, payouts or bank accounts exist.</DemoNote>
    </>
  );
}
