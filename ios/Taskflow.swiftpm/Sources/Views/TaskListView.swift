import SwiftUI

struct TaskListView: View {
    @ObservedObject var store: TodoStore
    @Binding var appearanceRaw: String
    @Binding var isPresentingNewTask: Bool

    @State private var quickTitle = ""
    @State private var editingTodo: TodoItem?

    var body: some View {
        ZStack(alignment: .bottom) {
            VStack(spacing: 0) {
                quickAddBar
                Divider()
                taskContent
            }

            if let toast = store.toast {
                undoBanner(toast)
                    .padding(.horizontal, 16)
                    .padding(.bottom, 16)
                    .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
        .animation(.spring(response: 0.3, dampingFraction: 0.85), value: store.toast)
        .navigationTitle(store.criteria.section.title)
        .searchable(text: $store.criteria.searchText, prompt: "Search tasks, notes, or tags")
        .toolbar {
            ToolbarItemGroup(placement: .navigationBarTrailing) {
                if store.canReorder && !store.visibleTodos.isEmpty {
                    EditButton()
                }

                filterSortMenu

                Button {
                    isPresentingNewTask = true
                } label: {
                    Label("New Task", systemImage: "plus")
                }
            }
        }
        .sheet(isPresented: $isPresentingNewTask) {
            TaskEditorSheet(
                existingCategories: store.categories,
                initialCategory: activeCategoryDefault,
                initialDueDate: store.criteria.section == .today ? Date() : nil
            ) { title, notes, priority, dueDate, category in
                store.addTodo(
                    title: title,
                    notes: notes,
                    priority: priority,
                    dueDate: dueDate,
                    category: category
                )
            }
        }
        .sheet(item: $editingTodo) { todo in
            TaskEditorSheet(
                todo: todo,
                existingCategories: store.categories
            ) { title, notes, priority, dueDate, category in
                store.updateTodo(
                    id: todo.id,
                    title: title,
                    notes: notes,
                    priority: priority,
                    dueDate: dueDate,
                    category: category
                )
            }
        }
    }

    private var activeCategoryDefault: String {
        if case .category(let name) = store.criteria.section {
            return name
        }
        return ""
    }

    private var quickAddBar: some View {
        HStack(spacing: 10) {
            Image(systemName: "plus.circle.fill")
                .font(.title3)
                .foregroundColor(.accentColor)

            TextField("Quick add a task...", text: $quickTitle)
                .textFieldStyle(.plain)
                .submitLabel(.done)
                .onSubmit(submitQuickTask)

            if !quickTitle.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                Button("Add", action: submitQuickTask)
                    .buttonStyle(.borderedProminent)
                    .controlSize(.small)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Color(uiColor: .secondarySystemGroupedBackground))
    }

    @ViewBuilder
    private var taskContent: some View {
        let items = store.visibleTodos

        if items.isEmpty {
            emptyStateView
        } else {
            List {
                ForEach(items) { todo in
                    TaskRowView(
                        todo: todo,
                        onToggle: { store.toggleCompletion(id: todo.id) },
                        onEdit: { editingTodo = todo },
                        onSelectCategory: { category in
                            store.criteria.section = .category(category)
                        }
                    )
                    .swipeActions(edge: .leading, allowsFullSwipe: true) {
                        Button {
                            store.toggleCompletion(id: todo.id)
                        } label: {
                            Label(
                                todo.isCompleted ? "Active" : "Complete",
                                systemImage: todo.isCompleted ? "arrow.uturn.backward" : "checkmark"
                            )
                        }
                        .tint(todo.isCompleted ? .orange : .green)
                    }
                    .swipeActions(edge: .trailing, allowsFullSwipe: true) {
                        Button(role: .destructive) {
                            store.deleteTodo(id: todo.id)
                        } label: {
                            Label("Delete", systemImage: "trash")
                        }

                        Button {
                            editingTodo = todo
                        } label: {
                            Label("Edit", systemImage: "pencil")
                        }
                        .tint(.blue)
                    }
                }
                .onDelete(perform: store.deleteVisible)
                .onMove { source, destination in
                    store.moveTodos(fromOffsets: source, toOffset: destination)
                }
            }
            .listStyle(.insetGrouped)
        }
    }

    private var emptyStateView: some View {
        VStack(spacing: 12) {
            Spacer()
            Image(systemName: store.todos.isEmpty ? "checklist" : "line.3.horizontal.decrease.circle")
                .font(.system(size: 46, weight: .light))
                .foregroundColor(.secondary)

            Text(store.todos.isEmpty ? "No Tasks Yet" : "No Matching Tasks")
                .font(.title3.weight(.semibold))

            Text(
                store.todos.isEmpty
                    ? "Type above for a quick task, or tap + to add priorities, due dates, categories, and notes."
                    : "Try clearing your search or changing the active filter."
            )
            .font(.subheadline)
            .foregroundColor(.secondary)
            .multilineTextAlignment(.center)
            .frame(maxWidth: 340)

            if !store.todos.isEmpty {
                Button("Reset Filters") {
                    store.resetFilters()
                }
                .buttonStyle(.bordered)
                .padding(.top, 4)
            }
            Spacer()
        }
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(uiColor: .systemGroupedBackground))
    }

    private var filterSortMenu: some View {
        Menu {
            Section("Sort By") {
                ForEach(TodoSortOption.allCases) { option in
                    Button {
                        store.criteria.sortBy = option
                    } label: {
                        if store.criteria.sortBy == option {
                            Label(option.label, systemImage: "checkmark")
                        } else {
                            Text(option.label)
                        }
                    }
                }
            }

            Section("Priority Filter") {
                Button {
                    store.criteria.priority = nil
                } label: {
                    if store.criteria.priority == nil {
                        Label("All Priorities", systemImage: "checkmark")
                    } else {
                        Text("All Priorities")
                    }
                }

                ForEach(TodoPriority.allCases) { priority in
                    Button {
                        store.criteria.priority = priority
                    } label: {
                        if store.criteria.priority == priority {
                            Label(priority.label, systemImage: "checkmark")
                        } else {
                            Text(priority.label)
                        }
                    }
                }
            }

            Section("Actions") {
                if !store.todos.isEmpty {
                    let allDone = store.stats.active == 0
                    Button {
                        store.toggleAll()
                    } label: {
                        Label(
                            allDone ? "Mark All Active" : "Complete All",
                            systemImage: allDone ? "circle" : "checkmark.circle"
                        )
                    }
                }

                if store.stats.completed > 0 {
                    Button(role: .destructive) {
                        store.clearCompleted()
                    } label: {
                        Label("Clear Completed", systemImage: "trash")
                    }
                }
            }

            Section("Appearance") {
                ForEach(AppAppearance.allCases) { mode in
                    Button {
                        appearanceRaw = mode.rawValue
                    } label: {
                        if appearanceRaw == mode.rawValue {
                            Label(mode.label, systemImage: "checkmark")
                        } else {
                            Text(mode.label)
                        }
                    }
                }
            }
        } label: {
            Label("Options", systemImage: "ellipsis.circle")
        }
    }

    private func undoBanner(_ toast: UndoToast) -> some View {
        HStack(spacing: 12) {
            Text(toast.message)
                .font(.subheadline.weight(.medium))
                .foregroundColor(.white)
                .lineLimit(2)

            Spacer(minLength: 8)

            if toast.canUndo {
                Button("Undo") {
                    store.undoLastAction()
                }
                .font(.subheadline.weight(.semibold))
                .foregroundColor(.white)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Color.accentColor, in: Capsule())
            }

            Button {
                store.dismissToast()
            } label: {
                Image(systemName: "xmark")
                    .font(.caption.weight(.bold))
                    .foregroundColor(.white.opacity(0.8))
            }
            .accessibilityLabel("Dismiss notification")
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 12)
        .background(Color(red: 0.1, green: 0.13, blue: 0.2), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: .black.opacity(0.22), radius: 12, y: 6)
        .frame(maxWidth: 460)
    }

    private func submitQuickTask() {
        let trimmed = quickTitle.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        store.addTodo(title: trimmed)
        quickTitle = ""
    }
}
