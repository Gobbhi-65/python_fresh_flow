import React, { useState } from 'react';

interface Axis {
  key: string;
  label: string;
  current: number;
  target: number;
}

interface RadarChartProps {
  axes: Axis[];
  showCurrent: boolean;
  showTarget: boolean;
}

export const RadarChart: React.FC<RadarChartProps> = ({ axes, showCurrent, showTarget }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 132;
  const levels = [25, 50, 75, 100];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    const r = (value / 100) * maxR;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const toPath = (values: number[]) =>
    values
      .map((val, i) => {
        const p = getPoint(i, val);
        return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  const currentPath = toPath(axes.map((a) => a.current));
  const targetPath = toPath(axes.map((a) => a.target));

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[350px] overflow-visible">
        <defs>
          <radialGradient id="radarTargetGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.08" />
          </radialGradient>
          <radialGradient id="radarCurrentGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        {/* Grid rings */}
        {levels.map((lvl) => (
          <polygon
            key={lvl}
            points={axes
              .map((_, i) => {
                const p = getPoint(i, lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ')}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth={lvl === 100 ? 1.2 : 0.8}
          />
        ))}

        {/* Spoke lines + Labels */}
        {axes.map((axis, i) => {
          const outer = getPoint(i, 100);
          const labelPt = getPoint(i, 122);
          const isHovered = hoveredIdx === i;
          return (
            <g
              key={axis.key}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="cursor-pointer"
            >
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke={isHovered ? 'rgba(56, 189, 248, 0.55)' : 'rgba(148, 163, 184, 0.18)'}
                strokeWidth={isHovered ? 1.4 : 0.8}
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={
                  Math.abs(labelPt.x - cx) < 15 ? 'middle' : labelPt.x > cx ? 'start' : 'end'
                }
                dominantBaseline="middle"
                className={`text-[10px] font-medium transition-colors ${
                  isHovered ? 'fill-sky-300' : 'fill-slate-300'
                }`}
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Target SDE Polygon */}
        {showTarget && (
          <g className="transition-all duration-500">
            <path
              d={targetPath}
              fill="url(#radarTargetGrad)"
              stroke="#a78bfa"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />
            {axes.map((axis, i) => {
              const pt = getPoint(i, axis.target);
              return (
                <circle
                  key={`t-${axis.key}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 4.5 : 3}
                  fill="#a78bfa"
                />
              );
            })}
          </g>
        )}

        {/* Current Baseline Polygon */}
        {showCurrent && (
          <g className="transition-all duration-500">
            <path
              d={currentPath}
              fill="url(#radarCurrentGrad)"
              stroke="#38bdf8"
              strokeWidth="2.2"
            />
            {axes.map((axis, i) => {
              const pt = getPoint(i, axis.current);
              return (
                <circle
                  key={`c-${axis.key}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 5 : 3.5}
                  fill="#38bdf8"
                  stroke="#05060a"
                  strokeWidth="1.2"
                />
              );
            })}
          </g>
        )}
      </svg>

      {hoveredIdx !== null && (
        <div className="mt-1 rounded-lg border border-sky-500/30 bg-slate-950/90 px-3 py-1.5 text-[11px] font-mono-tech text-slate-200 shadow-lg">
          <span className="text-sky-300 font-semibold">{axes[hoveredIdx].label}:</span>{' '}
          Current <span className="text-sky-400">{axes[hoveredIdx].current}%</span> vs Target{' '}
          <span className="text-violet-400">{axes[hoveredIdx].target}%</span>{' '}
          <span className="text-amber-300">
            (Δ +{axes[hoveredIdx].target - axes[hoveredIdx].current}%)
          </span>
        </div>
      )}
    </div>
  );
};
