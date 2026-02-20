'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, RotateCcw } from 'lucide-react';
import { useViewStore } from '@/store/useViewStore';
import { ZOOM_CONFIG, MS_PER_HOUR, MS_PER_DAY } from '@/lib/constants';
import type { ZoomLevel } from '@/lib/types';

const SNAP_OPTIONS: Record<ZoomLevel, { label: string; value: number }[]> = {
  hour: [
    { label: '5 minutes', value: 5 * 60_000 },
    { label: '15 minutes (Default)', value: 15 * 60_000 },
    { label: '30 minutes', value: 30 * 60_000 },
    { label: '1 hour', value: MS_PER_HOUR },
  ],
  day: [
    { label: '15 minutes', value: 15 * 60_000 },
    { label: '30 minutes', value: 30 * 60_000 },
    { label: '1 hour (Default)', value: MS_PER_HOUR },
    { label: '6 hours', value: 6 * MS_PER_HOUR },
    { label: '12 hours', value: 12 * MS_PER_HOUR },
    { label: '1 day', value: MS_PER_DAY },
  ],
  week: [
    { label: '1 hour', value: MS_PER_HOUR },
    { label: '6 hours', value: 6 * MS_PER_HOUR },
    { label: '12 hours', value: 12 * MS_PER_HOUR },
    { label: '1 day (Default)', value: MS_PER_DAY },
  ],
  month: [
    { label: '1 day (Default)', value: MS_PER_DAY },
    { label: '1 week', value: 7 * MS_PER_DAY },
  ],
};

export default function SettingsPage() {
  const router = useRouter();
  const { customSnapMs, setCustomSnapMs } = useViewStore();

  const handleReset = () => {
    (Object.keys(ZOOM_CONFIG) as ZoomLevel[]).forEach((z) => {
      setCustomSnapMs(z, null);
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center gap-4 border-b border-border bg-surface px-4">
        <button
          onClick={() => router.back()}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
          title="Back"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-sm font-semibold text-foreground">Settings</h1>
        <div className="flex-1" />
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground"
        >
          <RotateCcw size={14} />
          Reset Defaults
        </button>
      </header>

      {/* Content */}
      <main className="mx-auto w-full max-w-2xl flex-1 p-6">
        <section className="space-y-8">
          <div>
            <h2 className="text-lg font-medium text-foreground">Dragging & Snapping</h2>
            <p className="mt-1 text-sm text-muted-fg">
              Customize how activities snap to the grid when dragging and resizing.
            </p>
          </div>

          <div className="space-y-6">
            {(Object.keys(ZOOM_CONFIG) as ZoomLevel[]).map((level) => (
              <div key={level} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-foreground capitalize">
                  {ZOOM_CONFIG[level].label} Zoom Snapping
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {SNAP_OPTIONS[level].map((option) => {
                    const isSelected =
                      (customSnapMs[level] === null &&
                        option.value === ZOOM_CONFIG[level].snapMs) ||
                      customSnapMs[level] === option.value;

                    return (
                      <button
                        key={option.value}
                        onClick={() => {
                          const isDefaultValue = option.value === ZOOM_CONFIG[level].snapMs;
                          setCustomSnapMs(level, isDefaultValue ? null : option.value);
                        }}
                        className={`rounded-md border p-2 text-center text-xs transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-surface text-muted-fg hover:border-border-hover hover:bg-surface-hover hover:text-foreground'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
