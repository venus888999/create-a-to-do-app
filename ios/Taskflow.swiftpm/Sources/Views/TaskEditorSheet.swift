import SwiftUI

struct TaskEditorSheet: View {
    @Environment(\.dismiss) private var dismiss

    let isEditing: Bool
    let existingCategories: [String]
    let onSave: (String, String, TodoPriority, Date?, String) -> Void

    @State private var title: String
    @State private var notes: String
    @State private var priority: TodoPriority
    @State private var hasDueDate: Bool
    @State private var dueDate: Date
    @State private var category: String

    init(
        todo: TodoItem? = nil,
        existingCategories: [String] = [],
        initialCategory: String = "",
        initialDueDate: Date? = nil,
        onSave: @escaping (String, String, TodoPriority, Date?, String) -> Void
    ) {
        self.isEditing = todo != nil
        self.existingCategories = existingCategories
        self.onSave = onSave

        _title = State(initialValue: todo?.title ?? "")
        _notes = State(initialValue: todo?.notes ?? "")
        _priority = State(initialValue: todo?.priority ?? .medium)
        let resolvedDue = todo?.dueDate ?? initialDueDate
        _hasDueDate = State(initialValue: resolvedDue != nil)
        _dueDate = State(initialValue: resolvedDue ?? Date())
        _category = State(initialValue: todo?.category ?? initialCategory)
    }

    private var suggestedCategories: [String] {
        Array(Set(TodoItem.defaultCategories + existingCategories)).sorted()
    }

    private var canSave: Bool {
        !title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("Task") {
                    TextField("Title", text: $title)
                    ZStack(alignment: .topLeading) {
                        if notes.isEmpty {
                            Text("Notes (optional)")
                                .foregroundColor(.secondary.opacity(0.7))
                                .padding(.top, 8)
                                .padding(.leading, 4)
                        }
                        TextEditor(text: $notes)
                            .frame(minHeight: 80)
                    }
                }

                Section("Priority") {
                    Picker("Priority", selection: $priority) {
                        ForEach(TodoPriority.allCases) { level in
                            Text(level.label).tag(level)
                        }
                    }
                    .pickerStyle(.segmented)
                }

                Section("Schedule") {
                    Toggle("Due Date", isOn: $hasDueDate.animation())
                    if hasDueDate {
                        DatePicker(
                            "Date",
                            selection: $dueDate,
                            displayedComponents: .date
                        )
                        .datePickerStyle(.graphical)
                    }
                }

                Section("Category") {
                    TextField("Custom category (e.g. Work, Personal)", text: $category)

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(suggestedCategories, id: \.self) { suggestion in
                                let isSelected = category == suggestion
                                Button {
                                    category = isSelected ? "" : suggestion
                                } label: {
                                    Text(suggestion)
                                        .font(.caption.weight(.semibold))
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                        .background(
                                            isSelected ? Color.accentColor : Color.secondary.opacity(0.15),
                                            in: Capsule()
                                        )
                                        .foregroundColor(isSelected ? .white : .primary)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                        .padding(.vertical, 4)
                    }
                }
            }
            .navigationTitle(isEditing ? "Edit Task" : "New Task")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") {
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isEditing ? "Save" : "Add") {
                        onSave(
                            title,
                            notes,
                            priority,
                            hasDueDate ? dueDate : nil,
                            category
                        )
                        dismiss()
                    }
                    .fontWeight(.semibold)
                    .disabled(!canSave)
                }
            }
        }
    }
}
