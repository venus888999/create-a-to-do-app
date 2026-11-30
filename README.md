# Taskflow — To-Do App (iOS, iPadOS & Web)

A fast, local-first to-do application available both as a **native SwiftUI app for iPadOS & iOS** (`ios/Taskflow.swiftpm`) and an **offline-capable Web / PWA app** (React + TypeScript + Vite).

---

## Native iOS & iPadOS App (100% Local)

Located in [`ios/Taskflow.swiftpm`](ios/Taskflow.swiftpm), this is a self-contained SwiftUI App Package built for **iPadOS 16+ and iOS 16+**.

### Native Features
- **iPad-Optimized Split View (`NavigationSplitView`)**: Persistent sidebar with Smart Lists (*All Tasks*, *Today*, *Overdue*, *Active*, *Completed*), live completion progress, and dynamic Categories — automatically adapts to iPhone.
- **100% Local On-Device Storage**: Saves tasks atomically to `Documents/taskflow_todos.json` on your iPad or iPhone (no cloud account or internet required).
- **Quick Add & Full Editor**: Inline quick-add bar plus a native sheet editor for priority, graphical calendar due date, categories, and multi-line notes.
- **Native Gestures & Keyboard Shortcuts**: Swipe right to complete, swipe left to edit/delete, drag to reorder, 1-tap **Undo** banner, plus iPad Magic Keyboard shortcuts (`⌘N` New Task, `⌘Z` Undo).

### Run Directly on iPad (No Mac Needed)
1. Download or clone this repository on your iPad (or via iCloud Drive / Files app).
2. Open the free **Swift Playgrounds** app from the App Store.
3. Tap **Open** (or tap `ios/Taskflow.swiftpm` in the Files app) to open the project directly in Swift Playgrounds and run it natively on your iPad.

### Run in Xcode (macOS -> iPad / iPhone)
1. Open `ios/Taskflow.swiftpm` directly in **Xcode 15+**.
2. Select an iPad or iPhone simulator (or your connected iPad/iPhone) and press **Run (`⌘R`)**.

---

## Web App & iOS/iPadOS Offline PWA

The web app includes Apple touch icons, safe-area inset support, 44pt touch targets, a web app manifest, and an offline service worker.

### Run Locally on Your Computer or iPad (Same Wi-Fi)

```bash
npm install
npm run dev:ios
```

Open the printed Network URL (e.g. `http://192.168.x.x:5173`) in **Safari on your iPad or iPhone**, then tap **Share → Add to Home Screen** to install it as a standalone local app.

## Scripts

- `npm run dev` — Start the local web dev server
- `npm run dev:ios` — Start the dev server exposed on your local network (`--host`) for iPad/iPhone access
- `npm run build` — Type-check and create a production build in `dist/`
- `npm run preview:ios` — Preview the production build (with offline service worker) on your local network
- `npm test` — Run web unit and integration tests with Vitest
- `npm run test:ios-core` — Compile and run Swift unit tests for the native iOS/iPadOS core logic
- `npm run typecheck` — Run TypeScript type checking
