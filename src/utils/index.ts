import type { Todo, PriorityType, SortType, Subtask, RecurrenceRule } from '../types';

// Date utilities
export const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

// ✅ Format: Friday, September 5, 2025 at 4:30 PM
export const formatDateTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  });
};
// Output: Friday, September 5, 2025 at 4:30 PM


export const formatDateTimeLocal = (timestamp: number): string => {
  return new Date(timestamp).toISOString().slice(0, 16);
};

export const isOverdue = (dueDate: number): boolean => {
  return dueDate < Date.now();
};

export const isDueSoon = (dueDate: number): boolean => {
  const now = Date.now();
  const oneHour = 60 * 60 * 1000;
  return dueDate > now && dueDate <= now + oneHour;
};

// Priority utilities
export const getPriorityColor = (priority: PriorityType): string => {
  switch (priority) {
    case 'high':
      return '#ef4444'; // red
    case 'medium':
      return '#f59e0b'; // amber
    case 'low':
      return '#10b981'; // emerald
    default:
      return '#6b7280'; // gray
  }
};

export const getPriorityOrder = (priority: PriorityType): number => {
  switch (priority) {
    case 'high':
      return 3;
    case 'medium':
      return 2;
    case 'low':
      return 1;
    default:
      return 0;
  }
};

// Sorting utilities
export const sortTodos = (todos: Todo[], sortBy: SortType): Todo[] => {
  const sorted = [...todos];
  
  switch (sortBy) {
    case 'priority':
      return sorted.sort((a, b) => {
        const aPriority = getPriorityOrder(a.meta.priority);
        const bPriority = getPriorityOrder(b.meta.priority);
        return bPriority - aPriority; // High to low
      });
    
    case 'dueDate':
      return sorted.sort((a, b) => {
        // Put todos without due dates at the end
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate - b.dueDate; // Earliest first
      });
    
    case 'alphabetical':
      return sorted.sort((a, b) => a.text.localeCompare(b.text));
    
    case 'createdAt':
    default:
      return sorted.sort((a, b) => b.createdAt - a.createdAt); // Newest first
  }
};

// Tag utilities
export const parseTagsFromText = (text: string): { cleanText: string; tags: string[] } => {
  const tagRegex = /#(\w+)/g;
  const tags: string[] = [];
  let match;
  
  while ((match = tagRegex.exec(text)) !== null) {
    tags.push(match[1].toLowerCase());
  }
  
  const cleanText = text.replace(tagRegex, '').trim().replace(/\s+/g, ' ');
  
  return { cleanText, tags };
};

export const formatTagsForDisplay = (tags: string[]): string => {
  return tags.map(tag => `#${tag}`).join(' ');
};

// Subtask utilities
export const calculateSubtaskProgress = (subtasks: Subtask[]): number => {
  if (!subtasks || subtasks.length === 0) return 0;
  const completedCount = subtasks.filter(task => task.completed).length;
  return (completedCount / subtasks.length) * 100;
};

export const areAllSubtasksCompleted = (subtasks: Subtask[]): boolean => {
  return subtasks && subtasks.length > 0 && subtasks.every(task => task.completed);
};

// Recurring task utilities
export const calculateNextDueDate = (currentDueDate: number, recurrence: RecurrenceRule): number => {
  const current = new Date(currentDueDate);
  const next = new Date(current);
  
  switch (recurrence.type) {
    case 'daily':
      next.setDate(current.getDate() + recurrence.interval);
      break;
    case 'weekly':
      next.setDate(current.getDate() + (recurrence.interval * 7));
      break;
    case 'monthly':
      next.setMonth(current.getMonth() + recurrence.interval);
      break;
  }
  
  return next.getTime();
};

export const shouldCreateNextRecurrence = (todo: Todo): boolean => {
  if (!todo.isRecurring || !todo.recurrence || !todo.dueDate || !todo.completed) {
    return false;
  }
  
  // Check if recurrence has ended
  if (todo.recurrence.endDate && Date.now() > todo.recurrence.endDate) {
    return false;
  }
  
  return true;
};

export const createNextRecurringTodo = (todo: Todo): Todo | null => {
  if (!shouldCreateNextRecurrence(todo)) {
    return null;
  }
  
  const nextDueDate = calculateNextDueDate(todo.dueDate!, todo.recurrence!);
  const now = Date.now();
  
  return {
    ...todo,
    id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
    completed: false,
    createdAt: now,
    updatedAt: now,
    dueDate: nextDueDate,
    subtasks: todo.subtasks.map(subtask => ({
      ...subtask,
      id: `${now}-${Math.random().toString(36).substr(2, 9)}`,
      completed: false,
      createdAt: now,
    })),
  };
};

export const formatRecurrenceRule = (recurrence: RecurrenceRule): string => {
  const intervalText = recurrence.interval === 1 ? '' : `every ${recurrence.interval} `;
  
  switch (recurrence.type) {
    case 'daily':
      return `${intervalText}${recurrence.interval === 1 ? 'Daily' : 'days'}`;
    case 'weekly':
      return `${intervalText}${recurrence.interval === 1 ? 'Weekly' : 'weeks'}`;
    case 'monthly':
      return `${intervalText}${recurrence.interval === 1 ? 'Monthly' : 'months'}`;
  }
};

// Progress utilities
export const getOverallProgress = (todo: Todo): number => {
  const subtasks = todo.subtasks || [];
  
  if (subtasks.length === 0) {
    return todo.completed ? 100 : 0;
  }
  
  const subtaskProgress = calculateSubtaskProgress(subtasks);
  const mainTaskWeight = 0.2; // Main task completion is 20% of overall progress
  const subtaskWeight = 0.8; // Subtasks are 80% of overall progress
  
  return (todo.completed ? mainTaskWeight * 100 : 0) + (subtaskWeight * subtaskProgress);
};
