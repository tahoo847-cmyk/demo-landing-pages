import { useMemo, useState } from 'react';
import { actions, findRestaurant, useStore } from '../../store/store';
import { href, navigate } from '../../lib/router';
import { isActive, itemCount, money, shortDate, timeAgo, uid } from '../../lib/domain';
import { DEMO_CUSTOMER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Dialog, Empty, PageHead, StarInput, StatusBadge, Thumb, useAct } from '../../components/ui';
import type { Address, Order } from '../../types';

export function OrdersProfile() {
  const s = useStore();
  const act = useAct();
  const [editing, setEditing] = useState<Address | null>(null);
  const [rating, setRating] = useState<Order | null>(null);
  const me = s.customers.find((c) => c.id === DEMO_CUSTOMER_ID)!;
  const mine = useMemo(() => s.orders.filter((o) => o.customerId === DEMO_CUSTOMER_ID).sort((a, b) => b.createdAt - a.createdAt), [s.orders]);
  const active = mine.filter((o) => isActive(o.status));
  const past = mine.filter((o) => !isActive(o.status));

  const reorder = (o: Order) => {
    const res = act(actions.reorder(o.id));
    if (res.ok) navigate('/customer/cart');
  };

  const row = (o: Order) => {
    const r = findRestaurant(s, o.restaurantId)!;
    return (
      <li key={o.id} className="ocard">
        <Thumb src={r.image} alt="" size={64} label={r.name} />
        <div className="ocard__body">
          <div className="row" style={{ gap: 8 }}>
            <strong>{r.name}</strong>
            <StatusBadge status={o.status} />
          </div>
          <span className="muted small">
            {o.id} · {shortDate(o.createdAt)} · {itemCount(o.lines)} · {money(o.totals.total)}
          </span>
          {o.rating && (
            <span className="stars-static" aria-label={`You rated ${o.rating.stars} out of 5`}>
              {'★'.repeat(o.rating.stars)}
              <span className="muted">{'★'.repeat(5 - o.rating.stars)}</span>
              {o.rating.comment && <span className="muted"> “{o.rating.comment}”</span>}
            </span>
          )}
        </div>
        <div className="ocard__actions">
          {isActive(o.status) ? (
            <a className="btn btn--dark btn--sm" href={href(`/customer/track/${o.id}`)}>
              Track
            </a>
          ) : (
            <>
              {o.status === 'delivered' && !o.rating && (
                <button type="button" className="btn btn--primary btn--sm" onClick={() => setRating(o)}>
                  <Icon name="star" size={16} /> Rate
                </button>
              )}
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => reorder(o)}>
                <Icon name="refresh" size={16} /> Reorder
              </button>
              <a className="btn btn--ghost btn--sm" href={href(`/customer/track/${o.id}`)}>
                Details
              </a>
            </>
          )}
        </div>
      </li>
    );
  };

  return (
    <>
      <PageHead eyebrow="Orders & Profile" title={`Hi, ${me.name.split(' ')[0]}`} />
      <div className="grid-side">
        <div className="stack">
          <section aria-labelledby="act-h">
            <div className="section__head">
              <h2 id="act-h">Active orders</h2>
            </div>
            {active.length ? (
              <ul className="olist" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {active.map(row)}
              </ul>
            ) : (
              <Empty icon="receipt" title="Nothing on the way" action={<a className="btn btn--dark" href={href('/customer/discover')}>Start an order</a>}>
                Orders you place appear here until they’re delivered.
              </Empty>
            )}
          </section>
          <section aria-labelledby="past-h" className="section" style={{ marginTop: 24 }}>
            <div className="section__head">
              <h2 id="past-h">Order history</h2>
              <span className="muted small">{past.length} orders</span>
            </div>
            <ul className="olist" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {past.map(row)}
            </ul>
          </section>
        </div>

        <aside className="stack">
          <section className="card" aria-labelledby="prof-h">
            <div className="row" style={{ marginBottom: 14 }}>
              <span className="avatar avatar--lg" aria-hidden="true">
                JE
              </span>
              <div>
                <h2 id="prof-h">{me.name}</h2>
                <p className="muted small">{me.email} · member since {me.joined}</p>
              </div>
            </div>
            <div className="stats" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="stat">
                <span className="stat__label">Orders</span>
                <strong className="stat__value">{me.orderCount}</strong>
              </div>
              <div className="stat">
                <span className="stat__label">Status</span>
                <strong className="stat__value" style={{ fontSize: '1.2rem', textTransform: 'capitalize' }}>
                  {me.accountStatus}
                </strong>
              </div>
            </div>
          </section>
          <section className="card" aria-labelledby="addr-h">
            <div className="card__title">
              <h2 id="addr-h">Saved addresses</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setEditing({ id: uid('addr'), label: '', line1: '', city: 'West Palm Beach, FL 33401', instructions: '', mapPoint: { x: 110, y: 150 } })}
              >
                <Icon name="plus" size={16} /> Add
              </button>
            </div>
            <ul className="stack stack--sm" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {s.addresses.map((a) => (
                <li key={a.id} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                  <span className="avatar" aria-hidden="true">
                    <Icon name={a.label.toLowerCase() === 'home' ? 'home' : 'pin'} size={17} />
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong>{a.label}</strong>
                    <span className="muted small" style={{ display: 'block' }}>
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ''}
                      <br />
                      {a.instructions}
                    </span>
                  </span>
                  <button type="button" className="icon-btn icon-btn--sm" aria-label={`Edit ${a.label}`} onClick={() => setEditing(a)}>
                    <Icon name="edit" size={17} />
                  </button>
                </li>
              ))}
            </ul>
            <p className="muted small" style={{ marginTop: 12 }}>
              Fictional demo addresses. No location data is used.
            </p>
          </section>
        </aside>
      </div>

      <AddressDialog address={editing} onClose={() => setEditing(null)} />
      <Dialog open={!!rating} onClose={() => setRating(null)} title={rating ? `Rate ${findRestaurant(s, rating.restaurantId)?.name}` : ''}>
        {rating && <RateOrder order={rating} onDone={() => setRating(null)} />}
      </Dialog>
    </>
  );
}

