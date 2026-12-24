/* ng-es5 cac0a3858b923b58 */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 05-typing.js
   打字机骨架 · 节奏 · 阅读视窗 · 自动跟随 · 选项外观
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 2966–3610 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   打字机
   ========================================================= */
var typer = {
  runId: 0,
  active: false,
  skip: false
};
function sleep(ms) {
  return new Promise(function (r) {
    return setTimeout(r, ms);
  });
}
function num(v, d) {
  var n = Number(v);
  return Number.isFinite(n) ? n : d;
}

/* =========================================================
   打字方案（4 种节奏）
   —— 每种方案给出一套「字 / 标点 / 换段」的停顿，可在设置里切换
   ========================================================= */
var TYPING_PRESETS = {
  instant: {
    name: '即 显',
    desc: '整段立刻浮现，不再逐字落下。回看旧段落时最省时间。',
    baseDelay: 0,
    punctDelay: 0,
    commaDelay: 0,
    paraDelay: 60,
    jitter: 0,
    instant: true
  },
  brisk: {
    name: '轻 快',
    desc: '字流不断，标点只作轻轻一顿。适合已经读过一遍的段落。',
    baseDelay: 22,
    punctDelay: 150,
    commaDelay: 80,
    paraDelay: 130,
    jitter: .30,
    instant: false
  },
  standard: {
    name: '标 准',
    desc: '默认的夜读节奏——不快不慢，像有人在灯下念给你听。',
    baseDelay: 45,
    punctDelay: 380,
    commaDelay: 200,
    paraDelay: 260,
    jitter: .22,
    instant: false
  },
  immersive: {
    name: '沉 浸',
    desc: '一个字一个字落下来，把沉默也留给标点。第一次读时最好。',
    baseDelay: 82,
    punctDelay: 680,
    commaDelay: 360,
    paraDelay: 460,
    jitter: .30,
    instant: false
  }
};
var TYPING_ORDER = ['instant', 'brisk', 'standard', 'immersive'];
function typingPreset() {
  var id = S && S.settings && S.settings.typingPreset || 'standard';
  return TYPING_PRESETS[id] ? id : 'standard';
}

/* 当前应使用的打字参数：方案为主，文字速度滑杆微调字间隔 */
function typingOpts() {
  var p = TYPING_PRESETS[typingPreset()] || TYPING_PRESETS.standard;
  var tw = CFG && CFG.settings && CFG.settings.typewriter || {};
  var raw = S && S.settings ? S.settings.baseDelay : undefined;
  var has = raw !== undefined && raw !== null && raw !== '';
  var base = has ? Number(raw) : p.baseDelay !== undefined ? p.baseDelay : tw.baseDelay || 45;
  /* v7.1 · 阅读节奏预测：NGPace 给出 0.68~1.28 的系数（想快进→小，想细读→大）。
     叠加在「预设 / 手动滑杆」之上，而不是互斥：
       · 设置选「固定」→ 引擎返回 1，完全按玩家自己的设定；
       · 选「自适应」→ 在原节奏上温和缩放，标点/逗号/换段同比例，比例不变。
     instant 方案下引擎恒返回 1，不破坏「点一下看全文」。 */
  var scale = 1;
  try {
    if (window.NGPace && typeof NGPace.factor === 'function') scale = NGPace.factor();
  } catch (e) {}
  return {
    instant: !!p.instant,
    baseDelay: Number.isFinite(base) ? base * scale : 45,
    punctDelay: (p.punctDelay !== undefined ? p.punctDelay : tw.punctDelay || 340) * scale,
    commaDelay: (p.commaDelay !== undefined ? p.commaDelay : tw.commaDelay || 180) * scale,
    paraDelay: (p.paraDelay !== undefined ? p.paraDelay : tw.paraDelay || 240) * scale,
    jitter: p.jitter || 0
  };
}

/* =========================================================
   打字机骨架
   —— <span> 结构原样保留，标签不会被逐字拆开；
      字符节点按需生成，跳过后补齐，不留半截
   ========================================================= */
var VOID_TAGS = {
  br: 1,
  hr: 1,
  img: 1,
  wbr: 1,
  input: 1,
  source: 1,
  area: 1,
  base: 1,
  col: 1,
  embed: 1,
  link: 1,
  meta: 1,
  track: 1,
  param: 1
};
function tokenize(html) {
  var tokens = [];
  var i = 0;
  while (i < html.length) {
    if (html[i] === '<') {
      var end = html.indexOf('>', i);
      if (end === -1) {
        for (var k = i; k < html.length; k++) tokens.push(html[k]);
        break;
      }
      tokens.push(html.slice(i, end + 1));
      i = end + 1;
    } else {
      tokens.push(html[i]);
      i++;
    }
  }
  return tokens;
}
function isTagToken(tk) {
  return tk.charCodeAt(0) === 60 && /^<\/?[a-zA-Z!]/.test(tk);
}

/* 按标签串还原成真实节点（只取 class / style 之类属性，够用且安全） */
function elFromTag(tag) {
  var m = /^<\s*([a-zA-Z][a-zA-Z0-9-]*)([\s\S]*?)\/?\s*>$/.exec(tag);
  if (!m) return null;
  var el;
  try {
    el = document.createElement(m[1].toLowerCase());
  } catch (e) {
    return null;
  }
  var attrs = m[2] || '';
  var re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  var a;
  while (a = re.exec(attrs)) {
    var val = a[2] !== undefined ? a[2] : a[3] !== undefined ? a[3] : a[4];
    try {
      el.setAttribute(a[1], val);
    } catch (e) {}
  }
  return el;
}

/* 中文标点：v1.9「记忆褪色」靠它们先淡、先不见（半角标点不参与） */
var CN_PUNCT = '，。！？；：、…—「」『』（）';
function isCnPunct(ch) {
  return typeof ch === 'string' && ch.length === 1 && CN_PUNCT.indexOf(ch) > -1;
}

