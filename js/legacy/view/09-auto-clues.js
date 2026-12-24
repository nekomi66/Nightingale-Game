/* ng-es5 6694f4c8a344319c */
/* =========================================================
   夜莺 · 09-auto-clues.js
   自动阅读 · 护眼暖光 · 线索 · 回忆 · 回看
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 5372–5748 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   自动阅读（Auto Read）· v2.2
   ---------------------------------------------------------
   只在「当前节点只有一个可用去处」时自动走：真正有选择的地方
   永远停下来等你 —— 自动播放不该替玩家做决定。

   与 v2.1 的区别：那时只有一个「开 / 关」和写死的 1.6 秒；
   现在有三档停留速度、HUD 播放/暂停指示、A 键，以及一套「什么时候必须停」。

   设计约束（对齐 BUG-TI-02 / BUG-MOT-01 的教训）：
     · 只有「字全部打完」之后才开始计时 —— 唯一入口是 appendChoices()
       （它只由 typing 的 onDone 调），计时到点时再复核一次 typer.active，
       所以永远不可能和打字机 / killNow / hardCap 抢同一个节拍。
     · 任何遮挡或打断都只「暂停」，不销毁意图：关面板 / 退出沉浸 / 回到正文后
       从剩余时间续上（剩余 < 800ms 补到 800ms，避免一睁眼就被带走）。
     · 全程只有一个 setTimeout：不起 rAF、不起 interval —— 关掉时零残留。
     · 停留时长 = 档位基值 + 本节点字数 × 每字权重，再按档位封顶。
   ========================================================= */
