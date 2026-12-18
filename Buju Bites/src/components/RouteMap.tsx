import type { OrderStatus, Point } from '../types';
import { MAP_H, MAP_W, pointAlong, routePath, toPoints } from '../lib/geo';

/** Stylised, fictional map artwork. No GPS or map tiles: the courier marker moves with order status. */
const STREETS_X = [30, 70, 110, 150, 190, 230, 270, 310];
const STREETS_Y = [24, 64, 104, 144, 184, 224];

function courierPosition(status: OrderStatus, pickup: Point, drop: Point): Point | null {
  const route = routePath(pickup, drop);
  switch (status) {
    case 'assigned':
      return { x: pickup.x - 26, y: pickup.y + 22 };
    case 'picked_up':
      return pointAlong(route, 0.55);
    case 'delivered':
      return drop;
    default:
      return null;
  }
}

export function RouteMap({
  pickup,
  drop,
  status,
  pickupLabel,
  dropLabel,
  height = 260,
  title = 'Demo route map',
}: {
  pickup: Point;
  drop: Point;
  status: OrderStatus;
  pickupLabel: string;
  dropLabel: string;
  height?: number;
  title?: string;
}) {
  const route = routePath(pickup, drop);
  const courier = courierPosition(status, pickup, drop);
  const travelled = status === 'delivered' ? 1 : status === 'picked_up' ? 0.55 : 0;
  const progressPts = travelled > 0 ? [...route.slice(0, travelled === 1 ? route.length : 2), pointAlong(route, travelled)] : [];
  const desc = `Fictional map. Pickup at ${pickupLabel}, drop-off at ${dropLabel}. ${
    courier ? `Courier is ${status === 'assigned' ? 'heading to pickup' : status === 'picked_up' ? 'on the way' : 'at the drop-off'}.` : 'No courier assigned yet.'
  }`;
  return (
    <figure className="map" style={{ aspectRatio: `${MAP_W} / ${MAP_H}`, maxHeight: height === 260 ? undefined : height }}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={`${title}. ${desc}`} preserveAspectRatio="xMidYMid slice">
        <rect width={MAP_W} height={MAP_H} fill="#F4EBDD" />
        {/* waterway on the east edge */}
        <path d="M352 0 C340 60 372 110 356 160 C344 205 366 230 360 260 L400 260 L400 0 Z" fill="#CFE3E6" />
        <path d="M352 0 C340 60 372 110 356 160 C344 205 366 230 360 260" stroke="#B5D2D6" strokeWidth="2" fill="none" />
        {/* parks */}
        <rect x="156" y="150" width="30" height="30" rx="6" fill="#DCE6C8" />
        <rect x="36" y="30" width="30" height="30" rx="6" fill="#DCE6C8" />
        <rect x="276" y="70" width="30" height="30" rx="6" fill="#DCE6C8" />
        {/* streets */}
        {STREETS_X.map((x) => (
          <line key={`x${x}`} x1={x} y1={0} x2={x} y2={MAP_H} stroke="#FFFDF8" strokeWidth={x === 190 ? 7 : 4} />
        ))}
        {STREETS_Y.map((y) => (
          <line key={`y${y}`} x1={0} y1={y} x2={MAP_W} y2={y} stroke="#FFFDF8" strokeWidth={y === 144 ? 7 : 4} />
        ))}
        {/* route */}
        <polyline points={toPoints(route)} fill="none" stroke="#211D1A" strokeOpacity="0.25" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={toPoints(route)} fill="none" stroke="#211D1A" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
        {progressPts.length > 1 && (
          <polyline className="map__progress" points={toPoints(progressPts)} fill="none" stroke="#F2780A" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
        )}
        {/* pickup marker */}
        <g transform={`translate(${pickup.x} ${pickup.y})`}>
          <circle r="13" fill="#211D1A" />
          <path d="M-5 -4v4a2 2 0 0 0 2 2v5M-1 -4v4a2 2 0 0 1-2 2M-3 -4v3M4 7V-5c-2 1-3 3-3 5v3h3" stroke="#FFF8EE" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
        {/* drop marker */}
        <g transform={`translate(${drop.x} ${drop.y})`}>
          <circle r="13" fill="#F2780A" stroke="#211D1A" strokeWidth="2" />
          <path d="M-6 0l6-5 6 5M-4.5 -1v6h9v-6" stroke="#211D1A" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* courier */}
        {courier && (
          <g className="map__courier" style={{ transform: `translate(${courier.x}px, ${courier.y}px)` }}>
            <circle r="16" fill="#F2780A" opacity="0.25" className="map__pulse" />
            <circle r="9" fill="#FFF8EE" stroke="#211D1A" strokeWidth="2.5" />
            <circle r="3.5" fill="#211D1A" />
          </g>
        )}
      </svg>
      <figcaption className="map__legend">
        <span className="map__tag">Demo route</span>
        <span className="map__key">
          <i className="k k--pickup" aria-hidden="true" /> {pickupLabel}
        </span>
        <span className="map__key">
          <i className="k k--drop" aria-hidden="true" /> {dropLabel}
        </span>
        {courier && (
          <span className="map__key">
            <i className="k k--courier" aria-hidden="true" /> Courier
          </span>
        )}
      </figcaption>
    </figure>
  );
}
