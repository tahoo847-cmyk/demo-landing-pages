import { useMemo, useState } from 'react';
import { actions, useStore } from '../../store/store';
import { money } from '../../lib/domain';
import { DEMO_VENDOR_ID } from '../../data/seed';
import { Icon } from '../../components/Icon';
import { Dialog, PageHead, Switch, Thumb, useAct } from '../../components/ui';
import type { MenuItem } from '../../types';

export function VendorMenu() {
  const s = useStore();
  const act = useAct();
  const items = useMemo(() => s.menu.filter((m) => m.restaurantId === DEMO_VENDOR_ID), [s.menu]);
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const [adding, setAdding] = useState(false);
  const soldOut = items.filter((i) => !i.available).length;

  return (
    <>
      <PageHead eyebrow="Restaurant · Menu" title="Menu">
        <span className="muted small">
          {items.length} items · {soldOut} sold out
        </span>
        <button type="button" className="btn btn--dark" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Add item
        </button>
      </PageHead>
      <p className="muted" style={{ marginTop: -12, marginBottom: 18 }}>
        Edit names, prices and categories in place, then save the row. Availability changes apply instantly on the customer menu.
      </p>
      <div className="table-wrap">
        <table className="table menu-edit">
          <caption className="sr-only">Menu items for Ember &amp; Lime Kitchen</caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Category</th>
              <th scope="col">Price</th>
              <th scope="col">Available</th>
              <th scope="col">
                <span className="sr-only">Save</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <MenuRow key={i.id} item={i} categories={categories} onToggle={(v) => act(actions.updateMenuItem(i.id, { available: v }))} />
            ))}
          </tbody>
        </table>
      </div>
      <AddItem open={adding} onClose={() => setAdding(false)} categories={categories} />
    </>
  );
}

function MenuRow({ item, categories, onToggle }: { item: MenuItem; categories: string[]; onToggle: (v: boolean) => void }) {
  const act = useAct();
  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState(item.price.toFixed(2));
  const [category, setCategory] = useState(item.category);
  const [err, setErr] = useState('');
  const priceNum = Number(price);
  const dirty = name !== item.name || priceNum !== item.price || category !== item.category;

  const save = () => {
    if (!name.trim()) return setErr('Name is required');
    if (!Number.isFinite(priceNum) || priceNum <= 0) return setErr('Enter a price above $0');
    if (priceNum > 200) return setErr('Price looks too high for the demo');
    setErr('');
    const res = act(actions.updateMenuItem(item.id, { name: name.trim(), price: Math.round(priceNum * 100) / 100, category }));
    if (res.ok) setPrice((Math.round(priceNum * 100) / 100).toFixed(2));
  };

  return (
    <tr>
      <td>
        <div className="cell-flex">
          <Thumb src={item.image} alt="" size={44} label={item.name} />
          <div style={{ display: 'grid', gap: 4, minWidth: 180 }}>
            <label className="sr-only" htmlFor={`n-${item.id}`}>
              Name of {item.name}
            </label>
            <input id={`n-${item.id}`} className="input" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!err && !name.trim()} />
            {err && (
              <span className="error-text" role="alert" style={{ fontSize: '0.78rem' }}>
                {err}
              </span>
            )}
          </div>
        </div>
      </td>
      <td>
        <label className="sr-only" htmlFor={`c-${item.id}`}>
          Category of {item.name}
        </label>
        <select id={`c-${item.id}`} className="select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ minWidth: 140 }}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </td>
      <td>
        <div className="price-input">
          <span aria-hidden="true">$</span>
          <label className="sr-only" htmlFor={`p-${item.id}`}>
            Price of {item.name} in dollars
          </label>
          <input
            id={`p-${item.id}`}
            className="input tnum"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))}
            aria-invalid={!!err && (!Number.isFinite(priceNum) || priceNum <= 0)}
          />
        </div>
      </td>
      <td>
        <Switch checked={item.available} onChange={onToggle} label={item.available ? 'Available' : 'Sold out'} />
      </td>
      <td>
        {dirty ? (
          <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
            <button type="button" className="btn btn--dark btn--sm" onClick={save}>
              Save
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setName(item.name);
                setPrice(item.price.toFixed(2));
                setCategory(item.category);
                setErr('');
              }}
            >
              Undo
            </button>
          </div>
        ) : (
          <span className="muted small tnum">{money(item.price)}</span>
        )}
      </td>
    </tr>
  );
}

function AddItem({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: string[] }) {
  const act = useAct();
  const [f, setF] = useState({ name: '', price: '', category: categories[0] ?? 'Plates', description: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const close = () => {
    setF({ name: '', price: '', category: categories[0] ?? 'Plates', description: '' });
    setErrors({});
    onClose();
  };
  const submit = () => {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = 'Give the item a name.';
    if (!(Number(f.price) > 0)) e.price = 'Enter a price above $0.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const res = act(actions.addMenuItem(DEMO_VENDOR_ID, { name: f.name.trim(), price: Math.round(Number(f.price) * 100) / 100, category: f.category, description: f.description.trim() || 'New on the menu.' }));
    if (res.ok) close();
  };
  return (
    <Dialog
      open={open}
      onClose={close}
      title="Add a menu item"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn btn--dark" onClick={submit}>
            Add to menu
          </button>
        </>
      }
    >
      <div className="stack">
        <label className="field">
          <span>Name</span>
          <input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!errors.name} aria-describedby="ai-n" />
          {errors.name && <span id="ai-n" className="error-text">{errors.name}</span>}
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Price (USD)</span>
            <input className="input" inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/[^0-9.]/g, '') })} aria-invalid={!!errors.price} aria-describedby="ai-p" />
            {errors.price && <span id="ai-p" className="error-text">{errors.price}</span>}
          </label>
          <label className="field">
            <span>Category</span>
            <select className="select" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="field">
          <span>Description</span>
          <textarea className="textarea" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </label>
      </div>
    </Dialog>
  );
}
