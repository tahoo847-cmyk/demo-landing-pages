export type Role = 'customer' | 'vendor' | 'driver' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'assigned'
  | 'picked_up'
  | 'delivered'
  | 'declined';

export interface Point {
  x: number;
  y: number;
}

export interface Hours {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  cover: string;
  coverAlt: string;
  rating: number;
  reviews: number;
  etaMin: number;
  etaMax: number;
  deliveryFee: number;
  minOrder: number;
  priceLevel: 1 | 2 | 3;
  distanceMi: number;
  isOpen: boolean;
  /** Paused by a super admin: hidden from customers. */
  paused?: boolean;
  offer?: string;
  address: string;
  neighborhood: string;
  phone: string;
  hours: Hours[];
  prepMinutes: number;
  mapPoint: Point;
  joined: string;
}

export interface Choice {
  id: string;
  name: string;
  price: number;
}

export interface OptionGroup {
  id: string;
  name: string;
  type: 'single' | 'multi';
  required: boolean;
  choices: Choice[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  imageAlt?: string;
  available: boolean;
  popular?: boolean;
  options?: OptionGroup[];
}

export interface LineOption {
  group: string;
  choice: string;
  price: number;
}

export interface CartLine {
  lineId: string;
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  options: LineOption[];
  note?: string;
  image?: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  instructions: string;
  mapPoint: Point;
}

export interface Cart {
  restaurantId: string | null;
  lines: CartLine[];
}

export interface HistoryEntry {
  status: OrderStatus;
  at: number;
  by: Role | 'system';
  note?: string;
}

export interface Totals {
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  promoDiscount: number;
  tax: number;
  tip: number;
  total: number;
}

export interface Order {
  id: string;
  restaurantId: string;
  customerId: string;
  customerName: string;
  lines: CartLine[];
  totals: Totals;
  promoCode?: string;
  address: Address;
  status: OrderStatus;
  createdAt: number;
  history: HistoryEntry[];
  driverId?: string;
  distanceMi: number;
  driverPay: number;
  rating?: { stars: number; comment: string; at: number };
  declineReason?: string;
  walkthrough?: boolean;
}

export interface Driver {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  vehicle: 'Bicycle' | 'E-bike' | 'Scooter' | 'Car';
  vehicleDetail: string;
  plate: string;
  zone: string;
  rating: number;
  lifetimeDeliveries: number;
  joined: string;
  online: boolean;
  accountStatus: 'active' | 'suspended' | 'pending';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  neighborhood: string;
  joined: string;
  orderCount: number;
  lifetimeSpend: number;
  accountStatus: 'active' | 'suspended';
}

export interface Application {
  id: string;
  name: string;
  cuisine: string;
  contact: string;
  neighborhood: string;
  submitted: string;
  note: string;
  status: 'pending' | 'approved' | 'declined';
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string;
  kind: 'free_delivery' | 'percent';
  value: number;
  minSubtotal: number;
  active: boolean;
  redemptions: number;
}

export interface DayStat {
  /** days before today (0 = today, history only uses 1..30) */
  daysAgo: number;
  gross: number;
  orders: number;
}

export interface Payout {
  id: string;
  period: string;
  amount: number;
  status: 'Paid' | 'Scheduled';
  date: string;
}

export interface StoreSettings {
  name: string;
  tagline: string;
  phone: string;
  address: string;
  prepMinutes: number;
  acceptingOrders: boolean;
  hours: Hours[];
}

export interface DemoState {
  version: number;
  restaurants: Restaurant[];
  menu: MenuItem[];
  orders: Order[];
  drivers: Driver[];
  customers: Customer[];
  applications: Application[];
  promotions: Promotion[];
  addresses: Address[];
  cart: Cart;
  checkout: { addressId: string | null; tipPct: number; note: string };
  nextOrderNumber: number;
  vendorHistory: DayStat[];
  platformHistory: DayStat[];
  payouts: Payout[];
  driverHistory: { id: string; restaurant: string; neighborhood: string; daysAgo: number; distanceMi: number; pay: number; tip: number }[];
  shiftStartedAt: number | null;
  lastRestaurantId: string;
  seededAt: number;
}
