'use client';
import { useId } from 'react';

interface SparklineProps {
  points: number[];
  width?: number;
  height?: number;
  positive: boolean;
  className?: string;
}

const PAD = 2;

export default function Sparkline({ points, width = 72, height = 24, positive, className }: SparklineProps) {
  // useId contiene caratteri non validi in url(#...): li rimuoviamo
  const gradientId = `spark-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (points.length < 2) return null;

  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const innerW = width - PAD * 2;
  const innerH = height - PAD * 2;
  const stepX = innerW / (points.length - 1);

  const coords = points.map((p, i) => {
    const x = PAD + i * stepX;
    const y = PAD + (1 - (p - min) / range) * innerH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const line = coords.join(' ');
  const area = `${PAD},${height} ${line} ${(width - PAD).toFixed(1)},${height}`;
  const color = positive ? 'var(--color-positive)' : 'var(--color-negative)';

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradientId})`} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
