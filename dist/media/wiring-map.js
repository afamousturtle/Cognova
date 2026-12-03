(() => {
  const figure = document.querySelector('.wiring-study');
  const neurons = {
    A: [34, 127], B: [102, 45], C: [166, 110], D: [83, 210],
    E: [198, 208], F: [286, 151], G: [264, 42]
  };
  // Both views use this same sample. Bend is a layout offset, independent of strength.
  const connections = [
    ['A', 'B', 0.38, -15], ['A', 'D', 0.61, 12], ['B', 'C', 0.58, 6],
    ['B', 'F', 0.82, -48], ['C', 'A', 0.43, 18], ['C', 'E', 0.74, 12],
    ['C', 'G', 0.28, -12], ['D', 'B', 0.46, -24], ['D', 'E', 0.68, 23],
    ['E', 'A', 0.34, -12], ['E', 'F', 0.91, 12], ['F', 'C', 0.57, -9],
    ['F', 'D', 0.39, 19], ['G', 'B', 0.22, 26], ['G', 'F', 0.77, -24]
  ];
  const letters = Object.keys(neurons);
  const edges = figure.querySelector('.wiring-edges');
  const nodes = figure.querySelector('.wiring-neurons');
  const matrix = figure.querySelector('table');

  function route(from, to, bend) {
    const [ax, ay] = neurons[from], [bx, by] = neurons[to];
    const dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy);
    const cx = (ax + bx) / 2 - bend * dy / length;
    const cy = (ay + by) / 2 + bend * dx / length;
    // Clip the path to the node rings so the selected arrowhead remains visible.
    function rim(x, y) {
      const distance = Math.hypot(cx - x, cy - y);
      return [x + 13 * (cx - x) / distance, y + 13 * (cy - y) / distance];
    }
    return 'M' + rim(ax, ay).join(' ') + ' Q' + cx + ' ' + cy + ' ' + rim(bx, by).join(' ');
  }

  edges.innerHTML = connections.map(([from, to, strength, bend]) => {
    const d = route(from, to, bend);
    return `<g data-edge="${from}${to}">
      <path class="wiring-trace" d="${d}" stroke-width="${0.8 + strength * 2}"/>
      <path class="wiring-hit" d="${d}"/>
    </g>`;
  }).join('');
  nodes.innerHTML = letters.map(letter => {
    const [x, y] = neurons[letter];
    return `<g data-neuron="${letter}" transform="translate(${x} ${y})">
      <circle r="12"/><text y=".35em" text-anchor="middle">${letter}</text>
    </g>`;
  }).join('');

  matrix.tHead.innerHTML = '<tr><td></td>' +
    letters.map(letter => `<th scope="col">${letter}</th>`).join('') + '</tr>';
  matrix.tBodies[0].innerHTML = letters.map(from => {
    const cells = letters.map(to => {
      const record = connections.find(([a, b]) => a === from && b === to);
      if (!record) return '<td class="wiring-empty"></td>';
      const strength = record[2];
      return `<td><input type="radio" name="wiring-connection" value="${from}${to}"
        aria-label="Neuron ${from} to neuron ${to}, relative strength ${strength.toFixed(2)}"
        style="--weight:${strength * 100}%"></td>`;
    }).join('');
    return `<tr><th scope="row">${from}</th>${cells}</tr>`;
  }).join('');

  function select(pair) {
    const [from, to, strength] = connections.find(([a, b]) => a + b === pair);
    const input = matrix.querySelector(`input[value="${pair}"]`);
    input.checked = true;
    const cell = input.closest('td');
    matrix.querySelectorAll('th.selected').forEach(label => label.classList.remove('selected'));
    cell.parentElement.cells[0].classList.add('selected');
    matrix.tHead.rows[0].cells[cell.cellIndex].classList.add('selected');
    edges.querySelector('.selected')?.classList.remove('selected');
    const edge = edges.querySelector(`[data-edge="${pair}"]`);
    edge.classList.add('selected');
    edges.append(edge);
    nodes.querySelectorAll('[data-neuron]').forEach(node =>
      node.classList.toggle('selected', [from, to].includes(node.dataset.neuron)));
    figure.querySelector('[data-wiring-pair]').textContent = from + ' → ' + to;
    figure.querySelector('[data-wiring-strength]').textContent = strength.toFixed(2);
  }

  matrix.addEventListener('change', event => select(event.target.value));
  edges.addEventListener('click', event => {
    const edge = event.target.closest('[data-edge]');
    if (edge) select(edge.dataset.edge);
  });
  select('BF');
})();
