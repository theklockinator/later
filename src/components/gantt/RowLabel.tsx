'use client';

import { useState, useRef, useEffect } from 'react';
import { Plus, X } from 'lucide-react';
import { useViewStore } from '@/store/useViewStore';
import { ROW_HEIGHT, SIDEBAR_WIDTH } from '@/lib/constants';
import type { Row } from '@/lib/types';

function RowLabelItem({ row }: { row: Row }) {
  const { updateRow, deleteRow, rows } = useViewStore();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(row.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commit = () => {
    setEditing(false);
    if (value.trim() && value !== row.label) {
      updateRow(row.id, value.trim());
    } else {
      setValue(row.label);
    }
  };

  return (
    <div
      className="group flex items-center border-b border-border px-3"
      style={{ height: ROW_HEIGHT }}
    >
      {editing ? (
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setValue(row.label);
              setEditing(false);
            }
          }}
          className="w-full bg-transparent text-xs font-medium text-foreground outline-none"
        />
      ) : (
        <span
          className="flex-1 cursor-text truncate text-xs font-medium text-muted-fg"
          onDoubleClick={() => setEditing(true)}
        >
          {row.label}
        </span>
      )}
      {rows.length > 1 && (
        <button
          onClick={() => deleteRow(row.id)}
          className="ml-1 hidden h-5 w-5 items-center justify-center rounded text-muted-fg hover:text-destructive group-hover:flex"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );
}

export function RowLabels() {
  const { rows, addRow } = useViewStore();

  return (
    <div
      className="sticky left-0 z-10 shrink-0 border-r border-border bg-surface"
      style={{ width: SIDEBAR_WIDTH }}
    >
      {rows.map((row) => (
        <RowLabelItem key={row.id} row={row} />
      ))}
      <button
        onClick={() => addRow('New Row')}
        className="flex h-8 w-full items-center gap-1.5 px-3 text-[10px] font-medium text-muted-fg transition-colors hover:text-foreground"
      >
        <Plus size={12} />
        Add row
      </button>
    </div>
  );
}
