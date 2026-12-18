/*
 * Bundled demo data. Every business, person, address, rating and figure here is fictional
 * and illustrative. createSeed() is deterministic apart from timestamps, which are anchored
 * to "now" so that today's sample activity always looks current after a reset.
 */
import type {
  Address,
  Application,
  CartLine,
  Customer,
  DayStat,
  DemoState,
  Driver,
  Hours,
  MenuItem,
  Order,
  OrderStatus,
  Promotion,
  Restaurant,
} from '../types';
import { computeTotals, driverPayFor, round2, STATUS_FLOW } from '../lib/domain';

export const SEED_VERSION = 3;
export const DEMO_CUSTOMER_ID = 'cus-jordan';
export const DEMO_CUSTOMER_NAME = 'Jordan Ellis';
export const DEMO_DRIVER_ID = 'drv-kai';
export const DEMO_VENDOR_ID = 'ember-lime';
export const WALKTHROUGH_RESTAURANT = 'ember-lime';

const img = (file: string) => `./assets/${file}`;

const weekHours = (open: string, close: string, closedDays: string[] = []): Hours[] =>
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
    day,
    open,
    close,
    closed: closedDays.includes(day),
  }));

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'ember-lime',
    name: 'Ember & Lime Kitchen',
    cuisines: ['Caribbean'],
    tagline: 'Pimento-smoked jerk, island sides',
    description:
      'A family-run Caribbean grill smoking jerk chicken over pimento wood, with plantains, rice and peas, and guava desserts made in-house.',
    image: img('jerk-chicken-plate.jpg'),
    imageAlt: 'Jerk chicken plate with rice and peas, fried plantains, slaw and a lime wedge',
    cover: img('hero-jerk-chicken.jpg'),
    coverAlt: 'Flame-grilled jerk chicken with Scotch bonnet peppers and lime',
    rating: 4.8,
    reviews: 612,
    etaMin: 25,
    etaMax: 35,
    deliveryFee: 2.99,
    minOrder: 12,
    priceLevel: 2,
    distanceMi: 1.4,
    isOpen: true,
    offer: 'Free delivery over $25',
    address: '214 Saltmarsh Row (demo)',
    neighborhood: 'Northwood',
    phone: '(561) 555-0142',
    hours: weekHours('11:00', '22:00', ['Mon']),
    prepMinutes: 18,
    mapPoint: { x: 132, y: 72 },
    joined: 'Mar 2026',
  },
  {
    id: 'stack-house',
    name: 'Stack House Smash',
    cuisines: ['Burgers'],
    tagline: 'Crisp-edged double smash burgers',
    description: 'Griddle-smashed burgers on toasted potato buns, house sauce and pickles.',
    image: img('double-smash-burger.jpg'),
    imageAlt: 'Double smash burger with melted cheese and pickles on a potato bun',
    cover: img('double-smash-burger.jpg'),
    coverAlt: 'Double smash burger with melted cheese and pickles on a potato bun',
    rating: 4.7,
    reviews: 488,
    etaMin: 20,
    etaMax: 30,
    deliveryFee: 1.99,
    minOrder: 10,
    priceLevel: 2,
    distanceMi: 0.9,
    isOpen: true,
    offer: '2 burgers, 1 free side',
    address: '77 Ironwood Alley (demo)',
    neighborhood: 'Downtown',
    phone: '(561) 555-0118',
    hours: weekHours('11:00', '23:00'),
    prepMinutes: 12,
    mapPoint: { x: 238, y: 132 },
    joined: 'Apr 2026',
  },
  {
    id: 'hot-honey',
    name: 'Hot Honey Pie Co.',
    cuisines: ['Pizza'],
    tagline: 'Blistered crusts, curled pepperoni',
    description: 'Naturally leavened pies with hot honey, cup-and-char pepperoni and a long cold ferment.',
    image: img('pepperoni-pizza.jpg'),
    imageAlt: 'Hot honey pepperoni pizza with a blistered crust on a dark steel tray',
    cover: img('pepperoni-pizza.jpg'),
    coverAlt: 'Hot honey pepperoni pizza with a blistered crust on a dark steel tray',
    rating: 4.6,
    reviews: 351,
    etaMin: 30,
    etaMax: 45,
    deliveryFee: 3.49,
    minOrder: 15,
    priceLevel: 2,
    distanceMi: 2.2,
    isOpen: true,
    address: '9 Kiln Yard (demo)',
    neighborhood: 'Warehouse District',
    phone: '(561) 555-0176',
    hours: weekHours('16:00', '23:00'),
    prepMinutes: 20,
    mapPoint: { x: 84, y: 188 },
    joined: 'May 2026',
  },
  {
    id: 'gulfline',
    name: 'Gulfline Taqueria',
    cuisines: ['Tacos', 'Seafood'],
    tagline: 'Blackened Gulf shrimp on charred corn',
    description: 'Coastal tacos on hand-pressed tortillas, bright salsas and cold aguas frescas.',
    image: img('blackened-shrimp-tacos.jpg'),
    imageAlt: 'Three blackened shrimp tacos with pink cabbage slaw, cilantro and lime',
    cover: img('blackened-shrimp-tacos.jpg'),
    coverAlt: 'Three blackened shrimp tacos with pink cabbage slaw, cilantro and lime',
    rating: 4.9,
    reviews: 274,
    etaMin: 20,
    etaMax: 30,
    deliveryFee: 2.49,
    minOrder: 10,
    priceLevel: 2,
    distanceMi: 1.1,
    isOpen: true,
    offer: '15% off first order',
    address: '402 Tidewater Steps (demo)',
    neighborhood: 'El Cid',
    phone: '(561) 555-0193',
    hours: weekHours('11:30', '21:30'),
    prepMinutes: 14,
    mapPoint: { x: 300, y: 196 },
    joined: 'Feb 2026',
  },
  {
    id: 'sunroom',
    name: 'Sunroom Citrus Café',
    cuisines: ['Healthy', 'Bowls'],
    tagline: 'Grain bowls with a citrus twist',
    description: 'Seasonal bowls, greens and grains with Florida citrus and slow-roasted vegetables.',
    image: img('citrus-harvest-bowl.jpg'),
    imageAlt: 'Citrus harvest bowl with avocado, grilled corn, quinoa, orange segments and greens',
    cover: img('citrus-harvest-bowl.jpg'),
    coverAlt: 'Citrus harvest bowl with avocado, grilled corn, quinoa, orange segments and greens',
    rating: 4.7,
    reviews: 199,
    etaMin: 15,
    etaMax: 25,
    deliveryFee: 1.49,
    minOrder: 10,
    priceLevel: 2,
    distanceMi: 0.7,
    isOpen: true,
    address: '31 Lattice Court (demo)',
    neighborhood: 'Flamingo Park',
    phone: '(561) 555-0127',
    hours: weekHours('08:00', '16:00'),
    prepMinutes: 10,
    mapPoint: { x: 196, y: 210 },
    joined: 'Jan 2026',
  },
  {
    id: 'guava-crumb',
    name: 'Guava & Crumb',
    cuisines: ['Desserts'],
    tagline: 'Guava cheesecake and island bakes',
    description: 'A tiny bakeshop known for guava cheesecake, coconut drops and rum cake by the slice.',
    image: img('guava-cheesecake.jpg'),
    imageAlt: 'Slice of guava cheesecake with glossy coral topping and crumb crust',
    cover: img('guava-cheesecake.jpg'),
    coverAlt: 'Slice of guava cheesecake with glossy coral topping and crumb crust',
    rating: 4.9,
    reviews: 143,
    etaMin: 20,
    etaMax: 30,
    deliveryFee: 2.29,
    minOrder: 8,
    priceLevel: 1,
    distanceMi: 1.8,
    isOpen: true,
    address: '160 Crescent Mill Rd (demo)',
    neighborhood: 'Grandview Heights',
    phone: '(561) 555-0151',
    hours: weekHours('10:00', '20:00', ['Tue']),
    prepMinutes: 8,
    mapPoint: { x: 46, y: 104 },
    joined: 'Jun 2026',
  },
  {
    id: 'sol-press',
    name: 'Sol Press Juicery',
    cuisines: ['Drinks'],
    tagline: 'Cold-pressed juice and aguas frescas',
    description: 'Fresh-pressed juices, mango-lime aguas frescas and smoothies.',
    image: img('mango-lime-agua-fresca.jpg'),
    imageAlt: 'Mango-lime agua fresca in a ribbed glass with ice and a lime wheel',
    cover: img('mango-lime-agua-fresca.jpg'),
    coverAlt: 'Mango-lime agua fresca in a ribbed glass with ice and a lime wheel',
    rating: 4.5,
    reviews: 88,
    etaMin: 15,
    etaMax: 25,
    deliveryFee: 1.99,
    minOrder: 8,
    priceLevel: 1,
    distanceMi: 1.6,
    isOpen: false,
    address: '58 Breakwater Pl (demo)',
    neighborhood: 'Southend',
    phone: '(561) 555-0164',
    hours: weekHours('07:00', '15:00'),
    prepMinutes: 6,
    mapPoint: { x: 330, y: 64 },
    joined: 'Jul 2026',
  },
];

