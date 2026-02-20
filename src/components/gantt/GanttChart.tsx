'use client';

import {
  useRef,
  useState,
  useCallback,
  useEffect,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { dateToPixel, pixelToDate, snapToGrid, getDefaultDuration } from '@/lib/dates';
import {
  ZOOM_CONFIG,
  ROW_HEIGHT,
  SIDEBAR_WIDTH,
  TIMELINE_HEADER_HEIGHT,
  ACTIVITY_COLORS,
} from '@/lib/constants';
import { clamp } from '@/lib/utils';
import type { Activity, DragState } from '@/lib/types';
import { Timeline } from './Timeline';
import { RowLabels } from './RowLabel';
import { ActivityBar } from './ActivityBar';
import { DependencyArrow } from './DependencyArrow';

export function GanttChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const {
    activities,
    activeProjectId,
    updateActivity,
    addActivity,
  } = useProjectStore();
  const {
    zoom,
    viewStartDate,
    setViewStartDate,
    rows,
    selectedActivityIds,
    selectActivity,
    clearSelection,
    filterText,
    filterColor,
    customSnapMs,
  } = useViewStore();

  const config = ZOOM_CONFIG[zoom];
  const snapMs = customSnapMs[zoom] ?? config.snapMs;

  // Measure container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Filter activities
  const projectActivities = activities.filter((a) => {
    if (a.projectId !== activeProjectId) return false;
    if (filterText && !a.title.toLowerCase().includes(filterText.toLowerCase()))
      return false;
    if (filterColor && a.color !== filterColor) return false;
    return true;
  });

  // Timeline geometry
  const visibleUnits = Math.ceil(containerWidth / config.columnWidth) + 4;
  const viewEndMs = viewStartDate + visibleUnits * config.unitMs;
  const totalWidth = visibleUnits * config.columnWidth;
  const gridHeight = rows.length * ROW_HEIGHT;

  // Build activity lookup for dependency arrows
  const activityMap = new Map<string, Activity>(
    activities.map((a) => [a.id, a]),
  );

  // Conflict detection: find activities that overlap on the same row
  const conflictIds = new Set<string>();
  for (let i = 0; i < projectActivities.length; i++) {
    for (let j = i + 1; j < projectActivities.length; j++) {
      const a = projectActivities[i];
      const b = projectActivities[j];
      if (
        a.row === b.row &&
        !a.isMilestone &&
        !b.isMilestone &&
        a.startDate < b.endDate &&
        b.startDate < a.endDate
      ) {
        conflictIds.add(a.id);
        conflictIds.add(b.id);
      }
    }
  }

  // Compute drag preview position
  const getDragPreview = useCallback(
    (ds: DragState): { startDate: number; endDate: number; row: number } => {
      const dx = ds.currentX - ds.startX;
      const dy = ds.currentY - ds.startY;
      const orig = ds.originalActivity;
      const dMs = (dx / config.columnWidth) * config.unitMs;
      const dRow = Math.round(dy / ROW_HEIGHT);

      if (ds.type === 'move') {
        const newStart = snapToGrid(orig.startDate + dMs, zoom, snapMs);
        const duration = orig.endDate - orig.startDate;
        return {
          startDate: newStart,
          endDate: newStart + duration,
          row: clamp(orig.row + dRow, 0, rows.length - 1),
        };
      } else if (ds.type === 'resize-left') {
        const newStart = snapToGrid(orig.startDate + dMs, zoom, snapMs);
        return {
          startDate: Math.min(newStart, orig.endDate - snapMs),
          endDate: orig.endDate,
          row: orig.row,
        };
      } else {
        const newEnd = snapToGrid(orig.endDate + dMs, zoom, snapMs);
        return {
          startDate: orig.startDate,
          endDate: Math.max(newEnd, orig.startDate + snapMs),
          row: orig.row,
        };
      }
    },
    [config, zoom, rows.length, snapMs],
  );

  // Pointer handlers for drag
  const handlePointerMove = useCallback(
    (e: globalThis.PointerEvent) => {
      setDragState((prev) =>
        prev ? { ...prev, currentX: e.clientX, currentY: e.clientY } : null,
      );
    },
    [],
  );

  const handlePointerUp = useCallback(() => {
    setDragState((prev) => {
      if (!prev) return null;
      const { startDate, endDate, row } = getDragPreview(prev);
      updateActivity(prev.activityId, { startDate, endDate, row });
      return null;
    });
    document.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('pointerup', handlePointerUp);
  }, [getDragPreview, updateActivity, handlePointerMove]);

  const onDragStart = useCallback(
    (state: DragState) => {
      setDragState(state);
      if (!selectedActivityIds.includes(state.activityId)) {
        selectActivity(state.activityId);
      }
      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
    },
    [selectedActivityIds, selectActivity, handlePointerMove, handlePointerUp],
  );

  // Scroll handler for horizontal pan
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const delta = e.shiftKey ? e.deltaY : e.deltaX;
        const deltaMs = (delta / config.columnWidth) * config.unitMs;
        setViewStartDate(viewStartDate + deltaMs);
        e.preventDefault();
      }
    },
    [config, viewStartDate, setViewStartDate],
  );

  // Double-click to create activity
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || !activeProjectId) return;

      const relX = e.clientX - rect.left - SIDEBAR_WIDTH;
      const relY = e.clientY - rect.top - TIMELINE_HEADER_HEIGHT;

      if (relX < 0 || relY < 0) return;

      const dateMs = pixelToDate(relX, viewStartDate, zoom);
      const snapped = snapToGrid(dateMs, zoom, snapMs);
      const rowIdx = Math.min(Math.floor(relY / ROW_HEIGHT), rows.length - 1);
      const duration = getDefaultDuration(zoom);

      addActivity({
        projectId: activeProjectId,
        title: 'New Activity',
        startDate: snapped,
        endDate: snapped + duration,
        row: rowIdx,
        color: ACTIVITY_COLORS[rowIdx % ACTIVITY_COLORS.length],
        tags: [],
        dependsOn: [],
        isMilestone: false,
      });
    },
    [activeProjectId, viewStartDate, zoom, rows.length, addActivity, snapMs],
  );

  // Click on empty space to deselect
  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.grid) {
        clearSelection();
      }
    },
    [clearSelection],
  );

  // Today line
  const nowX = dateToPixel(Date.now(), viewStartDate, zoom) + SIDEBAR_WIDTH;

  // Render drag preview
  const preview = dragState ? getDragPreview(dragState) : null;

  return (
    <div
      ref={containerRef}
      className="relative flex-1 overflow-auto bg-background"
      onWheel={handleWheel}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Timeline header */}
      <Timeline
        totalWidth={totalWidth}
        viewStartMs={viewStartDate}
        viewEndMs={viewEndMs}
      />

      {/* Body: sidebar + grid */}
      <div className="relative flex" style={{ minHeight: gridHeight }}>
        <RowLabels />

        {/* Grid area */}
        <div className="relative flex-1" style={{ width: totalWidth }}>
          {/* Row lines */}
          {rows.map((_, i) => (
            <div
              key={i}
              data-grid="true"
              className="absolute left-0 right-0 border-b border-border/50"
              style={{ top: i * ROW_HEIGHT, height: ROW_HEIGHT }}
            />
          ))}

          {/* Vertical grid lines */}
          {Array.from({ length: visibleUnits }).map((_, i) => (
            <div
              key={i}
              className="absolute top-0 w-px bg-border/30"
              style={{
                left: i * config.columnWidth + SIDEBAR_WIDTH,
                height: gridHeight,
              }}
            />
          ))}

          {/* Today line */}
          {nowX > SIDEBAR_WIDTH && nowX < totalWidth + SIDEBAR_WIDTH && (
            <div
              className="absolute top-0 z-10 w-px bg-destructive/60"
              style={{ left: nowX, height: gridHeight }}
            >
              <span className="absolute -top-5 -translate-x-1/2 rounded bg-destructive px-1.5 py-0.5 text-[9px] font-medium text-white">
                Now
              </span>
            </div>
          )}

          {/* Dependency arrows (SVG overlay) */}
          <svg
            className="pointer-events-none absolute inset-0 z-[5]"
            style={{ width: totalWidth + SIDEBAR_WIDTH, height: gridHeight }}
          >
            {projectActivities.map((a) =>
              a.dependsOn.map((depId) => {
                const from = activityMap.get(depId);
                if (!from) return null;
                return (
                  <DependencyArrow
                    key={`${depId}-${a.id}`}
                    from={from}
                    to={a}
                    viewStartMs={viewStartDate}
                    zoom={zoom}
                  />
                );
              }),
            )}
          </svg>

          {/* Activity bars */}
          {projectActivities.map((a) => {
            const hasConflict = conflictIds.has(a.id);
            if (dragState && dragState.activityId === a.id && preview) {
              return (
                <ActivityBar
                  key={a.id}
                  activity={{
                    ...a,
                    startDate: preview.startDate,
                    endDate: preview.endDate,
                    row: preview.row,
                  }}
                  viewStartMs={viewStartDate}
                  onDragStart={onDragStart}
                  hasConflict={hasConflict}
                />
              );
            }
            return (
              <ActivityBar
                key={a.id}
                activity={a}
                viewStartMs={viewStartDate}
                onDragStart={onDragStart}
                hasConflict={hasConflict}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
