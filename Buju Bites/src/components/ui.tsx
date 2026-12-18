import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { HistoryEntry, OrderStatus } from '../types';
import { clock, ROLE_LABEL, STATUS_FLOW, STATUS_LABEL, stepIndex } from '../lib/domain';
import { Icon, type IconName } from './Icon';

/* ---------------- Wordmark ---------------- */
export function Logo({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span className={`logo logo--${tone}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <mask id="bite">
            <rect width="32" height="32" fill="#fff" />
            <circle cx="27.5" cy="6" r="5" fill="#000" />
            <circle cx="30.5" cy="13" r="3.6" fill="#000" />
          </mask>
        </defs>
        <circle cx="16" cy="16" r="14" fill="#F2780A" mask="url(#bite)" />
        <path d="M10 18.5c2.5 3 9.5 3 12 0" stroke="#211D1A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
      <span className="logo__text">
        buju<span className="logo__dot">·</span>bites
      </span>
    </span>
  );
}

/* ---------------- Status ---------------- */
const STATUS_ICON: Record<OrderStatus, IconName> = {
  placed: 'receipt',
  accepted: 'check',
  preparing: 'flame',
  ready: 'package',
  assigned: 'user',
  picked_up: 'bike',
  delivered: 'home',
  declined: 'x',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`badge badge--${status}`}>
      <Icon name={STATUS_ICON[status]} size={14} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Timeline({ status, history, compact = false }: { status: OrderStatus; history: HistoryEntry[]; compact?: boolean }) {
  const declined = status === 'declined';
  // Delivered is the end of the path, so every step reads as complete.
  const current = status === 'delivered' ? STATUS_FLOW.length : stepIndex(status);
  const steps: OrderStatus[] = declined ? ['placed', 'declined'] : STATUS_FLOW;
  return (
    <ol className={`timeline ${compact ? 'timeline--compact' : ''}`} aria-label="Order status timeline">
      {steps.map((s) => {
        const h = [...history].reverse().find((e) => e.status === s);
        const idx = stepIndex(s);
        const state = declined ? (s === 'declined' ? 'stop' : 'done') : idx < current ? 'done' : idx === current ? 'now' : 'todo';
        return (
          <li key={s} className={`timeline__step is-${state}`} aria-current={state === 'now' || state === 'stop' ? 'step' : undefined}>
            <span className="timeline__dot">
              {state === 'done' && <Icon name="check" size={13} />}
              {state === 'stop' && <Icon name="x" size={13} />}
            </span>
            <span className="timeline__label">{STATUS_LABEL[s]}</span>
            {!compact && (
              <span className="timeline__meta">
                {h ? `${clock(h.at)} · ${ROLE_LABEL[h.by]}` : state === 'todo' ? 'Pending' : ''}
                {h?.note && <em> — {h.note}</em>}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function ActivityLog({ history }: { history: HistoryEntry[] }) {
  return (
    <ul className="activity" aria-label="Activity history">
      {[...history].reverse().map((h, i) => (
        <li key={i}>
          <time>{clock(h.at)}</time>
          <span>
            <strong>{STATUS_LABEL[h.status]}</strong> by {ROLE_LABEL[h.by]}
            {h.note ? ` — ${h.note}` : ''}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Stars ---------------- */
export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="rating" aria-label={`Rated ${value.toFixed(1)} out of 5${count ? ` from ${count} reviews` : ''}`}>
      <Icon name="star" size={15} />
      <span aria-hidden="true">
        {value.toFixed(1)}
        {count !== undefined && <span className="muted"> ({count})</span>}
      </span>
    </span>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const name = useId();
  return (
    <fieldset className="stars-input">
      <legend className="sr-only">Star rating</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className={n <= value ? 'on' : ''}>
          <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
          <Icon name="star" size={30} />
          <span className="sr-only">{n} star{n > 1 ? 's' : ''}</span>
        </label>
      ))}
    </fieldset>
  );
}

/* ---------------- Switch ---------------- */
export function Switch({ checked, onChange, label, hideLabel = false, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hideLabel?: boolean; disabled?: boolean }) {
  return (
    <label className={`switch ${disabled ? 'is-disabled' : ''}`}>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      <span className={hideLabel ? 'sr-only' : 'switch__label'}>{label}</span>
    </label>
  );
}

/* ---------------- Segmented ---------------- */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Empty ---------------- */
export function Empty({ icon = 'info', title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

/* ---------------- Thumb ---------------- */
export function Thumb({ src, alt, size = 56, label }: { src?: string; alt?: string; size?: number; label?: string }) {
  if (!src) {
    return (
      <span className="thumb thumb--blank" style={{ width: size, height: size }} aria-hidden="true">
        {(label ?? '?').slice(0, 1)}
      </span>
    );
  }
  return <img className="thumb" src={src} alt={alt ?? ''} width={size} height={size} loading="lazy" decoding="async" />;
}

/* ---------------- Dialog / Drawer (native <dialog>) ---------------- */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  variant = 'modal',
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: 'modal' | 'drawer';
  labelledBy?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`dialog dialog--${variant}`}
      aria-labelledby={labelledBy ?? titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="dialog__inner">
          <header className="dialog__head">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
              <Icon name="x" />
            </button>
          </header>
          <div className="dialog__body">{children}</div>
          {footer && <footer className="dialog__foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

/* ---------------- Toasts ---------------- */
interface Toast {
  id: number;
  message: string;
  tone: 'ok' | 'error' | 'info';
}
const ToastCtx = createContext<(message: string, tone?: Toast['tone']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((message: string, tone: Toast['tone'] = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.tone}`}>
            <Icon name={t.tone === 'error' ? 'alert' : t.tone === 'info' ? 'info' : 'check'} size={18} />
            <span>{t.message}</span>
            <button type="button" className="icon-btn icon-btn--sm" aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
              <Icon name="x" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/** Run a store action and report its result as a toast. */
export function useAct() {
  const toast = useToast();
  return useCallback(
    <R extends { ok: boolean; message: string }>(r: R) => {
      toast(r.message, r.ok ? 'ok' : 'error');
      return r;
    },
    [toast],
  );
}

/* ---------------- Misc ---------------- */
export function Stat({ label, value, hint, icon }: { label: string; value: ReactNode; hint?: ReactNode; icon?: IconName }) {
  return (
    <div className="stat">
      <span className="stat__label">
        {icon && <Icon name={icon} size={16} />}
        {label}
      </span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
      {children && <div className="page-head__actions">{children}</div>}
    </header>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="demo-note">
      <Icon name="info" size={15} />
      <span>{children}</span>
    </p>
  );
}
