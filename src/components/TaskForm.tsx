import { forwardRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp, Flag, Plus, Tag } from 'lucide-react';
import { DEFAULT_CATEGORIES, Priority, TodoDraft } from '../types/todo';

interface TaskFormProps {
  onAdd: (draft: TodoDraft) => void;
  existingCategories: string[];
}

export const TaskForm = forwardRef<HTMLInputElement, TaskFormProps>(function TaskForm(
  { onAdd, existingCategories },
  titleInputRef,
) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [showDetails, setShowDetails] = useState(false);

  const categorySuggestions = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...existingCategories]),
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAdd({
      title: trimmed,
      notes,
      priority,
      dueDate: dueDate || null,
      category,
    });

    setTitle('');
    setNotes('');
    setPriority('medium');
    setDueDate('');
    setCategory('');
    setShowDetails(false);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} aria-label="Add new task">
      <div className="task-form-primary">
        <input
          ref={titleInputRef}
          type="text"
          className="task-title-input"
          placeholder="What needs to be done? (Press N to focus)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="New task title"
          maxLength={200}
        />

        <button
          type="button"
          className={`details-toggle-btn ${showDetails ? 'active' : ''}`}
          onClick={() => setShowDetails((prev) => !prev)}
          aria-expanded={showDetails}
          aria-controls="task-form-details"
          title="Add priority, due date, category, or notes"
        >
          <span>Details</span>
          {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <button
          type="submit"
          className="btn-primary add-btn"
          disabled={!title.trim()}
        >
          <Plus size={18} />
          <span>Add</span>
        </button>
      </div>

      {showDetails && (
        <div id="task-form-details" className="task-form-details">
          <div className="form-row-grid">
            <label className="field-group">
              <span className="field-label">
                <Flag size={13} /> Priority
              </span>
              <select
                className="field-control"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                aria-label="Task priority"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">
                <Calendar size={13} /> Due date
              </span>
              <input
                type="date"
                className="field-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                aria-label="Task due date"
              />
            </label>

            <label className="field-group">
              <span className="field-label">
                <Tag size={13} /> Category
              </span>
              <input
                type="text"
                list="category-suggestions"
                className="field-control"
                placeholder="e.g. Work, Personal"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Task category"
                maxLength={40}
              />
              <datalist id="category-suggestions">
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
              placeholder="Add optional context, links, or checklist details..."
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="Task notes"
              maxLength={1000}
            />
          </label>
        </div>
      )}
    </form>
  );
});
