import { computePosition, autoUpdate, offset, flip, shift } from './vendor/floating-ui.esm.js';
import './vendor/number-flow.esm.js';
import { showToast } from './vendor/toast.esm.js';
import { trapFocus } from './vendor/a11y-focus.esm.js';

const en = document.documentElement.lang.startsWith('en');
const tr = (zh, eng) => (en ? eng : zh);
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const siteRoot = new URL('./', import.meta.url);
const langRoot = en ? new URL('en/', siteRoot) : siteRoot;
const EMAIL = 'gyxiaopf@gmail.com';
const GUESTBOOK_API = 'https://gb.gravinxiao.com/api/messages';
const THEME_KEY = 'gravin-theme';
const SVG_NS = 'http://www.w3.org/2000/svg';

function absUrl(relFromLang) {
  const url = new URL(relFromLang, langRoot);
  if (location.protocol === 'file:' && url.pathname.endsWith('/')) {
    url.pathname += 'index.html';
  }
  return url.href;
}

function pdfUrl() {
  return new URL(en ? 'resume-en.pdf' : 'resume.pdf', siteRoot).href;
}

// ============================================================================
// 1. Daylight Cotton-Paper ↔ Evening Reading Lamp (Radial View Transition)
// ============================================================================
function syncLampButtons() {
  const isLamp = document.documentElement.dataset.theme === 'lamp';
  const label = isLamp
    ? tr('切回日光纸 (L)', 'Switch to daylight paper (L)')
    : tr('切换夜读灯 (L)', 'Switch to evening reading lamp (L)');
  for (const btn of document.querySelectorAll('[data-lamp-toggle]')) {
    btn.setAttribute('aria-pressed', String(isLamp));
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.setAttribute('content', isLamp ? '#191614' : '#F7F4EE');
}

function applyLampTheme(nextLamp) {
  if (nextLamp) document.documentElement.dataset.theme = 'lamp';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem(THEME_KEY, nextLamp ? 'lamp' : 'day');
  } catch (_) {}
  syncLampButtons();
}

function toggleLamp(originEl = null) {
  const nextLamp = document.documentElement.dataset.theme !== 'lamp';
  const rect = originEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : innerWidth - 96;
  const y = rect ? rect.top + rect.height / 2 : 36;
  const maxR = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const doneMsg = nextLamp
    ? tr('已切换至夜读灯模式', 'Evening reading lamp on')
    : tr('已切回日光纸模式', 'Daylight cotton paper on');

  if (motionQuery.matches || typeof document.startViewTransition !== 'function') {
    applyLampTheme(nextLamp);
    showToast(doneMsg, { tone: 'info', duration: 2000 });
    return;
  }

  document.documentElement.classList.add('lamp-transitioning');
  const vt = document.startViewTransition(() => applyLampTheme(nextLamp));
  vt.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxR}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {});
  vt.finished.finally(() => {
    document.documentElement.classList.remove('lamp-transitioning');
    showToast(doneMsg, { tone: 'info', duration: 2000 });
  });
}

syncLampButtons();
for (const btn of document.querySelectorAll('[data-lamp-toggle]')) {
  btn.addEventListener('click', () => toggleLamp(btn));
}

// ============================================================================
// 2. One-click Email Copy
// ============================================================================
async function copyEmail(value = EMAIL) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(value);
    ok = true;
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
    document.body.append(ta);
    ta.select();
    try {
      ok = document.execCommand('copy');
    } catch (_) {}
    ta.remove();
  }
  showToast(
    ok
      ? tr(`已复制邮箱 ${value}`, `Copied ${value}`)
      : tr(`请手动复制：${value}`, `Please copy: ${value}`),
    { tone: ok ? 'success' : 'warning' }
  );
}

document.addEventListener('click', (e) => {
  const copyBtn = e.target.closest('[data-copy-email]');
  if (copyBtn) {
    e.preventDefault();
    copyEmail(copyBtn.dataset.copyEmail || EMAIL);
  }
});

// ============================================================================
// 3. floating-ui Smart Dropdown (.folio-menu) & Glossary Popover
// ============================================================================
const folioMenu = document.querySelector('.folio-menu');
if (folioMenu) {
  const summary = folioMenu.querySelector('summary');
  const panel = folioMenu.querySelector('nav');
  let cleanupMenu = null;

  const positionMenu = () => {
    if (!summary || !panel || !folioMenu.open) return;
    computePosition(summary, panel, {
      strategy: 'fixed',
      placement: 'bottom-end',
      middleware: [offset(6), flip({ padding: 12 }), shift({ padding: 12 })],
    }).then(({ x, y }) => {
      Object.assign(panel.style, {
        position: 'fixed',
        top: `${Math.round(y)}px`,
        left: `${Math.round(x)}px`,
        right: 'auto',
        bottom: 'auto',
      });
    });
  };

  folioMenu.addEventListener('toggle', () => {
    cleanupMenu?.();
    cleanupMenu = null;
    if (folioMenu.open && summary && panel) {
      cleanupMenu = autoUpdate(summary, panel, positionMenu);
      positionMenu();
    } else if (panel) {
      panel.style.cssText = '';
    }
  });

  document.addEventListener('click', (e) => {
    if (folioMenu.open && !folioMenu.contains(e.target)) {
      folioMenu.open = false;
    }
  });
}

const GLOSSARY = {
  'snapshot-vs-flow': {
    title_zh: '时点指标 vs 期间现金流',
    title_en: 'Snapshot vs. Period Flow',
    body_zh: '出租率是期末某一天的资产状态快照（例如 9 月 30 日）；可供分配金额则是覆盖整个季度的流量汇总。若退租集中发生在季末，当季租金损失远小于期末出租率跌幅，完整影响通常滞后到次季才完全显现。',
    body_en: 'Occupancy is a point-in-time snapshot on the last day of the quarter; distributable cash spans the entire period. If expiries cluster late in the quarter, current-quarter cash declines far less than headline occupancy, with the full run-rate hit appearing next quarter.',
  },
  'construction-strip': {
    title_zh: '建造期服务收入剔除',
    title_en: 'Construction Revenue Adjustment',
    body_zh: '按 BOT/PPP 会计准则，高速改扩建工程会在施工期同时确认等额建造收入与建造成本，大幅抬高表观营收增速但几乎不产生经营利润或现金流。双期剔除后，才能看清核心通行费的内生增速。',
    body_en: 'Under BOT/PPP accounting, highway expansions book matching construction revenue and cost with near-zero margin or cash inflow. Stripping it from both comparison periods isolates underlying toll-road growth.',
  },
  'ocf-capex': {
    title_zh: 'OCF / 现金 CapEx 覆盖率',
    title_en: 'OCF / Cash CapEx Coverage',
    body_zh: '用经营活动现金流净额除以购建固定资产、无形资产和其他长期资产支付的现金。该比率低于 100% 说明重资产扩建期无法靠内生经营现金流自给，需依赖债务融资或资产出表补充资金。',
    body_en: 'Operating cash flow divided by cash paid for long-term assets. Ratios below 100% show internal cash flow cannot self-fund expansion capex, requiring debt financing or asset recycling.',
  },
  'reit-recycling': {
    title_zh: 'REITs 出表与资本回收',
    title_en: 'REITs Capital Recycling',
    body_zh: '算力或物流园区运营商把已稳定计费的成熟资产注入关联公募 REIT，收回股权及债权现金用于下一轮新建机柜或拿地，打通“开发—培育—退出—再投资”的资金闭环。',
    body_en: 'Operators sell stabilized, billed facilities into an affiliated public REIT to recover capital for the next build cycle—closing the build, stabilize, recycle, and reinvest loop.',
  },
};

