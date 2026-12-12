// ===== Оценки / журнал =====
const u = topbar('grades');
const db = getDB();
const wrap = document.getElementById('content');

if (u.role === 'student') {
  const g = db.grades.filter(x => x.student === u.login);
  const by = {};
  g.forEach(x => { (by[x.subj] = by[x.subj] || []).push(x); });
  const rows = Object.keys(by).map(subj => {
    const list = by[subj].sort((a, b) => a.date.localeCompare(b.date));
    const avg = list.reduce((s, x) => s + x.value, 0) / list.length;
    return `<tr><td><b>${esc(subj)}</b></td>` +
      `<td>${list.map(x => `<span class="grade g${x.value}" title="${esc(x.type)}, ${fmtDate(x.date)}">${x.value}</span> `).join('')}</td>` +
      `<td><b>${avg.toFixed(2)}</b></td></tr>`;
  }).join('');
  wrap.innerHTML = `<div class="card"><h2>Мои оценки</h2><table>` +
    `<tr><th>Предмет</th><th>Оценки</th><th>Средний балл</th></tr>${rows}</table>` +
    (rows ? '' : '<p class="muted">Оценок пока нет</p>') + '</div>';
} else {
  const students = db.users.filter(x => x.role === 'student');
  const subjects = [...new Set(db.lessons.map(l => l.subj))];
  wrap.innerHTML = `
    <div class="card"><h2>Выставить оценку</h2>
      <form onsubmit="return addGrade(event)">
        <div class="row">
          <label>Ученик<select id="gs">${students.map(s => `<option value="${s.login}">${esc(s.name)} (${s.cls})</option>`).join('')}</select></label>
          <label>Предмет<select id="gsb">${subjects.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
        </div>
        <div class="row">
          <label>Оценка<select id="gv">${[5, 4, 3, 2].map(v => `<option>${v}</option>`).join('')}</select></label>
          <label>Тип<select id="gt"><option>Ответ на уроке</option><option>Контрольная</option><option>Тест</option><option>Домашняя работа</option></select></label>
          <label>Дата<input type="date" id="gd" value="${toISO(new Date())}"></label>
        </div>
        <button class="btn">Выставить</button>
      </form>
    </div>
    <div class="card"><h2>Последние оценки</h2><div id="gradeTable"></div></div>`;

  function val(id) { return document.getElementById(id).value; }

  function renderTable() {
    const list = db.grades.slice(-15).reverse();
    document.getElementById('gradeTable').innerHTML =
      '<table><tr><th>Дата</th><th>Ученик</th><th>Предмет</th><th>Оценка</th><th>Тип</th><th></th></tr>' +
      list.map(x => {
        const s = db.users.find(us => us.login === x.student);
        return `<tr><td>${fmtDate(x.date)}</td><td>${esc(s ? s.name : '?')}</td><td>${esc(x.subj)}</td>` +
          `<td><span class="grade g${x.value}">${x.value}</span></td><td>${esc(x.type)}</td>` +
          `<td><button class="btn gray" onclick="delGrade(${x.id})">✕</button></td></tr>`;
      }).join('') + '</table>';
  }

  window.addGrade = function (e) {
    e.preventDefault();
    db.grades.push({ id: Date.now(), student: val('gs'), subj: val('gsb'), value: +val('gv'), type: val('gt'), date: val('gd'), teacher: u.name });
    saveDB(db); renderTable(); return false;
  };
  window.delGrade = function (id) {
    if (!confirm('Удалить оценку?')) return;
    db.grades = db.grades.filter(x => x.id !== id);
    saveDB(db); renderTable();
  };
  renderTable();
}
