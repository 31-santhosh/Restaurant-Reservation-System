function getRelativeRoot() {
  const path = window.location.pathname.replace(/\\/g, '/');
  if (path.includes('/admin/')) return '../';
  if (path.includes('/user/')) return '../';
  return '';
}

function resolvePath(file) {
  return getRelativeRoot() + file;
}

function navigateTo(file) {
  window.location.href = resolvePath(file);
}

function getStoredUser() {
  return JSON.parse(localStorage.getItem(STORAGE_USER_KEY) || 'null');
}

function getStoredToken() {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
}

function saveAuth(user, token) {
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
  localStorage.setItem(STORAGE_TOKEN_KEY, token);
}

function clearAuth() {
  localStorage.removeItem(STORAGE_USER_KEY);
  localStorage.removeItem(STORAGE_TOKEN_KEY);
}

function requireAuth(role) {
  const user = getStoredUser();
  if (!user) {
    navigateTo('login.html');
    return null;
  }
  if (role && user.role !== role) {
    navigateTo(user.role === ROLE_ADMIN ? 'admin/dashboard.html' : 'user/book.html');
    return null;
  }
  return user;
}

function getAuthHeaders() {
  const token = getStoredToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

function formatDate(isoString) {
  const dt = new Date(isoString);
  return dt.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatTime(isoString) {
  const dt = new Date(isoString);
  return dt.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function formatDateTime(isoString) {
  return `${formatDate(isoString)} ${formatTime(isoString)}`;
}

function sanitizeText(value) {
  return String(value || '').trim();
}

