'use client';

import { useEffect } from 'react';
import { useProjectStore } from '@/store/useProjectStore';
import { useViewStore } from '@/store/useViewStore';

export function useKeyboardShortcuts({
  onOpenCommandPalette,
}: {
  onOpenCommandPalette: () => void;
}) {
  const { undo, redo, deleteActivities, duplicateActivity } =
    useProjectStore();
  const { selectedActivityIds, clearSelection } = useViewStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable;

      // Command palette: Cmd+K / Ctrl+K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenCommandPalette();
        return;
      }

      if (isInput) return;

      // Undo: Cmd+Z / Ctrl+Z
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Redo: Cmd+Shift+Z / Ctrl+Shift+Z
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        redo();
        return;
      }

      // Delete: Backspace / Delete
      if (
        (e.key === 'Backspace' || e.key === 'Delete') &&
        selectedActivityIds.length > 0
      ) {
        e.preventDefault();
        deleteActivities(selectedActivityIds);
        clearSelection();
        return;
      }

      // Duplicate: Cmd+D / Ctrl+D
      if ((e.metaKey || e.ctrlKey) && e.key === 'd') {
        e.preventDefault();
        selectedActivityIds.forEach((id) => duplicateActivity(id));
        return;
      }

      // Escape: Deselect
      if (e.key === 'Escape') {
        clearSelection();
        return;
      }

      // Select all: Cmd+A / Ctrl+A
      if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
        e.preventDefault();
        const { activities, activeProjectId } = useProjectStore.getState();
        const ids = activities
          .filter((a) => a.projectId === activeProjectId)
          .map((a) => a.id);
        useViewStore.getState().setSelection(ids);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [
    undo,
    redo,
    deleteActivities,
    duplicateActivity,
    selectedActivityIds,
    clearSelection,
    onOpenCommandPalette,
  ]);
}
