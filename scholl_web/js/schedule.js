// ===== Расписание =====
const user = topbar('schedule');
const db = getDB();

const classes = [...new Set(db.lessons.map(l => l.cls))].sort();
const sel = document.getElementById('clsSel');

// У ученика класс фиксирован, селектор не показываем
if (user.role === 'teacher' && classes.length) {
  sel.style.display = 'inline-block';
  sel.innerHTML = classes.map(c => '<option>' + c + '</option>').join('');
} else {
  sel.style.display = 'none';
}

function renderSchedule(cls) {
  const box = document.getElementById('table');
  const lessons = db.lessons.filter(l => l.cls === cls);

  if (!lessons.length) {
    box.innerHTML = '<p class="muted">Для класса ' + esc(cls) + ' расписание не задано.</p>';
    return;
  }

  // Группируем уроки: номер урока -> { день: урок }
  const byNum = {};
  lessons.forEach(l => {
    (byNum[l.n] = byNum[l.n] || {})[l.day] = l;
  });
  const nums = Object.keys(byNum).map(Number).sort((a, b) => a - b);

  let html = '<table><tr><th>№</th><th>Время</th>' + WD.map(d => '<th>' + d + '</th>').join('') + '</tr>';
  nums.forEach(n => {
    let time = '';
    for (let d = 0; d < 5; d++) {
      if (byNum[n][d] && byNum[n][d].time) { time = byNum[n][d].time; break; }
    }
    html += '<tr><td>' + (n + 1) + '</td><td class="tag">' + esc(time) + '</td>';
    for (let d = 0; d < 5; d++) {
      const l = byNum[n][d];
      html += '<td>' + (l
        ? '<b>' + esc(l.subj) + '</b><br><span class="tag">' + esc(l.room) + ' · ' + esc(l.teacher) + '</span>'
        : '') + '</td>';
    }
    html += '</tr>';
  });
  html += '</table>';
  box.innerHTML = html;
}

window.renderTable = renderSchedule;

renderSchedule(user.role === 'student' && user.cls ? user.cls : (classes[0] || '—'));
