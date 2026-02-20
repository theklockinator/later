import {
  startOfDay,
  startOfHour,
  startOfWeek,
  startOfMonth,
  addHours,
  addDays,
  addWeeks,
  addMonths,
  format,
  eachHourOfInterval,
  eachDayOfInterval,
  eachWeekOfInterval,
  eachMonthOfInterval,
} from 'date-fns';
import { ZOOM_CONFIG } from './constants';
import type { ZoomLevel } from './types';

export function dateToPixel(
  dateMs: number,
  viewStartMs: number,
  zoom: ZoomLevel,
): number {
  const config = ZOOM_CONFIG[zoom];
  const diffMs = dateMs - viewStartMs;
  return (diffMs / config.unitMs) * config.columnWidth;
}

export function pixelToDate(
  pixel: number,
  viewStartMs: number,
  zoom: ZoomLevel,
): number {
  const config = ZOOM_CONFIG[zoom];
  const ms = (pixel / config.columnWidth) * config.unitMs;
  return viewStartMs + ms;
}

export function snapToGrid(
  dateMs: number,
  zoom: ZoomLevel,
  customSnapMs?: number | null,
): number {
  const snapMs = customSnapMs ?? ZOOM_CONFIG[zoom].snapMs;
  return Math.round(dateMs / snapMs) * snapMs;
}

export function getTimelineTicks(
  viewStartMs: number,
  viewEndMs: number,
  zoom: ZoomLevel,
): { date: Date; label: string }[] {
  const start = new Date(viewStartMs);
  const end = new Date(viewEndMs);

  switch (zoom) {
    case 'hour':
      return eachHourOfInterval({ start: startOfHour(start), end }).map(
        (d) => ({
          date: d,
          label: format(d, 'HH:mm'),
        }),
      );
    case 'day':
      return eachDayOfInterval({ start: startOfDay(start), end }).map((d) => ({
        date: d,
        label: format(d, 'MMM d'),
      }));
    case 'week':
      return eachWeekOfInterval({ start: startOfWeek(start), end }).map(
        (d) => ({
          date: d,
          label: format(d, 'MMM d'),
        }),
      );
    case 'month':
      return eachMonthOfInterval({ start: startOfMonth(start), end }).map(
        (d) => ({
          date: d,
          label: format(d, 'MMM yyyy'),
        }),
      );
  }
}

export function getDefaultViewStart(zoom: ZoomLevel): number {
  const now = new Date();
  switch (zoom) {
    case 'hour':
      return startOfHour(now).getTime() - 2 * ZOOM_CONFIG.hour.unitMs;
    case 'day':
      return startOfDay(now).getTime() - 2 * ZOOM_CONFIG.day.unitMs;
    case 'week':
      return startOfWeek(now).getTime() - ZOOM_CONFIG.week.unitMs;
    case 'month':
      return startOfMonth(now).getTime() - ZOOM_CONFIG.month.unitMs;
  }
}

export function getDefaultDuration(zoom: ZoomLevel): number {
  switch (zoom) {
    case 'hour':
      return ZOOM_CONFIG.hour.unitMs * 2;
    case 'day':
      return ZOOM_CONFIG.day.unitMs * 3;
    case 'week':
      return ZOOM_CONFIG.week.unitMs;
    case 'month':
      return ZOOM_CONFIG.month.unitMs;
  }
}

export function addUnits(date: Date, count: number, zoom: ZoomLevel): Date {
  switch (zoom) {
    case 'hour':
      return addHours(date, count);
    case 'day':
      return addDays(date, count);
    case 'week':
      return addWeeks(date, count);
    case 'month':
      return addMonths(date, count);
  }
}

export function formatActivityDates(
  startMs: number,
  endMs: number,
): string {
  const start = new Date(startMs);
  const end = new Date(endMs);
  return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`;
}
