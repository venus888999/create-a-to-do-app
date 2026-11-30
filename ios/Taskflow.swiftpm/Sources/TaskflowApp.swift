import SwiftUI

public enum AppAppearance: String, CaseIterable, Identifiable {
    case system
    case light
    case dark

    public var id: String { rawValue }

    public var label: String {
        switch self {
        case .system: return "System"
        case .light: return "Light"
        case .dark: return "Dark"
        }
    }

    public var colorScheme: ColorScheme? {
        switch self {
        case .system: return nil
        case .light: return .light
        case .dark: return .dark
        }
    }
}

@main
struct TaskflowApp: App {
    @StateObject private var store = TodoStore()
    @AppStorage("taskflow.appearance") private var appearanceRaw: String = AppAppearance.system.rawValue
    @State private var isPresentingNewTask = false

    private var appearance: AppAppearance {
        AppAppearance(rawValue: appearanceRaw) ?? .system
    }

    var body: some Scene {
        WindowGroup {
            ContentView(
                store: store,
                appearanceRaw: $appearanceRaw,
                isPresentingNewTask: $isPresentingNewTask
            )
            .preferredColorScheme(appearance.colorScheme)
        }
        .commands {
            CommandGroup(replacing: .newItem) {
                Button("New Task") {
                    isPresentingNewTask = true
                }
                .keyboardShortcut("n", modifiers: .command)
            }

            CommandGroup(replacing: .undoRedo) {
                Button("Undo") {
                    store.undoLastAction()
                }
                .keyboardShortcut("z", modifiers: .command)
                .disabled(store.toast?.canUndo != true)
            }
        }
    }
}