var NGAuto = function () {
  var st = {
    timer: 0,
    due: 0,
    remain: 0,
    state: 'off',
    reason: '',
    painted: ''
  };
  function cfg() {
    return AUTO_SPEED[autoSpeedId()];
  }
  function now() {
    return window.performance && performance.now ? performance.now() : Date.now();
  }

  /* 本节点正文字数（与 appendChoices 里的口径一致：只数正文段落） */
  function chars() {
    var n = 0;
    app.querySelectorAll('.text-flow p').forEach(function (p) {
      n += (p.textContent || '').length;
    });
    return n;
  }
  /* 停留时长：基值 + 字数加权，封顶在档位上限 */
  function dwellMs() {
    var c = cfg();
    return Math.max(c.base, Math.min(c.cap, c.base + chars() * c.per));
  }

  /* 结局屏：不再往前 —— 自动播放不该替玩家把结局翻过去 */
  function atEnding() {
    try {
      var night = currentNightCfg();
      var node = night && night.nodes[currentNightState().node];
      return !!(node && node.ending);
    } catch (e) {
      return true;
    }
  }

  /* 现在为什么不能走：返回 '' = 可以走（其余是暂停原因，仅用于诊断） */
  function blocked() {
    if (!autoAdvanceOn()) return 'off';
    if (view === 'ending' || atEnding()) return 'ending';
    if (view !== 'game') return 'screen';
    if (document.hidden) return 'hidden'; // 切后台：不替玩家读
    if (panel) return 'panel'; // 面板 / 回看 / 设置
    if (typer.active) return 'typing'; // 字还没打完
    /* v4.2 · BUG-IMM-03：这里原来写的是 `window.NGImm && NGImm.isOn()`。
       NGImm 是顶层 const，不会挂到 window 上，前缀永远是 undefined ——
       整句短路成 false，沉浸时自动阅读**从来没有真正让位**。
       现在不依赖 window（同一全局词法作用域直接引用即可），
       同时 03-fx-boot.js 也把 window.NGImm 补挂了，两条路都通。 */
    if (typeof NGImm !== 'undefined' && NGImm && NGImm.isOn()) return 'immersive'; // 沉浸：先让玩家自己看
    if (follow.manual) return 'scroll'; // 玩家在回看历史
    var n = document.querySelectorAll('#choices .choice:not(.locked)').length;
    if (n > 1) return 'choice'; // 多选：绝不自作主张
    if (n < 1) return 'node'; // 没有去处（或还没渲染）
    return '';
  }
  function clearTimer() {
    if (st.timer) {
      clearTimeout(st.timer);
      st.timer = 0;
    }
  }

  /* 状态画到 HUD 上（没有 HUD 的界面 —— 标题屏 / 面板 —— 自然是空集合） */
  function paint() {
    var s = !autoAdvanceOn() ? 'off' : st.state === 'playing' ? 'playing' : 'paused';
    if (st.painted === s) return;
    st.painted = s;
    var label = {
      off: '自 动 阅 读 · 关（A）',
      playing: '自 动 阅 读 · 进 行 中（A 暂停）',
      paused: '自 动 阅 读 · 已 暂 停（A 继续）'
    }[s];
    document.querySelectorAll('[data-act="auto"]').forEach(function (b) {
      b.dataset.autoState = s;
      b.setAttribute('aria-pressed', s === 'off' ? 'false' : 'true');
      b.setAttribute('aria-label', label);
      b.title = label;
    });
  }
  function arm(ms) {
    clearTimer();
    st.due = now() + ms;
    st.timer = setTimeout(fire, ms);
  }
  function fire() {
    st.timer = 0;
    var why = blocked();
    if (why) {
      pause(why);
      return;
    }
    var btn = document.querySelector('#choices .choice:not(.locked)');
    if (!btn) {
      pause('node');
      return;
    }
    /* 过场幕布正盖着（约 0.9s）：等它走完再点，别把这一下吞了 */
    if (motionBusy()) {
      arm(360);
      return;
    }
    /* 走和玩家点选项完全同一条路径：音效 / 结算 / 自动存档全都一致 */
    btn.click();
  }
  function pause(why) {
    if (st.timer) {
      // 正在计时被打断 → 记住还剩多少
      st.remain = Math.max(0, st.due - now());
      clearTimer();
    }
    st.state = why === 'off' ? 'off' : 'paused';
    st.reason = why || '';
    paint();
  }

  /* 唯一的调度入口：先看现在能不能走，再决定「续上」还是「按新时长起表」 */
  function sync() {
    var why = blocked();
    if (why) {
      pause(why);
      return;
    }
    if (st.timer) {
      st.state = 'playing';
      paint();
      return;
    }
    var ms = st.remain > 0 ? Math.max(800, st.remain) : dwellMs();
    st.remain = 0;
    st.state = 'playing';
    st.reason = '';
    arm(ms);
    paint();
  }

  /* 换节点 / 换屏：定时器与剩余时间一起作废 */
  function reset() {
    clearTimer();
    st.remain = 0;
    st.state = autoAdvanceOn() ? 'paused' : 'off';
    st.reason = 'reset';
    st.painted = ''; // HUD 是刚重建的，必须重画一次
    paint();
  }

  /* 玩家主动开关（设置行 / HUD 按钮 / A 键共用） */
  function set(on) {
    if (!S || !S.settings) return;
    S.settings.autoAdvance = !!on;
    save();
    clearTimer();
    st.remain = 0;
    st.state = S.settings.autoAdvance ? 'paused' : 'off';
    st.painted = '';
    sync();
    var sp = cfg();
    showToast(S.settings.autoAdvance ? '自 动 阅 读 · 开 · ' + sp.name + ' 速' : '自 动 阅 读 · 关', S.settings.autoAdvance ? '✦' : '✕');
  }

  /* 换档：正在计时的话按新档位重新起表（旧时长作废，别让玩家等错档） */
  function refresh() {
    clearTimer();
    st.remain = 0;
    sync();
  }
  function hudState() {
    if (!autoAdvanceOn()) return 'off';
    return st.state === 'playing' ? 'playing' : 'paused';
  }
  return {
    sync: sync,
    reset: reset,
    set: set,
    refresh: refresh,
    hudState: hudState,
    state: function state() {
      return st.state;
    },
    reason: function reason() {
      return st.reason;
    }
  };
}();

/* 兼容旧名：render() 里一直用它清「上一节点的自动前进」 */
function clearAutoAdvance() {
  NGAuto.reset();
}

