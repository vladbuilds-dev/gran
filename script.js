/* ===== Барбершоп «Грань» — общий скрипт ===== */
var yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

var BOOKINGS_KEY = 'gran_bookings';
var ADMIN_PASSWORD = 'gran2026';

function escapeHtml(s) {
  s = String(s == null ? '' : s);
  return s.replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
  });
}
function loadBookings() {
  try { return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]'); }
  catch (e) { return []; }
}

/* ---------- Виджет записи (главная) ---------- */
if (document.querySelector('.booking')) {
  var state = { master: '', service: '', price: 0, day: '', time: '' };

  // Генерируем ближайшие 7 дней
  var daysBox = document.getElementById('days');
  if (daysBox) {
    var wd = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    var mo = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    for (var i = 0; i < 7; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      var label = (i === 0 ? 'Сегодня' : wd[d.getDay()]) + ', ' + d.getDate() + ' ' + mo[d.getMonth()];
      var btn = document.createElement('button');
      btn.className = 'opt'; btn.setAttribute('data-val', label); btn.textContent = label;
      daysBox.appendChild(btn);
    }
  }

  function setT(id, val) { var el = document.getElementById(id); if (el) el.textContent = val || '—'; }
  function updateTicket() {
    setT('t-master', state.master);
    setT('t-service', state.service);
    setT('t-day', state.day);
    setT('t-time', state.time);
    var tp = document.getElementById('t-price');
    if (tp) tp.textContent = state.price ? state.price + ' ₽' : '—';
  }

  document.querySelectorAll('.opts').forEach(function (group) {
    group.addEventListener('click', function (e) {
      var opt = e.target.closest('.opt');
      if (!opt) return;
      group.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('active'); });
      opt.classList.add('active');
      var field = group.getAttribute('data-field');
      state[field] = opt.getAttribute('data-val');
      if (field === 'service') { state.price = parseInt(opt.getAttribute('data-price'), 10) || 0; }
      updateTicket();
    });
  });

  var submit = document.getElementById('b-submit');
  if (submit) submit.addEventListener('click', function () {
    var name = document.getElementById('b-name').value.trim();
    var phone = document.getElementById('b-phone').value.trim();
    var res = document.getElementById('b-result');
    if (!state.master || !state.service || !state.day || !state.time || !name || !phone) {
      res.textContent = 'Пожалуйста, выбери все 4 шага и заполни имя с телефоном.';
      return;
    }
    var list = loadBookings();
    var booking = {
      id: list.length + 1, master: state.master, service: state.service, price: state.price,
      day: state.day, time: state.time, name: name, phone: phone,
      ts: new Date().toLocaleString('ru-RU')
    };
    list.push(booking);
    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list)); } catch (e) {}
    res.textContent = 'Готово! Запись №' + booking.id + ' принята. Ждём вас в «Грани».';
    submit.disabled = true; submit.textContent = 'Записано ✓';
  });
}

/* ---------- Админка ---------- */
var gate = document.getElementById('gate');
if (gate) {
  var pass = document.getElementById('pass');
  var enter = document.getElementById('enter');
  var err = document.getElementById('err');
  var panel = document.getElementById('panel');

  function render() {
    var list = loadBookings();
    var body = document.getElementById('tbl-body');
    var empty = document.getElementById('empty');
    var tbl = document.getElementById('tbl');
    body.innerHTML = '';
    if (!list.length) { empty.style.display = 'block'; tbl.style.display = 'none'; return; }
    empty.style.display = 'none'; tbl.style.display = 'table';
    list.slice().reverse().forEach(function (b) {
      var tr = document.createElement('tr');
      tr.innerHTML = '<td>#' + b.id + '</td><td>' + escapeHtml(b.name) + '</td><td>' + escapeHtml(b.phone) +
        '</td><td>' + escapeHtml(b.master) + '</td><td>' + escapeHtml(b.service) + '</td><td>' +
        escapeHtml(b.day) + '</td><td>' + escapeHtml(b.time) + '</td><td>' + (b.price || '') + ' ₽</td>';
      body.appendChild(tr);
    });
  }
  function login() {
    if (pass.value === ADMIN_PASSWORD) {
      gate.style.display = 'none'; panel.style.display = 'block'; render();
    } else { err.textContent = 'Неверный пароль'; }
  }
  enter.addEventListener('click', login);
  pass.addEventListener('keydown', function (e) { if (e.key === 'Enter') login(); });

  var copy = document.getElementById('copy');
  if (copy) copy.addEventListener('click', function () {
    try {
      navigator.clipboard.writeText(ADMIN_PASSWORD);
      copy.textContent = 'скопировано';
      setTimeout(function () { copy.textContent = 'копировать'; }, 1500);
    } catch (e) {}
  });
  var logout = document.getElementById('logout');
  if (logout) logout.addEventListener('click', function () {
    panel.style.display = 'none'; gate.style.display = 'flex'; pass.value = ''; err.textContent = '';
  });
  var clear = document.getElementById('clear');
  if (clear) clear.addEventListener('click', function () {
    if (confirm('Удалить все заявки?')) { try { localStorage.removeItem(BOOKINGS_KEY); } catch (e) {} render(); }
  });
}
