/* ng-es5 ec40eb4512f21689 */
/* =========================================================
   夜莺 · 多语言核心  js/i18n/i18n.js
   ---------------------------------------------------------
   这个文件做三件事，彼此不耦合：

   ① 界面文案（DOM 层）
      词典是「中文原文 → 目标语言」。每次渲染完、每块面板插进来、
      每条 toast 弹出来，都把新增的文本节点扫一遍，命中词典就换掉。
      —— 模板里那几千行中文字面量一行都不用改：词典是唯一真相，
         漏掉的句子由 tools/qa 的语言巡检脚本报出来。

   ② 故事正文（数据层）
      故事数据里的 text / choices / meta / 记忆 / 成就 / 线索
      在载入时就换成目标语言（js/i18n/en-US.stories.js 按路径覆盖）。
      打字机、回看、结局小结、存档摘要拿到的都是目标语言，
      不需要在 DOM 上打补丁，也不会因为「打完一半再翻译」而闪烁。

   ③ 语言状态
      localStorage('ng.locale') 记住选择；默认 zh-CN。
      英文版构建只要把 window.NG_DEFAULT_LOCALE 设成 'en-US'，
      其余代码、文件结构、加载顺序与中文版完全一致。

   对外接口（window.NGI18N）：
     locale                  当前语言
     t(zhText, vars)         查词典（带 {占位符} 替换）
     apply(root)             翻译一棵子树（幂等）
     setLocale(loc)          切换语言：换数据 → 重建配置 → 重绘
     toggle()                在可用语言之间来回切
     onChange(fn)            语言变了通知一声
     localizeMain(cfg)       主配置本地化（boot 里调用）
     localizeStory(file,cfg) 故事配置本地化（switchSlot 里调用）
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var LOCALES = global.NG_LOCALES || {};
  var STORY_PACKS = global.NG_LOCALE_STORIES || {};
  var STORE_KEY = 'ng.locale';
  var MAIN_KEY = 'nightingale.config.js';

  /* 语言顺序：语言按钮、设置里的分段条都按这个顺序排 */
  var ORDER = ['zh-CN', 'en-US'];
  var state = {
    locale: '',
    dict: {},
    rules: [],
    name: '中文',
    short: '中'
  };

  /* 故事原件（中文）与当前语言版本：key = 去掉 ./ 的路径 */
  var storyZh = Object.create(null);
  var configZh = null;
  var registry = null; // window.NIGHTINGALE_STORIES 的真实容器
  var listeners = [];
  var booted = false;

  /* =========================================================
     小工具
     ========================================================= */
  function norm(s) {
    /* 中文排版爱在字间加空格（「开 始」），词典键一律按「无空白」写，
       查表前把空白全去掉；英文里的空格由译文自己带。 */
    return String(s == null ? '' : s).replace(/[\s\u3000\u200b\ufeff]+/g, '');
  }
  function normKey(p) {
    return String(p == null ? '' : p).replace(/[?#].*$/, '').replace(/^\.\/+/, '').replace(/^\/+/, '');
  }
  function hasCJK(s) {
    return /[\u3400-\u9fff\uf900-\ufaff]/.test(s);
  }
  function deepClone(v) {
    if (Array.isArray(v)) return v.map(deepClone);
    if (v && typeof v === 'object') {
      var o = {};
      for (var k in v) {
        if (Object.prototype.hasOwnProperty.call(v, k)) {
          Object.defineProperty(o, k, {
            value: deepClone(v[k]),
            enumerable: true,
            writable: true,
            configurable: true
          });
        }
      }
      return o;
    }
    return v;
  }
  function setPath(obj, path, val) {
    var o = obj;
    for (var i = 0; i < path.length - 1; i++) {
      o = o == null ? null : o[path[i]];
      if (o == null) return false;
    }
    if (o == null) return false;
    o[path[path.length - 1]] = val;
    return true;
  }
  function subst(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m;
    });
  }
  function readPack() {
    var p = LOCALES[state.locale] || {};
    state.dict = p.dict || {};
    state.rules = p.rules || [];
    state.name = p.name || state.locale;
    state.short = p.short || state.locale;
  }

  /* =========================================================
     查词典
     ---------------------------------------------------------
     先精确匹配（去空白）；再走规则（「记忆 +2」「3 分钟前」这种
     带数字的句子）。都命中不了就原样返回 —— 宁可留一句中文，
     也不要把整段文字搞坏。
     ========================================================= */
  function _lookup(text) {
    var key = norm(text);
    if (!key) return null;
    var hit = state.dict[key];
    if (typeof hit === 'string') return hit;
    for (var i = 0; i < state.rules.length; i++) {
      var r = state.rules[i];
      if (r[0].test(key)) return key.replace(r[0], r[1]);
    }
    return null;
  }
  function t(text, vars) {
    if (text == null) return '';
    var hit = _lookup(text);
    return subst(hit == null ? String(text) : hit, vars);
  }

  /* 复合句：模板里常把「标签 · 值」拼在一个文本节点里
     （「当 前 · 第七夜 · 雨」「80% · 钢琴 · 近距」）。整串查不到时，
     按 · / ｜ ／ 拆开逐段查，再原样拼回去 —— 分隔符与空格都不动。 */
  function lookupLoose(raw) {
    var key = norm(raw);
    if (!key) return null;

    /* ① 整串精确命中 */
    var hit = state.dict[key];
    if (typeof hit === 'string') return hit;

    /* ② 规则（记忆 +2 / 3 分钟前）。规则只是把数字换个位置，
          替换完还剩中文的话先记着，交给 ③ 再拆一次。 */
    var viaRule = null;
    for (var i = 0; i < state.rules.length; i++) {
      var r = state.rules[i];
      if (r[0].test(key)) {
        var out = key.replace(r[0], r[1]);
        if (!hasCJK(out)) return out;
        viaRule = out;
        break;
      }
    }

    /* ③ 复合句：按 · / ｜ ／ 拆开逐段查，再原样拼回去 */
    var segs = String(viaRule != null ? viaRule : raw).split(/(\s*[·|｜／]\s*)/);
    var changed = false;
    for (var j = 0; j < segs.length; j++) {
      var seg = segs[j];
      if (!seg || !hasCJK(seg)) continue;
      var h2 = _lookup(seg);
      if (h2 != null) {
        segs[j] = h2;
        changed = true;
      }
    }
    if (changed) return segs.join('');
    return viaRule;
  }

  /* =========================================================
     DOM 层翻译
     ========================================================= */
  /* 这些地方不能碰：脚本 / 代码块 / 大标题（逐字动画） / 正文 / 回看正文 */
  var SKIP_SEL = 'script,style,noscript,code,pre,textarea,svg,canvas,.no-i18n,.title,.spl-title,.text-flow,.ending-story,.log-body';
  function skipped(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList && (el.classList.contains('no-i18n') || el.classList.contains('title') || el.classList.contains('spl-title') || el.classList.contains('text-flow') || el.classList.contains('ending-story') || el.classList.contains('log-body'))) return true;
    var tag = el.tagName;
    return tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'CODE' || tag === 'TEXTAREA' || tag === 'SVG' || tag === 'CANVAS';
  }

  /* 是否落在「不许翻译」的区域里（要一路往上查：
     正文的文字节点在 .text-flow > p 里，只在 p 上判是不够的） */
  function inSkipZone(el) {
    var depth = 0;
    while (el && el.nodeType === 1 && el !== doc.body && depth++ < 24) {
      if (skipped(el)) return true;
      el = el.parentElement;
    }
    return false;
  }
  function isZh() {
    return state.locale.indexOf('zh') === 0;
  }
  function translateTextNode(node) {
    var raw = node.nodeValue;
    if (!raw) return;

    /* 切回中文：把换出去的英文还原成之前存下的中文原文。
       公告、检测报告这些浮层挂在 body 上，切语言时不会被 render 重建，
       光靠「再查一遍词典」换不回来 —— 英文压根不在中文词典里。 */
    if (isZh()) {
      if (node.__ngZh != null && !hasCJK(raw) && raw !== node.__ngZh) {
        node.nodeValue = node.__ngZh;
      }
      return;
    }
    if (!hasCJK(raw)) return;
    var hit = lookupLoose(raw);
    if (hit == null) return;
    /* 原文两端的空白要留着：模板里常写「结 局 <b>0</b>」，
       英文成了 Endings<b>0</b> 就粘在一起了 */
    var lead = (raw.match(/^\s+/) || [''])[0];
    var trail = (raw.match(/\s+$/) || [''])[0];
    node.__ngZh = raw; /* 记住中文原文，切回来时用 */
    node.nodeValue = lead + hit + trail;
  }
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

  /* 整块替换：元素上写 data-i18n-en="Line one|Line two"，
     切到英文时直接换掉里面的内容（用于逐字动画的诗句 —— 那种场景
     每个字都是独立 span，查词典只能得到一堆单字，翻不了） */
  function applyBlockOverride(el) {
    var short = isZh() ? 'zh' : 'en';
    var alt = el.getAttribute('data-i18n-' + short);
    if (alt == null) return false;
    /* 已经落过这一门语言、而且内容里确实没有中文了，就别再重写 innerHTML ——
       逐字动画刚把字拆成 span，再替换一次会把动画拆掉。
       但逐字动画有 0.2s 延迟，可能在替换之后又把缓存的原文写回来，
       这时候标记虽然是 en、内容却还是中文，得再换一次。 */
    if (el.getAttribute('data-i18n-applied') === short && !hasCJK(el.textContent)) return true;
    var html = String(alt).split('|').map(function (line) {
      return line.replace(/[&<>"]/g, function (c) {
        return {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;'
        }[c];
      });
    }).join('<br>');
    if (el.innerHTML !== html) {
      el.innerHTML = html;
    }
    el.setAttribute('data-i18n-applied', short);
    return true;
  }
  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute && el.getAttribute(a);
      if (!v) continue;
      var store = el.__ngZhAttrs || (el.__ngZhAttrs = {});
      if (isZh()) {
        if (store[a] != null && !hasCJK(v)) el.setAttribute(a, store[a]);
        continue;
      }
      if (!hasCJK(v)) continue;
      var hit = lookupLoose(v);
      if (hit != null) {
        store[a] = v;
        el.setAttribute(a, hit);
      }
    }
  }

  /* 往上找最近的「整块替换」宿主。逐字动画把一句诗拆成十几个单字 span，
     写回时改的是那些 span 的文本节点 —— 光看单字文本没法把整句换回英文，
     得回到带 data-i18n-* 的祖先上，整块再算一次。 */
  function closestBlock(el) {
    var d = 0;
    while (el && el.nodeType === 1 && d++ < 16) {
      if (el.getAttribute && (el.getAttribute('data-i18n-en') != null || el.getAttribute('data-i18n-zh') != null)) {
        return el;
      }
      el = el.parentElement;
    }
    return null;
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      translateTextNode(node);
      return;
    }
    if (node.nodeType !== 1) return;
    if (skipped(node)) return;
    if (applyBlockOverride(node)) return; // 整块换过就不用再逐字查了
    translateAttrs(node);

    /* 文本节点优先：绝大多数元素底下就一个文本节点 */
    var child = node.firstChild;
    while (child) {
      var next = child.nextSibling;
      if (child.nodeType === 3) translateTextNode(child);else if (child.nodeType === 1) walk(child);
      child = next;
    }
  }
  function apply(root) {
    if (!root) return;
    walk(root);
  }
  function applyAll() {
    if (!doc || !doc.body) return;
    apply(doc.body);
    /* <title> 与文档级无障碍标签 */
    if (doc.documentElement) doc.documentElement.lang = state.locale;
  }

  /* =========================================================
     故事数据本地化
     ========================================================= */
  function overlayFor(key) {
    var pack = STORY_PACKS[state.locale];
    if (!pack) return null;
    return pack[key] || null;
  }
  function buildLiveFrom(zh, key) {
    var out = deepClone(zh);
    var ov = overlayFor(key);
    if (ov && ov.paths) {
      for (var i = 0; i < ov.paths.length; i++) {
        setPath(out, ov.paths[i][0], ov.paths[i][1]);
      }
    }
    if (ov && ov.meta) {
      for (var k in ov.meta) {
        if (Object.prototype.hasOwnProperty.call(ov.meta, k)) out[k] = ov.meta[k];
      }
    }
    try {
      Object.defineProperty(out, '__ngLocale', {
        value: state.locale,
        enumerable: false,
        writable: true,
        configurable: true
      });
    } catch (e) {
      out.__ngLocale = state.locale;
    }
    return out;
  }
  function registerStory(key, cfg) {
    var k = normKey(key);
    if (!k || !cfg || typeof cfg !== 'object') return cfg;
    if (cfg.__ngLocale) {
      return cfg;
    } // 已经是本地化过的版本
    storyZh[k] = deepClone(cfg);
    return buildLiveFrom(storyZh[k], k);
  }
  function localizeStory(file, cfg) {
    if (!cfg || typeof cfg !== 'object') return cfg;
    if (cfg.__ngLocale === state.locale) return cfg;
    var k = normKey(file || cfg.__file || '');
    if (!k) return cfg;
    if (!storyZh[k]) storyZh[k] = deepClone(cfg);
    return buildLiveFrom(storyZh[k], k);
  }
  function localizeMain(cfg) {
    if (!cfg || typeof cfg !== 'object') return cfg;
    if (cfg.__ngLocale === state.locale) return cfg;
    if (!configZh) configZh = deepClone(cfg);
    return buildLiveFrom(configZh, MAIN_KEY);
  }

  /* 注册表的拦截：故事脚本一赋值就换成当前语言 */
  function installRegistryHook() {
    var base = global.NIGHTINGALE_STORIES || {};
    registry = base;
    var proxy;
    try {
      proxy = new Proxy(base, {
        set: function set(target, prop, value) {
          if (typeof prop !== 'string') {
            target[prop] = value;
            return true;
          }
          if (value && value.__ngLocale) {
            target[prop] = value;
            return true;
          }
          target[prop] = registerStory(prop, value);
          return true;
        },
        deleteProperty: function deleteProperty(target, prop) {
          if (typeof prop === 'string') delete storyZh[normKey(prop)];
          delete target[prop];
          return true;
        }
      });
    } catch (e) {
      return;
    } // 老内核没有 Proxy：退回不拦截（故事保留中文）

    try {
      Object.defineProperty(global, 'NIGHTINGALE_STORIES', {
        configurable: true,
        get: function get() {
          return proxy;
        },
        set: function set() {/* 故事脚本里的 `= ... || {}` 忽略即可 */}
      });
    } catch (e) {}
  }

  /* 语言切换后把所有故事换成新语言 */
  function relocalizeStories() {
    if (!registry) return;
    for (var k in storyZh) {
      if (!Object.prototype.hasOwnProperty.call(storyZh, k)) continue;
      var keyInRegistry = Object.keys(registry).filter(function (x) {
        return normKey(x) === k;
      })[0];
      if (keyInRegistry) registry[keyInRegistry] = buildLiveFrom(storyZh[k], k);
    }
  }
  function zhForStory(file) {
    var k = normKey(file);
    if (!k) return null;
    if (k === MAIN_KEY) return configZh;
    return storyZh[k] || null;
  }

  /* =========================================================
     存档牌上的名字（来自 stories.list.js，不在故事数据里）
     ========================================================= */
  /* 覆盖层里的英文书名：清单没给 nameEn 时（老清单 / 主故事）用它兜底 */
  function enTitleFor(file) {
    try {
      var pack = STORY_PACKS['en-US'];
      var p = pack && pack[normKey(file || '')];
      if (!p || !p.paths) return '';
      for (var i = 0; i < p.paths.length; i++) {
        var a = p.paths[i][0];
        if (a && a[0] === 'meta' && a[1] === 'title') return p.paths[i][1];
      }
    } catch (e) {}
    return '';
  }
  function relabelSlots() {
    try {
      var zh = isZh();
      var lists = [];
      if (typeof SAVE_SLOTS !== 'undefined' && SAVE_SLOTS) lists.push(SAVE_SLOTS);
      if (typeof STORY_SLOTS !== 'undefined' && STORY_SLOTS) lists.push(STORY_SLOTS);
      lists.forEach(function (arr) {
        arr.forEach(function (s) {
          if (!s) return;
          if (s.__zhName === undefined) s.__zhName = s.name;
          if (s.__zhTitle === undefined) s.__zhTitle = s.title;
          if (zh) {
            if (s.__zhName != null) s.name = s.__zhName;
            if (s.__zhTitle != null) s.title = s.__zhTitle;
            return;
          }

          /* 牌位名：清单 nameEn（最稳）→ 覆盖层 meta.title → 词典 */
          var en = s.nameEn || enTitleFor(s.storyFile);
          if (s.__zhName != null) s.name = en || t(s.__zhName);
          if (s.__zhTitle != null) s.title = t(s.__zhTitle);
        });
      });
    } catch (e) {}
  }

  /* =========================================================
     切语言：换数据 → 重建 CFG → 重绘
     ========================================================= */
  function rebuildConfig() {
    try {
      if (typeof CFG === 'undefined' || !CFG || typeof mergeThemePack !== 'function') return;
      var file = typeof currentStoryFile === 'string' ? currentStoryFile : '';
      var zh = zhForStory(file);
      if (!zh) return;
      CFG = mergeThemePack(buildLiveFrom(zh, normKey(file)));
      CFG.__file = file;

      /* 主配置的 initialCFG 要跟着换语言，否则「切回默认故事」会拿回旧语言 */
      try {
        if (typeof initialCFG !== 'undefined' && normKey(file) === MAIN_KEY) {
          initialCFG = CFG;
        }
      } catch (e) {}
      try {
        if (typeof applyTheme === 'function' && typeof resolveTheme === 'function') {
          applyTheme(resolveTheme(typeof currentThemeId === 'string' ? currentThemeId : ''));
        }
      } catch (e) {}
      if (CFG.meta && CFG.meta.title) {
        doc.title = CFG.meta.title + ' · ' + (CFG.meta.tagline || '');
      }
    } catch (e) {
      if (global.console) console.warn('[i18n] 重建配置失败', e);
    }
  }
  function rerender() {
    try {
      if (typeof render === 'function') render();else applyAll();
    } catch (e) {
      applyAll();
    }
  }
  function setLocale(loc, opts) {
    if (!LOCALES[loc] || loc === state.locale) return false;
    state.locale = loc;
    readPack();
    try {
      localStorage.setItem(STORE_KEY, loc);
    } catch (e) {}
    try {
      doc.documentElement.lang = loc;
      doc.documentElement.setAttribute('data-locale', loc);
    } catch (e) {}
    relocalizeStories();
    rebuildConfig();
    relabelSlots();
    if (!opts || opts.apply !== false) applyAll();
    if (!opts || opts.render !== false) rerender();
    if (!opts || opts.apply !== false) applyAll();
    if (typeof syncObserver === 'function') syncObserver();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](loc);
      } catch (e) {}
    }
    try {
      doc.dispatchEvent(new CustomEvent('ng:locale', {
        detail: {
          locale: loc
        }
      }));
    } catch (e) {}
    return true;
  }
  function toggle() {
    var i = ORDER.indexOf(state.locale);
    var next = ORDER[(i + 1) % ORDER.length] || ORDER[0];
    setLocale(next);
  }

  /* =========================================================
     启动
     ========================================================= */
  function guessLocale() {
    /* 构建标记 > 地址栏 ?lang= > 上次选择 > 浏览器语言 */
    if (global.NG_DEFAULT_LOCALE && LOCALES[global.NG_DEFAULT_LOCALE]) {
      /* 只有英文版构建才会设这个；仍旧让 ?lang= 能覆盖 */
    }
    var q = '';
    try {
      var m = String(global.location.search || '').match(/[?&]lang=([\w-]+)/);
      if (m) q = m[1];
    } catch (e) {}
    if (q && LOCALES[q]) return q;
    var saved = '';
    try {
      saved = localStorage.getItem(STORE_KEY) || '';
    } catch (e) {}
    if (saved && LOCALES[saved]) return saved;
    if (global.NG_DEFAULT_LOCALE && LOCALES[global.NG_DEFAULT_LOCALE]) return global.NG_DEFAULT_LOCALE;
    var nav = String(global.navigator && (global.navigator.language || global.navigator.userLanguage) || '');
    if (/^zh\b/i.test(nav) && LOCALES['zh-CN']) return 'zh-CN';
    if (/^en\b/i.test(nav) && LOCALES['en-US'] && global.NG_AUTO_EN) return 'en-US';
    return LOCALES['zh-CN'] ? 'zh-CN' : Object.keys(LOCALES)[0] || 'zh-CN';
  }
  function updateLangButtons() {
    var box = doc.getElementById('ngLang');
    if (!box) return;
    var btns = box.querySelectorAll('[data-lang]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-lang') === state.locale;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    box.setAttribute('aria-label', state.locale === 'zh-CN' ? '语言 / Language' : 'Language / 语言');
  }
  function bindLangButtons() {
    var box = doc.getElementById('ngLang');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-lang]') : null;
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      setLocale(b.getAttribute('data-lang'));
    });
  }
  var moInstance = null;
  var moObserving = false;
  function syncObserver() {
    if (!moInstance || !doc.body) return;
    var need = state.locale !== 'zh-CN';
    if (need && !moObserving) {
      moInstance.observe(doc.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
      moObserving = true;
    } else if (!need && moObserving) {
      moInstance.disconnect();
      moObserving = false;
    }
  }
  function start() {
    state.locale = guessLocale();
    readPack();
    installRegistryHook();
    try {
      doc.documentElement.lang = state.locale;
      doc.documentElement.setAttribute('data-locale', state.locale);
    } catch (e) {}
    applyAll();
    updateLangButtons();
    bindLangButtons();
    booted = true;

    /* 新插进来的节点（面板 / toast / 公告 / 设置重建）兜底翻译。
       v16.2：简体中文模式下直接 disconnect，零观察开销；英文模式下跳过正文区并去重，
       杜绝打字机逐字插入时每帧反复触发全树查询。 */
    if (global.MutationObserver && doc.body) {
      var pending = [];
      var scheduled = false;
      var queueNode = function queueNode(node) {
        if (!node || pending.indexOf(node) >= 0) return;
        pending.push(node);
      };
      var flush = function flush() {
        scheduled = false;
        if (state.locale === 'zh-CN') {
          pending.length = 0;
          return;
        }
        var list = pending.slice();
        pending.length = 0;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].isConnected !== false) apply(list[i]);
        }
        updateLangButtons();
      };
      moInstance = new MutationObserver(function (records) {
        if (state.locale === 'zh-CN') return;
        for (var i = 0; i < records.length; i++) {
          var rec = records[i];
          if (rec.type === 'characterData') {
            var pe = rec.target.parentElement;
            if (pe && !inSkipZone(pe) && hasCJK(rec.target.nodeValue || '')) {
              queueNode(closestBlock(pe) || rec.target);
            }
            continue;
          }
          if (rec.target && rec.target.nodeType === 1 && inSkipZone(rec.target)) continue;
          var added = rec.addedNodes;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (n.nodeType === 1) {
              if (inSkipZone(n)) continue;
              queueNode(closestBlock(n) || n);
            } else if (n.nodeType === 3) {
              var p2 = n.parentElement;
              if (p2 && !inSkipZone(p2) && hasCJK(n.nodeValue || '')) {
                queueNode(closestBlock(p2) || n);
              }
            }
          }
        }
        if (!pending.length || scheduled) return;
        scheduled = true;
        (global.requestAnimationFrame || function (f) {
          return setTimeout(f, 16);
        })(flush);
      });
      syncObserver();
    }

    /* 语言按钮在 index.html 里就有（首屏可见），这里再校一次文案 */
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](state.locale);
      } catch (e) {}
    }
  }

  /* =========================================================
     对外
     ========================================================= */
  global.NGI18N = {
    get locale() {
      return state.locale;
    },
    get booted() {
      return booted;
    },
    get name() {
      return state.name;
    },
    get short() {
      return state.short;
    },
    locales: ORDER.filter(function (l) {
      return !!LOCALES[l];
    }),
    packName: function packName(l) {
      return (LOCALES[l] || {}).name || l;
    },
    /* 「按一下会切到哪种语言」—— 标题屏 dock 上那枚按钮用它当标签 */
    nextLocale: function nextLocale() {
      var i = ORDER.indexOf(state.locale);
      return ORDER[(i + 1) % ORDER.length] || ORDER[0];
    },
    nextShort: function nextShort() {
      var n = this.nextLocale();
      return (LOCALES[n] || {}).short || n;
    },
    t: t,
    norm: norm,
    apply: apply,
    applyAll: applyAll,
    setLocale: setLocale,
    toggle: toggle,
    onChange: function onChange(fn) {
      if (typeof fn === 'function') listeners.push(fn);
    },
    localizeMain: localizeMain,
    localizeStory: localizeStory,
    /* 调试用：查一条文案在词典里有没有 */
    lookup: function lookup(s) {
      return _lookup(s);
    },
    /* v4.6 · 诊断中心用：词典与故事覆盖的规模。只读快照，不改任何状态 */
    stats: function stats() {
      var packs = {};
      Object.keys(STORY_PACKS).forEach(function (loc) {
        var m = STORY_PACKS[loc] || {};
        var ks = Object.keys(m);
        var total = 0;
        ks.forEach(function (k) {
          total += m[k] && m[k].paths ? m[k].paths.length : 0;
        });
        packs[loc] = {
          stories: ks.length,
          entries: total,
          keys: ks
        };
      });
      return {
        locale: state.locale,
        booted: booted,
        dict: Object.keys(state.dict).length,
        rules: state.rules.length,
        locales: Object.keys(LOCALES),
        packs: packs
      };
    }
  };
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})(window);
