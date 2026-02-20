'use client';

import { dateToPixel } from '@/lib/dates';
import { ROW_HEIGHT, SIDEBAR_WIDTH } from '@/lib/constants';
import type { Activity, ZoomLevel } from '@/lib/types';

interface DependencyArrowProps {
  from: Activity;
  to: Activity;
  viewStartMs: number;
  zoom: ZoomLevel;
}

export function DependencyArrow({
  from,
  to,
  viewStartMs,
  zoom,
}: DependencyArrowProps) {
  const fromX =
    dateToPixel(from.endDate, viewStartMs, zoom) + SIDEBAR_WIDTH;
  const fromY = from.row * ROW_HEIGHT + ROW_HEIGHT / 2;
  const toX = dateToPixel(to.startDate, viewStartMs, zoom) + SIDEBAR_WIDTH;
  const toY = to.row * ROW_HEIGHT + ROW_HEIGHT / 2;

  if (fromX > toX + 200) return null;

  const midX = (fromX + toX) / 2;
  const d =
    fromY === toY
      ? `M ${fromX} ${fromY} L ${toX - 6} ${toY}`
      : `M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX - 6} ${toY}`;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke="var(--muted-foreground)"
        strokeWidth={1.5}
        strokeDasharray="4 3"
        opacity={0.5}
      />
      <polygon
        points={`${toX - 6},${toY - 3} ${toX},${toY} ${toX - 6},${toY + 3}`}
        fill="var(--muted-foreground)"
        opacity={0.5}
      />
    </g>
  );
}
