let notes = JSON.parse(localStorage.getItem('notes') || '[]');
let editingId = null;
let selectedColor = '#ffd200';
const colors = ['#ffd200', '#ff7675', '#74b9ff', '#55efc4', '#a29bfe', '#fab1a0', '#dfe6e9'];

function save() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function openModal(id) {
    const modal = document.getElementById('modalOverlay');
    const title = document.getElementById('noteTitle');
    const content = document.getElementById('noteContent');

    if (id) {
        const note = notes.find(n => n.id === id);
        if (!note) return;
        editingId = id;
        title.value = note.title;
        content.value = note.content;
        selectedColor = note.color;
    } else {
        editingId = null;
        title.value = '';
        content.value = '';
        selectedColor = '#ffd200';
    }

    renderModalColors();
    modal.classList.add('active');
    title.focus();
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    editingId = null;
}

function saveNote() {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    if (!title && !content) return;

    if (editingId) {
        const note = notes.find(n => n.id === editingId);
        if (note) {
            note.title = title || 'Untitled';
            note.content = content;
            note.color = selectedColor;
            note.updatedAt = Date.now();
        }
    } else {
        notes.unshift({
            id: genId(),
            title: title || 'Untitled',
            content,
            color: selectedColor,
            createdAt: Date.now(),
            updatedAt: Date.now()
        });
    }

    save();
    closeModal();
    render();
}

function deleteNote(id) {
    notes = notes.filter(n => n.id !== id);
    save();
    render();
}

function renderModalColors() {
    const container = document.getElementById('modalColors');
    container.innerHTML = colors.map(c =>
        `<div class="modal-color ${c === selectedColor ? 'active' : ''}" data-color="${c}" style="background:${c}"></div>`
    ).join('');
    container.querySelectorAll('.modal-color').forEach(el => {
        el.addEventListener('click', () => {
            selectedColor = el.dataset.color;
            renderModalColors();
        });
    });
}

function render() {
    const grid = document.getElementById('notesGrid');
    const empty = document.getElementById('emptyState');
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filtered = notes.filter(n =>
        n.title.toLowerCase().includes(search) || n.content.toLowerCase().includes(search)
    );

    if (filtered.length === 0) {
        grid.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';
    grid.innerHTML = filtered.map(n => `
        <div class="note-card" style="background:${n.color}" ondblclick="openModal('${n.id}')">
            <div class="note-actions">
                <button onclick="openModal('${n.id}')" title="Edit">✏️</button>
                <button onclick="deleteNote('${n.id}')" title="Delete">🗑️</button>
            </div>
            <div class="note-title">${escapeHtml(n.title)}</div>
            <div class="note-content">${escapeHtml(n.content)}</div>
            <div class="note-date">${formatDate(n.updatedAt)}</div>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const d = document.createElement('div');
    d.textContent = text;
    return d.innerHTML;
}

function formatDate(ts) {
    const d = new Date(ts);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
}

document.getElementById('addBtn').addEventListener('click', () => openModal());
document.getElementById('closeModal').addEventListener('click', closeModal);
document.getElementById('saveNote').addEventListener('click', saveNote);
document.getElementById('searchInput').addEventListener('input', render);
document.getElementById('modalOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && e.ctrlKey) saveNote();
});

render();
