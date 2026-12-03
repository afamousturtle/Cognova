const tabs = [...document.querySelectorAll('.ecosystem-tabs [role="tab"]')];
function selectTab(tab) {
  tabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault(); selectTab(tabs[next]); tabs[next].focus();
  });
});
const instrument = document.querySelector('.instrument');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
instrument.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType === 'touch') return;
  const bounds = instrument.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  instrument.style.setProperty('--rx', `${57 + y * 14}deg`);
  instrument.style.setProperty('--rz', `${-33 + x * 20}deg`);
});
instrument.addEventListener('pointerleave', () => {
  instrument.style.removeProperty('--rx'); instrument.style.removeProperty('--rz');
});

const siteTabs = [...document.querySelectorAll('.site-tabs [role="tab"]')];
function openPage(name, updateHash = true) {
  const active = siteTabs.find(t => t.dataset.page === name) || siteTabs[0];
  siteTabs.forEach(tab => {
    const selected = tab === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  if (updateHash) history.replaceState(null, '', active.dataset.page === 'company' ? '#home' : `#${active.dataset.page}`);
}
siteTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => { openPage(tab.dataset.page); window.scrollTo({top: 0, behavior: 'instant'}); });
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % siteTabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + siteTabs.length) % siteTabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = siteTabs.length - 1;
    if (next === undefined) return;
    event.preventDefault(); openPage(siteTabs[next].dataset.page); siteTabs[next].focus();
  });
});
function syncPage() {
  openPage(['#learn', '#marketplace'].includes(location.hash) ? 'learn' : 'company', false);
}
window.addEventListener('hashchange', syncPage);
document.querySelectorAll('[data-company-link]').forEach(link => link.addEventListener('click', () => openPage('company', false)));
syncPage();

const catalog = window.COGNOVA_CATALOG;
let selected = new Set();
try { const saved = JSON.parse(localStorage.getItem('cognova-selected-packs') || '[]'); if (Array.isArray(saved)) selected = new Set(saved.filter(id => catalog.some(pack => pack.id === id))); } catch {}
let category = 'All SkillPacks', selectedOnly = false;
const search = document.getElementById('pack-search');
const sort = document.getElementById('pack-sort');
const grid = document.getElementById('pack-grid');
const categories = ['All SkillPacks', ...new Set(catalog.map(pack => pack.category))];
const categoryGroup = document.querySelector('.market-categories');
categories.forEach(name => {
  const button = document.createElement('button');
  button.textContent = name; button.setAttribute('aria-pressed', String(name === category));
  button.addEventListener('click', () => {
    category = name;
    [...categoryGroup.children].forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    renderCatalog();
  });
  categoryGroup.append(button);
});
function renderCatalog() {
  const query = search.value.toLowerCase().trim();
  let results = catalog.filter(pack => (category === 'All SkillPacks' || pack.category === category) && (!selectedOnly || selected.has(pack.id)) && `${pack.title} ${pack.description} ${pack.category}`.toLowerCase().includes(query));
  if (sort.value !== 'curated') results.sort((a,b) => sort.value === 'az' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
  grid.replaceChildren();
  results.forEach(pack => {
    const card = document.createElement('article'); card.className = 'market-card';
    card.dataset.category = String(categories.indexOf(pack.category) % 4);
    const art = document.createElement('div'); art.className = 'pack-art'; art.setAttribute('aria-hidden','true');
    for (let i = 0; i < 3; i++) art.append(document.createElement('i'));
    const body = document.createElement('div'); body.className = 'market-card-body';
    const label = document.createElement('p'); label.className = 'pack-category'; label.textContent = pack.category;
    const title = document.createElement('h2'); title.textContent = pack.title;
    const desc = document.createElement('p'); desc.className = 'pack-description'; desc.textContent = pack.description;
    const button = document.createElement('button'); const isSelected = selected.has(pack.id);
    button.textContent = isSelected ? 'Selected ✓' : 'Select SkillPack +';
    button.setAttribute('aria-pressed', String(isSelected));
    button.setAttribute('aria-label', `${isSelected ? 'Deselect' : 'Select'} ${pack.title}`);
    button.addEventListener('click', () => {
      selected.has(pack.id) ? selected.delete(pack.id) : selected.add(pack.id);
      try { localStorage.setItem('cognova-selected-packs', JSON.stringify([...selected])); } catch {}
      renderCatalog();
      const replacement = [...grid.querySelectorAll('button')].find(b => b.getAttribute('aria-label').endsWith(` ${pack.title}`));
      if (replacement) replacement.focus(); else document.getElementById('selection-filter').focus();
    });
    body.append(label,title,desc,button); card.append(art,body); grid.append(card);
  });
  document.getElementById('result-count').textContent = `${results.length} illustrative SkillPacks`;
  document.getElementById('selected-count').textContent = selected.size;
  document.getElementById('overview-packs').textContent = selected.size;
  window.dispatchEvent(new Event('cognova-selection-change'));
  document.querySelector('.empty-state').hidden = results.length > 0;
}
search.addEventListener('input', renderCatalog); sort.addEventListener('change', renderCatalog);
document.getElementById('selection-filter').addEventListener('click', event => {
  selectedOnly = !selectedOnly; event.currentTarget.setAttribute('aria-pressed', String(selectedOnly)); renderCatalog();
});
document.getElementById('clear-filters').addEventListener('click', () => {
  search.value = ''; category = 'All SkillPacks'; selectedOnly = false; sort.value = 'curated';
  document.getElementById('selection-filter').setAttribute('aria-pressed','false');
  [...categoryGroup.children].forEach((button,index) => button.setAttribute('aria-pressed',String(index === 0)));
  renderCatalog(); search.focus();
});
renderCatalog();
