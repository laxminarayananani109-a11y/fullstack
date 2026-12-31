/* Week 02 - Smart Study & Task Dashboard
   ES6+ | DOM events | arrays map/filter | CRUD | localStorage
   AI requests use a secure server proxy. Never put an API key in this file. */
'use strict';

const AI_PROXY_URL = '/api/ai/chat';
const $ = (selector) => document.querySelector(selector);

const form = $('#task-form');
const nameInput = $('#task-name');
const dueInput = $('#due-date');
const priorityInput = $('#priority');
const submitBtn = $('#submit-btn');
const formHeading = $('#form-heading');
const cancelEditBtn = $('#cancel-edit');
const taskList = $('#task-list');
const emptyState = $('#empty-state');
const searchInput = $('#search-input');
const priorityFilter = $('#priority-filter');
const notesBox = $('#study-notes');
const notesStatus = $('#notes-status');

const TASKS_KEY = 'sst_tasks_v2';
const NOTES_KEY = 'sst_notes_v2';

const dateOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const makeId = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

const seedTasks = () => [
  { id: makeId(), title: 'Read ES6+ concepts', due: dateOffset(-1), priority: 'Medium', done: true },
  { id: makeId(), title: 'Build CRUD for tasks', due: dateOffset(0), priority: 'High', done: false },
  { id: makeId(), title: 'Integrate AI (summary/quiz/plan)', due: dateOffset(1), priority: 'Medium', done: false },
  { id: makeId(), title: 'Deploy to GitHub Pages', due: dateOffset(2), priority: 'Low', done: true }
];

function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (raw === null) {
      const initial = seedTasks();
      localStorage.setItem(TASKS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Could not load tasks from localStorage:', error);
    return [];
  }
}
function saveTasks() {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save tasks:', error);
    alert('Your browser could not save tasks. Check storage settings.');
  }
}

let tasks = loadTasks();
let editingId = null;
let statusFilter = 'all';
let aiMode = 'summary';

function visibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  return tasks.filter((task) => {
    const statusMatches = statusFilter === 'all' ||
      (statusFilter === 'completed' ? task.done : !task.done);
    const priorityMatches = priorityFilter.value === 'all' || task.priority === priorityFilter.value;
    const searchMatches = !query || task.title.toLowerCase().includes(query);
    return statusMatches && priorityMatches && searchMatches;
  });
}

const priorityBadge = { High: 'b-high', Medium: 'b-med', Low: 'b-low' };

function renderTasks() {
  const list = visibleTasks();
  taskList.replaceChildren();

  list.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task${task.done ? ' done' : ''}`;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', `Mark "${task.title}" ${task.done ? 'pending' : 'completed'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const body = document.createElement('div');
    body.className = 't';
    const title = document.createElement('b');
    title.textContent = task.title;
    const meta = document.createElement('small');
    meta.textContent = `📅 Due: ${task.due || '—'}`;
    body.append(title, meta);

    const badge = document.createElement('span');
    badge.className = `badge ${task.done ? 'b-done' : (priorityBadge[task.priority] || 'b-med')}`;
    badge.textContent = task.done ? 'Completed' : task.priority;

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn';
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', `Edit ${task.title}`);
    editBtn.addEventListener('click', () => startEdit(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn';
    deleteBtn.textContent = '🗑️';
    deleteBtn.setAttribute('aria-label', `Delete ${task.title}`);
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, body, badge, editBtn, deleteBtn);
    taskList.appendChild(li);
  });

  emptyState.hidden = list.length !== 0;
  renderProgress();
}

function renderProgress() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const pendingCount = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  $('#task-count').textContent = total;
  $('#count-all').textContent = total;
  $('#count-pending').textContent = pendingCount;
  $('#count-completed').textContent = completed;
  $('#legend-completed').textContent = completed;
  $('#legend-pending').textContent = pendingCount;
  $('#legend-total').textContent = total;
  $('#progress-percent').textContent = `${percent}%`;
  $('#progress-text').textContent = `${completed} of ${total} tasks completed`;
  $('#progress-donut').style.background =
    `conic-gradient(#16a34a 0% ${percent}%, #dbeafe ${percent}% 100%)`;

  const pending = tasks.filter((task) => !task.done);
  const countByPriority = (priority) => pending.filter((task) => task.priority === priority).length;
  const max = Math.max(1, ...['High', 'Medium', 'Low'].map(countByPriority));
  ['High', 'Medium', 'Low'].forEach((priority) => {
    const key = priority.toLowerCase();
    const count = countByPriority(priority);
    $(`#num-${key}`).textContent = count;
    $(`#bar-${key}`).style.width = `${(count / max) * 100}%`;
  });
}