/* 切后台 / 锁屏：自动阅读跟着停（回到前台按剩余时间续上，不在背后偷偷翻页） */
document.addEventListener('visibilitychange', function () {
  if (autoAdvanceOn()) NGAuto.sync();
});

/* =========================================================
   v2.2 · 护眼暖光
   ---------------------------------------------------------
   只改 #ngWarm 的 data-level / class，颜色浓度全在 css/ux.css 里：
   一层纯色叠加，不触发重排、不重建星空，换主题自然跟随。
   ========================================================= */
var _warmLevel = null;
function applyWarmFilter(force) {
  var el = document.getElementById('ngWarm');
  if (!el) return;
  var id = warmFilterId();
  if (!force && id === _warmLevel) return;
  _warmLevel = id;
  el.dataset.level = id;
  el.classList.toggle('on', id !== 'off');
  document.documentElement.dataset.warm = id; // QA / 诊断读这一个就行
}
function setWarmFilter(id) {
  if (!WARM_LEVELS[id]) return;
  S.settings.warmFilter = id;
  save();
  applyWarmFilter(true);
}

/* =========================================================
   v11.2 · 选项「复出」
   ---------------------------------------------------------
   两个时机用得上它：
     ① 没有 GSAP 的内核（老 Android WebView / 关掉动效的设备），
        选项是一块块贴上去的，这里补一层逐条浮现；
     ② 面板关掉、从回看退回来 —— 选项本来就在 DOM 里、
        只是被盖住了，关掉那一刻把 .ng-choices-in 重新挂一次，
        它们才会「重新浮出来」，而不是突然又在那儿。
   重播靠「摘掉 class → 强制回流 → 挂回去」，CSS 动画才会重新开始。
   ========================================================= */
window.ngChoicesIn = function (box) {
  var b = box || document.getElementById('choices');
  if (!b || !b.querySelector || !b.querySelector('.choice')) return;
  b.classList.remove('ng-choices-in');
  void b.offsetWidth;
  b.classList.add('ng-choices-in');
  if (b._ngChoiceTimer) clearTimeout(b._ngChoiceTimer);
  b._ngChoiceTimer = setTimeout(function () {
    b.classList.remove('ng-choices-in');
  }, 1500);
};
function appendChoices() {
  var night = currentNightCfg();
  var ns = currentNightState();
  var node = night.nodes[ns.node];
  /* v4.2：走到这里才叫「读完这一屏」—— 正常打完、被跳过补齐、
     空文本节点直接出选项，三条路都汇在这里。
     （放在结局早退之前：结局屏不走下面那套，但同样算读完了） */
  commitReadCount();
  if (!node || node.ending) return;
  var box = document.getElementById('choices');
  if (!box) return;
  var ctx = {
    S: ns,
    night: night
  };
  var choices = buildChoices(node, ctx);
  var usable = choices.filter(function (c) {
    return !c._locked;
  });
  /* 自动前进只在「只有一个可用去处」时标一下（多选绝不替玩家决定） */
  var autoOne = autoAdvanceOn() && usable.length === 1;
  box.innerHTML = choices.map(function (c, i) {
    /* v11.3 · 沉默的选项：按下去不跳转，先安静 2.5 秒。
       没有数值奖励，它存在的意义就是「你可以什么都不说」。 */
    if (c._silent) {
      return "<button class=\"choice silent\" data-act=\"go\" data-to=\"".concat(c.to, "\" data-idx=\"").concat(i, "\"\n        data-silent=\"1\" style=\"--i:").concat(i, "\"><span class=\"silent-text\">").concat(c.text, "</span></button>");
    }
    if (c._locked) {
      return "<button class=\"choice locked\" disabled style=\"--i:".concat(i, "\">\n        <span>").concat(c.text, "</span><span class=\"lock-hint\">\u8FD8 \u7F3A \u5C11 \u4EC0 \u4E48</span>\n      </button>");
    }
    var mark = autoOne && !c._locked ? '<span class="choice-auto">自 动 前 进</span>' : '';
    /* data-cn：给「页边小注」那套样式当序号用（一 二 三 … 十 十一 …） */
    return "<button class=\"choice\" data-act=\"go\" data-to=\"".concat(c.to, "\" data-idx=\"").concat(i, "\"\n      data-n=\"").concat(i + 1, "\" data-cn=\"").concat(cnNum(i + 1), "\" style=\"--i:").concat(i, "\">").concat(c.text).concat(mark, "</button>");
  }).join('');

  /* 没有 GSAP 的内核：选项自己也要会浮上来（有 GSAP 时下面 MO.enterChoices 会接管） */
  if (choices.length && !document.documentElement.classList.contains('has-gsap')) {
    try {
      window.ngChoicesIn(box);
    } catch (e) {}
  }
  if (choices.length) sfx('choices'); // 选项浮现：一记纸页声

  /* v2.2：字打完了才轮到自动阅读 —— 就从这一刻起表
     （时长 = 档位基值 + 本节点字数 × 权重，见 NGAuto.dwellMs；
      多选 / 结局 / 面板 / 回看 / 沉浸 / 手动回看历史都会让它自己暂停，
      恢复后按剩余时间续上，不会重头等一遍） */
  NGAuto.sync();

  /* 底栏模式：先量高度（此刻它还在屏幕外）写回 --dock-h，
     再把整条底栏滑上来、按钮逐条浮现 —— 两级动画嵌套，最后一定 clearProps；
     底栏出现后视窗变矮，所以再对齐一次末尾（最后一句不会被底栏挡住） */
  if (box.classList.contains('dock')) {
    layoutTextBox();
    requestAnimationFrame(function () {
      box.classList.add('show');
      MO.enterChoices(box);
      requestAnimationFrame(function () {
        layoutTextBox();
        scrollToEnd();
      });
    });
    return;
  }
  MO.enterChoices(box);
}

