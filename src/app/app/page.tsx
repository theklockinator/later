'use client';

import { useState, useEffect } from 'react';
import { Toolbar } from '@/components/gantt/Toolbar';
import { GanttChart } from '@/components/gantt/GanttChart';
import { Minimap } from '@/components/gantt/Minimap';
import { ProjectSelector } from '@/components/gantt/ProjectSelector';
import { ActivityDetail } from '@/components/gantt/ActivityDetail';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

export default function AppPage() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useKeyboardShortcuts({
    onOpenCommandPalette: () => setCommandPaletteOpen(true),
  });

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-sm text-muted-fg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top bar */}
      <div className="flex items-center border-b border-border bg-surface">
        <div className="flex flex-1 items-center">
          <Toolbar
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          />
        </div>
      </div>

      {/* Project selector bar */}
      <div className="flex h-9 shrink-0 items-center border-b border-border bg-surface px-3">
        <ProjectSelector />
      </div>

      {/* Minimap */}
      <Minimap containerWidth={typeof window !== 'undefined' ? window.innerWidth : 1200} />

      {/* Main Gantt area */}
      <div className="relative flex-1 overflow-hidden">
        <GanttChart />
        <ActivityDetail />
      </div>

      {/* Command palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
}
