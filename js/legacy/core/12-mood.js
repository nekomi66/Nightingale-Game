/* ng-es5 f26b5903dad2050d */
/* =========================================================
   夜莺 · 12-mood.js
   读心模式 · 零依赖的交互情绪引擎
   ---------------------------------------------------------
   来源：v7.0 自研（不依赖外部模型 / 授权），灵感来自 libraries.dev
   ---------------------------------------------------------
   它只「读交互行为」，不读文字、不读输入框、不联网：
     · pointermove  速度 / 抖动 / 绕圈 / 折返
     · pointerdown  连点 / 点空白 / 点禁用控件 / 擦边点击
     · scroll       来回滚动
     · 离开         切标签 / 指针移出窗口 / 长时间无操作
   每 120ms 汇总一次，输出 0~1 的「心绪」分值与状态标签，
   并且带滞回（上升快、回落慢），避免提示闪来闪去。

   【场景门控 —— 最重要的一条】
   夜莺是阅读游戏，玩家静止读字在模型眼里 = away/lost。
   所以只在「标题页 / 设置等面板 / 选项出现时」采集情绪信号；
   正文打字与阅读中强制 neutral，绝不弹引导 —— 这是它不惹人烦
   的前提，改动时务必保留 gateAllow()。
   ========================================================= */
