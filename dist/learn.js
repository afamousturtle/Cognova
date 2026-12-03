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
  'Music & Sound':        {price: 2900, hours: 1500, nights: 4, tasks: 36, art: ['#a99bff', '#5b4bff']},
  'Languages':            {price: 3400, hours: 1100, nights: 4, tasks: 48, art: ['#c8f3ff', '#4aa8ff']},
  'Technology':           {price: 2600, hours: 700,  nights: 3, tasks: 40, art: ['#3a3f5c', '#06070d']},
  'Design & Arts':        {price: 2400, hours: 800,  nights: 3, tasks: 32, art: ['#e2dcff', '#7a3cff']},
  'Science & Research':   {price: 3100, hours: 1200, nights: 4, tasks: 44, art: ['#e3e7f2', '#5f6a8a']},
  'Business & Enterprise':{price: 2200, hours: 500,  nights: 3, tasks: 30, art: ['#e6e8ef', '#8a90a6']},
  'Foundation Catalog':   {price: 890,  hours: 300,  nights: 2, tasks: 24, art: ['#eef2ff', '#9fb2ff']},
  'Craft & Making':       {price: 2100, hours: 900,  nights: 3, tasks: 28, art: ['#d4f3ee', '#2f8f88']}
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
let studio = studios[0], chosenTime = '';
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
function chooseStudio(s) {
  studio = s;
  $('booking-studio-title').textContent = `${s.city} Studio`;
  $('booking-distance').textContent = s.distance === 0 ? 'Your nearest Studio' : `${s.distance.toLocaleString()} km from Singapore`;
  $('booking-timezone').textContent = s.label;
  document.querySelectorAll('[data-studio]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.studio === s.id)));
  $('booking-message').textContent = '';
  renderTimes(); drawMap();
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

/* World map */
const land = [
[[-166,68],[-156,71],[-140,70],[-128,70],[-115,68],[-95,72],[-85,70],[-80,63],[-94,59],[-90,57],[-82,52],[-78,55],[-77,60],[-70,59],[-64,60],[-62,55],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,37],[-76,35],[-81,31],[-80,26],[-82,26],[-84,30],[-90,30],[-94,29],[-97,26],[-97,21],[-95,18],[-91,19],[-87,21],[-88,16],[-84,15],[-83,10],[-79,9],[-80,7],[-83,8],[-86,12],[-92,14],[-96,16],[-105,20],[-106,23],[-110,24],[-112,29],[-114,31],[-110,23],[-115,30],[-117,33],[-121,35],[-124,40],[-124,46],[-123,49],[-128,51],[-133,55],[-138,59],[-147,61],[-153,58],[-158,56],[-164,55],[-158,59],[-162,60],[-165,63],[-163,66]],
[[-73,78],[-60,82],[-30,83],[-20,80],[-20,72],[-24,69],[-35,65],[-43,60],[-50,62],[-54,67],[-58,73],[-66,76]],
[[-80,9],[-75,11],[-72,12],[-64,10],[-60,8],[-52,5],[-50,0],[-44,-2],[-38,-4],[-35,-7],[-37,-12],[-39,-16],[-41,-22],[-48,-26],[-49,-29],[-53,-34],[-58,-35],[-57,-38],[-62,-39],[-65,-42],[-66,-47],[-69,-51],[-68,-55],[-72,-53],[-75,-47],[-73,-40],[-72,-30],[-71,-18],[-76,-14],[-81,-6],[-80,-1],[-79,2],[-77,7]],
[[-10,36],[-9,39],[-9,43],[-2,43],[-1,46],[-5,48],[-1,49],[2,51],[5,53],[8,54],[9,57],[11,58],[12,56],[14,55],[19,55],[21,57],[24,59],[22,61],[22,65],[17,62],[19,60],[17,57],[14,56],[11,59],[6,58],[5,62],[11,64],[15,68],[20,70],[28,71],[34,69],[41,67],[44,68],[54,69],[60,69],[60,55],[50,46],[48,42],[41,41],[36,41],[29,41],[26,40],[24,37],[22,37],[21,40],[19,42],[16,43],[14,45],[12,44],[16,40],[16,38],[12,38],[13,41],[10,44],[7,43],[3,43],[3,42],[0,39],[-1,37],[-5,36]],
[[-5,50],[1,51],[2,53],[0,54],[-2,56],[-2,58],[-5,58],[-6,56],[-5,54],[-3,54],[-4,52]],
[[-10,52],[-6,52],[-6,55],[-8,55],[-10,54]],
[[-24,64],[-22,66],[-15,66],[-14,64],[-19,63]],
[[-17,21],[-16,24],[-13,28],[-10,30],[-9,33],[-6,35],[0,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[37,22],[39,16],[43,12],[51,12],[48,5],[42,-1],[40,-5],[39,-10],[41,-15],[35,-23],[33,-27],[28,-33],[20,-35],[18,-32],[15,-27],[12,-18],[13,-12],[12,-5],[9,-1],[9,4],[5,6],[-2,5],[-8,4],[-13,8],[-16,12],[-17,15]],
[[44,-25],[47,-25],[50,-16],[49,-12],[44,-17]],
[[26,40],[29,41],[36,41],[41,41],[48,42],[50,46],[60,55],[60,69],[69,73],[80,73],[87,75],[100,78],[113,74],[130,72],[142,72],[160,70],[170,70],[180,68],[180,65],[172,61],[163,60],[160,55],[156,51],[160,61],[154,59],[143,59],[137,55],[141,52],[140,48],[135,43],[130,42],[129,36],[126,35],[126,38],[122,40],[121,37],[119,35],[122,31],[120,27],[117,23],[110,21],[108,21],[106,18],[109,13],[107,10],[104,9],[103,10],[100,13],[99,8],[101,3],[104,1],[102,6],[100,8],[98,10],[98,16],[94,17],[92,22],[89,22],[86,20],[80,15],[80,9],[77,8],[73,16],[72,21],[68,23],[62,25],[57,26],[56,24],[59,22],[55,17],[52,16],[45,13],[43,13],[39,21],[35,28],[34,31],[36,36],[30,36],[27,37]],
[[130,31],[132,34],[136,34],[140,35],[141,38],[142,41],[140,41],[139,38],[136,37],[133,35],[130,33]],
[[140,42],[145,43],[143,45],[141,45]],
[[95,5],[98,4],[104,-2],[106,-6],[102,-4],[96,2]],
[[109,1],[111,2],[116,7],[119,5],[118,1],[116,-4],[111,-3]],
[[105,-6],[114,-7],[114,-8.5],[106,-7.5]],
[[119,-5],[120,1],[125,1],[121,-1],[123,-5]],
[[131,-1],[138,-2],[146,-6],[150,-10],[143,-9],[138,-8],[132,-4]],
[[120,18],[122,18],[124,13],[126,7],[122,7],[120,14]],
[[114,-22],[114,-26],[115,-34],[118,-35],[124,-34],[129,-32],[134,-32],[138,-35],[141,-38],[146,-39],[150,-37],[153,-31],[153,-25],[149,-21],[146,-19],[145,-15],[142,-11],[141,-17],[136,-15],[136,-12],[131,-11],[127,-14],[122,-17]],
[[145,-41],[148,-41],[147,-43.5]],
[[172,-34],[175,-37],[178,-38],[175,-41],[172,-41],[174,-39]],
[[172,-41],[174,-42],[171,-45],[167,-46],[169,-44]]
];
const MW = 1000, MH = 386, TOP = 83, SPAN = 139;
const mapX = lo => (lo + 180) / 360 * MW, mapY = la => (TOP - la) / SPAN * MH;
function inside(lo, la, poly) { let c = false; for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const [xi, yi] = poly[i], [xk, yk] = poly[k]; if ((yi > la) !== (yk > la) && lo < (xk - xi) * (la - yi) / (yk - yi) + xi) c = !c; } return c; }
(() => {
  let d = ''; const r = 1.55;
  for (let la = TOP - 1; la > TOP - SPAN; la -= 2) for (let lo = -179; lo < 180; lo += 2) {
    if (land.some(p => inside(lo, la, p))) { const x = mapX(lo).toFixed(1), y = mapY(la).toFixed(1); d += `M${x} ${y}m-${r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`; }
  }
  $('map-land').setAttribute('d', d);
})();
const home = studios.find(s => s.id === 'singapore');
function drawMap() {
  const route = $('map-route');
  if (studio === home) route.setAttribute('d', '');
  else {
    const x1 = mapX(home.lon), y1 = mapY(home.lat), x2 = mapX(studio.lon), y2 = mapY(studio.lat);
    const lift = Math.min(150, Math.hypot(x2 - x1, y2 - y1) * .32);
    route.setAttribute('d', `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`);
  }
  $('map-markers').replaceChildren();
  studios.forEach(s => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'map-pin' + (s === studio ? ' active' : '') + (s === home ? ' home' : '') + (mapX(s.lon) > MW * .78 ? ' flip' : '');
    b.style.left = `${mapX(s.lon) / MW * 100}%`; b.style.top = `${mapY(s.lat) / MH * 100}%`;
    b.innerHTML = `<i aria-hidden="true"></i><span>${s.city}</span>`;
    b.setAttribute('aria-label', `${s.city} Studio${s === home ? ', nearest to you' : ''}`);
    b.setAttribute('aria-pressed', String(s === studio));
    b.addEventListener('click', () => chooseStudio(s));
    $('map-markers').append(b);
  });
}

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
  edges.forEach(([i, j]) => { const a = nodes[i], b = nodes[j]; bx.strokeStyle = a.delta && b.delta ? '#7cdcff66' : '#ffffff17'; bx.beginPath(); bx.moveTo(a.x, a.y); bx.lineTo(b.x, b.y); bx.stroke(); });
  nodes.forEach(n => { bx.fillStyle = n.delta ? `rgba(${110 + 40 * Math.sin(t / 20 + n.x)},220,255,0.95)` : '#9a9aa4'; bx.beginPath(); bx.arc(n.x, n.y, n.delta ? 2.2 : 1.3, 0, Math.PI * 2); bx.fill(); });
  pulses.forEach(p => { const [i, j] = edges[p.e], a = nodes[i], b = nodes[j]; const x = a.x + (b.x - a.x) * p.k, y = a.y + (b.y - a.y) * p.k; bx.fillStyle = a.delta ? '#d8f6ff' : '#ffffffcc'; bx.beginPath(); bx.arc(x, y, 2, 0, Math.PI * 2); bx.fill(); });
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
