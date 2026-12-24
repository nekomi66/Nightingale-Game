/* ng-es5 5043eeee2bd25970 */
function _regeneratorValues(e) { if (null != e) { var t = e["function" == typeof Symbol && Symbol.iterator || "@@iterator"], r = 0; if (t) return t.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) return { next: function next() { return e && r >= e.length && (e = void 0), { value: e && e[r++], done: !e }; } }; } throw new TypeError(typeof e + " is not iterable"); }
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 06-typeit.js
   TypeIt 后端 · 震动反馈 · 朗读
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 3611–4175 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   TypeIt 后端（js/vendor/typeit.umd.js）
   ---------------------------------------------------------
   它替我们干的活：把片段 HTML 解析成节点、文本展开成单字、
   按队列逐字写进 DOM；元素先空着插入、再把字填进去，
   所以 <span class="hl"> 这类标签的嵌套天然被保住，高亮不会被打散。
   我们挂在 afterStep 上补齐自己的东西：逐字震动 + 跟随滚动。
   （afterStep 在每个「带停顿的队列项」后回调一次，与字序一一对应）
   库缺失 / 抛错 / 超时 → 立刻退回原生实现补齐文字，剧情永不卡死。
   ========================================================= */
function escHTMLText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* 把段落切成「逐字片段」。
   v2.0 · BUG-TI-01：同一层开标签下的连续文字合成一个 run —— 开标签只挂在
   run 第一个字的 HTML 上，闭合标签只补在最后一个字后面。这样 plan 拼接出来
   的树与原生后端（makeTyper 直接建树）逐节点同形：.hl 全程只有一个容器，
   而不是每字重开一个（每字重开在加边框 / 背景 / 下划线这类结构性样式时，
   两个后端会画出不一样的东西）。
   代价：run 中段 / 末字的片段不再是自平衡 HTML，TypeIt 逐片段独立解析会把
   它们的 .tw 落在 live 根部 —— 由 repairRunWraps 在每字写完后（尚未绘制）
   收进容器，见 runTyperTypeIt 的 afterStep。 */
function planTypeIt(html) {
  var tokens = tokenize(html);
  var stack = [];
  var plan = [];
  var nameOf = function nameOf(tk) {
    var m = /^<\s*([a-zA-Z][a-zA-Z0-9-]*)/.exec(tk);
    return m ? m[1] : '';
  };
  var closeTags = function closeTags(stk) {
    return stk.slice().reverse().map(function (t) {
      var nm = nameOf(t);
      return nm ? '</' + nm + '>' : '';
    }).join('');
  };

  /* run：开标签栈不变的一段连续文字。
     runStack = 这段文字的栈快照；runLast = 这段最后一个字的 plan item
     （闭合标签补在它后面）；item.nest = 这个字在某个开标签里面。 */
  var runStack = null,
    runLast = null;
  var closeRun = function closeRun() {
    if (runLast) runLast.html += closeTags(runStack);
    runStack = null;
    runLast = null;
  };
  for (var i = 0; i < tokens.length; i++) {
    var tk = tokens[i];
    if (isTagToken(tk)) {
      if (tk.charCodeAt(1) === 47) {
        // 闭合标签：先收 run 再出栈
        if (stack.length) {
          closeRun();
          stack.pop();
        }
        continue;
      }
      if (tk.charCodeAt(1) === 33) continue; // 注释 / 声明：不动栈，不断 run
      var nm = nameOf(tk);
      if (nm && !VOID_TAGS[nm.toLowerCase()]) {
        closeRun();
        stack.push(tk);
      }
      continue;
    }
    var first = runLast === null; // 新 run 的第一字：带上整段开标签
    if (first) runStack = stack.slice();
    var open = first ? runStack.join('') : '';

    /* 关键：这里必须带上 on —— .tw 的初始态是 opacity:0，
       而 TypeIt 会把「这一片」里的元素与文字放在同一帧插入，
       所以带上 on 就等于"落字的那一帧开始淡入"，逐字动效不会丢。
       （只写 class="tw" 的话字会被写进 DOM 却一直透明 —— 那就是"文字不见了"）
       v1.9 · ②：中文标点加 punct，与原生后端（makeTyper）保持一致 ——
       两个后端的 DOM 结构必须同形，否则「记忆褪色」只在一边生效。 */
    var item = {
      ch: tk,
      html: open + '<span class="tw on' + (isCnPunct(tk) ? ' punct' : '') + '">' + escHTMLText(tk) + '</span>',
      nest: runStack.length > 0
    };
    plan.push(item);
    runLast = item;
  }
  closeRun();
  return plan;
}

