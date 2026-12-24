/* ng-es5 2ca5bfd0391246ba */
function _toConsumableArray(r) { var a = _iterableToArray(r); return a === r ? _arrayLikeToArray(r) : a || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
/* =========================================================
   夜莺 · 08-report-game.js
   重读褪色 · 公告 · 检测报告 · 游戏页 / 结局页
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 4817–5371 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.9 · ② 句子会记住你（重读计数 → 记忆褪色）
   ---------------------------------------------------------
   readCount 只存「读过几遍」：'夜id/节点id' → 1..9。

   v4.2 修正（用户报的「记忆褪色会永远存在」+「没过完就退出也算一次」）：
     旧写法在 **render 时**（= 刚踏进节点、一个字都还没显示）就 +1 并落盘。
     后果有两个，都被玩家撞上了：
       ① 这一夜没读完就退出 → 下一次进来同一节点直接读成「第二遍」，立刻褪色；
       ② 「重新开始本夜」只重置了 S.nights[...]，没动 readCount → 褪色永远在。
     现在的语义：**进入节点只登记（markNodeSeen），真正把这一屏读完
     （打字结束 / 跳过补齐 / 空节点直接出选项）才提交一次（commitReadCount）**。
     读一半就退出 = 没读过，下次仍是首读。

   · 同一节点因改设置 / 切主题 / 开面板而重渲染，key 没变，不涨。
   · 正文按次数上档：2 → 字变重、标点淡；3 及以上 → 更重、标点消失、多一道下划线。
   · 开关 settings.rereadFx 关掉 → 一律按首读渲染（语义：作者可以完全关掉这层）。
   ========================================================= */
var lastCountKey = null; // 上一次**结算过**的节点 key（模块级，跨渲染有效）
var pendingCountKey = null; // 已经踏进来、但还没读完的节点 key

/* 踏进节点：只登记，不动计数 */
function markNodeSeen(key) {
  if (!key) return;
  pendingCountKey = key;
}

/* 这一屏读完了：结算一次（同一次会话内同一节点只记一次） */
function commitReadCount() {
  var key = pendingCountKey;
  if (!key) return;
  if (key === lastCountKey) return; // 本次会话已经记过这个节点
  pendingCountKey = null;
  lastCountKey = key;
  if (!S) return;
  if (!S.readCount || typeof S.readCount !== 'object' || Array.isArray(S.readCount)) {
    S.readCount = {};
  }
  var n = Math.round(Number(S.readCount[key])) || 0;
  if (n >= 9) return; // 上限 9：读一百遍也还是第 3 档
  S.readCount[key] = n + 1;
  save(); // 读完一次才落盘：中途退出不会留下「读过」的痕迹
}

/* 重新开始本夜 / 重置存档：抹掉这一夜的全部阅读痕迹，让褪色真正归零。
   不改这里的话，玩家重置后第一句话就是褪色的 —— 正是用户报的那条。 */
function clearReadCountOfNight(nightId) {
  if (!S || !nightId) return 0;
  if (!S.readCount || typeof S.readCount !== 'object') return 0;
  var pre = nightId + '/';
  var n = 0;
  Object.keys(S.readCount).forEach(function (k) {
    if (k.indexOf(pre) === 0) {
      delete S.readCount[k];
      n++;
    }
  });
  /* 会话级记忆一起清：否则重置后重读同一个起点，lastCountKey 会让它不计数 */
  lastCountKey = null;
  pendingCountKey = null;
  return n;
}
function rereadFxOn() {
  return !(S && S.settings && S.settings.rereadFx === false);
}

/* v1.9d · 平滑滚动：设置里那颗开关的读数（关掉 = 原生滚动）
   lenisReady() 只回答「Lenis 这个库在位吗」，用于在设置里如实标注
   「库缺省 · 原生」—— 库不在位时开关照常显示，但点了也不会有效果，
   让界面说实话而不是装作开了。 */
function smoothScrollOn() {
  return !(S && S.settings && S.settings.smoothScroll === false);
}
function lenisReady() {
  return !!(NGLenis && NGLenis.has && NGLenis.has());
}
function readCountOf(key) {
  var raw = S && S.readCount ? Number(S.readCount[key]) : 0;
  return Number.isFinite(raw) && raw > 0 ? Math.min(9, Math.round(raw)) : 0;
}

/* 当前正文该用哪一档：0 首读（不写 data-reread）/ 2 第二遍 / 3 第三遍及以上 */
function rereadLevel() {
  if (!rereadFxOn()) return 0;
  var night = currentNightCfg();
  var ns = currentNightState();
  if (!night || !ns || !ns.node) return 0;
  var n = readCountOf(night.id + '/' + ns.node);
  return n >= 3 ? 3 : n === 2 ? 2 : 0;
}

/* 设置里切换开关后不重渲染也立刻生效（重渲染会重建 DOM，白白多渲染一次） */
function applyRereadFx() {
  var flow = app.querySelector('.text-flow');
  if (!flow) return;
  var lv = rereadLevel();
  if (lv >= 2) flow.setAttribute('data-reread', String(lv));else flow.removeAttribute('data-reread');
}

/* =========================================================
   公告 · 首次打开弹一次
   ========================================================= */
var NOTICE_HTML = "\n  <div class=\"panel notice-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('info'), "\u5148 \u8BF4 \u51E0 \u53E5</h2>\n        <button class=\"icon-btn\" data-act=\"close-notice\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n\n      <p class=\"notice-poem\"\n         data-i18n-zh=\"\u543E \u6709 \u6A31 \u843D \u68A6|\u4E8B \u65E0 \u91CD \u6A31 \u65E5\"\n         data-i18n-en=\"Nothing blooms twice|the same tree, another spring\">\u543E \u6709 \u6A31 \u843D \u68A6<br>\u4E8B \u65E0 \u91CD \u6A31 \u65E5</p>\n\n      <div class=\"notice-body\">\n        <p class=\"notice-p\">\u82B1\u5F00\u7684\u65F6\u5019\u6211\u770B\u89C1\u4E86\uFF0C\u843D\u7684\u65F6\u5019\u6211\u4E5F\u5728\uFF0C\u524D\u540E\u4E0D\u8FC7\u5341\u6765\u5929\u3002\n        <br>\u53EF\u7B2C\u4E8C\u5E74\u518D\u5F00\u7684\u90A3\u4E00\u6811\uFF0C\u5DF2\u7ECF\u4E0D\u662F\u6211\u770B\u8FC7\u7684\u90A3\u4E00\u6811\u4E86\u3002</p>\n\n        <p class=\"notice-p\">\u4EBA\u4E5F\u662F\u8FD9\u6837\u3002\u4ECA\u5929\u8FC7\u4E86\uFF0C\u5C31\u6CA1\u6709\u7B2C\u4E8C\u4E2A\u4ECA\u5929\u3002\n        \u60F3\u8BF4\u7684\u8BDD\u3001\u60F3\u89C1\u7684\u4EBA\u3001\u60F3\u505A\u7684\u4E8B\uFF0C\u522B\u90FD\u63A8\u7ED9\u300C\u4EE5\u540E\u300D\u2014\u2014\u4EE5\u540E\u90A3\u4E2A\u5730\u65B9\u5F88\u5C0F\uFF0C\n        \u88C5\u4E0D\u4E0B\u4ECA\u5929\u7B54\u5E94\u4E0B\u6765\u7684\u4E8B\u3002</p>\n\n        <p class=\"notice-p\">\u6240\u4EE5\u6211\u6CA1\u628A\u5B83\u5199\u6210\u4E00\u4E2A\u80FD\u91CD\u6765\u7684\u6545\u4E8B\u3002\n        \u4F60\u8BFB\u5230\u7684\u6BCF\u4E00\u6BB5\uFF0C\u90FD\u53EA\u53D1\u751F\u4E00\u6B21\uFF0C\u8FC7\u4E86\u5C31\u771F\u7684\u8FC7\u4E86\u3002</p>\n\n        <p class=\"notice-p\">\u5DF2\u7ECF\u8D70\u6389\u7684\u65E5\u5B50\uFF0C\u8FFD\u4E0D\u56DE\u6765\u3002\n        <span class=\"hl\">\u8FD8\u63E1\u5728\u624B\u91CC\u7684\uFF0C\u522B\u677E\u624B\u3002</span></p>\n      </div>\n\n      <div class=\"notice-actions\">\n        <button class=\"btn\" data-act=\"close-notice\">").concat(ICON('circle-check'), "\u77E5 \u9053 \u4E86</button>\n      </div>\n    </div>\n  </div>");

