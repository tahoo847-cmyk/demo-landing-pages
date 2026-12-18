import { useMemo } from 'react';
import { useStore } from '../../store/store';
import { href } from '../../lib/router';
import { dayLabel, isActive, isToday, money, ROLE_LABEL, STATUS_LABEL, timeAgo } from '../../lib/domain';
import { platformDays, platformToday } from '../../lib/metrics';
import { BarChart, ShareBars } from '../../components/Charts';
import { DemoNote, PageHead, Stat, StatusBadge } from '../../components/ui';

export function AdminOverview() {
  const s = useStore();
  const today = platformToday(s);
  const trend = platformDays(s, 14);
  const todays = s.orders.filter((o) => isToday(o.createdAt));
  const active = s.orders.filter((o) => isActive(o.status));
  const online = s.drivers.filter((d) => d.online).length;
  const ratings = s.orders.filter((o) => o.rating).map((o) => o.rating!.stars);
  const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  const feed = useMemo(
    () =>
      s.orders
        .flatMap((o) => o.history.map((h) => ({ ...h, id: o.id })))
        .sort((a, b) => b.at - a.at)
        .slice(0, 8),
    [s.orders],
  );

  const stages = [
    { label: 'Awaiting vendor', value: active.filter((o) => o.status === 'placed').length, className: 'is-hot' },
    { label: 'In kitchen', value: active.filter((o) => o.status === 'accepted' || o.status === 'preparing').length },
    { label: 'Ready / no driver', value: active.filter((o) => o.status === 'ready' && !o.driverId).length, className: 'is-hot' },
    { label: 'On the road', value: active.filter((o) => o.status === 'assigned' || o.status === 'picked_up').length },
    { label: 'Delivered today', value: todays.filter((o) => o.status === 'delivered').length, className: 'is-ok' },
    { label: 'Declined today', value: todays.filter((o) => o.status === 'declined').length, className: 'is-bad' },
  ];

  return (
    <>
      <PageHead eyebrow="Super admin · Overview" title="Marketplace activity" />
      <div className="stats">
        <Stat icon="receipt" label="Orders today" value={today.orders} hint="incl. earlier sample orders" />
        <Stat icon="dollar" label="Food sales today" value={money(today.gross)} hint="Gross merchandise value" />
        <Stat icon="route" label="Active orders" value={active.length} hint={`${active.filter((o) => o.status === 'placed').length} awaiting vendor`} />
        <Stat icon="bike" label="Partners online" value={online} hint={`of ${s.drivers.filter((d) => d.accountStatus === 'active').length} active`} />
        <Stat icon="star" label="Avg. rating" value={avg.toFixed(2)} hint={`${ratings.length} rated orders`} />
      </div>

      <div className="grid-2 grid-2--wide" style={{ marginTop: 20 }}>
        <section className="card" aria-labelledby="trend-h">
          <div className="card__title">
            <h2 id="trend-h">Daily trend · 14 days</h2>
            <span className="muted small">Food sales</span>
          </div>
          <BarChart
            title="Daily food sales, last 14 days"
            format={money}
            height={210}
            data={trend.map((d) => ({ label: d.daysAgo === 0 ? 'Today' : dayLabel(d.daysAgo), value: d.gross, highlight: d.daysAgo === 0 }))}
          />
          <DemoNote>Sample history. Today’s bar grows as demo orders are placed.</DemoNote>
        </section>
        <section className="card" aria-labelledby="pipe-h">
          <div className="card__title">
            <h2 id="pipe-h">Order pipeline</h2>
            <a className="link-btn" href={href('/admin/orders')}>
              Open ops
            </a>
          </div>
          <ShareBars title="Orders by stage" data={stages} />
        </section>
      </div>

      <section className="card" style={{ marginTop: 20 }} aria-labelledby="feed-h">
        <div className="card__title">
          <h2 id="feed-h">Latest activity</h2>
        </div>
        <ul className="feed">
          {feed.map((f, i) => (
            <li key={i}>
              <a className="row-link" style={{ fontWeight: 800, color: 'inherit', minWidth: 72 }} href={href(`/admin/orders/${f.id}`)}>
                {f.id}
              </a>
              <StatusBadge status={f.status} />
              <span className="muted small">
                {STATUS_LABEL[f.status]} by {ROLE_LABEL[f.by]}
              </span>
              <time>{timeAgo(f.at)}</time>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
