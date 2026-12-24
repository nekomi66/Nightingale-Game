/* ng-es5 bb4c8b57c7f5478e */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 02-save-theme.js
   存档读写 · 切换槽位 · 主题 · 背景光影 · 引擎主题包
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 1231–1973 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   存档读写
   ========================================================= */
function slotKey(id) {
  return SAVE_PREFIX + id;
}
function slotSave(id, state) {
  try {
    localStorage.setItem(slotKey(id), JSON.stringify(state));
  } catch (e) {}
}
function slotLoad(id) {
  try {
    var raw = localStorage.getItem(slotKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
function slotDelete(id) {
  try {
    localStorage.removeItem(slotKey(id));
  } catch (e) {}
}
function slotSummary(state) {
  if (!state) return null;

  // 读取存档中保存的摘要
  if (state._sum) {
    return {
      mem: state._sum.mem || 0,
      totalMem: state._sum.totalMem || 0,
      nightName: state._sum.nightName || '未知',
      ach: state._sum.ach || 0,
      time: state._lastSave,
      line: state._sum.line || ''
    };
  }

  // 旧存档：按当前故事估算
  var night = (CFG.nights || []).find(function (n) {
    return n.id === state.currentNight;
  });
  return {
    mem: (state.seenMemories || []).length,
    totalMem: (CFG.memories || []).length,
    nightName: night ? night.name : '未知',
    ach: (state.achievements || []).length,
    time: state._lastSave
  };
}

/* 当前进度摘要，写进存档供「存档」面板显示 */
function summarizeSelf() {
  var night = (CFG.nights || []).find(function (n) {
    return n.id === S.currentNight;
  });
  return {
    mem: (S.seenMemories || []).length,
    totalMem: (CFG.memories || []).length,
    ach: (S.achievements || []).length,
    nightName: night ? night.name : '未知',
    /* v11.7 · 存档卡上那句「你停在这里」 */
    line: function () {
      try {
        var ns = night && S.nights && S.nights[night.id];
        var node = night && ns && night.nodes && night.nodes[ns.node];
        var raw = (node && node.text || []).map(function (x) {
          return typeof x === 'string' ? x : x && x.content || '';
        }).map(function (t) {
          return String(t).replace(/<[^>]*>/g, '');
        }).filter(function (t) {
          return t && t.trim();
        });
        var line = raw.length ? raw[raw.length - 1].replace(/\s+/g, ' ').trim() : '';
        return line.length > 30 ? line.slice(0, 30) + '…' : line;
      } catch (e) {
        return '';
      }
    }()
  };
}
function formatTime(t) {
  if (!t) return '从未保存';
  var d = new Date(t);
  var diff = Date.now() - t;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
  if (diff < 604800000) return Math.floor(diff / 86400000) + ' 天前';
  return "".concat(d.getFullYear(), "-").concat(String(d.getMonth() + 1).padStart(2, '0'), "-").concat(String(d.getDate()).padStart(2, '0'));
}

/* =========================================================
   切换槽位
   ========================================================= */
/* v4.6 · 切档埋点
   ---------------------------------------------------------
   玩家报「点了没反应」时，静态检查一律正常 —— 因为失败发生在
   await 里、被调用方的 .catch 吞掉了，界面上什么都没有。
   这里给每一次切档留一条记录（成功也记），诊断中心直接读：
   谁、多久、成没成、错在哪。只保留最近 24 条，不占内存。 */
window.NGSwitchLog = window.NGSwitchLog || [];
function noteSwitch(rec) {
  try {
    var log = window.NGSwitchLog;
    log.push(rec);
    while (log.length > 24) log.shift();
  } catch (e) {}
}

/* 在「记忆」「故事」两个清单里找槽位（两边的牌都能点开） */
function findSlot(slotId) {
  return SAVE_SLOTS.find(function (s) {
    return s.id === slotId;
  }) || STORY_SLOTS.find(function (s) {
    return s.id === slotId;
  }) || null;
}

/* 外层壳：任何异常都不许再「静默消失」。
   内层每个 await 都有超时（音效 1.5s / 故事 4s），所以这里正常不会
   卡超过 6 秒；真卡住了也至少会在 .catch 里留下一条记录 + 一句提示。 */
function switchSlot(_x, _x2) {
  return _switchSlot.apply(this, arguments);
}
function _switchSlot() {
  _switchSlot = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(slotId, opts) {
    var t0, r, ok, ms, name, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          t0 = Date.now();
          _context.p = 1;
          _context.n = 2;
          return switchSlotInner(slotId, opts || {});
        case 2:
          r = _context.v;
          ok = r !== false; // inner 用 false 明确表示「已提示过的失败」
          noteSwitch({
            at: t0,
            slotId: slotId,
            ms: Date.now() - t0,
            ok: ok,
            err: ok ? '' : 'story-not-loaded'
          });
          return _context.a(2, ok);
        case 3:
          _context.p = 3;
          _t = _context.v;
          ms = Date.now() - t0;
          name = (findSlot(slotId) || {}).name || slotId;
          noteSwitch({
            at: t0,
            slotId: slotId,
            ms: ms,
            ok: false,
            err: String(_t && _t.message || _t)
          });
          try {
            console.error('[夜莺] 切档失败', slotId, _t);
          } catch (e2) {}
          try {
            showToast('切 换 失 败 · ' + name, '✕');
          } catch (e2) {}
          return _context.a(2, false);
      }
    }, _callee, null, [[1, 3]]);
  }));
  return _switchSlot.apply(this, arguments);
}
function switchSlotInner(_x3) {
  return _switchSlotInner.apply(this, arguments);
}
function _switchSlotInner() {
  _switchSlotInner = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(slotId) {
    var _ref2,
      _ref2$silent,
      silent,
      _ref2$keepPanel,
      keepPanel,
      slot,
      targetStory,
      newCfg,
      why,
      localizedCfg,
      state,
      _args2 = arguments,
      _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          _ref2 = _args2.length > 1 && _args2[1] !== undefined ? _args2[1] : {}, _ref2$silent = _ref2.silent, silent = _ref2$silent === void 0 ? false : _ref2$silent, _ref2$keepPanel = _ref2.keepPanel, keepPanel = _ref2$keepPanel === void 0 ? false : _ref2$keepPanel;
          if (!(slotId === currentSlotId && !silent)) {
            _context2.n = 1;
            break;
          }
          return _context2.a(2);
        case 1:
          slot = findSlot(slotId);
          if (slot) {
            _context2.n = 2;
            break;
          }
          showToast('这 份 存 档 不 属 于 任 何 一 个 故 事', '✕');
          return _context2.a(2, false);
        case 2:
          // 保存当前进度
          if (currentSlotId && S) {
            S._lastSave = Date.now();
            S._sum = summarizeSelf();
            slotSave(currentSlotId, S);
            /* v1.7：切档落盘一记 save（与随后 onSwitch 的 slot 确认音错开时刻）。
               注意不挂在 save() 函数体上 —— 设置类/滑杆的 save() 是配置持久化，
               挂上去会随拖动机器枪般触发（见 design-v1.7 B8-1）。 */
            sfx('save');
          }
          targetStory = slot.storyFile || DEFAULT_STORY;
          /* 音效配置先行：切故事时先把 music/storymusicN.js 读进来（与故事文件同名），
             再读故事本身。没有这个文件 = 用内置合成音色，不报错、不影响加载。 */
          if (!(window.NGSfx && typeof window.NGSfx.load === 'function')) {
            _context2.n = 6;
            break;
          }
          _context2.p = 3;
          _context2.n = 4;
          return Promise.race([Promise.resolve(window.NGSfx.load(targetStory)), new Promise(function (res) {
            setTimeout(res, 1500);
          })]);
        case 4:
          _context2.n = 6;
          break;
        case 5:
          _context2.p = 5;
          _t2 = _context2.v;
        case 6:
          if (!(normalizePath(targetStory) !== normalizePath(currentStoryFile))) {
            _context2.n = 11;
            break;
          }
          newCfg = null;
          if (!(normalizePath(targetStory) === normalizePath(DEFAULT_STORY) && initialCFG)) {
            _context2.n = 7;
            break;
          }
          newCfg = initialCFG;
          _context2.n = 9;
          break;
        case 7:
          _context2.n = 8;
          return fetchStoryConfig(targetStory);
        case 8:
          newCfg = _context2.v;
        case 9:
          if (newCfg) {
            _context2.n = 10;
            break;
          }
          why = window.NGTrace && NGTrace.reasonOf(targetStory) || '';
          showToast('故事加载失败 · ' + (slot.name || slotId) + (why ? '（' + why + '）' : ''), '✕');
          noteEntryIssue('故事加载失败：' + (slot.name || slotId), targetStory + (why ? ' —— ' + why : ''));
          return _context2.a(2, false);
        case 10:
          /* v4.4：故事数据按当前语言换一遍（缓存里存的是本地化之后的版本） */
          localizedCfg = window.NGI18N ? NGI18N.localizeStory(targetStory, newCfg) : newCfg;
          CFG = mergeThemePack(localizedCfg); // 引擎主题包对所有故事生效
          currentStoryFile = targetStory;
          window.__ngStoryFile = targetStory;
        case 11:
          // 读取进度
          state = slotLoad(slotId);
          if (!state) state = freshState();
          state = ensureState(state);
          S = state;
          currentSlotId = slotId;
          resetClock(); // 切存档＝新的一夜，时钟回起点

          // 主题兼容性
          if (!CFG.themes || !CFG.themes[S.settings.themeId]) {
            S.settings.themeId = CFG.defaultTheme || Object.keys(CFG.themes || {})[0] || 'default';
          }
          currentThemeId = S.settings.themeId;
          applyTheme(resolveTheme(currentThemeId));

          /* v4.7 · 字体跟着存档走：每个存档可以有自己的字体偏好 */
          try {
            if (window.NGFonts) NGFonts.apply(NGFonts.pref());
          } catch (e) {}
          try {
            if (window.NGGlass) NGGlass.apply(NGGlass.pref());
          } catch (e) {}
          /* 氛围按故事算（见 06-atmos.js 的 THEME_MAP）。这里必须带着存档跑一次：
             CFG 刚换成这个故事的，晚一步就会用上一个故事的氛围，甚至停在没有
             data-atmos 的兜底配色上 —— 那正好是「进了新故事但背景没变」的成因。 */
          try {
            if (window.NGAtmos) NGAtmos.apply();
          } catch (e) {}
          syncSfx(); // 音效开关 / 音量 / 方案 / 逐项音色 / BGM 跟着存档走
          applyWarmFilter(true); // v2.2：护眼暖光也属于「跟着存档走」的设置（silent 切档后同样要落地）
          /* v7.6：信箱的「耳朵」开关也跟着存档走。NGLlm 在入口之前加载，初始化时
             S 还是 null、enabled 恒为 false；读档后若不同步，设置显示「已开启」但
             信箱仍判定锁定。用 enable 回灌，它会同时写回 S.settings.llmOn（幂等）。 */
          try {
            if (window.NGLlm && typeof NGLlm.enable === 'function') NGLlm.enable(!!S.settings.llmOn);
          } catch (e) {}
          S._sum = summarizeSelf();
          slotSave(slotId, S);
          try {
            localStorage.setItem(CURRENT_SLOT_KEY, slotId);
          } catch (e) {}
          if (CFG.meta && CFG.meta.title) {
            document.title = CFG.meta.title + ' · ' + (CFG.meta.tagline || '');
          }
          if (!silent) {
            _context2.n = 12;
            break;
          }
          return _context2.a(2);
        case 12:
          if (!(keepPanel && panel)) {
            _context2.n = 13;
            break;
          }
          render(); // 换过故事：底层视图要重画，面板（saves）会自动重新挂上
          return _context2.a(2);
        case 13:
          panel = null;
          render();
          window.scrollTo(0, 0);
        case 14:
          return _context2.a(2);
      }
    }, _callee2, null, [[3, 5]]);
  }));
  return _switchSlotInner.apply(this, arguments);
}
function ensureState(state) {
  if (!state || typeof state !== 'object') state = {};

  // 校正跨故事的夜 id
  var ids = (CFG.nights || []).map(function (n) {
    return n.id;
  });
  var first = ids[0] || null;
  if (!state.currentNight || !ids.includes(state.currentNight)) state.currentNight = first;
  if (!state.nights) state.nights = {};
  if (!state.seenMemories) state.seenMemories = [];
  if (!state.achievements) state.achievements = [];
  if (!state.unlockedNights) state.unlockedNights = [];
  state.unlockedNights = state.unlockedNights.filter(function (id) {
    return ids.includes(id);
  });
  if (!state.unlockedNights.length && first) state.unlockedNights = [first];
  if (!state.settings) state.settings = {};
  if (!state.settings.baseDelay && state.settings.baseDelay !== 0) {
    // 0 = 「即显」，是有效值
    state.settings.baseDelay = CFG.settings && CFG.settings.typewriter && CFG.settings.typewriter.baseDelay || 45;
  }
  if (!state.settings.typingPreset || !TYPING_PRESETS[state.settings.typingPreset]) {
    state.settings.typingPreset = 'standard';
  }
  if (!state.settings.themeId) state.settings.themeId = CFG.defaultTheme || 'default';
  if (state.settings.vibrate === undefined) state.settings.vibrate = true; // 老存档默认开启
  if (!state.settings.vibrateStyle || !VIB_PRESETS[state.settings.vibrateStyle]) {
    var lv = parseInt(state.settings.vibrateStrength, 10); // 兼容老存档的 1-5 档
    state.settings.vibrateStyle = !Number.isFinite(lv) ? 'tap' // 没写过强度 = 默认档，别落到极轻
    : lv >= 5 ? 'heavy' : lv >= 4 ? 'steady' : lv >= 2 ? 'tap' : 'light';
  }
  if (state.settings.tts === undefined) state.settings.tts = false; // 朗读：独立开关，默认关闭
  /* v1.8 · N4：语速与「朗读时静音打字音」（老存档按默认补齐） */
  if (state.settings.ttsRate === undefined || !Number.isFinite(Number(state.settings.ttsRate))) {
    state.settings.ttsRate = 1.0;
  }
  if (state.settings.ttsMuteType === undefined) state.settings.ttsMuteType = true;
  if (state.settings.autoAdvance === undefined) state.settings.autoAdvance = false; // 自动前进：默认关
  /* v7.7：实验功能一律默认关。老档里已有的 true 不动（玩家自己开过就留着），
     只补「从来没有这个字段」的情况。 */
  if (state.settings.paceAdapt === undefined) state.settings.paceAdapt = false;
  if (state.settings.endingEcho === undefined) state.settings.endingEcho = false;
  if (state.settings.llmOn === undefined) state.settings.llmOn = false;
  /* v7.6：读心开关补齐（v7.0 老存档没有此字段）。读取处有 !! 兜底不会崩，
     但显式补齐能让设置面板与引导判定一致。默认关，尊重隐私。 */
  if (state.settings.mindRead === undefined) state.settings.mindRead = false;
  /* v7.4：语义模型是否要保持启用（只是「想不想要」，不代表已加载）。
     默认 false —— 24MB 不该在玩家不知情时下载。 */
  if (state.settings.llmModel === undefined) state.settings.llmModel = false;
  /* v7.3：结局注脚 —— 键为结局 id，值为 { text, reply, at }。
     只增不改：老存档首次补一个空对象，绝不覆盖已有内容。 */
  if (!state.notes || typeof state.notes !== 'object') state.notes = {};
  /* v7.5：摘句 —— 玩家在正文里自己留下的句子，最多 60 条。
     老存档首次补空数组，已有内容原样保留。 */
  if (!Array.isArray(state.quotes)) state.quotes = [];
  /* v2.2：两个新设置项。老存档没有这两个字段 —— 用字面量校验，不依赖上面的常量表
     （ensureState 也可能在模块初始化阶段被调用，别在这里碰 TDZ） */
  if (state.settings.autoSpeed !== 'slow' && state.settings.autoSpeed !== 'mid' && state.settings.autoSpeed !== 'fast') state.settings.autoSpeed = 'mid';
  if (state.settings.warmFilter !== 'off' && state.settings.warmFilter !== 'warm' && state.settings.warmFilter !== 'deep') state.settings.warmFilter = 'off';
  /* 音效（v1.5）：每个存档独立；老存档自动补齐，缺了不会报错 */
  if (state.settings.sfx === undefined) state.settings.sfx = true;
  var _sfv = Number(state.settings.sfxVolume);
  if (!Number.isFinite(_sfv) || _sfv < 0) state.settings.sfxVolume = 0.8;else state.settings.sfxVolume = Math.min(1, _sfv);

  /* —— 音效 v1.6：方案 / 逐项音色 / 逐项音量 / BGM 独立音量 ——
     全部「缺了就当没设过」：老存档打开后听到的声音与 v1.5 完全一致。
       sfxPack   音效方案 id（'1'…'9'，见 js/sfx-presets.js；'' = 用第一套）
       sfxTone   逐项音色：{ 事件名: 音色名 | 'off' }（没写的事件 = 跟随方案）
       sfxGain   逐项音量：{ 事件名: 0–1 }（没写的事件 = 用默认 gain）
       bgmVolume 背景音乐音量 0–1（没写过 = 跟随 sfxVolume，保持老行为）
       bgmOn     背景音乐开关（默认开，跟音效总开关一起生效） */
  /* v3.0 音效方案换代：默认从「夜 莺」改为「钢 琴」。
     只在 sfxPackV 不是 3 时做一次；而且只改「没选过」或「还停在
     旧默认 6」的存档 —— 玩家亲手选过墨与纸 / 深井等其它旧方案，
     说明他喜欢那一套，不能借换代把它改掉。 */
  if (state.settings.sfxPackV !== 3) {
    if (!state.settings.sfxPack || state.settings.sfxPack === '6') {
      state.settings.sfxPack = 'piano';
    }
    state.settings.sfxPackV = 3;
  }
  if (state.settings.sfxPack === undefined) state.settings.sfxPack = 'piano';
  /* v3.8 · 空间感：老存档没有这个字段 —— 默认「立体声」，
     和 v3.7 相比只是多了一点宽度与早期反射，不会突然变吵。 */
  if (state.settings.space !== 'off' && state.settings.space !== 'wide' && state.settings.space !== 'stereo') {
    state.settings.space = 'stereo';
  }
  if (!state.settings.sfxTone || typeof state.settings.sfxTone !== 'object' || Array.isArray(state.settings.sfxTone)) {
    state.settings.sfxTone = {};
  }
  if (!state.settings.sfxGain || typeof state.settings.sfxGain !== 'object' || Array.isArray(state.settings.sfxGain)) {
    state.settings.sfxGain = {};
  }
  if (state.settings.bgmVolume == null || state.settings.bgmVolume === '') {
    state.settings.bgmVolume = undefined;
  } else {
    var _bgv = Number(state.settings.bgmVolume);
    if (!Number.isFinite(_bgv) || _bgv < 0) {
      state.settings.bgmVolume = undefined; // 写坏了 = 退回「跟随音效音量」
    } else {
      state.settings.bgmVolume = Math.min(1, _bgv);
    }
  }
  if (state.settings.bgmOn === undefined) state.settings.bgmOn = true;
  /* v5.1 · 环境音景（雨 / 风 / 夜）：老存档默认关，打开后才出声 */
  if (state.settings.ambient !== 'rain' && state.settings.ambient !== 'wind' && state.settings.ambient !== 'night' && state.settings.ambient !== 'off') {
    state.settings.ambient = 'off';
  }
  var _amv = Number(state.settings.ambientVolume);
  state.settings.ambientVolume = Number.isFinite(_amv) && _amv >= 0 ? Math.min(1, _amv) : 0.45;
  /* v3.1：选项外观（老存档没有 = 旧效果，听感/观感零变化） */
  if (!CHOICE_STYLES[state.settings.choiceStyle]) state.settings.choiceStyle = 'classic';
  /* 回看：读过的段落（上限 120 条，随存档一起存）；memoryAt：结局首次点亮的时间 */
  if (!Array.isArray(state._log)) state._log = [];
  if (!state._memoryAt || typeof state._memoryAt !== 'object' || Array.isArray(state._memoryAt)) state._memoryAt = {};
  if (!Array.isArray(state.settings.bgOff)) state.settings.bgOff = []; // 光影：兼容旧存档
  var _bgi = Number(state.settings.bgIntensity);
  if (!Number.isFinite(_bgi) || _bgi <= 0) state.settings.bgIntensity = 1;
  /* v1.9d：正文平滑滚动 —— 老存档缺这个字段 = 开（与 v1.9c 之前的手感差异只在
     「滚轮有惯性」，关掉立刻回到原生滚动，不会读不出档） */
  if (state.settings.smoothScroll === undefined) state.settings.smoothScroll = true;
  if (typeof state.settings.smoothScroll !== 'boolean') state.settings.smoothScroll = true;

  /* —— 打字机 / 阅读（v1.4 新增；老存档在这里补齐，缺一个都不会报错）—— */
  if (!ENGINE_TABLE[state.settings.typingEngine]) state.settings.typingEngine = 'typeit';
  if (!TW_EFFECTS[state.settings.twEffect]) state.settings.twEffect = 'fade';
  if (!PAGE_MODES[state.settings.pageMode]) state.settings.pageMode = 'scroll';
  if (!CURSOR_STYLES[state.settings.cursorStyle]) state.settings.cursorStyle = 'block';
  if (state.settings.choicesDock === undefined) state.settings.choicesDock = 'dock';
  if (state.settings.autoFollow === undefined) state.settings.autoFollow = true;
  var _pl = Number(state.settings.pageLines);
  /* pageLines: 0 = 不限（只跟随滚动）；不写 = 6 行（默认的"一页"） */
  if (!Number.isFinite(_pl) || _pl < 0) state.settings.pageLines = 6;else state.settings.pageLines = Math.min(14, Math.round(_pl));
  var _fa = Number(state.settings.followAt);
  if (!Number.isFinite(_fa) || _fa <= 0) state.settings.followAt = 0.58;
  var _fs = Number(state.settings.followSpeed);
  if (!Number.isFinite(_fs) || _fs <= 0) state.settings.followSpeed = 0.45;
  var _rs = Number(state.settings.readScale);
  if (!Number.isFinite(_rs) || _rs <= 0) state.settings.readScale = 1;
  var _rl = Number(state.settings.readLine);
  if (!Number.isFinite(_rl) || _rl <= 0) state.settings.readLine = 2;

  /* —— v1.9 · ② 重读计数与「记忆褪色」开关 ——
     readCount：{ '夜id/节点id': 次数 }，从 1 起，上限 9。
     旧存档没有这个键 → 这里补一个空对象，所有节点都按「第一次读」渲染，
     行为与 v1.8 完全一致（只是多了「下次再读会变重」这一层）。
     settings.rereadFx：默认 true；关掉 = 正文永远是首读样式（作者也可改默认值）。 */
  if (!state.readCount || typeof state.readCount !== 'object' || Array.isArray(state.readCount)) {
    state.readCount = {};
  }
  Object.keys(state.readCount).forEach(function (k) {
    var raw = Math.round(Number(state.readCount[k]));
    var nid = String(k).split('/')[0];
    /* 读坏了 / 跨故事残留 / 无效夜 id → 丢掉这条，别让它把正文染错 */
    if (!Number.isFinite(raw) || raw <= 0 || !ids.includes(nid)) delete state.readCount[k];else state.readCount[k] = Math.min(9, raw);
  });
  if (state.settings.rereadFx === undefined) state.settings.rereadFx = true; // 老存档默认开

  // 存档与当前故事的兼容校验：故事改版后，节点 / 线索 / 结局 / 成就的旧 id 都可能已失效
  var _staleNode = false;
  var _nightIds = CFG.nights.map(function (n) {
    return n.id;
  });
  Object.keys(state.nights).forEach(function (nid) {
    if (!_nightIds.includes(nid)) {
      delete state.nights[nid];
      return;
    } // 故事里已经没有这一夜
    var _night = CFG.nights.find(function (n) {
      return n.id === nid;
    });
    var _ns = state.nights[nid];
    if (!_night || !_ns) return;
    if (!Array.isArray(_ns.clues)) _ns.clues = [];
    if (CFG.clues) _ns.clues = _ns.clues.filter(function (c) {
      return Object.prototype.hasOwnProperty.call(CFG.clues, c);
    });
    var _nodes = _night.nodes || {};
    if (_ns.node && !_nodes[_ns.node]) {
      // 节点已不存在 → 回到本夜开头
      _ns.node = _night.startNode || null;
      _staleNode = true;
    }
    if (_ns.hotUsed) {
      // 失效节点的热点记录一并清掉
      Object.keys(_ns.hotUsed).forEach(function (k) {
        if (!_nodes[k.split(':')[0]]) delete _ns.hotUsed[k];
      });
    }
  });
  if (CFG.memories) {
    // 旧结局 id 不属于本故事就丢掉
    var _memIds = CFG.memories.map(function (m) {
      return m.id;
    });
    state.seenMemories = state.seenMemories.filter(function (id) {
      return _memIds.includes(id);
    });
  }
  if (CFG.achievements) {
    // 旧成就 id 同理
    var _achIds = CFG.achievements.map(function (a) {
      return a.id;
    });
    state.achievements = state.achievements.filter(function (id) {
      return _achIds.includes(id);
    });
  }
  if (_staleNode) {
    state._staleRepair = true; // 让「开始 / 继续」给玩家一句提示
    if (window.NGTrace) NGTrace.warn('state/stale-node', {
      file: currentStoryFile,
      night: state.currentNight
    });
  }

  /* —— v1.8 手记：阅读统计（缺了就补；旧存档打开「手记」显示空态）—— */
  if (!state.stats || typeof state.stats !== 'object' || Array.isArray(state.stats)) {
    state.stats = freshStats();
  }
  if (!state.stats.byDay || typeof state.stats.byDay !== 'object') state.stats.byDay = {};
  if (!state.stats.byHour || typeof state.stats.byHour !== 'object') state.stats.byHour = {};
  if (!state.stats.byNight || typeof state.stats.byNight !== 'object') state.stats.byNight = {};

  /* —— v1.8 成就页：两个新键，缺了就补（旧存档零影响）—— */
  if (!state.achievementAt || typeof state.achievementAt !== 'object' || Array.isArray(state.achievementAt)) {
    state.achievementAt = {};
  }
  if (!Array.isArray(state.achievementNew)) state.achievementNew = [];
  /* 只保留「确实已解锁」的 id：读坏 / 跨故事残留都不显示「新」 */
  state.achievementNew = state.achievementNew.filter(function (id) {
    return state.achievements.includes(id);
  });
  return state;
}

