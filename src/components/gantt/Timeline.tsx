'use client';

import { useViewStore } from '@/store/useViewStore';
import { getTimelineTicks, dateToPixel } from '@/lib/dates';
import { ZOOM_CONFIG, SIDEBAR_WIDTH, TIMELINE_HEADER_HEIGHT } from '@/lib/constants';

interface TimelineProps {
  totalWidth: number;
  viewStartMs: number;
  viewEndMs: number;
}

export function Timeline({ totalWidth, viewStartMs, viewEndMs }: TimelineProps) {
  const { zoom } = useViewStore();
  const ticks = getTimelineTicks(viewStartMs, viewEndMs, zoom);
  const config = ZOOM_CONFIG[zoom];

  return (
    <div
      className="pointer-events-none sticky top-0 z-20 border-b border-border bg-surface"
      style={{ height: TIMELINE_HEADER_HEIGHT, width: totalWidth + SIDEBAR_WIDTH }}
    >
      {/* Sidebar spacer */}
      <div
        className="absolute left-0 top-0 bottom-0 z-10 border-r border-border bg-surface"
        style={{ width: SIDEBAR_WIDTH }}
      />

      {ticks.map((tick) => {
        const x = dateToPixel(tick.date.getTime(), viewStartMs, zoom) + SIDEBAR_WIDTH;
        return (
          <div
            key={tick.date.getTime()}
            className="absolute top-0 bottom-0 flex items-end pb-2"
            style={{ left: x }}
          >
            <div className="absolute top-0 bottom-0 w-px bg-border opacity-40" />
            <span className="ml-2 text-[10px] font-medium whitespace-nowrap text-muted-fg">
              {tick.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
