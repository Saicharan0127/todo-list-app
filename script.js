/**
 * TaskFlow Interactive To-Do List Application
 * Demonstrates:
 *  - Centralized state array as the single source of truth
 *  - Full CRUD (Create, Read, Update, Delete) operations
 *  - Dynamic filtering (All, Active, Completed)
 *  - Event delegation on parent containers
 *  - Safe DOM construction (textContent, zero unsafe innerHTML for user input)
 *  - Persistent browser storage via window.localStorage (JSON)
 */

"use strict";

const STORAGE_KEY = "taskflow_todos_v1";

/* ==========================================================================
   Centralized Application State
   ========================================================================== */
let tasks = [];
let currentFilter = "all"; // "all" | "active" | "completed"
let editingTaskId = null;

/* ==========================================================================
   DOM References
   ========================================================================== */
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const feedbackBannerEl = document.getElementById("feedback-banner");

const totalCountEl = document.getElementById("total-count");
const activeCountEl = document.getElementById("active-count");
const completedCountEl = document.getElementById("completed-count");

const filterGroupEl = document.querySelector(".filter-group");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed-btn");
const clearConfirmBar = document.getElementById("clear-confirm-bar");
const clearConfirmText = document.getElementById("clear-confirm-text");
const confirmClearBtn = document.getElementById("confirm-clear-btn");
const cancelClearBtn = document.getElementById("cancel-clear-btn");

/* ==========================================================================
   Local Storage Persistence
   ========================================================================== */

/**
 * Load saved tasks from window.localStorage in JSON format.
 */
function loadTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      tasks = [];
      return;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      tasks = parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.completed === "boolean"
      );
    } else {
      tasks = [];
    }
  } catch (error) {
    console.error("Failed to load tasks from localStorage:", error);
    tasks = [];
  }
}

/**
 * Persist the current tasks array to window.localStorage as JSON.
 */
function saveTasks() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Failed to save tasks to localStorage:", error);
    showFeedback("Unable to save tasks to browser storage.", "error");
  }
}

/* ==========================================================================
   UI Feedback Helper
   ========================================================================== */

/**
 * Display accessible status or error feedback via the aria-live banner.
 * @param {string} message
 * @param {"success" | "error"} type
 */
function showFeedback(message, type) {
  feedbackBannerEl.className = "feedback-banner";
  if (!message) {
    feedbackBannerEl.textContent = "";
    return;
  }
  feedbackBannerEl.classList.add(type === "error" ? "is-error" : "is-success");
  feedbackBannerEl.textContent = message;
}

/* ==========================================================================
   State-Driven Filtering & Counters
   ========================================================================== */

/**
 * Return the tasks matching the currently selected filter.
 * @returns {Array}
 */
function filterTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

/**
 * Update Total, Active, and Completed counters, filter states, and Clear button.
 */
function updateTaskCounter() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;

  totalCountEl.textContent = String(total);
  activeCountEl.textContent = String(active);
  completedCountEl.textContent = String(completed);

  clearCompletedBtn.disabled = completed === 0;

  filterButtons.forEach((btn) => {
    const isSelected = btn.dataset.filter === currentFilter;
    btn.classList.toggle("is-active", isSelected);
    btn.setAttribute("aria-pressed", String(isSelected));
  });

  if (completed === 0 && !clearConfirmBar.hidden) {
    clearConfirmBar.hidden = true;
  }
}

/* ==========================================================================
   DOM Rendering (XSS-Safe via createElement & textContent)
   ========================================================================== */

/**
 * Render the task list based on current state and active filter.
 */
