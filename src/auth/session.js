// Manages session persistence in localStorage

const SESSION_KEY = 'sg_session';

/**
 * Save user session to localStorage.
 * We strip the password before storing.
 */
export function saveSession(user) {
  const { password: _omit, ...safeUser } = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
}

/** Retrieve current session (or null). */
export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Clear session on logout. */
export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

/** Check if user is logged in. */
export function isAuthenticated() {
  return getSession() !== null;
}

/** Check role helpers. */
export function isManager() {
  const s = getSession();
  return s?.role === 'manager';
}

export function isCollaborator() {
  const s = getSession();
  return s?.role === 'collaborator';
}