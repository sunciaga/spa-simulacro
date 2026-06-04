/** Create an element with optional className + innerHTML */
export function el(tag, attrs = {}, innerHTML = '') {
  const elem = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === 'class') elem.className = v;
    else elem.setAttribute(k, v);
  });
  if (innerHTML) elem.innerHTML = innerHTML;
  return elem;
}

/** Shorthand querySelector */
export function qs(selector, parent = document) {
  return parent.querySelector(selector);
}

/** Shorthand querySelectorAll */
export function qsa(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

/** Set display:none / remove hidden class */
export function show(elem) { elem?.classList.remove('hidden'); }
export function hide(elem) { elem?.classList.add('hidden'); }

/**
 * Render a status badge HTML string.
 */
export function statusBadge(status) {
  const map = {
    'In Progress': 'badge-active',
    'Pending':     'badge-pending',
    'Completed':   'badge-completed',
    'Cancelled':   'badge-cancelled',
  };
  const cls = map[status] || 'badge-pending';
  return `<span class="badge ${cls}">${status}</span>`;
}

/** Format ISO date string to readable format */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}