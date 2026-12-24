/* ng-es5 2aae67b489d74205 */
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(typeof e + " is not iterable"); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 01-foundation.js
   常量 · 全局状态 · 工具 · 故事脚本加载 · 清单 · 槽位 · 迁移
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 1–1230 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */
/* =========================================================
   《夜莺》引擎 · 预制故事扫描版
   ========================================================= */

var SAVE_PREFIX = 'nightingale.save.';
var CURRENT_SLOT_KEY = 'nightingale.currentSlot';
var NOTICE_SEEN_KEY = 'nightingale.noticeSeen.v1';
var DEFAULT_STORY = './nightingale.config.js';

/* =========================================================
   v4.6 · 运行时异常簿
   ---------------------------------------------------------
   诊断中心要能回答「刚才是不是有东西悄悄炸了」。
   这一段必须是全包最早执行的代码之一 —— 放晚一步，boot 阶段的
   异常就漏了（而那正是「进去以后就坏了」最常见的位置）。

   只留最近 40 条，字段固定，复制报告时按行拼出去。
   resource 类（脚本/图片 404）单独分型：它们的 e.message 是空的，
   不区分就会变成一屏「unknown」。
   ========================================================= */
window.NGErrors = window.NGErrors || [];
(function () {
  function push(rec) {
    try {
      var a = window.NGErrors;
      a.push(rec);
      while (a.length > 40) a.shift();
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (!e) return;
    var tgt = e.target;
    if (tgt && tgt !== window && tgt.tagName) {
      push({
        type: 'resource',
        at: Date.now(),
        message: '资源没加载：' + String(tgt.tagName).toLowerCase() + (tgt.src ? ' ' + String(tgt.src).split('/').pop() : tgt.href ? ' ' + String(tgt.href).split('/').pop() : ''),
        source: '',
        line: 0,
        col: 0,
        stack: ''
      });
      return;
    }
    push({
      type: 'error',
      at: Date.now(),
      message: String(e.message || e.error && e.error.message || 'unknown'),
      source: String(e.filename || '').split('/').pop(),
      line: e.lineno || 0,
      col: e.colno || 0,
      stack: String(e.error && e.error.stack || '').slice(0, 400)
    });
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    push({
      type: 'reject',
      at: Date.now(),
      message: String(r && (r.message || r) || 'unknown'),
      source: '',
      line: 0,
      col: 0,
      stack: String(r && r.stack || '').slice(0, 400)
    });
  });
})();

/* =========================================================
   v1.8 · 清单 / 扫描常量（唯一维护点，改这里即可）
   ========================================================= */
var LIST_VERSION = '1.9'; // 清单版本（不等于此值时只记 info）
var LIST_FILE = './stories.list.js'; // 清单位置：根目录，与入口同层
/* 目录约定：group = 面板分组，dir = 目录前缀，prefix = 文件名前缀（story1.js / stoy1.js） */
var SCAN_DIRS = [{
  group: 'memory',
  dir: './memory/',
  prefix: 'story',
  label: '记 忆'
}, {
  group: 'archive',
  dir: './archive/',
  prefix: 'stoy',
  label: '故 事'
}];
/* 序号探测边界：M=2 断号容忍（story1/3/5 可达，story1/4 只出 story1） */
var SCAN_LIMIT = {
  start: 1,
  // 起始序号
  max: 99,
  // 硬上限
  missStop: 2,
  // 连续未命中阈值
  probeTimeout: 1200,
  // 单个探测超时（超时按未命中）
  budget: 3000 // 单次扫描总预算
};
var SCAN_LOAD_CONCURRENCY = 4; // 逐条加载并发数
var MIGRATE_KEY = 'nightingale.migrate.v18'; // 槽位 id 迁移标记（只写一次）

var CFG = null;
var initialCFG = null;
var view = 'title';
var panel = null;
var panelBack = null; // 面板返回层：从「菜单」点进「设置」后，关闭时退回菜单
var panelBackDeep = null; // v7.7：从「设置」再进「信箱 / 导览」时，暂存设置自己的返回层
var S = null;
var currentThemeId = 'default';
var lastVibeCheck = ''; // 「震动自检」上次的结果：面板重建后不再被清掉

/* 进入游戏时的检测报告（见 showEntryReport）——
   引擎自己抓到的问题 + debug.js 时间线里的错误；点「开始 / 继续」时
   只要攒到了内容就先摆出来给玩家看，看完照常进游戏 */
var entryIssues = [];
var entryReportAt = 0; // debug.js 时间线游标：只报「上次之后」的新问题
var lastEntryReport = null; // 最近一次收集到的报告：随时能从「设置」里再看一遍

/* 记一条「该让玩家看见」的问题（不依赖 debug.js，缺了也照样能报）
   v1.8：第三个参数 opts 可选 —— { code, level, hint }
     · 旧调用（1–2 个参数）行为完全不变
     · 同时写进诊断中心的 DIAG_STATE.issues（统一入口，见 §B6.6） */
function noteEntryIssue(reason, detail, opts) {
  var text = String(reason || '未知问题');
  var det = String(detail || '');
  entryIssues.push({
    reason: text,
    detail: det
  });
  var o = opts || {};
  try {
    if (typeof DIAG_STATE !== 'undefined' && DIAG_STATE && Array.isArray(DIAG_STATE.issues)) {
      DIAG_STATE.issues.push({
        code: o.code || 'ENTRY_ISSUE',
        level: o.level || 'warn',
        title: text,
        why: det,
        todo: o.hint || '',
        detail: det,
        source: 'engine',
        at: Date.now()
      });
    }
  } catch (e) {/* 早于 DIAG_STATE 初始化（理论上不会发生）：只进 entryIssues */}
}
var SAVE_SLOTS = [];
var STORY_SLOTS = []; // 「故事」分类的自动扫描槽位（配置 storyFiles → 每个存在的文件一张牌）
var currentSlotId = null;
var currentStoryFile = DEFAULT_STORY;
var archiveTab = 'memory'; // 「存档」面板分类：memory=记忆 / story=故事（预留）
/* v1.8 · B6 转场去重：上一屏的夜 id / 结局 key（重复渲染同一屏不重播 2s 转场） */
var lastNightId = null;
var lastEndingKey = '';

/* =========================================================
   动效门面（js/motion.js）
   ---------------------------------------------------------
   引擎只通过 MO.* 调用动效，不直接碰 GSAP / tsParticles。
   动效层文件若整个缺失，下面这套空实现顶上 —— 剧情永远能跑完。
   （每个方法都是「缺席即无害」的，所以调用处不需要到处判空）
   ========================================================= */
var MO = window.NGMotion || {
  gsap: false,
  reduce: false,
  busy: false,
  enterApp: function enterApp() {},
  enterScreen: function enterScreen() {},
  enterTitle: function enterTitle() {},
  enterGame: function enterGame() {},
  enterEnding: function enterEnding() {},
  enterPanel: function enterPanel() {},
  leavePanel: function leavePanel(_el, done) {
    if (done) done();
  },
  enterChoices: function enterChoices() {},
  enterList: function enterList() {},
  enterDeck: function enterDeck() {},
  setScene: function setScene() {},
  setBackground: function setBackground() {},
  refreshBackground: function refreshBackground() {},
  morphVars: function morphVars() {},
  /* v1.8（T3/T2/T5）：动效层缺席时同样「缺席即无害」 */pointer: function pointer() {
    return {
      x: 0,
      y: 0
    };
  },
  crossFadeFog: function crossFadeFog() {
    return null;
  },
  sceneShift: function sceneShift() {},
  ringFill: function ringFill(el, pct) {
    if (el) {
      var C = 226.19;
      el.style.strokeDasharray = String(C);
      el.style.strokeDashoffset = String(C - C * Math.max(0, Math.min(100, Number(pct) || 0)) / 100);
    }
  },
  achFlip: function achFlip() {},
  popIn: function popIn(el) {
    if (el) el.style.opacity = '1';
  },
  popOut: function popOut(el, a, b) {
    var done = typeof a === 'function' ? a : b;
    if (el) el.style.opacity = '0';
    if (done) done();
  },
  mapPulse: function mapPulse() {},
  bump: function bump() {},
  clockPulse: function clockPulse() {},
  clockShake: function clockShake() {},
  killOf: function killOf() {},
  splitReveal: function splitReveal() {},
  toastIn: function toastIn(el) {
    if (el) el.style.opacity = '1';
  },
  toastOut: function toastOut(el, done) {
    if (el) el.style.opacity = '0';
    if (done) done();
  },
  hotspotLive: function hotspotLive(el) {
    if (el) el.style.opacity = '.45';
  },
  hotspotUse: function hotspotUse(el) {
    if (el) {
      el.style.opacity = '.16';
      el.style.pointerEvents = 'none';
    }
  },
  bubbleIn: function bubbleIn(box) {
    if (box) box.classList.add('show');
  },
  bubbleOut: function bubbleOut(box, done) {
    if (!box) {
      if (done) done();
      return;
    }
    box.classList.remove('show');
    setTimeout(function () {
      if (done) done();
    }, 700);
  },
  veil: function veil(fn) {
    if (typeof fn === 'function') fn();
  },
  release: function release() {},
  /* v1.7 设置折叠分栏：动效层整体缺失时的直落终态等价实现 */foldSection: function foldSection(body, open, done) {
    if (body) {
      if (open) body.removeAttribute('hidden');else body.setAttribute('hidden', '');
    }
    if (done) done();
  },
  foldReset: function foldReset(body, open) {
    if (!body) return;
    if (open) body.removeAttribute('hidden');else body.setAttribute('hidden', '');
  },
  ticker: function ticker(fn) {
    var dead = false;
    var _loop = function loop(t) {
      if (dead) return;
      fn(t);
      requestAnimationFrame(_loop);
    };
    requestAnimationFrame(_loop);
    return function () {
      dead = true;
    };
  }
};

