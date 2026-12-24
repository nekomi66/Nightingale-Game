/* ng-es5 de02f00b4b64dd93 */
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
/* =========================================================
   夜莺 · 14-events.js
   事件委托 · 键盘
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 8904–9944 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   事件
   ========================================================= */
/* 拖动「光影浓淡」的即时预览：100ms 节流，首帧立刻生效。
   —— 只改各层浓度（不重新撒星、不重建漂移/呼吸时间线、不重建粒子），
      所以拖动时既跟手又不抖。星空每帧自己读 bgIntensity()，无需干预。 */
var bgPreviewAt = 0,
  bgPreviewTimer = 0;
function previewBackground() {
  var run = function run() {
    bgPreviewAt = Date.now();
    MO.refreshBackground({
      intensity: bgIntensity(),
      animate: true,
      theme: resolveTheme(currentThemeId)
    });
  };
  clearTimeout(bgPreviewTimer);
  var wait = Math.max(0, 100 - (Date.now() - bgPreviewAt));
  if (wait === 0) run();else bgPreviewTimer = setTimeout(run, wait);
}

/* v5.3 · 背景行的就地同步：换场景 / 换族之后不重建面板，
   只把 chip、色卡、标题行改到位（重建会让设置页跳回顶部）。 */
function syncBgRow(row) {
  if (!row || !window.NGScene) return;
  var pref = NGScene.pref();
  var cur = NGScene.currentObj();
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  row.querySelectorAll('[data-act="pick-bg"]').forEach(function (b) {
    b.classList.toggle('active', b.dataset.bg === pref);
    if (b.classList.contains('bg-random')) b.classList.toggle('on', pref === 'auto');
  });
  row.querySelectorAll('[data-act="pick-scene"]').forEach(function (b) {
    b.classList.toggle('on', b.dataset.scene === (cur && cur.id));
  });
  var head = row.querySelector('.setting-label b');
  if (head && cur) {
    var fam = NGScene.FAMILIES.find(function (f) {
      return f.id === cur.fam;
    });
    var name = NGScene.label(cur.id, {
      en: isEn
    });
    head.innerHTML = (pref === 'auto' ? (isEn ? 'Random' : '随 机') + ' · ' : '') + name + (fam ? ' <i class="bg-meta">· ' + (isEn ? fam.en : fam.name) + '</i>' : '');
  }
}

/* =========================================================
   v1.9 · ① 标题页两个主行动（从 click 委托的 case 里原样搬出来）
   ---------------------------------------------------------
   搬出来只为一件事：推门计时结束时直接调它们，不必合成一次 click。
   合成 click 会在 pointerup 之后和浏览器补发的那次原生 click 撞车
   （一次推门进两次）。所以「谁能进来」只有一个入口：这两个函数。
   ========================================================= */
function startFromTitle() {
  /* 检测先跑（结果进「进入前的检测报告」），报告看完才真正进游戏：
     这样开头的文字不会被面板盖掉，进游戏的流程一点没变 */
  sfx('start');
  S.currentNight = S.unlockedNights[0] || CFG.nights[0].id;
  var repaired = ensureEnterableNode();
  showEntryReport(function () {
    return MO.veil(function () {
      view = 'game';
      panel = null;
      resetClock();
      save();
      try {
        render();
      } finally {
        reportLateIssues();
      }
      if (repaired) showToast('存档与当前故事不匹配 · 已从本夜开头开始', '✕');
    });
  });
}

/* v7.7：面板里再点开一层（设置 → 信箱 / 导览 / 性能中心）时，
   把当前这一层记住 —— 关掉子面板要退回设置，不能一路掉回标题。
   原来 menuBack() 只在「菜单」那一层管用，从设置进去的子面板返回层是空的。 */
function panelBackForSub() {
  if (panel && panel !== 'keys' && panel !== 'menu') {
    panelBackDeep = {
      panel: panel,
      back: panelBack || null
    };
    return panel;
  }
  return menuBack();
}

/* v7.7：多卷故事里，离开的卷还停着它自己的节点。
   「继续」必须先看当前卷 —— 原来从第一卷盲找，进了第二卷也会被拽回第一卷。 */
