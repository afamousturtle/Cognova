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

const accountHashes = ['#account', '#learn', '#marketplace', '#store', '#book'];
const accountLink = document.querySelector('.account-link');
const pages = {overview: document.getElementById('overview-page'), technology: document.getElementById('tech-page')};
const tabLinks = [...document.querySelectorAll('.subnav [data-tab]')];
let currentPage = null;
function openPage(name) {
  const account = name === 'account';
  document.getElementById('company-page').hidden = account;
  document.getElementById('learn-page').hidden = !account;
  Object.entries(pages).forEach(([key, el]) => { el.hidden = key !== name; });
  tabLinks.forEach(a => a.dataset.tab === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.body.classList.toggle('on-account', account);
  if (account) accountLink.setAttribute('aria-current', 'page'); else accountLink.removeAttribute('aria-current');
  const changed = currentPage !== name;
  currentPage = name;
  return changed;
}
function syncPage() {
  const hash = location.hash;
  if (accountHashes.includes(hash)) {
    openPage('account');
    const view = {'#account': 'overview', '#learn': 'overview', '#marketplace': 'packs', '#store': 'packs', '#book': 'sessions'}[hash];
    if (view) document.querySelector(`.acct-nav [data-view="${view}"]`)?.click();
    if (hash === '#book') document.querySelector('.book')?.scrollIntoView({behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
    return;
  }
  const target = hash.length > 1 && document.getElementById(hash.slice(1));
  const container = target && target.closest('[data-page]');
  const name = container ? container.dataset.page : 'overview';
  const changed = openPage(name);
  const behavior = changed ? 'instant' : 'smooth';
  const pageTop = !target || hash === '#home' || hash === '#overview' || hash === '#technology';
  if (pageTop) window.scrollTo({top: 0, behavior});
  else target.scrollIntoView({behavior});
}
window.addEventListener('hashchange', syncPage);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.getAttribute('href') === location.hash) { event.preventDefault(); syncPage(); }
});
document.addEventListener('DOMContentLoaded', syncPage);

/* Neural field behind the heroes: drifting points that link when close. */
function neuralField(canvas) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, points = [], frame = 0, visible = true;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() {
    const nw = canvas.clientWidth, nh = canvas.clientHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(110, w * h / 11000));
    points = Array.from({length: count}, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
      r: Math.random() * 1.2 + .5, p: Math.random() * Math.PI * 2
    }));
  }
  function draw(t) {
    size();
    ctx.clearRect(0, 0, w, h);
    const reach = 130;
    for (const a of points) {
      a.x += a.vx; a.y += a.vy;
      if (a.x < -20) a.x = w + 20; if (a.x > w + 20) a.x = -20;
      if (a.y < -20) a.y = h + 20; if (a.y > h + 20) a.y = -20;
    }
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d < reach) {
          ctx.strokeStyle = `rgba(124,220,255,${(1 - d / reach) * .18})`;
          ctx.lineWidth = .6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    for (const a of points) {
      const glow = .45 + .55 * Math.sin(t / 900 + a.p) ** 2;
      ctx.fillStyle = `rgba(${170 - 60 * glow | 0},${200 + 20 * glow | 0},255,${.35 + .5 * glow})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, a.r + glow * .6, 0, Math.PI * 2); ctx.fill();
    }
  }
  function loop(t) { draw(t); frame = visible && !reducedMotion.matches ? requestAnimationFrame(loop) : 0; }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(canvas);
  window.addEventListener('resize', () => { w = 0; if (!frame) draw(performance.now()); });
}
document.querySelectorAll('.field-canvas').forEach(neuralField);

/* Fade sections in as they scroll into view. */
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const selector = ['#company-page .section > *', '.stats > div', '.fields > *', '.beats > li', '.product',
    '.spec-row', '.stage-list > li', '.safety-grid > article', '.limit-grid > li', '.people-grid > article',
    '.years > li', '.words > li', '.values > li', '.access-facts > div', '.flow > *'].join(',');
  const revealer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    revealer.unobserve(entry.target);
  }), {rootMargin: '0px 0px -8% 0px'});
  document.querySelectorAll(selector).forEach(el => {
    if (el.matches('.fields, .beats, .ecosystem-panel, .spec-rows, .stage-list, .safety-grid, .limit-grid, .people-grid, .years, .words, .values, .access-facts, .papers, .flow')) return;
    const siblings = [...el.parentElement.children];
    el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
    el.classList.add('reveal');
    revealer.observe(el);
  });
}