/* v2.0 · BUG-TI-01：把落在 live 根部的 .tw 收进它前面的开标签容器。
   TypeIt 把每个片段独立解析（临时文档 → originalParent），顶层节点一律落在
   live 根部；run 中段 / 末字的片段不再自带闭合标签，.tw 就成了容器的兄弟
   节点。这里在 afterStep 里（该字已写入 DOM、尚未绘制）把它挪回容器，
   live 的树与原生后端逐节点同形，且没有任何可见的中间态。
   定位「刚写进来的那个 .tw」：库即使 cursor:false 也会在容器里挂一个隐藏
   光标，片段一律插在它前面 —— 所以先看末位，末位不是 .tw 就看它前一个。
   只动这一个节点，每字 O(1)，不读布局（不触发同步重排）。
   no-op 情形：root 为空 / 末位与其前位都不是 .tw（run 第一字：容器自己在
   末位，它的 .tw 已经嵌套在容器里）/ 前面没有容器（裸文字，本就该在根部）。 */
function repairRunWraps(root) {
  if (!root) return false;
  var tw = root.lastElementChild;
  if (tw && !tw.classList.contains('tw')) tw = tw.previousElementSibling;
  if (!tw || !tw.classList.contains('tw')) return false;
  var wrap = tw.previousElementSibling;
  while (wrap && wrap.classList.contains('tw')) wrap = wrap.previousElementSibling;
  if (!wrap) return false;
  wrap.appendChild(tw);
  return true;
}

/* 立刻铺满一段（跳过 / 兜底 / 即显都用它）—— 与原生实现共用同一套标签处理 */
function fillInstantly(el, html) {
  try {
    el.textContent = '';
    el.classList.remove('typing');
    var next = makeTyper(el, html);
    var c;
    while (c = next()) c.classList.add('on');
    var cur = el.querySelector('.ti-cursor');
    if (cur) cur.remove();
  } catch (e) {}
}

/* v2.0 · BUG-TI-03：量一次本机帧间隔（rAF 采样 4 帧取中位数）
   hardCap 要用它算「每个字至少一帧」的开销 —— 低帧率设备（QA 软件渲染 ≈6fps）
   上 100 字段落光停顿就要 7.6s，再加 100 帧 ≈17s，旧公式 max(15000, total*2+12000)
   在 ≈6fps 下算出来比实际耗时还短，于是把正常打字误杀成「字突然全跳出来」。
   量不到 / 量出离谱值 → 退回 32ms（60fps 假设，公式另有 4 帧余量）。 */
var FRAME_MS = 0;
function frameMs() {
  if (FRAME_MS > 0) return Promise.resolve(FRAME_MS);
  return new Promise(function (resolve) {
    if (typeof requestAnimationFrame !== 'function') {
      FRAME_MS = 32;
      return resolve(32);
    }
    var t = [];
    var n = 0;
    var _step = function step(now) {
      t.push(now);
      if (++n >= 4) {
        var d = [];
        for (var i = 1; i < t.length; i++) d.push(t[i] - t[i - 1]);
        d.sort(function (a, b) {
          return a - b;
        });
        var med = d[d.length >> 1];
        FRAME_MS = Number.isFinite(med) && med >= 4 && med <= 1000 ? med : 32;
        return resolve(FRAME_MS);
      }
      requestAnimationFrame(_step);
    };
    requestAnimationFrame(_step);
  });
}
/* 模块加载时就开测（不等打字）：标题屏那几秒足够量完 4 帧，
   真到了打字时刻还没量到，就走上面那段「保守值 + 只放大」的路径。 */