function renderTasks() {
  taskListEl.textContent = "";
  const visibleTasks = filterTasks();

  if (visibleTasks.length === 0) {
    emptyStateEl.hidden = false;
    if (tasks.length === 0) {
      emptyStateEl.textContent = "Your task list is empty. Add your first task above to get started.";
    } else if (currentFilter === "active") {
      emptyStateEl.textContent = "No active tasks remaining. Great job!";
    } else {
      emptyStateEl.textContent = "No completed tasks yet. Mark a task complete to see it here.";
    }
    updateTaskCounter();
    return;
  }

  emptyStateEl.hidden = true;
  const fragment = document.createDocumentFragment();

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item";
    if (task.completed) {
      li.classList.add("is-completed");
    }
    li.dataset.taskId = task.id;

    const mainDiv = document.createElement("div");
    mainDiv.className = "task-main";

    if (editingTaskId === task.id) {
      // Inline accessible edit mode
      const editLabel = document.createElement("label");
      editLabel.className = "sr-only";
      editLabel.htmlFor = `edit-${task.id}`;
      editLabel.textContent = `Edit task description for ${task.text}`;

      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.id = `edit-${task.id}`;
      editInput.className = "task-edit-input";
      editInput.value = task.text;
      editInput.maxLength = 140;
      editInput.setAttribute("aria-label", "Edit task description");

      mainDiv.appendChild(editLabel);
      mainDiv.appendChild(editInput);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "task-action-btn btn-save";
      saveBtn.dataset.action = "save-edit";
      saveBtn.textContent = "Save";
      saveBtn.setAttribute("aria-label", `Save changes for ${task.text}`);

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "task-action-btn";
      cancelBtn.dataset.action = "cancel-edit";
      cancelBtn.textContent = "Cancel";
      cancelBtn.setAttribute("aria-label", `Cancel editing ${task.text}`);

      actionsDiv.appendChild(saveBtn);
      actionsDiv.appendChild(cancelBtn);

      li.appendChild(mainDiv);
      li.appendChild(actionsDiv);
    } else {
      // Standard read/toggle/action mode
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = `task-chk-${task.id}`;
      checkbox.className = "task-checkbox";
      checkbox.checked = task.completed;

      const label = document.createElement("label");
      label.className = "task-text";
      label.htmlFor = checkbox.id;
      label.textContent = task.text;

      mainDiv.appendChild(checkbox);
      mainDiv.appendChild(label);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "task-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "task-action-btn btn-edit";
      editBtn.dataset.action = "edit";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", `Edit task: ${task.text}`);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "task-action-btn btn-delete";
      deleteBtn.dataset.action = "delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", `Delete task: ${task.text}`);

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(mainDiv);
      li.appendChild(actionsDiv);
    }

    fragment.appendChild(li);
  });

  taskListEl.appendChild(fragment);
  updateTaskCounter();

  // Focus edit input cleanly when entering edit mode
  if (editingTaskId) {
    const activeEditInput = document.getElementById(`edit-${editingTaskId}`);
    if (activeEditInput) {
      activeEditInput.focus();
      activeEditInput.select();
    }
  }
}

/* ==========================================================================
   CRUD Operations
   ========================================================================== */

/**
 * Generate a unique task ID.
 * @returns {string}
 */
function generateTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Create a new task after trimming and duplicate validation.
 * @param {string} rawText
 */
function addTask(rawText) {
  const trimmed = rawText.trim();

  if (!trimmed) {
    taskInput.setAttribute("aria-invalid", "true");
    showFeedback("Please enter a task description before adding.", "error");
    taskInput.focus();
    return;
  }

  const isDuplicate = tasks.some(
    (task) => task.text.toLowerCase() === trimmed.toLowerCase()
  );

  if (isDuplicate) {
    taskInput.setAttribute("aria-invalid", "true");
    showFeedback("This task already exists in your list.", "error");
    taskInput.focus();
    return;
  }

  taskInput.removeAttribute("aria-invalid");

  const newTask = {
    id: generateTaskId(),
    text: trimmed,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);
  saveTasks();

  // If user is viewing Completed, switch to All so new task is immediately visible
  if (currentFilter === "completed") {
    currentFilter = "all";
  }

  taskInput.value = "";
  renderTasks();
  showFeedback(`Added task: "${trimmed}".`, "success");
  taskInput.focus();
}

/**
 * Update an existing task's description.
 * @param {string} taskId
 * @param {string} newRawText
 */
function editTask(taskId, newRawText) {
  const trimmed = newRawText.trim();
  const editInput = document.getElementById(`edit-${taskId}`);

  if (!trimmed) {
    if (editInput) {
      editInput.setAttribute("aria-invalid", "true");
      editInput.focus();
    }
    showFeedback("Task description cannot be empty.", "error");
    return;
  }

  const isDuplicate = tasks.some(
    (task) => task.id !== taskId && task.text.toLowerCase() === trimmed.toLowerCase()
  );

  if (isDuplicate) {
    if (editInput) {
      editInput.setAttribute("aria-invalid", "true");
      editInput.focus();
    }
    showFeedback("Another task with this description already exists.", "error");
    return;
  }

  const target = tasks.find((task) => task.id === taskId);
  if (!target) return;

  target.text = trimmed;
  editingTaskId = null;
  saveTasks();
  renderTasks();
  showFeedback(`Updated task to "${trimmed}".`, "success");
}

