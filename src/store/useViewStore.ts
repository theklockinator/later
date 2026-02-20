'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ZoomLevel, Row } from '@/lib/types';
import { getDefaultViewStart } from '@/lib/dates';
import { ZOOM_CONFIG as ZOOM_CONFIG_REF } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface ViewStore {
  zoom: ZoomLevel;
  viewStartDate: number;
  selectedActivityIds: string[];
  rows: Row[];
  filterText: string;
  filterColor: string | null;
  customSnapMs: Record<ZoomLevel, number | null>;

  setZoom: (zoom: ZoomLevel) => void;
  setViewStartDate: (date: number) => void;
  scrollViewBy: (deltaPixels: number) => void;

  setCustomSnapMs: (zoom: ZoomLevel, ms: number | null) => void;

  selectActivity: (id: string, multi?: boolean) => void;
  toggleSelectActivity: (id: string) => void;
  clearSelection: () => void;
  setSelection: (ids: string[]) => void;

  addRow: (label: string) => string;
  updateRow: (id: string, label: string) => void;
  deleteRow: (id: string) => void;
  reorderRows: (fromIndex: number, toIndex: number) => void;

  setFilterText: (text: string) => void;
  setFilterColor: (color: string | null) => void;
}

const defaultRows: Row[] = [
  { id: 'r0', label: 'Planning' },
  { id: 'r1', label: 'Design' },
  { id: 'r2', label: 'Development' },
  { id: 'r3', label: 'QA & Launch' },
];

export const useViewStore = create<ViewStore>()(
  persist(
    (set, get) => ({
      zoom: 'day' as ZoomLevel,
      viewStartDate: getDefaultViewStart('day'),
      selectedActivityIds: [],
      rows: defaultRows,
      filterText: '',
      filterColor: null,
      customSnapMs: {
        hour: null,
        day: null,
        week: null,
        month: null,
      },

      setZoom: (zoom) => {
        set({ zoom, viewStartDate: getDefaultViewStart(zoom) });
      },

      setViewStartDate: (date) => set({ viewStartDate: date }),

      scrollViewBy: (deltaPixels) => {
        const { zoom, viewStartDate } = get();
        const config = ZOOM_CONFIG_REF[zoom];
        const deltaMs = (deltaPixels / config.columnWidth) * config.unitMs;
        set({ viewStartDate: viewStartDate + deltaMs });
      },

      setCustomSnapMs: (zoom, ms) => {
        set((s) => ({
          customSnapMs: { ...s.customSnapMs, [zoom]: ms },
        }));
      },

      selectActivity: (id, multi) => {
        set((s) => {
          if (multi) {
            return s.selectedActivityIds.includes(id)
              ? s
              : { selectedActivityIds: [...s.selectedActivityIds, id] };
          }
          return { selectedActivityIds: [id] };
        });
      },

      toggleSelectActivity: (id) => {
        set((s) => {
          if (s.selectedActivityIds.includes(id)) {
            return {
              selectedActivityIds: s.selectedActivityIds.filter((i) => i !== id),
            };
          }
          return { selectedActivityIds: [...s.selectedActivityIds, id] };
        });
      },

      clearSelection: () => set({ selectedActivityIds: [] }),

      setSelection: (ids) => set({ selectedActivityIds: ids }),

      addRow: (label) => {
        const id = generateId();
        set((s) => ({ rows: [...s.rows, { id, label }] }));
        return id;
      },

      updateRow: (id, label) => {
        set((s) => ({
          rows: s.rows.map((r) => (r.id === id ? { ...r, label } : r)),
        }));
      },

      deleteRow: (id) => {
        set((s) => ({ rows: s.rows.filter((r) => r.id !== id) }));
      },

      reorderRows: (fromIndex, toIndex) => {
        set((s) => {
          const rows = [...s.rows];
          const [moved] = rows.splice(fromIndex, 1);
          rows.splice(toIndex, 0, moved);
          return { rows };
        });
      },

      setFilterText: (text) => set({ filterText: text }),
      setFilterColor: (color) => set({ filterColor: color }),
    }),
    {
      name: 'later-view',
      partialize: (state) => ({
        zoom: state.zoom,
        rows: state.rows,
        customSnapMs: state.customSnapMs,
      }),
    },
  ),
);
