import Foundation

public enum TodoEngine {
    public static func filterAndSort(
        _ todos: [TodoItem],
        criteria: TodoFilterCriteria,
        referenceDate: Date = Date(),
        calendar: Calendar = .current
    ) -> [TodoItem] {
        let query = criteria.searchText
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .lowercased()

        let filtered = todos.filter { item in
            switch criteria.section {
            case .all:
                break
            case .active:
                if item.isCompleted { return false }
            case .completed:
                if !item.isCompleted { return false }
            case .today:
                if item.isCompleted { return false }
                let status = TodoDateHelper.dueStatus(
                    for: item.dueDate,
                    isCompleted: false,
                    referenceDate: referenceDate,
                    calendar: calendar
                )
                if status != .today { return false }
            case .overdue:
                if item.isCompleted { return false }
                let status = TodoDateHelper.dueStatus(
                    for: item.dueDate,
                    isCompleted: false,
                    referenceDate: referenceDate,
                    calendar: calendar
                )
                if status != .overdue { return false }
            case .category(let cat):
                if item.category != cat { return false }
            }

            if let requiredPriority = criteria.priority, item.priority != requiredPriority {
                return false
            }

            if !query.isEmpty {
                let haystack = "\(item.title) \(item.notes) \(item.category)".lowercased()
                if !haystack.contains(query) { return false }
            }

            return true
        }

        if criteria.sortBy == .manual {
            return filtered
        }

        return filtered.sorted { lhs, rhs in
            if criteria.section != .completed && lhs.isCompleted != rhs.isCompleted {
                return !lhs.isCompleted
            }

            switch criteria.sortBy {
            case .manual:
                return false
            case .priority:
                if lhs.priority.sortRank != rhs.priority.sortRank {
                    return lhs.priority.sortRank < rhs.priority.sortRank
                }
                return lhs.createdAt > rhs.createdAt
            case .dueDate:
                switch (lhs.dueDate, rhs.dueDate) {
                case let (lDate?, rDate?):
                    if lDate != rDate { return lDate < rDate }
                case (_?, nil):
                    return true
                case (nil, _?):
                    return false
                case (nil, nil):
                    break
                }
                return lhs.priority.sortRank < rhs.priority.sortRank
            case .newest:
                return lhs.createdAt > rhs.createdAt
            }
        }
    }

    public static func computeStats(
        _ todos: [TodoItem],
        referenceDate: Date = Date(),
        calendar: Calendar = .current
    ) -> TodoStats {
        let total = todos.count
        var completed = 0
        var overdue = 0
        var dueToday = 0

        for item in todos {
            if item.isCompleted {
                completed += 1
            } else {
                let status = TodoDateHelper.dueStatus(
                    for: item.dueDate,
                    isCompleted: false,
                    referenceDate: referenceDate,
                    calendar: calendar
                )
                if status == .overdue { overdue += 1 }
                if status == .today { dueToday += 1 }
            }
        }

        let active = total - completed
        let rate = total == 0 ? 0 : Int((Double(completed) / Double(total) * 100.0).rounded())
        return TodoStats(
            total: total,
            active: active,
            completed: completed,
            overdue: overdue,
            dueToday: dueToday,
            completionRate: rate
        )
    }

    public static func availableCategories(from todos: [TodoItem]) -> [String] {
        let set = Set(
            todos
                .map { $0.category.trimmingCharacters(in: .whitespacesAndNewlines) }
                .filter { !$0.isEmpty }
        )
        return set.sorted { $0.localizedCaseInsensitiveCompare($1) == .orderedAscending }
    }

    public static func moveItems<T>(_ items: [T], fromOffsets source: IndexSet, toOffset destination: Int) -> [T] {
        var result = items
        let moving = source.sorted().compactMap { index -> T? in
            guard index >= 0 && index < result.count else { return nil }
            return result[index]
        }
        let sortedDescending = source.sorted(by: >)
        var adjustedDestination = destination
        for index in sortedDescending {
            guard index >= 0 && index < result.count else { continue }
            result.remove(at: index)
            if index < adjustedDestination {
                adjustedDestination -= 1
            }
        }
        let clampedDestination = max(0, min(adjustedDestination, result.count))
        result.insert(contentsOf: moving, at: clampedDestination)
        return result
    }
}
