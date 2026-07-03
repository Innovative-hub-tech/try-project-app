// DOM Elements
const taskInput = document.getElementById('taskInput');
const dueDate = document.getElementById('dueDate');
const dueTime = document.getElementById('dueTime');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');

// Initialize tasks from localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Load tasks on page load
document.addEventListener('DOMContentLoaded', () => {
    renderTasks();
});

// Add task on button click
addBtn.addEventListener('click', addTask);

// Add task on Enter key press
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// Add a new task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: taskText,
        dueDate: dueDate.value || null,
        dueTime: dueTime.value || null,
        createdAt: new Date().toISOString(),
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskInput.value = '';
    dueDate.value = '';
    dueTime.value = '';
    taskInput.focus();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// Check if task is overdue
function isOverdue(task) {
    if (!task.dueDate || task.completed) return false;
    
    const dueDateTime = new Date(task.dueDate + (task.dueTime ? `T${task.dueTime}` : 'T23:59:59'));
    return dueDateTime < new Date();
}

// Format date and time for display
function formatDateTime(dateStr, timeStr) {
    if (!dateStr) return 'No due date';
    
    const date = new Date(dateStr + (timeStr ? `T${timeStr}` : 'T00:00:00'));
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    const formattedTime = timeStr ? new Date(`2000-01-01T${timeStr}`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '';
    
    return timeStr ? `${formattedDate} at ${formattedTime}` : formattedDate;
}

// Format timestamp
function formatTimestamp(isoString) {
    const date = new Date(isoString);
    const options = { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('en-US', options);
}

// Render all tasks
function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tasks.forEach(task => {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const overdue = isOverdue(task);
        const dueClass = task.completed ? 'completed' : overdue ? 'overdue' : '';

        taskItem.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <div class="task-content">
                <div class="task-text">${escapeHtml(task.text)}</div>
                <div class="task-details">
                    <div class="due-info ${dueClass}">
                        📅 Due: ${formatDateTime(task.dueDate, task.dueTime)}
                        ${overdue && !task.completed ? ' <span style="color: #ff5252; font-weight: 800;">⚠️ OVERDUE</span>' : ''}
                    </div>
                    <div class="timestamp">⏱️ Added: ${formatTimestamp(task.createdAt)}</div>
                </div>
            </div>
            <button class="delete-btn" onclick="deleteTask(${task.id})">DELETE</button>
        `;

        taskList.appendChild(taskItem);
    });
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
