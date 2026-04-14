//  STATE
const state = {
    title:       'Complete HNG Internship Project',
    description: 'Build a fully accessible, responsive Todo Card component with all required test IDs and proper semantics. This includes editing mode, status transitions, priority changes, expand/collapse behavior, and more dynamic time handling with slightly richer accessibility patterns for a complete interactive experience.',
    priority:    'High',
    dueDate:     new Date('2026-04-18T18:00:00'),
    status:      'Pending',      
    isComplete:  false,
    isEditMode:  false,
    isExpanded:  false,
};

// Snapshot for cancel
let savedState = null;

// Interval reference
let timeInterval = null;

// Character threshold to trigger collapse
const COLLAPSE_THRESHOLD = 120;

//  DOM REFERENCES
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelector(sel);

const els = {
    // View mode
    viewMode:         $('viewMode'),
    todoTitle:        $$('[data-testid="test-todo-title"]'),
    statusBadge:      $$('[data-testid="test-todo-status"]'),
    statusControl:    $$('[data-testid="test-todo-status-control"]'),
    priorityBadge:    $$('[data-testid="test-todo-priority"]'),
    priorityIndicator:$$('[data-testid="test-todo-priority-indicator"]'),
    dueDate:          $$('[data-testid="test-todo-due-date"]'),
    overdueIndicator: $('overdueIndicator'),
    timeRemaining:    $('timeRemaining'),
    description:      $$('[data-testid="test-todo-description"]'),
    collapsible:      $('collapsibleSection'),
    expandToggle:     $('expandToggle'),
    expandLabel:      $$('#expandToggle .expand-label'),
    checkbox:         $$('[data-testid="test-todo-complete-toggle"]'),
    editButton:       $('editButton'),
    deleteButton:     $('deleteButton'),
    todoCard:         $$('[data-testid="test-todo-card"]'),

    // Edit mode
    editMode:         $('editMode'),
    editTitle:        $('editTitle'),
    editDescription:  $('editDescription'),
    editPriority:     $('editPriority'),
    editDueDate:      $('editDueDate'),
    saveButton:       $('saveButton'),
    cancelButton:     $('cancelButton'),
};

//  TIME UTILITIES
function formatTimeRemaining(dueDate, status) {
    if (status === 'Done') {
        return { text: 'Completed', cls: 'done' };
    }

    const now  = new Date();
    const diff = dueDate - now;
    const abs  = Math.abs(diff);

    const totalMinutes = Math.floor(abs / 60000);
    const totalHours   = Math.floor(abs / 3600000);
    const totalDays    = Math.floor(abs / 86400000);

    if (diff < 0) {
        // Overdue
        if (totalMinutes < 1)  return { text: 'Overdue by less than a minute', cls: 'overdue' };
        if (totalMinutes < 60) return { text: `Overdue by ${totalMinutes} minute${totalMinutes !== 1 ? 's' : ''}`, cls: 'overdue' };
        if (totalHours < 24)   return { text: `Overdue by ${totalHours} hour${totalHours !== 1 ? 's' : ''}`,     cls: 'overdue' };
        return { text: `Overdue by ${totalDays} day${totalDays !== 1 ? 's' : ''}`, cls: 'overdue' };
    }

    // Due soon (within 1 hour)
    if (totalMinutes < 1)  return { text: 'Due right now!', cls: 'due-soon' };
    if (totalMinutes < 60) return { text: `Due in ${totalMinutes} minute${totalMinutes !== 1 ? 's' : ''}`, cls: 'due-soon' };

    // Due today
    if (totalHours < 24) return { text: `Due in ${totalHours} hour${totalHours !== 1 ? 's' : ''}`, cls: '' };

    // Tomorrow
    if (totalDays === 1) return { text: 'Due tomorrow', cls: '' };

    return { text: `Due in ${totalDays} days`, cls: '' };
}

