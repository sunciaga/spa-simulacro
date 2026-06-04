// src/pages/projectDetail.js
import { renderShell } from '../components/sidebar.js';
import { getSession, isManager } from '../auth/session.js';
import { getProjectById, updateProject, deleteProject } from '../api/projects.js';
import { apiFetch } from '../api/config.js';
import { statusBadge, formatDate, qs } from '../utils/dom.js';
import { withLoader } from '../utils/loader.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../router/router.js';
import { openProjectModal } from '../components/projectModal.js';
import { openConfirmDialog } from '../components/confirmDialog.js';

const STATUSES = ['Pending', 'In Progress', 'Completed', 'Cancelled'];

export async function renderProjectDetail(container, { id }) {
  const main = renderShell(container, '/projects');
  const user = getSession();
  const manager = isManager();

  main.innerHTML = `<div class="page-body"><p style="color:var(--text-muted)">Loading...</p></div>`;

  let project, users;

  try {
    [project, users] = await withLoader(() =>
      Promise.all([getProjectById(id), apiFetch('/users')])
    );
  } catch {
    showToast('Project not found.', 'error');
    main.innerHTML = /*html*/`
      <div class="page-body">
        <div class="empty-state">
          <div class="empty-icon">⚠</div>
          <h3>Project not found</h3>
          <p>This project may have been deleted.</p>
          <button class="btn btn-ghost" style="margin-top:16px" id="back-btn">← Back to Projects</button>
        </div>
      </div>`;
    main.querySelector('#back-btn')?.addEventListener('click', () => navigate('/projects'));
    return;
  }

  // Access check: collaborator can only see own projects
  if (!manager && project.assignedTo != user.id) {
    showToast('Access denied.', 'error');
    navigate('/projects');
    return;
  }

  const getUser = (uid) => users.find(u => u.id == uid);
  const assigned = getUser(project.assignedTo);

  function render() {
    main.innerHTML = /*html*/`
      <div class="page-header">
        <div>
          <button class="btn btn-ghost btn-sm" id="back-btn" style="margin-bottom:10px">← Back</button>
          <div class="page-title">${project.name}</div>
          <div class="page-subtitle" style="margin-top:6px">${statusBadge(project.status)}</div>
        </div>
        ${manager ? /*html*/`
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-ghost" id="edit-btn">Edit</button>
            <button class="btn btn-danger" id="delete-btn">Delete</button>
          </div>
        ` : ''}
      </div>

      <div class="page-body">
        <div class="detail-grid">
          <div>
            <div class="detail-field">
              <div class="detail-field-label">Description</div>
              <div class="detail-field-value">${project.description}</div>
            </div>
            <div class="detail-field">
              <div class="detail-field-label">Status</div>
              <div class="detail-field-value">${statusBadge(project.status)}</div>
            </div>
            <div class="detail-field">
              <div class="detail-field-label">Created</div>
              <div class="detail-field-value">${formatDate(project.createdAt)}</div>
            </div>

            ${!manager ? renderCollaboratorStatusUpdate() : ''}
          </div>

          <div>
            <div class="info-card">
              <div class="info-card-title">Project Info</div>
              <div class="detail-field">
                <div class="detail-field-label">Assigned to</div>
                <div class="detail-field-value" style="display:flex;align-items:center;gap:8px">
                  <div style="width:28px;height:28px;background:var(--accent);color:#0f0f0f;display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:800;font-size:12px;border-radius:2px;flex-shrink:0">
                    ${assigned?.name?.[0] || '?'}
                  </div>
                  <div>
                    <div style="font-size:14px;font-weight:500">${assigned?.name || 'Unknown'}</div>
                    <div style="font-size:12px;color:var(--text-muted)">${assigned?.role || ''}</div>
                  </div>
                </div>
              </div>
              <div class="detail-field" style="margin-bottom:0">
                <div class="detail-field-label">Project ID</div>
                <div class="detail-field-value" style="font-family:monospace;font-size:13px">#${project.id}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    main.querySelector('#back-btn').addEventListener('click', () => navigate('/projects'));

    if (manager) {
      main.querySelector('#edit-btn').addEventListener('click', () => {
        openProjectModal(project, users, async (data) => {
          project = await withLoader(() => updateProject(project.id, data));
          showToast('Project updated.', 'success');
          render();
        });
      });

      main.querySelector('#delete-btn').addEventListener('click', () => {
        openConfirmDialog(
          `Delete "${project.name}"?`,
          'This action cannot be undone.',
          async () => {
            await withLoader(() => deleteProject(project.id));
            showToast('Project deleted.', 'success');
            navigate('/projects');
          }
        );
      });
    }

    // Collaborator status update
    if (!manager) {
      const saveBtn = main.querySelector('#save-status-btn');
      const select  = main.querySelector('#status-select');

      saveBtn?.addEventListener('click', async () => {
        const newStatus = select.value;
        if (!newStatus || newStatus === project.status) {
          showToast('No changes to save.', 'info');
          return;
        }
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
        try {
          project = await withLoader(() => updateProject(project.id, { status: newStatus }));
          showToast('Status updated.', 'success');
          render();
        } catch {
          showToast('Failed to update status.', 'error');
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save Status';
        }
      });
    }
  }

  function renderCollaboratorStatusUpdate() {
    const options = STATUSES.map(s =>
      `<option value="${s}" ${s === project.status ? 'selected' : ''}>${s}</option>`
    ).join('');

    return /*html*/`
      <div class="status-update-box">
        <h4>Update Status</h4>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <select class="form-select" id="status-select" style="flex:1;min-width:160px">
            ${options}
          </select>
          <button class="btn btn-accent" id="save-status-btn">Save Status</button>
        </div>
      </div>
    `;
  }

  render();
}