(function () {
  'use strict';

  var MOOD = {
    NEUTRAL: 'neutral',
    FRUSTRATED: 'frustrated',
    CONFUSED: 'confused',
    LOST: 'lost',
    AWAY: 'away'
  };

  /* 滑动窗口长度（信号保留毫秒） */
  var WINDOW = 8000;
  var TICK = 120;

  /* 状态：原始事件流 + 派生分值 */
  var moves = []; // {t,x,y}
  var clicks = []; // {t,x,y,disabled,blank,edge}
  var scrolls = []; // {t,dir}
  var lastMoveAt = 0;
  var lastPointerType = 'mouse';
  var state = MOOD.NEUTRAL;
  var score = 0.30; // 0~1，起始偏低
  var away = false;
  var enabled = false; // 由设置控制，默认关

  /* 落点回调（由 v7.0 的事件层注册） */
  var listeners = [];
  function now() {
    return Date.now();
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function prune(arr, t) {
    while (arr.length && t - arr[0].t > WINDOW) arr.shift();
  }

  /* ---------- 场景门控 ----------
     只在允许的场景里把分值抬起来；其余场景一律回落到 neutral。 */
  function gateAllow() {
    if (typeof view !== 'undefined' && view === 'title') return true;
    if (typeof panel !== 'undefined' && panel) return true;
    /* 游戏中：仅当选项已出现（玩家在做选择）时才算「可判断」场景 */
    try {
      var app = document.querySelector('#app') || document;
      var ch = app.querySelector('.choices.show');
      if (ch && ch.children.length) return true;
    } catch (e) {}
    return false;
  }
  function isReading() {
    try {
      if (typeof typer !== 'undefined' && typer.active) return true;
    } catch (e) {}
    return !gateAllow();
  }

  /* ---------- 事件采集 ---------- */
  function onMove(e) {
    if (!enabled) return;
    lastPointerType = e.pointerType || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents ? 'touch' : 'mouse');
    var t = now();
    var p = {
      t: t,
      x: e.clientX,
      y: e.clientY
    };
    var n = moves.length ? moves[moves.length - 1] : null;
    if (n) {
      /* 距离太近的噪声丢掉，省内存也省计算 */
      var dx = p.x - n.x,
        dy = p.y - n.y;
      if (dx * dx + dy * dy < 9) return;
      p.dx = dx;
      p.dy = dy;
    }
    moves.push(p);
    lastMoveAt = t;
    prune(moves, t);
  }
  function onDown(e) {
    if (!enabled || isReading()) return;
    var t = now();
    var el = e.target;
    var disabled = !!(el && el.closest && el.closest('[disabled],[aria-disabled="true"],.disabled'));
    var blank = !!(el && (el === document.body || el.tagName === 'HTML' || el.classList.contains('title-screen')));
    var edge = !!(el && el.closest && el.closest('button,a'));
    clicks.push({
      t: t,
      x: e.clientX,
      y: e.clientY,
      disabled: disabled,
      blank: blank,
      edge: edge
    });
    prune(clicks, t);
  }
  function onScroll() {
    if (!enabled || isReading()) return;
    var t = now();
    var dir = (window.scrollY || 0) >= (onScroll._y || 0) ? 1 : -1;
    if (dir !== onScroll._dir) scrolls.push({
      t: t,
      dir: dir
    });
    onScroll._dir = dir;
    onScroll._y = window.scrollY || 0;
    prune(scrolls, t);
  }
  function onHide() {
    if (document.hidden) setAway(true);else setAway(false);
  }
  function onOut() {
    setAway(true);
  }
  function onIn() {
    setAway(false);
  }
  function setAway(v) {
    if (away === v) return;
    away = v;
    if (v) {
      state = MOOD.AWAY;
      emit('away', true);
    } else {
      lastMoveAt = now();
      emit('away', false);
    }
  }

  /* ---------- 信号计算 ---------- */
  function signals(t) {
    prune(moves, t);
    prune(clicks, t);
    prune(scrolls, t);
    var s = {
      speed: 0,
      wiggle: 0,
      circle: 0,
      revisit: 0,
      rapid: 0,
      blank: 0,
      disabled: 0,
      edge: 0,
      scrollFlip: 0
    };

    /* 速度 + 抖动（相邻位移方向反转次数） */
    var recent = moves.filter(function (m) {
      return t - m.t <= 1500 && m.dx !== undefined;
    });
    if (recent.length > 1) {
      var dist = 0,
        flips = 0,
        prevSign = 0;
      for (var i = 1; i < recent.length; i++) {
        var dx = recent[i].dx,
          dy = recent[i].dy;
        dist += Math.sqrt(dx * dx + dy * dy);
        var sign = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : -1 : dy > 0 ? 1 : -1;
        if (prevSign && sign !== prevSign) flips++;
        prevSign = sign;
      }
      s.speed = dist / 1.5;
      s.wiggle = flips / recent.length;
    }

    /* 绕圈 / 折返：最近 8s 内位移方向的总翻转率 */
    var ms = moves.filter(function (m) {
      return m.dx !== undefined;
    });
    if (ms.length > 6) {
      var f = 0,
        ps = 0;
      for (var j = 1; j < ms.length; j++) {
        var sg = Math.abs(ms[j].dx) > Math.abs(ms[j].dy) ? ms[j].dx > 0 ? 1 : -1 : ms[j].dy > 0 ? 1 : -1;
        if (ps && sg !== ps) f++;
        ps = sg;
      }
      s.circle = f / ms.length * 0.6 + s.wiggle * 0.4;
    }

    /* 连点 / 点空白 / 点禁用 / 擦边点击（近 2s） */
    var cs = clicks.filter(function (c) {
      return t - c.t <= 2000;
    });
    if (cs.length >= 3) {
      var last = cs[cs.length - 1],
        near = 0;
      for (var k = 0; k < cs.length; k++) {
        if (Math.abs(cs[k].x - last.x) < 40 && Math.abs(cs[k].y - last.y) < 40) near++;
        if (cs[k].blank) s.blank++;
        if (cs[k].disabled) s.disabled++;
        if (cs[k].edge) s.edge++;
      }
      s.rapid = near;
    }

    /* 来回滚动（近 8s 翻转） */
    s.scrollFlip = scrolls.length;
    return s;
  }

  /* ---------- 判定（分场景）---------- */
  function judge(s) {
    /* 烦躁：狂点 / 连点 / 点禁用 / 点空白 / 快速抖动 */
    var frust = (s.rapid >= 3 ? 0.9 : s.rapid >= 2 ? 0.55 : 0) + s.disabled * 0.5 + s.blank * 0.35 + (s.wiggle > 0.55 && s.speed > 500 ? 0.7 : 0);
    /* 困惑：主要看鼠标轨迹——绕圈、悬停（低点击）、折返 */
    var conf = (s.circle > 0.42 ? 0.7 : 0) + (s.wiggle > 0.4 && s.rapid < 2 ? 0.4 : 0) + (s.edge === 0 && moves.length > 8 ? 0.15 : 0);
    /* 迷路：来回滚动 + 反复折返 + 很久没点 */
    var lost = (s.scrollFlip >= 3 ? 0.55 : 0) + (s.circle > 0.5 && clicks.length <= 1 ? 0.45 : 0) + (t_sinceClick(t_now()) > 12000 ? 0.3 : 0);
    return {
      frust: clamp(frust, 0, 1),
      conf: clamp(conf, 0, 1),
      lost: clamp(lost, 0, 1)
    };
  }
  function t_now() {
    return now();
  }
  function t_sinceClick(t) {
    return clicks.length ? t - clicks[clicks.length - 1].t : t - lastMoveAt;
  }

  /* 开关以存档设置为唯一真相源：设置面板改 mindRead 后，
     下一个 tick 自动同步，不必在各处手动 enable。 */
  function syncFromSettings() {
    var v = false;
    try {
      if (typeof S !== 'undefined' && S && S.settings) v = !!S.settings.mindRead;
    } catch (e) {}
    if (v !== enabled) {
      enabled = v;
      if (!enabled) {
        moves = [];
        clicks = [];
        scrolls = [];
        state = MOOD.NEUTRAL;
        score = 0.30;
        away = false;
        emit('state', state);
      }
    }
  }
  function tick() {
    syncFromSettings();
    if (!enabled) return;
    var t = now();
    if (away) return; // 离开态单独处理，不再算分值

    if (isReading()) {
      // 阅读态：强制中性，杜绝误报
      state = MOOD.NEUTRAL;
      score += (0.30 - score) * 0.25;
      return;
    }

    /* 长时间无操作（非阅读场景）：归为 away 候选，但先不弹提示 */
    if (t - lastMoveAt > 20000 && clicks.length === 0) {
      setAway(true);
      return;
    }
    var s = signals(t);
    var j = judge(s);
    var val = Math.max(j.frust, j.conf, j.lost);
    var kind = j.frust >= j.conf && j.frust >= j.lost ? MOOD.FRUSTRATED : j.conf >= j.lost ? MOOD.CONFUSED : MOOD.LOST;
    if (val < 0.32) {
      kind = MOOD.NEUTRAL;
      val = 0;
    }

    /* 滞回：上升快（0.35），回落慢（0.08），状态切换要连续两帧确认 */
    var prev = state;
    score += (val - score) * (val > score ? 0.35 : 0.08);
    if (kind !== prev && val > 0.45) {
      if (!tick._pending || tick._pending.k !== kind) {
        tick._pending = {
          k: kind,
          n: 1
        };
      } else {
        tick._pending.n++;
        if (tick._pending.n >= 2) {
          state = kind;
          tick._pending = null;
          emit('state', state);
        }
      }
    } else if (val < 0.25 && state !== MOOD.NEUTRAL) {
      if (!tick._pending || tick._pending.k !== MOOD.NEUTRAL) tick._pending = {
        k: MOOD.NEUTRAL,
        n: 1
      };else if (++tick._pending.n >= 3) {
        state = MOOD.NEUTRAL;
        tick._pending = null;
        emit('state', state);
      }
    }
  }
  function emit(type, value) {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](type, value, snapshot());
      } catch (e) {}
    }
  }
  function snapshot() {
    return {
      state: state,
      score: Number(score.toFixed(3)),
      away: away,
      enabled: enabled,
      scene: gateAllow() ? 'active' : 'reading'
    };
  }
  var tickTimer = 0;
  function syncTimer() {
    var want = enabled && !document.hidden;
    if (want && !tickTimer) {
      tickTimer = setInterval(tick, TICK);
    } else if (!want && tickTimer) {
      clearInterval(tickTimer);
      tickTimer = 0;
    }
  }

  /* ---------- 对外接口 ---------- */
  var NGMood = {
    MOOD: MOOD,
    enable: function enable(v) {
      /* 写回存档设置，让 tick 的同步逻辑成为唯一路径 */
      try {
        if (typeof S !== 'undefined' && S && S.settings) S.settings.mindRead = !!v;
      } catch (e) {}
      enabled = !!v;
      if (!enabled) {
        moves = [];
        clicks = [];
        scrolls = [];
        state = MOOD.NEUTRAL;
        score = 0.30;
        away = false;
        emit('state', state);
      }
      syncTimer();
      return enabled;
    },
    sync: function sync() {
      syncFromSettings();
      syncTimer();
    },
    isEnabled: function isEnabled() {
      return enabled;
    },
    get: snapshot,
    on: function on(fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
    reset: function reset() {
      moves = [];
      clicks = [];
      scrolls = [];
      state = MOOD.NEUTRAL;
      score = 0.30;
    }
  };
  window.NGMood = NGMood;

  /* 事件挂载：v16.2 改为懒启动计时器，未开启读心模式时零后台定时器唤醒 */
  document.addEventListener('pointermove', onMove, {
    passive: true
  });
  document.addEventListener('pointerdown', onDown, {
    passive: true
  });
  window.addEventListener('scroll', onScroll, {
    passive: true
  });
  document.addEventListener('visibilitychange', function () {
    onHide();
    syncTimer();
  }, {
    passive: true
  });
  document.addEventListener('mouseout', function (e) {
    if (enabled && !e.relatedTarget) onOut();
  });
  document.addEventListener('mouseover', function () {
    if (enabled) onIn();
  });
  window.addEventListener('blur', function () {
    if (enabled) setAway(true);
  });
  window.addEventListener('focus', function () {
    if (enabled) setAway(false);
  });
  setTimeout(function () {
    syncFromSettings();
    syncTimer();
  }, 1200);
})();
