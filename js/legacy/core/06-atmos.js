/* ng-es5 204d4c63f390cde8 */
/* =========================================================
   夜莺 · 标题屏氛围  js/core/06-atmos.js
   ---------------------------------------------------------
   决定「故事标题屏用哪一套背景」。

   规则（优先级从高到低）
     ① 玩家在设置里固定了某一套 → 用它
     ② 自动 → 按当前故事的 defaultTheme 映射
     ③ 都没有 → mist

   为什么按 defaultTheme 而不是随机：每个故事的 theme 本身就
   是作者给它定的气质（residual = 余音、zen_abyss = 深水），
   背景跟着故事走，比「每次进来换一张」更像设计，而不是抽奖。
   玩家若想固定，设置里五套都能选。

   对外接口（window.NGAtmos）
     LIST        五套氛围（id / 中英名）
     current()   当前生效的 id
     pref()      玩家的选择：'auto' 或 id
     set(id)     写入存档并立即应用
     apply()     按当前故事重新算一次（切档 / 回标题时调用）
     label(id)   给设置面板用的显示名
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var LIST = [{
    id: 'mist',
    name: '雾',
    en: 'Mist'
  }, {
    id: 'rain',
    name: '雨',
    en: 'Rain'
  }, {
    id: 'paper',
    name: '旧纸',
    en: 'Paper'
  }, {
    id: 'lamp',
    name: '灯下',
    en: 'Lamp'
  }, {
    id: 'deep',
    name: '深水',
    en: 'Deep'
  }];

  /* v4.8 · 流光三档。跟氛围分开：氛围决定「什么颜色」，
     流光决定「动不动」。低端机只关流光，不用牺牲配色。 */
  var FLOWS = [{
    id: 'off',
    name: '关',
    en: 'Off'
  }, {
    id: 'soft',
    name: '微光',
    en: 'Soft'
  }, {
    id: 'full',
    name: '流光',
    en: 'Flow'
  }];

  /* 故事 theme → 氛围。没列到的 theme 落 mist。 */
  var THEME_MAP = {
    residual: 'deep',
    zen_abyss: 'deep',
    night: 'deep',
    indigo: 'deep',
    rain: 'rain',
    storm: 'rain',
    platform: 'mist',
    porcelain: 'paper',
    vial: 'paper',
    ash: 'paper',
    dawn: 'lamp',
    moon: 'lamp',
    warm: 'lamp'
  };

  /* v4.9 · 每套氛围的「环境光」—— 这是走进正文之后仍然生效的那一半。
     ---------------------------------------------------------
     以前 atmos 只改 .title-sky，正文页永远是同一块底色，玩家在设置里
     换氛围、回到正文却看不出任何变化，自然会问「我设置的背景去哪了」。
     现在每套氛围都给两束极淡的方向光（顶冷 / 底暖），由 apply() 写到
     --ambient-a / --ambient-b 上：标题屏的配色和正文的底色从此是同一套。 */
  var AMBIENT = {
    mist: {
      a: 'rgba(122,182,192,.20)',
      b: 'rgba(96,130,170,.075)'
    },
    rain: {
      a: 'rgba(96,146,214,.20)',
      b: 'rgba(64,92,150,.08)'
    },
    paper: {
      a: 'rgba(206,176,126,.17)',
      b: 'rgba(126,102,70,.07)'
    },
    lamp: {
      a: 'rgba(236,172,104,.19)',
      b: 'rgba(168,104,52,.08)'
    },
    deep: {
      a: 'rgba(72,176,178,.17)',
      b: 'rgba(30,92,116,.075)'
    }
  };
  var current = '';
  function settings() {
    try {
      if (typeof S !== 'undefined' && S && S.settings) return S.settings;
    } catch (e) {}
    return null;
  }
  function pref() {
    var st = settings();
    var v = st && st.atmos;
    if (v === 'auto' || !v) return 'auto';
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === v) return v;
    }
    return 'auto';
  }
  function storyTheme() {
    try {
      if (typeof CFG !== 'undefined' && CFG && CFG.defaultTheme) return String(CFG.defaultTheme);
    } catch (e) {}
    return '';
  }
  function resolve() {
    var p = pref();
    if (p !== 'auto') return p;
    var th = storyTheme();
    return THEME_MAP[th] || 'mist';
  }
  function apply() {
    var id = resolve();
    var h = doc.documentElement;
    if (!h) return id;
    if (h.getAttribute('data-atmos') !== id) h.setAttribute('data-atmos', id);
    /* 流光档位一起写：它跟氛围是两条正交的线，但都在 <html> 上，
       一次 apply 写完，避免首屏漏一个属性 */
    var f = flowPref();
    if (h.getAttribute('data-flow') !== f) h.setAttribute('data-flow', f);
    var amb = AMBIENT[id] || AMBIENT.mist;
    h.style.setProperty('--ambient-a', amb.a);
    h.style.setProperty('--ambient-b', amb.b);
    current = id;
    return id;
  }
  function flowPref() {
    var st = settings();
    var v = st && st.flow;
    for (var i = 0; i < FLOWS.length; i++) {
      if (FLOWS[i].id === v) return v;
    }
    return 'full';
  }
  function setFlow(id) {
    var st = settings();
    if (!st) return false;
    var ok = false;
    for (var i = 0; i < FLOWS.length; i++) {
      if (FLOWS[i].id === id) ok = true;
    }
    if (!ok) return false;
    st.flow = id;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    apply();
    return true;
  }
  function flowLabel(id, opts) {
    for (var i = 0; i < FLOWS.length; i++) {
      if (FLOWS[i].id === id) return opts && opts.en ? FLOWS[i].en : FLOWS[i].name;
    }
    return opts && opts.en ? 'Flow' : '流光';
  }
  function set(id) {
    var st = settings();
    if (!st) return false;
    var ok = id === 'auto';
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) ok = true;
    }
    if (!ok) return false;
    st.atmos = id;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    apply();
    return true;
  }

  /* label(id, {en:true}) —— 英文界面要的是 'Deep', 不是 '深水'。
     之前只有中文名，切英文后标题仍然显示中文，属于半截翻译。 */
  function label(id, opts) {
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].id === id) return opts && opts.en ? LIST[i].en : LIST[i].name;
    }
    return opts && opts.en ? 'Auto' : '自动';
  }
  function currentId() {
    return current || apply();
  }
  global.NGAtmos = {
    LIST: LIST,
    FLOWS: FLOWS,
    current: currentId,
    pref: pref,
    set: set,
    apply: apply,
    label: label,
    flowPref: flowPref,
    setFlow: setFlow,
    flowLabel: flowLabel
  };

  /* 立即落一次。原来只靠 current()/set() 触发，结果首屏到第一次切档之前
     html 上根本没有 data-atmos —— css 里那五组变量一套都没命中，
     .title-sky 退回 var() 的兜底色，看起来就是「永远同一套背景」。
     这里先按当前能读到的 CFG 算一次；存档就绪后 02-save-theme 会再算一次。 */
  apply();
})(window);
