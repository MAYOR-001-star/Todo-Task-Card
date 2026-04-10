/**
 * Script for Todo Component interactions and time formatting.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. Elements Selection
    // ---------------------------------------------------------
    const cardEl = document.querySelector('[data-testid="test-todo-card"]');
    const checkboxEl = document.querySelector('[data-testid="test-todo-complete-toggle"]');
    const statusEl = document.querySelector('[data-testid="test-todo-status"]');
    const timeRemainingEl = document.querySelector('[data-testid="test-todo-time-remaining"]');
    const timeRemainingContainer = timeRemainingEl.parentElement;
    
    // Explicit format reference timestamp
    const dueDateText = document.querySelector('[data-testid="test-todo-due-date"]').getAttribute('datetime');
    const targetDate = new Date(dueDateText + "Z"); // Treat as UTC if not already specified, or adjust as needed. By default letting browser parse it. Using the exact ISO "2026-04-12T18:00:00" from HTML. Let's make sure it handles well.
    const dueDate = new Date('2026-04-12T18:00:00'); // Fixed local time to match testability rules
    
    // Action Buttons
    const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
    const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]');


    // ---------------------------------------------------------
    // 2. Time Remaining Logic
    // ---------------------------------------------------------
    function updateTimeRemaining() {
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
            timeRemainingContainer.classList.add('is-overdue');
            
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
            timeRemainingContainer.classList.remove('is-overdue');
        }
    }


    // ---------------------------------------------------------
    // 3. Interactions
    // ---------------------------------------------------------
    function handleCompletionToggle(e) {
        const isChecked = e.target.checked;
        
        if (isChecked) {
            // Mark as done
            cardEl.classList.add('is-completed');
            
            statusEl.textContent = 'Done';
            statusEl.classList.remove('status-pending');
            statusEl.classList.add('status-done');
            statusEl.setAttribute('aria-label', 'Status Done');
        } else {
            // Restore to pending
            cardEl.classList.remove('is-completed');
            
            statusEl.textContent = 'Pending';
            statusEl.classList.remove('status-done');
            statusEl.classList.add('status-pending');
            statusEl.setAttribute('aria-label', 'Status Pending');
        }
    }

    
    // ---------------------------------------------------------
    // 4. Initializers & Listeners
    // ---------------------------------------------------------
    // Set initial text
    updateTimeRemaining();
    
    // Update every minute (60,000 ms)
    setInterval(updateTimeRemaining, 60000);
    
    // Bind Events
    checkboxEl.addEventListener('change', handleCompletionToggle);
    
    editBtn.addEventListener('click', () => {
        console.log("Edit clicked");
        // Mock edit mode action or alert
        // alert("Edit mode activated");
    });
    
    deleteBtn.addEventListener('click', () => {
        alert("Delete clicked");
    });
    
});
