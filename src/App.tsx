import { useEffect, useMemo, useRef, useState } from 'react';
import { EmptyState } from './components/EmptyState';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { Toast } from './components/Toast';
import { useTheme } from './hooks/useTheme';
import { useTodos } from './hooks/useTodos';
import { FilterCriteria } from './types/todo';
import { getLocalDateString } from './utils/dates';
import {
  computeTodoStats,
  filterAndSortTodos,
  getAvailableCategories,
} from './utils/todoUtils';

const INITIAL_CRITERIA: FilterCriteria = {
  status: 'all',
  priority: 'all',
  category: 'all',
  search: '',
  sortBy: 'manual',
};

export function App() {
  const {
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
  } = useTodos();

  const { theme, toggleTheme } = useTheme();
  const [criteria, setCriteria] = useState<FilterCriteria>(INITIAL_CRITERIA);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const taskInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => getAvailableCategories(todos), [todos]);
  const stats = useMemo(() => computeTodoStats(todos), [todos]);

  const effectiveCriteria = useMemo<FilterCriteria>(() => {
    if (criteria.category !== 'all' && !categories.includes(criteria.category)) {
      return { ...criteria, category: 'all' };
    }
    return criteria;
  }, [criteria, categories]);

  const visibleTodos = useMemo(
    () => filterAndSortTodos(todos, effectiveCriteria),
    [todos, effectiveCriteria],
  );

  const isFiltered =
    effectiveCriteria.priority !== 'all' ||
    effectiveCriteria.category !== 'all' ||
    effectiveCriteria.search.trim().length > 0;

  const canReorder =
    effectiveCriteria.sortBy === 'manual' &&
    effectiveCriteria.status === 'all' &&
    !isFiltered;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (isEditable) return;

      if (event.key === '/') {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        taskInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleChangeCriteria = (patch: Partial<FilterCriteria>) => {
    setCriteria((prev) => ({ ...prev, ...patch }));
  };

  const handleResetFilters = () => {
    setCriteria((prev) => ({
      ...INITIAL_CRITERIA,
      sortBy: prev.sortBy,
    }));
  };

  const handleExport = () => {
    const json = exportTodosJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow-tasks-${getLocalDateString()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSelectCategory = (category: string) => {
    setCriteria((prev) => ({
      ...prev,
      category: prev.category === category ? 'all' : category,
    }));
  };

  const handleDrop = (targetId: string) => {
    if (draggedId && draggedId !== targetId) {
      reorderByIds(draggedId, targetId);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header
          stats={stats}
          theme={theme}
          onToggleTheme={toggleTheme}
          onExport={handleExport}
          onImport={importTodosJson}
        />

        <main className="app-main">
          <TaskForm
            ref={taskInputRef}
            onAdd={addTodo}
            existingCategories={categories}
          />

          <FilterBar
            ref={searchInputRef}
            criteria={effectiveCriteria}
            stats={stats}
            categories={categories}
            onChangeCriteria={handleChangeCriteria}
            onToggleAll={toggleAll}
            onClearCompleted={clearCompleted}
          />

          {visibleTodos.length === 0 ? (
            <EmptyState
              hasAnyTasks={todos.length > 0}
              isFiltered={isFiltered}
              statusFilter={effectiveCriteria.status}
              onResetFilters={handleResetFilters}
            />
          ) : (
            <ul className="task-list" aria-label="Task list">
              {visibleTodos.map((todo, index) => (
                <TaskItem
                  key={todo.id}
                  todo={todo}
                  canReorder={canReorder}
                  isFirst={index === 0}
                  isLast={index === visibleTodos.length - 1}
                  existingCategories={categories}
                  isDragTarget={dragOverId === todo.id && draggedId !== todo.id}
                  onToggle={toggleTodo}
                  onUpdate={updateTodo}
                  onDelete={deleteTodo}
                  onMove={moveTodo}
                  onSelectCategory={handleSelectCategory}
                  onDragStart={setDraggedId}
                  onDragOver={setDragOverId}
                  onDrop={handleDrop}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                />
              ))}
            </ul>
          )}
        </main>

        <footer className="app-footer">
          <span>Double-click any task to edit · Tasks are saved automatically in your browser</span>
        </footer>
      </div>

      <Toast toast={toast} onUndo={undo} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
