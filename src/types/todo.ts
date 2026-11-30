export type Priority = 'low' | 'medium' | 'high';

export type StatusFilter = 'all' | 'active' | 'completed';

export type PriorityFilter = 'all' | Priority;

export type SortOption = 'manual' | 'dueDate' | 'priority' | 'newest';

export type ThemeMode = 'light' | 'dark';

export interface Todo {
  id: string;
  title: string;
  notes: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD
  category: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface TodoDraft {
  title: string;
  notes?: string;
  priority?: Priority;
  dueDate?: string | null;
  category?: string;
}

export interface TodoStats {
  total: number;
  active: number;
  completed: number;
  overdue: number;
  dueToday: number;
  completionRate: number;
}

export interface FilterCriteria {
  status: StatusFilter;
  priority: PriorityFilter;
  category: string; // 'all' or category name
  search: string;
  sortBy: SortOption;
}

export const DEFAULT_CATEGORIES = ['Personal', 'Work', 'Errands', 'Health', 'Learning'] as const;