/* 进入游戏前再兜一次：节点缺失 / 失效就拨回本夜开头；返回 true 表示「修过」 */
function ensureEnterableNode() {
  var night = currentNightCfg();
  var ns = currentNightState();
  var before = ns.node;
  /* hadNode：原本有没有一个「在当前故事里有效」的节点。
     全新存档 before 是空的 —— 那是正常的从本夜开头进入，不是存档失效，
     所以不能拿「赋值后是否变了」当判据（否则新档每次都报「存档与当前故事不匹配」）。 */
  var hadNode = !!before && !!(night.nodes || {})[before];
  if (!hadNode) ns.node = night.startNode;
  var repaired = !!S._staleRepair || !!before && !hadNode; // ensureState 阶段修过 → 也算
  if (repaired) {
    /* 进游戏后会摆到「检测报告」里：先说原因，再给证据 */
    noteEntryIssue('存档里的节点在当前故事中不存在，已回到本夜开头', '节点 ' + (before || '(空)') + ' → ' + (night.startNode || '(空)') + ' · 夜 ' + night.id + ' · 故事 ' + currentStoryFile);
  }
  S._staleRepair = false;
  return repaired;
}
function save() {
  if (!currentSlotId || !S) return;
  S._lastSave = Date.now();
  S._sum = summarizeSelf();
  slotSave(currentSlotId, S);
}

