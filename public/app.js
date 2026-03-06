/* ═══════════════════════════════════════════════════════════
   PrimeTrade Task Manager — Frontend Logic
   ═══════════════════════════════════════════════════════════ */

const API = '/api/v1';

// ─── State ──────────────────────────────────────────────────
let currentUser = null;
let allTasks = [];

// ─── DOM Refs ───────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const authPage = $('#authPage');
const dashboardPage = $('#dashboardPage');
const loginCard = $('#loginCard');
const registerCard = $('#registerCard');
const loginForm = $('#loginForm');
const registerForm = $('#registerForm');
const taskModal = $('#taskModal');
const taskForm = $('#taskForm');
const taskList = $('#taskList');
const toastContainer = $('#toastContainer');

// ─── Helpers ────────────────────────────────────────────────
function getToken() {
    return localStorage.getItem('pt_token');
}

function setToken(token) {
    localStorage.setItem('pt_token', token);
}

function clearToken() {
    localStorage.removeItem('pt_token');
}

async function api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API}${path}`, { ...options, headers });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
    }
    return data;
}

// ─── Toast ──────────────────────────────────────────────────
function toast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = `toast toast--${type}`;
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 4000);
}

// ─── Navigation ─────────────────────────────────────────────
function showAuth() {
    authPage.classList.remove('hidden');
    dashboardPage.classList.add('hidden');
}

function showDashboard() {
    authPage.classList.add('hidden');
    dashboardPage.classList.remove('hidden');
    updateUserUI();
    loadTasks();
}

function showLoginForm() {
    loginCard.classList.remove('hidden');
    registerCard.classList.add('hidden');
}

function showRegisterForm() {
    loginCard.classList.add('hidden');
    registerCard.classList.remove('hidden');
}

// ─── Auth Toggle ────────────────────────────────────────────
$('#showRegister').addEventListener('click', showRegisterForm);
$('#showLogin').addEventListener('click', showLoginForm);

// ─── Register ───────────────────────────────────────────────
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#registerBtn');
    btn.disabled = true;
    btn.textContent = 'Creating…';

    try {
        const data = await api('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                name: $('#regName').value.trim(),
                email: $('#regEmail').value.trim(),
                password: $('#regPassword').value,
                role: $('#regRole').value,
            }),
        });
        setToken(data.token);
        currentUser = data.user;
        toast('Account created successfully!', 'success');
        registerForm.reset();
        showDashboard();
    } catch (err) {
        toast(err.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Create Account';
    }
});

// ─── Login ──────────────────────────────────────────────────
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#loginBtn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';

    try {
        const data = await api('/auth/login', {
            method: 'POST',
            body: JSON.stringify({
                email: $('#loginEmail').value.trim(),
                password: $('#loginPassword').value,
            }),
        });
        setToken(data.token);
        currentUser = data.user;
        toast('Welcome back!', 'success');
        loginForm.reset();
        showDashboard();
    } catch (err) {
        toast(err.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In';
    }
});

// ─── Logout ─────────────────────────────────────────────────
$('#logoutBtn').addEventListener('click', () => {
    clearToken();
    currentUser = null;
    allTasks = [];
    showAuth();
    toast('Logged out', 'info');
});

// ─── Update User UI ─────────────────────────────────────────
function updateUserUI() {
    if (!currentUser) return;
    $('#navUserName').textContent = currentUser.name;
    $('#navUserRole').textContent = currentUser.role;
    $('#dashGreeting').textContent = `Hello, ${currentUser.name.split(' ')[0]}!`;
}

// ─── Load Tasks ─────────────────────────────────────────────
async function loadTasks() {
    taskList.innerHTML = '<div class="loading-overlay"><div class="spinner"></div></div>';

    try {
        const statusFilter = $('#filterStatus').value;
        const priorityFilter = $('#filterPriority').value;

        let query = '/tasks?sort=-createdAt';
        if (statusFilter) query += `&status=${statusFilter}`;
        if (priorityFilter) query += `&priority=${priorityFilter}`;

        const data = await api(query);
        allTasks = data.data;
        renderTasks();
        updateStats();
    } catch (err) {
        taskList.innerHTML = '';
        toast(err.message, 'error');
    }
}

// ─── Render Tasks ───────────────────────────────────────────
function renderTasks() {
    if (allTasks.length === 0) {
        taskList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon">📋</div>
        <div class="empty-state__text">No tasks yet</div>
        <div class="empty-state__hint">Click "+ New Task" to get started</div>
      </div>`;
        return;
    }

    taskList.innerHTML = allTasks
        .map(
            (t) => `
    <div class="task-item" data-id="${t._id}">
      <div class="task-item__priority task-item__priority--${t.priority}"></div>
      <div class="task-item__content">
        <div class="task-item__title">${escapeHtml(t.title)}</div>
        ${t.description ? `<div class="task-item__desc">${escapeHtml(t.description)}</div>` : ''}
      </div>
      <div class="task-item__meta">
        <span class="badge badge--${t.status}">${t.status}</span>
      </div>
      <div class="task-item__actions">
        <button class="btn btn--secondary btn--sm" onclick="editTask('${t._id}')">Edit</button>
        <button class="btn btn--danger btn--sm" onclick="deleteTask('${t._id}')">Delete</button>
      </div>
    </div>`
        )
        .join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ─── Update Stats ───────────────────────────────────────────
