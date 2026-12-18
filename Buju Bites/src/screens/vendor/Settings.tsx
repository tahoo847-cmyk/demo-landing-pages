import { useState } from 'react';
import { actions, useStore } from '../../store/store';
import { DEMO_VENDOR_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { PageHead, Switch, useAct } from '../../components/ui';
import type { Hours } from '../../types';

export function VendorSettings() {
  const s = useStore();
  const act = useAct();
  const r = s.restaurants.find((x) => x.id === DEMO_VENDOR_ID)!;
  const [f, setF] = useState({ name: r.name, tagline: r.tagline, phone: r.phone, address: r.address, prepMinutes: String(r.prepMinutes), etaMin: String(r.etaMin), etaMax: String(r.etaMax) });
  const [hours, setHours] = useState<Hours[]>(r.hours);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const set = (k: keyof typeof f, v: string) => {
    setF({ ...f, [k]: v });
    setErrors((e) => ({ ...e, [k]: '' }));
    setSaved(false);
  };
  const setDay = (i: number, patch: Partial<Hours>) => {
    setHours((h) => h.map((d, j) => (j === i ? { ...d, ...patch } : d)));
    setErrors((e) => ({ ...e, hours: '' }));
    setSaved(false);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!f.name.trim()) err.name = 'Store name is required.';
    if (f.phone.replace(/\D/g, '').length < 10) err.phone = 'Enter a 10-digit phone number.';
    const prep = Number(f.prepMinutes);
    if (!(prep >= 5 && prep <= 90)) err.prepMinutes = 'Use 5–90 minutes.';
    const bad = hours.find((h) => !h.closed && h.close <= h.open);
    if (bad) err.hours = `${bad.day}: closing time must be after opening time.`;
    setErrors(err);
    if (Object.keys(err).length) {
      setSaved(false);
      return;
    }
    const res = act(actions.updateRestaurant(r.id, { name: f.name.trim(), tagline: f.tagline.trim(), phone: f.phone.trim(), address: f.address.trim(), prepMinutes: prep, hours }));
    setSaved(res.ok);
  };

  const fieldErr = (k: string) =>
    errors[k] ? (
      <span id={`err-${k}`} className="error-text">
        {errors[k]}
      </span>
    ) : null;

  return (
    <>
      <PageHead eyebrow="Restaurant · Store settings" title="Store settings" />
      <div className="grid-side">
        <form className="stack" onSubmit={save} noValidate>
          <section className="card" aria-labelledby="det-h">
            <h2 id="det-h" style={{ marginBottom: 16 }}>
              Store details
            </h2>
            <div className="form-grid">
              <label className="field">
                <span>Store name</span>
                <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby="err-name" />
                {fieldErr('name')}
              </label>
              <label className="field">
                <span>Phone (fictional)</span>
                <input className="input" type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} aria-describedby="err-phone" />
                {fieldErr('phone')}
              </label>
              <label className="field" style={{ gridColumn: '1 / -1' }}>
                <span>Tagline</span>
                <input className="input" value={f.tagline} onChange={(e) => set('tagline', e.target.value)} maxLength={60} />
                <small>Shown on the customer restaurant card.</small>
              </label>
              <label className="field">
                <span>Address</span>
                <input className="input" value={f.address} onChange={(e) => set('address', e.target.value)} />
              </label>
              <label className="field">
                <span>Average prep time (min)</span>
                <input className="input" inputMode="numeric" value={f.prepMinutes} onChange={(e) => set('prepMinutes', e.target.value.replace(/\D/g, ''))} aria-invalid={!!errors.prepMinutes} aria-describedby="err-prepMinutes" />
                {fieldErr('prepMinutes')}
              </label>
            </div>
          </section>

          <section className="card" aria-labelledby="hrs-h">
            <h2 id="hrs-h" style={{ marginBottom: 16 }}>
              Opening hours
            </h2>
            <div className="hours">
              {hours.map((h, i) => (
                <div key={h.day} className="hours__row">
                  <strong>{h.day}</strong>
                  <label className="sr-only" htmlFor={`o-${h.day}`}>
                    {h.day} opens
                  </label>
                  <input id={`o-${h.day}`} type="time" className="input input--sm" value={h.open} disabled={h.closed} onChange={(e) => setDay(i, { open: e.target.value })} />
                  <label className="sr-only" htmlFor={`c-${h.day}`}>
                    {h.day} closes
                  </label>
                  <input id={`c-${h.day}`} type="time" className="input input--sm" value={h.close} disabled={h.closed} onChange={(e) => setDay(i, { close: e.target.value })} />
                  <Switch checked={!h.closed} onChange={(v) => setDay(i, { closed: !v })} label={h.closed ? `Closed` : `Open`} />
                </div>
              ))}
            </div>
            {errors.hours && (
              <p className="error-text" role="alert" style={{ marginTop: 12 }}>
                <Icon name="alert" size={16} /> {errors.hours}
              </p>
            )}
          </section>

          <div className="form-actions">
            <button type="submit" className="btn btn--dark btn--lg">
              Save changes
            </button>
            {saved && (
              <span className="row small" role="status" style={{ color: 'var(--ok)', fontWeight: 700, gap: 6 }}>
                <Icon name="check" size={18} /> Saved. Customers see the update now.
              </span>
            )}
            {Object.values(errors).some(Boolean) && (
              <span className="error-text" role="alert">
                Fix the highlighted fields to save.
              </span>
            )}
          </div>
        </form>

        <aside className="stack sticky">
          <section className="card" aria-labelledby="open-h">
            <h2 id="open-h" style={{ marginBottom: 6 }}>
              Open status
            </h2>
            <p className="muted small" style={{ marginBottom: 14 }}>
              Pause ordering instantly during a rush. Saved immediately.
            </p>
            <Switch checked={r.isOpen} onChange={(v) => act(actions.updateRestaurant(r.id, { isOpen: v }))} label={r.isOpen ? 'Accepting orders' : 'Not accepting orders'} />
          </section>
          <section className="card" aria-label="Customer preview">
            <p className="eyebrow">Customer preview</p>
            <img src={r.image} alt={r.imageAlt} width={480} height={360} style={{ borderRadius: 16, aspectRatio: '4/3', objectFit: 'cover', width: '100%' }} />
            <h3 style={{ marginTop: 12 }}>{r.name}</h3>
            <p className="muted small">{r.tagline}</p>
          </section>
        </aside>
      </div>
    </>
  );
}
