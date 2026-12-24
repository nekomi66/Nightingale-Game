/* ng-es5 b3ce931002b81181 */
/* =========================================================
   《夜莺》启动页 · 开屏动画引擎
   js/splash.js  v3.0
   ---------------------------------------------------------
   只做一件事：把设计稿那一屏完整演完，等玩家亲手推开。

   ★ v3.0 修的两个问题
     1) 卡顿：v2.0 每帧重建 canvas 渐变与 shadowBlur、整屏 filter
        与 mix-blend-mode，弱机上 5–15fps。现在：
          · 软阴影改为「两道描边叠加」，不再用 shadowBlur
          · 渐变在 resize 时缓存，帧内只改 alpha
          · 星尘按暖/冷两遍绘制，不再逐点拼 rgba 字符串
          · 帧时间持续偏高时自动降档（星尘减半、声波去掉回声线）
     2) 播不完：v2.0 靠 JS 加 class 触发 CSS 过渡，慢机上首帧错过了
        就整段跳过。现在入场全是 CSS keyframes + fill-mode:both，
        元素一插进 DOM 就从 0 开始播，与 JS 时机无关。

   ★ v3.0 交互
     · 只有「推 门 而 入」按钮、Enter、空格 能离开
     · 没有自动跳转、没有「点空白处跳过」——玩家自己决定什么时候走

   对外：NGSplash.play(opts) / skip() / active() / words()
         NGSplash.variant()  →  'night' | 'rain'

   ★ v4.4 · 开屏分成两版
     A 版「夜空 · 提灯 · 低语」仍在本文件；
     B 版「雨夜 · 窗」在 js/splash-rain.js —— 一块起雾的玻璃，
     标题压在雾下面，玩家抹开雾、抹到门，入口才浮出来。
     本文件只负责挑选变体（play 开头几行）与转发 skip / active，
     两版各画各的，互不引用。
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- 低语 ---------------- */
  var WHISPERS_DESKTOP = [{
    t: '她只在第七夜唱歌',
    x: 7.5,
    y: 25,
    r: -2.2,
    s: 0
  }, {
    t: '不要回头',
    x: 83,
    y: 19.5,
    r: 1.6,
    s: 0
  }, {
    t: '井里有回声，却不属于你',
    x: 8.5,
    y: 57,
    r: -1.2,
    s: 1
  }, {
    t: '你听——',
    x: 87,
    y: 52,
    r: 2.4,
    s: 0
  }, {
    t: '羽毛落在地上，是红的',
    x: 17,
    y: 81,
    r: 1,
    s: 1
  }, {
    t: '这首歌没有结尾',
    x: 75,
    y: 77,
    r: -2,
    s: 0
  }, {
    t: '所有人都睡着，只有你醒着',
    x: 15.5,
    y: 38,
    r: 2.8,
    s: 1
  }, {
    t: '天亮之前',
    x: 88,
    y: 29,
    r: -1.6,
    s: 0
  }, {
    t: '如果你听见自己的名字',
    x: 29,
    y: 12.5,
    r: -1,
    s: 1
  }, {
    t: '不要答应',
    x: 66,
    y: 88,
    r: 1.8,
    s: 1
  }, {
    t: '别数台阶',
    x: 24,
    y: 68,
    r: -1.4,
    s: 0
  }, {
    t: '它在等天亮',
    x: 92,
    y: 73,
    r: 1.2,
    s: 1
  }, {
    t: '第一夜，你梦见自己在飞',
    x: 11,
    y: 14.5,
    r: 2,
    s: 1
  }, {
    t: '歌词只有一句',
    x: 44,
    y: 88.5,
    r: -1,
    s: 0
  }];
  var WHISPERS_MOBILE = [{
    t: '她只在第七夜唱歌',
    x: 27,
    y: 17,
    r: -2,
    s: 1
  }, {
    t: '不要回头',
    x: 74,
    y: 20,
    r: 1.6,
    s: 0
  }, {
    t: '你听——',
    x: 80,
    y: 79,
    r: 2,
    s: 0
  }, {
    t: '这首歌没有结尾',
    x: 30,
    y: 87,
    r: -2,
    s: 0
  }, {
    t: '天亮之前',
    x: 50,
    y: 8.5,
    r: -1,
    s: 1
  }, {
    t: '别数台阶',
    x: 22,
    y: 66,
    r: -1.4,
    s: 1
  }];

  /* v2.0 · BUG-MOT-03：reduced 改成惰性查询（原来是 IIFE 加载时抓一次常量）。
     splash.js 排在 js/motion.js 前面加载，旧写法抓常量时动效层还没在场，
     玩家的四档选择根本来不及生效 —— 「系统开减少动态 + 设置里选完整」时
     启动页照样被掐掉。现在到 play() 才问：
       动效层在位 → 听它的（NGMotion.reduce 已含系统 + 手动档位）
       不在位     → 才退回系统媒体查询 */
  function systemReduced() {
    try {
      if (window.NGMotion && typeof window.NGMotion.reduce !== 'undefined') return !!window.NGMotion.reduce;
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }
  function touchDevice() {
    try {
      return !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
    } catch (e) {
      return 'ontouchstart' in window;
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[c];
    });
  }
  var root = null,
    raf = 0,
    alive = false,
    out = false,
    opts = {};
  var timers = [],
    listeners = [],
    ctxRef = null;
  var currentVariant = 'night';
  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }
  function on(target, type, fn, opt) {
    target.addEventListener(type, fn, opt);
    listeners.push([target, type, fn, opt]);
  }

  /* =========================================================
     1 · DOM
     ========================================================= */
  function markup(o) {
    var chars = String(o.title || '夜莺').split('');
    var titleHTML = chars.map(function (ch) {
      return '<span>' + esc(ch) + '</span>';
    }).join('');
    /* 两段文字之间只放一个分隔符（旧写法把 '/' 本身也当成一段，会出现「//」） */
    var bl = (o.cornerBL || ['夜　莺', '一 部 文 字 游 戏']).map(function (t) {
      return '<span>' + esc(t) + '</span>';
    }).join('<span class="spl-sep">/</span>');
    var tr = (o.cornerTR || ['VOL. 0', 'PROLOGUE']).map(function (t) {
      return '<span>' + esc(t) + '</span>';
    }).join('<span class="spl-sep">—</span>');
    return '' + '<div class="spl-world" id="splWorld">' + '<i class="spl-sky" aria-hidden="true"></i>' + '<i class="spl-fog spl-fog-a" aria-hidden="true"></i>' + '<i class="spl-fog spl-fog-b" aria-hidden="true"></i>' + '<i class="spl-halo" aria-hidden="true"></i>' + '<canvas class="spl-dust" id="splDust" aria-hidden="true"></canvas>' + '<div class="spl-whispers" id="splWhispers" aria-hidden="true"></div>' + '<main class="spl-veil" id="splVeil">' + '<h1 class="spl-title" id="splTitle" aria-label="' + esc(o.title || '夜莺') + '">' + titleHTML + '</h1>' + '<div class="spl-en">' + esc(o.subtitle || 'N I G H T I N G A L E') + '</div>' + '<canvas class="spl-wave" id="splWave" aria-hidden="true"></canvas>' + '<p class="spl-tagline">' + esc(o.tagline || '在所有人都睡着的时辰，故事才刚刚开始。') + '</p>' + '<button type="button" class="spl-enter" id="splEnter">' + '推 门 而 入' + '<i class="spl-enter-sheen" aria-hidden="true"></i>' + '<i class="spl-enter-tick tl" aria-hidden="true"></i>' + '<i class="spl-enter-tick br" aria-hidden="true"></i>' + '</button>' + '<div class="spl-hint" id="splHint"><span class="spl-hint-pulse">' + esc(o.hint || '移 动 光 标 · 照 亮 夜 色') + '</span></div>' + '</main>' + '<i class="spl-lamp" id="splLamp" aria-hidden="true"></i>' + '<i class="spl-vignette" aria-hidden="true"></i>' + '<i class="spl-grain" aria-hidden="true"></i>' + '</div>' + '<div class="spl-corner bl" aria-hidden="true">' + bl + '</div>' + '<div class="spl-corner tr" aria-hidden="true">' + tr + '</div>' + '<button type="button" class="spl-sound" id="splSound" aria-label="环境音开关" aria-pressed="' + (o.soundOn ? 'true' : 'false') + '"><i class="spl-dot"></i><span id="splSoundTxt">' + (o.soundOn ? '声 · 开' : '声 · 关') + '</span></button>' + '<div class="spl-bloom" aria-hidden="true"><i class="seam"></i><i class="flash"></i></div>';
  }

  /* =========================================================
     2 · 星尘（暖 / 冷两遍绘制，避免逐点拼字符串）
     ========================================================= */
  function makeDust(cv) {
    var g = cv.getContext('2d');
    var dpr = 1,
      W = 0,
      H = 0,
      motes = [],
      live = 0;
    function build() {
      var n = window.innerWidth < 720 ? 44 : 70;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = [];
      for (var i = 0; i < n; i++) {
        motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 0.35 + Math.random() * 1.1,
          drift: 0.2 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          speed: 0.16 + Math.random() * 0.5,
          warm: Math.random() < 0.3
        });
      }
      live = n;
    }
    build();

    /* 降档：只画前 live 个（不重建；一次降到底，避免来回抖） */
    function degrade() {
      live = Math.max(16, Math.floor(live * 0.55));
    }
    function draw(t, dt, lamp) {
      if (!W || !H) return;
      g.clearRect(0, 0, W, H);
      var radius2 = 240 * 240;

      /* 两遍：先冷后暖。每遍只设一次 fillStyle，逐点只改 globalAlpha。 */
      for (var pass = 0; pass < 2; pass++) {
        var warm = pass === 1;
        g.fillStyle = warm ? 'rgb(244,214,166)' : 'rgb(214,228,246)';
        for (var i = 0; i < live; i++) {
          var m = motes[i];
          if (m.warm !== warm) continue;
          m.y -= m.speed * 0.000042 * dt;
          if (m.y < -0.04) {
            m.y = 1.04;
            m.x = Math.random();
          }
          var sway = Math.sin(t * 0.00032 * m.drift + m.phase) * 0.0042;
          var px = (m.x + sway) * W,
            py = m.y * H;

          /* 光扫过时，空气里的尘埃会更亮一点 */
          var near = 0;
          if (lamp) {
            var dx = px - lamp.x,
              dy = py - lamp.y;
            var d2 = dx * dx + dy * dy;
            if (d2 < radius2) {
              var f = 1 - d2 / radius2;
              near = f * f * 0.5;
            }
          }
          var tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.00052 * m.drift + m.phase));
          var a = (warm ? 0.14 + tw * 0.34 : 0.09 + tw * 0.26) + near;
          g.globalAlpha = Math.min(1, a);
          g.beginPath();
          g.arc(px, py, m.r * (1 + near * 1.4), 0, 6.2832);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    }
    return {
      build: build,
      draw: draw,
      degrade: degrade
    };
  }

  /* =========================================================
     3 · 声波（渐变缓存 + 双描边代替 shadowBlur）
     ========================================================= */
  function makeWave(cv) {
    var g = cv.getContext('2d');
    var W = 0,
      H = 0,
      grad = null,
      echo = true;
    function size() {
      var rect = cv.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = rect.width;
      H = rect.height;
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      grad = null;
      if (W > 0) {
        grad = g.createLinearGradient(0, 0, W, 0);
        grad.addColorStop(0, 'rgba(216,184,122,0)');
        grad.addColorStop(0.16, 'rgba(228,196,146,.42)');
        grad.addColorStop(0.5, 'rgba(248,226,184,.95)');
        grad.addColorStop(0.84, 'rgba(228,196,146,.42)');
        grad.addColorStop(1, 'rgba(216,184,122,0)');
      }
    }
    size();
    function point(nx, t, amp) {
      var env = Math.pow(Math.sin(Math.PI * nx), 1.45);
      return Math.sin(nx * 13 - t * 0.0011) * amp * env + Math.sin(nx * 5.7 + t * 0.0007) * amp * 0.6 * env + Math.sin(nx * 28 - t * 0.0019) * amp * 0.1 * env;
    }
    function trace(t, amp, dy) {
      g.beginPath();
      for (var x = 0; x <= W; x += 3) {
        var y = H / 2 + point(x / W, t, amp) + dy;
        if (x === 0) g.moveTo(x, y);else g.lineTo(x, y);
      }
      g.stroke();
    }
    function draw(t, voice, quality) {
      if (!W || !H || !grad) return;
      g.clearRect(0, 0, W, H);
      var breath = 0.5 + 0.5 * Math.sin(t * 0.00042);
      var amp = H * 0.29 * (0.45 + 0.55 * breath) * (1 + (voice || 0) * 0.9);
      g.lineCap = 'round';
      if (echo) {
        g.strokeStyle = 'rgba(240,214,166,.18)';
        g.lineWidth = 0.8;
        trace(t * 0.92 + 900, amp * 0.86, -6);
      }

      /* 光晕：两道低透明度粗描边，比 shadowBlur 便宜一个数量级 */
      g.strokeStyle = 'rgba(244,210,156,.10)';
      g.lineWidth = quality ? 5 : 4;
      trace(t, amp, 0);
      g.strokeStyle = 'rgba(244,210,156,.18)';
      g.lineWidth = quality ? 2.6 : 2.2;
      trace(t, amp, 0);
      g.strokeStyle = grad;
      g.lineWidth = 1.5;
      trace(t, amp, 0);
    }
    return {
      size: size,
      draw: draw,
      degrade: function degrade() {
        echo = false;
      }
    };
  }

  /* =========================================================
     0.5 · 变体选择
     ---------------------------------------------------------
     开屏现在有两版，每次冷启动换一版：
       night  js/splash.js       夜空 / 提灯 / 低语 / 推门而入（A 版）
       rain   js/splash-rain.js  雨夜窗 / 起雾的玻璃 / 抹开才有门（B 版）
      优先级（高 → 低）：
       1) NGSplash.play({ variant })   调用方指定
       2) ?splash=rain / ?splash=night  —— 给 QA 与「想再看一次 B 版」用
       3) 随机 —— 并且刻意避开上一次那一版：连续两次看到同一屏，
          就不像「两种随机」而像「只有一种」了
     ========================================================= */
  function pickVariant(o) {
    var v = o && o.variant;
    if (v !== 'rain' && v !== 'night') {
      try {
        var m = String(location.search).match(/[?&]splash=(rain|night)\b/);
        v = m ? m[1] : '';
      } catch (e) {
        v = '';
      }
    }
    if (v !== 'rain' && v !== 'night') {
      /* 记住「上一次看到的是哪一版」：localStorage 跨标签页/跨次打开都有效，
         file:// 或隐私模式下不可用时退到 sessionStorage */
      var last = '';
      try {
        last = window.localStorage.getItem('ng.splash.variant') || '';
      } catch (e) {
        try {
          last = sessionStorage.getItem('ng.splash.variant') || '';
        } catch (e2) {}
      }
      v = Math.random() < 0.5 ? 'rain' : 'night';
      if (v === last) v = v === 'rain' ? 'night' : 'rain';
    }
    try {
      window.localStorage.setItem('ng.splash.variant', v);
    } catch (e) {
      try {
        sessionStorage.setItem('ng.splash.variant', v);
      } catch (e2) {}
    }
    return v;
  }

  /* =========================================================
     4 · 播放
     ========================================================= */
  function play(o) {
    opts = o || {};
    if (systemReduced() || !document.body) {
      if (opts.onEnter) {
        try {
          opts.onEnter();
        } catch (e) {}
      }
      if (opts.onDone) {
        try {
          opts.onDone();
        } catch (e) {}
      }
      return false;
    }
    if (root) return true;

    /* ---- B 版：整个交给 js/splash-rain.js（它自己的 DOM / 循环 / 退场） ---- */
    currentVariant = pickVariant(opts);
    if (currentVariant === 'rain' && window.NGSplashRain && typeof window.NGSplashRain.play === 'function') {
      return window.NGSplashRain.play(opts);
    }
    currentVariant = 'night';
    root = document.createElement('div');
    root.id = 'splash';
    root.setAttribute('aria-hidden', 'false');
    root.innerHTML = markup(opts);
    document.body.appendChild(root);

    /* v4.1：标题按可用宽度自适应 —— 字数一多（三个字以上）就不会
       再顶出屏幕；溢出时那块渐变字层会持续重绘，手机上表现为闪烁。
       fitTitle 由 js/core/01-foundation.js 提供，缺失时静默跳过。 */
    try {
      if (typeof window.fitTitle === 'function') {
        window.fitTitle(root.querySelector('.spl-title'), {
          min: 40
        });
      }
    } catch (e) {}
    alive = true;
    out = false;
    var dust = makeDust(root.querySelector('#splDust'));
    var wave = makeWave(root.querySelector('#splWave'));
    var lampEl = root.querySelector('#splLamp');
    var wHost = root.querySelector('#splWhispers');
    var touch = touchDevice();
    var hintEl = root.querySelector('#splHint');
    if (touch) hintEl.innerHTML = '<span class="spl-hint-pulse">点 亮 夜 色</span>';

    /* ---- 低语 ---- */
    var list = window.innerWidth < 720 ? WHISPERS_MOBILE : WHISPERS_DESKTOP;
    wHost.innerHTML = list.map(function (w, i) {
      return '<span class="spl-w' + (w.s ? ' small' : '') + '" data-w="' + i + '"' + ' style="left:' + w.x + '%;top:' + w.y + '%;--rot:' + w.r + 'deg">' + esc(w.t) + '</span>';
    }).join('');
    var wEls = Array.prototype.slice.call(wHost.querySelectorAll('.spl-w'));
    var wPos = wEls.map(function (el) {
      return {
        x: 0,
        y: 0,
        base: el.classList.contains('small') ? 0.82 : 1,
        off: false,
        flick: 0,
        last: -1
      };
    });
    var intro = wEls.map(function () {
      return 0;
    });
    function measure() {
      for (var i = 0; i < wEls.length; i++) {
        var el = wEls[i];
        wPos[i].off = el.offsetParent === null;
        var r = el.getBoundingClientRect();
        wPos[i].x = r.left + r.width / 2;
        wPos[i].y = r.top + r.height / 2;
      }
    }
    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        measure();
        wave.size();
      });
    }

    /* ---- 提灯 ---- */
    var pointer = {
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.46
    };
    var cur = {
      x: pointer.x,
      y: pointer.y
    };
    var lastMove = -1e9,
      moved = false;
    function onMove(e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      lastMove = performance.now();
      moved = true;
    }
    on(window, 'pointermove', onMove, {
      passive: true
    });
    on(window, 'pointerdown', onMove, {
      passive: true
    });
    function autoTarget(t) {
      var cx = window.innerWidth * 0.5,
        cy = window.innerHeight * 0.47;
      var portrait = window.innerWidth < 720;
      var rx = portrait ? window.innerWidth * 0.36 : Math.min(window.innerWidth * 0.27, 340);
      var ry = portrait ? window.innerHeight * 0.32 : Math.min(window.innerHeight * 0.23, 200);
      return {
        x: cx + Math.sin(t * 0.000195) * rx + Math.sin(t * 0.000067 + 2.1) * rx * 0.42,
        y: cy + Math.cos(t * 0.000152 + 0.7) * ry + Math.sin(t * 0.000091) * ry * 0.3
      };
    }
    var flick = {
      idx: -1,
      start: 0,
      dur: 0,
      next: 0
    };
    function tickFlicker(t) {
      if (flick.idx < 0) {
        if (!flick.next) flick.next = t + 2600;
        if (t >= flick.next) {
          var pool = [];
          for (var i = 0; i < wPos.length; i++) if (!wPos[i].off) pool.push(i);
          if (!pool.length) return;
          flick.idx = pool[Math.floor(Math.random() * pool.length)];
          flick.start = t;
          flick.dur = 2600 + Math.random() * 1800;
        }
        return;
      }
      var p = (t - flick.start) / flick.dur;
      if (p >= 1) {
        wPos[flick.idx].flick = 0;
        flick.idx = -1;
        flick.next = t + 3600 + Math.random() * 5200;
        return;
      }
      var env = p < 0.25 ? p / 0.25 : p > 0.7 ? (1 - p) / 0.3 : 1;
      wPos[flick.idx].flick = env * 0.5;
    }

    /* ---- 单帧循环 ---- */
    var last = performance.now(),
      voice = 0;
    var introT0 = performance.now() + 1500;
    var slow = 16,
      degraded = false;
    function frame(t) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      var dt = Math.min(t - last, 48);
      last = t;

      /* 自适应降档：帧时间持续偏高就减负一次 */
      if (!degraded) {
        slow = slow * 0.94 + dt * 0.06;
        if (slow > 26) {
          dust.degrade();
          wave.degrade();
          degraded = true;
        }
      }
      var tx, ty;
      if (!moved || performance.now() - lastMove > 2600) {
        var a = autoTarget(t);
        tx = a.x;
        ty = a.y;
      } else {
        tx = pointer.x;
        ty = pointer.y;
      }
      var k = Math.min(1 - Math.pow(0.0015, dt / 1000), 0.16);
      cur.x += (tx - cur.x) * k;
      cur.y += (ty - cur.y) * k;
      lampEl.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0)';
      var radius = Math.max(135, Math.min(Math.min(window.innerWidth, window.innerHeight) * 0.35, 310));
      var r2 = radius * radius;
      var tIntro = t - introT0;
      for (var i = 0; i < wEls.length; i++) {
        if (wPos[i].off) continue;
        var dx = wPos[i].x - cur.x,
          dy = wPos[i].y - cur.y;
        var d2 = dx * dx + dy * dy;
        var o = 0;
        if (d2 < r2) {
          var f = 1 - d2 / r2;
          o = Math.pow(f, 1.5) * 1.15 * wPos[i].base;
        }
        var p = (tIntro - i * 190) / 430;
        intro[i] = p < 0 || p > 2 ? 0 : (p <= 1 ? p : 2 - p) * 0.5;
        var o2 = Math.max(o, intro[i], wPos[i].flick);
        /* 差异小于 1.2% 就不写 DOM：省下大量无意义的样式失效 */
        if (Math.abs(o2 - wPos[i].last) > 0.012) {
          wEls[i].style.opacity = o2 > 0.004 ? o2.toFixed(3) : '0';
          wPos[i].last = o2;
        }
      }
      tickFlicker(t);
      dust.draw(t, dt, cur);
      wave.draw(t, voice, !degraded);
      if (voice > 0) voice = Math.max(0, voice - dt / 700);
    }
    raf = requestAnimationFrame(frame);

    /* ---- 尺寸变化 ---- */
    var rt = 0;
    on(window, 'resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        dust.build();
        wave.size();
        measure();
        /* v4.1：转屏后重新按新宽度收一次标题字号 */
        try {
          if (typeof window.fitTitle === 'function') {
            window.fitTitle(root.querySelector('.spl-title'), {
              min: 40
            });
          }
        } catch (e) {}
      }, 200);
    });

    /* ---- 切后台：停帧 ---- */
    on(document, 'visibilitychange', function () {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (alive && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });

    /* ---- 声音开关 ---- */
    var sBtn = root.querySelector('#splSound');
    var sTxt = root.querySelector('#splSoundTxt');
    var sOn = !!opts.soundOn;
    function paintSound() {
      sBtn.setAttribute('aria-pressed', sOn ? 'true' : 'false');
      sTxt.textContent = sOn ? '声 · 开' : '声 · 关';
    }
    on(sBtn, 'click', function (e) {
      e.stopPropagation();
      sOn = !sOn;
      paintSound();
      if (opts.onToggleSound) {
        try {
          opts.onToggleSound(sOn);
        } catch (err) {}
      }
    });

    /* ---- 退场：只有玩家亲手推门 ---- */
    var enterBtn = root.querySelector('#splEnter');
    function beginOut() {
      if (out || !alive) return;
      out = true;
      alive = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      timers.forEach(function (id) {
        clearTimeout(id);
      });
      timers.length = 0;
      listeners.forEach(function (l) {
        l[0].removeEventListener(l[1], l[2], l[3]);
      });
      listeners.length = 0;

      /* 先断交互，但不立刻挂 .leaving —— 让开屏标题多留 300ms，
         与主界面标题的入场（0.55s 起）接上，中间不留「空屏」。 */
      root.style.pointerEvents = 'none';
      voice = 1;

      /* ---------------------------------------------------------
         v3.3 · 退场重做：白光必须在开屏层**外面**
         ---------------------------------------------------------
         上一版把白光留在 #splash 里，又让整层 opacity 淡到 0 ——
         两个不透明层就这么交叉溶解了 1.5 秒：开屏还没退完，
         主界面已经透出来，观众看到的是「两层叠在一起」，
         等幕布摘掉的那一刻又「跳」一下。
          现在的顺序（每一段都有东西遮着，观众看不到任何切换）：
           0ms    光缝从门里炸开（开屏层内部，天空还在）
           170ms  白光层从 0 升到 0.92（它在开屏层之上，独立一层）
           520ms  白光最亮 → 切主界面 + 把开屏层瞬时摘掉（被白光完全盖住）
           520ms  白光开始退，1.35s 散尽 → 主界面从光里浮出来
           1900ms 移除白光层
         --------------------------------------------------------- */
      later(function () {
        if (root) root.classList.add('blooming');
      }, 90);

      /* v2.0 · 换屏：先让主界面时间线起跑，再让开屏整层退场
         ---------------------------------------------------------
         旧版：520ms 时把开屏层 display:none 一拍摘掉，靠 92% 纯白盖住 ——
         同一帧里既闪一下白，边缘的雾 / 星尘又「跳」一下。
          新顺序（全程约 0.7s，没有硬切，也没有白闪）：
           0ms    主界面时间线起跑（元素先落到 opacity:0，观众看不见）
           90ms   门缝炸开
           130ms  暖色灯焰升起（峰值只有 0.36，只亮画面中央）
           210ms  开屏整层开始淡出（0.5s）
           700ms  开屏层摘除，灯焰回落
         开屏标题自己先淡（.leaving .spl-veil 0.35s），所以不会出现
         「两层标题叠在一起」的重影。 */
      fireEnter();
      var light = makeLight();
      later(function () {
        light.classList.add('on');
      }, 140);

      /* 开屏标题 300ms 后才开始淡（0.35s），主界面标题 0.55s 起 —— 两段接得上 */
      later(function () {
        if (root) root.classList.add('leaving');
      }, 300);
      later(function () {
        if (root) root.classList.add('dimming');
      }, 400);
      later(function () {
        light.classList.remove('on');
        light.classList.add('off');
      }, 520);
      later(function () {
        if (root) root.style.display = 'none';
      }, 1000);
      later(destroy, 1800);
    }

    /* 白光层：body 直属，z-index 高于开屏层，也高于主界面 */
    function makeLight() {
      var el = document.getElementById('splLight');
      if (!el) {
        el = document.createElement('div');
        el.id = 'splLight';
        el.setAttribute('aria-hidden', 'true');
        document.body.appendChild(el);
      }
      return el;
    }
    function destroy() {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null;
      ctxRef = null;
      var light = document.getElementById('splLight');
      if (light && light.parentNode) light.parentNode.removeChild(light);
      if (opts.onDone) {
        try {
          opts.onDone();
        } catch (e) {}
      }
    }
    on(enterBtn, 'click', function (e) {
      e.stopPropagation();
      beginOut();
    });

    /* 键盘：Enter / 空格 等于按下这颗按钮（Esc 不再算跳过，免得手滑） */
    on(document, 'keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (document.activeElement === sBtn) return;
      e.preventDefault();
      beginOut();
    }, true);
    ctxRef = {
      beginOut: beginOut
    };
    return true;
  }
  function skip() {
    if (ctxRef && ctxRef.beginOut) ctxRef.beginOut();else if (window.NGSplashRain && window.NGSplashRain.active()) window.NGSplashRain.skip();
    /* v9.0 · 兜底：play() 还没把 ctxRef 挂上就有人按跳过（自动化 / 连点），
       旧代码这里什么都不做 —— 开屏会自己跑完，但主界面的入场时间线
       要等到那一刻才起跑，中间几秒是一屏「看得见、点不着」的标题。
       现在直接把开屏摘掉并把入场放出去。 */else if (root) {
      fireEnter();
      root.style.display = 'none';
      if (opts.onDone) {
        try {
          opts.onDone();
        } catch (e) {}
      }
    }
  }

  /* v9.0 · onEnter 只放一次：自动退场与手动跳过可能同时走到这里 */
  var enterFired = false;
  function fireEnter() {
    if (enterFired) return;
    enterFired = true;
    if (opts.onEnter) {
      try {
        opts.onEnter();
      } catch (e) {}
    }
  }
  window.NGSplash = {
    play: play,
    skip: skip,
    active: function active() {
      return !!(root || window.NGSplashRain && window.NGSplashRain.active());
    },
    variant: function variant() {
      return currentVariant;
    },
    words: function words() {
      if (currentVariant === 'rain') return 0; /* B 版没有低语 */
      return (window.innerWidth < 720 ? WHISPERS_MOBILE : WHISPERS_DESKTOP).length;
    },
    reduced: function reduced() {
      return systemReduced();
    }
  };
})();
