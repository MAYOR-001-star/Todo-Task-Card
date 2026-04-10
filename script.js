/**
 * Script for Todo Component interactions, time formatting, and dynamic list management.
 */

document.addEventListener('DOMContentLoaded', () => {
    const tasksList = document.getElementById('tasks-list');
    const emptyState = document.getElementById('empty-state');
    const addTaskBtn = document.getElementById('add-task-btn');
    
    // Store the HTML of the first card as a template for new cards
    const initialCard = document.querySelector('.todo-card');
    const cardTemplateHTML = initialCard ? initialCard.outerHTML : '';

    // Standard fixed due date for demonstration/testability
    const dueDate = new Date('2026-04-12T18:00:00');

    // ---------------------------------------------------------
    // Function to check and toggle empty state visibility
    // ---------------------------------------------------------
    function checkEmptyState() {
        const cards = tasksList.querySelectorAll('.todo-card');
        if (cards.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }
    }

    // ---------------------------------------------------------
    // Shared Time Remaining Logic
    // ---------------------------------------------------------
    function calculateTimeRemaining(timeRemainingEl, containerEl) {
        const now = new Date();
        const diffMs = dueDate - now;

        if (diffMs < 0) {
            // Overdue state
            const diffAbs = Math.abs(diffMs);
            const hoursOverdue = Math.floor(diffAbs / (1000 * 60 * 60));
            const daysOverdue = Math.floor(hoursOverdue / 24);

            let text = '';
            if (daysOverdue > 0) {
                text = `Overdue by ${daysOverdue} day${daysOverdue > 1 ? 's' : ''}`;
            } else if (hoursOverdue > 0) {
                text = `Overdue by ${hoursOverdue} hour${hoursOverdue > 1 ? 's' : ''}`;
            } else {
                const minsOverdue = Math.floor(diffAbs / (1000 * 60));
                text = `Overdue by ${minsOverdue} minute${minsOverdue > 1 ? 's' : ''}`;
            }

            timeRemainingEl.textContent = text;
            containerEl.classList.add('is-overdue');
            
        } else {
            // Pending State
            const hoursRemaining = Math.floor(diffMs / (1000 * 60 * 60));
            const daysRemaining = Math.floor(hoursRemaining / 24);

            let text = '';
            if (daysRemaining > 1) {
                text = `Due in ${daysRemaining} days`;
            } else if (daysRemaining === 1) {
                text = `Due tomorrow`;
            } else if (hoursRemaining > 0) {
                text = `Due in ${hoursRemaining} hour${hoursRemaining > 1 ? 's' : ''}`;
            } else {
                const minsRemaining = Math.floor(diffMs / (1000 * 60));
                if (minsRemaining <= 0) {
                    text = `Due now!`;
                } else {
                    text = `Due in ${minsRemaining} min${minsRemaining > 1 ? 's' : ''}`;
                }
            }

            timeRemainingEl.textContent = text;
            containerEl.classList.remove('is-overdue');
        }
    }

    // ---------------------------------------------------------
    // Bind Events & Logic per Card
    // ---------------------------------------------------------
    function bindCardEvents(cardEl) {
        const checkboxEl = cardEl.querySelector('[data-testid="test-todo-complete-toggle"]');
        const statusEl = cardEl.querySelector('[data-testid="test-todo-status"]');
        const timeRemainingEl = cardEl.querySelector('[data-testid="test-todo-time-remaining"]');
        const timeRemainingContainer = timeRemainingEl.parentElement;
        const editBtn = cardEl.querySelector('[data-testid="test-todo-edit-button"]');
        const deleteBtn = cardEl.querySelector('[data-testid="test-todo-delete-button"]');
        const titleEl = cardEl.querySelector('[data-testid="test-todo-title"]');
        const descEl = cardEl.querySelector('[data-testid="test-todo-description"]');

        // Due ID uniqueness on dynamic generation
        const dynamicId = 'todo-complete-' + Math.random().toString(36).substr(2, 9);
        checkboxEl.id = dynamicId;
        cardEl.querySelector('.checkbox-custom').setAttribute('for', dynamicId);

        // Initial update and interval for time remaining
        calculateTimeRemaining(timeRemainingEl, timeRemainingContainer);
        // Save interval ID on card element to clear it when removed
        cardEl.timeInterval = setInterval(() => {
            calculateTimeRemaining(timeRemainingEl, timeRemainingContainer);
        }, 60000);

        // Toggle handling
        checkboxEl.addEventListener('change', (e) => {
            if (e.target.checked) {
                cardEl.classList.add('is-completed');
                statusEl.textContent = 'Done';
                statusEl.classList.remove('status-pending');
                statusEl.classList.add('status-done');
                statusEl.setAttribute('aria-label', 'Status Done');
            } else {
                cardEl.classList.remove('is-completed');
                statusEl.textContent = 'Pending';
                statusEl.classList.remove('status-done');
                statusEl.classList.add('status-pending');
                statusEl.setAttribute('aria-label', 'Status Pending');
            }
        });

        // Edit Action
        editBtn.addEventListener('click', () => {
            const newTitle = prompt("Edit title:", titleEl.textContent.trim());
            if (newTitle !== null && newTitle.trim() !== '') {
                titleEl.textContent = newTitle.trim();
            }

            const newDesc = prompt("Edit description:", descEl.textContent.trim());
            if (newDesc !== null && newDesc.trim() !== '') {
                descEl.textContent = newDesc.trim();
            }
        });

        // Delete Action
        deleteBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to delete this task?")) {
                clearInterval(cardEl.timeInterval);
                cardEl.remove();
                checkEmptyState();
            }
        });
    }

    // ---------------------------------------------------------
    // Add Task Button
    // ---------------------------------------------------------
    if (addTaskBtn && cardTemplateHTML) {
        addTaskBtn.addEventListener('click', () => {
            const title = prompt("Enter task title:", "New Task");
            if (!title) return; // Cancelled
            
            const desc = prompt("Enter task description:", "Task description here.");
            if (!desc) return; // Cancelled

            // Create temporary container to parse HTML string
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = cardTemplateHTML;
            const newCard = tempDiv.firstElementChild;

            // Update text before appending
            newCard.querySelector('[data-testid="test-todo-title"]').textContent = title;
            newCard.querySelector('[data-testid="test-todo-description"]').textContent = desc;

            // Append safely
            tasksList.appendChild(newCard);
            bindCardEvents(newCard);
            checkEmptyState();
        });
    }

    // ---------------------------------------------------------
    // Init existing cards
    // ---------------------------------------------------------
    const existingCards = tasksList.querySelectorAll('.todo-card');
    existingCards.forEach(card => bindCardEvents(card));
    checkEmptyState();

});