/* 过场幕布期间：忽略重复点击（幕布 ~0.9s，挡住手快的人连点两次「开始」） */
function motionBusy() {
  return !!(window.NGMotion && window.NGMotion.busy);
}

/* =========================================================
   标题自适应（v4.1）
   ---------------------------------------------------------
   标题页与开屏的标题字号都是写死的 clamp() —— 那是按两个字的
   《夜莺》调的。标题一旦变长（换故事 / 改标题，三个字以上），
   文字就会顶出屏幕两侧；而且那块溢出的渐变字层在手机上会被
   反复重新栅格化，看起来就是「一直在闪」。

   做法：渲染完量一次「一行」的自然宽度，超宽就按比例缩字号；
   缩到下限仍放不下，交给 CSS 的 flex-wrap 折成两行 ——
   任何长度的标题都不会再出屏。

   调用点：
     · js/view/07-render-title.js 标题页渲染之后
     · js/splash.js 开屏挂载之后
     · 窗口尺寸 / 方向变化、字体就绪之后再量一次
   ========================================================= */
function fitTitle(el, opt) {
  if (!el) return;
  var o = opt || {};
  var floor = Number(o.min) > 0 ? Number(o.min) : 34;

  /* 可用宽度取「页面栏」的内容宽（.screen / .spl-veil），不是标题自己的盒子：
     标题一旦折行，它的父节点会被内容撑开 / 收窄，拿它当基准会越量越小。 */
  var avail = 0;
  var box = null;
  try {
    box = el.closest && el.closest(o.host || '.screen, .spl-veil') || el.parentNode;
  } catch (e) {
    box = el.parentNode;
  }
  if (box) {
    var bs = window.getComputedStyle ? window.getComputedStyle(box) : null;
    var pad = bs ? (parseFloat(bs.paddingLeft) || 0) + (parseFloat(bs.paddingRight) || 0) : 0;
    avail = (box.clientWidth || 0) - pad;
  }
  if (!(avail > 80)) avail = el.parentNode && el.parentNode.clientWidth || window.innerWidth;
  /* 留 2px 余量：字距的尾缝会让「刚好等于容器宽」的那一行折到下一行去 */
  avail = Math.max(80, avail - (Number(o.gutter) || 0) - 2);

  /* 先回到样式表给的基准字号；标题页那种 .34em 的大字距，字数一多就先收紧
     （四字 .26em / 五字 .20em / 六字以上 .14em）—— 排版上更规矩，
     字号也不至于被逼到很小。开屏标题本来没有字距，这一步自动跳过。 */
  el.style.fontSize = '';
  el.style.letterSpacing = '';
  el.style.textIndent = '';
  var kids = el.children;
  var n = kids.length;
  if (n > 3) {
    var cs0 = window.getComputedStyle ? window.getComputedStyle(el) : null;
    var ls = cs0 ? parseFloat(cs0.letterSpacing) : 0;
    if (ls > 1) {
      var em = n >= 6 ? .14 : n === 5 ? .20 : .26;
      el.style.letterSpacing = em + 'em';
      el.style.textIndent = em + 'em';
    }
  }

  /* 在「不折行 + 不压缩」的状态下量自然宽度。
     ⚠ 只设 flex-wrap:nowrap 不够：flex 子项默认 flex-shrink:1，会被压回去，
     量到的 scrollWidth 永远等于容器宽 —— 必须同时把子项的 flex 钉成 none。 */
  var saved = [];
  for (var i = 0; i < kids.length; i++) {
    saved.push([kids[i], kids[i].style.flex]);
    kids[i].style.flex = '0 0 auto';
  }
  el.style.flexWrap = 'nowrap';
  var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
  var base = cs ? parseFloat(cs.fontSize) : 0;
  if (base > 0) {
    var raw = el.scrollWidth;
    if (raw > avail + 0.5) {
      var size = Math.max(floor, base * avail / raw);
      el.style.fontSize = size.toFixed(2) + 'px';
      /* 字距 / 取整会带来几像素误差，再收两三次 */
      for (var _i = 0; _i < 3 && size > floor; _i++) {
        var w = el.scrollWidth;
        if (w <= avail + 0.5) break;
        size = Math.max(floor, size * avail / w * 0.995);
        el.style.fontSize = size.toFixed(2) + 'px';
      }
    }
  }

  /* 恢复：子项弹性交回 CSS，折行也交回 CSS（下限都放不下时才会真的折行） */
  for (var _i2 = 0; _i2 < saved.length; _i2++) saved[_i2][0].style.flex = saved[_i2][1];
  el.style.flexWrap = '';
}

/* 窗口 / 方向变化后重新量一次（防抖：转屏会连发好几次 resize） */
var titleFitTimer = 0;
function fitTitlesSoon() {
  clearTimeout(titleFitTimer);
  titleFitTimer = setTimeout(function () {
    try {
      var t = document.querySelector('.title');
      if (t) fitTitle(t, {
        min: 32
      });
      var s = document.querySelector('.spl-title');
      if (s) fitTitle(s, {
        min: 40
      });
    } catch (e) {}
  }, 140);
}
try {
  window.addEventListener('resize', fitTitlesSoon);
  window.addEventListener('orientationchange', fitTitlesSoon);
  /* 字体就绪后再量一次：等宽 / 衬线回退字的宽度可能不一样 */
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(fitTitlesSoon, function () {});
  }
} catch (e) {}

/* =========================================================
   音效门面（js/sfx.js）
   ---------------------------------------------------------
   引擎只在「事件发生的那一刻」喊一嗓子，音色与音量全在音效层。
   音效层缺失 / 抛错 / 设备不支持 → 静默，剧情照常。
   事件名见 docs/story-spec.md §20。
   ========================================================= */
/* v4.3 · 面板盖着时为 true（由面板层置位）。
   只拦「打字链路」的声音：逐字 / 标点 / 段落 / 选项浮现 —— 这些在面板
   背后还会继续输出，玩家在设置里调音量时听得一清二楚。
   面板自己的 UI 音（toggle / tab / 开合）与试听不在此列，照常发声。 */
var PANEL_HOLD = false;
var PANEL_MUTE_EVENTS = {
  type: 1,
  punct: 1,
  comma: 1,
  para: 1,
  choice: 1,
  choices: 1
};
function sfx(name, opts) {
  try {
    if (PANEL_HOLD && PANEL_MUTE_EVENTS[name]) return;
    if (window.NGSfx && typeof window.NGSfx.play === 'function') window.NGSfx.play(name, opts);
  } catch (e) {}
}

/* 玩家设置（存档 settings.sfx / sfxVolume / sfxPack / sfxTone / sfxGain / bgm*）同步给音效层
   —— 音效层对「写坏了的值」一律兜底，所以这里不用校验，原样递过去即可 */
function sfxVolume() {
  var raw = S && S.settings ? S.settings.sfxVolume : undefined;
  var v = Number(raw);
  if (!Number.isFinite(v)) return 0.8;
  return Math.min(1, Math.max(0, v)); // 0 是合法值 = 静音
}
function bgmVolume() {
  var raw = S && S.settings ? S.settings.bgmVolume : undefined;
  if (raw === undefined || raw === null) return null; // null = 跟随音效音量（老存档）
  var v = Number(raw);
  if (!Number.isFinite(v)) return null;
  return Math.min(1, Math.max(0, v));
}
function syncSfx() {
  try {
    if (!window.NGSfx || typeof window.NGSfx.setUser !== 'function') return;
    var st = S && S.settings || {};
    window.NGSfx.setUser({
      on: !(st.sfx === false),
      volume: sfxVolume(),
      /* v1.6：音效方案 + 逐项音色 / 逐项音量 + BGM 独立音量 */
      pack: st.sfxPack || '',
      space: st.space || 'stereo',
      tones: st.sfxTone || {},
      gains: st.sfxGain || {},
      bgmVolume: st.bgmOn === false ? 0 : bgmVolume()
    });
  } catch (e) {}
  /* v5.1 · 环境音景：跟着存档 / 总开关一起收放（幂等，滑杆拖动时每帧调用也安全） */
  try {
    if (window.NGSfxAmbient && NGSfxAmbient.apply) NGSfxAmbient.apply();
  } catch (e) {}
}

/* 背景音乐场景：'title' / 'game' / 'ending' / null（停）。
   故事没写 bgm 就什么也不会发生（见 music/README.md） */
