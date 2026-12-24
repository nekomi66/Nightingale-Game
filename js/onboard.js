/* =========================================================
   夜莺 · 初次点亮  js/onboard.js  · v17.1
   ---------------------------------------------------------
   手机激活式全屏新手引导：
     · 标志性多语欢迎屏（你好 / Hello / 晚安 / Good Evening / こんにちは / Bonjour）
     · 即时生效语言选择（简体中文 / English，点完立刻丝滑切换全站文案）
     · 双页重叠交叉滑页动效（GSAP 合成层驱动，出屏与入屏同屏交错，零黑屏断档、零连点锁死）
     · 支持底部进度点直达跳步、触屏左右横滑翻页、键盘方向键与无障碍焦点操作
     · 超丰富精选配置：画面防闪流畅、48套夜色与皮肤、八套字体与字号行距、
       打字机与十套选项实时预览、钢琴音色试听/空间感/环境音、
       夜莺工坊功能性更新自选、实验性功能开关、以及激活完成总览
     · 存储键 ng.onboard.v3：老用户本次也会自动完整体验一次，完成后不再打扰
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  /* v17 · 保持 ng.onboard.v3，让所有 v2 老用户重新体验一次，已体验过 v3 的用户不重复打扰 */
  var KEY = 'ng.onboard.v3';
  var VERSION = '1';

  var root = null, stage = null, viewport = null, page = null, barFill = null;
  var brandEl = null, stepNo = null, dots = null, scrim = null;
  var btnBack = null, btnSkip = null, btnNext = null, footEl = null, topEl = null;
  var idx = 0, isOpen = false, closing = false, onDone = null;
  var sessionSeq = 0;
  var stageTl = null, pageTl = null;
  var greetTimer = 0, greetEls = null;

  var GREETINGS = [
    { text: '你 好',         sub: '欢迎来到夜莺 · Welcome to Nightingale' },
    { text: 'Hello',         sub: 'Welcome to Nightingale · 欢迎来到夜莺' },
    { text: '晚 安',         sub: '挑一盏趁手的灯 · Trim a lamp for tonight' },
    { text: 'Good Evening',  sub: 'A quiet interactive story awaits you' },
    { text: 'こんにちは',     sub: '静かな夜のはじまり · 夜色正温柔' },
    { text: 'Bonjour',       sub: 'Une histoire douce pour cette nuit' }
  ];

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function slice(o) { return o ? Array.prototype.slice.call(o) : []; }
  function en() {
    try { return !!(global.NGI18N && NGI18N.locale === 'en-US'); } catch (e) { return false; }
  }
  function T(zh, e) { return en() ? e : zh; }
  function liveCfg() {
    try { if (typeof CFG !== 'undefined' && CFG) return CFG; } catch (e) {}
    return global.NIGHTINGALE_CONFIG || null;
  }
  function settings() {
    try { if (typeof S !== 'undefined' && S && S.settings) return S.settings; } catch (e) {}
    return null;
  }
  function saveAll() { try { if (typeof save === 'function') save(); } catch (e) {} }
  function ping(name) {
    try { if (typeof sfx === 'function') sfx(name || 'click'); } catch (e) {}
  }
  function motionOK() {
    try { return !(global.NGMotion && (NGMotion.reduce || NGMotion.pref === 'off')); } catch (e) { return true; }
  }

  /* ---------------- GSAP（项目 vendor 已内置） ---------------- */
  var gs = null, gsTried = false;
  function G() {
    if (!gsTried) {
      gsTried = true;
      try { gs = (global.gsap && global.gsap.timeline) ? global.gsap : null; } catch (e) { gs = null; }
    }
    return gs;
  }
  function killTl(tl) {
    if (tl && typeof tl.kill === 'function') { try { tl.kill(); } catch (e) {} }
  }
  function pulse(el) {
    var g = G();
    if (!el || !g || !motionOK()) return;
    g.killTweensOf(el);
    el.style.transitionProperty = 'background, border-color, color, box-shadow, opacity';
    g.fromTo(el, { scale: 0.96 }, {
      scale: 1, duration: 0.26, ease: 'back.out(2.1)', clearProps: 'transform',
      onComplete: function () { el.style.transitionProperty = ''; }
    });
  }
  function sheetKids(pg) {
    if (!pg) return [];
    var sh = $('.ob-sheet', pg) || $('.ob-hello-stage', pg) || pg;
    return slice(sh.children);
  }
  function kidsInFallback(dir) {
    if (!motionOK() || !page || !page.animate) return;
    var dx = (dir || 1) * 18;
    sheetKids(page).forEach(function (k, i) {
      k.animate(
        [{ opacity: 0, transform: 'translate3d(' + dx + 'px,0,0)' }, { opacity: 1, transform: 'translate3d(0,0,0)' }],
        { duration: 360, delay: i * 32, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
      );
    });
  }

  function stopGreetingLoop() {
    if (greetTimer) { clearInterval(greetTimer); greetTimer = 0; }
    if (greetEls) {
      var g = G();
      if (g) { try { g.killTweensOf(greetEls); } catch (e) {} }
      greetEls = null;
    }
  }

  /* ---------------- 一次性触发判定 ---------------- */
  function qs(flag) {
    try { return new RegExp('[?&]onboard=' + flag + '\\b').test(location.search || ''); } catch (e) { return false; }
  }
  function seen() {
    try { return localStorage.getItem(KEY) === VERSION; } catch (e) { return false; }
  }
  function markSeen() {
    try { localStorage.setItem(KEY, VERSION); } catch (e) {}
  }
  function shouldShow() {
    if (qs('0')) return false;
    if (qs('reset')) { try { localStorage.removeItem(KEY); } catch (e) {} return true; }
    if (qs('1')) return true;
    return !seen();
  }

  /* ---------------- 通用控件生成器 ---------------- */
  function miniOpt(attr, id, name, preview, on) {
    return '<button type="button" class="ob-miniopt" ' + attr + '="' + id + '"'
      + (on ? ' data-on="1"' : '') + '>'
      + (preview ? '<i class="ob-miniopt-pv">' + preview + '</i>' : '')
      + '<span>' + name + '</span><em class="ob-miniopt-tick"></em></button>';
  }
  function groupHead(zh, enTxt) {
    return '<div class="ob-twgroup-h"><span>' + T(zh, enTxt) + '</span><i></i></div>';
  }
  function previewGlyph(id) {
    var m = { classic:'▏', marginalia:'—', lantern:'◍', seal:'◇', ink:'▤', card:'▢',
              neon:'✦', terminal:'>_', minimal:'·', pill:'⬭' };
    return m[id] || '◆';
  }
  function markGroup(box, sel, clicked, silent) {
    var g = G();
    box.querySelectorAll(sel).forEach(function (x) {
      if (x === clicked) return;
      if (g) { try { g.killTweensOf(x); } catch (e) {} }
      x.style.transform = '';
      x.style.transitionProperty = '';
      x.setAttribute('data-on', '0');
      x.removeAttribute('data-on');
    });
    clicked.setAttribute('data-on', '1');
    pulse(clicked);
    if (!silent) ping('click');
  }
  function switchRow(id, title, sub, on, badge) {
    return '<div class="ob-switch" data-sw-row="' + id + '" data-on="' + (on ? '1' : '0') + '">'
      + '<div class="ob-switch-txt"><b>' + title + (badge ? '<em class="ob-badge">' + badge + '</em>' : '') + '</b>'
      + '<small>' + sub + '</small></div>'
      + '<button type="button" class="ob-knob" id="' + id + '" data-on="' + (on ? '1' : '0')
      + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + title + '"></button>'
      + '</div>';
  }
  function setKnobState(knob, on) {
    if (!knob) return;
    knob.setAttribute('data-on', on ? '1' : '0');
    knob.setAttribute('aria-pressed', on ? 'true' : 'false');
    var row = knob.closest ? knob.closest('.ob-switch') : knob.parentElement;
    if (row && row.classList && row.classList.contains('ob-switch')) {
      row.setAttribute('data-on', on ? '1' : '0');
    }
  }
  function bindWholeSwitchRows(box) {
    box.querySelectorAll('.ob-switch').forEach(function (row) {
      var id = row.getAttribute('data-sw-row');
      var knob = id ? $('#' + id, row) : $('.ob-knob', row);
      if (!knob) return;
      row.addEventListener('click', function (e) {
        if (e.target === knob || (knob.contains && knob.contains(e.target))) return;
        knob.click();
      });
    });
  }

  /* 当前画面流畅预设判定（与设置面板同源） */
  function detectVisualPreset() {
    var st = (global.NGStable && NGStable.pref) ? NGStable.pref() : 'auto';
    var rn = (global.NGRender && NGRender.current) ? NGRender.current() : 'cinema';
    var gl = (global.NGGlass && NGGlass.pref) ? NGGlass.pref() : 'soft';
    if (st === 'on' && rn === 'mobile' && gl === 'off') return 'smooth';
    if (st === 'off' && rn === 'cinema' && gl === 'heavy') return 'cinema';
    return 'balanced';
  }
  function applyVisualPreset(preset) {
    try {
      if (preset === 'smooth') {
        if (global.NGStable) NGStable.set('on');
        if (global.NGRender) NGRender.set('mobile');
        if (global.NGGlass) NGGlass.set('off');
        if (global.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('off');
        if (global.NGMotion && NGMotion.setPref) NGMotion.setPref('soft');
        var s = settings(); if (s) s.shatterEffect = false;
      } else if (preset === 'cinema') {
        if (global.NGStable) NGStable.set('off');
        if (global.NGRender) NGRender.set('cinema');
        if (global.NGGlass) NGGlass.set('heavy');
        if (global.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('full');
        if (global.NGMotion && NGMotion.setPref) NGMotion.setPref('full');
      } else {
        if (global.NGStable) NGStable.set('auto');
        if (global.NGRender) NGRender.set('auto');
        if (global.NGGlass) NGGlass.set('soft');
        if (global.NGAtmos && NGAtmos.setFlow) NGAtmos.setFlow('soft');
        if (global.NGMotion && NGMotion.setPref) NGMotion.setPref('auto');
      }
      saveAll();
    } catch (e) {}
  }

  /* 夜莺工坊引导精选项目（每项可绑定 1~2 个关联 NGAtelier key） */
  var ATELIER_PICKS = [
    {
      id: 'chime', keys: ['pageTurnChime', 'endingChord'],
      ico: '♪', zh: '翻页轻铃与结局和弦', en: 'Page Chime & Ending Chord',
      subZh: '切换剧情奏一声极轻五声泛音，抵达结局轻响暖和弦',
      subEn: 'Delicate pentatonic chime on turns & warm resolving chord at endings',
      tagZh: '推荐', tagEn: 'Pick'
    },
    {
      id: 'hlquote', keys: ['quoteAutoCollectHl'],
      ico: '✦', zh: '点高亮句快捷摘句', en: 'Tap Highlight to Quote',
      subZh: '轻点正文里的金色高亮句，自动收进摘句手账并轻闪微光',
      subEn: 'Tap any highlighted story line to capture it into your quote journal',
      tagZh: '推荐', tagEn: 'Pick'
    },
    {
      id: 'bilingual', keys: ['bilingualShortcut', 'bilingualPeek'],
      ico: '文', zh: 'B 键双语对照轻览', en: 'B-Key Bilingual Peek',
      subZh: '阅读时按 B 键即可展开当前段落的中英双语对照译文',
      subEn: 'Press B while reading to toggle side-by-side CN/EN translation',
      tagZh: '双语', tagEn: 'EN/CN'
    },
    {
      id: 'breath', keys: ['endingCountdown', 'readingPaceHint'],
      ico: '☾', zh: '节奏留白与结局余味锁', en: 'Cadence Pause & Ending Breath',
      subZh: '低语回响段落更舒缓，抵达结局按钮缓呼吸浮现留足余韵',
      subEn: 'Gentle breathing room on whisper beats and unhurried ending reveals',
      tagZh: '意境', tagEn: 'Mood'
    },
    {
      id: 'branch', keys: ['choiceNumbers', 'choiceUnseenGlow'],
      ico: '◈', zh: '数字键 1–9 与新路微光', en: '1–9 Choice Keys & Unseen Glint',
      subZh: '按键盘 1–9 快速选路，并为尚未踏足的分支点亮微弱星芒',
      subEn: 'Pick choices with keys 1–9 and gently highlight unexplored paths',
      tagZh: '探索', tagEn: 'Explore'
    },
    {
      id: 'rainbed', keys: ['ambientRainBed'],
      ico: '☂', zh: '工坊离线合成微雨声景', en: 'Offline Procedural Rain Bed',
      subZh: '纯本地 WebAudio 合成细雨白噪铺底，零外链随时可叠加',
      subEn: 'Offline procedural gentle rain soundscape via WebAudio',
      tagZh: '声景', tagEn: 'Audio'
    },
    {
      id: 'booktrim', keys: ['dropCap', 'bookmarkRibbon'],
      ico: '❖', zh: '章首沉降大字与丝带书签', en: 'Drop-Cap & Silk Bookmark',
      subZh: '纸书风章首大字与右上角可点击别住进度的红金丝带书签',
      subEn: 'Literary drop-cap initial & clickable crimson-gold ribbon bookmark',
      tagZh: '装饰', tagEn: 'Book'
    },
    {
      id: 'candle', keys: ['candleGlow', 'inkVignetteSoft'],
      ico: '✺', zh: '烛火暖晕与书页柔暗角', en: 'Candlelight Halo & Vignette',
      subZh: '桌面端一圈淡琥珀烛晕柔和跟随阅读视线，四周沉静收光',
      subEn: 'Soft amber candlelight halo following pointer with editorial vignette',
      tagZh: '氛围', tagEn: 'Glow'
    }
  ];

  function atelierPickOn(pick) {
    if (!global.NGAtelier) return false;
    return !!NGAtelier.get(pick.keys[0]);
  }
  function setAtelierPick(pick, on) {
    if (!global.NGAtelier) return;
    pick.keys.forEach(function (k) { NGAtelier.set(k, on ? 1 : 0); });
  }
  function countAtelierPicks() {
    var n = 0;
    ATELIER_PICKS.forEach(function (p) { if (atelierPickOn(p)) n++; });
    return n;
  }

  /* ---------------- 11 步手机激活式引导定义 ---------------- */
  var STEPS = [
    /* 01 · 手机激活式多语欢迎屏 */
    {
      welcome: true,
      kicker: { zh: 'NIGHTINGALE · 激活', en: 'NIGHTINGALE · WELCOME' },
      title:  { zh: '你 好', en: 'Hello' },
      desc:   { zh: '', en: '' },
      body: function () {
        var first = en() ? GREETINGS[1] : GREETINGS[0];
        return '<div class="ob-hello-stage">'
          + '<div class="ob-seal ob-seal--hero" aria-hidden="true">'
          +   '<i class="ob-seal-halo"></i>'
          +   '<i class="ob-seal-ring"></i>'
          +   '<i class="ob-seal-ring ob-seal-ring2"></i>'
          +   '<b>夜</b><em>N I G H T I N G A L E</em>'
          + '</div>'
          + '<div class="ob-hello-word-wrap">'
          +   '<h1 class="ob-hello-word" id="obHelloWord">' + first.text + '</h1>'
          +   '<p class="ob-hello-sub" id="obHelloSub">' + first.sub + '</p>'
          + '</div>'
          + '<div class="ob-hello-pills">'
          +   '<span>✦ ' + T('21 篇双语夜读', '21 Bilingual Stories') + '</span>'
          +   '<span>❖ ' + T('夜莺工坊 100+ 增强', '100+ Atelier Features') + '</span>'
          +   '<span>☾ ' + T('防闪稳帧调校', 'Anti-Flicker Engine') + '</span>'
          + '</div>'
          + '<button type="button" class="ob-hello-cta" id="obHelloStart">'
          +   '<span>' + T('开 始 激 活', 'Get Started') + '</span>'
          +   '<i aria-hidden="true">→</i>'
          + '</button>'
          + '<button type="button" class="ob-hello-skip" id="obHelloSkip">'
          +   T('直接进入 · 使用默认配置', 'Skip · Use Default Setup')
          + '</button>'
          + '</div>';
      },
      mount: function (box) {
        var wordEl = $('#obHelloWord', box);
        var subEl = $('#obHelloSub', box);
        var startBtn = $('#obHelloStart', box);
        var skipBtn = $('#obHelloSkip', box);
        if (startBtn) startBtn.addEventListener('click', function () { goTo(1, 1); });
        if (skipBtn) skipBtn.addEventListener('click', function () { finish(true); });

        var gi = en() ? 1 : 0;
        stopGreetingLoop();
        greetEls = [wordEl, subEl];
        greetTimer = setInterval(function () {
          if (!isOpen || idx !== 0 || doc.hidden || !wordEl || !wordEl.isConnected) {
            stopGreetingLoop();
            return;
          }
          gi = (gi + 1) % GREETINGS.length;
          var item = GREETINGS[gi];
          var g = G();
          if (g && motionOK()) {
            g.killTweensOf([wordEl, subEl]);
            g.to([wordEl, subEl], {
              opacity: 0, y: -8, duration: 0.32, ease: 'sine.inOut',
              onComplete: function () {
                if (!wordEl.isConnected || !isOpen || idx !== 0) return;
                wordEl.textContent = item.text;
                if (subEl) subEl.textContent = item.sub;
                g.fromTo([wordEl, subEl],
                  { opacity: 0, y: 10 },
                  { opacity: 1, y: 0, duration: 0.50, stagger: 0.045, ease: 'power3.out', clearProps: 'transform' }
                );
              }
            });
          } else {
            wordEl.textContent = item.text;
            if (subEl) subEl.textContent = item.sub;
          }
        }, 2800);
      }
    },

    /* 02 · 语言选择（紧随欢迎屏，像手机激活第一步） */
    {
      kicker: { zh: 'Ⅰ · 语 言 / LANGUAGE', en: 'I · LANGUAGE / 语 言' },
      title:  { zh: '选择你的语言', en: 'Choose your language' },
      desc:   {
        zh: '界面与全部 21 篇故事均已支持中英双语。点选后会立即实时切换，阅读途中也能随时按 <kbd>B</kbd> 对照或一键互切。',
        en: 'Both the interface and all 21 stories are fully bilingual. Tap a language to switch immediately — you can also toggle or peek anytime while reading.'
      },
      body: function () {
        var isEn = en();
        return '<div class="ob-lang-grid">'
          + '<button type="button" class="ob-lang-card" data-lang="zh-CN"' + (!isEn ? ' data-on="1"' : '') + '>'
          +   '<span class="ob-lang-glyph" aria-hidden="true">中</span>'
          +   '<span class="ob-lang-meta"><strong>简体中文</strong><em>Chinese (Simplified) · 原味文学叙事</em></span>'
          +   '<span class="ob-tick"></span>'
          + '</button>'
          + '<button type="button" class="ob-lang-card" data-lang="en-US"' + (isEn ? ' data-on="1"' : '') + '>'
          +   '<span class="ob-lang-glyph" aria-hidden="true">En</span>'
          +   '<span class="ob-lang-meta"><strong>English</strong><em>English (US) · Full bilingual edition</em></span>'
          +   '<span class="ob-tick"></span>'
          + '</button>'
          + '</div>'
          + '<p class="ob-hint">' + T('提示：选择后整个激活向导会立即以所选语言呈现。', 'Tip: The entire setup assistant switches language immediately.') + '</p>';
      },
      mount: function (box) {
        box.querySelectorAll('.ob-lang-card').forEach(function (b) {
          b.addEventListener('click', function () {
            var loc = b.getAttribute('data-lang');
            var changed = false;
            try {
              if (global.NGI18N && typeof NGI18N.setLocale === 'function' && NGI18N.locale !== loc) {
                changed = !!NGI18N.setLocale(loc);
              }
            } catch (e) {}
            ping('click');
            if (!changed) {
              pulse(b);
              return;
            }
            render({ skipBar: true });
            var activeCard = $('.ob-lang-card[data-lang="' + loc + '"]', page);
            var g = G();
            if (g && motionOK()) {
              var fadeTargets = [$('.ob-kicker', page), $('#obTitle', page), $('.ob-desc', page), $('.ob-hint', page), topEl, footEl].filter(Boolean);
              g.fromTo(fadeTargets,
                { opacity: 0.35, y: 4 },
                { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity' }
              );
            }
            if (activeCard) pulse(activeCard);
          });
        });
      }
    },

    /* 03 · 画面流畅与护眼预设（防闪护航 + 动效 + 暖光） */
    {
      kicker: { zh: 'Ⅱ · 画 面 与 流 畅', en: 'II · DISPLAY & STABILITY' },
      title:  { zh: '挑一套趁手的画质方案', en: 'Pick a visual & stability profile' },
      desc:   {
        zh: '老旧手机或核显推荐「极致流畅 · 防闪」；日常阅读选「夜读均衡」；高配电脑可开「电影全效」。',
        en: 'Older phones or integrated GPUs love Anti-Flicker; Balanced Night suits daily reading; high-end desktops can unlock Cinema Rich.'
      },
      body: function () {
        var cur = detectVisualPreset();
        var mPref = (global.NGMotion && NGMotion.pref) || 'auto';
        if (mPref === 'auto') mPref = 'full';
        var wId = 'off';
        try { if (typeof warmFilterId === 'function') wId = warmFilterId(); } catch (e) {}

        var presets = [
          ['smooth',   '◈', T('极致流畅 · 防闪', 'Anti-Flicker'), T('零模糊 · 低负载稳帧', 'Zero blur · ultra smooth')],
          ['balanced', '☾', T('夜读均衡', 'Balanced Night'),      T('自动护航 · 兼顾氛围', 'Auto guard · balanced')],
          ['cinema',   '✦', T('电影全效', 'Cinema Rich'),         T('完整桌面光影分层', 'Full layered visuals')]
        ];
        var pHtml = '<div class="ob-opts cols-3">' + presets.map(function (p) {
          return '<button type="button" class="ob-opt ob-preset-opt" data-vpreset="' + p[0] + '"' + (p[0] === cur ? ' data-on="1"' : '') + '>'
            + '<span class="ob-preset-gly" aria-hidden="true">' + p[1] + '</span>'
            + '<b>' + p[2] + '</b><small>' + p[3] + '</small><span class="ob-tick"></span></button>';
        }).join('') + '</div>';

        var moDefs = [
          ['full', T('完整动效', 'Full'), '✦'],
          ['soft', T('柔和减动', 'Soft'), '☾'],
          ['off',  T('静止直落', 'Off'),  '—']
        ];
        var warmDefs = [
          ['off',  T('原色', 'None'), '#e9e2d3'],
          ['warm', T('暖光', 'Warm'), '#e8cba0'],
          ['deep', T('深暖', 'Deep'), '#d8a878']
        ];

        return '<div class="ob-twlab">'
          + pHtml
          + groupHead('动 效 强 度', 'MOTION INTENSITY')
          + '<div class="ob-miniopts cols-3">' + moDefs.map(function (d) {
              return miniOpt('data-motion', d[0], d[1], d[2], d[0] === mPref);
            }).join('') + '</div>'
          + groupHead('护 眼 暖 光', 'WARM EYE SHIELD')
          + '<div class="ob-miniopts cols-3">' + warmDefs.map(function (d) {
              return '<button type="button" class="ob-miniopt" data-warm="' + d[0] + '"' + (d[0] === wId ? ' data-on="1"' : '') + '>'
                + '<span class="ob-warm-dot" style="--chip:' + d[2] + '"></span>'
                + '<span>' + d[1] + '</span><em class="ob-miniopt-tick"></em></button>';
            }).join('') + '</div>'
          + '</div>';
      },
      mount: function (box) {
        box.querySelectorAll('[data-vpreset]').forEach(function (b) {
          b.addEventListener('click', function () {
            var p = b.getAttribute('data-vpreset');
            applyVisualPreset(p);
            markGroup(box, '[data-vpreset]', b);
            var mNow = (global.NGMotion && NGMotion.pref) || 'full';
            if (mNow === 'auto') mNow = 'full';
            box.querySelectorAll('[data-motion]').forEach(function (m) {
              if (m.getAttribute('data-motion') === mNow) m.setAttribute('data-on', '1');
              else m.removeAttribute('data-on');
            });
          });
        });
        box.querySelectorAll('[data-motion]').forEach(function (b) {
          b.addEventListener('click', function () {
            try { if (global.NGMotion && NGMotion.setPref) NGMotion.setPref(b.getAttribute('data-motion')); } catch (e) {}
            markGroup(box, '[data-motion]', b);
          });
        });
        box.querySelectorAll('[data-warm]').forEach(function (b) {
          b.addEventListener('click', function () {
            try { if (typeof setWarmFilter === 'function') setWarmFilter(b.getAttribute('data-warm')); } catch (e) {}
            markGroup(box, '[data-warm]', b);
          });
        });
      }
    },

    /* 04 · 夜色背景与主题皮肤 */
    {
      kicker: { zh: 'Ⅲ · 夜 色 与 皮 肤', en: 'III · NIGHT & PALETTE' },
      title:  { zh: '今夜是什么样的天色', en: 'Set the night & palette' },
      desc:   {
        zh: '上排选四十八套夜色天气族，下排选整页主题色板。点选即刻在背后缓缓化开。',
        en: 'Pick a backdrop weather family above and a page palette below — both melt in live behind you.'
      },
      body: function () {
        var fams = [{ id: 'auto', name: T('随 机', 'Random') }].concat(
          (global.NGScene ? NGScene.FAMILIES : []).map(function (f) {
            return { id: 'fam:' + f.id, name: en() ? f.en : f.name, fam: f.id };
          })
        );
        var pref = global.NGScene ? NGScene.pref() : 'auto';
        var nightsHtml = fams.map(function (f) {
          var on = f.id === pref;
          var thumb;
          if (f.id === 'auto') {
            thumb = 'radial-gradient(circle at 28% 30%, rgba(232,220,196,.65) 0 1px, transparent 2px),'
              + 'radial-gradient(circle at 72% 24%, rgba(196,220,214,.55) 0 1px, transparent 2px),'
              + 'linear-gradient(160deg,#1b2a30,#11171b 60%,#080b0e)';
          } else {
            var sc = (NGScene.LIST || []).filter(function (s) { return s.fam === f.fam; })[0];
            thumb = sc ? NGScene.thumb(sc) : '#12171a';
          }
          return '<button type="button" class="ob-night ob-night--sm" data-night="' + f.id + '"' + (on ? ' data-on="1"' : '') + '>'
            + '<i style="--thumb:' + thumb + '"></i><span>' + f.name + '</span><em class="ob-night-dot"></em></button>';
        }).join('');

        var cfg = liveCfg();
        var themes = (cfg && cfg.themes) ? cfg.themes : {};
        var ids = (typeof visibleThemeIds === 'function') ? visibleThemeIds() : Object.keys(themes);
        var curT = 'night';
        try { curT = (typeof currentThemeId !== 'undefined' && currentThemeId) || (settings() && settings().themeId) || ids[0] || 'night'; } catch (e) {}
        var skinsHtml = ids.map(function (id) {
          var t = themes[id] || {}, c = t.colors || {};
          var bg = c.bg || '#101820', ac = c.accent || '#e8c99a';
          var nm = t.name || id;
          return '<button type="button" class="ob-skin-pill" data-skin="' + id + '"' + (id === curT ? ' data-on="1"' : '') + '>'
            + '<i class="ob-skin-orb" style="background:linear-gradient(135deg,' + bg + ' 0%,' + bg + ' 52%,' + ac + ' 52%,' + ac + ' 100%)"></i>'
            + '<span>' + nm + '</span></button>';
        }).join('');

        return '<div class="ob-twlab">'
          + groupHead('背 景 天 气（48 套）', '48 BACKDROP SCENES')
          + '<div class="ob-nights" data-no-swipe="1">' + nightsHtml + '</div>'
          + groupHead('主 题 色 板', 'STORY PALETTES')
          + '<div class="ob-skin-grid">' + skinsHtml + '</div>'
          + '</div>';
      },
      mount: function (box) {
        box.querySelectorAll('.ob-night').forEach(function (b) {
          b.addEventListener('click', function () {
            if (global.NGScene) NGScene.setPref(b.getAttribute('data-night'));
            markGroup(box, '.ob-night', b);
          });
        });
        box.querySelectorAll('.ob-skin-pill').forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-skin');
            try {
              if (typeof currentThemeId !== 'undefined') currentThemeId = id;
              var cfg = liveCfg();
              if (typeof applyTheme === 'function' && cfg && cfg.themes && cfg.themes[id]) {
                applyTheme(cfg.themes[id], { persist: true, animate: true });
              }
              ping('theme');
            } catch (e) {}
            markGroup(box, '.ob-skin-pill', b, true);
          });
        });
      }
    },

    /* 05 · 字迹、字号与行距 */
    {
      kicker: { zh: 'Ⅳ · 字 迹 与 排 版', en: 'IV · TYPOGRAPHY' },
      title:  { zh: '调出最舒服的书页字迹', en: 'Shape your reading typography' },
      desc:   {
        zh: '八套内置中西文字体配对，搭配字号与行距滑调。下方样张实时呈现真实正文观感。',
        en: 'Eight curated Chinese-Latin typeface pairings, plus live text scale and line spacing previewed below.'
      },
      body: function () {
        var packs = (global.NGFonts && NGFonts.PACKS) ? NGFonts.PACKS : [];
        var curF = 'kai';
        try { curF = NGFonts.current(); } catch (e) {}
        var s = settings() || {};
        var sc = s.readScale ? Math.round(s.readScale * 100) : 100;
        sc = Math.max(85, Math.min(135, sc));
        var rl = s.readLine ? Number(s.readLine) : 2.0;
        var fill = ((sc - 85) / 50) * 100;
        var lines = [
          [1.75, T('紧凑', 'Tight')],
          [2.00, T('舒朗', 'Balanced')],
          [2.30, T('宽松', 'Airy')]
        ];

        return '<div class="ob-fonts">' + packs.map(function (p) {
            return '<button type="button" class="ob-font" data-font="' + p.id + '"' + (p.id === curF ? ' data-on="1"' : '') + '>'
              + '<b>' + (en() ? p.toneEn : p.tone) + '</b><span>' + (en() ? p.en : p.name) + '</span><i class="ob-tick"></i></button>';
          }).join('') + '</div>'
          + '<div class="ob-typo-controls" data-no-swipe="1">'
          +   '<div class="ob-slider-head"><span>' + T('正 文 字 号', 'FONT SIZE') + '</span><b id="obScaleVal">' + sc + '%</b></div>'
          +   '<input type="range" class="ob-slider" id="obScale" min="85" max="135" step="1" value="' + sc + '" style="--fill:' + fill.toFixed(1) + '%">'
          +   '<div class="ob-line-pills"><span>' + T('行 距', 'LINE') + '</span>'
          +     lines.map(function (l) {
                  var on = Math.abs(rl - l[0]) < 0.14;
                  return '<button type="button" class="ob-pill-chip" data-rline="' + l[0] + '"' + (on ? ' data-on="1"' : '') + '>' + l[1] + '</button>';
                }).join('')
          +   '</div>'
          + '</div>'
          + '<div class="ob-sample" id="obSample" style="--ob-scale:' + (sc / 100).toFixed(2) + ';--ob-lh:' + rl.toFixed(2) + '">'
          +   '<div class="ob-sample-label">' + T('实 时 样 张', 'LIVE PREVIEW') + '</div>'
          +   '<p>' + T('灯还没点亮，故事先在这里等了一会儿。<em>雨落在窗上，像有人在很轻地敲门。</em>',
                'The lamp is not lit yet; the story waits here a while. <em>Rain touches the window like someone knocking, very gently.</em>') + '</p>'
          + '</div>';
      },
      mount: function (box) {
        var range = $('#obScale', box), val = $('#obScaleVal', box), sample = $('#obSample', box);
        box.querySelectorAll('.ob-font').forEach(function (b) {
          b.addEventListener('click', function () {
            try { if (global.NGFonts) NGFonts.set(b.getAttribute('data-font')); } catch (e) {}
            markGroup(box, '.ob-font', b);
          });
        });
        if (range) {
          var applyScale = function () {
            var v = Math.max(85, Math.min(135, parseInt(range.value, 10) || 100));
            var s = settings();
            if (s) s.readScale = v / 100;
            if (val) val.textContent = v + '%';
            if (sample) sample.style.setProperty('--ob-scale', (v / 100).toFixed(2));
            range.style.setProperty('--fill', (((v - 85) / 50) * 100).toFixed(1) + '%');
            saveAll();
            try { if (typeof previewReading === 'function') previewReading(); } catch (e) {}
          };
          range.addEventListener('input', applyScale);
          range.addEventListener('change', function () { applyScale(); ping('slider'); });
        }
        box.querySelectorAll('[data-rline]').forEach(function (b) {
          b.addEventListener('click', function () {
            var v = parseFloat(b.getAttribute('data-rline')) || 2.0;
            var s = settings();
            if (s) s.readLine = v;
            if (sample) sample.style.setProperty('--ob-lh', v.toFixed(2));
            saveAll();
            try { if (typeof previewReading === 'function') previewReading(); } catch (e) {}
            markGroup(box, '[data-rline]', b);
          });
        });
      }
    },

    /* 06 · 打字机节奏、字效与光标 */
    {
      kicker: { zh: 'Ⅴ · 节 奏 与 打 字 机', en: 'V · TYPEWRITER & PACE' },
      title:  { zh: '文字该如何落在你眼前', en: 'Tune the typewriter cadence' },
      desc:   {
        zh: '从逐字浮现的速度、入场动画，到光标与翻页方式，一次调到顺手。',
        en: 'Configure typing speed, per-character arrival effect, cursor style, and pagination in one glance.'
      },
      body: function () {
        var s = settings() || {};
        var pace = 'standard';
        try { if (typeof typingPreset === 'function') pace = typingPreset(); } catch (e) {}
        var tw   = s.twEffect    || 'fade';
        var cur  = s.cursorStyle || 'block';
        var pg   = s.pageMode    || 'scroll';

        var paceDefs = [
          ['instant',  T('即 显', 'Instant'),  '≡'],
          ['brisk',    T('轻 快', 'Brisk'),    '»'],
          ['standard', T('标 准', 'Standard'), '·'],
          ['immersive',T('沉 浸', 'Slow'),     '☾']
        ];
        var twDefs = [
          ['fade', T('淡 入','Fade'),  '淡'],
          ['rise', T('上 浮','Rise'),  '升'],
          ['blur', T('聚 焦','Focus'), '焦'],
          ['pop',  T('落 点','Pop'),   '点'],
          ['none', T('即 现','None'),  '现']
        ];
        var curDefs = [
          ['block', T('方 块','Block'), '▮'],
          ['bar',   T('竖 线','Bar'),   '|'],
          ['dot',   T('圆 点','Dot'),   '•'],
          ['none',  T('无','None'),     '—']
        ];
        var pgDefs = [
          ['scroll', T('跟 随','Follow'), '≋'],
          ['roll',   T('上 卷','Roll'),   '⇡'],
          ['page',   T('翻 页','Page'),   '▤']
        ];

        return '<div class="ob-twlab">'
          + groupHead('阅 读 节 奏', 'READING PACE')
          + '<div class="ob-miniopts cols-4">' + paceDefs.map(function (d) { return miniOpt('data-pace', d[0], d[1], d[2], d[0] === pace); }).join('') + '</div>'
          + groupHead('逐 字 动 效', 'CHARACTER ARRIVAL')
          + '<div class="ob-miniopts cols-5">' + twDefs.map(function (d) { return miniOpt('data-tw', d[0], d[1], d[2], d[0] === tw); }).join('') + '</div>'
          + groupHead('光 标 与 翻 页', 'CURSOR & PAGINATION')
          + '<div class="ob-split-2">'
          +   '<div class="ob-miniopts cols-4">' + curDefs.map(function (d) { return miniOpt('data-cursor', d[0], d[1], d[2], d[0] === cur); }).join('') + '</div>'
          +   '<div class="ob-miniopts cols-3">' + pgDefs.map(function (d) { return miniOpt('data-mode', d[0], d[1], d[2], d[0] === pg); }).join('') + '</div>'
          + '</div>'
          + '</div>';
      },
      mount: function (box) {
        box.querySelectorAll('[data-pace]').forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-pace');
            var s = settings();
            if (s && typeof TYPING_PRESETS !== 'undefined' && TYPING_PRESETS[id]) {
              s.typingPreset = id;
              s.baseDelay = TYPING_PRESETS[id].baseDelay;
              saveAll();
            }
            markGroup(box, '[data-pace]', b);
          });
        });
        function bind(sel, attr, key) {
          box.querySelectorAll(sel).forEach(function (b) {
            b.addEventListener('click', function () {
              var st = settings();
              if (st) st[key] = b.getAttribute(attr);
              saveAll();
              try { if (typeof applyReadingPrefs === 'function') applyReadingPrefs(); } catch (e) {}
              markGroup(box, sel, b);
            });
          });
        }
        bind('[data-tw]', 'data-tw', 'twEffect');
        bind('[data-cursor]', 'data-cursor', 'cursorStyle');
        bind('[data-mode]', 'data-mode', 'pageMode');
      }
    },

    /* 07 · 故事选项样式（真实按钮实时预览 + 试按反馈） */
    {
      kicker: { zh: 'Ⅵ · 抉 择 样 式', en: 'VI · CHOICE AESTHETICS' },
      title:  { zh: '故事里的选项，长什么样', en: 'Style the story choices' },
      desc:   {
        zh: '十套手工设计的选项外观——点下方样式，上面的真实按钮即刻切换，也可直接试按体验手感。',
        en: 'Ten handcrafted choice styles — tap any style below or test-press the live buttons above.'
      },
      body: function () {
        var s = settings() || {};
        var choice = s.choiceStyle || 'classic';
        var defs = [
          ['classic',    T('竖 线','Rule')],
          ['marginalia', T('页 边','Margin')],
          ['lantern',    T('灯 笼','Lantern')],
          ['seal',       T('刻 印','Seal')],
          ['ink',        T('宣 纸','Paper')],
          ['card',       T('卡 片','Card')],
          ['neon',       T('霓 虹','Neon')],
          ['terminal',   T('终 端','Terminal')],
          ['minimal',    T('极 简','Minimal')],
          ['pill',       T('胶 囊','Pill')]
        ];
        return '<div class="ob-choice-lab">'
          + '<div class="ob-choice-demo choice-demo">'
          +   '<span class="choice-demo-label">' + T('实 时 预 览 · 故 事 中 的 选 项', 'LIVE PREVIEW · IN-STORY CHOICES') + '</span>'
          +   '<button type="button" class="choice" data-cn="一" data-n="1">' + T('在 窗 边 再 站 一 会 儿', 'Stay by the window a little longer') + '</button>'
          +   '<button type="button" class="choice" data-cn="二" data-n="2">' + T('把 灯 关 掉', 'Turn off the lamp') + '</button>'
          + '</div>'
          + '<div class="ob-choice-chips">' + defs.map(function (d) {
              return '<button type="button" class="ob-choice-chip" data-choice="' + d[0] + '"' + (d[0] === choice ? ' data-on="1"' : '') + '>'
                + '<i>' + previewGlyph(d[0]) + '</i><span>' + d[1] + '</span></button>';
            }).join('') + '</div>'
          + '</div>';
      },
      mount: function (box) {
        var demos = slice(box.querySelectorAll('.ob-choice-demo .choice'));
        demos.forEach(function (btn) {
          btn.addEventListener('click', function () {
            pulse(btn);
            ping('choice');
          });
        });
        box.querySelectorAll('.ob-choice-chip').forEach(function (b) {
          b.addEventListener('click', function () {
            var st = settings();
            if (st) st.choiceStyle = b.getAttribute('data-choice');
            saveAll();
            try { if (typeof applyChoiceStyle === 'function') applyChoiceStyle(); } catch (e) {}
            markGroup(box, '.ob-choice-chip', b);
            var g = G();
            if (g && motionOK() && demos.length) {
              g.fromTo(demos,
                { opacity: 0.55, y: 3 },
                { opacity: 1, y: 0, duration: 0.26, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' }
              );
            }
          });
        });
      }
    },

    /* 08 · 钢琴音效、空间声场与环境音 */
    {
      kicker: { zh: 'Ⅶ · 声 音 与 声 景', en: 'VII · AUDIO & AMBIENCE' },
      title:  { zh: '为今夜调配声音氛围', en: 'Tune the night soundscape' },
      desc:   {
        zh: '真实 Salamander 钢琴采样、复古合成音色、空间声场与房间环境底噪，可自由组合或完全静音。',
        en: 'Real Salamander grand piano samples, vintage synth packs, spatial audio, and subtle room tones.'
      },
      body: function () {
        var s = settings() || {};
        var on = !(s.sfx === false);
        var bgm = !(s.bgmOn === false);
        var vol = (typeof s.sfxVolume === 'number') ? Math.round(s.sfxVolume * 100) : 80;
        var curPack = (global.NGSfx && NGSfx.currentPack) ? NGSfx.currentPack() : 'piano';
        var curSpace = (s.space === 'off' || s.space === 'wide') ? s.space : 'stereo';
        var curAmb = 'off';
        try { if (global.NGSfxAmbient) curAmb = NGSfxAmbient.pref(); } catch (e) {}

        var packDefs = [
          ['piano',  T('钢琴·近距', 'Piano Close'), '♪'],
          ['piano2', T('钢琴·厅堂', 'Piano Hall'),  '♫'],
          ['4',      T('雨夜电台',  'Rain Radio'),  '✦']
        ];
        var spaceDefs = [
          ['off',    T('居中省电', 'Mono'),   '·'],
          ['stereo', T('立体声',   'Stereo'), '◈'],
          ['wide',   T('音乐厅',   'Wide'),   '◎']
        ];
        var ambDefs = [
          ['off',   T('安静', 'Quiet'), '◇'],
          ['rain',  T('细雨', 'Rain'),  '☂'],
          ['wind',  T('夜风', 'Wind'),  '⌁'],
          ['night', T('虫鸣', 'Night'), '☾']
        ];

        return '<div class="ob-twlab">'
          + '<div class="ob-audio-top">'
          +   switchRow('obSfxKnob', T('音 效 总 开 关', 'Sound Effects'), T('按键、翻页与线索轻响', 'Keys, turns & clues'), on)
          +   switchRow('obBgmKnob', T('背 景 音 乐', 'Story Music'), T('随篇章流淌的配乐', 'Score under each night'), bgm)
          + '</div>'
          + '<div class="ob-vol" id="obVolWrap" data-no-swipe="1" data-on="' + (on ? '1' : '0') + '">'
          +   '<div class="ob-slider-head"><span>' + T('总 音 量', 'MASTER VOLUME') + '</span><b id="obVolVal">' + vol + '%</b></div>'
          +   '<input type="range" class="ob-slider" id="obVol" min="0" max="100" step="1" value="' + vol + '" style="--fill:' + vol + '%">'
          + '</div>'
          + groupHead('音 色 方 案 与 空 间 感', 'SOUND PACK & SPACE')
          + '<div class="ob-split-2">'
          +   '<div class="ob-miniopts cols-3">' + packDefs.map(function (d) { return miniOpt('data-pack', d[0], d[1], d[2], curPack === d[0]); }).join('') + '</div>'
          +   '<div class="ob-miniopts cols-3">' + spaceDefs.map(function (d) { return miniOpt('data-space', d[0], d[1], d[2], curSpace === d[0]); }).join('') + '</div>'
          + '</div>'
          + groupHead('房 间 环 境 音', 'ROOM TONE')
          + '<div class="ob-miniopts cols-4">' + ambDefs.map(function (d) { return miniOpt('data-amb', d[0], d[1], d[2], curAmb === d[0]); }).join('') + '</div>'
          + '</div>';
      },
      mount: function (box) {
        var knob = $('#obSfxKnob', box), bgmKnob = $('#obBgmKnob', box);
        var wrap = $('#obVolWrap', box), vol = $('#obVol', box), val = $('#obVolVal', box);
        var lastPing = 0;
        bindWholeSwitchRows(box);
        if (knob) knob.addEventListener('click', function () {
          var s = settings(), next = (s && s.sfx === false);
          if (s) s.sfx = next;
          saveAll();
          try { if (typeof syncSfx === 'function') syncSfx(); } catch (e) {}
          setKnobState(knob, next);
          if (wrap) wrap.setAttribute('data-on', next ? '1' : '0');
          if (next) ping('memory');
        });
        if (bgmKnob) bgmKnob.addEventListener('click', function () {
          var s = settings(), next = (s && s.bgmOn === false);
          if (s) s.bgmOn = next;
          saveAll();
          try { if (typeof syncSfx === 'function') syncSfx(); } catch (e) {}
          if (next) {
            try {
              var vw = (typeof view === 'string') ? view : 'title';
              if (global.NGSfx && NGSfx.bgm) NGSfx.bgm(vw === 'ending' ? 'ending' : (vw === 'game' ? 'game' : 'title'));
            } catch (e) {}
          }
          setKnobState(bgmKnob, next);
          ping('click');
        });
        if (vol) vol.addEventListener('input', function () {
          var v = Math.max(0, Math.min(100, parseInt(vol.value, 10) || 0));
          var s = settings();
          if (s) { s.sfxVolume = v / 100; if (s.bgmVolume !== undefined) s.bgmVolume = v / 100; }
          if (val) val.textContent = v + '%';
          vol.style.setProperty('--fill', v + '%');
          saveAll();
          try { if (typeof syncSfx === 'function') syncSfx(); } catch (e) {}
          var now = Date.now();
          if (now - lastPing > 300) { lastPing = now; ping('click'); }
        });
        box.querySelectorAll('[data-pack]').forEach(function (b) {
          b.addEventListener('click', function () {
            var id = b.getAttribute('data-pack');
            var s = settings();
            if (s) s.sfxPack = id;
            saveAll();
            try { if (typeof syncSfx === 'function') syncSfx(); } catch (e) {}
            var previewed = false;
            try {
              if (global.NGSfx && NGSfx.previewPack) { NGSfx.previewPack(id); previewed = true; }
            } catch (e) {}
            markGroup(box, '[data-pack]', b, previewed);
          });
        });
        box.querySelectorAll('[data-space]').forEach(function (b) {
          b.addEventListener('click', function () {
            var v = b.getAttribute('data-space');
            var s = settings();
            if (s) s.space = v;
            saveAll();
            try { if (typeof syncSfx === 'function') syncSfx(); } catch (e) {}
            try { if (global.NGSfx && NGSfx.setSpace) NGSfx.setSpace(v); } catch (e) {}
            try { if (global.NGPiano && NGPiano.setSpace) NGPiano.setSpace(v); } catch (e) {}
            markGroup(box, '[data-space]', b);
          });
        });
        box.querySelectorAll('[data-amb]').forEach(function (b) {
          b.addEventListener('click', function () {
            try { if (global.NGSfxAmbient) NGSfxAmbient.set(b.getAttribute('data-amb')); } catch (e) {}
            markGroup(box, '[data-amb]', b);
          });
        });
      }
    },

    /* 09 · 夜莺工坊 · 功能性更新精选（玩家自由定制） */
    {
      kicker: { zh: 'Ⅷ · 夜 莺 工 坊 更 新', en: 'VIII · NOCTURNE ATELIER' },
      title:  { zh: '挑几样新功能陪你夜读', en: 'Choose your Atelier enhancements' },
      desc:   {
        zh: '以下都是《夜莺》全新工坊里的核心功能，你可以按喜好自由勾选；其余 100 项微调、120 项动效与 21 篇星图随时可从主页「夜莺工坊」打开。',
        en: 'Handpick functional updates from Nocturne Atelier below. All 100 tweaks, 120 animations & the 21-story Atlas are always one tap away.'
      },
      body: function () {
        var cards = ATELIER_PICKS.map(function (p) {
          var on = atelierPickOn(p);
          return '<button type="button" class="ob-at-card" data-atpick="' + p.id + '"' + (on ? ' data-on="1"' : '') + ' aria-pressed="' + (on ? 'true' : 'false') + '">'
            + '<span class="ob-at-ico" aria-hidden="true">' + p.ico + '</span>'
            + '<span class="ob-at-copy">'
            +   '<strong>' + T(p.zh, p.en) + '<em>' + T(p.tagZh, p.tagEn) + '</em></strong>'
            +   '<small>' + T(p.subZh, p.subEn) + '</small>'
            + '</span>'
            + '<span class="ob-at-pill">' + (on ? T('开', 'ON') : T('关', 'OFF')) + '</span>'
            + '</button>';
        }).join('');

        return '<div class="ob-at-presets">'
          + '<button type="button" class="ob-pill-chip" data-atmode="pure">' + T('✦ 纯净文学推荐', '✦ Pure Literary') + '</button>'
          + '<button type="button" class="ob-pill-chip" data-atmode="rich">' + T('❖ 全感官沉浸', '❖ Rich Sensory') + '</button>'
          + '<button type="button" class="ob-pill-chip" data-atmode="none">' + T('— 全部关闭', '— All Off') + '</button>'
          + '</div>'
          + '<div class="ob-at-grid">' + cards + '</div>';
      },
      mount: function (box) {
        function syncCard(btn, pick) {
          var on = atelierPickOn(pick);
          btn.setAttribute('data-on', on ? '1' : '0');
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          var pill = $('.ob-at-pill', btn);
          if (pill) pill.textContent = on ? T('开', 'ON') : T('关', 'OFF');
        }
        box.querySelectorAll('.ob-at-card').forEach(function (b) {
          var pid = b.getAttribute('data-atpick');
          var pick = ATELIER_PICKS.filter(function (x) { return x.id === pid; })[0];
          if (!pick) return;
          b.addEventListener('click', function () {
            setAtelierPick(pick, !atelierPickOn(pick));
            syncCard(b, pick);
            pulse(b);
            ping('toggle');
          });
        });
        box.querySelectorAll('[data-atmode]').forEach(function (b) {
          b.addEventListener('click', function () {
            var mode = b.getAttribute('data-atmode');
            var pureIds = { chime:1, hlquote:1, bilingual:1, breath:1 };
            ATELIER_PICKS.forEach(function (p) {
              var on = mode === 'rich' ? true : (mode === 'pure' ? !!pureIds[p.id] : false);
              setAtelierPick(p, on);
              var card = $('.ob-at-card[data-atpick="' + p.id + '"]', box);
              if (card) syncCard(card, p);
            });
            pulse(b);
            ping('click');
          });
        });
      }
    },

    /* 10 · 实验性功能开关 */
    {
      kicker: { zh: 'Ⅸ · 实 验 功 能', en: 'IX · EXPERIMENTAL LABS' },
      title:  { zh: '要不要开启实验性功能', en: 'Enable experimental features?' },
      desc:   {
        zh: '全部离线运行、不改动剧情，只决定《夜莺》以何种方式回应你的阅读节奏。随时可在「设置 › 实验功能」切换。',
        en: 'All run locally without altering any story. Decide how Nightingale responds to your pace — toggle anytime in Settings › Labs.'
      },
      body: function () {
        var s = settings() || {};
        return '<div class="ob-exp">'
          + switchRow('obPace', T('阅读节奏自适应', 'Adaptive Reading Pace'),
              T('总跳过就温和提速，总往回翻就放慢脚步', 'Gently speeds up when skipping, slows when re-reading'),
              s.paceAdapt !== false, T('温和', 'Gentle'))
          + switchRow('obEcho', T('结局回声', 'Ending Echo'),
              T('抵达结局时按你这一夜的真实足迹离线写一段专属尾注', 'Generates a personal offline reflection from your trail at endings'),
              s.endingEcho !== false, T('离线', 'Offline'))
          + switchRow('obMind', T('读心模式', 'Mind Read Mode'),
              T('仅感知鼠标/触屏操作快慢，不读文字、不联网，犹豫时轻亮选项', 'Senses interaction rhythm only (never text); subtly highlights choices'),
              !!s.mindRead, T('实验', 'Lab'))
          + switchRow('obLlm', T('夜莺的耳朵 · 语义回信', 'Nightingale Ears · Semantic'),
              T('开启信箱回信功能；24MB 本地中文语义模型可在设置内按需下载', 'Enables the letterbox; optional 24MB local model downloads in Settings'),
              !!s.llmModel, T('24MB', '24MB'))
          + switchRow('obAuto', T('自动阅读', 'Auto-Advance Reading'),
              T('单选项段落读完后自动翻页，遇多选或结局自动停下（快捷键 A）', 'Auto-advances single-path passages; pauses at choices & endings'),
              s.autoAdvance === true, T('便捷', 'Flow'))
          + '<p class="ob-exp-note">' + T(
              '所有实验功能均不联网上传任何内容；勾选「语义回信」不会偷偷后台下载，需进入设置确认后才会开始下载。',
              'Nothing ever leaves your device. Enabling Semantic never auto-downloads in the background.'
            ) + '</p>'
          + '</div>';
      },
      mount: function (box) {
        bindWholeSwitchRows(box);
        function bind(id, key, after) {
          var el = $('#' + id, box);
          if (!el) return;
          el.addEventListener('click', function () {
            var s = settings() || {};
            var on = el.getAttribute('data-on') !== '1';
            setKnobState(el, on);
            s[key] = on;
            saveAll();
            if (after) { try { after(on); } catch (e) {} }
            ping('toggle');
          });
        }
        bind('obPace', 'paceAdapt', function (on) { if (global.NGPace) NGPace.enable(on); });
        bind('obEcho', 'endingEcho');
        bind('obMind', 'mindRead', function (on) { if (global.NGMood) NGMood.enable(on); });
        bind('obLlm', 'llmModel', function (on) {
          var s = settings() || {};
          s.llmOn = !!on;
          saveAll();
          if (global.NGLlm) NGLlm.enable(!!on);
        });
        bind('obAuto', 'autoAdvance', function () { try { if (global.NGAuto && NGAuto.sync) NGAuto.sync(); } catch (e) {} });
      }
    },

    /* 11 · 激活完成 · 灯已点亮 */
    {
      ready: true,
      kicker: { zh: '激 活 完 成 · READY', en: 'ACTIVATION COMPLETE · READY' },
      title:  { zh: '灯 已 点 亮', en: 'Your lamp is lit' },
      desc:   {
        zh: '全部偏好都已为你保存。阅读途中可随时点击顶栏 ⚙ 设置或 ✦ 夜莺工坊调整一切。',
        en: 'Everything is saved. Tap ⚙ Settings or ✦ Nocturne Atelier in the top bar anytime while reading.'
      },
      body: function () {
        var s = settings() || {};
        var vp = detectVisualPreset();
        var vpTxt = vp === 'smooth' ? T('极致流畅·防闪', 'Anti-Flicker') : (vp === 'cinema' ? T('电影全效', 'Cinema Rich') : T('夜读均衡', 'Balanced Night'));
        var night = '—', skin = '—', font = '—', pace = '—', choice = '—', amb = '—';
        try {
          if (global.NGScene) {
            var p = NGScene.pref(), c = NGScene.currentObj();
            night = (p === 'auto' ? T('随机', 'Random') + ' · ' : '') + NGScene.label(c.id, { en: en() });
          }
        } catch (e) {}
        try {
          var tid = (typeof currentThemeId !== 'undefined' && currentThemeId) || s.themeId || 'night';
          var cfg = liveCfg();
          skin = (cfg && cfg.themes && cfg.themes[tid]) ? cfg.themes[tid].name : tid;
        } catch (e) {}
        try { font = NGFonts.label(NGFonts.current(), { en: en() }); } catch (e) {}
        try {
          var pid = (typeof typingPreset === 'function') ? typingPreset() : (s.typingPreset || 'standard');
          var paceMap = {
            instant:   T('即显', 'Instant'),
            brisk:     T('轻快', 'Brisk'),
            standard:  T('标准', 'Standard'),
            immersive: T('沉浸', 'Slow')
          };
          pace = paceMap[pid] || ((typeof TYPING_PRESETS !== 'undefined' && TYPING_PRESETS[pid]) ? TYPING_PRESETS[pid].name : pid);
        } catch (e) {}
        try {
          var cid = s.choiceStyle || 'classic';
          choice = (typeof CHOICE_STYLES !== 'undefined' && CHOICE_STYLES[cid])
            ? (en() ? CHOICE_STYLES[cid].en : CHOICE_STYLES[cid].name) : cid;
        } catch (e) {}
        try { if (global.NGSfxAmbient) amb = NGSfxAmbient.label(NGSfxAmbient.pref(), { en: en() }); } catch (e) {}

        var size = s.readScale ? Math.round(s.readScale * 100) + '%' : '100%';
        var snd = (s.sfx === false) ? T('静音', 'Muted') : Math.round((typeof s.sfxVolume === 'number' ? s.sfxVolume : 0.8) * 100) + '%';
        var atCnt = countAtelierPicks();
        var expPicks = [];
        if (s.paceAdapt !== false) expPicks.push(T('节奏', 'Pace'));
        if (s.endingEcho !== false) expPicks.push(T('回声', 'Echo'));
        if (s.mindRead) expPicks.push(T('读心', 'Mind'));
        if (s.llmModel) expPicks.push(T('语义', 'Semantic'));
        if (s.autoAdvance) expPicks.push(T('自动', 'Auto'));
        var expTxt = expPicks.length ? expPicks.join(' · ') : T('全 关', 'All off');

        function item(k, v) { return '<div><span>' + k + '</span><b>' + v + '</b></div>'; }
        return '<div class="ob-ready-badge" aria-hidden="true"><span>✦</span></div>'
          + '<div class="ob-summary cols-2">'
          + item(T('语 言', 'Language'), en() ? 'English' : '简体中文')
          + item(T('画 质', 'Visuals'), vpTxt)
          + item(T('夜 色', 'Night'), night)
          + item(T('皮 肤', 'Palette'), skin)
          + item(T('字 迹', 'Typeface'), font + ' · ' + size)
          + item(T('节 奏', 'Pace'), pace)
          + item(T('选 项', 'Choices'), choice)
          + item(T('声 音', 'Audio'), snd + ' · ' + amb)
          + item(T('工 坊', 'Atelier'), T('已选 ' + atCnt + '/' + ATELIER_PICKS.length + ' 项', atCnt + '/' + ATELIER_PICKS.length + ' active'))
          + item(T('实 验', 'Labs'), expTxt)
          + '</div>';
      },
      next: { zh: '进 入 夜 莺', en: 'Enter Nightingale' }
    }
  ];

  /* ---------------- 建 DOM ---------------- */
  function build() {
    if (root) return;
    root = doc.createElement('section');
    root.id = 'onboard';
    root.className = 'no-i18n';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML =
      '<div class="ob-scrim"></div>'
      + '<div class="ob-stage" tabindex="-1">'
      +   '<div class="ob-top-rule" aria-hidden="true"></div>'
      +   '<div class="ob-top">'
      +     '<div class="ob-brand">夜 莺<i>N I G H T I N G A L E</i></div>'
      +     '<div class="ob-stepno"><b>01</b><span>/ ' + pad(STEPS.length) + '</span></div>'
      +   '</div>'
      +   '<div class="ob-bar"><i></i></div>'
      +   '<div class="ob-viewport"><div class="ob-page"></div></div>'
      +   '<div class="ob-foot">'
      +     '<button type="button" class="ob-back"></button>'
      +     '<button type="button" class="ob-skip"></button>'
      +     '<button type="button" class="ob-next"></button>'
      +   '</div>'
      +   '<div class="ob-dots"></div>'
      + '</div>';
    doc.body.appendChild(root);

    stage = $('.ob-stage', root);
    topEl = $('.ob-top', root);
    brandEl = $('.ob-brand', root);
    viewport = $('.ob-viewport', root);
    page = $('.ob-page', viewport);
    barFill = $('.ob-bar i', root);
    stepNo = $('.ob-stepno', root);
    footEl = $('.ob-foot', root);
    btnBack = $('.ob-back', root);
    btnSkip = $('.ob-skip', root);
    btnNext = $('.ob-next', root);
    scrim = $('.ob-scrim', root);
    dots = $('.ob-dots', root);

    dots.innerHTML = STEPS.map(function (_, i) {
      return '<i data-dot="' + i + '" role="button" tabindex="0" aria-label="Step ' + (i + 1) + '"></i>';
    }).join('');

    dots.addEventListener('click', function (e) {
      var dot = e.target && e.target.closest ? e.target.closest('[data-dot]') : null;
      if (!dot) return;
      var target = parseInt(dot.getAttribute('data-dot'), 10);
      if (!isNaN(target) && target >= 0 && target < STEPS.length && target !== idx) {
        goTo(target, target > idx ? 1 : -1);
      }
    });
    dots.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var dot = e.target && e.target.closest ? e.target.closest('[data-dot]') : null;
      if (!dot) return;
      e.preventDefault();
      var target = parseInt(dot.getAttribute('data-dot'), 10);
      if (!isNaN(target) && target >= 0 && target < STEPS.length && target !== idx) {
        goTo(target, target > idx ? 1 : -1);
      }
    });

    btnNext.addEventListener('click', function () { stepBy(1); });
    btnBack.addEventListener('click', function () { stepBy(-1); });
    btnSkip.addEventListener('click', function () { finish(true); });

    /* 全局键盘监听（仅在引导开启期间响应，不劫持按钮/开关本身的 Enter 点击） */
    doc.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish(true);
        return;
      }
      var tgt = e.target;
      var tag = (tgt && tgt.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepBy(1);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepBy(-1);
        return;
      }
      if (e.key === 'Enter' && !e.isComposing) {
        if (tgt && tgt.closest && tgt.closest('button, a, [role="button"], input, textarea, select')) return;
        e.preventDefault();
        stepBy(1);
      }
    });

    /* 手机端自然左右横滑翻页（避开滑条与横向夜色滚条） */
    var swipe = null;
    viewport.addEventListener('touchstart', function (e) {
      if (!isOpen || !e.touches || e.touches.length !== 1) { swipe = null; return; }
      var tgt = e.target;
      if (tgt && tgt.closest && tgt.closest('input, textarea, select, [data-no-swipe]')) { swipe = null; return; }
      var t = e.touches[0];
      swipe = { x: t.clientX, y: t.clientY, at: Date.now() };
    }, { passive: true });
    viewport.addEventListener('touchend', function (e) {
      if (!swipe || !isOpen || !e.changedTouches || !e.changedTouches.length) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - swipe.x;
      var dy = t.clientY - swipe.y;
      var dt = Date.now() - swipe.at;
      swipe = null;
      if (dt < 650 && Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.75) {
        if (dx < 0) stepBy(1);
        else stepBy(-1);
      }
    }, { passive: true });
  }

  function pad(n) { return (n < 10 ? '0' + n : '' + n); }

  function clearLeavePages() {
    if (!viewport) return;
    var g = G();
    slice(viewport.querySelectorAll('.ob-page--leave')).forEach(function (el) {
      if (g) { try { g.killTweensOf(el); } catch (e) {} }
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function syncChrome() {
    if (!root) return;
    if (brandEl) brandEl.innerHTML = en() ? 'NIGHTINGALE<i>S E T U P</i>' : '夜 莺<i>N I G H T I N G A L E</i>';
    if (btnBack) btnBack.textContent = T('‹ 上一步', '‹ Back');
    if (btnSkip) btnSkip.textContent = T('跳过引导', 'Skip');
  }

  /* ---------------- 渲染当前步 ---------------- */
  function render(opts) {
    stopGreetingLoop();
    syncChrome();
    var st = STEPS[idx];
    page.setAttribute('data-step', pad(idx + 1));
    if (st.welcome) page.setAttribute('data-welcome', '1');
    else page.removeAttribute('data-welcome');
    stage.classList.toggle('is-welcome', !!st.welcome);
    stage.classList.toggle('is-ready', !!st.ready);

    if (st.welcome) {
      page.innerHTML = st.body();
    } else {
      page.innerHTML =
        '<div class="ob-sheet">'
        + '<p class="ob-kicker">' + (en() ? st.kicker.en : st.kicker.zh) + '</p>'
        + '<h2 class="ob-title" id="obTitle">' + (en() ? st.title.en : st.title.zh) + '</h2>'
        + (st.desc && (en() ? st.desc.en : st.desc.zh) ? '<p class="ob-desc">' + (en() ? st.desc.en : st.desc.zh) + '</p>' : '')
        + '<div class="ob-control">' + st.body() + '</div>'
        + '</div>';
    }

    if (st.mount) { try { st.mount(page); } catch (e) {} }

    var nextLabel = st.next ? (en() ? st.next.en : st.next.zh)
      : (idx === STEPS.length - 1 ? T('进 入 夜 莺', 'Enter Nightingale') : T('继 续 →', 'Continue →'));
    btnNext.textContent = nextLabel;
    btnBack.setAttribute('data-show', idx > 0 ? '1' : '0');
    btnSkip.style.display = (idx === STEPS.length - 1) ? 'none' : '';

    stepNo.innerHTML = '<b>' + pad(idx + 1) + '</b><span>/ ' + pad(STEPS.length) + '</span>';
    if (!opts || !opts.skipBar) {
      barFill.style.transform = 'scaleX(' + ((idx + 1) / STEPS.length) + ')';
    }
    slice(dots.children).forEach(function (d, i) {
      d.classList.toggle('on', i === idx);
      d.classList.toggle('done', i < idx);
    });
    page.scrollTop = 0;
  }

  /* ---------------- 手机激活式双页重叠交叉滑移（零黑屏断档、零连点错向） ---------------- */
  function stepBy(delta) {
    goTo(idx + (delta || 1), delta >= 0 ? 1 : -1);
  }

  function goTo(next, dir) {
    if (!isOpen || closing) return;
    if (next < 0) return;
    if (next > STEPS.length - 1) { finish(false); return; }
    if (next === idx) return;

    dir = dir || (next > idx ? 1 : -1);
    stopGreetingLoop();

    var g = G();
    if (!g || !motionOK()) {
      clearLeavePages();
      idx = next;
      render();
      kidsInFallback(dir);
      ping('tab');
      return;
    }

    /* 若入场时间线仍在收尾，先把舞台固定到稳定终态，避免争抢 barFill */
    if (stageTl) {
      killTl(stageTl);
      stageTl = null;
      scrim.style.opacity = '1';
      stage.style.opacity = '1';
      stage.style.transform = '';
    }
    killTl(pageTl);
    pageTl = null;
    clearLeavePages();

    var oldPage = page;
    var oldScroll = oldPage ? oldPage.scrollTop : 0;
    if (oldPage) {
      g.killTweensOf(oldPage);
      g.killTweensOf(sheetKids(oldPage));
      /* 剥离旧页内部 id，防止 0.32s 交叉重叠窗口内出现重复 id */
      slice(oldPage.querySelectorAll('[id]')).forEach(function (el) { el.removeAttribute('id'); });
      oldPage.classList.add('ob-page--leave');
      oldPage.setAttribute('aria-hidden', 'true');
      oldPage.scrollTop = oldScroll;
    }

    var newPage = doc.createElement('div');
    newPage.className = 'ob-page';
    viewport.appendChild(newPage);
    page = newPage;

    idx = next;
    render({ skipBar: true });

    var kids = sheetKids(newPage);
    g.set(newPage, { opacity: 0, x: 46 * dir, scale: 0.992 });
    if (kids.length) g.set(kids, { opacity: 0, x: 14 * dir });

    pageTl = g.timeline({
      onComplete: function () { pageTl = null; }
    });
    if (oldPage) {
      pageTl.to(oldPage, {
        opacity: 0, x: -44 * dir, scale: 0.986, duration: 0.22, ease: 'power2.out',
        onComplete: function () {
          if (oldPage.parentNode) oldPage.parentNode.removeChild(oldPage);
        }
      }, 0);
    }
    pageTl
      .to(newPage, {
        opacity: 1, x: 0, scale: 1, duration: 0.32, ease: 'power3.out', clearProps: 'transform,opacity'
      }, 0.02)
      .to(barFill, {
        scaleX: (next + 1) / STEPS.length, duration: 0.34, ease: 'power3.out', overwrite: 'auto'
      }, 0);
    if (kids.length) {
      pageTl.to(kids, {
        opacity: 1, x: 0, duration: 0.30, stagger: 0.015, ease: 'power3.out', clearProps: 'transform,opacity'
      }, 0.04);
    }
    ping('tab');
  }

  /* ---------------- 打开 / 关闭 ---------------- */
  function show(opts) {
    build();
    var seq = ++sessionSeq;
    killTl(stageTl); stageTl = null;
    killTl(pageTl); pageTl = null;
    clearLeavePages();
    stopGreetingLoop();

    if (!page || !page.parentNode) {
      viewport.innerHTML = '<div class="ob-page"></div>';
      page = $('.ob-page', viewport);
    }

    onDone = opts && opts.onDone;
    idx = 0;
    closing = false;
    isOpen = true;
    doc.documentElement.classList.add('ob-open');
    root.classList.remove('leaving', 'gsap-anim');
    root.classList.add('on');
    root.removeAttribute('aria-hidden');
    render({ skipBar: true });

    var g = G();
    if (!g || !motionOK()) {
      scrim.style.opacity = '1';
      stage.style.opacity = '1';
      stage.style.transform = '';
      barFill.style.transform = 'scaleX(' + (1 / STEPS.length) + ')';
      kidsInFallback(1);
    } else {
      var kids = sheetKids(page);
      g.set(scrim, { opacity: 0 });
      g.set(stage, { opacity: 0, y: 22, scale: 0.972 });
      g.set(barFill, { scaleX: 0 });
      if (kids.length) g.set(kids, { opacity: 0, y: 15 });

      stageTl = g.timeline({
        onComplete: function () {
          if (seq !== sessionSeq) return;
          stageTl = null;
        }
      })
        .to(scrim, { opacity: 1, duration: 0.44, ease: 'power2.out' }, 0)
        .to(stage, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out', clearProps: 'transform' }, 0)
        .to(barFill, { scaleX: 1 / STEPS.length, duration: 0.56, ease: 'power3.out' }, 0.12);
      if (kids.length) {
        stageTl.to(kids, {
          opacity: 1, y: 0, duration: 0.34, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity'
        }, 0.10);
      }
    }
    setTimeout(function () {
      if (seq !== sessionSeq || !isOpen) return;
      try { stage.focus({ preventScroll: true }); } catch (e) {}
    }, 80);
    ping('start');
  }

  function resetInline() {
    if (!root) return;
    clearLeavePages();
    if (stage) { stage.style.opacity = ''; stage.style.transform = ''; }
    if (scrim) { scrim.style.opacity = ''; }
    if (page) { page.style.opacity = ''; page.style.transform = ''; }
    if (barFill) barFill.style.transform = 'scaleX(0)';
  }

  function finish(skipped) {
    if (!isOpen || closing) return;
    var seq = ++sessionSeq;
    isOpen = false;
    closing = true;
    stopGreetingLoop();
    killTl(stageTl); stageTl = null;
    killTl(pageTl); pageTl = null;
    clearLeavePages();
    markSeen();
    doc.documentElement.classList.remove('ob-open');
    if (!root) { closing = false; return; }
    root.classList.add('leaving');
    var done = onDone; onDone = null;

    var finishUp = function () {
      if (seq !== sessionSeq) return;
      closing = false;
      root.classList.remove('on', 'leaving', 'gsap-anim');
      root.setAttribute('aria-hidden', 'true');
      resetInline();
      if (typeof done === 'function') { try { done(); } catch (e) {} }
      if (skipped && typeof showToast === 'function') {
        showToast(T('引导已跳过 · 设置与工坊随时可调', 'Setup skipped · Customize anytime in Settings'), '·');
      } else if (!skipped && typeof showToast === 'function') {
        showToast(T('夜莺已就绪 · 祝今夜阅读愉快', 'Nightingale is ready · Enjoy tonight'), '✦');
      }
      try {
        var s0 = settings() || {};
        if (s0.llmModel && global.NGLlm && NGLlm.mode() === 'offline' && typeof showToast === 'function') {
          setTimeout(function () {
            showToast(T('语义模型可在「设置 › 实验功能」中按需下载', 'Download the semantic model anytime in Settings › Labs'), '✦');
          }, 1600);
        }
      } catch (e) {}
    };

    var g = G();
    if (!g || !motionOK()) { setTimeout(finishUp, 440); return; }
    root.classList.add('gsap-anim');
    var kids = sheetKids(page);
    /* 兜底计时：即便切后台或无头软件渲染暂停 rAF，也确保收尾状态准时释放 */
    setTimeout(finishUp, 520);
    stageTl = g.timeline({
      onComplete: function () { stageTl = null; finishUp(); }
    });
    if (kids.length) {
      stageTl.to(kids, { opacity: 0, y: -8, duration: 0.20, stagger: 0.016, ease: 'power2.in' }, 0);
    }
    stageTl
      .to(stage, { opacity: 0, y: 10, scale: 0.982, duration: 0.34, ease: 'power2.inOut' }, 0.04)
      .to(scrim, { opacity: 0, duration: 0.38, ease: 'power2.out' }, 0.02);
  }

  /* 对外 API（完全兼容旧版并升级至 17.1.0） */
  global.NGOnboard = {
    version: '17.1.0',
    key: KEY,
    steps: function () { return STEPS.length; },
    step: function () { return idx; },
    shouldShow: shouldShow,
    show: show,
    go: goTo,
    finish: finish,
    open: function () { return !!(isOpen || closing); },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };

  /* 引导打开与收起期间平滑淡隐/淡显底层界面，只留夜色背景与星空在背后实时流淌 */
  try {
    var st = doc.createElement('style');
    st.textContent =
      'html.ob-open,html.ob-open body{overflow:hidden!important}'
      + '#app,#clockWidget,#ngImmExit,.ngat-ribbon,.ngat-fab,.ngat-top-bar,.ngat-bot-bar,.ngv12-ruler{transition:opacity .38s cubic-bezier(.22,1,.36,1)}'
      + 'html.ob-open #app,html.ob-open #clockWidget,html.ob-open #ngImmExit,html.ob-open .ngat-ribbon,html.ob-open .ngat-fab,html.ob-open .ngat-top-bar,html.ob-open .ngat-bot-bar,html.ob-open .ngv12-ruler{opacity:0!important;pointer-events:none!important}';
    doc.head.appendChild(st);
  } catch (e) {}
})(window);
