import { useEffect, useMemo, useState } from 'react';
import { actions, findRestaurant, useStore } from '../../store/store';
import { href, type Route } from '../../lib/router';
import { cartSubtotal, itemCount, money, round2, to12h } from '../../lib/domain';
import { Icon } from '../../components/Icon';
import { Dialog, Empty, Rating, Thumb, useToast } from '../../components/ui';
import type { LineOption, MenuItem } from '../../types';

export function RestaurantScreen({ route }: { route: Route }) {
  const s = useStore();
  const id = route.param ?? s.lastRestaurantId;
  const r = findRestaurant(s, id);
  const [open, setOpen] = useState<MenuItem | null>(null);

  useEffect(() => {
    if (r) actions.setLastRestaurant(r.id);
  }, [r]);

  const items = useMemo(() => s.menu.filter((m) => m.restaurantId === id), [s.menu, id]);
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);

  if (!r || r.paused) {
    return (
      <Empty icon="store" title="Restaurant unavailable" action={<a className="btn btn--dark" href={href('/customer/discover')}>Back to Discover</a>}>
        This restaurant isn’t listed in the demo area right now.
      </Empty>
    );
  }

  const today = r.hours[(new Date().getDay() + 6) % 7];
  const cartHere = s.cart.restaurantId === r.id ? s.cart : null;

  return (
    <>
      <a className="back" href={href('/customer/discover')}>
        <Icon name="left" size={18} /> All restaurants
      </a>
      <section className="store-hero" aria-labelledby="store-name">
        <div className="store-hero__photo">
          <img src={r.cover} alt={r.coverAlt} width={1536} height={1024} />
        </div>
        <div className="store-hero__info">
          <div className="row">
            {r.cuisines.map((c) => (
              <span key={c} className="tag">
                {c}
              </span>
            ))}
            <span className={`tag ${r.isOpen ? 'tag--ok' : 'tag--off'}`}>{r.isOpen ? 'Open now' : 'Closed'}</span>
          </div>
          <h1 id="store-name">{r.name}</h1>
          <p className="muted">{r.description}</p>
          <div className="meta">
            <Rating value={r.rating} count={r.reviews} />
            <span>
              <Icon name="pin" size={15} /> {r.neighborhood} · {r.distanceMi} mi
            </span>
            <span>
              <Icon name="clock" size={15} /> {today.closed ? 'Closed today' : `${to12h(today.open)}–${to12h(today.close)}`}
            </span>
          </div>
          <div className="facts">
            <div className="fact">
              <strong>
                {r.etaMin}–{r.etaMax}
              </strong>
              <span>minutes</span>
            </div>
            <div className="fact">
              <strong>{money(r.deliveryFee)}</strong>
              <span>delivery fee</span>
            </div>
            <div className="fact">
              <strong>{money(r.minOrder)}</strong>
              <span>minimum</span>
            </div>
          </div>
          {r.offer && (
            <p className="tag" style={{ justifySelf: 'start' }}>
              <Icon name="tag" size={13} /> {r.offer}
            </p>
          )}
        </div>
      </section>

      {!r.isOpen && (
        <div className="notice notice--warn" style={{ marginTop: 20 }}>
          <Icon name="clock" />
          <span>
            <strong>Closed right now</strong>
            You can browse the menu. Ordering opens at {to12h(r.hours[0].open)}.
          </span>
        </div>
      )}

      <div className="grid-side" style={{ marginTop: 8 }}>
        <div>
          <nav className="cat-tabs" aria-label="Menu categories">
            <div className="chips">
              {categories.map((c) => (
                <a key={c} className="chip" href={`#cat-${slug(c)}`} onClick={(e) => jump(e, c)}>
                  {c}
                </a>
              ))}
            </div>
          </nav>
          {categories.map((c) => (
            <section key={c} id={`cat-${slug(c)}`} className="menu-cat" aria-labelledby={`h-${slug(c)}`}>
              <h2 id={`h-${slug(c)}`}>{c}</h2>
              <div className="menu-list">
                {items
                  .filter((i) => i.category === c)
                  .map((i) => (
                    <button key={i.id} type="button" className="mitem" onClick={() => setOpen(i)} disabled={!i.available} aria-haspopup="dialog">
                      <span className="mitem__body">
                        <strong>{i.name}</strong>
                        <span className="mitem__desc">{i.description}</span>
                        <span className="row" style={{ gap: 8 }}>
                          <span className="mitem__price">{money(i.price)}</span>
                          {i.popular && <span className="tag">Popular</span>}
                          {!i.available && <span className="tag tag--off">Sold out</span>}
                        </span>
                      </span>
                      <Thumb src={i.image} alt={i.imageAlt} size={104} label={i.name} />
                      {i.available && (
                        <span className="icon-btn icon-btn--add mitem__add" aria-hidden="true">
                          <Icon name="plus" />
                        </span>
                      )}
                      <span className="sr-only">{i.available ? ', view options and add to cart' : ''}</span>
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </div>
        <aside className="sticky" aria-label="Your cart" style={{ marginTop: 28 }}>
          <div className="card">
            <div className="card__title">
              <h2>Your order</h2>
              {cartHere && <span className="muted small">{itemCount(cartHere.lines)}</span>}
            </div>
            {cartHere ? (
              <>
                <ul className="lines">
                  {cartHere.lines.map((l) => (
                    <li key={l.lineId}>
                      <span className="q">{l.qty}×</span>
                      <span className="n">
                        {l.name}
                        {l.options.length > 0 && <span className="cart-line__opts"> · {l.options.map((o) => o.choice).join(', ')}</span>}
                      </span>
                      <span className="tnum">{money(l.unitPrice * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <hr className="divider" />
                <div className="row row--between">
                  <strong>Subtotal</strong>
                  <strong className="tnum">{money(cartSubtotal(cartHere))}</strong>
                </div>
                <a className="btn btn--dark btn--block" style={{ marginTop: 16 }} href={href('/customer/cart')}>
                  Go to checkout
                </a>
              </>
            ) : (
              <p className="muted small">
                {s.cart.lines.length
                  ? `Your cart has items from ${findRestaurant(s, s.cart.restaurantId)?.name}. Adding from here starts a new cart.`
                  : 'Tap a dish to customise it and add it to your cart.'}
              </p>
            )}
          </div>
        </aside>
      </div>

      <ItemDrawer item={open} onClose={() => setOpen(null)} restaurantOpen={r.isOpen} />
    </>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function jump(e: React.MouseEvent<HTMLAnchorElement>, c: string) {
  // Hash links are used for routing, so scroll to the section manually.
  e.preventDefault();
  const el = document.getElementById(`cat-${slug(c)}`);
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  (el?.querySelector('h2') as HTMLElement | null)?.setAttribute('tabindex', '-1');
  (el?.querySelector('h2') as HTMLElement | null)?.focus({ preventScroll: true });
}

function ItemDrawer({ item, onClose, restaurantOpen }: { item: MenuItem | null; onClose: () => void; restaurantOpen: boolean }) {
  const s = useStore();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  const [note, setNote] = useState('');
  const [missing, setMissing] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false);

  useEffect(() => {
    if (!item) return;
    setQty(1);
    setNote('');
    setMissing([]);
    // Pre-select the first choice of required single-choice groups.
    const init: Record<string, string[]> = {};
    item.options?.forEach((g) => {
      init[g.id] = g.type === 'single' && g.required && g.id !== 'spice' ? [g.choices[0].id] : [];
    });
    setPicks(init);
  }, [item]);

  if (!item) return <Dialog open={false} onClose={onClose} title="" variant="drawer" children={null} />;

  const chosen: LineOption[] = (item.options ?? []).flatMap((g) =>
    (picks[g.id] ?? []).map((cid) => {
      const c = g.choices.find((x) => x.id === cid)!;
      return { group: g.name, choice: c.name, price: c.price };
    }),
  );
  const unit = round2(item.price + chosen.reduce((n, o) => n + o.price, 0));

  const toggle = (gid: string, cid: string, type: 'single' | 'multi') => {
    setPicks((p) => {
      const cur = p[gid] ?? [];
      const next = type === 'single' ? [cid] : cur.includes(cid) ? cur.filter((x) => x !== cid) : [...cur, cid];
      return { ...p, [gid]: next };
    });
    setMissing((m) => m.filter((x) => x !== gid));
  };

  const add = (replace = false) => {
    const miss = (item.options ?? []).filter((g) => g.required && !(picks[g.id] ?? []).length).map((g) => g.id);
    if (miss.length) {
      setMissing(miss);
      document.getElementById(`og-${miss[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const res = actions.addToCart(item, qty, chosen, note, replace);
    if (res.conflict) {
      setConflict(true);
      return;
    }
    toast(res.message, res.ok ? 'ok' : 'error');
    if (res.ok) {
      setConflict(false);
      onClose();
    }
  };

  const otherName = findRestaurant(s, s.cart.restaurantId)?.name;

  return (
    <>
      <Dialog
        open={!!item && !conflict}
        onClose={onClose}
        title={item.name}
        variant="drawer"
        footer={
          <div className="row" style={{ width: '100%', flexWrap: 'nowrap' }}>
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Decrease quantity">
                <Icon name="minus" size={18} />
              </button>
              <output aria-live="polite" aria-label={`Quantity ${qty}`}>
                {qty}
              </output>
              <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity">
                <Icon name="plus" size={18} />
              </button>
            </div>
            <button type="button" className="btn btn--primary btn--lg" style={{ flex: 1 }} onClick={() => add()} disabled={!restaurantOpen}>
              {restaurantOpen ? `Add to cart · ${money(unit * qty)}` : 'Closed now'}
            </button>
          </div>
        }
      >
        {item.image && (
          <div className="ditem__photo">
            <img src={item.image} alt={item.imageAlt} width={800} height={500} />
          </div>
        )}
        <p className="muted">{item.description}</p>
        <p style={{ fontWeight: 800, fontSize: '1.2rem', marginTop: 8 }}>{money(item.price)}</p>
        {(item.options ?? []).map((g) => (
          <fieldset key={g.id} id={`og-${g.id}`} className="opt-group" aria-describedby={missing.includes(g.id) ? `err-${g.id}` : undefined}>
            <legend>
              {g.name}
              <span className={`tag ${g.required ? 'tag--dark' : 'tag--off'}`}>{g.required ? 'Required' : 'Optional'}</span>
            </legend>
            {missing.includes(g.id) && (
              <p id={`err-${g.id}`} className="error-text" role="alert" style={{ marginBottom: 8 }}>
                <Icon name="alert" size={16} /> Choose a {g.name.toLowerCase()}.
              </p>
            )}
            {g.choices.map((c) => (
              <label key={c.id} className="opt">
                <input
                  type={g.type === 'single' ? 'radio' : 'checkbox'}
                  name={`${item.id}-${g.id}`}
                  checked={(picks[g.id] ?? []).includes(c.id)}
                  onChange={() => toggle(g.id, c.id, g.type)}
                />
                <span>{c.name}</span>
                <span className="muted tnum">{c.price ? `+${money(c.price)}` : ''}</span>
              </label>
            ))}
          </fieldset>
        ))}
        <label className="field" style={{ marginTop: 20 }}>
          <span>Special instructions</span>
          <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} placeholder="e.g. sauce on the side" />
          <small>Optional · {140 - note.length} characters left</small>
        </label>
      </Dialog>
      <Dialog
        open={conflict}
        onClose={() => setConflict(false)}
        title="Start a new cart?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConflict(false)}>
              Keep current cart
            </button>
            <button type="button" className="btn btn--dark" onClick={() => add(true)}>
              Start new cart
            </button>
          </>
        }
      >
        <p>
          Your cart has items from <strong>{otherName}</strong>. Each demo checkout is from a single restaurant, so adding this dish will clear the current cart.
        </p>
      </Dialog>
    </>
  );
}