function storyBgm(scene) {
  try {
    if (window.NGSfx && typeof window.NGSfx.bgm === 'function') window.NGSfx.bgm(scene);
  } catch (e) {}
}

/* 逐字音：跟震动同一个节奏点，但开关/音量互相独立 */
function tickSfx(ch) {
  /* v1.8 · N4：朗读时静音打字音（设置里可关） */
  if (ttsSpeaking && ttsMuteType()) return;
  var c = ch || '';
  if (c && '。！？'.includes(c)) sfx('punct');else if (c && '—…，、；：'.includes(c)) sfx('comma');else sfx('type');
}

/* 面板 → 入场动效的档位（决定内容用什么错峰方式铺开） */
function panelMotionKind(name) {
  if (name === 'saves') return 'saves';
  if (name === 'settings') return 'settings';
  if (name === 'menu') return 'menu';
  return 'list';
}

/* =========================================================
   工具
   ========================================================= */
function normalizePath(p) {
  if (!p) return '';
  try {
    if (/^https?:\/\//i.test(p)) {
      var u = new URL(p);
      p = u.pathname;
    }
    p = p.replace(/[?#].*$/, '');
    p = p.replace(/^\.\//, '');
    p = p.replace(/^\//, '');
    return p;
  } catch (e) {
    return p;
  }
}
function hashString(s) {
  var h = 0;
  for (var i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i) | 0;
  }
  return Math.abs(h).toString(36);
}

/* ---------------------------------------------------------
   v1.8 · 槽位 id 稳定化
   ---------------------------------------------------------
   id 只取「文件名」，与所在目录无关：
     ./memory/story1.js 与 ./story1.js  →  同一个 id（story_xxxx）
   这样文件从根目录搬进 memory/ 之后，旧存档仍然挂得回去。
   （旧存档的 id 由 migrateSlotIds() 一次性迁移，见 §B2.6）
   --------------------------------------------------------- */
function basenameOf(p) {
  return String(p == null ? '' : p).replace(/[?#].*$/, '').replace(/^.*\//, '');
}
function slotIdOf(file) {
  return 'story_' + hashString(basenameOf(file));
}

/* 是否 file:// 协议（决定要不要给 <script> 拼 ?t=） */
function isFileProtocol() {
  try {
    return String(location.protocol || '').toLowerCase() === 'file:';
  } catch (e) {
    return false;
  }
}

/* =========================================================
   沙箱加载故事文件
   ========================================================= */
/* 故事配置缓存：避免每次切槽都重新加载 */
var STORY_CACHE = {};

/* 故事文件也支持注册式写法：
   (window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['./story1.js'] = { ... } */
function storyFromRegistry(file) {
  var reg = window.NIGHTINGALE_STORIES;
  if (!reg) return null;
  var key = Object.keys(reg).find(function (k) {
    return normalizePath(k) === normalizePath(file);
  });
  var cfg = key ? reg[key] : null;
  return cfg && cfg.meta && cfg.nights ? cfg : null;
}

/* =========================================================
   v1.8 §加载层 · 清单 / 序号探测 / 槽位（design-v1.8 §B2）
   ---------------------------------------------------------
   加载顺序（命中即止）：
     ① stories.list.js 清单 → ② 逐条加载 → ③ 单序号补探
     → ④ 目录序号续探 → ⑤ config 补充 → ⑥ 根目录直探
   任何一步失败都**不弹 toast、不 console.error**：问题只进 LIST_ISSUES，
   由「存档 › 灰色占位牌」和「设置 › 诊断中心」呈现（PRD §2.4）。
   ========================================================= */

/* 清单结构性问题（诊断中心数据源） */
var LIST_ISSUES = [];
/* normalizePath(file) → { reason, keyMismatch, actualKey, at }：最近一次加载的失败归因 */
var LOAD_INFO = {};

/* 加载屏文案（进度用；元素可能已被移除） */
function setLoadingText(text) {
  var el = document.getElementById('loadingText');
  if (el) el.textContent = text;
}

/* =========================================================
   v3.1 · 加载页的「低语」轮播
   ---------------------------------------------------------
   读取故事可能只有 0.6 秒，也可能（换了慢速存储）要两三秒。
   这段时间不该只转一个圈 —— 给几句和正文同气质的话，
   一句一句淡进来、淡出去，像有人在门外念。
   · 纯 opacity/transform，一次性定时器，加载页一摘就自己停
   · 与正文不共享任何文案，避免剧透
   ========================================================= */
var LOADING_LINES = ['灯 还 没 点 亮', '有 人 在 很 深 的 地 方 唱 歌', '第 七 夜 的 雨 还 没 停', '所 有 人 都 睡 着 了', '羽 毛 落 在 地 上 ， 是 红 的', '这 首 歌 没 有 结 尾', '你 听 ——', '天 亮 之 前 ， 别 回 头'];
var loadingQuoteTimer = 0;
function startLoadingWhispers() {
  var host = document.getElementById('loading');
  var el = document.getElementById('loadingQuote');
  if (!host || !el || loadingQuoteTimer) return;
  var i = 0;
  var _step = function step() {
    if (!document.body.contains(host)) {
      clearTimeout(loadingQuoteTimer);
      loadingQuoteTimer = 0;
      return;
    }
    el.classList.add('out');
    loadingQuoteTimer = setTimeout(function () {
      if (!document.body.contains(host)) {
        loadingQuoteTimer = 0;
        return;
      }
      i = (i + 1) % LOADING_LINES.length;
      el.textContent = LOADING_LINES[i];
      el.classList.remove('out');
      loadingQuoteTimer = setTimeout(_step, 2100);
    }, 520);
  };
  loadingQuoteTimer = setTimeout(_step, 2100);
}
function stopLoadingWhispers() {
  if (loadingQuoteTimer) {
    clearTimeout(loadingQuoteTimer);
    loadingQuoteTimer = 0;
  }
}
function safeParseJSON(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/* 把 [4,5,7] 折成「4、5、7」，[4,5,6,9] 折成「4–6、9」 */
function fmtOrders(list) {
  var arr = (list || []).slice().sort(function (a, b) {
    return a - b;
  });
  var out = [];
  var start = null,
    prev = null;
  arr.forEach(function (n) {
    if (start === null) {
      start = prev = n;
      return;
    }
    if (n === prev + 1) {
      prev = n;
      return;
    }
    out.push(start === prev ? String(start) : start + '–' + prev);
    start = prev = n;
  });
  if (start !== null) out.push(start === prev ? String(start) : start + '–' + prev);
  return out.join('、');
}

/* 记一条结构性问题：同 code + 同标题只记一次（刷新不重复堆叠） */
function noteListIssue(code, level, title, detail, extra) {
  var key = String(code) + '|' + String(title || '');
  var hit = LIST_ISSUES.find(function (it) {
    return it.key === key;
  });
  if (hit) {
    hit.count++;
    if (detail) hit.detail = detail;
    return hit;
  }
  var item = {
    key: key,
    code: String(code || 'UNKNOWN'),
    level: level || 'info',
    title: String(title || ''),
    detail: String(detail || ''),
    hint: extra && extra.hint || '',
    fix: extra && extra.fix || '',
    path: extra && extra.path || '',
    at: Date.now(),
    count: 1
  };
  LIST_ISSUES.push(item);
  return item;
}

/* 失败原因 → 人话 */
function reasonText(reason) {
  switch (reason) {
    case 'onerror':
      return '请求不到文件';
    case 'timeout':
      return '加载超时';
    case 'bad-content':
      return '文件在，但没有读出 meta / nights';
    case 'key-mismatch':
      return '第 1 行注册名与文件名不一致';
    case 'file-protocol':
      return 'file:// 下无法用 fetch 读取';
    default:
      return '未知原因';
  }
}

/* =========================================================
   底层：往 head 里插一个 <script>
   ---------------------------------------------------------
   opts.optional → 打 data-optional="1"，debug.js 只记流水，
   不进「进入时的检测报告」（清单 / 探测用到的全部走这条）。
   ========================================================= */
function loadScriptTag(src, opts) {
  opts = opts || {};
  var timeout = Number.isFinite(Number(opts.timeout)) ? Number(opts.timeout) : 4000;
  return new Promise(function (resolve) {
    var settled = false;
    var s = document.createElement('script');
    s.src = src;
    if (opts.optional) s.setAttribute('data-optional', '1');
    var finish = function finish(ok, reason) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      s.onload = null;
      s.onerror = null;
      resolve({
        ok: ok,
        reason: reason,
        el: s
      });
    };
    var timer = setTimeout(function () {
      return finish(false, 'timeout');
    }, timeout);
    s.onload = function () {
      return finish(true, 'script');
    };
    s.onerror = function () {
      return finish(false, 'onerror');
    };
    document.head.appendChild(s);
  });
}

/* 用 <script> 预加载故事文件（兼容 file:// 与服务器环境）
   opts.noQuery  → 不拼 ?t=（file:// 下带查询串会直接 onerror）
   opts.timeout  → 超时兜底（默认 4000ms，原来是无限等）
   opts.optional → <script> 打 data-optional="1"
   返回 { ok, cfg, reason:'script'|'onerror'|'timeout', keyMismatch } */
function loadStoryScript(_x, _x2) {
  return _loadStoryScript.apply(this, arguments);
}
/* 取一个故事配置（注册表 → <script> → fetch），全程静默失败
   协议分派：file:// = 注册表 + 无 query script；http(s) 再加带 ?t= 与 fetch */
function _loadStoryScript() {
  _loadStoryScript = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(file, opts) {
    var noQuery, src, regBefore, res, regNow, cfg, ownKey, changed, k, inline;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          opts = opts || {};
          noQuery = opts.noQuery === true;
          src = noQuery ? file : file + (file.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now(); // 注册表快照（用于事后判断「这次执行新写了什么」）
          regBefore = Object.assign({}, window.NIGHTINGALE_STORIES || {});
          _context.n = 1;
          return loadScriptTag(src, {
            optional: opts.optional !== false,
            timeout: opts.timeout
          });
        case 1:
          res = _context.v;
          if (res.ok) {
            _context.n = 2;
            break;
          }
          window.NIGHTINGALE_CONFIG = initialCFG;
          if (opts.optional === false && window.NGTrace) {
            NGTrace.fail(file, res.reason === 'timeout' ? '动态 script 加载超时' : '动态 script 加载失败');
          }
          return _context.a(2, {
            ok: false,
            cfg: null,
            reason: res.reason,
            keyMismatch: null
          });
        case 2:
          regNow = window.NIGHTINGALE_STORIES || {}; // ① 注册 key 与文件名一致
          cfg = null;
          ownKey = Object.keys(regNow).find(function (k) {
            return normalizePath(k) === normalizePath(file);
          });
          if (ownKey && regNow[ownKey] !== regBefore[ownKey]) cfg = regNow[ownKey];

          // ② 容错：注册 key 与文件名不符 → v1.8 起按「结构化失败」上报
          //    （灰色占位牌 + 诊断 block + 可直接抄的修正行，见 §B2.5）
          if (cfg) {
            _context.n = 3;
            break;
          }
          changed = Object.keys(regNow).filter(function (k) {
            return regNow[k] !== regBefore[k];
          });
          if (!(changed.length === 1)) {
            _context.n = 3;
            break;
          }
          k = changed[0];
          if (regBefore[k]) regNow[k] = regBefore[k]; // 还原被误覆盖的故事
          else delete regNow[k]; // 删除错误的键
          console.warn('[夜莺] 故事注册 key 与文件名不符：' + file + ' → ' + k);
          return _context.a(2, {
            ok: false,
            cfg: null,
            reason: 'key-mismatch',
            keyMismatch: {
              expected: file,
              actual: k
            }
          });
        case 3:
          // ③ 兼容式写法：直接写 window.NIGHTINGALE_CONFIG
          inline = window.NIGHTINGALE_CONFIG && window.NIGHTINGALE_CONFIG !== initialCFG ? window.NIGHTINGALE_CONFIG : null;
          window.NIGHTINGALE_CONFIG = initialCFG;
          if (!(cfg && cfg.meta && cfg.nights)) {
            _context.n = 4;
            break;
          }
          cfg.__file = file;
          return _context.a(2, {
            ok: true,
            cfg: cfg,
            reason: 'script',
            keyMismatch: null
          });
        case 4:
          if (!(inline && inline.meta && inline.nights)) {
            _context.n = 5;
            break;
          }
          inline.__file = file;
          return _context.a(2, {
            ok: true,
            cfg: inline,
            reason: 'script',
            keyMismatch: null
          });
        case 5:
          return _context.a(2, {
            ok: true,
            cfg: null,
            reason: 'script',
            keyMismatch: null
          });
      }
    }, _callee);
  }));
  return _loadStoryScript.apply(this, arguments);
}
function fetchStoryConfig(_x3, _x4) {
  return _fetchStoryConfig.apply(this, arguments);
}
/* =========================================================
   ① 清单
   ========================================================= */
function _fetchStoryConfig() {
  _fetchStoryConfig = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(file, opts) {
    var key, registered, fileProto, timeout, optional, reason, mismatch, r, hardMiss, r2, _i3, _arr, url, resp, text, sandbox, fn, cfg, _t;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          opts = opts || {};
          key = normalizePath(file);
          if (!STORY_CACHE[key]) {
            _context2.n = 1;
            break;
          }
          STORY_CACHE[key].__file = file;
          return _context2.a(2, STORY_CACHE[key]);
        case 1:
          registered = storyFromRegistry(file);
          if (!registered) {
            _context2.n = 2;
            break;
          }
          registered.__file = file;
          STORY_CACHE[key] = registered;
          LOAD_INFO[key] = {
            reason: 'registry',
            keyMismatch: null,
            at: Date.now()
          };
          return _context2.a(2, registered);
        case 2:
          fileProto = isFileProtocol();
          timeout = Number.isFinite(Number(opts.timeout)) ? Number(opts.timeout) : 4000;
          optional = opts.optional !== false; // 加载层内部一律 optional
          reason = 'onerror';
          mismatch = null; // ① 无 query（file:// 的唯一通道）
          _context2.n = 3;
          return loadStoryScript(file, {
            noQuery: true,
            timeout: timeout,
            optional: optional
          });
        case 3:
          r = _context2.v;
          if (!(r.ok && r.cfg)) {
            _context2.n = 4;
            break;
          }
          r.cfg.__file = file;
          STORY_CACHE[key] = r.cfg;
          LOAD_INFO[key] = {
            reason: 'script',
            keyMismatch: r.keyMismatch || null,
            at: Date.now()
          };
          return _context2.a(2, r.cfg);
        case 4:
          if (r.keyMismatch) mismatch = r.keyMismatch;
          reason = r.ok ? 'bad-content' : r.reason || reason;
          hardMiss = !r.ok && r.reason === 'onerror'; // 明确「服务器没这个文件」
          /* 注册名写错：换通道再试一次也是一样的结果，直接落失败 */
          if (!mismatch) {
            _context2.n = 5;
            break;
          }
          LOAD_INFO[key] = {
            reason: 'key-mismatch',
            keyMismatch: mismatch,
            at: Date.now()
          };
          return _context2.a(2, null);
        case 5:
          if (!opts.single) {
            _context2.n = 6;
            break;
          }
          LOAD_INFO[key] = {
            reason: reason,
            keyMismatch: mismatch,
            at: Date.now()
          };
          return _context2.a(2, null);
        case 6:
          if (fileProto) {
            _context2.n = 18;
            break;
          }
          _context2.n = 7;
          return loadStoryScript(file, {
            noQuery: false,
            timeout: timeout,
            optional: optional
          });
        case 7:
          r2 = _context2.v;
          if (!(r2.ok && r2.cfg)) {
            _context2.n = 8;
            break;
          }
          r2.cfg.__file = file;
          STORY_CACHE[key] = r2.cfg;
          LOAD_INFO[key] = {
            reason: 'script',
            keyMismatch: r2.keyMismatch || null,
            at: Date.now()
          };
          return _context2.a(2, r2.cfg);
        case 8:
          if (r2.keyMismatch && !mismatch) mismatch = r2.keyMismatch;
          if (r2.ok) reason = 'bad-content';
          if (!r2.ok && r2.reason === 'onerror') hardMiss = true;

          /* ③ fetch 沙箱执行（file:// 下必然失败，直接跳过）
             ①② 都明确「没有这个文件」时跳过 ③：省一次 404 噪音，结论不会变 */
          _i3 = 0, _arr = hardMiss ? [] : [file + '?t=' + Date.now(), file];
        case 9:
          if (!(_i3 < _arr.length)) {
            _context2.n = 17;
            break;
          }
          url = _arr[_i3];
          _context2.p = 10;
          _context2.n = 11;
          return fetch(url, {
            cache: 'no-store'
          });
        case 11:
          resp = _context2.v;
          if (resp.ok) {
            _context2.n = 12;
            break;
          }
          return _context2.a(3, 16);
        case 12:
          _context2.n = 13;
          return resp.text();
        case 13:
          text = _context2.v;
          sandbox = {
            NIGHTINGALE_CONFIG: null
          };
          fn = new Function('window', 'self', 'globalThis', text + '\n;var __reg = window.NIGHTINGALE_STORIES || {};' + 'var __hit = null; for (var __k in __reg) { if (__reg[__k]) { __hit = __reg[__k]; break; } }' + 'return window.NIGHTINGALE_CONFIG || __hit;');
          cfg = fn(sandbox, sandbox, sandbox);
          if (!(cfg && cfg.meta && cfg.nights)) {
            _context2.n = 14;
            break;
          }
          cfg.__file = file;
          STORY_CACHE[key] = cfg;
          LOAD_INFO[key] = {
            reason: 'fetch',
            keyMismatch: null,
            at: Date.now()
          };
          return _context2.a(2, cfg);
        case 14:
          reason = 'bad-content';
          _context2.n = 16;
          break;
        case 15:
          _context2.p = 15;
          _t = _context2.v;
          reason = 'onerror';
        case 16:
          _i3++;
          _context2.n = 9;
          break;
        case 17:
          _context2.n = 19;
          break;
        case 18:
          if (reason === 'onerror') {
            reason = 'onerror';
          }
        case 19:
          LOAD_INFO[key] = {
            reason: reason,
            keyMismatch: mismatch,
            at: Date.now()
          };
          return _context2.a(2, null);
      }
    }, _callee2, null, [[10, 15]]);
  }));
  return _fetchStoryConfig.apply(this, arguments);
}
function manifestShapeOk(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  var g = raw.groups || raw.dirs;
  return !!g && typeof g === 'object' && !Array.isArray(g);
}

