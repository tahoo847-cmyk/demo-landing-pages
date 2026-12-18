import { useState } from 'react';
import { useStore } from '../../store/store';
import { money, weekdayShort } from '../../lib/domain';
import { BarChart } from '../../components/Charts';
import { Empty, Segmented, Stat } from '../../components/ui';
import { earnings, trips } from './shared';

export function DriverHistory() {
  const s = useStore();
  const [range, setRange] = useState<'0' | '7'>('7');
  const all = trips(s);
  const list = all.filter((t) => t.daysAgo <= Number(range === '0' ? 0 : 6));
  const tips = list.reduce((n, t) => n + t.tip, 0);
  const week = Array.from({ length: 7 }, (_, i) => 6 - i).map((d) => ({
    label: d === 0 ? 'Today' : weekdayShort(d),
    value: earnings(all.filter((t) => t.daysAgo === d)),
    highlight: d === 0,
  }));

  return (
    <>
      <div className="row row--between" style={{ marginBottom: 16 }}>
        <h1>Earnings</h1>
        <Segmented
          label="Period"
          value={range}
          onChange={setRange}
          options={[
            { value: '0', label: 'Today' },
            { value: '7', label: '7 days' },
          ]}
        />
      </div>
      <div className="dstats">
        <Stat label="Earned" value={money(earnings(list))} />
        <Stat label="Trips" value={list.length} />
        <Stat label="Tips" value={money(tips)} />
      </div>
      <section className="card" style={{ marginTop: 16 }} aria-labelledby="wk">
        <h2 id="wk" style={{ fontSize: '1.05rem', marginBottom: 10 }}>
          Last 7 days
        </h2>
        <BarChart title="Daily earnings, last 7 days" data={week} format={money} height={140} />
      </section>
      <h2 style={{ margin: '24px 0 12px' }}>Completed deliveries</h2>
      {list.length ? (
        <ul className="stack stack--sm" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {list.map((t) => (
            <li key={t.id} className="queue__item" style={{ flexWrap: 'nowrap' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <strong style={{ display: 'block' }}>{t.restaurant}</strong>
                <span className="muted small">
                  {t.id.startsWith('BB-') ? `${t.id} · ` : ''}
                  {t.daysAgo === 0 ? 'Today' : t.daysAgo === 1 ? 'Yesterday' : `${t.daysAgo} days ago`} · {t.distanceMi} mi
                </span>
              </span>
              <span style={{ textAlign: 'right' }}>
                <strong className="tnum" style={{ display: 'block' }}>
                  {money(t.pay + t.tip)}
                </strong>
                <span className="muted small tnum">{money(t.tip)} tip</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="list" title="No trips yet today">
          Completed deliveries and sample earnings show up here.
        </Empty>
      )}
    </>
  );
}