const spice = {
  id: 'spice',
  name: 'Spice level',
  type: 'single' as const,
  required: true,
  choices: [
    { id: 'mild', name: 'Mild', price: 0 },
    { id: 'medium', name: 'Medium', price: 0 },
    { id: 'hot', name: 'Island hot', price: 0 },
  ],
};

export const MENU: MenuItem[] = [
  // Ember & Lime Kitchen
  {
    id: 'el-jerk-plate',
    restaurantId: 'ember-lime',
    name: 'Jerk Chicken Plate',
    description: 'Pimento-smoked jerk chicken, rice and peas, cabbage slaw and lime.',
    price: 16.95,
    category: 'Plates',
    image: img('jerk-chicken-plate.jpg'),
    imageAlt: 'Jerk chicken plate with rice and peas, fried plantains, slaw and a lime wedge',
    available: true,
    popular: true,
    options: [
      spice,
      {
        id: 'size',
        name: 'Portion',
        type: 'single',
        required: true,
        choices: [
          { id: 'reg', name: 'Regular', price: 0 },
          { id: 'large', name: 'Large', price: 4 },
        ],
      },
      {
        id: 'addons',
        name: 'Add-ons',
        type: 'multi',
        required: false,
        choices: [
          { id: 'plantains', name: 'Fried Plantains', price: 3.5 },
          { id: 'sauce', name: 'Extra jerk sauce', price: 0.75 },
          { id: 'coco', name: 'Coco bread', price: 2 },
        ],
      },
    ],
  },
  {
    id: 'el-curry-roti',
    restaurantId: 'ember-lime',
    name: 'Curry Chickpea Roti',
    description: 'Soft dhalpuri roti wrapped around curried chickpeas and potato. Vegan.',
    price: 13.5,
    category: 'Plates',
    available: true,
    options: [spice],
  },
  {
    id: 'el-oxtail',
    restaurantId: 'ember-lime',
    name: 'Brown Stew Oxtail',
    description: 'Slow-braised oxtail with butter beans, rice and peas.',
    price: 22.0,
    category: 'Plates',
    available: false,
  },
  {
    id: 'el-plantains',
    restaurantId: 'ember-lime',
    name: 'Fried Plantains',
    description: 'Sweet ripe plantains, fried until caramelized at the edges.',
    price: 5.5,
    category: 'Sides',
    image: img('plantain-side.jpg'),
    imageAlt: 'Golden fried sweet plantain slices on a cream plate',
    available: true,
    popular: true,
  },
  {
    id: 'el-festival',
    restaurantId: 'ember-lime',
    name: 'Festival Dumplings',
    description: 'Three sweet cornmeal dumplings, crisp outside, soft inside.',
    price: 4.75,
    category: 'Sides',
    available: true,
  },
  {
    id: 'el-rice-peas',
    restaurantId: 'ember-lime',
    name: 'Rice & Peas',
    description: 'Coconut rice with kidney beans, thyme and scallion.',
    price: 4.25,
    category: 'Sides',
    available: true,
  },
  {
    id: 'el-guava-cheesecake',
    restaurantId: 'ember-lime',
    name: 'Guava Cheesecake',
    description: 'Creamy cheesecake, glossy guava topping, graham crumb crust.',
    price: 7.5,
    category: 'Desserts & Drinks',
    image: img('guava-cheesecake.jpg'),
    imageAlt: 'Slice of guava cheesecake with glossy coral topping and crumb crust',
    available: true,
  },
  {
    id: 'el-agua-fresca',
    restaurantId: 'ember-lime',
    name: 'Mango-Lime Agua Fresca',
    description: 'Fresh mango, lime and a pinch of salt over ice. 16 oz.',
    price: 4.95,
    category: 'Desserts & Drinks',
    image: img('mango-lime-agua-fresca.jpg'),
    imageAlt: 'Mango-lime agua fresca in a ribbed glass with ice and a lime wheel',
    available: true,
  },
  // Stack House Smash
  {
    id: 'sh-double',
    restaurantId: 'stack-house',
    name: 'Double Smash Burger',
    description: 'Two crisp-edged patties, American cheese, pickles, house sauce.',
    price: 13.95,
    category: 'Burgers',
    image: img('double-smash-burger.jpg'),
    imageAlt: 'Double smash burger with melted cheese and pickles on a potato bun',
    available: true,
    popular: true,
    options: [
      {
        id: 'extras',
        name: 'Extras',
        type: 'multi',
        required: false,
        choices: [
          { id: 'bacon', name: 'Bacon', price: 2.5 },
          { id: 'egg', name: 'Fried egg', price: 1.75 },
        ],
      },
    ],
  },
  { id: 'sh-single', restaurantId: 'stack-house', name: 'Single Smash', description: 'One patty, cheese, pickles, sauce.', price: 9.5, category: 'Burgers', available: true },
  { id: 'sh-fries', restaurantId: 'stack-house', name: 'Shoestring Fries', description: 'Crisp fries with seasoned salt.', price: 4.5, category: 'Sides', available: true },
  { id: 'sh-shake', restaurantId: 'stack-house', name: 'Vanilla Malt Shake', description: 'Thick vanilla malt.', price: 6.25, category: 'Drinks', available: true },
  // Hot Honey Pie Co.
  {
    id: 'hh-pepperoni',
    restaurantId: 'hot-honey',
    name: 'Hot Honey Pepperoni',
    description: 'Cup-and-char pepperoni, mozzarella, chili honey drizzle. 14".',
    price: 21.0,
    category: 'Pies',
    image: img('pepperoni-pizza.jpg'),
    imageAlt: 'Hot honey pepperoni pizza with a blistered crust on a dark steel tray',
    available: true,
    popular: true,
  },
  { id: 'hh-margherita', restaurantId: 'hot-honey', name: 'Margherita', description: 'Tomato, fior di latte, basil. 14".', price: 17.0, category: 'Pies', available: true },
  { id: 'hh-knots', restaurantId: 'hot-honey', name: 'Garlic Knots', description: 'Six knots with parmesan.', price: 6.5, category: 'Sides', available: true },
  // Gulfline Taqueria
  {
    id: 'gl-shrimp',
    restaurantId: 'gulfline',
    name: 'Blackened Shrimp Tacos',
    description: 'Three tacos, Gulf shrimp, pink slaw, cilantro, lime crema.',
    price: 15.5,
    category: 'Tacos',
    image: img('blackened-shrimp-tacos.jpg'),
    imageAlt: 'Three blackened shrimp tacos with pink cabbage slaw, cilantro and lime',
    available: true,
    popular: true,
  },
  { id: 'gl-fish', restaurantId: 'gulfline', name: 'Baja Fish Tacos', description: 'Beer-battered snapper, cabbage, chipotle mayo.', price: 14.5, category: 'Tacos', available: true },
  {
    id: 'gl-agua',
    restaurantId: 'gulfline',
    name: 'Mango-Lime Agua Fresca',
    description: 'Fresh mango, lime and ice. 16 oz.',
    price: 4.5,
    category: 'Drinks',
    image: img('mango-lime-agua-fresca.jpg'),
    imageAlt: 'Mango-lime agua fresca in a ribbed glass with ice and a lime wheel',
    available: true,
  },
  // Sunroom
  {
    id: 'sr-citrus-bowl',
    restaurantId: 'sunroom',
    name: 'Citrus Harvest Bowl',
    description: 'Quinoa, avocado, grilled corn, orange segments, greens, citrus vinaigrette.',
    price: 14.25,
    category: 'Bowls',
    image: img('citrus-harvest-bowl.jpg'),
    imageAlt: 'Citrus harvest bowl with avocado, grilled corn, quinoa, orange segments and greens',
    available: true,
    popular: true,
  },
  { id: 'sr-green', restaurantId: 'sunroom', name: 'Green Goddess Salad', description: 'Little gem, herbs, cucumber, seeds.', price: 12.0, category: 'Salads', available: true },
  // Guava & Crumb
  {
    id: 'gc-cheesecake',
    restaurantId: 'guava-crumb',
    name: 'Guava Cheesecake',
    description: 'Guava topping, crumb crust. Whole slice.',
    price: 7.25,
    category: 'Cakes',
    image: img('guava-cheesecake.jpg'),
    imageAlt: 'Slice of guava cheesecake with glossy coral topping and crumb crust',
    available: true,
    popular: true,
  },
  { id: 'gc-rumcake', restaurantId: 'guava-crumb', name: 'Rum Cake Slice', description: 'Butter cake soaked in spiced syrup (alcohol-free).', price: 6.5, category: 'Cakes', available: true },
  // Sol Press
  {
    id: 'sp-agua',
    restaurantId: 'sol-press',
    name: 'Mango-Lime Agua Fresca',
    description: '24 oz, fresh mango and lime.',
    price: 6.0,
    category: 'Aguas frescas',
    image: img('mango-lime-agua-fresca.jpg'),
    imageAlt: 'Mango-lime agua fresca in a ribbed glass with ice and a lime wheel',
    available: true,
    popular: true,
  },
];

