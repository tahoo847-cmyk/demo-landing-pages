import { useState } from 'react';
import { useStore } from '../../store/store';
import { COMMISSION_RATE, dayLabel, money, PROCESSING_FLAT, PROCESSING_RATE, round2, weekdayShort } from '../../lib/domain';
import { vendorDays } from '../../lib/metrics';
import { DEMO_VENDOR_ID } from '../../data/seed';
import { BarChart } from '../../components/Charts';
import { DemoNote, PageHead, Segmented, Stat } from '../../components/ui';

type Range = '1' | '7' | '30';

export function VendorSales() {
  const s = useStore();
  const [range, setRange] = useState<Range>('7');
  const days = vendorDays(s, DEMO_VENDOR_ID, Number(range));
  const gross = round2(days.reduce((n, d) => n + d.gross, 0));
  const orders = days.reduce((n, d) => n + d.orders, 0);
  const commission = round2(gross * COMMISSION_RATE);
  const processing = round2(gross * PROCESSING_RATE + orders * PROCESSING_FLAT);
  const net = round2(gross - commission - processing);
  const thisWeek = vendorDays(s, DEMO_VENDOR_ID, 7);
  const weekNet = round2(thisWeek.reduce((n, d) => n + d.gross, 0) * (1 - COMMISSION_RATE - PROCESSING_RATE) - thisWeek.reduce((n, d) => n + d.orders, 0) * PROCESSING_FLAT);

  return (
    <>
      <PageHead eyebrow="Restaurant · Sales & Payouts" title="Sales & payouts">
        <Segmented
          label="Date range"
          value={range}
          onChange={setRange}
          options={[
            { value: '1', label: 'Today' },
            { value: '7', label: 'Last 7 days' },
            { value: '30', label: 'Last 30 days' },
          ]}
        />
      </PageHead>
      <div className="stats">
        <Stat label="Gross sales" value={money(gross)} hint={`${orders} orders`} />
        <Stat label="Commission (15%)" value={`−${money(commission)}`} hint="Marketplace fee" />
        <Stat label="Processing" value={`−${money(processing)}`} hint="2.9% + $0.30 / order" />
        <Stat label="Net payout" value={money(net)} hint={range === '1' ? 'Today' : `Last ${range} days`} />
      </div>

      <section className="card" style={{ marginTop: 20 }} aria-labelledby="trend-h">
        <div className="card__title">
          <h2 id="trend-h">{range === '1' ? 'Today vs. last week' : `Daily sales · last ${range} days`}</h2>
          <span className="muted small">Avg. order {money(orders ? gross / orders : 0)}</span>
        </div>
        <BarChart
          title={`Daily gross sales, ${range === '1' ? 'last 7 days' : `last ${range} days`}`}
          format={money}
          height={200}
          data={(range === '1' ? thisWeek : days).map((d) => ({
            label: d.daysAgo === 0 ? 'Today' : range === '30' ? dayLabel(d.daysAgo) : weekdayShort(d.daysAgo),
            value: d.gross,
            highlight: d.daysAgo === 0,
          }))}
        />
      </section>

      <section className="section" aria-labelledby="po-h" style={{ marginTop: 28 }}>
        <div className="section__head">
          <h2 id="po-h">Payouts</h2>
          <span className="muted small">Weekly, every Monday (sample schedule)</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Period</th>
                <th scope="col">Date</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {s.payouts.map((p) => (
                <tr key={p.id}>
                  <td>
                    <strong>{p.period}</strong>
                  </td>
                  <td>{p.date}</td>
                  <td>
                    <span className={`tag ${p.status === 'Paid' ? 'tag--ok' : 'tag--info'}`}>{p.status}</span>
                  </td>
                  <td className="num">
                    <strong>{money(p.status === 'Scheduled' ? weekNet : p.amount)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <DemoNote>All sales, fees and payouts are sample figures. No bank details are stored or used.</DemoNote>
      </section>
    </>
  );
}
