window.addEventListener('load', () => {
  const user = getStoredUser();
  const path = window.location.pathname.replace(/\\/g, '/');

  if (user && (path.endsWith('login.html') || path.endsWith('register.html'))) {
    navigateTo(user.role === ROLE_ADMIN ? 'admin/dashboard.html' : 'user/book.html');
    return;
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
});

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const error = document.getElementById('login-error');
  if (error) error.textContent = '';

  if (!email || !password) {
    if (error) error.textContent = 'Please fill in both fields.';
    return;
  }

  try {
    const response = await loginUser(email, password);
    saveAuth(response.user, response.token);
    navigateTo(response.user.role === ROLE_ADMIN ? 'admin/dashboard.html' : 'user/book.html');
  } catch (err) {
    if (error) error.textContent = err.message;
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const error = document.getElementById('register-error');
  if (error) error.textContent = '';

  if (!name || !email || !password) {
    if (error) error.textContent = 'All fields are required.';
    return;
  }

  if (password.length < 4) {
    if (error) error.textContent = 'Password must be at least 4 characters.';
    return;
  }

  try {
    const response = await registerUser(name, email, password);
    saveAuth(response.user, response.token);
    navigateTo('user/book.html');
  } catch (err) {
    if (error) error.textContent = err.message;
  }
}