frameMs();
function runTyperTypeIt(_x, _x2, _x3, _x4) {
  return _runTyperTypeIt.apply(this, arguments);
}
/* 后端分发：TypeIt 缺席 / 即显 / 库没加载好 → 原生（观感一致） */
function _runTyperTypeIt() {
  _runTyperTypeIt = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(els, htmls, myId, opts) {
    var resolve, base, punctDelay, commaDelay, paraDelay, jitter, instant, startDelay, paceOf, _loop2, _ret, pi, _t;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          opts = opts || {};
          resolve = typeof opts.resolve === 'function' ? opts.resolve : null;
          base = num(opts.baseDelay, 42);
          punctDelay = num(opts.punctDelay, 340);
          commaDelay = num(opts.commaDelay, 180);
          paraDelay = num(opts.paraDelay, 240);
          jitter = Math.max(0, num(opts.jitter, 0));
          instant = !!opts.instant;
          startDelay = num(opts.startDelay, 0);
          /* 一个字的停顿：与原生实现同一套规则，两个后端的节奏完全一致 */
          paceOf = function paceOf(ch) {
            var d = base;
            if (ch.length === 1 && ch.charCodeAt(0) > 127) {
              if ('。！？'.includes(ch)) d = punctDelay;else if ('，、；：'.includes(ch)) d = commaDelay;else if ('「」『』'.includes(ch)) d = 110;else if ('—…'.includes(ch)) d = 200;
            }
            if (jitter > 0 && d > 0) d = Math.round(d * (1 - jitter / 2 + Math.random() * jitter));
            return d;
          };
          if (!startDelay) {
            _context2.n = 1;
            break;
          }
          _context2.n = 1;
          return sleep(startDelay);
        case 1:
          if (!(typer.runId !== myId)) {
            _context2.n = 2;
            break;
          }
          return _context2.a(2);
        case 2:
          _context2.p = 2;
          _loop2 = /*#__PURE__*/_regenerator().m(function _loop2() {
            var o, el, html, plan, inst, killed, idx, ticks, done, release, live, finished, finish, killNow, flushLive, total, i, idleTimer, armIdle, paraStart, _i, capKill, capMs, hardCap, stretchCap;
            return _regenerator().w(function (_context) {
              while (1) switch (_context.n) {
                case 0:
                  stretchCap = function _stretchCap() {
                    if (done || killed) return;
                    var share = idx / plan.length;
                    if (!(share > 0)) return;
                    var elapsed = performance.now() - paraStart;
                    if (elapsed <= capMs * share * 0.7) return; // 进度健康，不动
                    var want = elapsed / share + 15000; // 按当前节奏推到收尾 + 15s 余量
                    if (want > capMs) {
                      // 只放大：宁松勿误杀
                      clearTimeout(hardCap);
                      capMs = want;
                      hardCap = setTimeout(capKill, capMs);
                    }
                  };
                  armIdle = function _armIdle() {
                    if (idleTimer) clearTimeout(idleTimer);
                    idleTimer = setTimeout(function () {
                      if (done) return;
                      console.warn('[夜莺] TypeIt 停顿超过 3.2s，已直接补齐该段文字');
                      killNow();
                    }, 3200);
                  };
                  flushLive = function _flushLive() {
                    if (!live) return;
                    if (live.parentNode === el) {
                      while (live.firstChild) el.appendChild(live.firstChild);
                      live.remove();
                    }
                    live = null;
                  };
                  killNow = function _killNow() {
                    if (killed) return;
                    killed = true;
                    try {
                      if (inst) inst.freeze();
                    } catch (e) {}
                    /* v2.0 · BUG-TI-02：只 freeze() 拦不住在途字符。
                       TypeIt 的批量路径（连续零延迟项）绕过了 frozen 检查，已经排进
                       rAF 的那一步仍会把字写进 DOM —— 于是段尾多出一个「在途字符」。
                       这里补一发 destroy() 清掉未决定时器，再靠 fillInstantly 把整个
                       段落连 live 容器一起替换掉：在途字符落进已摘除的节点，不可见。 */
                    try {
                      if (inst && typeof inst.destroy === 'function') inst.destroy();
                    } catch (e) {}
                    fillInstantly(el, html); // el.textContent='' 会把 live 一并摘掉
                    finish();
                  };
                  if (!(typer.runId !== myId)) {
                    _context.n = 1;
                    break;
                  }
                  return _context.a(2, {
                    v: void 0
                  });
                case 1:
                  if (resolve) {
                    o = resolve() || {};
                    if (o.baseDelay !== undefined) base = num(o.baseDelay, base);
                    if (o.punctDelay !== undefined) punctDelay = num(o.punctDelay, punctDelay);
                    if (o.commaDelay !== undefined) commaDelay = num(o.commaDelay, commaDelay);
                    if (o.paraDelay !== undefined) paraDelay = num(o.paraDelay, paraDelay);
                    if (o.jitter !== undefined) jitter = Math.max(0, num(o.jitter, jitter));
                    if (o.instant !== undefined) instant = !!o.instant;
                  }
                  el = els[pi];
                  html = htmls[pi] || '';
                  /* 即显 / 玩家已经跳过（点屏、空格）：后面的段落直接铺满，不再走 TypeIt ——
                     跳过时一个段落只多花一帧，不会"打到一半卡住" */
                  if (!(instant || typer.skip)) {
                    _context.n = 4;
                    break;
                  }
                  fillInstantly(el, html);
                  sfx('para');
                  if (opts.onParaDone) opts.onParaDone(el, pi);
                  if (!(!typer.skip && opts.onPara)) {
                    _context.n = 2;
                    break;
                  }
                  _context.n = 2;
                  return opts.onPara(el.textContent, pi);
                case 2:
                  if (!(!typer.skip && pi < els.length - 1 && paraDelay > 0)) {
                    _context.n = 3;
                    break;
                  }
                  _context.n = 3;
                  return sleep(paraDelay);
                case 3:
                  return _context.a(2, 0);
                case 4:
                  plan = planTypeIt(html);
                  inst = null, killed = false, idx = 0, ticks = 0, done = false, release = null;
                  live = null; // TypeIt 的专用写入容器（见下）
                  finished = new Promise(function (r) {
                    release = r;
                  });
                  finish = function finish() {
                    if (done) return;
                    done = true;
                    if (release) release();
                  };
                  /* 跳过 / 超时 / 抛错：冻结队列（TypeIt 会在下一步前停住，不再写 DOM），
                     我们自己把整段补齐 —— 只多一帧，正文不留半截 */
                  /* 正常打完：把 live 里的字搬回正文节点，容器本身不留痕
                     （killNow 路径下 live 已被 fillInstantly 摘除，这里是 no-op） */
                  total = 0;
                  for (i = 0; i < plan.length; i++) total += paceOf(plan[i].ch);
                  el.textContent = '';
                  el.classList.add('typing');

                  /* TypeIt 不直接写 el，而是写这个专用子容器：段落级标签（<span class="hl">）
                     由 el → live 两层承载，观感与结构都与原生后端同形（display:contents
                     让容器本身不生成盒子，文字排布跟直接写在 el 里一模一样）。 */
                  live = document.createElement('span');
                  live.className = 'ti-live';
                  el.appendChild(live);

                  /* v2.0 · 看门狗改成「空闲超时」
                     ---------------------------------------------------------
                     旧写法是 setTimeout(total + 4000)，total 只算了「每字停顿」，
                     没算 TypeIt 每步至少一帧的开销（一个字两步 ≈ +32ms）。
                     60 字以上的段落，实际耗时就超过 total+4s —— 于是被误判为卡死，
                     killNow() 把整段直接铺出来。玩家看到的就是「读到一半，字突然全跳出来」。
                     现在：每吐一个字就重置一次 3.2s 的空闲计时器；
                     只要还在出字，就永远不会误杀；真的卡住也照样能兜底。 */
                  idleTimer = 0;
                  paraStart = performance.now();
                  try {
                    inst = new window.TypeIt(live, {
                      html: true,
                      cursor: false,
                      speed: 0,
                      lifeLike: false,
                      startDelay: 0,
                      strings: [],
                      afterStep: function afterStep() {
                        if (killed || typer.runId !== myId || typer.skip) return killNow();
                        armIdle();
                        var item = plan[idx++];
                        if (!item) return;
                        /* BUG-TI-01：这个字在开标签里、却又落在了 live 根部（run 中段 / 末字
                           的片段不带闭合标签，TypeIt 逐片段独立解析只能落在根部）
                           → 趁还没绘制收进容器，两个后端的 DOM 结构保持同形。
                           run 第一字是 no-op：那时末位是容器自己，它的 .tw 已经嵌套好了。 */
                        if (item.nest) repairRunWraps(live);
                        if (idx % 10 === 0) stretchCap(); // BUG-TI-03：每 10 字对一次表
                        tickVibrate(item.ch);
                        tickSfx(item.ch);
                        if ((++ticks & 1) === 0 && opts.onChar) opts.onChar(el); // 每两个字量一次几何
                      }
                    });
                    for (_i = 0; _i < plan.length; _i++) {
                      inst.type(plan[_i].html); // 这个字（含它的 .tw）
                      inst.pause(Math.max(1, Math.round(paceOf(plan[_i].ch)))); // 这个字的停顿
                    }
                    inst.exec(finish);
                    inst.go();
                  } catch (err) {
                    console.warn('[夜莺] TypeIt 段落失败，改用原生实现补齐：', err);
                    try {
                      if (inst) inst.freeze();
                    } catch (e) {}
                    fillInstantly(el, html);
                    finish();
                  }

                  /* 双保险：
                     ① idleTimer —— 3.2s 没有任何一步输出才判死（armIdle 每步重置）
                     ② hardCap   —— 绝对上限，防止 TypeIt 用极慢速度「假活」把剧情吊住
                      v2.0 · BUG-TI-03：上限公式改成「停顿总和 + 每字 4 帧开销 + 12s 余量」。
                     旧公式 Math.max(15000, total*2+12000) 完全没算帧开销：TypeIt 每步至少
                     一个 rAF，低帧率机器上 100 字段落光停顿就 7.6s，再加 100 帧 ≈17s，而旧上限
                     只有 27.2s —— 正常打字被误杀，玩家看到的就是「读到一半，字突然全跳出来」。
                      实测本机（≈4.6fps）：帧间隔 217ms、100 字段落实际 45.5s、旧上限 27.2s
                     → 正是 QA 抓到的误杀点；新上限 106.4s，余量 2.3 倍。
                      注意「不阻塞」：帧间隔没量到就先按 200ms/帧 的保守值把兜底挂上，
                     量到真实值后再按需放大（只放大、不缩小 —— 缩小就会误杀正常打字）。 */
                  capKill = function capKill() {
                    if (done) return;
                    console.warn('[夜莺] TypeIt 超过硬上限，已直接补齐该段文字');
                    killNow();
                  };
                  capMs = Math.max(15000, total + plan.length * (FRAME_MS || 200) * 4 + 12000);
                  hardCap = setTimeout(capKill, capMs);
                  if (!FRAME_MS) {
                    frameMs().then(function (fm) {
                      if (done || killed) return;
                      var want = Math.max(15000, total + plan.length * fm * 4 + 12000);
                      if (want > capMs) {
                        // 只放大：宁松勿误杀
                        clearTimeout(hardCap);
                        capMs = want;
                        hardCap = setTimeout(capKill, capMs);
                      }
                    });
                  }

                  /* v2.0 · BUG-TI-03 补强：上限跟着实际进度走。
                     ---------------------------------------------------------
                     帧间隔是在「模块加载时」量的 —— 那个采样点落在重动画开始之前，
                     实测只有打字时的 1/7 ~ 1/14（QA 软件渲染：加载时 17ms、打字时
                     220ms）。按它算出来的上限比实际耗时还短，正常打字照样被误杀
                     （S5-30：上限 26.3s vs 实际 40s，纯文本对照同样踩中，与 .hl 无关）。
                     现在每 10 个字对一次表：进度落后于「上限的等比份额」就按当前
                     节奏重算上限（只放大、不缩小）。健康设备上永远不会触发，
                     低帧率机器上上限自动让位；真正卡死仍由 3.2s 空闲看门狗兜底。 */

                  armIdle();
                  _context.n = 5;
                  return finished;
                case 5:
                  clearTimeout(idleTimer);
                  clearTimeout(hardCap);
                  flushLive(); // 打完收尸：字搬回 el，容器不留痕
                  if (!(typer.runId !== myId)) {
                    _context.n = 6;
                    break;
                  }
                  return _context.a(2, {
                    v: void 0
                  });
                case 6:
                  el.classList.remove('typing');
                  sfx('para');
                  if (opts.onParaDone) opts.onParaDone(el, pi);
                  if (!(!typer.skip && opts.onPara)) {
                    _context.n = 7;
                    break;
                  }
                  _context.n = 7;
                  return opts.onPara(el.textContent, pi);
                case 7:
                  if (!(typer.runId !== myId)) {
                    _context.n = 8;
                    break;
                  }
                  return _context.a(2, {
                    v: void 0
                  });
                case 8:
                  if (!(!typer.skip && pi < els.length - 1 && paraDelay > 0)) {
                    _context.n = 9;
                    break;
                  }
                  _context.n = 9;
                  return sleep(paraDelay);
                case 9:
                  return _context.a(2);
              }
            }, _loop2);
          });
          pi = 0;
        case 3:
          if (!(pi < els.length)) {
            _context2.n = 7;
            break;
          }
          return _context2.d(_regeneratorValues(_loop2()), 4);
        case 4:
          _ret = _context2.v;
          if (!(_ret === 0)) {
            _context2.n = 5;
            break;
          }
          return _context2.a(3, 6);
        case 5:
          if (!_ret) {
            _context2.n = 6;
            break;
          }
          return _context2.a(2, _ret.v);
        case 6:
          pi++;
          _context2.n = 3;
          break;
        case 7:
          _context2.n = 9;
          break;
        case 8:
          _context2.p = 8;
          _t = _context2.v;
          console.warn('[夜莺] TypeIt 打字异常，已直接显示文本：', _t);
          els.forEach(function (el) {
            el.querySelectorAll('.tw').forEach(function (c) {
              return c.classList.add('on');
            });
          });
        case 9:
          if (!(typer.runId !== myId)) {
            _context2.n = 10;
            break;
          }
          return _context2.a(2);
        case 10:
          typer.active = false;
          if (opts.onDone) opts.onDone();
        case 11:
          return _context2.a(2);
      }
    }, _callee, null, [[2, 8]]);
  }));
  return _runTyperTypeIt.apply(this, arguments);
}
function runTypingBackend(els, htmls, myId, opts) {
  if (!els.length) return;
  var useTypeIt = typingEngine() === 'typeit' && typeitReady() && !(opts && opts.instant);
  if (useTypeIt) runTyperTypeIt(els, htmls, myId, opts);else runTyper(els, htmls, myId, opts);
}

