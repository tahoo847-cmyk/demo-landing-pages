import type { ReactElement } from 'react';
import { lazy, Suspense, useEffect } from 'react';
import { href, isLandingHash, useHash, useRoute, type Route } from './lib/router';
import { Shell } from './components/Shell';
import { Empty, ToastProvider } from './components/ui';
import { Discover } from './screens/customer/Discover';
import { RestaurantScreen } from './screens/customer/Restaurant';
import { CartScreen } from './screens/customer/Cart';
import { TrackScreen } from './screens/customer/Track';
import { OrdersProfile } from './screens/customer/OrdersProfile';
import { VendorOverview } from './screens/vendor/Overview';
import { VendorOrders } from './screens/vendor/Orders';
import { VendorMenu } from './screens/vendor/Menu';
import { VendorSales } from './screens/vendor/Sales';
import { VendorSettings } from './screens/vendor/Settings';
import { DriverHome } from './screens/driver/Home';
import { DriverOffers } from './screens/driver/Offers';
import { DriverActive } from './screens/driver/Active';
import { DriverHistory } from './screens/driver/History';
import { DriverProfile } from './screens/driver/Profile';
import { AdminOverview } from './screens/admin/Overview';
import { AdminOrders } from './screens/admin/Orders';
import { AdminRestaurants } from './screens/admin/Restaurants';
import { AdminPeople } from './screens/admin/People';
import { AdminFinance } from './screens/admin/Finance';

type Screen = (p: { route: Route }) => ReactElement;

/** The 20 primary screens: five per role. */
export const SCREENS: Record<string, Screen> = {
  'customer/discover': Discover,
  'customer/restaurant': RestaurantScreen,
  'customer/cart': CartScreen,
  'customer/track': TrackScreen,
  'customer/orders': OrdersProfile,
  'vendor/overview': VendorOverview,
  'vendor/orders': VendorOrders,
  'vendor/menu': VendorMenu,
  'vendor/sales': VendorSales,
  'vendor/settings': VendorSettings,
  'driver/home': DriverHome,
  'driver/offers': DriverOffers,
  'driver/active': DriverActive,
  'driver/history': DriverHistory,
  'driver/profile': DriverProfile,
  'admin/overview': AdminOverview,
  'admin/orders': AdminOrders,
  'admin/restaurants': AdminRestaurants,
  'admin/people': AdminPeople,
  'admin/finance': AdminFinance,
};

const TITLES: Record<string, string> = {
  'customer/discover': 'Discover',
  'customer/restaurant': 'Restaurant & Menu',
  'customer/cart': 'Cart & Checkout',
  'customer/track': 'Order tracking',
  'customer/orders': 'Orders & Profile',
  'vendor/overview': 'Vendor overview',
  'vendor/orders': 'Vendor orders',
  'vendor/menu': 'Vendor menu',
  'vendor/sales': 'Sales & Payouts',
  'vendor/settings': 'Store settings',
  'driver/home': 'Partner home',
  'driver/offers': 'Delivery offers',
  'driver/active': 'Active delivery',
  'driver/history': 'History & Earnings',
  'driver/profile': 'Partner profile',
  'admin/overview': 'Admin overview',
  'admin/orders': 'Orders & Operations',
  'admin/restaurants': 'Restaurants',
  'admin/people': 'People',
  'admin/finance': 'Finance & Promotions',
};

// The marketing landing page (and its fonts + GSAP) loads only when it is shown.
const Landing = lazy(() => import('./landing/Landing'));

export function App() {
  const hash = useHash();
  if (isLandingHash(hash)) {
    return (
      <Suspense fallback={<div className="bl-boot" aria-hidden="true" />}>
        <Landing />
      </Suspense>
    );
  }
  return <Portal />;
}

function Portal() {
  const route = useRoute();
  const key = `${route.role}/${route.screen}`;
  const Screen = SCREENS[key];

  useEffect(() => {
    document.title = `${TITLES[key] ?? 'Not found'} · Buju Bites demo`;
  }, [key]);

  return (
    <ToastProvider>
      <Shell route={route}>
        {Screen ? (
          <Screen route={route} />
        ) : (
          <Empty icon="alert" title="That screen doesn’t exist" action={<a className="btn btn--primary" href={href(`/${route.role}`)}>Go to start</a>}>
            The link may be from an older version of the demo.
          </Empty>
        )}
      </Shell>
    </ToastProvider>
  );
}
