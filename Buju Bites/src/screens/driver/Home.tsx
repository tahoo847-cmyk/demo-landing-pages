import { useEffect, useState } from 'react';
import { actions, activeDeliveryFor, openOffers, useStore } from '../../store/store';
import { href } from '../../lib/router';
import { money, STATUS_LABEL } from '../../lib/domain';
import { DEMO_DRIVER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Stat, useAct } from '../../components/ui';
import { earnings, trips } from './shared';

export function DriverHome() {
  const s = useStore();
  const act = useAct();
  const d = s.drivers.find((x) => x.id === DEMO_DRIVER_ID)!;
  const active = activeDeliveryFor(s, DEMO_DRIVER_ID);
  const offers = openOffers(s);
  const today = trips(s).filter((t) => t.daysAgo === 0);
  const [, tick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => tick((n) => n + 1), 30000);
    return () => window.clearInterval(t);
  }, []);
  const mins = s.shiftStartedAt ? Math.max(0, Math.round((Date.now() - s.shiftStartedAt) / 60000)) : 0;
  const online = d.online;

  return (
    <>
      <section className="courier-hero" aria-labelledby="hi">
        <img src="./assets/courier-delivery.jpg" alt="Delivery partner with a bicycle holding a takeaway bag on a sunny street" width={1536} height={1024} />
        <div className="courier-hero__copy">
          <h1 id="hi">Hey, {d.name.split(' ')[0]}</h1>
          <p>
            {d.zone} · {d.vehicle}
          </p>
        </div>
      </section>

      {d.accountStatus !== 'active' && (
        <p className="notice notice--danger" style={{ marginTop: 16 }}>
          <Icon name="alert" />
          <span>Your partner account is {d.accountStatus}. An admin can reactivate it in Super Admin → People.</span>
        </p>
      )}

      {active ? (
        <a className="btn btn--dark btn--xl" style={{ marginTop: 18 }} href={href('/driver/active')}>
          <Icon name="navigation" /> Continue {active.id} · {STATUS_LABEL[active.status]}
        </a>
      ) : (
        <button type="button" className="online-toggle" aria-pressed={online} onClick={() => act(actions.setDriverOnline(!online))} disabled={d.accountStatus !== 'active'}>
          <span className="online-toggle__dot" aria-hidden="true" />
          {online ? 'You’re online · Go offline' : 'Go online'}
        </button>
      )}

      {online && !active && (
        <a className="btn btn--primary btn--xl" style={{ marginTop: 12 }} href={href('/driver/offers')}>
          <Icon name="package" /> {offers.length ? `See ${offers.length} offer${offers.length > 1 ? 's' : ''} nearby` : 'No offers yet · check Offers'}
        </a>
      )}
      {!online && <p className="muted small" style={{ marginTop: 10, textAlign: 'center' }}>Go online to receive delivery offers in your zone.</p>}

      <h2 style={{ marginTop: 28 }}>Shift summary</h2>
      <div className="dstats">
        <Stat label="Online" value={online ? `${Math.floor(mins / 60)}h ${mins % 60}m` : '—'} />
        <Stat label="Trips today" value={today.length} />
        <Stat label="Earned today" value={money(earnings(today))} />
      </div>
      <div className="dstats" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Stat label="Rating" value={`★ ${d.rating.toFixed(2)}`} />
        <Stat label="Lifetime trips" value={d.lifetimeDeliveries} />
      </div>
      <p className="muted small" style={{ marginTop: 12 }}>
        Sample earnings. Pay shown is illustrative: base + per-mile + 100% of tips.
      </p>
    </>
  );
}
