import { useMemo, useState } from 'react';
import { actions, getState, useStore } from '../../store/store';
import { href, navigate, type Route } from '../../lib/router';
import { COMMISSION_RATE, itemCount, money, PROCESSING_FLAT, PROCESSING_RATE, timeAgo, vendorNet } from '../../lib/domain';
import { DEMO_VENDOR_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Dialog, Empty, PageHead, Segmented, StatusBadge, Timeline, useAct } from '../../components/ui';
import type { Order, OrderStatus } from '../../types';

type Tab = 'new' | 'kitchen' | 'pickup' | 'done';
const TABS: { value: Tab; label: string; statuses: OrderStatus[] }[] = [
  { value: 'new', label: 'New', statuses: ['placed'] },
  { value: 'kitchen', label: 'In kitchen', statuses: ['accepted', 'preparing'] },
  { value: 'pickup', label: 'Ready & out', statuses: ['ready', 'assigned', 'picked_up'] },
  { value: 'done', label: 'Completed', statuses: ['delivered', 'declined'] },
];
const tabFor = (s: OrderStatus): Tab => TABS.find((t) => t.statuses.includes(s))!.value;

const REASONS = ['Item sold out', 'Kitchen too busy', 'Closing soon', 'Other'];

export function VendorOrders({ route }: { route: Route }) {
  const s = useStore();
  const mine = useMemo(() => s.orders.filter((o) => o.restaurantId === DEMO_VENDOR_ID).sort((a, b) => b.createdAt - a.createdAt), [s.orders]);
  const selected = mine.find((o) => o.id === route.param);
  const [tab, setTab] = useState<Tab>(selected ? tabFor(selected.status) : 'new');
  const [q, setQ] = useState('');

  const term = q.trim().toUpperCase();
  const list = term
    ? mine.filter((o) => o.id.includes(term) || o.customerName.toUpperCase().includes(term))
    : mine.filter((o) => TABS.find((t) => t.value === tab)!.statuses.includes(o.status));

  return (
    <>
      <PageHead eyebrow="Restaurant · Orders" title="Orders" />
      <div className="split">
        <section aria-label="Order list">
          <div className="search" style={{ marginBottom: 12 }}>
            <Icon name="search" />
            <label htmlFor="vq" className="sr-only">
              Find order by ID or customer
            </label>
            <input id="vq" className="input" type="search" placeholder="Order ID, e.g. BB-1048" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {!term && (
            <div style={{ marginBottom: 12 }}>
              <Segmented
                label="Order stage"
                value={tab}
                onChange={setTab}
                options={TABS.map((t) => ({ value: t.value, label: `${t.label} (${mine.filter((o) => t.statuses.includes(o.status)).length})` }))}
              />
            </div>
          )}
          {list.length ? (
            <nav className="olist-v" aria-label="Orders">
              {list.map((o) => (
                <a key={o.id} href={href(`/vendor/orders/${o.id}`)} aria-current={o.id === selected?.id ? 'true' : undefined}>
                  <strong className="tnum">{o.id}</strong>
                  <StatusBadge status={o.status} />
                  <span className="muted">
                    {o.customerName.split(' ')[0]} · {itemCount(o.lines)} · {money(o.totals.subtotal)}
                  </span>
                  <span className="muted">{timeAgo(o.createdAt)}</span>
                </a>
              ))}
            </nav>
          ) : (
            <Empty icon="receipt" title={term ? 'No matching orders' : 'Nothing here'}>
              {term ? `No order matches “${q}”.` : 'Orders in this stage will appear here.'}
            </Empty>
          )}
        </section>
        <section aria-label="Order details">
          {selected ? (
            <OrderDetail order={selected} onMoved={(st) => setTab(tabFor(st))} />
          ) : (
            <Empty icon="receipt" title="Select an order">
              {route.param ? `Order ${route.param} isn’t one of this restaurant’s orders.` : 'Pick an order to see items and move it to the next step.'}
            </Empty>
          )}
        </section>
      </div>
    </>
  );
}

