(() => {
  const figure = document.querySelector('.brand-motion');
  const svg = figure.querySelector('svg');
  const ns = 'http://www.w3.org/2000/svg';

  // Each station holds its centre and the width of its fibre bundle. The same
  // stations are present in every stage; only their visual weights change.
  const stronger = [[8,100,1.4],[15,89,4.8],[24,73,5],[33,58,6],[43,44,6],[58,36,6],[72,29,5],[82,13,4.5],[88,1,1.5]];
  const weaker = [[-3,22,1.4],[10,30,4.3],[21,36,4],[31,47,4],[34,57,5],[46,58,4],[60,51,4],[71,49,4],[82,58,4],[92,68,4.1],[103,76,1.4]];
  const periphery = [
    [[-50,-13,26],[-22,13,19],[-6,26,10],[10,30,2]],
    [[-36,122,30],[-6,103,17],[8,98,8],[16,87,2]],
    [[140,-20,30],[104,-8,15],[89,2,9],[82,13,2]],
    [[150,103,36],[124,87,20],[103,73,9],[92,68,2]]
  ];

  function curve(points) {
    const number = v => v.toFixed(2);
    const commands = ['M' + points[0].map(number).join(' ')];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[Math.max(0, i-1)], b = points[i];
      const c = points[i+1], d = points[Math.min(points.length-1, i+2)];
      const c1 = b.map((v,k) => v + (c[k]-a[k])/6);
      const c2 = c.map((v,k) => v - (d[k]-b[k])/6);
      commands.push('C' + [...c1, ...c2, ...c].map(number).join(' '));
    }
    return commands.join(' ');
  }

  function bundle(group, stations, count, seed, peripheral = false) {
    for (let i = 0; i < count; i++) {
      const lane = i / (count - 1) * 2 - 1;
      const points = stations.map(([x,y,r], j) => {
        const prev = stations[Math.max(0,j-1)], next = stations[Math.min(stations.length-1,j+1)];
        const dx = next[0]-prev[0], dy = next[1]-prev[1];
        const len = Math.hypot(dx,dy);
        const twist = Math.sin(j*1.16 + lane*2.4 + seed) * .24;
        const offset = r * (lane + twist + .085*Math.sin(i*1.8 + j*.7));
        return [x - dy/len*offset, y + dx/len*offset];
      });
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', curve(points));
      path.setAttribute('stroke-width', peripheral ? (.09 + (i%4)*.025) : (.14 + (i%5)*.048));
      path.setAttribute('opacity', (peripheral ? .19+(i%7)*.065 : .40+(i%6)*.105).toFixed(2));
      group.append(path);
      if (!peripheral && i % 10 === 3) {
        const signal = path.cloneNode(false);
        signal.setAttribute('pathLength','1');
        signal.setAttribute('opacity','.83');
        svg.querySelector('.pathway-pulse').append(signal);
      }
    }
  }
  const outer = svg.querySelector('.pathway-periphery');
  periphery.forEach((stations,i) => bundle(outer, stations, 29, i*.72, true));
  bundle(svg.querySelector('.pathway-weak'), weaker, 39, .4);
  bundle(svg.querySelector('.pathway-strong'), stronger, 53, 1.2);

  const stages = ['read','synthesize','write'];
  const captions = [
    'Sync reads the strength of your existing connections.',
    'Core calculates which connections your SkillPack needs to change.',
    'Sync strengthens or weakens those connections.'
  ];
  const buttons = [...figure.querySelectorAll('[data-pathway-stage]')];
  const caption = figure.querySelector('figcaption p');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stage = 0, timer, visible = false, manual = false;

  function show(index) {
    stage = index;
    figure.dataset.stage = stages[index];
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
    caption.textContent = captions[index];
  }
  function sync() {
    clearTimeout(timer);
    const playing = visible && !document.hidden && !reduced.matches;
    figure.classList.toggle('pathway-visible', playing);
    if (playing && !manual && stage < stages.length - 1) {
      timer = setTimeout(() => { show(stage + 1); sync(); }, 3000);
    }
  }
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    manual = true;
    show(i);
    sync();
  }));
  function motionPreference() {
    if (reduced.matches && !manual) show(2);
    sync();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, {threshold:.2}).observe(figure);
  reduced.addEventListener('change', motionPreference);
  document.addEventListener('visibilitychange', sync);
  show(reduced.matches ? 2 : 0);
})();
