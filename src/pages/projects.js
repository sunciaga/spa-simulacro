import { renderShell } from '../components/sidebar.js';
import { getSession, isManager } from '../auth/session.js';
import { getAllProjects, getProjectsByUser, createProject, updateProject, deleteProject } from '../api/projects.js';
import { apiFetch } from '../api/config.js';
import { statusBadge, formatDate } from '../utils/dom.js';
import { withLoader } from '../utils/loader.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../router/router.js';
import { openProjectModal } from '../components/projectModal.js';
import { openConfirmDialog } from '../components/confirmDialog.js';
import { renderPagination } from '../components/pagination.js';

const PER_PAGE = 6;

export async function renderProjects(container) {
  const main = renderShell(container, '/projects');
  const user = getSession();
  const manager = isManager();

  main.innerHTML = /*html*/`
    <div class="page-header">
      <div>
        <div class="page-title">${manager ? 'All Projects' : 'My Projects'}</div>
        <div class="page-subtitle">${manager ? 'Manage and track all company projects.' : 'Projects assigned to you.'}</div>
      </div>
      ${manager ? `<button class="btn btn-accent" id="new-project-btn">+ New Project</button>` : ''}
    </div>
    <div class="page-body">
      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon">⌕</span>
          <input type="text" id="search-input" placeholder="Search projects..." />
        </div>
        <select class="filter-select" id="status-filter">
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div id="projects-grid" class="projects-grid">
        <p style="color:var(--text-muted);font-size:14px">Loading...</p>
      </div>
      <div id="pagination-container"></div>
    </div>
  `;

  // State
  let allProjects = [];
  let allUsers    = [];
  let currentPage = 1;
  let searchQuery = '';
  let statusFilter = '';

  // Load data
  try {
    [allProjects, allUsers] = await withLoader(() =>
      Promise.all([
        manager ? getAllProjects() : getProjectsByUser(user.id),
        apiFetch('/users'),
      ])
    );
  } catch {
    showToast('Failed to load projects.', 'error');
    main.querySelector('#projects-grid').innerHTML = `<p style="color:var(--danger)">Error. Is json-server running?</p>`;
    return;
  }

  function getUserName(id) {
    return allUsers.find(u => u.id == id)?.name || 'Unknown';
  }

  function getFiltered() {
    return allProjects.filter(p => {
      const matchSearch = !searchQuery ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = !statusFilter || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }

  function render() {
    const filtered = getFiltered();
    const start = (currentPage - 1) * PER_PAGE;
    const page  = filtered.slice(start, start + PER_PAGE);

    const grid = main.querySelector('#projects-grid');
    const pagContainer = main.querySelector('#pagination-container');

    if (filtered.length === 0) {
      grid.innerHTML = /*html*/`
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-icon">◫</div>
          <h3>No projects found</h3>
          <p>Try adjusting your search or filters.</p>
        </div>`;
      pagContainer.innerHTML = '';
      return;
    }

    grid.innerHTML = '';
    page.forEach(p => {
      const card = buildCard(p);
      grid.appendChild(card);
    });

    renderPagination(pagContainer, filtered.length, currentPage, PER_PAGE, (pg) => {
      currentPage = pg;
      render();
      main.querySelector('.page-body')?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function buildCard(project) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.innerHTML = /*html*/`
      <div class="project-card-header">
        <div class="project-name">${project.name}</div>
        ${statusBadge(project.status)}
      </div>
      <div class="project-desc">${project.description}</div>
      <div class="project-meta">
        <span>👤 ${getUserName(project.assignedTo)}</span>
        <span>📅 ${formatDate(project.createdAt)}</span>
      </div>
      <div class="project-card-actions">
        <button class="btn btn-ghost btn-sm btn-detail">View</button>
        ${manager ? `
          <button class="btn btn-ghost btn-sm btn-edit">Edit</button>
          <button class="btn btn-danger btn-sm btn-delete">Delete</button>
        ` : ''}
      </div>
    `;

    card.querySelector('.btn-detail').addEventListener('click', e => {
      e.stopPropagation();
      navigate(`/projects/${project.id}`);
    });

    if (manager) {
      card.querySelector('.btn-edit').addEventListener('click', e => {
        e.stopPropagation();
        openProjectModal(project, allUsers, async (data) => {
          const updated = await withLoader(() => updateProject(project.id, data));
          const idx = allProjects.findIndex(p => p.id === project.id);
          if (idx !== -1) allProjects[idx] = { ...allProjects[idx], ...updated };
          showToast('Project updated.', 'success');
          render();
        });
      });

      card.querySelector('.btn-delete').addEventListener('click', e => {
        e.stopPropagation();
        openConfirmDialog(
          `Delete "${project.name}"?`,
          'This action cannot be undone.',
          async () => {
            await withLoader(() => deleteProject(project.id));
            allProjects = allProjects.filter(p => p.id !== project.id);
            showToast('Project deleted.', 'success');
            if (currentPage > 1 && getFiltered().slice((currentPage - 1) * PER_PAGE).length === 0) {
              currentPage--;
            }
            render();
          }
        );
      });
    }

    return card;
  }

  // Events
  main.querySelector('#search-input').addEventListener('input', e => {
    searchQuery = e.target.value;
    currentPage = 1;
    render();
  });

  main.querySelector('#status-filter').addEventListener('change', e => {
    statusFilter = e.target.value;
    currentPage = 1;
    render();
  });

  if (manager) {
    main.querySelector('#new-project-btn').addEventListener('click', () => {
      openProjectModal(null, allUsers, async (data) => {
        const newProject = await withLoader(() =>
          createProject({ ...data, createdAt: new Date().toISOString().split('T')[0] })
        );
        allProjects.unshift(newProject);
        showToast('Project created!', 'success');
        currentPage = 1;
        render();
      });
    });
  }

  render();
}