/* =========================================================
   打字震动（触感反馈）
   —— 桥接口只收时长，所以"强度"= 脉冲毫秒
   —— 提供几种长短不同的方案，可在「设置」里切换
   ========================================================= */
var VIB_PRESETS = {
  light: {
    name: '极 轻',
    desc: '一记极短的轻触，几乎听不见，最省电。',
    tick: 6,
    strong: 20
  },
  tap: {
    name: '轻 触',
    desc: '短促的一记，像指尖敲在桌面上。',
    tick: 12,
    strong: 34
  },
  steady: {
    name: '标 准',
    desc: '不快不重的默认手感。',
    tick: 22,
    strong: 52
  },
  heavy: {
    name: '低 沉',
    desc: '更长的一记闷响，存在感很强。',
    tick: 40,
    strong: 84
  },
  double: {
    name: '双 响',
    desc: '两记相连；标点处会补上一记尾音。',
    tick: 14,
    strong: [16, 64, 16]
  }
};
var VIB_ORDER = ['light', 'tap', 'steady', 'heavy', 'double'];
var VIB_MIN_MS = 4,
  VIB_MAX_MS = 240;
var lastVibAt = 0;
var vibBusyUntil = 0;
function vibrateOn() {
  return !(S && S.settings && S.settings.vibrate === false);
}
function vibratePreset() {
  var id = S && S.settings && S.settings.vibrateStyle || 'tap';
  return VIB_PRESETS[id] ? id : 'tap';
}
function vibrate(ms) {
  /* v4.3.1 · 这里不再判 PANEL_HOLD。
     底层只管「发」；「该不该发」是策略层的事：
       · 打字链路 → tickVibrate() 拦
       · 面板 UI（强度试听 / 存档轮盘）→ playPulse(..., true) 放行
     上一版把判断压到这里，结果设置里点五个强度方案一个都不震。 */
  ms = Math.max(1, Math.round(ms));
  try {
    var wc = window.webcat;
    if (wc && wc.ui && typeof wc.ui.vibrate === 'function') {
      var r = wc.ui.vibrate(ms);
      // 桥明确拒绝（如打包未勾选「震动」）时不吞掉，继续走网页振动兜底
      if (r === undefined || r.ok !== false) return;
    }
  } catch (e) {}
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}