/* 生成"下一个字符节点"的游标：调用一次给出一个待浮现的字 */
function makeTyper(el, html) {
  var tokens = tokenize(html);
  el.textContent = '';
  var i = 0,
    cur = el,
    lastSpan = null,
    lastAscii = false;
  var stack = [];
  return function next() {
    while (i < tokens.length) {
      var tk = tokens[i++];
      if (isTagToken(tk)) {
        if (tk.charCodeAt(1) === 47) {
          // </span> 之类：回到上一层
          cur = stack.length ? stack.pop() : el;
        } else if (tk.charCodeAt(1) !== 33) {
          // <! 注释 / 声明：跳过
          var node = elFromTag(tk);
          if (node) {
            cur.appendChild(node);
            if (!VOID_TAGS[node.tagName.toLowerCase()]) {
              stack.push(cur);
              cur = node;
            }
          }
        }
        lastSpan = null;
        lastAscii = false;
        continue;
      }

      // 连续的半角字符并成一个词，避免换行时把单词拆断
      var ascii = tk.charCodeAt(0) < 128;
      if (ascii && lastAscii && lastSpan) {
        lastSpan.textContent += tk;
        continue;
      }
      var sp = document.createElement('span');
      /* v1.9 · ②：标点单独挂 punct，重读时才好让它先淡 / 先消失 */
      sp.className = isCnPunct(tk) ? 'tw punct' : 'tw';
      sp.textContent = tk;
      cur.appendChild(sp);
      lastSpan = sp;
      lastAscii = ascii;
      return sp;
    }
    return null;
  };
}
function runTyper(_x, _x2, _x3, _x4) {
  return _runTyper.apply(this, arguments);
}
function _runTyper() {
  _runTyper = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(els, htmls, myId, opts) {
    var resolve, baseDelay, punctDelay, commaDelay, paraDelay, jitter, instant, startDelay, charTicks, pi, o, el, next, ch, c, d, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          opts = opts || {};
          // resolve：每段开始前重取一次打字参数（设置里换方案 → 下一段立刻生效）
          resolve = typeof opts.resolve === 'function' ? opts.resolve : null;
          baseDelay = num(opts.baseDelay, 42);
          punctDelay = num(opts.punctDelay, 340);
          commaDelay = num(opts.commaDelay, 180);
          paraDelay = num(opts.paraDelay, 240);
          jitter = Math.max(0, num(opts.jitter, 0));
          instant = !!opts.instant;
          startDelay = num(opts.startDelay, 0);
          if (!startDelay) {
            _context.n = 1;
            break;
          }
          _context.n = 1;
          return sleep(startDelay);
        case 1:
          if (!(typer.runId !== myId)) {
            _context.n = 2;
            break;
          }
          return _context.a(2);
        case 2:
          charTicks = 0;
          _context.p = 3;
          pi = 0;
        case 4:
          if (!(pi < els.length)) {
            _context.n = 16;
            break;
          }
          if (!(typer.runId !== myId)) {
            _context.n = 5;
            break;
          }
          return _context.a(2);
        case 5:
          if (resolve) {
            o = resolve() || {};
            if (o.baseDelay !== undefined) baseDelay = num(o.baseDelay, baseDelay);
            if (o.punctDelay !== undefined) punctDelay = num(o.punctDelay, punctDelay);
            if (o.commaDelay !== undefined) commaDelay = num(o.commaDelay, commaDelay);
            if (o.paraDelay !== undefined) paraDelay = num(o.paraDelay, paraDelay);
            if (o.jitter !== undefined) jitter = Math.max(0, num(o.jitter, jitter));
            if (o.instant !== undefined) instant = !!o.instant;
          }
          el = els[pi];
          next = makeTyper(el, htmls[pi] || '');
          ch = void 0;
          if (!instant) {
            _context.n = 6;
            break;
          }
          // 即显：一次铺满，不逐字
          while (ch = next()) ch.classList.add('on');
          el.classList.remove('typing');
          _context.n = 13;
          break;
        case 6:
          el.classList.add('typing');
          /* 新一段开始就先跟一次：不用等到第 2 个字，整段就已经在视窗里 */
          if (opts.onChar) opts.onChar(el);
        case 7:
          if (!(ch = next())) {
            _context.n = 11;
            break;
          }
          if (!(typer.runId !== myId)) {
            _context.n = 8;
            break;
          }
          return _context.a(2);
        case 8:
          if (!typer.skip) {
            _context.n = 9;
            break;
          }
          ch.classList.add('on');
          return _context.a(3, 11);
        case 9:
          ch.classList.add('on');
          c = ch.textContent;
          d = baseDelay;
          if (c.length === 1 && c.charCodeAt(0) > 127) {
            if ('。！？'.includes(c)) d = punctDelay;else if ('，、；：'.includes(c)) d = commaDelay;else if ('「」『』'.includes(c)) d = 110;else if ('—…'.includes(c)) d = 200;
          }
          tickVibrate(c);
          tickSfx(c);
          /* 跟随滚动：每两个字量一次几何（逐字量会强制重排，没必要） */
          if (opts.onChar && (++charTicks & 1) === 0) opts.onChar(el);
          if (jitter > 0 && d > 0) d = Math.round(d * (1 - jitter / 2 + Math.random() * jitter));
          if (!(d > 0)) {
            _context.n = 10;
            break;
          }
          _context.n = 10;
          return sleep(d);
        case 10:
          _context.n = 7;
          break;
        case 11:
          if (!(typer.runId !== myId)) {
            _context.n = 12;
            break;
          }
          return _context.a(2);
        case 12:
          if (typer.skip) {
            // 跳过：把剩下的字一次补齐
            while (ch = next()) ch.classList.add('on');
            stopSpeak();
          }
          el.classList.remove('typing');
        case 13:
          sfx('para');
          if (opts.onParaDone) opts.onParaDone(el, pi);
          if (!(!typer.skip && opts.onPara)) {
            _context.n = 14;
            break;
          }
          _context.n = 14;
          return opts.onPara(el.textContent, pi);
        case 14:
          if (!(!typer.skip && pi < els.length - 1 && paraDelay > 0)) {
            _context.n = 15;
            break;
          }
          _context.n = 15;
          return sleep(paraDelay);
        case 15:
          pi++;
          _context.n = 4;
          break;
        case 16:
          _context.n = 18;
          break;
        case 17:
          _context.p = 17;
          _t = _context.v;
          // 兜底：打字动画出任何异常都不能把剧情卡死（否则 onDone 不跑，选项永远不出现）
          console.warn('[夜莺] 打字机异常，已直接显示文本：', _t);
          try {
            els.forEach(function (el) {
              el.classList.remove('typing');
              el.querySelectorAll('.tw').forEach(function (c) {
                return c.classList.add('on');
              });
            });
          } catch (_e) {}
        case 18:
          if (!(typer.runId !== myId)) {
            _context.n = 19;
            break;
          }
          return _context.a(2);
        case 19:
          typer.active = false;
          if (opts.onDone) opts.onDone();
        case 20:
          return _context.a(2);
      }
    }, _callee, null, [[3, 17]]);
  }));
  return _runTyper.apply(this, arguments);
}
/* =========================================================
   打字机 · 阅读视窗（每屏行数 / 自动跟随滚动 / 选项底栏）
   ---------------------------------------------------------
   三个能力，一套实现，两个后端（TypeIt / 原生）共用：
     · 每屏行数   —— 正文装进固定高度的"视窗"，超出的行滚出去
     · 自动跟随   —— 跟着正在写的那一行：输出一句 → 往下滚 → 再输出一句
     · 选项底栏   —— 固定在下沿；**全部输出完**才滑上来（打字时它不在）
   ========================================================= */
