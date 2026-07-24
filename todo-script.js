// Task Manager Class
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        this.loadTasks();
        this.initializeEventListeners();
        this.render();
    }

    // Load tasks from localStorage
    loadTasks() {
        const saved = localStorage.getItem('tasks');
        this.tasks = saved ? JSON.parse(saved) : [];
    }

    // Save tasks to localStorage
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    // Add new task
    addTask(text, priority = 'medium') {
        if (!text.trim()) {
            alert('Please enter a task!');
            return false;
        }

        const task = {
            id: Date.now(),
            text: text.trim(),
            priority: priority,
            completed: false,
            createdAt: new Date().toLocaleString()
        };

        this.tasks.unshift(task);
        this.saveTasks();
        this.render();
        return true;
    }

    // Delete task
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.render();
        }
    }

    // Toggle task completion
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    // Update task
    updateTask(id, text, priority) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.text = text.trim();
            task.priority = priority;
            this.saveTasks();
            this.render();
            this.closeModal();
        }
    }

    // Clear all tasks
    clearAllTasks() {
        if (this.tasks.length === 0) {
            alert('No tasks to clear!');
            return;
        }

        if (confirm('Are you sure you want to delete ALL tasks? This cannot be undone.')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
        }
    }

    // Get filtered tasks
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            case 'high':
                return this.tasks.filter(t => t.priority === 'high');
            default:
                return this.tasks;
        }
    }

    // Get statistics
    getStats() {
        return {
            total: this.tasks.length,
            completed: this.tasks.filter(t => t.completed).length,
            pending: this.tasks.filter(t => !t.completed).length,
            highPriority: this.tasks.filter(t => t.priority === 'high').length
        };
    }

    // Initialize event listeners
    initializeEventListeners() {
        const taskInput = document.getElementById('taskInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const addBtn = document.getElementById('addBtn');
        const clearBtn = document.getElementById('clearBtn');
        const filterBtns = document.querySelectorAll('.filter-btn');

        addBtn.addEventListener('click', () => {
            if (this.addTask(taskInput.value, prioritySelect.value)) {
                taskInput.value = '';
                prioritySelect.value = 'medium';
                taskInput.focus();
            }
        });

        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addBtn.click();
            }
        });

        clearBtn.addEventListener('click', () => this.clearAllTasks());

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFilter = btn.dataset.filter;
                this.render();
            });
        });
    }

    // Create task element
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''} ${task.priority}-priority`;
        li.innerHTML = `
            <input type="checkbox" class="checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-meta">
                    <span class="priority-badge ${task.priority}">${task.priority} Priority</span>
                    <span class="task-date">${task.createdAt}</span>
                </div>
            </div>
            <div class="task-actions">
                <button class="task-btn task-btn-edit">✏️ Edit</button>
                <button class="task-btn task-btn-delete">🗑️ Delete</button>
            </div>
        `;

        // Checkbox listener
        li.querySelector('.checkbox').addEventListener('change', () => {
            this.toggleTask(task.id);
        });

        // Edit button listener
        li.querySelector('.task-btn-edit').addEventListener('click', () => {
            this.openModal(task);
        });

        // Delete button listener
        li.querySelector('.task-btn-delete').addEventListener('click', () => {
            this.deleteTask(task.id);
        });

        return li;
    }

    // Escape HTML special characters
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Open edit modal
    openModal(task) {
        this.editingTaskId = task.id;
        const modal = document.getElementById('editModal') || this.createModal();
        modal.querySelector('#editTaskInput').value = task.text;
        modal.querySelector('#editPrioritySelect').value = task.priority;
        modal.classList.add('active');
    }

    // Create modal
    createModal() {
        const modal = document.createElement('div');
        modal.id = 'editModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h2>Edit Task</h2>
                <div class="input-group">
                    <input type="text" id="editTaskInput" class="task-input" placeholder="Task text...">
                    <select id="editPrioritySelect" class="priority-select">
                        <option value="low">Low</option>
                        <option value="medium" selected>Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>
                <div class="modal-actions">
                    <button class="btn-cancel">Cancel</button>
                    <button class="btn-save">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector('.btn-save').addEventListener('click', () => {
            const text = modal.querySelector('#editTaskInput').value;
            const priority = modal.querySelector('#editPrioritySelect').value;
            this.updateTask(this.editingTaskId, text, priority);
        });

        modal.querySelector('.btn-cancel').addEventListener('click', () => {
            this.closeModal();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });

        return modal;
    }

    // Close modal
    closeModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Update statistics
    updateStats() {
        const stats = this.getStats();
        document.getElementById('totalTasks').textContent = stats.total;
        document.getElementById('completedTasks').textContent = stats.completed;
        document.getElementById('pendingTasks').textContent = stats.pending;
        document.getElementById('highPriorityTasks').textContent = stats.highPriority;
        document.getElementById('taskCount').textContent = `${this.getFilteredTasks().length} tasks`;
    }

    // Render tasks list
    render() {
        const tasksList = document.getElementById('tasksList');
        const emptyMessage = document.getElementById('emptyMessage');
        const filteredTasks = this.getFilteredTasks();

        tasksList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyMessage.style.display = 'block';
        } else {
            emptyMessage.style.display = 'none';
            filteredTasks.forEach(task => {
                tasksList.appendChild(this.createTaskElement(task));
            });
        }

        this.updateStats();
    }
}

// Initialize app when DOM is ready
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    console.log('✅ To-Do List App loaded successfully');
    console.log('📋 Features available:');
    console.log('- ✏️ Add tasks with priority levels');
    console.log('- ✅ Mark tasks as complete');
    console.log('- 🗑️ Delete tasks');
    console.log('- 📝 Edit existing tasks');
    console.log('- 🔍 Filter tasks');
    console.log('- 💾 Automatic local storage');
    console.log('- 📊 Statistics and analytics');
});