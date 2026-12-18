import { useState } from 'react';
import { actions, activeDeliveryFor, findRestaurant, getState, useStore } from '../../store/store';
import { href } from '../../lib/router';
import { money } from '../../lib/domain';
import { DEMO_DRIVER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { RouteMap } from '../../components/RouteMap';
import { Dialog, Empty, StatusBadge, useAct } from '../../components/ui';
import type { Order } from '../../types';

export function DriverActive() {
  const s = useStore();
  const act = useAct();
  const active = activeDeliveryFor(s, DEMO_DRIVER_ID);
  const [justDone, setJustDone] = useState<Order | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (!active) {
    if (justDone) {
      return (
        <div className="success-burst" role="status">
          <span className="success-burst__icon">
            <Icon name="check" size={40} />
          </span>
          <p style={{ fontWeight: 700 }}>{justDone.id} delivered</p>
          <strong>+{money(justDone.driverPay)}</strong>
          <p>Including {money(justDone.totals.tip)} tip. Nice work!</p>
          <a className="btn btn--dark btn--xl" style={{ marginTop: 12 }} href={href('/driver/offers')}>
            Find next offer
          </a>
          <a className="link-btn" href={href('/driver/history')}>
            View earnings
          </a>
        </div>
      );
    }
    return (
      <>
        <h1 style={{ marginBottom: 16 }}>Active delivery</h1>
        <Empty icon="navigation" title="No active delivery" action={<a className="btn btn--primary btn--xl" href={href('/driver/offers')}>See offers</a>}>
          Accept an offer and the pickup and drop-off steps appear here.
        </Empty>
      </>
    );
  }

  const r = findRestaurant(s, active.restaurantId)!;
  const atPickup = active.status === 'assigned';
  const items = active.lines.reduce((n, l) => n + l.qty, 0);

  return (
    <>
      <div className="row row--between" style={{ marginBottom: 14 }}>
        <div>
          <p className="eyebrow">{atPickup ? 'Step 1 of 2 · Pickup' : 'Step 2 of 2 · Drop-off'}</p>
          <h1>{active.id}</h1>
        </div>
        <StatusBadge status={active.status} />
      </div>

      <RouteMap
        pickup={r.mapPoint}
        drop={active.address.mapPoint}
        status={active.status}
        pickupLabel={r.name}
        dropLabel={`${active.customerName.split(' ')[0]} · ${active.address.label}`}
      />

      <div className="card" style={{ marginTop: 14 }}>
        <ol className="legs">
          <li className={atPickup ? '' : 'is-done'}>
            <span className="legs__icon">
              <Icon name={atPickup ? 'store' : 'check'} size={17} />
            </span>
            <span>
              <strong>{r.name}</strong>
              <span>
                {r.address}, {r.neighborhood}
                <br />
                {items} item{items === 1 ? '' : 's'} · ask for order {active.id}
              </span>
            </span>
          </li>
          <li>
            <span className="legs__icon">
              <Icon name="home" size={17} />
            </span>
            <span>
              <strong>
                {active.customerName} · {active.address.label}
              </strong>
              <span>
                {active.address.line1}
                {active.address.line2 ? `, ${active.address.line2}` : ''} (demo)
              </span>
            </span>
          </li>
        </ol>
        {!atPickup && (
          <p className="instructions" style={{ marginTop: 6 }}>
            <Icon name="door" />
            <span>{active.address.instructions}</span>
          </p>
        )}
        <div className="facts-row" style={{ marginTop: 12 }}>
          <span className="tag tag--off">{active.distanceMi} mi</span>
          <span className="tag tag--off">Est. {money(active.driverPay)}</span>
          <span className="tag tag--off">
            <Icon name="phone" size={13} /> Calls are simulated
          </span>
        </div>
      </div>

      <div className="dock">
        {atPickup ? (
          <button type="button" className="btn btn--primary btn--xl" onClick={() => act(actions.driverPickup(active.id))}>
            <Icon name="package" /> Confirm pickup
          </button>
        ) : (
          <button type="button" className="btn btn--dark btn--xl" onClick={() => setConfirming(true)}>
            <Icon name="check" /> Mark delivered
          </button>
        )}
      </div>

      <Dialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Hand-off complete?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>
              Not yet
            </button>
            <button
              type="button"
              className="btn btn--dark"
              onClick={() => {
                const res = act(actions.driverDeliver(active.id));
                setConfirming(false);
                if (res.ok) setJustDone(getState().orders.find((o) => o.id === active.id) ?? null);
              }}
            >
              Yes, mark delivered
            </button>
          </>
        }
      >
        <p>
          Confirm you left {active.id} for {active.customerName.split(' ')[0]}: “{active.address.instructions}”
        </p>
      </Dialog>
    </>
  );
}