/* =========================================================
   主题应用
   ========================================================= */
/* #rrggbb → [r,g,b]，失败返回 null */
function hexToRgb(hex) {
  var h = String(hex == null ? '' : hex).trim();
  if (h.charAt(0) === '#') h = h.slice(1);
  if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
  if (h.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(h)) return null;
  var n = parseInt(h, 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255];
}

/* 由主题强调色派生几档半透明色；返回变量表，交给 applyTheme 统一落地 / 过渡 */
/* v4.9 · 背景亮度档位：玩家在「设置 › 画面 › 背景亮度」里选的三档。
   t > 0 往白里提，t < 0 往黑里压；0 = 主题原色。
   只改底色与面板表面色，不动文字色 —— 对比度不会因为玩家调亮而崩。 */
var BG_LIFT = {
  dim: -0.10,
  std: 0,
  bright: 0.09
};
function bgLiftLevel() {
  try {
    if (typeof S !== 'undefined' && S && S.settings && S.settings.bgLift) return S.settings.bgLift;
  } catch (e) {}
  return 'std';
}
function liftHex(hex, t) {
  var b = hexToRgb(hex);
  if (!b || !t) return hex;
  var f = function f(k) {
    var v = t > 0 ? b[k] + (255 - b[k]) * t : b[k] * (1 + t);
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  return '#' + [f(0), f(1), f(2)].map(function (x) {
    return x.toString(16).padStart(2, '0');
  }).join('');
}
function accentVars(color) {
  var rgb = hexToRgb(color);
  if (!rgb) return null;
  var _rgb = _slicedToArray(rgb, 3),
    r = _rgb[0],
    g = _rgb[1],
    b = _rgb[2];
  var a = function a(v) {
    return 'rgba(' + r + ',' + g + ',' + b + ',' + v + ')';
  };
  return {
    '--accent-a04': a(.04),
    '--accent-a06': a(.06),
    '--accent-a10': a(.10),
    '--accent-a14': a(.14),
    '--accent-a22': a(.22),
    '--accent-a35': a(.35)
  };
}

/* 兼容旧调用（引擎内部曾用过；保留给可能的外部引用） */
function applyAccentVars(root, color) {
  var vars = accentVars(color);
  if (vars) Object.keys(vars).forEach(function (k) {
    return root.style.setProperty(k, vars[k]);
  });
}

/* 换主题
   animate = true → 颜色变量插值过渡（玩家在「设置」里点色板时用）
   instant = true → 光影层不做淡入（启动瞬间用，避免开屏一次长过渡） */
function applyTheme(theme) {
  var _ref = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
    _ref$persist = _ref.persist,
    persist = _ref$persist === void 0 ? false : _ref$persist,
    _ref$animate = _ref.animate,
    animate = _ref$animate === void 0 ? false : _ref$animate,
    _ref$instant = _ref.instant,
    instant = _ref$instant === void 0 ? false : _ref$instant;
  if (!theme) return;
  var root = document.documentElement;
  var c = theme.colors || {};
  var t = theme.typography || {};
  var ui = theme.ui || {};
  var bg = theme.background || {};

  /* 1) 攒成一张变量表：要么整表平滑插值，要么一次落地 */
  var vars = {};
  var lift = BG_LIFT[bgLiftLevel()] || 0;
  var bgHex = c.bg ? liftHex(c.bg, lift) : '';
  if (bgHex) vars['--bg'] = bgHex;
  if (c.ink) vars['--ink'] = c.ink;
  if (c.inkDim) vars['--ink-dim'] = c.inkDim;
  if (c.accent) vars['--gold'] = c.accent;
  if (c.accentDeep) vars['--gold-deep'] = c.accentDeep;
  if (c.line) vars['--line'] = c.line;
  Object.assign(vars, accentVars(c.accent || '#e8c99a') || {});
  /* v4.9 · 环境光：底色之上那两层极淡的方向光，跟着主题色走。
     以前 body 上写死一圈青绿，换成「血 / 旧纸 / 灯下」也还是那圈青绿 ——
     这就是「换了主题还是黑乎乎一片」的另一半原因。 */
  {
    var rgb = hexToRgb(c.accent || '#e8c99a');
    if (rgb) {
      var a = function a(v) {
        return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + v + ')';
      };
      vars['--ambient-a'] = a(.16);
      vars['--ambient-b'] = a(.05);
    }
  }
  /* v4.7 · 字体不再由主题写内联变量。
     主题里的 fontFamily 只是「没有字体层时的旧默认」，现在八套预制字体
     由 NGFonts 通过 html[data-font] 接管；这里若继续写内联，
     内联优先级最高，会把玩家选的字体压掉。 */
  if (t.fontFamily && !window.NGFonts) vars['--font-family'] = t.fontFamily;
  if (t.fontSizeBase) vars['--font-size-base'] = t.fontSizeBase;
  if (t.lineHeight) vars['--line-height'] = t.lineHeight;
  if (t.letterSpacing) vars['--letter-spacing'] = t.letterSpacing;
  if (ui.borderRadius !== undefined) {
    vars['--radius'] = ui.borderRadius + 'px';
    vars['--radius-sm'] = Math.max(0, ui.borderRadius - 1) + 'px';
  }
  /* v4.9 · 面板表面色
     ---------------------------------------------------------
     以前面板直接用 --bg（RGB 4,4,10）当底 —— 从明亮的标题屏点进设置，
     等于一帧之内把屏幕从 48 摁到 4，肉眼就是「黑屏闪一下」。
     现在面板是「一张抬起来的纸」：底色比阅读底亮 6%，顶部再亮一点，
     四周一圈极淡的描边。它仍然是实心的（不会透出底下的标题），
     但亮度和标题屏落差小了三分之二，切换看起来是「盖上」而不是「黑掉」。 */
  if (bgHex) {
    var b = hexToRgb(bgHex);
    if (b) {
      var mix = function mix(t) {
        var f = function f(k) {
          return Math.round(b[k] + (255 - b[k]) * t);
        };
        return [f(0), f(1), f(2)];
      };
      var s1 = mix(.055),
        s2 = mix(.085);
      /* v4.9.1 · 这里写的是 --panel-solid，不是 --panel-bg。
         内联样式的优先级高于样式表，如果直接写 --panel-bg，
         就会把 glass.css 里 html[data-glass="soft|strong|liquid"] 的三档
         全部压死 —— 面板永远是实心的，「磨砂玻璃」设置看起来没反应。
         实心色另存一份，由 CSS 按档位决定用哪一个。 */
      vars['--panel-solid'] = 'rgb(' + s1.join(',') + ')';
      vars['--panel-top'] = 'rgb(' + s2.join(',') + ')';
      vars['--panel-glass'] = 'rgba(' + s1.join(',') + ',.90)';
      vars['--panel-glass-strong'] = 'rgba(' + s1.join(',') + ',.76)';
      vars['--veil'] = 'rgba(' + b.join(',') + ',.62)';
    }
  }
  if (theme.titleGradient) {
    var g = theme.titleGradient;
    if (g[0]) vars['--title-grad-1'] = g[0];
    if (g[1]) vars['--title-grad-2'] = g[1];
    if (g[2]) vars['--title-grad-3'] = g[2];
  }
  if (animate && window.NGMotion && window.NGMotion.morphVars) {
    window.NGMotion.morphVars(vars, 0.9); // 主题「化」过去，而不是「跳」过去
  } else {
    Object.keys(vars).forEach(function (k) {
      return root.style.setProperty(k, vars[k]);
    });
  }

  /* 2) 光影层：整层淡入淡出（theme 一并传下去，供 B3 派生色） */
  applyBackground(bg, {
    instant: instant,
    theme: theme
  });
  if (bgHex) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', bgHex);
  }
  /* v10 · 主页布局按主题分流：把主题 id 写到 html 上，CSS 用
     html[data-theme="v10"] 给新主题一套独立的首页（雨窗舞台 / 双色标题）。
     其他主题不带这个标记，首页照走经典三栏，互不干扰。 */
  try {
    root.setAttribute('data-theme', currentThemeId);
  } catch (e) {}
  if (persist) {
    S.settings.themeId = currentThemeId;
    save();
  }
}

