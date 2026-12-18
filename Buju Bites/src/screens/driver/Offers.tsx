import { actions, activeDeliveryFor, findRestaurant, openOffers, useStore } from '../../store/store';
import { href, navigate } from '../../lib/router';
import { money, timeAgo } from '../../lib/domain';
import { DEMO_DRIVER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Empty, useAct } from '../../components/ui';

export function DriverOffers() {
  const s = useStore();
  const act = useAct();
  const d = s.drivers.find((x) => x.id === DEMO_DRIVER_ID)!;
  const active = activeDeliveryFor(s, DEMO_DRIVER_ID);
  const offers = openOffers(s);

  if (!d.online) {
    return (
      <>
        <h1 style={{ marginBottom: 16 }}>Offers</h1>
        <Empty
          icon="power"
          title="You’re offline"
          action={
            <button type="button" className="btn btn--primary btn--xl" onClick={() => act(actions.setDriverOnline(true))}>
              Go online
            </button>
          }
        >
          Go online to see deliveries that are ready for pickup.
        </Empty>
      </>
    );
  }

  return (
    <>
      <div className="row row--between" style={{ marginBottom: 16 }}>
        <h1>Offers</h1>
        <span className="muted small" role="status">
          {offers.length} available
        </span>
      </div>
      {active && (
        <a className="notice notice--warn" style={{ marginBottom: 16, textDecoration: 'none' }} href={href('/driver/active')}>
          <Icon name="navigation" />
          <span>
            <strong>Finish {active.id} first</strong>
            One delivery at a time in this demo. Tap to continue.
          </span>
        </a>
      )}
      {offers.length ? (
        <div className="stack">
          {offers.map((o) => {
            const r = findRestaurant(s, o.restaurantId)!;
            return (
              <article key={o.id} className="offer-card" aria-labelledby={`of-${o.id}`}>
                <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <p className="muted small">Est. earnings</p>
                    <p className="offer-card__pay">{money(o.driverPay)}</p>
                    <p className="muted small">incl. {money(o.totals.tip)} tip</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p id={`of-${o.id}`} style={{ fontWeight: 800 }}>
                      {o.id}
                    </p>
                    <p className="muted small">{o.distanceMi} mi · ~{Math.round(o.distanceMi * 6 + 6)} min</p>
                    <p className="muted small">Ready {timeAgo(o.history.find((h) => h.status === 'ready')?.at ?? o.createdAt)}</p>
                  </div>
                </div>
                <ol className="legs">
                  <li>
                    <span className="legs__icon">
                      <Icon name="store" size={17} />
                    </span>
                    <span>
                      <strong>Pickup · {r.name}</strong>
                      <span>
                        {r.address}, {r.neighborhood}
                      </span>
                    </span>
                  </li>
                  <li>
                    <span className="legs__icon">
                      <Icon name="home" size={17} />
                    </span>
                    <span>
                      <strong>Drop-off · {o.customerName.split(' ')[0]}</strong>
                      <span>{o.address.line1} (demo)</span>
                    </span>
                  </li>
                </ol>
                <button
                  type="button"
                  className="btn btn--primary btn--xl"
                  disabled={!!active}
                  onClick={() => {
                    const res = act(actions.driverAccept(o.id));
                    if (res.ok) navigate('/driver/active');
                  }}
                >
                  Accept delivery
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty icon="package" title="No offers right now">
          Offers appear when a restaurant marks an order ready for pickup. Declined orders are never offered.
        </Empty>
      )}
    </>
  );
}
