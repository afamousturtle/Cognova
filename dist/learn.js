(() => {
'use strict';
const $ = id => document.getElementById(id);
const catalog = window.COGNOVA_CATALOG.filter(p => !p.retired);
$('catalog-total').textContent = catalog.length;
const pack = id => window.COGNOVA_CATALOG.find(p => p.id === id);
const dateFormat = (value, opts = {day:'numeric', month:'long', year:'numeric'}) => new Date(value + 'T12:00:00Z').toLocaleDateString('en-GB', {...opts, timeZone:'UTC'});
const logoSvg = '<svg viewBox="0 0 100 100" aria-hidden="true" fill="currentColor"><use href="#cognova-mark"/></svg>';
const store = {
  get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
};

/* ---------- Member record ---------- */
const learned = {'pack-39': '2044-11-22', 'pack-7': '2045-02-06', 'pack-13': '2045-04-18'};
const inProgress = 'pack-8';

/* ---------- SkillPack details by category ---------- */
const categoryInfo = {
  'Food & Beverage':       {hours: 900, nights: 3, tasks: 28},
  'Dance & Performance':  {hours: 800, nights: 3, tasks: 32},
  'Sports':               {hours: 300, nights: 3, tasks: 28},
  'Music & Sound':        {hours: 1500, nights: 4, tasks: 36},
  'Languages':            {hours: 1100, nights: 4, tasks: 48},
  'Technology':           {hours: 700,  nights: 3, tasks: 40},
  'Design & Arts':        {hours: 800,  nights: 3, tasks: 32},
  'Science & Research':   {hours: 1200, nights: 4, tasks: 44},
  'Business & Enterprise':{hours: 500,  nights: 3, tasks: 30},
  'Foundation Catalog':   {hours: 300,  nights: 2, tasks: 24},
  'Craft & Making':       {hours: 900,  nights: 3, tasks: 28}
};
const hourOverrides = {'pack-7': 2200, 'pack-9': 2200, 'pack-11': 2200, 'pack-13': 600, 'pack-16': 1000};
const physical = new Set(['pack-1', 'pack-4', 'pack-6', 'pack-12', 'pack-43', 'pack-44', 'pack-45', 'pack-46', 'pack-47', 'pack-48']);
const partners = ['Lumen Lingua', 'Atelier Nine', 'Fieldwork Labs', 'Northbank Academy', 'Kestrel Learning'];
catalog.forEach((p, i) => {
  const info = categoryInfo[p.category];
  const n = Number(p.id.split('-')[1]);
  Object.assign(p, {
    hours: p.hours === undefined ? (hourOverrides[p.id] || info.hours + (n % 3) * 100) : p.hours,
    nights: info.nights, tasks: info.tasks + (n % 3) * 2,
    physical: p.physical ?? physical.has(p.id),
    publisher: p.publisher ?? (n % 5 === 0 && p.category !== 'Foundation Catalog' ? partners[i % partners.length] : 'Cognova')
  });
});
const money = v => 'S$' + v.toLocaleString('en-SG');
document.querySelectorAll('.field [data-starting-price]').forEach(label => {
  const query = label.closest('a').hash.split('?')[1];
  const field = new URLSearchParams(query).get('category');
  const prices = catalog.filter(p => p.category === field).map(p => p.price);
  if (prices.length) label.textContent = money(Math.min(...prices));
});
const hours = v => v.toLocaleString('en-SG') + ' h';
const cover = (p, version = '') => 'media/packs/' + (p.artwork || p.id + version + '.webp?rev=panorama');

function packCover(p, version = '') {
  const detail = version === '-wide';
  let content = '';
  let variant = 'plain';
  if (p.publisher === 'NYU Shanghai') {
    variant = 'nyu';
    content = `<img src="media/nyu-shanghai-white.png" alt=""><span class="cover-code">${p.courseCode || ''}</span>`;
  } else if (p.artwork !== null) {
    variant = 'photo';
    content = `<img loading="${detail ? 'eager' : 'lazy'}" decoding="async" src="${cover(p, version)}" alt="">`;
  }
  return `<div class="skill-cover cover-${variant}" data-field="${p.category}">${content}</div>`;
}

/* ---------- Account navigation ---------- */
const navButtons = [...document.querySelectorAll('.acct-nav [data-view]')];
function showView(name) {
  navButtons.forEach(b => b.dataset.view === name ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.querySelectorAll('.acct-view').forEach(v => v.hidden = v.dataset.panel !== name);
  if (name === 'vault') startBrain(); else stopBrain();
  window.scrollTo({top: 0, behavior: 'instant'});
}
document.addEventListener('account:view', event => showView(event.detail));
function navigateAccount(view) {
  const hash = view === 'overview' ? '#account' : '#' + view;
  if (location.hash === hash) showView(view);
  else location.hash = hash;
}
navButtons.forEach(b => b.addEventListener('click', () => navigateAccount(b.dataset.view)));
document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => navigateAccount(b.dataset.goto)));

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
  b.innerHTML = `<img class="mini-art" loading="lazy" decoding="async" src="${cover(p, '-mini')}" alt=""><span><b>${p.title}</b><small>${p.category} · ${money(p.price)}</small></span>`;
  b.addEventListener('click', () => openPack(p));
  $('suggest').append(b);
});

