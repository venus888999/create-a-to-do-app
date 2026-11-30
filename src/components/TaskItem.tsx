import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  GripVertical,
  Pencil,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_CATEGORIES, Priority, Todo, TodoDraft } from '../types/todo';
import { formatDueDate, getDueStatus } from '../utils/dates';

interface TaskItemProps {
  todo: Todo;
  canReorder: boolean;
  isFirst: boolean;
  isLast: boolean;
  existingCategories: string[];
  isDragTarget: boolean;
  onToggle: (id: string) => void;
  onUpdate: (id: string, updates: TodoDraft) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onSelectCategory: (category: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDrop: (targetId: string) => void;
  onDragEnd: () => void;
}

const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function TaskItem({
  todo,
  canReorder,
  isFirst,
  isLast,
  existingCategories,
  isDragTarget,
  onToggle,
  onUpdate,
  onDelete,
  onMove,
  onSelectCategory,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const [notes, setNotes] = useState(todo.notes);
  const [priority, setPriority] = useState<Priority>(todo.priority);
  const [dueDate, setDueDate] = useState(todo.dueDate ?? '');
  const [category, setCategory] = useState(todo.category);

  const editTitleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editTitleRef.current?.focus();
      editTitleRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setTitle(todo.title);
    setNotes(todo.notes);
    setPriority(todo.priority);
    setDueDate(todo.dueDate ?? '');
    setCategory(todo.category);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onUpdate(todo.id, {
      title,
      notes,
      priority,
      dueDate: dueDate || null,
      category,
    });
    setIsEditing(false);
  };

  const handleEditKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEditing();
    }
  };

  const categorySuggestions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories]),
  );

  const dueStatus = getDueStatus(todo.dueDate, todo.completed);
  const formattedDue = formatDueDate(todo.dueDate);

  if (isEditing) {
    return (
      <li className="task-item task-item-editing">
        <form onSubmit={handleSave} onKeyDown={handleEditKeyDown} className="edit-form">
          <input
            ref={editTitleRef}
            type="text"
            className="field-control edit-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Edit task title"
            maxLength={200}
            required
          />

          <div className="form-row-grid">
            <label className="field-group">
              <span className="field-label">Priority</span>
              <select
                className="field-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="Edit task priority"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Due date</span>
              <input
                type="date"
                className="field-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Edit task due date"
              />
            </label>

            <label className="field-group">
              <span className="field-label">Category</span>
              <input
                type="text"
                list={`edit-categories-${todo.id}`}
                className="field-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Optional category"
                aria-label="Edit task category"
                maxLength={40}
              />
              <datalist id={`edit-categories-${todo.id}`}>
                {categorySuggestions.map((cat) => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="field-group">
            <span className="field-label">Notes</span>
            <textarea
              className="field-control field-textarea"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes..."
              aria-label="Edit task notes"
              maxLength={1000}
            />
          </label>

          <div className="edit-actions">
            <button type="button" className="btn-secondary" onClick={cancelEditing}>
              <X size={15} />
              <span>Cancel</span>
            </button>
            <button type="submit" className="btn-primary" disabled={!title.trim()}>
              <Check size={15} />
              <span>Save</span>
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`task-item ${todo.completed ? 'is-completed' : ''} ${
        isDragTarget ? 'is-drag-target' : ''
      }`}
      draggable={canReorder}
      onDragStart={(e) => {
        if (!canReorder) return;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', todo.id);
        onDragStart(todo.id);
      }}
      onDragOver={(e) => {
        if (!canReorder) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        onDragOver(todo.id);
      }}
      onDrop={(e) => {
        if (!canReorder) return;
        e.preventDefault();
        onDrop(todo.id);
      }}
      onDragEnd={onDragEnd}
    >
      {canReorder && (
        <span
          className="drag-handle"
          aria-hidden="true"
          title="Drag to reorder"
        >
          <GripVertical size={16} />
        </span>
      )}

      <button
        type="button"
        role="checkbox"
        aria-checked={todo.completed}
        aria-label={
          todo.completed ? `Mark "${todo.title}" as active` : `Mark "${todo.title}" as completed`
        }
        className={`task-checkbox ${todo.completed ? 'checked' : ''} priority-ring-${todo.priority}`}
        onClick={() => onToggle(todo.id)}
      >
        {todo.completed && <Check size={13} strokeWidth={3} />}
      </button>

      <div className="task-content" onDoubleClick={startEditing}>
        <div className="task-title-line">
          <span className="task-title">{todo.title}</span>
        </div>

        {todo.notes && <p className="task-notes">{todo.notes}</p>}

        <div className="task-meta">
          <span className={`meta-badge priority-badge-${todo.priority}`}>
            {PRIORITY_LABELS[todo.priority]}
          </span>

          {formattedDue && (
            <span className={`meta-badge due-badge-${dueStatus}`}>
              <Calendar size={12} aria-hidden="true" />
              <span>
                {dueStatus === 'overdue' ? `Overdue · ${formattedDue}` : formattedDue}
              </span>
            </span>
          )}

          {todo.category && (
            <button
              type="button"
              className="meta-badge category-badge"
              onClick={() => onSelectCategory(todo.category)}
              title={`Filter by ${todo.category}`}
            >
              <Tag size={11} aria-hidden="true" />
              <span>{todo.category}</span>
            </button>
          )}
        </div>
      </div>

      <div className="task-actions">
        {canReorder && (
          <div className="reorder-buttons">
            <button
              type="button"
              className="action-btn"
              onClick={() => onMove(todo.id, 'up')}
              disabled={isFirst}
              aria-label={`Move "${todo.title}" up`}
              title="Move up"
            >
              <ArrowUp size={15} />
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={() => onMove(todo.id, 'down')}
              disabled={isLast}
              aria-label={`Move "${todo.title}" down`}
              title="Move down"
            >
              <ArrowDown size={15} />
            </button>
          </div>
        )}

        <button
          type="button"
          className="action-btn"
          onClick={startEditing}
          aria-label={`Edit "${todo.title}"`}
          title="Edit task"
        >
          <Pencil size={15} />
        </button>

        <button
          type="button"
          className="action-btn action-btn-danger"
          onClick={() => onDelete(todo.id)}
          aria-label={`Delete "${todo.title}"`}
          title="Delete task"
        >
          <Trash2 size={15} />
        </button>
      </div>
    </li>
  );
}
