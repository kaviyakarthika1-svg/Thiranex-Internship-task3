
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = [];
let currentFilter = "all";

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem("tasks"));

        tasks = Array.isArray(savedTasks)
            ? savedTasks.filter(task =>
                task &&
                typeof task.id === "string" &&
                typeof task.text === "string" &&
                task.text.trim() !== "" &&
                typeof task.completed === "boolean"
            )
            : [];
    } catch (error) {
        tasks = [];
    }

    saveTasks();
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    if (filteredTasks.length === 0) {
        const message = document.createElement("li");
        message.className = "empty-message";
        message.textContent = "No tasks found!";
        taskList.appendChild(message);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = task.id;

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";
        editButton.type = "button";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";
        deleteButton.type = "button";

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });

    const remaining = tasks.filter(task => !task.completed).length;
    taskCount.textContent = `${remaining} tasks remaining`;
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    const newTask = {
        id: crypto.randomUUID(),
        text: text,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    taskInput.value = "";
    taskInput.focus();
});

taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button || !taskList.contains(button)) {
        return;
    }

    const li = button.closest(".task-item");

    if (!li) {
        return;
    }

    const id = li.dataset.id;
    const task = tasks.find(task => task.id === id);

    if (!task) {
        return;
    }

    const action = button.dataset.action;

    if (action === "edit") {
        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText === null) {
            return;
        }

        const newText = updatedText.trim();

        if (newText === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = newText;
        saveTasks();
        displayTasks();
    }

    if (action === "delete") {
        const confirmDelete = confirm("Are you sure you want to delete this task?");

        if (!confirmDelete) {
            return;
        }

        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        displayTasks();
    }
});

taskList.addEventListener("change", function(event) {
    if (!event.target.matches('input[type="checkbox"]')) {
        return;
    }

    const li = event.target.closest(".task-item");

    if (!li) {
        return;
    }

    const task = tasks.find(task => task.id === li.dataset.id);

    if (task) {
        task.completed = event.target.checked;
        saveTasks();
        displayTasks();
    }
});

filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = this.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        this.classList.add("active");
        this.setAttribute("aria-pressed", "true");

        displayTasks();
    });
});

loadTasks();
displayTasks();
