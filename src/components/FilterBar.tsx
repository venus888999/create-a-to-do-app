import { forwardRef } from 'react';
import { CheckCheck, Search, Trash2, X } from 'lucide-react';
import {
  FilterCriteria,
  PriorityFilter,
  SortOption,
  StatusFilter,
  TodoStats,
} from '../types/todo';

interface FilterBarProps {
  criteria: FilterCriteria;
  stats: TodoStats;
  categories: string[];
  onChangeCriteria: (patch: Partial<FilterCriteria>) => void;
  onToggleAll: () => void;
  onClearCompleted: () => void;
}

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export const FilterBar = forwardRef<HTMLInputElement, FilterBarProps>(function FilterBar(
  { criteria, stats, categories, onChangeCriteria, onToggleAll, onClearCompleted },
  searchInputRef,
) {
  const getCountForTab = (tab: StatusFilter) => {
    if (tab === 'all') return stats.total;
    if (tab === 'active') return stats.active;
    return stats.completed;
  };

  const allCompleted = stats.total > 0 && stats.active === 0;

  return (
    <section className="filter-bar" aria-label="Filter and sort tasks">
      <div className="filter-top-row">
        <div className="status-tabs" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((tab) => {
            const isSelected = criteria.status === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`status-tab ${isSelected ? 'active' : ''}`}
                onClick={() => onChangeCriteria({ status: tab.value })}
              >
                <span>{tab.label}</span>
                <span className="tab-count">{getCountForTab(tab.value)}</span>
              </button>
            );
          })}
        </div>

        <div className="bulk-actions">
          {stats.total > 0 && (
            <button
              type="button"
              className="ghost-btn"
              onClick={onToggleAll}
              title={allCompleted ? 'Mark all tasks as active' : 'Mark all tasks as completed'}
            >
              <CheckCheck size={15} />
              <span>{allCompleted ? 'Uncheck all' : 'Complete all'}</span>
            </button>
          )}
          {stats.completed > 0 && (
            <button
              type="button"
              className="ghost-btn ghost-btn-danger"
              onClick={onClearCompleted}
            >
              <Trash2 size={15} />
              <span>Clear completed</span>
            </button>
          )}
        </div>
      </div>

      <div className="filter-controls-row">
        <div className="search-wrapper">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            placeholder="Search tasks... (/)"
            value={criteria.search}
            onChange={(e) => onChangeCriteria({ search: e.target.value })}
            aria-label="Search tasks"
          />
          {criteria.search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onChangeCriteria({ search: '' })}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="select-controls">
          <select
            className="filter-select"
            value={criteria.priority}
            onChange={(e) =>
              onChangeCriteria({ priority: e.target.value as PriorityFilter })
            }
            aria-label="Filter by priority"
          >
            <option value="all">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>

          {categories.length > 0 && (
            <select
              className="filter-select"
              value={criteria.category}
              onChange={(e) => onChangeCriteria({ category: e.target.value })}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          )}

          <select
            className="filter-select"
            value={criteria.sortBy}
            onChange={(e) =>
              onChangeCriteria({ sortBy: e.target.value as SortOption })
            }
            aria-label="Sort tasks"
          >
            <option value="manual">Manual order</option>
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="newest">Newest first</option>
          </select>
        </div>
      </div>
    </section>
  );
});