/* 公告是否已读过（只弹一次） */
function noticeSeen() {
  try {
    return localStorage.getItem(NOTICE_SEEN_KEY) === '1';
  } catch (e) {
    return false;
  }
}
function showNotice() {
  var _document$querySelect;
  (_document$querySelect = document.querySelector('.notice-panel')) === null || _document$querySelect === void 0 || _document$querySelect.remove();
  document.body.insertAdjacentHTML('beforeend', NOTICE_HTML);
  var el = document.querySelector('.notice-panel');
  if (!el) return;
  el.addEventListener('click', function (e) {
    if (e.target.closest('[data-act="close-notice"]')) closeNotice();
  });
  /* v4.9 · Esc 也能关掉公告（原来只有「知道了 / 关闭」两条路，
     键盘玩家按 Esc 会跳到面板后面去） */
  var _onKey = function onKey(e) {
    if (e.key === 'Escape') {
      document.removeEventListener('keydown', _onKey, true);
      closeNotice();
    }
  };
  document.addEventListener('keydown', _onKey, true);
  /* 公告：面板 + 诗句逐字 + 正文段落三级错峰 */
  MO.enterPanel(el, 'settings');
  /* 先按当前语言落字，再交给逐字动画拆 —— 否则英文下打开公告会看到中文诗句 */
  try {
    if (window.NGI18N) NGI18N.apply(el);
  } catch (e) {}
  MO.splitReveal(el.querySelector('.notice-poem'), {
    delay: 0.2,
    duration: 0.9,
    stagger: 0.07,
    y: 18
  });
  MO.enterList(el, '.notice-p');
}
function closeNotice() {
  var el = document.querySelector('.notice-panel');
  try {
    localStorage.setItem(NOTICE_SEEN_KEY, '1');
  } catch (e) {}
  if (!el) return;
  var gone = false;
  var finish = function finish() {
    if (gone) return;
    gone = true;
    el.remove();
  };
  MO.leavePanel(el, finish);
  setTimeout(finish, 900);
}

/* =========================================================
   v16 · 内嵌开始画面的一次性版本更新提示（仅首次展示一次）
   ========================================================= */
var WHATSNEW_V16_KEY = 'nightingale.whatsnew.v16';
function whatsNewV16Seen() {
  try {
    return localStorage.getItem(WHATSNEW_V16_KEY) === '1';
  } catch (e) {
    return false;
  }
}
function showWhatsNewV16(force) {
  if (!force && whatsNewV16Seen()) return false;
  if (document.querySelector('.ngv16-whatsnew')) return true;
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var items = isEn ? [['✦', 'Pure Literary Atmosphere Restored', 'Removed cluttered bars, badges, ribbons, and drop-caps from default reading and home screens — giving the quiet night back to the story.'], ['☾', 'Refined Home & Reading Room Capsule', 'Restored the balanced 7-icon home dock and shaped the Reading Room quote entry into a serene translucent capsule.'], ['◈', 'Clearer Settings Categories', 'Upgraded Settings with prominent category headers and an instant 4×2 category grid on mobile so every control is effortless to find.'], ['✧', 'Layout Fixes & Anti-Flicker Stability', 'Fixed clipped tabs, shifted mobile choices, and desktop framing while keeping low-end GPU anti-flicker protection active.']] : [['✦', '回归纯粹文字意境', '默认关闭正文与首页上的多余浮条、角标、书签丝带与大字首，把安静的书页韵味还给故事本身。'], ['☾', '主页焕新与阅读舱胶囊', '标题页恢复克制匀称的原生七枚图标坞，阅读舱「每日一句」重塑为温润胶囊形态，轻点直达摘句与专注阅读。'], ['◈', '设置分类更清晰醒目', '夜莺调音台强化分区导航与分类题头横幅，手机端改用 4×2 分类方阵，全部设置一眼定位、零裁切。'], ['✧', '全站排版修复与稳帧防闪', '修复面板挤压、手机端选项偏移与小屏显示不全，延续低性能设备防闪护航，阅读始终稳定顺滑。']];
  var html = "\n  <div class=\"ngv16-whatsnew\" role=\"dialog\" aria-modal=\"true\" aria-label=\"".concat(isEn ? 'Nightingale v16 Update Notes' : '夜莺 v16 更新说明', "\">\n    <div class=\"ngv16-card\">\n      <div class=\"ngv16-head\">\n        <div>\n          <div class=\"ngv16-badge\">").concat(isEn ? 'RELEASE · V16' : '版 本 更 新 · V16', "</div>\n          <h3>").concat(isEn ? 'Nightingale · v16 Notes' : '夜 莺 · v16 更 新 说 明', "</h3>\n          <p>").concat(isEn ? 'Less clutter, more quiet — returning to the poetic night you opened the door for.' : '减去喧嚣，留住意境——把夜晚重新交还给文字与安静的阅读。', "</p>\n        </div>\n        <button type=\"button\" class=\"ngv16-x\" data-v16-close aria-label=\"").concat(isEn ? 'Close' : '关闭', "\">\u2715</button>\n      </div>\n      <div class=\"ngv16-body\">\n        ").concat(items.map(function (it) {
    return "\n          <div class=\"ngv16-item\">\n            <span class=\"ngv16-item-ico\" aria-hidden=\"true\">".concat(it[0], "</span>\n            <div><strong>").concat(it[1], "</strong><span>").concat(it[2], "</span></div>\n          </div>");
  }).join(''), "\n      </div>\n      <div class=\"ngv16-foot\">\n        <span class=\"ngv16-once\">").concat(isEn ? 'Shown once on first launch · Re-read anytime in Settings' : '仅首次打开提示一次 · 之后可在「设置 › 系统存档」重看', "</span>\n        <button type=\"button\" class=\"ngv16-ok\" data-v16-close>").concat(isEn ? 'Got it · Enter the Night' : '知 道 了 · 推 门 入 夜', "</button>\n      </div>\n    </div>\n  </div>");
  document.body.insertAdjacentHTML('beforeend', html);
  var wrap = document.querySelector('.ngv16-whatsnew');
  if (!wrap) return false;
  var _onKey2 = function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      document.removeEventListener('keydown', _onKey2, true);
      closeWhatsNewV16();
    }
  };
  wrap._v16Key = _onKey2;
  document.addEventListener('keydown', _onKey2, true);
  wrap.addEventListener('click', function (e) {
    if (e.target === wrap || e.target.closest('[data-v16-close]')) {
      e.preventDefault();
      e.stopPropagation();
      closeWhatsNewV16();
    }
  });
  return true;
}
function closeWhatsNewV16() {
  try {
    localStorage.setItem(WHATSNEW_V16_KEY, '1');
  } catch (e) {}
  var wrap = document.querySelector('.ngv16-whatsnew');
  if (!wrap) return;
  if (wrap._v16Key) document.removeEventListener('keydown', wrap._v16Key, true);
  wrap.remove();
}
window.NGWhatsNew = {
  key: WHATSNEW_V16_KEY,
  seen: whatsNewV16Seen,
  show: showWhatsNewV16,
  close: closeWhatsNewV16
};