/* 校验并规整清单（6 条规则，只记 info/warn，绝不抛错） */
function normalizeManifest(raw) {
  if (!manifestShapeOk(raw)) return null;
  var out = {
    version: String(raw.version == null ? '' : raw.version),
    generatedAt: String(raw.generatedAt == null ? '' : raw.generatedAt),
    generator: String(raw.generator == null ? 'manual' : raw.generator),
    strict: raw.strict === true,
    groups: {},
    source: raw.__source || 'static'
  };
  if (out.version !== LIST_VERSION) {
    noteListIssue('LIST_VERSION', 'info', '清单版本不是 ' + LIST_VERSION, '清单写的是 ' + (out.version || '（空）') + '；引擎只做提示，不影响加载。');
  }
  var src = raw.groups || raw.dirs || {};
  SCAN_DIRS.forEach(function (def) {
    var g = src[def.group] || null;
    var list = g && Array.isArray(g.files) ? g.files : [];
    var prefix = g && typeof g.prefix === 'string' && g.prefix ? g.prefix : def.prefix;
    if (prefix !== def.prefix) {
      noteListIssue('LIST_PREFIX', 'warn', '清单里的前缀与目录约定不一致', '[' + def.group + '] 写的是 ' + prefix + '，约定是 ' + def.prefix + '；以约定为准（' + def.prefix + '）。');
      prefix = def.prefix;
    }
    var files = [];
    var seenFile = new Set();
    var seenPath = new Set();
    var namingRe = new RegExp('^' + prefix + '\\d+\\.js$');
    list.forEach(function (e, i) {
      if (!e || typeof e !== 'object') return;
      var file = basenameOf(e.file || e.path || '');
      if (!file) return;
      if (!namingRe.test(file)) {
        noteListIssue('LIST_NAMING', 'warn', '《' + (e.name || file) + '》命名不合规范', def.group + '/' + file + ' 不符合 ' + prefix + 'N.js；探测永远找不到它（清单里写了才能加载）。', {
          path: def.group + '/' + file
        });
      }
      var path = String(e.path || def.dir + file);
      if (path.charAt(0) !== '.' || path.indexOf('./') !== 0) {
        noteListIssue('LIST_PATH', 'warn', '清单里的路径写法不对', '「' + path + '」应为 ./ 开头；已按 ' + def.dir + file + ' 加载。', {
          path: path
        });
        path = def.dir + file;
      }
      if (basenameOf(path) !== file) {
        noteListIssue('LIST_PATH', 'warn', '清单里的路径与文件名对不上', '「' + path + '」的基名不是 ' + file + '；已按 ' + def.dir + file + ' 加载。', {
          path: path
        });
        path = def.dir + file;
      }
      var np = normalizePath(path);
      if (seenFile.has(file) || seenPath.has(np)) {
        noteListIssue('LIST_DUP', 'warn', '清单里有重复条目', '《' + (e.name || file) + '》出现了不止一次，后面那条已忽略。', {
          path: path
        });
        return;
      }
      seenFile.add(file);
      seenPath.add(np);
      if (np.indexOf(normalizePath(def.dir)) !== 0) {
        noteListIssue('LIST_DIR_MISMATCH', 'warn', '清单里的文件不在约定目录', file + ' 写在了 ' + path + '（约定目录是 ' + def.dir + '）；按清单路径加载。', {
          path: path
        });
      }
      files.push({
        name: String(e.name == null ? '' : e.name).trim() || file.replace(/\.js$/i, ''),
        nameEn: String(e.nameEn == null ? '' : e.nameEn).trim(),
        file: file,
        path: path,
        order: Number.isFinite(Number(e.order)) ? Number(e.order) : i + 1,
        theme: String(e.theme == null ? '' : e.theme),
        bgm: String(e.bgm == null ? '' : e.bgm)
      });
    });
    out.groups[def.group] = {
      prefix: prefix,
      files: files
    };
  });
  return out;
}

