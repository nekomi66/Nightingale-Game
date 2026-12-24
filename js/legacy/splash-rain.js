/* ng-es5 7d6ca44dce789ee3 */
/* =========================================================
   《夜莺》启动页 · 变体 B「雨夜 · 窗」
   js/splash-rain.js
   ---------------------------------------------------------
   一块起雾的玻璃。外面在下雨，城市散成光斑，玻璃上凝着水珠。
   标题压在雾的**下面** —— 玩家用手指抹开雾，字才显出来。
   标题下方那块「门」的位置，抹到了，入口才浮上来。

   与 A 版（js/splash.js：夜空 / 提灯 / 低语 / 推门而入）的关系：
     · 两版互不引用，各画各的；由 NGSplash.play() 按变体分发
     · 共用同一套退场：#splLight 白光 + .leaving / .dimming 时序
     · 共用同一个声 · 开 / 关（settings.sfx）
     · onEnter 仍由 js/core/03-fx-boot.js 提供（摘 splash-hold + 主界面入场）

   性能约定（照 A 版 v3.0 的教训来）：
     · 渐变只在 resize 时建，帧内不 new
     · 光斑 / 水珠用预渲染 sprite，不逐点拼 rgba
     · 城市剪影离屏缓存，resize 才重画
     · 帧时间持续偏高就降一档（光斑减半 / 雨丝隔一根 / 去掉玻璃反光）

   对外：NGSplashRain.play(opts) / skip() / active() / revealed()
   ========================================================= */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2;
  var root = null,
    alive = false,
    out = false,
    opts = {};
  var timers = [],
    listeners = [],
    raf = 0,
    ctrl = null;

  /* =========================================================
     0 · 小工具
     ========================================================= */
  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }
  function on(target, type, fn, opt) {
    target.addEventListener(type, fn, opt);
    listeners.push([target, type, fn, opt]);
  }
  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }
  function pick(a) {
    return a[Math.random() * a.length | 0];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
      }[c];
    });
  }
  function reduced() {
    try {
      if (global.NGMotion && typeof global.NGMotion.reduce !== 'undefined') return !!global.NGMotion.reduce;
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) {
      return false;
    }
  }

  /* =========================================================
     1 · 雨夜场景（一块 canvas 画完，雾另起一层好擦）
     ========================================================= */
  function makeScene(sceneCv, fogCv, beadCv) {
    var ctx = sceneCv.getContext('2d', {
      alpha: false
    });
    var fctx = fogCv.getContext('2d');
    /* 水珠单独一层：雾 canvas 是「只擦不重画」的，把 sprite 画上去会一帧
       叠一帧，几分钟后整块玻璃全是白条。这一层每帧清空重画，才干净。 */
    var bctx = beadCv.getContext('2d');
    var W = 0,
      H = 0,
      DPR = 1;
    var skyGrad = null,
      vigGrad = null,
      sheenGrad = null,
      cityGrad = null,
      hazeGrad = null;
    var city = null,
      cctx = null;
    var clouds = [],
      bokeh = [],
      rain = [],
      nearRain = [],
      beads = [];
    var flash = 0,
      nextBolt = 7.5;
    var deg = 0; /* 0 正常 / 1 降档 */

    /* ---- sprite：一次画好，之后只 drawImage ---- */
    function makeSprite(hue, sat, lig) {
      var s = 64;
      var c = document.createElement('canvas');
      c.width = c.height = s;
      var x = c.getContext('2d');
      var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'hsla(' + hue + ',' + sat + '%,' + lig + '%,1)');
      g.addColorStop(0.35, 'hsla(' + hue + ',' + sat + '%,' + lig + '%,0.5)');
      g.addColorStop(0.7, 'hsla(' + hue + ',' + sat + '%,' + lig + '%,0.11)');
      g.addColorStop(1, 'hsla(' + hue + ',' + sat + '%,' + lig + '%,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, s, s);
      return c;
    }
    var SPR = {
      warm: makeSprite(34, 94, 76),
      amber: makeSprite(22, 96, 68),
      cold: makeSprite(205, 88, 80),
      pink: makeSprite(344, 82, 80)
    };
    var SPR_KEYS = ['warm', 'warm', 'cold', 'amber', 'pink'];
    var BEAD_SPR = function () {
      var s = 32;
      var c = document.createElement('canvas');
      c.width = c.height = s;
      var x = c.getContext('2d');
      var g = x.createRadialGradient(s * 0.38, s * 0.34, 0, s * 0.5, s * 0.5, s * 0.5);
      g.addColorStop(0, 'rgba(255,251,242,0.95)');
      g.addColorStop(0.40, 'rgba(205,224,246,0.40)');
      g.addColorStop(1, 'rgba(120,150,190,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, s, s);
      return c;
    }();

    /* ---- 城市剪影：只在 resize 时重画 ---- */
    function buildCity() {
      if (!city) {
        city = document.createElement('canvas');
        cctx = city.getContext('2d');
      }
      city.width = Math.max(1, Math.round(W));
      city.height = Math.max(1, Math.round(H));
      cctx.clearRect(0, 0, W, H);
      var base = H * 1.02;
      var wide = W > 760; /* 横屏手机（844×390）也算宽屏，否则楼密得像栅栏 */
      var x = -20;
      while (x < W + 30) {
        var bw = wide ? rnd(70, 176) : rnd(46, 132);
        /* 宽屏上把楼压矮一档：不然整排楼会顶到标题脚下，像一堵墙 */
        var bh = wide ? rnd(H * 0.24, H * 0.45) : rnd(H * 0.26, H * 0.48);
        var top = base - bh;
        cctx.fillStyle = 'rgba(14,18,24,0.90)';
        cctx.fillRect(x, top, bw, bh);
        var cols = Math.floor((bw - 10) / 13);
        var rows = Math.floor((bh - 8) / 17);
        for (var i = 0; i < cols; i++) {
          for (var j = 0; j < rows; j++) {
            if (Math.random() > 0.74) continue;
            if (Math.random() > 0.22) {
              cctx.fillStyle = 'rgba(255,' + (186 + (Math.random() * 50 | 0)) + ',118,' + (0.45 + Math.random() * 0.55).toFixed(2) + ')';
            } else {
              cctx.fillStyle = 'rgba(150,200,255,' + (0.2 + Math.random() * 0.4).toFixed(2) + ')';
            }
            cctx.fillRect(x + 6 + i * 13, top + 8 + j * 17, 5, 8);
          }
        }
        x += bw + (Math.random() < 0.12 ? rnd(24, 70) : rnd(4, 20));
      }
    }

    /* ---- 云 ---- */
    function initClouds() {
      clouds = [];
      for (var i = 0; i < 8; i++) {
        clouds.push({
          x: rnd(-W * 0.2, W * 1.2),
          y: rnd(-H * 0.05, H * 0.55),
          rx: rnd(W * 0.32, W * 0.80),
          ry: rnd(H * 0.06, H * 0.16),
          a: rnd(0.13, 0.26)
        });
      }
    }

    /* ---- 光斑 ---- */
    function initBokeh() {
      bokeh = [];
      var n = Math.max(22, Math.min(130, Math.round(W / 12)));
      for (var i = 0; i < n; i++) {
        bokeh.push({
          x: rnd(-30, W + 30),
          y: H * 0.24 + Math.pow(Math.random(), 0.7) * H * 0.64,
          r: rnd(9, 54) * (W < 520 ? 0.85 : 1),
          a: rnd(0.22, 0.55),
          key: pick(SPR_KEYS),
          ph: rnd(0, TAU),
          sp: rnd(0.3, 1.1)
        });
      }
    }

    /* ---- 雨 ---- */
    var WIND = 0.24;
    var G_ALPHA = [0.18, 0.32, 0.52];
    var G_WIDTH = [0.7, 1.0, 1.5];
    function newDrop(first) {
      return {
        x: rnd(-W * 0.1, W * 1.1),
        y: first ? rnd(-H * 0.25, H) : rnd(-H * 0.4, -12),
        len: rnd(10, 30),
        spd: rnd(560, 1180),
        g: Math.random() * 3 | 0
      };
    }
    function initRain() {
      rain = [];
      var n = Math.round(W * H / 7600);
      n = Math.max(60, Math.min(210, n));
      for (var i = 0; i < n; i++) rain.push(newDrop(true));
    }
    function initNearRain() {
      nearRain = [];
      var n = Math.round(W / 30);
      n = Math.max(10, Math.min(36, n));
      for (var i = 0; i < n; i++) {
        nearRain.push({
          x: rnd(-W * 0.1, W * 1.1),
          y: rnd(-H, H),
          len: rnd(36, 96),
          spd: rnd(1500, 2600),
          a: rnd(0.08, 0.22)
        });
      }
    }

    /* ---- 水珠 ---- */
    function newBead(first) {
      return {
        x: rnd(0, W),
        y: first ? rnd(0, H) : rnd(-50, -6),
        r: rnd(0.7, 2.6),
        vy: rnd(0, 0.7),
        life: rnd(160, 1100),
        seed: rnd(0, TAU)
      };
    }
    function initBeads() {
      beads = [];
      var n = Math.round(W / 52);
      n = Math.max(6, Math.min(22, n));
      for (var i = 0; i < n; i++) beads.push(newBead(true));
    }

    /* ---- 渐变（resize 才重建） ---- */
    function buildGradients() {
      skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#1e2734');
      skyGrad.addColorStop(0.28, '#2b3543');
      skyGrad.addColorStop(0.52, '#3a404c');
      skyGrad.addColorStop(0.74, '#4a4843');
      skyGrad.addColorStop(1, '#585045');
      vigGrad = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.12, W / 2, H * 0.46, Math.max(W, H) * 0.8);
      vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vigGrad.addColorStop(0.55, 'rgba(3,6,12,0.22)');
      vigGrad.addColorStop(1, 'rgba(2,4,9,0.82)');
      sheenGrad = ctx.createLinearGradient(0, 0, W * 0.8, H * 0.95);
      sheenGrad.addColorStop(0, 'rgba(206,226,255,0.05)');
      sheenGrad.addColorStop(0.3, 'rgba(206,226,255,0.012)');
      sheenGrad.addColorStop(0.6, 'rgba(206,226,255,0)');
      sheenGrad.addColorStop(1, 'rgba(255,224,186,0.022)');
      cityGrad = ctx.createLinearGradient(0, H * 0.55, 0, H);
      cityGrad.addColorStop(0, 'rgba(255,168,90,0)');
      cityGrad.addColorStop(0.55, 'rgba(255,158,84,0.10)');
      cityGrad.addColorStop(1, 'rgba(255,148,80,0.26)');
      hazeGrad = ctx.createLinearGradient(0, H * 0.50, 0, H);
      hazeGrad.addColorStop(0, 'rgba(126,142,166,0)');
      hazeGrad.addColorStop(0.18, 'rgba(126,142,166,0.20)');
      hazeGrad.addColorStop(0.45, 'rgba(118,134,158,0.11)');
      hazeGrad.addColorStop(1, 'rgba(110,126,150,0.03)');
    }

    /* ---- 雾：整屏一层，中间偏上留薄一点，让标题若隐若现 ---- */
    function buildFog() {
      var fw = Math.max(1, Math.round(W));
      var fh = Math.max(1, Math.round(H));
      fogCv.width = fw;
      fogCv.height = fh;
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fw, fh);
      var g = fctx.createLinearGradient(0, 0, 0, fh);
      g.addColorStop(0, 'rgba(146,164,192,0.23)');
      g.addColorStop(0.30, 'rgba(142,161,190,0.20)');
      g.addColorStop(0.55, 'rgba(136,156,186,0.145)');
      g.addColorStop(0.78, 'rgba(130,151,182,0.105)');
      g.addColorStop(1, 'rgba(126,148,180,0.085)');
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, fw, fh);

      /* 颗粒：雾不是一张灰布，是有水汽颗粒的。
         强度必须压得很低 —— 0.38 会变成电视雪花，把窗外的城市整个吃掉 */
      var s = 4;
      var nw = Math.max(2, Math.ceil(fw / s));
      var nh = Math.max(2, Math.ceil(fh / s));
      var nz = document.createElement('canvas');
      nz.width = nw;
      nz.height = nh;
      var nctx = nz.getContext('2d');
      var img = nctx.createImageData(nw, nh);
      var d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var v = 128 + (Math.random() - 0.5) * 76;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 255;
      }
      nctx.putImageData(img, 0, 0);
      fctx.globalCompositeOperation = 'soft-light';
      fctx.globalAlpha = 0.15;
      fctx.drawImage(nz, 0, 0, nw * s, nh * s);
      fctx.globalAlpha = 1;
      fctx.globalCompositeOperation = 'source-over';

      /* 不均匀的厚处 */
      var spots = Math.round(W / 90);
      for (var k = 0; k < spots; k++) {
        var px = rnd(0, W);
        var py = rnd(-H * 0.1, H * 1.1);
        var pr = rnd(W * 0.10, W * 0.34);
        var pg = fctx.createRadialGradient(px, py, 0, px, py, pr);
        pg.addColorStop(0, 'rgba(0,0,0,0.20)');
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.globalCompositeOperation = 'destination-out';
        fctx.fillStyle = pg;
        fctx.beginPath();
        fctx.arc(px, py, pr, 0, TAU);
        fctx.fill();
      }

      /* 标题那块擦薄一点：不是让人看清，是让人知道「后面有东西」 */
      var tg = fctx.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, Math.min(W, H) * 0.34);
      tg.addColorStop(0, 'rgba(0,0,0,0.10)');
      tg.addColorStop(0.55, 'rgba(0,0,0,0.04)');
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = tg;
      fctx.beginPath();
      fctx.arc(W * 0.5, H * 0.38, Math.min(W, H) * 0.34, 0, TAU);
      fctx.fill();

      /* 门的位置留一圈更薄：这是唯一一处「雾自己就快透了」的地方 */
      var dg = fctx.createRadialGradient(W * 0.5, H * 0.68, 0, W * 0.5, H * 0.68, Math.min(W, H) * 0.15);
      dg.addColorStop(0, 'rgba(0,0,0,0.34)');
      dg.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.fillStyle = dg;
      fctx.beginPath();
      fctx.arc(W * 0.5, H * 0.68, Math.min(W, H) * 0.15, 0, TAU);
      fctx.fill();
      fctx.globalCompositeOperation = 'source-over';
    }

    /* ---- 擦 ---- */
    function wipe(x, y, r) {
      var g = fctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,0.42)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.26)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      fctx.globalCompositeOperation = 'destination-out';
      fctx.fillStyle = g;
      fctx.beginPath();
      fctx.arc(x, y, r, 0, TAU);
      fctx.fill();

      /* 抹过的地方留一层极淡的油光 —— 手指不会把玻璃擦成真空，
         那一层薄薄的油脂会反光。没有这一下，擦痕就是一块死黑。 */
      var og = fctx.createRadialGradient(x, y, 0, x, y, r * 1.06);
      og.addColorStop(0, 'rgba(238,230,214,0.035)');
      og.addColorStop(0.6, 'rgba(238,230,214,0.018)');
      og.addColorStop(1, 'rgba(238,230,214,0)');
      fctx.globalCompositeOperation = 'source-over';
      fctx.fillStyle = og;
      fctx.beginPath();
      fctx.arc(x, y, r * 1.06, 0, TAU);
      fctx.fill();
    }

    /* ---- 尺寸 ---- */
    function resize() {
      DPR = Math.min(global.devicePixelRatio || 1, 2);
      W = sceneCv.clientWidth || global.innerWidth;
      H = sceneCv.clientHeight || global.innerHeight;
      sceneCv.width = Math.round(W * DPR);
      sceneCv.height = Math.round(H * DPR);
      sceneCv.style.width = W + 'px';
      sceneCv.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      beadCv.width = Math.round(W * DPR);
      beadCv.height = Math.round(H * DPR);
      beadCv.style.width = W + 'px';
      beadCv.style.height = H + 'px';
      bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildGradients();
      buildCity();
      initClouds();
      initBokeh();
      initRain();
      initNearRain();
      initBeads();
      buildFog();
    }

    /* ---- 每帧 ---- */
    function drawClouds() {
      var n = deg ? 4 : clouds.length;
      for (var i = 0; i < n; i++) {
        var c = clouds[i];
        var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.rx);
        g.addColorStop(0, 'rgba(148,164,186,' + c.a + ')');
        g.addColorStop(1, 'rgba(148,164,186,0)');
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(1, c.ry / c.rx);
        ctx.translate(-c.x, -c.y);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.rx, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    function drawBokeh(t) {
      ctx.fillStyle = cityGrad;
      ctx.fillRect(0, H * 0.55, W, H * 0.45);
      var step = deg ? 2 : 1;
      for (var i = 0; i < bokeh.length; i += step) {
        var b = bokeh[i];
        var pulse = 0.72 + 0.28 * Math.sin(t * b.sp + b.ph);
        ctx.globalAlpha = Math.max(0, b.a * pulse);
        var img = SPR[b.key];
        ctx.drawImage(img, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      }
      ctx.globalAlpha = 1;
    }
    function drawRain(dt) {
      var bag = [[], [], []];
      for (var i = 0; i < rain.length; i++) {
        var d = rain[i];
        d.y += d.spd * dt;
        d.x += d.spd * WIND * dt;
        if (d.y - d.len > H + 30 || d.x > W + 80) {
          rain[i] = newDrop(false);
          continue;
        }
        bag[d.g].push(d);
      }
      for (var k = 0; k < 3; k++) {
        var arr = bag[k];
        if (!arr.length) continue;
        ctx.strokeStyle = 'rgba(198,220,255,' + G_ALPHA[k] + ')';
        ctx.lineWidth = G_WIDTH[k];
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (var j = 0; j < arr.length; j++) {
          var r = arr[j];
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x - r.len * WIND, r.y - r.len);
        }
        ctx.stroke();
      }
    }
    function drawNearRain(dt) {
      for (var k = 0; k < 2; k++) {
        ctx.strokeStyle = k ? 'rgba(226,240,255,0.10)' : 'rgba(210,230,255,0.055)';
        ctx.lineWidth = k ? 1.2 : 0.8;
        ctx.beginPath();
        for (var i = k; i < nearRain.length; i += 2) {
          var d = nearRain[i];
          d.y += d.spd * dt;
          d.x += d.spd * WIND * dt;
          if (d.y - d.len > H + 40 || d.x > W + 90) {
            d.y = rnd(-H * 0.6, -40);
            d.x = rnd(-W * 0.1, W * 1.1);
          }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * WIND, d.y - d.len);
        }
        ctx.stroke();
      }
    }

    /* 水珠：先把雾冲开一道，再由上层 canvas 画一颗高光 */
    function updateBeads(dt) {
      var f = dt * 60;
      bctx.clearRect(0, 0, W, H);
      if (deg) return;
      for (var i = 0; i < beads.length; i++) {
        var b = beads[i];
        b.vy = Math.min(b.vy + 0.012 * f, 1.9);
        b.y += b.vy * f;
        b.x += Math.sin(b.y * 0.045 + b.seed) * 0.35 * f;
        fctx.globalCompositeOperation = 'destination-out';
        fctx.fillStyle = 'rgba(0,0,0,0.045)';
        fctx.beginPath();
        fctx.arc(b.x, b.y, b.r * 0.7, 0, TAU);
        fctx.fill();
        fctx.globalCompositeOperation = 'source-over';
        var rr = b.r * 1.9;
        bctx.globalAlpha = 0.42;
        bctx.drawImage(BEAD_SPR, b.x - rr, b.y - rr, rr * 2, rr * 2);
        b.life -= f;
        if (b.y > H + 14 || b.life <= 0) beads[i] = newBead(false);
      }
      bctx.globalAlpha = 1;
    }
    function updateFlash(dt) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        flash = rnd(0.45, 0.9);
        nextBolt = rnd(11, 26);
      }
      flash *= Math.exp(-dt * 8.5);
      if (flash < 0.003) flash = 0;
    }
    function drawFlash() {
      if (flash <= 0) return;
      ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, 'rgba(170,196,255,' + flash * 0.32 + ')');
      g.addColorStop(0.6, 'rgba(140,170,235,' + flash * 0.11 + ')');
      g.addColorStop(1, 'rgba(120,150,220,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    function frame(t, dt) {
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);
      if (city) ctx.drawImage(city, 0, 0, W, H);
      /* 大气透视：楼群越远越淡。少了这层，城市像贴在玻璃上的一张纸 */
      if (hazeGrad) {
        ctx.fillStyle = hazeGrad;
        ctx.fillRect(0, H * 0.50, W, H * 0.50);
      }
      drawClouds();
      drawBokeh(t);
      drawRain(dt);
      drawNearRain(dt);
      if (!deg) {
        ctx.fillStyle = sheenGrad;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, W, H);
      updateFlash(dt);
      drawFlash();
      if (!deg) updateBeads(dt);
    }
    return {
      resize: resize,
      frame: frame,
      wipe: wipe,
      refog: buildFog,
      degrade: function degrade() {
        deg = 1;
      },
      size: function size() {
        return {
          w: W,
          h: H
        };
      }
    };
  }

  /* =========================================================
     2 · DOM
     ========================================================= */
  function markup(o) {
    var chars = String(o.title || '夜莺').split('');
    var titleHTML = chars.map(function (ch) {
      return '<span>' + esc(ch) + '</span>';
    }).join('');
    var bl = (o.cornerBL || ['夜　莺', '一 部 文 字 游 戏']).map(function (t) {
      return '<span>' + esc(t) + '</span>';
    }).join('<span class="splr-sep">/</span>');
    var tr = (o.cornerTR || ['VOL. 0', 'PROLOGUE']).map(function (t) {
      return '<span>' + esc(t) + '</span>';
    }).join('<span class="splr-sep">—</span>');
    return '' + '<div class="splr" id="splr">' + '<canvas class="splr-scene" id="splrScene" aria-hidden="true"></canvas>' + /* —— 雾下面压着的东西 —— */
    '<div class="splr-copy" id="splrCopy">' + '<h1 class="splr-title" id="splrTitle" aria-label="' + esc(o.title || '夜莺') + '">' + titleHTML + '</h1>' + '<div class="splr-en">' + esc(o.subtitle || 'N I G H T I N G A L E') + '</div>' + '<p class="splr-tagline">' + esc(o.tagline || '在所有人都睡着的时辰，故事才刚刚开始。') + '</p>' + '</div>' + /* —— 起雾的玻璃：可以抹 —— */
    '<canvas class="splr-fog" id="splrFog" aria-hidden="true"></canvas>' + '<canvas class="splr-beads" id="splrBeads" aria-hidden="true"></canvas>' + /* —— 门：抹到了才浮出来 —— */
    '<div class="splr-door" id="splrDoor" aria-hidden="true">' + '<i class="splr-door-glow"></i>' + '<button type="button" class="splr-enter" id="splrEnter" tabindex="-1">' + '进入游戏' + '<i class="splr-enter-tick tl"></i>' + '<i class="splr-enter-tick br"></i>' + '</button>' + '</div>' + '<i class="splr-sheen" aria-hidden="true"></i>' + '<i class="splr-vignette" aria-hidden="true"></i>' + '<i class="splr-grain" aria-hidden="true"></i>' + '<div class="splr-hint" id="splrHint"><span class="splr-hint-txt" id="splrHintTxt">' + '抹 一 下 · 玻 璃 上 有 雾' + '</span></div>' + '<div class="splr-corner bl" aria-hidden="true">' + bl + '</div>' + '<div class="splr-corner tr" aria-hidden="true">' + tr + '</div>' + '<button type="button" class="splr-sound" id="splrSound" aria-label="环境音开关" aria-pressed="' + (o.soundOn ? 'true' : 'false') + '"><i class="splr-dot"></i><span id="splrSoundTxt">' + (o.soundOn ? '声 · 开' : '声 · 关') + '</span></button>' + '</div>';
  }

  /* =========================================================
     3 · 播放
     ========================================================= */
  function play(o) {
    opts = o || {};
    if (reduced() || !document.body) {
      if (opts.onEnter) {
        try {
          opts.onEnter();
        } catch (e) {}
      }
      if (opts.onDone) {
        try {
          opts.onDone();
        } catch (e) {}
      }
      return false;
    }
    if (root) return true;
    root = document.createElement('div');
    root.id = 'splash';
    root.className = 'spl-variant-rain';
    root.setAttribute('aria-hidden', 'false');
    root.innerHTML = markup(opts);
    document.body.appendChild(root);
    alive = true;
    out = false;
    var scene = makeScene(root.querySelector('#splrScene'), root.querySelector('#splrFog'), root.querySelector('#splrBeads'));
    scene.resize();

    /* ---- 标题自适应 ---- */
    function fit() {
      try {
        if (typeof global.fitTitle === 'function') {
          global.fitTitle(root.querySelector('.splr-title'), {
            min: 40,
            host: '.splr-copy'
          });
        }
      } catch (e) {}
    }
    fit();
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () {
        fit();
        scene.resize();
      }, function () {});
    }

    /* ---- 门的位置：不看它现在可不可见，只看布局 ---- */
    var doorEl = root.querySelector('#splrDoor');
    var enterBtn = root.querySelector('#splrEnter');
    var doorC = {
      x: 0,
      y: 0
    };
    function measureDoor() {
      var r = doorEl.getBoundingClientRect();
      doorC.x = r.left + r.width / 2;
      doorC.y = r.top + r.height / 2;
    }
    measureDoor();
    function doorRadius() {
      var s = scene.size();
      return Math.max(72, Math.min(s.w, s.h) * 0.19);
    }

    /* ---- 揭示 ---- */
    var isRevealed = false;
    var _cleared = 0;
    var hintTxt = root.querySelector('#splrHintTxt');
    var hintEl = root.querySelector('#splrHint');
    var wipedOnce = false;
    function reveal(by) {
      if (isRevealed || !alive) return;
      isRevealed = true;
      root.classList.add('door-open');
      enterBtn.removeAttribute('tabindex');
      ding(1);
      try {
        if (opts.onReveal) opts.onReveal(by || 'wipe');
      } catch (e) {}
    }

    /* ---- 声音：擦一下玻璃，给一点很轻的反馈 ---- */
    var actx = null;
    function ding(power) {
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        if (!actx) actx = new AC();
        if (actx.state === 'suspended') actx.resume();
        var t = actx.currentTime;
        var vol = 0.06 * (power || 1);
        var freqs = [1568, 2349, 3136];
        for (var i = 0; i < freqs.length; i++) {
          var osc = actx.createOscillator();
          var g = actx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freqs[i] * (1 + (Math.random() - 0.5) * 0.004);
          var amp = vol / (i * 0.9 + 1);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(amp, t + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4 - i * 0.22);
          osc.connect(g);
          g.connect(actx.destination);
          osc.start(t);
          osc.stop(t + 1.6);
        }
      } catch (e) {}
    }

    /* ---- 抹雾 ---- */
    var fogCv = root.querySelector('#splrFog');
    var drawing = false,
      lx = 0,
      ly = 0,
      travel = 0,
      lastTap = 0;

    /* 指针坐标：PointerEvent / TouchEvent / MouseEvent 三套都吃得下。
       iOS 10 与 Android 4.4 没有 PointerEvent —— 只写 pointer* 的话，
       老机器上这两块玻璃永远擦不开，只能等 40 秒兜底。 */
    function pos(e) {
      var r = fogCv.getBoundingClientRect();
      var cx, cy;
      if (e.touches && e.touches.length) {
        cx = e.touches[0].clientX;
        cy = e.touches[0].clientY;
      } else if (e.changedTouches && e.changedTouches.length) {
        cx = e.changedTouches[0].clientX;
        cy = e.changedTouches[0].clientY;
      } else {
        cx = e.clientX;
        cy = e.clientY;
      }
      return {
        x: cx - r.left,
        y: cy - r.top
      };
    }
    function brushR() {
      var s = scene.size();
      return Math.max(26, Math.min(44, Math.min(s.w, s.h) * 0.075));
    }
    function strokeTo(p, fromX, fromY) {
      var dx = p.x - fromX,
        dy = p.y - fromY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 0.6) return;
      travel += dist;
      var r = brushR();
      /* 抹过去的那条带子有多宽，就算多少面积 —— 比累加圆面积更接近手感
         （连续几个 wipe 圆是重叠的，按圆算会把进度虚高） */
      _cleared += dist * r * 2;
      var steps = Math.max(1, Math.ceil(dist / (r * 0.42)));
      for (var i = 1; i <= steps; i++) {
        var k = i / steps;
        var x = fromX + dx * k,
          y = fromY + dy * k;
        scene.wipe(x, y, r);
        if (!isRevealed) {
          var ddx = x - doorC.x,
            ddy = y - doorC.y;
          var rr = doorRadius();
          if (ddx * ddx + ddy * ddy < rr * rr) reveal('door');
        }
      }
      if (!wipedOnce) {
        wipedOnce = true;
        root.classList.add('wiped');
        hintTxt.textContent = '往 下 抹 · 门 在 下 面';
        ding(0.5);
      }
    }
    function down(e) {
      if (out || !alive) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType !== 'touch') return;
      if (e.touches && e.touches.length > 1) return;
      if (e.cancelable && String(e.type).indexOf('touch') === 0) e.preventDefault();
      var p = pos(e);
      drawing = true;
      travel = 0;
      lx = p.x;
      ly = p.y;
      scene.wipe(p.x, p.y, brushR());
      _cleared += brushR() * brushR() * 2.2;
      if (!wipedOnce) {
        wipedOnce = true;
        root.classList.add('wiped');
        hintTxt.textContent = '往 下 抹 · 门 在 下 面';
        ding(0.5);
      }
      if (global.PointerEvent && fogCv.setPointerCapture && e.pointerId !== undefined) {
        try {
          fogCv.setPointerCapture(e.pointerId);
        } catch (err) {}
      }
      /* 直接点在门上也算抹到了 */
      if (!isRevealed) {
        var dx = p.x - doorC.x,
          dy = p.y - doorC.y;
        var rr = doorRadius();
        if (dx * dx + dy * dy < rr * rr) reveal('tap');
      }
    }
    function move(e) {
      if (!drawing || out || !alive) return;
      if (e.cancelable && String(e.type).indexOf('touch') === 0) e.preventDefault();
      var p = pos(e);
      strokeTo(p, lx, ly);
      lx = p.x;
      ly = p.y;
    }
    function up() {
      if (!drawing) return;
      drawing = false;
      if (travel < 8) {
        var now = Date.now();
        if (now - lastTap < 330) {
          scene.refog();
          isRevealed = false;
          _cleared = 0;
          wipedOnce = false;
          root.classList.remove('door-open', 'wiped');
          enterBtn.setAttribute('tabindex', '-1');
          hintTxt.textContent = '抹 一 下 · 玻 璃 上 有 雾';
          ding(0.7);
        }
        lastTap = now;
      }
    }
    if (global.PointerEvent) {
      on(fogCv, 'pointerdown', down);
      on(fogCv, 'pointermove', move);
      on(fogCv, 'pointerup', up);
      on(fogCv, 'pointercancel', up);
    } else {
      on(fogCv, 'touchstart', down, {
        passive: false
      });
      on(fogCv, 'touchmove', move, {
        passive: false
      });
      on(fogCv, 'touchend', up);
      on(fogCv, 'touchcancel', up);
      /* 鼠标走 window：拖出 canvas 再松手也要收尾 */
      on(fogCv, 'mousedown', down);
      on(global, 'mousemove', function (e) {
        if (drawing) move(e);
      });
      on(global, 'mouseup', up);
    }

    /* 抹够了也开：找不到门的人不该被卡在这块玻璃前面 */
    function enough() {
      if (isRevealed) return;
      var s = scene.size();
      if (_cleared > s.w * s.h * 0.42) reveal('area');
    }

    /* ---- 兜底：40 秒没进去，自己把门露出来 ---- */
    later(function () {
      reveal('timeout');
    }, 40000);

    /* ---- 主循环 ---- */
    var last = 0,
      slow = 16,
      degraded = false;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!last) last = now;
      var dt = (now - last) / 1000;
      last = now;
      if (dt > 0.05) dt = 0.05;
      if (dt < 0) dt = 0;
      if (!degraded) {
        var ms = dt * 1000;
        slow = slow * 0.94 + ms * 0.06;
        if (slow > 28) {
          scene.degrade();
          degraded = true;
        }
      }
      scene.frame(now, dt);
      enough();
    }
    raf = requestAnimationFrame(frame);

    /* ---- resize ---- */
    var rt = 0;
    on(global, 'resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        scene.resize(); /* 会重建雾：擦痕没了，进度也得归零 */
        measureDoor();
        fit();
        _cleared = 0;
        if (!isRevealed) {
          wipedOnce = false;
          root.classList.remove('wiped');
          hintTxt.textContent = '抹 一 下 · 玻 璃 上 有 雾';
        }
      }, 200);
    });

    /* ---- 切后台停帧 ---- */
    on(document, 'visibilitychange', function () {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (alive && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });

    /* ---- 声音开关（与设置面板同源） ---- */
    var sBtn = root.querySelector('#splrSound');
    var sTxt = root.querySelector('#splrSoundTxt');
    var sOn = !!opts.soundOn;
    function paintSound() {
      sBtn.setAttribute('aria-pressed', sOn ? 'true' : 'false');
      sTxt.textContent = sOn ? '声 · 开' : '声 · 关';
    }
    on(sBtn, 'click', function (e) {
      e.stopPropagation();
      sOn = !sOn;
      paintSound();
      if (opts.onToggleSound) {
        try {
          opts.onToggleSound(sOn);
        } catch (err) {}
      }
    });

    /* ---- 退场：点门 → 白光 → 主界面 ---- */
    function makeLight() {
      var el = document.getElementById('splLight');
      if (!el) {
        el = document.createElement('div');
        el.id = 'splLight';
        el.setAttribute('aria-hidden', 'true');
        document.body.appendChild(el);
      }
      return el;
    }
    function beginOut() {
      if (out || !alive) return;
      out = true;
      alive = false;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      timers.forEach(function (id) {
        clearTimeout(id);
      });
      timers.length = 0;
      listeners.forEach(function (l) {
        l[0].removeEventListener(l[1], l[2], l[3]);
      });
      listeners.length = 0;
      root.style.pointerEvents = 'none';
      root.classList.add('blooming');
      if (opts.onEnter) {
        try {
          opts.onEnter();
        } catch (e) {}
      }
      var light = makeLight();
      later(function () {
        light.classList.add('on');
      }, 140);
      later(function () {
        if (root) root.classList.add('leaving');
      }, 300);
      later(function () {
        if (root) root.classList.add('dimming');
      }, 400);
      later(function () {
        light.classList.remove('on');
        light.classList.add('off');
      }, 520);
      later(function () {
        if (root) root.style.display = 'none';
      }, 1000);
      later(destroy, 1800);
    }
    function destroy() {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null;
      ctrl = null;
      var light = document.getElementById('splLight');
      if (light && light.parentNode) light.parentNode.removeChild(light);
      if (opts.onDone) {
        try {
          opts.onDone();
        } catch (e) {}
      }
    }
    on(enterBtn, 'click', function (e) {
      e.stopPropagation();
      beginOut();
    });

    /* 键盘：没揭示时 Enter 等于「一抹」；揭示后再按才走 */
    on(document, 'keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (document.activeElement === sBtn) return;
      e.preventDefault();
      if (!isRevealed) reveal('key');else beginOut();
    }, true);
    ctrl = {
      beginOut: beginOut,
      reveal: reveal,
      revealed: function revealed() {
        return isRevealed;
      },
      cleared: function cleared() {
        return _cleared;
      },
      door: function door() {
        return {
          x: doorC.x,
          y: doorC.y,
          r: doorRadius()
        };
      }
    };
    return true;
  }
  function skip() {
    if (ctrl && ctrl.beginOut) ctrl.beginOut();
  }
  global.NGSplashRain = {
    variant: 'rain',
    play: play,
    skip: skip,
    active: function active() {
      return !!root;
    },
    revealed: function revealed() {
      return ctrl ? ctrl.revealed() : false;
    },
    cleared: function cleared() {
      return ctrl ? ctrl.cleared() : 0;
    },
    door: function door() {
      return ctrl ? ctrl.door() : null;
    }
  };
})(window);
