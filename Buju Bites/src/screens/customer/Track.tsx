import { useMemo } from 'react';
import { findRestaurant, useStore } from '../../store/store';
import { href, type Route } from '../../lib/router';
import { clock, isActive, money, STATUS_CUSTOMER_NOTE, STATUS_LABEL, stepIndex } from '../../lib/domain';
import { DEMO_CUSTOMER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { RouteMap } from '../../components/RouteMap';
import { Empty, PageHead, StatusBadge, Timeline } from '../../components/ui';
import { RateOrder } from './OrdersProfile';

export function TrackScreen({ route }: { route: Route }) {
  const s = useStore();
  const mine = useMemo(() => s.orders.filter((o) => o.customerId === DEMO_CUSTOMER_ID).sort((a, b) => b.createdAt - a.createdAt), [s.orders]);
  const active = mine.filter((o) => isActive(o.status));
  const order = route.param ? mine.find((o) => o.id === route.param) : (active[0] ?? mine.find((o) => o.walkthrough));

  if (!order) {
    return (
      <>
        <PageHead eyebrow="Order tracking" title="Track an order" />
        <Empty icon="route" title="No active orders" action={<a className="btn btn--dark" href={href('/customer/discover')}>Find something to eat</a>}>
          {route.param ? `We couldn’t find order ${route.param} on this account.` : 'Place a demo order and you’ll follow it here, from kitchen to door.'}
        </Empty>
      </>
    );
  }

  const r = findRestaurant(s, order.restaurantId)!;
  const driver = s.drivers.find((d) => d.id === order.driverId);
  const delivered = order.status === 'delivered';
  const declined = order.status === 'declined';
  const deliveredAt = order.history.find((h) => h.status === 'delivered')?.at;
  const eta = new Date(order.createdAt + (r.etaMax + 5) * 60000);

  return (
    <>
      <PageHead eyebrow="Order tracking" title={`Order ${order.id}`}>
        <a className="btn btn--ghost btn--sm" href={href('/customer/orders')}>
          All orders
        </a>
      </PageHead>

      {active.length > 1 && (
        <nav className="order-picker" aria-label="Active orders">
          {active.map((o) => (
            <a key={o.id} className="chip" aria-current={o.id === order.id ? 'true' : undefined} aria-pressed={o.id === order.id} href={href(`/customer/track/${o.id}`)}>
              {o.id} · {STATUS_LABEL[o.status]}
            </a>
          ))}
        </nav>
      )}

      <div className="grid-side">
        <div className="stack">
          <section className="card" aria-labelledby="status-now">
            <div className="track-hero">
              <div>
                <p className="eyebrow">{r.name}</p>
                <p id="status-now" className={`track-status ${declined ? 'is-declined' : ''}`} role="status" aria-live="polite">
                  {STATUS_LABEL[order.status]}
                </p>
                <p className="muted">{STATUS_CUSTOMER_NOTE[order.status]}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <StatusBadge status={order.status} />
                {!delivered && !declined && (
                  <p className="muted small" style={{ marginTop: 8 }}>
                    Estimated arrival
                    <br />
                    <strong style={{ fontSize: '1.3rem', color: 'var(--charcoal)' }}>{clock(eta.getTime())}</strong>
                  </p>
                )}
              </div>
            </div>
            {!declined && (
              <div className="progress-steps" style={{ marginTop: 18 }} aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} className={i < stepIndex(order.status) || delivered ? 'on' : i === stepIndex(order.status) ? 'now' : ''} />
                ))}
              </div>
            )}
            {declined && (
              <div className="notice notice--danger" style={{ marginTop: 16 }}>
                <Icon name="alert" />
                <span>
                  <strong>Order declined{order.declineReason ? `: ${order.declineReason}` : ''}</strong>
                  Try another dish or restaurant.
                </span>
              </div>
            )}
            {delivered && (
              <div className="delivered-box" style={{ marginTop: 16 }}>
                <span className="delivered-box__icon">
                  <Icon name="check" size={28} />
                </span>
                <span>
                  <strong style={{ display: 'block', fontSize: '1.05rem' }}>Delivery confirmed{deliveredAt ? ` at ${clock(deliveredAt)}` : ''}</strong>
                  {driver ? `${driver.name} left it at: ` : 'Left at: '}
                  {order.address.instructions}
                </span>
              </div>
            )}
            {declined && (
              <a className="btn btn--dark" style={{ marginTop: 16 }} href={href('/customer/discover')}>
                Browse restaurants
              </a>
            )}
          </section>

          {!declined && (
            <section className="card" aria-labelledby="map-h">
              <div className="card__title">
                <h2 id="map-h">Delivery route</h2>
                {driver && (
                  <span className="row small" style={{ gap: 8 }}>
                    <span className="avatar" aria-hidden="true">
                      {driver.initials}
                    </span>
                    <span>
                      <strong>{driver.name}</strong>
                      <br />
                      <span className="muted">
                        {driver.vehicle} · ★ {driver.rating.toFixed(2)}
                      </span>
                    </span>
                  </span>
                )}
              </div>
              <RouteMap pickup={r.mapPoint} drop={order.address.mapPoint} status={order.status} pickupLabel={r.name} dropLabel={order.address.label} />
              {!driver && <p className="muted small" style={{ marginTop: 10 }}>A delivery partner is assigned once the restaurant marks your order ready.</p>}
            </section>
          )}

          {delivered && (
            <section className="card" aria-labelledby="rate-h">
              <h2 id="rate-h" style={{ marginBottom: 12 }}>
                {order.rating ? 'Your rating' : 'How was it?'}
              </h2>
              <RateOrder order={order} />
            </section>
          )}
        </div>

        <aside className="stack sticky">
          <section className="card" aria-labelledby="tl-h">
            <h2 id="tl-h" style={{ marginBottom: 16 }}>
              Status
            </h2>
            <Timeline status={order.status} history={order.history} />
          </section>
          <section className="card" aria-labelledby="sum-h">
            <h2 id="sum-h" style={{ marginBottom: 12 }}>
              Summary
            </h2>
            <ul className="lines">
              {order.lines.map((l) => (
                <li key={l.lineId}>
                  <span className="q">{l.qty}×</span>
                  <span className="n">
                    {l.name}
                    {l.options.length > 0 && <span className="cart-line__opts"> · {l.options.map((o) => o.choice).join(', ')}</span>}
                  </span>
                </li>
              ))}
            </ul>
            <hr className="divider" />
            <div className="row row--between">
              <span className="muted">Total{order.promoCode ? ` · ${order.promoCode}` : ''}</span>
              <strong className="tnum">{money(order.totals.total)}</strong>
            </div>
            <p className="muted small" style={{ marginTop: 8 }}>
              <Icon name="pin" size={14} /> {order.address.label}: {order.address.line1}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