let glossaryPop = null;
let glossaryCleanup = null;
let glossaryTrigger = null;

function closeGlossary(restore = false) {
  if (!glossaryPop || glossaryPop.hidden) return;
  glossaryPop.hidden = true;
  glossaryCleanup?.();
  glossaryCleanup = null;
  if (glossaryTrigger) {
    glossaryTrigger.setAttribute('aria-expanded', 'false');
    if (restore) glossaryTrigger.focus({ preventScroll: true });
    glossaryTrigger = null;
  }
}

function openGlossary(trigger) {
  const key = trigger.dataset.glossary;
  const entry = GLOSSARY[key];
  if (!entry) return;
  if (glossaryTrigger === trigger && glossaryPop && !glossaryPop.hidden) {
    closeGlossary();
    return;
  }
  closeGlossary();
  if (!glossaryPop) {
    glossaryPop = document.createElement('div');
    glossaryPop.className = 'glossary-pop';
    glossaryPop.setAttribute('role', 'dialog');
    glossaryPop.setAttribute('aria-label', tr('研究术语说明', 'Glossary definition'));
    glossaryPop.hidden = true;
    glossaryPop.innerHTML =
      '<div class="glossary-head"><strong data-g-title></strong>' +
      `<button type="button" class="glossary-close" aria-label="${tr('关闭', 'Close')}">×</button></div>` +
      '<p data-g-body></p>';
    glossaryPop.querySelector('.glossary-close').addEventListener('click', () => closeGlossary(true));
    document.body.append(glossaryPop);
  }
  glossaryPop.querySelector('[data-g-title]').textContent = en ? entry.title_en : entry.title_zh;
  glossaryPop.querySelector('[data-g-body]').textContent = en ? entry.body_en : entry.body_zh;
  glossaryPop.hidden = false;
  glossaryTrigger = trigger;
  trigger.setAttribute('aria-expanded', 'true');

  const updatePos = () => {
    if (!glossaryPop || glossaryPop.hidden) return;
    computePosition(trigger, glossaryPop, {
      strategy: 'fixed',
      placement: 'bottom-start',
      middleware: [offset(8), flip({ padding: 12 }), shift({ padding: 12 })],
    }).then(({ x, y }) => {
      Object.assign(glossaryPop.style, {
        position: 'fixed',
        top: `${Math.round(y)}px`,
        left: `${Math.round(x)}px`,
      });
    });
  };
  glossaryCleanup = autoUpdate(trigger, glossaryPop, updatePos);
  updatePos();
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-glossary]');
  if (trigger) {
    e.preventDefault();
    openGlossary(trigger);
    return;
  }
  if (glossaryPop && !glossaryPop.hidden && !glossaryPop.contains(e.target)) {
    closeGlossary();
  }
});