/* —— 选项表（玩家在「设置」里切换，存进存档 settings，每个存档独立）—— */
var TW_EFFECTS = {
  fade: {
    name: '淡 入',
    desc: '默认：字只是浮现，最安静。'
  },
  rise: {
    name: '上 浮',
    desc: '每个字从下方浮上来一小段。'
  },
  blur: {
    name: '聚 焦',
    desc: '每个字从模糊里慢慢对焦。'
  },
  pop: {
    name: '落 点',
    desc: '每个字有一点点缩放回弹。'
  },
  none: {
    name: '即 现',
    desc: '不做逐字动画，只做显示 —— 最省电。'
  }
};
var TW_ORDER = ['fade', 'rise', 'blur', 'pop', 'none'];
var PAGE_MODES = {
  scroll: {
    name: '跟 随',
    desc: '字到哪视线到哪：正在写的行始终停在视窗里，不做分段。'
  },
  roll: {
    name: '上 卷',
    desc: '满一行卷一行：到行数上限后整行上移，像老式终端。'
  },
  page: {
    name: '翻 页',
    desc: '满一屏翻一屏：到行数上限后整屏上移，一次换一页。'
  }
};
var PAGE_ORDER = ['scroll', 'roll', 'page'];
var CURSOR_STYLES = {
  block: {
    name: '方 块',
    desc: '粗 竖 条 · 经典打字机光标'
  },
  bar: {
    name: '竖 线',
    desc: '细 竖 线 · 最安静'
  },
  dot: {
    name: '圆 点',
    desc: '小 圆 点 · 呼吸明灭'
  },
  none: {
    name: '无',
    desc: '不显示光标'
  }
};
var CURSOR_ORDER = ['block', 'bar', 'dot', 'none'];
var ENGINE_TABLE = {
  typeit: {
    name: 'TypeIt',
    desc: '由 TypeIt（本地 js/vendor/typeit.umd.js）驱动逐字输出。'
  },
  native: {
    name: '原 生',
    desc: '引擎自带实现；TypeIt 缺失时会自动退回这里。'
  }
};
var ENGINE_ORDER = ['typeit', 'native'];

/* —— 读设置（一律带兜底，存档里没有这些键也能跑）—— */
function pref(key) {
  return S && S.settings ? S.settings[key] : undefined;
}
function pickEnum(key, table, fallback) {
  var v = pref(key);
  return v && table[v] ? v : fallback;
}
function pickNum(key, min, max, fallback) {
  var v = Number(pref(key));
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}
function typeitReady() {
  return typeof window.TypeIt === 'function';
}
function typingEngine() {
  var id = pref('typingEngine') || 'typeit';
  if (id === 'typeit' && !typeitReady()) return 'native'; // 库缺失 → 自动退回
  return ENGINE_TABLE[id] ? id : 'typeit';
}
function twEffect() {
  return pickEnum('twEffect', TW_EFFECTS, 'fade');
}
function pageLines() {
  return Math.round(pickNum('pageLines', 0, 14, 0));
}
function pageMode() {
  return pickEnum('pageMode', PAGE_MODES, 'scroll');
}
function autoFollow() {
  return pref('autoFollow') !== false;
}
function followAt() {
  return pickNum('followAt', 0.25, 0.85, 0.58);
}
function followSpeed() {
  return pickNum('followSpeed', 0.1, 1, 0.45);
}
function cursorStyle() {
  return pickEnum('cursorStyle', CURSOR_STYLES, 'block');
}
function choicesDock() {
  return pref('choicesDock') !== 'inline';
}
function readScale() {
  return pickNum('readScale', 0.85, 1.35, 1);
}
function readLine() {
  return pickNum('readLine', 1.6, 2.6, 2);
}
/* =========================================================
   v2.2 · 阅读体验：自动阅读档位 / 护眼暖光档位
   ---------------------------------------------------------
   两张表只在这里定义一次：设置面板行、运行时模块、快捷键总览
   都从同一份数据出发，文案与时长不会各说各话。
     base = 字打完后的基础停留（ms）
     per  = 每个字的加权（ms）——「按段落字数温和加权」就是这一项
     cap  = 单节点上限，长段落不会等到让人以为卡住
   ========================================================= */
var AUTO_SPEED = {
  slow: {
    name: '慢',
    hint: '2.8s',
    base: 2800,
    per: 20,
    cap: 9000
  },
  mid: {
    name: '中',
    hint: '1.8s',
    base: 1800,
    per: 14,
    cap: 6500
  },
  fast: {
    name: '快',
    hint: '1.1s',
    base: 1100,
    per: 9,
    cap: 4500
  }
};
var AUTO_ORDER = ['slow', 'mid', 'fast'];
var WARM_LEVELS = {
  off: {
    name: '关'
  },
  warm: {
    name: '暖'
  },
  deep: {
    name: '深暖'
  }
};
var WARM_ORDER = ['off', 'warm', 'deep'];

