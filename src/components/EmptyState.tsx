import { CheckCircle2, FilterX, ListTodo } from 'lucide-react';

interface EmptyStateProps {
  hasAnyTasks: boolean;
  isFiltered: boolean;
  statusFilter: 'all' | 'active' | 'completed';
  onResetFilters: () => void;
}

export function EmptyState({
  hasAnyTasks,
  isFiltered,
  statusFilter,
  onResetFilters,
}: EmptyStateProps) {
  if (!hasAnyTasks) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <ListTodo size={32} strokeWidth={1.6} />
        </div>
        <h2 className="empty-title">No tasks yet</h2>
        <p className="empty-description">
          Add your first task above to start organizing your day. Use Details to set
          priorities, due dates, categories, and notes.
        </p>
      </div>
    );
  }

  if (statusFilter === 'active' && !isFiltered) {
    return (
      <div className="empty-state">
        <div className="empty-icon empty-icon-success" aria-hidden="true">
          <CheckCircle2 size={32} strokeWidth={1.6} />
        </div>
        <h2 className="empty-title">All caught up!</h2>
        <p className="empty-description">
          Every task is completed. Enjoy the clear list or add something new.
        </p>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <FilterX size={32} strokeWidth={1.6} />
      </div>
      <h2 className="empty-title">No matching tasks</h2>
      <p className="empty-description">
        Try adjusting your search or filter settings to find what you&apos;re looking for.
      </p>
      <button type="button" className="btn-secondary" onClick={onResetFilters}>
        Reset filters
      </button>
    </div>
  );
}
