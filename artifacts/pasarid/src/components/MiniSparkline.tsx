interface Props {
  positive: boolean;
}

export function MiniSparkline({ positive }: Props) {
  const color = positive ? "#10b981" : "#e94560";
  const points = positive
    ? [30, 28, 32, 27, 35, 30, 38, 33, 42, 36, 45]
    : [45, 42, 40, 43, 38, 41, 35, 38, 32, 36, 30];

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const h = 48;
  const w = 120;
  const pad = 4;

  const coords = points.map((v, i) => {
    const x = pad + (i / (points.length - 1)) * (w - pad * 2);
    const y = pad + ((max - v) / range) * (h - pad * 2);
    return `${x},${y}`;
  });

  const polyline = coords.join(" ");
  const area = `${pad},${h - pad} ${polyline} ${w - pad},${h - pad}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none">
      <defs>
        <linearGradient id={`g-${positive}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#g-${positive})`} />
      <polyline points={polyline} stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
