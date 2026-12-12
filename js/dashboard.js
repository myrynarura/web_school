// ===== Главная страница =====
const u = topbar('dashboard');
(function () {
  const db = getDB();
  const stats = document.getElementById('stats');
  const extra = document.getElementById('extra');

  function card(label, val) {
    return `<div class="stat"><span class="muted">${label}</span><b>${val}</b></div>`;
  }

  if (u.role === 'student') {
    const g = db.grades.filter(x => x.student === u.login);
    const avg = g.length ? (g.reduce((s, x) => s + x.value, 0) / g.length).toFixed(2) : '—';
    const fives = g.filter(x => x.value === 5).length;
    const hw = db.homework.filter(h => h.cls === u.cls && h.due >= toISO(new Date())).length;
    const unread = db.messages.filter(m => m.to === u.login && !m.read).length;
    stats.innerHTML = [
      card('Средний балл', avg), card('Пятёрок', fives),
      card('Заданий с дедлайном', hw), card('Новых сообщений', unread)
    ].join('');
    const last = g.slice(-8).reverse();
    extra.innerHTML = last.length
      ? '<h2>Последние оценки</h2><table><tr><th>Дата</th><th>Предмет</th><th>Оценка</th><th>Тип</th></tr>' +
        last.map(x => `<tr><td>${fmtDate(x.date)}</td><td>${esc(x.subj)}</td><td><span class="grade g${x.value}">${x.value}</span></td><td>${esc(x.type)}</td></tr>`).join('') +
        '</table>'
      : '<p class="muted">Оценок пока нет</p>';
  } else {
    const students = db.users.filter(x => x.role === 'student');
    const mine = db.grades.filter(x => x.teacher === u.name);
    stats.innerHTML = [
      card('Учеников', students.length), card('Моих оценок', mine.length), card('Активных ДЗ', db.homework.length)
    ].join('');
    extra.innerHTML = '<h2>Мои ученики</h2><table><tr><th>Ученик</th><th>Класс</th><th>Средний балл</th></tr>' +
      students.map(s => {
        const g = db.grades.filter(x => x.student === s.login);
        const avg = g.length ? (g.reduce((a, x) => a + x.value, 0) / g.length).toFixed(2) : '—';
        return `<tr><td>${esc(s.name)}</td><td>${s.cls}</td><td>${avg}</td></tr>`;
      }).join('') + '</table>';
  }

  document.getElementById('news').innerHTML =
    '<h2>Объявления школы</h2>' +
    db.news.map(n => `<div class="news-item"><b>${fmtDate(n.date)}</b> — ${esc(n.text)}</div>`).join('');
})();
