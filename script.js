/**
 * Script for Todo Component — Stage 1
 * Handles: Edit mode, Status transitions, Priority changes,
 *          Expand/Collapse, Overdue logic, Time updates, Accessibility
 */

document.addEventListener('DOMContentLoaded', () => {
    const tasksList    = document.getElementById('tasks-list');
    const emptyState   = document.getElementById('empty-state');
    const addTaskBtn   = document.getElementById('add-task-btn');

    // ── Template snapshot ──────────────────────────────────────────────────
    const initialCard     = document.querySelector('.todo-card');
    const cardTemplateHTML = initialCard ? initialCard.outerHTML : '';

    // Description collapse threshold (characters)
    const COLLAPSE_THRESHOLD = 200;

    // Time-update interval (ms) — 30 seconds
    const TIME_INTERVAL_MS = 30000;

    // ──────────────────────────────────────────────────────────────────────
    // Empty state helper
    // ──────────────────────────────────────────────────────────────────────
    function checkEmptyState() {
        const cards = tasksList.querySelectorAll('.todo-card');
        emptyState.classList.toggle('hidden', cards.length > 0);
    }

    // ──────────────────────────────────────────────────────────────────────
    // Time Remaining Logic
    // ──────────────────────────────────────────────────────────────────────
    function formatTimeRemaining(dueDate, isDone) {
        if (isDone) return 'Completed';

        const now    = new Date();
        const diffMs = dueDate - now;

        if (diffMs < 0) {
            const abs     = Math.abs(diffMs);
            const totalMin = Math.floor(abs / 60000);
            const hrs     = Math.floor(totalMin / 60);
            const days    = Math.floor(hrs / 24);
            const mins    = totalMin % 60;

            if (days > 0)       return `Overdue by ${days} day${days > 1 ? 's' : ''}`;
            if (hrs > 0)        return `Overdue by ${hrs} hour${hrs > 1 ? 's' : ''}`;
            if (totalMin > 0)   return `Overdue by ${totalMin} minute${totalMin > 1 ? 's' : ''}`;
            return 'Overdue';
        }

        const totalMin = Math.floor(diffMs / 60000);
        const hrs      = Math.floor(totalMin / 60);
        const days     = Math.floor(hrs / 24);
        const mins     = totalMin % 60;
        const remHrs   = hrs % 24;

        if (days > 1)          return `Due in ${days} days`;
        if (days === 1) {
            if (remHrs > 0)    return `Due in 1 day ${remHrs}h`;
            return 'Due tomorrow';
        }
        if (hrs > 0 && mins > 0) return `Due in ${hrs}h ${mins}m`;
        if (hrs > 0)           return `Due in ${hrs} hour${hrs > 1 ? 's' : ''}`;
        if (totalMin > 0)      return `Due in ${totalMin} minute${totalMin > 1 ? 's' : ''}`;
        return 'Due now!';
    }

    function updateTimeDisplay(cardEl) {
        const dueDateStr      = cardEl.dataset.due;
        const dueDate         = new Date(dueDateStr);
        const isDone          = cardEl.dataset.status === 'Done';
        const timeRemainingEl = cardEl.querySelector('[data-testid="test-todo-time-remaining"]');
        const timeContainer   = timeRemainingEl?.closest('.time-remaining');
        const overdueEl       = cardEl.querySelector('[data-testid="test-todo-overdue-indicator"]');

        if (!timeRemainingEl) return;

        const text    = formatTimeRemaining(dueDate, isDone);
        const isOver  = !isDone && dueDate < new Date();

        timeRemainingEl.textContent = text;

        if (timeContainer) {
            timeContainer.classList.toggle('is-overdue', isOver);
        }
        if (overdueEl) {
            overdueEl.classList.toggle('hidden', !isOver);
        }
    }

    // ──────────────────────────────────────────────────────────────────────
    // Priority Utilities
    // ──────────────────────────────────────────────────────────────────────
    const priorityMeta = {
        Low:    { icon: '🟢', badgeClass: 'priority-low',    cardClass: 'priority-low-card'    },
        Medium: { icon: '🟡', badgeClass: 'priority-medium', cardClass: 'priority-medium-card' },
        High:   { icon: '🔥', badgeClass: 'priority-high',   cardClass: 'priority-high-card'   },
    };

    function applyPriority(cardEl, priority) {
        const meta       = priorityMeta[priority] || priorityMeta.Medium;
        const priorityBadge = cardEl.querySelector('[data-testid="test-todo-priority"]');
        const indicator  = cardEl.querySelector('[data-testid="test-todo-priority-indicator"]');

        // Remove all priority card classes & set new
        ['priority-low-card', 'priority-medium-card', 'priority-high-card'].forEach(c => cardEl.classList.remove(c));
        cardEl.classList.add(meta.cardClass);
        cardEl.dataset.priority = priority;

        if (priorityBadge) {
            priorityBadge.textContent = `${meta.icon} ${priority}`;
            priorityBadge.className   = `badge ${meta.badgeClass}`;
            priorityBadge.setAttribute('aria-label', `Priority: ${priority}`);
        }

        if (indicator) {
            indicator.setAttribute('aria-label', `Priority: ${priority}`);
        }
    }

    // ──────────────────────────────────────────────────────────────────────
    // Status Utilities
    // ──────────────────────────────────────────────────────────────────────
    const statusMeta = {
        'Pending':     { badgeClass: 'status-pending',     cardClass: '',              label: 'Pending'     },
        'In Progress': { badgeClass: 'status-in-progress', cardClass: 'is-in-progress', label: 'In Progress' },
        'Done':        { badgeClass: 'status-done',        cardClass: 'is-completed',  label: 'Done'        },
    };

    function applyStatus(cardEl, status) {
        const meta       = statusMeta[status] || statusMeta['Pending'];
        const statusBadge = cardEl.querySelector('[data-testid="test-todo-status"]');
        const statusCtrl  = cardEl.querySelector('[data-testid="test-todo-status-control"]');
        const checkbox    = cardEl.querySelector('[data-testid="test-todo-complete-toggle"]');

        // Store status on data attribute
        cardEl.dataset.status = status;

        // Remove all state classes
        ['is-completed', 'is-in-progress'].forEach(c => cardEl.classList.remove(c));
        if (meta.cardClass) cardEl.classList.add(meta.cardClass);

        // Update status badge text/class
        if (statusBadge) {
            statusBadge.textContent = status;
            statusBadge.className   = `badge ${meta.badgeClass}`;
            statusBadge.setAttribute('aria-label', `Status: ${status}`);
        }

        // Sync select
        if (statusCtrl) statusCtrl.value = status;

        // Sync checkbox
        if (checkbox) checkbox.checked = (status === 'Done');

        // Update time display (stops when Done)
        updateTimeDisplay(cardEl);
    }

    // ──────────────────────────────────────────────────────────────────────
    // Expand / Collapse
    // ──────────────────────────────────────────────────────────────────────
    function initExpandCollapse(cardEl) {
        const collapsible = cardEl.querySelector('[data-testid="test-todo-collapsible-section"]');
        const toggle      = cardEl.querySelector('[data-testid="test-todo-expand-toggle"]');
        const descEl      = cardEl.querySelector('[data-testid="test-todo-description"]');

        if (!collapsible || !toggle || !descEl) return;

        const textLength = descEl.textContent.trim().length;

        if (textLength <= COLLAPSE_THRESHOLD) {
            // Short description — no toggle needed
            collapsible.classList.add('is-expanded');
            toggle.classList.add('hidden');
            return;
        }

        // Long description — default collapsed
        collapsible.classList.add('is-collapsed');
        toggle.setAttribute('aria-expanded', 'false');

        toggle.addEventListener('click', () => {
            const expanded = toggle.getAttribute('aria-expanded') === 'true';
            if (expanded) {
                collapsible.classList.remove('is-expanded');
                collapsible.classList.add('is-collapsed');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.querySelector('.expand-label').textContent = 'Show more';
            } else {
                collapsible.classList.remove('is-collapsed');
                collapsible.classList.add('is-expanded');
                toggle.setAttribute('aria-expanded', 'true');
                toggle.querySelector('.expand-label').textContent = 'Show less';
            }
        });
    }

    // ──────────────────────────────────────────────────────────────────────
    // Edit Mode
    // ──────────────────────────────────────────────────────────────────────
    function initEditMode(cardEl) {
        const editBtn      = cardEl.querySelector('[data-testid="test-todo-edit-button"]');
        const saveBtn      = cardEl.querySelector('[data-testid="test-todo-save-button"]');
        const cancelBtn    = cardEl.querySelector('[data-testid="test-todo-cancel-button"]');
        const viewMode     = cardEl.querySelector('.card-view-mode');
        const editForm     = cardEl.querySelector('[data-testid="test-todo-edit-form"]');

        // Edit form fields
        const titleInput   = cardEl.querySelector('[data-testid="test-todo-edit-title-input"]');
        const descInput    = cardEl.querySelector('[data-testid="test-todo-edit-description-input"]');
        const prioritySel  = cardEl.querySelector('[data-testid="test-todo-edit-priority-select"]');
        const dueDateInput = cardEl.querySelector('[data-testid="test-todo-edit-due-date-input"]');

        // Display elements
        const titleEl      = cardEl.querySelector('[data-testid="test-todo-title"]');
        const descEl       = cardEl.querySelector('[data-testid="test-todo-description"]');
        const dueDateEl    = cardEl.querySelector('[data-testid="test-todo-due-date"]');

        if (!editBtn || !saveBtn || !cancelBtn || !viewMode || !editForm) return;

        // Snapshot of values before edit (for cancel)
        let snapshot = {};

        function openEditMode() {
            // Take snapshot
            snapshot = {
                title:    titleEl?.textContent.trim()   || '',
                desc:     descEl?.textContent.trim()    || '',
                priority: cardEl.dataset.priority       || 'Medium',
                due:      cardEl.dataset.due            || '',
            };

            // Populate form
            if (titleInput)   titleInput.value   = snapshot.title;
            if (descInput)    descInput.value     = snapshot.desc;
            if (prioritySel)  prioritySel.value   = snapshot.priority;
            if (dueDateInput) {
                // Convert ISO string to datetime-local format (YYYY-MM-DDTHH:MM)
                const iso = snapshot.due.slice(0, 16);
                dueDateInput.value = iso;
            }

            // Switch views
            viewMode.classList.add('hidden');
            editForm.classList.remove('hidden');

            // Focus first field
            titleInput?.focus();
        }

        function closeEditMode(restoreSnapshot) {
            if (restoreSnapshot) {
                // Restore from snapshot
                if (titleEl)    titleEl.textContent   = snapshot.title;
                if (descEl)     descEl.textContent     = snapshot.desc;
                applyPriority(cardEl, snapshot.priority);
                if (snapshot.due) {
                    cardEl.dataset.due = snapshot.due;
                    if (dueDateEl) {
                        const d = new Date(snapshot.due);
                        dueDateEl.setAttribute('datetime', snapshot.due);
                        dueDateEl.textContent = formatDueDate(d);
                    }
                }
                updateTimeDisplay(cardEl);
            }
            // Re-evaluate expand/collapse
            initExpandCollapse(cardEl);

            editForm.classList.add('hidden');
            viewMode.classList.remove('hidden');

            // Return focus to edit button
            editBtn.focus();
        }

        function saveEditMode() {
            const newTitle    = titleInput?.value.trim()   || snapshot.title;
            const newDesc     = descInput?.value.trim()    || snapshot.desc;
            const newPriority = prioritySel?.value         || snapshot.priority;
            const newDue      = dueDateInput?.value;

            // Apply title
            if (titleEl && newTitle) titleEl.textContent = newTitle;

            // Apply description
            if (descEl && newDesc)   descEl.textContent  = newDesc;

            // Apply priority
            applyPriority(cardEl, newPriority);

            // Apply due date
            if (newDue) {
                const isoString = new Date(newDue).toISOString();
                const localDateStr = newDue; // keeps local time
                cardEl.dataset.due = newDue;
                if (dueDateEl) {
                    dueDateEl.setAttribute('datetime', newDue);
                    dueDateEl.textContent = formatDueDate(new Date(newDue));
                }
            }

            closeEditMode(false);
        }

        editBtn.addEventListener('click', openEditMode);

        editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveEditMode();
        });

        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            saveEditMode();
        });

        cancelBtn.addEventListener('click', () => closeEditMode(true));

        // Optional: Trap focus inside edit form
        editForm.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeEditMode(true);
            }
            if (e.key === 'Tab') {
                const focusables = Array.from(editForm.querySelectorAll(
                    'input, textarea, select, button:not([disabled])'
                )).filter(el => !el.closest('.hidden'));

                if (focusables.length === 0) return;
                const first = focusables[0];
                const last  = focusables[focusables.length - 1];

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }

    // ──────────────────────────────────────────────────────────────────────
    // Format a Date object as "Due Apr 16, 2026"
    // ──────────────────────────────────────────────────────────────────────
    function formatDueDate(date) {
        if (!(date instanceof Date) || isNaN(date)) return '';
        return 'Due ' + date.toLocaleDateString('en-US', {
            month: 'short',
            day:   'numeric',
            year:  'numeric',
        });
    }

    // ──────────────────────────────────────────────────────────────────────
    // Bind all events to a card
    // ──────────────────────────────────────────────────────────────────────
    function bindCardEvents(cardEl) {
        // Unique IDs for accessibility
        const uid         = 'todo-' + Math.random().toString(36).substr(2, 9);
        const checkboxEl  = cardEl.querySelector('[data-testid="test-todo-complete-toggle"]');
        const checkLabel  = cardEl.querySelector('.checkbox-custom');
        const collapsible = cardEl.querySelector('[data-testid="test-todo-collapsible-section"]');
        const toggle      = cardEl.querySelector('[data-testid="test-todo-expand-toggle"]');
        const deleteBtn   = cardEl.querySelector('[data-testid="test-todo-delete-button"]');
        const statusCtrl  = cardEl.querySelector('[data-testid="test-todo-status-control"]');

        // Assign unique IDs
        if (checkboxEl && checkLabel) {
            checkboxEl.id = `${uid}-checkbox`;
            checkLabel.setAttribute('for', `${uid}-checkbox`);
        }

        if (collapsible && toggle) {
            collapsible.id = `${uid}-collapsible`;
            toggle.setAttribute('aria-controls', `${uid}-collapsible`);
        }

        // Unique IDs for edit form elements
        const editTitle = cardEl.querySelector('[data-testid="test-todo-edit-title-input"]');
        const editDesc  = cardEl.querySelector('[data-testid="test-todo-edit-description-input"]');
        const editPrio  = cardEl.querySelector('[data-testid="test-todo-edit-priority-select"]');
        const editDue   = cardEl.querySelector('[data-testid="test-todo-edit-due-date-input"]');
        const statusSel = cardEl.querySelector('.status-select');

        if (editTitle) {
            editTitle.id = `${uid}-edit-title`;
            const lbl = editTitle.previousElementSibling;
            if (lbl?.tagName === 'LABEL') lbl.setAttribute('for', `${uid}-edit-title`);
        }
        if (editDesc) {
            editDesc.id = `${uid}-edit-desc`;
            const lbl = editDesc.previousElementSibling;
            if (lbl?.tagName === 'LABEL') lbl.setAttribute('for', `${uid}-edit-desc`);
        }
        if (editPrio) {
            editPrio.id = `${uid}-edit-prio`;
            const lbl = editPrio.previousElementSibling;
            if (lbl?.tagName === 'LABEL') lbl.setAttribute('for', `${uid}-edit-prio`);
        }
        if (editDue) {
            editDue.id = `${uid}-edit-due`;
            const lbl = editDue.previousElementSibling;
            if (lbl?.tagName === 'LABEL') lbl.setAttribute('for', `${uid}-edit-due`);
        }
        if (statusSel) {
            statusSel.id = `${uid}-status`;
            const lbl = cardEl.querySelector('.status-label');
            if (lbl) lbl.setAttribute('for', `${uid}-status`);
        }

        // ── Initial time update ──────────────────────────────────────────
        updateTimeDisplay(cardEl);

        // ── Set up interval (every 30s); stop when Done ──────────────────
        cardEl._timeInterval = setInterval(() => {
            if (cardEl.dataset.status !== 'Done') {
                updateTimeDisplay(cardEl);
            }
        }, TIME_INTERVAL_MS);

        // ── Checkbox toggle ──────────────────────────────────────────────
        if (checkboxEl) {
            checkboxEl.addEventListener('change', () => {
                const newStatus = checkboxEl.checked ? 'Done' : 'Pending';
                applyStatus(cardEl, newStatus);
                if (statusCtrl) statusCtrl.value = newStatus;
            });
        }

        // ── Status control dropdown ──────────────────────────────────────
        if (statusCtrl) {
            statusCtrl.addEventListener('change', () => {
                applyStatus(cardEl, statusCtrl.value);
            });
        }

        // ── Delete button ────────────────────────────────────────────────
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this task?')) {
                    clearInterval(cardEl._timeInterval);
                    cardEl.remove();
                    checkEmptyState();
                }
            });
        }

        // ── Init sub-features ────────────────────────────────────────────
        initExpandCollapse(cardEl);
        initEditMode(cardEl);

        // Apply initial visual states
        applyPriority(cardEl, cardEl.dataset.priority || 'Medium');
        applyStatus(cardEl, cardEl.dataset.status     || 'Pending');
    }

    // ──────────────────────────────────────────────────────────────────────
    // Add Task via button
    // ──────────────────────────────────────────────────────────────────────
    if (addTaskBtn && cardTemplateHTML) {
        addTaskBtn.addEventListener('click', () => {
            const title = prompt('Enter task title:', 'New Task');
            if (!title?.trim()) return;

            const desc = prompt('Enter task description:', 'Task description here.');
            if (desc === null) return;

            const tempDiv  = document.createElement('div');
            tempDiv.innerHTML = cardTemplateHTML;
            const newCard  = tempDiv.firstElementChild;

            // Reset to new content
            const newTitleEl = newCard.querySelector('[data-testid="test-todo-title"]');
            const newDescEl  = newCard.querySelector('[data-testid="test-todo-description"]');
            if (newTitleEl) newTitleEl.textContent = title.trim();
            if (newDescEl)  newDescEl.textContent  = desc.trim();

            // Default state
            newCard.dataset.priority = 'Medium';
            newCard.dataset.status   = 'Pending';
            // Default due: 7 days from now
            const defaultDue = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
            newCard.dataset.due = defaultDue;

            const dueDateEl = newCard.querySelector('[data-testid="test-todo-due-date"]');
            if (dueDateEl) {
                dueDateEl.setAttribute('datetime', defaultDue);
                dueDateEl.textContent = formatDueDate(new Date(defaultDue));
            }

            // Reset checkbox
            const checkbox = newCard.querySelector('[data-testid="test-todo-complete-toggle"]');
            if (checkbox) checkbox.checked = false;

            // Reset expand/collapse state
            const collapsible = newCard.querySelector('[data-testid="test-todo-collapsible-section"]');
            if (collapsible) {
                collapsible.classList.remove('is-collapsed', 'is-expanded');
            }

            tasksList.appendChild(newCard);
            bindCardEvents(newCard);
            checkEmptyState();
        });
    }

    // ──────────────────────────────────────────────────────────────────────
    // Init all existing cards
    // ──────────────────────────────────────────────────────────────────────
    tasksList.querySelectorAll('.todo-card').forEach(card => bindCardEvents(card));
    checkEmptyState();
});