/**
 * Toggle a task's completed state between active and completed.
 * @param {string} taskId
 */
function toggleTask(taskId) {
  const target = tasks.find((task) => task.id === taskId);
  if (!target) return;

  target.completed = !target.completed;
  saveTasks();
  renderTasks();
  showFeedback(
    target.completed
      ? `Marked "${target.text}" as completed.`
      : `Marked "${target.text}" as active.`,
    "success"
  );
}

/**
 * Delete a single task by ID.
 * @param {string} taskId
 */
function deleteTask(taskId) {
  const target = tasks.find((task) => task.id === taskId);
  if (!target) return;

  tasks = tasks.filter((task) => task.id !== taskId);
  if (editingTaskId === taskId) {
    editingTaskId = null;
  }
  saveTasks();
  renderTasks();
  showFeedback(`Deleted task: "${target.text}".`, "success");
}

/**
 * Clear all completed tasks after user confirmation.
 * @param {boolean} [confirmed=false]
 */
function clearCompletedTasks(confirmed = false) {
  const completedCount = tasks.filter((task) => task.completed).length;
  if (completedCount === 0) {
    showFeedback("There are no completed tasks to clear.", "error");
    return;
  }

  if (!confirmed) {
    clearConfirmText.textContent = `Remove ${completedCount} completed ${
      completedCount === 1 ? "task" : "tasks"
    }? This cannot be undone.`;
    clearConfirmBar.hidden = false;
    cancelClearBtn.focus();
    return;
  }

  tasks = tasks.filter((task) => !task.completed);
  clearConfirmBar.hidden = true;
  saveTasks();
  renderTasks();
  showFeedback(
    `Cleared ${completedCount} completed ${completedCount === 1 ? "task" : "tasks"}.`,
    "success"
  );
}

/* ==========================================================================
   Event Listeners & Event Delegation
   ========================================================================== */
function initEventListeners() {
  // 1. Form submit (Add Task button or Enter key)
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  // Clear error state as user types
  taskInput.addEventListener("input", () => {
    if (taskInput.getAttribute("aria-invalid") === "true" && taskInput.value.trim()) {
      taskInput.removeAttribute("aria-invalid");
      showFeedback("", "success");
    }
  });

  // 2. Event delegation on task list for Edit, Save, Cancel, Delete clicks
  taskListEl.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const taskItem = actionBtn.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.taskId;
    const action = actionBtn.dataset.action;

    if (action === "edit") {
      editingTaskId = taskId;
      renderTasks();
    } else if (action === "save-edit") {
      const editInput = document.getElementById(`edit-${taskId}`);
      if (editInput) {
        editTask(taskId, editInput.value);
      }
    } else if (action === "cancel-edit") {
      editingTaskId = null;
      renderTasks();
      showFeedback("Task edit cancelled.", "success");
    } else if (action === "delete") {
      deleteTask(taskId);
    }
  });

  // 3. Event delegation on task list for checkbox completion toggle
  taskListEl.addEventListener("change", (event) => {
    if (event.target.classList.contains("task-checkbox")) {
      const taskItem = event.target.closest(".task-item");
      if (taskItem) {
        toggleTask(taskItem.dataset.taskId);
      }
    }
  });

  // 4. Event delegation on task list for keyboard Save (Enter) & Cancel (Escape)
  taskListEl.addEventListener("keydown", (event) => {
    if (!event.target.classList.contains("task-edit-input")) return;

    const taskItem = event.target.closest(".task-item");
    if (!taskItem) return;
    const taskId = taskItem.dataset.taskId;

    if (event.key === "Enter") {
      event.preventDefault();
      editTask(taskId, event.target.value);
    } else if (event.key === "Escape") {
      event.preventDefault();
      editingTaskId = null;
      renderTasks();
      showFeedback("Task edit cancelled.", "success");
    }
  });

  // 5. Event delegation on filter group (All, Active, Completed)
  filterGroupEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-filter]");
    if (!btn) return;

    currentFilter = btn.dataset.filter;
    editingTaskId = null;
    renderTasks();
  });

  // 6. Clear completed confirmation workflow
  clearCompletedBtn.addEventListener("click", () => {
    clearCompletedTasks(false);
  });

  confirmClearBtn.addEventListener("click", () => {
    clearCompletedTasks(true);
  });

  cancelClearBtn.addEventListener("click", () => {
    clearConfirmBar.hidden = true;
    clearCompletedBtn.focus();
  });
}

/* ==========================================================================
   Application Initialization
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  initEventListeners();
  renderTasks();
});