/* =========================================================
   进入游戏时的检测报告
   ---------------------------------------------------------
   为什么要有它：打包成 APK 之后网址由外壳决定 —— 加不上 ?debug=1，
   也打不开控制台，出了问题只能靠猜。所以把「该知道的全摆到屏幕上」：
     · 原因在最前（一句话说清哪里不对）
     · 明细在后（完整时间线 + 加载失败原因 + 运行环境）
     · 只有一枚「已知晓」按钮，点掉才继续进游戏，绝不挡路
   一切正常时：什么都不弹，直接进游戏。
   ========================================================= */
function stamp() {
  var d = new Date(),
    p = function p(n) {
      return String(n).padStart(2, '0');
    };
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/* debug.js 里的一条事件 → 一句给人看的原因 */
function traceReason(r) {
  var ev = String(r.事件 || ''),
    d = r.数据 || {};
  if (ev === 'error') return '运行出错 · ' + (d.src || '(inline)') + (d.line ? ' 第' + d.line + ' 行' : '') + (d.message ? ' —— ' + d.message : '');
  if (ev === 'resource/error') return '资源加载失败 · ' + (d.src || '');
  if (ev === 'rejection') return '异步错误 · ' + (d.message || '');
  if (ev === 'report/missing') return '故事文件没能加载';
  return ev.replace(/^\[提示\]\s*/, '');
}

/* 排查问题时最想知道的那几行 */
function envLines() {
  var storage = '可用';
  try {
    localStorage.setItem('__ng_t', '1');
    localStorage.removeItem('__ng_t');
  } catch (e) {
    storage = '不可用（' + (e && e.name || 'error') + '）';
  }
  var slot = findSlot(currentSlotId) || {};
  var lines = ['链接      ' + location.href, '故事      ' + (currentStoryFile || '(未记录)') + ' · ' + (CFG && CFG.meta && CFG.meta.title || ''), '当前牌位  ' + (slot.name || currentSlotId || '(无)'), '本地存储  ' + storage, '运行环境  webcat ' + (window.webcat ? '已注入' : '未注入') + ' · 动效 ' + (window.NGMotion && window.NGMotion.gsap ? 'GSAP' : 'CSS') + ' · 追踪 ' + (window.NGTrace ? 'debug.js' : '无'), '视口      ' + window.innerWidth + '×' + window.innerHeight + ' · DPR ' + (window.devicePixelRatio || 1), 'UA        ' + navigator.userAgent];
  /* v6.5 · 路径脱敏：报告面板与诊断中心共用这一份环境行，统一在这里遮蔽，
     避免把 file:// 链接、故事文件名、内部键名暴露给看到报告的人。 */
  return typeof ngMaskText === 'function' ? lines.map(ngMaskText) : lines;
}

/* 此刻该展示的问题：没内容返回 null */
function collectEntryReport() {
  var reasons = [];
  var lines = [];

  // 1) 引擎自己抓到的（不依赖 debug.js）
  entryIssues.forEach(function (it) {
    reasons.push(it.reason);
    lines.push('[' + stamp() + '] engine  ' + it.reason + (it.detail ? '\n              ' + it.detail.split('\n').join('\n              ') : ''));
  });
  entryIssues = [];

  // 2) debug.js 的时间线：只取上次之后新出现的错误 / 提示
  if (window.NGTrace && typeof NGTrace.digest === 'function') {
    var d = null;
    try {
      d = NGTrace.digest(entryReportAt);
    } catch (e) {
      d = null;
    }
    if (d) {
      if (typeof d.next === 'number') entryReportAt = d.next;
      (d.rows || []).forEach(function (r) {
        var txt = traceReason(r);
        reasons.push(txt);
        lines.push('[' + r.时间 + '] ' + String(r.类型 || '').padEnd(6) + ' ' + txt + (r.数据 ? '\n              ' + JSON.stringify(r.数据) : ''));
      });
      Object.keys(d.reasons || {}).forEach(function (f) {
        reasons.push('文件加载失败：' + f + '（' + d.reasons[f] + '）');
        lines.push('[  --  ] load    ' + f + ' —— ' + d.reasons[f]);
      });
    }
  }

  // 3) 运行环境：APK 里看不到网址、控制台，这几行最能定位问题
  lines.push('—— 运行环境 ——\n' + envLines().join('\n'));
  if (!reasons.length) return null; // 只有环境信息＝没问题，不打扰玩家
  lastEntryReport = {
    reasons: reasons,
    lines: lines
  }; // 存一份：手滑点掉了也能从「设置」翻回来
  return lastEntryReport;
}

/* 「设置 › 检测报告」：把最近一次的问题原样摆回来（APK 里没有控制台，
   这是唯一的复看入口）；确实没问题时，给一份环境快照 */
function showReportAgain() {
  var rep = collectEntryReport() || lastEntryReport;
  if (rep) showEntryReportPanel(rep, null);else showEntryReportPanel({
    reasons: ['本次没有发现问题'],
    lines: ['—— 运行环境 ——\n' + envLines().join('\n')]
  }, null);
}
function reportHTML(rep) {
  /* v1.8：只说人话 —— 总状态 + 前 3 条（阻断优先），技术细节默认折叠 */
  var diag = diagRunSync();
  var blocks = diag.issues.filter(function (i) {
    return i.level === 'block';
  });
  var top = (blocks.length ? blocks : diag.issues).slice(0, 3);
  var rows = top.map(function (it) {
    return "\n    <div class=\"line\">\n      <b>".concat(escHTMLText(it.title || it.code), "</b>\n      <span>").concat(escHTMLText(it.why || ''), "</span>\n    </div>");
  }).join('');
  var more = blocks.length + diag.issues.length > 3 ? "<div class=\"line dim\">\u2026\u53E6\u6709 ".concat(Math.max(0, (blocks.length ? blocks.length : diag.issues.length) - 3), " \u6761</div>") : '';
  return "\n  <div class=\"panel report-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('circle-x'), "\u8FDB \u5165 \u524D \u7684 \u68C0 \u6D4B</h2>\n        <span class=\"report-count\">").concat(blocks.length ? blocks.length + ' 条阻断' : '需注意', "</span>\n      </div>\n\n      <div class=\"report-reason\">\n        <span class=\"report-tag\">\u539F \u56E0</span>\n        ").concat(rows || '<div class="line">有些东西没能正常加载</div>').concat(more, "\n      </div>\n\n      <details class=\"report-more\">\n        <summary>\u6280 \u672F \u7EC6 \u8282</summary>\n        <pre class=\"report-pre\">").concat(escHTMLText((rep.lines || []).join('\n\n')), "</pre>\n      </details>\n\n      <div class=\"report-foot\">\n        <button class=\"btn ghost\" data-act=\"report-diag\">").concat(ICON('alert-circle'), "\u67E5 \u770B \u5168 \u90E8 \u81EA \u68C0 \u9879</button>\n        <button class=\"btn\" data-act=\"close-report\">").concat(ICON('circle-check'), "\u5DF2 \u77E5 \u6653</button>\n      </div>\n    </div>\n  </div>");
}

