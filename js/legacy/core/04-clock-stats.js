/* ng-es5 0071848cf142a9b1 */
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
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
var clockBase = null; // 对时起点（当日分钟数 0-1439）；null 表示走系统真实时间
var clockAnchor = null; // 起点对应的真实时刻
var clockAnchorCfg = null; // 对时所属的故事，切换故事时回落到该故事的预定起点
var clockBaseKey = null; // 已对时的节点（'夜id:节点id'），避免同一节点重复对时

function polarToXY(deg, len) {
  var rad = (deg - 90) * Math.PI / 180;
  return [(50 + len * Math.cos(rad)).toFixed(2), (50 + len * Math.sin(rad)).toFixed(2)];
}
function parseClockTime(str) {
  var m = /^(\d{1,2}):(\d{2})$/.exec(str || '');
  if (!m) return null;
  var h = parseInt(m[1], 10),
    min = parseInt(m[2], 10);
  return h > 23 || min > 59 ? null : h * 60 + min;
}

/* 对时：把时钟拨到 min 分钟，之后随真实时间继续走 */
function setClockBase(min) {
  clockBase = min;
  clockAnchor = Date.now();
  clockAnchorCfg = CFG;
}

/* 重置：丢弃对时，回落到故事的 features.clockTime（没有则走系统时间）。
   开始新一夜 / 重开本夜 / 切换存档时调用 —— 实现"过一夜时钟回原点" */
function resetClock() {
  clockBase = null;
  clockBaseKey = null;
  clockAnchor = null;
  clockAnchorCfg = null;
}
var _lastClockStr = '';
var _clockHourEl = null,
  _clockMinEl = null,
  _clockTextEl = null,
  _clockHostRef = null;

/* 时钟：优先剧情时间（节点 / 故事预定起点，随真实时间向后走），否则走系统时间 */
function updateClock() {
  if (document.hidden) return;
  var feat = CFG && CFG.settings && CFG.settings.features || {};
  var fixed = parseClockTime(feat.clockTime);
  var totalMin;
  if (clockAnchorCfg !== CFG) {
    // 换了故事（或刚被重置）：回到本故事的预定起点
    if (fixed !== null) setClockBase(fixed);else {
      clockBase = null;
      clockAnchorCfg = CFG;
    }
    _lastClockStr = '';
  }
  if (clockBase !== null) {
    totalMin = clockBase + Math.floor((Date.now() - clockAnchor) / 60000);
  } else {
    var now = new Date();
    totalMin = now.getHours() * 60 + now.getMinutes();
  }
  totalMin = (totalMin % 1440 + 1440) % 1440;
  var h = Math.floor(totalMin / 60),
    m = totalMin % 60;
  var timeStr = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  if (timeStr === _lastClockStr && _clockHostRef === clockWidget) return;
  _lastClockStr = timeStr;
  if (_clockHostRef !== clockWidget) {
    _clockHostRef = clockWidget;
    _clockHourEl = clockWidget.querySelector('.clock-hour');
    _clockMinEl = clockWidget.querySelector('.clock-minute');
    _clockTextEl = clockWidget.querySelector('.clock-time');
  }
  if (_clockHourEl) {
    var _polarToXY = polarToXY((h % 12 + m / 60) * 30, 24),
      _polarToXY2 = _slicedToArray(_polarToXY, 2),
      x = _polarToXY2[0],
      y = _polarToXY2[1];
    _clockHourEl.setAttribute('x2', x);
    _clockHourEl.setAttribute('y2', y);
  }
  if (_clockMinEl) {
    var _polarToXY3 = polarToXY(m * 6, 32),
      _polarToXY4 = _slicedToArray(_polarToXY3, 2),
      _x = _polarToXY4[0],
      _y = _polarToXY4[1];
    _clockMinEl.setAttribute('x2', _x);
    _clockMinEl.setAttribute('y2', _y);
  }
  if (_clockTextEl) _clockTextEl.textContent = timeStr;
  clockWidget.title = timeStr;
}

