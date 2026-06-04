import { renderShell } from '../components/sidebar.js';
import { getSession, isManager } from '../auth/session.js';
import { getAllProjects, getProjectsByUser } from '../api/projects.js';
import { statusBadge, formatDate } from '../utils/dom.js';
import { withLoader } from '../utils/loader.js';
import { showToast } from '../utils/toast.js';
import { navigate } from '../router/router.js';

export async function renderDashboard(container) {
  const main = renderShell(container, '/dashboard');
  const user = getSession();

  main.innerHTML = /*html*/`
    <div class="page-header">
      <div>
        <div class="page-title">Dashboard</div>
        <div class="page-subtitle">Welcome back, ${user.name}. Here's your overview.</div>
      </div>
    </div>
    <div class="page-body" id="dashboard-body">
      <div style="color:var(--text-muted);font-size:14px">Loading...</div>
    </div>
  `;

  try {
    const projects = await withLoader(() =>
      isManager() ? getAllProjects() : getProjectsByUser(user.id)
    );

    renderDashboardContent(main.querySelector('#dashboard-body'), projects, user);
  } catch (err) {
    showToast('Failed to load projects.', 'error');
    main.querySelector('#dashboard-body').innerHTML = `<p style="color:var(--danger)">Error loading data. Is json-server running?</p>`;
  }
}

function renderDashboardContent(body, projects, user) {
  if (isManager()) {
    renderManagerDashboard(body, projects);
  } else {
    renderCollaboratorDashboard(body, projects, user);
  }
}

function renderManagerDashboard(body, projects) {
  const total     = projects.length;
  const active    = projects.filter(p => p.status === 'In Progress').length;
  const completed = projects.filter(p => p.status === 'Completed').length;
  const pending   = projects.filter(p => p.status === 'Pending').length;

  const recentProjects = [...projects]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 5);

  body.innerHTML = /*html*/`
    <div class="stats-grid">
      <div class="stat-card stat-total">
        <div class="stat-value">${total}</div>
        <div class="stat-label">Total Projects</div>
      </div>
      <div class="stat-card stat-active">
        <div class="stat-value">${active}</div>
        <div class="stat-label">In Progress</div>
      </div>
      <div class="stat-card stat-done">
        <div class="stat-value">${completed}</div>
        <div class="stat-label">Completed</div>
      </div>
      <div class="stat-card stat-pending">
        <div class="stat-value">${pending}</div>
        <div class="stat-label">Pending</div>
      </div>
    </div>

    <div class="section-title">
      Recent Projects
      <button class="btn btn-ghost btn-sm" id="view-all-btn">View all →</button>
    </div>

    ${recentProjects.length === 0
      ? `<div class="empty-state"><div class="empty-icon">◫</div><h3>No projects yet</h3><p>Create your first project to get started.</p></div>`
      : `<div class="projects-grid" id="recent-projects"></div>`
    }
  `;

  if (recentProjects.length > 0) {
    const grid = body.querySelector('#recent-projects');
    recentProjects.forEach(p => {
      const card = buildProjectCard(p);
      grid.appendChild(card);
    });
  }

  body.querySelector('#view-all-btn')?.addEventListener('click', () => navigate('/projects'));
}

function renderCollaboratorDashboard(body, projects, user) {
  const assigned  = projects.length;
  const active    = projects.filter(p => p.status === 'In Progress').length;
  const completed = projects.filter(p => p.status === 'Completed').length;
  const pending   = projects.filter(p => p.status === 'Pending').length;

  body.innerHTML = /*html*/`
    <div class="stats-grid">
      <div class="stat-card stat-total">
        <div class="stat-value">${assigned}</div>
        <div class="stat-label">Assigned to me</div>
      </div>
      <div class="stat-card stat-active">
        <div class="stat-value">${active}</div>
        <div class="stat-label">In Progress</div>
      </div>
      <div class="stat-card stat-done">
        <div class="stat-value">${completed}</div>
        <div class="stat-label">Completed</div>
      </div>
      <div class="stat-card stat-pending">
        <div class="stat-value">${pending}</div>
        <div class="stat-label">Pending</div>
      </div>
    </div>

    <div class="section-title">
      My Projects
      <button class="btn btn-ghost btn-sm" id="view-all-btn">View all →</button>
    </div>

    ${projects.length === 0
      ? `<div class="empty-state"><div class="empty-icon">◫</div><h3>No projects assigned</h3><p>You have no projects assigned yet.</p></div>`
      : `<div class="projects-grid" id="my-projects"></div>`
    }
  `;

  if (projects.length > 0) {
    const grid = body.querySelector('#my-projects');
    projects.forEach(p => {
      const card = buildProjectCard(p);
      grid.appendChild(card);
    });
  }

  body.querySelector('#view-all-btn')?.addEventListener('click', () => navigate('/projects'));
}

function buildProjectCard(project) {
  const card = document.createElement('div');
  card.className = 'project-card card-hover';
  card.innerHTML = /*html*/`
    <div class="project-card-header">
      <div class="project-name">${project.name}</div>
      ${statusBadge(project.status)}
    </div>
    <div class="project-desc">${project.description}</div>
    <div class="project-meta">
      <span>📅 ${formatDate(project.createdAt)}</span>
    </div>
  `;
  card.addEventListener('click', () => navigate(`/projects/${project.id}`));
  return card;
}