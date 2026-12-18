import { useId } from 'react';

export interface Bar {
  label: string;
  value: number;
  highlight?: boolean;
}

/** Accessible bar chart drawn in SVG. A visually-hidden table carries the exact figures. */
export function BarChart({ data, format, title, height = 180 }: { data: Bar[]; format: (n: number) => string; title: string; height?: number }) {
  const id = useId();
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 600;
  const H = height;
  const pad = { t: 16, b: 26, l: 4, r: 4 };
  const bw = (W - pad.l - pad.r) / data.length;
  const every = data.length > 10 ? Math.ceil(data.length / 7) : 1;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} preserveAspectRatio="none" style={{ height }}>
        <title id={`${id}-t`}>{title}</title>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={0} x2={W} y1={pad.t + (H - pad.t - pad.b) * (1 - g)} y2={pad.t + (H - pad.t - pad.b) * (1 - g)} className="chart__grid" />
        ))}
        {data.map((d, i) => {
          const h = ((H - pad.t - pad.b) * d.value) / max;
          const x = pad.l + i * bw + bw * 0.18;
          return (
            <g key={i}>
              <rect x={x} y={H - pad.b - h} width={bw * 0.64} height={Math.max(h, 1.5)} rx={Math.min(6, bw * 0.2)} className={d.highlight ? 'chart__bar is-hi' : 'chart__bar'}>
                <title>{`${d.label}: ${format(d.value)}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
      <div className="chart__labels" aria-hidden="true">
        {data.map((d, i) => (
          <span key={i} style={{ width: `${100 / data.length}%` }}>
            {i % every === 0 || i === data.length - 1 ? d.label : ''}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Horizontal share bars, e.g. orders by status. */
export function ShareBars({ data, title }: { data: { label: string; value: number; className?: string }[]; title: string }) {
  const total = Math.max(1, data.reduce((n, d) => n + d.value, 0));
  return (
    <div className="share" role="group" aria-label={title}>
      {data.map((d) => (
        <div key={d.label} className="share__row">
          <span className="share__label">{d.label}</span>
          <span className="share__track" aria-hidden="true">
            <span className={`share__fill ${d.className ?? ''}`} style={{ width: `${(d.value / total) * 100}%` }} />
          </span>
          <span className="share__value">{d.value}</span>
        </div>
      ))}
    </div>
  );
}
