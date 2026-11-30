import Foundation
import SwiftUI

public struct UndoToast: Identifiable, Equatable {
    public let id = UUID()
    public let message: String
    public let canUndo: Bool
}

@MainActor
public final class TodoStore: ObservableObject {
    @Published public private(set) var todos: [TodoItem] = []
    @Published public var criteria = TodoFilterCriteria()
    @Published public private(set) var toast: UndoToast?

    private let storage: LocalTodoStorage
    private var undoSnapshot: [TodoItem]?
    private var toastDismissTask: Task<Void, Never>?

    public init(storage: LocalTodoStorage = LocalTodoStorage()) {
        self.storage = storage
        self.todos = storage.load()
    }

    public var stats: TodoStats {
        TodoEngine.computeStats(todos)
    }

    public var categories: [String] {
        TodoEngine.availableCategories(from: todos)
    }

    public var visibleTodos: [TodoItem] {
        TodoEngine.filterAndSort(todos, criteria: criteria)
    }

    public var canReorder: Bool {
        criteria.section == .all &&
        criteria.priority == nil &&
        criteria.searchText.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
        criteria.sortBy == .manual
    }

    public func count(for section: SidebarSection) -> Int {
        switch section {
        case .all:
            return stats.total
        case .today:
            return stats.dueToday
        case .overdue:
            return stats.overdue
        case .active:
            return stats.active
        case .completed:
            return stats.completed
        case .category(let name):
            return todos.filter { $0.category == name }.count
        }
    }

    public func addTodo(
        title: String,
        notes: String = "",
        priority: TodoPriority = .medium,
        dueDate: Date? = nil,
        category: String = ""
    ) {
        let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }

        let resolvedCategory: String
        if category.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
           case .category(let activeCategory) = criteria.section {
            resolvedCategory = activeCategory
        } else {
            resolvedCategory = category
        }

        let resolvedDueDate: Date?
        if dueDate == nil, criteria.section == .today {
            resolvedDueDate = Calendar.current.startOfDay(for: Date())
        } else {
            resolvedDueDate = dueDate
        }

        let item = TodoItem(
            title: trimmed,
            notes: notes,
            priority: priority,
            dueDate: resolvedDueDate,
            category: resolvedCategory
        )
        todos.insert(item, at: 0)
        persist()
    }

    public func toggleCompletion(id: UUID) {
        guard let index = todos.firstIndex(where: { $0.id == id }) else { return }
        todos[index].isCompleted.toggle()
        todos[index].updatedAt = Date()
        persist()
    }

    public func updateTodo(
        id: UUID,
        title: String,
        notes: String,
        priority: TodoPriority,
        dueDate: Date?,
        category: String
    ) {
        let trimmed = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty,
              let index = todos.firstIndex(where: { $0.id == id }) else { return }

        todos[index].title = trimmed
        todos[index].notes = notes.trimmingCharacters(in: .whitespacesAndNewlines)
        todos[index].priority = priority
        todos[index].dueDate = dueDate
        todos[index].category = category.trimmingCharacters(in: .whitespacesAndNewlines)
        todos[index].updatedAt = Date()
        persist()
    }

    public func deleteTodo(id: UUID) {
        guard let target = todos.first(where: { $0.id == id }) else { return }
        let snapshot = todos
        todos.removeAll { $0.id == id }
        persist()
        showToast("Deleted \"\(target.title)\"", undoSnapshot: snapshot)
    }

    public func deleteVisible(at offsets: IndexSet) {
        let currentVisible = visibleTodos
        let idsToDelete = offsets.compactMap { index -> UUID? in
            guard index >= 0 && index < currentVisible.count else { return nil }
            return currentVisible[index].id
        }
        guard !idsToDelete.isEmpty else { return }

        let snapshot = todos
        let idSet = Set(idsToDelete)
        let deletedTitle = idsToDelete.count == 1
            ? currentVisible[offsets.first!].title
            : nil

        todos.removeAll { idSet.contains($0.id) }
        persist()

        if let title = deletedTitle {
            showToast("Deleted \"\(title)\"", undoSnapshot: snapshot)
        } else {
            showToast("Deleted \(idsToDelete.count) tasks", undoSnapshot: snapshot)
        }
    }

    public func moveTodos(fromOffsets source: IndexSet, toOffset destination: Int) {
        guard canReorder else { return }
        todos = TodoEngine.moveItems(todos, fromOffsets: source, toOffset: destination)
        persist()
    }

    public func toggleAll() {
        guard !todos.isEmpty else { return }
        let shouldComplete = todos.contains { !$0.isCompleted }
        let now = Date()
        for index in todos.indices {
            todos[index].isCompleted = shouldComplete
            todos[index].updatedAt = now
        }
        persist()
    }

    public func clearCompleted() {
        let completedCount = todos.filter(\.isCompleted).count
        guard completedCount > 0 else { return }
        let snapshot = todos
        todos.removeAll { $0.isCompleted }
        persist()
        let noun = completedCount == 1 ? "task" : "tasks"
        showToast("Cleared \(completedCount) completed \(noun)", undoSnapshot: snapshot)
    }

    public func resetFilters() {
        criteria.priority = nil
        criteria.searchText = ""
        if case .category = criteria.section {
            criteria.section = .all
        }
    }

    public func undoLastAction() {
        guard let snapshot = undoSnapshot else { return }
        todos = snapshot
        persist()
        dismissToast()
    }

    public func dismissToast() {
        toastDismissTask?.cancel()
        toastDismissTask = nil
        undoSnapshot = nil
        toast = nil
    }

    private func showToast(_ message: String, undoSnapshot: [TodoItem]?) {
        toastDismissTask?.cancel()
        self.undoSnapshot = undoSnapshot
        self.toast = UndoToast(message: message, canUndo: undoSnapshot != nil)

        toastDismissTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 5_000_000_000)
            guard !Task.isCancelled else { return }
            self?.dismissToast()
        }
    }

    private func persist() {
        do {
            try storage.save(todos)
        } catch {
            // Keep UI responsive even if disk write fails
        }
    }
}
