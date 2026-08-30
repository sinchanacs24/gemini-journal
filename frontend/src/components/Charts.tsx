import type { Insights } from '../types';

/**
 * Small inline SVG charts. No charting dependency: the shapes are simple, and
 * hand-rolled SVG keeps the bundle small and the labels accessible.
 */
const RING_COLORS = ['#8b5cf6', '#7db8f0', '#8fe3d0', '#ffc48a', '#f5a0c8', '#c4b5fd'];

export function ThemeRing({ data, total }: {
  data: { theme: string; count: number; share: number }[];
  total: number;
}) {
  const r = 50;
  const circumference = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="ring">
      <svg viewBox="0 0 130 130" width="130" height="130" role="img"
           aria-label={data.map((d) => `${d.theme} ${d.share}%`).join(', ') || 'No themes yet'}>
        <circle cx="65" cy="65" r={r} fill="none" stroke="var(--indigo)" strokeWidth="16" />
        {data.slice(0, 6).map((d, i) => {
          const len = (d.share / 100) * circumference;
          const el = (
            <circle
              key={d.theme} cx="65" cy="65" r={r} fill="none"
              stroke={RING_COLORS[i % RING_COLORS.length]} strokeWidth="16"
              strokeDasharray={`${len} ${circumference - len}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 65 65)"
            />
          );
          offset += len;
          return el;
        })}
        <text x="65" y="62" textAnchor="middle" fill="var(--text)" fontSize="24" fontWeight="700">
          {total}
        </text>
        <text x="65" y="80" textAnchor="middle" fill="var(--muted)" fontSize="10">entries</text>
      </svg>

      <ul className="legend">
        {data.slice(0, 6).map((d, i) => (
          <li key={d.theme}>
            <i style={{ background: RING_COLORS[i % RING_COLORS.length] }} />
            {d.theme}
            <b>{d.share}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MoodLine({ series }: { series: Insights['moodSeries'] }) {
  if (series.length < 2) return null;

  const w = 700;
  const h = 170;
  const pad = 14;
  const step = (w - pad * 2) / (series.length - 1);
  const y = (score: number) => h - pad - ((score - 1) / 4) * (h - pad * 2);
  const points = series.map((p, i) => `${pad + i * step} ${y(p.score)}`);
  const area = `M ${points[0]} L ${points.slice(1).join(' L ')} L ${w - pad} ${h - pad} L ${pad} ${h - pad} Z`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img"
         aria-label={`Mood across ${series.length} days, from ${series[0]?.date} to ${series.at(-1)?.date}`}>
      <defs>
        <linearGradient id="moodline" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7db8f0" /><stop offset="1" stopColor="#f5a0c8" />
        </linearGradient>
        <linearGradient id="moodfill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.35" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#moodfill)" />
      <polyline points={points.join(' ')} fill="none" stroke="url(#moodline)" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round" />
      {series.map((p, i) => (
        <circle key={p.date} cx={pad + i * step} cy={y(p.score)} r="3" fill="var(--text)">
          <title>{`${p.date}: ${p.mood}`}</title>
        </circle>
      ))}
    </svg>
  );
}

export function BarList({ rows }: { rows: { label: string; value: number; max: number }[] }) {
  return (
    <div className="bars">
      {rows.map((r) => (
        <div key={r.label}>
          <span>{r.label}</span>
          <span className="track">
            <span className="fill" style={{ width: `${Math.round((r.value / r.max) * 100)}%` }} />
          </span>
          <b>{r.value}</b>
        </div>
      ))}
    </div>
  );
}

/** Consistency grid: one square per day, brighter where more was written. */
export function ConsistencyGrid({ data, days = 91 }: {
  data: { date: string; count: number }[];
  days?: number;
}) {
  const counts = new Map(data.map((d) => [d.date, d.count]));
  const cells = Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const key = d.toISOString().slice(0, 10);
    return { key, count: counts.get(key) ?? 0 };
  });

  return (
    <>
      <div className="grid-days" role="img"
           aria-label={`Writing activity for the last ${days} days`}>
        {cells.map((c) => (
          <i key={c.key} data-w={Math.min(3, c.count)} title={`${c.key}: ${c.count} entries`} />
        ))}
      </div>
      <p className="grid-key">
        Less <i data-w="0" /><i data-w="1" /><i data-w="2" /><i data-w="3" /> More
      </p>
    </>
  );
}