export const ADDRESSES: Address[] = [
  {
    id: 'addr-home',
    label: 'Home',
    line1: '1207 Coral Lantern Way',
    city: 'West Palm Beach, FL 33401',
    instructions: 'Blue door on the left. Gate code 4021 (demo).',
    mapPoint: { x: 318, y: 152 },
  },
  {
    id: 'addr-work',
    label: 'Work',
    line1: '500 Mangrove Exchange Blvd',
    line2: 'Suite 310',
    city: 'West Palm Beach, FL 33401',
    instructions: 'Leave with the front desk on floor 3.',
    mapPoint: { x: 262, y: 44 },
  },
  {
    id: 'addr-studio',
    label: 'Studio',
    line1: '88 Seagrape Court',
    line2: 'Apt 4B',
    city: 'West Palm Beach, FL 33405',
    instructions: 'Ring twice, then call.',
    mapPoint: { x: 150, y: 232 },
  },
];

const OTHER_ADDR = (id: string, line1: string, x: number, y: number, instructions = 'Hand to customer.'): Address => ({
  id,
  label: 'Home',
  line1,
  city: 'West Palm Beach, FL 33401',
  instructions,
  mapPoint: { x, y },
});

export const DRIVERS: Driver[] = [
  {
    id: DEMO_DRIVER_ID,
    name: 'Kai Moreau',
    initials: 'KM',
    phone: '(561) 555-0101',
    email: 'kai.moreau@example.com',
    vehicle: 'E-bike',
    vehicleDetail: 'Charcoal cargo e-bike',
    plate: 'N/A',
    zone: 'Downtown & Northwood',
    rating: 4.92,
    lifetimeDeliveries: 418,
    joined: 'Feb 2026',
    online: false,
    accountStatus: 'active',
  },
  { id: 'drv-renee', name: 'Renée Batiste', initials: 'RB', phone: '(561) 555-0102', email: 'renee.b@example.com', vehicle: 'Car', vehicleDetail: 'Grey compact hatchback', plate: 'DEMO 214', zone: 'El Cid & Southend', rating: 4.88, lifetimeDeliveries: 1203, joined: 'Jan 2026', online: true, accountStatus: 'active' },
  { id: 'drv-omar', name: 'Omar Castillo', initials: 'OC', phone: '(561) 555-0103', email: 'omar.c@example.com', vehicle: 'Scooter', vehicleDetail: 'White 125cc scooter', plate: 'DEMO 7Q1', zone: 'Warehouse District', rating: 4.79, lifetimeDeliveries: 655, joined: 'Mar 2026', online: true, accountStatus: 'active' },
  { id: 'drv-bea', name: 'Bea Lindqvist', initials: 'BL', phone: '(561) 555-0104', email: 'bea.l@example.com', vehicle: 'Bicycle', vehicleDetail: 'Green city bike', plate: 'N/A', zone: 'Northwood', rating: 4.95, lifetimeDeliveries: 302, joined: 'May 2026', online: false, accountStatus: 'active' },
  { id: 'drv-theo', name: 'Theo Mensah', initials: 'TM', phone: '(561) 555-0105', email: 'theo.m@example.com', vehicle: 'Car', vehicleDetail: 'Blue sedan', plate: 'DEMO 88X', zone: 'Flamingo Park', rating: 4.71, lifetimeDeliveries: 877, joined: 'Feb 2026', online: false, accountStatus: 'active' },
  { id: 'drv-ines', name: 'Inés Varga', initials: 'IV', phone: '(561) 555-0106', email: 'ines.v@example.com', vehicle: 'E-bike', vehicleDetail: 'Orange e-bike', plate: 'N/A', zone: 'Downtown', rating: 0, lifetimeDeliveries: 0, joined: 'Dec 2026', online: false, accountStatus: 'pending' },
];