/* 有问题：先把报告摆出来，点「已知晓」后再执行 next() 照常进游戏；
   没问题：直接 next()，不多一次点击、不多一帧等待 */
function showEntryReport(next) {
  var rep = collectEntryReport();
  /* v1.8（§B6.6）：进入前只承载 block 级问题；warn / info 不再弹（不打扰原则） */
  var diag = diagRunSync();
  var hasBlock = diag.issues.some(function (i) {
    return i.level === 'block';
  });
  if (!hasBlock) {
    if (typeof next === 'function') next();
    return;
  }
  showEntryReportPanel(rep || {
    reasons: [],
    lines: []
  }, next);
}
function showEntryReportPanel(rep, next) {
  var _document$querySelect2;
  (_document$querySelect2 = document.querySelector('.report-panel')) === null || _document$querySelect2 === void 0 || _document$querySelect2.remove();
  document.body.insertAdjacentHTML('beforeend', reportHTML(rep));
  var el = document.querySelector('.report-panel');
  if (!el) {
    if (typeof next === 'function') next();
    return;
  }
  el.addEventListener('click', function (e) {
    /* v1.8：报告 → 诊断中心（先关报告再开面板，避免两层叠着） */
    if (e.target.closest('[data-act="report-diag"]')) {
      if (el.dataset.closing) return;
      el.dataset.closing = '1';
      el.remove();
      if (typeof next === 'function') next();
      setTimeout(function () {
        return openDiag('');
      }, 120);
      return;
    }
    if (!e.target.closest('[data-act="close-report"]')) return; // 只认这一枚按钮
    if (el.dataset.closing) return; // 防手快连点
    el.dataset.closing = '1';
    var gone = false;
    var finish = function finish() {
      if (gone) return;
      gone = true;
      el.remove();
      if (typeof next === 'function') next(); // 关掉报告 → 进游戏
    };
    MO.leavePanel(el, finish);
    setTimeout(finish, 900);
  });
  MO.enterPanel(el, 'settings');
  MO.enterList(el, '.report-reason .line');
}

/* 进游戏「过程中」才冒出来的问题（渲染报错、资源加载失败、节点失效…）：
   上面那次检测已经弹过了，这些新的一律补在游戏画面上，同样一枚「已知晓」 */
function reportLateIssues() {
  var rep = collectEntryReport();
  var diag = diagRunSync();
  var hasBlock = diag.issues.some(function (i) {
    return i.level === 'block';
  });
  if (rep && hasBlock) showEntryReportPanel(rep, null);
}

/* v2.2 · 自动阅读的 HUD 指示（播放 / 暂停）
   —— 一个按钮三种状态，全部走 data-auto-state，样式见 css/ux.css：
        off     暗着的 play 图标（可发现、不抢注意力）
        playing pause 图标 + 金点（点一下 = 暂停）
        paused  play 图标 + 半亮金点（点一下 = 继续）
   只有图标与颜色变化，没有动画 —— 常驻零成本 */
function autoHudHTML() {
  var s = NGAuto.hudState();
  return "<button class=\"icon-btn auto-btn\" data-act=\"auto\" data-auto-state=\"".concat(s, "\"\n    aria-pressed=\"").concat(s === 'off' ? 'false' : 'true', "\" aria-label=\"\u81EA \u52A8 \u9605 \u8BFB\"\n    title=\"\u81EA \u52A8 \u9605 \u8BFB\uFF08A\uFF09\"><span class=\"auto-play\">").concat(ICON('play'), "</span><span class=\"auto-pause\">").concat(ICON('pause'), "</span><i class=\"auto-dot\"></i></button>");
}

