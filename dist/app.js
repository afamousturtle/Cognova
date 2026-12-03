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

const accountHashes = ['#account', '#learn', '#marketplace'];
const accountLink = document.querySelector('.account-link');
function openPage(name) {
  const account = name === 'account';
  document.getElementById('company-page').hidden = account;
  document.getElementById('learn-page').hidden = !account;
  document.body.classList.toggle('on-account', account);
  if (account) accountLink.setAttribute('aria-current', 'page'); else accountLink.removeAttribute('aria-current');
}
function syncPage() {
  const hash = location.hash;
  if (accountHashes.includes(hash)) { openPage('account'); window.scrollTo({top: 0, behavior: 'instant'}); return; }
  const wasAccount = !document.getElementById('learn-page').hidden;
  openPage('company');
  const target = hash.length > 1 && hash !== '#home' && document.getElementById(hash.slice(1));
  if (hash === '#home') { window.scrollTo({top: 0, behavior: wasAccount ? 'instant' : 'smooth'}); return; }
  if (target) target.scrollIntoView({behavior: wasAccount ? 'instant' : 'smooth'});
  else if (wasAccount) window.scrollTo({top: 0, behavior: 'instant'});
}
window.addEventListener('hashchange', syncPage);
syncPage();