export function RateOrder({ order, onDone }: { order: Order; onDone?: () => void }) {
  const act = useAct();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');
  if (order.rating) {
    return (
      <div className="notice notice--ok">
        <Icon name="check" />
        <span>
          <strong>
            You rated this {order.rating.stars} out of 5 · {timeAgo(order.rating.at)}
          </strong>
          {order.rating.comment || 'Thanks for the feedback.'}
        </span>
      </div>
    );
  }
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (!stars) {
          setErr('Choose 1 to 5 stars.');
          return;
        }
        const res = act(actions.rateOrder(order.id, stars, comment));
        if (res.ok) onDone?.();
      }}
    >
      <StarInput
        value={stars}
        onChange={(n) => {
          setStars(n);
          setErr('');
        }}
      />
      {err && (
        <p className="error-text" role="alert">
          <Icon name="alert" size={16} /> {err}
        </p>
      )}
      <label className="field">
        <span>Comment (optional)</span>
        <textarea className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={200} placeholder="What stood out?" />
      </label>
      <div>
        <button type="submit" className="btn btn--dark">
          Submit rating
        </button>
      </div>
    </form>
  );
}

function AddressDialog({ address, onClose }: { address: Address | null; onClose: () => void }) {
  const s = useStore();
  const act = useAct();
  const [draft, setDraft] = useState<Address | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const current = draft && address && draft.id === address.id ? draft : address;
  const isNew = address ? !s.addresses.some((a) => a.id === address.id) : false;

  if (!address || !current) return <Dialog open={false} onClose={onClose} title="" children={null} />;

  const set = (k: keyof Address, v: string) => {
    setDraft({ ...current, [k]: v });
    setErrors((e) => ({ ...e, [k]: '' }));
  };
  const close = () => {
    setDraft(null);
    setErrors({});
    onClose();
  };
  const save = () => {
    const e: Record<string, string> = {};
    if (!current.label.trim()) e.label = 'Add a label such as Home or Work.';
    if (!current.line1.trim()) e.line1 = 'Add a street address.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const res = act(actions.saveAddress({ ...current, instructions: current.instructions.trim() || 'Hand to customer.' }));
    if (res.ok) close();
  };

  return (
    <Dialog
      open
      onClose={close}
      title={isNew ? 'Add a demo address' : `Edit ${address.label}`}
      footer={
        <>
          {!isNew && (
            <button
              type="button"
              className="btn btn--danger"
              style={{ marginRight: 'auto' }}
              onClick={() => {
                const res = act(actions.removeAddress(address.id));
                if (res.ok) close();
              }}
            >
              Remove
            </button>
          )}
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn btn--dark" onClick={save}>
            Save address
          </button>
        </>
      }
    >
      <div className="stack">
        <label className="field">
          <span>Label</span>
          <input className="input" value={current.label} onChange={(e) => set('label', e.target.value)} aria-invalid={!!errors.label} aria-describedby="e-label" />
          {errors.label && (
            <span id="e-label" className="error-text">
              {errors.label}
            </span>
          )}
        </label>
        <label className="field">
          <span>Street address</span>
          <input className="input" value={current.line1} onChange={(e) => set('line1', e.target.value)} aria-invalid={!!errors.line1} aria-describedby="e-line1" />
          {errors.line1 && (
            <span id="e-line1" className="error-text">
              {errors.line1}
            </span>
          )}
        </label>
        <label className="field">
          <span>Apt, suite (optional)</span>
          <input className="input" value={current.line2 ?? ''} onChange={(e) => set('line2', e.target.value)} />
        </label>
        <label className="field">
          <span>Drop-off instructions</span>
          <textarea className="textarea" value={current.instructions} onChange={(e) => set('instructions', e.target.value)} />
        </label>
        <p className="muted small">Use a made-up address. The demo never looks up real locations.</p>
      </div>
    </Dialog>
  );
}
