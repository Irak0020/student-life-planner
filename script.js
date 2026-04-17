// ──────────────────────────────────────────────
//  STATE — load from localStorage or use defaults
// ──────────────────────────────────────────────
let tasks  = JSON.parse(localStorage.getItem('planner_tasks'))  || [];
let habits = JSON.parse(localStorage.getItem('planner_habits')) || [];
let goals  = JSON.parse(localStorage.getItem('planner_goals'))  || [];

let taskFilter = 'all';
let editId = null;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ──────────────────────────────────────────────
//  SAVE — write all data to localStorage
// ──────────────────────────────────────────────
function save() {
  localStorage.setItem('planner_tasks',  JSON.stringify(tasks));
  localStorage.setItem('planner_habits', JSON.stringify(habits));
  localStorage.setItem('planner_goals',  JSON.stringify(goals));
  updateStats();
}

// ──────────────────────────────────────────────
//  STATS — update the 4 numbers at the top
// ──────────────────────────────────────────────
function updateStats() {
  document.getElementById('stat-total').textContent  = tasks.length;
  document.getElementById('stat-done').textContent   = tasks.filter(t => t.done).length;
  document.getElementById('stat-habits').textContent = habits.length;
  document.getElementById('stat-goals').textContent  = goals.length;
}

// ──────────────────────────────────────────────
//  TASKS
// ──────────────────────────────────────────────

// Add a new task from the input field
function addTask() {
  const input = document.getElementById('task-input');
  const text  = input.value.trim();
  if (!text) { toast('Please enter a task name.'); return; }

  tasks.push({
    id:       Date.now(),
    text,
    priority: document.getElementById('task-priority').value,
    done:     false
  });

  input.value = '';
  save();
  renderTasks();
  toast('Task added!');
}

// Toggle done/undone for a task
function toggleTask(id) {
  const t = tasks.find(t => t.id === id);
  if (t) { t.done = !t.done; save(); renderTasks(); }
}

// Remove a task
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  renderTasks();
  toast('Task deleted.');
}

// Open the edit modal for a task
function openEditModal(id) {
  const t = tasks.find(t => t.id === id);
  if (!t) return;
  editId = id;
  document.getElementById('edit-task-text').value     = t.text;
  document.getElementById('edit-task-priority').value = t.priority;
  document.getElementById('edit-modal').classList.add('open');
}

// Close the modal without saving
function closeModal() {
  document.getElementById('edit-modal').classList.remove('open');
  editId = null;
}

// Save changes from the edit modal
function saveEdit() {
  const t = tasks.find(t => t.id === editId);
  if (!t) return;
  const newText = document.getElementById('edit-task-text').value.trim();
  if (!newText) { toast('Task name cannot be empty.'); return; }

  t.text     = newText;
  t.priority = document.getElementById('edit-task-priority').value;
  save();
  renderTasks();
  closeModal();
  toast('Task updated!');
}

// Switch between All / Active / Done filters
function setFilter(f, btn) {
  taskFilter = f;
  document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTasks();
}