/* 读清单：静态 <script> 已注入 → 直接读；否则动态补一次 */
function loadManifest() {
  return _loadManifest.apply(this, arguments);
}
/* =========================================================
   ② 探测
   ========================================================= */
/* 并发池：最多 n 个任务同时在飞（加载用 4，探测串行） */
function _loadManifest() {
  _loadManifest = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
    var raw, source, url, man;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          raw = window.NIGHTINGALE_LIST || null;
          source = raw ? 'static' : 'none';
          if (raw) {
            _context3.n = 2;
            break;
          }
          url = LIST_FILE + (isFileProtocol() ? '' : '?t=' + Date.now());
          _context3.n = 1;
          return loadScriptTag(url, {
            optional: true,
            timeout: 2500
          });
        case 1:
          raw = window.NIGHTINGALE_LIST || null;
          if (raw) source = 'dynamic';
        case 2:
          if (raw) {
            _context3.n = 3;
            break;
          }
          noteListIssue('LIST_ABSENT', 'info', '没读到故事清单', '不影响游玩，引擎改用序号探测。建议运行 python3 tools/scan.py 生成清单。', {
            hint: '清单缺失是正常情况（旧包 / 首次使用）'
          });
          return _context3.a(2, null);
        case 3:
          if (raw && typeof raw === 'object') raw.__source = source;
          man = normalizeManifest(raw);
          if (man) {
            _context3.n = 4;
            break;
          }
          noteListIssue('LIST_INVALID', 'warn', '故事清单格式不对', '清单没有被识别，已退回序号探测。请用 python3 tools/scan.py 重新生成。');
          return _context3.a(2, null);
        case 4:
          return _context3.a(2, man);
      }
    }, _callee3);
  }));
  return _loadManifest.apply(this, arguments);
}
function loadPool(_x5, _x6, _x7) {
  return _loadPool.apply(this, arguments);
}
/* 单序号探测（一个序号一条路径）→ cfg | null */
/* 单序号探测（一个序号一条路径）→ cfg | null
   ---------------------------------------------------------
   http(s) 下先用 fetch 探「文件在不在」：404 不会在控制台留下
   「Failed to load resource」噪音（PRD §2.4 的 404 静默要求）。
   file:// 下 fetch 必然被 CORS 挡掉，只能直接挂 <script>。 */