function updateStats() {
    // We need unfiltered counts, so use allTasks as-is if no filter,
    // otherwise re-count from the current dataset
    const total = allTasks.length;
    const pending = allTasks.filter((t) => t.status === 'pending').length;
    const inProgress = allTasks.filter((t) => t.status === 'in-progress').length;
    const completed = allTasks.filter((t) => t.status === 'completed').length;

    animateCounter('statTotal', total);
    animateCounter('statPending', pending);
    animateCounter('statInProgress', inProgress);
    animateCounter('statCompleted', completed);
}

function animateCounter(id, target) {
    const el = document.getElementById(id);
    const start = parseInt(el.textContent) || 0;
    if (start === target) return;

    const duration = 400;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        el.textContent = Math.round(start + (target - start) * progress);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

// ─── Filters ────────────────────────────────────────────────
$('#filterStatus').addEventListener('change', loadTasks);
$('#filterPriority').addEventListener('change', loadTasks);

// ─── Task Modal ─────────────────────────────────────────────
function openModal(editMode = false) {
    taskModal.classList.add('active');
    if (!editMode) {
        $('#modalTitle').textContent = 'New Task';
        $('#taskSubmitBtn').textContent = 'Create Task';
        taskForm.reset();
        $('#taskId').value = '';
    }
}

function closeModal() {
    taskModal.classList.remove('active');
}

$('#addTaskBtn').addEventListener('click', () => openModal(false));
$('#modalClose').addEventListener('click', closeModal);
taskModal.addEventListener('click', (e) => {
    if (e.target === taskModal) closeModal();
});

// ─── Create / Update Task ───────────────────────────────────
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#taskSubmitBtn');
    btn.disabled = true;

    const id = $('#taskId').value;
    const payload = {
        title: $('#taskTitle').value.trim(),
        description: $('#taskDesc').value.trim(),
        status: $('#taskStatus').value,
        priority: $('#taskPriority').value,
    };

    try {
        if (id) {
            await api(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
            toast('Task updated!', 'success');
        } else {
            await api('/tasks', { method: 'POST', body: JSON.stringify(payload) });
            toast('Task created!', 'success');
        }
        closeModal();
        loadTasks();
    } catch (err) {
        toast(err.message, 'error');
    } finally {
        btn.disabled = false;
    }
});

// ─── Edit Task ──────────────────────────────────────────────
window.editTask = function (id) {
    const task = allTasks.find((t) => t._id === id);
    if (!task) return;

    $('#taskId').value = task._id;
    $('#taskTitle').value = task.title;
    $('#taskDesc').value = task.description || '';
    $('#taskStatus').value = task.status;
    $('#taskPriority').value = task.priority;
    $('#modalTitle').textContent = 'Edit Task';
    $('#taskSubmitBtn').textContent = 'Save Changes';
    openModal(true);
};

// ─── Delete Task ────────────────────────────────────────────
window.deleteTask = async function (id) {
    if (!confirm('Delete this task?')) return;

    try {
        await api(`/tasks/${id}`, { method: 'DELETE' });
        toast('Task deleted', 'success');
        loadTasks();
    } catch (err) {
        toast(err.message, 'error');
    }
};

// ─── Init — check for existing token ────────────────────────
(async function init() {
    const token = getToken();
    if (!token) return showAuth();

    try {
        const data = await api('/auth/me');
        currentUser = data.data;
        showDashboard();
    } catch {
        clearToken();
        showAuth();
    }
})();