/* 自动前进：默认关；只在「只有一个可用去处」时自动走，多选一律等你决定 */
function autoAdvanceOn() {
  return pref('autoAdvance') === true;
}
function autoSpeedId() {
  var v = pref('autoSpeed');
  return AUTO_SPEED[v] ? v : 'mid'; // 旧存档 / 写坏了 → 中速
}
function warmFilterId() {
  var v = pref('warmFilter');
  return WARM_LEVELS[v] ? v : 'off'; // 旧存档 → 关（观感与 v2.1 完全一致）
}

/* =========================================================
   正文视窗 + 自动跟随
   —— 只在「进入节点 / 底栏出现 / 改设置 / 转屏」时量一次尺寸；
      滚动只写 scrollTop（浏览器自己合层），玩家手动滚动时自动让位
   ========================================================= */
var follow = {
  box: null,
  flow: null,
  cur: null,
  y: 0,
  lineH: 34,
  boxH: 0,
  manual: false,
  pinBottom: false,
  raf: 0,
  manualTimer: 0
}; /* y 为负 = 内容上移（= -scrollTop） */

/* 视窗是否还在页面上：换屏 / 换节点后旧引用必须失效，否则会往已摘除的节点写位置 */
function followAlive() {
  return !!(follow.box && follow.box.isConnected && follow.flow && follow.flow.isConnected);
}
function textBoxEl() {
  return app.querySelector('.text-box.viewport') || app.querySelector('.text-box');
}

/* 视窗能滚多远（内容高 − 视窗高）；打字中内容还在长，所以每次写位置都重算 */
function flowMax() {
  var flow = follow.flow;
  return flow && followAlive() ? Math.max(0, flow.scrollHeight - follow.boxH) : 0;
}

/* 唯一改 scrollTop 的地方（clamp 在这里兜底） */
function writeFlowY(y) {
  var box = follow.box;
  if (!box || !followAlive()) return;
  var max = flowMax();
  if (y > 0) y = 0;
  if (y < -max) y = -max;
  y = Math.round(y);
  /* 位置没变就别写：避免打断浏览器的惯性 / 回弹，也省掉一次无谓重绘 */
  if (Math.abs(box.scrollTop + y) < .5) {
    follow.y = y;
    return;
  }
  box.scrollTop = -y;
  follow.y = y;
  /* v6.4 · 碎字：滚动是 rAF 缓动逐帧写 scrollTop 的，行「正在离开顶部」的瞬间
     必须在这里实时检测，否则只在段末检测一次会整个错过可见时机。
     函数内部自带开关 / 标记 / 几何判断，成本可忽略。 */
  if (shatterOn() && !shatterReduced()) markOutLines();
}

/* 自动跟随的缓动：scrollTop 吃不到 CSS 过渡，这里用 rAF 补上
   时长取「跟随速度」设置，曲线贴近原先的 cubic-bezier(.25,.9,.3,1) */
function animateFlowTo(target) {
  /* 目标没变且缓动还在跑：别重启（每两个字就重启一次会让缓动越滑越慢，跟不上打字） */
  if (follow.raf && follow.tgt === target) return;
  follow.tgt = target;
  cancelAnimationFrame(follow.raf);
  follow.raf = 0;
  var from = follow.y;
  var dist = target - from;
  if (Math.abs(dist) < 1) {
    writeFlowY(target);
    return;
  }
  var ms = Math.max(60, Math.min(followSpeed() * 900, 220 + Math.abs(dist) * 2));
  var t0 = performance.now();
  var _step = function step(now) {
    var k = Math.min(1, (now - t0) / ms);
    writeFlowY(from + dist * (1 - Math.pow(1 - k, 3))); // ease-out cubic
    /* 跑完要清句柄：onFlowScroll 靠它区分「缓动中」和「玩家在动」 */
    if (k < 1) follow.raf = requestAnimationFrame(_step);else follow.raf = 0;
  };
  follow.raf = requestAnimationFrame(_step);
}
function setFlowY(y, snap) {
  if (!followAlive()) return;
  if (snap) {
    cancelAnimationFrame(follow.raf);
    follow.raf = 0;
    follow.tgt = undefined;
    writeFlowY(y);
  } else animateFlowTo(y);
}

/* =========================================================
   v6.3 · 碎字消散（shatter）
   ---------------------------------------------------------
   一个「只在设置里手动开启」的高阶特效：滚出视窗的行不再只是
   淡出，而是每个字被切成几片，连同细小碎渣一起飞散、旋转、
   缩小、淡出 —— 像碎成渣消失。
   · 碎片放在一层 fixed 覆盖层里，不破坏正文 DOM（回看能原样恢复）
   · 用 GSAP 只动 transform / opacity，整层一个时间线
   · 减少动态 / 低配 / 库缺失时退回原来的淡出，不影响阅读
   · 开关只在设置面板，不进新手引导
   ========================================================= */
