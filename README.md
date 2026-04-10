# Testable Todo Item Card

A highly accessible, responsive, and automated-test-ready Todo Card component. Built with a modern dark-mode aesthetic using semantic HTML, pure CSS, and vanilla JavaScript.

## Features

- ✨ **Modern Aesthetic:** Clean slate dark-mode design with smooth transitions and glassmorphic touches.
- ♿ **Accessible (a11y):** Fully semantic markup (`<article>`, `<time>`, native `<button>` and `<input>`). Keyboard navigable with pronounced focus-visible states and `aria-live="polite"` dynamic regions.
- 📱 **Fully Responsive:** Fluid Flexbox layout optimized for 320px–1200px screens. Prevents layout shifts and overflow issues dynamically.
- 🧪 **Automation Ready:** Elements are strictly mapped with `data-testid` attributes to comply with strict Automated Testing standard constraints.
- ⏱️ **Real-Time Data:** JavaScript logic seamlessly calculates remaining time down to the minute and visually indicates overdue tasks seamlessly.

## Files Structure

- **`index.html`**: The semantic structure of the component with strict `data-testid` bindings.
- **`style.css`**: Vanilla CSS providing custom variables, responsive media queries, state adjustments (completed, overdue), and cross-device scaling.
- **`script.js`**: DOM interactions encapsulating time-remaining logic parsing, state management (toggle), and click handlers.

## Test IDs

The UI adheres precisely to the test IDs mapped across the markup:

- `test-todo-card`: The root card container
- `test-todo-title`: Task title header
- `test-todo-description`: Paragraph containing task instructions
- `test-todo-priority`: Indicator metric (High, Medium, Low)
- `test-todo-due-date`: Accessible `<time>` element node
- `test-todo-time-remaining`: Dynamic relative text ("Due tomorrow", "Overdue")
- `test-todo-status`: Readout describing task lifecycle (Pending/Done)
- `test-todo-complete-toggle`: Native checkbox input bridging state modifications
- `test-todo-tags`: Node managing `<ul role="list">` items
  - `test-todo-tag-work` and `test-todo-tag-urgent` specific mapping
- `test-todo-edit-button` & `test-todo-delete-button`: Interactive actions 

## How to use

Simply open `index.html` directly in your web browser. No compilation or dependencies are required.
