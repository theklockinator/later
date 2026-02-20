'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { startOfDay } from 'date-fns';
import type { Project, Activity } from '@/lib/types';
import { ACTIVITY_COLORS, MAX_UNDO_HISTORY, MS_PER_DAY } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface Snapshot {
  projects: Project[];
  activities: Activity[];
  activeProjectId: string | null;
}

interface ProjectStore extends Snapshot {
  _past: Snapshot[];
  _future: Snapshot[];

  addProject: (name: string) => string;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string) => void;

  addActivity: (activity: Omit<Activity, 'id'>) => string;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  deleteActivities: (ids: string[]) => void;
  duplicateActivity: (id: string) => string | null;

  undo: () => void;
  redo: () => void;
}

const today = startOfDay(new Date()).getTime();

const defaultProject: Project = {
  id: 'default',
  name: 'My Project',
  createdAt: today,
  updatedAt: today,
};

const defaultActivities: Activity[] = [
  {
    id: 'a1',
    projectId: 'default',
    title: 'Research & Planning',
    startDate: today,
    endDate: today + 3 * MS_PER_DAY,
    row: 0,
    color: ACTIVITY_COLORS[0],
    tags: [],
    dependsOn: [],
    isMilestone: false,
  },
  {
    id: 'a2',
    projectId: 'default',
    title: 'Design',
    startDate: today + 2 * MS_PER_DAY,
    endDate: today + 6 * MS_PER_DAY,
    row: 1,
    color: ACTIVITY_COLORS[4],
    tags: [],
    dependsOn: ['a1'],
    isMilestone: false,
  },
  {
    id: 'a3',
    projectId: 'default',
    title: 'Development',
    startDate: today + 5 * MS_PER_DAY,
    endDate: today + 12 * MS_PER_DAY,
    row: 2,
    color: ACTIVITY_COLORS[2],
    tags: [],
    dependsOn: ['a2'],
    isMilestone: false,
  },
  {
    id: 'a4',
    projectId: 'default',
    title: 'Testing',
    startDate: today + 10 * MS_PER_DAY,
    endDate: today + 14 * MS_PER_DAY,
    row: 3,
    color: ACTIVITY_COLORS[5],
    tags: [],
    dependsOn: ['a3'],
    isMilestone: false,
  },
  {
    id: 'a5',
    projectId: 'default',
    title: 'Launch',
    startDate: today + 14 * MS_PER_DAY,
    endDate: today + 14 * MS_PER_DAY,
    row: 3,
    color: ACTIVITY_COLORS[1],
    tags: [],
    dependsOn: ['a4'],
    isMilestone: true,
  },
];

function takeSnapshot(state: ProjectStore): Snapshot {
  return {
    projects: state.projects,
    activities: state.activities,
    activeProjectId: state.activeProjectId,
  };
}

export const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: [defaultProject],
      activities: defaultActivities,
      activeProjectId: 'default',
      _past: [],
      _future: [],

      addProject: (name) => {
        const id = generateId();
        const now = Date.now();
        set((s) => ({
          ...pushHistory(s),
          projects: [
            ...s.projects,
            { id, name, createdAt: now, updatedAt: now },
          ],
          activeProjectId: id,
        }));
        return id;
      },

      updateProject: (id, updates) => {
        set((s) => ({
          ...pushHistory(s),
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p,
          ),
        }));
      },

      deleteProject: (id) => {
        set((s) => {
          const remaining = s.projects.filter((p) => p.id !== id);
          return {
            ...pushHistory(s),
            projects: remaining,
            activities: s.activities.filter((a) => a.projectId !== id),
            activeProjectId:
              s.activeProjectId === id
                ? remaining[0]?.id ?? null
                : s.activeProjectId,
          };
        });
      },

      setActiveProject: (id) => set({ activeProjectId: id }),

      addActivity: (activity) => {
        const id = generateId();
        set((s) => ({
          ...pushHistory(s),
          activities: [...s.activities, { ...activity, id }],
        }));
        return id;
      },

      updateActivity: (id, updates) => {
        set((s) => ({
          ...pushHistory(s),
          activities: s.activities.map((a) =>
            a.id === id ? { ...a, ...updates } : a,
          ),
        }));
      },

      deleteActivity: (id) => {
        set((s) => ({
          ...pushHistory(s),
          activities: s.activities.filter((a) => a.id !== id),
        }));
      },

      deleteActivities: (ids) => {
        const idSet = new Set(ids);
        set((s) => ({
          ...pushHistory(s),
          activities: s.activities.filter((a) => !idSet.has(a.id)),
        }));
      },

      duplicateActivity: (id) => {
        const activity = get().activities.find((a) => a.id === id);
        if (!activity) return null;
        const newId = generateId();
        const offset = MS_PER_DAY;
        set((s) => ({
          ...pushHistory(s),
          activities: [
            ...s.activities,
            {
              ...activity,
              id: newId,
              title: `${activity.title} (copy)`,
              startDate: activity.startDate + offset,
              endDate: activity.endDate + offset,
              dependsOn: [],
            },
          ],
        }));
        return newId;
      },

      undo: () => {
        const { _past } = get();
        if (_past.length === 0) return;
        const previous = _past[_past.length - 1];
        set((s) => ({
          ...previous,
          _past: s._past.slice(0, -1),
          _future: [takeSnapshot(s), ...s._future],
        }));
      },

      redo: () => {
        const { _future } = get();
        if (_future.length === 0) return;
        const next = _future[0];
        set((s) => ({
          ...next,
          _past: [...s._past, takeSnapshot(s)],
          _future: s._future.slice(1),
        }));
      },
    }),
    {
      name: 'later-projects',
      partialize: (state) => ({
        projects: state.projects,
        activities: state.activities,
        activeProjectId: state.activeProjectId,
      }),
    },
  ),
);

function pushHistory(state: ProjectStore): Pick<ProjectStore, '_past' | '_future'> {
  return {
    _past: [...state._past.slice(-(MAX_UNDO_HISTORY - 1)), takeSnapshot(state)],
    _future: [],
  };
}
