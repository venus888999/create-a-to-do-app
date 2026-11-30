import Foundation

public enum TodoPriority: String, Codable, CaseIterable, Identifiable, Sendable {
    case low
    case medium
    case high

    public var id: String { rawValue }

    public var label: String {
        switch self {
        case .low: return "Low"
        case .medium: return "Medium"
        case .high: return "High"
        }
    }

    public var sortRank: Int {
        switch self {
        case .high: return 0
        case .medium: return 1
        case .low: return 2
        }
    }
}

public enum TodoSortOption: String, Codable, CaseIterable, Identifiable, Sendable {
    case manual
    case dueDate
    case priority
    case newest

    public var id: String { rawValue }

    public var label: String {
        switch self {
        case .manual: return "Manual Order"
        case .dueDate: return "Due Date"
        case .priority: return "Priority"
        case .newest: return "Newest First"
        }
    }
}

public enum SidebarSection: Hashable, Sendable {
    case all
    case today
    case overdue
    case active
    case completed
    case category(String)

    public var title: String {
        switch self {
        case .all: return "All Tasks"
        case .today: return "Today"
        case .overdue: return "Overdue"
        case .active: return "Active"
        case .completed: return "Completed"
        case .category(let name): return name
        }
    }

    public var systemImage: String {
        switch self {
        case .all: return "tray.full"
        case .today: return "sun.max"
        case .overdue: return "exclamationmark.circle"
        case .active: return "circle"
        case .completed: return "checkmark.circle.fill"
        case .category: return "tag"
        }
    }
}

public struct TodoItem: Identifiable, Codable, Equatable, Hashable, Sendable {
    public var id: UUID
    public var title: String
    public var notes: String
    public var isCompleted: Bool
    public var priority: TodoPriority
    public var dueDate: Date?
    public var category: String
    public var createdAt: Date
    public var updatedAt: Date

    public static let defaultCategories: [String] = [
        "Personal",
        "Work",
        "Errands",
        "Health",
        "Learning"
    ]

    public init(
        id: UUID = UUID(),
        title: String,
        notes: String = "",
        isCompleted: Bool = false,
        priority: TodoPriority = .medium,
        dueDate: Date? = nil,
        category: String = "",
        createdAt: Date = Date(),
        updatedAt: Date = Date()
    ) {
        self.id = id
        self.title = title.trimmingCharacters(in: .whitespacesAndNewlines)
        self.notes = notes.trimmingCharacters(in: .whitespacesAndNewlines)
        self.isCompleted = isCompleted
        self.priority = priority
        self.dueDate = dueDate
        self.category = category.trimmingCharacters(in: .whitespacesAndNewlines)
        self.createdAt = createdAt
        self.updatedAt = updatedAt
    }
}

public struct TodoStats: Equatable, Sendable {
    public let total: Int
    public let active: Int
    public let completed: Int
    public let overdue: Int
    public let dueToday: Int
    public let completionRate: Int
}

public struct TodoFilterCriteria: Equatable, Sendable {
    public var section: SidebarSection
    public var priority: TodoPriority?
    public var searchText: String
    public var sortBy: TodoSortOption

    public init(
        section: SidebarSection = .all,
        priority: TodoPriority? = nil,
        searchText: String = "",
        sortBy: TodoSortOption = .manual
    ) {
        self.section = section
        self.priority = priority
        self.searchText = searchText
        self.sortBy = sortBy
    }
}
