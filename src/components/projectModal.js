// src/components/projectModal.js
import { validateProjectForm, hasErrors } from '../utils/validators.js';
import { qs } from '../utils/dom.js';

const STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];

/**
 * Opens a create/edit modal for a project.
 * @param {object|null} project  — existing project for edit, null for create
 * @param {Array}       users    — all users for assignedTo select
 * @param {function}    onSubmit — callback({ name, description, status, assignedTo, createdAt })
 */
export function openProjectModal(project, users, onSubmit) {
  const isEdit = !!project;

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const statusOptions = STATUSES.map(s =>
    `<option value="${s}" ${project?.status === s ? 'selected' : ''}>${s}</option>`
  ).join('');

  const userOptions = users.map(u =>
    `<option value="${u.id}" ${project?.assignedTo == u.id ? 'selected' : ''}>${u.name} (${u.role})</option>`
  ).join('');

  overlay.innerHTML = /*html*/`
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">${isEdit ? 'Edit Project' : 'New Project'}</h2>
        <button class="modal-close" id="modal-close-btn">✕</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">Project Name</label>
          <input class="form-input" id="proj-name" type="text" 
            placeholder="e.g. Website Redesign" 
            value="${project?.name || ''}" maxlength="80" />
          <span class="form-error" id="err-name"></span>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <textarea class="form-textarea" id="proj-desc" 
            placeholder="Briefly describe the project goals...">${project?.description || ''}</textarea>
          <span class="form-error" id="err-description"></span>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-select" id="proj-status">
            <option value="">— Select status —</option>
            ${statusOptions}
          </select>
          <span class="form-error" id="err-status"></span>
        </div>
        <div class="form-group">
          <label class="form-label">Responsible</label>
          <select class="form-select" id="proj-assigned">
            <option value="">— Select user —</option>
            ${userOptions}
          </select>
          <span class="form-error" id="err-assignedTo"></span>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" id="modal-cancel-btn">Cancel</button>
        <button class="btn btn-accent" id="modal-submit-btn">
          ${isEdit ? 'Saev Changes' : 'Create Project'}
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => overlay.remove();

  qs('#modal-close-btn', overlay).addEventListener('click', close);
  qs('#modal-cancel-btn', overlay).addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  qs('#modal-submit-btn', overlay).addEventListener('click', async () => {
    const data = {
      name:        qs('#proj-name', overlay).value.trim(),
      description: qs('#proj-desc', overlay).value.trim(),
      status:      qs('#proj-status', overlay).value,
      assignedTo:  Number(qs('#proj-assigned', overlay).value),
    };

    const errors = validateProjectForm(data);

    // Clear previous errors
    ['name', 'description', 'status', 'assignedTo'].forEach(field => {
      const el = qs(`#err-${field}`, overlay);
      const input = qs(`#proj-${field === 'assignedTo' ? 'assigned' : field}`, overlay);
      if (el) el.textContent = '';
      input?.classList.remove('error');
    });

    if (hasErrors(errors)) {
      Object.entries(errors).forEach(([field, msg]) => {
        const errEl = qs(`#err-${field}`, overlay);
        const inputKey = field === 'assignedTo' ? 'assigned' : field;
        const inputEl = qs(`#proj-${inputKey}`, overlay);
        if (errEl) errEl.textContent = msg;
        inputEl?.classList.add('error');
      });
      return;
    }

    const btn = qs('#modal-submit-btn', overlay);
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
      await onSubmit(data);
      close();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = isEdit ? 'Saev Changes' : 'Create Project';
    }
  });
}