/* v11.6 · 表：氧气 / 电量 / 剩下的时间。故事写了 CFG.meter 才出现 */
function meterHTML(ns) {
  var m = CFG && CFG.meter || null;
  if (!m || !ns) return '';
  var v = typeof ns.meter === 'number' ? ns.meter : typeof m.start === 'number' ? m.start : 100;
  var min = typeof m.min === 'number' ? m.min : 0;
  var max = typeof m.max === 'number' ? m.max : Math.max(typeof m.start === 'number' ? m.start : 100, v);
  var pct = max > min ? Math.max(0, Math.min(100, (v - min) / (max - min) * 100)) : 0;
  var warn = typeof m.warnAt === 'number' ? v <= m.warnAt : pct <= 20;
  var unit = m.unit || '';
  var shown = unit === '%' && Math.abs(v - Math.round(v)) > 0.05 ? v.toFixed(1) : String(Math.round(v));
  return "<div class=\"meter".concat(warn ? ' low' : '', "\">\n    <span class=\"meter__name\">").concat(escHTML(m.name || ''), "</span>\n    <span class=\"meter__bar\"><i style=\"width:").concat(pct.toFixed(1), "%\"></i></span>\n    <b class=\"meter__v\">").concat(shown).concat(escHTML(unit), "</b>\n  </div>");
}
function gameHTML(node, paras, ctx) {
  /* v11.0：每句可以带自己的动画 / 字体 / 颜色（见 03-fx-boot.js 的 ngStyle）。
     --i 是句序，CSS 用它错开入场，读起来才不像整块翻页。 */
  var textHTML = paras.map(function (p, i) {
    return "<p class=\"".concat(p.type).concat(p.cls ? ' ' + p.cls : '', "\" style=\"--i:").concat(i).concat(p.vars ? ';' + p.vars : '', "\"></p>");
  }).join('');
  var ns = ctx.S;
  /* v1.9 · ②：第二遍 → 2，第三遍及以上 → 3；首读不写（走默认样式） */
  var reread = rereadLevel();
  var rereadAttr = reread >= 2 ? " data-reread=\"".concat(reread, "\"") : '';
  var showStats = ((CFG.settings || {}).features || {}).statsBar && (ns.memory > 0 || ns.bond > 0);
  /* 选项底栏（默认）：固定在屏幕下沿，全部输出完才滑上来 */
  var dock = choicesDock();
  /* v4.9 · 阅读进度：本夜走过多少节点 / 一共多少节点。
     只是一条 2px 的线，但它回答「我还要读多久」——原来只能靠数线索猜。 */
  var nightCfg = currentNightCfg();
  var nodeTotal = nightCfg && nightCfg.nodes ? Object.keys(nightCfg.nodes).length : 0;
  /* 当前正在读的这一节也算「走过」—— 否则刚从标题进正文时进度条是 0%，
     看起来像坏了（visited 只在离开节点时才记）。 */
  var nodeDone = Math.min(nodeTotal, Object.keys(ns.visited || {}).length + 1);
  var readPct = nodeTotal > 0 ? Math.min(100, Math.round(nodeDone / nodeTotal * 100)) : 0;
  /* v8.0 · 侧栏进度：成就 / 结局，都取现成数据 */
  var nsAchOn = ((CFG.settings || {}).features || {}).achievements;
  var nsAchAll = CFG.achievements || [];
  var nsAchTotal = nsAchAll.length;
  var nsAchGot = S.achievements.length;
  var nsAchPct = nsAchTotal > 0 ? Math.min(100, Math.round(nsAchGot / nsAchTotal * 100)) : 0;
  var nsMemAll = CFG.memories || [];
  var nsMemTotal = nsMemAll.length;
  var nsMemGot = S.seenMemories.length;
  var nsMemPct = nsMemTotal > 0 ? Math.min(100, Math.round(nsMemGot / nsMemTotal * 100)) : 0;

  /* v8.0 · 宽屏正文页侧栏：草图里正文页右侧框了「成就 / 经历」。
     包一层 .game-stage，窄屏 display:contents 保持原样；宽屏排三栏，
     左栏当前夜与线索、右栏成就与结局，都不碰 .text-box（打字机 / 滚动照旧）。 */
  var stageHTML = "\n    <div class=\"game-stage\">\n      <aside class=\"game-side side-left\" aria-hidden=\"true\">\n        <div class=\"side-brand\">".concat(CFG.meta.title || '夜 莺', "</div>\n        <div class=\"side-night\"><em>\u6B63 \u5728 \u8BFB</em><b>").concat(escHTML((currentNightCfg() || {}).name || ''), "</b></div>\n        <div class=\"side-prog\"><span style=\"width:").concat(readPct, "%\"></span><label>\u672C \u591C \u8FDB \u5EA6 ").concat(readPct, "%</label></div>\n        <div class=\"side-clues\">").concat(ICON('search'), "\u7EBF \u7D22 <b>").concat(ns.clues.length, "</b></div>\n      </aside>\n      <div class=\"text-box viewport\">\n        <div class=\"text-flow\"").concat(rereadAttr, ">").concat(textHTML, "</div>\n      </div>\n      <aside class=\"game-side side-right\" aria-hidden=\"true\">\n        <div class=\"side-panel\">\n          <div class=\"side-panel__head\">").concat(ICON('award'), "<span>\u6210 \u5C31</span><b>").concat(nsAchGot, " / ").concat(nsAchTotal, "</b></div>\n          <div class=\"side-bar\"><span style=\"width:").concat(nsAchPct, "%\"></span></div>\n        </div>\n        <div class=\"side-panel\">\n          <div class=\"side-panel__head\">").concat(ICON('moon-star'), "<span>\u7ED3 \u5C40</span><b>").concat(nsMemGot, " / ").concat(nsMemTotal, "</b></div>\n          <div class=\"side-bar\"><span style=\"width:").concat(nsMemPct, "%\"></span></div>\n        </div>\n      </aside>\n    </div>");
  return "\n  <section class=\"screen game-screen\" data-cursor=\"".concat(cursorStyle(), "\" data-tw=\"").concat(twEffect(), "\"\n    style=\"--read-scale:").concat(readScale(), ";--read-line:").concat(readLine(), "\">\n    <div class=\"ng-read-progress\" aria-hidden=\"true\"><i style=\"width:").concat(readPct, "%\"></i></div>\n    <header class=\"hud\">\n      <div class=\"hud-left\">\n        <button class=\"icon-btn\" data-act=\"clues\">").concat(ICON('search'), "\u7EBF \u7D22 <em>").concat(ns.clues.length, "</em></button>\n        <!-- v7.5 \xB7 \u6458\u53E5\uFF1A\u8BFB\u5B8C\u4E00\u53E5\u5C31\u80FD\u6536\u4E0B\u5B83\uFF0C\u4E0D\u5FC5\u7B49\u5230\u7ED3\u5C40 -->\n        <button class=\"icon-btn quote-btn\" data-act=\"quote\" title=\"\u6458 \u53E5 \xB7 \u6536\u4E0B\u8FD9\u4E00\u53E5\uFF08Q\uFF09\" aria-label=\"\u6458 \u53E5\">").concat(ICON('bookmark'), "</button>\n        ").concat(meterHTML(ns), "\n        ").concat(showStats ? "\n          <div class=\"stats\">\n            <span class=\"stat\" data-k=\"mem\">".concat(ICON('bookmark'), "\u8BB0 \u5FC6 <b>").concat(ns.memory, "</b></span>\n            ").concat(ns.bond > 0 ? "<span class=\"stat\" data-k=\"bond\">".concat(ICON('link'), "\u7F81 \u7ECA <b>").concat(ns.bond, "</b></span>") : '', "\n          </div>") : '', "\n      </div>\n      <div class=\"hud-right\">\n        ").concat(autoHudHTML(), "\n        <!-- v4.4 \xB7 \u8BED\u8A00\uFF1A\u4E0E\u8BBE\u7F6E\u91CC\u7684\u5206\u6BB5\u6761\u540C\u6E90\uFF0C\u70B9\u4E00\u4E0B\u5207\u5230\u53E6\u4E00\u79CD\u8BED\u8A00 -->\n        <button class=\"icon-btn\" data-act=\"lang\" title=\"\u8BED\u8A00 / Language\" aria-label=\"\u8BED\u8A00 / Language\">").concat(ICON('languages'), "</button>\n        <button class=\"icon-btn\" data-act=\"immerse\" title=\"\u6C89\u6D78\u9605\u8BFB \xB7 \u63D0\u706F\uFF08H\uFF09\" aria-label=\"\u6C89\u6D78\u9605\u8BFB\">").concat(ICON('lamp'), "</button>\n        <button class=\"icon-btn\" data-act=\"log\" title=\"\u56DE\u770B\" aria-label=\"\u56DE\u770B\">").concat(ICON('file-text'), "</button>\n        <button class=\"icon-btn\" data-act=\"ngat-open\" title=\"\u591C\u83BA\u5DE5\u574A \xB7 \u661F\u56FE\u4E0E\u58F0\u666F\" aria-label=\"\u591C\u83BA\u5DE5\u574A\">").concat(ICON('sparkles'), "</button>\n        <button class=\"icon-btn\" data-act=\"settings\" title=\"\u8BBE \u7F6E\" aria-label=\"\u8BBE \u7F6E\">").concat(ICON('settings'), "</button>\n        <button class=\"icon-btn\" data-act=\"menu\" title=\"\u83DC\u5355\" aria-label=\"\u83DC\u5355\">").concat(ICON('menu'), "</button>\n      </div>\n    </header>\n    ").concat(stageHTML, "\n    <div class=\"choices").concat(dock ? ' dock' : '', "\" id=\"choices\"></div>\n  </section>");
}

/* v11.7 · 这一夜的脚印：每个走过的节点一行，点开是那一段原文 */
function ngPlain(t) {
  if (typeof t === 'string') return t;
  if (t && typeof t.content === 'string') return t.content;
  return '';
}
function ngStrip(s) {
  return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}
