'use client';

import { useRef, useCallback } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { ZOOM_CONFIG } from '@/lib/constants';

const MINIMAP_HEIGHT = 28;
const MINIMAP_PADDING = 4;

export function Minimap({ containerWidth }: { containerWidth: number }) {
  const { activities, activeProjectId } = useProjectStore();
  const { zoom, viewStartDate, setViewStartDate, rows } = useViewStore();
  const barRef = useRef<HTMLDivElement>(null);

  const projectActivities = activities.filter(
    (a) => a.projectId === activeProjectId,
  );

  if (projectActivities.length === 0) return null;

  const minStart = Math.min(...projectActivities.map((a) => a.startDate));
  const maxEnd = Math.max(...projectActivities.map((a) => a.endDate));
  const totalRange = maxEnd - minStart || 1;
  const padding = totalRange * 0.1;
  const rangeStart = minStart - padding;
  const rangeEnd = maxEnd + padding;
  const rangeMs = rangeEnd - rangeStart;

  const config = ZOOM_CONFIG[zoom];
  const viewportMs = (containerWidth / config.columnWidth) * config.unitMs;
  const viewportFraction = Math.min(viewportMs / rangeMs, 1);
  const viewportOffset = (viewStartDate - rangeStart) / rangeMs;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = barRef.current?.getBoundingClientRect();
      if (!rect) return;
      const fraction = (e.clientX - rect.left) / rect.width;
      const newStart = rangeStart + fraction * rangeMs - viewportMs / 2;
      setViewStartDate(newStart);
    },
    [rangeStart, rangeMs, viewportMs, setViewStartDate],
  );

  return (
    <div
      ref={barRef}
      className="relative shrink-0 cursor-pointer border-b border-border bg-muted"
      style={{ height: MINIMAP_HEIGHT }}
      onClick={handleClick}
    >
      {/* Activity dots */}
      {projectActivities.map((a) => {
        const left = ((a.startDate - rangeStart) / rangeMs) * 100;
        const width =
          (((a.endDate - a.startDate) || rangeMs * 0.005) / rangeMs) * 100;
        const top =
          MINIMAP_PADDING +
          (a.row / Math.max(rows.length, 1)) *
            (MINIMAP_HEIGHT - MINIMAP_PADDING * 2 - 3);
        return (
          <div
            key={a.id}
            className="absolute rounded-sm"
            style={{
              left: `${left}%`,
              width: `${Math.max(width, 0.4)}%`,
              top,
              height: 3,
              backgroundColor: a.color,
              opacity: 0.7,
            }}
          />
        );
      })}

      {/* Viewport indicator */}
      <div
        className="absolute top-0 bottom-0 rounded-sm border border-foreground/20 bg-foreground/5"
        style={{
          left: `${viewportOffset * 100}%`,
          width: `${viewportFraction * 100}%`,
        }}
      />
    </div>
  );
}
