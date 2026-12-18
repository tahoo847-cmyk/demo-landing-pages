import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Role } from '../types';
import { actions, activeDeliveryFor, openOffers, useStore } from '../store/store';
import { forgetScreens, href, lastScreen, navigate, rememberScreen, type Route } from '../lib/router';
import { cartCount } from '../lib/domain';
import { DEMO_DRIVER_ID, DEMO_VENDOR_ID } from '../data/seed';
import { Icon, type IconName } from './Icon';
import { Dialog, Logo, useToast } from './ui';

interface NavItem {
  screen: string;
  path: string;
  label: string;
  icon: IconName;
  badge?: number;
}

const ROLE_META: Record<Role, { label: string; short: string; icon: IconName; context: string }> = {
  customer: { label: 'Customer', short: 'Customer', icon: 'user', context: 'Ordering in West Palm Beach' },
  vendor: { label: 'Restaurant', short: 'Vendor', icon: 'store', context: 'Ember & Lime Kitchen' },
  driver: { label: 'Delivery partner', short: 'Driver', icon: 'bike', context: 'Kai Moreau · E-bike' },
  admin: { label: 'Super admin', short: 'Admin', icon: 'shield', context: 'Buju Bites operations' },
};

function useNav(role: Role): NavItem[] {
  const s = useStore();
  switch (role) {
    case 'customer':
      return [
        { screen: 'discover', path: '/customer/discover', label: 'Discover', icon: 'compass' },
        { screen: 'restaurant', path: `/customer/restaurant/${s.lastRestaurantId}`, label: 'Menu', icon: 'utensils' },
        { screen: 'cart', path: '/customer/cart', label: 'Cart', icon: 'cart', badge: cartCount(s.cart) },
        { screen: 'track', path: '/customer/track', label: 'Tracking', icon: 'route' },
        { screen: 'orders', path: '/customer/orders', label: 'Orders & Profile', icon: 'receipt' },
      ];
    case 'vendor':
      return [
        { screen: 'overview', path: '/vendor/overview', label: 'Overview', icon: 'chart' },
        {
          screen: 'orders',
          path: '/vendor/orders',
          label: 'Orders',
          icon: 'receipt',
          badge: s.orders.filter((o) => o.restaurantId === DEMO_VENDOR_ID && o.status === 'placed').length,
        },
        { screen: 'menu', path: '/vendor/menu', label: 'Menu', icon: 'utensils' },
        { screen: 'sales', path: '/vendor/sales', label: 'Sales & Payouts', icon: 'dollar' },
        { screen: 'settings', path: '/vendor/settings', label: 'Store settings', icon: 'settings' },
      ];
    case 'driver': {
      const online = s.drivers.find((d) => d.id === DEMO_DRIVER_ID)?.online;
      return [
        { screen: 'home', path: '/driver/home', label: 'Home', icon: 'home' },
        { screen: 'offers', path: '/driver/offers', label: 'Offers', icon: 'package', badge: online ? openOffers(s).length : 0 },
        { screen: 'active', path: '/driver/active', label: 'Active', icon: 'navigation', badge: activeDeliveryFor(s, DEMO_DRIVER_ID) ? 1 : 0 },
        { screen: 'history', path: '/driver/history', label: 'Earnings', icon: 'list' },
        { screen: 'profile', path: '/driver/profile', label: 'Profile', icon: 'user' },
      ];
    }
    case 'admin':
      return [
        { screen: 'overview', path: '/admin/overview', label: 'Overview', icon: 'chart' },
        { screen: 'orders', path: '/admin/orders', label: 'Orders & Ops', icon: 'receipt' },
        { screen: 'restaurants', path: '/admin/restaurants', label: 'Restaurants', icon: 'store', badge: s.applications.filter((a) => a.status === 'pending').length },
        { screen: 'people', path: '/admin/people', label: 'People', icon: 'users' },
        { screen: 'finance', path: '/admin/finance', label: 'Finance & Promos', icon: 'tag' },
      ];
  }
}