/* v18.0 · 这一夜的潮汐：根据真实驻留时长与抉择起伏，绘一缕极简情绪曲线，零打分 */
function tideHTML(ns) {
  var night = typeof currentNightCfg === 'function' ? currentNightCfg() : null;
  if (!night || !night.nodes || !ns) return '';
  var ids = Array.isArray(ns.trail) ? ns.trail : [];
  var uniq = [];
  var seen = {};
  ids.forEach(function (id) {
    if (!seen[id] && night.nodes[id]) {
      seen[id] = 1;
      uniq.push(id);
    }
  });
  if (uniq.length < 3) return '';
  var dwell = ns.dwell && typeof ns.dwell === 'object' ? ns.dwell : {};
  var vals = uniq.map(function (id) {
    var n = night.nodes[id];
    var base = typeof dwell[id] === 'number' ? dwell[id] : 4;
    var bonus = (n.gainClue ? 3 : 0) + (Array.isArray(n.choices) && n.choices.length >= 2 ? 2 : 0);
    return Math.min(60, base + bonus);
  });
  var maxV = Math.max.apply(null, vals.concat([8]));
  var W = 320,
    H = 56,
    padX = 14,
    padY = 11;
  var stepX = (W - padX * 2) / Math.max(1, vals.length - 1);
  var pts = vals.map(function (v, i) {
    return {
      x: +(padX + i * stepX).toFixed(1),
      y: +(H - padY - v / maxV * (H - padY * 2)).toFixed(1),
      id: uniq[i],
      v: v,
      sec: typeof dwell[uniq[i]] === 'number' ? dwell[uniq[i]] : 0
    };
  });
  var d = "M ".concat(pts[0].x, " ").concat(pts[0].y);
  for (var i = 1; i < pts.length; i++) {
    var prev = pts[i - 1],
      cur = pts[i];
    var cx = +((prev.x + cur.x) / 2).toFixed(1);
    d += " C ".concat(cx, " ").concat(prev.y, ", ").concat(cx, " ").concat(cur.y, ", ").concat(cur.x, " ").concat(cur.y);
  }
  var area = d + " L ".concat(pts[pts.length - 1].x, " ").concat(H, " L ").concat(pts[0].x, " ").concat(H, " Z");
  var peak = pts[0];
  pts.forEach(function (p) {
    if (p.v > peak.v) peak = p;
  });
  var peakNode = night.nodes[peak.id] || {};
  var peakLines = (peakNode.text || []).map(ngPlain).map(ngStrip).filter(Boolean);
  var snippet = peakLines[0] ? peakLines[0].length > 16 ? peakLines[0].slice(0, 16) + '…' : peakLines[0] : '';
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var note = snippet ? isEn ? "Longest pause near \u201C".concat(snippet, "\u201D").concat(peak.sec > 1 ? " \xB7 ".concat(peak.sec, "s") : '') : "\u8FD9\u4E00\u591C\u505C\u7559\u6700\u4E45\u4E4B\u5904\uFF1A\u300C".concat(snippet, "\u300D").concat(peak.sec > 1 ? " \xB7 ".concat(peak.sec, " \u79D2") : '') : isEn ? 'The quiet rhythm of tonight\'s reading' : '这一夜无声起伏的阅读脉搏';
  return "<div class=\"ending-tide\" aria-label=\"".concat(isEn ? 'Tide of Tonight' : '这一夜的潮汐', "\">\n    <div class=\"ending-tide__head\"><span>").concat(isEn ? 'T I D E &nbsp; O F &nbsp; T O N I G H T' : '这 一 夜 的 潮 汐', "</span></div>\n    <svg class=\"ending-tide__svg\" viewBox=\"0 0 ").concat(W, " ").concat(H, "\" preserveAspectRatio=\"none\" aria-hidden=\"true\">\n      <defs>\n        <linearGradient id=\"ngTideFill\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n          <stop offset=\"0%\" stop-color=\"currentColor\" stop-opacity=\".22\"/>\n          <stop offset=\"100%\" stop-color=\"currentColor\" stop-opacity=\"0\"/>\n        </linearGradient>\n      </defs>\n      <path class=\"ending-tide__area\" d=\"").concat(area, "\" fill=\"url(#ngTideFill)\"/>\n      <path class=\"ending-tide__line\" d=\"").concat(d, "\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\"/>\n      <circle class=\"ending-tide__halo\" cx=\"").concat(peak.x, "\" cy=\"").concat(peak.y, "\" r=\"6\" fill=\"currentColor\" opacity=\".18\"/>\n      <circle class=\"ending-tide__dot\" cx=\"").concat(peak.x, "\" cy=\"").concat(peak.y, "\" r=\"2.4\" fill=\"currentColor\"/>\n    </svg>\n    <p class=\"ending-tide__note\">").concat(escHTML(note), "</p>\n  </div>");
}
function trailHTML(ns) {
  var night = typeof currentNightCfg === 'function' ? currentNightCfg() : null;
  if (!night || !night.nodes) return '';
  var ids = Array.isArray(ns && ns.trail) ? ns.trail : [];
  if (ids.length < 3) return '';
  var canRewind = !!(S && Array.isArray(S.seenMemories) && S.seenMemories.length >= 1 && ns && ns.snaps);
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var seen = {};
  var rows = [];
  ids.forEach(function (id, i) {
    if (seen[id]) return;
    seen[id] = 1;
    var n = night.nodes[id];
    if (!n) return;
    var lines = (n.text || []).map(ngPlain).map(ngStrip).filter(Boolean);
    if (!lines.length) return;
    var head = lines[0].length > 26 ? lines[0].slice(0, 26) + '…' : lines[0];
    var hasSnap = canRewind && !!ns.snaps[id];
    var badge = hasSnap ? "<em class=\"trail__fork\">".concat(isEn ? 'branch' : '分岔', "</em>") : '';
    var rew = hasSnap ? "<div class=\"trail__act\"><button type=\"button\" class=\"trail__rewind\" data-act=\"rewind-node\" data-node=\"".concat(escHTML(id), "\">\u21BA ").concat(isEn ? 'Rewind here' : '回到此处重选', "</button></div>") : '';
    rows.push('<details class="trail__i"><summary><span class="trail__n">' + String(i + 1).padStart(2, '0') + '</span><span class="trail__txt">' + escHTML(head) + '</span>' + badge + '</summary><p>' + escHTML(lines.join(' ')) + '</p>' + rew + '</details>');
  });
  if (rows.length < 3) return '';
  return '<div class="trail"><div class="trail__head">这 一 夜 的 脚 印 · ' + rows.length + ' 步</div>' + rows.join('') + '</div>';
}
function endingHTML(node, paras) {
  var e = (CFG.memories || []).find(function (x) {
    return x.id === node.ending;
  }) || {};
  var storyHTML = paras.map(function (p, i) {
    return "<p class=\"".concat(p.type).concat(p.cls ? ' ' + p.cls : '', "\" style=\"--i:").concat(i).concat(p.vars ? ';' + p.vars : '', "\"></p>");
  }).join('');
  /* 本夜小结：走过多少节点 / 拿了多少线索 / 这次有什么新东西 */
  var ns = currentNightState();
  var clueTotal = Object.keys(CFG.clues || {}).length;
  var walked = Object.keys(ns.visited || {}).length;
  var run = lastEndingInfo && lastEndingInfo.id === node.ending ? lastEndingInfo : null;
  return "\n  <section class=\"screen game-screen ending-screen\" data-cursor=\"".concat(cursorStyle(), "\" data-tw=\"").concat(twEffect(), "\"\n    style=\"--ec:").concat(e.color || 'var(--gold)', "\">\n    <header class=\"hud\">\n      <div class=\"hud-left\">\n        <button class=\"icon-btn\" data-act=\"clues\">").concat(ICON('search'), "\u7EBF \u7D22 <em>").concat(currentNightState().clues.length, "</em></button>\n      </div>\n      <div class=\"hud-right\">\n        ").concat(autoHudHTML(), "\n        <!-- v4.4 \xB7 \u8BED\u8A00\uFF1A\u4E0E\u8BBE\u7F6E\u91CC\u7684\u5206\u6BB5\u6761\u540C\u6E90\uFF0C\u70B9\u4E00\u4E0B\u5207\u5230\u53E6\u4E00\u79CD\u8BED\u8A00 -->\n        <button class=\"icon-btn\" data-act=\"lang\" title=\"\u8BED\u8A00 / Language\" aria-label=\"\u8BED\u8A00 / Language\">").concat(ICON('languages'), "</button>\n        <button class=\"icon-btn\" data-act=\"immerse\" title=\"\u6C89\u6D78\u9605\u8BFB \xB7 \u63D0\u706F\uFF08H\uFF09\">").concat(ICON('lamp'), "</button>\n        <button class=\"icon-btn\" data-act=\"log\" title=\"\u56DE\u770B\">").concat(ICON('file-text'), "</button>\n        <button class=\"icon-btn\" data-act=\"menu\" title=\"\u83DC\u5355\">").concat(ICON('menu'), "</button>\n      </div>\n    </header>\n\n    <div class=\"ending-wrap\">\n      <div class=\"ending-symbol\">").concat(e.symbol || '✦', "</div>\n      <div class=\"ending-end-tag\">E N D &nbsp; ").concat(e.no || '', "</div>\n      <h2 class=\"ending-name\">").concat(e.name || '', "</h2>\n      <div class=\"ending-rule\"></div>\n\n      <div class=\"ending-story\">").concat(storyHTML, "</div>\n\n      ").concat(e.epilogue ? "<div class=\"ending-epilogue".concat(/^[「“"]/.test(e.epilogue) ? ' has-quote' : '', "\">").concat(e.epilogue, "</div>") : '', "\n\n      <!-- v7.2 \xB7 \u7ED3\u5C40\u56DE\u58F0\uFF1A\u8D70\u5B8C\u4E00\u6761\u7EBF\u540E\uFF0C\u591C\u83BA\u57FA\u4E8E\u8FD9\u4E00\u8D9F\u771F\u5B9E\u8DB3\u8FF9\u5199\u7684\u4E00\u6BB5\u8BDD\u3002\n           \u7531 18-echo.js \u5728\u6E32\u67D3\u540E\u5F02\u6B65\u586B\u5145\uFF1B\u8BBE\u7F6E\u91CC\u53EF\u5173\uFF0C\u5173\u6389\u5C31\u79FB\u9664\u8FD9\u5757\u3002 -->\n      <div class=\"ending-echo\" aria-live=\"polite\"></div>\n\n      ").concat(tideHTML(ns), "\n      ").concat(trailHTML(ns), "\n      ").concat(ns.asked || ns.unasked ? "<div class=\"ending-ask\">\u95EE \u51FA \u53E3 <b>".concat(ns.asked || 0, "</b> \u6B21 \xB7 \u6CA1 \u95EE <b>").concat(ns.unasked || 0, "</b> \u6B21</div>") : '', "\n      <div class=\"ending-stats\">\n        <span>\u7EBF \u7D22 <b>").concat(ns.clues.length, "</b>/").concat(clueTotal, "</span>\n        <span>\u8282 \u70B9 <b>").concat(walked, "</b></span>\n        <span>\u8BB0 \u5FC6 <b>").concat(ns.memory, "</b></span>\n        ").concat(ns.bond > 0 ? "<span>\u7F81 \u7ECA <b>".concat(ns.bond, "</b></span>") : '', "\n      </div>\n      ").concat(run && (run.fresh || run.newAch > 0) ? "\n      <div class=\"ending-new\">\n        ".concat(run.fresh ? '<span>新 结 局</span>' : '', "\n        ").concat(run.newAch > 0 ? "<span>\u65B0 \u6210 \u5C31 \xB7 ".concat(run.newAch, "</span>") : '', "\n      </div>") : '', "\n\n      <div class=\"ending-progress\">\u5DF2 \u70B9 \u4EAE <b>").concat(S.seenMemories.length, "</b> / ").concat((CFG.memories || []).length, " \u4E2A \u7ED3 \u5C40</div>\n\n      <!-- v7.3 \xB7 \u7ED3\u5C40\u6CE8\u811A\uFF1A\u8BFB\u5B8C\u8FD9\u4E00\u591C\u540E\uFF0C\u4F60\u53EF\u4EE5\u7559\u4E0B\u81EA\u5DF1\u7684\u4E00\u53E5\u8BDD\u3002\n           \u7531 19-note.js \u5728\u6E32\u67D3\u540E\u63A5\u7BA1\uFF1B\u5199\u8FC7\u5C31\u663E\u793A\u4F60\u4E0A\u6B21\u7559\u4E0B\u7684\u90A3\u53E5\u3002 -->\n      <div class=\"ending-note\"></div>\n\n      <div class=\"ending-actions\">\n        <button class=\"btn\" data-act=\"restart-night\">").concat(ICON('rotate-ccw'), "\u518D \u6765 \u4E00 \u591C</button>\n        <button class=\"btn ghost\" data-act=\"v12-postcard\">").concat(ICON('image'), "\u660E \u4FE1 \u7247</button>\n        <button class=\"btn ghost\" data-act=\"memories\">").concat(ICON('moon-star'), "\u56DE \u5FC6</button>\n        <button class=\"btn ghost\" data-act=\"title\">").concat(ICON('house'), "\u56DE \u5230 \u6807 \u9898</button>\n      </div>\n    </div>\n  </section>");
}

/* =========================================================
   游戏内「菜单」—— 右上角 ≡ 打开
   ========================================================= */
function gameMenuHTML() {
  var night = currentNightCfg();
  var ns = currentNightState();
  var slot = findSlot(currentSlotId) || {};
  var meta = [night ? night.name : '', slot.name || ''].filter(Boolean).join(' · ');
  var clueTotal = Object.keys(CFG.clues || {}).length;
  var memTotal = (CFG.memories || []).length;
  var achTotal = (CFG.achievements || []).length;
  var achOn = ((CFG.settings || {}).features || {}).achievements;
  var nightGot = S.unlockedNights.length;

  /* 双列磁贴：点一下直达对应面板（从菜单进子面板时，关闭会退回菜单一层） */
  var tile = function tile(act, icon, label, note) {
    return "\n    <button class=\"menu-tile ng-card\" data-act=\"".concat(act, "\">\n      <span class=\"mt-label\">").concat(ICON(icon)).concat(label, "</span>\n      ").concat(note ? "<em>".concat(note, "</em>") : '', "\n    </button>");
  };
  return "\n  <div class=\"panel menu-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('menu'), "\u83DC \u5355</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n\n      <div class=\"panel-menu\">\n        <button class=\"btn\" data-act=\"close-panel\">").concat(ICON('play'), "\u7EE7 \u7EED \u9605 \u8BFB</button>\n        <button class=\"btn ghost\" data-act=\"log\">").concat(ICON('file-text'), "\u56DE \u770B \u8BFB \u8FC7 \u7684</button>\n      </div>\n\n      <hr class=\"ng-divider\">\n      <div class=\"menu-group\">\n        <div class=\"menu-group-title\">\u6536 \u96C6</div>\n        <div class=\"menu-grid\">\n          ").concat(tile('clues', 'search', '线 索', "".concat(ns.clues.length, " / ").concat(clueTotal)), "\n          ").concat(tile('memories', 'moon-star', '回 忆', "".concat(S.seenMemories.length, " / ").concat(memTotal)), "\n          ").concat(tile('v12-open', 'sparkles', '阅 读 舱', '手账 · 摘句 · 专注'), "\n          ").concat(tile('ngat-open', 'sparkles', '夜 莺 工 坊', '氛围 · 声景 · 星图'), "\n          ").concat(achOn ? tile('achievements', 'award', '成 就', "".concat(S.achievements.length, " / ").concat(achTotal)) : '', "\n          ").concat(CFG.nights.length > 1 ? tile('nights', 'moon', '夜', "".concat(nightGot, " / ").concat(CFG.nights.length)) : '', "\n        </div>\n      </div>\n\n      <hr class=\"ng-divider\">\n      <div class=\"menu-group\">\n        <div class=\"menu-group-title\">\u8BBE \u7F6E</div>\n        <div class=\"menu-grid\">\n          ").concat(tile('saves', 'layers', '切 换 故 事', slot.name || ''), "\n          ").concat(tile('settings', 'settings', '设 置', '打字 · 光影 · 朗读'), "\n        </div>\n      </div>\n\n      <hr class=\"ng-divider\">\n      <div class=\"menu-group\">\n        <div class=\"menu-group-title\">\u79BB \u5F00</div>\n        <div class=\"panel-menu\">\n          <button class=\"btn ghost\" data-act=\"restart-night-ask\">").concat(ICON('rotate-ccw'), "\u4ECE \u5934 \u5F00 \u59CB \u672C \u591C</button>\n          <button class=\"btn ghost\" data-act=\"title\">").concat(ICON('house'), "\u8FD4 \u56DE \u4E3B \u754C \u9762</button>\n        </div>\n      </div>\n\n      <p class=\"panel-note\">\u5F53 \u524D \xB7 ").concat(meta, "</p>\n    </div>\n  </div>");
}
function startGameTyping(paras) {
  var els = _toConsumableArray(app.querySelectorAll('.text-flow p'));
  if (!els.length) {
    appendChoices();
    return;
  } // 空文本节点也直接出选项，避免卡死

  /* 先把阅读视窗摆好（行高 → 高度 → 底栏占位），再开打字：
     否则第一屏的「每屏行数」会晚一帧才生效 */
  resetFollow();
  layoutTextBox();
  var myId = ++typer.runId;
  /* 整屏入场动画会短暂改变几何，动画结束后再校正一次（不重建 DOM，快切节点则跳过） */
  setTimeout(function () {
    if (typer.runId === myId) {
      layoutTextBox();
      followTick(null);
    }
  }, 700);
  typer.active = true;
  typer.skip = false;
  var o = typingOpts();

  /* v1.9d：打字期间 Lenis 让位 —— 这段时间滚动由「自动跟随」程序写 scrollTop，
     两套一起写会互相拽。打完字（onDone）才把惯性滚动还回来。 */
  NGLenis.suspend();
  runTypingBackend(els, paras.map(function (p) {
    return p.html;
  }), myId, {
    baseDelay: o.baseDelay,
    punctDelay: o.punctDelay,
    commaDelay: o.commaDelay,
    paraDelay: o.paraDelay,
    jitter: o.jitter,
    instant: o.instant,
    resolve: function resolve() {
      return typingOpts();
    },
    // 设置里换方案，下一段立刻生效
    onChar: function onChar(el) {
      return followTick(el);
    },
    // 跟随滚动：每两个字量一次几何
    /* v11.1：这一句打完了 —— 放行它的「强调」动画（抖 / 闪 / 心跳 / 故障）。
       入场动画不受影响，它们从挂上 DOM 就开始跑了。 */
    onParaDone: function onParaDone(el, pi) {
      if (el && el.classList) el.classList.add('ng-go');
      followTick(el);
      if (pi < els.length - 1) markOutLines();
    },
    onPara: function onPara(text) {
      return speakAndWait(text, myId);
    },
    /* 全部输出完：把最后一句停稳 → 选项底栏才滑上来
       v1.9d：这一刻才把平滑滚动还回来（打字期间它是停的） */
    onDone: function onDone() {
      /* 跳过 / 秒读时 onParaDone 不一定逐句来 —— 收尾补一次，别让哪句卡在 paused */
      els.forEach(function (el) {
        if (el && el.classList) el.classList.add('ng-go');
      });
      scrollToEnd();
      appendChoices();
      NGLenis.resume();
    }
  });
}
function startEndingTyping(paras) {
  var els = _toConsumableArray(app.querySelectorAll('.ending-story p'));
  /* v4.2：结局是一屏到底、不会调 appendChoices，读完的结算点得自己挂一个。
     没有任何段落时也算当场读完（否则这一屏永远不计，重读一次还是首读）。 */
  if (!els.length) {
    commitReadCount();
    return;
  }
  var myId = ++typer.runId;
  typer.active = true;
  typer.skip = false;
  var o = typingOpts();
  var tw = CFG.settings && CFG.settings.typewriter || {};

  // 结局页整体比正文慢一档：包一层，让 resolve 也带上同样的偏移
  var pace = function pace(q) {
    return {
      baseDelay: q.instant ? 0 : q.baseDelay + 4,
      punctDelay: q.punctDelay + 20,
      commaDelay: q.commaDelay + 20,
      paraDelay: q.paraDelay + 60,
      jitter: q.jitter,
      instant: q.instant
    };
  };
  runTypingBackend(els, paras.map(function (p) {
    return p.html;
  }), myId, Object.assign(pace(o), {
    startDelay: tw.endStartDelay,
    resolve: function resolve() {
      return pace(typingOpts());
    },
    onPara: function onPara(text) {
      return speakAndWait(text, myId, TTS_VOICE_END);
    },
    onParaDone: function onParaDone(el) {
      if (el && el.classList) el.classList.add('ng-go');
    },
    onDone: function onDone() {
      els.forEach(function (el) {
        if (el && el.classList) el.classList.add('ng-go');
      });
      commitReadCount();
      revealEndingActions();
    } // v4.2：读完结局才记一次
  }));
}

