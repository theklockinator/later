'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Diamond } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { dateToPixel } from '@/lib/dates';
import { ROW_HEIGHT, MIN_ACTIVITY_WIDTH, SIDEBAR_WIDTH } from '@/lib/constants';
import type { Activity, DragState } from '@/lib/types';

interface ActivityBarProps {
  activity: Activity;
  viewStartMs: number;
  onDragStart: (state: DragState) => void;
  hasConflict?: boolean;
}

export function ActivityBar({
  activity,
  viewStartMs,
  onDragStart,
  hasConflict = false,
}: ActivityBarProps) {
  const { selectedActivityIds, selectActivity, zoom } = useViewStore();
  const { updateActivity } = useProjectStore();
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(activity.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const isSelected = selectedActivityIds.includes(activity.id);

  useEffect(() => {
    if (editingTitle) inputRef.current?.select();
  }, [editingTitle]);

  const x = dateToPixel(activity.startDate, viewStartMs, zoom) + SIDEBAR_WIDTH;
  const w = dateToPixel(activity.endDate, viewStartMs, zoom) + SIDEBAR_WIDTH - x;
  const y = activity.row * ROW_HEIGHT;
  const barWidth = Math.max(w, MIN_ACTIVITY_WIDTH);

  const commitTitle = () => {
    setEditingTitle(false);
    if (titleValue.trim() && titleValue !== activity.title) {
      updateActivity(activity.id, { title: titleValue.trim() });
    } else {
      setTitleValue(activity.title);
    }
  };

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, type: DragState['type']) => {
      e.stopPropagation();
      e.preventDefault();
      onDragStart({
        activityId: activity.id,
        type,
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
        originalActivity: { ...activity },
      });
    },
    [activity, onDragStart],
  );

  if (activity.isMilestone) {
    return (
      <div
        className="absolute flex items-center justify-center"
        style={{
          left: x - 10,
          top: y + (ROW_HEIGHT - 24) / 2,
          width: 24,
          height: 24,
        }}
        onClick={(e) => {
          e.stopPropagation();
          selectActivity(activity.id, e.shiftKey);
        }}
        onPointerDown={(e) => handlePointerDown(e, 'move')}
      >
        <Diamond
          size={20}
          fill={activity.color}
          color={activity.color}
          className={`transition-transform ${isSelected ? 'scale-125' : ''}`}
        />
        <span
          className="absolute left-7 whitespace-nowrap text-[10px] font-medium text-foreground"
          onDoubleClick={(e) => {
            e.stopPropagation();
            setEditingTitle(true);
          }}
        >
          {editingTitle ? (
            <input
              ref={inputRef}
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setTitleValue(activity.title);
                  setEditingTitle(false);
                }
              }}
              className="w-24 bg-transparent outline-none"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            activity.title
          )}
        </span>
      </div>
    );
  }

  return (
    <div
      className="group absolute flex cursor-grab items-center overflow-hidden active:cursor-grabbing"
      style={{
        left: x,
        top: y + 6,
        width: barWidth,
        height: ROW_HEIGHT - 12,
        backgroundColor: activity.color,
        borderRadius: 4,
        boxShadow: isSelected
          ? `0 0 0 2px var(--background), 0 0 0 4px ${activity.color}`
          : hasConflict
            ? `0 0 0 2px var(--background), 0 0 0 3px var(--destructive)`
            : undefined,
        opacity: hasConflict ? 0.85 : 1,
      }}
      onClick={(e) => {
        e.stopPropagation();
        selectActivity(activity.id, e.shiftKey);
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setEditingTitle(true);
      }}
      onPointerDown={(e) => handlePointerDown(e, 'move')}
    >
      {/* Resize left handle */}
      <div
        className="absolute left-0 top-0 bottom-0 z-10 w-1.5 cursor-col-resize opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-60"
        style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
        onPointerDown={(e) => handlePointerDown(e, 'resize-left')}
      />

      {/* Content */}
      <div className="flex-1 truncate px-2.5">
        {editingTitle ? (
          <input
            ref={inputRef}
            value={titleValue}
            onChange={(e) => setTitleValue(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') {
                setTitleValue(activity.title);
                setEditingTitle(false);
              }
            }}
            className="w-full bg-transparent text-xs font-medium text-white outline-none"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          />
        ) : (
          <span className="text-xs font-medium text-white select-none">
            {activity.title}
          </span>
        )}
      </div>

      {/* Resize right handle */}
      <div
        className="absolute right-0 top-0 bottom-0 z-10 w-1.5 cursor-col-resize opacity-0 transition-opacity hover:opacity-100 group-hover:opacity-60"
        style={{ backgroundColor: 'rgba(0,0,0,0.3)' }}
        onPointerDown={(e) => handlePointerDown(e, 'resize-right')}
      />
    </div>
  );
}
