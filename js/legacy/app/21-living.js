/* ng-es5 730505785fb511ba */
/* =========================================================
   《夜莺》· v12  Living / Reading Room
   50 项动画、氛围、收藏、探索与个性化能力
   ---------------------------------------------------------
   数据边界：
   · 阅读偏好与本模块的足迹存 ng.v12.*，不改游戏存档结构。
   · 摘句仍读 S.quotes；结局 / 线索 / 成就 / 统计仍只读原引擎。
   · 不联网，不下载模型，不收集输入内容，不影响剧情与结局判定。
   ========================================================= */
(function () {
  'use strict';

  var PREF_KEY = 'ng.v12.prefs';
  var DATA_KEY = 'ng.v12.data';
  var SCROLL_KEY = 'ng.v12.scroll';
  var uiTab = 'overview';
  var quoteQuery = '';
  var dailyOffset = 0;
  var lastNodeKey = '';
  var restorePending = '';
  var scrollTimer = 0;
  var readSeconds = 0;
  var breakStage = 0;
  var booted = false;
  var glWatch = null,
    glTimer = 0,
    endingRGB = null;
  var DEFAULTS = {
    settle: true,
    fog: true,
    dust: true,
    highlight: true,
    paragraph: true,
    endingSeq: true,
    caret: true,
    choiceFollow: true,
    pageBridge: true,
    titleBreath: true,
    oxygen: true,
    tempLight: true,
    ripple: true,
    silence: true,
    weather: true,
    hourLight: true,
    bond: true,
    endingTint: true,
    focus: false,
    focusParas: false,
    ruler: false,
    nightLight: true,
    scrollMemory: true,
    breakReminder: true,
    softContrast: false,
    motionLevel: 'rich',
    accent: '',
    bgMood: 'theme',
    column: 'medium',
    gestures: true,
    backupReminder: true,
    highContrast: false,
    largeTargets: false,
    flat: false,
    autoPerformance: true
  };

  /* 注册表同时用于面板、文档与自动验证。kind: 新增 / 增强。 */
  var FEATURES = [['settle', '逐字落定回弹', '增强'], ['fog', '光雾明暗呼吸', '增强'], ['dust', '空气体积尘埃', '新增'], ['highlight', '高亮字符错峰', '增强'], ['paragraph', '段落错峰衔接', '增强'], ['endingSeq', '结局落幕序列', '增强'], ['caret', '光标柔和心跳', '增强'], ['choiceFollow', '选项跟随落定', '增强'], ['pageBridge', '翻页镜头衔接', '新增'], ['titleBreath', '标题光晕呼吸', '增强'], ['oxygen', '氧气低量心跳', '新增'], ['tempLight', '场景边缘色温', '新增'], ['ripple', '关键词触摸涟漪', '新增'], ['silence', '沉默时世界变轻', '增强'], ['weather', '故事天气微粒', '新增'], ['hourLight', '随剧情时辰换光', '新增'], ['bond', '羁绊光丝', '新增'], ['endingTint', '结局情绪色温', '新增'], ['focus', '一键专注阅读', '新增'], ['focusParas', '当前段落聚焦', '新增'], ['ruler', '随行阅读标尺', '新增'], ['nightLight', '深夜自动暖光', '新增'], ['scrollMemory', '精确滚动位置记忆', '新增'], ['breakReminder', '阅读休息提醒', '新增'], ['softContrast', '柔对比阅读', '新增'], ['motionLevel', '动效密度三档', '新增'], ['notebook', '完整摘句手账', '增强'], ['export', '摘句 TXT / JSON 导出', '新增'], ['postcard', '结局明信片 PNG', '新增'], ['timeline', '阅读时光轴', '新增'], ['daily', '每日一句', '新增'], ['runmark', '多周目重逢印记', '新增'], ['endingAtlas', '结局图鉴', '增强'], ['clueAtlas', '线索图鉴', '增强'], ['hiddenHints', '隐藏内容提示', '增强'], ['newAch', '新成就抵达提示', '增强'], ['newContent', '新结局内容标记', '增强'], ['completion', '当前夜完成度', '增强'], ['branchPath', '本夜分支路径', '增强'], ['unlockHints', '未解锁成就线索', '增强'], ['guide', '情境操作指南', '增强'], ['choices', '抉择回顾', '新增'], ['accent', '自定义强调色', '新增'], ['bgMood', '背景氛围色', '新增'], ['column', '正文栏宽三档', '新增'], ['gestures', '触屏横滑手势', '新增'], ['backupReminder', '备份提醒与入口', '新增'], ['weekly', '七日阅读周报', '新增'], ['accessibility', '无障碍三件套', '新增'], ['performance', '弱机自适应画质', '新增']];
  function clone(o) {
    var r = {};
    Object.keys(o).forEach(function (k) {
      r[k] = o[k];
    });
    return r;
  }
  function readStore(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && typeof v === 'object' ? v : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }
  var _prefs = Object.assign(clone(DEFAULTS), readStore(PREF_KEY, {}));
  var data = Object.assign({
    events: [],
    choices: [],
    knownAch: [],
    knownMem: [],
    newAch: [],
    newMem: [],
    lastBackup: 0,
    scroll: {}
  }, readStore(DATA_KEY, {}));
  if (!Array.isArray(data.events)) data.events = [];
  if (!Array.isArray(data.choices)) data.choices = [];
  ['knownAch', 'knownMem', 'newAch', 'newMem'].forEach(function (k) {
    if (!Array.isArray(data[k])) data[k] = [];
  });
  if (!data.scroll || typeof data.scroll !== 'object') data.scroll = {};
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function strip(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\{\{[^}]+\}\}/g, '').replace(/\[\[[^]]+\]\]/g, '').replace(/\s+/g, ' ').trim();
  }
  function savePrefs() {
    writeStore(PREF_KEY, _prefs);
  }
  function saveData() {
    writeStore(DATA_KEY, data);
  }
  function toast(t, s) {
    try {
      if (window.showToast) showToast(t, s || '✦');
    } catch (e) {}
  }
  function root() {
    return document.documentElement;
  }
  function nowNight() {
    try {
      return currentNightCfg();
    } catch (e) {
      return null;
    }
  }
  function nowState() {
    try {
      return currentNightState();
    } catch (e) {
      return null;
    }
  }
  function storyId() {
    try {
      return String(currentStoryFile || 'main');
    } catch (e) {
      return 'main';
    }
  }
  function nodeKey() {
    var n = nowNight(),
      ns = nowState();
    return storyId() + '|' + (n ? n.id : '') + '|' + (ns ? ns.node : '');
  }
  function fmtTime(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  }
  function pct(a, b) {
    return b ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0;
  }
  function featureCount() {
    return FEATURES.length;
  }

  /* ---------- 外观与降级 ---------- */
  function rgb(hex) {
    var m = /^#([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function rgba(c, a) {
    return c ? 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')' : '';
  }
  function applyAccent() {
    var r = root(),
      c = rgb(_prefs.accent);
    if (!c) return;
    var deep = c.map(function (v) {
      return Math.round(v * .72);
    });
    r.style.setProperty('--gold', _prefs.accent);
    r.style.setProperty('--ec', _prefs.accent);
    r.style.setProperty('--gold-deep', rgbToHex(deep));
    [[.04, '04'], [.06, '06'], [.10, '10'], [.14, '14'], [.22, '22'], [.35, '35']].forEach(function (x) {
      r.style.setProperty('--accent-a' + x[1], rgba(c, x[0]));
    });
  }
  function rgbToHex(c) {
    return '#' + c.map(function (v) {
      return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2);
    }).join('');
  }
  function lowDevice() {
    if (!_prefs.autoPerformance) return false;
    try {
      return !!(navigator.connection && navigator.connection.saveData || navigator.deviceMemory && navigator.deviceMemory <= 4 || navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    } catch (e) {
      return false;
    }
  }
  function applyPreferences() {
    var r = root(),
      map = {
        settle: 'settle',
        fog: 'fog',
        dust: 'dust',
        highlight: 'highlight',
        paragraph: 'paragraph',
        endingSeq: 'endingseq',
        caret: 'caret',
        choiceFollow: 'choicefollow',
        pageBridge: 'pagebridge',
        titleBreath: 'titlebreath',
        oxygen: 'oxygen',
        nightLight: 'nightlight',
        focusParas: 'focusparas',
        ruler: 'ruler'
      };
    Object.keys(map).forEach(function (k) {
      r.setAttribute('data-v12-' + map[k], _prefs[k] ? 'on' : 'off');
    });
    r.setAttribute('data-v12-motion', _prefs.motionLevel === 'balanced' || _prefs.motionLevel === 'minimal' ? _prefs.motionLevel : 'rich');
    r.setAttribute('data-v12-contrast', _prefs.softContrast ? 'soft' : 'normal');
    r.setAttribute('data-v12-column', ['narrow', 'medium', 'wide'].indexOf(_prefs.column) >= 0 ? _prefs.column : 'medium');
    r.setAttribute('data-v12-bg', ['theme', 'dusk', 'forest', 'ink'].indexOf(_prefs.bgMood) >= 0 ? _prefs.bgMood : 'theme');
    r.classList.toggle('ngv12-focus', !!_prefs.focus);
    r.classList.toggle('ngv12-high-contrast', !!_prefs.highContrast);
    r.classList.toggle('ngv12-large-targets', !!_prefs.largeTargets);
    r.classList.toggle('ngv12-flat', !!_prefs.flat);
    r.classList.toggle('ngv12-lite', lowDevice());
    applyAccent();
    syncFocusButton();
    syncWash();
    applyGL();
  }
  function setPref(key, value) {
    if (!(key in DEFAULTS)) return false;
    _prefs[key] = value;
    savePrefs();
    if (key === 'accent' && !value) {
      try {
        applyTheme(resolveTheme(currentThemeId));
      } catch (e) {}
    }
    applyPreferences();
    try {
      syncAtmosphere();
    } catch (e) {}
    if (key === 'scrollMemory' && !value) restorePending = '';
    return true;
  }
  function syncWash() {
    var w = document.querySelector('.ngv12-wash');
    if (!w) return;
    var needed = _prefs.tempLight || _prefs.endingTint || _prefs.oxygen || _prefs.titleBreath || _prefs.nightLight;
    w.style.display = needed ? '' : 'none';
  }
  function isMobileRoute() {
    try {
      return document.documentElement.getAttribute('data-render') === 'mobile';
    } catch (e) {
      return false;
    }
  }
  function addRuler() {
    if (document.querySelector('.ngv12-ruler')) return;
    var ruler = document.createElement('div');
    ruler.className = 'ngv12-ruler';
    ruler.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ruler);
  }
  /* 手机版只留一条羁绊线（两条细 path，成本极低）；光雾、尘埃、色温都搬进 shader。 */
  function buildBondLayer() {
    if (document.querySelector('.ngv12-air')) return;
    var air = document.createElement('div');
    air.className = 'ngv12-air ngv12-air--lite';
    air.setAttribute('aria-hidden', 'true');
    air.insertAdjacentHTML('beforeend', '<svg class="ngv12-bond" viewBox="0 0 1000 700" preserveAspectRatio="none"><path d="M-30 580 C240 250 560 790 1030 170"/><path d="M-20 190 C300 520 660 20 1020 510"/></svg>');
    document.body.insertBefore(air, document.body.firstChild);
  }
  function buildDomLayers() {
    if (document.querySelector('.ngv12-air')) return;
    var wash = document.createElement('div');
    wash.className = 'ngv12-wash';
    wash.setAttribute('aria-hidden', 'true');
    var air = document.createElement('div');
    air.className = 'ngv12-air';
    air.setAttribute('aria-hidden', 'true');
    var glow = document.createElement('div');
    glow.className = 'ngv12-air__glow';
    air.appendChild(glow);
    for (var i = 0; i < 10; i++) {
      var d = document.createElement('i');
      d.className = 'ngv12-air__dust';
      d.style.setProperty('--x', 6 + i * 9.3 + '%');
      d.style.setProperty('--y', 18 + i * 17 % 72 + '%');
      d.style.setProperty('--s', 1 + i % 3 * .6 + 'px');
      d.style.setProperty('--d', 16 + i * 2.7 + 's');
      d.style.setProperty('--de', -i * 3.1 + 's');
      d.style.setProperty('--dx', (i % 2 ? 1 : -1) * (20 + i * 3) + 'px');
      air.appendChild(d);
    }
    air.insertAdjacentHTML('beforeend', '<svg class="ngv12-bond" viewBox="0 0 1000 700" preserveAspectRatio="none"><path d="M-30 580 C240 250 560 790 1030 170"/><path d="M-20 190 C300 520 660 20 1020 510"/></svg>');
    document.body.insertBefore(wash, document.body.firstChild);
    document.body.insertBefore(air, document.body.firstChild);
  }
  function glSoft() {
    return root().classList.contains('soft-motion');
  }
  function glReduce() {
    try {
      return root().classList.contains('no-motion') || !!(window.NGMotion && NGMotion.reduce) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }
  function hexRGB(v) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(v || ''));
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function cssRGB(name) {
    try {
      return hexRGB(getComputedStyle(root()).getPropertyValue(name).trim());
    } catch (e) {
      return null;
    }
  }
  /* --gold 是尘埃本体，--accent-a22 是它的阴影色（CSS 里两个不是同一个变量） */
  function glGold() {
    return hexRGB(_prefs.accent) || cssRGB('--gold') || [0.91, 0.79, 0.60];
  }
  function glAcc() {
    return hexRGB(_prefs.accent) || cssRGB('--accent') || cssRGB('--gold') || [0.91, 0.79, 0.60];
  }
  /* 把 css/07-living.css 里那几层的参数原样算出来交给 shader：
     .ngv12-wash 的四种底色（普通 / 深夜暖光 / 结局 / 氧气）+ 光雾 + 浮尘。 */
  function glState() {
    var r = root(),
      v = typeof view !== 'undefined' ? view : '';
    var soft = glSoft(),
      reduce = glReduce();
    var hour = r.getAttribute('data-v12-hour');
    var st = {
      fog: _prefs.fog ? 1 : 0,
      dust: _prefs.dust && !soft && !reduce ? 1 : 0,
      weather: 0,
      reduce: reduce ? 1 : 0,
      edge: [110 / 255, 150 / 255, 160 / 255, .08],
      wg: [0.90, 0.62, 0.50, 1.10],
      ws: [0.68, 0, 0, 0],
      gold: glGold(),
      acc: glAcc()
    };
    if (_prefs.weather) {
      var w = r.getAttribute('data-v12-weather');
      st.weather = w === 'rain' ? 1 : w === 'snow' ? 2 : 0;
    }
    var op = _prefs.titleBreath || _prefs.tempLight || _prefs.endingTint || _prefs.oxygen ? 1 : 0;
    var flags = 0,
      period = 0;
    if (_prefs.endingTint && v === 'ending' && endingRGB) {
      st.edge = [endingRGB[0] / 255, endingRGB[1] / 255, endingRGB[2] / 255, .16];
      st.wg = [.82, .64, .50, 1.06];
      st.ws[0] = .72;
      op *= .52;
    } else if (_prefs.nightLight && hour === 'late') {
      st.edge = [189 / 255, 126 / 255, 76 / 255, .10];
      st.wg[1] = .70;
      st.ws[0] = .72;
      op *= .34;
    } else {
      op *= hour === 'day' && _prefs.nightLight ? .14 : .34;
    }
    if (_prefs.bgMood === 'dusk') st.edge = [190 / 255, 112 / 255, 86 / 255, .13];else if (_prefs.bgMood === 'forest') st.edge = [76 / 255, 140 / 255, 116 / 255, .13];else if (_prefs.bgMood === 'ink') st.edge = [130 / 255, 140 / 255, 160 / 255, .06];
    var meter = document.querySelector('.meter');
    if (_prefs.oxygen && meter && meter.classList.contains('low')) {
      flags |= 2;
      st.wg = [1.10, .88, .50, .50];
      try {
        period = parseFloat(r.style.getPropertyValue('--ngv12-heartbeat')) || 2.2;
      } catch (e) {
        period = 2.2;
      }
      op = 1;
    }
    if (v === 'title' && _prefs.titleBreath) flags |= 1;
    if (r.classList.contains('ngv12-silence')) flags |= 4;
    st.ws[1] = op;
    st.ws[2] = period;
    st.ws[3] = flags;
    return st;
  }
  var glCur = null,
    glRaf = 0;
  /* CSS 的 transition: ... 1.2s ease = cubic-bezier(.25,.1,.25,1) */
  function glEase(t) {
    var x1 = .25,
      y1 = .1,
      x2 = .25,
      y2 = 1,
      u = t,
      k,
      mt,
      x,
      dx;
    for (k = 0; k < 5; k++) {
      mt = 1 - u;
      x = 3 * mt * mt * u * x1 + 3 * mt * u * u * x2 + u * u * u;
      dx = 3 * mt * mt * x1 + 6 * mt * u * (x2 - x1) + 3 * u * u * (1 - x2);
      u = Math.max(0, Math.min(1, u - (x - t) / (Math.abs(dx) < 1e-4 ? 1e-4 : dx)));
    }
    mt = 1 - u;
    return 3 * mt * mt * u * y1 + 3 * mt * u * u * y2 + u * u * u;
  }
  function glSame(a, b) {
    for (var i = 0; i < 4; i++) {
      if (Math.abs(a.edge[i] - b.edge[i]) > 1e-4) return false;
      if (Math.abs(a.wg[i] - b.wg[i]) > 1e-4) return false;
      if (Math.abs(a.ws[i] - b.ws[i]) > 1e-4) return false;
    }
    return a.fog === b.fog && a.dust === b.dust && a.weather === b.weather && a.reduce === b.reduce;
  }
  function glBlend(a, b, t) {
    return {
      fog: b.fog,
      dust: b.dust,
      weather: b.weather,
      reduce: b.reduce,
      gold: b.gold,
      acc: b.acc,
      edge: a.edge.map(function (x, i) {
        return x + (b.edge[i] - x) * t;
      }),
      wg: a.wg.map(function (x, i) {
        return x + (b.wg[i] - x) * t;
      }),
      ws: a.ws.map(function (x, i) {
        return x + (b.ws[i] - x) * t;
      })
    };
  }
  function glPush(v) {
    try {
      window.NGGL.setV12(v);
    } catch (e) {}
  }
  function applyGL() {
    if (!(window.NGGL && window.NGGL.setV12)) return;
    var next = glState();
    if (!glCur) {
      glCur = next;
      glPush(next);
      return;
    }
    if (glSame(glCur, next)) {
      glCur = next;
      return;
    }
    var from = glCur,
      start = window.performance && performance.now ? performance.now() : Date.now();
    if (glRaf) {
      try {
        cancelAnimationFrame(glRaf);
      } catch (e) {}
      glRaf = 0;
    }
    var _step = function step(now) {
      var t = Math.min(1, (now - start) / 1200);
      glCur = glBlend(from, next, glEase(t));
      glPush(glCur);
      if (t < 1) {
        glRaf = requestAnimationFrame(_step);
      } else {
        glRaf = 0;
        glCur = next;
      }
    };
    glRaf = requestAnimationFrame(_step);
  }
  function watchGL() {
    if (glWatch || typeof MutationObserver === 'undefined') return;
    glWatch = new MutationObserver(function () {
      var cl = root().classList;
      if (cl.contains('ng-gl')) {
        root().setAttribute('data-v12-gl', 'on');
        dropDomLayers();
        buildBondLayer();
        applyGL();
      } else if (cl.contains('ng-gl-off')) {
        root().setAttribute('data-v12-gl', 'off');
        buildDomLayers();
        applyGL();
      }
    });
    glWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
  }
  function dropDomLayers() {
    var w = document.querySelector('.ngv12-wash');
    if (w && w.remove) w.remove();
    var a = document.querySelector('.ngv12-air:not(.ngv12-air--lite)');
    if (a && a.remove) a.remove();
  }
  function ensureLayers() {
    addRuler();
    var cl = root().classList;
    if (cl.contains('ng-gl')) {
      root().setAttribute('data-v12-gl', 'on');
      dropDomLayers();
      buildBondLayer();
      applyGL();
      return;
    }
    if (cl.contains('ng-gl-off')) {
      root().setAttribute('data-v12-gl', 'off');
      buildDomLayers();
      return;
    }
    /* 还在等 WebGL 决定：先别叠全屏层，给一个 4 秒的兜底 */
    root().setAttribute('data-v12-gl', 'pending');
    buildBondLayer();
    watchGL();
    applyGL();
    if (!glTimer) glTimer = setTimeout(function () {
      var c = root().classList;
      if (!c.contains('ng-gl') && !c.contains('ng-gl-off')) {
        root().setAttribute('data-v12-gl', 'off');
        buildDomLayers();
      } else if (c.contains('ng-gl')) {
        dropDomLayers();
        buildBondLayer();
        applyGL();
      }
    }, 4000);
  }

  /* ---------- 每日一句：由本故事真实正文确定，不引入网络语录 ---------- */
  function allStoryLines() {
    var out = [];
    try {
      (CFG.nights || []).forEach(function (n) {
        Object.keys(n.nodes || {}).forEach(function (id) {
          var node = n.nodes[id];
          (node.text || []).forEach(function (t) {
            var raw = typeof t === 'string' ? t : t && t.content || '';
            var s = strip(raw);
            if (s.length >= 10 && s.length <= 110) out.push({
              text: s,
              night: n.name || '',
              node: id
            });
          });
        });
      });
    } catch (e) {}
    return out.slice(0, 500);
  }
  function hash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }
  function daily() {
    var lines = allStoryLines();
    if (!lines.length) return {
      text: CFG && CFG.meta && CFG.meta.subtitle || '今夜，也有话想说。',
      night: CFG && CFG.meta && CFG.meta.title || '夜莺'
    };
    var day = new Date();
    var key = day.getFullYear() + '-' + (day.getMonth() + 1) + '-' + day.getDate() + '|' + storyId();
    return lines[(hash(key) + dailyOffset) % lines.length];
  }
  function mountTitleExtras() {
    if (typeof view === 'undefined' || view !== 'title') return;
    var host = document.querySelector('.title-stage');
    if (!host || host.querySelector('.ngv16-capsule-bar')) return;
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var bar = document.createElement('div');
    bar.className = 'ngv16-capsule-bar';
    var q = daily(),
      b = document.createElement('button');
    b.type = 'button';
    b.className = 'ngv12-daily-title';
    b.setAttribute('data-act', 'v12-open');
    b.setAttribute('aria-label', isEn ? 'Open Reading Room' : '打开阅读舱');
    var label = document.createElement('span');
    label.className = 'ngv12-daily-pill';
    label.textContent = isEn ? 'Reading Room' : '阅读舱';
    var text = document.createElement('em');
    text.className = 'ngv12-daily-q';
    text.textContent = '“' + q.text + '”';
    var arr = document.createElement('i');
    arr.className = 'ngv12-daily-arr';
    arr.setAttribute('aria-hidden', 'true');
    arr.textContent = '›';
    b.appendChild(label);
    b.appendChild(text);
    b.appendChild(arr);
    bar.appendChild(b);
    var at = document.createElement('button');
    at.type = 'button';
    at.className = 'ngv16-atelier-pill';
    at.setAttribute('data-act', 'ngat-open');
    at.setAttribute('aria-label', isEn ? 'Open Nocturne Atelier' : '打开夜莺工坊');
    at.innerHTML = '<span class="ngv16-at-ico" aria-hidden="true">❖</span><span class="ngv16-at-txt">' + (isEn ? 'Atelier' : '夜莺工坊') + '</span><i class="ngv12-daily-arr" aria-hidden="true">›</i>';
    bar.appendChild(at);
    host.appendChild(bar);
  }

  /* ---------- 阅读记录 / 新内容 ---------- */
  function recordEvent(type, title, detail, key) {
    if (key && data.events.some(function (e) {
      return e.key === key;
    })) return;
    data.events.push({
      type: type,
      title: String(title || ''),
      detail: String(detail || ''),
      at: Date.now(),
      key: key || ''
    });
    if (data.events.length > 100) data.events = data.events.slice(-100);
    saveData();
  }
  function detectNew() {
    if (typeof S === 'undefined' || !S) return;
    var ach = Array.isArray(S.achievements) ? S.achievements : [],
      mem = Array.isArray(S.seenMemories) ? S.seenMemories : [];
    if (!data.knownAch.length && !data.knownMem.length) {
      data.knownAch = ach.slice();
      data.knownMem = mem.slice();
      saveData();
      return;
    }
    var freshA = ach.filter(function (id) {
      return data.knownAch.indexOf(id) < 0;
    });
    var freshM = mem.filter(function (id) {
      return data.knownMem.indexOf(id) < 0;
    });
    freshA.forEach(function (id) {
      if (data.newAch.indexOf(id) < 0) data.newAch.push(id);
    });
    freshM.forEach(function (id) {
      if (data.newMem.indexOf(id) < 0) data.newMem.push(id);
    });
    data.knownAch = ach.slice();
    data.knownMem = mem.slice();
    if (freshA.length || freshM.length) {
      saveData();
      toast('新 的 光 落 进 阅 读 舱 · ' + (freshA.length + freshM.length) + ' 项', '✦');
    }
  }
  function afterRender(previous) {
    ensureLayers();
    applyPreferences();
    var r = root();
    r.setAttribute('data-v12-view', typeof view !== 'undefined' ? view : 'title');
    var night = nowNight(),
      ns = nowState(),
      node = night && ns ? (night.nodes || {})[ns.node] : null;
    var key = nodeKey();
    if (previous && previous !== key && typeof view !== 'undefined' && view === 'game' && _prefs.pageBridge) {
      r.classList.remove('ngv12-turn');
      void r.offsetWidth;
      r.classList.add('ngv12-turn');
      setTimeout(function () {
        r.classList.remove('ngv12-turn');
      }, 680);
    }
    if (night && ns && node && (view === 'game' || view === 'ending')) {
      var title = view === 'ending' ? '抵达结局' : '读到 · ' + (night.name || '');
      var first = strip(((node.text || [])[0] || {}).content || (node.text || [])[0] || '').slice(0, 44);
      recordEvent(view === 'ending' ? 'ending' : 'node', title, first, key + '|' + view);
      if (view === 'ending') {
        var e = (CFG.memories || []).find(function (x) {
          return x.id === node.ending;
        }) || {};
        var c = rgb(e.color || '');
        endingRGB = c || [232, 201, 154];
        r.style.setProperty('--ngv12-ending', rgba(c || [232, 201, 154], .16));
      }
    }
    r.setAttribute('data-v12-ending', _prefs.endingTint && view === 'ending' ? 'on' : 'off');
    mountTitleExtras();
    syncAtmosphere();
    syncDynamic();
    detectNew();
    prepareScrollRestore();
  }
  function syncAtmosphere() {
    var r = root(),
      ns = nowState(),
      night = nowNight(),
      weather = 'clear';
    try {
      var bg = themeBackground();
      if (currentThemeId === 'v10' || bg.rain) weather = 'rain';else if (bg.snow) weather = 'snow';
    } catch (e) {}
    r.setAttribute('data-v12-weather', _prefs.weather ? weather : 'clear');
    var hour = new Date().getHours(),
      ct = document.querySelector('.clock-time');
    if (ct && /^\d{1,2}:/.test(ct.textContent)) hour = parseInt(ct.textContent, 10);
    var seg = hour >= 23 || hour < 5 ? 'late' : hour >= 7 && hour < 17 ? 'day' : 'dusk';
    r.setAttribute('data-v12-hour', seg);
    r.setAttribute('data-v12-bond', _prefs.bond && ns && Number(ns.bond) > 0 ? 'on' : 'off');
    r.setAttribute('data-v12-ending', _prefs.endingTint && typeof view !== 'undefined' && view === 'ending' ? 'on' : 'off');
    var meter = document.querySelector('.meter'),
      low = meter && meter.classList.contains('low');
    r.setAttribute('data-v12-meter', low ? 'low' : 'normal');
    if (meter) {
      var bar = meter.querySelector('.meter__bar i'),
        p = bar ? parseFloat(bar.style.width) || 100 : 100;
      r.style.setProperty('--ngv12-heartbeat', (1.25 + Math.max(0, Math.min(100, p)) / 100 * 1.6).toFixed(2) + 's');
    }
    syncWash();
    applyGL();
  }
  function syncDynamic() {
    syncAtmosphere();
    document.querySelectorAll('.ng-go').forEach(function (p) {
      if (p.classList.contains('ngv12-hl-go')) return;
      var hs = p.matches('[class*="hl-"]') ? [p] : Array.prototype.slice.call(p.querySelectorAll('[class*="hl-"]'));
      hs.forEach(function (h) {
        h.querySelectorAll('.tw').forEach(function (t, i) {
          t.style.setProperty('--h', i);
        });
      });
      if (hs.length) p.classList.add('ngv12-hl-go');
    });
    var ns = nowState(),
      night = nowNight();
    if (ns && night) {
      var total = 0;
      Object.keys(ns.visited || {}).forEach(function (k) {
        total += Number(ns.visited[k]) || 0;
      });
      var repeat = Math.max(0, total - Object.keys(ns.visited || {}).length),
        target = document.querySelector('.side-night b');
      if (target && repeat > 0 && !target.querySelector('.ngv12-runmark')) {
        var m = document.createElement('em');
        m.className = 'ngv12-runmark';
        m.textContent = '重逢 ' + (repeat + 1) + ' 次';
        target.appendChild(m);
      }
    }
    syncFocusButton();
  }

  /* ---------- 专注 / 标尺 / 手势 / 位置记忆 ---------- */
  function syncFocusButton() {
    var old = document.querySelector('.ngv12-focus-exit');
    if (!_prefs.focus || typeof view !== 'undefined' && view === 'title') {
      if (old) old.remove();
      return;
    }
    if (!old && typeof app !== 'undefined' && app) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ngv12-focus-exit';
      b.setAttribute('data-act', 'v12-focus');
      b.textContent = '退出专注 · F';
      app.appendChild(b);
    }
  }
  function toggleFocus() {
    _prefs.focus = !_prefs.focus;
    savePrefs();
    applyPreferences();
    toast(_prefs.focus ? '专 注 阅 读 · 只 留 下 这 一 页' : '已 退 出 专 注', '☾');
  }
  function scrollMap() {
    return readStore(SCROLL_KEY, {});
  }
  function saveScroll(el) {
    if (!_prefs.scrollMemory || !el) return;
    var map = scrollMap(),
      box = el;
    map[nodeKey()] = {
      y: box.scrollTop,
      ratio: box.scrollHeight > box.clientHeight ? box.scrollTop / (box.scrollHeight - box.clientHeight) : 0,
      at: Date.now()
    };
    var keys = Object.keys(map);
    if (keys.length > 36) {
      keys.sort(function (a, b) {
        return (map[a].at || 0) - (map[b].at || 0);
      });
      keys.slice(0, keys.length - 36).forEach(function (k) {
        delete map[k];
      });
    }
    writeStore(SCROLL_KEY, map);
  }
  function prepareScrollRestore() {
    restorePending = _prefs.scrollMemory ? nodeKey() : '';
    setTimeout(tryRestoreScroll, 900);
  }
  function tryRestoreScroll() {
    if (!restorePending || !_prefs.scrollMemory) return;
    try {
      if (typeof typer !== 'undefined' && typer.active) return;
    } catch (e) {}
    var box = document.querySelector('.text-box.viewport'),
      saved = scrollMap()[restorePending];
    if (!box || !saved) {
      restorePending = '';
      return;
    }
    var y = saved.ratio > 0 ? saved.ratio * (box.scrollHeight - box.clientHeight) : saved.y;
    box.scrollTop = Math.max(0, y || 0);
    restorePending = '';
  }

  /* ---------- 导出 / 复制 / 明信片 ---------- */
  function quoteList() {
    try {
      return S && Array.isArray(S.quotes) ? S.quotes : [];
    } catch (e) {
      return [];
    }
  }
  function quoteText() {
    return quoteList().map(function (q, i) {
      return i + 1 + '. ' + q.text + '\n   —— ' + nightName(q.night) + ' · ' + fmtTime(q.at);
    }).join('\n\n');
  }
  function nightName(id) {
    try {
      var n = (CFG.nights || []).find(function (x) {
        return x.id === id;
      });
      return n ? n.name : id || '夜莺';
    } catch (e) {
      return id || '夜莺';
    }
  }
  function download(name, content, type) {
    try {
      var blob = content instanceof Blob ? content : new Blob([content], {
          type: type || 'text/plain;charset=utf-8'
        }),
        url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1500);
      return true;
    } catch (e) {
      toast('导出失败 · 请换现代浏览器', '!');
      return false;
    }
  }
  function copyText(text) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text;
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.appendChild(t);
      t.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      t.remove();
      toast(ok ? '摘句已复制' : '复制失败 · 请使用 TXT 导出', ok ? '✦' : '!');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () {
      toast('摘 句 已 复 制', '✦');
    }, fallback);else fallback();
  }
  function wrapCanvas(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    var raw = String(text || ''),
      isLatin = /^[\x20-\x7e\u2010-\u203f]+$/.test(raw);
    var tokens = isLatin ? raw.split(/(\s+)/) : raw.split('');
    var line = '',
      lines = [];
    tokens.forEach(function (ch) {
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.trim()) {
        lines.push(line.trim());
        line = ch.replace(/^\s+/, '');
      } else line = test;
    });
    if (line.trim()) lines.push(line.trim());
    lines.slice(0, maxLines).forEach(function (l, i) {
      var out = i === maxLines - 1 && lines.length > maxLines ? l.slice(0, -1) + '…' : l;
      ctx.fillText(out, x, y + i * lineHeight);
    });
    return Math.min(lines.length, maxLines);
  }
  function drawNightingaleCard(canvas, opts) {
    var isBook = opts.layout === 'bookmark';
    var W = isBook ? 900 : 1500,
      H = isBook ? 1600 : 960;
    canvas.width = W;
    canvas.height = H;
    var c = canvas.getContext('2d');
    if (!c) return false;
    var paper = opts.style === 'paper';
    var bg1 = paper ? '#f6f1e6' : '#0c131c',
      bg2 = paper ? '#ece3d0' : '#141f2a',
      bg3 = paper ? '#e3d7be' : '#070b10';
    var ink = paper ? '#27221c' : '#efe5d2',
      dim = paper ? 'rgba(56,48,38,.66)' : 'rgba(206,200,214,.68)';
    var gold = paper ? '#8c6630' : '#e8c99a',
      lineCol = paper ? 'rgba(140,102,48,.34)' : 'rgba(232,201,154,.34)';
    var lineSoft = paper ? 'rgba(140,102,48,.14)' : 'rgba(232,201,154,.12)';
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, bg1);
    g.addColorStop(.55, bg2);
    g.addColorStop(1, bg3);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    var rg = c.createRadialGradient(W * .5, H * .68, 12, W * .5, H * .68, Math.max(W, H) * .52);
    rg.addColorStop(0, paper ? 'rgba(176,136,74,.14)' : (opts.color || '#e8c99a') + '38');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, W, H);
    /* 纸纹星尘颗粒（确定性分布，零抖动） */
    for (var i = 0; i < 120; i++) {
      var px = (i * 197 + 83) % (W - 40) + 20,
        py = (i * 311 + 47) % (H - 40) + 20;
      c.globalAlpha = (paper ? .04 : .07) + i % 7 * .018;
      c.fillStyle = paper ? '#7a6544' : '#f4dfb8';
      c.beginPath();
      c.arc(px, py, 1 + i % 3 * .4, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    var pad = isBook ? 48 : 52;
    c.strokeStyle = lineCol;
    c.lineWidth = 2;
    c.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
    c.strokeStyle = lineSoft;
    c.lineWidth = 1;
    c.strokeRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2);
    var serif = '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif';
    c.textAlign = 'center';
    if (isBook) {
      c.fillStyle = gold;
      c.font = '22px ' + serif;
      c.fillText('N I G H T I N G A L E  ·  夜 莺', W / 2, 155);
      c.font = '58px ' + serif;
      c.fillText(opts.symbol || '✦', W / 2, 315);
      c.fillStyle = ink;
      c.font = '50px ' + serif;
      c.fillText(opts.title || '夜 莺', W / 2, 425);
      c.fillStyle = lineCol;
      c.fillRect(W / 2 - 90, 470, 180, 1);
      c.fillStyle = ink;
      c.font = '30px ' + serif;
      wrapCanvas(c, opts.text || '', W / 2, 600, W - 200, 60, 8);
      c.fillStyle = dim;
      c.font = '22px ' + serif;
      if (opts.meta) c.fillText(opts.meta, W / 2, 1260);
      if (opts.sub) c.fillText(opts.sub, W / 2, 1312);
      c.fillStyle = gold;
      c.globalAlpha = .72;
      c.font = '19px ' + serif;
      c.fillText(opts.foot || '有些爱只能记住', W / 2, 1455);
      c.globalAlpha = 1;
    } else {
      c.fillStyle = gold;
      c.font = '20px ' + serif;
      c.fillText('N I G H T I N G A L E  ·  夜 莺 笺', W / 2, 142);
      c.font = '44px ' + serif;
      c.fillText(opts.symbol || '✦', W / 2, 248);
      c.fillStyle = ink;
      c.font = '44px ' + serif;
      c.fillText(opts.title || '夜 莺', W / 2, 332);
      c.fillStyle = lineCol;
      c.fillRect(W / 2 - 110, 372, 220, 1);
      c.fillStyle = ink;
      c.font = '30px ' + serif;
      wrapCanvas(c, opts.text || '', W / 2, 468, W - 280, 56, 4);
      c.fillStyle = dim;
      c.font = '20px ' + serif;
      c.fillText([opts.meta, opts.sub].filter(Boolean).join('  ·  '), W / 2, 768);
      c.fillStyle = gold;
      c.globalAlpha = .72;
      c.font = '18px ' + serif;
      c.fillText(opts.foot || '有些爱只能记住', W / 2, 838);
      c.globalAlpha = 1;
    }
    return true;
  }
  function postcard() {
    var night = nowNight(),
      ns = nowState(),
      node = night && ns ? (night.nodes || {})[ns.node] : null;
    var isEnding = !!(node && node.ending);
    var e = isEnding ? (CFG.memories || []).find(function (x) {
      return x.id === node.ending;
    }) || {} : {};
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var q = daily();
    var old = document.querySelector('.ngv18-card-modal');
    if (old) old.remove();
    var state = {
      style: 'night',
      layout: 'bookmark',
      symbol: e.symbol || '☾',
      color: e.color || '#e8c99a',
      title: isEnding ? e.name || '结局' : CFG && CFG.meta && CFG.meta.title || '夜莺',
      text: isEnding && e.epilogue ? e.epilogue : q.text || '有些爱只能记住。',
      meta: night && night.name || CFG && CFG.meta && CFG.meta.tagline || '第七夜 · 听雨',
      sub: (isEn ? 'Clues ' : '线索 ') + (ns && ns.clues ? ns.clues.length : 0) + ' · ' + new Date().toLocaleDateString(isEn ? 'en-US' : 'zh-CN'),
      foot: CFG && CFG.meta && CFG.meta.subtitle || '有些爱只能记住'
    };
    var wrap = document.createElement('div');
    wrap.className = 'ngv18-card-modal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', isEn ? 'Nightingale Keepsake Card' : '夜莺笺 · 离线纪念卡');
    wrap.innerHTML = '<div class="ngv18-card-box">' + '<div class="ngv18-card-head">' + '<div><span class="ngv18-card-kicker">' + (isEn ? 'KEEPSAKE STUDIO · OFFLINE' : '夜 莺 笺 · 离 线 制 笺') + '</span><h3>' + (isEn ? 'Nightingale Card' : '夜 莺 纸 墨 书 签') + '</h3></div>' + '<button type="button" class="ngv18-card-x" data-card-close aria-label="' + (isEn ? 'Close' : '关闭') + '">✕</button>' + '</div>' + '<div class="ngv18-card-body">' + '<div class="ngv18-card-stage"><canvas class="ngv18-card-cv"></canvas></div>' + '<div class="ngv18-card-ctrl">' + '<div class="ngv18-card-row"><span>' + (isEn ? 'Paper' : '纸 墨') + '</span><div class="ngv18-chips">' + '<button type="button" class="ngv18-chip is-on" data-card-style="night">' + (isEn ? 'Ink Night' : '墨 夜 金') + '</button>' + '<button type="button" class="ngv18-chip" data-card-style="paper">' + (isEn ? 'Warm Paper' : '宣 纸 暖') + '</button>' + '</div></div>' + '<div class="ngv18-card-row"><span>' + (isEn ? 'Format' : '形 制') + '</span><div class="ngv18-chips">' + '<button type="button" class="ngv18-chip is-on" data-card-layout="bookmark">' + (isEn ? 'Bookmark' : '竖 版 书 签') + '</button>' + '<button type="button" class="ngv18-chip" data-card-layout="postcard">' + (isEn ? 'Postcard' : '横 版 明 信 片') + '</button>' + '</div></div>' + '<div class="ngv18-card-row ngv18-card-row--col"><span>' + (isEn ? 'Line' : '笺 语') + '</span>' + '<textarea class="ngv18-card-ta" rows="3" maxlength="120"></textarea>' + '<button type="button" class="ngv18-card-swap" data-card-swap>' + (isEn ? '↻ Another line from story' : '↻ 换 一 句 故 事 原 文') + '</button>' + '</div>' + '<div class="ngv18-card-foot">' + '<button type="button" class="btn ngv18-card-save" data-card-export>' + (isEn ? 'Export Offline PNG' : '导 出 高 清 PNG') + '</button>' + '</div>' + '</div>' + '</div>' + '</div>';
    document.body.appendChild(wrap);
    var cv = wrap.querySelector('.ngv18-card-cv');
    var ta = wrap.querySelector('.ngv18-card-ta');
    ta.value = state.text;
    function paint() {
      state.text = ta.value.trim() || state.foot;
      drawNightingaleCard(cv, state);
      cv.className = 'ngv18-card-cv ' + (state.layout === 'bookmark' ? 'is-book' : 'is-post');
    }
    paint();
    function closeModal() {
      document.removeEventListener('keydown', onEsc, true);
      if (wrap.parentNode) wrap.remove();
    }
    function onEsc(ev) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        closeModal();
      }
    }
    document.addEventListener('keydown', onEsc, true);
    ta.addEventListener('input', paint);
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap || ev.target.closest('[data-card-close]')) {
        closeModal();
        return;
      }
      var stBtn = ev.target.closest('[data-card-style]');
      if (stBtn) {
        state.style = stBtn.getAttribute('data-card-style');
        wrap.querySelectorAll('[data-card-style]').forEach(function (b) {
          b.classList.toggle('is-on', b === stBtn);
        });
        paint();
        return;
      }
      var lyBtn = ev.target.closest('[data-card-layout]');
      if (lyBtn) {
        state.layout = lyBtn.getAttribute('data-card-layout');
        wrap.querySelectorAll('[data-card-layout]').forEach(function (b) {
          b.classList.toggle('is-on', b === lyBtn);
        });
        paint();
        return;
      }
      if (ev.target.closest('[data-card-swap]')) {
        dailyOffset++;
        var nq = daily();
        ta.value = nq.text;
        paint();
        return;
      }
      if (ev.target.closest('[data-card-export]')) {
        paint();
        var fname = '夜莺笺-' + String(state.title || '夜莺').replace(/[\\/:*?"<>|]/g, '') + '-' + (state.layout === 'bookmark' ? '书签' : '明信片') + '.png';
        var done = function done(blob) {
          if (blob && download(fname, blob, 'image/png')) toast(isEn ? 'Card exported' : '夜 莺 笺 已 导 出', '✦');
        };
        if (cv.toBlob) cv.toBlob(done, 'image/png');else {
          var a = document.createElement('a');
          a.href = cv.toDataURL('image/png');
          a.download = fname;
          a.click();
          toast(isEn ? 'Card exported' : '夜 莺 笺 已 导 出', '✦');
        }
      }
    });
  }

  /* ---------- 面板片段 ---------- */
  function toggle(key, name, desc) {
    return '<button type="button" class="ngv12-toggle" data-act="v12-toggle" data-key="' + key + '" aria-pressed="' + (_prefs[key] ? 'true' : 'false') + '"><span><b>' + name + '</b><small>' + desc + '</small></span><i class="ngv12-switch"></i></button>';
  }
  function section(title, note, body) {
    return '<section class="ngv12-section"><div class="ngv12-section__title"><span>' + title + '</span><small>' + (note || '') + '</small></div>' + body + '</section>';
  }
  function meterline(name, value, total) {
    return '<div class="ngv12-meterline"><span>' + esc(name) + '</span><i style="--p:' + pct(value, total) + '%"></i><b>' + value + '/' + total + '</b></div>';
  }
  function overviewHTML() {
    var n = nowNight(),
      ns = nowState(),
      q = daily(),
      nodes = n && n.nodes ? Object.keys(n.nodes).length : 0,
      visited = ns ? Object.keys(ns.visited || {}).length : 0;
    var body = '<div class="ngv12-daily"><blockquote>“' + esc(q.text) + '”</blockquote><cite>' + esc(q.night || '夜莺') + ' · 每日一句只从当前故事的真实正文里取</cite></div>';
    body += '<div class="ngv12-actions"><button class="btn" data-act="v12-focus">' + (_prefs.focus ? '退出专注' : '进入专注') + '</button><button class="btn ghost" data-act="v12-daily-next">换一句</button><button class="btn ghost" data-act="v12-postcard">生成结局明信片</button></div>';
    if (n && ns) body += section('此 刻 的 阅 读', '只读原引擎数据', meterline('本夜节点', Math.min(nodes, visited + (ns.node ? 1 : 0)), nodes) + meterline('结局', S.seenMemories.length, (CFG.memories || []).length) + meterline('成就', S.achievements.length, (CFG.achievements || []).length));
    body += section('阅 读 舱 导 览', '手账 · 摘句 · 专注 · 伴读', '<div class="ngv12-grid">' + [['动画与衔接', '落字、光雾、段落、结局与镜头连续。'], ['故事氛围', '氧气、天气、时辰、羁绊与结局情绪。'], ['阅读沉浸', '专注、段落聚焦、标尺、暖光与休息提醒。'], ['文学收藏', '摘句、明信片、时光轴与双图鉴。'], ['探索反馈', '新内容、完成度、路径、提示与抉择回顾。'], ['个性化系统', '颜色、栏宽、手势、周报、无障碍与性能。']].map(function (x) {
      return '<div class="ngv12-card"><h4>' + x[0] + '</h4><p>' + x[1] + '</p></div>';
    }).join('') + '</div>');
    return body;
  }
  function motionHTML() {
    var a = '<div class="ngv12-grid">' + toggle('settle', '逐字落定回弹', '字先亮、轻收，再安定在纸上。') + toggle('fog', '光雾明暗呼吸', '独立于旧雾层，不抢 GSAP 时间线。') + toggle('dust', '空气体积尘埃', '十枚纯 CSS 微粒，无额外画布。') + toggle('highlight', '高亮字符错峰', '一句打完才让关键词逐字泛光。') + toggle('paragraph', '段落错峰衔接', '每段从轻微模糊里浮出。') + toggle('endingSeq', '结局落幕序列', '正文、后记、统计分拍抵达。') + toggle('caret', '光标柔和心跳', '光标像呼吸，不像机器闪烁。') + toggle('choiceFollow', '选项跟随落定', '选项出现后有一段柔和的收尾。') + toggle('pageBridge', '翻页镜头衔接', '换节点时保留同一镜头的方向感。') + toggle('titleBreath', '标题光晕呼吸', '返回标题也处在同一片空气里。') + '</div>';
    var b = '<div class="ngv12-grid">' + toggle('oxygen', '氧气低量心跳', '只在 .meter.low 时让画面边缘随余量脉动。') + toggle('tempLight', '场景边缘色温', '为主题与场景补一层很淡的环境光。') + toggle('ripple', '关键词触摸涟漪', '点真实高亮词时，在指尖开一圈光。') + toggle('silence', '沉默时世界变轻', '沉默选项的 2.5 秒里压暗 HUD。') + toggle('weather', '故事天气微粒', '雨夜变成雨丝，其余场景保留浮尘。') + toggle('hourLight', '随剧情时辰换光', '优先读故事时钟，没有再读本机时辰。') + toggle('bond', '羁绊光丝', '故事有羁绊时，背景长出两条很淡的线。') + toggle('endingTint', '结局情绪色温', '使用结局自己的颜色染亮下边缘。') + '</div>';
    return section('动 画 与 衔 接', '落字与转场', a) + section('故 事 氛 围', '光影与呼吸', b);
  }
  function readingHTML() {
    var body = '<div class="ngv12-grid">' + toggle('focus', '一键专注阅读', '淡化 HUD 与侧栏；F 键或右上角可退出。') + toggle('focusParas', '当前段落聚焦', '鼠标阅读时，其余段落轻轻退后。') + toggle('ruler', '随行阅读标尺', '桌面鼠标在正文里移动时显示细线。') + toggle('nightLight', '深夜自动暖光', '23:00–05:00 给下边缘一点暖色。') + toggle('scrollMemory', '精确滚动位置记忆', '同一段重开时回到上次滚动比例。') + toggle('breakReminder', '阅读休息提醒', '连续阅读 20 / 45 分钟时轻轻提醒。') + toggle('softContrast', '柔对比阅读', '降低正文与背景之间的刺激感。') + '</div>';
    body += '<div class="ngv12-field"><span>动效密度</span><div class="setting-chips">' + [['rich', '丰盈'], ['balanced', '均衡'], ['minimal', '克制']].map(function (x) {
      return '<button class="chip ' + (_prefs.motionLevel === x[0] ? 'active' : '') + '" data-act="v12-set" data-key="motionLevel" data-value="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div></div>';
    body += '<p class="setting-note">系统的“减少动态”优先级最高。柔和档会停常驻微粒；旧内核和弱机也能继续阅读。</p>';
    return section('阅 读 沉 浸', '安静与护眼', body);
  }
  function quotesHTML() {
    var all = quoteList(),
      visible = all.filter(function (q) {
        return !quoteQuery || String(q.text).toLowerCase().indexOf(quoteQuery.toLowerCase()) >= 0;
      });
    var actions = '<input class="ngv12-search" data-v12-search type="search" placeholder="在摘句里找几个字" value="' + esc(quoteQuery) + '"><div class="ngv12-actions"><button class="btn ghost" data-act="v12-export-txt">导出 TXT</button><button class="btn ghost" data-act="v12-export-json">导出 JSON</button><button class="btn ghost" data-act="v12-copy">复制全部</button></div>';
    if (!all.length) return actions + '<div class="ngv12-empty">还没有摘句。<br>阅读时按 Q，或点正文顶栏的书签。</div>';
    return actions + (visible.length ? visible.map(function (q) {
      return '<article class="ngv12-quote" data-search="' + esc(String(q.text).toLowerCase()) + '"><p>' + esc(q.text) + '</p><small>' + esc(nightName(q.night)) + ' · ' + fmtTime(q.at) + '</small></article>';
    }).join('') : '<div class="ngv12-empty">没有找到这一句。</div>');
  }
  function timelineHTML() {
    if (!data.events.length) return '<div class="ngv12-empty">继续读几段，这里会出现真实的时间线。<br>只记录本机，不上传。</div>';
    return '<div class="ngv12-timeline">' + data.events.slice(-24).reverse().map(function (e) {
      return '<div class="ngv12-event"><b>' + esc(e.title) + '</b><p>' + fmtTime(e.at) + (e.detail ? ' · ' + esc(e.detail) : '') + '</p></div>';
    }).join('') + '</div>';
  }
  function endingAtlasHTML() {
    var list = CFG.memories || [];
    if (!list.length) return '<div class="ngv12-empty">这个故事没有结局卡。</div>';
    return '<div class="ngv12-atlas">' + list.map(function (e) {
      var got = S.seenMemories.indexOf(e.id) >= 0,
        isNew = data.newMem.indexOf(e.id) >= 0;
      return '<div class="ngv12-atlas__item ' + (got ? '' : 'locked') + '" style="--ec:' + esc(e.color || 'var(--gold)') + '"><b>' + (got ? esc(e.symbol + ' ' + (e.name || '')) : '？ ？ ？') + (isNew ? '<span class="ngv12-new">新</span>' : '') + '</b><span>' + (got ? esc(strip(e.epilogue || e.desc || '已点亮')).slice(0, 52) : '尚未抵达') + '</span></div>';
    }).join('') + '</div>';
  }
  function clueAtlasHTML() {
    var all = CFG.clues || {},
      ns = nowState(),
      got = ns ? ns.clues || [] : [];
    var keys = Object.keys(all);
    if (!keys.length) return '<div class="ngv12-empty">这个故事没有线索字段。</div>';
    return '<div class="ngv12-atlas">' + keys.map(function (k) {
      var c = all[k] || {},
        has = got.indexOf(k) >= 0;
      return '<div class="ngv12-atlas__item ' + (has ? '' : 'locked') + '"><b>' + (has ? esc(c.name || k) : '未 发 现') + '</b><span>' + (has ? esc(c.desc || '') : '继续阅读，别急着翻答案。') + '</span></div>';
    }).join('') + '</div>';
  }
  function collectionHTML() {
    return section('摘 句 手 账', quoteList().length + ' 句', quotesHTML()) + section('阅 读 时 光 轴', '最近 24 步', timelineHTML() + '<div class="ngv12-actions"><button class="btn ghost" data-act="v12-clear-events">清空时光轴</button></div>') + section('结 局 图 鉴', '已见 ' + S.seenMemories.length + '/' + (CFG.memories || []).length, endingAtlasHTML()) + section('线 索 图 鉴', '本夜', clueAtlasHTML()) + section('多 周 目 与 明 信 片', '留念', '<p class="setting-note">结局页可生成 1200×1600 PNG 明信片；每日一句在阅读舱总览与标题页胶囊里静静陪着你。</p><div class="ngv12-actions"><button class="btn ghost" data-act="v12-postcard">生成当前结局明信片</button></div>');
  }
  function pathHTML() {
    var n = nowNight(),
      ns = nowState(),
      ids = ns && Array.isArray(ns.trail) ? ns.trail : [];
    if (!ids.length) return '<div class="ngv12-empty">本夜还没有足迹。</div>';
    return '<div class="ngv12-path">' + ids.slice(-30).map(function (id, i) {
      var node = (n.nodes || {})[id] || {},
        text = strip(((node.text || [])[0] || {}).content || (node.text || [])[0] || '').slice(0, 12) || id;
      return '<span class="' + (i === ids.slice(-30).length - 1 ? 'now' : '') + '">' + esc(text) + '</span>';
    }).join('') + '</div>';
  }
  function choiceHistoryHTML() {
    if (!data.choices.length) return '<div class="ngv12-empty">你按下的选项会在这里留下原文。<br>不会替你选择，也不会改变结局。</div>';
    return '<div class="ngv12-timeline">' + data.choices.slice(-16).reverse().map(function (c) {
      return '<div class="ngv12-event"><b>' + esc(c.text) + '</b><p>' + fmtTime(c.at) + ' · ' + esc(c.night || '') + '</p></div>';
    }).join('') + '</div>';
  }
  function hintsHTML() {
    var locked = (CFG.achievements || []).filter(function (a) {
      return S.achievements.indexOf(a.id) < 0;
    });
    if (!locked.length) return '<div class="ngv12-empty">成就都已点亮。还有那些没走过的句子。</div>';
    return '<div class="ngv12-grid">' + locked.map(function (a) {
      var show = a.hint || (!a.hidden ? a.desc : '它还没有准备好告诉你。');
      return '<div class="ngv12-card"><h4>' + esc(a.hidden ? '隐 藏 成 就' : a.name || '未 解 锁') + '</h4><p>' + esc(show) + '</p></div>';
    }).join('') + '</div>';
  }
  function discoverHTML() {
    var n = nowNight(),
      ns = nowState(),
      total = n && n.nodes ? Object.keys(n.nodes).length : 0,
      visited = ns ? Object.keys(ns.visited || {}).length : 0;
    var completion = meterline('本夜到访', Math.min(total, visited + (ns && ns.node ? 1 : 0)), total) + meterline('结局图鉴', S.seenMemories.length, (CFG.memories || []).length) + meterline('成就', S.achievements.length, (CFG.achievements || []).length);
    var news = '<div class="ngv12-card"><h4>新成就 · ' + data.newAch.length + '</h4><p>' + esc(data.newAch.map(function (id) {
      var a = (CFG.achievements || []).find(function (x) {
        return x.id === id;
      });
      return a ? a.name : id;
    }).join('、') || '暂时没有') + '</p></div><div class="ngv12-card"><h4>新结局 · ' + data.newMem.length + '</h4><p>' + esc(data.newMem.map(function (id) {
      var m = (CFG.memories || []).find(function (x) {
        return x.id === id;
      });
      return m ? m.name : id;
    }).join('、') || '暂时没有') + '</p></div>';
    var touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    var guide = touch ? '正文横滑向右：回看；横滑向左：菜单。点书签摘句，H 在无键盘设备上由顶栏按钮代替。' : 'Q 摘句 · F 专注 · H 沉浸 · A 自动 · L 回看 · ? 全部快捷键。空格先铺完文字，再选择第一项。';
    return section('完 成 度 与 新 内 容', '本夜进度', '<div class="ngv12-grid">' + news + '</div>' + completion + '<div class="ngv12-actions"><button class="btn ghost" data-act="v12-clear-new">清除“新”标记</button></div>') + section('本 夜 分 支 路 径', '足迹', pathHTML()) + section('隐 藏 内 容 / 解 锁 提 示', '只用作者写好的提示', hintsHTML()) + section('抉 择 回 顾', '过往选择', choiceHistoryHTML()) + section('情 境 操 作 指 南', '按键与手势', '<div class="ngv12-card"><p>' + guide + '</p></div>');
  }
  function weeklyHTML() {
    var st = S && S.stats ? S.stats : {
        byDay: {}
      },
      days = [],
      max = 1;
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      var v = (st.byDay || {})[key] || {
        ms: 0,
        chars: 0
      };
      days.push({
        key: key,
        label: d.getMonth() + 1 + '/' + d.getDate(),
        ms: v.ms || 0,
        chars: v.chars || 0
      });
      max = Math.max(max, v.ms || 0);
    }
    var bars = '<div class="ngv12-week">' + days.map(function (d) {
      return '<div><i style="--h:' + Math.round(d.ms / max * 72) + 'px"></i>' + d.label + '</div>';
    }).join('') + '</div>';
    var ms = days.reduce(function (a, d) {
        return a + d.ms;
      }, 0),
      chars = days.reduce(function (a, d) {
        return a + d.chars;
      }, 0);
    return bars + '<p class="setting-note">最近七天：' + Math.round(ms / 60000) + ' 分钟 · ' + chars + ' 字。统计来自原有手记，不另开计时器。</p>';
  }
  function personalHTML() {
    var appearance = '<div class="ngv12-field"><span>强调色</span><div><input type="color" data-v12-accent value="' + (rgb(_prefs.accent) ? _prefs.accent : '#e8c99a') + '"> <button class="chip" data-act="v12-set" data-key="accent" data-value="">跟随主题</button></div></div>';
    appearance += '<div class="ngv12-field"><span>背景氛围</span><div class="setting-chips">' + [['theme', '原主题'], ['dusk', '暮色'], ['forest', '林间'], ['ink', '墨色']].map(function (x) {
      return '<button class="chip ' + (_prefs.bgMood === x[0] ? 'active' : '') + '" data-act="v12-set" data-key="bgMood" data-value="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div></div>';
    appearance += '<div class="ngv12-field"><span>正文栏宽</span><div class="setting-chips">' + [['narrow', '窄'], ['medium', '适中'], ['wide', '宽']].map(function (x) {
      return '<button class="chip ' + (_prefs.column === x[0] ? 'active' : '') + '" data-act="v12-set" data-key="column" data-value="' + x[0] + '">' + x[1] + '</button>';
    }).join('') + '</div></div>';
    var switches = '<div class="ngv12-grid">' + toggle('gestures', '触屏横滑手势', '正文里右滑回看、左滑菜单；垂直滚动不抢。') + toggle('backupReminder', '备份提醒与入口', '在阅读舱显示备份状态，并直达原存档码。') + toggle('highContrast', '高对比文字', '提高正文、次级文字和边界的辨识度。') + toggle('largeTargets', '加大触控热区', '图标至少 46px，选项至少 54px。') + toggle('flat', '减少透明与磨砂', '面板改用稳定实色，减少 GPU 合成。') + toggle('autoPerformance', '弱机自适应画质', '低内存、少核或省流模式自动停常驻微粒。') + '</div>';
    var days = data.lastBackup ? Math.max(0, Math.floor((Date.now() - data.lastBackup) / 86400000)) : null;
    var backup = '<div class="ngv12-card"><h4>' + (days === null ? '还没有记录备份' : '上次记录备份 · ' + (days === 0 ? '今天' : days + ' 天前')) + '</h4><p>这里不假装已经备份。只有点下方按钮进入原存档码工具，才记录一次备份入口操作。</p></div><div class="ngv12-actions"><button class="btn ghost" data-act="v12-backup">打开存档码工具</button></div>';
    return section('颜 色 · 背 景 · 栏 宽', '外观偏好', appearance) + section('手 势 · 无 障 碍 · 性 能', '操控与护眼', switches) + section('七 日 阅 读 周 报', '时间轨迹', weeklyHTML()) + section('备 份 提 醒', '存档安全', backup) + '<div class="ngv12-actions"><button class="btn ghost" data-act="v12-reset">恢复阅读舱默认设置</button></div>';
  }
  function panelHTML() {
    if (typeof S === 'undefined' || !S) return '<div class="panel"><div class="panel-inner"><div class="ng-empty">阅读舱正在等存档醒来。</div></div></div>';
    var tabs = [['overview', '总览'], ['motion', '动画氛围'], ['reading', '沉浸'], ['collection', '收藏'], ['discover', '探索'], ['personal', '个性化']];
    var body = uiTab === 'motion' ? motionHTML() : uiTab === 'reading' ? readingHTML() : uiTab === 'collection' ? collectionHTML() : uiTab === 'discover' ? discoverHTML() : uiTab === 'personal' ? personalHTML() : overviewHTML();
    return '<div class="panel ngv12-panel"><div class="panel-inner"><div class="panel-head"><h2>' + ICON('sparkles') + '阅 读 舱</h2><button class="icon-btn" data-act="close-panel">关 闭' + ICON('x') + '</button></div>' + '<div class="ngv12-hero"><div><h3>让故事继续呼吸</h3><p>摘句手账、专注阅读、结局明信片与你的夜读足迹。偏好仅存于本机，不改动剧情与存档结构。</p></div></div>' + '<nav class="ngv12-tabs">' + tabs.map(function (t) {
      return '<button data-act="v12-tab" data-tab="' + t[0] + '" class="' + (uiTab === t[0] ? 'active' : '') + '">' + t[1] + '</button>';
    }).join('') + '</nav><div class="ngv12-tabbody">' + body + '</div>' + '<div class="ngv12-foot">Reading Room · 夜莺阅读舱<br>所有摘句与明信片均在本地生成，不联网上传。</div></div></div>';
  }

  /* ---------- 动作 ---------- */
  function handleAction(act, el) {
    if (act === 'v12-open') {
      togglePanel('living', menuBack());
      return true;
    }
    if (act === 'v12-tab') {
      uiTab = el.dataset.tab || 'overview';
      rebuildPanel();
      return true;
    }
    if (act === 'v12-toggle') {
      var k = el.dataset.key;
      if (setPref(k, !_prefs[k])) {
        rebuildPanel();
      }
      return true;
    }
    if (act === 'v12-set') {
      var key = el.dataset.key,
        val = el.dataset.value || '';
      setPref(key, val);
      rebuildPanel();
      return true;
    }
    if (act === 'v12-focus') {
      toggleFocus();
      if (panel === 'living') rebuildPanel();
      return true;
    }
    if (act === 'v12-daily-next') {
      dailyOffset++;
      rebuildPanel();
      return true;
    }
    if (act === 'v12-export-txt') {
      if (!quoteList().length) toast('还没有摘句', '!');else {
        download('夜莺-摘句.txt', quoteText());
        toast('摘 句 TXT 已 导 出', '✦');
      }
      return true;
    }
    if (act === 'v12-export-json') {
      if (!quoteList().length) toast('还没有摘句', '!');else {
        download('夜莺-摘句.json', JSON.stringify(quoteList(), null, 2), 'application/json');
        toast('摘 句 JSON 已 导 出', '✦');
      }
      return true;
    }
    if (act === 'v12-copy') {
      if (quoteList().length) copyText(quoteText());else toast('还没有摘句', '!');
      return true;
    }
    if (act === 'v12-postcard') {
      postcard();
      return true;
    }
    if (act === 'v12-clear-events') {
      if (confirm('清空本机阅读时光轴与抉择回顾？游戏存档、摘句和成就不会删除。')) {
        data.events = [];
        data.choices = [];
        saveData();
        rebuildPanel();
      }
      return true;
    }
    if (act === 'v12-clear-new') {
      data.newAch = [];
      data.newMem = [];
      saveData();
      rebuildPanel();
      return true;
    }
    if (act === 'v12-backup') {
      data.lastBackup = Date.now();
      saveData();
      togglePanel('savecode', panel === 'living' ? 'living' : menuBack());
      return true;
    }
    if (act === 'v12-reset') {
      if (confirm('只恢复 v12 的阅读偏好？原游戏存档、主题、摘句与成就都不动。')) {
        _prefs = clone(DEFAULTS);
        savePrefs();
        applyPreferences();
        rebuildPanel();
        toast('v12 偏 好 已 复 原', '☾');
      }
      return true;
    }
    return false;
  }

  /* ---------- 对原引擎的最小包装 ---------- */
  function installHooks() {
    if (installHooks.done) return;
    installHooks.done = true;
    try {
      var oldRender = render;
      render = function render() {
        var before = nodeKey();
        var out = oldRender.apply(this, arguments);
        try {
          afterRender(before);
        } catch (e) {
          console.warn('[v12] afterRender', e);
        }
        return out;
      };
    } catch (e) {}
    try {
      var oldTheme = applyTheme;
      applyTheme = function applyTheme() {
        var out = oldTheme.apply(this, arguments);
        try {
          applyPreferences();
        } catch (e) {}
        return out;
      };
    } catch (e) {}
    try {
      var oldChoices = appendChoices;
      appendChoices = function appendChoices() {
        var out = oldChoices.apply(this, arguments);
        setTimeout(syncDynamic, 60);
        return out;
      };
    } catch (e) {}
    document.addEventListener('click', function (e) {
      var choice = e.target.closest && e.target.closest('[data-act="go"]');
      if (choice) {
        var n = nowNight(),
          txt = strip(choice.textContent).slice(0, 100);
        data.choices.push({
          text: txt,
          night: n ? n.name : '',
          to: choice.dataset.to || '',
          at: Date.now()
        });
        if (data.choices.length > 80) data.choices = data.choices.slice(-80);
        saveData();
        if (_prefs.silence && choice.hasAttribute('data-silent')) {
          root().classList.add('ngv12-silence');
          applyGL();
          setTimeout(function () {
            root().classList.remove('ngv12-silence');
            applyGL();
          }, 2550);
        }
      }
      if (!_prefs.ripple) return;
      var h = e.target.closest && e.target.closest('.hl,[class*="hl-"]');
      if (!h || !h.closest('.text-flow,.ending-story')) return;
      var ring = document.createElement('i');
      ring.className = 'ngv12-ripple';
      ring.style.left = e.clientX + 'px';
      ring.style.top = e.clientY + 'px';
      document.body.appendChild(ring);
      setTimeout(function () {
        ring.remove();
      }, 800);
    }, true);
    var lastCurrentP = null,
      rulerEl = null;
    document.addEventListener('pointermove', function (e) {
      if (!_prefs.ruler && !_prefs.focusParas) return;
      if (_prefs.focusParas) {
        var p = e.target.closest && e.target.closest('.text-flow p');
        if (p !== lastCurrentP) {
          if (lastCurrentP && lastCurrentP.classList) lastCurrentP.classList.remove('ngv12-current');
          if (p) p.classList.add('ngv12-current');
          lastCurrentP = p;
        }
      }
      if (_prefs.ruler) {
        if (!rulerEl || !rulerEl.isConnected) rulerEl = document.querySelector('.ngv12-ruler');
        if (rulerEl) {
          var on = !!e.target.closest('.text-box') && e.pointerType !== 'touch';
          rulerEl.classList.toggle('on', on);
          if (on) rulerEl.style.top = e.clientY + 18 + 'px';
        }
      }
    }, {
      passive: true
    });
    document.addEventListener('scroll', function (e) {
      var el = e.target;
      if (!el || !el.classList || !el.classList.contains('text-box')) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        saveScroll(el);
      }, 180);
    }, true);
    var touch = null;
    document.addEventListener('touchstart', function (e) {
      if (window.NGOnboard && NGOnboard.open && NGOnboard.open() || !_prefs.gestures || panel || !e.target.closest('.text-box') || e.touches.length !== 1) {
        touch = null;
        return;
      }
      var t = e.touches[0];
      touch = {
        x: t.clientX,
        y: t.clientY,
        at: Date.now()
      };
    }, {
      passive: true
    });
    document.addEventListener('touchend', function (e) {
      if (!touch || window.NGOnboard && NGOnboard.open && NGOnboard.open() || !_prefs.gestures || panel) return;
      var t = e.changedTouches[0],
        dx = t.clientX - touch.x,
        dy = t.clientY - touch.y,
        ok = Date.now() - touch.at < 800 && Math.abs(dx) > 100 && Math.abs(dx) > Math.abs(dy) * 1.6;
      touch = null;
      if (!ok) return;
      if (dx > 0) togglePanel('log', menuBack());else togglePanel('menu');
    }, {
      passive: true
    });
    document.addEventListener('input', function (e) {
      if (e.target.matches('[data-v12-search]')) {
        quoteQuery = e.target.value || '';
        var q = quoteQuery.toLowerCase();
        document.querySelectorAll('.ngv12-quote').forEach(function (x) {
          x.hidden = !!q && (x.dataset.search || '').indexOf(q) < 0;
        });
      }
      if (e.target.matches('[data-v12-accent]')) {
        _prefs.accent = e.target.value;
        savePrefs();
        applyPreferences();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (window.NGOnboard && NGOnboard.open && NGOnboard.open()) return;
      if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey && !e.altKey && !panel && (view === 'game' || view === 'ending') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !e.target.isContentEditable) {
        e.preventDefault();
        toggleFocus();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) root().classList.add('ngv12-hidden');else root().classList.remove('ngv12-hidden');
    }, {
      passive: true
    });
    setInterval(function () {
      if (restorePending) tryRestoreScroll();
      if (_prefs.breakReminder && !document.hidden && !panel && (view === 'game' || view === 'ending')) {
        readSeconds += 10;
        if (readSeconds >= 1200 && breakStage === 0) {
          breakStage = 1;
          toast('读 了 二 十 分 钟 · 可 以 让 眼 睛 看 一 会 儿 远 处', '☾');
        }
        if (readSeconds >= 2700 && breakStage === 1) {
          breakStage = 2;
          toast('故 事 会 等 你 · 起 身 喝 一 口 水 吧', '☾');
        }
      }
    }, 10000);
  }
  window.NGV12 = {
    version: '12.0.0',
    features: function features() {
      return FEATURES.map(function (x) {
        return {
          id: x[0],
          name: x[1],
          kind: x[2]
        };
      });
    },
    prefs: function prefs() {
      return clone(_prefs);
    },
    panelHTML: panelHTML,
    handleAction: handleAction,
    apply: applyPreferences,
    sync: syncDynamic,
    daily: daily,
    postcard: postcard,
    exportText: quoteText,
    _test: {
      nodeKey: nodeKey,
      lowDevice: lowDevice
    }
  };
  ensureLayers();
  installHooks();
  applyPreferences();
  booted = true;
})();

/* PANEL_BUILDERS 在后面的 12-map-panel-keys.js 里引用这个全局函数。 */
function livingHTML() {
  return window.NGV12 ? window.NGV12.panelHTML() : '<div class="panel"><div class="panel-inner"><p>阅读舱模块未加载。</p></div></div>';
}
