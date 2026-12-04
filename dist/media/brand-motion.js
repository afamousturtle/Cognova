(() => {
  const scene = document.querySelector('.hero-inner');
  if (!scene) return;

  const mark = scene.querySelector('.brand-motion');
  const video = mark.querySelector('video');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;

  function updatePlayback() {
    const active = visible && !document.hidden && !reducedMotion.matches;
    scene.classList.toggle('motion-visible', active);
    if (active) {
      if (!video.hasAttribute('src')) video.src = video.dataset.src;
      video.play().catch(() => {});
    } else {
      video.pause();
      if (reducedMotion.matches) mark.classList.remove('is-playing');
    }
  }

  video.addEventListener('playing', () => mark.classList.add('is-playing'));
  video.addEventListener('error', () => mark.classList.remove('is-playing'));
  reducedMotion.addEventListener('change', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(scene);
})();
