import { describe, expect, it } from 'vitest';
import { FilterCriteria, Todo } from '../types/todo';
import { formatDueDate, getDueStatus, getLocalDateString, parseLocalDate } from '../utils/dates';
import { loadTodos, normalizeImportedTodos, saveTodos } from '../utils/storage';
import {
  computeTodoStats,
  createTodo,
  filterAndSortTodos,
  getAvailableCategories,
  reorderList,
} from '../utils/todoUtils';

describe('date utilities', () => {
  const refDate = new Date(2026, 10, 30); // 2026-11-30

  it('formats and parses local YYYY-MM-DD dates safely', () => {
    expect(getLocalDateString(refDate)).toBe('2026-11-30');
    const parsed = parseLocalDate('2026-11-30');
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(10);
    expect(parsed?.getDate()).toBe(30);
    expect(parseLocalDate('2026-02-30')).toBeNull();
    expect(parseLocalDate('not-a-date')).toBeNull();
  });

  it('classifies due statuses accurately', () => {
    expect(getDueStatus('2026-11-29', false, refDate)).toBe('overdue');
    expect(getDueStatus('2026-11-29', true, refDate)).toBe('upcoming');
    expect(getDueStatus('2026-11-30', false, refDate)).toBe('today');
    expect(getDueStatus('2026-12-01', false, refDate)).toBe('tomorrow');
    expect(getDueStatus('2026-12-10', false, refDate)).toBe('upcoming');
    expect(getDueStatus(null, false, refDate)).toBe('none');
  });

  it('produces friendly relative date labels', () => {
    expect(formatDueDate('2026-11-30', refDate)).toBe('Today');
    expect(formatDueDate('2026-12-01', refDate)).toBe('Tomorrow');
    expect(formatDueDate('2026-11-29', refDate)).toBe('Yesterday');
    expect(formatDueDate(null, refDate)).toBe('');
  });
});

describe('todo utilities', () => {
  const refDate = new Date(2026, 10, 30);
  const sampleTodos: Todo[] = [
    {
      id: '1',
      title: 'Finish quarterly report',
      notes: 'Include revenue charts',
      completed: false,
      priority: 'high',
      dueDate: '2026-11-29',
      category: 'Work',
      createdAt: '2026-11-20T10:00:00.000Z',
      updatedAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: '2',
      title: 'Buy groceries',
      notes: 'Milk and bread',
      completed: true,
      priority: 'low',
      dueDate: '2026-11-30',
      category: 'Errands',
      createdAt: '2026-11-25T10:00:00.000Z',
      updatedAt: '2026-11-25T10:00:00.000Z',
    },
    {
      id: '3',
      title: 'Book dentist appointment',
      notes: '',
      completed: false,
      priority: 'medium',
      dueDate: '2026-11-30',
      category: 'Health',
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-28T10:00:00.000Z',
    },
  ];

  const baseCriteria: FilterCriteria = {
    status: 'all',
    priority: 'all',
    category: 'all',
    search: '',
    sortBy: 'manual',
  };

  it('creates a trimmed todo with defaults', () => {
    const todo = createTodo({ title: '  Walk the dog  ' });
    expect(todo.title).toBe('Walk the dog');
    expect(todo.priority).toBe('medium');
    expect(todo.completed).toBe(false);
    expect(todo.dueDate).toBeNull();
  });

  it('filters by status, priority, category, and search text', () => {
    expect(filterAndSortTodos(sampleTodos, { ...baseCriteria, status: 'active' })).toHaveLength(2);
    expect(filterAndSortTodos(sampleTodos, { ...baseCriteria, status: 'completed' })).toHaveLength(
      1,
    );
    expect(filterAndSortTodos(sampleTodos, { ...baseCriteria, priority: 'high' })).toHaveLength(1);
    expect(filterAndSortTodos(sampleTodos, { ...baseCriteria, category: 'Health' })).toHaveLength(
      1,
    );
    expect(filterAndSortTodos(sampleTodos, { ...baseCriteria, search: 'revenue' })).toHaveLength(1);
  });

  it('sorts by priority, due date, and newest while keeping completed last in all view', () => {
    const byPriority = filterAndSortTodos(sampleTodos, { ...baseCriteria, sortBy: 'priority' });
    expect(byPriority.map((t) => t.id)).toEqual(['1', '3', '2']);

    const byNewest = filterAndSortTodos(sampleTodos, { ...baseCriteria, sortBy: 'newest' });
    expect(byNewest.map((t) => t.id)).toEqual(['3', '1', '2']);

    const byDueDate = filterAndSortTodos(sampleTodos, { ...baseCriteria, sortBy: 'dueDate' });
    expect(byDueDate.map((t) => t.id)).toEqual(['1', '3', '2']);
  });

  it('computes accurate stats and categories', () => {
    const stats = computeTodoStats(sampleTodos, refDate);
    expect(stats).toEqual({
      total: 3,
      active: 2,
      completed: 1,
      overdue: 1,
      dueToday: 1,
      completionRate: 33,
    });
    expect(getAvailableCategories(sampleTodos)).toEqual(['Errands', 'Health', 'Work']);
  });

  it('reorders list items safely', () => {
    expect(reorderList(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(reorderList(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(reorderList(['a', 'b'], -1, 1)).toEqual(['a', 'b']);
  });
});

describe('storage utilities', () => {
  it('saves and loads valid todos from localStorage', () => {
    const todo = createTodo({ title: 'Persist me', priority: 'high', category: 'Work' });
    saveTodos([todo]);
    expect(loadTodos()).toEqual([todo]);
  });

  it('validates and normalizes imported JSON arrays', () => {
    const normalized = normalizeImportedTodos([
      { title: 'Imported task', priority: 'high', dueDate: '2026-12-05' },
    ]);
    expect(normalized).toHaveLength(1);
    expect(normalized?.[0].title).toBe('Imported task');
    expect(normalized?.[0].completed).toBe(false);

    expect(normalizeImportedTodos({ not: 'an array' })).toBeNull();
    expect(normalizeImportedTodos([{ title: '   ' }])).toBeNull();
  });
});