export const CUSTOMERS: Customer[] = [
  { id: DEMO_CUSTOMER_ID, name: DEMO_CUSTOMER_NAME, email: 'jordan.ellis@example.com', neighborhood: 'Northwood', joined: 'Mar 2026', orderCount: 14, lifetimeSpend: 412.6, accountStatus: 'active' },
  { id: 'cus-tamsin', name: 'Tamsin Okafor', email: 'tamsin.o@example.com', neighborhood: 'El Cid', joined: 'Apr 2026', orderCount: 22, lifetimeSpend: 688.15, accountStatus: 'active' },
  { id: 'cus-luis', name: 'Luis Arredondo', email: 'luis.a@example.com', neighborhood: 'Downtown', joined: 'Jan 2026', orderCount: 31, lifetimeSpend: 902.4, accountStatus: 'active' },
  { id: 'cus-priya', name: 'Priya Castellanos', email: 'priya.c@example.com', neighborhood: 'Flamingo Park', joined: 'Jun 2026', orderCount: 6, lifetimeSpend: 151.2, accountStatus: 'active' },
  { id: 'cus-jalen', name: 'Jalen Whitfield', email: 'jalen.w@example.com', neighborhood: 'Southend', joined: 'Feb 2026', orderCount: 17, lifetimeSpend: 497.9, accountStatus: 'active' },
  { id: 'cus-noor', name: 'Noor Haddad', email: 'noor.h@example.com', neighborhood: 'Grandview Heights', joined: 'Aug 2026', orderCount: 3, lifetimeSpend: 71.35, accountStatus: 'suspended' },
  { id: 'cus-grace', name: 'Grace Pemberton', email: 'grace.p@example.com', neighborhood: 'Northwood', joined: 'Sep 2026', orderCount: 9, lifetimeSpend: 233.8, accountStatus: 'active' },
];