/* CRUD: create and update */
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = nameInput.value.trim();
  const due = dueInput.value;
  if (!title || !due) return;

  const existing = tasks.find((task) => task.id === editingId);
  const task = {
    id: editingId ?? makeId(),
    title,
    due,
    priority: priorityInput.value,
    done: existing?.done ?? false
  };

  tasks = editingId
    ? tasks.map((item) => item.id === editingId ? task : item)
    : [task, ...tasks];

  saveTasks();
  resetForm();
  renderTasks();
});

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const task = tasks.find((item) => item.id === id);
  if (task && confirm(`Delete "${task.title}"?`)) {
    tasks = tasks.filter((item) => item.id !== id);
    if (editingId === id) resetForm();
    saveTasks();
    renderTasks();
  }
}

function startEdit(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  editingId = id;
  nameInput.value = task.title;
  dueInput.value = task.due;
  priorityInput.value = task.priority;
  formHeading.textContent = 'Edit Task';
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.hidden = false;
  nameInput.focus();
  $('#add-task').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetForm() {
  editingId = null;
  form.reset();
  priorityInput.value = 'Medium';
  formHeading.textContent = 'Add New Task';
  submitBtn.textContent = 'Add Task';
  cancelEditBtn.hidden = true;
}
cancelEditBtn.addEventListener('click', resetForm);

/* Status, priority and text filters */
document.querySelectorAll('.tabs .tab[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.tabs .tab[data-filter]').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    statusFilter = button.dataset.filter;
    renderTasks();
  });
});
priorityFilter.addEventListener('change', renderTasks);
searchInput.addEventListener('input', renderTasks);

/* Notes persistence */
function loadNotes() {
  notesBox.value = localStorage.getItem(NOTES_KEY) || '';
}
$('#save-notes').addEventListener('click', () => {
  localStorage.setItem(NOTES_KEY, notesBox.value);
  notesStatus.textContent = '✅ Notes saved (localStorage).';
});
$('#clear-notes').addEventListener('click', () => {
  notesBox.value = '';
  localStorage.removeItem(NOTES_KEY);
  notesStatus.textContent = 'Notes cleared. Type and Save Notes to store them again.';
});

/* AI assistant: real AI requires a server-side proxy; fallback is intentionally labelled. */
const modePrompts = {
  summary: (notes, ask) => ask || `Create a short summary of my notes:\n${notes}`,
  quiz: (notes, ask) => ask || `Create 3 quiz questions from my notes:\n${notes}`,
  'study-plan': (notes, ask) => ask || `Create a simple study plan from my notes:\n${notes}`
};
const modeTitles = { summary: '✨ Summary', quiz: '❓ Quiz', 'study-plan': '🗓️ Study Plan' };

document.querySelectorAll('.ai-tabs .tab').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.ai-tabs .tab').forEach((tab) => tab.classList.remove('active'));
    button.classList.add('active');
    aiMode = button.dataset.mode;
    $('#ai-output-title').textContent = modeTitles[aiMode];
  });
});

function demoFallback(notes, ask) {
  const source = (notes || ask).replace(/\s+/g, ' ').trim();
  if (!source) return 'Add some study notes or enter a prompt first, then press Generate again.';
  const sentences = source.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (aiMode === 'quiz') {
    return `Demo fallback (no AI proxy configured):\n1. What is the main idea in your notes?\n2. Explain: ${sentences[0].slice(0, 150)}\n3. Give one practical example of the topic.`;
  }
  if (aiMode === 'study-plan') {
    return 'Demo fallback (no AI proxy configured):\n1. Read your notes once.\n2. Identify and write down the key ideas.\n3. Spend 25 minutes practising.\n4. Test yourself without looking at the notes.\n5. Review difficult points tomorrow.';
  }
  return `Demo fallback (no AI proxy configured): ${sentences.slice(0, 3).join(' ')}`;
}

$('#ai-generate').addEventListener('click', async () => {
  const button = $('#ai-generate');
  const notes = notesBox.value.trim();
  const ask = $('#ai-input').value.trim();
  const prompt = modePrompts[aiMode](notes, ask);
  const output = $('#ai-output');
  const status = $('#ai-status');

  button.disabled = true;
  status.textContent = '⏳ Generating…';
  output.textContent = 'Please wait…';

  try {
    const response = await fetch(AI_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: aiMode, prompt, notes })
    });
    if (!response.ok) throw new Error(`Proxy returned ${response.status}`);
    const data = await response.json();
    output.textContent = data.reply || data.output || 'The proxy responded, but returned no text.';
    status.textContent = '✅ Generated via secure AI proxy';
  } catch (error) {
    output.textContent = demoFallback(notes, ask);
    status.textContent = 'Demo fallback — proxy not reachable';
    console.info('AI proxy unavailable; showing labelled demo fallback.', error.message);
  } finally {
    button.disabled = false;
  }
});

/* Initial render */
loadNotes();
renderTasks();
