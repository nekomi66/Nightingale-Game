/* ng-es5 1afe4ba83162521d */
/* =========================================================
   存档 · 3D 磨砂玻璃垂直轮盘（外置实现）
   js/saves.js
   ---------------------------------------------------------
   index.html 里只留两处接口：
        NGSaves.html(cards, tab)            → 产出轮盘 HTML
        mountSaveWheel() → NGSaves.mount()  → 挂载 / 接管
   其余（3D 轮盘、滑动、点击载入、震动）全在这个文件里。

   依赖：js/vendor/swiper-bundle.min.js（Swiper 11，本地离线）
   ---------------------------------------------------------
   mount(root, options) 的 options：
        onSwitch(slotId)   切换/载入存档（index.html 接自己的 switchSlot）
        onPass(realIndex)  轮盘「经过」一张卡（v1.7：与轻震同点，index.html 接 sfx('wheel')）
        isCurrent(slotId)  判断是不是当前档
        toast(msg)         提示
        vibrate(kind)      震动：'tick' 轻 / 'strong' 重
        onIssue(code)      v1.8：点了「灰色失败占位牌」→ 直达诊断中心（不切档）
   ========================================================= */
(function () {
  'use strict';

  var inst = null;
  var wheel = null;
  var opts = {};
  var settleTimer = 0;

  /* 按下时的状态：用来区分「点侧边卡把它转到中间」和「点居中卡载入」 */
  var press = {
    card: null,
    active: false,
    moved: false
  };
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /* v2.0 · BUG-MOT-03：与 index.html 的 motionReduced() 同口径 ——
     动效层在位就以它的档位为权威（玩家选 full/soft 要盖过系统偏好），
     只有动效层整个缺失时才自己问系统。 */
  function reduced() {
    try {
      if (window.NGMotion) return !!window.NGMotion.reduce;
    } catch (e) {}
    return !!(mq && mq.matches);
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /* 存档时间：不依赖 index.html 的 formatTime，模块自带一份 */
  function fmtTime(t) {
    if (!t) return '从未保存';
    var d = new Date(t);
    var diff = Date.now() - t;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + ' 天前';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function toast(msg) {
    try {
      if (opts.toast) opts.toast(msg);
    } catch (e) {}
  }
  function vibrate(kind) {
    try {
      if (opts.vibrate) opts.vibrate(kind || 'tick');
    } catch (e) {}
  }

  /* =======================================================
     1. 静态 HTML
     ======================================================= */
  function cardHTML(c, i, total) {
    var isSlot = c.kind === 'slot';
    var meta;
    var bar = '';
    var broken = !!c.broken;
    if (broken) {
      /* v1.8：灰色失败占位牌 —— 不显示进度（本来也没有），只告诉玩家「点它看原因」 */
      meta = "<span class=\"save-broken__hint\">\u672A \u52A0 \u8F7D \xB7 \u70B9 \u6B64 \u770B \u539F \u56E0</span>";
    } else if (c.summary) {
      var pct = c.summary.totalMem ? Math.round(Math.min(1, c.summary.mem / c.summary.totalMem) * 100) : 0;
      meta = "\n        <span>\u56DE\u5FC6 <b>".concat(c.summary.mem, "/").concat(c.summary.totalMem, "</b></span>\n        <span>\u6210\u5C31 <b>").concat(c.summary.ach, "</b></span>\n        <span>").concat(fmtTime(c.summary.time), "</span>");
      bar = "<div class=\"save-card__bar\"><span style=\"--p:".concat(pct, "%\"></span></div>");
    } else {
      meta = "<span class=\"is-dim\">\u672A \u4FDD \u5B58 \u4EFB \u4F55 \u8FDB \u5EA6</span>";
    }
    var cls = ['save-card', c.active ? 'is-current' : '', c.missing ? 'is-missing' : '', broken ? 'is-broken' : '', isSlot ? '' : 'is-flavor'].filter(Boolean).join(' ');
    var attrs = ['data-real="' + i + '"', isSlot ? 'data-kind="slot" data-slot="' + c.slotId + '"' : 'data-kind="flavor"', broken ? 'data-issue="' + (c.issueCode || 'STORY_MISSING') + '"' : ''].filter(Boolean).join(' ');
    return "\n    <div class=\"swiper-slide\">\n      <article class=\"".concat(cls, "\" ").concat(attrs, ">\n        <span class=\"save-card__no\">").concat(pad(i + 1), " / ").concat(pad(total), "</span>\n        <div class=\"save-card__mark\">").concat(c.missing && !isSlot ? '·' : c.symbol || '·', "</div>\n        <div class=\"save-card__body\">\n          <h3 class=\"save-card__title\">").concat(c.title, "</h3>\n          ").concat(c.tagline ? "<p class=\"save-card__tagline\">".concat(c.tagline, "</p>") : '', "\n          ").concat(c.summary && c.summary.line ? "<p class=\"save-card__line\">\u4F60 \u505C \u5728 \u300C".concat(c.summary.line, "\u300D</p>") : '', "\n          ").concat(broken ? "<p class=\"save-card__broken\">".concat(c.brokenReason || '这 个 文 件 没 加 载 出 来', "</p>") : '', "\n          ").concat(c.note ? "<p class=\"save-card__note\">".concat(c.note, "</p>") : '', "\n          <div class=\"save-card__meta\">").concat(meta, "</div>\n          ").concat(bar, "\n        </div>\n        ").concat(c.active ? '<span class="save-card__badge">当 前</span>' : '', "\n      </article>\n    </div>");
  }
  function html(cards, tab) {
    cards = cards || [];
    if (!cards.length) return '';
    return "\n    <div class=\"save-wheel\" data-tab=\"".concat(tab || 'memory', "\">\n      <div class=\"save-wheel__stage\">\n        <div class=\"swiper save-wheel__swiper\">\n          <div class=\"swiper-wrapper\">").concat(cards.map(function (c, i) {
      return cardHTML(c, i, cards.length);
    }).join(''), "</div>\n        </div>\n      </div>\n      <div class=\"save-wheel__foot\">\n        <span class=\"save-wheel__idx\"><b data-sw-index>01</b><i>/</i><span>").concat(pad(cards.length), "</span></span>\n        <span class=\"save-wheel__hint\">\u6ED1 \u52A8 \xB7 \u6EDA \u8F6E \xB7 \u4E0A \u4E0B \u952E \u5207 \u6362</span>\n      </div>\n    </div>");
  }

  /* =======================================================
     2. 运动中 / 静止
     ======================================================= */
  function moving() {
    if (!wheel) return;
    clearTimeout(settleTimer);
    wheel.classList.add('is-moving');
    settleTimer = setTimeout(function () {
      if (!inst || !inst.animating) wheel.classList.remove('is-moving');
    }, 900);
  }
  function settle() {
    if (!wheel) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(function () {
      if (wheel) wheel.classList.remove('is-moving');
    }, 90);
  }

  /* =======================================================
     3. 当前卡（页码 / 可点击标记）
     ======================================================= */
  function sync() {
    if (!inst || !inst.el || !wheel) return;

    /* loop 关闭时 Swiper 不维护 realIndex，退回 activeIndex */
    var real = typeof inst.realIndex === 'number' ? inst.realIndex : inst.activeIndex || 0;

    /* v1.7（BUG-04）：删掉 is-active class 切换 —— css/saves.css 里没有
       .save-card.is-active 规则，激活样式实际由 .swiper-slide-active .save-card
       承担；两套激活语义并存只是死代码 + 维护地雷。data-real 页码属性保留不动。 */
    var idxEl = wheel.querySelector('[data-sw-index]');
    if (idxEl) idxEl.textContent = pad(real + 1);
    auditHit();
  }

  /* =======================================================
     3.5 · 命中自检（v4.6）
     -------------------------------------------------------
     诊断中心最想知道的一件事：这些卡「点得到吗」。
     面板关掉之后元素就没了，所以每次停稳都测一遍，把结果
     留在 window.NGWheelHealth 里 —— 玩家截图发过来时，
     诊断中心能直接显示「上次打开轮盘时，5 张卡里 2 张点不动」。
     只读几何，不改 DOM、不触发重排（getBoundingClientRect 已被
     Swiper 自己频繁调用，成本可忽略）。
     ======================================================= */
  function auditHit() {
    if (!wheel) return;
    try {
      var cards = wheel.querySelectorAll('.save-card');
      var out = {
        at: Date.now(),
        total: 0,
        ok: 0,
        dead: [],
        side: 0,
        flat: 0
      };
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var r = c.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) {
          out.flat++;
          continue;
        }
        var cx = Math.round(r.x + r.width / 2),
          cy = Math.round(r.y + r.height / 2);
        var stack = null;
        try {
          stack = document.elementsFromPoint(cx, cy);
        } catch (e) {
          stack = null;
        }
        var hit = null;
        if (stack) {
          for (var j = 0; j < stack.length; j++) {
            var k = stack[j] && stack[j].closest ? stack[j].closest('.save-card') : null;
            if (k) {
              hit = k;
              break;
            }
          }
        }
        var slide = c.closest ? c.closest('.swiper-slide') : null;
        var active = !!(slide && slide.classList.contains('swiper-slide-active'));
        if (active) {
          /* 只有「居中卡点得中」才算数：侧边卡本来就互相叠着，
             拿它做命中判定只会制造噪音。 */
          out.total++;
          if (hit === c) out.ok++;else out.dead.push(c.getAttribute('data-slot') || '?');
        } else {
          out.side++;
        }
      }
      window.NGWheelHealth = out;
    } catch (e) {}
  }

  /* =======================================================
     4. 点击：只有「按下时就已经居中」的卡才算载入
        （否则 Swiper 会把侧边卡转到中间，那一下不能顺带切换）
     ======================================================= */
  /* v4.6 · BUG-WHEEL-HIT：「第 4/5 张卡点不动」
     ---------------------------------------------------------
     Swiper 用 translate3d 把 slide 挪到舞台中间，舞台是 overflow:hidden +
     mask 的 3D 上下文。Chrome 在合成层上做 hit-test 时，靠后的 slide
     （布局位置已经在舞台裁剪区之外的那几张）会把 pointerdown 判给自己
     的父级 .swiper-wrapper —— 于是 e.target 是 wrapper，
     closest('.save-card') 返回 null，press.card 恒空，点击被 onClick
     里的 `if (!ok) return` 静默吞掉：不报错、不提示、卡也不切。
     只剩前 3 张能用，而新加的故事永远排在最后一张 —— 正是玩家反馈的
     「新存档切不了」。
     兜底：closest 拿不到，就用坐标反查（elementsFromPoint 走的是视觉
     几何，不受合成层偏移影响），从命中的元素栈里往上找卡。 */
  function cardAt(x, y) {
    if (typeof x !== 'number' || typeof y !== 'number') return null;
    var stack = null;
    try {
      stack = document.elementsFromPoint(x, y);
    } catch (e) {
      stack = null;
    }
    if (!stack || !stack.length) return null;
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (!el || !el.closest) continue;
      var c = el.closest('.save-card');
      if (c) return c;
    }
    return null;
  }
  function cardOf(target, x, y) {
    var c = target && target.closest ? target.closest('.save-card') : null;
    if (c) return c;
    return cardAt(x, y);
  }
  function isActiveCard(card) {
    var slide = card ? card.closest('.swiper-slide') : null;
    return !!card && (slide && slide.classList.contains('swiper-slide-active') || card.classList.contains('is-current'));
  }
  function onPress(e) {
    var p = e.touches && e.touches[0] || e;
    var px = p ? p.clientX : 0,
      py = p ? p.clientY : 0;
    var card = cardOf(e.target, px, py);
    press.card = card;
    press.active = isActiveCard(card);
    press.moved = false;
    press.x = px;
    press.y = py;
  }
  function onMove(e) {
    if (!press.card || press.moved) return;
    var p = e.touches && e.touches[0] || e;
    if (!p) return;
    if (Math.abs(p.clientX - press.x) > 8 || Math.abs(p.clientY - press.y) > 8) press.moved = true;
  }
  function resetPress() {
    press.card = null;
    press.active = false;
    press.moved = false;
  }

  /* 真正执行「载入」。click 与 touchend 两条通道，500ms 内只认一次 */
  var lastFire = 0;
  function fireSwitch(card) {
    if (!card) return;
    var now = Date.now();
    if (now - lastFire < 500) return;
    lastFire = now;
    var kind = card.getAttribute('data-kind');
    var slotId = card.getAttribute('data-slot');
    var issue = card.getAttribute('data-issue');

    /* v1.8：灰色占位牌 —— 不切档，直接把玩家带到诊断中心那一条 */
    if (issue) {
      vibrate('tick');
      if (opts.onIssue) {
        try {
          opts.onIssue(issue);
        } catch (e) {}
      }
      return;
    }
    if (kind !== 'slot' || !slotId) {
      toast('这一格只是陈列，无法切换');
      return;
    }
    if (opts.isCurrent && opts.isCurrent(slotId)) {
      vibrate('tick');
      toast('已经是当前存档');
      return;
    }
    vibrate('strong');
    if (opts.onSwitch) opts.onSwitch(slotId);
  }
  function onClick(e) {
    var moved = press.moved;
    var pressed = press.card;
    var wasActive = press.active;
    var card = cardOf(e.target, e.clientX, e.clientY);
    resetPress();
    if (moved || !card) return; // 拖动过 / 点在卡片之间的空隙

    /* 常规路径：按下与抬起在同一张，且按下那一刻它已经居中 */
    if (card === pressed && wasActive) {
      fireSwitch(card);
      return;
    }

    /* 兜底：个别内核（AgentWeb / 老 WebView）根本不往卡上派
       pointerdown/touchstart，press 从未建立。只要这一下落在
       居中的那张上，就认 —— 否则又是「点了没反应」。 */
    if (!pressed && isActiveCard(card)) fireSwitch(card);
  }

  /* 部分 WebView 在 touchstart preventDefault 后不再派发 click：补一道 touchend 兜底 */
  function onTouchEnd() {
    var ok = press.active && !press.moved;
    var card = press.card;
    resetPress();
    if (ok) fireSwitch(card);
  }
  function onKey(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = cardOf(e.target);
    if (!isActiveCard(card)) return;
    e.preventDefault();
    fireSwitch(card);
  }

  /* =======================================================
     5. 挂载 / 销毁
     ======================================================= */
  function mount(root, options) {
    destroy();
    opts = options || {};
    var scope = root || document.getElementById('app') || document;
    wheel = scope && scope.querySelector ? scope.querySelector('.save-wheel') : null;
    if (!wheel) return null;

    /* Swiper 缺席：保留静态卡片，点击仍可切换（只是没有轮盘手感） */
    if (typeof window.Swiper === 'undefined') return null;
    var el = wheel.querySelector('.save-wheel__swiper');
    if (!el) return null;
    var slides = el.querySelectorAll('.swiper-slide');
    if (!slides.length) return null;

    /* 当前存档开局就放正中 */
    var start = 0;
    for (var i = 0; i < slides.length; i++) {
      if (slides[i].querySelector('.is-current')) {
        start = i;
        break;
      }
    }

    /* Swiper 只干一件事：一次挪一张。竖直居中完全交给 CSS
       （.save-wheel__swiper 钉在舞台正中，slide 填满它） */
    var initialCount = slides.length;
    inst = new window.Swiper(el, {
      direction: 'vertical',
      slidesPerView: 1,
      slidesPerGroup: 1,
      spaceBetween: 0,
      centeredSlides: false,
      /* v1.7（BUG-01）：该配置（creativeEffect + slides=6）下 Swiper 不生成 loop
         克隆节点，loop 分支实际无 loop 行为 —— 直接简化为 loop:false + rewind:true：
         滑到头会绕回另一端，上下两个方向都翻得动；loopDestroy 自检块一并删除。 */
      loop: false,
      rewind: true,
      initialSlide: start,
      effect: 'creative',
      creativeEffect: {
        limitProgress: 3,
        /* v1.7（BUG-01）：百分比基数是 slide 自身高度（--sw-card-h），'4%' 只有
           5.8–7.4px，相邻卡几乎完全叠在居中卡上（6 张卡只看得见 1 张）。
           改为 '100%' / '-100%' = 一张卡高，随 clamp 自适应：上下相邻各露一张。 */
        prev: {
          translate: [0, '-100%', -150],
          rotate: [42, 0, 0],
          opacity: 0.45,
          scale: 0.9
        },
        next: {
          translate: [0, '100%', -150],
          rotate: [-42, 0, 0],
          opacity: 0.45,
          scale: 0.9
        }
      },
      speed: reduced() ? 180 : 520,
      grabCursor: true,
      simulateTouch: true,
      followFinger: true,
      threshold: 4,
      touchStartPreventDefault: true,
      longSwipesRatio: 0.2,
      longSwipesMs: 220,
      shortSwipes: true,
      resistanceRatio: 0.8,
      roundLengths: true,
      slideToClickedSlide: true,
      watchSlidesProgress: true,
      watchOverflow: false,
      mousewheel: {
        forceToAxis: true,
        thresholdDelta: 3,
        sensitivity: 0.9,
        releaseOnEdges: false
      },
      keyboard: {
        enabled: true,
        onlyInViewport: true
      },
      on: {
        touchStart: function touchStart() {
          moving();
        },
        sliderMove: function sliderMove() {
          press.moved = true;
          moving();
        },
        wheel: function wheel() {
          moving();
        },
        transitionStart: function transitionStart() {
          moving();
        },
        slideChange: function slideChange() {
          if (!inst) return; // 初始化期间不震动
          sync();
          vibrate('tick'); // 每转过一张：一记轻震
          /* v1.7：轮盘「经过」一张卡 = 一记极轻的 wheel（与轻震同点、同步）；
             「确认载入」仍是 onSwitch 里的 slot，两个事件分工不合并 */
          if (opts.onPass) {
            try {
              var r = typeof inst.realIndex === 'number' ? inst.realIndex : inst.activeIndex || 0;
              opts.onPass(r);
            } catch (e) {}
          }
        },
        slideChangeTransitionEnd: function slideChangeTransitionEnd() {
          settle();
          sync();
        },
        touchEnd: function touchEnd() {
          setTimeout(function () {
            if (inst && !inst.animating) settle();
          }, 120);
        }
      }
    });

    /* v1.7（BUG-WHEEL-POINTERDOWN）：Swiper 的 touchStartPreventDefault:true 会
       prevent 掉 pointerdown 的默认行为，按 Pointer Events 规范，兼容 mousedown
       因此不再派发 —— 真实鼠标点击时 onPress 收不到按下，press.card 恒 null，
       点击载入链路断裂（触摸/键盘路径不受影响）。补 pointerdown 捕获阶段监听：
       与 Swiper 自家监听同元素同阶段，preventDefault 不阻断同事件的其他监听，
       故必触发；且先于兼容 mousedown 生成。onPress 为幂等赋值（无副作用），
       pointerdown 与 mousedown/touchstart 先后触发时重复执行安全。 */
    wheel.addEventListener('pointerdown', onPress, true);
    wheel.addEventListener('touchstart', onPress, true);
    wheel.addEventListener('mousedown', onPress, true);
    wheel.addEventListener('touchmove', onMove, {
      passive: true
    });
    wheel.addEventListener('mousemove', onMove);
    wheel.addEventListener('touchend', onTouchEnd);
    wheel.addEventListener('click', onClick);
    wheel.addEventListener('keydown', onKey);

    /* 面板刚插入时可能还没量到最终尺寸：下一帧再校一次，保证居中 */
    requestAnimationFrame(function () {
      if (!inst) return;
      inst.update();
      sync();
    });

    /* v3.3 · 挂载后的 360ms 先走「无模糊」降级档
       ---------------------------------------------------------
       侧边卡的两张 blur(4px) 是这个轮盘的景深来源，静止时很好看；
       但面板刚插进来那几帧，浏览器要同时为它们建离屏缓冲 + 做高斯卷积，
       正好撞上「新面板首次合成」——弱 GPU 上这一下最容易掉层，
       掉层的那一帧就是玩家看到的闪。
       先复用 is-moving（只压暗、不模糊）跑 360ms，等首帧稳定了再
       把模糊加回来：模糊本来就是渐变的观感，晚 0.36 秒出现看不出来。 */
    wheel.classList.add('is-moving');
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(function () {
      if (wheel && (!inst || !inst.animating)) wheel.classList.remove('is-moving');
    }, 360);
    sync();
    return inst;
  }
  function destroy() {
    clearTimeout(settleTimer);
    press.card = null;
    press.active = false;
    press.moved = false;
    if (wheel) {
      wheel.removeEventListener('pointerdown', onPress, true);
      wheel.removeEventListener('touchstart', onPress, true);
      wheel.removeEventListener('mousedown', onPress, true);
      wheel.removeEventListener('touchmove', onMove);
      wheel.removeEventListener('mousemove', onMove);
      wheel.removeEventListener('touchend', onTouchEnd);
      wheel.removeEventListener('click', onClick);
      wheel.removeEventListener('keydown', onKey);
      wheel = null;
    }
    if (!inst) return;
    try {
      inst.destroy(true, true);
    } catch (e) {}
    inst = null;
  }

  /* =======================================================
     6. 对外接口（index.html 只用这几个）
     ======================================================= */
  window.NGSaves = {
    html: html,
    mount: mount,
    destroy: destroy,
    sync: sync,
    get instance() {
      return inst;
    }
  };
})();