function continueTarget() {
  if (typeof S === 'undefined' || !S || !S.nights) return null;
  var cur = S.currentNight;
  var curCfg = (CFG.nights || []).find(function (n) {
    return n.id === cur;
  });
  if (curCfg) {
    var ns = S.nights[cur];
    var node = ns && ns.node ? curCfg.nodes[ns.node] : null;
    if (node && !node.ending) return cur;
  }
  /* 当前卷没有可续的节点：从后往前找 —— 越靠后的卷越接近玩家真实进度 */
  var list = CFG.nights || [];
  for (var i = list.length - 1; i >= 0; i--) {
    var n = list[i];
    var _ns = S.nights[n.id];
    if (!_ns || !_ns.node) continue;
    var _node = n.nodes[_ns.node];
    if (_node && !_node.ending) return n.id;
  }
  return null;
}
function continueFromTitle() {
  var found = continueTarget();
  if (!found) {
    var _iterator = _createForOfIteratorHelper(CFG.nights),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var n = _step.value;
        if (S.unlockedNights.includes(n.id)) {
          found = n.id;
          break;
        }
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
  }
  if (!found) return;
  sfx('start');
  S.currentNight = found;
  var repaired = ensureEnterableNode();
  showEntryReport(function () {
    return MO.veil(function () {
      view = 'game';
      panel = null;
      save();
      try {
        render();
      } finally {
        reportLateIssues();
      }
      if (repaired) showToast('存档与当前故事不匹配 · 已从本夜开头开始', '✕');
    });
  });
}
app.addEventListener('click', function (e) {
  /* v6.5 · 诊断中心隐藏入口：连点「性能监测」小标题 10 下。
     必须在 data-act 分发与音效之前拦截 —— 全程静默、无任何提示。 */
  if (e.target.closest('[data-diag-tap]')) {
    if (typeof diagTapTick === 'function') diagTapTick();
    return;
  }
  if (typer.active && !e.target.closest('button') && !e.target.closest('[data-act]')) {
    typer.skip = true;
    sfx('skip');
    return;
  }
  var el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  var act = el.dataset.act;

  /* v12：阅读舱动作集中在 21-living.js，仍复用同一条事件总线。 */
  if (act.indexOf('v12-') === 0 && window.NGV12 && NGV12.handleAction) {
    e.preventDefault();
    NGV12.handleAction(act, el, e);
    return;
  }

  /* =========================================================
     v1.9 · ① 推门守卫（必须在音效分发之前，也在 switch 之前）
     ---------------------------------------------------------
     带 data-hold 的按钮只认「按住」：
       · 还没推开（holdDone !== '1'）→ 原生 click 一律不进入，只回弹 + 提示
       · 已经推开（holdDone === '1'）→ 这一下是 pointerup 之后浏览器补发的
         click，直接吞掉（真正的进入已经由 runTitlePrimary 干完了）
     所以短按 / 连点 / 拖动后松手，都不可能把门「点」开。
     reduced-motion 下按钮不带 data-hold，这条守卫不生效 —— 单击即进。
     ========================================================= */
  if (el.dataset.hold === '1') {
    if (el.dataset.holdDone !== '1') doorHint(el);
    return;
  }

  /* 过场幕布正盖着屏幕（约 0.9s）：忽略重复点击，避免连点两次「开始」 */
  if (motionBusy()) return;

  /* 音效：默认一记通用点击；有专属声音的动作（选项 / 起幕 / 面板 / 主题…）
     交给各自的处理分支，免得两个音叠在一起 */
  var quietActs = {
    go: 1,
    start: 1,
    continue: 1,
    title: 1,
    'pick-night': 1,
    'pick-theme': 1,
    clues: 1,
    log: 1,
    memories: 1,
    achievements: 1,
    nights: 1,
    menu: 1,
    settings: 1,
    saves: 1,
    'close-panel': 1,
    'toggle-sfx': 1,
    'sfx-check': 1,
    /* v1.7：开关类 / 分页类自有专属音（toggle / tab），从通用 click 里摘出来；
       设置分区折叠头也算分页类 */
    'toggle-bgm': 1,
    'toggle-vibrate': 1,
    'toggle-tts': 1,
    'toggle-auto': 1,
    'toggle-follow': 1,
    'toggle-bg': 1,
    'toggle-sfx-all': 1,
    'settings-fold': 1,
    'settings-tab': 1,
    'settings-search-clear': 1,
    'pick-stable': 1,
    'set-preset': 1,
    /* v7.0：读心模式开关 */
    'toggle-mindread': 1,
    /* v7.1：阅读节奏 / 夜莺信箱开关与面板 */
    'toggle-pace': 1,
    'toggle-llm': 1,
    'toggle-echo': 1,
    letter: 1,
    /* v7.4：模型管理（下载 / 停止 / 删除）不叠通用 click，自己会提示 */
    'llm-load-model': 1,
    'llm-unload': 1,
    'llm-forget': 1,
    'open-exp': 1,
    /* v1.9：记忆褪色开关（响 toggle，不叠通用 click） */
    'toggle-reread': 1,
    /* 音效 v1.6：这几项自己会发声（方案试听 / 单项试听 / 音色试听），
       不要再叠一记通用点击 */
    'pick-pack': 1,
    'pick-sfx-tone': 1,
    'sfx-ev-play': 1,
    'sfx-tone-open': 1,
    'reset-sfx': 1,
    /* v1.8：成就页的筛选 / 排序 / 浮层 / 展开，各自有专属音（tab / panelOpen / panelClose） */
    'ach-filter': 1,
    'ach-sort': 1,
    'ach-open': 1,
    'ach-close': 1,
    'clue-more': 1,
    /* v1.8：诊断中心（面板开/关各一记 panelOpen / panelClose；重跑不响） */
    diag: 1,
    'diag-rerun': 1,
    'diag-copy-all': 1,
    'diag-copy-one': 1,
    'diag-more': 1,
    /* v1.8：夜地图 / 手记（点节点自带 click 音） */
    map: 1,
    'map-node': 1,
    stats: 1,
    'pick-tts-rate': 1,
    'toggle-tts-mute': 1,
    /* v2.2：这四项各自有声（toggle / panelOpen），不叠通用 click */
    auto: 1,
    'pick-auto-speed': 1,
    'pick-warm': 1,
    keys: 1,
    /* v4.4：语言切换自己响 toggle，不再叠通用 click */
    lang: 1,
    'lang-set': 1,
    /* v7.5：摘句自己会 toast，不叠通用 click */
    quote: 1,
    'quote-del': 1
  };
  /* v1.7：开关类 / 分页类动作自有专属音，从通用 click 里摘出来（B7.3 不叠加规则） */
  var TOGGLE_ACTS = {
    'toggle-bgm': 1,
    'toggle-vibrate': 1,
    'toggle-tts': 1,
    'toggle-auto': 1,
    'toggle-follow': 1,
    'toggle-bg': 1,
    'toggle-sfx-all': 1,
    'toggle-reread': 1,
    'toggle-mindread': 1,
    'toggle-pace': 1,
    'toggle-llm': 1,
    'toggle-echo': 1,
    'llm-load-model': 1,
    'llm-unload': 1,
    'llm-forget': 1,
    /* v2.2：自动阅读 HUD 钮 / 速度档 / 暖光档 —— 都响 toggle */
    auto: 1,
    'pick-auto-speed': 1,
    'pick-warm': 1,
    /* v15：防闪稳帧 & 场景预设 */
    'pick-stable': 1,
    'set-preset': 1
    /* 不含 'toggle-sfx'：开启时的 memory 示范音已承担反馈，
       关闭瞬间音效层已静音（toggle 音不可闻），避免双音叠加 */
  };
  var TAB_ACTS = {
    'archive-tab': 1,
    'settings-fold': 1,
    'settings-tab': 1,
    'settings-search-clear': 1
  };
  if (act === 'go') sfx('choice');else if (TOGGLE_ACTS[act]) sfx('toggle');else if (TAB_ACTS[act]) sfx('tab');else if (!quietActs[act]) sfx('click');
  switch (act) {
    /* v1.9 · ①：两段原样搬进了 startFromTitle() / continueFromTitle()，
       推门计时完成时直接调它们（不合成 click，避免进两次）。 */
    case 'start':
      startFromTitle();
      break;
    case 'continue':
      continueFromTitle();
      break;

    /* v4.4 · 语言
       ---------------------------------------------------------
       lang     ：标题 dock / 正文 HUD 上那枚按钮 —— 在可用语言间来回切
       lang-set ：设置 › 系统 里的两段条 —— 直接指定目标语言
       两者都走 NGI18N.setLocale()：换故事数据 → 重建 CFG → 重绘，
       面板如果开着会原样重挂回来（render 里按 panel 值重建）。 */
    case 'lang':
      if (window.NGI18N) {
        NGI18N.toggle();
        sfx('toggle');
      }
      break;
    case 'lang-set':
      {
        var want = el.getAttribute('data-lang');
        if (window.NGI18N && want && want !== NGI18N.locale) {
          NGI18N.setLocale(want); // setLocale 内部会重建 CFG 并重绘
          sfx('toggle');
        }
        break;
      }
    case 'title':
      sfx('title');
      MO.veil(function () {
        view = 'title';
        panel = null;
        render();
      });
      break;
    case 'restart-night-ask':
      // 菜单里点「重新开始」：先确认，别手滑丢掉本夜进度
      if (!confirm('重新开始本夜？本夜已得到的线索与进度会清空。')) break;
    case 'restart-night':
      {
        MO.veil(function () {
          S.nights[S.currentNight] = freshNight(S.currentNight);
          currentNightState().node = currentNightCfg().startNode;
          /* v4.2：本夜的阅读痕迹一起抹掉 —— 不然「重新开始」之后第一句就是褪色的，
             玩家会以为记忆褪色这个功能坏了（这正是用户报的那条）。 */
          clearReadCountOfNight(S.currentNight);
          view = 'game';
          panel = null;
          panelBack = null;
          resetClock();
          save();
          render();
          window.scrollTo(0, 0);
        });
        break;
      }

    /* 面板返回层：从「菜单」点进子面板时记住来路，关闭后退回菜单一层 */
    /* v7.5 · 摘句：收下正文里的一句 / 从回忆里放下 */
    case 'quote':
      {
        if (window.NGQuotes) NGQuotes.capture();
        break;
      }
    case 'quote-del':
      {
        var qid = el.dataset.id || '';
        if (window.NGQuotes && NGQuotes.remove(qid)) {
          rebuildPanel();
          showToast('已 放 下 这 一 句', '✦');
        }
        break;
      }
    case 'clues':
      togglePanel('clues', menuBack());
      break;
    case 'log':
      togglePanel('log', menuBack());
      break;
    case 'memories':
      togglePanel('memories', menuBack());
      break;
    case 'achievements':
      togglePanel('achievements', menuBack());
      break;
    case 'nights':
      togglePanel('nights', menuBack());
      break;
    case 'menu':
      togglePanel('menu');
      break;
    case 'settings':
      togglePanel('settings', menuBack());
      break;
    case 'saves':
      togglePanel('saves', menuBack());
      break;
    /* v2.1 · 存档码 */
    case 'open-savecode':
      {
        var back = panel === 'saves' ? 'saves' : menuBack();
        togglePanel('savecode', back);
        break;
      }
    case 'sc-gen':
      makeSaveCode();
      break;
    case 'sc-copy':
      if (scCode) scCopy(scCode);
      break;
    /* v6.5 · 全部存档码 */
    case 'sc-gen-all':
      makeAllSaveCode();
      break;
    case 'sc-copy-all':
      if (scAllCode) scCopy(scAllCode);
      break;
    case 'sc-check':
      checkSaveCode();
      break;
    case 'sc-apply':
      applySaveCode();
      break;
    case 'sc-clear':
      {
        scPreview = null;
        scError = '';
        scArmAt = 0;
        var ta = document.getElementById('scIn');
        if (ta) ta.value = '';
        rebuildPanel();
        break;
      }
    case 'notice':
      showNotice();
      break;
    case 'whatsnew-v16':
      showWhatsNewV16(true);
      break;
    case 'open-onboard':
      {
        closePanel();
        if (window.NGOnboard && typeof NGOnboard.show === 'function') {
          setTimeout(function () {
            NGOnboard.show();
          }, 180);
        }
        break;
      }
    case 'open-dino':
      {
        if (panel) closePanel();
        if (window.NGDino && typeof NGDino.open === 'function') {
          setTimeout(function () {
            NGDino.open({
              from: 'gallery'
            });
          }, 160);
        }
        break;
      }
    case 'rewind-node':
      {
        var targetId = el.dataset.node;
        if (targetId && typeof rewindToNode === 'function') {
          MO.veil(function () {
            rewindToNode(targetId);
          });
        }
        break;
      }
    case 'toggle-sfx':
      {
        /* v1.7：不进 TOGGLE_ACTS —— 开启时的 memory 示范音已承担反馈；
           关闭瞬间音效层已静音（toggle 音不可闻），避免双音叠加 */
        var next = S.settings.sfx === false; // 关着 → 打开；开着 → 关掉
        S.settings.sfx = next;
        save();
        syncSfx();
        rebuildPanel();
        if (next) sfx('memory'); // 打开时给一记示范
        break;
      }

    /* ===== 音效 v1.6：方案 / 逐项音色 / 逐项音量 / 背景音乐 ===== */

    case 'pick-pack':
      {
        /* 选一套「已经排好的音效」：整套换 + 立刻试听（见 NGSfx.previewPack） */
        var id = el.dataset.pack || '';
        if (!id) break;
        S.settings.sfxPack = id;
        save();
        syncSfx(); // 先把方案灌进音效层，试听才是新方案的声音
        rebuildPanel(); // 只重画面板，不动正文
        try {
          if (window.NGSfx && NGSfx.previewPack) NGSfx.previewPack(id);
        } catch (e) {}
        var pk = sfxPacks().find(function (p) {
          return p.id === id;
        });
        showToast('音效方案 · ' + (pk && pk.name || id), '♪');
        break;
      }
    case 'pick-space':
      {
        /* v3.8 · 空间感：关 / 立体声 / 环绕
           —— 写存档 → 立刻调音效层（不重建 AC，平滑过渡）→ 重画面板 → 试听一记 */
        var v = el.dataset.space || '';
        if (v !== 'off' && v !== 'stereo' && v !== 'wide') break;
        S.settings.space = v;
        save();
        try {
          if (window.NGSfx && NGSfx.setSpace) NGSfx.setSpace(v);
        } catch (e) {}
        try {
          if (window.NGPiano && NGPiano.setSpace) NGPiano.setSpace(v);
        } catch (e) {}
        rebuildPanel();
        try {
          if (window.NGSfx && NGSfx.previewEvent) NGSfx.previewEvent('clue');
        } catch (e) {}
        var nm = v === 'off' ? '关' : v === 'wide' ? '环 绕' : '立 体 声';
        showToast('空间感 · ' + nm, '◉');
        break;
      }
    case 'sfx-tone-open':
      {
        /* 展开 / 收起某个事件的音色选择器（纯面板状态，不进存档） */
        var ev = el.dataset.event || '';
        sfxOpenEv = sfxOpenEv === ev ? null : ev;
        rebuildPanel();
        break;
      }
    case 'pick-sfx-tone':
      {
        /* 给某一个事件单独指定音色：data-tone="" = 跟随方案，"off" = 关掉 */
        var _ev = el.dataset.event || '';
        var tone = el.dataset.tone || '';
        if (!_ev) break;
        if (!S.settings.sfxTone || typeof S.settings.sfxTone !== 'object') S.settings.sfxTone = {};
        if (!tone) delete S.settings.sfxTone[_ev];else S.settings.sfxTone[_ev] = tone;
        save();
        syncSfx();
        rebuildPanel();
        /* 当场试听这一项：tone 为空 = 听「方案给它的那个音」 */
        try {
          if (window.NGSfx) {
            if (tone && tone !== 'off' && NGSfx.previewTone) NGSfx.previewTone(tone);else if (!tone && NGSfx.previewEvent) NGSfx.previewEvent(_ev);
          }
        } catch (e) {}
        break;
      }
    case 'sfx-ev-play':
      {
        /* 试听单个事件（走完整链路：自选 → 故事 → 方案 → 默认） */
        var _ev2 = el.dataset.event || '';
        try {
          if (window.NGSfx && NGSfx.previewEvent) NGSfx.previewEvent(_ev2);
        } catch (e) {}
        break;
      }
    case 'toggle-sfx-all':
      {
        /* 逐项音效：只看常用的 10 项 / 展开全部 */
        sfxShowAll = !sfxShowAll;
        if (!sfxShowAll) sfxOpenEv = null;
        rebuildPanel();
        break;
      }
    case 'settings-fold':
      {
        /* v1.7 设置面板折叠分栏：点折叠头展开/收起（B4.4）
           —— 状态进模块级 SET_FOLDS（不进存档），rebuildPanel 后由
              applyFoldStates() 按它归位，不会全部弹开；
           动画走 MO.foldSection（GSAP height+opacity，可打断），
           tab 音由顶部 TAB_ACTS 分发统一发。 */
        var _id = el.dataset.fold || '';
        if (!(_id in SET_FOLDS)) break;
        SET_FOLDS[_id] = !SET_FOLDS[_id];
        el.setAttribute('aria-expanded', SET_FOLDS[_id] ? 'true' : 'false');
        var root = panelEl();
        var body = root && root.querySelector('[data-fold-body="' + _id + '"]');
        if (body) MO.foldSection(body, SET_FOLDS[_id]);
        break;
      }

    /* v15 · 新版设置面板（夜莺调音台）：原地切换分页，零 DOM 重建、零闪屏 */
    case 'settings-tab':
      {
        var tab = el.dataset.tab || 'quick';
        if (typeof setSettingsTab === 'function') setSettingsTab(tab);
        break;
      }
    case 'settings-search-clear':
      {
        var inp = document.getElementById('ngsetSearch');
        if (inp) inp.value = '';
        if (typeof filterSettingsCards === 'function') filterSettingsCards('');
        break;
      }

    /* v15 · 防闪稳帧护航（auto / on / off） */
    case 'pick-stable':
      {
        var mode = el.dataset.stable || 'auto';
        if (window.NGStable && NGStable.set(mode)) {
          if (window.NGMotion && NGMotion.syncPanelMotion) {
            try {
              NGMotion.syncPanelMotion();
            } catch (e) {}
          }
          rebuildPanel();
          var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
          var msg = mode === 'on' ? isEn ? 'Anti-Flicker Stability · ON' : '强力防闪稳帧 · 已开启' : mode === 'off' ? isEn ? 'Full Visuals · Enabled' : '完整画质 · 已开启' : isEn ? 'Auto Stability Guard · Active' : '防闪自动护航 · 已启用';
          showToast(msg, '✦');
        }
        break;
      }

    /* v15 · 一键画质与流畅场景预设（smooth / balanced / cinema） */
    case 'set-preset':
      {
        var preset = el.dataset.preset || 'balanced';
        var _isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
        if (preset === 'smooth') {
          if (window.NGStable) NGStable.set('on');
          if (window.NGRender) NGRender.set('mobile');
          if (window.NGGlass) NGGlass.set('off');
          if (window.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('off');
          if (window.NGMotion && NGMotion.setPref) NGMotion.setPref('soft');
          if (S && S.settings) S.settings.shatterEffect = false;
          save();
          rebuildPanel();
          showToast(_isEn ? 'Preset · Ultra Smooth & Anti-Flicker' : '已切换 · 极致流畅防闪', '⚡');
        } else if (preset === 'cinema') {
          if (window.NGStable) NGStable.set('off');
          if (window.NGRender) NGRender.set('cinema');
          if (window.NGGlass) NGGlass.set('heavy');
          if (window.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('full');
          if (window.NGMotion && NGMotion.setPref) NGMotion.setPref('full');
          save();
          rebuildPanel();
          showToast(_isEn ? 'Preset · Cinema Full Visuals' : '已切换 · 电影全效', '✦');
        } else {
          if (window.NGStable) NGStable.set('auto');
          if (window.NGRender) NGRender.set('auto');
          if (window.NGGlass) NGGlass.set('soft');
          if (window.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('soft');
          if (window.NGMotion && NGMotion.setPref) NGMotion.setPref('auto');
          save();
          rebuildPanel();
          showToast(_isEn ? 'Preset · Balanced Night' : '已切换 · 夜读均衡', '☾');
        }
        break;
      }
    case 'toggle-bgm':
      {
        /* 背景音乐单独开关：与音效总开关互不影响（音效关掉时 BGM 才一起停） */
        var on = S.settings.bgmOn === false;
        S.settings.bgmOn = on;
        save();
        syncSfx();
        rebuildPanel();
        if (on) {
          /* 打开后立刻接上当前场景的 BGM：重新宣告一次场景即可 */
          try {
            if (window.NGSfx) NGSfx.bgm(view === 'ending' ? 'ending' : view === 'game' ? 'game' : 'title');
          } catch (e) {}
          showToast('背景音乐已开启', '♪');
        }
        break;
      }
    case 'reset-sfx':
      {
        /* 恢复音效默认：方案 / 逐项音色 / 逐项音量 / BGM 音量全部清空。
           总开关与总音量不动 —— 那是「我现在想多大声」，不该被复位。 */
        S.settings.sfxPack = 'piano';
        S.settings.sfxPackV = 3;
        S.settings.sfxTone = {};
        S.settings.sfxGain = {};
        S.settings.bgmVolume = undefined;
        S.settings.bgmOn = true;
        sfxOpenEv = null;
        save();
        syncSfx();
        rebuildPanel();
        sfx('memory');
        showToast('音效已恢复默认', '↺');
        break;
      }
    case 'sfx-check':
      {
        /* 试听四连：点击 → 线索 → 成就 → 幕布（v1.7：复用既有试听 API）。
           previewPack 的排程表就是这四记（0/240/560/980ms）；
           id 传「当前方案」= 不换方案只排程 —— 听感与旧写法一致，
           且 previewPack 内部会清零节流，连点也能重听。 */
        try {
          if (window.NGSfx && NGSfx.previewPack && NGSfx.currentPack) {
            NGSfx.previewPack(NGSfx.currentPack());
          }
        } catch (e) {}
        showToast('音效试听 · 音量 ' + Math.round(sfxVolume() * 100) + '%', '☾');
        break;
      }
    case 'toggle-vibrate':
      {
        S.settings.vibrate = S.settings.vibrate === false; // 未设置过视为开启，点一下关掉
        save();
        rebuildPanel();
        if (S.settings.vibrate) {
          /* v4.3.1 · 面板里发起的反馈：force 放行，否则开了也感觉不到 */
          lastVibAt = 0;
          setTimeout(function () {
            return playPulse(VIB_PRESETS[vibratePreset()].strong, true);
          }, 80);
        }
        break;
      }
    case 'toggle-tts':
      {
        var _on = !ttsOn(); // 独立开关：开→念，关→立刻收声
        S.settings.tts = _on;
        if (!_on) stopSpeak();
        save();
        /* 原来这里在正文里调 render() —— 那是整屏重绘 + 从头打字：
           会闪一下，而且把已经读到的位置全丢掉。现在只更新面板自身；
           开朗读时把当前这段直接念出来，效果一样、阅读不被打断 */
        rebuildPanel();
        if (_on) {
          if (!ttsSupported()) showToast('这台设备没有可用的语音引擎', '✕');else if (view !== 'title') {
            var ps = app.querySelectorAll('.text-box p, .ending-story p');
            var last = ps.length ? ps[ps.length - 1] : null;
            if (last) speak(last.textContent || '');
          }
        }
        break;
      }

    /* ===== v2.2 · 阅读体验：自动阅读 / 护眼暖光 / 快捷键总览 ===== */

    case 'toggle-auto':
      {
        /* 设置面板里的开关；与 HUD 按钮、A 键同一条路径（NGAuto.set 里做存档 + 起表 + 提示） */
        NGAuto.set(!autoAdvanceOn());
        rebuildPanel();
        break;
      }
    case 'auto':
      {
        /* HUD 右上角的播放 / 暂停钮：点一下 = 开 / 关（暂停态点一下就是继续） */
        NGAuto.set(!autoAdvanceOn());
        break;
      }
    case 'pick-auto-speed':
      {
        var _id2 = el.dataset.speed || '';
        if (!AUTO_SPEED[_id2]) break;
        S.settings.autoSpeed = _id2;
        save();
        NGAuto.refresh(); // 正在计时的话按新档位重新起表
        rebuildPanel();
        showToast('自 动 阅 读 · ' + AUTO_SPEED[_id2].name + ' 速（' + AUTO_SPEED[_id2].hint + ' 起）', '✦');
        break;
      }
    case 'pick-warm':
      {
        var _id3 = el.dataset.warm || '';
        if (!WARM_LEVELS[_id3]) break;
        setWarmFilter(_id3);
        rebuildPanel();
        showToast('护 眼 暖 光 · ' + WARM_LEVELS[_id3].name, '☾');
        break;
      }
    case 'keys':
      {
        openKeys();
        break;
      }
    case 'vibe-check':
      {
        var out = [];
        var wc = window.webcat;
        out.push('webcat 对象：' + (wc ? '已注入' : '未注入'));
        out.push('ui.vibrate 接口：' + (wc && wc.ui && typeof wc.ui.vibrate === 'function' ? '有' : '无'));
        out.push('navigator.vibrate：' + (typeof navigator.vibrate === 'function' ? '有' : '无'));
        if (wc && wc.permission && typeof wc.permission.check === 'function') {
          try {
            var p = wc.permission.check(['android.permission.VIBRATE']);
            out.push('权限 granted：' + JSON.stringify(p.granted || []));
            out.push('权限 denied：' + JSON.stringify(p.denied || []));
            out.push('权限 undeclared：' + JSON.stringify(p.undeclared || []));
          } catch (e) {
            out.push('权限查询失败：' + e.message);
          }
        } else {
          out.push('permission 接口：无');
        }
        var ret = '未调用';
        if (wc && wc.ui && typeof wc.ui.vibrate === 'function') {
          try {
            ret = JSON.stringify(wc.ui.vibrate(30));
          } catch (e) {
            ret = '抛错 ' + e.message;
          }
        }
        out.push('vibrate(30) 返回：' + ret);
        setTimeout(function () {
          return vibrate(80);
        }, 500);
        setTimeout(function () {
          return vibrate(200);
        }, 1100);
        out.push('（已排入 80ms / 200ms 两记长震）');
        lastVibeCheck = out.join('\n'); // 存下来：面板重建后结果不会被清掉
        var box = document.getElementById('vibeCheckOut');
        if (box) box.textContent = lastVibeCheck;
        console.log('[震动自检]\n' + lastVibeCheck);
        break;
      }

    /* 复看「进入时的检测报告」：APK 里没有控制台，这是唯一的回头路 */
    case 'report-check':
      {
        showReportAgain();
        break;
      }
    case 'close-panel':
      {
        closePanel();
        break;
      }

    /* 回忆面板：点一下已点亮的结局 → 就地展开尾声与点亮时间 */
    case 'memory-open':
      {
        var _box = panelEl();
        if (!_box) break;
        var prev = _box.querySelector('.end-item.open');
        if (prev && prev !== el) prev.classList.remove('open');
        el.classList.toggle('open');
        break;
      }

    /* ---------------- v1.8 · 成就页 ---------------- */
    case 'ach-filter':
      {
        ACH_VIEW.filter = el.dataset.f || 'all';
        sfx('tab');
        applyAchView();
        break;
      }
    case 'ach-sort':
      {
        ACH_VIEW.sort = el.dataset.s || 'default';
        sfx('tab');
        applyAchView();
        break;
      }
    case 'ach-open':
      {
        var _id4 = el.dataset.id;
        if (!_id4) break;
        if (!S.achievements.includes(_id4)) {
          /* 未解锁：轻微抖一下 + 很轻的 error，绝不揭示内容 */
          MO.clockShake && MO.clockShake(el);
          sfx('error', {
            gain: 0.25
          });
          break;
        }
        openAchDetail(_id4);
        break;
      }
    case 'ach-close':
      {
        closeAchDetail();
        break;
      }

    /* ---------------- v1.8 · 夜地图 / 手记 ---------------- */
    case 'map':
      {
        panel = 'map';
        panelBack = menuBack() || 'nights'; // 从「夜」面板点进来，关闭时退回「夜」
        sfx('panelOpen');
        rebuildPanel({
          animate: true
        });
        break;
      }
    case 'map-node':
      {
        mapNodeTip(el);
        break;
      }
    case 'stats':
      {
        togglePanel('stats');
        break;
      }

    /* v5.0 · 作品导览时间线 */
    case 'gallery':
      {
        /* v7.7：从设置里点进来时记一层，关掉导览要退回设置，而不是掉回标题 */
        togglePanel('gallery', panelBackForSub());
        break;
      }

    /* ---------------- v1.8 · 诊断中心 ---------------- */
    case 'diag':
      {
        openDiag('');
        break;
      }

    /* ---------------- v3.5 · 性能监测中心 ---------------- */
    case 'perf-center':
      {
        if (typeof openPerfCenter === 'function') openPerfCenter();else showToast('性能模块还没加载完 · 稍后再试', '✕');
        break;
      }
    case 'perf-hud':
      {
        /* 面板里也有这个按钮，而那时 NGPerf.start 早已跑过 ——
           只调 start() 会被它的「已启动」判断吞掉，按钮点了没反应。
           这里走 pfHudOn：显式打开浮窗，并清掉「关面板时恢复」的标记。 */
        var ok = typeof pfHudOn === 'function' ? pfHudOn() : window.NGPerf && NGPerf.hud ? (NGPerf.hud(true), true) : false;
        if (ok) {
          showToast('性能浮窗已开 · 在右下角', '◔');
        } else {
          showToast('性能模块还没加载完 · 稍后再试', '✕');
        }
        break;
      }

    /* 帧率档位：只改「目标」，不动屏幕。
       v3.6 起不再按实测值钳制 —— 探测可能不准，不能拿一次测量否定用户的屏幕；
       屏幕上不去时按它的实际值判掉帧，避免整屏误报。 */
    case 'perf-cap':
      {
        var cap = el.dataset.cap || 'auto';
        if (!window.NGPerf || !NGPerf.setCap) break;
        NGPerf.setCap(cap);
        sfx('toggle');
        var hz = NGPerf.hz ? NGPerf.hz() : 0;
        var over = cap !== 'auto' && hz && parseInt(cap, 10) > hz;
        if (over) {
          /* 选了比实测更高的档：顺手重测一次。
             探测本身可能测低（启动最忙那几秒），用户既然说屏幕支持，
             就让测量自己去追 —— 追上了面板会自己改口，不用他再找按钮。 */
          if (NGPerf.reprobe) NGPerf.reprobe();
          showToast('目标 ' + cap + 'Hz · 正在重测屏幕', '◔');
        } else {
          showToast(cap === 'auto' ? '帧率档位 · 自动跟随屏幕' : '帧率档位 · 目标 ' + cap + 'Hz', '◔');
        }
        if (typeof paintPerfCenter === 'function' && typeof pfSnap === 'function') {
          paintPerfCenter(document.querySelector('.perf-panel'), pfSnap());
        }
        break;
      }

    /* v3.6 · 重新测刷新率：探测是个「可能测错」的事，得给用户一个重来的按钮 */
    case 'perf-hz':
      {
        if (!window.NGPerf || !NGPerf.reprobe) break;
        NGPerf.reprobe();
        sfx('toggle');
        showToast('正在重测刷新率 · 让动画跑几秒最准', '⟳');
        break;
      }
    case 'perf-reset':
      {
        if (window.NGPerf && NGPerf.reset) NGPerf.reset();
        if (typeof paintPerfCenter === 'function' && typeof pfSnap === 'function') {
          paintPerfCenter(document.querySelector('.perf-panel'), pfSnap());
        }
        sfx('toggle');
        showToast('已清空采样 · 重新开始', '↺');
        break;
      }
    case 'perf-copy':
      {
        if (!window.NGPerf || !NGPerf.text) break;
        var txt = NGPerf.text();
        try {
          console.log(txt);
        } catch (e) {}
        /* 复用诊断中心的复制通道：file:// 下没有 clipboard 时会弹只读文本框 */
        if (typeof diagCopyText === 'function') {
          diagCopyText(txt, function (ok) {
            return showToast(ok ? '性能报告已复制' : '已全选 · 长按复制', ok ? '✓' : '✎');
          });
        } else {
          showToast('已输出到控制台', '✎');
        }
        break;
      }
    case 'diag-rerun':
      {
        /* 不刷新、不重建状态：只换数据与三块 DOM（音效也不响） */
        rerunDiagnostics();
        break;
      }
    case 'diag-copy-all':
      {
        copyDiagAll();
        break;
      }
    case 'diag-copy-one':
      {
        copyDiagOne(el.dataset.code || '');
        break;
      }

    /* 孤儿存档：第一次点只「上膛」，5 秒内再点才真的删（都有备份） */
    case 'diag-purge-orphans':
      {
        var now = Date.now();
        if (now - (window.__orphanArmAt || 0) > 5000) {
          window.__orphanArmAt = now;
          el.textContent = '再 点 一 次 · 确 认 清 理';
          el.classList.add('is-armed');
          sfx('toggle');
          showToast('会先整份备份，再删掉孤儿存档', '!');
          break;
        }
        window.__orphanArmAt = 0;
        var r = purgeOrphanSaves();
        if (r.noBackup) {
          showToast('备 份 失 败 · 没 有 删 除 任 何 东 西', '✕');
          sfx('error');
          break;
        }
        showToast('已 清 理 ' + r.count + ' 个 孤 儿 存 档' + (r.failed ? ' · ' + r.failed + ' 个失败' : ''), '✓');
        sfx('save');
        /* 自检重跑一遍：条目会自己消失 */
        rerunDiagnostics();
        break;
      }
    case 'diag-more':
      {
        var env = panelEl() && panelEl().querySelector('[data-diag-env]');
        if (env) {
          env.hidden = !env.hidden;
          el.textContent = env.hidden ? '查 看 运 行 环 境' : '收 起 运 行 环 境';
        }
        break;
      }

    /* ---------------- v1.8 · N4 ---------------- */
    case 'pick-tts-rate':
      {
        var _r = Number(el.dataset.rate) || 1;
        S.settings.ttsRate = _r;
        save();
        sfx('tab');
        rebuildPanel();
        showToast('朗 读 语 速 · ' + _r.toFixed(1) + '×', '♪');
        break;
      }
    case 'toggle-tts-mute':
      {
        S.settings.ttsMuteType = !(S.settings.ttsMuteType !== false);
        save();
        sfx('toggle');
        rebuildPanel();
        break;
      }

    /* v1.8 · 线索：长文展开 / 收起 */
    case 'clue-more':
      {
        var card = el.closest('.clue');
        if (!card) break;
        card.classList.toggle('is-open');
        el.textContent = card.classList.contains('is-open') ? '收 起' : '展 开';
        sfx('tab');
        break;
      }
    case 'pick-night':
      {
        var nid = el.dataset.night;
        if (!S.unlockedNights.includes(nid)) return;
        sfx('start');
        MO.veil(function () {
          S.currentNight = nid;
          var ns = currentNightState();
          if (!ns.node) ns.node = currentNightCfg().startNode;
          view = 'game';
          panel = null;
          resetClock();
          save();
          render();
        });
        break;
      }
    case 'pick-theme':
      {
        var tid = el.dataset.theme;
        if (!CFG.themes || !CFG.themes[tid]) return;
        currentThemeId = tid;
        sfx('theme');
        /* animate：颜色变量逐帧插值 → 主题是「化」过去的，不是「跳」过去的；
           光影层与粒子层在 applyTheme 里跟着一起换 */
        applyTheme(CFG.themes[tid], {
          persist: true,
          animate: true
        });
        rebuildPanel(); // 只重画面板：换主题不该重播打字机、打断正在读的正文
        /* v10 · 主页布局跟着主题走：只在主页重绘一次，让 V10 的雨窗首页出现/消失。
           正文/结局里切换不重绘，避免打断正在读的打字机。 */
        try {
          if (view === 'title') render();
        } catch (e) {}
        break;
      }

    /* v4.7 · 氛围背景：换一套只改 html[data-atmos]，渐变由 css/atmos.css 接管。
       不重建面板 —— 重建会跳回顶部，折叠状态也要重算。 */
    case 'pick-atmos':
      {
        var aid = el.dataset.atmos;
        if (!window.NGAtmos || !NGAtmos.set(aid)) return;
        var row = el.closest('.setting-row');
        if (row) {
          row.querySelectorAll('[data-act="pick-atmos"]').forEach(function (b) {
            b.classList.toggle('active', b.dataset.atmos === aid);
          });
          var head = row.querySelector('.setting-label b');
          var _isEn2 = !!(window.NGI18N && NGI18N.locale === 'en-US');
          if (head) head.textContent = aid === 'auto' ? _isEn2 ? 'Auto' : '自动' : NGAtmos.label(aid, {
            en: _isEn2
          });
        }
        break;
      }

    /* v4.8 · 流光：只改 html[data-flow]，色斑的动画由 CSS 接管。
       跟氛围分开成两条分支，是因为它们正交：颜色不变也能关动效。 */
    case 'pick-flow':
      {
        var fid = el.dataset.flowId;
        if (!window.NGAtmos || !NGAtmos.setFlow(fid)) return;
        var _row = el.closest('.setting-row');
        if (_row) {
          _row.querySelectorAll('[data-act="pick-flow"]').forEach(function (b) {
            b.classList.toggle('active', b.dataset.flowId === fid);
          });
          var _head = _row.querySelector('.setting-label b');
          var _isEn3 = !!(window.NGI18N && NGI18N.locale === 'en-US');
          if (_head) _head.textContent = NGAtmos.flowLabel(fid, {
            en: _isEn3
          });
        }
        break;
      }

    /* v5.3 · 背景场景：随机 / 按族随机 / 钉死一套。
       换的是 CSS 变量 + shader uniform，不重建面板 —— 面板会跳回顶部。 */
    case 'pick-bg':
    case 'pick-scene':
      {
        if (!window.NGScene) return;
        var _v = el.dataset.bg || el.dataset.scene || 'auto';
        if (!NGScene.setPref(_v)) return;
        syncBgRow(el.closest('.bg-row'));
        if (typeof sfx === 'function') sfx('click');
        break;
      }
    case 'reroll-bg':
      {
        if (!window.NGScene) return;
        NGScene.reroll();
        syncBgRow(el.closest('.bg-row'));
        if (typeof sfx === 'function') sfx('click');
        break;
      }

    /* v4.7 · 磨砂玻璃：换档只改 html[data-glass]，卡片上的 filter 由 CSS 接管 */
    case 'pick-lift':
      {
        var lv = el.dataset.lift || 'std';
        if (!S.settings) return;
        S.settings.bgLift = lv;
        save();
        try {
          var th = typeof resolveTheme === 'function' ? resolveTheme(S.settings.themeId) : null;
          if (th && typeof applyTheme === 'function') applyTheme(th, {
            instant: true
          });
        } catch (e) {}
        var _row2 = el.closest('.setting-row');
        if (_row2) {
          _row2.querySelectorAll('[data-act="pick-lift"]').forEach(function (b) {
            b.classList.toggle('active', b.dataset.lift === lv);
          });
          var _head2 = _row2.querySelector('.setting-label b');
          if (_head2) _head2.textContent = {
            dim: '暗',
            std: '标 准',
            bright: '亮'
          }[lv] || '标 准';
        }
        showToast('背景亮度 · ' + ({
          dim: '暗',
          std: '标 准',
          bright: '亮'
        }[lv] || '标 准'), '☀');
        break;
      }
    case 'pick-glass':
      {
        var _lv = el.dataset.level;
        if (!window.NGGlass || !NGGlass.set(_lv)) return;
        var _row3 = el.closest('.setting-row');
        if (_row3) {
          _row3.querySelectorAll('[data-act="pick-glass"]').forEach(function (b) {
            b.classList.toggle('active', b.dataset.level === _lv);
          });
          var _head3 = _row3.querySelector('.setting-label b');
          var _isEn4 = !!(window.NGI18N && NGI18N.locale === 'en-US');
          if (_head3) _head3.textContent = NGGlass.label(_lv, {
            en: _isEn4
          });
          var note = _row3.querySelector('.setting-note');
          var cur = NGGlass.LEVELS.filter(function (l) {
            return l.id === _lv;
          })[0];
          if (note && cur) {
            note.textContent = _isEn4 ? 'Blurred glass behind cards and choices — ' + (cur.descEn || cur.desc) + '. Turn it off on older phones to save GPU time.' : '卡片与选项背后的背景模糊——' + cur.desc + '。老机型掉帧就关掉，关掉后不建合成层。';
          }
        }
        break;
      }

    /* v4.9.4 · 渲染路线：手机版 / 电脑版 / 自动
       ---------------------------------------------------------
       切换只改 html[data-render]，CSS 立刻换一套画法 —— 不重建面板、
       不重载页面、不动存档。动效清单两边完全一致，只是合成方式不同。 */
    case 'pick-render':
      {
        var md = el.dataset.mode;
        if (!window.NGRender || !NGRender.set(md)) return;
        var _row4 = el.closest('.setting-row');
        var _isEn5 = !!(window.NGI18N && NGI18N.locale === 'en-US');
        var eff = NGRender.current();
        if (_row4) {
          /* 两张方案卡：切换 on 态、角标、按钮文案 */
          _row4.querySelectorAll('.render-card').forEach(function (card) {
            var on = card.dataset.mode === md;
            card.classList.toggle('on', on);
            var pick = card.querySelector('.rc-pick');
            if (pick) pick.textContent = on ? _isEn5 ? 'IN USE' : '使 用 中' : _isEn5 ? 'USE' : '用 这 个';
            var live = on && (md === 'mobile' && eff === 'mobile' || md === 'cinema' && eff === 'cinema');
            var head = card.querySelector('.rc-head');
            var em = head && head.querySelector('em');
            if (live && head && !em) {
              em = document.createElement('em');
              em.textContent = _isEn5 ? 'ACTIVE' : '生效中';
              head.appendChild(em);
            } else if (!live && em) {
              em.remove();
            }
          });
          /* 自动 chip */
          _row4.querySelectorAll('.render-auto .chip').forEach(function (b) {
            b.classList.toggle('active', b.dataset.mode === md);
          });
          /* 右侧当前值 */
          var _head4 = _row4.querySelector('.setting-label b');
          if (_head4) {
            var effName = eff === 'mobile' ? _isEn5 ? 'Phone' : '手机版' : _isEn5 ? 'Desktop' : '电脑版';
            _head4.textContent = md === 'auto' ? _isEn5 ? 'Auto · ' + effName : '自动 · ' + effName : md === 'mobile' ? _isEn5 ? 'Phone' : '手机版' : _isEn5 ? 'Desktop' : '电脑版';
          }
        }
        showToast(_isEn5 ? 'Render · ' + NGRender.label(md, {
          en: true
        }) : '渲染方案 · ' + NGRender.label(md), '◔');
        break;
      }

    /* v5.1 · 背景引擎：自动 / WebGL / 兼容
       ---------------------------------------------------------
       只改「谁来画背景」：WebGL 用一张画布替代六个全屏 DOM 层，
       兼容档回到原来的 CSS 氛围层。两条路线配色一致，不重建面板。 */
    case 'pick-bg-engine':
      {
        var _mode = el.dataset.engine || 'auto';
        if (!window.NGGL || !NGGL.setPref(_mode)) return;
        var _row5 = el.closest('.setting-row');
        var _isEn6 = !!(window.NGI18N && NGI18N.locale === 'en-US');
        if (_row5) {
          _row5.querySelectorAll('[data-act="pick-bg-engine"]').forEach(function (b) {
            b.classList.toggle('active', b.dataset.engine === _mode);
          });
          var _info = NGGL.info();
          var _on2 = !!_info.active;
          var _head5 = _row5.querySelector('.setting-label b');
          if (_head5) {
            var name = _mode === 'off' ? _isEn6 ? 'Compatible' : '兼 容' : _mode === 'on' ? 'WebGL' : _isEn6 ? 'Auto · ' + (_on2 ? 'WebGL' : 'Compatible') : '自动 · ' + (_on2 ? 'WebGL' : '兼 容');
            _head5.textContent = name;
          }
        }
        var info = NGGL.info();
        showToast(_isEn6 ? info.active ? 'Background · WebGL' : 'Background · CSS layers' : info.active ? '背景引擎 · WebGL' : '背景引擎 · CSS 兼容层', '◈');
        break;
      }

    /* v5.1 · 环境音景：雨 / 风 / 夜（合成底噪，跟着存档走） */
    case 'pick-ambient':
      {
        var _id5 = el.dataset.ambient || 'off';
        if (!window.NGSfxAmbient || !NGSfxAmbient.set(_id5)) return;
        /* 滑杆只在「开」时出现：切档后重建一次面板（不打断正文） */
        rebuildPanel();
        var _isEn7 = !!(window.NGI18N && NGI18N.locale === 'en-US');
        showToast((_isEn7 ? 'Room tone · ' : '环境音 · ') + NGSfxAmbient.label(_id5, {
          en: _isEn7
        }), '♪');
        break;
      }

    /* v4.7 · 换字体：不重建面板（重建会跳回顶部、折叠状态也要重算），
       只换 html[data-font]，字形全局立刻生效；选中态就地更新。 */
    case 'pick-font':
      {
        var _fid = el.dataset.font;
        if (!window.NGFonts || !NGFonts.set(_fid)) return;
        var _row6 = el.closest('.font-row');
        if (_row6) {
          _row6.querySelectorAll('.font-card').forEach(function (b) {
            var on = b.dataset.font === _fid;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          var _head6 = _row6.querySelector('.setting-label b');
          if (_head6) _head6.textContent = NGFonts.label(_fid, {
            en: !!(window.NGI18N && NGI18N.locale === 'en-US')
          });
          var _note = _row6.querySelector('.setting-note');
          var pack = NGFonts.PACKS.filter(function (p) {
            return p.id === _fid;
          })[0];
          var _isEn8 = !!(window.NGI18N && NGI18N.locale === 'en-US');
          if (_note && pack) {
            _note.textContent = _isEn8 ? 'Eight built-in pairings of a Chinese face with a matching Latin one. Switching is instant and saved per slot — ' + (pack.descEn || '') + '.' : '八套内置方案，每套是一款中文 + 一款配对的西文，换上去立刻生效，按存档分别记住。当前这套：' + pack.desc + '。';
          }
        }
        break;
      }
    case 'pick-typing':
      {
        var pid = el.dataset.preset;
        if (!TYPING_PRESETS[pid]) return;
        S.settings.typingPreset = pid;
        S.settings.baseDelay = TYPING_PRESETS[pid].baseDelay;
        save();
        rebuildPanel();
        break;
      }

    /* —— 打字机 / 阅读（v1.4）：改完只更新面板与视窗，不重绘正文、不闪屏 —— */
    case 'pick-engine':
      {
        var _id6 = el.dataset.engine;
        if (!ENGINE_TABLE[_id6]) return;
        S.settings.typingEngine = _id6;
        save();
        rebuildPanel();
        break;
      }
    case 'pick-tw':
      {
        var _id7 = el.dataset.tw;
        if (!TW_EFFECTS[_id7]) return;
        S.settings.twEffect = _id7;
        save();
        applyReadingPrefs();
        rebuildPanel();
        break;
      }
    case 'pick-cursor':
      {
        var _id8 = el.dataset.cursor;
        if (!CURSOR_STYLES[_id8]) return;
        S.settings.cursorStyle = _id8;
        save();
        applyReadingPrefs();
        rebuildPanel();
        break;
      }
    case 'pick-pagemode':
      {
        var _id9 = el.dataset.mode;
        if (!PAGE_MODES[_id9]) return;
        S.settings.pageMode = _id9;
        save();
        applyReadingPrefs();
        rebuildPanel();
        break;
      }
    case 'toggle-shatter':
      {
        /* v6.3 · 碎字消散：只在设置里手动开，写存档 + 立即写 DOM */
        S.settings.shatterEffect = el.dataset.shatter === 'on';
        save();
        applyReadingPrefs();
        rebuildPanel();
        break;
      }
    case 'toggle-mindread':
      {
        /* v7.0 · 读心模式：默认关；只写设置，引擎 tick 自动同步启用状态。
           开时给一句轻提示说明它做什么、不做什么。 */
        var _on3 = el.dataset.mindread === 'on';
        S.settings.mindRead = _on3;
        save();
        if (window.NGMood) NGMood.enable(_on3);
        rebuildPanel();
        if (_on3) showToast('读心模式已开 · 只读操作节奏，不读文字不联网', '✦');
        break;
      }
    case 'toggle-pace':
      {
        /* v7.1 · 阅读节奏：只写设置，NGPace 每 tick 自动同步。 */
        var _on4 = el.dataset.pace !== 'off';
        S.settings.paceAdapt = _on4;
        save();
        if (window.NGPace) NGPace.enable(_on4);
        rebuildPanel();
        if (_on4) showToast('阅读节奏已开 · 会随你的读速温和调整打字', '✦');
        break;
      }
    case 'toggle-echo':
      {
        /* v7.2 · 结局回声：默认开；关掉后下一次结局页不再出现那段话。 */
        var _on5 = el.dataset.echo !== 'off';
        S.settings.endingEcho = _on5;
        save();
        rebuildPanel();
        if (_on5) showToast('结局回声已开 · 走完一条线会有一封短信', '✦');
        break;
      }
    case 'toggle-llm':
      {
        /* v7.1 · 夜莺信箱开关：默认关；信箱面板独立打开。 */
        var _on6 = el.dataset.llm === 'on';
        S.settings.llmOn = _on6;
        save();
        if (window.NGLlm) NGLlm.enable(_on6);
        rebuildPanel();
        if (_on6) showToast('夜 莺 的 耳 朵 已 开 · 本 区 多 出「信 箱」入 口', '✦');
        break;
      }
    case 'letter':
      {
        togglePanel('letter', panelBackForSub());
        break;
      }
    case 'llm-load-model':
      {
        if (!window.NGLlm) break;
        /* v7.4：状态与进度由 NGLlm.on(progress) → llmPaint() 推进，
           这里只负责发起，并保证有存疑时重试一次能过。 */
        var again = NGLlm.mode() === 'fail';
        S.settings.llmModel = true;
        save();
        if (typeof llmPaint === 'function') llmPaint();
        if (again) showToast('再试一次 · 这次会换下载源', '↻');
        NGLlm.loadSemantic(again).then(function (ok) {
          if (typeof llmPaint === 'function') llmPaint();
          if (ok) {
            showToast('夜莺听懂你的意思了 · 现在按故事回应', '✦');
          } else {
            var st = NGLlm.get();
            showToast(st.text || '这次没加载成功，可以重试', '!');
          }
        });
        break;
      }
    case 'llm-unload':
      {
        if (!window.NGLlm) break;
        S.settings.llmModel = false;
        save();
        NGLlm.unload();
        if (typeof llmPaint === 'function') llmPaint();
        rebuildPanel();
        showToast('语义模型已关闭 · 回信改用关键词，功能还在', '·');
        break;
      }
    case 'llm-forget':
      {
        if (!window.NGLlm) break;
        if (!confirm('删除本机已下载的语义模型？（约 24MB，下次要重新下载）')) break;
        S.settings.llmModel = false;
        save();
        NGLlm.forget().then(function () {
          if (typeof llmPaint === 'function') llmPaint();
          rebuildPanel();
          showToast('已删除本机模型缓存', '✕');
        });
        break;
      }
    case 'open-exp':
      {
        /* 从信箱跳到「设置 › 实验功能」，把折叠区展开：
           不再让玩家自己在一堆分区里找。 */
        SET_FOLDS.exp = true;
        if (panel !== 'settings') togglePanel('settings', menuBack());else rebuildPanel();
        var node = document.querySelector('[data-fold="exp"]');
        if (node && node.scrollIntoView) {
          setTimeout(function () {
            try {
              node.scrollIntoView({
                block: 'center',
                behavior: 'smooth'
              });
            } catch (e) {
              node.scrollIntoView();
            }
          }, 160);
        }
        break;
      }
    case 'letter-send':
      {
        if (!window.NGLlm) break;
        var input = document.getElementById('letterInput');
        var replyBox = document.getElementById('letterReply');
        var count = document.getElementById('letterCount');
        if (!input || !replyBox) break;
        var text = (input.value || '').trim();
        if (!text) {
          showToast('先写一句再说吧', '!');
          return;
        }
        replyBox.classList.add('is-thinking');
        replyBox.textContent = '夜莺正在落笔…';
        NGLlm.reply(text).then(function (r) {
          replyBox.classList.remove('is-thinking');
          replyBox.textContent = r;
          input.value = '';
          if (count) count.textContent = '0';
          sfx('choice');
        });
        break;
      }
    case 'toggle-follow':
      {
        S.settings.autoFollow = el.dataset.follow !== 'off';
        save();
        applyReadingPrefs();
        if (!typer.active) scrollToEnd();
        rebuildPanel();
        break;
      }
    case 'toggle-reread':
      {
        /* v1.9 · ②「记忆褪色」开关：
           关掉 = 正文永远按首读样式（不写 data-reread）；开回来 = 按已读次数上档。
           这里只改属性、不重渲染正文 —— 重渲染会白白多渲染一次，还可能打断打字。 */
        S.settings.rereadFx = !rereadFxOn();
        save();
        applyRereadFx();
        rebuildPanel();
        break;
      }
    case 'toggle-smooth':
      {
        /* v1.9d · 平滑滚动（Lenis）开关：
           开 = 立刻挂到当前正文视窗上；关 = 立刻销毁，回到系统原生滚动。
           库不在位 / 触摸设备 / 减少动态时 NGLenis.mount() 自己会什么都不做，
           所以这里不用再判一遍，也不会报错。 */
        S.settings.smoothScroll = !smoothScrollOn();
        save();
        if (S.settings.smoothScroll) NGLenis.mount();else NGLenis.destroy();
        rebuildPanel();
        showToast(S.settings.smoothScroll ? '平滑滚动已开启' : '平滑滚动已关闭', '⇅');
        break;
      }
    case 'pick-dock':
      {
        S.settings.choicesDock = el.dataset.dock === 'inline' ? 'inline' : 'dock';
        save();
        applyReadingPrefs();
        rebuildPanel();
        break;
      }
    case 'pick-choice':
      {
        var _id0 = el.dataset.choice;
        if (!CHOICE_STYLES[_id0]) return;
        S.settings.choiceStyle = _id0;
        save();
        applyChoiceStyle();
        rebuildPanel();
        sfx('click');
        break;
      }
    case 'pick-vib':
      {
        var vid = el.dataset.vib;
        if (!VIB_PRESETS[vid]) return;
        S.settings.vibrate = true;
        S.settings.vibrateStyle = vid;
        save();
        rebuildPanel();
        lastVibAt = 0;
        /* v4.3.1 · force：试听是面板自己发起的，不能被面板暂停吞掉 */
        setTimeout(function () {
          return playPulse(VIB_PRESETS[vid].strong, true);
        }, 60); // 换完立刻给一记示范
        break;
      }
    case 'hard-reset':
      {
        if (confirm('确定要重置当前存档吗？此操作不可撤销。')) {
          MO.veil(function () {
            var slotId = currentSlotId;
            slotDelete(slotId);
            S = freshState();
            /* v4.2：readCount 随 freshState() 归零了，但「会话内已结算过哪个节点」
               这两个记忆还留在模块作用域里 —— 不清掉，重置后重读会被当成已记过。 */
            try {
              lastCountKey = null;
              pendingCountKey = null;
            } catch (e) {}
            currentThemeId = S.settings.themeId || CFG.defaultTheme || 'default';
            applyTheme(resolveTheme(currentThemeId));
            view = 'title';
            panel = null;
            resetClock();
            save();
            render();
          });
        }
        break;
      }
    case 'archive-tab':
      {
        /* tab 音由顶部 TAB_ACTS 分发统一发（B7.3），这里只管业务 */
        var t = el.dataset.tab === 'story' ? 'story' : 'memory';
        if (t === archiveTab) return;
        archiveTab = t;
        rebuildPanel();
        break;
      }
    case 'immerse':
      {
        NGImm.toggle();
        rebuildPanel();
        break;
      }
    case 'toggle-lamp':
      {
        S.settings.lamp = !(S.settings.lamp !== false);
        save();
        NGImm.sync();
        rebuildPanel();
        showToast(S.settings.lamp ? '提灯 · 开' : '提灯 · 关', '☾');
        break;
      }
    case 'pick-motion':
      {
        var _p = el.dataset.motion || 'auto';
        if (window.NGMotion && NGMotion.setPref) NGMotion.setPref(_p);
        rebuildPanel();
        var label = {
          auto: '跟随系统',
          full: '完整',
          soft: '柔和',
          off: '关闭'
        }[_p] || _p;
        showToast('动效 · ' + label, '✦');
        break;
      }
    case 'toggle-bg':
      {
        var layer = el.dataset.layer;
        if (!BG_LAYER_NAMES[layer]) return;
        var off = S.settings.bgOff;
        var at = off.indexOf(layer);
        if (at >= 0) off.splice(at, 1);else off.push(layer);
        save();
        applyTheme(resolveTheme(currentThemeId)); // 同步重建星空 + 光影层
        rebuildPanel();
        break;
      }
    case 'reset-bg':
      {
        S.settings.bgOff = [];
        S.settings.bgIntensity = 1;
        save();
        applyTheme(resolveTheme(currentThemeId));
        rebuildPanel();
        showToast('光影已恢复主题默认', '☾');
        break;
      }

    /* v11.3 · 忘掉一件东西 / 想起来 */
    case 'forget':
      {
        var k = el.dataset.clue;
        var ns = currentNightState();
        if (!k || !ns.clues || !ns.clues.includes(k)) break;
        ns.clues = ns.clues.filter(function (x) {
          return x !== k;
        });
        if (!Array.isArray(ns.forgot)) ns.forgot = [];
        if (!ns.forgot.includes(k)) ns.forgot.push(k);
        save();
        sfx('toggle');
        rebuildPanel();
        showToast('忘 掉 了 · ' + (((CFG.clues || {})[k] || {}).name || k), '◇');
        break;
      }
    case 'recall':
      {
        var _ns2 = currentNightState();
        if (!Array.isArray(_ns2.forgot) || !_ns2.forgot.length) break;
        _ns2.forgot.forEach(function (k) {
          if (!_ns2.clues.includes(k)) _ns2.clues.push(k);
        });
        _ns2.forgot = [];
        _ns2.memory = Math.max(0, (_ns2.memory || 0) - 2);
        try {
          resetClock();
        } catch (e) {}
        save();
        sfx('memory');
        rebuildPanel();
        showToast('都 想 起 来 了 · 记 忆 -2', '◇');
        break;
      }
    case 'go':
      {
        var to = el.dataset.to;
        var night = currentNightCfg();
        var _ns3 = currentNightState();
        var _node2 = night.nodes[_ns3.node];
        var ctx = {
          S: _ns3,
          night: night
        };
        var choices = buildChoices(_node2, ctx);
        var choice = choices[parseInt(el.dataset.idx)];
        /* v11.3 · 沉默：按下去不立刻走，先安静 2.5 秒。
           这段时间里没有音乐、没有提示 —— 它就是那三秒钟。 */
        if (el.dataset.silent) {
          var stayNight = S.currentNight,
            stayNode = _ns3.node;
          document.querySelectorAll('.choices button').forEach(function (b) {
            b.disabled = true;
          });
          el.classList.add('is-waiting');
          setTimeout(function () {
            try {
              if (screen !== 'game' || S.currentNight !== stayNight) return;
              var curNs = currentNightState();
              if (!curNs || curNs.node !== stayNode) return;
              go(to, choice);
            } catch (e) {}
          }, 2500);
          break;
        }
        go(to, choice);
        break;
      }
  }
});
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'ngsetSearch') {
    if (typeof filterSettingsCards === 'function') filterSettingsCards(e.target.value || '');
    return;
  }
  if (e.target.id === 'speedRange' || e.target.id === 'sumSpeedRange') {
    /* v1.7：text 分区与「常用」摘要栏各有一根同源滑杆（同 id 不同源），
       写同一项 settings.baseDelay，各自更新自己行内的标签 */
    var v = Math.min(100, Math.max(15, parseInt(e.target.value, 10) || 45));
    S.settings.baseDelay = v;
    var pct = Math.round((1 - (v - 15) / 85) * 100);
    var row = e.target.closest('.setting-row');
    if (row) {
      var label = row.querySelector('.setting-label b');
      if (label) label.textContent = pct + '%';
    }
    save();
    syncSummaryBits(); // 摘要栏 / 折叠头文字同步（不重建面板）
  }
  if (e.target.id === 'bgRange') {
    var _v2 = Math.min(140, Math.max(30, parseInt(e.target.value, 10) || 100));
    S.settings.bgIntensity = _v2 / 100;
    var _row7 = e.target.closest('.setting-row');
    if (_row7) {
      var _label = _row7.querySelector('.setting-label b');
      if (_label) _label.textContent = _v2 + '%';
    }
    save();
    previewBackground(); // 节流即时预览：只改浓度，不重建星空 / 时间线 / 粒子
  }
  if (e.target.id === 'sfxRange' || e.target.id === 'sumSfxRange') {
    var _e$target$closest;
    /* v1.7：sfx 分区与「常用」摘要栏各一根同源滑杆（B4.1 冲突处理） */
    var _v3 = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
    S.settings.sfxVolume = _v3 / 100;
    var _label2 = (_e$target$closest = e.target.closest('.setting-row')) === null || _e$target$closest === void 0 ? void 0 : _e$target$closest.querySelector('.setting-label b');
    if (_label2) _label2.textContent = _v3 + '%';
    save();
    syncSfx(); // 音量即时生效（拖动就能听见）
    syncSummaryBits(); // 摘要栏「音量」/ sfx 折叠头同步
  }

  /* —— 音效 v1.6：背景音乐音量（与音效分开）—— */
  if (e.target.id === 'bgmRange') {
    var _e$target$closest2;
    var _v4 = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
    S.settings.bgmVolume = _v4 / 100;
    var _label3 = (_e$target$closest2 = e.target.closest('.setting-row')) === null || _e$target$closest2 === void 0 ? void 0 : _e$target$closest2.querySelector('.setting-label b');
    if (_label3) _label3.textContent = _v4 + '%';
    save();
    syncSfx(); // BGM 音量即时生效，不用等换曲
    syncSummaryBits(); // B1.1-14③：摘要栏一并对齐（防未来字段扩展漏同步）
  }

  /* —— 音效 v5.1：环境音景音量（雨 / 风 / 夜）—— */
  if (e.target.id === 'ambientRange') {
    var _v5 = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
    if (window.NGSfxAmbient && NGSfxAmbient.setVolume(_v5 / 100)) {
      var _e$target$closest3;
      var _label4 = (_e$target$closest3 = e.target.closest('.setting-row')) === null || _e$target$closest3 === void 0 ? void 0 : _e$target$closest3.querySelector('.setting-label b');
      if (_label4) {
        var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
        _label4.textContent = NGSfxAmbient.label(NGSfxAmbient.pref(), {
          en: isEn
        }) + ' · ' + _v5 + '%';
      }
    }
  }

  /* —— 音效 v1.6：逐项音效的音量（每个事件一根滑杆）——
     data-sfxgain="type" 之类；写进 settings.sfxGain[事件名]。
     不重建面板：拖的时候只更新这一行右侧的百分比，手指才不会被"顶回去"。 */
  if (e.target.dataset && e.target.dataset.sfxgain) {
    var _e$target$closest4;
    var ev = e.target.dataset.sfxgain;
    var _v6 = Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0));
    if (!S.settings.sfxGain || typeof S.settings.sfxGain !== 'object') S.settings.sfxGain = {};
    S.settings.sfxGain[ev] = _v6 / 100;
    var _pct = (_e$target$closest4 = e.target.closest('.sfx-ev')) === null || _e$target$closest4 === void 0 ? void 0 : _e$target$closest4.querySelector('.sfx-ev-pct');
    if (_pct) _pct.textContent = _v6 + '%';
    save();
    syncSfx();
  }

  /* —— 打字机 / 阅读（v1.4）—— */
  if (e.target.id === 'linesRange') {
    var _e$target$closest5;
    var _v7 = Math.min(14, Math.max(0, parseInt(e.target.value, 10)));
    S.settings.pageLines = Number.isFinite(_v7) ? _v7 : 6;
    var _label5 = (_e$target$closest5 = e.target.closest('.setting-row')) === null || _e$target$closest5 === void 0 ? void 0 : _e$target$closest5.querySelector('.setting-label b');
    if (_label5) _label5.textContent = S.settings.pageLines > 0 ? S.settings.pageLines + ' 行' : '不 限';
    save();
    previewReading();
  }
  if (e.target.id === 'followAtRange') {
    var _e$target$closest6;
    var _v8 = Math.min(85, Math.max(25, parseInt(e.target.value, 10) || 58));
    S.settings.followAt = _v8 / 100;
    var sp = (_e$target$closest6 = e.target.closest('.pair')) === null || _e$target$closest6 === void 0 ? void 0 : _e$target$closest6.querySelector('span');
    if (sp) sp.textContent = '位 置 ' + _v8 + '%';
    save();
    previewReading();
  }
  if (e.target.id === 'followSpeedRange') {
    var _e$target$closest7;
    var _v9 = Math.min(100, Math.max(10, parseInt(e.target.value, 10) || 45));
    S.settings.followSpeed = _v9 / 100;
    var _sp = (_e$target$closest7 = e.target.closest('.pair')) === null || _e$target$closest7 === void 0 ? void 0 : _e$target$closest7.querySelector('span');
    if (_sp) _sp.textContent = '速 度 ' + (_v9 / 100).toFixed(2) + 's';
    save();
    previewReading();
  }
  if (e.target.id === 'readScaleRange') {
    var _e$target$closest8;
    var _v0 = Math.min(135, Math.max(85, parseInt(e.target.value, 10) || 100));
    S.settings.readScale = _v0 / 100;
    var _label6 = (_e$target$closest8 = e.target.closest('.setting-row')) === null || _e$target$closest8 === void 0 ? void 0 : _e$target$closest8.querySelector('.setting-label b');
    if (_label6) _label6.textContent = _v0 + '%';
    save();
    previewReading();
  }
  if (e.target.id === 'readLineRange') {
    var _e$target$closest9;
    var _v1 = Math.min(260, Math.max(160, parseInt(e.target.value, 10) || 200));
    S.settings.readLine = _v1 / 100;
    var _label7 = (_e$target$closest9 = e.target.closest('.setting-row')) === null || _e$target$closest9 === void 0 ? void 0 : _e$target$closest9.querySelector('.setting-label b');
    if (_label7) _label7.textContent = (_v1 / 100).toFixed(2);
    save();
    previewReading();
  }
});

