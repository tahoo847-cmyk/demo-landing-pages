import { useEffect, useMemo, useState } from 'react';
import { actions, useStore } from '../../store/store';
import { href, type Route } from '../../lib/router';
import { money, to12h } from '../../lib/domain';
import { Icon } from '../../components/Icon';
import { Empty, Rating } from '../../components/ui';
import type { Restaurant } from '../../types';

const CUISINES = ['All', 'Caribbean', 'Burgers', 'Pizza', 'Tacos', 'Healthy', 'Desserts', 'Drinks'];

export function Discover({ route }: { route?: Route }) {
  const s = useStore();
  const [q, setQ] = useState('');
  // #/customer/discover/<Cuisine> opens Discover pre-filtered (used by the landing page category cards).
  const [cuisine, setCuisine] = useState(route?.param || 'All');
  useEffect(() => {
    if (route?.param) setCuisine(route.param);
  }, [route?.param]);
  const chips = CUISINES.includes(cuisine) ? CUISINES : [...CUISINES, cuisine];
  const ember = s.restaurants.find((r) => r.id === 'ember-lime')!;
  const signature = s.menu.find((m) => m.id === 'el-jerk-plate')!;
  const promo = s.promotions.find((p) => p.active);
  const visible = s.restaurants.filter((r) => !r.paused);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return visible.filter((r) => {
      if (cuisine !== 'All' && !r.cuisines.includes(cuisine)) return false;
      if (!term) return true;
      const dishes = s.menu.filter((m) => m.restaurantId === r.id).map((m) => m.name.toLowerCase());
      return (
        r.name.toLowerCase().includes(term) ||
        r.cuisines.some((c) => c.toLowerCase().includes(term)) ||
        r.tagline.toLowerCase().includes(term) ||
        dishes.some((d) => d.includes(term))
      );
    });
  }, [q, cuisine, visible, s.menu]);

  const withOffers = visible.filter((r) => r.offer && r.isOpen).slice(0, promo ? 2 : 3);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <DeliveryArea />
          <h1 id="hero-title" className="hero__title">
            <span className="hero__big">Local</span>
            <span className="hero__stack">
              flavor,
              <br />
              delivered.
            </span>
          </h1>
          <p className="hero__lede">Independent kitchens and food vendors across West Palm Beach, at your door in about 30 minutes.</p>
          <div className="hero__actions">
            <a className="btn btn--dark btn--lg" href={href('/customer/restaurant/ember-lime')}>
              Order from Ember &amp; Lime
            </a>
            <button
              type="button"
              className="btn btn--ghost btn--lg"
              onClick={() => {
                const el = document.getElementById('rest-title');
                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                el?.focus({ preventScroll: true });
              }}
            >
              Browse all
            </button>
          </div>
          <div className="hero__proof" aria-label="Demo marketplace highlights">
            <div>
              <strong>{visible.length}</strong>
              <span>local vendors</span>
            </div>
            <div>
              <strong>28 min</strong>
              <span>average delivery</span>
            </div>
            <div>
              <strong className="row" style={{ gap: 6 }}>
                4.8 <Icon name="star" size={20} className="star-fill" />
              </strong>
              <span>sample rating</span>
            </div>
          </div>
        </div>
        <div className="hero__media">
          <div className="hero__photo">
            <img src={ember.cover} alt={ember.coverAlt} width={1536} height={1024} {...{ fetchpriority: "high" }} />
          </div>
          <a className="hero__float" href={href('/customer/restaurant/ember-lime')}>
            <img src={signature.image} alt="" width={64} height={64} />
            <span>
              <strong>{signature.name}</strong>
              <span>
                {ember.name} · {money(signature.price)}
              </span>
            </span>
            <Icon name="right" />
          </a>
        </div>
      </section>

      <section className="finder" aria-labelledby="find-title">
        <h2 id="find-title" className="sr-only">
          Find food
        </h2>
        <div className="finder__row">
          <div className="search">
            <Icon name="search" />
            <label htmlFor="q" className="sr-only">
              Search restaurants or dishes
            </label>
            <input id="q" className="input" type="search" placeholder="Search jerk chicken, tacos, pizza…" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          </div>
          <div className="chips" role="group" aria-label="Filter by cuisine">
            {chips.map((c) => (
              <button key={c} type="button" className="chip" aria-pressed={cuisine === c} onClick={() => setCuisine(c)}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!q && cuisine === 'All' && (
        <section className="section" aria-labelledby="offers-title">
          <div className="section__head">
            <h2 id="offers-title">Today’s offers</h2>
            <span className="muted small">Illustrative promotions</span>
          </div>
          <div className="offers">
            {promo && (
              <div className="offer offer--promo">
                <span className="offer__code">
                  <Icon name="tag" size={28} />
                </span>
                <span>
                  <strong>{promo.title}</strong>
                  <span className="muted small">
                    {promo.description} Applied automatically · code {promo.code}
                  </span>
                </span>
              </div>
            )}
            {withOffers.map((r) => (
              <a key={r.id} className="offer" href={href(`/customer/restaurant/${r.id}`)}>
                <img src={r.image} alt="" width={72} height={72} loading="lazy" />
                <span>
                  <strong>{r.offer}</strong>
                  <span className="muted small">{r.name}</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="section" id="restaurants" aria-labelledby="rest-title">
        <div className="section__head">
          <h2 id="rest-title" tabIndex={-1}>{q || cuisine !== 'All' ? 'Results' : 'Restaurants near you'}</h2>
          <span className="muted small" role="status" aria-live="polite">
            {results.length} {results.length === 1 ? 'place' : 'places'}
            {q && ` for “${q}”`}
          </span>
        </div>
        {results.length ? (
          <div className="rgrid">
            {results.map((r) => (
              <RestaurantCard key={r.id} r={r} />
            ))}
          </div>
        ) : (
          <Empty
            icon="search"
            title="No matches"
            action={
              <button
                type="button"
                className="btn btn--dark"
                onClick={() => {
                  setQ('');
                  setCuisine('All');
                }}
              >
                Clear search and filters
              </button>
            }
          >
            Nothing in the demo area matches “{q || cuisine}”. Try “jerk”, “tacos” or another cuisine.
          </Empty>
        )}
      </section>
    </>
  );
}

function DeliveryArea() {
  const s = useStore();
  const sel = s.addresses.find((a) => a.id === s.checkout.addressId);
  return (
    <div className="area">
      <Icon name="pin" size={18} />
      <span>Demo area · West Palm Beach</span>
      <label htmlFor="area-addr" className="sr-only">
        Deliver to saved address
      </label>
      <select id="area-addr" className="select" value={sel?.id ?? ''} onChange={(e) => actions.setCheckout({ addressId: e.target.value || null })}>
        <option value="">Choose address</option>
        {s.addresses.map((a) => (
          <option key={a.id} value={a.id}>
            {a.label} · {a.line1}
          </option>
        ))}
      </select>
    </div>
  );
}

function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <article className="rcard">
      <div className="rcard__media">
        <img src={r.image} alt={r.imageAlt} width={480} height={360} loading="lazy" decoding="async" />
        <div className="rcard__tags">
          {r.offer && r.isOpen && (
            <span className="tag">
              <Icon name="tag" size={13} /> {r.offer}
            </span>
          )}
        </div>
        {!r.isOpen && <div className="rcard__closed">Closed now · opens {to12h(r.hours[0].open)} tomorrow</div>}
      </div>
      <div className="rcard__body">
        <div className="row row--between">
          <h3 className="rcard__name">
            <a className="rcard__link" href={href(`/customer/restaurant/${r.id}`)}>
              {r.name}
            </a>
          </h3>
          <Rating value={r.rating} />
        </div>
        <p className="muted small">{r.tagline}</p>
        <div className="meta">
          <span>
            <Icon name="clock" size={15} /> {r.etaMin}–{r.etaMax} min
          </span>
          <span>{money(r.deliveryFee)} delivery</span>
          <span>{r.distanceMi} mi</span>
          <span>{r.cuisines.join(' · ')}</span>
        </div>
      </div>
    </article>
  );
}
