(() => {
  const figure = document.querySelector('.brand-motion');
  const svg = figure.querySelector('svg');
  const ns = 'http://www.w3.org/2000/svg';

  // Each station holds its centre and the width of its fibre bundle. The same
  // stations are present in every stage; only their visual weights change.
  const stronger = [[7,98,6.5],[18,83,7.9],[26,70,5.8],[32,57,5],[38,44,5.7],[49,35,5.7],[64,31,6.4],[75,25,6.6],[81,14,7],[89,1,6]];
  const weaker = [[0,23,7],[11,31,7.8],[23,36,5.5],[30,43,4.9],[33,54,4.4],[40,62,5.8],[53,59,5.2],[64,53,5.1],[75,54,5.3],[85,62,6.3],[94,69,7.2],[102,74,6]];

  // The right-hand turn closes the eye and shares the two outgoing branches.
  const junction = [[88,3,1.8],[82,13,3.4],[77,24,4],[73,34,4.2],[72.4,42,4.3],[75,51,4.1],[81,58,3.3],[88,64,2.8],[96,70,1.9]];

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

  function bundle(group, stations, count, seed) {
    for (let i = 0; i < count; i++) {
      const lane = i / (count - 1) * 2 - 1;
      const points = stations.map(([x,y,r], j) => {
        const prev = stations[Math.max(0,j-1)], next = stations[Math.min(stations.length-1,j+1)];
        const dx = next[0]-prev[0], dy = next[1]-prev[1];
        const len = Math.hypot(dx,dy);
        // Keep adjacent fibres in order as they turn through the junction.
        const bend = .09 * (1 - lane * lane) * Math.sin(.8 * j + 1.3 * lane + seed);
        const offset = r * (lane + bend);
        return [x - dy/len*offset, y + dx/len*offset];
      });
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', curve(points));
      path.setAttribute('stroke-width', (.12 + (i % 4) * .018).toFixed(3));
      path.setAttribute('opacity', (.73 + (i % 5) * .065).toFixed(2));
      group.append(path);
      if (i % 9 === 3) {
        const signal = path.cloneNode(false);
        signal.setAttribute('pathLength','1');
        signal.setAttribute('opacity','.83');
        svg.querySelector('.pathway-pulse').append(signal);
      }
    }
  }
  bundle(svg.querySelector('.pathway-weak'), weaker, 27, .4);
  bundle(svg.querySelector('.pathway-weak'), junction, 16, .9);
  bundle(svg.querySelector('.pathway-strong'), stronger, 31, 1.2);

  const stages = ['read','synthesize','write'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let stage = 0, timer, visible = false;

  function show(index) {
    stage = index;
    figure.dataset.stage = stages[index];
  }
  function sync() {
    clearTimeout(timer);
    const playing = visible && !document.hidden && !reduced.matches;
    figure.classList.toggle('pathway-visible', playing);
    if (playing && stage < stages.length - 1) {
      timer = setTimeout(() => { show(stage + 1); sync(); }, 3000);
    }
  }
  function motionPreference() {
    if (reduced.matches) show(2);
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