function _loadPool() {
  _loadPool = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee5(items, concurrency, worker) {
    var list, results, n, cursor, run, _run, runners, k;
    return _regenerator().w(function (_context5) {
      while (1) switch (_context5.n) {
        case 0:
          _run = function _run3() {
            _run = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
              var i, _t2;
              return _regenerator().w(function (_context4) {
                while (1) switch (_context4.p = _context4.n) {
                  case 0:
                    if (!(cursor < list.length)) {
                      _context4.n = 5;
                      break;
                    }
                    i = cursor++;
                    _context4.p = 1;
                    _context4.n = 2;
                    return worker(list[i], i);
                  case 2:
                    results[i] = _context4.v;
                    _context4.n = 4;
                    break;
                  case 3:
                    _context4.p = 3;
                    _t2 = _context4.v;
                    results[i] = null;
                  case 4:
                    _context4.n = 0;
                    break;
                  case 5:
                    return _context4.a(2);
                }
              }, _callee4, null, [[1, 3]]);
            }));
            return _run.apply(this, arguments);
          };
          run = function _run2() {
            return _run.apply(this, arguments);
          };
          list = items || [];
          results = new Array(list.length).fill(null);
          n = Math.max(1, Math.min(Number(concurrency) || 4, 8));
          cursor = 0;
          runners = [];
          for (k = 0; k < Math.min(n, list.length); k++) runners.push(run());
          _context5.n = 1;
          return Promise.all(runners);
        case 1:
          return _context5.a(2, results);
      }
    }, _callee5);
  }));
  return _loadPool.apply(this, arguments);
}
function probeOne(_x8, _x9) {
  return _probeOne.apply(this, arguments);
}
/* 目录序号探测（串行，带预算与断号容忍） */
function _probeOne() {
  _probeOne = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee6(path, def) {
    var exists, resp, cfg, _t3;
    return _regenerator().w(function (_context6) {
      while (1) switch (_context6.p = _context6.n) {
        case 0:
          if (isFileProtocol()) {
            _context6.n = 5;
            break;
          }
          exists = false;
          _context6.p = 1;
          _context6.n = 2;
          return fetch(path + (path.indexOf('?') === -1 ? '?probe=' : '&probe=') + Date.now(), {
            method: 'GET',
            cache: 'no-store'
          });
        case 2:
          resp = _context6.v;
          exists = !!resp && resp.ok;
          _context6.n = 4;
          break;
        case 3:
          _context6.p = 3;
          _t3 = _context6.v;
          exists = false;
        case 4:
          if (exists) {
            _context6.n = 5;
            break;
          }
          return _context6.a(2, null);
        case 5:
          _context6.n = 6;
          return fetchStoryConfig(path, {
            timeout: SCAN_LIMIT.probeTimeout,
            optional: true,
            single: true
          });
        case 6:
          cfg = _context6.v;
          return _context6.a(2, cfg || null);
      }
    }, _callee6, null, [[1, 3]]);
  }));
  return _probeOne.apply(this, arguments);
}
function probeDir(_x0, _x1) {
  return _probeDir.apply(this, arguments);
}
/* 探测未命中的聚合（整个会话只记 1 条 info，PRD §2.4） */
function _probeDir() {
  _probeDir = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee7(def, opts) {
    var from, budget, started, hits, misses, streak, stopReason, n, file, cfg, bucket;
    return _regenerator().w(function (_context7) {
      while (1) switch (_context7.n) {
        case 0:
          opts = opts || {};
          from = Math.max(SCAN_LIMIT.start, Number(opts.from) || SCAN_LIMIT.start);
          budget = Number.isFinite(Number(opts.budget)) ? Number(opts.budget) : SCAN_LIMIT.budget;
          started = Date.now();
          hits = [];
          misses = [];
          streak = 0;
          stopReason = '';
          n = from;
        case 1:
          if (!(n <= SCAN_LIMIT.max)) {
            _context7.n = 6;
            break;
          }
          if (!(Date.now() - started > budget)) {
            _context7.n = 2;
            break;
          }
          stopReason = 'budget';
          return _context7.a(3, 6);
        case 2:
          file = (def.dir || './') + (def.prefix || 'story') + n + '.js';
          _context7.n = 3;
          return probeOne(file, def);
        case 3:
          cfg = _context7.v;
          if (!cfg) {
            _context7.n = 4;
            break;
          }
          hits.push({
            file: file,
            cfg: cfg,
            order: n
          });
          streak = 0;
          _context7.n = 5;
          break;
        case 4:
          misses.push(n);
          streak++;
          if (!(streak >= SCAN_LIMIT.missStop)) {
            _context7.n = 5;
            break;
          }
          return _context7.a(3, 6);
        case 5:
          n++;
          _context7.n = 1;
          break;
        case 6:
          if (stopReason === 'budget') {
            noteListIssue('SCAN_BUDGET', 'warn', '扫描用完了时间预算', '已命中的照常登记；建议运行 python3 tools/scan.py 生成清单，避免每次启动扫描。');
          }
          if (misses.length) {
            bucket = def.group === 'archive' ? PROBE_MISS.archive : PROBE_MISS.memory;
            bucket.push.apply(bucket, misses);
          }
          return _context7.a(2, hits);
      }
    }, _callee7);
  }));
  return _probeDir.apply(this, arguments);
}
var PROBE_MISS = {
  memory: [],
  archive: []
};
function flushProbeMiss() {
  var parts = [];
  if (PROBE_MISS.memory.length) parts.push('记忆 ' + fmtOrders(PROBE_MISS.memory));
  if (PROBE_MISS.archive.length) parts.push('故事 ' + fmtOrders(PROBE_MISS.archive));
  if (!parts.length) return;
  noteListIssue('PROBE_MISS', 'info', '扫描时跳过了几个空序号', '这些序号没有对应文件：' + parts.join('；') + '。属于正常情况，不影响游玩。');
}

/* =========================================================
   ③ 槽位
   ========================================================= */
function makeOkSlot(d, cfg, def) {
  var file = d.path || (def.dir || './') + d.file;
  var meta = cfg && cfg.meta || {};
  return {
    id: slotIdOf(file),
    name: meta.title || d.name || basenameOf(file).replace(/\.js$/i, ''),
    nameEn: d.nameEn || '',
    desc: meta.tagline || '',
    storyFile: file,
    entryFile: basenameOf(file),
    group: def.group,
    label: def.label || '',
    source: d.source || 'probe',
    order: Number.isFinite(Number(d.order)) ? Number(d.order) : 0,
    theme: d.theme || '',
    bgm: d.bgm || '',
    status: 'ok',
    issueCode: '',
    brokenReason: ''
  };
}
function makeBrokenSlot(d, def, info) {
  var file = d.path || (def.dir || './') + d.file;
  var name = d.name || basenameOf(file).replace(/\.js$/i, '');
  var reason = info && info.reason || 'onerror';
  var mismatch = info && info.keyMismatch;
  var code = 'STORY_MISSING';
  var detail = '';
  var fix = '';
  if (mismatch) {
    code = 'STORY_KEY_MISMATCH';
    detail = '第 1 行写成了 ' + mismatch.actual + '，实际路径是 ' + file;
    fix = "(window.NIGHTINGALE_STORIES = window.NIGHTINGALE_STORIES || {})['" + file + "'] = {";
    noteListIssue(code, 'block', '《' + name + '》的注册名写错了', detail, {
      hint: '改第 1 行即可，下面这行可以直接抄',
      fix: fix,
      path: file
    });
  } else {
    detail = '文件不在 ' + file + '（' + reasonText(reason) + '），或第 1 行注册名与路径不一致';
    noteListIssue(code, 'block', '《' + name + '》没加载出来', detail, {
      hint: '点『诊断中心』可以看完整原因与建议',
      path: file
    });
  }
  return {
    id: slotIdOf(file),
    name: name,
    desc: '',
    storyFile: file,
    entryFile: basenameOf(file),
    group: def.group,
    label: def.label || '',
    source: d.source || 'probe',
    order: Number.isFinite(Number(d.order)) ? Number(d.order) : 0,
    theme: d.theme || '',
    bgm: d.bgm || '',
    status: 'missing',
    issueCode: code,
    brokenReason: detail
  };
}

/* 槽位去重：source 优先级 manifest > config > probe > root；同级时「带目录的路径」胜出 */
function slotSourceRank(src) {
  switch (src) {
    case 'main':
      return 5;
    case 'manifest':
      return 4;
    case 'config':
      return 3;
    case 'probe':
      return 2;
    case 'root':
      return 1;
    default:
      return 0;
  }
}
function dedupeSlots(slots) {
  var byId = new Map();
  (slots || []).forEach(function (slot) {
    var prev = byId.get(slot.id);
    if (!prev) {
      byId.set(slot.id, slot);
      return;
    }
    var okA = slot.status === 'ok';
    var okB = prev.status === 'ok';
    var winner = prev,
      loser = slot;
    if (okA && !okB) {
      winner = slot;
      loser = prev; // 成功的永远压过失败的
    } else if (okA === okB) {
      var ra = slotSourceRank(slot.source);
      var rb = slotSourceRank(prev.source);
      if (ra > rb) {
        winner = slot;
        loser = prev;
      } else if (ra === rb) {
        var da = normalizePath(slot.storyFile).indexOf('/') >= 0 ? 1 : 0;
        var db = normalizePath(prev.storyFile).indexOf('/') >= 0 ? 1 : 0;
        if (da > db) {
          winner = slot;
          loser = prev;
        }
      }
    }
    byId.set(slot.id, winner);
    if (normalizePath(loser.storyFile) !== normalizePath(winner.storyFile)) {
      noteListIssue('SLOT_DUP_PATH', 'info', '同一个故事出现在两个位置', loser.storyFile + ' 与 ' + winner.storyFile + ' 同时存在，已采用 ' + winner.storyFile + '。', {
        path: winner.storyFile
      });
    }
  });
  return Array.from(byId.values());
}

/* 从文件名取出序号（story6.js → 6），不符合规范返回 0 */
function orderNumberOf(file) {
  var m = /^(?:story|stoy)(\d+)\.js$/i.exec(basenameOf(file));
  return m ? Number(m[1]) : 0;
}

/* =========================================================
   ④ 总入口：清单 + 声明项 + 探测 → { memory, archive, all }
   ========================================================= */
function resolveStorySlots() {
  return _resolveStorySlots.apply(this, arguments);
}
/* =========================================================
   v1.8 §槽位 id 迁移（design-v1.8 §B2.6）
   ---------------------------------------------------------
   老规则：id = 'story_' + hashString(完整路径)；文件搬到 memory/ archive/
   之后完整路径变了 → 玩家会觉得「故事都在，进度全空了」。
   新规则：id = 'story_' + hashString(basename)，与目录无关。

   迁移要求（PRD §2.6）：
     · 幂等：nightingale.migrate.v18 只写一次，之后直接跳过
     · 部分失败可重跑：失败不落标记，下次启动重试（上限 3 次）
     · 不删旧键：旧存档复制到新键，原键保留（可回滚）
   ========================================================= */
