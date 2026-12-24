/* =========================================================
   夜莺 · WebGL 背景（高版本内核）  js/core/11-webgl.js
   ---------------------------------------------------------
   一句话：手机端不再用「六个全屏 DOM 层 + 混合模式」画背景，
   改成一张 WebGL2 画布一次画完。低版本内核一行都不执行。

   两条路线怎么分（这正是本模块存在的理由）
     · 高版本内核：WebGL2 可用、不是软件渲染、机型档位够
       → 底色 / 环境光 / 流光 / 雾 / 极光 / 辉光 / 噪点 / 暗角
         全部进 shader；DOM 层收起，合成器只剩「一块不动的画布」。

   v5.2 背景改版（只动 shader，不动任何 DOM / 配色接口）
     · 天幕：低频噪声压出「云厚云薄」，四角真正暗下去，不再是一层平渐变
     · 光源：主题的 --atmo-glow 位置变成有核有晕的月光，带三条极淡光柱
     · 云影：夜里云是遮光的（压暗），只在边缘补一点月光，避免洗白
     · 雨幕：纯 hash 的竖列细线，远近两层；从画面上缘淡入，随氛围给量
             （rain 满 / mist 0.8 / deep 0.85 / lamp 0.22 / paper 0.18）
     · 地平线：底部一条极淡暖雾 + 收暗，把视线留在标题
     · 开关：背景层配置 background.rain = { enabled:false, amount:0.5 }；
             QA 可用 ?rain=0 / ?rain=2
     · 低版本内核：没有 WebGL2、软件渲染、或玩家手动关掉
       → 立刻退回原来的 CSS 氛围层（v5.0 的画法，一行不改）。

   切换是运行时可见的：
     · 设置 › 画面 › 背景引擎：自动 / WebGL / 兼容
     · 地址栏 ?gl=1 强制 WebGL（QA 用）、?gl=0 强制兼容
     · localStorage('ng.gl') 记住选择

   稳定性约定
     · 先画第一帧，再加 html.ng-gl —— 不会先黑一下再亮
     · 面板打开 / 开屏 / 切后台 → 暂停绘制（后台零 rAF 开销）
     · 上下文丢失 → 自动摘层、回到 CSS 路线，并写一条诊断记录
     · 连续掉帧 → DPR 1.5 → 1.25 → 1.0 自适应，不砍动效
   ========================================================= */
