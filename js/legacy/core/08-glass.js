/* ng-es5 f107c51cfc61267f */
/* =========================================================
   夜莺 · 磨砂玻璃  js/core/08-glass.js
   ---------------------------------------------------------
   三档：off / soft / strong。落在 html[data-glass] 上，
   真正的 filter 在 css/glass.css，这里只管「选哪档 + 记进存档」。

   默认 soft：卡片浮在星空上需要一点介质感；低端机可以关，
   关掉后 CSS 选择器不命中，连合成层都不会建。
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;

  /* desc / descEn 都要有：设置面板按当前语言取用。
     之前只有中文 desc，英文界面会渲染成「…choices — 9px 薄霜，背景还看得见。」
     这种半句中文，正是玩家反馈的「切了语言但部分内容不对」。 */
  var LEVELS = [{
    id: 'off',
    name: '关',
    en: 'Off',
    desc: '不建合成层，最省电',
    descEn: 'no compositing layer, the cheapest option'
  }, {
    id: 'soft',
    name: '轻',
    en: 'Soft',
    desc: '9px 薄霜，背景还看得见',
    descEn: 'a 9px frost, the backdrop still shows through'
  }, {
    id: 'strong',
    name: '重',
    en: 'Heavy',
    desc: '18px 毛玻璃，卡片更「浮」',
    descEn: '18px ground glass, cards float higher off the page'
  },
  /* v4.8 · 第四档：边缘真的会折射。参考 liquid-glass 的做法，
     用一张圆角矩形位移图 + feDisplacementMap 挂到 backdrop-filter；
     Safari / Firefox 没有 url() 支持，CSS 里会自动退回「轻」的观感。 */
  {
    id: 'liquid',
    name: '液态',
    en: 'Liquid',
    desc: '边缘折射，背景在玻璃边上弯一下',
    descEn: 'the rim actually bends the backdrop, like thick glass'
  }];
  var DEFAULT_ID = 'soft';
  var current = '';
  function settings() {
    try {
      if (typeof S !== 'undefined' && S && S.settings) return S.settings;
    } catch (e) {}
    return null;
  }
  function find(id) {
    for (var i = 0; i < LEVELS.length; i++) {
      if (LEVELS[i].id === id) return LEVELS[i];
    }
    return null;
  }
  function pref() {
    var st = settings();
    var v = st && st.glass;
    return find(v) ? v : DEFAULT_ID;
  }
  function apply(id) {
    var lv = find(id) || find(DEFAULT_ID);
    var h = doc.documentElement;
    if (!h) return lv.id;
    if (h.getAttribute('data-glass') !== lv.id) h.setAttribute('data-glass', lv.id);
    /* 液态档需要那张位移图与 <filter>，用到才建（256² 走一遍 SDF ≈ 8ms），
       其余档位永远不生成，省一次 canvas 与一段 data URI 的内存。 */
    if (lv.id === 'liquid' && global.NGLiquid) global.NGLiquid.ensure();
    current = lv.id;
    return lv.id;
  }
  function set(id) {
    if (!find(id)) return false;
    var st = settings();
    if (st) st.glass = id;
    try {
      if (typeof save === 'function') save();
    } catch (e) {}
    apply(id);
    return true;
  }
  function label(id, opts) {
    var lv = find(id) || find(DEFAULT_ID);
    return opts && opts.en ? lv.en : lv.name;
  }
  function currentId() {
    return current || apply(pref());
  }
  global.NGGlass = {
    LEVELS: LEVELS,
    DEFAULT_ID: DEFAULT_ID,
    pref: pref,
    set: set,
    apply: apply,
    label: label,
    current: currentId
  };
  apply(pref());
})(window);
