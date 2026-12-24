/* ng-es5 dedeeaa0b0d04097 */
/* =========================================================
   夜莺 · 液态玻璃  js/core/09-liquid.js
   ---------------------------------------------------------
   参考实现：
     · deepika-builds/liquid-glass（MIT）—— 一张 canvas 生成的
       位移图 + feImage + feDisplacementMap，挂到 backdrop-filter；
     · sohumsuthar/liquid-glass（MIT）—— 关键光学参数：
       neutral = 128，边缘带宽约元素的 9~14%，必须
       color-interpolation-filters="sRGB"，否则整块会平移。

   我们只取「单通道 + 圆角矩形边缘带」这一支：
     · 不做 RGB 三通道色散 —— 那是 3 倍位移开销，中端手机会掉帧；
     · 内部完全中性（128）→ 中间的字不会被糊，只有边框附近折射；
     · 位移图 256×256，由圆角矩形 SDF 的法线生成，边缘 14% 带宽。

   支持范围：Chromium 的 backdrop-filter 认 url(#id)。
   Safari / Firefox 会整条声明丢弃 —— 所以 CSS 里先用纯 blur 打底，
   再用 @supports 叠加 url()，不支持时自动退回磨砂。
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  /* v5.1 · 位移图从 256² 改成 512×128（4:1）。
     原因：玻璃卡片绝大多数是横向长条（设置行 312×56、选项 300×60、
     存档条 340×64）。正方形位移图被拉宽后，左右边缘的折射带会变成
     上下边缘的 5~6 倍宽，看起来像「中间被压扁」。
     4:1 的图在典型卡片上横竖带宽只差 1.2~1.5 倍，肉眼基本一致。 */
  var SIZE_W = 512;
  var SIZE_H = 128;
  var BEZEL = 0.18; /* 折射带宽占图高的比例 */
  var RADIUS = 0.30; /* 圆角半径占图高的比例 */
  var STRENGTH = 124; /* 位移幅度（0~127），越大边越「厚」 */
  var SCALE = 32; /* feDisplacementMap 的物理位移（px） */

  var uri = '';
  var injected = false;
  var ok = null;
  function clamp255(v) {
    return v < 0 ? 0 : v > 255 ? 255 : v | 0;
  }

  /* 圆角矩形有向距离场：内部为负，外部为正 */
  function sdRoundRect(px, py, hw, hh, r) {
    var qx = Math.abs(px) - hw + r;
    var qy = Math.abs(py) - hh + r;
    var ax = qx > 0 ? qx : 0;
    var ay = qy > 0 ? qy : 0;
    var outside = Math.sqrt(ax * ax + ay * ay);
    var inside = Math.min(Math.max(qx, qy), 0);
    return inside + outside - r;
  }
  function buildMap() {
    var c = doc.createElement('canvas');
    c.width = SIZE_W;
    c.height = SIZE_H;
    var ctx = c.getContext('2d');
    if (!ctx) return '';
    var img = ctx.createImageData(SIZE_W, SIZE_H);
    var d = img.data;
    var hw = SIZE_W / 2,
      hh = SIZE_H / 2;
    var r = SIZE_H * RADIUS;
    var bezel = SIZE_H * BEZEL;
    for (var y = 0; y < SIZE_H; y++) {
      for (var x = 0; x < SIZE_W; x++) {
        var i = (y * SIZE_W + x) * 4;
        /* 默认中性灰：128 是 feDisplacementMap 的「不位移」基准 */
        d[i] = 128;
        d[i + 1] = 128;
        d[i + 2] = 128;
        d[i + 3] = 255;
        var px = x - hw + 0.5;
        var py = y - hh + 0.5;
        var dist = sdRoundRect(px, py, hw, hh, r);

        /* 只在「边界内侧一个带宽」里做位移，内部保持 128 */
        if (dist < 0 && dist > -bezel) {
          var k = 1 - -dist / bezel; /* 0 = 内沿，1 = 贴边 */
          /* smoothstep²：外沿最厚、往内很快收平 —— 折射集中在边缘
             3~8px，视觉上才是「一层厚玻璃」，而不是整块卡片被拉歪 */
          var prof = k * k * (3 - 2 * k);
          prof = prof * prof;
          /* SDF 数值微分求法线（指向外） */
          var nx = sdRoundRect(px + 1, py, hw, hh, r) - sdRoundRect(px - 1, py, hw, hh, r);
          var ny = sdRoundRect(px, py + 1, hw, hh, r) - sdRoundRect(px, py - 1, hw, hh, r);
          var len = Math.sqrt(nx * nx + ny * ny) || 1;
          nx /= len;
          ny /= len;
          /* 凸透镜：背景在边缘往内收 → 取 -normal。
             纵向略收 0.86：抵消 4:1 图被拉宽后的横强竖弱。 */
          d[i] = clamp255(128 - nx * prof * STRENGTH);
          d[i + 1] = clamp255(128 - ny * prof * STRENGTH * 0.86);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    try {
      return c.toDataURL('image/png');
    } catch (e) {
      return '';
    }
  }

  /* 真的支持 url() 吗？
     CSS.supports 在 Safari 上会误报 true，但把值写进 style 后会被丢弃 ——
     所以这里写入后回读，能读到 url( 才算数。 */
  function supported() {
    if (ok !== null) return ok;
    /* backdrop-filter: url() 目前只有 Chromium 系真的会执行。
       Safari 会把这条声明保留在 style 里、渲染时整条丢掉 —— 只看
       style 回读会误判，结果玻璃反而失去 blur。这里先认内核。 */
    try {
      var ua = global.navigator && navigator.userAgent || '';
      var chromium = /(?:Chrome|Chromium)\//.test(ua) && !/Firefox\//.test(ua);
      if (!chromium) {
        ok = false;
        return ok;
      }
    } catch (e) {}
    try {
      var el = doc.createElement('div');
      el.style.backdropFilter = 'url(#ng-lg)';
      var v = el.style.backdropFilter || el.style.webkitBackdropFilter || '';
      ok = v.indexOf('url(') === 0;
      if (!ok) {
        el.style.webkitBackdropFilter = 'url(#ng-lg)';
        ok = (el.style.webkitBackdropFilter || '').indexOf('url(') === 0;
      }
    } catch (e) {
      ok = false;
    }
    return ok;
  }
  function ensure() {
    if (injected) return true;
    if (!supported()) {
      try {
        doc.documentElement.classList.remove('ng-lg-real');
      } catch (e) {}
      return false;
    }
    if (!uri) uri = buildMap();
    if (!uri) {
      try {
        doc.documentElement.classList.remove('ng-lg-real');
      } catch (e) {}
      return false;
    }
    var NS = 'http://www.w3.org/2000/svg';
    var XNS = 'http://www.w3.org/1999/xlink';
    var svg = doc.createElementNS(NS, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    var filter = doc.createElementNS(NS, 'filter');
    filter.setAttribute('id', 'ng-lg');
    /* filter 区域必须覆盖整个元素，否则边缘会被裁掉 */
    filter.setAttribute('x', '0');
    filter.setAttribute('y', '0');
    filter.setAttribute('width', '100%');
    filter.setAttribute('height', '100%');
    /* sRGB 是硬要求：linearRGB 下 128 会漂移，整块背景被平移 */
    filter.setAttribute('color-interpolation-filters', 'sRGB');
    var feImg = doc.createElementNS(NS, 'feImage');
    feImg.setAttribute('href', uri);
    feImg.setAttributeNS(XNS, 'xlink:href', uri);
    feImg.setAttribute('preserveAspectRatio', 'none');
    feImg.setAttribute('result', 'map');
    var disp = doc.createElementNS(NS, 'feDisplacementMap');
    disp.setAttribute('in', 'SourceGraphic');
    disp.setAttribute('in2', 'map');
    disp.setAttribute('scale', String(SCALE));
    disp.setAttribute('xChannelSelector', 'R');
    disp.setAttribute('yChannelSelector', 'G');
    filter.appendChild(feImg);
    filter.appendChild(disp);
    svg.appendChild(filter);
    (doc.body || doc.documentElement).appendChild(svg);
    injected = true;
    /* 这一步是「真折射」的开关：只有位移图与 filter 都挂上了，
       CSS 才允许把 backdrop-filter 写成 url(#ng-lg)。
       低版本 / Safari / Firefox 永远不会拿到这个类 —— 它们走装饰性液态。 */
    try {
      doc.documentElement.classList.add('ng-lg-real');
    } catch (e) {}
    return true;
  }
  global.NGLiquid = {
    ensure: ensure,
    supported: supported,
    /* 给诊断面板用：有没有真的把 filter 挂上去 */
    isReady: function isReady() {
      return injected;
    }
  };

  /* 启动补一次。
     模块顺序是 08-glass → 09-liquid，而 08 在加载末尾就会 apply(pref())；
     那一刻 NGLiquid 还不存在，ensure() 被跳过。如果存档里选的就是液态档，
     这里必须补建一次位移图，否则玩家第二次进来会看到「液态没有折射」。 */
  try {
    if (doc.documentElement.getAttribute('data-glass') === 'liquid') ensure();
  } catch (e) {}
})(window);