// ============================================================================
// 4. Unified #markets Interactive 3-Company Cash-Flow Desk
// ============================================================================
const desk = document.getElementById('markets-desk');
if (desk) {
  const DESK_MODELS = {
    glp: {
      code: '508056.SH · 2026 Q2–Q3',
      title_zh: '时点出租率与期间现金流为什么背离？',
      title_en: 'Why quarter-end occupancy and distributable cash diverged',
      body_zh: '对照 2026 Q2–Q3 季报，季末实际出租率下行 6.77 个百分点，单季可供分配金额仅小幅回落约 1.1%。出租率是季末时点快照，可供分配金额是整季流量；要穿透表象差异，需沿各园区退租与起租时间线追踪租金确认，并逐项核对分配计算表中的应收、应付及现金预留调整。',
      body_en: 'Quarter-end occupancy fell 6.77 percentage points while quarterly distributable cash declined about 1.1%. Occupancy is a point-in-time snapshot whereas distributable cash spans the entire quarter. Attributing the gap requires tracing park-level lease expiries and commencements alongside receivable, payable and cash-reserve adjustments in the distribution schedule.',
      anchor_zh: '基线核验：期末出租率 92.34% → 85.57%（−6.77 pct）；可供分配金额 7,244.53 → 7,163.01 万元（−1.1%）。',
      anchor_en: 'Verified baseline: occupancy 92.34% → 85.57% (−6.77 pp); distributable cash RMB 72.45m → 71.63m (−1.1%).',
      glossary: 'snapshot-vs-flow',
      glossaryLabel_zh: '术语：时点 vs 期间口径 ?',
      glossaryLabel_en: 'Glossary: Snapshot vs. flow ?',
      link: 'research/glp/',
      chartCap_zh: '6 季度现金流滞后指数（Q2 实际 = 100 · 虚线为基线参考）',
      chartCap_en: '6-quarter cash lag index (Q2 actual = 100 · dashed = reference)',
      sliders: [
        { key: 'occAssumed', label_zh: '期末出租率假设（Q3 实际 85.57%）', label_en: 'Quarter-end occupancy (Q3 85.57%)', min: 75.0, max: 96.0, step: 0.1, suffix: '%', dec: 2 },
        { key: 'timingWeight', label_zh: '退租时点权重（83% ≈ 季末集中退租）', label_en: 'Expiry timing weight (83% ≈ late qtr)', min: 10, max: 95, step: 1, suffix: '%', dec: 0 },
      ],
      defaults: { occAssumed: 85.57, timingWeight: 83 },
      compute(p) {
        const q2Occ = 92.34;
        const q2Cash = 7244.53;
        const q3Actual = 7163.01;
        const effOcc = q2Occ * (p.timingWeight / 100) + p.occAssumed * (1 - p.timingWeight / 100);
        const simCurr = q2Cash * (effOcc / q2Occ);
        const simNext = q2Cash * (p.occAssumed / q2Occ);
        const delta = ((simNext - q2Cash) / q2Cash) * 100;
        const pts = [
          100.0,
          +((q3Actual / q2Cash) * 100).toFixed(1),
          +((simCurr / q2Cash) * 100).toFixed(1),
          +((simNext / q2Cash) * 100).toFixed(1),
          +(((simNext * 0.7 + simCurr * 0.3) / q2Cash) * 100).toFixed(1),
          +((simNext / q2Cash) * 100).toFixed(1),
        ];
        return {
          kpis: [
            { label: tr('次季满期现金流水位', 'Next-Q run-rate cash'), val: +simNext.toFixed(1), dec: 1, unit: tr('万元', 'w CNY'), base: tr('Q3 实际 7,163.0 万元', 'Q3 actual 7,163.0w') },
            { label: tr('相对 Q2 隐含变幅', 'Implied change vs. Q2'), val: +delta.toFixed(2), dec: 2, unit: '%', base: tr('Q3 当季实际 −1.12%', 'Q3 actual −1.12%') },
          ],
          labels: ['Q2A', 'Q3A', 'SimQ', 'Q+1', 'Q+2', 'Q+3'],
          points: pts,
          refLine: 100,
          refLabel: '100',
          unit: '%',
        };
      },
    },
    jiangsu: {
      code: '600377.SH · 9M 2026',
      title_zh: '剔除建造收入后，高股息资产的真实增速与现金缺口',
      title_en: 'Stripping construction revenue to test dividend coverage',
      body_zh: '针对收费公路财报中最易失真的建造服务收入（60.92 亿元），对照年报、2026 三季报与债券募集说明书双期剔除后，前三季营收增幅由表观 18.60% 收窄至 2.07%；以经营现金流（56.15 亿元）扣减资本开支（58.71 亿元），再对照 24.68 亿元现金分红，检验扩建周期下自由现金流的实际覆盖能力。',
      body_en: 'Stripping out RMB 6.092bn of construction revenue across both comparison periods—rebuilt from annual reports, the Q3 2026 filing and bond prospectuses—narrows nine-month revenue growth from 18.60% to 2.07%. Deducting RMB 5.871bn cash capex from RMB 5.615bn operating cash flow tests free-cash coverage against RMB 2.468bn ordinary dividends.',
      anchor_zh: '基线核验：9M 营收 153.96 亿元（+18.60%），剔除建造收入 60.92 亿元后 +2.07%；OCF 56.15 vs CapEx 58.71 亿元。',
      anchor_en: 'Verified baseline: 9M rev RMB 15.396bn (+18.60%), ex-RMB 6.092bn construction +2.07%; OCF 5.615 vs. CapEx 5.871.',
      glossary: 'construction-strip',
      glossaryLabel_zh: '术语：建造期服务收入 ?',
      glossaryLabel_en: 'Glossary: Construction strip ?',
      link: 'research/equity-notes/#jiangsu',
      chartCap_zh: '扩建周期 OCF / CapEx 覆盖率推演（% · 100 = 自由现金流打平）',
      chartCap_en: 'OCF / CapEx coverage trajectory (% · 100 = FCF breakeven)',
      sliders: [
        { key: 'stripPct', label_zh: '建造收入剔除比例（100% = 还原口径）', label_en: 'Construction revenue strip ratio', min: 0, max: 100, step: 10, suffix: '%', dec: 0 },
        { key: 'capexPace', label_zh: '扩建资本开支节奏（基线 58.71 亿）', label_en: 'Expansion CapEx pace (base 5.87bn)', min: 60, max: 125, step: 5, suffix: '%', dec: 0 },
      ],
      defaults: { stripPct: 100, capexPace: 100 },
      compute(p) {
        const baseOCF = 56.15;
        const baseCapEx = 58.71;
        const obsGrowth = 18.60 * (1 - p.stripPct / 100) + 2.07 * (p.stripPct / 100);
        const simCapEx = baseCapEx * (p.capexPace / 100);
        const cov = (baseOCF / simCapEx) * 100;
        const pts = [
          95.6,
          +(95.6 + (cov - 95.6) * 0.35).toFixed(1),
          +(95.6 + (cov - 95.6) * 0.6).toFixed(1),
          +(95.6 + (cov - 95.6) * 0.8).toFixed(1),
          +(95.6 + (cov - 95.6) * 0.92).toFixed(1),
          +cov.toFixed(1),
        ];
        return {
          kpis: [
            { label: tr('口径营收同比增速', 'Observed revenue growth'), val: +obsGrowth.toFixed(2), dec: 2, unit: '%', base: tr('表观 18.60% → 还原 2.07%', 'Headline 18.60% → Clean 2.07%') },
            { label: tr('扩建期 OCF / CapEx 覆盖', 'OCF / CapEx coverage'), val: +cov.toFixed(1), dec: 1, unit: '%', base: tr(`基线 95.6% · 分红 24.68 亿`, 'Base 95.6% · Div 2.47bn') },
          ],
          labels: ['9M26', 'FY26E', 'Q1E', 'H1E', '9ME', 'FY27E'],
          points: pts,
          refLine: 100,
          refLabel: '100%',
          unit: '%',
        };
      },
    },
    range: {
      code: '300442.SZ · Q3 2026 (9M − H1)',
      title_zh: '从重资产算力扩建到 REITs 出表，现金流何时接上？',
      title_en: 'Tracing AI infra capex from adjusted profit to cash coverage',
      body_zh: '用实物资产现金流视角串联公司财报与南方润泽 REIT 披露：先剥离上年同期 REIT 处置的一次性收益干扰，再从合并现金流量表差分还原 2026 Q3 单季经营现金流（约 15.50 亿元）与资本开支（约 67.49 亿元），得出约 23% 的现金覆盖率，并聚焦新增高功率机柜计费爬坡、回款周期与 REIT 资产出表节奏。',
      body_en: 'Reading company filings alongside affiliated REIT disclosures through a real-assets cash-flow lens: stripping prior-year disposal gains and deriving standalone Q3 2026 cash flows (~RMB 1.55bn operating cash vs. ~RMB 6.75bn capex, ~23% coverage) puts high-density rack billing ramp, collection cadence, and REIT recycling at the center of underwriting.',
      anchor_zh: '基线核验（9M − H1，亿元）：单季 OCF = 45.08 − 29.58 = 15.50；CapEx = 114.19 − 46.70 = 67.49；覆盖率 23.0%。',
      anchor_en: 'Verified 9M − H1 (RMB 100M): Q3 OCF = 45.08 − 29.58 = 15.50; CapEx = 114.19 − 46.70 = 67.49; 23.0% coverage.',
      glossary: 'ocf-capex',
      glossaryLabel_zh: '术语：OCF / CapEx 覆盖率 ?',
      glossaryLabel_en: 'Glossary: OCF / CapEx cover ?',
      link: 'research/equity-notes/#range',
      chartCap_zh: '6 季度综合覆盖率推演（% · 含 REIT 出表假设）',
      chartCap_en: '6-quarter effective coverage path (% · incl. REIT recycling)',
      sliders: [
        { key: 'billedRamp', label_zh: '机柜计费上架率假设（参照 78%）', label_en: 'Billed MW ramp (78% reference)', min: 60, max: 100, step: 1, suffix: '%', dec: 0 },
        { key: 'reitRecycle', label_zh: 'REITs 出表资本回收比例（模拟）', label_en: 'REITs capital recycling share (sim.)', min: 0, max: 60, step: 5, suffix: '%', dec: 0 },
      ],
      defaults: { billedRamp: 78, reitRecycle: 0 },
      compute(p) {
        const baseOCF = 15.50;
        const baseCapEx = 67.49;
        const simOCF = baseOCF * (p.billedRamp / 78);
        const recycle = baseCapEx * (p.reitRecycle / 100);
        const effCov = ((simOCF + recycle) / baseCapEx) * 100;
        const gap = simOCF + recycle - baseCapEx;
        const pts = [23.0];
        for (let i = 1; i <= 5; i += 1) {
          pts.push(+(23.0 + (effCov - 23.0) * Math.pow(i / 5, 0.85)).toFixed(1));
        }
        return {
          kpis: [
            { label: tr('综合覆盖率（含出表）', 'Effective coverage'), val: +effCov.toFixed(1), dec: 1, unit: '%', base: tr('Q3 实际 23.0%（不含出表）', 'Q3 actual 23.0% (ex-REIT)') },
            { label: tr('单季净资金缺口', 'Net quarterly funding gap'), val: +gap.toFixed(2), dec: 2, unit: tr('亿元', '×100M'), base: tr('基线 −51.99 亿元', 'Base −51.99') },
          ],
          labels: ['Q3A', 'Q4E', 'Q1E', 'Q2E', 'Q3E', 'Q4E'],
          points: pts,
          refLine: 100,
          refLabel: '100%',
          unit: '%',
        };
      },
    },
  };

  const tabBar = desk.querySelector('.desk-tabs');
  const tabs = [...desk.querySelectorAll('[role="tab"]')];
  const ink = tabBar?.querySelector('.filter-ink');
  const panel = document.getElementById('desk-panel');
  const elCode = desk.querySelector('[data-desk-code]');
  const elTitle = desk.querySelector('[data-desk-title]');
  const elBody = desk.querySelector('[data-desk-body]');
  const elAnchor = desk.querySelector('[data-desk-anchor]');
  const elGlossary = desk.querySelector('[data-desk-glossary-btn]');
  const elLink = desk.querySelector('[data-desk-link]');
  const elSliders = desk.querySelector('[data-desk-sliders]');
  const elChart = desk.querySelector('[data-desk-chart]');
  const elChartCap = desk.querySelector('[data-desk-chart-cap]');
  const elReset = desk.querySelector('[data-desk-reset]');
  const kpiNodes = [0, 1].map((i) => ({
    label: desk.querySelector(`[data-kpi-label="${i}"]`),
    num: desk.querySelector(`[data-kpi-num="${i}"]`),
    unit: desk.querySelector(`[data-kpi-unit="${i}"]`),
    base: desk.querySelector(`[data-kpi-base="${i}"]`),
  }));

  let activeKey = 'glp';
  const paramState = {
    glp: { ...DESK_MODELS.glp.defaults },
    jiangsu: { ...DESK_MODELS.jiangsu.defaults },
    range: { ...DESK_MODELS.range.defaults },
  };

  function syncTabInk(instant = false) {
    if (!ink || !tabBar) return;
    const wrapped = tabs.some((b) => Math.abs(b.offsetTop - tabs[0].offsetTop) > 4);
    tabBar.classList.toggle('is-wrapped', wrapped);
    if (wrapped) return;
    const active = tabs.find((b) => b.dataset.model === activeKey) || tabs[0];
    if (instant) {
      const prev = ink.style.transition;
      ink.style.transition = 'none';
      ink.style.width = `${active.offsetWidth}px`;
      ink.style.transform = `translateX(${active.offsetLeft}px)`;
      void ink.offsetWidth;
      ink.style.transition = prev;
    } else {
      ink.style.width = `${active.offsetWidth}px`;
      ink.style.transform = `translateX(${active.offsetLeft}px)`;
    }
  }

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  function renderChart(points, labels, refLine, refLabel, unit) {
    if (!elChart) return;
    const W = 420;
    const H = 136;
    const padL = 44;
    const padR = 14;
    const padT = 22;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const allVals = [...points, refLine];
    let minV = Math.min(...allVals);
    let maxV = Math.max(...allVals);
    const span = Math.max(10, maxV - minV);
    minV = Math.floor((minV - span * 0.22) * 10) / 10;
    maxV = Math.ceil((maxV + span * 0.24) * 10) / 10;

    const xOf = (i) => padL + (i / (points.length - 1)) * plotW;
    const yOf = (v) => padT + ((maxV - v) / (maxV - minV)) * plotH;

    elChart.replaceChildren();

    // Horizontal axis grid + reference baseline
    const refY = yOf(refLine);
    elChart.append(
      svgEl('line', { x1: padL, x2: W - padR, y1: H - padB, y2: H - padB, class: 'chart-axis' }),
      svgEl('line', { x1: padL, x2: W - padR, y1: refY, y2: refY, class: 'chart-ref' })
    );

    const refTxt = svgEl('text', { x: padL - 8, y: refY + 3.5, 'text-anchor': 'end', class: 'chart-tick' });
    refTxt.textContent = refLabel;
    elChart.append(refTxt);

    const minTxt = svgEl('text', { x: padL - 8, y: H - padB + 3.5, 'text-anchor': 'end', class: 'chart-tick' });
    minTxt.textContent = `${Math.round(minV)}`;
    elChart.append(minTxt);

    // Straight polyline (zero glow, zero smooth curves)
    const polyPts = points.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
    elChart.append(svgEl('polyline', { points: polyPts, class: 'chart-line' }));

    // Square data markers & labels
    points.forEach((v, i) => {
      const cx = xOf(i);
      const cy = yOf(v);
      elChart.append(
        svgEl('rect', {
          x: (cx - 3.5).toFixed(1),
          y: (cy - 3.5).toFixed(1),
          width: 7,
          height: 7,
          class: i === 0 ? 'chart-mark-base' : 'chart-mark',
        })
      );
      const lbl = svgEl('text', { x: cx.toFixed(1), y: H - 8, 'text-anchor': 'middle', class: 'chart-tick' });
      lbl.textContent = labels[i];
      elChart.append(lbl);

      if (i === 0 || i === points.length - 1) {
        const valTxt = svgEl('text', {
          x: (i === 0 ? cx + 2 : cx).toFixed(1),
          y: Math.max(12, cy - 10).toFixed(1),
          'text-anchor': i === 0 ? 'start' : 'end',
          class: 'chart-val',
        });
        valTxt.textContent = `${v}${unit}`;
        elChart.append(valTxt);
      }
    });
  }

  function updateReadout() {
    const model = DESK_MODELS[activeKey];
    const params = paramState[activeKey];
    const out = model.compute(params);
    out.kpis.forEach((kpi, i) => {
      const node = kpiNodes[i];
      if (!node.num) return;
      node.label.textContent = kpi.label;
      node.unit.textContent = kpi.unit;
      node.base.textContent = kpi.base;
      if (typeof node.num.update === 'function') {
        node.num.locales = en ? 'en-US' : 'zh-CN';
        node.num.format = {
          minimumFractionDigits: kpi.dec,
          maximumFractionDigits: kpi.dec,
        };
        node.num.update(kpi.val);
      } else {
        node.num.textContent = kpi.val.toFixed(kpi.dec);
      }
    });
    renderChart(out.points, out.labels, out.refLine, out.refLabel, out.unit);
  }

  function renderSliders() {
    if (!elSliders) return;
    const model = DESK_MODELS[activeKey];
    const params = paramState[activeKey];
    elSliders.replaceChildren();
    for (const s of model.sliders) {
      const wrap = document.createElement('label');
      wrap.className = 'desk-slider';

      const head = document.createElement('span');
      head.className = 'desk-slider-head';
      const nameSpan = document.createElement('span');
      nameSpan.textContent = en ? s.label_en : s.label_zh;
      const valSpan = document.createElement('output');
      valSpan.textContent = `${Number(params[s.key]).toFixed(s.dec)}${s.suffix}`;
      head.append(nameSpan, valSpan);

      const input = document.createElement('input');
      input.type = 'range';
      input.min = String(s.min);
      input.max = String(s.max);
      input.step = String(s.step);
      input.value = String(params[s.key]);
      input.addEventListener('input', () => {
        const next = Number(input.value);
        params[s.key] = next;
        valSpan.textContent = `${next.toFixed(s.dec)}${s.suffix}`;
        updateReadout();
      });

      wrap.append(head, input);
      elSliders.append(wrap);
    }
  }

  function selectModel(key, { instant = false } = {}) {
    if (!DESK_MODELS[key]) return;
    activeKey = key;
    const model = DESK_MODELS[key];
    for (const tab of tabs) {
      const selected = tab.dataset.model === key;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && panel) panel.setAttribute('aria-labelledby', tab.id);
    }
    elCode.textContent = model.code;
    elTitle.textContent = en ? model.title_en : model.title_zh;
    elBody.textContent = en ? model.body_en : model.body_zh;
    elAnchor.textContent = en ? model.anchor_en : model.anchor_zh;
    elGlossary.dataset.glossary = model.glossary;
    elGlossary.textContent = en ? model.glossaryLabel_en : model.glossaryLabel_zh;
    elGlossary.setAttribute('aria-expanded', 'false');
    closeGlossary();
    elLink.href = absUrl(model.link);
    elChartCap.textContent = en ? model.chartCap_en : model.chartCap_zh;
    renderSliders();
    updateReadout();
    syncTabInk(instant);
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => selectModel(tab.dataset.model));
    tab.addEventListener('keydown', (e) => {
      let next = -1;
      if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next >= 0) {
        e.preventDefault();
        tabs[next].focus();
        selectModel(tabs[next].dataset.model);
      }
    });
  });

  elReset?.addEventListener('click', () => {
    paramState[activeKey] = { ...DESK_MODELS[activeKey].defaults };
    renderSliders();
    updateReadout();
    showToast(tr('已恢复至 2026 Q3 公开披露基线', 'Reset to verified 2026 Q3 baseline'), {
      tone: 'success',
      duration: 2000,
    });
  });

  selectModel('glp', { instant: true });
  document.fonts?.ready?.then(() => syncTabInk(true));
  addEventListener('resize', () => syncTabInk(true), { passive: true });
}