/* =========================================================
   v4.9 · 结局屏：读完最后一拍，镜头往下让一屏
   ---------------------------------------------------------
   问题：结局屏的小结与三个出口（再来一夜 / 回忆 / 回到标题）在 390×844 上
   落在 1066px 处 —— 首屏之外，而这一屏看起来「已经结束了」，玩家不会想到
   还要往下滚。结果就是读完了结局却停在半屏空白上。

   处理：读完、留一拍，把出口滚进视野。三个约束：
     · 只在「一屏装不下」时动 —— 装得下就什么都不做；
     · 只在玩家还没自己滚过时动（scrollTop > 12 视为他已经在看了）；
     · 尊重动效档位：off 档直接跳，不播平滑滚动。
   ========================================================= */
function revealEndingActions() {
  if (view !== 'ending') return;
  var act = app.querySelector('.ending-screen .ending-actions');
  if (!act) return;

  /* 本项目的滚动容器是 body（html,body{height:100%} 让 body 成为 scrollport），
     而不是 documentElement —— 所以不能只认 document.scrollingElement。 */
  var h = document.documentElement,
    b = document.body;
  var sc = b.scrollHeight - b.clientHeight > 4 ? b : h.scrollHeight - h.clientHeight > 4 ? h : null;
  if (!sc) return; // 一屏装得下
  var max = Math.round(sc.scrollHeight - sc.clientHeight);
  if (max <= 8) return;
  setTimeout(function () {
    if (view !== 'ending' || !act.isConnected) return;
    if (sc.scrollTop > 12) return; // 玩家自己已经在往下看
    var rect = act.getBoundingClientRect();
    var over = Math.round(rect.bottom - window.innerHeight + 20);
    if (over <= 8) return; // 出口本来就在屏内
    var top = Math.min(max, Math.max(0, Math.round(sc.scrollTop + over)));
    var smooth = !(window.NGMotion && window.NGMotion.reduce);
    try {
      sc.scrollTo({
        top: top,
        behavior: smooth ? 'smooth' : 'auto'
      });
    } catch (e) {
      sc.scrollTop = top; // 老内核不认 options
    }
  }, 1150);
}
