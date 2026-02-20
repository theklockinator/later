'use client';

import {
  ZoomIn,
  ZoomOut,
  Undo2,
  Redo2,
  Search,
  Download,
  Plus,
  Command,
  Settings,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { ZOOM_CONFIG } from '@/lib/constants';
import type { ZoomLevel } from '@/lib/types';

const zoomLevels: ZoomLevel[] = ['hour', 'day', 'week', 'month'];

export function Toolbar({
  onOpenCommandPalette,
}: {
  onOpenCommandPalette: () => void;
}) {
  const { zoom, setZoom, filterText, setFilterText } = useViewStore();
  const { undo, redo, _past, _future } = useProjectStore();
  const router = useRouter();

  const zoomIdx = zoomLevels.indexOf(zoom);
  const canZoomIn = zoomIdx > 0;
  const canZoomOut = zoomIdx < zoomLevels.length - 1;

  return (
    <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border bg-surface px-3">
      <span className="mr-2 text-sm font-semibold tracking-tight text-foreground">
        Later
      </span>

      <div className="mx-2 h-4 w-px bg-border" />

      {/* Zoom controls */}
      <button
        onClick={() => canZoomIn && setZoom(zoomLevels[zoomIdx - 1])}
        disabled={!canZoomIn}
        className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        title="Zoom in"
      >
        <ZoomIn size={15} />
      </button>
      <span className="min-w-[52px] text-center text-xs font-medium text-muted-fg">
        {ZOOM_CONFIG[zoom].label}
      </span>
      <button
        onClick={() => canZoomOut && setZoom(zoomLevels[zoomIdx + 1])}
        disabled={!canZoomOut}
        className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        title="Zoom out"
      >
        <ZoomOut size={15} />
      </button>

      <div className="mx-2 h-4 w-px bg-border" />

      {/* Undo / Redo */}
      <button
        onClick={undo}
        disabled={_past.length === 0}
        className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        title="Undo (Ctrl+Z)"
      >
        <Undo2 size={15} />
      </button>
      <button
        onClick={redo}
        disabled={_future.length === 0}
        className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-30"
        title="Redo (Ctrl+Shift+Z)"
      >
        <Redo2 size={15} />
      </button>

      <div className="mx-2 h-4 w-px bg-border" />

      {/* Filter */}
      <div className="relative flex items-center">
        <Search size={13} className="absolute left-2 text-muted-fg" />
        <input
          type="text"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="Filter..."
          className="h-7 w-36 rounded bg-muted pl-7 pr-2 text-xs text-foreground outline-none placeholder:text-muted-fg focus:ring-1 focus:ring-ring"
        />
      </div>

      <div className="flex-1" />

      {/* Right side actions */}
      <button
        onClick={onOpenCommandPalette}
        className="inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
        title="Command palette (⌘K)"
      >
        <Command size={13} />
        <span className="hidden sm:inline">⌘K</span>
      </button>

      <button
        onClick={() => router.push('/app/settings')}
        className="inline-flex h-7 w-7 items-center justify-center rounded text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
        title="Settings"
      >
        <Settings size={15} />
      </button>

      <ThemeToggle />
    </div>
  );
}
