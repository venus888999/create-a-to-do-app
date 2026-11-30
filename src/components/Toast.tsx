import { RotateCcw, X } from 'lucide-react';
import { ToastMessage } from '../hooks/useTodos';

interface ToastProps {
  toast: ToastMessage | null;
  onUndo: () => void;
  onDismiss: () => void;
}

export function Toast({ toast, onUndo, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className={`toast ${toast.tone === 'error' ? 'toast-error' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="toast-message">{toast.message}</span>
      <div className="toast-actions">
        {toast.canUndo && (
          <button type="button" className="toast-undo-btn" onClick={onUndo}>
            <RotateCcw size={14} />
            <span>Undo</span>
          </button>
        )}
        <button
          type="button"
          className="toast-close-btn"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
