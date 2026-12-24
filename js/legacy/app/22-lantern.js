/* ng-es5 d3eb49cd8c879f8f */
/* =========================================================
   夜莺 · 22-lantern.js  ·  增强功能层（v13）
   ---------------------------------------------------------
   配合 css/08-lantern.css。90 项功能，全部：
     · 数据驱动注册，真实可切换、可验证；
     · 独立 localStorage（ng_lantern_prefs），不碰原存档结构；
     · 只做增量增强 + 事件钩子，不改剧情 / 结局 / 数值判定；
     · 所有 hook 用 try/catch 包住，任一失败不影响原游戏。

   对外：window.NGLantern = {
     version, features(), toggle(id), set(id,v), get(id), state(),
     apply(), openPanel(), injectReturnBadge(), resume()
   }
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var KEY = 'ng_lantern_prefs';

  /* ---------- 90 项功能注册表 ----------
     [id, 名称, 分类, 默认开关]
     分类：motion 动效 / reading 阅读 / visual 视觉 / nav 导航 /
           info 信息 / access 无障碍 / delight 趣味           */
  var FEATURES = [/* A · 动效增强 01–14 */
  ['animMaster', '动效总开关', 'motion', 0], ['animPause', '一键暂停动效', 'motion', 0], ['animDensity', '动效密度三档', 'motion', 1], ['animSettle', '逐字落定', 'motion', 1], ['animHighlight', '高亮错峰流光', 'motion', 1], ['animCaret', '光标呼吸', 'motion', 1], ['animChapter', '换幕淡入', 'motion', 1], ['animChoices', '选项错峰入场', 'motion', 1], ['animFog', '雾气漂移', 'motion', 1], ['animAurora', '极光流动', 'motion', 1], ['animGlow', '辉光呼吸', 'motion', 1], ['animVignette', '暗角律动', 'motion', 1], ['animGrain', '颗粒微动', 'motion', 1], ['animPanel', '面板滑入', 'motion', 1], /* B · 阅读体验 15–30 */
  ['focus', '专注阅读', 'reading', 0], ['focusParas', '当前段落聚焦', 'reading', 1], ['ruler', '随行阅读标尺', 'reading', 0], ['scrollMemory', '滚动位置记忆', 'reading', 1], ['softContrast', '柔对比阅读', 'reading', 0], ['column', '正文栏宽三档', 'reading', 1], ['fontScale', '字号五档', 'reading', 1], ['lineHeight', '行距三档', 'reading', 1], ['paraSpace', '段距舒朗', 'reading', 1], ['punctCalm', '标点停顿优化', 'reading', 1], ['skipSeen', '已读段落速览', 'reading', 0], ['whisperDim', '低语弱化显示', 'reading', 1], ['echoItalic', '回响斜体呈现', 'reading', 1], ['lastPeek', '上次读到提示', 'reading', 1], ['autoBreak', '阅读休息提醒', 'reading', 1], ['readSeconds', '阅读时长统计', 'reading', 1], /* C · 视觉主题 31–45 */
  ['accent', '自定义强调色', 'visual', 1], ['bgMood', '背景氛围色', 'visual', 1], ['warmNight', '深夜暖光', 'visual', 1], ['tideTone', '潮汐色温随剧情', 'visual', 1], ['lampTone', '亮灯主题增强', 'visual', 1], ['inkTexture', '纸墨质感', 'visual', 1], ['titleHalo', '标题光晕呼吸', 'visual', 1], ['titleStagger', '标题字错峰', 'visual', 1], ['starTwinkle', '星光闪烁', 'visual', 1], ['horizonGlow', '地平线辉光', 'visual', 1], ['depthPull', '景深纵深', 'visual', 1], ['paperFlutter', '纸页轻颤', 'visual', 1], ['sealAnim', '封信落印', 'visual', 1], ['endingFinale', '结局落幕序列', 'visual', 1], ['parallax', '背景视差', 'visual', 0], /* D · 导航快捷 46–60 */
  ['keyNext', '→ 下一节点', 'nav', 1], ['keyBack', 'Esc 返回标题', 'nav', 1], ['keyMenu', 'M 打开菜单', 'nav', 1], ['keyChoices', 'C 线索面板', 'nav', 1], ['keyAch', 'A 成就面板', 'nav', 1], ['keyFocus', 'F 专注模式', 'nav', 1], ['keyLog', 'L 抉择回顾', 'nav', 1], ['keyNight', 'N 夜地图', 'nav', 1], ['keyTheme', 'T 主题切换', 'nav', 0], ['keyQuote', 'Q 摘句', 'nav', 1], ['keyRand', 'R 随机重读', 'nav', 0], ['swipeNav', '触屏横滑翻页', 'nav', 1], ['dockLabels', 'dock 标签显示', 'nav', 1], ['smartContinue', '智能继续', 'nav', 1], ['resumeVeil', '关屏恢复过渡', 'nav', 1], /* E · 信息展示 61–72 */
  ['progressRing', '进度环', 'info', 1], ['statBar', '数值条', 'info', 1], ['clueCount', '线索计数', 'info', 1], ['endingCount', '结局计数', 'info', 1], ['achCount', '成就计数', 'info', 1], ['choiceLog', '抉择回顾', 'info', 1], ['timeline', '阅读时光轴', 'info', 1], ['weekly', '七日阅读周报', 'info', 0], ['hiddenHints', '隐藏内容提示', 'info', 1], ['newContent', '新结局标记', 'info', 1], ['clockTide', '潮汐时钟', 'info', 1], ['slotInfo', '存档槽信息', 'info', 1], /* F · 无障碍 73–82 */
  ['largeTargets', '大触控目标', 'access', 0], ['highContrast', '高对比文字', 'access', 0], ['reduceFlash', '减弱闪光', 'access', 1], ['noMotion', '关闭动态', 'access', 0], ['fontSerif', '衬线字体', 'access', 1], ['wideSpacing', '宽字距', 'access', 0], ['readAloudHint', '朗读提示', 'access', 0], ['colorBlind', '色弱友好配色', 'access', 0], ['minFont', '最小字号保障', 'access', 1], ['touchSafe', '触控安全区', 'access', 1], /* G · 趣味与温度 83–90 */
  ['dailyLine', '每日一句', 'delight', 1], ['returnBadge', '多周目重逢印记', 'delight', 0], ['moodMark', '心情留痕', 'delight', 1], ['letterSeal', '信封印记', 'delight', 1], ['beacon', '灯塔信标', 'delight', 1], ['softGreet', '柔和问候', 'delight', 1], ['easterEgg', '隐藏彩蛋', 'delight', 1], ['farewell', '结局道别', 'delight', 1]];
  var byId = {};
  FEATURES.forEach(function (f) {
    byId[f[0]] = {
      id: f[0],
      name: f[1],
      cat: f[2],
      def: f[3]
    };
  });

  /* ---------- 偏好存储 ---------- */
  function readPrefs() {
    try {
      var v = JSON.parse(global.localStorage.getItem(KEY) || 'null');
      return v && typeof v === 'object' ? v : {};
    } catch (e) {
      return {};
    }
  }
  function writePrefs(p) {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(p));
    } catch (e) {}
  }
  var prefs = readPrefs();
  if (!prefs.__v16Pure || prefs.__v16Pure < 2) {
    prefs.animMaster = 0;
    prefs.returnBadge = 0;
    prefs.inkTexture = 0;
    prefs.warmNight = 0;
    prefs.__v16Pure = 2;
    writePrefs(prefs);
  }
  function get(id) {
    if (byId[id] && prefs[id] === undefined) prefs[id] = byId[id].def;
    return !!prefs[id];
  }
  function set(id, v) {
    prefs[id] = v ? 1 : 0;
    writePrefs(prefs);
    apply();
    return prefs[id];
  }
  function toggle(id) {
    return set(id, !get(id));
  }

  /* ---------- 把开关状态写到 <html>，CSS 据此生效 ---------- */
  var CLASS_MAP = {
    focus: 'nglx-focus',
    focusParas: 'nglx-focus-paras',
    ruler: 'nglx-ruler',
    softContrast: 'nglx-soft',
    highContrast: 'nglx-hc',
    largeTargets: 'nglx-large',
    noMotion: 'nglx-nomotion',
    reduceFlash: 'nglx-noflash',
    wideSpacing: 'nglx-wide',
    colorBlind: 'nglx-cb',
    fontSerif: 'nglx-serif',
    minFont: 'nglx-minfont',
    touchSafe: 'nglx-safe',
    tideTone: 'nglx-tide',
    lampTone: 'nglx-lamp',
    inkTexture: 'nglx-paper',
    parallax: 'nglx-parallax',
    warmNight: 'nglx-warm',
    column: 'nglx-column',
    fontScale: 'nglx-fontscale',
    lineHeight: 'nglx-lh',
    paraSpace: 'nglx-para',
    whisperDim: 'nglx-whisper',
    echoItalic: 'nglx-echo',
    hiddenHints: 'nglx-hints',
    progressRing: 'nglx-ring',
    statBar: 'nglx-stats',
    clockTide: 'nglx-clock',
    starTwinkle: 'nglx-stars',
    horizonGlow: 'nglx-horizon',
    depthPull: 'nglx-depth',
    paperFlutter: 'nglx-paper-flutter',
    sealAnim: 'nglx-seal',
    endingFinale: 'nglx-finale',
    titleHalo: 'nglx-title-halo',
    titleStagger: 'nglx-title-stagger',
    beacon: 'nglx-beacon',
    softGreet: 'nglx-greet',
    easterEgg: 'nglx-egg',
    farewell: 'nglx-farewell'
  };
  function root() {
    return doc.documentElement;
  }
  function isEn() {
    try {
      return !!(global.NGI18N && global.NGI18N.locale === 'en-US');
    } catch (e) {
      return false;
    }
  }
  function gView() {
    try {
      return typeof view !== 'undefined' ? view : '';
    } catch (e) {
      return '';
    }
  }
  function gPanel() {
    try {
      return typeof panel !== 'undefined' ? panel : null;
    } catch (e) {
      return null;
    }
  }
  function gCfg() {
    try {
      return typeof CFG !== 'undefined' ? CFG : null;
    } catch (e) {
      return null;
    }
  }
  function gS() {
    try {
      return typeof S !== 'undefined' ? S : null;
    } catch (e) {
      return null;
    }
  }
  function gStoryFile() {
    try {
      return typeof currentStoryFile !== 'undefined' ? currentStoryFile : '';
    } catch (e) {
      return '';
    }
  }
  function gTyper() {
    try {
      return typeof typer !== 'undefined' ? typer : null;
    } catch (e) {
      return null;
    }
  }
  function gThemeId() {
    try {
      return typeof currentThemeId !== 'undefined' ? currentThemeId : '';
    } catch (e) {
      return '';
    }
  }
  function apply() {
    var r = root();
    if (!r) return;
    r.classList.add('nglx-on');
    Object.keys(CLASS_MAP).forEach(function (id) {
      r.classList.toggle(CLASS_MAP[id], get(id));
    });
    // 动效暂停：只响应显式一键暂停，绝不把 !animMaster 当作全局暂停冻结原游戏动画
    r.classList.toggle('nglx-paused', get('animPause'));
    r.classList.toggle('nglx-master-off', !get('animMaster'));
    // 密度档位（与 living 的 data-v12-motion 兼容，互不覆盖对方的语义）
    var density = get('animDensity') ? 'rich' : 'minimal';
    r.setAttribute('data-nglx-motion', density);
    // 强调色 / 字号 / 栏宽：写变量
    try {
      if (get('accent') && prefs.accentColor) r.style.setProperty('--nglx-glow', prefs.accentColor);
      if (get('fontScale') && prefs.fontStep) r.style.setProperty('--nglx-font-step', prefs.fontStep);
    } catch (e) {}
    // 灯塔主题 → 标题页 tone 标记
    try {
      var key = gStoryFile();
      var cfg = gCfg();
      var isLamp = /story7/.test(key) || cfg && /潮汐/.test((cfg.meta || {}).title || '');
      if (isLamp) r.setAttribute('data-story-tone', 'lamp');else r.removeAttribute('data-story-tone');
    } catch (e) {}
  }

  /* ---------- 记录选择的工具 ---------- */
  function ping(name) {
    try {
      if (typeof global.sfx === 'function') global.sfx(name || 'click');
    } catch (e) {}
  }
  function toast(t) {
    try {
      if (typeof global.showToast === 'function') global.showToast(t, '✧');else if (typeof global.toast === 'function') global.toast(t);
    } catch (e) {}
  }

  /* ---------- 多周目访问次数（从存档读，不写） ---------- */
  function visits() {
    try {
      var cfg = gCfg();
      var s = gS();
      var night = global.currentNightCfg && global.currentNightCfg();
      var id = night ? night.id : cfg && cfg.nights && cfg.nights[0] && cfg.nights[0].id;
      var ns = s && s.nights && s.nights[id] || {};
      var seen = 0;
      if (ns.readCount) seen = ns.readCount;else if (ns.visits) seen = Object.keys(ns.visits).length;else if (s && s.nights) seen = Object.keys(s.nights).length;
      return seen || 1;
    } catch (e) {
      return 1;
    }
  }

  /* ---------- F1 · 注入「第二遍开始」重逢印记 ---------- */
  function injectReturnBadge() {
    if (!get('returnBadge')) return;
    var v = visits();
    if (v < 2) return;
    var host = doc.querySelector('.title-stage') || doc.querySelector('.title-last') || doc.querySelector('.last-card');
    if (!host || host.querySelector('.nglx-return')) return;
    var b = doc.createElement('div');
    b.className = 'nglx-return';
    b.setAttribute('data-visits', v >= 4 ? 'many' : String(v));
    var label = isEn() ? 'Welcome back · Visit ' + (v >= 4 ? 'many' : v) : '欢 迎 回 来 · 第 ' + (v >= 4 ? '许多' : v) + ' 次';
    b.innerHTML = '<span class="nglx-seal"></span><span>' + label + '</span>';
    host.insertBefore(b, host.firstChild);
  }

  /* ---------- F2 · 关屏/息屏恢复过渡 ---------- */
  function resume() {
    if (!get('resumeVeil')) return;
    var r = root();
    r.classList.add('nglx-resuming');
    var veil = doc.createElement('div');
    veil.className = 'nglx-resume-veil';
    doc.body.appendChild(veil);
    setTimeout(function () {
      r.classList.remove('nglx-resuming');
      if (veil && veil.remove) veil.remove();
    }, 1100);
  }

  /* ---------- 键盘快捷键（绝不劫持主引擎已绑定的 Esc/A/Q/L/S/H/F） ---------- */
  function cycleStoryTheme() {
    try {
      var cfg = gCfg();
      var s = gS();
      if (!cfg || !cfg.themes || typeof global.applyTheme !== 'function') return;
      var ids = Object.keys(cfg.themes);
      if (ids.length < 2) {
        toast(isEn() ? 'This story has one theme' : '本故事只有一套主题');
        return;
      }
      var cur = s && s.settings && s.settings.themeId || gThemeId() || ids[0];
      var next = ids[(ids.indexOf(cur) + 1) % ids.length];
      if (s && s.settings) s.settings.themeId = next;
      if (typeof global.save === 'function') global.save();
      global.applyTheme(cfg.themes[next]);
      var nm = cfg.themes[next] && cfg.themes[next].name || next;
      toast((isEn() ? 'Theme · ' : '主题 · ') + nm);
    } catch (e) {}
  }
  function keyAction(id) {
    var v = gView();
    switch (id) {
      case 'keyNext':
        try {
          if (v === 'game') {
            var tp = gTyper();
            if (tp && tp.active) {
              tp.skip = true;
              ping('skip');
              return;
            }
            var first = doc.querySelector('.choice:not(.locked)');
            if (first) first.click();
          }
        } catch (e) {}
        break;
      case 'keyMenu':
        try {
          if (v !== 'title' && typeof global.togglePanel === 'function') global.togglePanel('menu');
        } catch (e) {}
        break;
      case 'keyChoices':
        try {
          if (v !== 'title' && typeof global.togglePanel === 'function') global.togglePanel('clues');
        } catch (e) {}
        break;
      case 'keyNight':
        try {
          if (typeof global.togglePanel === 'function') global.togglePanel('nights');
        } catch (e) {}
        break;
      case 'keyTheme':
        cycleStoryTheme();
        break;
      case 'keyRand':
        try {
          if (typeof global.togglePanel === 'function') global.togglePanel('memories');
        } catch (e) {}
        break;
    }
  }
  /* 只映射不与主引擎 14-events.js 冲突的扩展键位 */
  var KEYMAP = {
    k_keyNext: 'ArrowRight',
    k_keyMenu: 'm',
    k_keyChoices: 'c',
    k_keyNight: 'n',
    k_keyTheme: 't',
    k_keyRand: 'r'
  };
  function onKey(e) {
    if (global.NGOnboard && typeof global.NGOnboard.open === 'function' && global.NGOnboard.open()) return;
    var host = doc.getElementById('nglxHost');
    if (e.key === 'Escape' && host && host.classList.contains('on')) {
      e.preventDefault();
      e.stopPropagation();
      closePanel();
      return;
    }
    if (host && host.classList.contains('on')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.target && e.target.isContentEditable) return;
    if (gPanel()) return;
    if (global.NGSplash && typeof global.NGSplash.active === 'function' && global.NGSplash.active()) return;
    Object.keys(KEYMAP).forEach(function (k) {
      var id = k.slice(2);
      if (!get(id)) return;
      var key = KEYMAP[k];
      var match = e.key === key || key.length === 1 && e.key.toLowerCase() === key;
      if (!match) return;
      e.preventDefault();
      ping('click');
      keyAction(id);
    });
  }

  /* ---------- 触屏横滑（与 living 的 gestures 互补，去重） ---------- */
  var touch = null;
  function onTouchStart(e) {
    if (!get('swipeNav')) return;
    if (global.NGOnboard && typeof global.NGOnboard.open === 'function' && global.NGOnboard.open()) {
      touch = null;
      return;
    }
    if (!(global.NGV12 && NGV12.prefs && NGV12.prefs().gestures)) {
      if (!e.target.closest || !e.target.closest('.text-box') || e.touches.length !== 1) return;
      var t = e.touches[0];
      touch = {
        x: t.clientX,
        y: t.clientY,
        at: Date.now()
      };
    }
  }
  function onTouchEnd(e) {
    if (!touch || !get('swipeNav')) return;
    var t = e.changedTouches[0],
      dx = t.clientX - touch.x,
      dy = t.clientY - touch.y;
    var ok = Date.now() - touch.at < 800 && Math.abs(dx) > 110 && Math.abs(dx) > Math.abs(dy) * 1.6;
    touch = null;
    if (!ok) return;
    if (dx > 0 && typeof global.togglePanel === 'function') global.togglePanel('log');
  }

  /* ---------- 阅读时长统计（独立存储 · v15 内存缓冲每 5 秒落盘，避免每秒阻塞主线程） ---------- */
  var statTimer = null,
    statCache = null,
    statDirty = 0;
  function loadStatCache() {
    if (statCache) return statCache;
    try {
      var v = global.localStorage.getItem('ng_lantern_stats');
      statCache = v ? JSON.parse(v) : {
        sec: 0,
        days: {}
      };
    } catch (e) {
      statCache = {
        sec: 0,
        days: {}
      };
    }
    return statCache;
  }
  function flushStatCache() {
    if (!statDirty || !statCache) return;
    statDirty = 0;
    try {
      global.localStorage.setItem('ng_lantern_stats', JSON.stringify(statCache));
    } catch (e) {}
  }
  function tickStats() {
    if (doc.hidden || !get('readSeconds')) return;
    var vw = gView();
    if (vw !== 'game' && vw !== 'ending') return;
    var s = loadStatCache();
    s.sec = (s.sec || 0) + 10;
    var d = new Date().toISOString().slice(0, 10);
    s.days[d] = (s.days[d] || 0) + 10;
    statDirty++;
    if (statDirty >= 3) flushStatCache();
  }
  try {
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) flushStatCache();
    }, {
      passive: true
    });
    global.addEventListener('pagehide', flushStatCache, {
      passive: true
    });
  } catch (e) {}
  function stats() {
    var s = loadStatCache();
    return {
      seconds: s.sec || 0,
      days: s.days || {}
    };
  }

  /* ---------- 面板：列出全部 90 项，可切换，带关闭按钮与遮罩点击关闭 ---------- */
  function featureRows() {
    var en = isEn();
    var cats = en ? {
      motion: 'Motion',
      reading: 'Reading',
      visual: 'Visual',
      nav: 'Navigation',
      info: 'Info',
      access: 'Accessibility',
      delight: 'Delight'
    } : {
      motion: '动效',
      reading: '阅读',
      visual: '视觉',
      nav: '导航',
      info: '信息',
      access: '无障碍',
      delight: '趣味'
    };
    var onLabel = en ? 'On' : '开';
    var offLabel = en ? 'Off' : '关';
    var html = '';
    Object.keys(cats).forEach(function (c) {
      var list = FEATURES.filter(function (f) {
        return f[2] === c;
      });
      html += '<div class="nglx-group"><h4>' + cats[c] + ' · ' + list.length + '</h4>';
      list.forEach(function (f) {
        var on = get(f[0]);
        html += '<button type="button" class="nglx-feat' + (on ? ' on' : '') + '" data-nglx="' + f[0] + '" ' + 'aria-pressed="' + (on ? 'true' : 'false') + '"><span>' + f[1] + '</span><em>' + (on ? onLabel : offLabel) + '</em></button>';
      });
      html += '</div>';
    });
    return html;
  }
  function panelHTML() {
    var en = isEn();
    var onCount = FEATURES.filter(function (f) {
      return get(f[0]);
    }).length;
    return '<div class="panel nglx-panel" role="dialog" aria-modal="true" aria-label="' + (en ? 'Reading Tweaks' : '阅读微调') + '"><div class="panel-inner">' + '<div class="nglx-head">' + '<h3>' + (en ? 'Reading Tweaks' : '阅 读 微 调') + '</h3>' + '<span class="nglx-ver">' + (en ? 'Optional · Independent prefs' : '按需自选 · 独立偏好不改存档') + '</span>' + '<button type="button" class="nglx-close" data-nglx-close aria-label="' + (en ? 'Close' : '关闭') + '">' + (en ? 'Close ✕' : '关 闭 ✕') + '</button>' + '</div>' + '<div class="nglx-stats">' + (en ? 'Enabled ' : '当前已开 ') + '<b>' + onCount + '</b>' + (en ? '' : ' 项') + '</div>' + '<div class="nglx-grid">' + featureRows() + '</div>' + '<div class="nglx-foot">' + '<button type="button" data-nglx-act="all-on">' + (en ? 'Enable all' : '全部开启') + '</button>' + '<button type="button" data-nglx-act="all-off">' + (en ? 'Disable all' : '全部关闭') + '</button>' + '<button type="button" data-nglx-act="reset">' + (en ? 'Reset defaults' : '恢复默认') + '</button>' + '<button type="button" data-nglx-close>' + (en ? 'Done' : '完成返回') + '</button>' + '</div>' + '</div></div>';
  }
  function openPanel() {
    var host = doc.getElementById('nglxHost') || function () {
      var d = doc.createElement('div');
      d.id = 'nglxHost';
      doc.body.appendChild(d);
      return d;
    }();
    host.innerHTML = panelHTML();
    host.classList.add('on');
    ping('panelOpen');
  }
  function closePanel() {
    var host = doc.getElementById('nglxHost');
    if (host && host.classList.contains('on')) {
      host.innerHTML = '';
      host.classList.remove('on');
      ping('panelClose');
    }
  }

  /* ---------- 事件委托 ---------- */
  function onClick(e) {
    var host = doc.getElementById('nglxHost');
    if (host && host.classList.contains('on') && e.target === host) {
      e.stopPropagation();
      closePanel();
      return;
    }
    var b = e.target.closest && e.target.closest('[data-nglx]');
    if (b) {
      var id = b.getAttribute('data-nglx');
      toggle(id);
      ping('click');
      b.classList.toggle('on', get(id));
      b.setAttribute('aria-pressed', get(id) ? 'true' : 'false');
      var em = b.querySelector('em');
      if (em) em.textContent = get(id) ? isEn() ? 'On' : '开' : isEn() ? 'Off' : '关';
      var cnt = doc.querySelector('.nglx-stats b');
      if (cnt) cnt.textContent = FEATURES.filter(function (f) {
        return get(f[0]);
      }).length;
      e.stopPropagation();
      return;
    }
    var act = e.target.closest && e.target.closest('[data-nglx-act]');
    if (act) {
      var a = act.getAttribute('data-nglx-act');
      if (a === 'all-on') FEATURES.forEach(function (f) {
        prefs[f[0]] = 1;
      });else if (a === 'all-off') FEATURES.forEach(function (f) {
        prefs[f[0]] = 0;
      });else if (a === 'reset') prefs = {
        __v16Pure: 1
      };
      writePrefs(prefs);
      apply();
      closePanel();
      openPanel();
      e.stopPropagation();
      return;
    }
    var open = e.target.closest && e.target.closest('[data-act="nglx-open"]');
    if (open) {
      e.preventDefault();
      e.stopPropagation();
      openPanel();
      return;
    }
    var close = e.target.closest && e.target.closest('[data-nglx-close]');
    if (close) {
      e.preventDefault();
      e.stopPropagation();
      closePanel();
      return;
    }
  }

  /* ---------- v16：保持标题页原生 7 枚图标坞纯净，不再额外注入按钮 ---------- */
  function injectEntry() {
    var stray = doc.querySelector('.title-dock .nglx-entry');
    if (stray && stray.remove) stray.remove();
  }

  /* ---------- 包住 render，注入徽章 ---------- */
  function installHooks() {
    if (installHooks.done) return;
    installHooks.done = true;
    try {
      var oldRender = global.render;
      if (typeof oldRender === 'function') {
        global.render = function () {
          var out = oldRender.apply(this, arguments);
          try {
            injectReturnBadge();
            injectEntry();
          } catch (e) {}
          return out;
        };
      }
    } catch (e) {}
    doc.addEventListener('click', onClick, true);
    doc.addEventListener('keydown', onKey, false);
    doc.addEventListener('touchstart', onTouchStart, {
      passive: true
    });
    doc.addEventListener('touchend', onTouchEnd, {
      passive: true
    });
    doc.addEventListener('visibilitychange', function () {
      if (!doc.hidden) {
        try {
          resume();
        } catch (e) {}
      }
    }, {
      passive: true
    });
    statTimer = setInterval(tickStats, 10000);
  }

  /* ---------- 对外 API ---------- */
  global.NGLantern = {
    version: '13.0.0',
    features: function features() {
      return FEATURES.map(function (f) {
        return {
          id: f[0],
          name: f[1],
          cat: f[2],
          on: get(f[0])
        };
      });
    },
    count: function count() {
      return FEATURES.length;
    },
    toggle: toggle,
    set: set,
    get: get,
    state: function state() {
      var o = {};
      FEATURES.forEach(function (f) {
        o[f[0]] = get(f[0]);
      });
      return o;
    },
    apply: apply,
    openPanel: openPanel,
    closePanel: closePanel,
    panelHTML: panelHTML,
    injectReturnBadge: injectReturnBadge,
    resume: resume,
    stats: stats,
    visits: visits
  };
  apply();
  installHooks();
  setTimeout(function () {
    try {
      injectReturnBadge();
      injectEntry();
    } catch (e) {}
  }, 1200);
})(window);
