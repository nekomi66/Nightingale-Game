/* ng-es5 29f49a50dcfb97bf */
/* =========================================================
   《夜莺》性能探针 · js/perf.js
   ---------------------------------------------------------
   为什么要有这个文件
     v3.0 拆分之后，页面从「一个 500KB 的文件同步解析」变成
     「几十个模块按组注入」。加载变快了，但**打开面板**这类
     「点一下 → 现场重建几百个 DOM 节点」的动作仍然是同步的，
     在低端机 / WebView 上会冻结几百毫秒 —— 观感就是「闪一下」。

     这个探针把「到底卡在哪一段」变成可读的数字：
       · 屏幕刷新率 / 目标档位 / 帧预算（v3.5）
       · 帧间隔（FPS / p50 / p95 / p99 / 最长帧 / 掉帧密度）
       · 长任务 + 主线程脚本阻塞（LoAF）
       · 事件循环延迟（定时器被主线程拖延多久）
       · 内存（JS 堆当前 / 峰值）、DOM 节点、Canvas
       · 打开面板的「阻塞」与「首帧」耗时
       · 首屏时间线与加载分组耗时
       · GPU 侧的可疑层（backdrop-filter / filter / mix-blend-mode）

   关于「为什么上限是 60fps」（v3.6 修订）
     ---------------------------------------------------------
     requestAnimationFrame 不是定时器，它是「等屏幕下一次刷新时叫我」。
     所以帧率上限 = 屏幕物理刷新率 ∩ 系统省电策略 ∩ WebView 合成器策略。
     JS 侧没有任何 API 能把 60Hz 屏「超」到 120 —— 那是硬件节拍，不是软件开关。

     能做的只有两件事：
       ① 把真实上限测出来（probeHz：rAF 采样 + 最快稳定簇 + 标准档归并）
       ② 把「目标档位」和「判定口径」分开：
          · targetHz    = 用户选什么就是什么（不再 min 到实测值）
          · budgetHz    = min(档位, 实测)，只用来判掉帧
          分开的原因：探测本身可能不准（启动最忙那几秒量出来的 60 是假象），
          拿一次不可靠的测量去改写用户的选择，就会出现「屏明明 90，
          却被判成不支持」这种事。档位是请求，不是保证；屏幕给不了就
          按它实际能给的判，而不是把整屏标成掉帧。

     档位怎么落地：
       · 选 60（屏幕 120）→ gsap.ticker.fps(60)，星空 / 逐字 / 时间线降频，省电
       · 选 120（屏幕 60）→ 不 limit，交给系统；面板写「目标 120 · 按 60 判」
       · 自动             → 跟随屏幕，不做任何限帧

   怎么用
     · 地址后面加 ?perf=1        → 右下角出现实时 HUD
     · 设置 › 系 统 › 性 能 监 测 → 性能监测中心（面板）+ 悬浮窗
     · 点 HUD 上的「复制」        → 整份报告进剪贴板，可直接发出来

   开销
     没开启时：只多做一次 location.search 判断，零采样。
     开启后：一个 rAF 回调 + 每 320ms 更新一次文本 + 每 350ms 一次定时器探测。
     HUD 自己用 translateZ(0) 固定成独立图层，不参与面板重排。
   ========================================================= */
