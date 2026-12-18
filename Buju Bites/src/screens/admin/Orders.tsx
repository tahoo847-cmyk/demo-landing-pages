import { useMemo, useState } from 'react';
import { findRestaurant, useStore } from '../../store/store';
import { href, type Route } from '../../lib/router';
import { clock, itemCount, money, STATUS_FLOW, STATUS_LABEL, timeAgo } from '../../lib/domain';
import { Icon } from '../../components/Icon';
import { RouteMap } from '../../components/RouteMap';
import { ActivityLog, Empty, PageHead, StatusBadge, Timeline } from '../../components/ui';
import type { OrderStatus } from '../../types';

export function AdminOrders({ route }: { route: Route }) {
  const s = useStore();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | OrderStatus>('all');
  const [rest, setRest] = useState('all');

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return [...s.orders]
      .sort((a, b) => b.createdAt - a.createdAt)
      .filter((o) => {
        if (status === 'active' && (o.status === 'delivered' || o.status === 'declined')) return false;
        if (status !== 'all' && status !== 'active' && o.status !== status) return false;
        if (rest !== 'all' && o.restaurantId !== rest) return false;
        if (!term) return true;
        const r = findRestaurant(s, o.restaurantId)?.name.toLowerCase() ?? '';
        return o.id.toLowerCase().includes(term) || o.customerName.toLowerCase().includes(term) || r.includes(term);
      });
  }, [s, q, status, rest]);

  const selected = s.orders.find((o) => o.id === route.param);
  const clear = () => {
    setQ('');
    setStatus('all');
    setRest('all');
  };

  return (
    <>
      <PageHead eyebrow="Super admin · Orders & Operations" title="Orders & operations" />
      <div className="filters" role="search">
        <div className="search">
          <Icon name="search" />
          <label htmlFor="aq" className="sr-only">
            Search by order ID, customer or restaurant
          </label>
          <input id="aq" className="input" type="search" placeholder="Order ID, customer or restaurant" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <label className="field">
          <span>Status</span>
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            {[...STATUS_FLOW, 'declined' as const].map((st) => (
              <option key={st} value={st}>
                {STATUS_LABEL[st]}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Restaurant</span>
          <select className="select" value={rest} onChange={(e) => setRest(e.target.value)}>
            <option value="all">All restaurants</option>
            {s.restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selected && <OrderInspector id={selected.id} />}

      <p className="muted small" role="status" style={{ margin: '4px 0 10px' }}>
        {list.length} of {s.orders.length} orders
      </p>
      {list.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Placed</th>
                <th scope="col">Customer</th>
                <th scope="col">Restaurant</th>
                <th scope="col">Partner</th>
                <th scope="col">Status</th>
                <th scope="col" className="num">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => {
                const r = findRestaurant(s, o.restaurantId)!;
                const d = s.drivers.find((x) => x.id === o.driverId);
                return (
                  <tr key={o.id} className={o.id === selected?.id ? 'is-selected' : ''}>
                    <td>
                      <a className="row-link" href={href(`/admin/orders/${o.id}`)} aria-current={o.id === selected?.id ? 'true' : undefined}>
                        {o.id}
                      </a>
                      {o.walkthrough && <span className="tag" style={{ marginLeft: 6 }}>Demo</span>}
                    </td>
                    <td className="muted">{timeAgo(o.createdAt)}</td>
                    <td>{o.customerName}</td>
                    <td>{r.name}</td>
                    <td>{d ? d.name : <span className="muted">—</span>}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="num">{money(o.totals.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty icon="search" title="No orders match" action={<button type="button" className="btn btn--dark" onClick={clear}>Clear filters</button>}>
          Try a different order ID, status or restaurant.
        </Empty>
      )}
    </>
  );
}

function OrderInspector({ id }: { id: string }) {
  const s = useStore();
  const o = s.orders.find((x) => x.id === id)!;
  const r = findRestaurant(s, o.restaurantId)!;
  const d = s.drivers.find((x) => x.id === o.driverId);
  return (
    <section className="card" style={{ marginBottom: 20 }} aria-labelledby="insp-h">
      <div className="card__title">
        <div>
          <p className="eyebrow">Inspecting</p>
          <h2 id="insp-h" style={{ fontSize: '1.6rem' }}>
            {o.id} <StatusBadge status={o.status} />
          </h2>
        </div>
        <a className="btn btn--ghost btn--sm" href={href('/admin/orders')}>
          <Icon name="x" size={16} /> Close
        </a>
      </div>
      <div className="grid-3">
        <div className="stack stack--sm">
          <p className="small">
            <strong>{r.name}</strong> → <strong>{o.customerName}</strong>
          </p>
          <p className="muted small">
            Placed {clock(o.createdAt)} · {itemCount(o.lines)} · {money(o.totals.total)}
            {o.promoCode ? ` · ${o.promoCode}` : ''}
          </p>
          <p className="muted small">Partner: {d ? `${d.name} (${d.vehicle})` : 'Not assigned'}</p>
          {o.rating && (
            <p className="small">
              Rating: <strong>{o.rating.stars}/5</strong> {o.rating.comment && `“${o.rating.comment}”`}
            </p>
          )}
          <h3 style={{ marginTop: 10, fontSize: '0.95rem' }}>Activity history</h3>
          <ActivityLog history={o.history} />
        </div>
        <div>
          <Timeline status={o.status} history={o.history} compact />
        </div>
        <div>{o.status !== 'declined' ? <RouteMap pickup={r.mapPoint} drop={o.address.mapPoint} status={o.status} pickupLabel={r.name} dropLabel={o.address.label} /> : <p className="notice notice--danger"><Icon name="x" /><span>Declined: {o.declineReason}. Never offered to partners.</span></p>}</div>
      </div>
    </section>
  );
}
