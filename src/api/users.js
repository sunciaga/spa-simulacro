import { apiFetch } from './config.js';

/**
 * Find user by email + password
 * json-server supports query params: GET /users?email=x&password=y
 */
export async function findUserByCredentials(email, password) {
  const users = await apiFetch(`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
  return users.length > 0 ? users[0] : null;
}

export async function getUserById(id) {
  return apiFetch(`/users/${id}`);
}