/* =========================================================
   背景 / 光影：归一化配置 → 交给动效层（js/motion.js）
   —— 引擎只决定「哪一层开、什么颜色」，怎么活着由动效层负责
   （雾的漂移、极光的游移、辉光的呼吸、粒子的雪/樱/萤火/灰烬……
     全部在 motion.js 里用 GSAP / tsParticles 跑：可中断、可整体暂停）
   ========================================================= */
function motionBg(bg) {
  bg = bg || {};
  var f = bg.fog || {},
    a = bg.aurora || {},
    g = bg.glow || {};
  var gr = bg.grain || {},
    p = bg.particles || {},
    v = bg.vignette || {};
  return {
    fog: {
      on: bgLayerOn('fog', bg.fog),
      layers: f.layers || [],
      duration: f.animationDuration,
      opacity: f.opacity
    },
    aurora: {
      on: bgLayerOn('aurora', bg.aurora),
      colors: a.colors,
      duration: a.duration,
      opacity: a.opacity
    },
    glow: {
      on: bgLayerOn('glow', bg.glow),
      x: g.x,
      y: g.y,
      color: g.color,
      size: g.size,
      opacity: g.opacity
    },
    grain: {
      on: bgLayerOn('grain', bg.grain),
      opacity: gr.opacity
    },
    vignette: {
      on: bgLayerOn('vignette', bg.vignette),
      strength: v.strength
    },
    /* 粒子层（v1.3 新增，字段见 docs/story-spec.md §3.4） */
    particles: {
      on: bgLayerOn('particles', bg.particles),
      preset: p.preset,
      count: p.count,
      color: p.color,
      size: p.size,
      opacity: p.opacity,
      speed: p.speed,
      direction: p.direction,
      glow: p.glow
    },
    /* 视差深度（0 / 不写 = 关；只在有鼠标指针的设备上生效） */
    parallax: Number.isFinite(Number(bg.parallax)) ? Number(bg.parallax) : 0
  };
}
function applyBackground(bg, opts) {
  var cfg = motionBg(bg);
  var intensity = bgIntensity();
  var animate = !(opts && opts.instant);
  /* v1.8 · B3：主题对象一并下发给动效层 —— 主题没显式配色时由 accent 派生 */
  var theme = opts && opts.theme || resolveTheme(currentThemeId);
  if (window.NGMotion) {
    window.NGMotion.setBackground(cfg, {
      intensity: intensity,
      animate: animate,
      theme: theme
    });
    return;
  }

  /* 极端情况：动效层文件整个缺失 —— 退回「只显隐、不动画」的最小实现，
     保证光影层不会卡在错误状态（正常安装不会走到这里） */
  var show = function show(id, yes, op) {
    var el = document.getElementById(id);
    if (!el) return;
    el.style.display = yes ? '' : 'none';
    if (op !== undefined) el.style.opacity = String(clamp01(op * intensity));
  };
  show('fogLayer', cfg.fog.on, cfg.fog.on ? cfg.fog.opacity !== undefined ? cfg.fog.opacity : 1 : 0);
  show('auroraLayer', cfg.aurora.on, cfg.aurora.on ? cfg.aurora.opacity !== undefined ? cfg.aurora.opacity : 0.55 : 0);
  show('glowLayer', cfg.glow.on, cfg.glow.on ? cfg.glow.opacity !== undefined ? cfg.glow.opacity : 1 : 0);
  show('grainLayer', cfg.grain.on, cfg.grain.on ? cfg.grain.opacity !== undefined ? cfg.grain.opacity : 0.05 : 0);
  var vig = document.getElementById('vignetteLayer');
  if (vig) {
    vig.style.display = cfg.vignette.on ? '' : 'none';
    vig.style.opacity = cfg.vignette.on ? '1' : '0';
  }
}

