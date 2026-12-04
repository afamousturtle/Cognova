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
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const accountViews = {'#account':'overview', '#learn':'overview', '#cart':'cart', '#sessions':'sessions', '#book':'sessions', '#vault':'vault', '#certificates':'certificates'};
const accountLink = document.querySelector('.account-link');
const pages = {marketplace:document.getElementById('marketplace'), overview: document.getElementById('overview-page'), technology: document.getElementById('tech-page')};
const tabLinks = [...document.querySelectorAll('header [data-tab]')];
const skillFields = [...document.querySelectorAll('#skillpacks a.field')];
const fieldTrack = document.getElementById('field-track');
const fieldPrev = document.getElementById('field-prev');
const fieldNext = document.getElementById('field-next');
function updateFieldControls() {
  fieldPrev.disabled = fieldTrack.scrollLeft <= 2;
  fieldNext.disabled = fieldTrack.scrollLeft + fieldTrack.clientWidth >= fieldTrack.scrollWidth - 2;
}
function scrollFields(direction) {
  const stride = skillFields[1].offsetLeft - skillFields[0].offsetLeft;
  const visible = Math.max(1, Math.floor(fieldTrack.clientWidth / stride));
  fieldTrack.scrollBy({left: direction * visible * stride, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
}
fieldPrev.addEventListener('click', () => scrollFields(-1));
fieldNext.addEventListener('click', () => scrollFields(1));
fieldTrack.addEventListener('scroll', updateFieldControls, {passive:true});
new ResizeObserver(updateFieldControls).observe(fieldTrack);
updateFieldControls();
// Use the layout edge so hover and reveal animations do not shift the return position.
function fieldViewportTop(field) {
  return field.offsetParent.getBoundingClientRect().top + field.offsetTop;
}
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
  const studioRoute = hash.match(/^#book\/([a-z0-9-]+)$/);
  if (studioRoute || Object.hasOwn(accountViews, hash)) {
    openPage('account');
    const sidebarBack = document.querySelector('.acct-side-foot a');
    sidebarBack.href = studioRoute ? '#studio-locations' : '#home';
    sidebarBack.textContent = studioRoute ? '← Back to Studio map' : '← Back to Cognova';
    document.getElementById('studio-map-back').hidden = !studioRoute;
    const view = studioRoute ? 'sessions' : accountViews[hash];
    if (view) document.dispatchEvent(new CustomEvent('account:view', {detail:view}));
    if (studioRoute) document.dispatchEvent(new CustomEvent('studio:open', {detail: studioRoute[1]}));
    if (studioRoute || hash === '#book') document.querySelector('.book')?.scrollIntoView({behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
    return;
  }
  if (hash.split('?')[0] === '#marketplace' || hash === '#store') {
    openPage('marketplace');
    const category = new URLSearchParams(hash.split('?')[1]).get('category');
    document.dispatchEvent(new CustomEvent('marketplace:open', {detail:category}));
    document.getElementById('market-return').hidden = !history.state?.fromSkillPacks;
    window.scrollTo({top:0, behavior:'instant'});
    return;
  }
  const target = hash.length > 1 && document.getElementById(hash.slice(1));
  const container = target && target.closest('[data-page]');
  const name = container ? container.dataset.page : 'overview';
  const changed = openPage(name);
  const savedField = history.state?.skillField;
  if (changed && hash === '#skillpacks' && savedField) {
    const field = skillFields[savedField.index];
    if (field) {
      field.focus({preventScroll:true});
      window.scrollBy({top:fieldViewportTop(field) - savedField.top, behavior:'instant'});
      return;
    }
  }
  if (hash === '#ecosystem' && history.state?.productCard) {
    const card = document.getElementById(history.state.productCard)?.closest('a.product');
    if (card) {
      selectTab(document.getElementById(card.parentElement.getAttribute('aria-labelledby')));
      card.focus({preventScroll:true});
    }
  }
  const behavior = changed ? 'instant' : 'smooth';
  const pageTop = !target || hash === '#home' || hash === '#overview' || hash === '#technology';
  if (pageTop) window.scrollTo({top: 0, behavior});
  else target.scrollIntoView({behavior});
  if (hash === '#studio-locations' && history.state?.atlasCity) {
    const city = document.querySelector('#atlas-cities a[href="#book/' + CSS.escape(history.state.atlasCity) + '"]');
    city?.focus({preventScroll: true});
  }
}
window.addEventListener('hashchange', syncPage);
document.getElementById('ecosystem').addEventListener('click', event => {
  const card = event.target.closest('a.product');
  if (!card || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  history.replaceState({...history.state, productCard:card.querySelector('h3').id}, '', '#ecosystem');
});
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const dest = link.getAttribute('href');
  if (skillFields.includes(link)) {
    event.preventDefault();
    const skillField = {index:skillFields.indexOf(link), top:fieldViewportTop(link)};
    history.replaceState({...history.state, skillField}, '', '#skillpacks');
    history.pushState({fromSkillPacks:true}, '', dest);
    syncPage();
  } else if (dest === '#skillpacks' && history.state?.fromSkillPacks) {
    event.preventDefault();
    history.back();
  } else if (link.closest('#atlas-cities')) {
    event.preventDefault();
    const city = dest.slice('#book/'.length);
    // The visitor may have scrolled here from any section of Overview.
    history.replaceState({...history.state, atlasCity: city}, '', '#studio-locations');
    history.pushState({fromStudioMap: city}, '', dest);
    syncPage();
  } else if (dest === '#studio-locations' && location.hash.startsWith('#book/')) {
    event.preventDefault();
    const city = location.hash.slice('#book/'.length);
    if (history.state?.fromStudioMap === city) history.back();
    else {
      history.replaceState({atlasCity: city}, '', dest);
      syncPage();
    }
  } else if (dest === location.hash) { event.preventDefault(); syncPage(); }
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
  const selector = ['#company-page .section > *', '.stats > div', '.beats > li', '.product',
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

const serviceMenu = document.querySelector('.service-menu');
document.addEventListener('click', event => {
  if (!serviceMenu.contains(event.target) || event.target.closest('.service-panel a')) serviceMenu.open = false;
});
serviceMenu.addEventListener('focusout', event => {
  if (!serviceMenu.contains(event.relatedTarget)) serviceMenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && serviceMenu.open) {
    serviceMenu.open = false;
    serviceMenu.querySelector('summary').focus();
  }
});
window.addEventListener('hashchange', () => { serviceMenu.open = false; });
