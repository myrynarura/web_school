// ===== Сообщения =====
const u = topbar('messages');
let db = getDB();
let partner = null;

(function init() {
  const partners = u.role === 'student'
    ? db.users.filter(x => x.role === 'teacher')
    : db.users.filter(x => x.role === 'student');
  document.getElementById('partner').innerHTML =
    partners.map(p => `<option value="${p.login}">${esc(p.name)}</option>`).join('');
  partner = partners[0].login;
  render();
})();

window.select = function (login) { partner = login; render(); };

function render() {
  const msgs = db.messages
    .filter(m => (m.from === u.login && m.to === partner) || (m.from === partner && m.to === u.login))
    .sort((a, b) => a.time.localeCompare(b.time));
  let changed = false;
  msgs.forEach(m => { if (m.to === u.login && !m.read) { m.read = true; changed = true; } });
  if (changed) saveDB(db);
  document.getElementById('thread').innerHTML =
    msgs.map(m => `<div class="msg ${m.from === u.login ? 'me' : 'them'}">${esc(m.text)}<span class="time">${fmtTime(m.time)}</span></div>`).join('') ||
    '<p class="muted">Сообщений пока нет — напишите первым.</p>';
}

window.send = function (e) {
  e.preventDefault();
  const t = document.getElementById('text');
  if (!t.value.trim()) return false;
  db.messages.push({ id: Date.now(), from: u.login, to: partner, text: t.value.trim(), time: new Date().toISOString(), read: false });
  saveDB(db);
  t.value = '';
  render();
  return false;
};
