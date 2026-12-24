/* ng-es5 8e027fde2b394d78 */
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
/* =========================================================
   夜莺 · 15-starfield-entry.js
   星空 · 主题钩子 · 启动入口 boot()
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 9945–10226 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   星空
   ========================================================= */
(function () {
  var cvs = document.getElementById('bg');
  var ctx = cvs.getContext('2d');
  /* DPR 自适应：稳帧/手机路线锁定 1.0，桌面最高 1.35（星点仅 1~2px，高 DPR 徒增 GPU 填充压力） */
  function getDPR() {
    var el = document.documentElement;
    if (el.classList.contains('ng-stable') || el.classList.contains('ngat-fps-lite') || el.getAttribute('data-render') === 'mobile') return 1;
    return Math.min(window.devicePixelRatio || 1, 1.35);
  }
  var DPR = getDPR();
  var W = 0,
    H = 0,
    stars = [],
    dust = [],
    flies = [];
  var _buildSig = ''; /* v4.9.9 · 星空配置签名（避免无谓重排） */
  var starCfg = {},
    dustCfg = {},
    flyCfg = {};

  /* ---------------------------------------------------------
     v1.8 · B1 三层视差星空（参数见 design-v1.8 §B5.2）
     ---------------------------------------------------------
     share = 数量占比 · rBase/rSpan/rPow = 半径幂律 · aMin/aMax = 亮度区间
     px = 指针视差系数 · spd = 自漂移倍率
     --------------------------------------------------------- */
  var STAR_LAYERS = [{
    id: 'far',
    share: .55,
    rBase: .35,
    rSpan: .90,
    rPow: 2.4,
    aMin: .16,
    aMax: .32,
    px: .30,
    spd: .55
  }, {
    id: 'mid',
    share: .32,
    rBase: .55,
    rSpan: 1.10,
    rPow: 2.2,
    aMin: .28,
    aMax: .58,
    px: .70,
    spd: 1.00
  }, {
    id: 'near',
    share: .13,
    rBase: .95,
    rSpan: 1.30,
    rPow: 2.0,
    aMin: .55,
    aMax: .95,
    px: 1.20,
    spd: 1.45
  }];

  /* 主题主色（#rrggbb / rgb()）→ [r,g,b]，供萤火取色 */
  function hexToRgb(str) {
    var s = String(str == null ? '' : str).trim();
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      var h = m[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var n = parseInt(h, 16);
      return [n >> 16 & 255, n >> 8 & 255, n & 255];
    }
    m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(s);
    if (m) return [Number(m[1]) | 0, Number(m[2]) | 0, Number(m[3]) | 0];
    return [232, 201, 154];
  }
  function readCfg() {
    var bg = themeBackground();
    var s = bg.stars || {};
    starCfg = {
      enabled: bgLayerOn('stars', bg.stars),
      color: s.color || [232, 220, 192],
      count: s.count !== undefined ? s.count : 220,
      speed: s.speed !== undefined ? s.speed : 1,
      shootingStars: s.shootingStars !== false,
      shootingInterval: s.shootingInterval || [9000, 15000]
    };
    var d = bg.dust || {};
    dustCfg = {
      enabled: bgLayerOn('dust', bg.dust),
      color: d.color || starCfg.color,
      count: d.count !== undefined ? d.count : 60,
      size: d.size !== undefined ? d.size : 1.6,
      speed: d.speed !== undefined ? d.speed : 0.5
    };

    /* v1.8 · B2 萤火：true | { enabled:true, count:6, color:[r,g,b] } */
    var f = bg.fireflies;
    var flyRaw = f === true ? {
      enabled: true
    } : f; // true = 用默认参数
    flyCfg = {
      on: bgLayerOn('fireflies', flyRaw),
      count: Math.min(8, Math.max(3, Number(f && f.count || 6))),
      color: f && f.color ? f.color : null
    };
  }
  function buildStars() {
    DPR = getDPR();
    readCfg();
    if (!starCfg.enabled && !dustCfg.enabled && !flyCfg.on) {
      cvs.style.display = 'none';
      stars = [];
      dust = [];
      flies = [];
      _buildSig = ''; /* 清空签名，下次重新启用时必定重建 */
      return;
    }
    cvs.style.display = '';
    /* v4.9.9 · 幂等：给 canvas.width/height 赋值会清空整张画布并重建 GPU 纹理。
       移动端地址栏伸缩会高频触发 resize，若每次都重设，星空每帧被清空重绘 ——
       肉眼就是「整屏闪一下、星星全换位置」。只有尺寸真变了才重设位图。 */
    var nw = Math.floor(innerWidth * DPR);
    var nh = Math.floor(innerHeight * DPR);
    var widthChanged = !W || !H || cvs.width !== nw;
    if (widthChanged) {
      W = cvs.width = nw;
      H = cvs.height = nh;
    }
    /* 只有高度变了（地址栏伸缩）：不重设位图 —— 赋值会清空画布。
       只更新 CSS 尺寸，星空被轻微拉伸（<10%），随机点肉眼不可辨。 */
    /* CSS 尺寸始终跟随视口（位图不重设 → 仅轻微拉伸；星空为随机点，不可辨） */
    cvs.style.width = innerWidth + 'px';
    cvs.style.height = innerHeight + 'px';

    /* v4.9.9 · 配置签名：主题切换会调 applyTheme → rebuildStars，
       若尺寸（宽度）与星空参数都没变就**不重排星点**。否则每次换主题
       星星全部换位置，视觉上就是「星空闪一下、星星跳了一批」。 */
    var _sig = [nw, DPR, starCfg.enabled, starCfg.count, String(starCfg.color), starCfg.speed, starCfg.shootingStars, dustCfg.enabled, dustCfg.count, flyCfg.on].join('|');
    if (!widthChanged && _sig === _buildSig) {
      return;
    }
    _buildSig = _sig;
    var scale = Math.min(1.4, Math.max(0.5, innerWidth * innerHeight / (1440 * 900)));

    /* B1：星点总数与 v1.7 一致（只分层，不加量） */
    stars = [];
    if (starCfg.enabled) {
      var total = Math.max(30, Math.floor(starCfg.count * scale));
      var placed = 0;
      STAR_LAYERS.forEach(function (L, li) {
        var isLast = li === STAR_LAYERS.length - 1;
        var n = isLast ? total - placed : Math.round(total * L.share);
        placed += n;
        for (var i = 0; i < n; i++) {
          /* B1b：半径与亮度都走幂律 —— 80% 落在最小档（少数亮星 + 大量微尘） */
          var q = Math.random();
          stars.push({
            L: L,
            x: Math.random() * W,
            y: Math.random() * H,
            r: (L.rBase + L.rSpan * Math.pow(q, L.rPow)) * DPR,
            a: L.aMin + (L.aMax - L.aMin) * Math.pow(q, 1.6),
            phase: Math.random() * Math.PI * 2,
            speed: (0.4 + Math.random() * 1.4) * starCfg.speed * L.spd,
            dx: (Math.random() - 0.5) * 0.045 * DPR * L.spd,
            dy: (Math.random() - 0.5) * 0.035 * DPR * L.spd
          });
        }
      });
    }
    dust = [];
    if (dustCfg.enabled) {
      var dcount = Math.max(12, Math.floor(dustCfg.count * scale));
      for (var i = 0; i < dcount; i++) {
        var depth = Math.random();
        dust.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: (0.6 + depth * dustCfg.size) * DPR,
          a: 0.05 + depth * 0.16,
          phase: Math.random() * Math.PI * 2,
          speed: (0.15 + Math.random() * 0.5) * dustCfg.speed,
          dx: (Math.random() - 0.5) * 0.10 * DPR,
          dy: (-0.02 - Math.random() * 0.05) * DPR
        });
      }
    }

    /* B2：萤火（≤8，画在同一个 Canvas 里 —— 不新增 rAF / Canvas） */
    flies = [];
    if (flyCfg.on) {
      var theme = CFG && CFG.themes && CFG.themes[currentThemeId] || {};
      var accent = hexToRgb((theme.colors || {}).accent || '#e8c99a');
      for (var _i = 0; _i < flyCfg.count; _i++) {
        flies.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: (1.1 + Math.random() * 1.4) * DPR,
          phase: Math.random() * Math.PI * 2,
          period: 3000 + Math.random() * 3000,
          // 呼吸 3–6s（各自错峰）
          ampX: (6 + Math.random() * 14) * DPR,
          ampY: (4 + Math.random() * 10) * DPR,
          drift: (0.02 + Math.random() * 0.05) * DPR,
          base: 0.30 + Math.random() * 0.30,
          color: flyCfg.color || accent
        });
      }
    }
  }
  var shootingStar = null;
  var lastShot = 0;
  function scheduleShoot(t) {
    var _starCfg$shootingInte = _slicedToArray(starCfg.shootingInterval, 2),
      minD = _starCfg$shootingInte[0],
      maxD = _starCfg$shootingInte[1];
    return t - lastShot > minD + Math.random() * (maxD - minD);
  }
  var lastT = 0;
  function tick(t) {
    if (document.hidden) {
      lastT = 0;
      return;
    } // 后台 / 锁屏：一帧都不画
    /* v3.5 · 帧率无关步进
       ---------------------------------------------------------
       原来所有位移都是「每帧走一步」：60Hz 下正常，一旦屏幕是 90/120Hz，
       同样的 dx 每帧都加一次 → 星空流速、流星寿命全部按刷新率翻倍。
       这就是「为什么不能直接开 120 档」的真正原因：不是渲染撑不住，
       而是动画本身写死了 60 帧的假设。
       这里把 dt 归一化到 16.667ms：60Hz 下 k≈1（行为与 v3.4 完全一致），
       120Hz 下 k≈0.5，速度不变。上限 3 防止切后台回来一帧跳太远。 */
    var raw = lastT ? t - lastT : 16.667;
    lastT = t;
    var k = Math.max(0, Math.min(3, raw / 16.667));
    ctx.clearRect(0, 0, W, H);
    var inten = bgIntensity();
    var dim = typeof window.__ngStarDim === 'number' ? window.__ngStarDim : 1;
    var _starCfg$color = _slicedToArray(starCfg.color, 3),
      cr = _starCfg$color[0],
      cg = _starCfg$color[1],
      cb = _starCfg$color[2];
    var _dustCfg$color = _slicedToArray(dustCfg.color, 3),
      dr = _dustCfg$color[0],
      dg = _dustCfg$color[1],
      db = _dustCfg$color[2];

    /* B1：指针视差只加在「绘制坐标」上，不改 s.x/s.y（避免边界抖动累积） */
    var pt = window.NGMotion && window.NGMotion.pointer ? window.NGMotion.pointer() : {
      x: 0,
      y: 0
    };

    /* 浮尘：星空之下的柔缓尘埃
       —— 颜色串每帧只拼一次，逐点只改 globalAlpha：
          旧写法每个点都要生成一条 rgba 字符串，一帧几百次分配 = 持续 GC 抖动 */
    if (dust.length) {
      ctx.fillStyle = 'rgb(' + dr + ',' + dg + ',' + db + ')';
      for (var _i2 = 0, _dust = dust; _i2 < _dust.length; _i2++) {
        var p = _dust[_i2];
        var tw = Math.sin(t * 0.0004 * p.speed + p.phase) * 0.5 + 0.5;
        ctx.globalAlpha = p.a * (0.3 + tw * 0.7) * inten * dim;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        p.x += p.dx * k;
        p.y += p.dy * k;
        if (p.y < -14) {
          p.y = H + 14;
          p.x = Math.random() * W;
        }
        if (p.x < -14) p.x = W + 14;
        if (p.x > W + 14) p.x = -14;
      }
    }
    if (stars.length) {
      ctx.fillStyle = 'rgb(' + cr + ',' + cg + ',' + cb + ')';
      for (var _i3 = 0, _stars = stars; _i3 < _stars.length; _i3++) {
        var s = _stars[_i3];
        var L = s.L || STAR_LAYERS[0];
        var _tw = Math.sin(t * 0.0009 * s.speed + s.phase) * 0.5 + 0.5;
        ctx.globalAlpha = s.a * (0.42 + _tw * 0.58) * inten * dim;
        var ox = pt.x * 14 * L.px * DPR;
        var oy = pt.y * 10 * L.px * DPR;
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fill();
        s.x += s.dx * k;
        s.y += s.dy * k;
        if (s.x < -10) s.x = W + 10;
        if (s.x > W + 10) s.x = -10;
        if (s.y < -10) s.y = H + 10;
        if (s.y > H + 10) s.y = -10;
      }
    }

    /* B2：萤火 —— 原点 + 正弦漂移；alpha 按各自周期呼吸（reduced-motion 下不呼吸） */
    if (flies.length) {
      var breathe = !(window.NGMotion && window.NGMotion.reduce);
      for (var _i4 = 0, _flies = flies; _i4 < _flies.length; _i4++) {
        var f = _flies[_i4];
        var ph = t % f.period / f.period * Math.PI * 2 + f.phase;
        var x = f.x + Math.sin(ph) * f.ampX + f.drift * Math.sin(t * 0.0002 + f.phase) * 12;
        var y = f.y + Math.cos(ph * 0.83) * f.ampY;
        var a = f.base * (breathe ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ph)) : 1);
        var _f$color = _slicedToArray(f.color, 3),
          fr = _f$color[0],
          fg = _f$color[1],
          fb = _f$color[2];
        ctx.fillStyle = 'rgba(' + fr + ',' + fg + ',' + fb + ',' + (a * inten * dim).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x, y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (stars.length && starCfg.shootingStars && scheduleShoot(t)) {
      lastShot = t;
      shootingStar = {
        x: Math.random() * W * 0.7,
        y: Math.random() * H * 0.4,
        vx: (1.6 + Math.random() * 0.8) * DPR,
        vy: (0.9 + Math.random() * 0.6) * DPR,
        life: 1
      };
    }
    if (shootingStar && stars.length) {
      var _s = shootingStar;
      var grad = ctx.createLinearGradient(_s.x, _s.y, _s.x - _s.vx * 60, _s.y - _s.vy * 60);
      grad.addColorStop(0, "rgba(".concat(cr, ",").concat(cg, ",").concat(cb, ",").concat((_s.life * 0.85 * inten * dim).toFixed(3), ")"));
      grad.addColorStop(1, "rgba(".concat(cr, ",").concat(cg, ",").concat(cb, ",0)"));
      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.4 * DPR;
      ctx.lineCap = 'round';
      ctx.moveTo(_s.x, _s.y);
      ctx.lineTo(_s.x - _s.vx * 60, _s.y - _s.vy * 60);
      ctx.stroke();
      _s.x += _s.vx * k;
      _s.y += _s.vy * k;
      _s.life -= 0.006 * k;
      if (_s.life <= 0) shootingStar = null;
    }
  }

  /* 帧源统一：有 GSAP 时挂在 gsap.ticker 上，全站只跑一个 rAF；
     没有 GSAP 时 MO.ticker 自己退化成 requestAnimationFrame */
  var staticDrawn = false;
  /* v4.9.9 · 地址栏伸缩只改高度、不改宽度：这类 resize 不重建星空。
     原来直接 addEventListener('resize', buildStars)，手机滚动时地址栏每动
     1px 就重建一次 —— 重设 canvas 尺寸（清空）+ 全部星点重新随机，
     就是「星空闪一下、星星换了位置」。只有宽度变化（转屏/分屏）才重建，
     并加 180ms 防抖合并连续事件。 */
  var _rsW = window.innerWidth,
    _rsT = 0;
  window.addEventListener('resize', function () {
    var w = window.innerWidth;
    if (w === _rsW) return;
    _rsW = w;
    clearTimeout(_rsT);
    _rsT = setTimeout(buildStars, 180);
  });
  window.rebuildStars = buildStars;
  /* QA / 诊断用：只读快照（星点数 / 萤火数 / 分层计数），不参与渲染 */
  window.__ngStarDebug = function () {
    var byLayer = {
      far: 0,
      mid: 0,
      near: 0
    };
    stars.forEach(function (s) {
      if (s.L && byLayer[s.L.id] !== undefined) byLayer[s.L.id]++;
    });
    return {
      total: stars.length,
      flies: flies.length,
      dust: dust.length,
      byLayer: byLayer,
      dpr: DPR
    };
  };
  buildStars();
  /* v4.9.9 · 画布不可见时（mono 档把 #bg display:none，或页面被隐藏）
     立刻停掉每帧 clear+重绘。实测 mono 档仍在每帧出图 2.8s/3s ——
     虽然看不见，但 GPU 纹理与合成预算照吃，还会和可见层抢资源。 */
  var _cvVisible = true;
  function syncCvVisible() {
    try {
      _cvVisible = cvs.getClientRects().length > 0 && getComputedStyle(cvs).display !== 'none';
      /* v4.9.10 · visibility 也算不可见：面板打开（ng-cover）会把 #bg
         visibility:hidden —— 面板不透明、星空一个像素都看不见，但 canvas
         之前仍在每帧 clear+draw+上传纹理。实测面板开着静置时 UpdateLayer
         670 次/秒、Commit 55 次/秒，几乎全是 canvas 在动 —— 弱 GPU 上
         这些帧预算全被抢走，面板/轮盘一交互就闪。checkVisibility 会沿
         祖先链查 visibility（Chromium 105+；不支持则维持原判定）。
         游戏页正文透明、星空可见 → checkVisibility 为真，照常绘制。 */
      if (_cvVisible && cvs.checkVisibility) {
        _cvVisible = cvs.checkVisibility();
      }
    } catch (e) {
      _cvVisible = true;
    }
  }
  try {
    new MutationObserver(function () {
      syncCvVisible();
      if (getDPR() !== DPR && _cvVisible) buildStars();
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-render', 'class']
    });
  } catch (e) {}
  document.addEventListener('visibilitychange', function () {
    syncCvVisible();
    if (!document.hidden && _cvVisible) staticDrawn = false;
  }, {
    passive: true
  });
  var _lastStableDraw = 0;
  MO.ticker(function (t) {
    /* v3.2 / v15：开屏或全屏面板覆盖期间不画星空，防止老 WebView 丢层闪屏 */
    var cl = document.documentElement.classList;
    if (cl.contains('splash-hold') || cl.contains('ng-cover') || cl.contains('ng-deck')) return;
    if (!_cvVisible) return; /* v4.9.9 · 不可见即停绘 */
    if (MO.reduce) {
      // 减弱动态：只落一帧静态星空，不再逐帧刷
      if (staticDrawn) return;
      staticDrawn = true;
    }
    /* v16.1 · 防闪稳帧模式 / 低帧率保护下：星空限频 25fps (40ms) + DPR=1，进一步降低低端 GPU 填充压力 */
    if (cl.contains('ng-stable') || cl.contains('ngat-fps-lite')) {
      if (_lastStableDraw && t - _lastStableDraw < 40) return;
      _lastStableDraw = t;
    }
    tick(t);
  });
})();
var _origApplyTheme = applyTheme;
applyTheme = function applyTheme(theme, opts) {
  _origApplyTheme(theme, opts);
  if (typeof window.rebuildStars === 'function') {
    try {
      window.rebuildStars();
    } catch (e) {}
  }
};
boot();
