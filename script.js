
        let todos = [];
        let currentFilter = 'all';

        // Load todos from localStorage on page load
        window.addEventListener('load', function() {
            const saved = localStorage.getItem('todos');
            if (saved) {
                todos = JSON.parse(saved);
            }
            renderTodos();
        });

        // Save todos to localStorage
        function saveTodos() {
            localStorage.setItem('todos', JSON.stringify(todos));
        }

        // Add todo
        function addTodo() {
            const input = document.getElementById('todoInput');
            const dateInput = document.getElementById('todoDate');
            const timeInput = document.getElementById('todoTime');
            const text = input.value.trim();

            if (text === '') {
                input.classList.add('error');
                const originalPlaceholder = input.placeholder;
                input.placeholder ="Please enter task first";
            
                setTimeout(function () {
                    input.classList.remove('error');
                    input.placeholder = originalPlaceholder;
                },2000);
                return;
            }

            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toLocaleString(),
                dueDate: dateInput.value || null,
                dueTime: timeInput.value || null
            };

            todos.unshift(todo);
            input.value = '';
            dateInput.value = '';
            timeInput.value = '';
            saveTodos();
            renderTodos();
        }

        // Toggle todo completion
        function toggleTodo(id) {
            const todo = todos.find(function(t) { return t.id === id; });
            if (todo) {
                todo.completed = !todo.completed;
                saveTodos();
                renderTodos();
            }
        }

        // Delete todo
        function deleteTodo(id) {
            todos = todos.filter(function(t) { return t.id !== id; });
            saveTodos();
            renderTodos();
        }

        // Clear completed todos
        function clearCompleted() {
            todos = todos.filter(function(t) { return !t.completed; });
            saveTodos();
            renderTodos();
        }

        // Check if task is overdue
        function isOverdue(todo) {
            if (!todo.dueDate || todo.completed) return false;
            
            const now = new Date();
            const dueDateTime = new Date(todo.dueDate + (todo.dueTime ? ' ' + todo.dueTime : ''));
            
            return dueDateTime < now;
        }

        // Format due date/time
        function formatDueDateTime(dueDate, dueTime) {
            if (!dueDate) return '';
            
            const date = new Date(dueDate);
            const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            
            if (dueTime) {
                return dateStr + ' at ' + dueTime;
            }
            return dateStr;
        }

        // Filter todos
        function filterTodos(filter) {
            currentFilter = filter;
            
            // Update active tab
            const tabs = document.querySelectorAll('.filter-tab');
            tabs.forEach(function(tab) {
                tab.classList.remove('active');
                if (tab.getAttribute('data-filter') === filter) {
                    tab.classList.add('active');
                }
            });

            renderTodos();
        }

        // Render todos
        function renderTodos() {
            const todoList = document.getElementById('todoList');
            const totalTasks = document.getElementById('totalTasks');
            const activeTasks = document.getElementById('activeTasks');
            const completedTasks = document.getElementById('completedTasks');
            const clearBtn = document.getElementById('clearCompletedBtn');

            // Filter todos based on current filter

            let filteredTodos = todos;
            if (currentFilter === 'active') {
                filteredTodos = todos.filter(function(t) { return !t.completed; });
            } else if (currentFilter === 'completed') {
                filteredTodos = todos.filter(function(t) { return t.completed; });
            }

            // Update stats
            totalTasks.textContent = todos.length;
            activeTasks.textContent = todos.filter(function(t) { return !t.completed; }).length;
            completedTasks.textContent = todos.filter(function(t) { return t.completed; }).length;

            // Show/hide clear completed button
            const hasCompleted = todos.some(function(t) { return t.completed; });
            clearBtn.style.display = hasCompleted ? 'block' : 'none';

            // Render todos
            if (filteredTodos.length === 0) {
                const emptyMessages = {
                    all: { icon: '📝', text: 'No tasks yet', subtext: 'Add a task to get started!' },
                    active: { icon: '🎉', text: 'All done!', subtext: 'No active tasks remaining' },
                    completed: { icon: '✅', text: 'No completed tasks', subtext: 'Complete some tasks to see them here' }
                };
                const message = emptyMessages[currentFilter];

                todoList.innerHTML = '<div class="empty-state">' +
                    '<div class="empty-icon">' + message.icon + '</div>' +
                    '<div class="empty-text">' + message.text + '</div>' +
                    '<div class="empty-subtext">' + message.subtext + '</div>' +
                    '</div>';
            } else {
                todoList.innerHTML = filteredTodos.map(function(todo) {
                    const overdue = isOverdue(todo);
                    const dueDateTimeStr = formatDueDateTime(todo.dueDate, todo.dueTime);
                    
                    return '<div class="todo-item ' + (todo.completed ? 'completed' : '') + ' ' + (overdue ? 'overdue' : '') + '">' +
                        '<div class="todo-main">' +
                        '<div class="todo-checkbox ' + (todo.completed ? 'checked' : '') + '" onclick="toggleTodo(' + todo.id + ')"></div>' +
                        '<div class="todo-text">' + todo.text + '</div>' +
                        '<button class="todo-delete" onclick="deleteTodo(' + todo.id + ')">×</button>' +
                        '</div>' +
                        '<div class="todo-meta">' +
                        '<div class="todo-meta-item">📅 ' + todo.createdAt + '</div>' +
                        (dueDateTimeStr ? '<div class="todo-meta-item ' + (overdue ? 'overdue-text' : '') + '">⏰ Due: ' + dueDateTimeStr + (overdue ? ' (Overdue!)' : '') + '</div>' : '') +
                        '</div>' +
                        '</div>';
                }).join('');
            }
        }

        // Event listeners
        document.getElementById('addBtn').addEventListener('click', addTodo);

        document.getElementById('todoInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTodo();
            }
        });

        document.getElementById('clearCompletedBtn').addEventListener('click', clearCompleted);

        // Filter tab click handlers
        document.querySelectorAll('.filter-tab').forEach(function(tab) {
            tab.addEventListener('click', function() {
                filterTodos(this.getAttribute('data-filter'));
            });
        });
    