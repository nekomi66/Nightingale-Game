/* =========================================================
   夜莺 · 04-clock-stats.js
   时钟 · 阅读统计
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 7378–7828 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */


/* =========================================================
   时钟
   ========================================================= */
let clockBase = null;        // 对时起点（当日分钟数 0-1439）；null 表示走系统真实时间
let clockAnchor = null;      // 起点对应的真实时刻
let clockAnchorCfg = null;   // 对时所属的故事，切换故事时回落到该故事的预定起点
let clockBaseKey = null;     // 已对时的节点（'夜id:节点id'），避免同一节点重复对时

function polarToXY(deg, len){
  const rad = (deg - 90) * Math.PI / 180;
  return [ (50 + len * Math.cos(rad)).toFixed(2),
           (50 + len * Math.sin(rad)).toFixed(2) ];
}

function parseClockTime(str){
  const m = /^(\d{1,2}):(\d{2})$/.exec(str || '');
  if (!m) return null;
  const h = parseInt(m[1], 10), min = parseInt(m[2], 10);
  return (h > 23 || min > 59) ? null : h * 60 + min;
}

/* 对时：把时钟拨到 min 分钟，之后随真实时间继续走 */
function setClockBase(min){
  clockBase = min;
  clockAnchor = Date.now();
  clockAnchorCfg = CFG;
}

/* 重置：丢弃对时，回落到故事的 features.clockTime（没有则走系统时间）。
   开始新一夜 / 重开本夜 / 切换存档时调用 —— 实现"过一夜时钟回原点" */
function resetClock(){
  clockBase = null;
  clockBaseKey = null;
  clockAnchor = null;
  clockAnchorCfg = null;
}

let _lastClockStr = '';
let _clockHourEl = null, _clockMinEl = null, _clockTextEl = null, _clockHostRef = null;

/* 时钟：优先剧情时间（节点 / 故事预定起点，随真实时间向后走），否则走系统时间 */
function updateClock(){
  if (document.hidden) return;
  const feat = (CFG && CFG.settings && CFG.settings.features) || {};
  const fixed = parseClockTime(feat.clockTime);
  let totalMin;

  if (clockAnchorCfg !== CFG){
    // 换了故事（或刚被重置）：回到本故事的预定起点
    if (fixed !== null) setClockBase(fixed);
    else { clockBase = null; clockAnchorCfg = CFG; }
    _lastClockStr = '';
  }

  if (clockBase !== null){
    totalMin = clockBase + Math.floor((Date.now() - clockAnchor) / 60000);
  } else {
    const now = new Date();
    totalMin = now.getHours() * 60 + now.getMinutes();
  }

  totalMin = ((totalMin % 1440) + 1440) % 1440;
  const h = Math.floor(totalMin / 60), m = totalMin % 60;
  const timeStr = String(h).padStart(2,'0') + ':' + String(m).padStart(2,'0');
  if (timeStr === _lastClockStr && _clockHostRef === clockWidget) return;
  _lastClockStr = timeStr;

  if (_clockHostRef !== clockWidget){
    _clockHostRef = clockWidget;
    _clockHourEl = clockWidget.querySelector('.clock-hour');
    _clockMinEl  = clockWidget.querySelector('.clock-minute');
    _clockTextEl = clockWidget.querySelector('.clock-time');
  }
  if (_clockHourEl){
    const [x, y] = polarToXY(((h % 12) + m / 60) * 30, 24);
    _clockHourEl.setAttribute('x2', x); _clockHourEl.setAttribute('y2', y);
  }
  if (_clockMinEl){
    const [x, y] = polarToXY(m * 6, 32);
    _clockMinEl.setAttribute('x2', x); _clockMinEl.setAttribute('y2', y);
  }
  if (_clockTextEl) _clockTextEl.textContent = timeStr;
  clockWidget.title = timeStr;
}

/* 时钟：对时脉冲（一圈光晕）。class 留给无 GSAP 的兜底，动画交给动效层 */
function pulseClock(){
  clockWidget.classList.remove('pulse');
  void clockWidget.offsetWidth;
  clockWidget.classList.add('pulse');
  MO.clockPulse();
  sfx('clock');
}
function shakeClock(){
  clockWidget.classList.remove('shake');
  void clockWidget.offsetWidth;
  clockWidget.classList.add('shake');
  MO.clockShake();
  setTimeout(() => clockWidget.classList.remove('shake'), 700);
}

/* =========================================================
   v1.8 · N2 阅读统计（手记）
   ---------------------------------------------------------
   口径写死（避免漂移）：
     字数 = 渲染出的纯文本字符数累加（同节点重复进入重复计）
     时长 = 前台活跃秒：view!=='title'（正文/结局屏都算）且 !document.hidden 才 +1000ms
     byDay ≤ 400 天（超出删最早）
   ========================================================= */