// Build the task list in the DOM
function renderTasks() {
  const list  = document.getElementById('task-list');
  const empty = document.getElementById('task-empty');

  let filtered = tasks;
  if (taskFilter === 'active') filtered = tasks.filter(t => !t.done);
  if (taskFilter === 'done')   filtered = tasks.filter(t =>  t.done);

  list.innerHTML = '';

  if (!filtered.length) { empty.style.display = 'block'; return; }
  empty.style.display = 'none';

  filtered.forEach(t => {
    const li = document.createElement('li');
    li.className = 'task-item' + (t.done ? ' done' : '');
    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${t.done ? 'checked' : ''}
             onchange="toggleTask(${t.id})"/>
      <span class="task-text">${escHtml(t.text)}</span>
      <span class="task-priority priority-${t.priority}">${t.priority}</span>
      <div class="task-actions">
        <button class="btn btn-sm btn-blue"   onclick="openEditModal(${t.id})">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="deleteTask(${t.id})">Del</button>
      </div>`;
    list.appendChild(li);
  });
}

// ──────────────────────────────────────────────
//  HABITS
// ──────────────────────────────────────────────

// Add a new habit
function addHabit() {
  const input = document.getElementById('habit-input');
  const name  = input.value.trim();
  if (!name) { toast('Please enter a habit name.'); return; }
  if (habits.find(h => h.name.toLowerCase() === name.toLowerCase())) {
    toast('Habit already exists!'); return;
  }

  habits.push({
    id:      Date.now(),
    name,
    checked: [false, false, false, false, false, false, false]
  });

  input.value = '';
  save();
  renderHabits();
  toast('Habit added!');
}

// Toggle a specific day for a habit
function toggleDay(habitId, dayIndex) {
  const h = habits.find(h => h.id === habitId);
  if (h) { h.checked[dayIndex] = !h.checked[dayIndex]; save(); renderHabits(); }
}

// Remove a habit
function deleteHabit(id) {
  habits = habits.filter(h => h.id !== id);
  save();
  renderHabits();
  toast('Habit removed.');
}

// Build the habit list in the DOM
function renderHabits() {
  const list  = document.getElementById('habit-list');
  const empty = document.getElementById('habit-empty');
  list.innerHTML = '';

  if (!habits.length) { empty.style.display = 'block'; return; }
  empty.style.display = 'none';

  habits.forEach(h => {
    const done = h.checked.filter(Boolean).length;
    const pct  = Math.round((done / 7) * 100);
    const div  = document.createElement('div');
    div.className = 'habit-row';
    div.innerHTML = `
      <div class="habit-header">
        <span class="habit-name">${escHtml(h.name)}</span>
        <div style="display:flex;gap:6px;align-items:center">
          <span class="habit-count">${done}/7 days</span>
          <button class="btn btn-sm btn-danger" onclick="deleteHabit(${h.id})">Del</button>
        </div>
      </div>
      <div class="habit-days">
        ${DAYS.map((d, i) => `
          <button class="day-btn ${h.checked[i] ? 'checked' : ''}"
                  onclick="toggleDay(${h.id}, ${i})">${d}</button>
        `).join('')}
      </div>
      <div class="habit-bar-wrap">
        <div class="habit-bar" style="width:${pct}%"></div>
      </div>`;
    list.appendChild(div);
  });
}

// ──────────────────────────────────────────────
//  GOALS
// ──────────────────────────────────────────────

// Add a new goal
function addGoal() {
  const input    = document.getElementById('goal-input');
  const deadline = document.getElementById('goal-deadline');
  const title    = input.value.trim();
  if (!title) { toast('Please enter a goal title.'); return; }

  goals.push({ id: Date.now(), title, deadline: deadline.value, progress: 0 });

  input.value    = '';
  deadline.value = '';
  save();
  renderGoals();
  toast('Goal added!');
}

// Update progress via the range slider
function updateGoalProgress(id, val) {
  const g = goals.find(g => g.id === id);
  if (g) { g.progress = parseInt(val); save(); renderGoals(); }
}

// Remove a goal
function deleteGoal(id) {
  goals = goals.filter(g => g.id !== id);
  save();
  renderGoals();
  toast('Goal removed.');
}

// Build the goal grid in the DOM
function renderGoals() {
  const grid  = document.getElementById('goal-grid');
  const empty = document.getElementById('goal-empty');
  grid.innerHTML = '';

  if (!goals.length) { empty.style.display = 'block'; return; }
  empty.style.display = 'none';

  goals.forEach(g => {
    const div = document.createElement('div');
    div.className = 'goal-card-item';
    div.innerHTML = `
      <div class="goal-title-text">${escHtml(g.title)}</div>
      <div class="goal-deadline">${g.deadline ? '📅 ' + g.deadline : 'No deadline'}</div>
      <div class="goal-progress-wrap">
        <div class="goal-progress-bar" style="width:${g.progress}%"></div>
      </div>
      <div class="goal-pct">${g.progress}% complete</div>
      <input type="range" class="goal-slider" min="0" max="100" value="${g.progress}"
             oninput="updateGoalProgress(${g.id}, this.value)"/>
      <div class="goal-footer">
        <button class="btn btn-sm btn-danger" onclick="deleteGoal(${g.id})">Delete</button>
      </div>`;
    grid.appendChild(div);
  });
}

// ──────────────────────────────────────────────
//  HELPERS
// ──────────────────────────────────────────────

// Make user text safe to display in the DOM
// We use a temporary div element - setting textContent escapes everything automatically
function escHtml(str) {
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

// Show a short toast message at the bottom-right
let toastTimer;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// Update the live clock in the header every second
function updateClock() {
  const now = new Date();
  document.getElementById('live-clock').textContent =
    now.toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })
    + ' — ' +
    now.toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

// ──────────────────────────────────────────────
//  EVENT LISTENERS
// ──────────────────────────────────────────────

// Close modal when clicking outside the box
document.getElementById('edit-modal').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

// Allow Enter key to submit in each input field
document.getElementById('task-input').addEventListener('keydown',  e => { if (e.key === 'Enter') addTask(); });
document.getElementById('habit-input').addEventListener('keydown', e => { if (e.key === 'Enter') addHabit(); });
document.getElementById('goal-input').addEventListener('keydown',  e => { if (e.key === 'Enter') addGoal(); });

// ──────────────────────────────────────────────
//  ASYNC — fetch a motivational quote on load
// ──────────────────────────────────────────────

// Calls an external API using fetch() and async/await
// Shows the quote in the banner; shows a fallback if the request fails
async function loadQuote() {
  const banner = document.getElementById('quote-banner');
  banner.textContent = 'Loading quote…';

  try {
    const response = await fetch('https://api.quotable.io/random?tags=inspirational');
    if (!response.ok) throw new Error('Bad response');
    const data = await response.json();
    banner.textContent = `"${data.content}" — ${data.author}`;
  } catch (error) {
    // Network failed or API is down — show a static fallback
    banner.textContent = '"The secret of getting ahead is getting started." — Mark Twain';
  }
}

// ──────────────────────────────────────────────
//  INIT — run on page load
// ──────────────────────────────────────────────
updateClock();
setInterval(updateClock, 1000);

loadQuote();   // async fetch
renderTasks();
renderHabits();
renderGoals();