// ===== Общий интерфейс =====
const WD = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];

function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fmtDate(iso) { const p = iso.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU') + ' ' +
    d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function topbar(active) {
  const u = requireAuth();
  const links = [
    ['dashboard', 'Главная'], ['diary', 'Дневник'], ['grades', 'Оценки'],
    ['homework', 'ДЗ'], ['schedule', 'Расписание'], ['messages', 'Сообщения']
  ];
  document.getElementById('topbar').innerHTML = `
    <div class="topbar">
      <div class="brand">🏫 Школа №17</div>
      <nav>${links.map(l => `<a href="${l[0]}.html" class="${l[0] === active ? 'active' : ''}">${l[1]}</a>`).join('')}</nav>
      <div class="user"><span>${esc(u.name)}</span><button onclick="logout()">Выйти</button></div>
    </div>`;
  return u;
}
