'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Trash2, Copy, Diamond } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { formatActivityDates } from '@/lib/dates';
import { ColorPicker } from './ColorPicker';
import type { Activity } from '@/lib/types';

export function ActivityDetail() {
  const { activities, updateActivity, deleteActivity, duplicateActivity } =
    useProjectStore();
  const { selectedActivityIds, clearSelection } = useViewStore();
  const panelRef = useRef<HTMLDivElement>(null);

  if (selectedActivityIds.length !== 1) return null;

  const activity = activities.find((a) => a.id === selectedActivityIds[0]);
  if (!activity) return null;

  return (
    <div
      ref={panelRef}
      className="absolute right-4 top-16 z-30 w-72 rounded-lg border border-border bg-surface p-4 shadow-lg"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-fg uppercase">
          Activity
        </h3>
        <button
          onClick={clearSelection}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-fg hover:text-foreground"
        >
          <X size={14} />
        </button>
      </div>

      <TitleEditor activity={activity} />

      <p className="mt-2 text-xs text-muted-fg">
        {formatActivityDates(activity.startDate, activity.endDate)}
      </p>

      <div className="mt-4">
        <label className="mb-1.5 block text-[10px] font-medium tracking-wider text-muted-fg uppercase">
          Color
        </label>
        <ColorPicker
          value={activity.color}
          onChange={(color) => updateActivity(activity.id, { color })}
        />
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        <button
          onClick={() => {
            updateActivity(activity.id, {
              isMilestone: !activity.isMilestone,
            });
          }}
          className={`inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors ${
            activity.isMilestone
              ? 'bg-accent/10 text-accent'
              : 'text-muted-fg hover:bg-surface-hover hover:text-foreground'
          }`}
        >
          <Diamond size={12} />
          Milestone
        </button>
      </div>

      <div className="mt-4 flex gap-1.5 border-t border-border pt-3">
        <button
          onClick={() => {
            duplicateActivity(activity.id);
          }}
          className="inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <Copy size={12} />
          Duplicate
        </button>
        <button
          onClick={() => {
            deleteActivity(activity.id);
            clearSelection();
          }}
          className="inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs text-muted-fg transition-colors hover:bg-surface-hover hover:text-destructive"
        >
          <Trash2 size={12} />
          Delete
        </button>
      </div>
    </div>
  );
}

function TitleEditor({ activity }: { activity: Activity }) {
  const { updateActivity } = useProjectStore();
  const [value, setValue] = useState(activity.title);
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setValue(activity.title);
  }, [activity.title]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    if (value.trim() && value !== activity.title) {
      updateActivity(activity.id, { title: value.trim() });
    } else {
      setValue(activity.title);
    }
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setValue(activity.title);
            setEditing(false);
          }
        }}
        className="w-full bg-transparent text-sm font-semibold text-foreground outline-none"
      />
    );
  }

  return (
    <p
      className="cursor-text text-sm font-semibold text-foreground"
      onDoubleClick={() => setEditing(true)}
    >
      {activity.title}
    </p>
  );
}
