import { useRef, useState } from 'react';
import { actions, findRestaurant, useStore } from '../../store/store';
import { href, navigate } from '../../lib/router';
import { cartSubtotal, computeTotals, lineTotal, money } from '../../lib/domain';
import { DEMO_CUSTOMER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { DemoNote, Empty, PageHead, Segmented, Thumb, useToast } from '../../components/ui';

const TIPS = [
  { value: '0', label: 'No tip' },
  { value: '10', label: '10%' },
  { value: '15', label: '15%' },
  { value: '20', label: '20%' },
];

export function CartScreen() {
  const s = useStore();
  const toast = useToast();
  const r = findRestaurant(s, s.cart.restaurantId);
  const [errors, setErrors] = useState<{ address?: string; form?: string }>({});
  const addrRef = useRef<HTMLFieldSetElement>(null);
  const customer = s.customers.find((c) => c.id === DEMO_CUSTOMER_ID)!;

  if (!r || !s.cart.lines.length) {
    return (
      <>
        <PageHead eyebrow="Cart & Checkout" title="Your cart" />
        <Empty icon="cart" title="Your cart is empty" action={<a className="btn btn--dark" href={href('/customer/restaurant/ember-lime')}>Browse Ember &amp; Lime Kitchen</a>}>
          Add a dish from any restaurant to start a demo order.
        </Empty>
      </>
    );
  }

  const subtotal = cartSubtotal(s.cart);
  const t = computeTotals(subtotal, r, s.checkout.tipPct, s.promotions);
  const belowMin = subtotal < r.minOrder;
  const unavailable = s.cart.lines.filter((l) => !s.menu.find((m) => m.id === l.itemId)?.available);

  const place = () => {
    const next: typeof errors = {};
    if (!s.checkout.addressId) next.address = 'Choose where we should deliver.';
    setErrors(next);
    if (next.address) {
      addrRef.current?.querySelector('input')?.focus();
      toast('Add the missing details to place your order.', 'error');
      return;
    }
    const res = actions.placeOrder();
    if (!res.ok) {
      setErrors({ form: res.message });
      toast(res.message, 'error');
      return;
    }
    toast(`Order ${res.id} placed. ${r.name} will confirm shortly.`);
    navigate(`/customer/track/${res.id}`);
  };

  return (
    <>
      <PageHead eyebrow="Cart & Checkout" title="Checkout">
        <a className="btn btn--ghost btn--sm" href={href(`/customer/restaurant/${r.id}`)}>
          <Icon name="plus" size={16} /> Add more
        </a>
      </PageHead>
      <div className="grid-side">
        <div className="stack">
          <section className="card" aria-labelledby="items-h">
            <div className="card__title">
              <h2 id="items-h">{r.name}</h2>
              <button type="button" className="link-btn" onClick={() => actions.clearCart()}>
                Clear cart
              </button>
            </div>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {s.cart.lines.map((l) => {
                const soldOut = unavailable.includes(l);
                return (
                  <li key={l.lineId} className="cart-line">
                    <Thumb src={l.image} alt="" size={60} label={l.name} />
                    <div className="cart-line__body">
                      <strong>{l.name}</strong>
                      {l.options.length > 0 && <div className="cart-line__opts">{l.options.map((o) => o.choice).join(' · ')}</div>}
                      {l.note && <div className="cart-line__opts">“{l.note}”</div>}
                      {soldOut && <div className="error-text">Sold out — remove to continue</div>}
                    </div>
                    <div className="stepper" role="group" aria-label={`Quantity of ${l.name}`}>
                      <button type="button" onClick={() => actions.setQty(l.lineId, l.qty - 1)} aria-label={l.qty === 1 ? `Remove ${l.name}` : `Decrease ${l.name}`}>
                        <Icon name={l.qty === 1 ? 'trash' : 'minus'} size={17} />
                      </button>
                      <output aria-live="polite">{l.qty}</output>
                      <button type="button" onClick={() => actions.setQty(l.lineId, l.qty + 1)} aria-label={`Increase ${l.name}`} disabled={l.qty >= 20}>
                        <Icon name="plus" size={17} />
                      </button>
                    </div>
                    <span className="cart-line__price">{money(lineTotal(l))}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card" aria-labelledby="addr-h">
            <div className="card__title">
              <h2 id="addr-h">Deliver to</h2>
              <a className="link-btn" href={href('/customer/orders')}>
                Manage addresses
              </a>
            </div>
            <fieldset
              ref={addrRef}
              className={`addr-options ${errors.address ? 'is-invalid' : ''}`}
              aria-describedby={errors.address ? 'addr-err' : undefined}
              aria-invalid={!!errors.address}
            >
              <legend className="sr-only">Saved demo addresses (required)</legend>
              {s.addresses.map((a) => (
                <label key={a.id} className="addr">
                  <input
                    type="radio"
                    name="address"
                    checked={s.checkout.addressId === a.id}
                    onChange={() => {
                      actions.setCheckout({ addressId: a.id });
                      setErrors((e) => ({ ...e, address: undefined }));
                    }}
                  />
                  <span>
                    <strong>{a.label}</strong>
                    <span>
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ''}
                    </span>
                  </span>
                </label>
              ))}
            </fieldset>
            {errors.address && (
              <p id="addr-err" className="error-text" role="alert" style={{ marginTop: 10 }}>
                <Icon name="alert" size={16} /> {errors.address}
              </p>
            )}
            <label className="field" style={{ marginTop: 16 }}>
              <span>Drop-off instructions</span>
              <textarea
                className="textarea"
                placeholder={s.addresses.find((a) => a.id === s.checkout.addressId)?.instructions ?? 'e.g. Leave at the door'}
                value={s.checkout.note}
                maxLength={160}
                onChange={(e) => actions.setCheckout({ note: e.target.value })}
              />
              <small>Optional. Leave blank to use the saved instructions.</small>
            </label>
          </section>

          <section className="card" aria-labelledby="tip-h">
            <div className="card__title">
              <h2 id="tip-h">Tip your delivery partner</h2>
              <span className="muted small">100% goes to the partner</span>
            </div>
            <Segmented label="Tip amount" value={String(s.checkout.tipPct)} options={TIPS} onChange={(v) => actions.setCheckout({ tipPct: Number(v) })} />
          </section>
        </div>

        <aside className="sticky" aria-labelledby="sum-h">
          <div className="card">
            <h2 id="sum-h" style={{ marginBottom: 14 }}>
              Order total
            </h2>
            <dl className="totals">
              <div>
                <dt>Food subtotal</dt>
                <dd>{money(t.subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery fee</dt>
                <dd>{money(t.deliveryFee)}</dd>
              </div>
              <div>
                <dt>Service fee (8%, min $1.50)</dt>
                <dd>{money(t.serviceFee)}</dd>
              </div>
              {t.promo && (
                <div className="is-discount">
                  <dt>
                    {t.promo.title} ({t.promo.code})
                  </dt>
                  <dd>−{money(t.promoDiscount)}</dd>
                </div>
              )}
              <div>
                <dt>Estimated tax (7%)</dt>
                <dd>{money(t.tax)}</dd>
              </div>
              <div>
                <dt>Tip ({s.checkout.tipPct}%)</dt>
                <dd>{money(t.tip)}</dd>
              </div>
              <div className="is-total">
                <dt>Total</dt>
                <dd>{money(t.total)}</dd>
              </div>
            </dl>
            {!t.promo && s.promotions.some((p) => p.active) && (
              <p className="muted small" style={{ marginTop: 10 }}>
                Add {money(Math.max(0, Math.min(...s.promotions.filter((p) => p.active).map((p) => p.minSubtotal)) - subtotal))} more to unlock{' '}
                {s.promotions.find((p) => p.active)!.title.toLowerCase()}.
              </p>
            )}
            <div className="pay-demo" style={{ marginTop: 16 }}>
              <Icon name="shield" />
              <span>
                <strong>Demo wallet</strong> — no card details are collected and nothing is charged.
              </span>
            </div>
            {belowMin && (
              <p className="notice notice--warn" style={{ marginTop: 12 }}>
                <Icon name="info" />
                <span>{r.name} has a {money(r.minOrder)} minimum.</span>
              </p>
            )}
            {customer.accountStatus === 'suspended' && (
              <p className="notice notice--danger" style={{ marginTop: 12 }}>
                <Icon name="alert" />
                <span>This demo account is suspended in Super Admin → People.</span>
              </p>
            )}
            {errors.form && (
              <p className="error-text" role="alert" style={{ marginTop: 12 }}>
                <Icon name="alert" size={16} /> {errors.form}
              </p>
            )}
            <button type="button" className="btn btn--primary btn--lg btn--block" style={{ marginTop: 16 }} onClick={place} disabled={belowMin || unavailable.length > 0 || !r.isOpen}>
              {r.isOpen ? `Place demo order · ${money(t.total)}` : `${r.name} is closed`}
            </button>
            <DemoNote>Prices, fees and tax are illustrative USD figures for the walkthrough.</DemoNote>
          </div>
        </aside>
      </div>
    </>
  );
}
