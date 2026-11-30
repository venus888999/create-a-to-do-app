import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';

describe('Taskflow To-Do App', () => {
  it('shows empty state initially and allows adding quick and detailed tasks', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

    // Quick add
    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'Buy coffee beans{enter}');

    expect(screen.getByText('Buy coffee beans')).toBeInTheDocument();
    expect(input).toHaveValue('');

    // Detailed add
    await user.click(screen.getByRole('button', { name: /details/i }));
    await user.type(input, 'Prepare launch deck');
    await user.selectOptions(screen.getByLabelText(/task priority/i), 'high');
    await user.type(screen.getByLabelText(/task category/i), 'Work');
    await user.type(screen.getByLabelText(/task notes/i), 'Focus on Q4 metrics');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    expect(screen.getByText('Prepare launch deck')).toBeInTheDocument();
    expect(screen.getByText('Focus on Q4 metrics')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Work' })).toBeInTheDocument();
  });

  it('toggles task completion, updates progress, and supports bulk clear completed with undo', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'Task one{enter}');
    await user.type(input, 'Task two{enter}');

    const checkboxOne = screen.getByRole('checkbox', { name: /mark "task one" as completed/i });
    await user.click(checkboxOne);

    expect(checkboxOne).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText('50%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear completed/i }));
    expect(screen.queryByText('Task one')).not.toBeInTheDocument();
    expect(screen.getByText('Task two')).toBeInTheDocument();

    // Undo clear completed
    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(screen.getByText('Task one')).toBeInTheDocument();
  });

  it('supports inline editing and deleting with undo', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'Draft email{enter}');

    await user.click(screen.getByRole('button', { name: /edit "draft email"/i }));
    const editInput = screen.getByLabelText(/edit task title/i);
    await user.clear(editInput);
    await user.type(editInput, 'Send final email');
    await user.selectOptions(screen.getByLabelText(/edit task priority/i), 'high');
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(screen.getByText('Send final email')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /delete "send final email"/i }));
    expect(screen.queryByText('Send final email')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(screen.getByText('Send final email')).toBeInTheDocument();
  });

  it('filters by status, priority, search query, and resets filters from empty state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'Alpha task{enter}');

    await user.click(screen.getByRole('button', { name: /details/i }));
    await user.type(input, 'Beta urgent task');
    await user.selectOptions(screen.getByLabelText(/task priority/i), 'high');
    await user.click(screen.getByRole('button', { name: /^add$/i }));

    await user.click(screen.getByRole('checkbox', { name: /mark "alpha task" as completed/i }));

    // Filter Active
    await user.click(screen.getByRole('tab', { name: /active/i }));
    expect(screen.getByText('Beta urgent task')).toBeInTheDocument();
    expect(screen.queryByText('Alpha task')).not.toBeInTheDocument();

    // Filter All + Search no match
    await user.click(screen.getByRole('tab', { name: /all/i }));
    const search = screen.getByLabelText(/search tasks/i);
    await user.type(search, 'nonexistent');
    expect(screen.getByText(/no matching tasks/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.getByText('Alpha task')).toBeInTheDocument();
    expect(screen.getByText('Beta urgent task')).toBeInTheDocument();
  });

  it('reorders tasks using move buttons', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'First added{enter}');
    await user.type(input, 'Second added{enter}');

    const list = screen.getByRole('list', { name: /task list/i });
    const getTitles = () =>
      within(list)
        .getAllByRole('listitem')
        .map((li) => li.textContent ?? '');

    // Most recently added is at top
    expect(getTitles()[0]).toContain('Second added');
    expect(getTitles()[1]).toContain('First added');

    await user.click(screen.getByRole('button', { name: /move "second added" down/i }));
    expect(getTitles()[0]).toContain('First added');
    expect(getTitles()[1]).toContain('Second added');
  });

  it('persists tasks and theme preference in localStorage across remounts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const input = screen.getByLabelText(/new task title/i);
    await user.type(input, 'Survive reload{enter}');

    await user.click(screen.getByRole('button', { name: /switch to dark mode/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    unmount();

    render(<App />);
    expect(screen.getByText('Survive reload')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