/* 时钟：对时脉冲（一圈光晕）。class 留给无 GSAP 的兜底，动画交给动效层 */
function pulseClock() {
  clockWidget.classList.remove('pulse');
  void clockWidget.offsetWidth;
  clockWidget.classList.add('pulse');
  MO.clockPulse();
  sfx('clock');
}
function shakeClock() {
  clockWidget.classList.remove('shake');
  void clockWidget.offsetWidth;
  clockWidget.classList.add('shake');
  MO.clockShake();
  setTimeout(function () {
    return clockWidget.classList.remove('shake');
  }, 700);
}

/* =========================================================
   v1.8 · N2 阅读统计（手记）
   ---------------------------------------------------------
   口径写死（避免漂移）：
     字数 = 渲染出的纯文本字符数累加（同节点重复进入重复计）
     时长 = 前台活跃秒：view!=='title'（正文/结局屏都算）且 !document.hidden 才 +1000ms
     byDay ≤ 400 天（超出删最早）
   ========================================================= */
function freshStats() {
  return {
    firstAt: Date.now(),
    lastAt: Date.now(),
    ms: 0,
    chars: 0,
    nodes: 0,
    choices: 0,
    byHour: {},
    byNight: {},
    byDay: {}
  };
}
function pad2(n) {
  return (n < 10 ? '0' : '') + n;
}
function statDayKey(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

/* byDay 上限 400 天：超出删最早的键（键是 YYYY-MM-DD，可直接字典序） */
function trimByDay(st) {
  var keys = Object.keys(st.byDay || {});
  if (keys.length <= 400) return;
  keys.sort();
  keys.slice(0, keys.length - 400).forEach(function (k) {
    delete st.byDay[k];
  });
}
function statTick(kind, n, nightId) {
  if (!S) return;
  if (!S.stats || typeof S.stats !== 'object') S.stats = freshStats();
  var st = S.stats;
  st.lastAt = Date.now();
  if (kind === 'node') {
    var chars = Math.max(0, Number(n) || 0);
    st.nodes += 1;
    st.chars += chars;
    var dk = statDayKey(new Date());
    var isNewDay = !st.byDay[dk];
    var day = st.byDay[dk] || (st.byDay[dk] = {
      ms: 0,
      chars: 0
    });
    day.chars += chars;
    var nb = st.byNight[nightId] || (st.byNight[nightId] = {
      ms: 0,
      nodes: 0
    });
    nb.nodes += 1;
    if (isNewDay) trimByDay(st);
  } else if (kind === 'choice') {
    st.choices += 1;
  }
}

/* 由 1s 定时器调用：只在前台正文里计时（切后台 / 开面板 / 标题屏都不计） */
function statTimeTick() {
  /* 只算「真的在看正文」的秒：切后台 / 面板盖着 / 标题屏一律不计（结局屏同样在阅读，计） */
  if (!S || view === 'title' || document.hidden || panel) return;
  if (!S.stats || typeof S.stats !== 'object') S.stats = freshStats();
  var st = S.stats;
  var d = new Date();
  var nowMs = d.getTime();
  st.ms += 1000;
  st.lastAt = nowMs;
  var hk = String(d.getHours());
  st.byHour[hk] = (st.byHour[hk] || 0) + 1000;
  var nb = st.byNight[S.currentNight] || (st.byNight[S.currentNight] = {
    ms: 0,
    nodes: 0
  });
  nb.ms += 1000;
  var dk = statDayKey(d);
  var isNewDay = !st.byDay[dk];
  var day = st.byDay[dk] || (st.byDay[dk] = {
    ms: 0,
    chars: 0
  });
  day.ms += 1000;
  if (isNewDay) trimByDay(st);
}

/* 纯函数：数字 / 时长（报告页与诊断共用） */
function formatNum(n) {
  var v = Math.max(0, Math.round(Number(n) || 0));
  if (v >= 10000) return (v / 10000).toFixed(1).replace(/\.0$/, '') + ' 万';
  return String(v);
}
function formatDuration(ms) {
  var total = Math.max(0, Math.round((Number(ms) || 0) / 1000));
  var h = Math.floor(total / 3600);
  var m = Math.floor(total % 3600 / 60);
  var s = total % 60;
  if (h) return h + ' 时 ' + m + ' 分';
  if (m) return m + ' 分 ' + s + ' 秒';
  return s + ' 秒';
}
function statsHTML() {
  var st = S && S.stats || freshStats();
  var empty = st.nodes === 0 && st.ms < 1000;
  if (empty) {
    return "\n  <div class=\"panel stats-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('book'), "\u624B \u8BB0</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <div class=\"ng-empty\"><b>\u8FD8 \u6CA1 \u6709 \u811A \u5370</b><span>\u8BFB \u4E00 \u4F1A \u513F \xB7 \u8FD9 \u91CC \u5C31 \u4F1A \u6709 \u6570 \u5B57</span></div>\n    </div>\n  </div>");
  }

  /* 最常时段：并列时取更晚的小时 */
  var bestHour = null,
    bestMs = -1;
  Object.keys(st.byHour || {}).forEach(function (h) {
    var v = st.byHour[h];
    if (v > bestMs || v === bestMs && bestHour !== null && Number(h) > Number(bestHour)) {
      bestMs = v;
      bestHour = h;
    }
  });

  /* 最长一夜 */
  var topNight = null,
    topNightMs = -1;
  Object.keys(st.byNight || {}).forEach(function (id) {
    var v = (st.byNight[id] || {}).ms || 0;
    if (v > topNightMs) {
      topNightMs = v;
      topNight = id;
    }
  });
  var topNightName = topNight ? nightNameOf(topNight) : '—';

  /* 年度回顾：按 byDay 的月份聚合（当前自然年） */
  var year = new Date().getFullYear();
  var months = new Array(12).fill(0);
  Object.keys(st.byDay || {}).forEach(function (k) {
    var y = Number(k.slice(0, 4));
    if (y !== year) return;
    var m = Number(k.slice(5, 7));
    if (m >= 1 && m <= 12) months[m - 1] += (st.byDay[k].ms || 0) + (st.byDay[k].chars || 0) * 40;
  });
  var maxM = Math.max.apply(null, months.concat([1]));
  var bars = months.map(function (v, i) {
    return "\n    <div class=\"stat-bar\" title=\"".concat(i + 1, " \u6708\">\n      <i style=\"--v:").concat((v / maxM).toFixed(3), "\"></i><span>").concat(i + 1, "</span>\n    </div>");
  }).join('');

  /* v5.0 · 解锁率：结局 / 成就 / 夜晚 / 故事。
     数据全部来自内存里已有的状态与配置，不新增存储、不写盘。 */
  var unlockRows = '';
  try {
    var cfg = CFG || {};
    var memT = (cfg.memories || []).length || 0;
    var achT = (cfg.achievements || []).length || 0;
    var nitT = (cfg.nights || []).length || 0;
    var gotMem = Array.isArray(S.seenMemories) ? S.seenMemories.length : 0;
    var gotAch = Array.isArray(S.achievements) ? S.achievements.length : 0;
    var gotNit = Array.isArray(S.unlockedNights) ? S.unlockedNights.length : 0;

    /* 故事数：清单两组的文件数 + 主故事恒有的 1 篇；读过数看回看里出现过的故事 */
    var storyT = 0,
      storyGot = 0;
    var L = window.NIGHTINGALE_LIST;
    if (L && L.groups) {
      var g = L.groups;
      storyT = 1 + ((g.memory || {}).files || []).length + ((g.archive || {}).files || []).length;
    }
    if (Array.isArray(S._log)) {
      var seenKeys = {};
      S._log.forEach(function (e) {
        if (e && e.n) seenKeys[String(e.n)] = 1;
      });
      storyGot = Math.min(storyT, Object.keys(seenKeys).length);
    }
    var row = function row(label, got, total) {
      if (!total) return '';
      var pct = Math.min(100, Math.round(got / total * 100));
      return "<div class=\"unlock-row\">\n        <span class=\"unlock-label\">".concat(label, "</span>\n        <span class=\"unlock-bar\"><i style=\"width:").concat(pct, "%\"></i></span>\n        <span class=\"unlock-num\">").concat(got, " / ").concat(total, "</span>\n      </div>");
    };
    var rows = [row('故事', storyGot, storyT), row('结局', gotMem, memT), row('成就', gotAch, achT), row('夜晚', gotNit, nitT)].filter(Boolean).join('');
    if (rows) {
      var all = [[gotMem, memT], [gotAch, achT], [gotNit, nitT], [storyGot, storyT]].filter(function (p) {
        return p[1] > 0;
      });
      var sumT = all.reduce(function (a, p) {
        return a + p[1];
      }, 0);
      var sumG = all.reduce(function (a, p) {
        return a + p[0];
      }, 0);
      var allPct = sumT ? Math.round(sumG / sumT * 100) : 0;
      unlockRows = "\n      <h3 class=\"stat-sec\">\u89E3 \u9501 \u8FDB \u5EA6</h3>\n      <div class=\"unlock-wrap\">\n        <div class=\"unlock-total\"><b>".concat(allPct, "<small>%</small></b><span>\u603B \u89E3 \u9501 \u7387</span></div>\n        <div class=\"unlock-list\">").concat(rows, "</div>\n      </div>");
    }
  } catch (e) {}
  return "\n  <div class=\"panel stats-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('book'), "\u624B \u8BB0</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n\n      <div class=\"stat-grid\">\n        <div class=\"ng-card stat-card\"><b>").concat(formatNum(st.chars), "</b><span>\u8BFB \u8FC7 \u7684 \u5B57</span></div>\n        <div class=\"ng-card stat-card\"><b>").concat(formatDuration(st.ms), "</b><span>\u505C \u7559 \u7684 \u65F6 \u95F4</span></div>\n        <div class=\"ng-card stat-card\"><b>").concat(formatNum(st.choices), "</b><span>\u505A \u8FC7 \u7684 \u9009 \u62E9</span></div>\n        <div class=\"ng-card stat-card\"><b>").concat(bestHour === null ? '—' : bestHour + ' 点', "</b><span>\u6700 \u5E38 \u51FA \u73B0 \u7684 \u65F6 \u523B</span></div>\n        <div class=\"ng-card stat-card\"><b>").concat(formatNum(st.nodes), "</b><span>\u8D70 \u8FC7 \u7684 \u6BB5 \u843D</span></div>\n        <div class=\"ng-card stat-card\"><b>").concat(topNightName, "</b><span>\u6700 \u957F \u7684 \u4E00 \u591C</span></div>\n      </div>\n\n      ").concat(unlockRows, "\n\n      <h3 class=\"stat-sec\">\u4ECA \u5E74 \u7684 \u811A \u5370 \xB7 ").concat(year, "</h3>\n      <div class=\"stat-bars\">").concat(bars, "</div>\n\n      <p class=\"panel-tip\">\u7B2C \u4E00 \u6B21 \u7FFB \u5F00 \u662F ").concat(formatTime(st.firstAt), " \xB7 \u6700 \u8FD1 \u4E00 \u6B21 \u662F ").concat(formatTime(st.lastAt), "</p>\n      <p class=\"panel-tip\">\u7EDF \u8BA1 \u53EA \u5B58 \u5728 \u672C \u673A \xB7 \u6362 \u8BBE \u5907 \u4E0D \u4F1A \u5E26 \u8D70</p>\n    </div>\n  </div>");
}