function freshStats(){
  return {
    firstAt: Date.now(), lastAt: Date.now(),
    ms: 0, chars: 0, nodes: 0, choices: 0,
    byHour: {}, byNight: {}, byDay: {}
  };
}

function pad2(n){ return (n < 10 ? '0' : '') + n; }

function statDayKey(d){
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* byDay 上限 400 天：超出删最早的键（键是 YYYY-MM-DD，可直接字典序） */
function trimByDay(st){
  const keys = Object.keys(st.byDay || {});
  if (keys.length <= 400) return;
  keys.sort();
  keys.slice(0, keys.length - 400).forEach(k => { delete st.byDay[k]; });
}

function statTick(kind, n, nightId){
  if (!S) return;
  if (!S.stats || typeof S.stats !== 'object') S.stats = freshStats();
  const st = S.stats;
  st.lastAt = Date.now();

  if (kind === 'node'){
    const chars = Math.max(0, Number(n) || 0);
    st.nodes += 1;
    st.chars += chars;
    const dk = statDayKey(new Date());
    const isNewDay = !st.byDay[dk];
    const day = st.byDay[dk] || (st.byDay[dk] = { ms: 0, chars: 0 });
    day.chars += chars;
    const nb = st.byNight[nightId] || (st.byNight[nightId] = { ms: 0, nodes: 0 });
    nb.nodes += 1;
    if (isNewDay) trimByDay(st);
  } else if (kind === 'choice'){
    st.choices += 1;
  }
}

/* 由 1s 定时器调用：只在前台正文里计时（切后台 / 开面板 / 标题屏都不计） */
function statTimeTick(){
  /* 只算「真的在看正文」的秒：切后台 / 面板盖着 / 标题屏一律不计（结局屏同样在阅读，计） */
  if (!S || view === 'title' || document.hidden || panel) return;
  if (!S.stats || typeof S.stats !== 'object') S.stats = freshStats();
  const st = S.stats;
  const d = new Date();
  const nowMs = d.getTime();
  st.ms += 1000;
  st.lastAt = nowMs;

  const hk = String(d.getHours());
  st.byHour[hk] = (st.byHour[hk] || 0) + 1000;

  const nb = st.byNight[S.currentNight] || (st.byNight[S.currentNight] = { ms: 0, nodes: 0 });
  nb.ms += 1000;

  const dk = statDayKey(d);
  const isNewDay = !st.byDay[dk];
  const day = st.byDay[dk] || (st.byDay[dk] = { ms: 0, chars: 0 });
  day.ms += 1000;
  if (isNewDay) trimByDay(st);
}

/* 纯函数：数字 / 时长（报告页与诊断共用） */
function formatNum(n){
  const v = Math.max(0, Math.round(Number(n) || 0));
  if (v >= 10000) return (v / 10000).toFixed(1).replace(/\.0$/, '') + ' 万';
  return String(v);
}

function formatDuration(ms){
  const total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return h + ' 时 ' + m + ' 分';
  if (m) return m + ' 分 ' + s + ' 秒';
  return s + ' 秒';
}

function statsHTML(){
  const st = (S && S.stats) || freshStats();
  const empty = st.nodes === 0 && st.ms < 1000;

  if (empty){
    return `
  <div class="panel stats-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('book')}手 记</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>
      <div class="ng-empty"><b>还 没 有 脚 印</b><span>读 一 会 儿 · 这 里 就 会 有 数 字</span></div>
    </div>
  </div>`;
  }

  /* 最常时段：并列时取更晚的小时 */
  let bestHour = null, bestMs = -1;
  Object.keys(st.byHour || {}).forEach(h => {
    const v = st.byHour[h];
    if (v > bestMs || (v === bestMs && bestHour !== null && Number(h) > Number(bestHour))){
      bestMs = v; bestHour = h;
    }
  });

  /* 最长一夜 */
  let topNight = null, topNightMs = -1;
  Object.keys(st.byNight || {}).forEach(id => {
    const v = (st.byNight[id] || {}).ms || 0;
    if (v > topNightMs){ topNightMs = v; topNight = id; }
  });
  const topNightName = topNight ? nightNameOf(topNight) : '—';

  /* 年度回顾：按 byDay 的月份聚合（当前自然年） */
  const year = new Date().getFullYear();
  const months = new Array(12).fill(0);
  Object.keys(st.byDay || {}).forEach(k => {
    const y = Number(k.slice(0, 4));
    if (y !== year) return;
    const m = Number(k.slice(5, 7));
    if (m >= 1 && m <= 12) months[m - 1] += (st.byDay[k].ms || 0) + (st.byDay[k].chars || 0) * 40;
  });
  const maxM = Math.max.apply(null, months.concat([1]));
  const bars = months.map((v, i) => `
    <div class="stat-bar" title="${i + 1} 月">
      <i style="--v:${(v / maxM).toFixed(3)}"></i><span>${i + 1}</span>
    </div>`).join('');

  /* v5.0 · 解锁率：结局 / 成就 / 夜晚 / 故事。
     数据全部来自内存里已有的状态与配置，不新增存储、不写盘。 */
  let unlockRows = '';
  try {
    const cfg  = CFG || {};
    const memT = ((cfg.memories || []).length) || 0;
    const achT = ((cfg.achievements || []).length) || 0;
    const nitT = ((cfg.nights || []).length) || 0;
    const gotMem = Array.isArray(S.seenMemories) ? S.seenMemories.length : 0;
    const gotAch = Array.isArray(S.achievements) ? S.achievements.length : 0;
    const gotNit = Array.isArray(S.unlockedNights) ? S.unlockedNights.length : 0;

    /* 故事数：清单两组的文件数 + 主故事恒有的 1 篇；读过数看回看里出现过的故事 */
    let storyT = 0, storyGot = 0;
    const L = window.NIGHTINGALE_LIST;
    if (L && L.groups){
      const g = L.groups;
      storyT = 1 + (((g.memory || {}).files || []).length) + (((g.archive || {}).files || []).length);
    }
    if (Array.isArray(S._log)){
      const seenKeys = {};
      S._log.forEach(e => { if (e && e.n) seenKeys[String(e.n)] = 1; });
      storyGot = Math.min(storyT, Object.keys(seenKeys).length);
    }

    const row = (label, got, total) => {
      if (!total) return '';
      const pct = Math.min(100, Math.round(got / total * 100));
      return `<div class="unlock-row">
        <span class="unlock-label">${label}</span>
        <span class="unlock-bar"><i style="width:${pct}%"></i></span>
        <span class="unlock-num">${got} / ${total}</span>
      </div>`;
    };
    const rows = [row('故事', storyGot, storyT), row('结局', gotMem, memT),
                  row('成就', gotAch, achT), row('夜晚', gotNit, nitT)].filter(Boolean).join('');
    if (rows){
      const all = [ [gotMem, memT], [gotAch, achT], [gotNit, nitT], [storyGot, storyT] ]
        .filter(p => p[1] > 0);
      const sumT = all.reduce((a, p) => a + p[1], 0);
      const sumG = all.reduce((a, p) => a + p[0], 0);
      const allPct = sumT ? Math.round(sumG / sumT * 100) : 0;
      unlockRows = `
      <h3 class="stat-sec">解 锁 进 度</h3>
      <div class="unlock-wrap">
        <div class="unlock-total"><b>${allPct}<small>%</small></b><span>总 解 锁 率</span></div>
        <div class="unlock-list">${rows}</div>
      </div>`;
    }
  } catch (e){}

  return `
  <div class="panel stats-panel">
    <div class="panel-inner">
      <div class="panel-head">
        <h2>${ICON('book')}手 记</h2>
        <button class="icon-btn" data-act="close-panel">关 闭${ICON('x')}</button>
      </div>

      <div class="stat-grid">
        <div class="ng-card stat-card"><b>${formatNum(st.chars)}</b><span>读 过 的 字</span></div>
        <div class="ng-card stat-card"><b>${formatDuration(st.ms)}</b><span>停 留 的 时 间</span></div>
        <div class="ng-card stat-card"><b>${formatNum(st.choices)}</b><span>做 过 的 选 择</span></div>
        <div class="ng-card stat-card"><b>${bestHour === null ? '—' : bestHour + ' 点'}</b><span>最 常 出 现 的 时 刻</span></div>
        <div class="ng-card stat-card"><b>${formatNum(st.nodes)}</b><span>走 过 的 段 落</span></div>
        <div class="ng-card stat-card"><b>${topNightName}</b><span>最 长 的 一 夜</span></div>
      </div>

      ${unlockRows}

      <h3 class="stat-sec">今 年 的 脚 印 · ${year}</h3>
      <div class="stat-bars">${bars}</div>

      <p class="panel-tip">第 一 次 翻 开 是 ${formatTime(st.firstAt)} · 最 近 一 次 是 ${formatTime(st.lastAt)}</p>
      <p class="panel-tip">统 计 只 存 在 本 机 · 换 设 备 不 会 带 走</p>
    </div>
  </div>`;
}