function shatterOn() {
  return pref('shatterEffect') === true;
}
function shatterReduced() {
  try {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    if (window.NGMotion && typeof NGMotion.pref === 'function' && NGMotion.pref() === 'off') return true;
  } catch (e) {}
  return false;
}
var SHATTER_CLIPS = ['polygon(0% 0%, 58% 0%, 42% 100%, 0% 100%)', 'polygon(58% 0%, 100% 0%, 100% 62%, 42% 100%)', 'polygon(58% 0%, 100% 62%, 100% 100%, 42% 100%)'];
function restoreShatter(p) {
  if (!p) return;
  if (p._shatterLayer) {
    try {
      p._shatterLayer.remove();
    } catch (e) {}
    p._shatterLayer = null;
  }
  p.classList.remove('tw-shattered');
  delete p.dataset.shattering;
  delete p.dataset.shatterDone;
}
function shatterLine(p) {
  if (!p || p.dataset.shattering === '1' || p.dataset.shatterDone === '1') return;
  if (!shatterOn()) return; // 双保险：开关没开就不碎
  var g = window.gsap;
  if (!g || shatterReduced()) return;
  var box = follow.box;
  if (!box || !followAlive()) return;
  var words = p.querySelectorAll('.tw');
  if (!words.length) return;

  /* 关键：碎片层钉在正文视窗矩形上，碎片坐标一律「相对视窗」；
     这样层内的 overflow:hidden 才能把碎渣裁在阅读区里，不飞到顶栏 HUD。 */
  var br = box.getBoundingClientRect();
  p.dataset.shattering = '1';
  var layer = document.createElement('div');
  layer.className = 'ng-shatter-layer';
  layer.style.left = br.left + 'px';
  layer.style.top = br.top + 'px';
  layer.style.width = br.width + 'px';
  layer.style.height = br.height + 'px';
  var pieces = [];
  Array.prototype.forEach.call(words, function (w, wi) {
    var r = w.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    /* 段落在滚动中：只取仍在视窗上下沿内的字，视窗外的字直接跳过（本就看不见） */
    if (r.bottom < br.top || r.top > br.bottom) return;
    var txt = w.textContent || '';
    var cs = getComputedStyle(w);
    var x = r.left - br.left;
    var y = r.top - br.top;
    var base = 'position:absolute;left:' + x + 'px;top:' + y + 'px;' + 'width:' + r.width + 'px;height:' + r.height + 'px;' + 'font-family:' + cs.fontFamily + ';font-size:' + cs.fontSize + ';' + 'font-weight:' + cs.fontWeight + ';font-style:' + cs.fontStyle + ';' + 'letter-spacing:' + cs.letterSpacing + ';line-height:' + cs.lineHeight + ';' + 'color:' + cs.color + ';white-space:pre;display:block;will-change:transform,opacity;';
    SHATTER_CLIPS.forEach(function (clip, ki) {
      var s = document.createElement('i');
      s.className = 'ng-shatter-shard';
      s.textContent = txt;
      s.style.cssText = base + 'clip-path:' + clip + ';-webkit-clip-path:' + clip;
      layer.appendChild(s);
      pieces.push({
        el: s,
        i: wi,
        k: ki,
        dust: false
      });
    });
    /* 一点碎渣：从字中心飘出的小亮点 */
    var d = document.createElement('i');
    d.className = 'ng-shatter-dust';
    d.style.cssText = 'position:absolute;left:' + (x + r.width * 0.5) + 'px;top:' + (y + r.height * 0.5) + 'px;width:3px;height:3px;border-radius:50%;background:' + cs.color + ';box-shadow:0 0 6px ' + cs.color + ';will-change:transform,opacity;';
    layer.appendChild(d);
    pieces.push({
      el: d,
      i: wi,
      k: 3,
      dust: true
    });
  });
  if (!pieces.length) {
    // 视窗里一个可见字都没有 → 不碎，清标记
    delete p.dataset.shattering;
    return;
  }
  document.body.appendChild(layer);
  p._shatterLayer = layer;
  var tl = g.timeline({
    onComplete: function onComplete() {
      try {
        layer.remove();
      } catch (e) {}
      if (p._shatterLayer === layer) p._shatterLayer = null;
      p.dataset.shattering = '';
      p.dataset.shatterDone = '1';
    }
  });
  pieces.forEach(function (o) {
    var ang = Math.random() * Math.PI * 2;
    /* 飞散距离收窄：碎渣在视窗内短距离飘散，不冲出阅读区（层本身也会裁切） */
    var dist = o.dust ? 30 + Math.random() * 54 : 16 + Math.random() * 38;
    var dx = Math.cos(ang) * dist;
    var dy = Math.sin(ang) * dist - (o.dust ? 20 : 8);
    g.set(o.el, {
      opacity: o.dust ? 0.95 : 1,
      scale: 1,
      rotation: 0,
      x: 0,
      y: 0
    });
    tl.to(o.el, {
      x: dx,
      y: dy,
      rotation: (Math.random() * 2 - 1) * 200,
      scale: o.dust ? 0.3 : 0.15 + Math.random() * 0.4,
      opacity: 0,
      duration: 0.52 + Math.random() * 0.34,
      ease: 'power2.out'
    }, o.i * 0.018 + o.k * 0.008);
  });
}

/* —— 人为滚动的判定 ——
   程序缓动同样会派发 scroll 事件，所以缓动中不比对 scrollTop，
   只认「手指滑动 / 滚轮」这类手势信号；静止阶段再用位置偏差兜底 */
function clearLineOut() {
  var flow = follow.flow;
  if (!flow) return;
  Array.prototype.forEach.call(flow.querySelectorAll('.line-out'), function (p) {
    return p.classList.remove('line-out');
  });
  /* 回看历史：把碎裂过的行连同覆盖层一起还原，字原样回来 */
  Array.prototype.forEach.call(flow.querySelectorAll('.tw-shattered'), function (p) {
    return restoreShatter(p);
  });
}

/* 手动之后的收束（只在「真的滚动了」之后调用）：
   停在底部 → 贴底跟随，不再挂闹钟；滚不动 → 当作没发生；否则挂静置闹钟 */
function settleManual(box) {
  var max = flowMax();
  if (max <= 2) {
    // 内容不足一屏：滑动无效，别误判成「停在底部」
    follow.manual = false;
    clearTimeout(follow.manualTimer);
    follow.manualTimer = 0;
    return;
  }
  if (box.scrollTop >= max - 2) {
    follow.manual = false;
    follow.pinBottom = true;
    clearTimeout(follow.manualTimer);
    follow.manualTimer = 0;
  } else {
    follow.pinBottom = false;
    armManualResume();
  }
}

/* 玩家动手了（手势 / 滚动）：立刻接管，取消正在跑的缓动，并记录当前真实位置。
   这里只做最小工作 —— 滚动的判定交给 settleManual，免得手势中反复量布局 */
function markManual() {
  var box = follow.box;
  if (!box || !followAlive()) return;
  cancelAnimationFrame(follow.raf);
  follow.raf = 0;
  var wasManual = follow.manual;
  follow.manual = true;
  follow.y = -Math.round(box.scrollTop);
  if (!wasManual) clearLineOut(); // 回看历史时不再淡出：全文恢复正常可读
  armManualResume(); // 兜底：手势没真的滚动时，5 秒后也交还控制权
  /* v2.2：玩家在往上翻历史 → 自动阅读先停下（只在开启时才多做这一下判断） */
  if (autoAdvanceOn()) NGAuto.sync();
}
function onFlowScroll() {
  var box = follow.box;
  if (!box || !followAlive()) return;
  if (Math.abs(box.scrollTop + follow.y) <= 2) return; // 程序写入（含亚像素误差）
  if (follow.raf) return; // 缓动进行中：滚的就是我们自己
  /* v7.7：手动往上翻 = 回读信号，交给 NGPace 记一笔。
     以前 NGPace 只听 window.scroll，而正文滚的是这个容器，回读一次也数不到。 */
  if (lastFlowTop && box.scrollTop < lastFlowTop - 8) {
    try {
      if (window.NGPace && NGPace.reread) NGPace.reread();
    } catch (e) {}
  }
  lastFlowTop = box.scrollTop;
  markManual();
  settleManual(box); // 确认滚动了，再决定「贴底」还是「静置恢复」
}
var lastFlowTop = 0;