// ============================================================================
// 5. Lightweight Cmd+K / Ctrl+K Global Command Palette (All 44 Pages)
// ============================================================================
function buildPaletteItems() {
  const peer = document.querySelector('.mast-lang, .folio-language')?.getAttribute('href') || absUrl('');
  const items = [
    // Quick Actions (5)
    { group: tr('快捷操作', 'Actions'), title: tr('切换夜读灯 / 日光纸 (L)', 'Toggle evening reading lamp (L)'), keys: 'theme lamp dark light night', action: () => toggleLamp() },
    { group: tr('快捷操作', 'Actions'), title: tr('过客留言 / 写一句留言', 'Guestbook / leave a note'), keys: 'guestbook message note comment 留言', href: absUrl('#guestbook') },
    { group: tr('快捷操作', 'Actions'), title: tr('切换页面语言（中文 / English）', 'Switch language (中文 / English)'), keys: 'lang language english chinese en zh', href: peer },
    { group: tr('快捷操作', 'Actions'), title: tr('下载简历 PDF', 'Download résumé PDF'), keys: 'resume cv pdf download', href: pdfUrl(), download: true },
    { group: tr('快捷操作', 'Actions'), title: tr(`复制邮箱 ${EMAIL}`, `Copy email ${EMAIL}`), keys: 'email mail contact copy gmail', action: () => copyEmail(EMAIL) },

    // Research (11)
    { group: tr('研究档案', 'Research'), title: tr('中金普洛斯 REIT：出租率与可分配金额', 'CICC GLP REIT: occupancy vs. distributable cash'), keys: '508056 glp reit logistics occupancy', href: absUrl('research/glp/') },
    { group: tr('研究档案', 'Research'), title: tr('宁沪高速与润泽科技：现金流与分红覆盖', 'Jiangsu Expressway & Range Tech: cash-flow notes'), keys: '600377 300442 equity capex dividend aidc', href: absUrl('research/equity-notes/') },
    { group: tr('研究档案', 'Research'), title: tr('产业园估值：收益法与市场法', 'Industrial park valuation: income & market'), keys: 'dcf valuation cushman lease industrial', href: absUrl('research/valuation/') },
    { group: tr('研究档案', 'Research'), title: tr('婺源两项研究：撂荒与农房盘活', 'Wuyuan fieldwork: abandonment & rural homes'), keys: 'wuyuan fieldwork farmland housing survey', href: absUrl('research/wuyuan/') },
    { group: tr('研究档案', 'Research'), title: tr('农房盘活研究工作台', 'Rural housing research lab'), keys: 'tools lab interactive rural housing', href: absUrl('research/tools/') },
    { group: tr('研究档案', 'Research'), title: tr('石门村：绿水青山与金色田园', 'Shimen Village: field essay'), keys: 'shimen village essay prize', href: absUrl('research/shimen/') },
    { group: tr('研究档案', 'Research'), title: tr('福建财政：移民奖励资金去了哪里？', 'Fujian fiscal transfers: incentive funds'), keys: 'fujian fiscal transfer public finance', href: absUrl('research/fujian/') },
    { group: tr('研究档案', 'Research'), title: tr('上海职工医保与居民医保对比', 'Shanghai health insurance comparison'), keys: 'health insurance shanghai medical', href: absUrl('research/health-insurance/') },
    { group: tr('研究档案', 'Research'), title: tr('从筛选贤能到养成贤能', 'From selecting talent to developing it'), keys: 'school tracking education merit', href: absUrl('research/school-tracking/') },
    { group: tr('研究档案', 'Research'), title: tr('亚太新城的八年演变', 'Shwe Kokko, 2017–2025'), keys: 'shwe kokko myawaddy organization', href: absUrl('research/shwe-kokko/') },
    { group: tr('研究档案', 'Research'), title: tr('跨境治理：谁握有关键资源？', 'Cross-border governance & resource control'), keys: 'governance border kokang wa', href: absUrl('research/governance/') },

    // Notes & Essays (6)
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('数据中心 REITs：区分 IDC 与 AIDC', 'Data-center REITs: IDC vs. AIDC'), keys: 'idc aidc data center reit power cooling', href: absUrl('notes/idc-vs-aidc/') },
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('高价 GPU 中转站为什么难成长期生意？', 'Why GPU API resellers struggle to build a moat'), keys: 'gpu api reseller ai moat token', href: absUrl('notes/api-resellers/') },
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('法定退休年龄为何仍按性别分轨？', 'Statutory retirement age by gender'), keys: 'retirement pension gender oecd', href: absUrl('notes/retirement-age-gap/') },
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('彩礼的制度转向与周期效应', 'Institutional shifts in bride price'), keys: 'bride price household wealth cycle', href: absUrl('notes/bride-price-transition/') },
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('资助认定：识别困难还是道德审查？', 'Needs-based targeting vs. moral screening'), keys: 'means test welfare aid policy', href: absUrl('notes/means-testing-boundaries/') },
    { group: tr('札记与随笔', 'Notes & Essays'), title: tr('石门村田野随笔', 'Shimen Village field notes'), keys: 'shimen essay rural fieldwork', href: absUrl('research/shimen/') },

    // Internships (3)
    { group: tr('实习经历', 'Experience'), title: tr('高麓集团 · 资产组合管理实习生', 'Gaolu Group · Portfolio Management Intern'), keys: 'gaolu hillhouse rava logistics noi', href: absUrl('experience/#gaolu') },
    { group: tr('实习经历', 'Experience'), title: tr('戴德梁行 · 估价及顾问服务部实习生', 'Cushman & Wakefield · Valuation & Advisory'), keys: 'cushman wakefield valuation dcf lease', href: absUrl('experience/#cushman') },
    { group: tr('实习经历', 'Experience'), title: tr('德邦资管 · REITs 研究实习生', 'Debon Securities AM · REITs Research'), keys: 'debon reits tracker yield', href: absUrl('experience/#debon') },

    // Books (7)
    { group: tr('个人书架', 'Books'), title: tr('基地 · 阿西莫夫', 'Foundation · Isaac Asimov'), keys: 'foundation asimov scifi book', href: absUrl('#life'), bookIndex: 0 },
    { group: tr('个人书架', 'Books'), title: tr('1Q84 · 村上春树', '1Q84 · Haruki Murakami'), keys: '1q84 murakami book', href: absUrl('#life'), bookIndex: 1 },
    { group: tr('个人书架', 'Books'), title: tr('雪国 · 川端康成', 'Snow Country · Yasunari Kawabata'), keys: 'snow country kawabata book', href: absUrl('#life'), bookIndex: 2 },
    { group: tr('个人书架', 'Books'), title: tr('斜阳 · 太宰治', 'The Setting Sun · Osamu Dazai'), keys: 'setting sun dazai book', href: absUrl('#life'), bookIndex: 3 },
    { group: tr('个人书架', 'Books'), title: tr('西西弗神话 · 加缪', 'The Stranger / Sisyphus · Albert Camus'), keys: 'camus sisyphus stranger book', href: absUrl('#life'), bookIndex: 4 },
    { group: tr('个人书架', 'Books'), title: tr('杀人者 · 海明威', 'The Killers · Ernest Hemingway'), keys: 'killers hemingway book', href: absUrl('#life'), bookIndex: 5 },
    { group: tr('个人书架', 'Books'), title: tr('我与地坛 · 史铁生', 'I and the Temple of Earth · Shi Tiesheng'), keys: 'temple earth shi tiesheng book', href: absUrl('#life'), bookIndex: 6 },
  ];
  return items;
}

