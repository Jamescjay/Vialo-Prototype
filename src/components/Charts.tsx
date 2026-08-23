/** Lightweight dependency-free SVG charts matching the Figma visuals. */

export function AreaChart({
  data,
  height = 220,
  colorToken = 'brand-primary',
}: {
  data: { label: string; value: number }[];
  height?: number;
  colorToken?: string;
}) {
  if (!data.length) return null;
  const w = 100;
  const h = 100;
  const max = Math.max(...data.map((d) => d.value)) * 1.12;
  const min = Math.min(...data.map((d) => d.value)) * 0.85;
  const span = max - min || 1;
  const pts = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * w;
    const y = h - ((d.value - min) / span) * h;
    return `${x},${y}`;
  });
  const id = `area-${colorToken}`;

  return (
    <div style={{ width: '100%' }}>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: '100%', height }} role="img">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={`var(--${colorToken})`} stopOpacity="0.28" />
            <stop offset="100%" stopColor={`var(--${colorToken})`} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={`0,${h} ${pts.join(' ')} ${w},${h}`} fill={`url(#${id})`} />
        <polyline
          points={pts.join(' ')}
          fill="none"
          stroke={`var(--${colorToken})`}
          strokeWidth="1.4"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
        {data.map((d) => (
          <span key={d.label} className="tiny">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarChart({
  data,
  height = 220,
  highlightIndex,
}: {
  data: { label: string; value: number }[];
  height?: number;
  highlightIndex?: number;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height }}>
        {data.map((d, i) => (
          <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
            <div
              title={`${d.label}: ${d.value}`}
              style={{
                height: `${Math.max(4, (d.value / max) * 100)}%`,
                borderRadius: 'var(--radius-pill)',
                background:
                  i === highlightIndex ? 'var(--accent-amber)' : 'var(--brand-primary)',
                transition: 'height 0.4s ease',
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        {data.map((d) => (
          <span key={d.label} className="tiny" style={{ flex: 1, textAlign: 'center' }}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function GroupedBarChart({
  data,
  height = 220,
}: {
  data: { week: string; in: number; out: number }[];
  height?: number;
}) {
  const max = Math.max(...data.flatMap((d) => [d.in, d.out]), 1);
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height }}>
        {data.map((d) => (
          <div key={d.week} style={{ flex: 1, display: 'flex', gap: 3, alignItems: 'flex-end', height: '100%' }}>
            <div
              title={`In ${d.in}k`}
              style={{
                flex: 1,
                height: `${(d.in / max) * 100}%`,
                borderRadius: 'var(--radius-pill)',
                background: 'var(--brand-primary)',
              }}
            />
            <div
              title={`Out ${d.out}k`}
              style={{
                flex: 1,
                height: `${(d.out / max) * 100}%`,
                borderRadius: 'var(--radius-pill)',
                background: 'var(--accent-amber)',
              }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
        <Legend color="brand-primary" label="Money in" />
        <Legend color="accent-amber" label="Money out" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} className="tiny">
      <span style={{ width: 8, height: 8, borderRadius: 999, background: `var(--${color})` }} />
      {label}
    </span>
  );
}

export function DonutChart({
  data,
  total,
  centerLabel = 'Total Stock',
  size = 180,
}: {
  data: { label: string; value: number; share: number; colorToken: string }[];
  total: number;
  centerLabel?: string;
  size?: number;
}) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  // Pre-compute cumulative offsets so nothing is reassigned during render.
  const segments = data.reduce<
    { label: string; colorToken: string; len: number; offset: number }[]
  >((acc, d) => {
    const previous = acc[acc.length - 1];
    const offset = previous ? previous.offset + previous.len : 0;
    acc.push({
      label: d.label,
      colorToken: d.colorToken,
      len: (d.share / 100) * circumference,
      offset,
    });
    return acc;
  }, []);

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={centerLabel}>
        <g transform="rotate(-90 50 50)">
          {segments.map((s) => (
            <circle
              key={s.label}
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={`var(--${s.colorToken})`}
              strokeWidth="12"
              strokeDasharray={`${s.len} ${circumference - s.len}`}
              strokeDashoffset={-s.offset}
            />
          ))}
        </g>
        <text
          x="50"
          y="46"
          textAnchor="middle"
          style={{ fontSize: 6, fill: 'var(--text-tertiary)' }}
        >
          {centerLabel}
        </text>
        <text
          x="50"
          y="58"
          textAnchor="middle"
          style={{ fontSize: 11, fontWeight: 700, fill: 'var(--text-primary)' }}
        >
          {total.toLocaleString('en-KE')}
        </text>
      </svg>
    </div>
  );
}
