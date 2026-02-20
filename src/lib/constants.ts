import type { ZoomLevel } from './types';

export const ACTIVITY_COLORS = [
  '#2563eb',
  '#dc2626',
  '#16a34a',
  '#ca8a04',
  '#9333ea',
  '#ea580c',
  '#0891b2',
  '#be185d',
];

export const ROW_HEIGHT = 48;
export const TIMELINE_HEADER_HEIGHT = 40;
export const SIDEBAR_WIDTH = 200;
export const TOOLBAR_HEIGHT = 48;
export const MIN_ACTIVITY_WIDTH = 20;

export const MS_PER_HOUR = 3_600_000;
export const MS_PER_DAY = 86_400_000;
export const MS_PER_WEEK = 604_800_000;

export const ZOOM_CONFIG: Record<
  ZoomLevel,
  { columnWidth: number; unitMs: number; snapMs: number; label: string }
> = {
  hour: {
    columnWidth: 80,
    unitMs: MS_PER_HOUR,
    snapMs: 15 * 60_000,
    label: 'Hour',
  },
  day: {
    columnWidth: 120,
    unitMs: MS_PER_DAY,
    snapMs: MS_PER_HOUR,
    label: 'Day',
  },
  week: {
    columnWidth: 180,
    unitMs: MS_PER_WEEK,
    snapMs: MS_PER_DAY,
    label: 'Week',
  },
  month: {
    columnWidth: 200,
    unitMs: MS_PER_DAY * 30,
    snapMs: MS_PER_DAY,
    label: 'Month',
  },
};

export const MAX_UNDO_HISTORY = 50;
