export type DueStatus = 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'none';

/**
 * Returns local calendar date string in YYYY-MM-DD format.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a local Date at midnight (00:00:00).
 */
export function parseLocalDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

/**
 * Determines the due status of a task relative to referenceDate (defaults to today).
 */
export function getDueStatus(
  dueDate: string | null,
  completed: boolean,
  referenceDate: Date = new Date(),
): DueStatus {
  if (!dueDate) return 'none';
  const parsed = parseLocalDate(dueDate);
  if (!parsed) return 'none';

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const diffDays = Math.round((parsed.getTime() - today.getTime()) / 86_400_000);

  if (diffDays < 0) return completed ? 'upcoming' : 'overdue';
  if (diffDays === 0) return 'today';
  if (diffDays === 1) return 'tomorrow';
  return 'upcoming';
}

/**
 * Formats a YYYY-MM-DD date string into a concise human-readable label.
 */
export function formatDueDate(
  dueDate: string | null,
  referenceDate: Date = new Date(),
): string {
  if (!dueDate) return '';
  const parsed = parseLocalDate(dueDate);
  if (!parsed) return dueDate;

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  const diffDays = Math.round((parsed.getTime() - today.getTime()) / 86_400_000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const sameYear = parsed.getFullYear() === today.getFullYear();
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

export function formatHeaderDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
