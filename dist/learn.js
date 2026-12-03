(() => {
'use strict';
const $ = id => document.getElementById(id);
const catalog = window.COGNOVA_CATALOG;
const pack = id => catalog.find(p => p.id === id);
const dateFormat = (value, opts = {day:'numeric', month:'long', year:'numeric'}) => new Date(value + 'T12:00:00Z').toLocaleDateString('en-GB', {...opts, timeZone:'UTC'});
const logoSvg = '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M29 8a15 15 0 1 0 0 24M30 14a8 8 0 1 0 0 12"/><circle cx="30" cy="20" r="3"/></svg>';
const store = {
  get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
};

/* ---------- Member record ---------- */
const learned = {'pack-39': '2044-11-22', 'pack-7': '2045-02-06', 'pack-13': '2045-04-18'};
const inProgress = 'pack-8';

/* ---------- SkillPack details by category ---------- */
const categoryInfo = {
  'Music & Sound':        {price: 2900, hours: 1500, nights: 4, tasks: 36, art: ['#ffb48c', '#e8582a']},
  'Languages':            {price: 3400, hours: 1100, nights: 4, tasks: 48, art: ['#ffe2cf', '#ff8a5c']},
  'Technology':           {price: 2600, hours: 700,  nights: 3, tasks: 40, art: ['#4a4a52', '#0a0a0b']},
  'Design & Arts':        {price: 2400, hours: 800,  nights: 3, tasks: 32, art: ['#ffd9c7', '#c94a20']},
  'Science & Research':   {price: 3100, hours: 1200, nights: 4, tasks: 44, art: ['#e4e7ec', '#6d7380']},
  'Business & Enterprise':{price: 2200, hours: 500,  nights: 3, tasks: 30, art: ['#ece6dc', '#9b8f7e']},
  'Foundation Catalog':   {price: 890,  hours: 300,  nights: 2, tasks: 24, art: ['#fff1e8', '#f2a47f']},
  'Craft & Making':       {price: 2100, hours: 900,  nights: 3, tasks: 28, art: ['#efd9c4', '#a8673f']}
};
const hourOverrides = {'pack-7': 2200, 'pack-9': 2200, 'pack-11': 2200, 'pack-13': 600, 'pack-16': 1000};
const physical = new Set(['pack-1', 'pack-4', 'pack-6', 'pack-12', 'pack-43', 'pack-44', 'pack-45', 'pack-46', 'pack-47', 'pack-48']);
const partners = ['Lumen Lingua', 'Atelier Nine', 'Fieldwork Labs', 'Northbank Academy', 'Kestrel Learning'];
catalog.forEach((p, i) => {
  const info = categoryInfo[p.category];
  const n = Number(p.id.split('-')[1]);
  Object.assign(p, {
    price: info.price + (n % 4) * 150,
    hours: hourOverrides[p.id] || info.hours + (n % 3) * 100,
    nights: info.nights, tasks: info.tasks + (n % 3) * 2,
    art: info.art, physical: physical.has(p.id),
    publisher: n % 5 === 0 && p.category !== 'Foundation Catalog' ? partners[i % partners.length] : 'Cognova'
  });
});
const money = v => 'S$' + v.toLocaleString('en-SG');
const hours = v => v.toLocaleString('en-SG') + ' h';
const artStyle = p => `background:repeating-radial-gradient(circle at 78% 115%,#ffffff26 0 1px,transparent 1.5px 16px),radial-gradient(circle at 25% 20%,${p.art[0]},${p.art[1]} 75%)`;

/* ---------- Account navigation ---------- */
const navButtons = [...document.querySelectorAll('.acct-nav [data-view]')];
function showView(name) {
  navButtons.forEach(b => b.dataset.view === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.querySelectorAll('.acct-view').forEach(v => v.hidden = v.dataset.panel !== name);
  if (name === 'sessions') requestAnimationFrame(drawGlobe);
  if (name === 'vault') startBrain(); else stopBrain();
  window.scrollTo({top: 0, behavior: 'instant'});
}
navButtons.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => showView(b.dataset.goto)));

/* ---------- Overview: current journey ---------- */
const steps = [
  ['Prime', '08:40', 'Tracer infusion, 28 min'],
  ['Read', '09:22', 'Wiring map captured, 86.2B neurons'],
  ['Mirror', '10:05', 'Loaded to Mirror bay SG-14'],
  ['Synthesize', '10:07', 'Delta computed, 3.1M changes'],
  ['Verify', '13:48', 'Benchmark 94/100, stability passed'],
  ['Write', '14:20', 'Delta written in 41 min'],
  ['Consolidate', 'Now', 'Night 3 of 4 complete']
];
steps.forEach(([name, time, note], i) => {
  const li = document.createElement('li');
  li.className = i < 6 ? 'done' : 'now';
  li.innerHTML = `<span class="pip" aria-hidden="true"></span><b>${name}</b><time>${time}</time><small>${note}</small>`;
  li.setAttribute('aria-label', `${name}, ${i < 6 ? 'complete' : 'in progress'}: ${note}`);
  $('pipeline').append(li);
});
['pack-15', 'pack-16', 'pack-10'].forEach(id => {
  const p = pack(id);
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = `<span class="mini-art" style="${artStyle(p)}"></span><span><b>${p.title}</b><small>${p.category} · ${money(p.price)}</small></span>`;
  b.addEventListener('click', () => openPack(p));
  $('suggest').append(b);
});

/* ---------- SkillPacks ---------- */
let saved = new Set(store.get('cognova-selected-packs', []).filter(id => pack(id)));
let category = 'All';
const categories = ['All', ...new Set(catalog.map(p => p.category))];
categories.forEach(name => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(name === category));
  b.addEventListener('click', () => { category = name; [...$('pack-categories').children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); renderPacks(); });
  $('pack-categories').append(b);
});
function status(p) {
  if (learned[p.id]) return ['Learned', 'learned'];
  if (p.id === inProgress) return ['In progress', 'learned'];
  if (saved.has(p.id)) return ['Saved', ''];
  return null;
}
function renderPacks() {
  const q = $('pack-search').value.trim().toLowerCase();
  const list = catalog.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.description} ${p.category} ${p.publisher}`.toLowerCase().includes(q));
  $('pack-grid').replaceChildren();
  list.forEach(p => {
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'pack';
    const st = status(p);
    card.innerHTML = `<div class="pack-art" style="${artStyle(p)}">${st ? `<span class="pack-badge ${st[1]}">${st[0]}</span>` : ''}</div>
      <div class="pack-body"><small>${p.category} · ${p.publisher}</small><b>${p.title}</b><p>${p.description}</p>
      <div class="pack-foot"><span>Saves ≈ ${hours(p.hours)}</span><strong>${money(p.price)}</strong></div></div>`;
    card.addEventListener('click', () => openPack(p));
    $('pack-grid').append(card);
  });
  $('pack-count').textContent = `${list.length} SkillPacks`;
  $('pack-empty').hidden = list.length > 0;
}
$('pack-search').addEventListener('input', renderPacks);

const dialog = $('pack-dialog');
let current = null;
function openPack(p) {
  current = p;
  $('pd-art').style.cssText = artStyle(p);
  $('pd-meta').textContent = `${p.category} · ${p.publisher === 'Cognova' ? 'Published by Cognova' : p.publisher + ' · Reviewed by Cognova'}`;
  $('pd-title').textContent = p.title;
  $('pd-desc').textContent = p.description;
  $('pd-facts').innerHTML = `<div><dt>Price</dt><dd>${money(p.price)}</dd></div><div><dt>Conventional study time</dt><dd>≈ ${hours(p.hours)}</dd></div>
    <div><dt>Studio time</dt><dd>One day, scan to write</dd></div><div><dt>Consolidation</dt><dd>${p.nights} nights of normal sleep</dd></div>
    <div><dt>Certified test</dt><dd>${p.tasks} benchmark tasks</dd></div><div><dt>Requires</dt><dd>A new scan</dd></div>`;
  let note = '';
  if (learned[p.id]) note = `You learned ${p.title} and were Certified on ${dateFormat(learned[p.id])}.`;
  else if (p.id === inProgress) note = 'You are consolidating this SkillPack now. Your Certified test is on 12 June.';
  else if (p.physical) note = 'This SkillPack includes physical technique. You will know what to do; your hands and body will still need practice.';
  $('pd-note').textContent = note;
  const owned = learned[p.id] || p.id === inProgress;
  $('pd-book').hidden = owned; $('pd-save').hidden = owned;
  $('pd-save').textContent = saved.has(p.id) ? 'Saved ✓' : 'Save to my plan';
  dialog.showModal();
}
$('pd-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
$('pd-save').addEventListener('click', () => {
  saved.has(current.id) ? saved.delete(current.id) : saved.add(current.id);
  store.set('cognova-selected-packs', [...saved]);
  $('pd-save').textContent = saved.has(current.id) ? 'Saved ✓' : 'Save to my plan';
  renderPacks(); refreshPackOptions();
});
$('pd-book').addEventListener('click', () => { dialog.close(); refreshPackOptions(); $('booking-pack').value = current.id; showView('sessions'); $('booking-form').scrollIntoView({behavior: 'smooth', block: 'center'}); });

/* ---------- Sessions ---------- */
const studios = [
  {id:'singapore', city:'Singapore', lat:1.3521, lon:103.8198, label:'SGT · UTC+08:00'},
  {id:'tokyo', city:'Tokyo', lat:35.6762, lon:139.6503, label:'JST · UTC+09:00'},
  {id:'sydney', city:'Sydney', lat:-33.8688, lon:151.2093, label:'AEST · UTC+10:00'},
  {id:'dubai', city:'Dubai', lat:25.2048, lon:55.2708, label:'GST · UTC+04:00'},
  {id:'london', city:'London', lat:51.5074, lon:-.1278, label:'BST · UTC+01:00'},
  {id:'new-york', city:'New York', lat:40.7128, lon:-74.006, label:'EDT · UTC−04:00'},
  {id:'san-francisco', city:'San Francisco', lat:37.7749, lon:-122.4194, label:'PDT · UTC−07:00'},
  {id:'nairobi', city:'Nairobi', lat:-1.2921, lon:36.8219, label:'EAT · UTC+03:00'}
];
const radians = d => d * Math.PI / 180;
studios.forEach(s => {
  const a = Math.sin(radians(s.lat - 1.3521) / 2) ** 2 + Math.cos(radians(1.3521)) * Math.cos(radians(s.lat)) * Math.sin(radians(s.lon - 103.8198) / 2) ** 2;
  s.distance = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
});
studios.sort((a, b) => a.distance - b.distance);
let studio = studios[0], lon = 103.8198, lat = 12, drag = null, chosenTime = '';
const times = ['09:00', '10:30', '13:00', '14:30', '16:00'];
const dates = []; for (let d = 13; d <= 30; d++) dates.push(`2045-06-${String(d).padStart(2, '0')}`);
const fixed = {id:'CGN-7F3A21C4', studio:'singapore', pack:inProgress, type:'Certified test', date:'2045-06-12', time:'10:30', fixed:true};
let bookings = store.get('cognova-demo-bookings', []).filter(b => b && typeof b.id === 'string' && studios.some(s => s.id === b.studio) && pack(b.pack) && dates.includes(b.date) && times.includes(b.time) && ['Studio session', 'Certified test'].includes(b.type));
const saveBookings = () => store.set('cognova-demo-bookings', bookings);
dates.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = dateFormat(d, {weekday:'short', day:'numeric', month:'long'}); $('booking-date').append(o); });
function refreshPackOptions() {
  const value = $('booking-pack').value;
  $('booking-pack').replaceChildren();
  const ordered = [...catalog].filter(p => !learned[p.id]).sort((a, b) => Number(saved.has(b.id)) - Number(saved.has(a.id)));
  ordered.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.title + (saved.has(p.id) ? ' · Saved' : ''); $('booking-pack').append(o); });
  if (ordered.some(p => p.id === value)) $('booking-pack').value = value;
}
function renderTimes() {
  chosenTime = ''; $('time-slots').replaceChildren();
  times.forEach(t => {
    const busy = [fixed, ...bookings].some(b => b.studio === studio.id && b.date === $('booking-date').value && b.time === t);
    const label = document.createElement('label'); label.className = 'slot';
    const input = document.createElement('input'); input.type = 'radio'; input.name = 'slot'; input.value = t; input.disabled = busy;
    input.addEventListener('change', () => { chosenTime = t; $('booking-message').textContent = ''; });
    const span = document.createElement('span'); span.textContent = t;
    label.append(input, span); $('time-slots').append(label);
  });
}
function chooseStudio(s, rotate = true) {
  studio = s;
  if (rotate) { lon = s.lon; lat = Math.max(-25, Math.min(40, s.lat)); }
  $('booking-studio-title').textContent = `${s.city} Studio`;
  $('booking-distance').textContent = s.distance === 0 ? 'Your nearest Studio' : `${s.distance.toLocaleString()} km from Singapore`;
  $('booking-timezone').textContent = s.label;
  document.querySelectorAll('[data-studio]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.studio === s.id)));
  $('booking-message').textContent = '';
  renderTimes(); drawGlobe();
}
studios.forEach(s => {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.studio = s.id; b.textContent = s.city;
  b.addEventListener('click', () => chooseStudio(s)); $('studio-list').append(b);
});
$('booking-date').addEventListener('change', renderTimes);
function renderUpcoming() {
  const list = $('upcoming'); list.replaceChildren();
  [fixed, ...bookings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).forEach(b => {
    const s = studios.find(x => x.id === b.studio), p = pack(b.pack);
    const row = document.createElement('article'); row.className = 'appt';
    row.innerHTML = `<div class="appt-date"><small>${dateFormat(b.date, {month:'short'})}</small><strong>${Number(b.date.slice(8))}</strong></div>
      <div class="appt-info"><b>${p.title} · ${b.type}</b><span>${dateFormat(b.date, {weekday:'long'})}, ${b.time} · ${s.city} Studio · Ref ${b.id}</span></div>`;
    if (b.fixed) { const tag = document.createElement('span'); tag.className = 'appt-tag'; tag.textContent = 'Completes your Spanish journey'; row.append(tag); }
    else {
      const cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'btn-line'; cancel.textContent = 'Cancel';
      cancel.setAttribute('aria-label', `Cancel ${p.title} on ${dateFormat(b.date)} at ${b.time}`);
      cancel.addEventListener('click', () => { bookings = bookings.filter(x => x.id !== b.id); saveBookings(); renderUpcoming(); renderTimes(); $('booking-message').textContent = 'Booking cancelled.'; });
      row.append(cancel);
    }
    list.append(row);
  });
}
$('booking-form').addEventListener('submit', e => {
  e.preventDefault();
  if (!chosenTime) { $('booking-message').textContent = 'Choose a time.'; return; }
  const b = {id:'CGN-' + (crypto.randomUUID?.() || String(Date.now())).replace(/-/g, '').slice(0, 8).toUpperCase(), studio:studio.id, pack:$('booking-pack').value, type:$('booking-type').value, date:$('booking-date').value, time:chosenTime};
  bookings.push(b); saveBookings(); renderUpcoming(); renderTimes();
  $('booking-message').textContent = `Booked. Confirmation ${b.id} is in Upcoming.`;
});
[
  ['2045-06-06', 'Spanish', 'Studio session · Singapore'],
  ['2045-04-18', 'Python Programming', 'Certified test · 96/100'],
  ['2045-04-11', 'Python Programming', 'Studio session · Singapore'],
  ['2045-02-06', 'Mandarin', 'Certified test · 92/100'],
  ['2045-01-30', 'Mandarin', 'Studio session · Singapore'],
  ['2044-11-22', 'Digital Skills', 'Certified test · 98/100'],
  ['2044-11-15', 'Digital Skills', 'Studio session · Singapore']
].forEach(([d, t, what]) => { const li = document.createElement('li'); li.innerHTML = `<div><b>${t}</b><br><small>${what}</small></div><span>${dateFormat(d, {day:'numeric', month:'short', year:'numeric'})}</span>`; $('history').append(li); });

/* Globe */
const continents=[[[-168,72],[-135,70],[-125,58],[-123,48],[-117,32],[-104,23],[-88,16],[-83,9],[-77,8],[-86,23],[-81,25],[-80,33],[-66,46],[-54,53],[-65,61],[-95,73],[-168,72]],[[-81,12],[-66,10],[-49,-2],[-35,-8],[-42,-22],[-53,-34],[-67,-55],[-75,-43],[-80,-10],[-81,12]],[[-54,60],[-42,60],[-20,75],[-35,83],[-60,80],[-54,60]],[[-10,36],[-10,51],[6,56],[20,70],[35,70],[30,56],[43,45],[30,37],[15,38],[-10,36]],[[-17,35],[10,37],[33,31],[43,12],[51,12],[40,-12],[30,-34],[17,-35],[10,-15],[-1,5],[-17,15],[-17,35]],[[30,38],[40,55],[62,70],[110,75],[160,65],[178,53],[145,46],[135,34],[123,23],[108,20],[108,10],[103,1],[98,9],[90,22],[80,8],[72,22],[58,25],[50,13],[43,13],[35,30],[30,38]],[[113,-22],[122,-14],[136,-12],[146,-18],[153,-28],[146,-39],[130,-34],[115,-35],[113,-22]],[[96,5],[105,-5],[118,-9],[130,-8],[140,-6],[149,-8],[141,-2],[130,0],[120,1],[112,5],[105,1],[96,5]],[[130,32],[139,36],[145,44],[141,45],[135,35],[130,32]],[[47,-13],[50,-16],[47,-25],[44,-24],[47,-13]],[[166,-35],[178,-38],[172,-46],[166,-46],[174,-39],[166,-35]]];
const canvas = $('studio-globe'), ctx = canvas.getContext('2d');
const W = 800, H = 700, R = 285, CX = W / 2, CY = H / 2;
function project(lo, la) { const p = radians(la), l = radians(lo - lon), c = radians(lat); return {x: CX + R * Math.cos(p) * Math.sin(l), y: CY - R * (Math.cos(c) * Math.sin(p) - Math.sin(c) * Math.cos(p) * Math.cos(l)), z: Math.sin(c) * Math.sin(p) + Math.cos(c) * Math.cos(p) * Math.cos(l)}; }
function line(coords, color, width = 1) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath(); let vis = false; coords.forEach(([a, b]) => { const p = project(a, b); if (p.z > 0) { vis ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); vis = true; } else vis = false; }); ctx.stroke(); }
function drawGlobe() {
  if (!ctx || $('studio-globe').offsetParent === null) return;
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(300, 240, 40, CX, CY, R); g.addColorStop(0, '#26262b'); g.addColorStop(1, '#121214');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.fill();
  for (let a = -180; a < 180; a += 30) { const c = []; for (let b = -90; b <= 90; b += 2) c.push([a, b]); line(c, '#ffffff10'); }
  for (let b = -60; b <= 60; b += 30) { const c = []; for (let a = -180; a <= 180; a += 2) c.push([a, b]); line(c, '#ffffff10'); }
  continents.forEach(pts => { const d = []; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i]; const n = Math.ceil(Math.max(Math.abs(c - a), Math.abs(e - b)) / 2); for (let j = 0; j <= n; j++) d.push([a + (c - a) * j / n, b + (e - b) * j / n]); } line(d, '#ff9a6b99', 1.3); });
  ctx.strokeStyle = '#ffffff22'; ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.stroke();
  $('globe-markers').replaceChildren();
  studios.forEach(s => { const p = project(s.lon, s.lat); if (p.z < .04) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'globe-marker' + (s.id === studio.id ? ' active' : ''); b.style.left = `${p.x / W * 100}%`; b.style.top = `${p.y / H * 100}%`; b.textContent = s.city; b.setAttribute('aria-label', `Select ${s.city} Studio`); b.addEventListener('click', () => chooseStudio(s)); $('globe-markers').append(b); });
}
canvas.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = {x: e.clientX, y: e.clientY}; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; lon -= (e.clientX - drag.x) * .35; lat = Math.max(-65, Math.min(65, lat + (e.clientY - drag.y) * .25)); drag = {x: e.clientX, y: e.clientY}; drawGlobe(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => canvas.addEventListener(t, () => drag = null));
canvas.addEventListener('keydown', e => { const k = {ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10]}[e.key]; if (!k) return; e.preventDefault(); lon += k[0]; lat = Math.max(-65, Math.min(65, lat + k[1])); drawGlobe(); });

/* ---------- Brain & Vault ---------- */
[
  ['2045-06-06', 'Singapore', 'Spanish', 'WM-SG-450606-7Q2K'],
  ['2045-04-11', 'Singapore', 'Python Programming', 'WM-SG-450411-3MZD'],
  ['2045-01-30', 'Singapore', 'Mandarin', 'WM-SG-450130-9TRB'],
  ['2044-11-15', 'Singapore', 'Digital Skills', 'WM-SG-441115-4HXE'],
  ['2043-09-02', 'Singapore', 'Baseline scan', 'WM-SG-430902-1AFC']
].reduce((table, [d, s, before, id], i) => {
  if (i === 0) table.insertAdjacentHTML('beforeend', '<div class="tr th" role="row"><span role="columnheader">Scanned</span><span role="columnheader">Taken before</span><span role="columnheader" class="hide-m hide-s">Map ID</span><span role="columnheader" class="hide-m hide-s">Studio</span><span role="columnheader" class="hide-s">Status</span></div>');
  table.insertAdjacentHTML('beforeend', `<div class="tr" role="row"><span role="cell">${dateFormat(d, {day:'numeric', month:'short', year:'numeric'})}</span><span role="cell">${before}</span><span role="cell" class="hide-m hide-s"><code>${id}</code></span><span role="cell" class="hide-m hide-s">${s}</span><span role="cell" class="hide-s"><span class="seal">Sealed</span></span></div>`);
  return table;
}, $('maps'));
$('consult').addEventListener('click', () => { $('consult-msg').textContent = 'Request sent. A Cognova clinician will contact you within two working days.'; $('consult').disabled = true; });

const bc = $('brain'), bx = bc.getContext('2d');
const BW = 900, BH = 560;
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function inBrain(x, y) {
  const e = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const cerebrum = e(450, 250, 330, 200) && y < 395 + (x - 450) * .12;
  return cerebrum || e(640, 405, 125, 72) || (x > 520 && x < 575 && y > 380 && y < 520);
}
const nodes = [];
while (nodes.length < 1100) { const x = 100 + rand() * 700, y = 40 + rand() * 490; if (inBrain(x, y)) nodes.push({x, y, delta: ((x - 300) / 120) ** 2 + ((y - 300) / 80) ** 2 < 1 && rand() < .55}); }
const edges = [];
nodes.forEach((a, i) => {
  const near = nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2]).filter(([j, d]) => j !== i && d < 1900).sort((p, q) => p[1] - q[1]).slice(0, 3);
  near.forEach(([j]) => { if (i < j) edges.push([i, j]); });
});
const pulses = [];
let raf = 0, t = 0;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
function drawBrain() {
  bx.clearRect(0, 0, BW, BH);
  bx.lineWidth = 1;
  edges.forEach(([i, j]) => { const a = nodes[i], b = nodes[j]; bx.strokeStyle = a.delta && b.delta ? '#e8582a66' : '#ffffff17'; bx.beginPath(); bx.moveTo(a.x, a.y); bx.lineTo(b.x, b.y); bx.stroke(); });
  nodes.forEach(n => { bx.fillStyle = n.delta ? `rgba(255,${120 + 40 * Math.sin(t / 20 + n.x)},80,0.95)` : '#9a9aa4'; bx.beginPath(); bx.arc(n.x, n.y, n.delta ? 2.2 : 1.3, 0, Math.PI * 2); bx.fill(); });
  pulses.forEach(p => { const [i, j] = edges[p.e], a = nodes[i], b = nodes[j]; const x = a.x + (b.x - a.x) * p.k, y = a.y + (b.y - a.y) * p.k; bx.fillStyle = a.delta ? '#ffd0b8' : '#ffffffcc'; bx.beginPath(); bx.arc(x, y, 2, 0, Math.PI * 2); bx.fill(); });
}
function frame() {
  t++;
  if (pulses.length < 40 && rand() < .5) pulses.push({e: Math.floor(rand() * edges.length), k: 0});
  pulses.forEach(p => p.k += .04); for (let i = pulses.length - 1; i >= 0; i--) if (pulses[i].k >= 1) pulses.splice(i, 1);
  drawBrain(); raf = requestAnimationFrame(frame);
}
function startBrain() { if (raf) return; if (reduce.matches) { drawBrain(); return; } raf = requestAnimationFrame(frame); }
function stopBrain() { cancelAnimationFrame(raf); raf = 0; }

/* ---------- Certificates ---------- */
const certificates = [
  {title:'Python Programming', date:'2045-04-18', id:'CC-2045-PY-48213', category:'Technology', score:'96 / 100'},
  {title:'Mandarin', date:'2045-02-06', id:'CC-2045-MD-31907', category:'Languages', score:'92 / 100'},
  {title:'Digital Skills', date:'2044-11-22', id:'CC-2044-DS-77450', category:'Foundation Catalog', score:'98 / 100'}
];
function certificateElement(c) {
  const frame = document.createElement('div'); frame.className = 'cert-frame';
  frame.innerHTML = `<div class="cert">
    <div class="cert-top"><span class="cert-brand">${logoSvg}Cognova Certified</span><span class="cert-id">${c.id}</span></div>
    <div class="cert-body"><p class="cert-kicker">Certificate of Proficiency</p><p class="cert-small">This certifies that</p><p class="cert-name">Maya Tan</p>
      <p class="cert-small">has passed the Cognova Certified test in</p><p class="cert-skill">${c.title}</p><p class="cert-meta">${c.category} SkillPack · Benchmark score ${c.score}</p></div>
    <div class="cert-foot">
      <div class="cert-sign"><span class="cert-signature">Arjun Rao</span><span class="cert-line"></span><b>Dr. Arjun Rao</b><span>Co-founder &amp; CEO</span></div>
      <div class="cert-seal" aria-hidden="true"><div>${logoSvg}</div></div>
      <div class="cert-sign"><span class="cert-signature">Wei Chen</span><span class="cert-line"></span><b>Dr. Wei Chen</b><span>Co-founder &amp; Chief Scientist</span></div>
    </div>
    <div class="cert-strip"><span>Issued ${dateFormat(c.date)} · Singapore Studio</span><span>Cognova Technologies · Singapore</span></div></div>`;
  return frame;
}
const certDialog = document.createElement('dialog'); certDialog.className = 'cert-dialog'; certDialog.setAttribute('aria-label', 'Certificate');
certDialog.innerHTML = `<div class="cert-dialog-bar"><div><p class="cert-dialog-label">Cognova Certified</p><h3 class="cert-dialog-title"></h3></div><button class="cert-close" type="button" aria-label="Close certificate">×</button></div><div class="cert-dialog-view"></div><div class="cert-details"><div><span>Status</span><b class="cert-valid">Valid</b></div><div><span>Holder</span><b>Maya Tan</b></div><div><span>Issued</span><b class="cert-d-date"></b></div><div><span>Certificate ID</span><b class="cert-d-id"></b></div><button type="button" class="cert-copy">Copy ID</button></div>`;
document.body.append(certDialog);
certDialog.querySelector('.cert-close').addEventListener('click', () => certDialog.close());
certDialog.addEventListener('click', e => { if (e.target === certDialog) certDialog.close(); });
const copyButton = certDialog.querySelector('.cert-copy');
copyButton.addEventListener('click', async () => { try { await navigator.clipboard.writeText(copyButton.dataset.id); copyButton.textContent = 'Copied'; } catch { copyButton.textContent = copyButton.dataset.id; } setTimeout(() => copyButton.textContent = 'Copy ID', 1600); });
function openCertificate(c) {
  certDialog.querySelector('.cert-dialog-title').textContent = c.title;
  certDialog.querySelector('.cert-dialog-view').replaceChildren(certificateElement(c));
  certDialog.querySelector('.cert-d-date').textContent = dateFormat(c.date);
  certDialog.querySelector('.cert-d-id').textContent = c.id;
  copyButton.dataset.id = c.id; copyButton.textContent = 'Copy ID';
  certDialog.showModal();
}
certificates.forEach(c => {
  const card = document.createElement('button'); card.type = 'button'; card.className = 'certificate-card';
  card.setAttribute('aria-label', `View ${c.title} certificate`);
  const preview = certificateElement(c); preview.setAttribute('aria-hidden', 'true');
  const info = document.createElement('div'); info.className = 'certificate-info';
  info.innerHTML = `<span><b>${c.title}</b><small>Issued ${dateFormat(c.date)}</small></span><span class="certificate-view">View →</span>`;
  card.append(preview, info); card.addEventListener('click', () => openCertificate(c));
  $('certificate-grid').append(card);
});
$('certificate-grid').insertAdjacentHTML('beforeend', '<div class="cert-pending"><b>Spanish</b>Certified test on Monday 12 June, 10:30.<br>Your certificate will appear here once you pass.</div>');

refreshPackOptions(); renderPacks(); chooseStudio(studios[0]); renderUpcoming();
})();