/* 手动滚动后静置 5 秒没人管 → 自动交还控制权：
   打字中回到「正在写的那一段」，已输出完则回到末尾（与正常跟随一致） */
var MANUAL_RESUME_MS = 5000;
function armManualResume() {
  clearTimeout(follow.manualTimer);
  follow.manualTimer = setTimeout(function () {
    follow.manualTimer = 0;
    if (!follow.manual || !followAlive()) return;
    follow.manual = false;
    if (typer.active) {
      followTick(null);
      markOutLines();
    } else scrollToEnd();
    /* v2.2：交还控制权 = 回到「跟着正文走」→ 自动阅读按剩余时间续上 */
    if (autoAdvanceOn()) NGAuto.sync();
  }, MANUAL_RESUME_MS);
}

/* 量视窗：行高 → 高度（每屏行数 / 可用高度取小）→ 底栏占位 */
function layoutTextBox() {
  var box = textBoxEl();
  var flow = box && box.querySelector('.text-flow');
  if (!box || !flow) {
    follow.box = null;
    follow.flow = null;
    return false;
  }
  follow.box = box;
  follow.flow = flow;
  var dock = app.querySelector('.choices.dock');
  var dockH = dock ? Math.round(dock.getBoundingClientRect().height) : 0;
  var screen = app.querySelector('.game-screen');
  if (screen) screen.style.setProperty('--dock-h', dockH + 'px');
  var p0 = flow.querySelector('p');
  var cs = p0 ? getComputedStyle(p0) : null;
  var lineH = cs ? parseFloat(cs.lineHeight) : 0;
  if (!isFinite(lineH) || lineH <= 0) {
    var fs = cs ? parseFloat(cs.fontSize) : 0;
    lineH = (isFinite(fs) && fs > 0 ? fs : 17) * readLine();
  }
  follow.lineH = lineH;
  var rect = box.getBoundingClientRect();
  var minH = Math.round(lineH * 1.6);
  var avail = window.innerHeight - rect.top - (dockH ? dockH + 20 : 20) - 6;
  if (!isFinite(avail) || avail < minH) avail = minH;

  /* v9.0 · 宽屏：正文视窗不再按手机那 6 行算。
     1080 的屏上 6 行只有 204px，一屏三栏里中间是一条缝，下面是整片空。
     这里按「可用高度能放几行」把视窗撑到 ~80%，仍以玩家设置的页行数为下限：
     设得更大就按更大的来，设得小也不会被强行压回手机尺寸。
     窄屏 / 竖屏一行都不改（wide-home 才生效）。 */
  var lines = pageLines();
  if (document.documentElement.classList.contains('wide-home')) {
    var fit = lineH > 0 ? Math.floor(avail / lineH * 0.8) : 0;
    lines = Math.max(lines, Math.min(22, fit));
  }
  var h = Math.max(minH, Math.round(lines > 0 ? Math.min(avail, lineH * lines) : avail));

  /* 视窗要变高 / 变矮（底栏滑上来、转屏）：原本贴底的就继续贴底，否则保持同一位移；
     否则高度一变，同一个 y 会带着内容上下错位（底栏出现时看着就是"跳一下"） */
  var wasBottom = follow.pinBottom || follow.y <= -flowMax() + 2;
  box.style.height = h + 'px';
  follow.boxH = h;

  /* 视窗每屏都会重建：滚动 / 手势监听只绑一次
     （跟随速度由 animateFlowTo 实时读取；手势信号交给 markManual） */
  if (!box.__flowScrollBound) {
    box.__flowScrollBound = true;
    box.addEventListener('scroll', onFlowScroll, {
      passive: true
    });
    box.addEventListener('touchmove', markManual, {
      passive: true
    });
    box.addEventListener('wheel', markManual, {
      passive: true
    });
  }
  setFlowY(wasBottom ? -flowMax() : follow.y, true);
  return true;
}

/* 每输出一小段文字调一次：把「正在写的那一段」摆回跟随位置
   —— 只在行变化时才会真的挪动（目标值一样时 scrollTop 不变，不会重绘） */
function followTick(el) {
  var flow = follow.flow,
    box = follow.box;
  if (!flow || !box || !followAlive()) return;
  if (el) follow.cur = el;
  var cur = follow.cur;
  if (!cur || !autoFollow()) return;
  if (follow.manual) return; // 玩家正在回看历史：不抢他的视线

  /* 段落在"未平移坐标系"里的底边：flow 与段落一起随滚动移动，差值恒定 */
  var bottomInFlow = cur.getBoundingClientRect().bottom - flow.getBoundingClientRect().top;
  /* 玩家停在底部 → 一直贴底（新字从下沿顶上来）；否则用「跟随位置」比例 */
  var target = follow.pinBottom ? -flowMax() : follow.boxH * followAt() - bottomInFlow;
  var mode = pageMode();
  if (!follow.pinBottom && mode !== 'scroll') {
    // 上卷 / 翻页：按整行、整屏吸附（贴底时不吸附）
    var step = mode === 'page' ? follow.boxH : follow.lineH;
    if (step > 6) {
      if (mode === 'page') {
        /* 翻页：文字底边落在第几屏就翻到第几屏；写到下一屏的瞬间整页翻过去 */
        var pageIdx = Math.max(0, Math.ceil((bottomInFlow - 2) / step) - 1);
        target = -pageIdx * step;
      } else {
        /* 上卷：只向「多滚」方向取整（target 为负，用 floor），
           绝不让正在写的行因为取整而留在视窗下沿之外 */
        target = Math.floor(target / step) * step;
      }
    }
  }
  /* 兜底：无论哪种模式，最新一行都必须在视窗内 */
  if (!follow.pinBottom && bottomInFlow + target > follow.boxH - 2) {
    target = follow.boxH - 2 - bottomInFlow;
  }
  setFlowY(target, false);
}

