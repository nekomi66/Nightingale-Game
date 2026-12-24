/* ng-es5 b493390d3bcf5508 */
/* =========================================================
   夜莺 · 渲染路线  js/core/10-render.js
   ---------------------------------------------------------
   一条给手机，一条给电脑 —— **不是「开/关」，是两套画法**。
   两条路线的动效清单完全一致：雾在漂、极光在游、辉光在呼吸、
   流光各自跑 29/37/45/52s、逐字照旧、星空照旧。

   差别只在「怎么画」：

     cinema（电脑版 / 平板）
       完整分层。每个光斑一层、filter:blur、mix-blend-mode、
       backdrop-filter 全开。桌面显存几个 GB，这样最细腻。

     mobile（手机版 / WebView）
       同一幅画，换手机 GPU 吃得下的画法：
         · blur(46px) → 删掉。柔边本来就在 radial-gradient 的透明停点里，
           blur 是把已经柔的东西再糊一遍，且元素一動就每帧重算
         · 全屏层面积 -24%/-30% → -8%/-6%
         · screen/overlay → normal + 重新配的 alpha（深底上等价）
         · backdrop-filter → 半透明 + 顶部高光 + 内描边（静态 vibrancy）
         · 静态层（氛围/暗角）合并进 body 的多层背景
       动的地方只动 transform / opacity，纹理一次生成不再重绘。

   为什么要有这个选项
     自动判断偶尔会猜错：安卓平板、Windows 上的高分屏笔记本、
     Chromebook、模拟器……UA 说不清。让玩家自己选，一秒钟就能
     把「我这是手机/电脑」说清楚，比任何 UA 正则都准。
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var MODES = [{
    id: 'auto',
    name: '自 动',
    en: 'Auto',
    desc: '按设备挑一条：手机走轻量画法，电脑走完整渲染',
    descEn: 'picks a pipeline for the device'
  }, {
    id: 'mobile',
    name: '手 机 版',
    en: 'Phone',
    desc: '同一套动效，换成手机 GPU 吃得下的画法',
    descEn: 'the same motion, drawn the way a phone GPU prefers'
  }, {
    id: 'cinema',
    name: '电 脑 版',
    en: 'Desktop',
    desc: '完整渲染：blur、混合模式、磨砂玻璃全开',
    descEn: 'everything on — blur, blend modes, frosted glass'
  }];
  var DEFAULT_ID = 'auto';
  /* 单独一个键，不进游戏存档：
     ① 首帧（head 里的内联脚本）就能读到，不会先闪一下错的路线；
     ② 换存档 / 读档不影响「这台设备该怎么画」。 */
  var KEY = 'ng.render';
  var current = '';
  function find(id) {
    for (var i = 0; i < MODES.length; i++) {
      if (MODES[i].id === id) return MODES[i];
    }
    return null;
  }
  function readStore() {
    try {
      var v = global.localStorage && global.localStorage.getItem(KEY);
      return find(v) ? v : '';
    } catch (e) {
      return '';
    }
  }
  function writeStore(id) {
    try {
      if (global.localStorage) global.localStorage.setItem(KEY, id);
    } catch (e) {}
  }
  function isLowSpecDevice() {
    var ua = '';
    try {
      ua = navigator.userAgent || '';
    } catch (e) {}
    var isWebView = /; wv\)/.test(ua) || /AgentWeb|WebCat/i.test(ua);
    var isPhone = /Android|iPhone|iPod|Windows Phone|Mobile/i.test(ua) && !/iPad|Tablet/i.test(ua);
    var cores = Number(navigator.hardwareConcurrency) || 0;
    var mem = Number(navigator.deviceMemory) || 0;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    return saveData || isWebView || cores > 0 && cores <= 2 || mem > 0 && mem <= 2 || isPhone && (cores > 0 && cores <= 4 || mem > 0 && mem <= 4);
  }

  /* 设备判断：只用来给 auto 兜底，玩家显式选了就完全听玩家的 */
  function guess() {
    var ua = '';
    try {
      ua = navigator.userAgent || '';
    } catch (e) {}
    var isWebView = /; wv\)/.test(ua) || /AgentWeb|WebCat/i.test(ua);
    var isPhone = /Android|iPhone|iPod|Windows Phone|Mobile/i.test(ua) && !/iPad|Tablet/i.test(ua);
    return isPhone || isWebView || isLowSpecDevice() ? 'mobile' : 'cinema';
  }
  function pref() {
    var v = readStore();
    return find(v) ? v : DEFAULT_ID;
  }
  function resolve(id) {
    var p = find(id) ? id : pref();
    return p === 'auto' ? guess() : p;
  }
  function apply(id) {
    var mode = resolve(id);
    var h = doc.documentElement;
    if (!h) return mode;
    if (h.getAttribute('data-render') !== mode) h.setAttribute('data-render', mode);
    /* 旧钩子：仍有些零散样式挂在 .ng-lowfx 上 */
    var cls = h.className || '';
    var has = /(^|\s)ng-lowfx(\s|$)/.test(cls);
    if (mode === 'cinema' && has) {
      h.className = (' ' + cls + ' ').replace(/\sng-lowfx\s/g, ' ').trim();
    } else if (mode !== 'cinema' && !has) {
      h.className = (cls + ' ng-lowfx').trim();
    }
    current = mode;
    return mode;
  }
  function set(id) {
    if (!find(id)) return false;
    writeStore(id);
    apply(id);
    /* 通知一声：诊断面板 / 性能中心可以据此换文案 */
    try {
      doc.dispatchEvent(new CustomEvent('ng:render', {
        detail: {
          mode: current,
          pref: id
        }
      }));
    } catch (e) {}
    return true;
  }
  function label(id, opts) {
    var m = find(id) || find(DEFAULT_ID);
    return opts && opts.en ? m.en : m.name;
  }
  function currentId() {
    return current || apply(pref());
  }

  /* =========================================================
     v15 · 防闪稳帧护航（NGStable）
     auto = 低配/弱GPU/WebView 自动启用防闪合成，高配保持全量；
     on   = 强力防闪稳帧（关全屏 blur/mix-blend/backdrop-filter、星空30fps）；
     off  = 关闭防闪降级（保留全部高阶合成层）。
     ========================================================= */
  var STABLE_KEY = 'ng.stable';
  var STABLE_MODES = [{
    id: 'auto',
    name: '自动护航',
    en: 'Auto Guard',
    desc: '低性能设备或掉帧时自动启用防闪稳帧'
  }, {
    id: 'on',
    name: '强力防闪',
    en: 'Max Stability',
    desc: '强制精简重模糊与混合层、稳定帧率、彻底杜绝闪屏'
  }, {
    id: 'off',
    name: '完整画质',
    en: 'Full Visuals',
    desc: '不做防闪降级，完整呈现全部光影与氛围层'
  }];
  function stablePref() {
    try {
      var v = global.localStorage && global.localStorage.getItem(STABLE_KEY);
      return v === 'on' || v === 'off' || v === 'auto' ? v : 'auto';
    } catch (e) {
      return 'auto';
    }
  }
  function stableApply(p) {
    var prefId = p === 'on' || p === 'off' || p === 'auto' ? p : stablePref();
    var on = prefId === 'on' || prefId === 'auto' && isLowSpecDevice();
    var h = doc.documentElement;
    if (h) {
      if (on) h.classList.add('ng-stable');else h.classList.remove('ng-stable');
    }
    return on;
  }
  function stableSet(p) {
    if (p !== 'auto' && p !== 'on' && p !== 'off') return false;
    try {
      if (global.localStorage) global.localStorage.setItem(STABLE_KEY, p);
    } catch (e) {}
    var active = stableApply(p);
    try {
      doc.dispatchEvent(new CustomEvent('ng:stable', {
        detail: {
          pref: p,
          active: active
        }
      }));
    } catch (e) {}
    return true;
  }

  /* 初始化：URL 上的 ?fx= 优先级最高，不能被 auto 猜出来的结果盖掉。
     （head 里的内联脚本已经按 URL / localStorage / 设备三层判过了，
       这里只在没有 URL 强制时才重新落一次，防止模块加载改变首帧结论。） */
  var forcedByUrl = false;
  try {
    forcedByUrl = /[?&]fx=(cinema|full|mobile|low|lite|mono)\b/.test(global.location.search || '');
  } catch (e) {}
  if (!forcedByUrl) apply(pref());else current = doc.documentElement.getAttribute('data-render') || resolve(pref());
  stableApply(stablePref());
  global.NGStable = {
    MODES: STABLE_MODES,
    pref: stablePref,
    set: stableSet,
    apply: stableApply,
    active: function active() {
      return !!(doc.documentElement && doc.documentElement.classList.contains('ng-stable'));
    },
    isLowSpec: isLowSpecDevice
  };
  global.NGRender = {
    MODES: MODES,
    DEFAULT_ID: DEFAULT_ID,
    pref: pref,
    set: set,
    apply: apply,
    resolve: resolve,
    guess: guess,
    label: label,
    current: currentId
  };
})(window);
