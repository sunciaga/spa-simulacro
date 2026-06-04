export function showLoader() {
  document.getElementById('loader')?.classList.remove('hidden');
}

export function hideLoader() {
  document.getElementById('loader')?.classList.add('hidden');
}

/**
 * Run an async function with loader shown/hidden automatically.
 */
export async function withLoader(fn) {
  showLoader();
  try {
    return await fn();
  } finally {
    hideLoader();
  }
}