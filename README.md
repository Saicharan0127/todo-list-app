# TaskFlow — Interactive To-Do List Application

A responsive, accessible client-side To-Do List application built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. Built to demonstrate state-driven UI rendering, full CRUD operations, event delegation, and persistent storage via `window.localStorage`.

---

## Folder Structure

```text
todo-list-app/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    └── icons/
        ├── favicon.svg
        ├── plus.svg
        ├── edit.svg
        └── trash.svg
```

---

## Key Features

- **Create Tasks**: Add tasks via the **Add Task** button or **Enter** key; trims whitespace and blocks empty or duplicate entries.
- **Read & Display**: Renders tasks dynamically using `document.createElement()` and `textContent` (no unsafe `innerHTML` for user input).
- **Update & Inline Edit**: Toggle completion status with checkboxes (line-through styling) or edit descriptions inline with **Enter** / **Save** and **Escape** / **Cancel**.
- **Delete & Bulk Clear**: Delete individual tasks or remove all completed tasks after an accessible inline confirmation prompt.
- **Dynamic Filtering**: Switch instantly between **All**, **Active**, and **Completed** views with `aria-pressed` active states.
- **Live Counters**: Displays **Total**, **Active**, and **Completed** counts updated automatically on every state change.
- **Local Storage Persistence**: Automatically saves and restores tasks in JSON format using `localStorage.setItem()`, `localStorage.getItem()`, `JSON.stringify()`, and `JSON.parse()`.
- **Accessibility**: Semantic landmarks, skip link, associated `<label>` elements, `:focus-visible` indicators, `aria-live="polite"` status announcements, and `prefers-reduced-motion` support.

---

## JavaScript Concepts Implemented

1. **Centralized State Management**: A single `tasks` array (`{ id, text, completed, createdAt }`), `currentFilter`, and `editingTaskId` drive every render cycle via `loadTasks()`, `saveTasks()`, `renderTasks()`, `addTask()`, `editTask()`, `deleteTask()`, `toggleTask()`, `filterTasks()`, `clearCompletedTasks()`, and `updateTaskCounter()`.
2. **Event Delegation**: Single listeners on `#task-list` and `.filter-group` handle clicks, checkbox changes, and keyboard shortcuts (`Enter` / `Escape`) via `event.target.closest(...)`.
3. **Safe DOM Manipulation**: Uses `DocumentFragment`, `document.createElement()`, and `textContent` to prevent XSS and reduce reflows.
4. **Browser Persistence**: Safely reads/writes JSON arrays in `window.localStorage` with schema validation and error handling.

---

## How to Run in VS Code (Live Server)

1. Open the `d:\FSD-2\todo-list-app` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if not already installed.
3. Right-click `index.html` and select **Open with Live Server** (or click **Go Live**).
4. Open `http://127.0.0.1:5500/index.html` in your browser.

### Alternative Local Server (Python)

```powershell
python -m http.server 5502 --bind 127.0.0.1 --directory d:\FSD-2\todo-list-app
```

Then open `http://127.0.0.1:5502/index.html`.