/* 旧 id 候选：旧规则可能是 4 种路径写法里的任一种 */
function _resolveStorySlots() {
  _resolveStorySlots = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee9() {
    var t0, manifest, collected, _iterator, _step2, _loop4, _ret2, _iterator2, _step3, _loop3, all, byName, sortFn, memory, archive, _t4, _t5;
    return _regenerator().w(function (_context1) {
      while (1) switch (_context1.p = _context1.n) {
        case 0:
          t0 = Date.now();
          _context1.n = 1;
          return loadManifest();
        case 1:
          manifest = _context1.v;
          collected = [];
          /* 主故事恒为首项（PRD §2.1：nightingale.config.js 不进清单也永远在） */
          if (initialCFG) {
            collected.push({
              id: slotIdOf(DEFAULT_STORY),
              name: initialCFG.meta.title || DEFAULT_STORY,
              nameEn: function () {
                try {
                  var pk = window.NG_LOCALE_STORIES && window.NG_LOCALE_STORIES['en-US'] && window.NG_LOCALE_STORIES['en-US']['nightingale.config.js'];
                  if (!pk) return '';
                  for (var i = 0; i < pk.paths.length; i++) {
                    var a = pk.paths[i][0];
                    if (a && a[0] === 'meta' && a[1] === 'title') return pk.paths[i][1];
                  }
                } catch (e) {}
                return '';
              }(),
              desc: initialCFG.meta.tagline || '',
              storyFile: DEFAULT_STORY,
              entryFile: basenameOf(DEFAULT_STORY),
              group: 'memory',
              label: '记忆',
              source: 'main',
              order: -1000,
              theme: '',
              bgm: '',
              status: 'ok',
              issueCode: '',
              brokenReason: ''
            });
          }
          _iterator = _createForOfIteratorHelper(SCAN_DIRS);
          _context1.p = 2;
          _loop4 = /*#__PURE__*/_regenerator().m(function _loop4() {
            var def, manGroup, manFiles, cfgList, declared, done, results, i, d, cfg, single, declaredMax, from, remaining, hits;
            return _regenerator().w(function (_context0) {
              while (1) switch (_context0.n) {
                case 0:
                  def = _step2.value;
                  manGroup = manifest && manifest.groups ? manifest.groups[def.group] || null : null;
                  manFiles = manGroup && manGroup.files ? manGroup.files.slice() : [];
                  cfgList = def.group === 'memory' ? (CFG && CFG.stories || [DEFAULT_STORY]).slice() : (CFG && CFG.storyFiles || []).slice();
                  /* ① 声明项：清单优先；清单覆盖该目录时，config 只补「目录之外」的路径 */
                  declared = [];
                  manFiles.forEach(function (e) {
                    declared.push({
                      path: e.path,
                      file: e.file,
                      name: e.name,
                      nameEn: e.nameEn,
                      order: e.order,
                      source: 'manifest',
                      theme: e.theme,
                      bgm: e.bgm
                    });
                  });
                  cfgList.forEach(function (p, i) {
                    if (!p) return;
                    var np = normalizePath(p);
                    if (np === normalizePath(DEFAULT_STORY)) return; // 主故事已单独处理
                    var inDir = np.indexOf(normalizePath(def.dir)) === 0;
                    if (manFiles.length && inDir) return; // 清单已覆盖这个目录
                    if (declared.some(function (d) {
                      return normalizePath(d.path) === np;
                    })) return;
                    declared.push({
                      path: p,
                      file: basenameOf(p),
                      name: '',
                      nameEn: '',
                      order: 1000 + i,
                      source: 'config',
                      theme: '',
                      bgm: ''
                    });
                  });

                  /* ② 并发 4 逐条加载（loading 文案带进度） */
                  done = 0;
                  _context0.n = 1;
                  return loadPool(declared, SCAN_LOAD_CONCURRENCY, /*#__PURE__*/function () {
                    var _ref = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee8(d) {
                      var cfg;
                      return _regenerator().w(function (_context9) {
                        while (1) switch (_context9.n) {
                          case 0:
                            _context9.n = 1;
                            return fetchStoryConfig(d.path, {
                              optional: true,
                              timeout: 4000
                            });
                          case 1:
                            cfg = _context9.v;
                            done++;
                            setLoadingText('正 在 加 载 ' + def.label + ' ' + done + ' / ' + declared.length);
                            return _context9.a(2, cfg);
                        }
                      }, _callee8);
                    }));
                    return function (_x11) {
                      return _ref.apply(this, arguments);
                    };
                  }());
                case 1:
                  results = _context0.v;
                  i = 0;
                case 2:
                  if (!(i < declared.length)) {
                    _context0.n = 7;
                    break;
                  }
                  d = declared[i];
                  cfg = results[i];
                  if (!cfg) {
                    _context0.n = 3;
                    break;
                  }
                  collected.push(makeOkSlot(d, cfg, def));
                  return _context0.a(3, 6);
                case 3:
                  _context0.n = 4;
                  return probeOne(d.path, def);
                case 4:
                  single = _context0.v;
                  if (!single) {
                    _context0.n = 5;
                    break;
                  }
                  collected.push(makeOkSlot(d, single, def));
                  return _context0.a(3, 6);
                case 5:
                  collected.push(makeBrokenSlot(d, def, LOAD_INFO[normalizePath(d.path)]));
                case 6:
                  i++;
                  _context0.n = 2;
                  break;
                case 7:
                  if (!(manifest && manifest.strict)) {
                    _context0.n = 8;
                    break;
                  }
                  return _context0.a(2, 0);
                case 8:
                  declaredMax = declared.reduce(function (mx, d) {
                    return Math.max(mx, orderNumberOf(d.file || d.path));
                  }, 0);
                  from = manifest ? declaredMax + 1 : SCAN_LIMIT.start;
                  if (!(from > SCAN_LIMIT.max)) {
                    _context0.n = 9;
                    break;
                  }
                  noteListIssue('SCAN_LIMIT_REACHED', 'info', '序号已到扫描上限', '已声明的最大序号是 ' + declaredMax + '，超过上限 ' + SCAN_LIMIT.max + ' 后不再续探。');
                  return _context0.a(2, 0);
                case 9:
                  remaining = Math.max(600, SCAN_LIMIT.budget - (Date.now() - t0));
                  _context0.n = 10;
                  return probeDir(def, {
                    from: from,
                    budget: remaining
                  });
                case 10:
                  hits = _context0.v;
                  hits.forEach(function (h) {
                    var id = slotIdOf(h.file);
                    if (collected.some(function (s) {
                      return s.id === id;
                    })) return; // 已声明的不重复出牌
                    collected.push(makeOkSlot({
                      path: h.file,
                      file: basenameOf(h.file),
                      name: '',
                      order: 100000 + h.order,
                      source: 'probe'
                    }, h.cfg, def));
                  });
                case 11:
                  return _context0.a(2);
              }
            }, _loop4);
          });
          _iterator.s();
        case 3:
          if ((_step2 = _iterator.n()).done) {
            _context1.n = 6;
            break;
          }
          return _context1.d(_regeneratorValues(_loop4()), 4);
        case 4:
          _ret2 = _context1.v;
          if (!(_ret2 === 0)) {
            _context1.n = 5;
            break;
          }
          return _context1.a(3, 5);
        case 5:
          _context1.n = 3;
          break;
        case 6:
          _context1.n = 8;
          break;
        case 7:
          _context1.p = 7;
          _t4 = _context1.v;
          _iterator.e(_t4);
        case 8:
          _context1.p = 8;
          _iterator.f();
          return _context1.f(8);
        case 9:
          if (collected.some(function (s) {
            return s.status === 'ok';
          })) {
            _context1.n = 16;
            break;
          }
          _iterator2 = _createForOfIteratorHelper(SCAN_DIRS);
          _context1.p = 10;
          _loop3 = /*#__PURE__*/_regenerator().m(function _loop3() {
            var def, rootDef, hits;
            return _regenerator().w(function (_context8) {
              while (1) switch (_context8.n) {
                case 0:
                  def = _step3.value;
                  rootDef = {
                    group: def.group,
                    dir: './',
                    prefix: def.prefix,
                    label: def.label
                  };
                  _context8.n = 1;
                  return probeDir(rootDef, {
                    from: SCAN_LIMIT.start
                  });
                case 1:
                  hits = _context8.v;
                  hits.forEach(function (h) {
                    var id = slotIdOf(h.file);
                    if (collected.some(function (s) {
                      return s.id === id;
                    })) return;
                    collected.push(makeOkSlot({
                      path: h.file,
                      file: basenameOf(h.file),
                      name: '',
                      order: 100000 + h.order,
                      source: 'root'
                    }, h.cfg, def));
                  });
                case 2:
                  return _context8.a(2);
              }
            }, _loop3);
          });
          _iterator2.s();
        case 11:
          if ((_step3 = _iterator2.n()).done) {
            _context1.n = 13;
            break;
          }
          return _context1.d(_regeneratorValues(_loop3()), 12);
        case 12:
          _context1.n = 11;
          break;
        case 13:
          _context1.n = 15;
          break;
        case 14:
          _context1.p = 14;
          _t5 = _context1.v;
          _iterator2.e(_t5);
        case 15:
          _context1.p = 15;
          _iterator2.f();
          return _context1.f(15);
        case 16:
          flushProbeMiss();

          /* ⑥ 去重 / 分组 / 排序 */
          all = dedupeSlots(collected); // 同名故事（两个不同文件 meta.title 相同）→ warn，两张牌都保留
          byName = new Map();
          all.forEach(function (s) {
            if (s.status !== 'ok') return;
            var k = s.name || '';
            if (!byName.has(k)) byName.set(k, []);
            byName.get(k).push(s);
          });
          byName.forEach(function (list, name) {
            if (list.length < 2) return;
            noteListIssue('STORY_DUP_TITLE', 'warn', '两个故事同名', '《' + name + '》出现了 ' + list.length + ' 次（' + list.map(function (s) {
              return s.entryFile;
            }).join('、') + '），卡片会重名；请改其中一份的 meta.title。');
          });
          sortFn = function sortFn(a, b) {
            if (a.source === 'main' && b.source !== 'main') return -1;
            if (b.source === 'main' && a.source !== 'main') return 1;
            if (a.order !== b.order) return a.order - b.order;
            return String(a.name).localeCompare(String(b.name), 'zh-Hans-CN');
          };
          memory = all.filter(function (s) {
            return s.group === 'memory';
          }).sort(sortFn);
          archive = all.filter(function (s) {
            return s.group === 'archive';
          }).sort(sortFn);
          return _context1.a(2, {
            memory: memory,
            archive: archive,
            all: all,
            manifest: manifest,
            ms: Date.now() - t0
          });
      }
    }, _callee9, null, [[10, 14, 15, 16], [2, 7, 8, 9]]);
  }));
  return _resolveStorySlots.apply(this, arguments);
}
function legacyIdsOf(slot) {
  var base = basenameOf(slot.storyFile || '');
  var out = new Set();
  ['./' + base, './memory/' + base, './archive/' + base, base].forEach(function (p) {
    var id = 'story_' + hashString(p);
    if (id !== slot.id) out.add(id);
  });
  return out;
}

