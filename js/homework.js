// ===== Домашние задания =====
const u = topbar('homework');
let db = getDB();
const wrap = document.getElementById('content');
const todayISO = toISO(new Date());

wrap.innerHTML = '<div class="card"><h2>Домашние задания</h2><div id="list"></div></div>';

function render() {
  const list = db.homework.filter(h => u.role === 'student' ? h.cls === u.cls : true)
                          .sort((a, b) => a.due.localeCompare(b.due));
  document.getElementById('list').innerHTML =
    list.map(h => `<div class="hw-item"><b>${esc(h.subj)}</b> · до ${fmtDate(h.due)}` +
      (h.due < todayISO ? ' <span class="overdue">(просрочено)</span>' : '') +
      `<br>${esc(h.text)}</div>`).join('') || '<p class="muted">Заданий нет</p>';
}
render();

if (u.role === 'teacher') {
  const subjects = [...new Set(db.lessons.map(l => l.subj))];
  wrap.insertAdjacentHTML('beforeend', `
    <div class="card"><h2>Задать домашнее задание</h2>
      <form onsubmit="return addHw(event)">
        <div class="row">
          <label>Предмет<select id="hs">${subjects.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
          <label>Срок<input type="date" id="hd" value="${toISO(new Date())}"></label>
        </div>
        <div class="row"><label>Задание<textarea id="ht" rows="2"></textarea></label></div>
        <button class="btn">Задать</button>
      </form></div>`);
}

window.addHw = function (e) {
  e.preventDefault();
  const text = document.getElementById('ht').value.trim();
  if (!text) return false;
  db.homework.push({ id: Date.now(), cls: '9А', subj: document.getElementById('hs').value, text, due: document.getElementById('hd').value, teacher: u.name });
  saveDB(db);
  document.getElementById('ht').value = '';
  render();
  return false;
};