export const APPLICATIONS: Application[] = [
  { id: 'app-coquina', name: 'Coquina Coast Poke', cuisine: 'Poke & Bowls', contact: 'Lena Akana', neighborhood: 'Downtown', submitted: '2 days ago', note: 'Food handler permits uploaded (demo). Ghost-kitchen location.', status: 'pending' },
  { id: 'app-lakay', name: 'Lakay Griot Kitchen', cuisine: 'Haitian', contact: 'Ronel Pierre', neighborhood: 'Northwood', submitted: '4 days ago', note: 'Family recipes, catering experience. Wants weekend-only hours.', status: 'pending' },
  { id: 'app-seagrape', name: 'Seagrape Bagel Works', cuisine: 'Bakery & Breakfast', contact: 'Hannah Roth', neighborhood: 'Flamingo Park', submitted: '1 week ago', note: 'Breakfast only, 7–11 AM.', status: 'pending' },
  { id: 'app-ferro', name: 'Ferro Street Gyros', cuisine: 'Greek', contact: 'Nikos Dimas', neighborhood: 'Southend', submitted: '3 weeks ago', note: 'Approved after kitchen walkthrough (demo).', status: 'approved' },
];

export const PROMOTIONS: Promotion[] = [
  {
    id: 'promo-freedel',
    code: 'WPBFREE',
    title: 'Free delivery weekend',
    description: 'Delivery fee waived on orders of $25 or more.',
    kind: 'free_delivery',
    value: 0,
    minSubtotal: 25,
    active: true,
    redemptions: 186,
  },
  {
    id: 'promo-launch10',
    code: 'LAUNCH10',
    title: 'Launch week 10% off',
    description: '10% off food subtotal on orders of $20 or more.',
    kind: 'percent',
    value: 10,
    minSubtotal: 20,
    active: false,
    redemptions: 412,
  },
];