let cmdkBackdrop = null;
let cmdkInput = null;
let cmdkList = null;
let cmdkRelease = null;
let cmdkItems = [];
let cmdkFiltered = [];
let cmdkActive = 0;

function closeCmdk() {
  if (!cmdkBackdrop || cmdkBackdrop.hidden) return;
  cmdkBackdrop.hidden = true;
  document.body.style.overflow = '';
  cmdkRelease?.();
  cmdkRelease = null;
}

function executePaletteItem(item) {
  closeCmdk();
  if (typeof item.action === 'function') {
    item.action();
    return;
  }
  if (typeof item.bookIndex === 'number') {
    const spine = document.querySelector(`.book-spine[data-book="${item.bookIndex}"]`);
    if (spine) {
      document.getElementById('life')?.scrollIntoView({ behavior: motionQuery.matches ? 'auto' : 'smooth' });
      spine.click();
      return;
    }
  }
  if (item.download) {
    const a = document.createElement('a');
    a.href = item.href;
    a.download = '';
    a.click();
    return;
  }
  if (item.href) location.href = item.href;
}

function renderPaletteList() {
  const q = cmdkInput.value.trim().toLowerCase();
  cmdkFiltered = q
    ? cmdkItems.filter((it) => `${it.title} ${it.group} ${it.keys}`.toLowerCase().includes(q))
    : cmdkItems;
  cmdkActive = 0;
  cmdkList.replaceChildren();

  if (!cmdkFiltered.length) {
    const empty = document.createElement('li');
    empty.className = 'cmdk-empty';
    empty.textContent = tr('没有匹配条目，换个关键词试试。', 'No matching entries found.');
    cmdkList.append(empty);
    return;
  }

  cmdkFiltered.forEach((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmdk-item';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', String(idx === 0));

    const title = document.createElement('span');
    title.className = 'cmdk-title';
    title.textContent = item.title;

    const grp = document.createElement('span');
    grp.className = 'cmdk-group';
    grp.textContent = item.group;

    btn.append(title, grp);
    btn.addEventListener('mouseenter', () => setPaletteActive(idx));
    btn.addEventListener('click', () => executePaletteItem(item));
    li.append(btn);
    cmdkList.append(li);
  });
}

