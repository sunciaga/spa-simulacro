import { apiFetch } from './config.js';

export async function getAllProjects() {
  return apiFetch('/projects');
}

export async function getProjectById(id) {
  return apiFetch(`/projects/${id}`);
}

export async function getProjectsByUser(userId) {
  return apiFetch(`/projects?assignedTo=${userId}`);
}

export async function createProject(data) {
  return apiFetch('/projects', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProject(id, data) {
  return apiFetch(`/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteProject(id) {
  return apiFetch(`/projects/${id}`, { method: 'DELETE' });
}