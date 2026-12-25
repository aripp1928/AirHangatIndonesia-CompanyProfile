/**
 * Lightweight SVG area chart with smooth curve + gradient fill.
 * `data`: array of { label, value }.
 */
export default function MiniChart({ data = [], height = 220, color = 'var(--accent)' }) {
  const width = 640;
  const padX = 12;
  const padTop = 24;
  const padBottom = 34;
  const max = Math.max(...data.map((item) => item.value), 1);
  const min = 0;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

  const points = data.map((item, index) => ({
    x: padX + index * stepX,
    y: padTop + innerH - ((item.value - min) / (max - min || 1)) * innerH,
  }));

  const smoothPath = points
    .map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      const prev = points[index - 1];
      const cx = (prev.x + point.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${point.y}, ${point.x} ${point.y}`;
    })
    .join(' ');

  const areaPath = `${smoothPath} L ${points[points.length - 1]?.x ?? 0} ${padTop + innerH} L ${points[0]?.x ?? 0} ${padTop + innerH} Z`;
  const baseY = padTop + innerH;

  return (
    <div className="mini-chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Grafik tren kunjungan mingguan">
        <defs>
          <linearGradient id="mini-chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.26" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={width - padX}
            y1={padTop + innerH * ratio}
            y2={padTop + innerH * ratio}
            className="mini-chart__grid"
          />
        ))}

        <path d={areaPath} fill="url(#mini-chart-fill)" />
        <path d={smoothPath} className="mini-chart__line" style={{ stroke: color }} />

        {points.map((point, index) => (
          <g key={data[index].label}>
            <circle cx={point.x} cy={point.y} r="4.5" className="mini-chart__dot" style={{ stroke: color }} />
            <text x={point.x} y={height - 10} textAnchor="middle" className="mini-chart__label">
              {data[index].label}
            </text>
          </g>
        ))}

        {points.map((point, index) => (
          <text
            key={`value-${data[index].label}`}
            x={point.x}
            y={point.y - 12}
            textAnchor="middle"
            className="mini-chart__value"
          >
            {data[index].value}
          </text>
        ))}

        <line x1={padX} x2={width - padX} y1={baseY} y2={baseY} className="mini-chart__axis" />
      </svg>
    </div>
  );
}
