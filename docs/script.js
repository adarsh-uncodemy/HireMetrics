const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Mobile sidebar */
const sidebar = $('#sidebar'), overlay = $('#overlay');
const setMenu = (open) => { sidebar.classList.toggle('open', open); overlay.classList.toggle('open', open); };
$('#menuBtn').addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));
overlay.addEventListener('click', () => setMenu(false));
$$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

/* Scroll spy + progress bar */
const links = $$('#nav a');
const spy = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-25% 0px -65% 0px' });
links.forEach((l) => { const s = $(l.getAttribute('href')); if (s) spy.observe(s); });
addEventListener('scroll', () => {
  const h = document.documentElement;
  $('#progress').style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
});

/* Click-to-copy commands */
$$('.cmd').forEach((c) => c.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(c.innerText); c.classList.add('copied'); setTimeout(() => c.classList.remove('copied'), 1400); } catch (e) {}
}));

/* API explorer */
const EPS = [
  ['get', '/api/analytics/summary', { total: 1200, left: 262, active: 938, attritionRate: 21.8, avgSalaryLeft: 5.9, avgSalaryActive: 8.4 }],
  ['get', '/api/analytics/by-department', [{ department: 'Sales', total: 170, left: 58, attritionRate: 34.1, avgSalaryLeft: 4.9, avgSalaryActive: 6.8 }, { department: 'Support', total: 168, left: 50, attritionRate: 29.8 }]],
  ['get', '/api/analytics/salary-bands', [{ band: '0-3 LPA', total: 90, left: 34, attritionRate: 37.8 }, { band: '3-5 LPA', total: 210, left: 66, attritionRate: 31.4 }]],
  ['get', '/api/analytics/salary-scatter', [{ salary: 4.2, exp: 1.8, status: 'Left', name: 'Rohit Sharma' }, { salary: 9.6, exp: 5.1, status: 'Active', name: 'Priya Nair' }]],
  ['get', '/api/analytics/trend', [{ month: '2026-08', exits: 14 }, { month: '2026-09', exits: 19 }]],
  ['get', '/api/analytics/reasons', [{ reason: 'Better Salary Offer', count: 88 }, { reason: 'Career Growth', count: 61 }]],
  ['get', '/api/employees?status=Left&page=1', { items: ['…10 employees…'], total: 262, page: 1, pages: 27 }],
  ['post', '/api/employees', { empId: 'HM1201', name: 'New Hire', department: 'Engineering', annualSalary: 9.5, status: 'Active' }],
];
const eps = $('#eps');
EPS.forEach(([m, p], i) => {
  const b = document.createElement('button');
  b.className = 'ep'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
  b.innerHTML = `<span class="m ${m}">${m.toUpperCase()}</span>${p}`;
  b.addEventListener('click', () => showEp(i));
  eps.appendChild(b);
});
function showEp(i) {
  $$('.ep').forEach((b, j) => b.setAttribute('aria-selected', i === j));
  $('#respHead').textContent = EPS[i][0].toUpperCase() + ' ' + EPS[i][1];
  $('#resp').textContent = JSON.stringify(EPS[i][2], null, 2);
}
showEp(0);

/* Attrition calculator */
function calc() {
  const t = +$('#inTotal').value, l = +$('#inLeft').value;
  const r = t > 0 ? Math.min(100, (l / t) * 100) : 0;
  $('#outRate').textContent = r.toFixed(1).replace('.0', '') + '%';
  const b = $('#outBadge');
  const lvl = r >= 25 ? ['hi', 'High attrition'] : r >= 15 ? ['mid', 'Moderate attrition'] : ['', 'Healthy range'];
  b.className = 'badge ' + lvl[0]; b.textContent = lvl[1];
}
$('#inTotal').addEventListener('input', calc); $('#inLeft').addEventListener('input', calc); calc();

/* Bars: department / salary band */
const DATA = {
  dept: [['Sales', 34], ['Support', 30], ['Marketing', 22], ['Operations', 20], ['Engineering', 18], ['HR', 12], ['Finance', 10]],
  band: [['0-3 LPA', 38], ['3-5 LPA', 31], ['5-8 LPA', 24], ['8-12 LPA', 17], ['12-20 LPA', 12], ['20+ LPA', 9]],
};
function renderBars(view) {
  const box = $('#bars'); box.innerHTML = '';
  DATA[view].forEach(([n, v], i) => {
    const row = document.createElement('div'); row.className = 'bar';
    row.innerHTML = `<span>${n}</span><div class="track"><div class="fill ${i === 0 ? 'top' : ''}"></div></div><span>${v}%</span>`;
    box.appendChild(row);
    requestAnimationFrame(() => requestAnimationFrame(() => { $('.fill', row).style.width = (v / 40) * 100 + '%'; }));
  });
}
$$('.tab').forEach((t) => t.addEventListener('click', () => {
  $$('.tab').forEach((x) => x.setAttribute('aria-pressed', x === t));
  renderBars(t.dataset.view);
}));
renderBars('dept');

/* Viva search */
$('#vivaSearch').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase();
  $$('#vivaList details').forEach((d) => { d.style.display = d.textContent.toLowerCase().includes(q) ? '' : 'none'; });
});