/* 迁移后把「当前档位」指针改到新 id（只改值，不改键名） */
function remapCurrentSlot(plan) {
  try {
    var cur = localStorage.getItem(CURRENT_SLOT_KEY);
    if (!cur) return null;
    var hit = plan.find(function (p) {
      return p.from === SAVE_PREFIX + cur;
    });
    if (hit) localStorage.setItem(CURRENT_SLOT_KEY, hit.slotId);
    return hit ? hit.slotId : null;
  } catch (e) {
    return null;
  }
}
function migrateSlotIds(_x10) {
  return _migrateSlotIds.apply(this, arguments);
}
/* 孤儿存档：键存在，但 id 对不上任何槽位（诊断中心第 3 项用） */
function _migrateSlotIds() {
  _migrateSlotIds = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee0(slots) {
    var done, keys, i, saves, plan, failed, mapped, tries, _t6, _t7;
    return _regenerator().w(function (_context10) {
      while (1) switch (_context10.p = _context10.n) {
        case 0:
          done = null;
          _context10.p = 1;
          done = localStorage.getItem(MIGRATE_KEY);
          _context10.n = 3;
          break;
        case 2:
          _context10.p = 2;
          _t6 = _context10.v;
          return _context10.a(2, {
            ok: false,
            reason: 'storage'
          });
        case 3:
          if (!done) {
            _context10.n = 4;
            break;
          }
          return _context10.a(2, {
            ok: true,
            skipped: true,
            at: Number(String(done).replace(/^partial:/, '')) || 0
          });
        case 4:
          /* 1) 枚举一次 localStorage（只读，O(n)） */
          keys = [];
          _context10.p = 5;
          for (i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
          _context10.n = 7;
          break;
        case 6:
          _context10.p = 6;
          _t7 = _context10.v;
          return _context10.a(2, {
            ok: false,
            reason: 'storage'
          });
        case 7:
          saves = keys.filter(function (k) {
            return k && k.indexOf(SAVE_PREFIX) === 0 && k.indexOf('.migrated.v17') < 0 && k.indexOf('migrate.v18') < 0;
          });
          /* 2) 建映射：旧键 → 新键 */
          plan = [];
          (slots || []).forEach(function (slot) {
            legacyIdsOf(slot).forEach(function (oldId) {
              var from = SAVE_PREFIX + oldId;
              if (saves.indexOf(from) >= 0) plan.push({
                from: from,
                to: SAVE_PREFIX + slot.id,
                slotId: slot.id
              });
            });
          });

          /* 3) 逐条迁移：先备份（复制，不删原键）→ 再写新键 */
          failed = [];
          mapped = [];
          plan.forEach(function (item) {
            var from = item.from,
              to = item.to;
            try {
              var rawFrom = localStorage.getItem(from);
              if (!rawFrom) return;

              /* 备份：旧存档留一份快照，便于回滚（键名固定，只写一次） */
              var backup = from + '.migrated.v17';
              if (!localStorage.getItem(backup)) localStorage.setItem(backup, rawFrom);
              var a = safeParseJSON(rawFrom) || {};
              var b = safeParseJSON(localStorage.getItem(to)) || null;
              /* 两个键都在 → 取 _lastSave 更新的那份，另一份已经备份 */
              var keep = b && (Number(b._lastSave) || 0) > (Number(a._lastSave) || 0) ? b : a;
              localStorage.setItem(to, JSON.stringify(keep || a || {}));
              mapped.push({
                from: from,
                to: to
              });
              /* 关键：不 removeItem(from) —— 保留一版便于回滚 */
            } catch (e) {
              failed.push(from);
            }
          });

          /* 4) 当前档位指针改指新 id */
          remapCurrentSlot(plan);

          /* 5) 成功才落标记；失败保持原样，下次启动重试（上限 3 次） */
          if (failed.length) {
            _context10.n = 8;
            break;
          }
          try {
            localStorage.setItem(MIGRATE_KEY, String(Date.now()));
          } catch (e) {}
          return _context10.a(2, {
            ok: true,
            mapped: mapped.length,
            failed: []
          });
        case 8:
          tries = 1;
          try {
            tries = Number(localStorage.getItem(MIGRATE_KEY + '.tries') || 0) + 1;
          } catch (e) {}
          try {
            localStorage.setItem(MIGRATE_KEY + '.tries', String(tries));
          } catch (e) {}
          if (tries >= 3) {
            try {
              localStorage.setItem(MIGRATE_KEY, 'partial:' + Date.now());
            } catch (e) {}
          }
          return _context10.a(2, {
            ok: false,
            mapped: mapped.length,
            failed: failed,
            tries: tries
          });
      }
    }, _callee0, null, [[5, 6], [1, 2]]);
  }));
  return _migrateSlotIds.apply(this, arguments);
}
function orphanSaves(allSlots) {
  var out = [];
  var slots = allSlots || SAVE_SLOTS.concat(STORY_SLOTS);
  try {
    var _loop2 = function _loop2() {
        var k = localStorage.key(i);
        if (!k || k.indexOf(SAVE_PREFIX) !== 0) return 0; // continue
        if (k.indexOf('.migrated.v17') >= 0) return 0; // continue
        var id = k.slice(SAVE_PREFIX.length);
        if (slots.some(function (s) {
          return s.id === id;
        })) return 0; // continue
        var raw = localStorage.getItem(k) || '';
        var st = safeParseJSON(raw);
        out.push({
          key: k,
          id: id,
          size: raw.length,
          lastSave: st && Number(st._lastSave) || 0
        });
      },
      _ret;
    for (var i = 0; i < localStorage.length; i++) {
      _ret = _loop2();
      if (_ret === 0) continue;
    }
  } catch (e) {
    return out;
  }
  return out;
}

/* =========================================================
   孤儿存档：清理（诊断中心用）
   ---------------------------------------------------------
   孤儿 = localStorage 里存着一个 story_xxx，但当前故事清单里
   已经没有这个 id（故事文件被删 / 改名 / 换了一台机器导入的旧档）。

   它们不会影响游玩，但会一直占着本地存储，也会在「存档」里留空位。
   这里提供一次清理：**先整份备份**，再删除；备份键只有一份，
   下一次清理会覆盖它 —— 不堆垃圾。
   ========================================================= */
var ORPHAN_BAK_KEY = 'ng.orphans.bak';
function purgeOrphanSaves() {
  var list = orphanSaves(SAVE_SLOTS.concat(STORY_SLOTS));
  if (!list.length) return {
    count: 0,
    failed: 0
  };

  /* 备份：把原文整份塞进一个键，带时间戳，便于以后手工恢复 */
  try {
    var dump = {};
    list.forEach(function (o) {
      dump[o.key] = localStorage.getItem(o.key);
    });
    localStorage.setItem(ORPHAN_BAK_KEY, JSON.stringify({
      at: Date.now(),
      saves: dump
    }));
  } catch (e) {
    /* 备份失败就不删 —— 宁可留着，也不能让玩家的进度凭空消失 */
    return {
      count: 0,
      failed: list.length,
      noBackup: true
    };
  }
  var failed = 0;
  list.forEach(function (o) {
    try {
      localStorage.removeItem(o.key);
    } catch (e) {
      failed++;
    }
  });
  return {
    count: list.length - failed,
    failed: failed
  };
}
