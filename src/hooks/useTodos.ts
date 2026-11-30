import { useCallback, useEffect, useRef, useState } from 'react';
import { Todo, TodoDraft } from '../types/todo';
import { loadTodos, normalizeImportedTodos, saveTodos } from '../utils/storage';
import { createTodo, reorderList } from '../utils/todoUtils';

export interface ToastMessage {
  id: number;
  message: string;
  canUndo: boolean;
  tone?: 'info' | 'error';
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>(() => loadTodos());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const todosRef = useRef<Todo[]>(todos);
  todosRef.current = todos;

  const undoSnapshotRef = useRef<Todo[] | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveTodos(todos);
  }, [todos]);

  const showToast = useCallback(
    (message: string, options?: { undoSnapshot?: Todo[]; tone?: 'info' | 'error' }) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }

      undoSnapshotRef.current = options?.undoSnapshot ?? null;
      setToast({
        id: Date.now(),
        message,
        canUndo: Boolean(options?.undoSnapshot),
        tone: options?.tone ?? 'info',
      });

      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        undoSnapshotRef.current = null;
        toastTimerRef.current = null;
      }, 6000);
    },
    [],
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    undoSnapshotRef.current = null;
    setToast(null);
  }, []);

  const undo = useCallback(() => {
    const snapshot = undoSnapshotRef.current;
    if (!snapshot) return;
    setTodos(snapshot);
    dismissToast();
  }, [dismissToast]);

  const addTodo = useCallback((draft: TodoDraft): Todo | null => {
    if (!draft.title.trim()) return null;
    const created = createTodo(draft);
    setTodos((prev) => [created, ...prev]);
    return created;
  }, []);

  const toggleTodo = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed, updatedAt: now } : todo,
      ),
    );
  }, []);

  const updateTodo = useCallback((id: string, updates: TodoDraft) => {
    const title = updates.title.trim();
    if (!title) return;
    const now = new Date().toISOString();
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? {
              ...todo,
              title,
              notes: (updates.notes ?? todo.notes).trim(),
              priority: updates.priority ?? todo.priority,
              dueDate: updates.dueDate !== undefined ? updates.dueDate || null : todo.dueDate,
              category: (updates.category ?? todo.category).trim(),
              updatedAt: now,
            }
          : todo,
      ),
    );
  }, []);

  const deleteTodo = useCallback(
    (id: string) => {
      const current = todosRef.current;
      const target = current.find((t) => t.id === id);
      if (!target) return;
      setTodos((prev) => prev.filter((t) => t.id !== id));
      showToast(`Deleted "${target.title}"`, { undoSnapshot: current });
    },
    [showToast],
  );

  const clearCompleted = useCallback(() => {
    const current = todosRef.current;
    const completedCount = current.filter((t) => t.completed).length;
    if (completedCount === 0) return;
    setTodos((prev) => prev.filter((t) => !t.completed));
    showToast(
      `Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}`,
      { undoSnapshot: current },
    );
  }, [showToast]);

  const toggleAll = useCallback(() => {
    const now = new Date().toISOString();
    setTodos((prev) => {
      if (prev.length === 0) return prev;
      const shouldComplete = prev.some((t) => !t.completed);
      return prev.map((t) => ({ ...t, completed: shouldComplete, updatedAt: now }));
    });
  }, []);

  const reorderByIds = useCallback((draggedId: string, targetId: string) => {
    if (draggedId === targetId) return;
    setTodos((prev) => {
      const fromIndex = prev.findIndex((t) => t.id === draggedId);
      const toIndex = prev.findIndex((t) => t.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return prev;
      return reorderList(prev, fromIndex, toIndex);
    });
  }, []);

  const moveTodo = useCallback((id: string, direction: 'up' | 'down') => {
    setTodos((prev) => {
      const index = prev.findIndex((t) => t.id === id);
      if (index === -1) return prev;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      return reorderList(prev, index, targetIndex);
    });
  }, []);

  const exportTodosJson = useCallback(() => {
    return JSON.stringify(todosRef.current, null, 2);
  }, []);

  const importTodosJson = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed: unknown = JSON.parse(jsonText);
        const normalized = normalizeImportedTodos(parsed);
        if (!normalized) {
          showToast('Invalid JSON format. Expected an array of tasks.', { tone: 'error' });
          return false;
        }
        const previous = todosRef.current;
        setTodos(normalized);
        showToast(`Imported ${normalized.length} ${normalized.length === 1 ? 'task' : 'tasks'}`, {
          undoSnapshot: previous,
        });
        return true;
      } catch {
        showToast('Could not parse file. Please choose a valid JSON backup.', { tone: 'error' });
        return false;
      }
    },
    [showToast],
  );

  return {
    todos,
    toast,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    clearCompleted,
    toggleAll,
    reorderByIds,
    moveTodo,
    exportTodosJson,
    importTodosJson,
    undo,
    dismissToast,
  };
}
