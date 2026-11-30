import { Priority, ThemeMode, Todo } from '../types/todo';
import { parseLocalDate } from './dates';

export const TODOS_STORAGE_KEY = 'taskflow.todos.v1';
export const THEME_STORAGE_KEY = 'taskflow.theme.v1';

const VALID_PRIORITIES: ReadonlySet<Priority> = new Set(['low', 'medium', 'high']);

export function isValidTodo(value: unknown): value is Todo {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || item.id.trim().length === 0) return false;
  if (typeof item.title !== 'string' || item.title.trim().length === 0) return false;
  if (typeof item.completed !== 'boolean') return false;
  if (typeof item.priority !== 'string' || !VALID_PRIORITIES.has(item.priority as Priority)) {
    return false;
  }
  if (item.dueDate !== null && (typeof item.dueDate !== 'string' || !parseLocalDate(item.dueDate))) {
    return false;
  }
  if (typeof item.notes !== 'string') return false;
  if (typeof item.category !== 'string') return false;
  if (typeof item.createdAt !== 'string' || typeof item.updatedAt !== 'string') return false;
  return true;
}

export function normalizeImportedTodos(raw: unknown): Todo[] | null {
  if (!Array.isArray(raw)) return null;
  const now = new Date().toISOString();
  const normalized: Todo[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') return null;
    const obj = entry as Record<string, unknown>;
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    if (!title) return null;

    const priority: Priority =
      typeof obj.priority === 'string' && VALID_PRIORITIES.has(obj.priority as Priority)
        ? (obj.priority as Priority)
        : 'medium';

    const dueDate =
      typeof obj.dueDate === 'string' && parseLocalDate(obj.dueDate) ? obj.dueDate : null;

    normalized.push({
      id:
        typeof obj.id === 'string' && obj.id.trim().length > 0
          ? obj.id.trim()
          : crypto.randomUUID(),
      title,
      notes: typeof obj.notes === 'string' ? obj.notes.trim() : '',
      completed: Boolean(obj.completed),
      priority,
      dueDate,
      category: typeof obj.category === 'string' ? obj.category.trim() : '',
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
      updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : now,
    });
  }

  return normalized;
}

export function loadTodos(): Todo[] {
  try {
    const raw = window.localStorage.getItem(TODOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidTodo);
  } catch {
    return [];
  }
}

export function saveTodos(todos: Todo[]): void {
  try {
    window.localStorage.setItem(TODOS_STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function loadTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
  } catch {
    // Fallback to light
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}