/** Deterministic pseudo-random sequence so Reset always restores the same figures. */
function series(n: number, base: number, swing: number, seed: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const wave = Math.sin((i + seed) * 1.7) * 0.5 + Math.sin((i + seed) * 0.6) * 0.5;
    const weekend = [5, 6].includes((i + seed) % 7) ? 1.25 : 1;
    return round2((base + wave * swing) * weekend);
  });
}

function vendorHistory(): DayStat[] {
  const gross = series(30, 980, 260, 3);
  return gross.map((g, i) => ({ daysAgo: i + 1, gross: g, orders: Math.round(g / 31) }));
}

function platformHistory(): DayStat[] {
  const gross = series(30, 7400, 1500, 11);
  return gross.map((g, i) => ({ daysAgo: i + 1, gross: g, orders: Math.round(g / 33) }));
}

const line = (item: MenuItem, qty = 1, options: CartLine['options'] = []): CartLine => ({
  lineId: `${item.id}-${qty}-${options.map((o) => o.choice).join('-')}`,
  itemId: item.id,
  name: item.name,
  unitPrice: round2(item.price + options.reduce((n, o) => n + o.price, 0)),
  qty,
  options,
  image: item.image,
});

const m = (id: string) => MENU.find((i) => i.id === id)!;

interface SeedOrderInput {
  n: number;
  restaurantId: string;
  customerId: string;
  lines: CartLine[];
  address: Address;
  status: OrderStatus;
  minutesAgo: number;
  driverId?: string;
  tipPct?: number;
  distanceMi: number;
  rating?: { stars: number; comment: string };
  declineReason?: string;
}

function seedOrder(o: SeedOrderInput, now: number): Order {
  const restaurant = RESTAURANTS.find((r) => r.id === o.restaurantId)!;
  const subtotal = round2(o.lines.reduce((s, l) => s + l.unitPrice * l.qty, 0));
  const { promo, ...totals } = computeTotals(subtotal, restaurant, o.tipPct ?? 15, []);
  const createdAt = now - o.minutesAgo * 60000;
  const customer = CUSTOMERS.find((c) => c.id === o.customerId)!;
  const path: OrderStatus[] =
    o.status === 'declined' ? ['placed', 'declined'] : STATUS_FLOW.slice(0, STATUS_FLOW.indexOf(o.status) + 1);
  const span = Math.max(1, o.minutesAgo - 1);
  const history = path.map((status, i) => ({
    status,
    at: createdAt + Math.round((span * 60000 * i) / Math.max(path.length, 2)),
    by: (status === 'placed'
      ? 'customer'
      : ['accepted', 'preparing', 'ready', 'declined'].includes(status)
        ? 'vendor'
        : 'driver') as Order['history'][number]['by'],
    note: status === 'declined' ? o.declineReason : undefined,
  }));
  return {
    id: `BB-${o.n}`,
    restaurantId: o.restaurantId,
    customerId: o.customerId,
    customerName: customer.name,
    lines: o.lines,
    totals,
    address: o.address,
    status: o.status,
    createdAt,
    history,
    driverId: o.driverId,
    distanceMi: o.distanceMi,
    driverPay: driverPayFor(o.distanceMi, totals.tip),
    rating: o.rating ? { ...o.rating, at: createdAt + 50 * 60000 } : undefined,
    declineReason: o.declineReason,
  };
}