/* =========================================================
   背景 / 光影：主题提供默认，玩家可逐层开关、整体调浓淡
   ========================================================= */
var BG_LAYER_NAMES = {
  stars: '星 空',
  fog: '雾',
  aurora: '极 光',
  dust: '浮 尘',
  particles: '粒 子',
  glow: '辉 光',
  grain: '颗 粒',
  vignette: '暗 角'
};
function clamp01(v) {
  v = Number(v);
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/* 当前主题的 background 配置 */
function themeBackground() {
  var th = CFG && CFG.themes && CFG.themes[currentThemeId] || CFG && CFG.theme || {};
  return th && th.background || {};
}

/* 玩家关掉的层（存进存档 settings.bgOff） */
function bgOff() {
  var st = S && S.settings;
  return st && Array.isArray(st.bgOff) ? st.bgOff : [];
}

/* 整体浓淡（0.3 ~ 1.4，默认 1） */
function bgIntensity() {
  var st = S && S.settings;
  var v = st ? Number(st.bgIntensity) : 1;
  return Number.isFinite(v) && v > 0 ? Math.min(1.4, v) : 1;
}

/* 主题没写这一层时：stars / fog / vignette 仍按默认渲染（保持旧主题行为），其余默认关 */
var BG_LAYER_DEFAULT_ON = {
  stars: true,
  fog: true,
  vignette: true
};
function bgLayerOn(id, cfg) {
  if (bgOff().indexOf(id) >= 0) return false;
  if (cfg && cfg.enabled === false) return false;
  if (!cfg) return BG_LAYER_DEFAULT_ON[id] === true;
  return true;
}

/* 当前主题定义了哪些层（设置面板用） */
function bgLayerList() {
  var bg = themeBackground();
  return Object.keys(BG_LAYER_NAMES).filter(function (id) {
    return !!bg[id];
  }).map(function (id) {
    return {
      id: id,
      name: BG_LAYER_NAMES[id],
      on: bgLayerOn(id, bg[id])
    };
  });
}

/* =========================================================
   引擎主题包 —— 额外追加的主题，所有故事共用
   （故事自带的同名主题优先，不会被覆盖）
   ========================================================= */
var EXTRA_THEMES = {
  /* v10 · 视觉焕新（雨夜）：深墨绿底 + 雨青 / 烛金双色。
     配套一套独立首页布局，见 html[data-theme="v10"] 的 CSS。
     只加主题配置，不改引擎 / 剧情 / 存档结构。
     v10.1 · 已弃用：从常规主题色板移到「设置 › 实验功能」，
     老存档仍可正常显示，不再向新玩家推荐。 */
  v10: {
    name: '雨夜焕新',
    deprecated: true,
    labOnly: true,
    colors: {
      bg: '#071018',
      ink: '#dce6e5',
      inkDim: '#81909b',
      accent: '#e8c58e',
      accentDeep: '#907349',
      line: 'rgba(171,205,211,.14)'
    },
    titleGradient: ['#f5e3bd', '#e8c58e', '#907349'],
    typography: {
      fontFamily: '"Noto Serif SC","Songti SC",serif',
      fontSizeBase: '17px',
      lineHeight: 2.05,
      letterSpacing: '.05em'
    },
    ui: {
      borderRadius: 4
    },
    background: {
      parallax: 0.8,
      stars: {
        enabled: true,
        count: 120,
        color: [145, 199, 212],
        speed: 0.55,
        shootingStars: false
      },
      fog: {
        enabled: true,
        animationDuration: 62,
        layers: [{
          x: '24%',
          y: '16%',
          color: 'rgba(44,123,142,.14)',
          size: '48%'
        }, {
          x: '74%',
          y: '72%',
          color: 'rgba(111,87,53,.11)',
          size: '52%'
        }]
      },
      aurora: {
        enabled: true,
        duration: 80,
        opacity: 0.34,
        colors: ['rgba(145,199,212,.15)', 'rgba(111,87,53,.11)']
      },
      particles: {
        enabled: true,
        preset: 'motes',
        count: 30
      },
      dust: {
        enabled: true,
        count: 30,
        color: [183, 219, 225],
        size: 1.5,
        speed: 0.55
      },
      glow: {
        enabled: true,
        x: '68%',
        y: '18%',
        color: 'rgba(145,199,212,.16)',
        size: '62%'
      },
      grain: {
        enabled: true,
        opacity: 0.035
      },
      vignette: {
        enabled: true,
        strength: 0.72
      }
    }
  },
  /* 樱 · 粉（落樱：花瓣粒子 + 斜光带） */
  sakura: {
    name: '樱',
    colors: {
      bg: '#0d0509',
      ink: '#e8ccd6',
      inkDim: '#8c6a78',
      accent: '#f0a6be',
      accentDeep: '#b0637f',
      line: 'rgba(240,166,190,.16)'
    },
    titleGradient: ['#ffd8e6', '#f0a6be', '#b0637f'],
    typography: {
      fontFamily: '"Noto Serif SC","Source Han Serif SC","Songti SC","STSong",serif',
      fontSizeBase: '17px',
      lineHeight: 2.05,
      letterSpacing: '.05em'
    },
    ui: {
      borderRadius: 5
    },
    background: {
      parallax: 0.7,
      stars: {
        enabled: true,
        count: 170,
        color: [255, 214, 228],
        speed: 0.8,
        shootingStars: true,
        shootingInterval: [9000, 16000]
      },
      fog: {
        enabled: true,
        animationDuration: 60,
        layers: [{
          x: '26%',
          y: '22%',
          color: 'rgba(220,120,160,.14)',
          size: '48%'
        }, {
          x: '74%',
          y: '74%',
          color: 'rgba(180,90,140,.12)',
          size: '52%'
        }, {
          x: '50%',
          y: '108%',
          color: 'rgba(140,70,120,.12)',
          size: '58%'
        }]
      },
      aurora: {
        enabled: true,
        duration: 70,
        opacity: 0.42,
        colors: ['rgba(255,150,190,.18)', 'rgba(210,130,220,.14)', 'rgba(255,190,210,.13)']
      },
      particles: {
        enabled: true,
        preset: 'petals',
        count: 30,
        size: [2.4, 5]
      },
      dust: {
        enabled: true,
        count: 34,
        color: [255, 224, 236],
        size: 1.7,
        speed: 0.55
      },
      glow: {
        enabled: true,
        x: '50%',
        y: '105%',
        color: 'rgba(240,166,190,.22)',
        size: '62%'
      },
      grain: {
        enabled: true,
        opacity: 0.045
      },
      vignette: {
        enabled: true,
        strength: 0.8
      }
    }
  },
  /* 苔 · 墨绿（萤火：几乎不动的明灭光点） */
  moss: {
    name: '苔',
    colors: {
      bg: '#060a07',
      ink: '#c2d4c4',
      inkDim: '#67806c',
      accent: '#8ec89c',
      accentDeep: '#4c7a58',
      line: 'rgba(142,200,156,.15)'
    },
    titleGradient: ['#d6f0dc', '#8ec89c', '#4c7a58'],
    typography: {
      fontFamily: '"Noto Serif SC","Songti SC",serif',
      fontSizeBase: '17px',
      lineHeight: 2.05,
      letterSpacing: '.06em'
    },
    ui: {
      borderRadius: 3
    },
    background: {
      parallax: 0.5,
      stars: {
        enabled: true,
        count: 150,
        color: [200, 230, 205],
        speed: 0.6,
        shootingStars: false
      },
      fog: {
        enabled: true,
        animationDuration: 70,
        layers: [{
          x: '34%',
          y: '26%',
          color: 'rgba(70,130,90,.13)',
          size: '50%'
        }, {
          x: '70%',
          y: '80%',
          color: 'rgba(50,100,70,.12)',
          size: '55%'
        }]
      },
      aurora: {
        enabled: true,
        duration: 90,
        opacity: 0.34,
        colors: ['rgba(120,200,150,.16)', 'rgba(80,160,120,.13)', 'rgba(150,210,170,.11)']
      },
      particles: {
        enabled: true,
        preset: 'fireflies',
        count: 22,
        size: [1.2, 2.6]
      },
      dust: {
        enabled: true,
        count: 28,
        color: [210, 235, 212],
        size: 1.5,
        speed: 0.4
      },
      glow: {
        enabled: true,
        x: '50%',
        y: '100%',
        color: 'rgba(142,200,156,.16)',
        size: '58%'
      },
      grain: {
        enabled: true,
        opacity: 0.05
      },
      vignette: {
        enabled: true,
        strength: 0.85
      }
    }
  },
  /* 霞 · 暖橙（余烬：缓缓上升的橙点） */
  dusk: {
    name: '霞',
    colors: {
      bg: '#0d0709',
      ink: '#e2ccd0',
      inkDim: '#86686e',
      accent: '#e8a878',
      accentDeep: '#a05a3c',
      line: 'rgba(232,168,120,.16)'
    },
    titleGradient: ['#ffd9b0', '#e8a878', '#a05a3c'],
    typography: {
      fontFamily: '"Noto Serif SC","Songti SC","STSong",serif',
      fontSizeBase: '17px',
      lineHeight: 2,
      letterSpacing: '.05em'
    },
    ui: {
      borderRadius: 4
    },
    background: {
      parallax: 0.75,
      stars: {
        enabled: true,
        count: 120,
        color: [255, 214, 170],
        speed: 0.7,
        shootingStars: true,
        shootingInterval: [12000, 20000]
      },
      fog: {
        enabled: true,
        animationDuration: 80,
        layers: [{
          x: '28%',
          y: '30%',
          color: 'rgba(200,120,80,.14)',
          size: '52%'
        }, {
          x: '72%',
          y: '82%',
          color: 'rgba(140,80,90,.13)',
          size: '56%'
        }]
      },
      aurora: {
        enabled: true,
        duration: 80,
        opacity: 0.4,
        colors: ['rgba(240,170,110,.18)', 'rgba(210,110,90,.14)', 'rgba(255,205,150,.12)']
      },
      particles: {
        enabled: true,
        preset: 'embers',
        count: 26
      },
      dust: {
        enabled: true,
        count: 30,
        color: [255, 224, 186],
        size: 1.6,
        speed: 0.45
      },
      glow: {
        enabled: true,
        x: '50%',
        y: '108%',
        color: 'rgba(232,168,120,.26)',
        size: '66%'
      },
      grain: {
        enabled: true,
        opacity: 0.045
      },
      vignette: {
        enabled: true,
        strength: 0.84
      }
    }
  },
  /* 炭 · 暗红（灰烬：小片翻着往上飘） */
  ember: {
    name: '炭',
    colors: {
      bg: '#0b0605',
      ink: '#dcc6bc',
      inkDim: '#7d655c',
      accent: '#e07a52',
      accentDeep: '#8a3c28',
      line: 'rgba(224,122,82,.17)'
    },
    titleGradient: ['#ffbf9a', '#e07a52', '#8a3c28'],
    typography: {
      fontFamily: '"Noto Serif SC","Songti SC",serif',
      fontSizeBase: '17px',
      lineHeight: 2.05,
      letterSpacing: '.055em'
    },
    ui: {
      borderRadius: 2
    },
    background: {
      parallax: 0.6,
      stars: {
        enabled: true,
        count: 130,
        color: [240, 180, 150],
        speed: 0.55,
        shootingStars: false
      },
      fog: {
        enabled: true,
        animationDuration: 65,
        layers: [{
          x: '30%',
          y: '24%',
          color: 'rgba(170,70,45,.15)',
          size: '52%'
        }, {
          x: '70%',
          y: '78%',
          color: 'rgba(110,45,35,.13)',
          size: '56%'
        }]
      },
      aurora: {
        enabled: true,
        duration: 85,
        opacity: 0.34,
        colors: ['rgba(240,120,70,.15)', 'rgba(180,70,60,.13)', 'rgba(255,170,110,.10)']
      },
      particles: {
        enabled: true,
        preset: 'ash',
        count: 24,
        size: [1.2, 2.8]
      },
      dust: {
        enabled: true,
        count: 26,
        color: [240, 200, 170],
        size: 1.5,
        speed: 0.4
      },
      glow: {
        enabled: true,
        x: '50%',
        y: '106%',
        color: 'rgba(224,122,82,.24)',
        size: '60%'
      },
      grain: {
        enabled: true,
        opacity: 0.05
      },
      vignette: {
        enabled: true,
        strength: 0.88
      }
    }
  }
};

/* 把主题包并进当前故事配置（不改动故事自带的同名主题） */
function mergeThemePack(cfg) {
  if (!cfg) return cfg;
  if (!cfg.themes) cfg.themes = {};
  for (var id in EXTRA_THEMES) {
    if (!Object.prototype.hasOwnProperty.call(cfg.themes, id)) cfg.themes[id] = EXTRA_THEMES[id];
  }
  return cfg;
}
function resolveTheme(themeId) {
  if (!CFG.themes) return CFG.theme || null;
  return CFG.themes[themeId] || CFG.themes[CFG.defaultTheme] || CFG.theme || null;
}

/* =========================================================
   v10.1 · 弃用主题的可见性
   ---------------------------------------------------------
   deprecated / labOnly 的主题不再出现在常规主题色板里，
   只在「设置 › 实验功能」保留一个入口（给老存档一个退路）。
   主题定义本身保留 —— 已经存了 v10 的玩家打开还是那套雨夜首页，
   不会被强行改回经典主题。
   ========================================================= */
function isLabTheme(themeId) {
  var th = CFG && CFG.themes && CFG.themes[themeId] || null;
  return !!(th && (th.deprecated || th.labOnly));
}
function visibleThemeIds() {
  return Object.keys(CFG && CFG.themes || {}).filter(function (id) {
    return !isLabTheme(id);
  });
}
function defaultVisibleThemeId() {
  var vis = visibleThemeIds();
  if (CFG && CFG.themes && CFG.themes[CFG.defaultTheme] && !isLabTheme(CFG.defaultTheme)) {
    return CFG.defaultTheme;
  }
  return vis[0] || CFG && CFG.defaultTheme || 'default';
}
