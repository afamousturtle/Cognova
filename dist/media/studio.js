(() => {
  const movie = document.getElementById('sync-orbit');
  function selectButton(group, chosen) {
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === chosen)));
  }
  let rotationReady;
  async function loadRotation() {
    // Some ordinary static servers deliver MP4 without byte ranges. A local Blob
    // gives the same deterministic seek behaviour to every HTTP preview.
    if (/^https?:$/.test(location.protocol)) {
      try {
        const url = movie.querySelector('source').src;
        const headers = await fetch(url, {method: 'HEAD'});
        if (!/bytes/i.test(headers.headers.get('Accept-Ranges') || '')) {
          const response = await fetch(url);
          if (response.ok) movie.src = URL.createObjectURL(await response.blob());
        }
      } catch { /* Native source also works for local files and standard media hosts. */ }
    }
    movie.preload = 'auto';
    movie.load();
  }
  const turntable = document.getElementById('scanner-turntable');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let onScreen = false;
  let wantsPlay = !reducedMotion.matches;
  let drag = null;
  function syncPlayback() {
    if (turntable.hidden || !onScreen || document.hidden) { movie.pause(); return; }
    rotationReady ??= loadRotation();
    rotationReady.then(() => {
      if (wantsPlay && !drag && onScreen && !turntable.hidden && !document.hidden) movie.play().catch(() => {});
    });
  }
  let requestedAngle = null;
  let seekFrame = 0;
  function showRequestedAngle() {
    seekFrame = 0;
    if (requestedAngle === null || movie.seeking || !Number.isFinite(movie.duration)) return;
    const time = Math.min(movie.duration - 1 / 24, movie.duration * requestedAngle / 360);
    requestedAngle = null;
    if (Math.abs(movie.currentTime - time) > .001) movie.currentTime = time;
  }
  function queueSeek() {
    if (requestedAngle !== null && !seekFrame) seekFrame = requestAnimationFrame(showRequestedAngle);
  }
  function seekAngle(degrees) {
    requestedAngle = (degrees % 360 + 360) % 360;
    queueSeek();
  }
  movie.addEventListener('loadedmetadata', queueSeek);
  movie.addEventListener('seeked', queueSeek);
  movie.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !Number.isFinite(movie.duration)) return;
    movie.pause();
    drag = {id:event.pointerId, x:event.clientX, angle:movie.currentTime / movie.duration * 360};
    movie.setPointerCapture(event.pointerId);
  });
  movie.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const degrees = drag.angle + (event.clientX - drag.x) * 360 / movie.clientWidth;
    seekAngle(degrees);
  });
  movie.addEventListener('lostpointercapture', () => {
    drag = null;
    syncPlayback();
  });
  movie.addEventListener('keydown', event => {
    if (!Number.isFinite(movie.duration)) return;
    if (event.key === ' ') {
      event.preventDefault();
      wantsPlay = movie.paused;
      if (wantsPlay) syncPlayback(); else movie.pause();
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      wantsPlay = false;
      movie.pause();
      seekAngle(movie.currentTime / movie.duration * 360 + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  const detailStudy = document.querySelector('.scanner-study');
  function selectDetail(button) {
    for (const choice of button.parentElement.querySelectorAll('[aria-controls]')) {
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
    }
    selectButton(button.parentElement, button);
    syncPlayback();
  }
  detailStudy.querySelector('.study-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-detail]');
    if (button) selectDetail(button);
  });
  function openScannerLink() {
    if (location.hash === '#crown-layers') selectDetail(document.getElementById('crown-layers'));
    if (['#scanner-design','#sync-studio'].includes(location.hash))
      selectDetail(document.getElementById('scanner-orbit-button'));
  }
  openScannerLink();
  window.addEventListener('hashchange', openScannerLink);
  document.addEventListener('visibilitychange', syncPlayback);
  const mirror = document.querySelector('.mirror-study');
  mirror.querySelector('.study-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-mirror-state]');
    if (!button) return;
    const state = button.dataset.mirrorState;
    selectButton(button.parentElement, button);
    mirror.dataset.state = state;
    mirror.querySelector('.mirror-photo svg').toggleAttribute('hidden', state !== 'available');
    mirror.querySelectorAll('[data-mirror-only]').forEach(element => {
      element.toggleAttribute('hidden', element.dataset.mirrorOnly !== state);
    });
  });
  const delta = document.getElementById('delta-compare');
  const learnerWiring = delta.querySelectorAll('.delta-graphs img');
  learnerWiring.forEach(image => { image.dataset.deltaAlt = image.alt; });
  delta.querySelector('.study-choices').addEventListener('click', event => {
    const button = event.target.closest('[data-delta-view]');
    if (!button) return;
    const view = button.dataset.deltaView;
    selectButton(button.parentElement, button);
    learnerWiring.forEach(image => {
      image.alt = view === 'baseline' ? image.dataset.baselineAlt : image.dataset.deltaAlt;
      const source = image.getAttribute('src').split('#')[0];
      image.src = view === 'baseline' ? source + '#baseline' : source;
    });
    delta.querySelectorAll('[data-delta-caption]').forEach(caption => {
      caption.hidden = caption.dataset.deltaCaption !== view;
    });
  });
  // A restored scroll position or a late typeface can move a direct feature link under the sticky nav.
  const entry = location.hash;
  if (['#synaptic-tracers', '#sync-studio', '#scanner-design', '#crown-layers', '#wiring-map', '#mirror-bay', '#mirror-state', '#synthesis-model', '#delta-compare', '#studio-locations'].includes(entry)) {
    let userMoved = false;
    const interrupt = () => { userMoved = true; };
    ['pointerdown','touchstart','wheel','keydown'].forEach(type =>
      window.addEventListener(type, interrupt, {once:true, passive:true}));
    window.addEventListener('load', async () => {
      if (document.fonts) await document.fonts.ready;
      requestAnimationFrame(() => {
        if (!userMoved && location.hash === entry)
          document.getElementById(entry.slice(1)).scrollIntoView({behavior:'instant', block:'start'});
      });
    }, {once:true});
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      syncPlayback();
    }, {threshold:0.05}).observe(movie);
  } else {
    onScreen = true;
    syncPlayback();
  }
})();

(() => {
  const page = document.getElementById('tech-page');
  const links = [...page.querySelectorAll('.tech-nav a')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let frame = 0;
  function update() {
    frame = 0;
    if (page.hidden) return;
    const threshold = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 12;
    let current = 0;
    targets.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) current = i;
    });
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!frame && !page.hidden) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('load', schedule);
  schedule();
})();
