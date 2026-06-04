import { findUserByCredentials } from '../api/users.js';
import { saveSession, clearSession, getSession } from './session.js';
import { navigate } from '../router/router.js';
import { showToast } from '../utils/toast.js';

/**
 * Attempt login with email + password.
 * Returns user object on success, throws on failure.
 */
export async function login(email, password) {
  if (!email || !password) throw new Error('Please fill in all fields.');

  const user = await findUserByCredentials(email, password);
  if (!user) throw new Error('Invalid email or password.');

  saveSession(user);
  return user;
}

/**
 * Log out the current user and redirect to login.
 */
export function logout() {
  clearSession();
  showToast('You have been logged out.', 'info');
  navigate('/login');
}

export { getSession };