/* 滚出视窗的段落淡下去（只标当前还留在视窗里的那几段，成本可忽略）
   v6.4 · 碎字：行「正在离开视窗顶部」时就触发碎裂 —— 判定用视窗顶沿往下
   一小段（约半行）作触发线，字还在可视区边缘、看得见时才碎，碎渣在原地炸开；
   绝不等整段滚出屏幕（那样字已看不见，粒子全飞到顶栏 HUD 上）。 */
function markOutLines() {
  var flow = follow.flow,
    box = follow.box;
  if (!flow || !box || !followAlive()) return;
  var br = box.getBoundingClientRect();
  var doShatter = shatterOn() && !shatterReduced() && !!window.gsap;
  /* 触发线用「行顶」而非「行底」：行顶刚探到视窗上沿、行底仍在视窗内时碎，
     这一刻整行字还完整可见，碎渣才炸在原地（用行底判定会晚一整行，字已滚出屏幕）。
     r.bottom > 视窗顶 保证只碎还有内容可见的行。 */
  var lineH = follow.lineH || 34;
  Array.prototype.forEach.call(flow.children, function (p) {
    var r = p.getBoundingClientRect();
    var out = r.bottom <= br.top + 6;
    p.classList.toggle('line-out', out);
    if (doShatter && !p.dataset.shattering && !p.dataset.shatterDone && p.querySelectorAll('.tw').length) {
      /* 行顶进入视窗上沿一带、行底还在视窗顶下方 → 字看得见，就地碎裂 */
      if (r.top <= br.top + lineH * 0.5 && r.bottom > br.top + 2) {
        p.classList.add('tw-shattered'); // 回看时据此还原
        shatterLine(p);
      }
    }
  });
}

/* 输出完了：把最后一句稳稳停在视窗里（底栏随即滑上来，两者不打架）
   —— 玩家手动翻看历史时不硬拉，尊重他当前的位置 */
function scrollToEnd() {
  var flow = follow.flow;
  if (!flow || !followAlive() || !autoFollow()) return;
  if (follow.manual) return;
  setFlowY(-flowMax(), false);
  markOutLines();
}
function resetFollow() {
  follow.cur = null;
  follow.y = 0;
  follow.manual = false;
  follow.pinBottom = false;
  clearTimeout(follow.manualTimer);
  follow.manualTimer = 0;
  cancelAnimationFrame(follow.raf);
  follow.raf = 0;
  follow.tgt = undefined;
  var flow = follow.flow,
    box = follow.box;
  if (box && box.isConnected) box.scrollTop = 0;
  if (!flow) return;
  Array.prototype.forEach.call(flow.querySelectorAll('.line-out'), function (p) {
    return p.classList.remove('line-out');
  });
  Array.prototype.forEach.call(flow.querySelectorAll('.tw-shattered'), function (p) {
    return restoreShatter(p);
  });
  /* 兜底：节点重建时把可能残留的粒子层一次性清掉 */
  Array.prototype.forEach.call(document.querySelectorAll('.ng-shatter-layer'), function (el) {
    return el.remove();
  });
}

/* 把「阅读」类设置写到 DOM 上（渲染时 + 玩家改设置时都走这里）
   —— 光标 / 逐字动效挂在 .game-screen 上，正文页与结局页共用同一套变量 */
/* =========================================================
   v3.1 · 选项外观（六套）
   ---------------------------------------------------------
   玩家在「设置 › 文 字 › 选 项 样 式」里选；只改 <html data-choice>，
   具体长相全在 css/choices.css 里（一套一段，互不干扰）。
     classic    旧效果（默认，保持原样，一行 CSS 都不加）
     marginalia 页边小注 · lantern 灯笼 · seal 刻印 · ink 墨迹 · glass 玻璃
   ========================================================= */