function OrderDetail({ order, onMoved }: { order: Order; onMoved: (s: OrderStatus) => void }) {
  const s = useStore();
  const act = useAct();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonErr, setReasonErr] = useState(false);
  const driver = s.drivers.find((d) => d.id === order.driverId);
  const commission = order.totals.subtotal * COMMISSION_RATE;

  const run = (fn: () => ReturnType<typeof actions.vendorAccept>) => {
    const res = act(fn());
    const now = getState().orders.find((o) => o.id === order.id);
    if (res.ok && now) onMoved(now.status);
    return res;
  };

  return (
    <div className="stack">
      <div className="card">
        <div className="card__title">
          <div>
            <p className="eyebrow">Order</p>
            <h2 style={{ fontSize: '1.8rem' }}>{order.id}</h2>
          </div>
          <StatusBadge status={order.status} />
        </div>
        <p className="muted small">
          {order.customerName} · {order.address.city.split(',')[0]} · placed {timeAgo(order.createdAt)}
        </p>
        <hr className="divider" />
        <ul className="lines">
          {order.lines.map((l) => (
            <li key={l.lineId}>
              <span className="q">{l.qty}×</span>
              <span className="n">
                <strong>{l.name}</strong>
                {l.options.length > 0 && <span className="cart-line__opts" style={{ display: 'block' }}>{l.options.map((o) => `${o.group}: ${o.choice}`).join(' · ')}</span>}
                {l.note && <span className="cart-line__opts" style={{ display: 'block' }}>Note: “{l.note}”</span>}
              </span>
              <span className="tnum">{money(l.unitPrice * l.qty)}</span>
            </li>
          ))}
        </ul>
        <hr className="divider" />
        <dl className="totals">
          <div>
            <dt>Food subtotal</dt>
            <dd>{money(order.totals.subtotal)}</dd>
          </div>
          <div>
            <dt>Buju Bites commission (15%)</dt>
            <dd>−{money(commission)}</dd>
          </div>
          <div>
            <dt>Card processing (2.9% + $0.30)</dt>
            <dd>−{money(order.totals.subtotal * PROCESSING_RATE + PROCESSING_FLAT)}</dd>
          </div>
          <div className="is-total">
            <dt>Your est. payout</dt>
            <dd>{money(order.status === 'declined' ? 0 : vendorNet(order.totals.subtotal))}</dd>
          </div>
        </dl>

        <div className="big-actions" style={{ marginTop: 20 }}>
          {order.status === 'placed' && (
            <>
              <button type="button" className="btn btn--primary btn--lg" onClick={() => run(() => actions.vendorAccept(order.id))}>
                <Icon name="check" /> Accept order
              </button>
              <button type="button" className="btn btn--danger btn--lg" onClick={() => setDeclining(true)}>
                Decline
              </button>
            </>
          )}
          {order.status === 'accepted' && (
            <button type="button" className="btn btn--primary btn--lg" onClick={() => run(() => actions.vendorStartPreparing(order.id))}>
              <Icon name="flame" /> Start preparing
            </button>
          )}
          {order.status === 'preparing' && (
            <button type="button" className="btn btn--primary btn--lg" onClick={() => run(() => actions.vendorMarkReady(order.id))}>
              <Icon name="package" /> Mark ready for pickup
            </button>
          )}
        </div>
        {order.status === 'ready' && (
          <p className="notice" style={{ marginTop: 16 }}>
            <Icon name="bike" />
            <span>Packed and offered to delivery partners. Keep it warm at the pass.</span>
          </p>
        )}
        {(order.status === 'assigned' || order.status === 'picked_up') && driver && (
          <p className="notice notice--ok" style={{ marginTop: 16 }}>
            <Icon name="bike" />
            <span>
              {order.status === 'assigned' ? `${driver.name} is on the way to collect it.` : `${driver.name} picked it up.`} {driver.vehicle}
              {driver.plate !== 'N/A' ? ` · ${driver.plate}` : ''}
            </span>
          </p>
        )}
        {order.status === 'declined' && (
          <p className="notice notice--danger" style={{ marginTop: 16 }}>
            <Icon name="x" />
            <span>Declined{order.declineReason ? `: ${order.declineReason}` : ''}. The customer was notified and not charged.</span>
          </p>
        )}
      </div>
      <div className="card">
        <h3 style={{ marginBottom: 14 }}>Status</h3>
        <Timeline status={order.status} history={order.history} />
      </div>

      <Dialog
        open={declining}
        onClose={() => setDeclining(false)}
        title={`Decline ${order.id}?`}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setDeclining(false)}>
              Keep order
            </button>
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => {
                if (!reason) {
                  setReasonErr(true);
                  return;
                }
                const res = act(actions.vendorDecline(order.id, reason));
                if (res.ok) {
                  setDeclining(false);
                  onMoved('declined');
                  navigate(`/vendor/orders/${order.id}`);
                }
              }}
            >
              Decline order
            </button>
          </>
        }
      >
        <fieldset className="opt-group" style={{ marginTop: 0 }} aria-describedby={reasonErr ? 'reason-err' : undefined}>
          <legend>Reason shown to the customer</legend>
          {REASONS.map((x) => (
            <label key={x} className="opt">
              <input
                type="radio"
                name="decline-reason"
                checked={reason === x}
                onChange={() => {
                  setReason(x);
                  setReasonErr(false);
                }}
              />
              <span>{x}</span>
            </label>
          ))}
        </fieldset>
        {reasonErr && (
          <p id="reason-err" className="error-text" role="alert">
            <Icon name="alert" size={16} /> Choose a reason.
          </p>
        )}
        <p className="muted small" style={{ marginTop: 8 }}>
          Declined orders end here. They are never offered to delivery partners.
        </p>
      </Dialog>
    </div>
  );
}
