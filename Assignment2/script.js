document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const noTasksMessage = document.getElementById('noTasksMessage');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let editTaskId = null;

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        taskList.innerHTML = ''; // Clear existing tasks
        if (tasks.length === 0) {
            noTasksMessage.classList.remove('hidden'); // Show the "no tasks" message
            taskList.appendChild(noTasksMessage); // Add it back if it was removed
        } else {
            noTasksMessage.classList.add('hidden'); // Hide the "no tasks" message

            tasks.forEach(task => {
                const listItem = createTaskElement(task);
                taskList.appendChild(listItem);
            });
        }
    };

    const createTaskElement = (task) => {
        const listItem = document.createElement('li');
        listItem.classList.add('task-item');
        if (task.completed) {
            listItem.classList.add('completed');
        }
        listItem.setAttribute('data-id', task.id);

        listItem.innerHTML = `
            <div class="task-content">
                <div class="custom-checkbox" tabindex="0" role="checkbox" aria-checked="${task.completed}">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${task.text}</span>
            </div>
            <div class="task-actions">
                <button class="edit-btn" aria-label="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" aria-label="Delete task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
        return listItem;
    };

    const addOrUpdateTask = () => {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            taskInput.classList.add('shake');
            setTimeout(() => {
                taskInput.classList.remove('shake');
            }, 500);
            return;
        }

        if (editTaskId) {
            // Update existing task
            const taskIndex = tasks.findIndex(task => task.id === editTaskId);
            if (taskIndex > -1) {
                tasks[taskIndex].text = taskText;
            }
            editTaskId = null; // Reset edit mode
            addTaskBtn.innerHTML = '<i class="fas fa-plus icon-add"></i>';
            addTaskBtn.setAttribute('aria-label', 'Add new task');
        } else {
            // Add new task
            const newTask = {
                id: Date.now(),
                text: taskText,
                completed: false
            };
            tasks.push(newTask);
            // After adding, find the new item and apply an animation class
            setTimeout(() => { // Small delay to ensure it's rendered first
                const newItem = document.querySelector(`[data-id="${newTask.id}"]`);
                if (newItem) newItem.classList.add('added');
            }, 50);
        }

        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    };

    addTaskBtn.addEventListener('click', addOrUpdateTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addOrUpdateTask();
        }
    });

    taskList.addEventListener('click', (e) => {
        const listItem = e.target.closest('.task-item');
        if (!listItem) return;

        const taskId = parseInt(listItem.getAttribute('data-id'));
        const taskIndex = tasks.findIndex(task => task.id === taskId);

        if (taskIndex === -1) return;

        // Toggle task completion
        if (e.target.closest('.task-content') || e.target.closest('.custom-checkbox')) {
            const wasCompleted = tasks[taskIndex].completed;
            tasks[taskIndex].completed = !wasCompleted;
            saveTasks();
            renderTasks(); // Re-render to apply 'completed' class

            // Add a temporary animation class for a visual 'pop'
            if (!wasCompleted) {
                const updatedItem = document.querySelector(`[data-id="${taskId}"]`);
                if (updatedItem) {
                    updatedItem.classList.add('sparkle-check');
                    setTimeout(() => updatedItem.classList.remove('sparkle-check'), 800);
                }
            }
        }

        // Edit task
        if (e.target.closest('.edit-btn')) {
            editTaskId = taskId;
            taskInput.value = tasks[taskIndex].text;
            addTaskBtn.innerHTML = '<i class="fas fa-save icon-save"></i>';
            addTaskBtn.setAttribute('aria-label', 'Update task');
            taskInput.focus();
        }

        // Delete task
        if (e.target.closest('.delete-btn')) {
            listItem.classList.add('fade-out');
            listItem.addEventListener('animationend', () => {
                tasks.splice(taskIndex, 1);
                saveTasks();
                renderTasks();
            }, { once: true });
        }
    });

    clearCompletedBtn.addEventListener('click', () => {
        const initialTaskCount = tasks.length;
        tasks = tasks.filter(task => !task.completed);
        if (tasks.length < initialTaskCount) {
            saveTasks();
            renderTasks();
        }
    });

    clearAllBtn.addEventListener('click', () => {
        if (confirm('💣 Are you absolutely sure you want to clear ALL tasks? This action cannot be undone! 💣')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    });

    // Initial render
    renderTasks();
});