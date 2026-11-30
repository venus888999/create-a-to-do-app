import { FilterCriteria, Priority, Todo, TodoDraft, TodoStats } from '../types/todo';
import { getDueStatus } from './dates';

const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function createTodo(draft: TodoDraft): Todo {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `todo-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  return {
    id,
    title: draft.title.trim(),
    notes: (draft.notes ?? '').trim(),
    completed: false,
    priority: draft.priority ?? 'medium',
    dueDate: draft.dueDate || null,
    category: (draft.category ?? '').trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function filterAndSortTodos(todos: Todo[], criteria: FilterCriteria): Todo[] {
  const query = criteria.search.trim().toLowerCase();

  const filtered = todos.filter((todo) => {
    if (criteria.status === 'active' && todo.completed) return false;
    if (criteria.status === 'completed' && !todo.completed) return false;
    if (criteria.priority !== 'all' && todo.priority !== criteria.priority) return false;
    if (criteria.category !== 'all' && todo.category !== criteria.category) return false;

    if (query) {
      const haystack = `${todo.title} ${todo.notes} ${todo.category}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  if (criteria.sortBy === 'manual') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    // Keep completed tasks after active tasks in automatic sort modes unless viewing completed only
    if (criteria.status === 'all' && a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (criteria.sortBy === 'priority') {
      const rankDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      if (rankDiff !== 0) return rankDiff;
      return b.createdAt.localeCompare(a.createdAt);
    }

    if (criteria.sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate) {
        return -1;
      } else if (b.dueDate) {
        return 1;
      }
      return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    }

    // newest
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function computeTodoStats(todos: Todo[], referenceDate: Date = new Date()): TodoStats {
  const total = todos.length;
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;

  for (const todo of todos) {
    if (todo.completed) {
      completed += 1;
    } else {
      const dueStatus = getDueStatus(todo.dueDate, false, referenceDate);
      if (dueStatus === 'overdue') overdue += 1;
      if (dueStatus === 'today') dueToday += 1;
    }
  }

  const active = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    active,
    completed,
    overdue,
    dueToday,
    completionRate,
  };
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function getAvailableCategories(todos: Todo[]): string[] {
  const unique = new Set<string>();
  for (const todo of todos) {
    if (todo.category.trim()) {
      unique.add(todo.category.trim());
    }
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}
