# Buju Bites — interactive client demo

A frontend-only prototype of a food ordering and delivery marketplace for West Palm Beach, FL.
Four roles share one simulated order store, so a single order moves from customer to restaurant to
delivery partner to super admin with the same ID and status history.

Everything is simulated: there is no server, database, login, real payment form, GPS or third-party API.
All businesses, people, addresses, ratings and money figures are fictional and illustrative.

## Launch

Requires Node.js 18 or later.

```powershell
cd "buju-bites-demo"
npm install
npm run dev
```

Open http://localhost:5173. The site opens on the public **landing page** (`#/` or `#/home`); every portal
screen keeps its own hash route, and the demo portal starts at `#/customer/discover`.

## Landing page

`src/landing/` holds the public marketing page (Fraunces + Plus Jakarta Sans, GSAP + ScrollTrigger). It is
lazy-loaded, so its fonts, styles and animation code load only on the landing route, and all of its styles are
scoped under `.bl`. Its CTAs link into real portal routes:

- Category cards open Discover pre-filtered, e.g. `#/customer/discover/Pizza`.
- Restaurant cards open `#/customer/restaurant/<id>`.
- **Become a Partner** submits an application that appears under **Super admin → Restaurants** for review.
- **Login** lists the four portals (there is no real authentication in this demo).

Photography lives in `public/assets/landing/` as WebP (720 px and 1400 px variants plus round plate cut-outs);
the marketplace mockups are screenshots of the portal itself.

The hero background video (`public/assets/landing/video/hero-grill-*.mp4`, burgers on a flame grill) is Pexels
video 8523306, used under the Pexels License (free for commercial use, no attribution required). The page loads
the 720p file on smaller screens and 1080p on large ones, and shows only the poster frame when the visitor prefers
reduced motion; a pause/play button sits in the hero's bottom-right corner.

For a production build: `npm run build`, then `npm run preview` (serves `dist/` at http://localhost:4173).
`dist/` can also be deployed to any static host; routing uses the URL hash, so no server rewrites are needed.

## Shared shell

The dark bar at the top is the demo control strip:

- **Role switcher** — Customer, Restaurant, Delivery partner, Super admin. Each role remembers the last screen you opened.
- **Reset demo** — restores the starting data, empties the cart, takes the delivery partner offline and removes walkthrough orders. The next order placed is always **BB-1048**.

Demo state is saved in the browser’s local storage, so a page refresh keeps your progress. Open a second
browser tab on the same address to show two roles side by side; tabs update each other automatically.

## The 20 screens

| Role | Screens |
| --- | --- |
| Customer | Discover · Restaurant & Menu · Cart & Checkout · Order tracking · Orders & Profile |
| Restaurant (Ember & Lime Kitchen) | Overview · Orders · Menu · Sales & Payouts · Store settings |
| Delivery partner (Kai Moreau) | Home · Offers · Active delivery · History & Earnings · Profile |
| Super admin | Overview · Orders & Operations · Restaurants · People · Finance & Promotions |

## Client walkthrough (about 5 minutes)

1. **Customer → Discover.** Show the hero, search (try “tacos”, then “sushi” for the empty state) and cuisine filters.
2. Open **Ember & Lime Kitchen** and tap **Jerk Chicken Plate**. Tap *Add to cart* once to show the required-option message, then pick a spice level, tick **Fried Plantains** and add to cart.
3. Open **Cart**. Tap *Place demo order* without choosing an address to show validation, pick **Home**, adjust the tip and place the order. Tracking opens on **BB-1048 · Placed**.
4. Switch to **Restaurant → Orders**. BB-1048 is under *New*. **Accept order → Start preparing → Mark ready for pickup.**
5. Switch to **Delivery partner → Home**, tap **Go online**, then **Offers**. BB-1048 is the top offer. **Accept delivery → Confirm pickup → Mark delivered.** The courier marker moves on the demo route at each step.
6. Switch to **Customer → Tracking**. The timeline shows every step with time and role; the order is **Delivered**. Submit a star rating.
7. Switch to **Super admin → Orders & Ops**, search **BB-1048** and open it to show status, activity history and route.

Optional extras:

- **Decline path:** place a second order, then in Restaurant → Orders choose *Decline* with a reason. The customer sees a terminal *Declined* status and it never appears as a delivery offer.
- **Promotions:** Super admin → Finance & Promos → turn on *Launch week 10% off*; the discount appears in checkout for orders of $20 or more. *Free delivery weekend* is on at the start and applies at $25 or more.
- **Menu availability:** Restaurant → Menu → mark an item *Sold out*; it’s disabled on the customer menu at once.
- **Store status:** Restaurant → Store settings → turn off *Accepting orders*; customers can browse but not order.
- **Account controls:** Super admin → People → suspend Jordan Ellis (checkout is blocked) or Kai Moreau (can’t go online).
- Status path used everywhere: **Placed → Accepted → Preparing → Ready for pickup → Assigned → Picked up → Delivered** (or **Declined**).

Out-of-order actions are blocked: a partner can hold one delivery at a time, an assigned order can’t be accepted
by anyone else, and each role only sees the next valid action.

## Project layout

```
src/
  data/seed.ts        fictional restaurants, menus, orders, people, promotions
  store/store.ts      single shared store, status transitions and guards, persistence
  lib/                pricing, formatting, metrics, map geometry, hash router
  components/         shell, status timeline, demo route map, charts, dialogs, toasts
  screens/            customer/, vendor/, driver/, admin/ — five screens each
public/assets/        bundled demo photography
```

To change starting data, edit `src/data/seed.ts` and bump `SEED_VERSION` so browsers drop their saved state.
