/* ng-es5 9b1f84c774fdc11d */
/* =========================================================
   夜莺 · 13-pace.js
   阅读节奏预测 · 零依赖的轻量推断引擎（v7.1）
   ---------------------------------------------------------
   它只「读阅读节奏」，不读文字内容、不联网、不改存档/剧情：
     · 跳过率   玩家主动点掉逐字动画的比例（想快进的强信号）
     · 回读     向上滚动翻回前文（想细读的强信号）
     · 段落时长 每段的停留，作为兜底平滑
   输出 slow / normal / fast 与一个 0.68~1.28 的速度系数，
   由 typingOpts() 乘到打字停顿上——只在正文打字时生效。

   【纪律】
     · 只在游戏正文态推断；标题 / 面板 / 选项不介入；
     · 即显（instant）方案下永远返回 1，不破坏「立刻看全文」；
     · 默认开但足够温和（系数封顶），且设置里可一键关；
     · 误报只是打字快慢差一点，绝不改任何叙事或存档内容。
   ========================================================= */
(function () {
  'use strict';

  var PACE = {
    SLOW: 'slow',
    NORMAL: 'normal',
    FAST: 'fast'
  };
  var TICK = 200; // 轮询 typer.active 的间隔
  var WINDOW = 12000; // 回读信号的有效窗口
  var SEG_WINDOW = 30000; // 段落样本的有效窗口

  var enabled = true; // 由 S.settings.paceAdapt 同步（默认开）
  var pace = PACE.NORMAL;
  var _factor = 1;
  var segOpen = false,
    segSkipped = false,
    segStart = 0,
    lastActive = false;
  var recentSegs = [],
    rereads = [],
    listeners = [];
  function now() {
    return Date.now();
  }

  /* 开关以存档设置为唯一真相源，和 NGMood 同一套同步范式 */
  function sync() {
    var v = true;
    try {
      if (typeof S !== 'undefined' && S && S.settings && S.settings.paceAdapt !== undefined) {
        v = !!S.settings.paceAdapt;
      }
    } catch (e) {}
    if (v !== enabled) {
      enabled = v;
      if (!enabled) {
        recentSegs = [];
        rereads = [];
        segOpen = false;
        pace = PACE.NORMAL;
        _factor = 1;
        emit();
      }
    }
  }
  function isGame() {
    try {
      if (typeof view !== 'undefined' && view === 'game') return true;
    } catch (e) {}
    return false;
  }

  /* 跳过意图：和 14-events.js 的 skip 判定同条件，只计数，不阻止原逻辑 */
  function onPointerDown(e) {
    if (!enabled || !isGame()) return;
    try {
      if (typeof typer !== 'undefined' && typer.active && !e.target.closest('button') && !e.target.closest('[data-act]')) {
        segSkipped = true;
      }
    } catch (e) {}
  }

  /* 回读：向上滚动（只在游戏正文态计数） */
  function onScroll() {
    if (!enabled || !isGame()) return;
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    var dy = y - (onScroll._y || y);
    if (dy < -8) noteReread();
    onScroll._y = y;
  }

  /* v7.7：正文真正滚的是 .text-box，不是 window —— 原来只听 window.scroll，
     页面上根本不滚，回读永远数不到，节奏只会单向变快。
     现在由 typing.js 在「确认是玩家手动上翻」时调这里记一笔。 */
  function noteReread() {
    if (!enabled) return;
    rereads.push(now());
    var t = now();
    while (rereads.length && t - rereads[0] > WINDOW) rereads.shift();
  }
  function tick() {
    if (document.hidden) return;
    sync();
    if (!enabled) {
      syncTimer();
      return;
    }
    if (!isGame()) return;
    try {
      if (typeof panel !== 'undefined' && panel) return;
    } catch (e) {}
    var t = now();
    var active = false;
    try {
      active = !!(typeof typer !== 'undefined' && typer.active);
    } catch (e) {}
    if (active && !lastActive) {
      /* 新段开始：不要在这里清 segSkipped —— 玩家可能在 tick 到来前
         就已经点了跳过（pointerdown 先到），清掉会丢掉这个强信号。 */
      segOpen = true;
      segStart = t;
    } else if (!active && lastActive && segOpen) {
      recentSegs.push({
        t: t,
        skipped: segSkipped,
        dur: t - segStart
      });
      segOpen = false;
      segSkipped = false; // 上报后才重置，供下一段用
      while (recentSegs.length > 8) recentSegs.shift();
    }
    lastActive = active;
    while (rereads.length && t - rereads[0] > WINDOW) rereads.shift();
    var target = 1,
      next = PACE.NORMAL;
    var segs = recentSegs.filter(function (s) {
      return t - s.t < SEG_WINDOW;
    });
    if (segs.length >= 3) {
      var sk = 0;
      for (var i = 0; i < segs.length; i++) if (segs[i].skipped) sk++;
      if (sk / segs.length >= 0.6) {
        target = 0.68;
        next = PACE.FAST;
      }
    }
    /* 回读优先：哪怕之前判定快进，只要玩家在往回翻，就拉回细读速度 */
    if (rereads.length >= 2) {
      target = 1.28;
      next = PACE.SLOW;
    }
    _factor += (target - _factor) * 0.25;
    if (Math.abs(target - _factor) < 0.01) _factor = target;
    if (next !== pace) {
      pace = next;
      emit();
    }
  }
  function emit() {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snapshot());
      } catch (e) {}
    }
  }
  function snapshot() {
    return {
      enabled: enabled,
      pace: pace,
      factor: Number(_factor.toFixed(3)),
      segments: recentSegs.length,
      rereads: rereads.length
    };
  }
  var paceTimer = 0;
  function syncTimer() {
    var want = enabled && !document.hidden;
    if (want && !paceTimer) {
      paceTimer = setInterval(tick, 400);
    } else if (!want && paceTimer) {
      clearInterval(paceTimer);
      paceTimer = 0;
    }
  }

  /* ---------- 对外接口 ---------- */
  window.NGPace = {
    PACE: PACE,
    factor: function factor() {
      if (!enabled) return 1;
      /* 即显方案下不调速，别破坏「点一下看全文」 */
      try {
        if (typeof typingPreset === 'function' && typingPreset() === 'instant') return 1;
      } catch (e) {}
      return _factor;
    },
    get: snapshot,
    isEnabled: function isEnabled() {
      return enabled;
    },
    /* v7.7：给正文层调用 —— 玩家手动上翻时记一次回读 */
    reread: noteReread,
    enable: function enable(v) {
      try {
        if (typeof S !== 'undefined' && S && S.settings) S.settings.paceAdapt = !!v;
      } catch (e) {}
      enabled = !!v;
      if (!enabled) {
        recentSegs = [];
        rereads = [];
        segOpen = false;
        pace = PACE.NORMAL;
        _factor = 1;
        emit();
      }
      syncTimer();
      return enabled;
    },
    on: function on(fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
    reset: function reset() {
      recentSegs = [];
      rereads = [];
      pace = PACE.NORMAL;
      _factor = 1;
      emit();
    }
  };
  document.addEventListener('pointerdown', onPointerDown, {
    passive: true,
    capture: true
  });
  window.addEventListener('scroll', onScroll, {
    passive: true
  });
  document.addEventListener('visibilitychange', syncTimer, {
    passive: true
  });
  setTimeout(function () {
    sync();
    syncTimer();
  }, 1000);
})();
