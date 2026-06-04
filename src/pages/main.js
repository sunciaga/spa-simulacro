import { initRouter } from '../router/router.js';

const savedTheme = localStorage.getItem('pf_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

initRouter();