// ===== Авторизация и сессия =====
function doLogin(e) {
  e.preventDefault();
  const db = getDB();
  const login = document.getElementById('login').value.trim();
  const pass = document.getElementById('pass').value;
  const user = db.users.find(u => u.login === login && u.pass === pass);
  if (!user) {
    document.getElementById('err').textContent = 'Неверный логин или пароль';
    return false;
  }
  localStorage.setItem(SES_KEY, login);
  location.href = 'dashboard.html';
  return false;
}

function currentUser() {
  const db = getDB();
  return db.users.find(u => u.login === localStorage.getItem(SES_KEY)) || null;
}

function requireAuth() {
  const u = currentUser();
  if (!u) location.href = 'login.html';
  return u;
}

function logout() {
  localStorage.removeItem(SES_KEY);
  location.href = 'login.html';
}