function seedOrders(now: number): Order[] {
  const spiceMed = { group: 'Spice level', choice: 'Medium', price: 0 };
  const reg = { group: 'Portion', choice: 'Regular', price: 0 };
  const inputs: SeedOrderInput[] = [
    { n: 1047, restaurantId: 'ember-lime', customerId: 'cus-tamsin', lines: [line(m('el-curry-roti'), 2, [spiceMed]), line(m('el-agua-fresca'))], address: OTHER_ADDR('a-t', '19 Pelican Reach Dr', 356, 214), status: 'placed', minutesAgo: 3, distanceMi: 2.1 },
    { n: 1046, restaurantId: 'ember-lime', customerId: 'cus-grace', lines: [line(m('el-jerk-plate'), 1, [{ group: 'Spice level', choice: 'Mild', price: 0 }, reg]), line(m('el-festival'))], address: OTHER_ADDR('a-g', '240 Hibiscus Loop', 98, 30), status: 'preparing', minutesAgo: 11, distanceMi: 0.8 },
    { n: 1045, restaurantId: 'stack-house', customerId: 'cus-luis', lines: [line(m('sh-double'), 2), line(m('sh-fries'))], address: OTHER_ADDR('a-l', '7 Banyan Shade Ct', 186, 40, 'Leave at the door, no bell.'), status: 'ready', minutesAgo: 16, distanceMi: 1.3 },
    { n: 1044, restaurantId: 'gulfline', customerId: 'cus-jalen', lines: [line(m('gl-shrimp')), line(m('gl-agua'), 2)], address: OTHER_ADDR('a-j', '512 Breakers View Ave', 372, 120), status: 'assigned', minutesAgo: 22, driverId: 'drv-renee', distanceMi: 1.7 },
    { n: 1043, restaurantId: 'hot-honey', customerId: 'cus-priya', lines: [line(m('hh-pepperoni')), line(m('hh-knots'))], address: OTHER_ADDR('a-p', '33 Royal Fern Ter', 226, 236), status: 'picked_up', minutesAgo: 34, driverId: 'drv-omar', distanceMi: 2.4 },
    { n: 1042, restaurantId: 'ember-lime', customerId: 'cus-luis', lines: [line(m('el-jerk-plate'), 2, [spiceMed, reg]), line(m('el-plantains'))], address: OTHER_ADDR('a-l2', '7 Banyan Shade Ct', 186, 40), status: 'delivered', minutesAgo: 95, driverId: 'drv-bea', distanceMi: 1.2, rating: { stars: 5, comment: 'Perfect char, still hot.' } },
    { n: 1041, restaurantId: 'sunroom', customerId: 'cus-tamsin', lines: [line(m('sr-citrus-bowl'), 2)], address: OTHER_ADDR('a-t2', '19 Pelican Reach Dr', 356, 214), status: 'delivered', minutesAgo: 140, driverId: 'drv-theo', distanceMi: 1.9 },
    { n: 1040, restaurantId: 'ember-lime', customerId: 'cus-jalen', lines: [line(m('el-oxtail'))], address: OTHER_ADDR('a-j2', '512 Breakers View Ave', 372, 120), status: 'declined', minutesAgo: 170, distanceMi: 2.0, declineReason: 'Item sold out' },
    { n: 1039, restaurantId: 'guava-crumb', customerId: 'cus-grace', lines: [line(m('gc-cheesecake'), 2)], address: OTHER_ADDR('a-g2', '240 Hibiscus Loop', 98, 30), status: 'delivered', minutesAgo: 210, driverId: 'drv-kai', distanceMi: 1.0, rating: { stars: 5, comment: 'Lovely.' } },
    { n: 1038, restaurantId: 'ember-lime', customerId: 'cus-priya', lines: [line(m('el-jerk-plate'), 1, [{ group: 'Spice level', choice: 'Island hot', price: 0 }, reg]), line(m('el-guava-cheesecake'))], address: OTHER_ADDR('a-p2', '33 Royal Fern Ter', 226, 236, 'Call on arrival.'), status: 'ready', minutesAgo: 19, distanceMi: 1.6 },
    // Demo customer's history
    { n: 1031, restaurantId: 'ember-lime', customerId: DEMO_CUSTOMER_ID, lines: [line(m('el-jerk-plate'), 1, [spiceMed, reg]), line(m('el-plantains'))], address: ADDRESSES[0], status: 'delivered', minutesAgo: 60 * 24 * 3 + 120, driverId: 'drv-kai', distanceMi: 1.4, rating: { stars: 5, comment: 'Best jerk in town.' } },
    { n: 1027, restaurantId: 'stack-house', customerId: DEMO_CUSTOMER_ID, lines: [line(m('sh-double')), line(m('sh-shake'))], address: ADDRESSES[1], status: 'delivered', minutesAgo: 60 * 24 * 6 + 300, driverId: 'drv-renee', distanceMi: 0.9 },
    { n: 1019, restaurantId: 'gulfline', customerId: DEMO_CUSTOMER_ID, lines: [line(m('gl-shrimp'), 2)], address: ADDRESSES[0], status: 'delivered', minutesAgo: 60 * 24 * 12 + 60, driverId: 'drv-omar', distanceMi: 1.1, rating: { stars: 4, comment: 'Great tacos, a bit late.' } },
  ];
  return inputs.map((o) => seedOrder(o, now));
}

