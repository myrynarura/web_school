// ===== Дневник =====
const u = topbar('diary');
let weekOffset = 0;

function monday(off) {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7);
  d.setHours(0, 0, 0, 0);
  return d;
}

function renderDiary() {
  const db = getDB();
  const base = monday(weekOffset);
  const end = new Date(base); end.setDate(end.getDate() + 4);
  const opt = { day: 'numeric', month: 'long' };
  document.getElementById('weekLabel').textContent =
    base.toLocaleDateString('ru-RU', opt) + ' — ' + end.toLocaleDateString('ru-RU', opt);

  const grid = document.getElementById('grid');
  grid.innerHTML = '';
  for (let d = 0; d < 5; d++) {
    const date = new Date(base); date.setDate(date.getDate() + d);
    const iso = toISO(date);
    const lessons = db.lessons.filter(l => l.day === d && (u.role === 'student' ? l.cls === u.cls : true))
                              .sort((a, b) => a.n - b.n);
    const grades = db.grades.filter(g => g.date === iso &&
      (u.role === 'student' ? g.student === u.login : g.teacher === u.name));
    const hws = db.homework.filter(h => h.due === iso && (u.role === 'student' ? h.cls === u.cls : true));

    let html = `<div class="day-col"><h3>${WD[d]} <span class="muted">${date.getDate()}.${String(date.getMonth() + 1).padStart(2, '0')}</span></h3>`;
    if (!lessons.length) html += '<p class="muted">Нет уроков</p>';
    lessons.forEach(l => {
      html += `<div class="lesson"><b>${esc(l.subj)}</b> <span class="muted">${l.time}</span><br>` +
        `<span class="tag">${u.role === 'teacher' ? esc(l.cls) + ' · ' : ''}${esc(l.room)} · ${esc(l.teacher)}</span>`;
      grades.filter(g => g.subj === l.subj).forEach(g => {
        html += ` <span class="grade g${g.value}" title="${esc(g.type)}">${g.value}</span>`;
      });
      hws.filter(h => h.subj === l.subj).forEach(h => {
        html += `<div class="hw-flag">📌 ${esc(h.text)}</div>`;
      });
      html += '</div>';
    });
    html += '</div>';
    grid.innerHTML += html;
  }
}

document.getElementById('prev').onclick = () => { weekOffset--; renderDiary(); };
document.getElementById('next').onclick = () => { weekOffset++; renderDiary(); };
document.getElementById('today').onclick = () => { weekOffset = 0; renderDiary(); };
renderDiary();
