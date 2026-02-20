'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Trash2 } from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';

export function ProjectSelector() {
  const {
    projects,
    activeProjectId,
    setActiveProject,
    addProject,
    deleteProject,
    updateProject,
  } = useProjectStore();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const active = projects.find((p) => p.id === activeProjectId);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setEditingId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (editingId) inputRef.current?.focus();
  }, [editingId]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded px-2 py-1 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
      >
        {active?.name ?? 'Select Project'}
        <ChevronDown size={14} className="text-muted-fg" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-lg border border-border bg-surface shadow-lg">
          <div className="max-h-64 overflow-y-auto p-1">
            {projects.map((p) => (
              <div
                key={p.id}
                className={`group flex items-center rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-surface-hover ${
                  p.id === activeProjectId
                    ? 'bg-accent/10 text-foreground'
                    : 'text-muted-fg'
                }`}
              >
                {editingId === p.id ? (
                  <input
                    ref={inputRef}
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => {
                      if (editValue.trim()) {
                        updateProject(p.id, { name: editValue.trim() });
                      }
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (editValue.trim()) {
                          updateProject(p.id, { name: editValue.trim() });
                        }
                        setEditingId(null);
                      }
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 bg-transparent text-foreground outline-none"
                  />
                ) : (
                  <span
                    className="flex-1 cursor-pointer truncate"
                    onClick={() => {
                      setActiveProject(p.id);
                      setOpen(false);
                    }}
                    onDoubleClick={() => {
                      setEditingId(p.id);
                      setEditValue(p.name);
                    }}
                  >
                    {p.name}
                  </span>
                )}
                {projects.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteProject(p.id);
                    }}
                    className="ml-1 hidden h-5 w-5 items-center justify-center rounded text-muted-fg hover:text-destructive group-hover:flex"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="border-t border-border p-1">
            <button
              onClick={() => {
                const id = addProject('Untitled Project');
                setActiveProject(id);
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <Plus size={14} />
              New Project
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
