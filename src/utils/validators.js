export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateProjectForm({ name, description, status, assignedTo }) {
  const errors = {};
  if (!name || name.trim().length < 3)
    errors.name = 'Name must be at least 3 characters.';
  if (name && name.trim().length > 80)
    errors.name = 'Name must be under 80 characters.';
  if (!description || description.trim().length < 10)
    errors.description = 'Description must be at least 10 characters.';
  if (!status)
    errors.status = 'Please select a status.';
  if (!assignedTo)
    errors.assignedTo = 'Please select a responsible user.';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}