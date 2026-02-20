'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Plus,
  Trash2,
  Copy,
  Download,
  Sun,
  Moon,
  FolderPlus,
  ZoomIn,
  ZoomOut,
  Undo2,
  Redo2,
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';
import { useTheme } from '@/components/ThemeProvider';

interface Command {
  id: string;
  label: string;
  icon: React.ElementType;
  action: () => void;
  keywords?: string;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { resolved, setTheme } = useTheme();

  const {
    addProject,
    deleteActivities,
    duplicateActivity,
    undo,
    redo,
    activities,
    activeProjectId,
  } = useProjectStore();
  const {
    selectedActivityIds,
    clearSelection,
    zoom,
    setZoom,
    addRow,
  } = useViewStore();

  const commands = useMemo<Command[]>(
    () => [
      {
        id: 'new-project',
        label: 'New Project',
        icon: FolderPlus,
        action: () => {
          addProject('Untitled Project');
          onClose();
        },
        keywords: 'create project',
      },
      {
        id: 'add-row',
        label: 'Add Row',
        icon: Plus,
        action: () => {
          addRow('New Row');
          onClose();
        },
        keywords: 'new lane swimlane',
      },
      {
        id: 'delete-selected',
        label: 'Delete Selected Activities',
        icon: Trash2,
        action: () => {
          if (selectedActivityIds.length > 0) {
            deleteActivities(selectedActivityIds);
            clearSelection();
          }
          onClose();
        },
        keywords: 'remove',
      },
      {
        id: 'duplicate-selected',
        label: 'Duplicate Selected',
        icon: Copy,
        action: () => {
          selectedActivityIds.forEach((id) => duplicateActivity(id));
          onClose();
        },
        keywords: 'copy clone',
      },
      {
        id: 'undo',
        label: 'Undo',
        icon: Undo2,
        action: () => {
          undo();
          onClose();
        },
      },
      {
        id: 'redo',
        label: 'Redo',
        icon: Redo2,
        action: () => {
          redo();
          onClose();
        },
      },
      {
        id: 'zoom-in',
        label: 'Zoom In',
        icon: ZoomIn,
        action: () => {
          const levels = ['hour', 'day', 'week', 'month'] as const;
          const idx = levels.indexOf(zoom);
          if (idx > 0) setZoom(levels[idx - 1]);
          onClose();
        },
      },
      {
        id: 'zoom-out',
        label: 'Zoom Out',
        icon: ZoomOut,
        action: () => {
          const levels = ['hour', 'day', 'week', 'month'] as const;
          const idx = levels.indexOf(zoom);
          if (idx < levels.length - 1) setZoom(levels[idx + 1]);
          onClose();
        },
      },
      {
        id: 'toggle-theme',
        label: resolved === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        icon: resolved === 'dark' ? Sun : Moon,
        action: () => {
          setTheme(resolved === 'dark' ? 'light' : 'dark');
          onClose();
        },
        keywords: 'dark light theme mode',
      },
      {
        id: 'export-csv',
        label: 'Export as CSV',
        icon: Download,
        action: () => {
          const projectActs = activities.filter(
            (a) => a.projectId === activeProjectId,
          );
          const header = 'Title,Start,End,Row,Color\n';
          const csv =
            header +
            projectActs
              .map(
                (a) =>
                  `"${a.title}",${new Date(a.startDate).toISOString()},${new Date(a.endDate).toISOString()},${a.row},${a.color}`,
              )
              .join('\n');
          const blob = new Blob([csv], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'schedule.csv';
          link.click();
          URL.revokeObjectURL(url);
          onClose();
        },
        keywords: 'download export',
      },
    ],
    [
      addProject,
      addRow,
      deleteActivities,
      duplicateActivity,
      selectedActivityIds,
      clearSelection,
      undo,
      redo,
      zoom,
      setZoom,
      resolved,
      setTheme,
      activities,
      activeProjectId,
      onClose,
    ],
  );

  const filtered = query
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.keywords?.toLowerCase().includes(query.toLowerCase()),
      )
    : commands;

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Palette */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-lg border border-border bg-surface shadow-xl">
        <div className="flex items-center border-b border-border px-3">
          <Search size={15} className="shrink-0 text-muted-fg" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command..."
            className="flex-1 bg-transparent px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-fg"
          />
        </div>
        <div className="max-h-72 overflow-y-auto p-1">
          {filtered.map((cmd) => (
            <button
              key={cmd.id}
              onClick={cmd.action}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-hover"
            >
              <cmd.icon size={15} className="shrink-0 text-muted-fg" />
              {cmd.label}
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-fg">
              No commands found
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