/* ---------- SkillPacks ---------- */
const cartKey = 'cognova-selected-packs';
function readCart() {
  const ids = store.get(cartKey, []);
  return new Set(Array.isArray(ids) ? ids.filter(id => catalog.some(p => p.id === id) && !learned[id] && id !== inProgress) : []);
}
let saved = readCart();
function renderCart() {
  const items = $('cart-items');
  items.replaceChildren();
  let total = 0;
  saved.forEach(id => {
    const p = pack(id);
    total += p.price;
    const row = document.createElement('article');
    row.className = 'cart-row';
    row.innerHTML = `${p.artwork === null ? '' : `<img src="${cover(p)}" alt="">`}<div><small>${p.courseCode || p.category}</small><h2>${p.title}</h2></div><strong>${money(p.price)}</strong><button class="btn-line" type="button">Remove</button><button class="btn-dark" type="button">Book a session</button>`;
    row.querySelector('.btn-line').onclick = () => setInCart(id, false);
    row.querySelector('.btn-dark').onclick = () => bookPack(p);
    items.append(row);
  });
  if (!saved.size) items.textContent = 'Your cart is empty. Browse the Marketplace to choose a SkillPack.';
  $('cart-total').textContent = saved.size ? 'Total · ' + money(total) : '';
  document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = saved.size);
}
function setInCart(id, add) {
  saved = readCart();
  if (add) saved.add(id);
  else saved.delete(id);
  store.set(cartKey, [...saved]);
  renderCart(); renderPacks(); refreshPackOptions();
}
window.addEventListener('storage', event => {
  if (event.key === cartKey || event.key === null) {
    saved = readCart();
    renderCart(); renderPacks(); refreshPackOptions();
    if (dialog.open) updateCartButton();
  }
});
let category = 'All';
const categories = ['All', ...new Set(catalog.map(p => p.category))];
function selectCategory(name) {
  category = categories.includes(name) ? name : 'All';
  for (const button of $('pack-categories').children) {
    button.setAttribute('aria-pressed', String(button.textContent === category));
  }
  renderPacks();
}
document.addEventListener('marketplace:open', event => {
  $('pack-search').value = '';
  selectCategory(event.detail);
});
categories.forEach(name => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', String(name === category));
  b.addEventListener('click', () => selectCategory(name));
  $('pack-categories').append(b);
});
function status(p) {
  if (learned[p.id]) return ['Learned', 'learned'];
  if (p.id === inProgress) return ['In progress', 'learned'];
  if (saved.has(p.id)) return ['In cart', ''];
  return null;
}
function renderPacks() {
  const q = $('pack-search').value.trim().toLowerCase();
  const list = catalog.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.description} ${p.category} ${p.publisher} ${p.courseCode ? 'IMA Interactive Media Arts ' + p.courseCode : ''}`.toLowerCase().includes(q));
  $('pack-grid').replaceChildren();
  list.forEach(p => {
    const card = document.createElement('button');
    card.type = 'button'; card.className = 'pack';
    const st = status(p);
    card.innerHTML = `<div class="pack-art">${packCover(p)}${st ? `<span class="pack-badge ${st[1]}">${st[0]}</span>` : ''}</div>
      <div class="pack-body"><small class="pack-meta"><span>${p.category}</span> <span>By ${p.publisher}</span></small><b>${p.title}</b><p>${p.description}</p>
      <div class="pack-foot"><span>${p.hours == null ? 'One studio day' : 'Saves ≈ ' + hours(p.hours)}</span><strong>${money(p.price)}</strong></div></div>`;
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
  $('pd-cover').innerHTML = packCover(p, '-wide');
  $('pd-meta').textContent = `${p.courseCode ? p.courseCode + ' · ' : ''}${p.category} · ${p.publisher === 'Cognova' ? 'Published by Cognova' : p.publisher + ' · Reviewed by Cognova'}`;
  $('pd-title').textContent = p.title;
  $('pd-desc').textContent = p.description;
  $('pd-facts').innerHTML = `<div><dt>Price</dt><dd>${money(p.price)}</dd></div>${p.hours == null ? '' : `<div><dt>Conventional study time</dt><dd>≈ ${hours(p.hours)}</dd></div>`}
    <div><dt>Studio time</dt><dd>One day, scan to write</dd></div><div><dt>Consolidation</dt><dd>${p.nights} nights of normal sleep</dd></div>
    <div><dt>Certified test</dt><dd>${p.tasks} benchmark tasks</dd></div><div><dt>Requires</dt><dd>A new scan</dd></div>`;
  let note = '';
  if (learned[p.id]) note = `You learned ${p.title} and were Certified on ${dateFormat(learned[p.id])}.`;
  else if (p.id === inProgress) note = 'You are consolidating this SkillPack now. Your Certified test is on 12 June.';
  else if (p.physical) note = 'This SkillPack includes physical technique. You will know what to do; your hands and body will still need practice.';
  $('pd-note').textContent = note;
  const owned = learned[p.id] || p.id === inProgress;
  $('pd-book').hidden = owned; $('pd-save').hidden = owned;
  updateCartButton();
  dialog.showModal();
}
function updateCartButton() {
  $('pd-save').textContent = saved.has(current.id) ? 'View cart' : 'Add to cart';
}
$('pd-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
$('pd-save').addEventListener('click', () => {
  if (saved.has(current.id)) {
    dialog.close();
    navigateAccount('cart');
    return;
  }
  setInCart(current.id, true);
  updateCartButton();
});
function bookPack(p) {
  refreshPackOptions();
  $('booking-pack').value = p.id;
  $('booking-type').value = fullVisit;
  editLocation();
  if (location.hash === '#book') showView('sessions');
  else location.hash = '#book';
}
$('pd-book').addEventListener('click', () => { dialog.close(); bookPack(current); });

/* ---------- Studio directory and local booking calendar ---------- */
const studios = window.COGNOVA_STUDIOS;
const home = studios.find(s => s.id === 'singapore');
function distanceFromHome(s) {
  const rad = Math.PI / 180;
  const halfLat = (s.lat-home.lat)*rad/2, halfLon = (s.lon-home.lon)*rad/2;
  const a = Math.sin(halfLat)**2 + Math.cos(home.lat*rad)*Math.cos(s.lat*rad)*Math.sin(halfLon)**2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
}
const distanceKm = new Map(studios.map(s => [s, distanceFromHome(s)]));
const nearestStudios = [...studios].sort((a,b) => distanceKm.get(a)-distanceKm.get(b));
const fixed = {id:'CGN-7F3A21C4', studio:'singapore', pack:inProgress, type:'Certified test', date:'2045-06-12', time:'10:30', fixed:true};
const bookingKey = 'cognova-demo-bookings';
const firstDate = '2045-06-13', lastDate = '2045-11-30';
const fullVisit = 'Studio session', testVisit = 'Certified test';
const startTimes = {[fullVisit]:['08:30','09:00','09:30'], [testVisit]:['09:00','10:30','13:00','14:30','16:00']};
const schedules = {
  [fullVisit]:[['Check-in & screening',30],['Prime · infusion',30],['Read · wiring map',40],['Load Mirror',5],['Synthesize',210],['Verify',30],['Write',45]],
  [testVisit]:[['Check-in',10],['Certified assessment',70],['Results review',10]]
};
const lengthOfVisit = type => schedules[type].reduce((n,stage) => n + stage[1],0);
const duration = minutes => [Math.floor(minutes/60) ? Math.floor(minutes/60)+' hr' : '',minutes%60 ? minutes%60+' min' : ''].filter(Boolean).join(' ');
const isDate = d => typeof d==='string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0,10)===d;
function readBookings(fallback) {
  const records = store.get(bookingKey, fallback);
  return Array.isArray(records) ? records.filter(b => b && typeof b.id==='string' && studios.some(s=>s.id===b.studio) && pack(b.pack) && isDate(b.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(b.time) && Object.hasOwn(schedules,b.type)) : fallback;
}
let bookings = readBookings([]), studio = home, filter = 'all', month = firstDate.slice(0,7), day = '', chosenTime = '';
let selectedStudio = false;
const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const numberOpen = studios.filter(s=>!s.opening).length;
$('studio-count').textContent = numberOpen+' open · '+(studios.length-numberOpen)+' in construction';

function renderDirectory() {
  const term = fold($('studio-search').value);
  const matches = nearestStudios.filter(s => (filter==='all' || (filter==='building')===Boolean(s.opening)) && fold([s.city,s.district,s.country,s.aliases].join(' ')).includes(term));
  $('studio-list').replaceChildren();
  matches.forEach(s => {
    const button = document.createElement('button');
    button.type='button'; button.dataset.studio=s.id; button.className='branch-choice';
    const distance = s===home ? '' : ' · '+(10*Math.round(distanceKm.get(s)/10)).toLocaleString('en-SG')+' km';
    button.innerHTML = '<span><b>'+s.city+'</b><small>'+s.district+' · '+s.country+distance+'</small></span>';
    if (s.opening) {
      const status = document.createElement('small');
      status.className = 'branch-building-label';
      status.textContent = 'In construction';
      button.append(status);
    } else {
      const dot = document.createElement('i');
      dot.setAttribute('aria-label','Open');
      button.append(dot);
    }
    button.addEventListener('click',()=>chooseStudio(s));
    $('studio-list').append(button);
  });
  $('branch-preview').hidden=!matches.length;
  if (!matches.length) {
    const empty=document.createElement('p'); empty.className='branch-empty'; empty.textContent='No Studios match your search.';
    $('studio-list').append(empty);
  } else chooseStudio(matches.includes(studio)?studio:matches[0]);
}
function chooseStudio(s) {
  studio=s;
  const building=Boolean(s.opening);
  $('branch-title').textContent=s.city+' Studio';
  $('branch-area').textContent=s.district+' · '+s.country;
  const photos = studioPhotos(s);
  $('branch-image').src = photos[0].src;
  $('branch-image').alt = photos[0].alt;
  $('branch-enlarge').textContent = photos.length > 1 ? 'View '+photos.length+' photos' : 'View photo';
  $('branch-status').textContent=building?'In construction':'Open for booking';
  $('branch-status').classList.toggle('building',building);
  $('sync-label').textContent=building?'Planned Sync scanners':'Sync scanners';
  $('assessment-label').textContent=building?'Planned assessment stations':'Assessment stations';
  $('branch-sync').textContent=s.scanners;
  $('branch-stations').textContent=s.stations;
  $('branch-note').textContent=building?'Target opening · '+s.opening:(s.id==='singapore'?'Your home Studio':'Appointments in local time');
  $('select-studio').disabled=building;
  $('select-studio').textContent=building?'Bookings not yet open':'Book this Studio →';
  $('booking-message').textContent='';
  document.querySelectorAll('#studio-list button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.studio===s.id)));
  drawMap();
}
function studioPhotos(s) {
  const inside = (s.interiors || []).map(photo => {
    const path = 'media/studios/'+s.id+'-interior/'+photo.id;
    return {...photo, src:path+'.webp', thumb:path+'-thumb.webp'};
  });
  const src = 'media/studios/'+s.id+'.webp?rev=relief';
  return [...inside, {src, thumb:src, label:s.opening?'Construction site':'Studio entrance',
    alt:(s.opening?'Construction site at ':'Entrance to ')+s.district+' Studio in '+s.city+'.'}];
}
const gallery = $('branch-gallery');
let galleryPhotos = [], galleryIndex = 0;
function showGalleryPhoto(index) {
  galleryIndex = index;
  const photo = galleryPhotos[index];
  $('gallery-image').alt = photo.alt;
  $('gallery-image').src = photo.src;
  $('gallery-label').textContent = photo.label;
  $('gallery-position').textContent = galleryPhotos.length > 1 ? (index+1)+' / '+galleryPhotos.length : '';
  [...$('gallery-views').children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
$('branch-enlarge').addEventListener('click',()=>{
  galleryPhotos = studioPhotos(studio);
  $('gallery-title').textContent = studio.city+' Studio';
  const views = $('gallery-views');
  views.replaceChildren();
  views.hidden = galleryPhotos.length === 1;
  if (!views.hidden) galleryPhotos.forEach((photo,i)=>{
    const button = document.createElement('button');
    button.type = 'button';
    const thumb = new Image();
    thumb.src = photo.thumb; thumb.alt = '';
    button.append(thumb,document.createTextNode(photo.label));
    button.addEventListener('click',()=>showGalleryPhoto(i));
    views.append(button);
  });
  showGalleryPhoto(0);
  gallery.showModal();
});
gallery.addEventListener('keydown',event=>{
  if (galleryPhotos.length < 2 || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const step = event.key==='ArrowRight'?1:-1;
  showGalleryPhoto((galleryIndex+step+galleryPhotos.length)%galleryPhotos.length);
  $('gallery-views').children[galleryIndex].focus();
});
$('gallery-close').addEventListener('click',()=>gallery.close());
gallery.addEventListener('click',event=>{if(event.target===gallery) gallery.close();});
$('studio-search').addEventListener('input',renderDirectory);
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  filter=button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  renderDirectory();
}));
function editLocation() {
  selectedStudio=false; chosenTime=''; day='';
  $('booking-form').hidden=true; $('studio-picker').hidden=false; $('booking-message').textContent='';
  $('studio-search').focus({preventScroll:true});
  $('studio-picker').scrollIntoView({block:'start'});
}
$('change-studio').addEventListener('click',editLocation);
$('select-studio').addEventListener('click',()=>{
  if(studio.opening) return;
  selectedStudio=true; month=firstDate.slice(0,7); day=''; chosenTime='';
  $('book-location-name').textContent=studio.city+' Studio';
  $('book-location-area').textContent=studio.district+' · '+studio.country;
  $('studio-picker').hidden=true; $('booking-form').hidden=false;
  renderSchedule();
  $('booking-pack').focus({preventScroll:true}); $('booking-form').scrollIntoView({block:'start'});
});
function refreshPackOptions() {
  const value=$('booking-pack').value;
  $('booking-pack').replaceChildren();
  const ordered=catalog.filter(p=>!learned[p.id]).sort((a,b)=>Number(saved.has(b.id))-Number(saved.has(a.id)));
  ordered.forEach(p=>{const o=new Option((p.courseCode ? p.courseCode+' · ' : '')+p.title+(saved.has(p.id)?' · In cart':''),p.id); $('booking-pack').append(o);});
  if(ordered.some(p=>p.id===value)) $('booking-pack').value=value;
}

// Civil dates belong to the selected Studio. Slot inventories are repeatable across reloads.
const typeOfVisit=()=>$('booking-type').value;
const minutesOf=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const clock=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
const offsets=new Map();
function offsetMinutes(zone,date) {
  const key=zone+date;
  if(!offsets.has(key)) {
    const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset'});
    const raw=fmt.formatToParts(new Date(date+'T12:00:00Z')).find(p=>p.type==='timeZoneName').value;
    const m=raw.match(/([+-])(\d\d):(\d\d)/);
    offsets.set(key,m?(m[1]==='-'?-1:1)*(Number(m[2])*60+Number(m[3])):0);
  }
  return offsets.get(key);
}
function localZone() {
  const n=offsetMinutes(studio.zone,day || month+'-15');
  return 'Studio local time · UTC'+(n<0?'−':'+')+clock(Math.abs(n));
}
function windowFor(s,date,time,type) {
  const minutes=minutesOf(time)-offsetMinutes(s.zone,date)-(type===fullVisit?30:0);
  const start=Date.parse(date+'T00:00:00Z')/60000+minutes;
  return [start,start+lengthOfVisit(type)];
}
function overlaps(date,time,type) {
  const [start,end]=windowFor(studio,date,time,type);
  return [fixed,...bookings].some(b=>{
    const s=studios.find(s=>s.id===b.studio);
    const [from,to]=windowFor(s,b.date,b.time,b.type);
    return from<end && start<to;
  });
}
function remaining(date,time,type) {
  const slots=startTimes[type], i=slots.indexOf(time);
  if(i<0 || studio.opening) return 0;
  const ordinal=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
  const location=studios.indexOf(studio)+1;
  const seed=Math.imul(ordinal+97,2654435761)^Math.imul(location*31+i+1,2246822507);
  // A scanner takes one day visit. Split the scanner pool across morning start times.
  const capacity=type===fullVisit ? Math.floor(studio.scanners/slots.length)+Number(i<studio.scanners%slots.length) : studio.stations;
  const reserved=(ordinal+location*5)%17===0?capacity:((seed^(seed>>>16))>>>0)%(capacity+1);
  const mine=bookings.filter(b=>b.date===date && b.time===time && b.type===type && b.studio===studio.id).length;
  return Math.max(0,capacity-reserved-mine);
}
const dateKey=(y,m,d)=>new Date(Date.UTC(y,m,d)).toISOString().slice(0,10);
function monthOffset(amount) {
  const [year,m]=month.split('-').map(Number);
  return dateKey(year,m-1+amount,1).slice(0,7);
}
function renderCalendar() {
  const type=typeOfVisit(), first=month+'-01', end=monthOffset(1)+'-01';
  $('month-title').textContent=dateFormat(first,{month:'long',year:'numeric'});
  $('prev-month').disabled=month<=firstDate.slice(0,7);
  $('next-month').disabled=month>=lastDate.slice(0,7);
  const cells=$('calendar-days'); cells.replaceChildren();
  const lead=(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;
  for(let i=0;i<lead;i++) cells.append(document.createElement('span'));
  const [year,m]=month.split('-').map(Number);
  const days=[];
  for(let d=1,date=first;date<end;date=dateKey(year,m-1,++d)){
    const released=date>=firstDate && date<=lastDate;
    const total=released?startTimes[type].reduce((n,time)=>n+remaining(date,time,type),0):0;
    days.push({d,date,released,total});
  }
  if(!days.some(c=>c.date===day && c.total)) day=days.find(c=>c.total)?.date||'';
  for(const c of days){
    const b=document.createElement('button'); b.type='button'; b.disabled=!c.total;
    b.setAttribute('aria-pressed',String(c.date===day));
    b.setAttribute('aria-label',dateFormat(c.date)+', '+(c.released?(c.total?c.total+(c.total===1?' place left':' places left'):'Fully booked'):'Unavailable'));
    b.innerHTML='<b>'+c.d+'</b><small>'+(c.released?(c.total?c.total+' left':'Full'):'—')+'</small>';
    b.addEventListener('click',()=>{
      day=c.date;chosenTime='';$('booking-message').textContent='';renderSchedule();
      cells.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    });
    cells.append(b);
  }
}
function renderTimes() {
  const type=typeOfVisit(),list=$('time-slots');list.replaceChildren();
  $('slot-title').textContent=day?dateFormat(day,{weekday:'short',day:'numeric',month:'long'}):'No dates available';
  $('booking-timezone').textContent=localZone();
  if(!day){chosenTime='';return;}
  if(chosenTime && (!remaining(day,chosenTime,type)||overlaps(day,chosenTime,type))) chosenTime='';
  startTimes[type].forEach(time=>{
    const left=remaining(day,time,type), conflict=overlaps(day,time,type);
    const b=document.createElement('button'); b.type='button'; b.disabled=!left||conflict; b.setAttribute('aria-pressed',String(time===chosenTime));
    const availability=left?left+(left===1?' place left':' places left'):'Fully booked';
    b.innerHTML='<b>'+time+'</b><span>'+availability+(conflict?' · Schedule conflict':'')+'</span>';
    b.addEventListener('click',()=>{
      chosenTime=time; $('booking-message').textContent='';
      [...list.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderPlan();
    }); list.append(b);
  });
}
function renderPlan() {
  const type=typeOfVisit(),p=pack($('booking-pack').value);
  const phases=schedules[type]; let offset=chosenTime ? minutesOf(chosenTime)-(type===fullVisit?30:0) : null;
  $('visit-length').textContent='About '+duration(lengthOfVisit(type))+' on site';
  const ol=$('visit-stages'); ol.replaceChildren();
  phases.forEach(([name,mins])=>{
    const li=document.createElement('li');
    li.innerHTML='<b>'+name+'</b><span>'+duration(mins)+'</span>'+(offset===null?'':'<time>'+clock(offset)+'–'+clock(offset+mins)+'</time>');ol.append(li);
    if(offset!==null)offset+=mins;
  });
  $('visit-followup').textContent=type===fullVisit?'After Write: '+p.nights+' nights of consolidation at home. Allow about 90 min for a separate Certified test.':'Your test appointment includes check-in, assessment and a results review.';
  $('booking-review').textContent=chosenTime?p.title+' · '+dateFormat(day,{day:'numeric',month:'short'})+' · '+chosenTime+' · '+studio.city:'Select a start time to confirm your booking.';
  $('booking-confirm').disabled=!selectedStudio||!chosenTime;
}
function renderSchedule() {
  if(!selectedStudio)return;
  renderCalendar(); renderTimes(); renderPlan();
}
for(const [id,step] of [['prev-month',-1],['next-month',1]]){
  $(id).addEventListener('click',()=>{month=monthOffset(step);day='';chosenTime='';$('booking-message').textContent='';renderSchedule();});
}
$('booking-type').addEventListener('change',()=>{chosenTime='';$('booking-message').textContent='';renderSchedule();});
$('booking-pack').addEventListener('change',()=>{$('booking-message').textContent='';renderPlan();});
$('calendar-window').textContent='Booking window · 13 Jun–30 Nov 2045';

function updateBookings(change) {
  // Serialise local edits from multiple account tabs when Web Locks is available.
  const apply=()=>{
    bookings=readBookings(bookings);
    const message=change();
    store.set(bookingKey,bookings);
    renderUpcoming(); renderSchedule(); $('booking-message').textContent=message;
  };
  return navigator.locks ? navigator.locks.request(bookingKey,apply) : apply();
}
window.addEventListener('storage',e=>{if(e.key===bookingKey||e.key===null){bookings=readBookings([]);renderUpcoming();renderSchedule();}});
function renderUpcoming() {
  const list=$('upcoming'); list.replaceChildren();
  [fixed,...bookings].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(b=>{
    const s=studios.find(x=>x.id===b.studio),p=pack(b.pack);
    const row=document.createElement('article');row.className='appt';
    row.innerHTML='<div class="appt-date"><small>'+dateFormat(b.date,{month:'short'})+'</small><strong>'+Number(b.date.slice(8))+'</strong></div><div class="appt-info"><b></b><span></span></div>';
    row.querySelector('.appt-info b').textContent=p.title+' · '+b.type;
    row.querySelector('.appt-info span').textContent=dateFormat(b.date,{weekday:'long',day:'numeric',month:'long'})+', '+b.time+' local · '+s.city+' / '+s.district+' · Ref '+b.id;
    if(b.fixed){const tag=document.createElement('span');tag.className='appt-tag';tag.textContent='Completes your Spanish journey';row.append(tag);}
    else {const cancel=document.createElement('button');cancel.type='button';cancel.className='btn-line';cancel.textContent='Cancel';
      cancel.setAttribute('aria-label','Cancel '+p.title+' on '+dateFormat(b.date)+' at '+b.time);
      cancel.addEventListener('click',()=>updateBookings(()=>{bookings=bookings.filter(x=>x.id!==b.id);return 'Booking cancelled.';}));row.append(cancel);}
    list.append(row);
  });
}
$('booking-form').addEventListener('submit',e=>{
  e.preventDefault();
  const time=chosenTime, date=day, type=typeOfVisit(), id=studio.id, skill=$('booking-pack').value;
  if(!selectedStudio||studio.opening||!date||!time)return;
  updateBookings(()=>{
    if(!selectedStudio||studio.id!==id||date<firstDate||date>lastDate||!remaining(date,time,type)||overlaps(date,time,type)){
      chosenTime=''; return 'That start time is no longer available. Choose another time.';
    }
    const ref='CGN-'+(crypto.randomUUID?.()||String(Date.now())).replace(/-/g,'').slice(0,8).toUpperCase();
    bookings.push({id:ref,studio:id,pack:skill,type,date,time}); chosenTime='';
    if (type === fullVisit && saved.has(skill)) setInCart(skill, false);
    return 'Booked · '+studio.city+' / '+studio.district+' · '+dateFormat(date)+' at '+time+' local. Confirmation '+ref+' is in Upcoming.';
  });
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
  $('atlas-land').setAttribute('d', d);
})();

// Offsets place nearby city labels on separate lines while each pin stays at its coordinates.
const labelOffsets = {
  'san-francisco': [-13, 20], toronto: [-14, -24], 'new-york': [15, 30], boston: [26, -12],
  'sao-paulo': [16, 12], manchester: [-23, -23], london: [-30, 7], paris: [3, 34],
  berlin: [23, -12], dubai: [-16, -13], bengaluru: [-12, 22], singapore: [-15, 23],
  chengdu: [-17, -1], beijing: [-11, -25], shanghai: [15, -34], hangzhou: [34, 34],
  shenzhen: [-4, 36], tokyo: [27, -6], osaka: [33, 19], sydney: [16, -15], melbourne: [-14, 21]
};
function drawOverviewMap() {
  $('atlas-open').textContent = numberOpen + ' open';
  $('atlas-planned').textContent = (studios.length - numberOpen) + ' in construction';
  const svgNS = 'http://www.w3.org/2000/svg';
  function element(name, attrs) {
    const node = document.createElementNS(svgNS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  }
  const cities = $('atlas-cities');
  studios.slice().sort((a, b) => a.city.localeCompare(b.city, 'en')).forEach(s => {
    const x = mapX(s.lon), y = mapY(s.lat);
    const [dx, dy] = labelOffsets[s.id] || [15, 4];
    const direction = Math.sign(dx), tx = x + dx, ty = y + dy;
    const link = element('a', {
      href: '#book/' + s.id, class: s.opening ? 'atlas-city planned' : 'atlas-city',
      'aria-label': s.city + ' Studio, ' + (s.opening ? 'in construction' : 'open')
    });
    const leader = element('path', {d: 'M'+x+' '+y+' L'+(tx-direction*8)+' '+ty+' H'+(tx-direction*3)});
    const dot = element('circle', {cx: x, cy: y, r: s.opening ? 3.4 : 3});
    const name = element('text', {x: tx, y: ty, 'text-anchor': dx < 0 ? 'end' : 'start', dy: '.32em'});
    name.textContent = s.city;
    link.append(leader, dot, name);
    cities.append(link);
  });
}
drawOverviewMap();

function revealStudio(s) {
  filter = 'all';
  $('studio-search').value = '';
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === 'all')));
  studio = s;
  renderDirectory();
}
document.addEventListener('studio:open', event => {
  const target = studios.find(s => s.id === event.detail);
  editLocation();
  revealStudio(target || home);
  $('studio-list').querySelector('[aria-pressed="true"]').scrollIntoView({block:'nearest'});
});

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
    b.className = 'map-pin' + (s.opening ? ' building' : '') + (s === studio ? ' active' : '') + (s === home ? ' home' : '') + (mapX(s.lon) > MW * .78 ? ' flip' : '');
    b.style.left = `${mapX(s.lon) / MW * 100}%`; b.style.top = `${mapY(s.lat) / MH * 100}%`;
    b.innerHTML = `<i aria-hidden="true"></i><span>${s.city}</span>`;
    b.setAttribute('aria-label', `${s.city} Studio, ${s.opening ? 'in construction' : 'open'}`);
    b.setAttribute('aria-pressed', String(s === studio));
    b.addEventListener('click', () => {
      revealStudio(s);
      document.querySelector('.network-details').open=false;
      const link=$('studio-list').querySelector('[aria-pressed="true"]');
      link.focus({preventScroll:true});
      link.scrollIntoView({block:'nearest'});
    });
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
const certificateStack = document.querySelector('.certificate-stack');
certificates.forEach(c => certificateStack.append(certificateElement(c)));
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

refreshPackOptions(); renderPacks(); renderCart(); renderDirectory(); renderUpcoming();
})();