var CHOICE_STYLES = {
  classic: {
    name: '旧 效 果',
    en: 'Classic',
    desc: '左侧一道竖线，内壁有很淡的呼吸光；最克制的一套。',
    descEn: 'A thin rule on the left and a faint breathing glow inside — the most restrained of the set.'
  },
  marginalia: {
    name: '页 边 小 注',
    en: 'Marginalia',
    desc: '去掉框，只留序号、细线和一条会从右往左画出来的横线；像书页边上的批注。',
    descEn: 'No frame at all: a number, a hairline, and a rule that draws itself from the right. Reads like a note in a margin.'
  },
  lantern: {
    name: '灯 笼',
    en: 'Lantern',
    desc: '药丸形，字悬在一团暖光上，光会慢慢呼吸；适合夜里读。',
    descEn: 'A pill with the text floating on a pool of warm light that slowly breathes. Made for reading at night.'
  },
  seal: {
    name: '刻 印',
    en: 'Seal',
    desc: '双线框、纸纹底，左侧一枚菱形；悬停时菱形转半圈，像盖了一下章。',
    descEn: 'A double rule and a paper grain, with a small diamond on the left that turns half a circle on hover, like a seal being pressed.'
  },
  ink: {
    name: '宣 纸',
    en: 'Rice paper',
    desc: '字写在一小片宣纸上：米白实底、手撕的边、一层极淡竖纤维；悬停时纸片轻轻张开。',
    descEn: 'The line sits on a torn slip of rice paper — warm white, ragged edge, faint vertical grain. It opens up slightly on hover.'
  },
  glass: {
    name: '玻 璃',
    en: 'Glass',
    desc: '渐变描边的薄片，悬停时整块浮起来；最「现代」的一套。',
    descEn: 'A thin pane with a gradient rim that lifts as a whole on hover — the most modern of the set.'
  },
  card: {
    name: '卡 片',
    en: 'Card',
    desc: '整块浮起的厚卡片，左侧一道金条，序号在右；悬停抬高三像素。',
    descEn: 'A thick card that sits above the page: gold spine on the left, number on the right, lifting three pixels on hover.'
  },
  num: {
    name: '编 号',
    en: 'Numbered',
    desc: '左边一个大号数字，底下一根细线；一列排下来最整齐，像目录。',
    descEn: 'A large numeral on the left and a hairline below. Stacked, they read like a table of contents.'
  },
  sweep: {
    name: '掠 光',
    en: 'Sweep',
    desc: '黑玻璃上每隔几秒有一道光掠过；平时安静，光过去那一瞬才有存在感。',
    descEn: 'Dark glass with a band of light that crosses it every few seconds — quiet most of the time, present only as it passes.'
  },
  neon: {
    name: '霓 虹',
    en: 'Neon',
    desc: '冷青色的霓虹描边带电光，悬停时整块亮起来；夜里最亮眼的一套。',
    descEn: 'A cool cyan neon rim that glows, with the whole pane lighting up on hover — the brightest set for night reading.'
  },
  terminal: {
    name: '终 端',
    en: 'Terminal',
    desc: '等宽字、命令行前缀，像在终端里敲下一行指令；悬停时光标闪一下。',
    descEn: 'Monospace type with a command-line prompt, like entering a line in a terminal; the caret blinks on hover.'
  },
  minimal: {
    name: '极 简',
    en: 'Minimal',
    desc: '几乎什么都没有：大量留白，悬停时才从字下抽出一根细线；最安静的一套。',
    descEn: 'Almost nothing: generous whitespace, with a hairline drawn under the words only on hover — the quietest set.'
  },
  pill: {
    name: '胶 囊',
    en: 'Pill',
    desc: '半透明磨砂胶囊，序号浮在左侧的柔光里；比灯笼更利落、更现代。',
    descEn: 'A frosted translucent pill with the number floating in a soft glow on the left — sleeker and more modern than Lantern.'
  }
};
var CHOICE_ORDER = ['classic', 'marginalia', 'lantern', 'seal', 'ink', 'glass', 'card', 'num', 'sweep', 'neon', 'terminal', 'minimal', 'pill'];
function choiceStyle() {
  var v = S && S.settings && S.settings.choiceStyle;
  return CHOICE_STYLES[v] ? v : 'classic';
}
function applyChoiceStyle() {
  var id = choiceStyle();
  if (document.documentElement.dataset.choice !== id) {
    document.documentElement.dataset.choice = id;
  }
}
/* 1 → 一，11 → 十一（只到 99，选项不会比这更多） */
function cnNum(n) {
  var d = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  if (n <= 10) return n === 10 ? '十' : d[n];
  if (n < 20) return '十' + d[n - 10];
  var t = Math.floor(n / 10),
    r = n % 10;
  return d[t] + '十' + (r ? d[r] : '');
}
function applyReadingPrefs() {
  var screen = app.querySelector('.game-screen');
  if (!screen) return;
  screen.style.setProperty('--read-scale', readScale());
  screen.style.setProperty('--read-line', readLine());
  screen.dataset.cursor = cursorStyle();
  screen.dataset.tw = twEffect();
  /* v6.3 · 碎字消散：只在设置里开，读开关写到 data 属性供脚本/CSS 取用 */
  screen.dataset.shatter = shatterOn() ? 'on' : '';
  var box = screen.querySelector('.text-box');
  if (box) box.classList.add('viewport');
  var choices = screen.querySelector('.choices');
  if (choices) {
    var dock = choicesDock();
    choices.classList.toggle('dock', dock);
    if (dock) {
      /* 已经输出完（选项已生成）→ 直接把底栏摆到位；
         还在打字 → 保持藏起来，等 onDone 再滑上来 */
      var done = !typer.active && choices.children.length > 0;
      choices.classList.toggle('show', done);
    } else {
      choices.classList.remove('show');
    }
  }
  layoutTextBox();
}

/* 阅读类设置的实时预览：80ms 节流（拖滑杆时不要每个事件都量一次布局） */
var readPreviewAt = 0,
  readPreviewTimer = 0;
function previewReading() {
  var run = function run() {
    readPreviewAt = Date.now();
    applyReadingPrefs();
  };
  clearTimeout(readPreviewTimer);
  var wait = Math.max(0, 80 - (Date.now() - readPreviewAt));
  if (wait === 0) run();else readPreviewTimer = setTimeout(run, wait);
}

/* 转屏 / 改窗口大小：重新量视窗（并让正在写的行回到跟随位置） */
var relayoutTimer = 0;
function relayoutSoon() {
  clearTimeout(relayoutTimer);
  relayoutTimer = setTimeout(function () {
    if (!layoutTextBox()) return;
    if (typer.active) followTick(null);else scrollToEnd();
  }, 140);
}
window.addEventListener('resize', relayoutSoon);
window.addEventListener('orientationchange', relayoutSoon);
if (window.visualViewport && window.visualViewport.addEventListener) {
  window.visualViewport.addEventListener('resize', relayoutSoon);
}

/* =========================================================
   v4.9.2 · 逐字动画的图层回收（应用内不规则闪烁的根因）
   ---------------------------------------------------------
   每个字都是一个 <span class="tw on">，挂着 animation:twIn .3s both。
   Chromium 会把「有 animation 的字」各自提升为一个合成层，而
   fill-mode:both 让动画结束后这条动画仍然 applied —— 层永远不回收。

   实测（390×844 / DPR 3.31，CDP LayerTree）：
     标题页 30 层
     正文一段 58 字 → 102 层（58 个字正好 = 58 层）
     把 .tw 的 animation 清掉 → 44 层
   读完三段就是 150+ 层，总纹理面积 9.0M px ≈ 27 个视口。
   Android WebView（Mali / Adreno 中低端）显存与合成预算都吃不下，
   会随机丢弃部分层 —— 表现就是「这个字刚才还在，下一眼没了，
   再下一眼又回来」，以及屏幕上此起彼伏的局部闪。

   修法：动画跑完立刻摘掉 animation，元素退回普通文本层。
   一个委托监听器处理全部字符，每个字 O(1)。
   ========================================================= */
(function () {
  if (typeof document === 'undefined' || !document.addEventListener) return;
  function release(e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains('tw')) return;
    /* 只回收「已经落定」的字：动画结束事件来自 twIn 系列 */
    t.style.animation = 'none';
    t.style.opacity = '1';
  }
  document.addEventListener('animationend', release, true);
  document.addEventListener('webkitAnimationEnd', release, true);
})();
