import Foundation

public enum DueStatus: Equatable, Sendable {
    case overdue
    case today
    case tomorrow
    case upcoming
    case none
}

public enum TodoDateHelper {
    public static func dueStatus(
        for dueDate: Date?,
        isCompleted: Bool,
        referenceDate: Date = Date(),
        calendar: Calendar = .current
    ) -> DueStatus {
        guard let dueDate else { return .none }
        let startOfToday = calendar.startOfDay(for: referenceDate)
        let startOfDue = calendar.startOfDay(for: dueDate)
        let diffDays = calendar.dateComponents([.day], from: startOfToday, to: startOfDue).day ?? 0

        if diffDays < 0 {
            return isCompleted ? .upcoming : .overdue
        }
        if diffDays == 0 { return .today }
        if diffDays == 1 { return .tomorrow }
        return .upcoming
    }

    public static func formattedDueDate(
        _ dueDate: Date?,
        referenceDate: Date = Date(),
        calendar: Calendar = .current
    ) -> String {
        guard let dueDate else { return "" }
        let startOfToday = calendar.startOfDay(for: referenceDate)
        let startOfDue = calendar.startOfDay(for: dueDate)
        let diffDays = calendar.dateComponents([.day], from: startOfToday, to: startOfDue).day ?? 0

        if diffDays == 0 { return "Today" }
        if diffDays == 1 { return "Tomorrow" }
        if diffDays == -1 { return "Yesterday" }

        let formatter = DateFormatter()
        let sameYear = calendar.component(.year, from: dueDate) == calendar.component(.year, from: referenceDate)
        formatter.dateFormat = sameYear ? "MMM d" : "MMM d, yyyy"
        return formatter.string(from: dueDate)
    }
}