(function (global) {
  'use strict';

  var doc = global.document;
  var KEY = 'ng.gl';
  var canvas = null, gl = null;
  var prog = null, vbo = null, uni = {};
  var active = false, tried = false, failedReason = '';
  var ready = false;              /* 第一帧是否已经画出来 */
  var colorsReady = false;        /* 颜色 uniform 是否已经写过（避免先摘层后黑屏） */
  var lastDraw = 0, flowMix = 0, flowTarget = 0;
  var reduce = false, soft = false;
  var dprCap = 1.0, dprLevels = [1.0, 0.85, 0.75], dprIdx = 0;
  var lastW = 0, lastH = 0, lastDpr = 0;
  var frameCount = 0, slowCount = 0, lastTs = 0, lastPaintTs = 0;
  var tickerOff = null;
  var pref = 'auto';
  var lastRoute = '';
  var state = { mode: 'off', reason: 'init', renderer: '', version: 'WebGL2' };
  var scene = { title: true };
  /* v12 · 手机版 Living 层：css/07-living.css 里那几层（光雾呼吸、浮尘/雨/雪、
     边缘色温、氧气心跳、标题呼吸）按原参数搬进同一个 shader —— 合成器上始终只有一张画布。
     桌面版不走这里，仍读 css/07-living.css。 */
  var v12 = {
    fog: 0, dust: 0, weather: 0, reduce: 0,
    edge: [0, 0, 0, 0],            /* rgb 0..1, a */
    wg: [0.90, 0.62, 0.50, 1.10],  /* rx, ry, cx, cy */
    ws: [0.68, 0, 0, 0],           /* stop, opacity, oxyPeriod, flags */
    gold: [0.91, 0.79, 0.60],
    acc: [0.91, 0.79, 0.60],
    px: [0.001, 0.001]             /* 1/cssW, 1/cssH */
  };
  var lastRefresh = 0;

  /* ---------------- 偏好 / 能力 ---------------- */
  function readPref() {
    var q = '';
    try { q = location.search || ''; } catch (e) {}
    var m = /[?&]gl=(1|0|on|off|auto)\b/.exec(q);
    if (m) {
      return (m[1] === '1' || m[1] === 'on') ? 'on'
           : (m[1] === '0' || m[1] === 'off') ? 'off' : 'auto';
    }
    try {
      var v = localStorage.getItem(KEY) || '';
      if (v === 'on' || v === 'off' || v === 'auto') return v;
    } catch (e) {}
    return 'auto';
  }

  function writePref(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  function forcedOn() {
    try { return /[?&]gl=(1|on)\b/.test(location.search || ''); } catch (e) { return false; }
  }

  function kernel() {
    var ua = '';
    try { ua = navigator.userAgent || ''; } catch (e) {}
    var m = /(?:Chrome|Chromium)\/(\d+(?:\.\d+)?)/.exec(ua);
    if (m && !/Edg\//.test(ua) && !/OPR\//.test(ua)) return { name: 'chromium', ver: parseFloat(m[1]) };
    m = /Edg\/(\d+(?:\.\d+)?)/.exec(ua);
    if (m) return { name: 'chromium', ver: parseFloat(m[1]) };
    m = /OPR\/(\d+(?:\.\d+)?)/.exec(ua);
    if (m) return { name: 'chromium', ver: parseFloat(m[1]) };
    m = /Version\/(\d+(?:\.\d+)?).*Safari/.exec(ua);
    if (m) return { name: 'safari', ver: parseFloat(m[1]) };
    m = /Firefox\/(\d+(?:\.\d+)?)/.exec(ua);
    if (m) return { name: 'firefox', ver: parseFloat(m[1]) };
    return { name: 'other', ver: 0 };
  }

  /* 高版本内核线：低于这些版本不冒险开 WebGL，直接走 CSS 兼容路线 */
  function highKernel() {
    var k = kernel();
    if (k.name === 'chromium') return k.ver >= 100;
    if (k.name === 'safari')   return k.ver >= 16.4;
    if (k.name === 'firefox')  return k.ver >= 110;
    return true;                     /* 其它内核：只靠 WebGL2 + 非软件渲染判断 */
  }

  function isMobileRoute() {
    try { return doc.documentElement.getAttribute('data-render') === 'mobile'; } catch (e) { return false; }
  }
  function isMono() {
    try { return doc.documentElement.getAttribute('data-render') === 'mono'; } catch (e) { return false; }
  }
  function isHiddenByUi() {
    var cl = doc.documentElement.classList;
    if (doc.hidden || cl.contains('splash-hold') || cl.contains('ng-cover') || cl.contains('ng-deck')) return true;
    var at = doc.getElementById('ngatHost');
    if (at && at.classList.contains('on')) return true;
    var lx = doc.getElementById('nglxHost');
    if (lx && lx.classList.contains('on')) return true;
    return false;
  }

  /* ---------------- 颜色解析（CSS 变量 → [r,g,b,a] 0..1） ---------------- */
  function parseColor(str) {
    var s = String(str == null ? '' : str).trim();
    if (!s || s === 'transparent' || s === 'none') return [0, 0, 0, 0];
    var m = /^#([0-9a-f]{3,8})$/i.exec(s);
    if (m) {
      var h = m[1];
      if (h.length === 3 || h.length === 4) {
        h = h.split('').map(function (c) { return c + c; }).join('');
      }
      var n = parseInt(h.slice(0, 6), 16);
      var a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
      return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a];
    }
    m = /^rgba?\(\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i.exec(s);
    if (m) {
      function ch(v) {
        if (v == null) return 0;
        if (v.indexOf('%') >= 0) return parseFloat(v) / 100;
        return parseFloat(v) / 255;
      }
      var al = m[4] == null ? 1 : (m[4].indexOf('%') >= 0 ? parseFloat(m[4]) / 100 : parseFloat(m[4]));
      return [ch(m[1]), ch(m[2]), ch(m[3]), Math.max(0, Math.min(1, al))];
    }
    return null;
  }

  function cssVar(cs, name, fallback) {
    var v = '';
    try { v = cs.getPropertyValue(name).trim(); } catch (e) {}
    var c = v ? parseColor(v) : null;
    return c || fallback;
  }
  function cssPct(cs, name, fallback) {
    var v = '';
    try { v = cs.getPropertyValue(name).trim(); } catch (e) {}
    if (!v) return fallback;
    if (v.indexOf('%') >= 0) return Math.max(0, Math.min(1, parseFloat(v) / 100));
    var n = parseFloat(v);
    return isFinite(n) ? Math.max(0, Math.min(1, n)) : fallback;
  }
  function cssNum(cs, name, fallback) {
    var v = '';
    try { v = cs.getPropertyValue(name).trim(); } catch (e) {}
    var n = parseFloat(v);
    return isFinite(n) ? n : fallback;
  }

  function accentColor(cs) {
    return cssVar(cs, '--gold', [0.91, 0.79, 0.60, 1]);
  }
  function withAlpha(c, a) { return [c[0], c[1], c[2], a]; }
  function blendToward(c, t, target) {
    return [
      c[0] + (target[0] - c[0]) * t,
      c[1] + (target[1] - c[1]) * t,
      c[2] + (target[2] - c[2]) * t,
      c[3]
    ];
  }

  /* ---------------- 主题数据（全部来自运行时已有的对象 / CSS 变量） ---------------- */
  function themeCfg() {
    try {
      if (typeof themeBackground === 'function') return themeBackground() || {};
    } catch (e) {}
    return {};
  }
  function layerOn(id, cfg) {
    try { if (typeof bgLayerOn === 'function') return !!bgLayerOn(id, cfg); } catch (e) {}
    if (!cfg) return id === 'stars' || id === 'fog' || id === 'vignette';
    return cfg.enabled !== false;
  }
  function intensity() {
    try { if (typeof bgIntensity === 'function') return bgIntensity(); } catch (e) {}
    return 1;
  }
  function flowPref() {
    try { if (global.NGAtmos && NGAtmos.flowPref) return NGAtmos.flowPref(); } catch (e) {}
    return 'full';
  }
  function flowFactor() {
    var f = flowPref();
    return f === 'off' ? 0 : (f === 'soft' ? 0.4 : 1);
  }

  function parsePos(cfg, dx, dy) {
    function one(v, d) {
      if (v == null) return d;
      var s = String(v);
      if (s.indexOf('%') >= 0) return Math.max(0, Math.min(1.35, parseFloat(s) / 100));
      var n = parseFloat(s);
      return isFinite(n) ? Math.max(0, Math.min(1.35, n / 100)) : d;
    }
    return [one(cfg && cfg.x, dx), one(cfg && cfg.y, dy)];
  }

  /* 把一层配置里的 size（'42%'）转成半径（0..1.2） */
  function parseSize(v, d) {
    if (v == null) return d;
    var s = String(v);
    if (s.indexOf('%') >= 0) return Math.max(0.05, Math.min(1.6, parseFloat(s) / 100));
    var n = parseFloat(s);
    return isFinite(n) ? Math.max(0.05, Math.min(1.6, n / 100)) : d;
  }

  /* ---------------- GL 初始化 ---------------- */
  var VS = [
    '#version 300 es',
    'in vec2 aPos;',
    'out vec2 vUv;',
    'void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FS = [
    '#version 300 es',
    'precision highp float;',
    'precision mediump sampler2D;',
    'in vec2 vUv;',
    'out vec4 outColor;',
    'uniform vec2 uRes;',
    'uniform float uAspect;',
    'uniform float uTime;',
    'uniform float uInten;',
    'uniform float uFlowMix;',
    'uniform float uTitle;',
    'uniform float uQuality;',
    'uniform float uRainAmt;',
    'uniform float uMoonAmt;',
    'uniform float uCloudAmt;',
    'uniform float uShaftAmt;',
    'uniform float uStarAmt;',
    'uniform float uSnowAmt;',
    'uniform float uDustAmt;',
    'uniform float uNebAmt;',
    'uniform float uTwinkle;',
    'uniform float uAurScene;',
    'uniform vec4 uV12A;',      /* fog, dust, weather, reduce */
    'uniform vec4 uV12Edge;',   /* rgb, alpha */
    'uniform vec4 uV12WG;',     /* rx, ry, cx, cy */
    'uniform vec4 uV12WS;',     /* stop, opacity, oxyPeriod, flags */
    'uniform vec3 uV12Gold;',
    'uniform vec3 uV12Acc;',      /* 尘埃阴影色 = --accent-a22，不是 --gold */
    'uniform vec2 uV12Px;',      /* 1/CSS 宽、1/CSS 高：把 CSS 像素换算成 uv */
    '',
    'uniform vec3 uTop, uMid, uBot;',
    'uniform vec4 uAmbA, uAmbB;',
    'uniform vec4 uAtmoGlow;',
    'uniform vec2 uAtmoGlowPos;',
    'uniform float uAtmoGlowSize;',
    '',
    'uniform vec4 uFlowA, uFlowB, uFlowC, uFlowBand;',
    'uniform float uFlowOn;',
    '',
    'uniform vec4 uFogA, uFogB, uFogC;',
    'uniform vec3 uFogPA, uFogPB, uFogPC;',
    'uniform float uFogOn;',
    '',
    'uniform vec4 uAurA, uAurB, uAurC;',
    'uniform float uAurOn;',
    '',
    'uniform vec4 uGlow;',
    'uniform vec2 uGlowPos;',
    'uniform float uGlowSize;',
    'uniform float uGlowAmt;',
    '',
    'uniform float uVig;',
    'uniform float uGrain;',
    'uniform float uSeed;',
    'uniform sampler2D uNoise;',
    '',
    '/* 噪声走纹理，不在片元里跑 fbm：三倍八度的 sin/hash 是移动 GPU 上',
    '   最贵的一段，换成两次纹理采样后同样的雾感，开销降到零头。 */',
    'float blob(vec2 uv, vec2 c, float r, float aspect){',
    '  vec2 d = (uv - c) * vec2(aspect, 1.0);',
    '  float x = length(d) / max(0.001, r);',
    '  return smoothstep(1.0, 0.05, x);',
    '}',
    'vec3 screen(vec3 base, vec3 add){ return 1.0 - (1.0 - base) * (1.0 - add); }',
    'float diagBand(vec2 uv, float ang, float center, float width, float fade, float t){',
    '  vec2 d = uv - 0.5;',
    '  float s = sin(ang), c = cos(ang);',
    '  float along = d.x * s + d.y * c;',
    '  float across = d.x * c - d.y * s;',
    '  float band = smoothstep(width, 0.0, abs(along - center - 0.035 * sin(t * 0.07 + center * 8.0)));',
    '  return band * smoothstep(fade, 0.1, abs(across));',
    '}',
    '',
    '/* 整数散列：雨脚要按「列 / 格」取随机相位，纹理噪声给不了这种结构。',
    '   坐标先用 0.1031 折叠，避免大数在 fp32 里丢精度。 */',
    'float hash11(float p){',
    '  p = fract(p * 0.1031);',
    '  p *= p + 33.33;',
    '  p *= p + p;',
    '  return fract(p);',
    '}',
    'float hash21(vec2 p){',
    '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.x + p3.y) * p3.z);',
    '}',
    '',
    '/* 云：一次域扭曲 + 两次取样，比纯渐变多层灰，又不像 fbm 那样贵。',
    '   低画质档省掉第二层取样，用第一层顶上。 */',
    'float cloudField(vec2 uv, float t){',
    '  float w = texture(uNoise, uv * 0.21 + vec2(t * 0.0013, -t * 0.0009)).b;',
    '  vec2 q = uv + (w - 0.5) * vec2(0.34, 0.20);',
    '  float a = texture(uNoise, q * 0.50 + vec2(t * 0.0040, t * 0.0015)).r;',
    '  if (uQuality < 0.55) return a;',
    '  float b = texture(uNoise, q * 1.12 - vec2(t * 0.0026, -t * 0.0020)).b;',
    '  return a * 0.62 + b * 0.38;',
    '}',
    '',
    '/* 雨脚：把屏幕切成若干竖列，每列一条细长虚线，随机相位 / 长度 / 亮度。',
    '   纯 hash、不用纹理，所以不会有平铺接缝；两层不同尺度叠出前后景。',
    '   cols 越大越细越远，speed 是每秒滚过的「段」数。 */',
    'float rainLayer(vec2 uv, float t, float cols, float speed, float slant, float seed, float thick){',
    '  vec2 p = vec2(uv.x + uv.y * slant, uv.y);',
    '  float x = p.x * cols;',
    '  float id = floor(x);',
    '  float fx = fract(x) - 0.5;',
    '  float h1 = hash11(id * 1.71 + seed);',
    '  float h2 = hash11(id * 3.11 + seed + 5.0);',
    '  float h3 = hash11(id * 5.37 + seed + 11.0);',
    '  if (h3 < 0.30) return 0.0;',
    '  float xoff = (h1 - 0.5) * 0.60;',
    '  float period = 5.0 + 5.0 * h2;',
    '  float y = uv.y * period - t * speed * (0.75 + 0.5 * h2) + h1 * 9.0;',
    '  float f = fract(y);',
    '  float len = 0.16 + 0.26 * h1;',
    '  float dash = smoothstep(0.0, 0.045, f) * smoothstep(len, len * 0.45, f);',
    '  float w = smoothstep(thick, 0.0, abs(fx - xoff));',
    '  return dash * w * (0.35 + 0.65 * h2);',
    '}',
    '',
    '/* 光柱：从光源出发的锥形柔带，沿长度方向用正弦轻微摆动，',
    '   再乘一层噪声做「云缝漏光」的断层感。 */',
    'float shaft(vec2 uv, vec2 src, float ang, float width, float t, float seed){',
    '  vec2 d = uv - src;',
    '  float c = cos(ang), s = sin(ang);',
    '  float along = d.x * c + d.y * s;',
    '  float across = -d.x * s + d.y * c;',
    '  float wob = sin(along * 6.5 + t * 0.15 + seed) * 0.013',
    '            + sin(along * 2.7 - t * 0.10 + seed * 2.0) * 0.020;',
    '  float a = smoothstep(width, 0.0, abs(across - wob));',
    '  a *= smoothstep(0.02, 0.30, along) * smoothstep(1.35, 0.45, along);',
    '  return a;',
    '}',
    '',
    '/* —— 星野（v5.3）—————————————————————————————',
    '   屏幕切格，只有少数格子有星；每颗星的相位 / 大小 / 闪烁频率都由',
    '   hash 决定。纯 hash 无循环，一次采样就能铺满全屏，比贴图省一次带宽。',
    '   twinkle=0 时完全静止（减弱动态档用）。 */',
    'float starField(vec2 uv, float t, float density, float seed, float twinkle){',
    '  vec2 p = vec2(uv.x * uAspect, uv.y) * density;',
    '  vec2 id = floor(p);',
    '  vec2 f = fract(p) - 0.5;',
    '  float h = hash21(id + seed);',
    '  if (h < 0.84) return 0.0;',
    '  vec2 off = vec2(hash21(id + 1.37), hash21(id + 2.71)) - 0.5;',
    '  float d = length(f - off * 0.62);',
    '  /* 星要「点」不是「球」：四次方把核心收到 1–2px，再留一点极淡的晕 */',
    '  float core = smoothstep(0.15, 0.0, d);',
    '  core *= core; core *= core;',
    '  float bloom = smoothstep(0.42, 0.0, d) * 0.10;',
    '  float tw = mix(1.0, 0.42 + 0.58 * sin(t * (0.45 + h * 2.2) + h * 47.0), twinkle);',
    '  return (core + bloom) * tw * (0.30 + 0.70 * h);',
    '}',
    '',
    '/* 银河：一条斜带，用两层低频噪声压出「尘带 + 亮带」，',
    '   不追求天文正确，只求深色天幕上有一条能看很久的浅河。 */',
    'float nebulaBand(vec2 uv, float t){',
    '  vec2 d = uv - 0.5;',
    '  float ang = 2.42;',
    '  float across = d.x * cos(ang) + d.y * sin(ang);',
    '  float band = smoothstep(0.38, 0.0, abs(across + 0.035));',
    '  float n1 = texture(uNoise, uv * vec2(0.55, 1.45) + vec2(t * 0.0016, 0.0)).r;',
    '  float n2 = texture(uNoise, uv * vec2(2.1, 3.4) - vec2(t * 0.0011, 0.0)).b;',
    '  float n = n1 * 0.62 + n2 * 0.38;',
    '  return band * smoothstep(0.26, 0.80, n);',
    '}',
    '',
    '/* 雪：同 rainLayer 的竖列结构，但落得慢、左右摆、像圆点。',
    '   两层不同密度叠出前后景。 */',
    'float snowLayer(vec2 uv, float t, float cols, float speed, float seed, float sz){',
    '  float x = uv.x * cols + sin(uv.y * 2.1 + t * 0.22 + seed) * 0.55;',
    '  float id = floor(x);',
    '  float fx = fract(x) - 0.5;',
    '  float h1 = hash11(id * 1.73 + seed);',
    '  float h2 = hash11(id * 3.19 + seed + 4.0);',
    '  if (hash11(id * 5.41 + seed + 9.0) < 0.42) return 0.0;',
    '  float xoff = (h1 - 0.5) * 0.70;',
    '  float period = 6.0 + 4.0 * h2;',
    '  float y = uv.y * period - t * speed * (0.55 + 0.45 * h1) + h2 * 8.0;',
    '  float f = fract(y);',
    '  float d = length(vec2((fx - xoff) * 1.05, (f - 0.5) * 0.62));',
    '  return smoothstep(sz * (0.7 + 0.6 * h1), 0.0, d) * (0.45 + 0.55 * h2);',
    '}',
    '',
    '/* 浮尘：极小的点，缓慢上浮，离光越近越亮 —— 灯下 / 旧纸场景的灵魂。',
    '   glowMask 由主函数按「到主光的距离」算好传进来。 */',
    'float moteLayer(vec2 uv, float t, float cols, float seed, float glowMask){',
    '  vec2 p = vec2(uv.x * uAspect, uv.y) * cols;',
    '  p.y += t * 0.030;',
    '  p.x += sin(t * 0.05 + seed) * 0.55;',
    '  vec2 id = floor(p);',
    '  vec2 f = fract(p) - 0.5;',
    '  float h = hash21(id + seed);',
    '  if (h < 0.58) return 0.0;',
    '  vec2 off = vec2(hash21(id + 1.9), hash21(id + 3.7)) - 0.5;',
    '  float d = length(f - off * 0.60);',
    '  float s = smoothstep(0.085, 0.0, d);',
    '  s *= s;',
    '  return s * (0.40 + 0.60 * h) * glowMask;',
    '}',
    '',
    '/* ---------- v12 · Living：与 css/07-living.css 的关键帧同参数 ---------- */',
    'float v12Ellipse(vec2 uv, vec2 c, vec2 r){',
    '  return length((uv - c) / max(r, vec2(0.0001)));',
    '}',
    '/* CSS 的 ease-in-out = cubic-bezier(.42,0,.58,1)：真的解一次 x(u)=t，不再用 smoothstep 糊。 */',
    'float v12Bezier(float t, float x1, float y1, float x2, float y2){',
    '  float u = clamp(t, 0.0, 1.0);',
    '  for (int i = 0; i < 5; i++){',
    '    float m = 1.0 - u;',
    '    float x = 3.0 * m * m * u * x1 + 3.0 * m * u * u * x2 + u * u * u;',
    '    float dx = 3.0 * m * m * x1 + 6.0 * m * u * (x2 - x1) + 3.0 * u * u * (1.0 - x2);',
    '    float den = (abs(dx) < 0.0001) ? 0.0001 : dx;',
    '    u = clamp(u - (x - clamp(t, 0.0, 1.0)) / den, 0.0, 1.0);',
    '  }',
    '  float m2 = 1.0 - u;',
    '  return 3.0 * m2 * m2 * u * y1 + 3.0 * m2 * u * u * y2 + u * u * u;',
    '}',
    'float v12Ease(float t){ return v12Bezier(clamp(t, 0.0, 1.0), 0.42, 0.0, 0.58, 1.0); }',
    'float v12Mix(float a, float b, float t){ return a + (b - a) * v12Ease(t); }',
    '/* 光雾呼吸：.18 → .34(48%) → .29(62%) → .18，15s */',
    'float v12Breath(float t){',
    '  float p = fract(t / 15.0);',
    '  if (p < 0.48) return v12Mix(0.18, 0.34, p / 0.48);',
    '  if (p < 0.62) return v12Mix(0.34, 0.29, (p - 0.48) / 0.14);',
    '  return v12Mix(0.29, 0.18, (p - 0.62) / 0.38);',
    '}',
    '/* 标题呼吸：.26 ↔ .43，9s */',
    'float v12Title(float t){',
    '  float p = fract(t / 9.0);',
    '  return (p < 0.5) ? v12Mix(0.26, 0.43, p / 0.5) : v12Mix(0.43, 0.26, (p - 0.5) / 0.5);',
    '}',
    '/* 氧气心跳：.24 → .62 → .30 → .48 → .24 */',
    'float v12Oxy(float t, float per){',
    '  float p = fract(t / max(per, 0.6));',
    '  if (p < 0.18) return v12Mix(0.24, 0.62, p / 0.18);',
    '  if (p < 0.34) return v12Mix(0.62, 0.30, (p - 0.18) / 0.16);',
    '  if (p < 0.48) return v12Mix(0.30, 0.48, (p - 0.34) / 0.14);',
    '  if (p < 0.70) return v12Mix(0.48, 0.24, (p - 0.48) / 0.22);',
    '  return 0.24;',
    '}',
    '',
    'void main(){',
    '  /* GL 的 vUv.y=0 在底部，CSS 渐变 / 坐标都以顶部为 0 —— 先翻过来，',
    '     否则所有光斑会上下颠倒（最明显的是暖色辉光跑到屏幕顶上）。 */',
    '  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);',
    '  float aspect = uAspect;',
    '  float t = uTime;',
    '  vec3 col;',
    '  if (uv.y < 0.48) col = mix(uTop, uMid, uv.y / 0.48);',
    '  else col = mix(uMid, uBot, (uv.y - 0.48) / 0.52);',
    '',
    '  /* 天幕本身不是均匀的：用一层很低频的噪声压出大片明暗，',
    '     这是「云厚云薄」的底层，比再加一层柔光更耐看，也不会洗白。 */',
    '  float body = texture(uNoise, uv * vec2(0.34, 0.52) + vec2(t * 0.0036, -t * 0.0019)).b;',
    '  col *= 0.945 + 0.10 * smoothstep(0.28, 0.82, body);',
    '  /* 底部收暗：菜单区压一档，视线自然留在标题上 */',
    '  col *= 1.0 - 0.16 * smoothstep(0.72, 1.02, uv.y);',
    '',
    '  /* 环境光：顶部冷、底部暖（与 body 的两层 radial-gradient 同构图） */',
    '  float dA = length((uv - vec2(0.5, -0.14)) * vec2(aspect, 1.0));',
    '  float ground = 1.0 - uTitle;',
    '  col = mix(col, uAmbA.rgb, uAmbA.a * 0.85 * smoothstep(0.64, 0.0, dA) * ground);',
    '  float dB = length((uv - vec2(0.5, 1.12)) * vec2(aspect, 1.0));',
    '  col = mix(col, uAmbB.rgb, uAmbB.a * 0.85 * smoothstep(0.68, 0.0, dB) * ground);',
    '',
    '  /* 氛围主光 */',
    '  float dG = length((uv - uAtmoGlowPos) * vec2(aspect, 1.0));',
    '  /* 主光收成「一团」而不是「一层纱」：平方衰减让四角真正暗下去，',
    '     中间保留一处呼吸感的微光，标题区才有明暗对比。 */',
    '  float gA = smoothstep(uAtmoGlowSize * 0.94, 0.0, dG);',
    '  col = mix(col, uAtmoGlow.rgb, uAtmoGlow.a * 0.40 * gA * gA * 1.10);',
    '',
    '  /* 标题屏的「入夜」程度：用流光那根已经做过缓动的值，',
    '     切正文时云 / 月 / 雨会一起淡下去，不会硬切。 */',
    '  float scene = uFlowMix;',
    '  /* 标题屏不再把雾 / 极光整段关掉，留一成八做纵深；正文页仍是原样 1.0 */',
    '  float atmo = 0.18 + 0.82 * ground;',
    '',
    '  /* 月：落在主题给的主光位置上（--atmo-gx/gy），有核有晕但不成「月盘」 */',
    '  vec2 moon = uAtmoGlowPos;',
    '  float dm = length((uv - moon) * vec2(aspect, 1.0));',
    '  float halo = smoothstep(0.52, 0.0, dm);',
    '  float core = smoothstep(0.070, 0.0, dm);',
    '  float moonAmt = scene * uInten * uMoonAmt;',
    '  /* v5.3：不再画「灯泡」式的硬核 —— 晕用四次方衰减铺开，核心只留一点温度 */',
    '  col = screen(col, uAtmoGlow.rgb * (pow(halo, 2.6) * 0.085 + core * core * 0.085) * moonAmt);',
    '',
    '  /* 光柱：三条不同宽度，只做「云缝里漏下来」的极淡一层 */',
    '  if (scene > 0.001 && uShaftAmt > 0.001){',
    '    float s1 = shaft(uv, moon, 1.16, 0.105, t, 0.0);',
    '    float s2 = shaft(uv, moon, 1.42, 0.055, t, 3.1);',
    '    float s3 = uQuality > 0.55 ? shaft(uv, moon, 0.88, 0.170, t, 7.7) : 0.0;',
    '    float sm = s1 * 0.55 + s2 * 0.40 + s3 * 0.85;',
    '    sm *= 0.72 + 0.28 * texture(uNoise, uv * 1.6 + vec2(0.0, t * 0.006)).r;',
    '    col = screen(col, uAtmoGlow.rgb * 0.050 * sm * uShaftAmt * scene * uInten);',
    '  }',
    '',
    '  /* 云：只压在上半屏，向下淡出，避免糊住标题与底部的字 */',
    '  if (scene > 0.001 && uCloudAmt > 0.001){',
    '    float cf = cloudField(uv * vec2(1.0, 1.25), t);',
    '    float cw = smoothstep(0.40, 0.86, cf) * smoothstep(1.06, 0.08, uv.y);',
    '    /* 夜里云是「遮光」的：先把底色压暗一档，只在边缘补一点月光，',
    '       这样不会像加了一层亮雾，也不会把深色底冲成灰青。 */',
    '    col *= 1.0 - min(0.24, 0.145 * uCloudAmt) * cw * scene;',
    '    col = screen(col, mix(uAmbA.rgb, uAtmoGlow.rgb, 0.55) * 0.026 * uCloudAmt * cw * scene * uInten);',
    '    /* 云缘：只在云最厚的那一圈补一点月光，云才有「形体」而不是一块脏 */',
    '    float rim = smoothstep(0.72, 0.97, cf) * smoothstep(1.02, 0.22, uv.y);',
    '    col = screen(col, uAtmoGlow.rgb * 0.020 * rim * scene * uInten);',
    '  }',
    '',
    '  /* 星野 · 银河（v5.3）：天空越靠下越淡，星点与尘带互不抢戏 */',
    '  if (uStarAmt > 0.001 || uNebAmt > 0.001){',
    '    float sky = smoothstep(1.04, 0.16, uv.y);',
    '    if (uNebAmt > 0.001){',
    '      float nb = nebulaBand(uv, t);',
    '      vec3 nebCol = mix(uAtmoGlow.rgb, vec3(0.62, 0.68, 0.96), 0.45);',
    '      col = screen(col, nebCol * 0.085 * nb * uNebAmt * sky * scene * uInten);',
    '    }',
    '    if (uStarAmt > 0.001){',
    '      float st = starField(uv, t, uQuality > 0.55 ? 26.0 : 18.0, 3.7, uTwinkle);',
    '      float st2 = uQuality > 0.55 ? starField(uv, t, 47.0, 11.3, uTwinkle) * 0.42 : 0.0;',
    '      vec3 starCol = mix(vec3(0.88, 0.92, 1.0), uAtmoGlow.rgb, 0.35);',
    '      col = screen(col, starCol * (st + st2) * 0.95 * uStarAmt * sky * scene * uInten);',
    '    }',
    '  }',
    '',
    '  /* 浮尘：灯下 / 旧纸场景的「空气感」，离主光越近越亮 */',
    '  if (uDustAmt > 0.001 && scene > 0.001){',
    '    float gm = 0.26 + 0.74 * smoothstep(0.95, 0.0, dG);',
    '    float d1 = moteLayer(uv, t, 24.0, 5.0, gm);',
    '    float d2 = uQuality > 0.55 ? moteLayer(uv, t, 38.0, 13.0, gm) * 0.62 : 0.0;',
    '    col = screen(col, mix(uAtmoGlow.rgb, vec3(1.0), 0.42) * 0.085 * (d1 + d2) * uDustAmt * scene * uInten);',
    '  }',
    '',

    '  /* 流光：三个柔光斑 + 一条斜光带（只在标题屏，随场景淡入淡出） */',
    '  if (uFlowOn > 0.001 && uFlowMix > 0.001){',
    '    float fm = uFlowMix * uFlowOn;',
    '    vec2 fa = vec2(0.15 + 0.05 * sin(t * 0.115), 0.10 + 0.04 * cos(t * 0.093));',
    '    vec2 fb = vec2(0.80 + 0.04 * cos(t * 0.081 + 1.3), 0.38 + 0.04 * sin(t * 0.067 + 0.4));',
    '    vec2 fc = vec2(0.49 + 0.04 * sin(t * 0.053 + 2.1), 0.88 + 0.03 * cos(t * 0.061 + 1.1));',
    '    col = mix(col, uFlowA.rgb, uFlowA.a * 0.62 * blob(uv, fa, 0.48, aspect) * fm);',
    '    col = mix(col, uFlowB.rgb, uFlowB.a * 0.62 * blob(uv, fb, 0.36, aspect) * fm);',
    '    col = mix(col, uFlowC.rgb, uFlowC.a * 0.62 * blob(uv, fc, 0.46, aspect) * fm);',
    '    float ang = 1.71 + 0.05 * sin(t * 0.041);',
    '    float band = diagBand(uv, ang, 0.02, 0.22, 0.86, t);',
    '    col = mix(col, uFlowBand.rgb, uFlowBand.a * 0.55 * band * fm * 1.35);',
    '  }',
    '',
    '  /* 雾：三层柔光斑，形状由 fbm 轻微扰动（替代原来的噪点 overlay） */',
    '  if (uFogOn > 0.001){',
    '    float n = texture(uNoise, uv * 1.55 + vec2(t * 0.0032, -t * 0.0024)).r;',
    '    if (uQuality > 0.55) n = n * 0.68 + texture(uNoise, uv * 3.1 - vec2(t * 0.0017, t * 0.0021)).b * 0.32;',
    '    float w = (n - 0.5) * 0.26;',
    '    float fa = smoothstep(1.0, 0.0, length((uv - uFogPA.xy) * vec2(aspect, 1.0)) / max(0.001, uFogPA.z) + w);',
    '    float fb = smoothstep(1.0, 0.0, length((uv - uFogPB.xy) * vec2(aspect, 1.0)) / max(0.001, uFogPB.z) - w * 0.6);',
    '    float fc = smoothstep(1.0, 0.0, length((uv - uFogPC.xy) * vec2(aspect, 1.0)) / max(0.001, uFogPC.z) + w * 0.4);',
    '    col = mix(col, uFogA.rgb, uFogA.a * 0.85 * fa * uFogOn * atmo);',
    '    col = mix(col, uFogB.rgb, uFogB.a * 0.85 * fb * uFogOn * atmo);',
    '    col = mix(col, uFogC.rgb, uFogC.a * 0.85 * fc * uFogOn * atmo);',
    '  }',
    '',
    '  /* 极光：三条斜向光带各自游移 */',
    '  if (uAurOn > 0.001){',
    '    float a1 = diagBand(uv, 2.01 + 0.05 * sin(t * 0.049), -0.06, 0.20, 0.86, t);',
    '    float a2 = diagBand(uv, 1.83 + 0.04 * cos(t * 0.043), 0.10, 0.17, 0.80, t);',
    '    float a3 = diagBand(uv, 2.18 + 0.05 * sin(t * 0.037 + 2.0), 0.24, 0.23, 0.92, t);',
    '    /* 星野场景的极光是主角，标题屏不能只给一成八的浓度 */',
    '    float au = max(atmo, 0.85 * uAurScene);',
    '    col = mix(col, uAurA.rgb, uAurA.a * 0.85 * a1 * uAurOn * au);',
    '    col = mix(col, uAurB.rgb, uAurB.a * 0.85 * a2 * uAurOn * au);',
    '    col = mix(col, uAurC.rgb, uAurC.a * 0.85 * a3 * uAurOn * au);',
    '  }',
    '',
    '  /* 地平线：很低的一条暖雾带，让上下两端不是同一种蓝，画面才有远近 */',
    '  float hz = smoothstep(0.30, 0.0, abs(uv.y - 0.90));',
    '  hz *= 0.55 + 0.45 * texture(uNoise, uv * 0.85 + vec2(t * 0.0022, 0.0)).b;',
    '  col = screen(col, uAmbB.rgb * 0.09 * hz * uInten);',
    '',
    '  /* 辉光：一处很慢的光源 */',
    '  if (uGlowAmt > 0.001){',
    '    float dg = length((uv - uGlowPos) * vec2(aspect, 1.0));',
    '    float g = smoothstep(uGlowSize, 0.0, dg);',
    '    col = screen(col, uGlow.rgb * uGlow.a * 0.85 * g * uGlowAmt * atmo);',
    '  }',
    '',
    '  /* 雪：慢、斜摆、圆点。落在雨之前，两者不会同时出现在一套场景里 */',
    '  if (uSnowAmt > 0.001 && scene > 0.001){',
    '    float sA = snowLayer(uv, t, 15.0, 0.30, 2.0, 0.055);',
    '    float sB = uQuality > 0.55 ? snowLayer(uv, t, 27.0, 0.46, 9.0, 0.040) : 0.0;',
    '    float s = sA * 0.55 + sB * 0.42;',
    '    s *= smoothstep(1.06, 0.10, uv.y);',
    '    col = screen(col, mix(uAmbA.rgb, vec3(1.0), 0.72) * 0.42 * s * uSnowAmt * scene * uInten);',
    '  }',
    '',
    '  /* 雨：远层细密、近层粗亮，斜着落。只落在标题屏，且从画面上缘淡入 */',
    '  if (uRainAmt > 0.001 && scene > 0.001){',
    '    float far = rainLayer(uv, t, 46.0, 0.30, 0.085, 1.0, 0.110);',
    '    float near = uQuality > 0.55 ? rainLayer(uv, t, 22.0, 0.55, 0.150, 7.0, 0.150) : 0.0;',
    '    float r = far * 0.30 + near * 0.52;',
    '    r *= smoothstep(0.02, 0.36, uv.y) * (0.55 + 0.45 * smoothstep(0.10, 0.70, uv.y));',
    '    vec3 rainCol = mix(uAmbA.rgb, vec3(1.0), 0.55);',
    '    col = screen(col, rainCol * 0.34 * r * uRainAmt * scene * uInten);',
    '  }',
    '',
    '  /* ---------- v12 · 手机版 Living：色温 / 光雾 / 浮尘（雨、雪同一批点） ---------- */',
    '  if (uV12WS.y > 0.001){',
    '    float fl = uV12WS.w;',
    '    bool isTitle = mod(fl, 2.0) > 0.5;',
    '    bool isOxy = mod(floor(fl / 2.0), 2.0) > 0.5;',
    '    bool isSil = mod(floor(fl / 4.0), 2.0) > 0.5;',
    '    float o = uV12WS.y;',
    '    if (isSil) o = 0.08;',
    '    if (isTitle) o = v12Title(uTime);',
    '    if (isOxy) o = v12Oxy(uTime, max(uV12WS.z, 0.6));',
    '    if (isOxy){',
    '      float m = clamp((v12Ellipse(uv, vec2(0.5), vec2(1.10, 0.88)) - 0.44) / 0.56, 0.0, 1.0);',
    '      col = mix(col, vec3(0.6118, 0.1882, 0.2039), m * o);',
    '    } else {',
    '      float m = 1.0 - clamp(v12Ellipse(uv, uV12WG.zw, uV12WG.xy) / max(uV12WS.x, 0.001), 0.0, 1.0);',
    '      col = mix(col, uV12Edge.rgb, m * uV12Edge.a * o);',
    '    }',
    '  }',
    '',
    '  if (uV12A.x > 0.5){',
    '    float v12b = (uV12A.w > 0.5) ? 0.24 : v12Breath(uTime);',
    '    float v12p = fract(uTime / 15.0);',
    '    float v12s = 1.0;',
    '    if (uV12A.w < 0.5){',
    '      if (v12p < 0.48)      v12s = v12Mix(1.0, 1.035, v12p / 0.48);',
    '      else if (v12p < 0.62) v12s = v12Mix(1.035, 1.025, (v12p - 0.48) / 0.14);',
    '      else                  v12s = v12Mix(1.025, 1.0, (v12p - 0.62) / 0.38);',
    '    }',
    '    vec2 e = vec2(0.5) + ((uv + vec2(0.12)) / 1.24 - vec2(0.5)) / v12s;',
    '    float m1 = 1.0 - clamp(v12Ellipse(e, vec2(0.28, 0.30), vec2(0.42, 0.36)) / 0.72, 0.0, 1.0);',
    '    float m2 = 1.0 - clamp(v12Ellipse(e, vec2(0.74, 0.70), vec2(0.38, 0.34)) / 0.72, 0.0, 1.0);',
    '    col = mix(col, uAmbA.rgb, uAmbA.a * m1 * v12b);',
    '    col = mix(col, uAmbB.rgb, uAmbB.a * m2 * v12b);',
    '  }',
    '',
    '  if (uV12A.y > 0.5 && uV12A.w < 0.5){',
    '    bool isRain = (uV12A.z > 0.5 && uV12A.z < 1.5);',
    '    bool isSnow = (uV12A.z > 1.5);',
    '    vec2 pt = uv * uRes;',
    '    float v12dpr = max(uRes.y * uV12Px.y, 0.5);',
    '    for (int i = 0; i < 10; i++){',
    '      float fi = float(i);',
    '      float bx = (6.0 + fi * 9.3) * 0.01;',
    '      float by = (18.0 + mod(fi * 17.0, 72.0)) * 0.01;',
    '      float sz = 1.0 + mod(fi, 3.0) * 0.6;',
    '      float dur = 16.0 + fi * 2.7;',
    '      float del = -fi * 3.1;',
    '      float ddx = (mod(fi, 2.0) > 0.5 ? 1.0 : -1.0) * (20.0 + fi * 3.0);',
    '      float p = fract((uTime + del) / dur);',
    '      float cx;',
    '      float cy;',
    '      float alpha;',
    '      float rPx;',
    '      if (isRain){',
    '        cx = bx + (-28.0) * p * uV12Px.x;',
    '        cy = by + (-30.0 + 290.0 * p) * uV12Px.y;',
    '        alpha = (p < 0.18) ? v12Mix(0.0, 0.10, p / 0.18)',
    '              : (p < 0.80 ? v12Mix(0.10, 0.06, (p - 0.18) / 0.62) : v12Mix(0.06, 0.0, (p - 0.80) / 0.20));',
    '        rPx = 9.0 * v12dpr;',
    '      } else {',
    '        float sc = 0.7 + 0.38 * p;',
    '        cx = bx + (ddx * p) * uV12Px.x;',
    '        cy = by + (18.0 - 138.0 * p) * uV12Px.y;',
    '        alpha = (p < 0.16) ? v12Mix(0.0, 0.22, p / 0.16)',
    '              : (p < 0.70 ? v12Mix(0.22, 0.12, (p - 0.16) / 0.54) : v12Mix(0.12, 0.0, (p - 0.70) / 0.30));',
    '        rPx = max(sz * sc * 0.5, 0.35) * v12dpr;',
    '      }',
    '      vec2 q = pt - vec2(cx * uRes.x, cy * uRes.y);',
    '      vec2 rad = vec2(rPx);',
    '      if (isRain){',
    '        float ca = cos(-0.2094);',
    '        float sa = sin(-0.2094);',
    '        q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);',
    '        rad = vec2(0.5, 9.0) * v12dpr;',
    '      }',
    '      float d = length(q / max(rad, vec2(0.3)));',
    '      /* 解析抗锯齿：用屏幕导数算一个像素的覆盖，边缘不再靠 smoothstep 猜 */',
    '      float aa = max(fwidth(d), 0.0006);',
    '      float core = clamp((1.0 - d) / aa, 0.0, 1.0);',
    '      float halo = 0.0;',
    '      if (!isRain){',
    '        /* 真高斯：box-shadow blur 7px / 10px 的 σ = blur/2，衰减 exp(-d²/2σ²) */',
    '        float dCss = length(q) / v12dpr;',
    '        float sg = (isSnow ? 5.0 : 3.5);',
    '        halo = exp(-(dCss * dCss) / (2.0 * sg * sg)) * (isSnow ? 0.30 : 0.22);',
    '      }',
    '      /* 合成顺序按 CSS：box-shadow 在元素下面，圆点在它上面 */',
    '      float aHalo = clamp(halo * alpha, 0.0, 0.9);',
    '      float aCore = clamp(core * alpha, 0.0, 0.9);',
    '      col = mix(col, uV12Acc, aHalo);',
    '      col = mix(col, uV12Gold, aCore);',
    '    }',
    '  }',
    '',    '  /* 暗角：边缘轻压 + 顶部一层很淡的微光 */',
    '  if (uVig > 0.001){',
    '    float vd = length((uv - vec2(0.5, 0.46)) * vec2(1.22, 1.0));',
    '    float v = smoothstep(0.46, 0.98, vd);',
    '    col *= (1.0 - uVig * v);',
    '  }',
    '  float topLight = smoothstep(0.64, 0.0, length((uv - vec2(0.5, -0.10)) * vec2(1.30, 0.62)));',
    '  col += vec3(0.045) * topLight;',
    '',
    '  /* 高光软压缩：月晕 / 辉光叠起来不会直接烧成一个白斑 */',
    '  col = col / (1.0 + max(col - 0.84, vec3(0.0)) * 1.4);',
    '',
    '  /* 颗粒：静态噪声（不随时间跳，避免低端屏上出现「沙沙闪」） */',
    '  if (uGrain > 0.001){',
    '    float g = texture(uNoise, uv * uRes * 0.35 + uSeed).g;',
    '    col += vec3((g - 0.5) * uGrain * 0.055);',
    '  }',
    '',
    '  /* 抖动：深色渐变最怕 8bit 色带 */',
    '  float dth = (texture(uNoise, uv * uRes * 0.5 + 7.3).g - 0.5) / 255.0;',
    '  col += vec3(dth);',
    '  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error('shader: ' + log);
    }
    return sh;
  }

  function initProgram() {
    var vs = compile(gl.VERTEX_SHADER, VS);
    var fs = compile(gl.FRAGMENT_SHADER, FS);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error('link: ' + gl.getProgramInfoLog(prog));
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    gl.useProgram(prog);

    vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    ['uRes','uAspect','uTime','uInten','uFlowMix','uTitle','uQuality',
     'uTop','uMid','uBot','uAmbA','uAmbB','uAtmoGlow','uAtmoGlowPos','uAtmoGlowSize',
     'uFlowA','uFlowB','uFlowC','uFlowBand','uFlowOn',
     'uFogA','uFogB','uFogC','uFogPA','uFogPB','uFogPC','uFogOn',
     'uAurA','uAurB','uAurC','uAurOn',
     'uGlow','uGlowPos','uGlowSize','uGlowAmt',
     'uVig','uGrain','uSeed','uRainAmt','uMoonAmt','uNoise',
     'uCloudAmt','uShaftAmt','uStarAmt','uSnowAmt','uDustAmt','uNebAmt','uTwinkle','uAurScene',
     'uV12A','uV12Edge','uV12WG','uV12WS','uV12Gold','uV12Acc','uV12Px'].forEach(function (n) {
      uni[n] = gl.getUniformLocation(prog, n);
    });
  }

  /* ---------------- 噪声纹理 ----------------
     256² RGBA：
       R = 两层平滑噪声（雾的形状）
       G = 白噪声（颗粒 / 抖动）
       B = 另一套平滑噪声（雾的第二层，避免看出重复）
     REPEAT + LINEAR：一次上传，全屏采样，比在片元里算 fbm 便宜一个量级。 */
  var noiseTex = null;
  function makeNoiseTexture() {
    var size = 256;
    var data = new Uint8Array(size * size * 4);
    function grid(n) {
      var a = new Float32Array(n * n);
      for (var i = 0; i < a.length; i++) a[i] = Math.random();
      return a;
    }
    var g16 = grid(16), g32 = grid(32), g64 = grid(64), g128 = grid(128);
    function at(g, n, x, y) {
      x = ((x % n) + n) % n; y = ((y % n) + n) % n;
      return g[y * n + x];
    }
    function smooth(g, n, u, v) {
      var x = u * n, y = v * n;
      var x0 = Math.floor(x), y0 = Math.floor(y);
      var fx = x - x0, fy = y - y0;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = at(g, n, x0, y0), b = at(g, n, x0 + 1, y0);
      var c = at(g, n, x0, y0 + 1), d = at(g, n, x0 + 1, y0 + 1);
      return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
    }
    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var i = (y * size + x) * 4;
        var u = x / size, v = y / size;
        var r = smooth(g32, 32, u, v) * 0.62 + smooth(g64, 64, u, v) * 0.38;
        var b = smooth(g16, 16, u + 0.37, v + 0.21) * 0.55 +
                smooth(g128, 128, u * 1.13, v * 1.07) * 0.45;
        data[i] = Math.max(0, Math.min(255, Math.round(r * 255)));
        data[i + 1] = Math.random() * 255;
        data[i + 2] = Math.max(0, Math.min(255, Math.round(b * 255)));
        data[i + 3] = 255;
      }
    }
    noiseTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(uni.uNoise, 0);
  }

  function resize() {
    if (!gl || !canvas) return;
    var dpr = Math.min(global.devicePixelRatio || 1, dprCap);
    var w = Math.max(1, Math.round(global.innerWidth * dpr));
    var h = Math.max(1, Math.round(global.innerHeight * dpr));
    if (w === lastW && h === lastH && dpr === lastDpr) return;
    lastW = w; lastH = h; lastDpr = dpr;
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = global.innerWidth + 'px';
    canvas.style.height = global.innerHeight + 'px';
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uni.uRes, w, h);
    gl.uniform1f(uni.uAspect, w / h);
    ready = false;
    draw(performanceNow(), true);
  }

  function performanceNow() {
    try { return performance.now(); } catch (e) { return Date.now(); }
  }

  /* ---------------- 主题刷新 ---------------- */
  function refresh() {
    if (!gl || !prog) return;
    var cs = null;
    try { cs = getComputedStyle(doc.documentElement); } catch (e) {}
    if (!cs) return;

    var bgHex = cssVar(cs, '--bg', [0.06, 0.10, 0.14, 1]);
    var top = cssVar(cs, '--atmo-top', null);
    var mid = cssVar(cs, '--atmo-mid', null);
    var bot = cssVar(cs, '--atmo-bot', null);
    if (!top) top = blendToward(bgHex, 0.10, [1, 1, 1]);
    if (!mid) mid = bgHex;
    if (!bot) bot = blendToward(bgHex, 0.42, [0, 0, 0]);
    gl.uniform3f(uni.uTop, top[0], top[1], top[2]);
    gl.uniform3f(uni.uMid, mid[0], mid[1], mid[2]);
    gl.uniform3f(uni.uBot, bot[0], bot[1], bot[2]);

    var ambA = cssVar(cs, '--ambient-a', [0.48, 0.71, 0.75, 0.20]);
    var ambB = cssVar(cs, '--ambient-b', [0.91, 0.79, 0.60, 0.07]);
    gl.uniform4f(uni.uAmbA, ambA[0], ambA[1], ambA[2], ambA[3]);
    gl.uniform4f(uni.uAmbB, ambB[0], ambB[1], ambB[2], ambB[3]);

    var atmoGlow = cssVar(cs, '--atmo-glow', [0.55, 0.80, 0.72, 0.25]);
    gl.uniform4f(uni.uAtmoGlow, atmoGlow[0], atmoGlow[1], atmoGlow[2], atmoGlow[3]);
    gl.uniform2f(uni.uAtmoGlowPos,
      cssPct(cs, '--atmo-gx', 0.5), cssPct(cs, '--atmo-gy', 0.15));
    gl.uniform1f(uni.uAtmoGlowSize, 0.56);

    var accent = accentColor(cs);
    var flowA = cssVar(cs, '--flow-a', withAlpha(accent, 0.40));
    var flowB = cssVar(cs, '--flow-b', withAlpha(accent, 0.32));
    var flowC = cssVar(cs, '--flow-c', withAlpha(accent, 0.24));
    var flowBand = cssVar(cs, '--flow-band', withAlpha(accent, 0.12));
    gl.uniform4f(uni.uFlowA, flowA[0], flowA[1], flowA[2], flowA[3]);
    gl.uniform4f(uni.uFlowB, flowB[0], flowB[1], flowB[2], flowB[3]);
    gl.uniform4f(uni.uFlowC, flowC[0], flowC[1], flowC[2], flowC[3]);
    gl.uniform4f(uni.uFlowBand, flowBand[0], flowBand[1], flowBand[2], flowBand[3]);
    gl.uniform1f(uni.uFlowOn, flowFactor());

    var bg = themeCfg();
    var inten = intensity();
    gl.uniform1f(uni.uInten, inten);

    /* v5.3 · 场景参数：48 套背景各自的云 / 光柱 / 星 / 雪 / 浮尘 / 银河。
       没有 NGScene（老页面 / 兼容路线）时全部退回 1:1 的旧构图。 */
    var sc = null;
    try { sc = (global.NGScene && NGScene.fx) ? NGScene.fx() : null; } catch (e) { sc = null; }

    /* 雾 */
    var fogOn = layerOn('fog', bg.fog) ? 1 : 0;
    var fl = (bg.fog && bg.fog.layers && bg.fog.layers.length) ? bg.fog.layers : null;
    if (!fl) {
      fl = [
        { x: '24%', y: '18%',  size: '42%', color: 'rgba(' + Math.round(accent[0] * 255) + ',' + Math.round(accent[1] * 255) + ',' + Math.round(accent[2] * 255) + ',.13)' },
        { x: '76%', y: '72%',  size: '48%', color: 'rgba(' + Math.round(accent[0] * 255) + ',' + Math.round(accent[1] * 255) + ',' + Math.round(accent[2] * 255) + ',.11)' },
        { x: '50%', y: '110%', size: '55%', color: 'rgba(' + Math.round(accent[0] * 255) + ',' + Math.round(accent[1] * 255) + ',' + Math.round(accent[2] * 255) + ',.13)' }
      ];
    }
    var fogCols = [];
    var fogPos = [];
    for (var i = 0; i < 3; i++) {
      var L = fl[i] || fl[fl.length - 1] || {};
      var c = parseColor(L.color) || withAlpha(accent, 0.12);
      fogCols.push(c);
      var xy = parsePos(L, 0.3 + i * 0.2, 0.3 + i * 0.2);
      fogPos.push([xy[0], xy[1], parseSize(L.size, 0.45)]);
    }
    gl.uniform4f(uni.uFogA, fogCols[0][0], fogCols[0][1], fogCols[0][2], fogCols[0][3]);
    gl.uniform4f(uni.uFogB, fogCols[1][0], fogCols[1][1], fogCols[1][2], fogCols[1][3]);
    gl.uniform4f(uni.uFogC, fogCols[2][0], fogCols[2][1], fogCols[2][2], fogCols[2][3]);
    gl.uniform3f(uni.uFogPA, fogPos[0][0], fogPos[0][1], fogPos[0][2]);
    gl.uniform3f(uni.uFogPB, fogPos[1][0], fogPos[1][1], fogPos[1][2]);
    gl.uniform3f(uni.uFogPC, fogPos[2][0], fogPos[2][1], fogPos[2][2]);
    gl.uniform1f(uni.uFogOn, fogOn * inten);

    /* 极光：主题没配、但场景是「极光 / 紫夜」时，用场景主光自己生一层 */
    var aurOn = layerOn('aurora', bg.aurora) ? 1 : 0;
    if (sc && sc.aur > 0) aurOn = Math.max(aurOn, Math.min(1.0, sc.aur / 1.2));
    var ac = (bg.aurora && bg.aurora.colors && bg.aurora.colors.length) ? bg.aurora.colors : null;
    if (!ac && sc && sc.aur > 0) {
      ac = [withAlpha(atmoGlow, 0.20), withAlpha(accent, 0.13), withAlpha(atmoGlow, 0.11)];
    }
    if (!ac) ac = [withAlpha(accent, 0.15), withAlpha(accent, 0.12), withAlpha(accent, 0.10)];
    var aur = [];
    for (var j = 0; j < 3; j++) {
      var one = parseColor(ac[j % ac.length]) || withAlpha(accent, 0.12);
      /* 场景自带极光：把太淡的主题色抬到看得见的浓度（0.26 / 0.18 / 0.14） */
      if (sc && sc.aur > 0) one[3] = Math.max(one[3], [0.26, 0.18, 0.14][j]);
      aur.push(one);
    }
    gl.uniform4f(uni.uAurA, aur[0][0], aur[0][1], aur[0][2], aur[0][3]);
    gl.uniform4f(uni.uAurB, aur[1][0], aur[1][1], aur[1][2], aur[1][3]);
    gl.uniform4f(uni.uAurC, aur[2][0], aur[2][1], aur[2][2], aur[2][3]);
    gl.uniform1f(uni.uAurOn, aurOn * inten);

    /* 辉光 */
    var glowCfg = bg.glow || {};
    var glowCol = parseColor(glowCfg.color) || withAlpha(accent, 0.20);
    var glowPos = parsePos(glowCfg, 0.5, 1.06);
    gl.uniform4f(uni.uGlow, glowCol[0], glowCol[1], glowCol[2], glowCol[3]);
    gl.uniform2f(uni.uGlowPos, glowPos[0], glowPos[1]);
    gl.uniform1f(uni.uGlowSize, parseSize(glowCfg.size, 0.62));
    gl.uniform1f(uni.uGlowAmt, layerOn('glow', bg.glow) ? inten : 0);

    /* 暗角 / 颗粒 */
    var vigOn = layerOn('vignette', bg.vignette);
    var vig = cssNum(cs, '--vignette-strength',
      (sc && sc.vig) || (bg.vignette && bg.vignette.strength) || 0.52);
    gl.uniform1f(uni.uVig, vigOn ? Math.max(0.3, Math.min(0.95, vig)) : 0);
    var grainOn = !!(bg.grain && bg.grain.enabled !== false && layerOn('grain', bg.grain));
    gl.uniform1f(uni.uGrain, grainOn ? Math.max(0.01, Math.min(0.12,
      (bg.grain && bg.grain.opacity) || (sc && sc.grain) || 0.04)) : 0);
    gl.uniform1f(uni.uSeed, 3.17);
    /* 雨幕：只在标题屏（shader 里再乘 flowMix），减动效 / 低端档直接关掉，
       免得冻住的雨脚看起来像划痕。*/
    var atmos = 'mist';
    try { atmos = doc.documentElement.getAttribute('data-atmos') || 'mist'; } catch (e) {}
    /* 雨量：场景自己说了算（0 = 不下雨），没场景时退回按氛围估。 */
    var rainByAtmos = { rain: 1.0, mist: 0.80, deep: 0.85, lamp: 0.22, paper: 0.18, aurora: 0.10 };
    var rainBase = sc ? sc.rain : (rainByAtmos[atmos] == null ? 0.6 : rainByAtmos[atmos]);
    var rainAmt = 0.95 * inten * rainBase;
    /* 主题可以按需关掉 / 调小：background.rain = { enabled:false } 或 { amount:0.5 } */
    if (bg.rain) {
      if (bg.rain.enabled === false) rainAmt = 0;
      else if (typeof bg.rain.amount === 'number') rainAmt *= Math.max(0, Math.min(2, bg.rain.amount));
    }
    /* QA：?rain=0 看不下雨的底，?rain=2 放大雨量 */
    try {
      var rm = /[?&]rain=([0-9.]+)/.exec(location.search || '');
      if (rm) rainAmt *= Math.max(0, Math.min(2, parseFloat(rm[1])));
    } catch (e) {}
    if (soft) rainAmt *= 0.55;
    if (reduce) rainAmt = 0;
    gl.uniform1f(uni.uRainAmt, rainAmt);
    /* 月晕：场景给量（灯下 0.5–1，极光 0.7–1.1）；没有场景时沿用老规则 */
    gl.uniform1f(uni.uMoonAmt, sc ? sc.moon : (atmos === 'lamp' ? 0 : (atmos === 'paper' ? 0.35 : 1)));
    gl.uniform1f(uni.uCloudAmt, sc ? sc.cloud : 1.0);
    gl.uniform1f(uni.uShaftAmt, sc ? sc.shaft : 1.0);
    gl.uniform1f(uni.uStarAmt, sc ? (reduce ? sc.stars * 0.85 : sc.stars) : 0.0);
    gl.uniform1f(uni.uSnowAmt, sc ? (soft ? sc.snow * 0.6 : sc.snow) : 0.0);
    gl.uniform1f(uni.uDustAmt, sc ? (soft ? sc.dust * 0.55 : sc.dust) : 0.0);
    gl.uniform1f(uni.uNebAmt, sc ? sc.neb : 0.0);
    gl.uniform1f(uni.uTwinkle, reduce ? 0.0 : (soft ? 0.35 : 1.0));
    gl.uniform1f(uni.uAurScene, sc ? sc.aur : 0.0);
    /* v12：手机版把 Living 层交给同一个 shader */
    gl.uniform4f(uni.uV12A, v12.fog, v12.dust, v12.weather, v12.reduce);
    gl.uniform4f(uni.uV12Edge, v12.edge[0], v12.edge[1], v12.edge[2], v12.edge[3]);
    gl.uniform4f(uni.uV12WG, v12.wg[0], v12.wg[1], v12.wg[2], v12.wg[3]);
    gl.uniform4f(uni.uV12WS, v12.ws[0], v12.ws[1], v12.ws[2], v12.ws[3]);
    gl.uniform3f(uni.uV12Gold, v12.gold[0], v12.gold[1], v12.gold[2]);
    gl.uniform3f(uni.uV12Acc, v12.acc[0], v12.acc[1], v12.acc[2]);
    gl.uniform2f(uni.uV12Px, v12.px[0], v12.px[1]);
    gl.uniform1f(uni.uQuality, dprIdx >= 2 ? 0.45 : 1.0);
    colorsReady = true;

    /* 标题屏才显示流光；正文页只留底色 + 环境光（与 v4.9 的构图一致） */
    scene.title = !!doc.querySelector('.title-screen');
    flowTarget = scene.title ? 1 : 0;
    gl.uniform1f(uni.uTitle, scene.title ? 1 : 0);
    lastRefresh = performanceNow();
    needsDraw = true;
  }

  /* ---------------- 绘制 ---------------- */
  var needsDraw = true;
  function draw(ts, force) {
    if (!active || !gl) return;
    if (!force && isHiddenByUi()) return;
    if (reduce && ready && !needsDraw && !force) return;

    var t = reduce ? 40 : (ts || performanceNow()) / 1000;
    var now = performanceNow();
    var dt = lastDraw ? Math.min(0.1, (now - lastDraw) / 1000) : 0.016;
    lastDraw = now;

    var target = flowTarget;
    flowMix += (target - flowMix) * Math.min(1, dt * 2.4);
    if (Math.abs(target - flowMix) < 0.002) flowMix = target;

    gl.uniform1f(uni.uTime, t);
    gl.uniform1f(uni.uFlowMix, flowMix);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ready = true;
    needsDraw = false;

    if (!doc.documentElement.classList.contains('ng-gl') && !state.firstPainted && colorsReady) {
      state.firstPainted = true;
      /* 第一帧已经提交：现在才摘掉 DOM 氛围层 */
      doc.documentElement.classList.add('ng-gl');
      doc.documentElement.classList.add('ng-fx-high');
      doc.documentElement.classList.remove('ng-gl-off');
      if (global.NGTrace) {
        try { NGTrace.log('gl:on', { renderer: state.renderer, kernel: kernel() }); } catch (e) {}
      }
    }
  }

  /* ---------------- 帧循环 ---------------- */
  function frame(ts) {
    if (!active) return;
    if (isHiddenByUi()) { lastTs = 0; lastDraw = 0; return; }
    /* 玩家在设置里换动效档位时，不重建画布，只更新这个布尔 */
    try { reduce = !!(global.NGMotion && global.NGMotion.reduce); } catch (e) {}

    /* v16.2 · 分场景动态帧率上限：
       · 防闪稳帧 / 低帧保护 → 25fps (40ms)
       · 手机路线 或 正文阅读静谧态 (flowMix<0.01) → 30fps (32ms)
       · 完整桌面标题屏 → 60fps (15.5ms)
       把多出来的 GPU 像素填充预算留给正文打字与交互。 */
    var cl = doc.documentElement.classList;
    var stableMode = cl.contains('ng-stable') || cl.contains('ngat-fps-lite');
    var minStep = stableMode ? 40 : ((isMobileRoute() || flowMix < 0.01) ? 32 : 15.5);
    if (ts - lastPaintTs < minStep) { lastTs = ts; return; }
    lastPaintTs = ts;

    /* 掉帧自适应：仅在全速档检测慢帧并降 DPR（限频档避免误判降级） */
    if (lastTs && minStep < 20) {
      var dt = ts - lastTs;
      frameCount++;
      if (dt > 26) slowCount++;
      var windowN = (dprIdx === 0 ? 12 : 30);
      if (frameCount >= windowN) {
        if (slowCount > frameCount * 0.4) {
          if (dprIdx < dprLevels.length - 1) {
            dprIdx++;
            dprCap = dprLevels[dprIdx];
            if (uni.uQuality) gl.uniform1f(uni.uQuality, dprIdx >= 2 ? 0.45 : 1.0);
            resize();
            if (global.NGTrace) {
              try { NGTrace.log('gl:dp', { dpr: dprCap, slow: slowCount }); } catch (e) {}
            }
          } else if (!forcedOn()) {
            disable('slow');
            return;
          }
        }
        frameCount = 0; slowCount = 0;
      }
    }
    lastTs = ts;
    draw(ts, false);
  }

  /* ---------------- 启用 / 停用 ---------------- */
  function disable(reason) {
    active = false;
    state.mode = 'off';
    state.reason = reason || 'off';
    try {
      doc.documentElement.classList.remove('ng-gl');
      doc.documentElement.classList.add('ng-gl-off');
      doc.documentElement.classList.remove('ng-fx-high');
    } catch (e) {}
    if (tickerOff) { try { tickerOff(); } catch (e) {} tickerOff = null; }
    if (global.NGTrace) {
      try { NGTrace.log('gl:off', { reason: state.reason }); } catch (e) {}
    }
  }

  function enable() {
    if (active) return true;
    if (!canvas) canvas = doc.getElementById('ngGl');
    if (!canvas) return false;
    if (isMono()) { disable('mono'); return false; }
    /* v12：电脑端也走 WebGL —— 背景与 v12 的 Living 层都在这一张画布上，
       要求 ?gl=0 / 设置里选兼容 / 低版本内核 时才退回 CSS 分层。 */

    var k = kernel();
    if (pref !== 'on' && !highKernel()) { disable('kernel-low'); return false; }

    try {
      gl = canvas.getContext('webgl2', {
        alpha: false, antialias: false, depth: false, stencil: false,
        premultipliedAlpha: false, preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      });
    } catch (e) { gl = null; }
    if (!gl) { disable('no-webgl2'); return false; }

    var ext = null;
    try { ext = gl.getExtension('WEBGL_debug_renderer_info'); } catch (e) {}
    var renderer = '';
    try { renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : (gl.getParameter(gl.RENDERER) || ''); } catch (e) {}
    state.renderer = String(renderer || '');
    var isSoft = /swiftshader|llvmpipe|software|basic render/i.test(state.renderer);
    if (isSoft && !forcedOn() && pref !== 'on') { disable('software'); return false; }

    var cores = Number(navigator.hardwareConcurrency) || 0;
    if (!forcedOn() && pref !== 'on' && cores && cores < 4) { disable('low-cores'); return false; }

    try {
      initProgram();
      makeNoiseTexture();
    } catch (e) {
      failedReason = String(e && e.message || e);
      disable('shader');
      return false;
    }

    /* 上下文丢失：立刻退回 CSS 路线，并把原因留给诊断中心 */
    canvas.addEventListener('webglcontextlost', function (ev) {
      try { ev.preventDefault(); } catch (e) {}
      failedReason = 'context-lost';
      disable('context-lost');
      state.contextLost = true;
    }, false);

    active = true;
    state.mode = 'on';
    state.reason = isSoft ? 'forced-sw' : 'ok';
    ready = false;
    colorsReady = false;
    state.firstPainted = false;
    /* v16.2：柔光背景无需 2x 超采样，桌面 1.35x 即可削减 ~55% 片元着色器像素量，手机/稳帧 1.0 起步 */
    var stableStart = doc.documentElement.classList.contains('ng-stable');
    dprLevels = (isMobileRoute() || stableStart) ? [1.0, 0.85, 0.75] : [1.35, 1.0, 0.75];
    dprIdx = 0;
    dprCap = dprLevels[dprIdx];
    resize();
    refresh();
    needsDraw = true;
    draw(performanceNow(), true);

    /* 第一帧绘制在 resize 里可能已经发生；如果因为隐藏没画，
       等开屏 / 面板让位后，帧循环会补上并摘掉 CSS 层。 */

    /* 与全站共用一个 rAF 源（GSAP ticker），没有 GSAP 时退化成 rAF */
    var MO = global.NGMotion;
    if (MO && MO.ticker) tickerOff = MO.ticker(frame);
    else {
      var raf = 0, stopped = false;
      var loop = function (ts) {
        if (stopped) return;
        frame(ts);
        if (!stopped) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      tickerOff = function () { stopped = true; cancelAnimationFrame(raf); raf = 0; };
    }

    if (global.NGTrace) {
      try { NGTrace.log('gl:init', { renderer: state.renderer, kernel: k, cores: cores, dpr: dprCap }); } catch (e) {}
    }
    return true;
  }

  function decide() {
    pref = readPref();
    var wasActive = active;
    try {
      var MO = global.NGMotion;
      reduce = !!(MO && MO.reduce);
      soft = !!(MO && (MO.soft || MO.SOFT));
    } catch (e) { reduce = false; soft = false; }
    if (pref === 'off') { disable('pref'); return; }
    var route = isMobileRoute() ? 'mobile' : (isMono() ? 'mono' : 'cinema');
    if (route !== lastRoute) { lastRoute = route; if (pref === 'auto') tried = false; }
    if (route === 'mono') { disable('mono'); return; }
    if (!active) {
      /* 自动档只在第一次判定；能力不足就不反复建上下文，等玩家显式选 WebGL */
      if (tried && pref !== 'on') return;
      tried = true;
      enable();
    }
    if (active && !wasActive) {
      /* 从别的路线切回来：重新读一次当前主题 */
      refresh();
      draw(performanceNow(), true);
    }
  }

  /* ---------------- 对外 ---------------- */
  global.NGGL = {
    pref: function () { return pref; },
    setPref: function (v) {
      if (v !== 'auto' && v !== 'on' && v !== 'off') return false;
      writePref(v);
      pref = v;
      dprIdx = 0;
      tried = false;
      lastRoute = '';
      if (v === 'off') { disable('pref'); return true; }
      /* 从关到开：重置状态再试一次 */
      if (v === 'on' && !active) {
        failedReason = '';
        tried = true;
        enable();
      } else {
        decide();
      }
      return true;
    },
    enabled: function () { return !!active; },
    ready: function () { return !!ready; },
    info: function () {
      return {
        mode: state.mode,
        reason: state.reason,
        renderer: state.renderer,
        kernel: kernel(),
        dpr: lastDpr,
        active: !!active,
        ready: !!ready,
        failed: failedReason
      };
    },
    refresh: function () { if (active) { refresh(); needsDraw = true; } },
    /* v12 · 只给手机内核用：把 Living 层的三组值塞进 shader。
       传 0 / 空数组就是关掉，不会改变任何 DOM。 */
    setV12: function (o) {
      if (!o) return false;
      var n = function (v, d) { v = Number(v); return isFinite(v) ? v : d; };
      var box = function (v, lo, hi, d) { return Math.max(lo, Math.min(hi, n(v, d))); };
      try {
        v12.px = [1 / Math.max(1, global.innerWidth || 390), 1 / Math.max(1, global.innerHeight || 844)];
      } catch (e) {}
      v12.fog     = box(o.fog, 0, 1, v12.fog);
      v12.dust    = box(o.dust, 0, 1, v12.dust);
      v12.weather = box(o.weather, 0, 2, v12.weather);
      v12.reduce  = box(o.reduce, 0, 1, v12.reduce);
      if (o.edge && o.edge.length >= 3) {
        v12.edge = [box(o.edge[0], 0, 1, 0), box(o.edge[1], 0, 1, 0), box(o.edge[2], 0, 1, 0),
                    box(o.edge[3], 0, 1, 0)];
      }
      if (o.wg && o.wg.length >= 4) {
        v12.wg = [box(o.wg[0], 0.01, 2, v12.wg[0]), box(o.wg[1], 0.01, 2, v12.wg[1]),
                  box(o.wg[2], -1, 2, v12.wg[2]), box(o.wg[3], -1, 2, v12.wg[3])];
      }
      if (o.ws && o.ws.length >= 4) {
        v12.ws = [box(o.ws[0], 0.02, 1, v12.ws[0]), box(o.ws[1], 0, 1, v12.ws[1]),
                  box(o.ws[2], 0, 12, v12.ws[2]), box(o.ws[3], 0, 7, v12.ws[3])];
      }
      if (o.gold && o.gold.length >= 3) {
        v12.gold = [box(o.gold[0], 0, 1, v12.gold[0]), box(o.gold[1], 0, 1, v12.gold[1]),
                    box(o.gold[2], 0, 1, v12.gold[2])];
      }
      if (o.acc && o.acc.length >= 3) {
        v12.acc = [box(o.acc[0], 0, 1, v12.acc[0]), box(o.acc[1], 0, 1, v12.acc[1]),
                   box(o.acc[2], 0, 1, v12.acc[2])];
      }
      needsDraw = true;
      if (gl && prog && uni.uV12A) {
        try {
          gl.uniform4f(uni.uV12A, v12.fog, v12.dust, v12.weather, v12.reduce);
          gl.uniform4f(uni.uV12Edge, v12.edge[0], v12.edge[1], v12.edge[2], v12.edge[3]);
          gl.uniform4f(uni.uV12WG, v12.wg[0], v12.wg[1], v12.wg[2], v12.wg[3]);
          gl.uniform4f(uni.uV12WS, v12.ws[0], v12.ws[1], v12.ws[2], v12.ws[3]);
          gl.uniform3f(uni.uV12Gold, v12.gold[0], v12.gold[1], v12.gold[2]);
          gl.uniform3f(uni.uV12Acc, v12.acc[0], v12.acc[1], v12.acc[2]);
          gl.uniform2f(uni.uV12Px, v12.px[0], v12.px[1]);
        } catch (e) {}
      }
      return true;
    },
    /* 诊断中心 / QA 用：当前真正写进 shader 的颜色与开关 */
    uniforms: function () {
      if (!gl || !prog) return null;
      var keys = ['uTop','uMid','uBot','uAmbA','uAmbB','uAtmoGlow','uAtmoGlowPos',
                  'uFlowA','uFlowB','uFlowC','uFlowBand','uFlowOn',
                  'uFogA','uFogB','uFogC','uFogOn','uAurA','uAurB','uAurC','uAurOn',
                  'uGlow','uGlowPos','uGlowAmt','uVig','uGrain','uRainAmt','uMoonAmt',
                  'uCloudAmt','uShaftAmt','uStarAmt','uSnowAmt','uDustAmt','uNebAmt','uTwinkle','uAurScene',
                  'uV12A','uV12Edge','uV12WG','uV12WS','uV12Gold','uV12Acc','uV12Px'];
      var out = {};
      keys.forEach(function (k) {
        if (!uni[k]) { out[k] = null; return; }
        var v = gl.getUniform(prog, uni[k]);
        out[k] = v && v.length !== undefined ? Array.prototype.slice.call(v) : v;
      });
      return out;
    }
  };

  /* 主题 / 氛围 / 渲染路线变化时只重读颜色，不重建画布 */
  function scheduleRefresh() {
    if (!active) return;
    refresh();
    needsDraw = true;
    if (reduce) draw(performanceNow(), true);
  }

  try {
    var _applyTheme = global.applyTheme;
    if (typeof _applyTheme === 'function' && !_applyTheme.__ngGlWrapped) {
      var wrapped = function () {
        var r = _applyTheme.apply(this, arguments);
        scheduleRefresh();
        setTimeout(scheduleRefresh, 60);
        return r;
      };
      wrapped.__ngGlWrapped = true;
      global.applyTheme = wrapped;
    }
  } catch (e) {}

  /* 氛围 / 光影层是另外两条更新路径，不会经过 applyTheme：
       NGAtmos.apply()     换「雾 / 雨 / 纸 / 灯 / 深水」五套配色
       NGMotion.setBackground / refreshBackground
                           换主题的光影层、拖动浓淡、逐层开关
     不在这里接一下的话，GL 会继续用上一套颜色（实测会慢一拍）。 */
  try {
    if (global.NGAtmos) {
      var wrapAtmos = function (name) {
        var orig = global.NGAtmos[name];
        if (typeof orig !== 'function' || orig.__ngGlWrapped) return;
        var w = function () {
          var r = orig.apply(this, arguments);
          /* set / setFlow 内部调用的是模块内的 apply()，不会经过导出的
             NGAtmos.apply；这里在整条调用返回后补一次 GL 刷新。
             同步调：attribute 已经落地，getComputedStyle 会强制刷新样式。 */
          scheduleRefresh();
          return r;
        };
        w.__ngGlWrapped = true;
        global.NGAtmos[name] = w;
      };
      wrapAtmos('apply');
      wrapAtmos('set');
      wrapAtmos('setFlow');
      /* apply 本身是同步落地样式，能立即刷就直接刷一次 */
      wrapAtmos('apply');
    }
  } catch (e) {}
  try {
    if (global.NGMotion) {
      ['setBackground', 'refreshBackground'].forEach(function (name) {
        var orig = global.NGMotion[name];
        if (typeof orig !== 'function' || orig.__ngGlWrapped) return;
        var w = function () {
          var r = orig.apply(this, arguments);
          scheduleRefresh();
          return r;
        };
        w.__ngGlWrapped = true;
        global.NGMotion[name] = w;
      });
    }
  } catch (e) {}

  try {
    var root = doc.documentElement;
    new MutationObserver(function () {
      decide();
      scheduleRefresh();
    }).observe(root, { attributes: true, attributeFilter: ['data-render', 'data-atmos', 'data-flow', 'data-glass', 'data-scene', 'data-tex'] });

    var app = doc.getElementById('app');
    if (app) {
      new MutationObserver(function () {
        /* 标题屏 ↔ 正文：流光随之淡入淡出，不重建任何东西。
           标题屏有一块不透明的 .title-sky 盖住页面级雾 / 极光 / 辉光，
           所以 GL 在标题屏只画底色 + 主光 + 流光；进正文才把 ground 放出来。 */
        scene.title = !!app.querySelector('.title-screen');
        flowTarget = scene.title ? 1 : 0;
        if (active && gl && uni.uTitle) {
          gl.uniform1f(uni.uTitle, scene.title ? 1 : 0);
          needsDraw = true;
        }
      }).observe(app, { childList: true, subtree: false });
    }
  } catch (e) {}

  try {
    var rt = 0;
    global.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (!active) return;
        resize();
        refresh();
        needsDraw = true;
        draw(performanceNow(), true);
      }, 160);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && active) {
        lastDraw = 0; lastTs = 0;
        needsDraw = true;
        draw(performanceNow(), true);
      }
    }, { passive: true });
  } catch (e) {}

  /* 启动：引擎加载完先决定一次；boot 完成后（存档/主题就绪）再刷一次颜色 */
  decide();
  setTimeout(scheduleRefresh, 300);
  setTimeout(scheduleRefresh, 1200);
  setTimeout(scheduleRefresh, 2600);
})(window);