/* 立刻掐掉正在震的那一记（面板盖上来时用）。
   只在「确实还有震动没走完」时才发取消信号 —— 空发 vibrate(0) 在
   部分 WebView / 桥实现上会留下一次挂起的取消，把下一记也吃掉。 */
function stopVibrate() {
  if (Date.now() >= vibBusyUntil) return; // 没有在震，不必取消
  vibBusyUntil = 0;
  try {
    var wc = window.webcat;
    if (wc && wc.ui && typeof wc.ui.vibrate === 'function') wc.ui.vibrate(0);
  } catch (e) {}
  try {
    if (navigator.vibrate) navigator.vibrate(0);
  } catch (e) {}
}

/* 播一串脉冲：偶数位是震动毫秒，奇数位是间隔毫秒
   force=true 时无视面板暂停 —— 给「面板自己发起的反馈」用
   （震动强度试听、存档轮盘划过）。打字链路不传，照旧被拦。 */
function playPulse(pattern, force) {
  if (!force && PANEL_HOLD) return;
  var seq = Array.isArray(pattern) ? pattern : [pattern];
  if (!seq.length) return;
  var total = 0;
  var _iterator = _createForOfIteratorHelper(seq),
    _step2;
  try {
    for (_iterator.s(); !(_step2 = _iterator.n()).done;) {
      var v = _step2.value;
      total += Math.max(0, num(v, 0));
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  var now = Date.now();
  if (now < vibBusyUntil) return; // 上一记还没走完，别叠上来
  vibBusyUntil = now + total + 16;
  var delay = 0;
  var _loop = function _loop() {
    var ms = Math.min(VIB_MAX_MS, Math.max(VIB_MIN_MS, Math.round(num(seq[i], 0))));
    if (i % 2 === 0) {
      var at = delay;
      /* 排程后、真正发声前再判一次：多脉冲（双响）排好队之后面板才盖上，
         这些 setTimeout 不该继续敲。 */
      setTimeout(function () {
        if (!force && PANEL_HOLD) return;
        vibrate(ms);
      }, at);
    } else delay += ms;
  };
  for (var i = 0; i < seq.length; i++) {
    _loop();
  }
}

/* 每字一记轻触；同一时刻过密就丢掉，别把打字节奏拖住 */
function tickVibrate(ch) {
  if (PANEL_HOLD) return; // 面板盖着：这一记不出手
  if (!vibrateOn()) return;
  var now = Date.now();
  if (now - lastVibAt < 38) return;
  lastVibAt = now;
  var p = VIB_PRESETS[vibratePreset()];
  var c = ch || '';
  var pattern = p.tick;
  if (c && '。！？'.includes(c)) pattern = p.strong;else if (c && '—…'.includes(c)) pattern = Math.round(p.tick * 1.6);else if (c && '，、；：'.includes(c)) pattern = Math.round(p.tick * 1.3);else if (c && '「」『』'.includes(c)) pattern = Math.max(VIB_MIN_MS, Math.round(p.tick * 0.6));
  playPulse(pattern);
}

/* =========================================================
   朗读（TTS）—— 夜里的低语
   故事可在 settings.ttsVoice 里覆盖（rate / pitch / volume / lang）。
   ========================================================= */
var TTS_VOICE = {
  lang: 'zh-CN',
  rate: 0.78,
  pitch: 0.86,
  volume: 0.95
};
var TTS_VOICE_END = {
  rate: 0.70,
  pitch: 0.82
}; // 结局：再慢一档、再低一档

function ttsOn() {
  return !!(S && S.settings && S.settings.tts === true);
}
function ttsSupported() {
  try {
    var t = window.webcat && window.webcat.tts;
    if (!t || typeof t.speak !== 'function') return false;
    if (typeof t.isSupported === 'function') return t.isSupported().supported !== false;
    return true;
  } catch (e) {
    return false;
  }
}

/* 去标签，留纯文本 */
function plainText(html) {
  return String(html == null ? '' : html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

/* v1.8 · N4：朗读语速 3 档（存 settings.ttsRate） */
var TTS_RATES = [0.8, 1.0, 1.2];

/* v1.8 · N4：朗读期间静音打字音（settings.ttsMuteType，默认开） */
var ttsSpeaking = false;
function ttsMuteType() {
  var v = S && S.settings ? S.settings.ttsMuteType : undefined;
  return v !== false;
}
function ttsRate() {
  var v = Number(S && S.settings ? S.settings.ttsRate : 1);
  return Number.isFinite(v) && v > 0 ? Math.min(2, Math.max(0.5, v)) : 1;
}

/* 只有标点/符号的行（「——」「E N D」「☾」之类）不念 */
function speakable(text) {
  return /[\u4e00-\u9fa5A-Za-z0-9]/.test(text);
}

/* 念一段。未开启 / 无引擎 / 没有可念的字，都安静跳过 */
function speak(text, extra) {
  if (!ttsOn()) return null;
  var t = (window.webcat || {}).tts;
  if (!t || typeof t.speak !== 'function') return null;
  var body = plainText(text);
  if (!body || !speakable(body)) return Promise.resolve();
  var base = Object.assign({}, TTS_VOICE, CFG.settings && CFG.settings.ttsVoice || {});
  var opts = Object.assign(base, extra || {}, {
    rate: ttsRate()
  }); // v1.8：语速 3 档
  try {
    var p = t.speak(body, opts);
    if (p && typeof p.then === 'function') {
      ttsSpeaking = true; // v1.8：打字音静音判据
      return p.then(function (v) {
        ttsSpeaking = false;
        return v;
      }, function () {
        ttsSpeaking = false;
      });
    }
    ttsSpeaking = false;
    return Promise.resolve();
  } catch (e) {
    ttsSpeaking = false;
    return Promise.resolve();
  }
}
function stopSpeak() {
  ttsSpeaking = false;
  try {
    var t = (window.webcat || {}).tts;
    if (t && typeof t.stop === 'function') t.stop();
  } catch (e) {}
}

/* 念完这一段，打字机才继续下一段 —— 声音与文字同步；
   中途被打断（换节点 / 点屏幕跳过）就立刻收声 */
function speakAndWait(_x5, _x6, _x7) {
  return _speakAndWait.apply(this, arguments);
}
function _speakAndWait() {
  _speakAndWait = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2(text, myId, extra) {
    var p, done, capMs, until;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          p = speak(text, extra);
          if (p) {
            _context3.n = 1;
            break;
          }
          return _context3.a(2);
        case 1:
          done = false;
          p.then(function () {
            done = true;
          }, function () {
            done = true;
          });
          // 兜底：万一引擎不回调，等够"大约念完"的时间就放行，别把剧情卡死
          capMs = Math.max(6000, plainText(text).length / 3 * 2000 + 6000);
          until = Date.now() + capMs;
        case 2:
          if (!(!done && typer.runId === myId && !typer.skip && ttsOn() && Date.now() < until)) {
            _context3.n = 4;
            break;
          }
          _context3.n = 3;
          return sleep(120);
        case 3:
          _context3.n = 2;
          break;
        case 4:
          if (!done) stopSpeak();
        case 5:
          return _context3.a(2);
      }
    }, _callee2);
  }));
  return _speakAndWait.apply(this, arguments);
}
