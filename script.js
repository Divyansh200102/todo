// Simple To-Do App with localStorage, filters, edit, delete
(function () {
  const STORAGE_KEY = "todos-v1";

  /** @type {{id:string,text:string,done:boolean}[]} */
  let todos = [];
  let currentFilter = "all"; // all | active | completed

  // DOM
  const form = document.getElementById("todo-form");
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const counter = document.getElementById("counter");
  const clearBtn = document.getElementById("clear-completed");
  const filterButtons = Array.from(document.querySelectorAll(".filter"));

  // Init
  document.addEventListener("DOMContentLoaded", () => {
    todos = loadTodos();
    render();
  });

  // Helpers
  const uid = () => Math.random().toString(36).slice(2, 10);

  function loadTodos() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function filteredTodos() {
    if (currentFilter === "active") return todos.filter(t => !t.done);
    if (currentFilter === "completed") return todos.filter(t => t.done);
    return todos;
  }

  function updateCounter() {
    const active = todos.filter(t => !t.done).length;
    const total = todos.length;
    counter.textContent = `${active} active / ${total} total`;
  }

  function setActiveFilter(btn) {
    filterButtons.forEach(b => {
      const isActive = b === btn;
      b.classList.toggle("is-active", isActive);
      b.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  // Render
  function render() {
    list.innerHTML = "";
    const items = filteredTodos();
    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "todo";
      li.innerHTML = `<span class="text" style="grid-column: 1 / -1; color:#92a2b5;">No tasks yet. Add one above!</span>`;
      list.appendChild(li);
    } else {
      for (const t of items) {
        list.appendChild(renderItem(t));
      }
    }
    updateCounter();
    saveTodos();
  }

  function renderItem(todo) {
    const li = document.createElement("li");
    li.className = "todo" + (todo.done ? " completed" : "");
    li.dataset.id = todo.id;

    // Checkbox
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.ariaLabel = "Mark complete";
    checkbox.addEventListener("change", () => {
      todo.done = checkbox.checked;
      render();
    });

    // Text (double-click to edit)
    const text = document.createElement("div");
    text.className = "text";
    text.textContent = todo.text;
    text.title = "Double-click to edit";
    text.addEventListener("dblclick", () => enterEditMode(li, todo));

    // Actions
    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn";
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => enterEditMode(li, todo));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn danger";
    delBtn.type = "button";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      todos = todos.filter(t => t.id !== todo.id);
      render();
    });

    actions.append(editBtn, delBtn);
    li.append(checkbox, text, actions);
    return li;
  }

  function enterEditMode(li, todo) {
    const current = li.querySelector(".text");
    const input = document.createElement("input");
    input.className = "edit-input";
    input.value = todo.text;
    input.setAttribute("aria-label", "Edit task");
    li.replaceChild(input, current);
    input.focus();
    input.setSelectionRange(todo.text.length, todo.text.length);

    const finish = (commit) => {
      if (commit) {
        const v = input.value.trim();
        if (v) todo.text = v;
      }
      render();
    };

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true);
      else if (e.key === "Escape") finish(false);
    });
    input.addEventListener("blur", () => finish(true));
  }

  // Events
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    todos.unshift({ id: uid(), text, done: false });
    input.value = "";
    render();
  });

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      setActiveFilter(btn);
      render();
    });
  });

  clearBtn.addEventListener("click", () => {
    todos = todos.filter(t => !t.done);
    render();
  });
})();
