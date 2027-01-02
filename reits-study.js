(() => {
  const figure = document.querySelector('.research-figure');
  const labels = [...figure.querySelectorAll('button')];
  const cells = [...document.querySelectorAll('[data-audit-count]')];
  const [both, directionOnly, choiceOnly, neither] = cells.map(td => Number(td.textContent));
  const total = both + directionOnly + choiceOnly + neither;
  const values = [both + directionOnly, both + choiceOnly, both];
  const marks = figure.querySelector('.fund-marks');
  for (let i = 0; i < total; i++) marks.append(document.createElement('i'));
  function set(index) {
    labels.forEach((b, i) => b.setAttribute('aria-pressed', i === index));
    const picked = [[0, 1], [0, 2], [0]][index];
    cells.forEach((cell, i) => cell.classList.toggle('emph', picked.includes(i)));
    [...marks.children].forEach((m, i) => {
      const cell = i < both ? 0 : i < both + directionOnly ? 1 : i < both + directionOnly + choiceOnly ? 2 : 3;
      m.classList.toggle('match', picked.includes(cell));
    });
    figure.querySelector('.mark-count span').textContent = values[index];
    figure.querySelector('.explanation').textContent = labels[index].dataset.reading;
  }
  labels.forEach((b, i) => b.addEventListener('click', () => set(i)));
  set(0);
})();