/* 滑杆「落手一记」（v1.7）：按下即响、松手不补；节流交给 sfx 层（200ms）。
   覆盖全部 .setting-slider（含逐项音效的 data-sfxgain 滑杆）。 */
document.addEventListener('pointerdown', function (e) {
  var t = e.target;
  if (t && t.classList && t.classList.contains('setting-slider')) sfx('slider');
}, {
  passive: true
});
clockWidget.addEventListener('click', function () {
  shakeClock();
  if (typer.active) {
    typer.skip = true;
    sfx('skip');
  }
});
document.body.addEventListener('click', function (e) {
  var hs = e.target.closest('.hotspot');
  if (!hs) return;
  if (typer.active) typer.skip = true;
  var key = hs.dataset.key;
  var ns = currentNightState();
  if (ns.hotUsed[key]) return;
  ns.hotUsed[key] = 1;
  save();
  MO.hotspotUse(hs); // 呼吸停掉 → 收成一记暗点并放开指针
  sfx('hotspot');
  var txt = hs.dataset.text;
  var box = document.createElement('div');
  box.className = 'hotspot-text';
  box.textContent = txt;
  var r = hs.getBoundingClientRect();
  box.style.left = r.right + 14 + 'px';
  box.style.top = r.top + r.height / 2 - 14 + 'px';
  document.body.appendChild(box);
  requestAnimationFrame(function () {
    var br = box.getBoundingClientRect();
    if (br.right > window.innerWidth - 12) {
      box.style.left = r.left - br.width - 14 + 'px';
    }
    if (br.bottom > window.innerHeight - 12) {
      box.style.top = window.innerHeight - br.height - 12 + 'px';
    }
    MO.bubbleIn(box);
  });
  setTimeout(function () {
    var gone = false;
    var finish = function finish() {
      if (gone) return;
      gone = true;
      box.remove();
    };
    MO.bubbleOut(box, finish);
    setTimeout(finish, 800);
  }, (CFG.settings || {}).hotspotDuration || 3400);
});

