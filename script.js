// TaskMaster Classic - Main Application Logic

class TodoApp {
    constructor() {
        this.todos = JSON.parse(localStorage.getItem('todos')) || [];
        this.filter = 'all';
        this.init();
    }

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
        this.updateStats();
        this.loadTheme();
    }

    cacheDOM() {
        this.input = document.getElementById('todo-input');
        this.addBtn = document.getElementById('add-btn');
        this.todoList = document.getElementById('todo-list');
        this.emptyState = document.getElementById('empty-state');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.progressBar = document.getElementById('progress-bar');
        this.progressText = document.getElementById('progress-text');
        this.completedCount = document.getElementById('completed-count');
        this.totalCount = document.getElementById('total-count');
        this.prioritySelect = document.getElementById('priority-select');
        this.dueDate = document.getElementById('due-date');
        this.categorySelect = document.getElementById('category-select');
        this.themeToggle = document.getElementById('theme-toggle');
    }

    bindEvents() {
        // Add todo
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // Filter buttons
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
                this.updateFilterUI(e.target);
            });
        });

        // Clear completed
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());

        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());

        // Set default date to today
        this.dueDate.valueAsDate = new Date();
    }

    addTodo() {
        const text = this.input.value.trim();
        if (!text) {
            this.input.focus();
            this.input.classList.add('ring-2', 'ring-red-500');
            setTimeout(() => this.input.classList.remove('ring-2', 'ring-red-500'), 1000);
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            priority: this.prioritySelect.value,
            dueDate: this.dueDate.value,
            category: this.categorySelect.value,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.save();
        this.render();
        this.updateStats();
        
        // Reset input
        this.input.value = '';
        this.input.focus();
        
        // Reset to defaults
        this.prioritySelect.value = 'medium';
        this.dueDate.valueAsDate = new Date();
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.save();
            this.render();
            this.updateStats();
        }
    }

    deleteTodo(id) {
        const element = document.querySelector(`[data-id="${id}"]`);
        if (element) {
            element.classList.add('removing');
            setTimeout(() => {
                this.todos = this.todos.filter(t => t.id !== id);
                this.save();
                this.render();
                this.updateStats();
            }, 300);
        }
    }

    editTodo(id, newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            this.save();
            this.render();
        }
    }

    setFilter(filter) {
        this.filter = filter;
        this.render();
    }

    updateFilterUI(activeBtn) {
        this.filterBtns.forEach(btn => {
            btn.classList.remove('bg-primary-50', 'text-primary-700', 'dark:bg-primary-900/30', 'dark:text-primary-300');
            btn.classList.add('text-gray-600', 'hover:bg-gray-50', 'dark:text-gray-400', 'dark:hover:bg-gray-700');
        });
        
        activeBtn.classList.remove('text-gray-600', 'hover:bg-gray-50', 'dark:text-gray-400', 'dark:hover:bg-gray-700');
        activeBtn.classList.add('bg-primary-50', 'text-primary-700', 'dark:bg-primary-900/30', 'dark:text-primary-300');
    }

    clearCompleted() {
        const completedIds = this.todos.filter(t => t.completed).map(t => t.id);
        
        completedIds.forEach((id, index) => {
            setTimeout(() => {
                const element = document.querySelector(`[data-id="${id}"]`);
                if (element) element.classList.add('removing');
            }, index * 50);
        });

        setTimeout(() => {
            this.todos = this.todos.filter(t => !t.completed);
            this.save();
            this.render();
            this.updateStats();
        }, completedIds.length * 50 + 300);
    }

    getFilteredTodos() {
        switch (this.filter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const filtered = this.getFilteredTodos();
        
        if (filtered.length === 0) {
            this.todoList.innerHTML = '';
            this.emptyState.classList.remove('hidden');
            this.emptyState.classList.add('flex');
            return;
        }

        this.emptyState.classList.add('hidden');
        this.emptyState.classList.remove('flex');

        this.todoList.innerHTML = filtered.map(todo => this.createTodoHTML(todo)).join('');
        
        // Re-attach event listeners to dynamic elements
        filtered.forEach(todo => {
            const element = document.querySelector(`[data-id="${todo.id}"]`);
            if (element) {
                const checkbox = element.querySelector('.todo-checkbox');
                const deleteBtn = element.querySelector('.delete-btn');
                const textSpan = element.querySelector('.todo-text');
                
                checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
                deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
                
                // Double click to edit
                textSpan.addEventListener('dblclick', () => {
                    if (!todo.completed) {
                        this.enableEditMode(element, todo);
                    }
                });
            }
        });

        feather.replace();
    }

    createTodoHTML(todo) {
        const priorityColors = {
            high: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400',
            medium: 'text-secondary-600 bg-secondary-50 dark:bg-secondary-900/20 dark:text-secondary-400',
            low: 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400'
        };

        const priorityLabels = {
            high: 'High',
            medium: 'Medium',
            low: 'Low'
        };

        const categoryIcons = {
            personal: 'user',
            work: 'briefcase',
            shopping: 'shopping-cart',
            health: 'heart',
            other: 'tag'
        };

        const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date().setHours(0,0,0,0) && !todo.completed;
        const dateClass = isOverdue ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-500 dark:text-gray-400';

        return `
            <div data-id="${todo.id}" class="todo-item group bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 p-4 flex items-center gap-4 priority-${todo.priority}">
                <div class="flex-shrink-0">
                    <input type="checkbox" 
                           class="todo-checkbox w-5 h-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer custom-checkbox" 
                           ${todo.completed ? 'checked' : ''}>
                </div>
                
                <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="todo-text text-gray-900 dark:text-gray-100 font-medium truncate ${todo.completed ? 'line-through text-gray-400 dark:text-gray-500' : ''}">
                            ${this.escapeHtml(todo.text)}
                        </span>
                    </div>
                    
                    <div class="flex items-center gap-3 text-xs">
                        <span class="px-2 py-0.5 rounded-full font-medium ${priorityColors[todo.priority]}">
                            ${priorityLabels[todo.priority]}
                        </span>
                        
                        ${todo.dueDate ? `
                            <span class="flex items-center gap-1 ${dateClass}">
                                <i data-feather="calendar" class="w-3 h-3"></i>
                                ${this.formatDate(todo.dueDate)}
                                ${isOverdue ? '<span class="text-red-600 dark:text-red-400">(Overdue)</span>' : ''}
                            </span>
                        ` : ''}
                        
                        <span class="flex items-center gap-1 text-gray-400 dark:text-gray-500">
                            <i data-feather="${categoryIcons[todo.category]}" class="w-3 h-3"></i>
                            <span class="capitalize">${todo.category}</span>
                        </span>
                    </div>
                </div>
                
                <button class="delete-btn opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all" title="Delete task">
                    <i data-feather="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        `;
    }

    enableEditMode(element, todo) {
        const textSpan = element.querySelector('.todo-text');
        const currentText = todo.text;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.className = 'w-full px-2 py-1 text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-700 border border-primary-300 dark:border-primary-600 rounded focus:outline-none focus:ring-2 focus:ring-primary-500';
        
        textSpan.replaceWith(input);
        input.focus();
        input.select();
        
        const save = () => {
            this.editTodo(todo.id, input.value);
        };
        
        input.addEventListener('blur', save);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        this.completedCount.textContent = completed;
        this.totalCount.textContent = total;
        this.progressText.textContent = `${percentage}%`;
        this.progressBar.style.width = `${percentage}%`;
        
        // Show/hide clear completed button
        if (completed > 0) {
            this.clearCompletedBtn.classList.remove('opacity-0', 'pointer-events-none');
        } else {
            this.clearCompletedBtn.classList.add('opacity-0', 'pointer-events-none');
        }
        
        // Update progress bar color based on completion
        if (percentage === 100) {
            this.progressBar.classList.remove('bg-primary-600');
            this.progressBar.classList.add('bg-green-500');
        } else {
            this.progressBar.classList.add('bg-primary-600');
            this.progressBar.classList.remove('bg-green-500');
        }
    }

    save() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    }

    toggleTheme() {
        const html = document.documentElement;
        if (html.classList.contains('dark')) {
            html.classList.remove('dark');
            html.classList.add('light');
            localStorage.setItem('theme', 'light');
        } else {
            html.classList.remove('light');
            html.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        const html = document.documentElement;
        
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            html.classList.remove('light');
            html.classList.add('dark');
        } else {
            html.classList.remove('dark');
            html.classList.add('light');
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});