function setPaletteActive(idx) {
  if (!cmdkFiltered.length) return;
  cmdkActive = (idx + cmdkFiltered.length) % cmdkFiltered.length;
  const opts = cmdkList.querySelectorAll('.cmdk-item');
  opts.forEach((el, i) => {
    const active = i === cmdkActive;
    el.setAttribute('aria-selected', String(active));
    if (active) el.scrollIntoView({ block: 'nearest' });
  });
}

function ensureCmdk() {
  if (cmdkBackdrop) return;
  cmdkBackdrop = document.createElement('div');
  cmdkBackdrop.className = 'cmdk-backdrop';
  cmdkBackdrop.hidden = true;
  cmdkBackdrop.innerHTML =
    `<div class="cmdk-dialog" role="dialog" aria-modal="true" aria-label="${tr('全站检索与快捷命令', 'Search and quick actions')}">` +
    '<div class="cmdk-head">' +
    `<input type="search" class="cmdk-input" autocomplete="off" placeholder="${tr('搜索研究、札记、实习、书目或输入指令…', 'Search studies, notes, roles, books, or actions…')}">` +
    `<button type="button" class="cmdk-esc" aria-label="${tr('关闭', 'Close')}">Esc</button>` +
    '</div>' +
    '<ul class="cmdk-list" role="listbox"></ul>' +
    `<div class="cmdk-foot"><span>${tr('↑↓ 选择 · Enter 打开 · Esc 关闭', '↑↓ Navigate · Enter Open · Esc Close')}</span><span>L ${tr('夜读灯', 'Lamp')}</span></div>` +
    '</div>';

  const dialog = cmdkBackdrop.querySelector('.cmdk-dialog');
  cmdkInput = cmdkBackdrop.querySelector('.cmdk-input');
  cmdkList = cmdkBackdrop.querySelector('.cmdk-list');

  cmdkBackdrop.addEventListener('click', (e) => {
    if (e.target === cmdkBackdrop) closeCmdk();
  });
  cmdkBackdrop.querySelector('.cmdk-esc').addEventListener('click', closeCmdk);
  cmdkInput.addEventListener('input', renderPaletteList);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPaletteActive(cmdkActive + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPaletteActive(cmdkActive - 1);
    } else if (e.key === 'Enter' && cmdkFiltered[cmdkActive]) {
      e.preventDefault();
      executePaletteItem(cmdkFiltered[cmdkActive]);
    }
  });
  document.body.append(cmdkBackdrop);
}

