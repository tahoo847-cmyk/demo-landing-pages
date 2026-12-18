import { useState } from 'react';
import { actions, useStore } from '../../store/store';
import { DEMO_DRIVER_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { useAct } from '../../components/ui';
import type { Driver } from '../../types';

const VEHICLES: Driver['vehicle'][] = ['Bicycle', 'E-bike', 'Scooter', 'Car'];

export function DriverProfile() {
  const s = useStore();
  const act = useAct();
  const d = s.drivers.find((x) => x.id === DEMO_DRIVER_ID)!;
  const [f, setF] = useState({ name: d.name, phone: d.phone, email: d.email, vehicle: d.vehicle, vehicleDetail: d.vehicleDetail, plate: d.plate, zone: d.zone });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const needsPlate = f.vehicle === 'Car' || f.vehicle === 'Scooter';

  const set = (k: keyof typeof f, v: string) => {
    setF({ ...f, [k]: v });
    setErrors((e) => ({ ...e, [k]: '' }));
    setSaved(false);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (!f.name.trim()) err.name = 'Name is required.';
    if (f.phone.replace(/\D/g, '').length < 10) err.phone = 'Enter a 10-digit phone number.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) err.email = 'Enter an email like name@example.com.';
    if (needsPlate && (!f.plate.trim() || f.plate === 'N/A')) err.plate = 'Plate is required for cars and scooters.';
    setErrors(err);
    if (Object.keys(err).length) return;
    const initials = f.name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
    const res = act(actions.updateDriver(d.id, { ...f, name: f.name.trim(), plate: needsPlate ? f.plate.trim() : 'N/A', initials }));
    setSaved(res.ok);
  };

  const err = (k: string) => (errors[k] ? <span id={`pe-${k}`} className="error-text">{errors[k]}</span> : null);

  return (
    <>
      <section className="courier-hero" style={{ aspectRatio: '3 / 1.4' }} aria-label="Profile header">
        <img src="./assets/courier-delivery.jpg" alt="" width={1536} height={1024} style={{ objectPosition: '50% 35%' }} />
      </section>
      <div className="row" style={{ padding: '0 12px', alignItems: 'flex-start', position: 'relative', flexWrap: 'nowrap' }}>
        <span className="avatar avatar--lg" aria-hidden="true" style={{ marginTop: -36 }}>
          {d.initials}
        </span>
        <div style={{ paddingTop: 10 }}>
          <h1 style={{ fontSize: '1.6rem' }}>{d.name}</h1>
          <p className="muted small">
            ★ {d.rating.toFixed(2)} · {d.lifetimeDeliveries} trips · since {d.joined}
          </p>
        </div>
      </div>

      <form className="stack" style={{ marginTop: 20 }} onSubmit={save} noValidate>
        <section className="card stack" aria-labelledby="pi">
          <h2 id="pi" style={{ fontSize: '1.1rem' }}>
            Personal details
          </h2>
          <label className="field">
            <span>Full name</span>
            <input className="input" value={f.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby="pe-name" autoComplete="off" />
            {err('name')}
          </label>
          <label className="field">
            <span>Phone (fictional)</span>
            <input className="input" type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={!!errors.phone} aria-describedby="pe-phone" autoComplete="off" />
            {err('phone')}
          </label>
          <label className="field">
            <span>Email (fictional)</span>
            <input className="input" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby="pe-email" autoComplete="off" />
            {err('email')}
          </label>
        </section>
        <section className="card stack" aria-labelledby="vi">
          <h2 id="vi" style={{ fontSize: '1.1rem' }}>
            Vehicle & zone
          </h2>
          <label className="field">
            <span>Vehicle type</span>
            <select className="select" value={f.vehicle} onChange={(e) => set('vehicle', e.target.value)}>
              {VEHICLES.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Description</span>
            <input className="input" value={f.vehicleDetail} onChange={(e) => set('vehicleDetail', e.target.value)} />
          </label>
          {needsPlate && (
            <label className="field">
              <span>Plate (fictional)</span>
              <input className="input" value={f.plate === 'N/A' ? '' : f.plate} onChange={(e) => set('plate', e.target.value.toUpperCase())} aria-invalid={!!errors.plate} aria-describedby="pe-plate" />
              {err('plate')}
            </label>
          )}
          <label className="field">
            <span>Preferred zone</span>
            <select className="select" value={f.zone} onChange={(e) => set('zone', e.target.value)}>
              {['Downtown & Northwood', 'Downtown', 'El Cid & Southend', 'Flamingo Park', 'Warehouse District', 'Northwood'].map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
        </section>
        <button type="submit" className="btn btn--dark btn--xl">
          Save profile
        </button>
        {saved && (
          <p className="notice notice--ok" role="status">
            <Icon name="check" />
            <span>Profile saved. Admins see the update in People.</span>
          </p>
        )}
        {Object.values(errors).some(Boolean) && (
          <p className="error-text" role="alert">
            <Icon name="alert" size={16} /> Fix the highlighted fields to save.
          </p>
        )}
      </form>
    </>
  );
}
