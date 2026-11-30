import { useRef } from 'react';
import { CheckSquare, Download, Moon, Sun, Upload } from 'lucide-react';
import { ThemeMode, TodoStats } from '../types/todo';
import { formatHeaderDate } from '../utils/dates';

interface HeaderProps {
  stats: TodoStats;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExport: () => void;
  onImport: (jsonText: string) => void;
}

export function Header({ stats, theme, onToggleTheme, onExport, onImport }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      onImport(text);
    } finally {
      // Reset input so re-importing the same file triggers onChange
      event.target.value = '';
    }
  };

  return (
    <header className="app-header">
      <div className="header-top">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <CheckSquare size={22} strokeWidth={2.25} />
          </div>
          <div>
            <h1 className="brand-title">Taskflow</h1>
            <p className="header-date">{formatHeaderDate()}</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onExport}
            disabled={stats.total === 0}
            aria-label="Export tasks as JSON"
            title="Export tasks as JSON"
          >
            <Download size={18} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Import tasks from JSON"
            title="Import tasks from JSON"
          >
            <Upload size={18} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Import tasks JSON file"
          />

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </div>

      {stats.total > 0 && (
        <div className="progress-card" aria-label="Task completion summary">
          <div className="progress-meta">
            <span className="progress-headline">
              <strong>{stats.completed}</strong> of <strong>{stats.total}</strong> completed
            </span>
            <div className="progress-badges">
              {stats.overdue > 0 && (
                <span className="stat-pill stat-pill-danger">
                  {stats.overdue} overdue
                </span>
              )}
              {stats.dueToday > 0 && (
                <span className="stat-pill stat-pill-accent">
                  {stats.dueToday} due today
                </span>
              )}
              <span className="progress-percent">{stats.completionRate}%</span>
            </div>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Completion progress"
          >
            <div
              className="progress-fill"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