/* =========================================================
   v2.2 · 键盘统一入口
   ---------------------------------------------------------
   以前是一串 if 往上叠（Esc → 数字键 → H → 空格）。现在把「谁能抢键」
   一次说清楚，并让快捷键总览面板（?）与本处同源：
     ① 输入类目标（INPUT / TEXTAREA / SELECT / contenteditable）一律不抢；
     ② 带 ⌘ / Ctrl / Alt 的组合键一律不抢（系统快捷键优先）；
     ③ 面板开着时：只认 Esc、?、以及设置面板里的数字键 1–9；
     ④ 只有正文 / 结局屏才认：空格 / 回车、A、H、L。
   新增键位 → 同时更新 SHORTCUT_GROUPS（就是 ? 面板里那张表）。
   ========================================================= */
function isTypingTarget(t) {
  if (!t) return false;
  var tag = t.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable === true;
}
document.addEventListener('keydown', function (e) {
  if (window.NGOnboard && typeof NGOnboard.open === 'function' && NGOnboard.open()) return;
  var field = isTypingTarget(e.target);
  var mod = e.metaKey || e.ctrlKey || e.altKey;

  /* ① Esc 最高优先：成就浮层 → 面板。
     （原先这句排在 return 之后，面板永远关不掉 —— v1.9 已修，这里保持最前） */
  if (e.key === 'Escape') {
    if (panel === 'achievements' && ACH_VIEW.openId) {
      closeAchDetail();
      return;
    }
    if (panel) {
      e.preventDefault();
      closePanel();
      return;
    }
    return;
  }

  /* ② ? / Shift + / = 快捷键总览：任何界面都能开，输入框里不抢
     （开屏正在播时不开：那层是 z260，面板会被整层盖住，反而像「没反应」） */
  if (!field && !mod && (e.key === '?' || e.key === '/' && e.shiftKey)) {
    if (window.NGSplash && typeof NGSplash.active === 'function' && NGSplash.active()) return;
    e.preventDefault();
    openKeys();
    return;
  }

  /* ③ S = 设置 / 收起设置
     v7.7：引导完成页一直写着「或按 S」，但这条键从来没实现过 —— 按下去没反应。
     放在「面板全部让位」之前，才能用同一个键收起来。 */
  if (!field && !mod && (e.key === 's' || e.key === 'S')) {
    if (panel === 'settings') {
      e.preventDefault();
      closePanel();
      return;
    }
    if (panel) return;
    if (window.NGSplash && typeof NGSplash.active === 'function' && NGSplash.active()) return;
    e.preventDefault();
    togglePanel('settings', menuBack());
    return;
  }

  /* ④ 设置面板内：数字键切换音效方案（v1.6；v3.0 起分组）
     1–9 = 旧版九套（保持原来的位置，老玩家不用重新记）
     0   = 新版钢琴（v3.8 起有两套混音，按 0 在 A / B 之间循环） */
  if (panel === 'settings' && !field && !mod && /^[0-9]$/.test(e.key || '')) {
    var all = sfxPacks();
    var legacy = all.filter(function (p) {
      return p.group !== 'piano';
    });
    var pianos = all.filter(function (p) {
      return p.group === 'piano';
    });
    var pk = null;
    if (e.key === '0') {
      if (!pianos.length) return;
      var cur = window.NGSfx && NGSfx.currentPack ? NGSfx.currentPack() : '';
      var idx = pianos.findIndex(function (p) {
        return p.id === cur;
      });
      pk = pianos.length > 1 ? pianos[(idx + 1) % pianos.length] : pianos[0];
    } else {
      pk = legacy[parseInt(e.key, 10) - 1];
    }
    if (!pk) return;
    S.settings.sfxPack = pk.id;
    save();
    syncSfx();
    rebuildPanel();
    try {
      if (window.NGSfx && NGSfx.previewPack) NGSfx.previewPack(pk.id);
    } catch (err) {}
    showToast('音效方案 · ' + pk.name, '♪');
    return;
  }
  if (field || mod) return;
  if (panel) return; // 面板开着：正文键位全部让位

  /* v7.5 · Q = 摘句（正文屏与结局屏；面板与输入框里让位）
     v7.7：结局页的 view 是 'ending'，原来只认 'game'，结局页按 Q 什么也不发生 */
  if (e.key === 'q' || e.key === 'Q') {
    if (view !== 'game' && view !== 'ending') return;
    e.preventDefault();
    if (window.NGQuotes) NGQuotes.capture();
    return;
  }

  /* ④ A = 自动阅读（正文 / 结局屏都认；改的是「下次也生效」的偏好） */
  if (e.key === 'a' || e.key === 'A') {
    if (view === 'title') return;
    e.preventDefault();
    NGAuto.set(!autoAdvanceOn());
    return;
  }

  /* ⑤ H = 沉浸阅读（提灯）；标题屏不生效（与 v2.0 一致） */
  if (e.key === 'h' || e.key === 'H') {
    if (view !== 'title') {
      e.preventDefault();
      NGImm.toggle();
    }
    return;
  }

  /* ⑥ L = 回看 */
  if (e.key === 'l' || e.key === 'L') {
    if (view === 'title') return;
    e.preventDefault();
    togglePanel('log', menuBack());
    return;
  }

  /* ⑦ 空格 / 回车：跳过打字 → 打完之后走第一个可用选项 */
  if (view === 'title') return;
  if (e.key === ' ' || e.key === 'Enter') {
    /* v7.7：焦点在按钮 / 链接 / 输入控件上时，空格回车归控件自己 ——
       刚点过摘句书签再按空格，不该把剧情推进掉。 */
    var tgt = e.target;
    if (tgt && tgt.closest && tgt.closest('button, a, input, textarea, select')) return;
    if (typer.active) {
      typer.skip = true;
      sfx('skip');
      return;
    }
    var first = document.querySelector('.choice:not(.locked)');
    if (first) {
      e.preventDefault();
      first.click();
    }
  }
});
