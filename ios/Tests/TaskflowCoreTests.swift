import Foundation

func assertEqual<T: Equatable>(_ actual: T, _ expected: T, _ message: String, line: Int = #line) {
    if actual != expected {
        fputs("FAIL (line \(line)): \(message) — expected \(expected), got \(actual)\n", stderr)
        exit(1)
    }
}

func assertTrue(_ condition: Bool, _ message: String, line: Int = #line) {
    if !condition {
        fputs("FAIL (line \(line)): \(message)\n", stderr)
        exit(1)
    }
}

@main
struct TaskflowCoreTestRunner {
    static func main() throws {
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = TimeZone(secondsFromGMT: 0)!

        let refDate = calendar.date(from: DateComponents(year: 2026, month: 11, day: 30, hour: 12))!
        let yesterday = calendar.date(byAdding: .day, value: -1, to: refDate)!
        let tomorrow = calendar.date(byAdding: .day, value: 1, to: refDate)!
        let nextWeek = calendar.date(byAdding: .day, value: 7, to: refDate)!

        // 1. Date helpers
        assertEqual(
            TodoDateHelper.dueStatus(for: yesterday, isCompleted: false, referenceDate: refDate, calendar: calendar),
            .overdue,
            "Yesterday active task should be overdue"
        )
        assertEqual(
            TodoDateHelper.dueStatus(for: yesterday, isCompleted: true, referenceDate: refDate, calendar: calendar),
            .upcoming,
            "Yesterday completed task should not be overdue"
        )
        assertEqual(
            TodoDateHelper.dueStatus(for: refDate, isCompleted: false, referenceDate: refDate, calendar: calendar),
            .today,
            "Today task should be today"
        )
        assertEqual(
            TodoDateHelper.dueStatus(for: tomorrow, isCompleted: false, referenceDate: refDate, calendar: calendar),
            .tomorrow,
            "Tomorrow task should be tomorrow"
        )
        assertEqual(
            TodoDateHelper.formattedDueDate(refDate, referenceDate: refDate, calendar: calendar),
            "Today",
            "Formatted today label"
        )
        assertEqual(
            TodoDateHelper.formattedDueDate(tomorrow, referenceDate: refDate, calendar: calendar),
            "Tomorrow",
            "Formatted tomorrow label"
        )

        // 2. Filtering, sorting, stats
        let t1 = TodoItem(
            title: "  Prepare iPad demo  ",
            notes: "Test split view",
            isCompleted: false,
            priority: .high,
            dueDate: yesterday,
            category: "Work",
            createdAt: yesterday
        )
        let t2 = TodoItem(
            title: "Buy groceries",
            notes: "Apples and oat milk",
            isCompleted: true,
            priority: .low,
            dueDate: refDate,
            category: "Errands",
            createdAt: refDate
        )
        let t3 = TodoItem(
            title: "Book checkup",
            notes: "",
            isCompleted: false,
            priority: .medium,
            dueDate: refDate,
            category: "Health",
            createdAt: nextWeek
        )
        let all = [t1, t2, t3]

        assertEqual(t1.title, "Prepare iPad demo", "Title should be trimmed")

        let overdueItems = TodoEngine.filterAndSort(
            all,
            criteria: TodoFilterCriteria(section: .overdue),
            referenceDate: refDate,
            calendar: calendar
        )
        assertEqual(overdueItems.map(\.id), [t1.id], "Overdue filter")

        let todayItems = TodoEngine.filterAndSort(
            all,
            criteria: TodoFilterCriteria(section: .today),
            referenceDate: refDate,
            calendar: calendar
        )
        assertEqual(todayItems.map(\.id), [t3.id], "Today filter excludes completed")

        let searched = TodoEngine.filterAndSort(
            all,
            criteria: TodoFilterCriteria(searchText: "split view"),
            referenceDate: refDate,
            calendar: calendar
        )
        assertEqual(searched.map(\.id), [t1.id], "Search matches notes")

        let sortedByPriority = TodoEngine.filterAndSort(
            all,
            criteria: TodoFilterCriteria(sortBy: .priority),
            referenceDate: refDate,
            calendar: calendar
        )
        assertEqual(sortedByPriority.map(\.id), [t1.id, t3.id, t2.id], "Sort by priority puts completed last")

        let stats = TodoEngine.computeStats(all, referenceDate: refDate, calendar: calendar)
        assertEqual(stats.total, 3, "Stats total")
        assertEqual(stats.active, 2, "Stats active")
        assertEqual(stats.completed, 1, "Stats completed")
        assertEqual(stats.overdue, 1, "Stats overdue")
        assertEqual(stats.dueToday, 1, "Stats dueToday")
        assertEqual(stats.completionRate, 33, "Stats completionRate")

        assertEqual(TodoEngine.availableCategories(from: all), ["Errands", "Health", "Work"], "Categories sorted")

        // 3. Reordering
        let moved = TodoEngine.moveItems(["A", "B", "C"], fromOffsets: IndexSet(integer: 0), toOffset: 3)
        assertEqual(moved, ["B", "C", "A"], "Move first item to end")

        // 4. Local on-device JSON file persistence
        let tempDir = FileManager.default.temporaryDirectory
            .appendingPathComponent("taskflow-swift-tests-\(UUID().uuidString)")
        let testFile = tempDir.appendingPathComponent("todos.json")
        defer { try? FileManager.default.removeItem(at: tempDir) }

        let storage = LocalTodoStorage(fileURL: testFile)
        assertEqual(storage.load(), [], "Empty load before first save")

        try storage.save(all)
        assertTrue(FileManager.default.fileExists(atPath: testFile.path), "JSON file persisted")

        let reloaded = storage.load()
        assertEqual(reloaded.count, 3, "Reloaded count matches")
        assertEqual(reloaded.map(\.title), all.map(\.title), "Reloaded titles match")
        assertEqual(reloaded.map(\.priority), all.map(\.priority), "Reloaded priorities match")

        let exported = try storage.exportJSON(all)
        let decoded = try storage.decodeJSON(Data(exported.utf8))
        assertEqual(decoded.count, 3, "Export/import roundtrip")

        print("All Swift TaskflowCore tests passed!")
    }
}
