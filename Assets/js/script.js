const todoForm = document.getElementById("todoForm");
const todoControl = document.getElementById("todo");
const completedControl = document.getElementById("completed");
const userIdControl = document.getElementById("userId");
const spinner = document.getElementById("spinner");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const todoContainer = document.getElementById("todoContainer");

const BASE_URL = "https://jsonplaceholder.typicode.com/todos";

function snackbar(title, icon) {
    Swal.fire({ title, icon, timer: 3000 });
}

function setLoading(isLoading) {
    spinner.classList.toggle("d-none", !isLoading);
}

async function apiRequest(url, options = {}, errorMsg = "Something went wrong") {
    setLoading(true);
    try {
        const res = await fetch(url, options);
        const text = await res.text();
        const data = text ? JSON.parse(text) : null;
        if (!res.ok) {
            const message = (data && data.message) || `${errorMsg} (status ${res.status})`;
            throw new Error(message);
        }
        return data;
    } catch (error) {
        console.error(`apiRequest failed [${url}]:`, error);
        snackbar(error.message || errorMsg, "error");
        throw error;
    } finally {
        setLoading(false);
    }
}

function createSingleTodoCard(todo) {
    return `
        <div class="col-md-4 mt-4" id="${todo.id}">
            <div class="card">
                <div class="card-header"><h3>UserId: ${todo.userId}</h3></div>
                <div class="card-body">
                    <p>${todo.title}</p>
                    <strong>${todo.completed}</strong>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                    <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>
    `;
}

function createTodoCards(arr) {
    const limited = arr.slice(0, 10);
    const html = limited.slice().reverse().map(createSingleTodoCard).join("");
    todoContainer.innerHTML = html;
}

async function fetchTodos() {
    try {
        const data = await apiRequest(BASE_URL, {}, "Error fetching todos");
        createTodoCards(data);
    } catch {}
}

function resetFormToAddMode() {
    todoForm.reset();
    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
    delete updateBtn.dataset.id;
}

async function onTodoSubmit(event) {
    event.preventDefault();
    const title = todoControl.value.trim();
    if (!title) {
        snackbar("Todo text is required", "warning");
        return;
    }
    const todoObj = {
        title,
        completed: completedControl.value === "true",
        userId: Number(userIdControl.value),
    };
    try {
        const newTodo = await apiRequest(BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(todoObj),
        }, "Error creating todo");
        todoContainer.insertAdjacentHTML("afterbegin", createSingleTodoCard(newTodo));
        todoForm.reset();
        snackbar("Todo created successfully", "success");
    } catch {}
}

async function onEdit(element) {
    const todoId = element.closest(".col-md-4").id;
    try {
        const todo = await apiRequest(`${BASE_URL}/${todoId}`, {}, "Error fetching todo");
        todoControl.value = todo.title;
        completedControl.value = String(todo.completed);
        userIdControl.value = todo.userId;
        updateBtn.dataset.id = todo.id;
        addBtn.classList.add("d-none");
        updateBtn.classList.remove("d-none");
        todoForm.scrollIntoView({ behavior: "smooth" });
    } catch {
    }
}

async function onTodoUpdate() {
    const todoId = updateBtn.dataset.id;
    if (!todoId) {
        snackbar("No todo selected to update", "warning");
        return;
    }
    const title = todoControl.value.trim();
    if (!title) {
        snackbar("Todo text is required", "warning");
        return;
    }
    const updatedObj = {
        title,
        completed: completedControl.value === "true",
        userId: Number(userIdControl.value),
    };
    try {
        const updatedTodo = await apiRequest(`${BASE_URL}/${todoId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedObj),
        }, "Error updating todo");
        const todoCard = document.getElementById(todoId);
        if (todoCard) {
            todoCard.querySelector(".card-body p").textContent = updatedTodo.title;
            todoCard.querySelector(".card-body strong").textContent = updatedTodo.completed;
            todoContainer.prepend(todoCard);
        }
        snackbar("Todo updated successfully", "success");
        resetFormToAddMode();
    } catch {}
}

async function onRemove(element) {
    const todoCard = element.closest(".col-md-4");
    const todoId = todoCard.id;
    try {
        await apiRequest(`${BASE_URL}/${todoId}`, { method: "DELETE" }, "Error deleting todo");
        todoCard.remove();
        snackbar("Todo deleted successfully", "success");
    } catch {}
}

fetchTodos();
todoForm.addEventListener("submit", onTodoSubmit);
updateBtn.addEventListener("click", onTodoUpdate);