(function (W, D) {
  'use strict';

  var ON = /[?&]perf=1(?:&|$)/.test(location.search);
  var started = false;
  function now() {
    return W.performance && performance.now ? performance.now() : Date.now();
  }

  /* =========================================================
     0 · 屏幕刷新率：所有「上限」的唯一来源
     ---------------------------------------------------------
     为什么不用 screen.refreshRate：没有这个标准属性。
     为什么不用 matchMedia('(min-resolution: ...)')：那是 DPI，不是刷新率。
     唯一可靠的办法就是量 rAF 的间隔 —— 它本来就是 VSync 的回声。
      采样策略（v3.6 重做 —— 旧版有两个坑，会把 90Hz 屏判成 60）：
       · 只信「最快的稳定簇」：把帧间隔排序，从最快的开始找第一个
         样本数 ≥ 12% 的簇，那才是屏幕真正到过的节拍。
         ⚠ 不能用中位数：华为/小米的智能刷新率在 60↔90 之间来回切，
         静止时大半帧是 16.7ms，中位数永远落在 60 那一侧 ——
         屏幕明明能 90，却被判成 60。
       · 丢弃 >60ms（那是掉帧）与 <3ms（时间戳异常）
       · 归并到标准档（60/90/120/144/165/240），偏差 >8% 才保留原值
       · 持续监测，不是只测两轮：启动阶段主线程最忙，那时候的 60fps
         是「被打断出来的 60」，不是屏的本事。tick 里每 3.5 秒结算一次
         滚动窗口，一旦某段真的跑到 90 就立刻认。
       · 升档要两票：首测直接采信，之后每次升档需第二轮确认，挡偶发抖动
     ========================================================= */
  var HZ = {
    value: 0,
    // 实测上限（已归并到标准档）
    raw: 0,
    // 原始值（未归并，一位小数）
    fast: 0,
    // 最快稳定簇的帧间隔 ms
    samples: 0,
    // 该簇的样本数
    total: 0,
    // 累计采样帧数
    conf: 0,
    // 该簇占比
    rounds: 0,
    // 结算轮数
    at: 0,
    // 最近一次升档的时刻
    busy: false,
    boost: false,
    // 手动重测期间放宽到一票
    boostAt: 0,
    vote: {} // 每档的票数（升档确认用）
  };
  var STD_HZ = [60, 90, 120, 144, 165, 240];
  function probeHz() {
    if (HZ.busy) return;
    HZ.busy = true;
    var ts = [],
      last = 0,
      n = 0,
      need = 60;
    function step(t) {
      if (D.hidden) {
        last = 0;
        W.requestAnimationFrame(step);
        return;
      }
      if (last) {
        var dt = t - last;
        if (dt > 3 && dt < 60) ts.push(dt);
      }
      last = t;
      if (++n < need) {
        W.requestAnimationFrame(step);
        return;
      }
      HZ.busy = false;
      settle(ts);
    }
    W.requestAnimationFrame(step);
  }

  /* 最快稳定簇：返回「从最快开始、样本数达标的第一簇」 */
  function fastCluster(arr) {
    var n = arr.length;
    if (!n) return null;
    var need = Math.max(8, Math.round(n * 0.12));
    for (var i = 0; i < n; i++) {
      var hi = arr[i] * 1.12,
        c = 0;
      for (var j = i; j < n && arr[j] <= hi; j++) c++;
      if (c >= need) return {
        ms: arr[i],
        cnt: c
      };
    }
    return null;
  }
  function snapHz(raw) {
    var best = 60,
      bd = 1e9;
    for (var i = 0; i < STD_HZ.length; i++) {
      var d = Math.abs(raw - STD_HZ[i]);
      if (d < bd) {
        bd = d;
        best = STD_HZ[i];
      }
    }
    return bd / best <= 0.08 ? best : Math.round(raw);
  }
  function settle(ts) {
    if (!ts || ts.length < 24) return;
    var arr = ts.slice().sort(function (a, b) {
      return a - b;
    });
    var f = fastCluster(arr);
    if (!f) return;
    var raw = 1000 / f.ms;
    var v = snapHz(raw);
    HZ.total += arr.length;
    HZ.rounds++;
    if (v <= HZ.value) return;

    /* 首测直接采信；之后再升档要两票，挡「某一轮恰好抖出几帧快帧」。
       手动重测（用户明确说屏幕支持）只给一票的机会 —— 他等不了 7 秒。 */
    HZ.vote[v] = (HZ.vote[v] || 0) + 1;
    var need = HZ.boost && now() - HZ.boostAt < 8000 ? 1 : HZ.value ? 2 : 1;
    if (HZ.vote[v] < need) return;
    HZ.boost = false;
    HZ.value = v;
    HZ.raw = Math.round(raw * 10) / 10;
    HZ.fast = Math.round(f.ms * 100) / 100;
    HZ.samples = f.cnt;
    HZ.conf = Math.round(f.cnt / arr.length * 100) / 100;
    HZ.at = Math.round(now());

    /* 预算变了（比如量出这是块 120Hz 屏，预算从 16.7 变 8.3）：
       之前那几十帧是按旧口径判的掉帧，混在一起会污染直方图。
       刚启动，样本很少，清一次最干净。 */
    var before = budget;
    applyCap();
    if (Math.abs(budget - before) > 0.5) reset();
  }

  /* 手动重测：清票数再来，value 不清 —— 只允许往上走，不会把好的结果测丢 */
  function reprobeHz() {
    HZ.rounds = 0;
    HZ.total = 0; /* 否则「累计 352 帧 · 1 轮」看着像算错 */
    HZ.vote = {};
    HZ.boost = true; /* 用户主动要求重测：一票就认，别让他等两轮 */
    HZ.boostAt = now(); /* ……但只放宽 8 秒，过期回到两票制 */
    if (!HZ.busy) probeHz();
    setTimeout(probeHz, 900);
    setTimeout(probeHz, 2400);
  }

  /* =========================================================
     1 · 帧率档位
     ---------------------------------------------------------
     档位不是「强行把屏幕拉到 120」，而是「把目标定在哪」：
       · auto  跟随屏幕（默认）
       · 60    在 90/120 屏上主动限到 60 —— 省电、降发热
       · 90/120 期望值；屏幕够不到就钳制，并在面板上写明
     限帧只对 GSAP 驱动的动画有效（星空 / 逐字 / 时间线都挂在 gsap.ticker）。
     CSS 动画跑在合成线程，JS 管不到 —— 这一点在面板里也会写清楚。
     ========================================================= */
  var CAP_KEY = 'nightingale.perf.cap';
  var CAPS = ['auto', '60', '90', '120'];
  function capValue() {
    try {
      var v = localStorage.getItem(CAP_KEY);
      return CAPS.indexOf(v) >= 0 ? v : 'auto';
    } catch (e) {
      return 'auto';
    }
  }
  function capNum() {
    var c = capValue();
    if (c === 'auto') return 0;
    var n = parseInt(c, 10);
    return n > 0 ? n : 0;
  }

  /* 目标档位：用户选什么就是什么，不再按实测值钳制。
     以前选 90 会被 min(90, 测到的 60) 压回 60 —— 探测一旦不准，
     就等于替用户否定了他的屏幕。 */
  function targetHz() {
    var c = capNum();
    return c || HZ.value || 60;
  }

  /* 判定掉帧用的档位：这里才要钳制。
     屏幕够不到 90 时按 60 判，否则整屏都会标成掉帧，
     把「屏幕只有 60」误报成「这一页很卡」。 */
  function budgetHz() {
    var hz = HZ.value || 60;
    var c = capNum();
    return c ? Math.min(c, hz) : hz;
  }
  var budget = 16.7;
  function applyCap() {
    budget = 1000 / budgetHz();
    try {
      if (W.gsap && W.gsap.ticker && W.gsap.ticker.fps) {
        var c = capNum();
        /* 只有「主动降频」才限：档位确实低于屏幕实测值。
           选 90 而屏幕只有 60 时别去限 90 —— GSAP 会按 11.1ms 的假时钟
           推进，动画反而变慢、时间线还会漂。 */
        if (c && c < (HZ.value || 60)) W.gsap.ticker.fps(c);else W.gsap.ticker.fps(-1);
      }
    } catch (e) {}
  }
  function setCap(v) {
    if (CAPS.indexOf(v) < 0) v = 'auto';
    try {
      localStorage.setItem(CAP_KEY, v);
    } catch (e) {}
    applyCap();
    reset();
  }

  /* =========================================================
     2 · 帧采样（v16.2 · O(1) 环形缓冲区，零 shift 拷贝开销）
     ========================================================= */
  var CAP = 900; // 约 15 秒的帧（60Hz）
  var fBuf = typeof Float64Array === 'function' ? new Float64Array(CAP) : new Array(CAP);
  var fHead = 0,
    fLen = 0; // 写入游标与有效长度
  function fPush(dt) {
    fBuf[fHead] = dt;
    fHead = (fHead + 1) % CAP;
    if (fLen < CAP) fLen++;
  }
  function fSlice(n) {
    var count = n && n < fLen ? n : fLen;
    var out = new Array(count);
    var start = (fHead - count + CAP) % CAP;
    for (var i = 0; i < count; i++) out[i] = fBuf[(start + i) % CAP];
    return out;
  }
  var hist = [0, 0, 0, 0, 0]; // ≤1.25 / ≤2 / ≤3 / ≤6 / >6 倍预算
  var lastT = 0;
  var totalFrames = 0;
  var jankFrames = 0; // > 1.25 倍预算
  var badFrames = 0; // > 6 倍预算
  var jankMs = 0; // 超出预算的净损失时间（掉帧密度用）
  var wallMs = 0;
  var streak = 0,
    streakMax = 0; // 连续掉帧的最长连击
  var gaps = 0; // 切后台 / 锁屏造成的空白（不计入掉帧）

  /* v3.4 · 分场景帧率
     ---------------------------------------------------------
     一份报告里「37fps」是个平均数，看不出是哪一页慢 —— 而标题页、存档页、
     正文页的瓶颈完全不同（背景层 / 3D 卡 / 打字机），修法也完全不同。
     这里按「当时屏幕上是什么」分别累计，报告里直接给每个场景的 fps 与
     掉帧数，谁拖后腿一眼就能看出来。
     场景名每 15 帧才重算一次：4fps 的采样频率足够跟上玩家的操作，
     又不会把 querySelector 塞进每一帧。 */
  var scenes = {};
  var curScene = '';
  var sceneTick = 0;
  function sceneName() {
    var d = W.document;
    if (!d || !d.body) return '载入';
    /* 性能中心自己：单独成项，别和「面板」混在一起算 */
    if (d.querySelector('.perf-panel')) return '面板·性能中心';
    var p = d.querySelector('#app > .panel:not([data-ng-stale])');
    if (p) {
      if (p.classList.contains('notice-panel')) return '公告';
      var h = p.querySelector('h2, .panel-title');
      var t = h && h.textContent ? h.textContent.replace(/\s+/g, '').slice(0, 4) : '';
      return '面板·' + (t || '?');
    }
    if (d.querySelector('.title-screen')) return '标题';
    if (d.querySelector('.ending-screen')) return '结局';
    if (d.querySelector('.screen')) return '正文';
    return '其它';
  }
  function sceneTickUp(dt) {
    if (!curScene || ++sceneTick >= 15) {
      sceneTick = 0;
      curScene = sceneName();
    }
    var s = scenes[curScene];
    if (!s) {
      s = scenes[curScene] = {
        n: 0,
        sum: 0,
        jank: 0,
        worst: 0
      };
    }
    s.n++;
    s.sum += dt;
    if (dt > budget * 1.25) s.jank++;
    if (dt > s.worst) s.worst = dt;
  }

  /* 持续测刷新率：不做独立 rAF，直接复用帧采样的滚动窗口。
     每 3.5 秒拿最近 72 帧结算一次 —— 启动阶段忙，那时候的 60 是假象；
     等开屏过去、标题页星空跑起来，才可能露出 90/120。 */
  var hzAt = 0;
  function tickHz(t) {
    /* 先看样本够不够，再判时间窗 —— 反过来会白白吃掉一个 3.5s 的窗口 */
    if (fLen < 56) return;
    if (t - hzAt < 3500) return;
    hzAt = t;
    settle(fSlice(72));
  }
  var tickRaf = 0;
  function tick(t) {
    tickRaf = 0;
    if (D.hidden) {
      lastT = 0;
      return;
    }
    if (lastT) {
      var dt = t - lastT;
      /* ≥250ms 的一律当「页面被挂起」：切后台、锁屏、系统回收。
         这些空白不是掉帧 —— 算进去会让「最长帧」永远是个假的 4000ms。 */
      if (dt >= 250) {
        gaps++;
      } else if (dt > 0) {
        fPush(dt);
        totalFrames++;
        wallMs += dt;
        var b = budget;
        if (dt > b * 1.25) {
          jankFrames++;
          jankMs += dt - b;
          streak++;
          if (streak > streakMax) streakMax = streak;
        } else {
          streak = 0;
        }
        if (dt > b * 6) badFrames++;
        var h = dt <= b * 1.25 ? 0 : dt <= b * 2 ? 1 : dt <= b * 3 ? 2 : dt <= b * 6 ? 3 : 4;
        hist[h]++;
        sceneTickUp(dt);
        tickHz(t);
      }
    }
    lastT = t;
    render(); // 内部 320ms 节流，每帧调用的成本可忽略
    tickRaf = requestAnimationFrame(tick);
  }
  D.addEventListener('visibilitychange', function () {
    if (!D.hidden && started && !tickRaf) {
      lastT = 0;
      tickRaf = requestAnimationFrame(tick);
    }
  }, {
    passive: true
  });
  function reset() {
    fHead = 0;
    fLen = 0;
    hist[0] = hist[1] = hist[2] = hist[3] = hist[4] = 0;
    totalFrames = jankFrames = badFrames = 0;
    jankMs = wallMs = 0;
    streak = streakMax = gaps = 0;
    scenes = {};
    curScene = '';
    sceneTick = 0;
    lastT = 0;
  }

  /* =========================================================
     3 · 长任务 / 主线程脚本阻塞
     ========================================================= */
  var longs = []; // { t, d }
  var loaf = {
    n: 0,
    block: 0,
    worst: 0
  };
  function watchLong() {
    if (!W.PerformanceObserver) return;
    try {
      new PerformanceObserver(function (list) {
        var es = list.getEntries();
        for (var i = 0; i < es.length; i++) {
          longs.push({
            t: Math.round(es[i].startTime),
            d: Math.round(es[i].duration)
          });
          if (longs.length > 60) longs.shift();
        }
      }).observe({
        entryTypes: ['longtask']
      });
    } catch (e) {/* Safari 15- 没有 longtask，静默 */}

    /* LoAF（Chrome 123+）：能分出「渲染阻塞时长」与「脚本阻塞时长」，
       比 longtask 更接近「玩家感觉到的那一下」。旧内核直接跳过。 */
    try {
      new PerformanceObserver(function (list) {
        var es = list.getEntries();
        for (var i = 0; i < es.length; i++) {
          var bd = es[i].blockingDuration || 0;
          if (bd > 0) {
            loaf.n++;
            loaf.block += bd;
            if (bd > loaf.worst) loaf.worst = Math.round(bd);
          }
        }
      }).observe({
        entryTypes: ['long-animation-frame']
      });
    } catch (e) {}
  }

  /* =========================================================
     4 · 事件循环延迟
     ---------------------------------------------------------
     这是「JS 有没有把主线程占死」最直接的证据：
     定时器本该按期回来，实际晚了多少，就是主线程被占了多少。
     v16.2：改为 800ms 轻采样，减少后台定时器唤醒。
     ========================================================= */
  var lag = {
    cur: 0,
    max: 0,
    sum: 0,
    n: 0
  };
  function watchLag() {
    var IV = 800,
      exp = now() + IV;
    setInterval(function () {
      var t = now();
      var d = t - exp;
      exp = t + IV;
      if (D.hidden) return; // 后台节流不算
      if (d < 0) d = 0;
      if (d > 2000) d = 2000; // 休眠唤醒的异常值
      lag.cur = Math.round(d);
      if (d > lag.max) lag.max = Math.round(d);
      lag.sum += d;
      lag.n++;
    }, IV);
  }

  /* =========================================================
     5 · 内存 / DOM / 资源
     ========================================================= */
  var mem = {
    cur: 0,
    peak: 0
  };
  function sampleMem() {
    try {
      if (performance.memory) {
        var m = performance.memory.usedJSHeapSize / 1048576;
        mem.cur = Math.round(m * 10) / 10;
        if (m > mem.peak) mem.peak = Math.round(m * 10) / 10;
      }
    } catch (e) {}
  }
  function dom() {
    var o = {
      all: 0,
      app: 0,
      canvas: 0,
      panels: 0
    };
    try {
      o.all = D.getElementsByTagName('*').length;
      var app = D.getElementById('app');
      o.app = app ? app.getElementsByTagName('*').length : 0;
      o.canvas = D.querySelectorAll('canvas').length;
      o.panels = D.querySelectorAll('.panel').length;
    } catch (e) {}
    return o;
  }
  function resources() {
    var o = {
      n: 0,
      bytes: 0,
      slowest: [],
      fail: 0
    };
    try {
      var es = performance.getEntriesByType('resource') || [];
      o.n = es.length;
      for (var i = 0; i < es.length; i++) {
        var e = es[i];
        o.bytes += e.transferSize || 0;
        /* file:// 下 transferSize 恒为 0，用 encodedBodySize 兜一层 */
        if (!e.transferSize && e.encodedBodySize) o.bytes += e.encodedBodySize;
        if (e.duration) o.slowest.push({
          name: shortName(e.name),
          d: Math.round(e.duration)
        });
      }
      o.slowest.sort(function (a, b) {
        return b.d - a.d;
      });
      o.slowest = o.slowest.slice(0, 3);
    } catch (e) {}
    return o;
  }
  function shortName(u) {
    try {
      var s = String(u).split('?')[0].split('#')[0];
      var p = s.split('/');
      return p.slice(-2).join('/');
    } catch (e) {
      return String(u);
    }
  }

  /* =========================================================
     6 · 面板打开耗时
     点击（捕获阶段）记时刻 → .panel 插进 DOM 记一次（= 同步阻塞）
     → 两次 rAF 后再记一次（= 布局 + 首次绘制完成）。
     ========================================================= */
  var panels = []; // { name, block, paint, nodes, leak, leakMax }
  var lastClickAt = 0;
  function watchPanel() {
    D.addEventListener('click', function () {
      lastClickAt = now();
    }, true);
    if (!W.MutationObserver) return;
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1 || !n.classList || !n.classList.contains('panel')) continue;
          /* 只量 #app 里的面板（设置 / 成就 / 存档 / 菜单…）。公告浮层挂在 body 上，
             是开屏那一次性的浮层，走的是另一条动画，量它没有意义还会污染数字。 */
          if (!n.parentNode || n.parentNode.id !== 'app') continue;
          var t0 = now();
          /* v3.3 · 把「墙钟等待」和「主线程真的被占住」分开记。
             原来 block 是 t0 - lastClickAt（墙钟）。如果是「点一张存档卡 →
             异步载入故事 → 载入完才重建面板」，那 3~4 秒的等 I/O 也全算进
             「阻塞」里，看着像卡死，其实主线程一直是空的。
             现在 block 只累加这段时间里真正跑过的长任务时长，墙钟另存 wait。 */
          var wall = lastClickAt ? Math.round(t0 - lastClickAt) : 0;
          var busy = 0;
          for (var k = 0; k < longs.length; k++) {
            var L = longs[k];
            if (lastClickAt && L.t >= lastClickAt && L.t <= t0) busy += L.d;
          }
          var block = lastClickAt ? Math.round(busy) : 0;
          var name = panelName(n);
          var nodes = n.getElementsByTagName('*').length;
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              var paint = Math.round(now() - t0);
              var rec = {
                name: name,
                block: block,
                wait: wall > 600 ? wall : 0,
                paint: paint,
                nodes: nodes,
                leak: 0,
                leakMax: 0
              };
              panels.push(rec);
              if (panels.length > 10) panels.shift();
              if (HUD) render();

              /* v3.2 · 露底帧（v3.3 起把底幕算进来）
                 面板挂上之后的 420ms 里，只要有一帧「面板 + 底幕」合起来的
                 遮盖率 <0.98，底下那层（标题页 / 上一页）就是透出来的 ——
                 这正是「闪一下」的量化定义。只看面板自己会把「有底幕兜着」
                 的情况误判成露底，所以两个一起算。只在这 420ms 里读样式。 */
              var ve = document.querySelector('#app > .ng-veil');
              var t1 = now();
              (function sample() {
                if (!n.isConnected || now() - t1 > 420) return;
                var op = 1,
                  vop = 0;
                try {
                  op = parseFloat(getComputedStyle(n).opacity);
                } catch (e) {}
                try {
                  vop = ve ? parseFloat(getComputedStyle(ve).opacity) : 0;
                } catch (e) {}
                if (!isFinite(op)) op = 1; // 读不到就当不透明，别报假数
                if (!isFinite(vop)) vop = 0;
                var cover = 1 - (1 - vop) * (1 - op);
                if (!(cover >= 0.98)) {
                  rec.leak++;
                  if (1 - cover > rec.leakMax) rec.leakMax = Math.round((1 - cover) * 100) / 100;
                }
                requestAnimationFrame(sample);
              })();
            });
          });
        }
      }
    });
    mo.observe(D.body || D.documentElement, {
      childList: true,
      subtree: true
    });
  }
  function panelName(el) {
    if (el.classList.contains('perf-panel')) return '性能中心';
    var h = el.querySelector('.panel-head h2, .panel-head h1, h2');
    var s = h ? (h.textContent || '').replace(/\s+/g, '') : '';
    if (s) return s.slice(0, 6);
    if (el.classList.contains('saves-panel')) return '存档';
    if (el.classList.contains('keys-panel')) return '快捷键';
    return '面板';
  }

  /* =========================================================
     7 · 统计
     ========================================================= */
  function stats() {
    var f = fSlice();
    if (!f.length) {
      return {
        fps: 0,
        p50: 0,
        p95: 0,
        p99: 0,
        worst: 0,
        jank: 0,
        bad: 0,
        n: 0,
        jankRate: 0,
        density: 0,
        pass: 0,
        streak: 0,
        gaps: gaps
      };
    }
    var sorted = f.slice().sort(function (a, b) {
      return a - b;
    });
    var sum = 0;
    for (var i = 0; i < f.length; i++) sum += f[i];
    var pct = function pct(p) {
      var idx = Math.min(sorted.length - 1, Math.max(0, Math.round(sorted.length * p) - 1));
      return Math.round((sorted[idx] || 0) * 10) / 10;
    };
    var b = budget;
    var passN = 0;
    for (i = 0; i < f.length; i++) if (f[i] <= b * 1.25) passN++;
    return {
      fps: Math.round(1000 / (sum / f.length)),
      p50: pct(0.5),
      p95: pct(0.95),
      p99: pct(0.99),
      worst: Math.round(sorted[sorted.length - 1]),
      jank: jankFrames,
      bad: badFrames,
      n: totalFrames,
      jankRate: totalFrames ? Math.round(jankFrames / totalFrames * 1000) / 10 : 0,
      density: wallMs ? Math.round(jankMs / wallMs * 1000) / 10 : 0,
      pass: f.length ? Math.round(passN / f.length * 100) : 0,
      streak: streakMax,
      gaps: gaps
    };
  }

  /* 近 18 帧的柱状条：按预算归一化，越低越慢 */
  function spark() {
    var CH = '▁▂▃▄▅▆▇█';
    var tail = fSlice(18);
    var out = '';
    var b = budget;
    for (var i = 0; i < tail.length; i++) {
      var v = Math.max(0, Math.min(1, (b * 4.2 - tail[i]) / (b * 3.2)));
      out += CH[Math.min(7, Math.max(0, Math.round(v * 7)))];
    }
    return out || '—';
  }

  /* =========================================================
     8 · 设备 / 加载信息
     ========================================================= */
  function navInfo() {
    try {
      var n = performance.getEntriesByType('navigation')[0];
      if (!n) return null;
      return {
        dcl: Math.round(n.domContentLoadedEventEnd || 0),
        load: Math.round(n.loadEventEnd || 0),
        fcp: function () {
          var p = performance.getEntriesByName('first-contentful-paint')[0];
          return p ? Math.round(p.startTime) : 0;
        }()
      };
    } catch (e) {
      return null;
    }
  }
  function device() {
    var d = {
      dpr: W.devicePixelRatio || 1,
      cores: navigator.hardwareConcurrency || 0,
      mem: navigator.deviceMemory || 0,
      screen: W.screen ? screen.width + '×' + screen.height : '',
      view: W.innerWidth + '×' + W.innerHeight,
      legacy: !!(W.NGLoader && W.NGLoader.legacy),
      ua: (navigator.userAgent || '').slice(0, 120)
    };
    try {
      if (performance.memory) d.heap = Math.round(performance.memory.usedJSHeapSize / 1048576);
    } catch (e) {}
    return d;
  }

  /* 可疑的「贵」样式：数一数页面里有多少个元素在用 */
  function costly() {
    var out = {
      backdrop: 0,
      filter: 0,
      blend: 0,
      mask: 0,
      fixed: 0
    };
    try {
      var all = D.querySelectorAll('#app *, body > div, body > canvas');
      for (var i = 0; i < all.length; i++) {
        var cs = getComputedStyle(all[i]);
        if (cs.backdropFilter && cs.backdropFilter !== 'none') out.backdrop++;
        if (cs.filter && cs.filter !== 'none') out.filter++;
        if (cs.mixBlendMode && cs.mixBlendMode !== 'normal') out.blend++;
        if (cs.maskImage && cs.maskImage !== 'none') out.mask++;
        if (cs.position === 'fixed') out.fixed++;
      }
    } catch (e) {}
    return out;
  }
  function sceneList() {
    var out = [],
      k;
    for (k in scenes) {
      if (!Object.prototype.hasOwnProperty.call(scenes, k) || !scenes[k].n) continue;
      out.push({
        name: k,
        n: scenes[k].n,
        fps: Math.round(1000 / (scenes[k].sum / scenes[k].n)),
        jank: scenes[k].jank,
        rate: Math.round(scenes[k].jank / scenes[k].n * 1000) / 10,
        worst: Math.round(scenes[k].worst)
      });
    }
    out.sort(function (a, b) {
      return b.n - a.n;
    });
    return out.slice(0, 8);
  }

  /* =========================================================
     9 · 结构化快照（性能中心面板直接吃这个）
     ========================================================= */
  function snapshot() {
    var t = targetHz();
    return {
      version: W.NG_MANIFEST && W.NG_MANIFEST.version || '',
      when: new Date().toISOString(),
      hz: HZ.value || 0,
      hzRaw: HZ.raw,
      hzFast: HZ.fast,
      hzConf: HZ.conf,
      hzSamples: HZ.samples,
      hzTotal: HZ.total,
      hzRounds: HZ.rounds,
      hzAt: HZ.at,
      cap: capValue(),
      target: t,
      targetReal: budgetHz(),
      budget: Math.round(budget * 10) / 10,
      frame: stats(),
      hist: hist.slice(),
      curve: fSlice(180),
      scenes: sceneList(),
      panels: panels.slice(-8),
      long: {
        n: longs.length,
        worst: longestLong(),
        last: longs.slice(-6)
      },
      loaf: {
        n: loaf.n,
        block: Math.round(loaf.block),
        worst: loaf.worst
      },
      lag: {
        cur: lag.cur,
        max: lag.max,
        avg: lag.n ? Math.round(lag.sum / lag.n) : 0
      },
      mem: {
        cur: mem.cur,
        peak: mem.peak
      },
      dom: dom(),
      res: resources(),
      costly: costly(),
      device: device(),
      nav: navInfo(),
      boot: typeof W.NG_BOOT_INFO === 'function' ? W.NG_BOOT_INFO() : W.NG_BOOT_INFO || null,
      splash: !!D.getElementById('splash'),
      caps: CAPS.slice()
    };
  }
  function longestLong() {
    var m = 0;
    for (var i = 0; i < longs.length; i++) if (longs[i].d > m) m = longs[i].d;
    return m;
  }

  /* =========================================================
     10 · 报告（纯文本）
     ========================================================= */
  function report() {
    var s = snapshot();
    return {
      version: s.version,
      when: s.when,
      url: location.href.replace(/[?&]perf=1/, ''),
      device: s.device,
      nav: s.nav,
      boot: s.boot,
      hz: s.hz,
      cap: s.cap,
      target: s.target,
      budget: s.budget,
      frame: s.frame,
      hist: s.hist,
      scenes: s.scenes,
      long: s.long,
      loaf: s.loaf,
      lag: s.lag,
      mem: s.mem,
      dom: s.dom,
      res: s.res,
      panel: s.panels,
      costly: s.costly,
      splash: s.splash
    };
  }
  function text(r) {
    r = r || report();
    var L = [];
    var d = r.device,
      n = r.nav || {},
      f = r.frame,
      c = r.costly;
    L.push('《夜莺》性能报告 · ' + r.when);
    L.push('版本 ' + r.version + ' · ' + (d.legacy ? '旧内核构建' : '现代构建'));
    L.push('设备：DPR ' + d.dpr + ' / ' + d.cores + ' 核 / 内存 ' + (d.mem || '?') + 'GB / 屏 ' + d.screen + (d.view ? ' / 视口 ' + d.view : ''));
    L.push('UA：' + d.ua);
    L.push('');

    /* —— 屏幕与档位：所有数字的前提 —— */
    var hzTxt = r.hz ? r.hz + 'Hz' : '未测出';
    var capTxt = r.cap === 'auto' ? '自动' : r.cap + ' 档';
    /* v3.6：档位不再被钳制。屏幕上不去时说明「目标归目标、实际跟随系统」，
       而不是把用户的选择改掉。掉帧判据仍按屏能给到的值算，避免误报。 */
    var clamp = r.cap !== 'auto' && parseInt(r.cap, 10) > (r.hz || 60) ? '（屏只给到 ' + (r.hz || 60) + 'Hz，掉帧仍按 ' + r.targetReal + 'Hz 判）' : '';
    L.push('【屏幕】实测上限 ' + hzTxt + (r.hzFast ? '（最快簇 ' + r.hzFast + 'ms / 占 ' + Math.round(r.hzConf * 100) + '%）' : '') + ' · 累计 ' + r.hzTotal + ' 帧 / ' + r.hzRounds + ' 轮');
    L.push('　　　　目标 ' + capTxt + ' → 按 ' + r.target + 'Hz 请求' + clamp);
    L.push('　　　　帧预算 ' + r.budget + 'ms/帧（超过 1.25 倍记一次掉帧）');
    L.push('');
    L.push('【首屏】FCP ' + (n.fcp || '?') + 'ms · DCL ' + (n.dcl || '?') + 'ms · load ' + (n.load || '?') + 'ms');
    if (r.boot && r.boot.marks) {
      var m = r.boot.marks,
        keys = [];
      for (var k in m) keys.push(k + ' ' + Math.round(m[k]));
      L.push('【加载】' + keys.join(' · '));
    }
    L.push('');
    L.push('【帧】' + f.fps + 'fps · 中位 ' + f.p50 + 'ms · p95 ' + f.p95 + 'ms · p99 ' + f.p99 + 'ms · 最长 ' + f.worst + 'ms');
    L.push('　　　达标 ' + f.pass + '%（≤' + Math.round(r.budget * 1.25) + 'ms）· 掉帧 ' + f.jank + '/' + f.n + '（' + f.jankRate + '%）· 严重 ' + f.bad + ' · 最长连卡 ' + f.streak + ' 帧');
    L.push('　　　掉帧密度 ' + f.density + '%（掉帧累计损失 ÷ 采样时长）· 挂起 ' + f.gaps + ' 次（切后台，不计）');
    if (r.hist) {
      var tot = 0,
        i;
      for (i = 0; i < r.hist.length; i++) tot += r.hist[i];
      if (tot) {
        var names = ['≤1.25×', '≤2×', '≤3×', '≤6×', '>6×'];
        var seg = [];
        for (i = 0; i < r.hist.length; i++) seg.push(names[i] + ' ' + Math.round(r.hist[i] / tot * 100) + '%');
        L.push('　　　帧时间分布 ' + seg.join(' · '));
      }
    }
    /* v3.4 · 分场景：哪一页在拖后腿 */
    if (r.scenes && r.scenes.length) {
      var sc = [];
      for (var si = 0; si < r.scenes.length; si++) {
        var s2 = r.scenes[si];
        if (s2.n < 30) continue; // 不足半秒的不算，避免抖动
        sc.push(s2.name + ' ' + s2.fps + 'fps(' + s2.jank + '/' + s2.n + ')');
      }
      if (sc.length > 1) L.push('　　　分场景 ' + sc.join(' · '));
    }
    L.push('【长任务】' + r.long.n + ' 个，最长 ' + r.long.worst + 'ms');
    if (r.loaf && r.loaf.n) {
      L.push('【脚本阻塞】' + r.loaf.n + ' 段，累计 ' + r.loaf.block + 'ms，最长 ' + r.loaf.worst + 'ms（LoAF）');
    }
    L.push('【主线程延迟】当前 ' + r.lag.cur + 'ms · 平均 ' + r.lag.avg + 'ms · 最大 ' + r.lag.max + 'ms');
    L.push('');
    L.push('【面板打开】');
    if (!r.panel.length) L.push('　（还没打开过面板）');
    for (var pi = 0; pi < r.panel.length; pi++) {
      var p = r.panel[pi];
      L.push('　' + p.name + '：阻塞 ' + p.block + 'ms' + (p.wait ? '（等 I/O ' + p.wait + 'ms，主线程空着）' : '') + ' · 首帧 +' + p.paint + 'ms · ' + p.nodes + ' 节点' + ' · 露底 ' + (p.leak || 0) + ' 帧' + (p.leakMax ? '（最深 ' + Math.round(p.leakMax * 100) + '%）' : ''));
    }
    L.push('');
    L.push('【可疑样式】backdrop-filter ' + c.backdrop + ' · filter ' + c.filter + ' · mix-blend-mode ' + c.blend + ' · mask ' + c.mask + ' · fixed ' + c.fixed);
    L.push('【内存】JS 堆 ' + (r.mem.cur || 0) + ' MB（峰值 ' + (r.mem.peak || 0) + ' MB）· DOM ' + r.dom.all + ' 节点（#app ' + r.dom.app + '）· canvas ' + r.dom.canvas);
    if (r.res && r.res.n) {
      var rs = [];
      for (var ri = 0; ri < r.res.slowest.length; ri++) rs.push(r.res.slowest[ri].name + ' ' + r.res.slowest[ri].d + 'ms');
      L.push('【资源】' + r.res.n + ' 个 · 传输 ' + Math.round(r.res.bytes / 1024) + 'KB' + (rs.length ? ' · 最慢 ' + rs.join('、') : ''));
    }
    L.push('【开屏层残留】' + (r.splash ? '是（会盖住一切，z-index 260）' : '否'));
    return L.join('\n');
  }

  /* =========================================================
     11 · HUD
     ========================================================= */
  var HUD = null,
    elFps,
    elSpark,
    elRows,
    lastPaint = 0;
  function buildHUD() {
    if (HUD) return;
    HUD = D.createElement('div');
    HUD.id = 'ngPerfHud';
    HUD.setAttribute('data-role', 'perf-hud');
    HUD.style.cssText = ['position:fixed', 'right:10px', 'bottom:calc(20px + env(safe-area-inset-bottom))', 'z-index:320', 'width:186px', 'padding:9px 11px', 'border-radius:6px', 'background:rgba(6,7,14,.82)', 'border:1px solid rgba(232,201,154,.28)', 'box-shadow:0 8px 28px rgba(0,0,0,.55)', 'color:#e8c99a', 'font:11px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace', 'letter-spacing:.02em', 'pointer-events:auto', 'transform:translateZ(0)', '-webkit-user-select:none', 'user-select:none'
    /* 这里刻意不用 backdrop-filter：探针自己不能成为「可疑样式」的样本，
       也不能给 GPU 再加一层全屏模糊 */].join(';');
    HUD.innerHTML = '<div data-hd style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:2px;cursor:pointer">' + '<b style="font-weight:400;letter-spacing:.18em;opacity:.75">性 能</b>' + '<span data-fps style="font-size:14px;color:#f2dcb3">--</span>' + '</div>' + '<div data-cap style="font-size:9px;line-height:1.4;opacity:.55;letter-spacing:.06em;margin-bottom:4px">探测屏幕…</div>' + '<div data-spark style="font-size:9px;line-height:1;letter-spacing:0;opacity:.8;white-space:nowrap;overflow:hidden">—</div>' + '<div data-rows style="margin-top:6px;font-size:10.5px;line-height:1.75;opacity:.92"></div>' + '<div data-btns style="display:flex;gap:6px;margin-top:8px">' + '<button type="button" data-copy style="flex:1;padding:5px 0;background:rgba(232,201,154,.10);' + 'border:1px solid rgba(232,201,154,.30);border-radius:3px;color:#e8c99a;font:10px/1 inherit;letter-spacing:.1em">复制</button>' + '<button type="button" data-close style="flex:0 0 34px;padding:5px 0;background:transparent;' + 'border:1px solid rgba(232,201,154,.18);border-radius:3px;color:#6a6678;font:10px/1 inherit">×</button>' + '</div>';
    (D.body || D.documentElement).appendChild(HUD);
    elFps = HUD.querySelector('[data-fps]');
    elSpark = HUD.querySelector('[data-spark]');
    elRows = HUD.querySelector('[data-rows]');
    var elCap = HUD.querySelector('[data-cap]');
    HUD._cap = elCap;
    var collapsed = false;
    HUD.querySelector('[data-hd]').addEventListener('click', function () {
      collapsed = !collapsed;
      HUD.querySelector('[data-cap]').style.display = collapsed ? 'none' : '';
      HUD.querySelector('[data-spark]').style.display = collapsed ? 'none' : '';
      HUD.querySelector('[data-rows]').style.display = collapsed ? 'none' : '';
      HUD.querySelector('[data-btns]').style.display = collapsed ? 'none' : '';
    });
    HUD.querySelector('[data-close]').addEventListener('click', function (e) {
      e.stopPropagation();
      hudSet(false, true); // 用户主动关：记住，下次启动不再弹
    });
    HUD.querySelector('[data-copy]').addEventListener('click', function () {
      copy();
    });
  }
  function render() {
    if (!HUD || HUD.style.display === 'none') return;
    var t = now();
    if (t - lastPaint < 320) return; // 更新节流：HUD 自己不制造掉帧
    lastPaint = t;
    sampleMem();
    var s = stats();
    var tg = targetHz();
    elFps.textContent = s.fps + '/' + tg;
    var r = tg ? s.fps / tg : 0;
    elFps.style.color = r >= 0.85 ? '#9fd8a6' : r >= 0.5 ? '#e8c99a' : '#e08a7a';
    elSpark.textContent = spark();
    if (HUD._cap) {
      var hz = HZ.value ? HZ.value + 'Hz' : '探测中';
      var cap = capValue();
      HUD._cap.textContent = cap === 'auto' ? '屏 ' + hz + ' · 跟随' : '屏 ' + hz + ' · 目标 ' + targetHz();
    }
    var longest = longestLong();
    var lastP = panels[panels.length - 1];
    var rows = ['p95 ' + s.p95 + 'ms · 掉帧 ' + s.jankRate + '%', '长任务 ' + longs.length + (longest ? ' · ' + longest + 'ms' : '') + ' · 延迟 ' + lag.cur + 'ms', lastP ? lastP.name + ' ' + lastP.block + 'ms' + (lastP.leak ? ' · 露底' + lastP.leak + '帧' : '') : '面板：点开一页'];
    if (mem.cur) rows.push('堆 ' + mem.cur + 'MB · DOM ' + dom().all);
    elRows.innerHTML = rows.join('<br>');
  }
  function copy() {
    var txt = text();
    try {
      console.log(txt);
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        toast('报告已复制');
      }, function () {
        toast('已输出到控制台');
      });
    } else {
      toast('已输出到控制台');
    }
  }

  /* HUD 显隐：性能中心打开时要把浮窗收起来 —— 它 z-index 320，
     比面板的 100 高，会压住下半屏的指标卡。关掉面板再还原。 */
  function hudVisible() {
    return !!(HUD && HUD.style.display !== 'none');
  }
  var HUD_KEY = 'nightingale.perf.hud';
  function hudWanted() {
    try {
      return localStorage.getItem(HUD_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  /* persist = 用户自己点的（记住），不传 = 面板临时收起/还原（不记） */
  function hudSet(on, persist) {
    /* v3.6.1：以前这里是 `start(); return;` —— start 内部建完 HUD 就返回，
       但 start 已经在跑时（比如从性能中心点「悬浮窗」）会直接 return，
       浮窗既不建也不显示，按钮看起来就是坏的。现在统一走同一条路：
       先保证采样在跑，再建/显示浮窗。 */
    if (persist) {
      try {
        localStorage.setItem(HUD_KEY, on ? '1' : '0');
      } catch (e) {}
    }
    if (on && !started) start(true);
    if (!HUD && !on) return;
    buildHUD();
    if (HUD) HUD.style.display = on ? '' : 'none';
  }
  function toast(msg) {
    var t = D.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(196px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:330;' + 'padding:8px 16px;border-radius:3px;background:rgba(6,7,14,.92);border:1px solid rgba(232,201,154,.3);' + 'color:#e8c99a;font:12px/1.6 ui-monospace,monospace;letter-spacing:.1em';
    (D.body || D.documentElement).appendChild(t);
    setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
    }, 1600);
  }

  /* =========================================================
     12 · 启动
     ---------------------------------------------------------
     silent = 只采样、不建浮窗。
     性能中心需要「之前几页」的数据才有意义 —— 如果只在点开面板那
     一刻才开始采样，分场景表里永远只有「面板·性能中心」一行。
     所以：打开过一次性能中心之后，写一个标记；以后每次启动都在
     后台静默采样（一个 rAF 回调，HUD 不存在时 render 直接 return）。
     ========================================================= */
  /* v3.6 · 刷新率探测的「无面板」版本
     ---------------------------------------------------------
     之前探测只在 perf 启动后跑，而 perf 默认要等用户点开性能中心才启动 ——
     可那时面板已经压住背景（ng-cover 把星空 visibility:hidden），
     画面完全静止，系统的智能刷新率早就掉到 60 了。等于在最测不准的时刻测。
     标题页星空在动的那十几秒才是唯一的窗口。所以：不管开没开面板，
     启动后就跑这几轮，每轮 60 帧、只是挂个 rAF 计数器，不建 DOM、不留常驻循环。 */
  function hzWatch() {
    applyCap(); // 顺手让「上次选的档位」在启动时就生效
    if (D.documentElement && D.documentElement.classList.contains('ng-stable')) return;
    setTimeout(probeHz, 900);
    setTimeout(probeHz, 4200);
  }
  function start(silent) {
    if (started) return;
    started = true;
    if (!silent) buildHUD();
    watchLong();
    watchLag();
    watchPanel();
    hzWatch();
    if (!tickRaf) tickRaf = requestAnimationFrame(tick);
    render();
    // 3 秒后自动打一条到控制台，方便用户直接复制
    setTimeout(function () {
      if (!W.console) return;
      try {
        console.log('[夜莺 · 性能]\n' + text());
      } catch (e) {}
    }, 3000);
  }
  var AUTO_KEY = 'nightingale.perf.auto';
  function autoWanted() {
    try {
      return localStorage.getItem(AUTO_KEY) === '1';
    } catch (e) {
      return false;
    }
  }
  function markAuto() {
    try {
      localStorage.setItem(AUTO_KEY, '1');
    } catch (e) {}
  }
  W.NGPerf = {
    start: start,
    report: report,
    text: text,
    copy: copy,
    stats: stats,
    snapshot: snapshot,
    setCap: setCap,
    cap: capValue,
    targetHz: targetHz,
    budgetHz: budgetHz,
    reprobe: reprobeHz,
    reset: reset,
    hud: hudSet,
    hudVisible: hudVisible,
    markAuto: markAuto,
    hz: function hz() {
      return HZ.value;
    },
    get enabled() {
      return started;
    }
  };
  function boot() {
    if (ON) {
      start(); // ?perf=1：直接开浮窗
    } else if (autoWanted()) {
      /* 用户上次开过性能中心：本次启动就静默采样，不弹浮窗 */
      start(true);
    } else {
      /* 没开面板也要测刷新率 —— 否则用户点开性能中心那一刻，画面已静止，
         智能刷新率早已降到 60，量到的是「静止时的 60」而不是屏幕上限。 */
      hzWatch();
    }
    /* 上次自己开过浮窗（点过「只显浮窗」）就自动亮出来；
       ?perf=1 时 start() 已经建过了，这里不用重复。 */
    if (!ON && hudWanted()) hudSet(true);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);else boot();
})(window, document);