export function createSeed(): DemoState {
  const now = Date.now();
  return {
    version: SEED_VERSION,
    restaurants: structuredClone(RESTAURANTS),
    menu: structuredClone(MENU),
    orders: seedOrders(now),
    drivers: structuredClone(DRIVERS),
    customers: structuredClone(CUSTOMERS),
    applications: structuredClone(APPLICATIONS),
    promotions: structuredClone(PROMOTIONS),
    addresses: structuredClone(ADDRESSES),
    cart: { restaurantId: null, lines: [] },
    checkout: { addressId: null, tipPct: 15, note: '' },
    nextOrderNumber: 1048,
    vendorHistory: vendorHistory(),
    platformHistory: platformHistory(),
    payouts: [
      { id: 'po-4', period: 'This week (in progress)', amount: 0, status: 'Scheduled', date: 'Next Monday' },
      { id: 'po-3', period: 'Last week', amount: 5612.4, status: 'Paid', date: '7 days ago' },
      { id: 'po-2', period: '2 weeks ago', amount: 5288.15, status: 'Paid', date: '14 days ago' },
      { id: 'po-1', period: '3 weeks ago', amount: 4974.9, status: 'Paid', date: '21 days ago' },
    ],
    driverHistory: [
      { id: 'dh-1', restaurant: 'Sunroom Citrus Café', neighborhood: 'Flamingo Park', daysAgo: 1, distanceMi: 1.2, pay: 4.52, tip: 3.5 },
      { id: 'dh-2', restaurant: 'Stack House Smash', neighborhood: 'Downtown', daysAgo: 1, distanceMi: 0.9, pay: 4.27, tip: 4.0 },
      { id: 'dh-3', restaurant: 'Ember & Lime Kitchen', neighborhood: 'Northwood', daysAgo: 1, distanceMi: 1.6, pay: 4.86, tip: 5.25 },
      { id: 'dh-4', restaurant: 'Gulfline Taqueria', neighborhood: 'El Cid', daysAgo: 2, distanceMi: 2.0, pay: 5.2, tip: 4.5 },
      { id: 'dh-5', restaurant: 'Hot Honey Pie Co.', neighborhood: 'Warehouse District', daysAgo: 2, distanceMi: 2.6, pay: 5.71, tip: 6.0 },
      { id: 'dh-6', restaurant: 'Guava & Crumb', neighborhood: 'Grandview Heights', daysAgo: 3, distanceMi: 1.1, pay: 4.44, tip: 2.0 },
      { id: 'dh-7', restaurant: 'Ember & Lime Kitchen', neighborhood: 'Northwood', daysAgo: 4, distanceMi: 1.4, pay: 4.69, tip: 4.75 },
      { id: 'dh-8', restaurant: 'Sunroom Citrus Café', neighborhood: 'Flamingo Park', daysAgo: 5, distanceMi: 0.8, pay: 4.18, tip: 3.0 },
      { id: 'dh-9', restaurant: 'Stack House Smash', neighborhood: 'Downtown', daysAgo: 6, distanceMi: 1.3, pay: 4.61, tip: 5.0 },
    ],
    shiftStartedAt: null,
    lastRestaurantId: 'ember-lime',
    seededAt: now,
  };
}

/** Earlier-today activity not itemised in the order list (keeps "today" figures realistic). */
export const VENDOR_TODAY_BASE = { gross: 486.2, orders: 14 };
export const PLATFORM_TODAY_BASE = { gross: 3912.75, orders: 118 };
