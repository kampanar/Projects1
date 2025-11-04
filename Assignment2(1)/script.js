document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('taskInput');
    const taskDateInput = document.getElementById('taskDate');
    const taskStartTimeInput = document.getElementById('taskStartTime');
    const taskEndTimeInput = document.getElementById('taskEndTime');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskList = document.getElementById('taskList');
    const clearCompletedBtn = document.getElementById('clearCompletedBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const noTasksMessage = document.getElementById('noTasksMessage');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let editTaskId = null;

    // Helper to format date for display
    const formatDateForDisplay = (dateString) => {
        if (!dateString) return '';
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const taskDate = new Date(dateString);

        const isToday = taskDate.toDateString() === today.toDateString();
        const isTomorrow = taskDate.toDateString() === tomorrow.toDateString();

        if (isToday) return 'Today';
        if (isTomorrow) return 'Tomorrow';

        // Otherwise, format it nicely
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        return taskDate.toLocaleDateString(undefined, options);
    };

    // Function to save tasks to localStorage
    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    // Function to render tasks to the DOM
    const renderTasks = () => {
        taskList.innerHTML = ''; // Clear existing tasks
        if (tasks.length === 0) {
            noTasksMessage.classList.remove('hidden'); // Show the "no tasks" message
            taskList.appendChild(noTasksMessage); // Add it back if it was removed
        } else {
            noTasksMessage.classList.add('hidden'); // Hide the "no tasks" message

            // Sort tasks by date and then by start time
            const sortedTasks = [...tasks].sort((a, b) => {
                const dateA = a.date ? new Date(a.date) : new Date(0); // Use epoch for no date
                const dateB = b.date ? new Date(b.date) : new Date(0);

                if (dateA.getTime() !== dateB.getTime()) {
                    return dateA.getTime() - dateB.getTime();
                }

                // If dates are the same, sort by start time
                const timeA = a.startTime ? a.startTime.replace(':', '') : '0000';
                const timeB = b.startTime ? b.startTime.replace(':', '') : '0000';
                return parseInt(timeA) - parseInt(timeB);
            });


            sortedTasks.forEach(task => {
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

        let dateTimeHTML = '';
        const formattedDate = formatDateForDisplay(task.date);
        const hasTime = task.startTime || task.endTime;

        if (formattedDate || hasTime) {
            dateTimeHTML = `<div class="task-datetime-display">`;
            if (formattedDate) {
                dateTimeHTML += `<span><i class="fas fa-calendar-alt"></i> ${formattedDate}</span>`;
            }
            if (task.startTime) {
                dateTimeHTML += `<span><i class="fas fa-clock"></i> ${task.startTime}`;
                if (task.endTime) {
                    dateTimeHTML += ` - ${task.endTime}`;
                }
                dateTimeHTML += `</span>`;
            } else if (task.endTime) { // If only end time, just show it
                 dateTimeHTML += `<span><i class="fas fa-clock"></i> Ends: ${task.endTime}</span>`;
            }
            dateTimeHTML += `</div>`;
        }


        listItem.innerHTML = `
            <div class="task-content-wrapper">
                <div class="task-main-content">
                    <div class="custom-checkbox" tabindex="0" role="checkbox" aria-checked="${task.completed}">
                        <i class="fas fa-check"></i>
                    </div>
                    <span class="task-text">${task.text}</span>
                </div>
                ${dateTimeHTML}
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

    const validateDateTime = (date, startTime, endTime) => {
        if (!startTime && !endTime) return true; // No time range, no validation needed

        if (startTime && !endTime) {
            alert('Please provide an End Time if you specify a Start Time.');
            return false;
        }
        if (!startTime && endTime) {
            alert('Please provide a Start Time if you specify an End Time.');
            return false;
        }

        if (startTime && endTime) {
            if (date) { // Only validate if a date is also present
                const startDateTime = new Date(`${date}T${startTime}`);
                const endDateTime = new Date(`${date}T${endTime}`);
                if (endDateTime <= startDateTime) {
                    alert('End Time must be after Start Time on the same day.');
                    return false;
                }
            } else { // If no date, assume same day and validate
                 const startParts = startTime.split(':').map(Number);
                 const endParts = endTime.split(':').map(Number);
                 if (endParts[0] < startParts[0] || (endParts[0] === startParts[0] && endParts[1] <= startParts[1])) {
                    alert('End Time must be after Start Time.');
                    return false;
                }
            }
        }
        return true;
    };

    const addOrUpdateTask = () => {
        const taskText = taskInput.value.trim();
        const taskDate = taskDateInput.value;
        const taskStartTime = taskStartTimeInput.value;
        const taskEndTime = taskEndTimeInput.value;

        if (taskText === '') {
            taskInput.classList.add('shake');
            setTimeout(() => {
                taskInput.classList.remove('shake');
            }, 500);
            return;
        }

        if (!validateDateTime(taskDate, taskStartTime, taskEndTime)) {
            return;
        }

        if (editTaskId) {
            // Update existing task
            const taskIndex = tasks.findIndex(task => task.id === editTaskId);
            if (taskIndex > -1) {
                tasks[taskIndex].text = taskText;
                tasks[taskIndex].date = taskDate;
                tasks[taskIndex].startTime = taskStartTime;
                tasks[taskIndex].endTime = taskEndTime;
            }
            editTaskId = null; // Reset edit mode
            addTaskBtn.innerHTML = '<i class="fas fa-plus icon-add"></i>';
            addTaskBtn.setAttribute('aria-label', 'Add new task');
        } else {
            // Add new task
            const newTask = {
                id: Date.now(),
                text: taskText,
                completed: false,
                date: taskDate,
                startTime: taskStartTime,
                endTime: taskEndTime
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
        taskInput.value = ''; // Clear input field
        taskDateInput.value = '';
        taskStartTimeInput.value = '';
        taskEndTimeInput.value = '';
        taskInput.focus(); // Keep focus on input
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
        if (e.target.closest('.task-main-content') || e.target.closest('.custom-checkbox')) {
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
            taskDateInput.value = tasks[taskIndex].date;
            taskStartTimeInput.value = tasks[taskIndex].startTime;
            taskEndTimeInput.value = tasks[taskIndex].endTime;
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

    // Set today's date as min for taskDate input
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
    const dd = String(today.getDate()).padStart(2, '0');
    taskDateInput.min = `${yyyy}-${mm}-${dd}`;


    // Initial render
    renderTasks();
});