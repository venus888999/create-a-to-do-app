import SwiftUI

struct ContentView: View {
    @ObservedObject var store: TodoStore
    @Binding var appearanceRaw: String
    @Binding var isPresentingNewTask: Bool
    @State private var columnVisibility: NavigationSplitViewVisibility = .all
    @State private var selectedSection: SidebarSection? = .all

    private let smartSections: [SidebarSection] = [
        .all,
        .today,
        .overdue,
        .active,
        .completed
    ]

    var body: some View {
        NavigationSplitView(columnVisibility: $columnVisibility) {
            sidebarContent
                .navigationTitle("Taskflow")
        } detail: {
            TaskListView(
                store: store,
                appearanceRaw: $appearanceRaw,
                isPresentingNewTask: $isPresentingNewTask
            )
        }
        .onChange(of: selectedSection) { newValue in
            if let section = newValue {
                store.criteria.section = section
            }
        }
        .onChange(of: store.criteria.section) { newSection in
            if selectedSection != newSection {
                selectedSection = newSection
            }
        }
    }

    private var sidebarContent: some View {
        List(selection: $selectedSection) {
            if store.stats.total > 0 {
                Section {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text("Progress")
                                .font(.subheadline.weight(.semibold))
                                .foregroundColor(.secondary)
                            Spacer()
                            Text("\(store.stats.completionRate)%")
                                .font(.subheadline.weight(.bold))
                                .foregroundColor(.accentColor)
                        }

                        ProgressView(value: Double(store.stats.completed), total: Double(max(store.stats.total, 1)))
                            .tint(.accentColor)

                        Text("\(store.stats.completed) of \(store.stats.total) completed")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                    .padding(.vertical, 4)
                }
            }

            Section("Lists") {
                ForEach(smartSections, id: \.self) { section in
                    NavigationLink(value: section) {
                        SidebarRow(
                            title: section.title,
                            systemImage: section.systemImage,
                            tint: tintColor(for: section),
                            count: store.count(for: section)
                        )
                    }
                }
            }

            if !store.categories.isEmpty {
                Section("Categories") {
                    ForEach(store.categories, id: \.self) { category in
                        let section = SidebarSection.category(category)
                        NavigationLink(value: section) {
                            SidebarRow(
                                title: category,
                                systemImage: "tag.fill",
                                tint: .indigo,
                                count: store.count(for: section)
                            )
                        }
                    }
                }
            }
        }
        .listStyle(.sidebar)
    }

    private func tintColor(for section: SidebarSection) -> Color {
        switch section {
        case .all: return .blue
        case .today: return .orange
        case .overdue: return .red
        case .active: return .teal
        case .completed: return .green
        case .category: return .indigo
        }
    }
}

private struct SidebarRow: View {
    let title: String
    let systemImage: String
    let tint: Color
    let count: Int

    var body: some View {
        HStack {
            Label {
                Text(title)
            } icon: {
                Image(systemName: systemImage)
                    .foregroundColor(tint)
            }
            Spacer()
            if count > 0 {
                Text("\(count)")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(.secondary)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 2)
                    .background(Color.secondary.opacity(0.14), in: Capsule())
            }
        }
    }
}