/* v11.3 · 遗忘开关：默认开，故事里写 settings.features.forget:false 可关 */
function forgetOn() {
  var f = CFG.settings && CFG.settings.features || {};
  return f.forget !== false;
}
function cluesHTML() {
  var ns = currentNightState();
  /* 图鉴化：配置里的每条线索都列出来，没拿到的显示占位 —— 让玩家知道「还有东西没找到」 */
  var allKeys = Object.keys(CFG.clues || {});
  var gotNum = ns.clues.filter(function (k) {
    return Object.prototype.hasOwnProperty.call(CFG.clues || {}, k);
  }).length;
  var nightLabel = (currentNightCfg() || {}).name || '';
  var items = allKeys.map(function (k, i) {
    var c = CFG.clues[k] || {};
    var has = ns.clues.includes(k);
    /* v1.8：长文（>3 行）折叠 + 展开；卡片统一 .ng-card；meta 标明所属夜 */
    var desc = has ? c.desc || '' : '还 没 有 找 到';
    var long = has && desc.length > 46;
    return "<div class=\"clue ng-card ng-list-item ".concat(has ? '' : 'lock', "\" style=\"--i:").concat(vi(i), "\">\n      <div class=\"clue-name\">").concat(has ? c.name : '？ ？ ？', "</div>\n      <div class=\"ng-meta\">").concat(nightLabel, "</div>\n      <div class=\"clue-desc").concat(long ? ' is-clamp' : '', "\">").concat(desc, "</div>\n      ").concat(long ? '<button type="button" class="btn small ghost clue-more-btn" data-act="clue-more">展 开</button>' : '', "\n      ").concat(has && forgetOn() ? "<button type=\"button\" class=\"clue-forget\" data-act=\"forget\" data-clue=\"".concat(k, "\" title=\"\u5FD8\u6389\u5B83\">\u5FD8 \u6389</button>") : '', "\n    </div>");
  }).join('');

  /* 已经忘掉的：单独一块，提醒「你主动放下的东西」*/
  var forgot = ns.forgot || [];
  var forgotHTML = forgot.length ? "\n    <div class=\"ng-forgot\">\n      <div class=\"ng-forgot__head\">\u5DF2 \u5FD8 \u6389 \xB7 ".concat(forgot.length, " \u4EF6</div>\n      ").concat(forgot.map(function (k) {
    return "<span class=\"ng-forgot__tag\">".concat(CFG.clues && CFG.clues[k] && CFG.clues[k].name || k, "</span>");
  }).join(''), "\n      <button type=\"button\" class=\"btn small ghost\" data-act=\"recall\">\u60F3 \u8D77 \u6765</button>\n      <p class=\"ng-forgot__note\">\u60F3\u8D77\u6765\u7684\u4EE3\u4EF7\uFF1A\u8FD9\u4E00\u591C\u4ECE\u5934\u8BA1\u65F6\uFF0C\u8BB0\u5FC6 -2\u3002</p>\n    </div>") : '';

  /* 身上带着的、不属于这一篇的东西（跨篇流转）*/
  var carry = S.carry || [];
  var carryHTML = carry.length ? "\n    <div class=\"ng-carry\">\n      <span class=\"ng-carry__label\">\u8EAB \u4E0A \u8FD8 \u5E26 \u7740</span>\n      ".concat(carry.map(function (x) {
    return "<span class=\"ng-carry__item\">".concat(x.name).concat(x.from ? '<em>' + x.from + '</em>' : '', "</span>");
  }).join(''), "\n    </div>") : '';
  var progress = allKeys.length ? "\n    <div class=\"panel-progress clue-progress\">\n      <span>\u5DF2 \u53D1 \u73B0 <b>".concat(gotNum, "</b> / ").concat(allKeys.length, "</span>\n      <span class=\"bar\"><i style=\"width:").concat(Math.min(100, Math.round(gotNum / allKeys.length * 100)), "%\"></i></span>\n    </div>") : '';
  var stat = ns.memory || ns.bond ? "<div style=\"margin-top:32px;padding-top:20px;border-top:1px solid var(--line);\n        font-size:11px;color:var(--ink-dim);letter-spacing:.24em;text-align:center\">\n        \u8BB0 \u5FC6 <b style=\"color:var(--gold);font-weight:400;margin:0 6px\">".concat(ns.memory, "</b> \xB7 \n        \u7F81 \u7ECA <b style=\"color:var(--gold);font-weight:400;margin:0 6px\">").concat(ns.bond, "</b>\n      </div>") : '';
  return "\n  <div class=\"panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('search'), "\u7EBF \u7D22</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      ").concat(progress, "\n      ").concat(carryHTML, "\n      <div class=\"clue-list\" data-aa>").concat(items || "<div class=\"ng-empty\"><b>\u8FD8 \u6CA1 \u6709 \u627E \u5230 \u4EFB \u4F55 \u4E1C \u897F</b><span>\u8BFB \u4E0B \u53BB \xB7 \u7EBF \u7D22 \u4F1A \u81EA \u5DF1 \u5192 \u51FA \u6765</span></div>", "</div>\n      ").concat(forgotHTML, "\n      ").concat(stat, "\n    </div>\n  </div>");
}
function memoriesHTML() {
  var total = (CFG.memories || []).length;
  var gotN = S.seenMemories.length;
  var at = S._memoryAt || {};
  var items = (CFG.memories || []).map(function (e, i) {
    var got = S.seenMemories.includes(e.id);
    // 使用结局自带颜色
    var symStyle = got && e.color ? " style=\"color:".concat(e.color, ";text-shadow:0 0 22px ").concat(e.color, "\"") : '';
    /* 已点亮：点一下展开尾声与首次点亮的时间（未点亮不给内容，避免剧透） */
    var detail = got ? "\n        <span class=\"end-detail\">\n          ".concat(e.epilogue ? "<span class=\"ed-epi\">".concat(e.epilogue, "</span>") : '', "\n          ").concat(at[e.id] ? "<span class=\"ed-time\">\u9996 \u6B21 \u70B9 \u4EAE \xB7 ".concat(formatTime(at[e.id]), "</span>") : '', "\n        </span>") : '';
    return "<div class=\"end-item ng-card ng-list-item ".concat(got ? '' : 'lock', "\"\n      ").concat(got ? "data-act=\"memory-open\" data-id=\"".concat(e.id, "\"") : '', "\n      style=\"--i:").concat(vi(i), "\">\n      <span class=\"end-sym\"").concat(symStyle, ">").concat(got ? e.symbol : ICON('lock', {
      size: 15
    }), "</span>\n      <span class=\"end-meta\">\n        <span class=\"end-no\">E N D &nbsp; ").concat(e.no, "</span>\n        <span class=\"end-name\">").concat(got ? e.name : '？ ？ ？', "</span>").concat(detail, "\n      </span>\n    </div>");
  }).join('');
  return "\n  <div class=\"panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('moon-star'), "\u56DE \u5FC6</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      ").concat(total ? "\n      <div class=\"panel-progress\">\n        <span>\u5DF2 \u70B9 \u4EAE <b>".concat(gotN, "</b> / ").concat(total, "</span>\n        <span class=\"bar\"><i style=\"width:").concat(Math.min(100, Math.round(gotN / total * 100)), "%\"></i></span>\n      </div>") : '', "\n      <div class=\"mem-list\" data-aa>").concat(items || "<div class=\"ng-empty\"><b>\u6682 \u65E0 \u7ED3 \u5C40</b><span>\u8FD9 \u4E2A \u6545 \u4E8B \u8FD8 \u6CA1 \u6709 \u5199 \u597D \u7ED3 \u5C40</span></div>", "</div>\n      ").concat(gotN < total ? "<p class=\"panel-tip\">\u8FD8 \u6709 <b>".concat(total - gotN, "</b> \u4E2A \u7ED3 \u5C40 \u6CA1 \u6709 \u70B9 \u4EAE \xB7 \u5DF2 \u70B9 \u4EAE \u7684 \u53EF \u4EE5 \u70B9 \u5F00 \u770B \u5C3E \u58F0</p>") : total ? "<p class=\"panel-tip\">\u6240 \u6709 \u7ED3 \u5C40 \u90FD \u5DF2 \u70B9 \u4EAE</p>" : '', "\n      ").concat(window.NGQuotes ? NGQuotes.panelHTML() : '', "\n    </div>\n  </div>");
}

