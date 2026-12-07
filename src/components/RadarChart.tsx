import React, { useState } from 'react';
import { FACTORS, FactorKey, FactorScoreRecord } from '../data/ffpq50';

interface RadarSeries {
  label: string;
  scores: FactorScoreRecord;
  strokeColor: string;
  fillColor: string;
  dashed?: boolean;
  markerShape?: 'circle' | 'diamond';
}

interface RadarChartProps {
  series: RadarSeries[];
  size?: number;
}

export const RadarChart: React.FC<RadarChartProps> = ({ series, size = 340 }) => {
  const [hoveredFactor, setHoveredFactor] = useState<FactorKey | null>(null);

  const cx = size / 2;
  const cy = size / 2 + 8;
  const maxRadius = size * 0.31;
  const levels = [1, 2, 3, 4, 5];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / FACTORS.length - Math.PI / 2;
    // Scale 1.0..5.0 -> 0.2..1.0 of radius so 1.0 still sits on the inner ring cleanly
    const normalized = Math.max(0, Math.min(5, value)) / 5;
    const r = maxRadius * normalized;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  const getLabelPoint = (index: number) => {
    const angle = (Math.PI * 2 * index) / FACTORS.length - Math.PI / 2;
    const r = maxRadius + 30;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  return (
    <div className="relative flex flex-col items-center">
      <svg
        width="100%"
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-[360px] select-none overflow-visible"
        role="img"
        aria-label="FFPQ-50 5因子レーダーチャート"
      >
        {/* Concentric pentagon grid rings (1 to 5) */}
        {levels.map((level) => {
          const pts = FACTORS.map((_, idx) => {
            const p = getPoint(idx, level);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={level}
              points={pts}
              fill={level === 5 ? '#f8fafc' : 'none'}
              fillOpacity={level === 5 ? 0.5 : 0}
              stroke={level === 3 ? '#cbd5e1' : '#e2e8f0'}
              strokeWidth={level === 3 ? 1.25 : 1}
              strokeDasharray={level === 3 ? '3 3' : undefined}
            />
          );
        })}

        {/* Radial axis spokes */}
        {FACTORS.map((f, idx) => {
          const outer = getPoint(idx, 5);
          return (
            <line
              key={f.key}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#e2e8f0"
              strokeWidth={1}
            />
          );
        })}

        {/* Scale numbers along the top vertical axis */}
        {levels.map((level) => {
          const p = getPoint(0, level);
          return (
            <text
              key={`tick-${level}`}
              x={p.x + 6}
              y={p.y + 3}
              fontSize="10"
              className="fill-slate-400 font-mono tabular-nums"
            >
              {level}.0
            </text>
          );
        })}

        {/* Series polygons */}
        {series.map((s) => {
          const points = FACTORS.map((f, idx) => {
            const p = getPoint(idx, s.scores[f.key]);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');

          return (
            <g key={s.label}>
              <polygon
                points={points}
                fill={s.fillColor}
                stroke={s.strokeColor}
                strokeWidth={2.2}
                strokeDasharray={s.dashed ? '6 3' : undefined}
                strokeLinejoin="round"
              />
              {FACTORS.map((f, idx) => {
                const p = getPoint(idx, s.scores[f.key]);
                const isHovered = hoveredFactor === f.key;
                if (s.markerShape === 'diamond') {
                  const r = isHovered ? 5.5 : 4;
                  const d = `M ${p.x} ${p.y - r} L ${p.x + r} ${p.y} L ${p.x} ${p.y + r} L ${p.x - r} ${p.y} Z`;
                  return (
                    <path
                      key={`${s.label}-${f.key}`}
                      d={d}
                      fill={s.strokeColor}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }
                return (
                  <circle
                    key={`${s.label}-${f.key}`}
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 5.5 : 4}
                    fill={s.strokeColor}
                    stroke="#ffffff"
                    strokeWidth={1.5}
                  />
                );
              })}
            </g>
          );
        })}

        {/* Factor vertex labels */}
        {FACTORS.map((f, idx) => {
          const lp = getLabelPoint(idx);
          let textAnchor: 'middle' | 'start' | 'end' = 'middle';
          if (Math.cos(lp.angle) > 0.25) textAnchor = 'start';
          else if (Math.cos(lp.angle) < -0.25) textAnchor = 'end';

          const dy = Math.sin(lp.angle) > 0.5 ? 8 : Math.sin(lp.angle) < -0.5 ? -4 : 3;

          return (
            <g
              key={`label-${f.key}`}
              onMouseEnter={() => setHoveredFactor(f.key)}
              onMouseLeave={() => setHoveredFactor(null)}
              className="cursor-default"
            >
              <text
                x={lp.x}
                y={lp.y + dy}
                textAnchor={textAnchor}
                fontSize="12.5"
                fontWeight="600"
                className={hoveredFactor === f.key ? 'fill-slate-950' : 'fill-slate-800'}
              >
                {f.name}
              </text>
              {series.length === 2 && (
                <text
                  x={lp.x}
                  y={lp.y + dy + 14}
                  textAnchor={textAnchor}
                  fontSize="10.5"
                  className="fill-slate-500 font-mono tabular-nums"
                >
                  {series[0].scores[f.key].toFixed(2)} / {series[1].scores[f.key].toFixed(2)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-700">
        {series.map((s) => (
          <div key={s.label} className="flex items-center gap-2">
            {s.markerShape === 'diamond' ? (
              <span
                className="inline-block h-2.5 w-2.5 rotate-45"
                style={{ backgroundColor: s.strokeColor }}
                aria-hidden="true"
              />
            ) : (
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: s.strokeColor }}
                aria-hidden="true"
              />
            )}
            <span className="font-medium whitespace-nowrap">{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
