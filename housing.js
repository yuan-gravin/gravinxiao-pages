(() => {
  const get = id => document.getElementById(id);
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const rows = Array.from(get('effects').tBodies[0].rows);
  function showEstimate() {
    const index = get('model').selectedIndex;
    rows.forEach((row, i) => row.classList.toggle('active', i === index));
    const cells = rows[index].cells;
    get('value').textContent = cells[1].textContent + t(' 个百分点', ' pp');
    get('ci').textContent = t('95% 置信区间 ', '95% CI ') + cells[2].textContent;
    const [lo, hi] = cells[2].textContent.replaceAll('−', '-').split('/').map(Number);
    const band = document.querySelector('.axis i');
    band.style.left = (lo + 10) * 5 + '%';
    band.style.width = (hi - lo) * 5 + '%';
    band.style.setProperty('--dot', (Number(cells[1].textContent.replace('−', '-')) - lo) / (hi - lo) * 100 + '%');
  }
  get('model').addEventListener('change', showEstimate);
  showEstimate();

  const grid = document.querySelector('.matrix table');
  function inspect(cell) {
    grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    cell.setAttribute('aria-pressed', 'true');
    get('evidence').textContent = cell.getAttribute('aria-label') + (cell.dataset.ref ? ' · ' + cell.dataset.ref : '');
  }
  function filter() {
    const area = get('region').selectedIndex;
    const topic = get('topic').selectedIndex;
    Array.from(grid.rows).forEach((row, r) => {
      row.hidden = !!(area && r && r !== area);
      Array.from(row.cells).forEach((cell, c) => cell.hidden = !!(topic && c && c !== topic));
    });
    inspect(grid.rows[area || 1].cells[topic || 1].querySelector('button'));
    grid.parentElement.scrollTo(0, 0);
  }
  grid.addEventListener('click', event => {
    const cell = event.target.closest('button');
    if (cell) inspect(cell);
  });
  ['region', 'topic'].forEach(id => get(id).addEventListener('change', filter));
  filter();

  function updateVisit() {
    const [rights, consent, holiday, safe, demand, help] =
      ['rights','consent','holiday','safe','demand','help'].map(id => get(id).selectedIndex);
    const tasks = [];
    if (consent === 2) {
      tasks.push(t('尊重房主意愿，停止对接，不发布房源。','Respect the decision. Stop matching and do not list the property.'));
    } else {
      if (rights) tasks.push(t('谁有权决定？先核对权属材料和共有人意见。','Who may decide? Check title and co-owner agreement.'));
      if (!consent) tasks.push(t('房主是否愿意出租？未确认前不发布信息。','Does the owner want to rent? Wait for consent before listing.'));
      if (holiday !== 1) tasks.push(holiday ? t('逐月确认返乡与养老留用安排。','Check family and elder-care needs month by month.') : t('春节哪几天要留给家人？租期能否错开？','Which holiday dates must remain free? Can the lease avoid them?'));
      if (!safe) tasks.push(t('请属地人员核查结构、消防、拟议用途和相关手续。','Ask local staff to check structure, fire safety, intended use and procedures.'));
      if (demand) tasks.push(t('先核实真实需求，再考虑改造投入。','Confirm demand before budgeting for renovation.'));
      if (help === 1) tasks.push(t('谁签字授权？核实代办范围、租金转交和查账安排。','Check the written mandate, rent transfers and account access.'));
    }
    const hold = tasks.length > 0;
    if (!hold) tasks.push(t('核实用途、租期、维修责任与提前退出安排。','Discuss use, term, maintenance and early exit.'), help === 0 ? t('确认集体仅负责介绍，记录双方反馈。','Record feedback and confirm the collective only makes introductions.') : t('由家庭直接确认承租意向。','Have the household confirm tenant interest directly.'));
    get('route').textContent = consent === 2 ? t('停止对接','Stop outreach') : hold ? t('暂缓 · 先核查','Pause for verification') : t('可进一步洽谈','Discuss terms');
    get('tasks').replaceChildren(...tasks.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
  }
  get('visit').addEventListener('change', updateVisit);
  get('visit').addEventListener('reset', () => setTimeout(updateVisit, 0));
  get('print').addEventListener('click', () => window.print());
  updateVisit();
})();