/* =========================================================
   回看：读过的段落（新的在上）
   ========================================================= */
function logHTML() {
  var entries = Array.isArray(S._log) ? S._log.slice().reverse() : [];
  var nightName = function nightName(id) {
    return ((CFG.nights || []).find(function (n) {
      return n.id === id;
    }) || {}).name || '';
  };
  var curNight = (currentNightCfg() || {}).id;
  var items = entries.map(function (e, i) {
    var ps = (e.t || []).map(function (p) {
      return "<p class=\"log-p ".concat(p.c || 'p', "\">").concat(p.h, "</p>");
    }).join('');
    /* v1.8：1px 竖线时间轴（CSS ::before）+ 当前夜首条高亮 */
    var now = i === 0 && e.n === curNight;
    return "<div class=\"log-item ng-list-item ".concat(now ? 'is-now' : '', "\" style=\"--i:").concat(vi(i), "\">\n      <div class=\"log-meta\">").concat(nightName(e.n)).concat(now ? ' · 正 在 读' : '', "</div>\n      ").concat(ps, "\n    </div>");
  }).join('');
  return "\n  <div class=\"panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('file-text'), "\u56DE \u770B</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <p class=\"panel-tip\" style=\"margin-top:0\">\u6700 \u8FD1 \u8BFB \u8FC7 \u7684 \u6BB5 \u843D \xB7 \u65B0 \u7684 \u5728 \u4E0A</p>\n      ").concat(items || "<div class=\"ng-empty\"><b>\u8FD8 \u6CA1 \u6709 \u8BFB \u8FC7 \u4EFB \u4F55 \u6BB5 \u843D</b><span>\u5F00 \u59CB \u9605 \u8BFB \u4E4B \u540E \xB7 \u8FD9 \u91CC \u4F1A \u6162 \u6162 \u957F \u51FA \u6765</span></div>", "\n    </div>\n  </div>");
}
