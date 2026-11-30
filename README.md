# Taskflow — To-Do App

A fast, responsive, accessible to-do application built with **React**, **TypeScript**, and **Vite**.

## Features

- **Quick & Detailed Task Creation**: Add tasks immediately with Enter, or expand **Details** to set priority (`Low`, `Medium`, `High`), due date, category, and notes.
- **Inline Editing & Undo**: Double-click any task (or click Edit) to update it in place. Deleting tasks or clearing completed items includes a one-click **Undo** toast.
- **Filtering, Search & Sorting**: Filter by status (`All`, `Active`, `Completed`), priority, category, or live search query. Sort by manual order, due date, priority, or newest first.
- **Manual Reordering**: Reorder tasks via drag-and-drop or accessible Move Up / Move Down controls.
- **Progress Tracking**: Live completion progress bar plus overdue and due-today indicators.
- **Persistence & Backup**: Automatic `localStorage` persistence plus JSON export/import.
- **Light & Dark Theme**: Theme toggle with system preference detection.
- **Keyboard Shortcuts**: Press `N` to focus the new task input and `/` to focus search.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the local development server
- `npm run build` — Type-check and create a production build in `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run unit and integration tests with Vitest
- `npm run typecheck` — Run TypeScript type checking
