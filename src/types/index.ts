export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface RecurrenceRule {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number; // e.g., every 2 days, every 3 weeks
  endDate?: number; // Optional end date for recurrence
}

export interface PomodoroSession {
  id: string;
  todoId: string;
  startTime: number;
  endTime?: number;
  type: 'work' | 'break';
  completed: boolean;
  duration: number; // in minutes (25 for work, 5 for break)
}

export interface SyncSettings {
  enabled: boolean;
  provider: 'google-drive' | null;
  config: {
    accessToken?: string;
    refreshToken?: string;
    fileId?: string;
  };
  lastSync?: number;
  autoSync: boolean;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
  dueDate?: number; // Optional due date timestamp
  subtasks: Subtask[]; // Array of subtasks
  recurrence?: RecurrenceRule; // Optional recurrence rule
  isRecurring: boolean; // Flag to indicate if this is a recurring task
  isSelected?: boolean; // Optional flag for keyboard navigation
  pomodoroSessions: PomodoroSession[]; // Pomodoro sessions for this task
  timeSpent: number; // Total time spent in minutes
  meta: {
    priority: 'low' | 'medium' | 'high';
    tags: string[];
  };
}

export type FilterType = 'all' | 'active' | 'completed';
export type PriorityType = 'low' | 'medium' | 'high';
export type SortType = 'createdAt' | 'dueDate' | 'priority' | 'alphabetical';
export type ViewType = 'list' | 'calendar';