function openCmdk(trigger = null) {
  ensureCmdk();
  closeGlossary();
  if (folioMenu?.open) folioMenu.open = false;
  cmdkItems = buildPaletteItems();
  cmdkInput.value = '';
  renderPaletteList();
  cmdkBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  const dialog = cmdkBackdrop.querySelector('.cmdk-dialog');
  cmdkRelease = trapFocus(dialog, { onClose: closeCmdk, restoreTarget: trigger || document.activeElement });
  requestAnimationFrame(() => cmdkInput.focus());
}

for (const btn of document.querySelectorAll('[data-cmdk-open]')) {
  btn.addEventListener('click', () => openCmdk(btn));
}

// ============================================================================
// 6. Global Keyboard Shortcuts (Cmd+K / Ctrl+K, L, Esc)
// ============================================================================
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (cmdkBackdrop && !cmdkBackdrop.hidden) closeCmdk();
    else openCmdk(document.activeElement);
    return;
  }
  if (e.key === 'Escape') {
    closeGlossary(true);
    return;
  }
  const tag = e.target?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
  if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'l') {
    toggleLamp(document.querySelector('[data-lamp-toggle]'));
  }
});

// ============================================================================
// 7. Public Guestbook (#guestbook) — Vercel Serverless + Private Blob
// ============================================================================
const gbSection = document.getElementById('guestbook');
if (gbSection) {
  const form = document.getElementById('gb-form');
  const nameInput = form?.elements.namedItem('name');
  const roleInput = form?.elements.namedItem('role');
  const msgInput = form?.elements.namedItem('message');
  const hpInput = form?.elements.namedItem('website');
  const countEl = gbSection.querySelector('[data-gb-count]');
  const totalEl = gbSection.querySelector('[data-gb-total]');
  const submitBtn = gbSection.querySelector('[data-gb-submit]');
  const statusEl = gbSection.querySelector('[data-gb-status]');
  const listEl = gbSection.querySelector('[data-gb-list]');
  const moreBtn = gbSection.querySelector('[data-gb-more]');

  const GB_LINK_RE = /(?:https?:\/\/|www\.|t\.me\/|mailto:|\b[a-z0-9-]{2,}\.(?:com|cn|net|org|xyz|top|cc|vip|icu|shop|site|online|click|link|io|me|app|dev|gg|tv|info|biz|ru|su|pw)\b)/i;
  const GB_NAME_RE = /[\p{Script=Han}A-Za-z]/u;
  const INITIAL_SHOW = 8;
  let allEntries = [];
  let expanded = false;
  let loaded = false;

  const setGbStatus = (msg, isErr = false) => {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.classList.toggle('is-error', isErr);
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
  };

  const renderGb = () => {
    if (!listEl) return;
    listEl.replaceChildren();
    if (totalEl) {
      totalEl.textContent = allEntries.length
        ? tr(`共 ${allEntries.length} 条留言`, `${allEntries.length} ${allEntries.length === 1 ? 'note' : 'notes'}`)
        : '';
    }
    if (!allEntries.length) {
      const li = document.createElement('li');
      li.className = 'gb-empty';
      li.textContent = tr('还没有留言，来当第一个吧。', 'No notes yet—be the first to leave one.');
      listEl.append(li);
      if (moreBtn) moreBtn.hidden = true;
      return;
    }
    const visible = expanded ? allEntries : allEntries.slice(0, INITIAL_SHOW);
    for (const item of visible) {
      const li = document.createElement('li');
      li.className = 'gb-item';

      const head = document.createElement('div');
      head.className = 'gb-item-head';

      const who = document.createElement('div');
      who.className = 'gb-item-who';
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      who.append(strong);
      if (item.role) {
        const role = document.createElement('span');
        role.className = 'gb-item-role';
        role.textContent = item.role;
        who.append(role);
      }
      if (item.featured) {
        const badge = document.createElement('span');
        badge.className = 'gb-badge';
        badge.textContent = tr('精选', 'Featured');
        who.append(badge);
      }

      const date = document.createElement('time');
      date.className = 'gb-item-date';
      date.dateTime = item.createdAt || '';
      date.textContent = formatDate(item.createdAt);

      head.append(who, date);

      const body = document.createElement('p');
      body.className = 'gb-item-msg';
      body.textContent = item.message;

      li.append(head, body);
      listEl.append(li);
    }
    if (moreBtn) {
      const remaining = allEntries.length - INITIAL_SHOW;
      moreBtn.hidden = remaining <= 0;
      moreBtn.textContent = expanded
        ? tr('收起部分留言', 'Show fewer notes')
        : tr(`展开其余 ${remaining} 条留言`, `Show ${remaining} more ${remaining === 1 ? 'note' : 'notes'}`);
    }
  };

  const loadGb = async () => {
    if (loaded) return;
    loaded = true;
    try {
      const res = await fetch(GUESTBOOK_API, { mode: 'cors' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      allEntries = Array.isArray(data.entries) ? data.entries : [];
      renderGb();
    } catch {
      if (listEl) {
        listEl.replaceChildren();
        const li = document.createElement('li');
        li.className = 'gb-empty';
        li.textContent = tr(
          `留言板暂未连上，欢迎直接发邮件至 ${EMAIL}。`,
          `Guestbook is temporarily unreachable—feel free to email ${EMAIL}.`
        );
        listEl.append(li);
      }
      if (totalEl) totalEl.textContent = '';
    }
  };

  msgInput?.addEventListener('input', () => {
    if (countEl) countEl.textContent = `${msgInput.value.length} / 280`;
  });

  moreBtn?.addEventListener('click', () => {
    expanded = !expanded;
    renderGb();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = String(nameInput?.value || '').trim();
    const role = String(roleInput?.value || '').trim();
    const message = String(msgInput?.value || '').trim();
    const website = String(hpInput?.value || '');

    if (!name || !GB_NAME_RE.test(name)) {
      setGbStatus(tr('称呼需包含至少一个汉字或英文字母。', 'Please include at least one letter or Chinese character in your name.'), true);
      nameInput?.focus();
      return;
    }
    if (message.length < 2) {
      setGbStatus(tr('留言至少需要 2 个字。', 'Please write at least 2 characters.'), true);
      msgInput?.focus();
      return;
    }
    if (GB_LINK_RE.test(name) || GB_LINK_RE.test(role) || GB_LINK_RE.test(message)) {
      setGbStatus(tr('为防垃圾广告，留言暂不支持包含网址链接。', 'Links are not allowed in guestbook notes.'), true);
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = tr('发布中…', 'Posting…');
    }
    setGbStatus('');

    try {
      const res = await fetch(GUESTBOOK_API, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, message, lang: en ? 'en' : 'zh', website }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 400 && data.error === 'NO_LINKS') {
        setGbStatus(tr('为防垃圾广告，留言暂不支持包含网址链接。', 'Links are not allowed in guestbook notes.'), true);
      } else if (res.status === 400 && data.error === 'INVALID_NAME') {
        setGbStatus(tr('称呼需包含至少一个汉字或英文字母。', 'Please include at least one letter or Chinese character in your name.'), true);
      } else if (res.status === 400 && data.error === 'REJECTED') {
        setGbStatus(tr('这条留言未通过内容筛查，请调整后再试。', 'This note did not pass moderation. Please revise and retry.'), true);
      } else if (res.status === 429) {
        setGbStatus(tr('发得有点快，10 分钟后再试吧。', 'Too many notes—please try again in 10 minutes.'), true);
      } else if (res.status === 409) {
        setGbStatus(tr('这条留言已经发过啦。', 'That exact note was already posted.'), true);
      } else if (res.status === 202) {
        form.reset();
        if (countEl) countEl.textContent = '0 / 280';
        const pendMsg = tr('已收到你的留言，将在审核后公开展示。', 'Note received—it will appear once reviewed.');
        setGbStatus(pendMsg);
        showToast(pendMsg, { tone: 'info', duration: 2800 });
      } else if (!res.ok || !data.entry) {
        throw new Error(data.error || `HTTP ${res.status}`);
      } else {
        const pinnedCount = allEntries.filter((x) => x.featured).length;
        allEntries = [
          ...allEntries.slice(0, pinnedCount),
          data.entry,
          ...allEntries.slice(pinnedCount),
        ];
        loaded = true;
        renderGb();
        form.reset();
        if (countEl) countEl.textContent = '0 / 280';
        const okMsg = tr('留言已发布，谢谢路过！', 'Note posted—thanks for stopping by!');
        setGbStatus(okMsg);
        showToast(okMsg, { tone: 'success', duration: 2400 });
      }
    } catch {
      setGbStatus(
        tr(`发送失败，稍后再试或发邮件至 ${EMAIL}。`, `Could not post right now—try again or email ${EMAIL}.`),
        true
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = tr('发布留言', 'Post note');
      }
    }
  });

  if (location.hash === '#guestbook' || !('IntersectionObserver' in window)) {
    loadGb();
  } else {
    const io = new IntersectionObserver((items) => {
      if (items.some((it) => it.isIntersecting)) {
        io.disconnect();
        loadGb();
      }
    }, { rootMargin: '300px 0px' });
    io.observe(gbSection);
  }
}
