// ===== Слой данных: localStorage =====
const DB_KEY = 'schoolDB_v1';
const SES_KEY = 'schoolSession';

const DEMO_USERS = [
  { login: 'student', pass: '1234', role: 'student', name: 'Анна Смирнова', cls: '9А' },
  { login: 'ivanov',  pass: '1234', role: 'student', name: 'Пётр Иванов',   cls: '9А' },
  { login: 'teacher', pass: '1234', role: 'teacher', name: 'Иван Петров',   subj: 'Математика' }
];

function toISO(d) {
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function getDB() { return JSON.parse(localStorage.getItem(DB_KEY)); }
function saveDB(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function resetDB() { localStorage.removeItem(DB_KEY); localStorage.removeItem(SES_KEY); location.reload(); }

function seedDB() {
  if (localStorage.getItem(DB_KEY)) return;
  const db = { users: DEMO_USERS, lessons: [], grades: [], homework: [], messages: [], news: [] };

  // Список предметов: [название, кабинет, учитель]
  const subjects = [
    ['Математика',     '204',      'Иван Петров'],
    ['Русский язык',   '112',      'Мария Орлова'],
    ['Литература',     '112',      'Мария Орлова'],
    ['Физика',         '301',      'Ольга Кузнецова'],
    ['Химия',          '303',      'Нина Белова'],
    ['История',        '115',      'Сергей Волков'],
    ['Английский',     '208',      'Елена Крылова'],
    ['География',      '117',      'Павел Ефимов'],
    ['Биология',       '305',      'Ирина Мельник'],
    ['Информатика',    '210',      'Артём Гусев'],
    ['Физкультура',    'Спортзал', 'Дмитрий Соколов'],
    ['Обществознание', '115',      'Сергей Волков']
  ];
  const times = ['08:30', '09:25', '10:20', '11:30', '12:25', '13:20', '14:15'];

  // Расписание 9А: 7 уроков каждый день.
  // В каждой строке дня — индексы предметов из массива subjects (ровно 7).
  const week = [
    [0, 1, 3, 6, 9, 4, 10],  // понедельник
    [2, 0, 5, 1, 6, 8, 7],   // вторник
    [3, 9, 0, 4, 2, 11, 6],  // среда
    [1, 5, 8, 3, 0, 10, 4],  // четверг
    [7, 6, 0, 2, 9, 5, 3]    // пятница
  ];
  week.forEach((day, d) => day.forEach((si, n) => {
    const s = subjects[si];
    db.lessons.push({ day: d, n, time: times[n], subj: s[0], room: s[1], teacher: s[2], cls: '9А' });
  }));

  // Оценки за последние 3 недели
  const types = ['Ответ на уроке', 'Контрольная', 'Тест', 'Домашняя работа'];
  let id = 1;
  for (let i = 0; i < 80; i++) {
    const dt = new Date();
    dt.setDate(dt.getDate() - Math.floor(Math.random() * 21));
    if (dt.getDay() === 0 || dt.getDay() === 6) continue;
    const l = db.lessons[Math.floor(Math.random() * db.lessons.length)];
    db.grades.push({
      id: id++,
      student: Math.random() < 0.5 ? 'student' : 'ivanov',
      subj: l.subj,
      value: 2 + Math.floor(Math.random() * 4),
      type: types[Math.floor(Math.random() * types.length)],
      date: toISO(dt),
      teacher: l.teacher
    });
  }

  // Домашние задания
  [['Математика', '№ 345–350, повторить формулы сокращённого умножения', 1],
   ['Русский язык', 'Упр. 178, выучить правило о причастном обороте', 2],
   ['Физика', 'Задачи 12.4 и 12.5, прочитать § 34', 3],
   ['Английский', 'Выучить неправильные глаголы 1–20, письмо на с. 45', 4],
   ['История', 'Подготовить доклад о Петре I', 6]
  ].forEach((h, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() + h[2]);
    db.homework.push({ id: i + 1, cls: '9А', subj: h[0], text: h[1], due: toISO(dt), teacher: '—' });
  });

  // Объявления
  db.news = [
    { date: toISO(new Date()), text: 'Родительское собрание 9А — в ближайшую пятницу в 18:00, кабинет 204.' },
    { date: toISO(new Date(Date.now() - 864e5)), text: 'Олимпиада по математике: регистрация участников до конца недели.' },
    { date: toISO(new Date(Date.now() - 3 * 864e5)), text: 'Школьная библиотека теперь работает до 19:00.' }
  ];

  // Стартовое сообщение
  db.messages.push({
    id: 1, from: 'teacher', to: 'student',
    text: 'Анна, загляните после уроков — нужно обсудить контрольную.',
    time: new Date().toISOString(), read: false
  });

  saveDB(db);
}
seedDB();
