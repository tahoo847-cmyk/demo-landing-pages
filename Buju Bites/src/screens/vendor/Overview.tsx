import { actions, useStore } from '../../store/store';
import { href } from '../../lib/router';
import { itemCount, money, timeAgo, weekdayShort } from '../../lib/domain';
import { vendorDays, vendorToday } from '../../lib/metrics';
import { DEMO_VENDOR_ID } from '../../data/seed';
import { BarChart } from '../../components/Charts';
import { Icon } from '../../components/Icon';
import { DemoNote, PageHead, Stat, StatusBadge, Switch, useAct } from '../../components/ui';

export function VendorOverview() {
  const s = useStore();
  const act = useAct();
  const r = s.restaurants.find((x) => x.id === DEMO_VENDOR_ID)!;
  const today = vendorToday(s, r.id);
  const week = vendorDays(s, r.id, 7);
  const mine = s.orders.filter((o) => o.restaurantId === r.id);
  const needs = mine.filter((o) => ['placed', 'accepted', 'preparing'].includes(o.status)).sort((a, b) => a.createdAt - b.createdAt);
  const waiting = mine.filter((o) => o.status === 'ready' || o.status === 'assigned');
  const rated = mine.filter((o) => o.rating);
  const avgPrep = r.prepMinutes;

  return (
    <>
      <PageHead eyebrow="Restaurant · Overview" title="Today at a glance" />
      <section className="vendor-banner" aria-label="Store status">
        <img src="./assets/vendor-kitchen.jpg" alt="Chef plating grilled chicken and rice at the kitchen pass" width={1536} height={1024} />
        <div>
          <h2>{r.name}</h2>
          <p className="muted small">
            {r.neighborhood} · {r.address}
          </p>
          <p className="muted small" style={{ marginTop: 6 }}>
            {r.isOpen ? 'Customers can order now.' : 'Hidden from ordering until you reopen.'}
          </p>
        </div>
        <div className="card card--flat" style={{ padding: 14 }}>
          <Switch checked={r.isOpen} onChange={(v) => act(actions.updateRestaurant(r.id, { isOpen: v }))} label={r.isOpen ? 'Open for orders' : 'Closed'} />
        </div>
      </section>

      <div className="stats">
        <Stat icon="dollar" label="Sales today" value={money(today.gross)} hint="Sample food sales" />
        <Stat icon="receipt" label="Orders today" value={today.orders} hint={`${needs.length} in progress`} />
        <Stat icon="clock" label="Avg. prep time" value={`${avgPrep} min`} hint="Target 20 min" />
        <Stat icon="star" label="Rating" value={r.rating.toFixed(1)} hint={`${r.reviews + rated.length} reviews`} />
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <section className="card" aria-labelledby="needs-h">
          <div className="card__title">
            <h2 id="needs-h">Needs action</h2>
            <a className="link-btn" href={href('/vendor/orders')}>
              All orders
            </a>
          </div>
          {needs.length ? (
            <div className="queue">
              {needs.map((o) => (
                <a key={o.id} className="queue__item" href={href(`/vendor/orders/${o.id}`)}>
                  <span className="queue__id">{o.id}</span>
                  <StatusBadge status={o.status} />
                  <span className="muted small">
                    {itemCount(o.lines)} · {timeAgo(o.createdAt)}
                  </span>
                  <span style={{ marginLeft: 'auto' }} className="row small">
                    {o.status === 'placed' ? 'Review' : o.status === 'accepted' ? 'Start' : 'Mark ready'}
                    <Icon name="right" size={16} />
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="muted">You’re all caught up.</p>
          )}
          {waiting.length > 0 && (
            <>
              <hr className="divider" />
              <p className="small muted" style={{ marginBottom: 8 }}>
                Awaiting pickup
              </p>
              <div className="queue">
                {waiting.map((o) => (
                  <a key={o.id} className="queue__item" href={href(`/vendor/orders/${o.id}`)}>
                    <span className="queue__id">{o.id}</span>
                    <StatusBadge status={o.status} />
                  </a>
                ))}
              </div>
            </>
          )}
        </section>
        <section className="card" aria-labelledby="week-h">
          <div className="card__title">
            <h2 id="week-h">Last 7 days</h2>
            <a className="link-btn" href={href('/vendor/sales')}>
              Sales & payouts
            </a>
          </div>
          <BarChart
            title="Daily sales, last 7 days"
            format={money}
            data={week.map((d) => ({ label: d.daysAgo === 0 ? 'Today' : weekdayShort(d.daysAgo), value: d.gross, highlight: d.daysAgo === 0 }))}
          />
          <DemoNote>Sample figures. Today updates as orders come in.</DemoNote>
        </section>
      </div>
    </>
  );
}