function NavLinks({ items, current, variant }: { items: NavItem[]; current: string; variant: 'top' | 'side' | 'tabs' | 'bottom' }) {
  return (
    <ul className={`nav nav--${variant}`}>
      {items.map((it) => (
        <li key={it.screen}>
          <a href={href(it.path)} aria-current={current === it.screen ? 'page' : undefined} className="nav__link">
            <span className="nav__icon">
              <Icon name={it.icon} size={variant === 'bottom' ? 22 : 18} />
              {!!it.badge && (
                <span className="nav__badge" aria-hidden="true">
                  {it.badge}
                </span>
              )}
            </span>
            <span className="nav__text">
              {it.label}
              {!!it.badge && <span className="sr-only"> ({it.badge})</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function DemoBar({ role }: { role: Role }) {
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  return (
    <div className="demo-bar">
      <div className="demo-bar__inner">
        <span className="demo-bar__tag">
          <Icon name="sparkle" size={14} /> <span className="hide-sm">Client demo · </span>fictional data
        </span>
        <nav aria-label="Demo role" className="roles">
          {(Object.keys(ROLE_META) as Role[]).map((r) => (
            <a key={r} href={href(lastScreen(r))} className="roles__link" aria-current={r === role ? 'true' : undefined}>
              <Icon name={ROLE_META[r].icon} size={15} />
              <span className="roles__long">{ROLE_META[r].label}</span>
              <span className="roles__short">{ROLE_META[r].short}</span>
            </a>
          ))}
        </nav>
        <button type="button" className="demo-bar__reset" onClick={() => setConfirm(true)} aria-label="Reset demo">
          <Icon name="refresh" size={15} />
          <span className="hide-sm">Reset demo</span>
        </button>
      </div>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset the demo?"
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn--dark"
              onClick={() => {
                actions.reset();
                forgetScreens();
                setConfirm(false);
                navigate('/customer/discover');
                toast('Demo reset. Starting data restored and the walkthrough order cleared.');
              }}
            >
              Reset demo data
            </button>
          </>
        }
      >
        <p>This restores the starting restaurants, menus, orders and accounts, empties the cart and removes any orders placed during the walkthrough. It only affects this browser.</p>
      </Dialog>
    </div>
  );
}

export function Shell({ route, children }: { route: Route; children: ReactNode }) {
  const nav = useNav(route.role);
  const s = useStore();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    document.body.dataset.role = route.role;
  }, [route.role]);

  useEffect(() => {
    rememberScreen(route);
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  }, [route.path]); // eslint-disable-line react-hooks/exhaustive-deps

  const meta = ROLE_META[route.role];
  const role = route.role;
  const driver = s.drivers.find((d) => d.id === DEMO_DRIVER_ID)!;
  const vendor = s.restaurants.find((r) => r.id === DEMO_VENDOR_ID)!;
  const count = cartCount(s.cart);

  return (
    <div className={`app app--${role}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <DemoBar role={role} />
      <header className="topbar">
        <div className="topbar__inner">
          <a href={role === 'customer' ? href('/home') : href(`/${role}/${nav[0].screen}`)} className="topbar__brand" aria-label={`Buju Bites ${meta.label} home`}>
            <Logo />
            {role !== 'customer' && <span className="topbar__role">{meta.label}</span>}
          </a>
          {role === 'customer' && (
            <nav aria-label="Customer" className="topbar__nav">
              <NavLinks items={nav} current={route.screen} variant="top" />
            </nav>
          )}
          <div className="topbar__end">
            {role === 'customer' && (
              <a href={href('/customer/cart')} className="cart-pill" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
                <Icon name="cart" size={18} />
                <span aria-hidden="true">{count}</span>
              </a>
            )}
            {role === 'vendor' && (
              <span className={`pill ${vendor.isOpen ? 'pill--ok' : 'pill--off'}`}>
                <span className="dot" aria-hidden="true" /> {vendor.isOpen ? 'Open' : 'Closed'}
              </span>
            )}
            {role === 'driver' && (
              <span className={`pill ${driver.online ? 'pill--ok' : 'pill--off'}`}>
                <span className="dot" aria-hidden="true" /> {driver.online ? 'Online' : 'Offline'}
              </span>
            )}
            {role === 'admin' && <span className="topbar__context">{meta.context}</span>}
          </div>
        </div>
      </header>

      <div className="frame">
        {(role === 'vendor' || role === 'admin') && (
          <nav aria-label={meta.label} className="sidebar">
            <p className="sidebar__context">
              <Icon name={meta.icon} size={16} /> {meta.context}
            </p>
            <NavLinks items={nav} current={route.screen} variant="side" />
          </nav>
        )}
        <main id="main" ref={mainRef} tabIndex={-1} className="main">
          {children}
        </main>
      </div>

      {(role === 'customer' || role === 'driver') && (
        <nav aria-label={`${meta.label} tabs`} className={`bottom-nav ${role === 'customer' ? 'bottom-nav--mobile-only' : ''}`}>
          <NavLinks items={nav} current={route.screen} variant="bottom" />
        </nav>
      )}
    </div>
  );
}
