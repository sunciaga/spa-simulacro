import { isAuthenticated } from '../auth/session.js';
import { renderLoginPage } from '../pages/login.js';
import { renderDashboard } from '../pages/dashboard.js';
import { renderProjects } from '../pages/projects.js';
import { renderProjectDetail } from '../pages/projectDetail.js';

const ROUTES = {
  '/login':   { render: renderLoginPage,   public: true },
  '/dashboard': { render: renderDashboard, public: false },
  '/projects':  { render: renderProjects,  public: false },
  '/projects/:id': { render: renderProjectDetail, public: false },
};

/** Navigate to a path by updating the hash. */
export function navigate(path) {
  window.location.hash = path;
}

/** Parse the current hash into { path, params } */
function parseHash() {
  const hash = window.location.hash.slice(1) || '/login';
  // Match dynamic segments like /projects/3
  const projectDetailMatch = hash.match(/^\/projects\/(\d+)$/);
  if (projectDetailMatch) {
    return { path: '/projects/:id', params: { id: Number(projectDetailMatch[1]) } };
  }
  return { path: hash, params: {} };
}

// 2014 = —
// 2192 = →

/** Main router handler — called on hashchange and on init. */
export function handleRoute() {
  const app = document.getElementById('app');
  const { path, params } = parseHash();

  const route = ROUTES[path];

  // Route not found → redirect
  if (!route) {
    navigate(isAuthenticated() ? '/dashboard' : '/login');
    return;
  }

  // Guard: private route without session
  if (!route.public && !isAuthenticated()) {
    navigate('/login');
    return;
  }

  // Guard: already logged in → skip login page
  if (route.public && isAuthenticated()) {
    navigate('/dashboard');
    return;
  }

  app.innerHTML = '';
  route.render(app, params);
}

/** Init router — listens to hash changes. */
export function initRouter() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}