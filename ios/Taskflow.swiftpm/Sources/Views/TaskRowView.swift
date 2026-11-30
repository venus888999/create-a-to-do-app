import SwiftUI

struct TaskRowView: View {
    let todo: TodoItem
    let onToggle: () -> Void
    let onEdit: () -> Void
    let onSelectCategory: (String) -> Void

    private var dueStatus: DueStatus {
        TodoDateHelper.dueStatus(for: todo.dueDate, isCompleted: todo.isCompleted)
    }

    private var formattedDue: String {
        TodoDateHelper.formattedDueDate(todo.dueDate)
    }

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Button(action: onToggle) {
                Image(systemName: todo.isCompleted ? "checkmark.circle.fill" : "circle")
                    .font(.title2)
                    .foregroundColor(todo.isCompleted ? .accentColor : priorityColor)
                    .frame(width: 28, height: 28)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(todo.isCompleted ? "Mark \(todo.title) active" : "Complete \(todo.title)")

            VStack(alignment: .leading, spacing: 5) {
                Text(todo.title)
                    .font(.body.weight(.medium))
                    .strikethrough(todo.isCompleted, color: .secondary)
                    .foregroundColor(todo.isCompleted ? .secondary : .primary)

                if !todo.notes.isEmpty {
                    Text(todo.notes)
                        .font(.subheadline)
                        .foregroundColor(.secondary)
                        .lineLimit(2)
                }

                HStack(spacing: 6) {
                    badge(
                        text: todo.priority.label,
                        foreground: priorityColor,
                        background: priorityColor.opacity(0.14)
                    )

                    if !formattedDue.isEmpty {
                        let label = dueStatus == .overdue ? "Overdue · \(formattedDue)" : formattedDue
                        badge(
                            text: label,
                            systemImage: "calendar",
                            foreground: dueColor,
                            background: dueColor.opacity(0.14)
                        )
                    }

                    if !todo.category.isEmpty {
                        Button {
                            onSelectCategory(todo.category)
                        } label: {
                            badge(
                                text: todo.category,
                                systemImage: "tag",
                                foreground: .indigo,
                                background: Color.indigo.opacity(0.14)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.top, 2)
            }

            Spacer(minLength: 4)

            Button(action: onEdit) {
                Image(systemName: "info.circle")
                    .foregroundColor(.secondary)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Edit \(todo.title)")
        }
        .padding(.vertical, 4)
        .contentShape(Rectangle())
        .onTapGesture(count: 2, perform: onEdit)
    }

    private var priorityColor: Color {
        switch todo.priority {
        case .high: return .red
        case .medium: return .orange
        case .low: return .secondary
        }
    }

    private var dueColor: Color {
        switch dueStatus {
        case .overdue: return .red
        case .today: return .blue
        case .tomorrow, .upcoming, .none: return .secondary
        }
    }

    private func badge(
        text: String,
        systemImage: String? = nil,
        foreground: Color,
        background: Color
    ) -> some View {
        HStack(spacing: 4) {
            if let systemImage {
                Image(systemName: systemImage)
                    .font(.caption2)
            }
            Text(text)
                .font(.caption.weight(.semibold))
        }
        .foregroundColor(foreground)
        .padding(.horizontal, 8)
        .padding(.vertical, 3)
        .background(background, in: Capsule())
    }
}