function toDatetimeLocalValue(date) {
    // Format date for datetime-local input
    const pad = n => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDisplayDate(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

//  RENDER — single source of truth
function render() {
    const { title, description, priority, dueDate, status, isComplete, isEditMode, isExpanded } = state;
    const isOverdue = dueDate < new Date() && status !== 'Done';

    // ---- Toggle view / edit mode ----
    els.viewMode.style.display = isEditMode ? 'none' : '';
    els.editMode.style.display = isEditMode ? ''     : 'none';

    if (isEditMode) return; // Only render view elements when in view mode

    // ---- Title ----
    els.todoTitle.textContent = title;
    els.todoTitle.classList.toggle('completed', isComplete);

    // ---- Status badge ----
    const statusMap = {
        'Pending':     { cls: 'status-pending',     text: 'Pending'     },
        'In Progress': { cls: 'status-inprogress',  text: 'In Progress' },
        'Done':        { cls: 'status-done',         text: 'Done'       },
    };
    const s = statusMap[status] || statusMap['Pending'];
    els.statusBadge.textContent = s.text;
    els.statusBadge.className   = `status-badge ${s.cls}`;
    els.statusBadge.setAttribute('aria-label', `Current task status: ${status}`);

    // ---- Status control dropdown ----
    els.statusControl.value = status;

    // ---- Checkbox ----
    els.checkbox.checked = isComplete;

    // ---- Priority badge ----
    const prioMap = {
        'High':   'priority-high',
        'Medium': 'priority-medium',
        'Low':    'priority-low',
    };
    els.priorityBadge.textContent = `${priority} Priority`;
    els.priorityBadge.className   = `priority-badge ${prioMap[priority] || 'priority-low'}`;
    els.priorityBadge.setAttribute('aria-label', `Task priority: ${priority}`);

    // ---- Priority indicator ----
    els.priorityIndicator.className = `priority-indicator priority-indicator-${priority.toLowerCase()}`;

    // ---- Due date ----
    els.dueDate.textContent = `Due ${formatDisplayDate(dueDate)}`;
    els.dueDate.setAttribute('datetime', dueDate.toISOString());
    els.dueDate.classList.toggle('overdue', isOverdue);

    // ---- Overdue indicator ----
    els.overdueIndicator.style.display = isOverdue ? 'inline-flex' : 'none';

    // ---- Time remaining ----
    const timeResult = formatTimeRemaining(dueDate, status);
    els.timeRemaining.textContent = timeResult.text;
    els.timeRemaining.className   = `time-remaining${timeResult.cls ? ' ' + timeResult.cls : ''}`;

    // ---- Card-level state classes ----
    els.todoCard.classList.toggle('card-done',    status === 'Done');
    els.todoCard.classList.toggle('card-overdue', isOverdue);

    // ---- Description text ----
    els.description.textContent = description;

    // ---- Expand / collapse ----
    const isLong = description.length > COLLAPSE_THRESHOLD;
    if (isLong) {
        els.expandToggle.classList.remove('hidden');
        els.collapsible.classList.toggle('collapsed', !isExpanded);
        els.collapsible.classList.toggle('expanded',  isExpanded);
        els.expandToggle.setAttribute('aria-expanded', String(isExpanded));
        els.expandLabel.textContent = isExpanded ? 'Show less' : 'Show more';
    } else {
        els.expandToggle.classList.add('hidden');
        els.collapsible.classList.remove('collapsed');
        els.collapsible.classList.add('expanded');
    }

    // ---- Timer management ----
    if (status === 'Done') {
        clearInterval(timeInterval);
        timeInterval = null;
    } else if (!timeInterval) {
        timeInterval = setInterval(updateTime, 30000);
    }
}

//  UPDATE TIME (called by interval)
function updateTime() {
    if (state.status === 'Done') return;
    const timeResult = formatTimeRemaining(state.dueDate, state.status);
    els.timeRemaining.textContent = timeResult.text;
    els.timeRemaining.className   = `time-remaining${timeResult.cls ? ' ' + timeResult.cls : ''}`;

    // Re-check overdue
    const isOverdue = state.dueDate < new Date() && state.status !== 'Done';
    els.overdueIndicator.style.display = isOverdue ? 'inline-flex' : 'none';
    els.dueDate.classList.toggle('overdue', isOverdue);
    els.todoCard.classList.toggle('card-overdue', isOverdue);
}

//  EVENT HANDLERS

// --- Checkbox ---
function handleCheckbox() {
    state.isComplete = els.checkbox.checked;
    state.status     = state.isComplete ? 'Done' : 'Pending';
    render();
}

// --- Status dropdown ---
function handleStatusControl() {
    state.status     = els.statusControl.value;
    state.isComplete = state.status === 'Done';
    render();
}

// --- Expand toggle ---
function handleExpandToggle() {
    state.isExpanded = !state.isExpanded;
    render();
    // Keep focus on toggle
    els.expandToggle.focus();
}

// --- Edit button → open edit mode ---
function handleEditOpen() {
    // Save snapshot for cancel
    savedState = { ...state, dueDate: new Date(state.dueDate) };

    // Populate form
    els.editTitle.value       = state.title;
    els.editDescription.value = state.description;
    els.editPriority.value    = state.priority;
    els.editDueDate.value     = toDatetimeLocalValue(state.dueDate);

    state.isEditMode = true;
    render();

    // Move focus into form
    els.editTitle.focus();
}

// --- Save button ---
function handleSave() {
    const newTitle = els.editTitle.value.trim();
    if (newTitle) state.title = newTitle;

    const newDesc = els.editDescription.value.trim();
    state.description = newDesc || state.description;

    state.priority = els.editPriority.value;

    const rawDate = els.editDueDate.value;
    if (rawDate) state.dueDate = new Date(rawDate);

    // Reset expansion when description changes
    state.isExpanded = false;

    state.isEditMode = false;
    savedState       = null;

    render();
    els.editButton.focus();
}

// --- Cancel button ---
function handleCancel() {
    if (savedState) {
        Object.assign(state, savedState);
        savedState = null;
    }
    state.isEditMode = false;
    render();
    els.editButton.focus();
}

// --- Delete button ---
function handleDelete() {
    const confirmed = confirm('Delete this task? This action cannot be undone.');
    if (confirmed) {
        const card = els.todoCard;
        card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        card.style.opacity    = '0';
        card.style.transform  = 'scale(0.96)';
        setTimeout(() => {
            card.remove();
        }, 300);
    }
}

// --- Keyboard trap in edit form (optional a11y bonus) ---
function handleEditKeydown(e) {
    if (e.key !== 'Tab') return;

    const focusable = Array.from(els.editMode.querySelectorAll(
        'input, textarea, select, button'
    )).filter(el => !el.disabled);

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
        if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
        }
    } else {
        if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
}

//  INIT
function init() {
    // Attach event listeners
    els.checkbox.addEventListener('change',    handleCheckbox);
    els.statusControl.addEventListener('change', handleStatusControl);
    els.expandToggle.addEventListener('click',  handleExpandToggle);
    els.editButton.addEventListener('click',    handleEditOpen);
    els.saveButton.addEventListener('click',    handleSave);
    els.cancelButton.addEventListener('click',  handleCancel);
    els.deleteButton.addEventListener('click',  handleDelete);
    els.editMode.addEventListener('keydown',    handleEditKeydown);

    // Initial render
    render();

    // Start interval
    timeInterval = setInterval(updateTime, 30000);
}

document.addEventListener('DOMContentLoaded', init);