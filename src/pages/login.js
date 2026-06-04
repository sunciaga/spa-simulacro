import { login } from '../auth/auth.js';
import { navigate } from '../router/router.js';
import { showToast } from '../utils/toast.js';
import { validateEmail } from '../utils/validators.js';
import { qs } from '../utils/dom.js';
import { withLoader } from '../utils/loader.js';

export function renderLoginPage(container) {
  container.innerHTML = /*html*/`
    <div class="login-page">
      <div class="login-brand">
        <div class="login-brand-logo">Spy<span>Glass</span></div>
        <h1>Monitor your<br><em>operations</em><br>with full clarity.</h1>
        <p>Internal operations hub for teams that demand absolute visibility, synchronized networks, and rapid execution.</p>
      </div>

      <div class="login-form-side">
        <div class="login-form-box">
          <h2>Sign in</h2>
          <p>Enter your credentials to access the monitor.</p>
          <div class="login-error hidden" id="login-error"></div>

          <div class="form-group">
            <label class="form-label">Email address</label>
            <input class="form-input" type="email" id="login-email"
              placeholder="you@company.com" autocomplete="email" />
            <span class="form-error" id="err-email"></span>
          </div>

          <div class="form-group">
            <label class="form-label">Password</label>
            <input class="form-input" type="password" id="login-password"
              placeholder="•••••" autocomplete="current-password" />
            <span class="form-error" id="err-password"></span>
          </div>

          <button class="btn btn-accent" style="width:100%;justify-content:center;margin-top:8px" id="login-btn">
            Sign in →
          </button>

          <div class="login-hint">
            <div class="login-hint-title">Test accounts</div>
            <div class="login-hint-item">
              <strong>Manager:</strong> manager@test.com / 1234
            </div>
            <div class="login-hint-item" style="margin-top:4px">
              <strong>Collaborator:</strong> user@test.com / abcd
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const emailInput    = qs('#login-email', container);
  const passwordInput = qs('#login-password', container);
  const loginBtn      = qs('#login-btn', container);
  const errorBox      = qs('#login-error', container);
  const errEmail      = qs('#err-email', container);
  const errPassword   = qs('#err-password', container);

  function clearErrors() {
    errorBox.classList.add('hidden');
    errorBox.textContent = '';
    errEmail.textContent = '';
    errPassword.textContent = '';
    emailInput.classList.remove('error');
    passwordInput.classList.remove('error');
  }

  async function handleLogin() {
    clearErrors();

    const email    = emailInput.value.trim();
    const password = passwordInput.value;

    let valid = true;

    if (!email) {
      errEmail.textContent = 'Email is required.';
      emailInput.classList.add('error');
      valid = false;
    } else if (!validateEmail(email)) {
      errEmail.textContent = 'Enter a valid email address.';
      emailInput.classList.add('error');
      valid = false;
    }

    if (!password) {
      errPassword.textContent = 'Password is required.';
      passwordInput.classList.add('error');
      valid = false;
    }

    if (!valid) return;

    loginBtn.disabled = true;
    loginBtn.textContent = 'Signing in...';

    try {
      await withLoader(() => login(email, password));
      showToast('Welcome back!', 'success');
      navigate('/dashboard');
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('hidden');
      loginBtn.disabled = false;
      loginBtn.textContent = 'Sign in →';
    }
  }

  loginBtn.addEventListener('click', handleLogin);

  // Allow Enter key submission
  [emailInput, passwordInput].forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleLogin();
    });
  });
}