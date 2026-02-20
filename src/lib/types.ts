export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface Activity {
  id: string;
  projectId: string;
  title: string;
  startDate: number;
  endDate: number;
  row: number;
  color: string;
  tags: string[];
  dependsOn: string[];
  isMilestone: boolean;
}

export type ZoomLevel = 'hour' | 'day' | 'week' | 'month';

export interface Row {
  id: string;
  label: string;
}

export interface DragState {
  activityId: string;
  type: 'move' | 'resize-left' | 'resize-right';
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  originalActivity: Activity;
}
