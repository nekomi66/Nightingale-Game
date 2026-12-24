/* =========================================================
   夜莺 · 模块加载器（loader）
   ---------------------------------------------------------
   职责只有三件：
     1) 按 js/ng.manifest.js 的顺序，把模块一个个塞进 <head>
     2) 把「启动必需」与「可以晚点来」分开：晚点来的那批在 boot 期间
        并行下载/解析，boot 在做完自己的事之前等它们就绪
     3) 老旧内核自动换到 js/legacy/（ES5 构建）+ 补丁包
   ---------------------------------------------------------
   兼容性约定（重要）
     · 本文件必须是 ES5：老 WebView 在加载任何业务代码之前先跑它，
       它若挂掉，后面全是白屏
     · 只用 <script> 标签注入，不用 fetch / XHR / import()
       —— file:// 双击直开、APK assets、静态服务器三条路都通
     · 不依赖 Promise：老内核没有 Promise 也能完成加载
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var head = doc.head || doc.getElementsByTagName('head')[0];

  /* ---------------- 能力探测 ---------------- */
  /* new Function 的语法错误可以被 try/catch 捕获（脚本文件里的不行：
     老浏览器遇到不认识的语法会整份文件不执行），所以用它来判断 */
  function canParse(src) {
    try { new Function(src); return true; }
    catch (e) {
      /* CSP 禁了 eval 的站点：new Function 会抛 EvalError，
         这不是「语法不支持」，不能因此误判成老内核 */
      if (e && (e.name === 'EvalError' || /unsafe-eval|Content Security Policy/i.test(e.message || ''))) {
        return !!doc.querySelector && typeof global.Promise === 'function';
      }
      return false;
    }
  }

  var LEGACY = !(
    canParse('var a={b:1};return a?.b ?? 2;') &&          /* 可选链 / 空值合并 */
    canParse('return (async function(){await 0})();') &&  /* async / await */
    canParse('var o={...{a:1}};return o;')                /* 对象展开 */
  );

  /* 手动切档：index.html?legacy=1 强制走旧内核构建（测试用） */
  try {
    if (/[?&]legacy=1/.test(global.location.search)) LEGACY = true;
    if (/[?&]modern=1/.test(global.location.search)) LEGACY = false;
  } catch (e) {}

  var BASE = './';
  var ROOT = LEGACY ? BASE + 'js/legacy/' : BASE + 'js/';
  var M = global.NG_MANIFEST || { groups: {}, lazy: {} };

  /* ---------------- 状态 ---------------- */
  var groupState = {};   /* name -> 'idle' | 'loading' | 'done' | 'error' */
  var groupWait = {};    /* name -> [fn, ...] */
  var failed = [];       /* [{ src, reason }] */
  var loadedCount = 0;
  var totalCount = 0;
  var startedAt = Date.now();
  var marks = {};          /* 阶段时间线：诊断中心 / 性能核对用 */

  function now() { return Date.now() - startedAt; }

  function warn(msg) {
    if (global.console && console.warn) console.warn('[夜莺·加载] ' + msg);
  }

  /* ---------------- 进度 ---------------- */
  function paintProgress(label) {
    var el = doc.getElementById('loadingText');
    if (el && label) el.textContent = label;
    var bar = doc.querySelector('.loading-bar i');
    if (bar && totalCount) {
      var pct = Math.max(4, Math.min(100, Math.round(loadedCount / totalCount * 100)));
      bar.style.width = pct + '%';
    }
  }

  /* ---------------- 单个脚本 ---------------- */
  function loadOne(src, timeout, cb) {
    var s = doc.createElement('script');
    var settled = false;
    var timer = null;

    function finish(ok, reason) {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      s.onload = s.onerror = s.onreadystatechange = null;
      cb(ok, reason || '');
    }

    s.async = false;                    /* 保序（现代内核）；老内核本来就串行 */
    s.src = src;
    if (timeout) {
      timer = setTimeout(function () { finish(false, 'timeout'); }, timeout);
    }

    s.onload = function () { finish(true, 'load'); };
    s.onerror = function () { finish(false, 'onerror'); };
    s.onreadystatechange = function () {
      if (s.readyState === 'loaded' || s.readyState === 'complete') finish(true, 'readyState');
    };

    head.appendChild(s);
  }

  /* ---------------- 批量（保序、并行取） ----------------
     动态 <script> 默认是 async；把 async 显式设成 false，浏览器会
     「并行下载、按插入顺序执行」—— 顺序仍然是铁律，但不用来回等
     每一次 onload，40 个模块的总开销从"40 次往返"降到"1 次"。
     老内核（不支持 async=false 的）自然退化成串行执行，语义不变。 */
  function loadBatch(list, opts, done) {
    if (!list.length) { done(true); return; }
    opts = opts || {};
    var remain = list.length;
    var okAll = true;
    var finished = false;

    function settle(ok) {
      if (!ok) okAll = false;
      if (--remain > 0) return;
      if (finished) return;
      finished = true;
      done(okAll);
    }

    for (var i = 0; i < list.length; i++) {
      (function (src) {
        var real = opts.legacyMap ? opts.legacyMap(src) : src;
        var s = doc.createElement('script');
        var settled = false;
        var timer = setTimeout(function () {
          if (settled) return;
          settled = true;
          failed.push({ src: src, reason: 'timeout' });
          warn('加载超时 ' + src);
          settle(false);
        }, opts.timeout || 20000);

        s.async = false;
        s.src = real;
        s.onload = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          loadedCount++;
          paintProgress();
          settle(true);
        };
        s.onerror = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          failed.push({ src: src, reason: 'onerror' });
          warn('加载失败 ' + src);
          settle(false);
        };
        head.appendChild(s);
      })(list[i]);
    }
  }

  /* ---------------- 串行 / 并行 ---------------- */
  function loadSeries(list, opts, done) {
    var i = 0;
    opts = opts || {};
    function next() {
      if (i >= list.length) { done(true); return; }
      var src = list[i++];
      var real = opts.legacyMap ? opts.legacyMap(src) : src;
      loadOne(real, opts.timeout || 20000, function (ok, reason) {
        if (!ok) {
          failed.push({ src: src, reason: reason });
          warn('加载失败 ' + src + '（' + reason + '）');
          if (opts.strict) { done(false); return; }
        } else {
          loadedCount++;
          paintProgress();
        }
        next();
      });
    }
    next();
  }

  function loadParallel(list, opts, done) {
    if (!list.length) { done(true); return; }
    var left = list.length;
    var okAll = true;
    for (var i = 0; i < list.length; i++) {
      (function (src) {
        loadOne(src, (opts && opts.timeout) || 20000, function (ok, reason) {
          if (!ok) { okAll = false; failed.push({ src: src, reason: reason }); warn('加载失败 ' + src + '（' + reason + '）'); }
          else loadedCount++;
          paintProgress();
          if (--left === 0) done(okAll);
        });
      })(list[i]);
    }
  }

  /* ---------------- 分组 ---------------- */
  function startGroup(name, cb) {
    var list = (M.groups && M.groups[name]) || [];
    var st = groupState[name];

    if (st === 'done') { if (cb) cb(true); return; }
    if (st === 'loading') { if (cb) (groupWait[name] = groupWait[name] || []).push(cb); return; }

    groupState[name] = 'loading';
    totalCount += list.length;
    marks[name + '@start'] = now();

    loadBatch(list, { timeout: 20000, legacyMap: legacyMapOf(name) }, function (ok) {
      marks[name + '@end'] = now();
      groupState[name] = ok ? 'done' : 'error';
      var q = groupWait[name] || [];
      for (var i = 0; i < q.length; i++) { try { q[i](ok); } catch (e) {} }
      groupWait[name] = [];
      if (cb) cb(ok);
    });
  }

  /* 旧内核：js/core/xx.js → js/legacy/core/xx.js；vendor 原样（已单独构建） */
  function legacyMapOf(group) {
    if (!LEGACY) return null;
    return function (src) {
      if (src.indexOf('./js/legacy/') === 0) return src;
      if (src.indexOf('./js/') === 0) return './js/legacy/' + src.slice('./js/'.length);
      return src;
    };
  }

  function ready(name, cb) {
    if (groupState[name] === 'done' || groupState[name] === 'error') { cb(groupState[name] === 'done'); return; }
    (groupWait[name] = groupWait[name] || []).push(cb);
    if (groupState[name] !== 'loading') startGroup(name);
  }

  /* 无 Promise 也能 await 的 thenable */
  function readyThenable(name) {
    if (global.Promise) {
      return new global.Promise(function (resolve) { ready(name, function () { resolve(); }); });
    }
    var t = {
      then: function (fn) {
        ready(name, function () { try { fn(); } catch (e) {} });
        return t;
      }
    };
    return t;
  }

  /* ---------------- 懒加载组 ---------------- */
  function ensure(name, cb) {
    var list = (M.lazy && M.lazy[name]) || [];
    var st = groupState[name];
    if (st === 'done') { if (cb) cb(true); return; }
    if (st === 'loading') { if (cb) (groupWait[name] = groupWait[name] || []).push(cb); return; }

    groupState[name] = 'loading';
    totalCount += list.length;

    var cssList = (M.lazyCss && M.lazyCss[name]) || [];
    for (var i = 0; i < cssList.length; i++) injectCss(cssList[i]);

    loadParallel(list, { timeout: 20000 }, function (ok) {
      groupState[name] = ok ? 'done' : 'error';
      var q = groupWait[name] || [];
      for (var j = 0; j < q.length; j++) { try { q[j](ok); } catch (e) {} }
      groupWait[name] = [];
      if (cb) cb(ok);
    });
  }

  function injectCss(href) {
    var links = doc.getElementsByTagName('link');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === href) return;
    }
    var l = doc.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    head.appendChild(l);
  }

  /* ---------------- 空闲预取 ---------------- */
  function idle(fn, timeout) {
    if (global.requestIdleCallback) {
      global.requestIdleCallback(fn, { timeout: timeout || 2500 });
    } else {
      setTimeout(fn, 1200);
    }
  }

  /* ---------------- 失败兜底 ---------------- */
  function showFatal() {
    var el = doc.getElementById('loadingText');
    if (!el) return;
    var names = [];
    for (var i = 0; i < failed.length && i < 6; i++) names.push(failed[i].src);
    el.innerHTML = '<div class="error-box"><h3>模 块 加 载 失 败</h3>'
      + '<p>以下文件没能读出来，游戏无法启动：</p>'
      + '<p style="padding-left:12px">' + names.join('<br>') + '</p>'
      + '<p style="margin-top:16px;color:#6a6678">如果是打包 APK：请确认 js/ 目录一并打进 assets；'
      + '如果是本地打开：请确认文件没有被移动或改名。'
      + (LEGACY ? '<br>当前浏览器用的是旧内核构建（js/legacy/）：如果刚改过源码，请运行一次 <code>node tools/build-legacy.mjs</code>。' : '')
      + '</p></div>';
  }

  /* ---------------- 主流程 ---------------- */
  function boot() {
    if (!M || !M.groups) {
      showFatal();
      return;
    }

    /* 面板层还没到时，先不让 #app 接收点击 —— 视觉不变，只是别让手快点空 */
    markPending(true);
    paintProgress('正 在 准 备');

    /* ⓞ 旧内核：先装样式兜底 + 垫片（regenerator + 缺的 API），再谈别的 */
    if (LEGACY) {
      injectCss(BASE + 'css/legacy-fallback.css');
      loadOne(BASE + 'js/legacy/polyfills.js', 20000, function (ok) {
        if (!ok) { failed.push({ src: BASE + 'js/legacy/polyfills.js', reason: 'onerror' }); }
        startVendor();
      });
      return;
    }
    startVendor();

    function startVendor() {
    /* ① 第三方库（必须串行：GSAP 插件依赖 gsap 本体） */
    startGroup('vendor', function (okVendor) {
      if (!okVendor) { showFatal(); markPending(false); return; }

      /* ② 数据与引擎同时起跑：
            data  （配置 / 清单 / 故事 / 音效配置）—— 并行
            engine（引擎核心）—— 串行
         两者都必须在 entry（boot()）之前就位 */
      var pending = 2;
      var engineOk = true;

      function step() {
        if (--pending > 0) return;
        if (!engineOk) { showFatal(); markPending(false); return; }

        /* ③ 引擎就绪，把控制权交给 40-entry.js（它只做一件事：调 boot()） */
        startGroup('entry', function (okEntry) {
          if (!okEntry) { showFatal(); markPending(false); return; }

          /* ④ 面板层：到这里 boot() 已经在跑了（读清单 / 建槽 / 渲染标题），
             面板和它并行加载，不占启动关键路径。
             加载完之前 #app 不接收点击；加载完（或失败）立刻放开。 */
          startGroup('ui', function () { markPending(false); });

          /* ⑤ 真·懒加载：存档轮盘（Swiper 152KB + saves.js）等空闲时预取；
             用户如果先一步打开存档，mountSaveWheel() 里还有一道 ensure 兜底 */
          idle(function () {
            ensure('saves-wheel');
            try {
              if (/[?&]debug=1/.test(global.location.search) || global.NG_DEBUG) ensure('debug');
            } catch (e) {}
          }, 2000);
        });
      }

      loadParallel((M.groups && M.groups.data) || [], {}, function () { step(); });
      startGroup('engine', function (okEngine) { engineOk = okEngine; step(); });
    });
    }
  }

  function markPending(on) {
    try {
      var el = doc.documentElement;
      if (!el) return;
      if (el.classList) { el.classList[on ? 'add' : 'remove']('ng-ui-pending'); }
    } catch (e) {}
  }

  /* ---------------- 对外 ---------------- */
  global.NGLoader = {
    legacy: LEGACY,
    base: BASE,
    start: boot,
    ready: ready,
    readyPromise: readyThenable,
    ensure: ensure,
    css: injectCss,
    idle: idle,
    isLoading: function (name) { return groupState[name] === 'loading'; },
    isReady: function (name) { return groupState[name] === 'done'; },
    failed: function () { return failed.slice(0); },
    stats: function () {
      return {
        legacy: LEGACY,
        loaded: loadedCount,
        total: totalCount,
        ms: now(),
        marks: marks,
        groups: groupState,
        failed: failed.slice(0)
      };
    }
  };

  /* 诊断中心读它：模块加载情况一目了然 */
  global.NG_BOOT_INFO = global.NGLoader.stats;

  /* 首屏出现时刻（标题页 / 游戏页任一落地）—— 性能核对与诊断中心都读它 */
  marks['loader@start'] = 0;
  try {
    var mo = new MutationObserver(function () {
      if (marks['title@show']) return;
      var app = doc.getElementById('app');
      if (app && app.firstElementChild) marks['title@show'] = now();
    });
    if (doc.documentElement) mo.observe(doc.documentElement, { childList: true, subtree: true });
  } catch (e) {}

  /* 页面 own script 之后自动开跑 */
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, false);
  } else {
    boot();
  }
})(window);
