/* =========================================================
   夜莺 · 14-perf-center.js
   性能监测中心（面板）
   ---------------------------------------------------------
   为什么单独做一页，而不是把 HUD 放大
     HUD 常驻在右下角，只能放三行字 —— 它回答的是「现在卡不卡」。
     但「为什么卡」要看的完全是另一组数字：屏幕到底给了多少 Hz、
     这一帧超预算多少、是主线程在忙还是合成器在丢帧、
     哪一页最慢、哪个面板打开最贵、内存有没有一路涨。

     所以这一页把探针的数据摊开：
       · 顶部大字：当前 fps / 屏幕上限 / 目标档位 / 达标率
       · 实时曲线：近 180 帧的帧间隔，超预算的点标红
       · 指标网格：14 项（p50/p95/p99、最长帧、掉帧密度、连卡、
         长任务、主线程延迟、JS 堆、DOM、canvas、可疑样式…）
       · 帧时间分布：五档占比条
       · 分场景排行 / 面板打开耗时
       · 帧率档位：自动 / 60 / 90 / 120（超出实测只写「可请求」，不替你否定硬件）；
         下面附刷新率诊断：最快帧间隔 / 稳定簇占比 / 累计采样 / 重新测

   数据全部来自 js/perf.js 的 NGPerf.snapshot()，这里只负责画。
   ========================================================= */

/* ---------------- 取数 ---------------- */

function pfSnap() {
  var p = window.NGPerf;
  if (!p || typeof p.snapshot !== 'function') {
    return {
      hz: 0, hzRaw: 0, hzFast: 0, hzConf: 0, hzSamples: 0, hzTotal: 0, hzRounds: 0,
      cap: 'auto', target: 60, targetReal: 60, budget: 16.7,
      frame: { fps: 0, p50: 0, p95: 0, p99: 0, worst: 0, jank: 0, n: 0, jankRate: 0, density: 0, pass: 0, streak: 0, gaps: 0, bad: 0 },
      hist: [0, 0, 0, 0, 0], curve: [], scenes: [], panels: [],
      long: { n: 0, worst: 0, last: [] }, loaf: { n: 0, block: 0, worst: 0 },
      lag: { cur: 0, max: 0, avg: 0 }, mem: { cur: 0, peak: 0 },
      dom: { all: 0, app: 0, canvas: 0, panels: 0 }, res: { n: 0, bytes: 0, slowest: [] },
      costly: { backdrop: 0, filter: 0, blend: 0, mask: 0, fixed: 0 },
      device: {}, nav: null, splash: false, ready: false
    };
  }
  var s = p.snapshot();
  s.ready = true;
  return s;
}

/* 帧率 → 一句人话（阈值按「屏幕真能给的档位」算，不用用户选的目标）
   —— 用户选 90、屏幕只有 60 时，60fps 就是这块屏的满分，
      拿 90 当分母会把它误判成「明显卡顿」。 */
function pfVerdict(s) {
  var base = s.targetReal || s.target || 60;
  var r = base ? s.frame.fps / base : 0;
  if (!s.frame.n) return { txt: '正在采样…', cls: 'idle' };
  if (r >= 0.92) return { txt: '流畅', cls: 'ok' };
  if (r >= 0.75) return { txt: '轻微掉帧', cls: 'warn' };
  if (r >= 0.5) return { txt: '明显卡顿', cls: 'warn' };
  return { txt: '严重卡顿', cls: 'bad' };
}

/* 目标档位一句话：屏幕上不去时把「请求」和「实际」分开写，别混成一个数 */
function pfTargetTxt(s) {
  if (s.cap === 'auto') return '自动 · ' + s.target + 'Hz';
  if (s.targetReal && s.targetReal !== s.target) return s.cap + 'Hz 目标 · 屏 ' + s.targetReal + 'Hz';
  return s.cap + ' · ' + s.target + 'Hz';
}

/* ---------------- 片段 ---------------- */

function pfCard(k, label, value, unit, hint) {
  return '<div class="pf-card">' +
    '<span class="pf-card__k">' + label + '</span>' +
    '<b class="pf-card__v"><span data-k="' + k + '">' + value + '</span><i>' + (unit || '') + '</i></b>' +
    (hint ? '<em class="pf-card__h" data-h="' + k + '">' + hint + '</em>' : '') +
  '</div>';
}

function pfGridHTML(s) {
  var f = s.frame, lag = s.lag, mem = s.mem, dom = s.dom, c = s.costly;
  return '' +
    '<div class="pf-grid">' +
      pfCard('fps', '当前帧率', f.fps, 'fps',
        (s.targetReal && s.targetReal !== s.target)
          ? ('目标 ' + s.target + ' · 屏 ' + s.targetReal)
          : ('目标 ' + s.target)) +
      pfCard('p50', '中位帧', f.p50, 'ms', '一半的帧快于此') +
      pfCard('p95', 'p95', f.p95, 'ms', '5% 的帧慢于此') +
      pfCard('p99', 'p99', f.p99, 'ms', '最慢的那 1%') +
      pfCard('worst', '最长帧', f.worst, 'ms', '单帧最长耗时') +
      pfCard('pass', '达标率', f.pass, '%', '≤' + Math.round(s.budget * 1.25) + 'ms') +
      pfCard('jankRate', '掉帧率', f.jankRate, '%', f.jank + '/' + f.n + ' 帧') +
      pfCard('density', '掉帧密度', f.density, '%', '损失时间 ÷ 采样时长') +
      pfCard('streak', '最长连卡', f.streak, '帧', '连续超预算') +
      pfCard('long', '长任务', s.long.n, '个', s.long.worst ? '最长 ' + s.long.worst + 'ms' : '无') +
      pfCard('lag', '主线程延迟', lag.cur, 'ms', '平均 ' + lag.avg + ' · 最大 ' + lag.max) +
      pfCard('heap', 'JS 堆', mem.cur || '—', 'MB', mem.peak ? '峰值 ' + mem.peak : '内核不支持') +
      pfCard('dom', 'DOM 节点', dom.all, '个', '#app ' + dom.app) +
      pfCard('canvas', 'Canvas', dom.canvas, '个', '含星空 / 粒子 / 光效') +
    '</div>';
}

function pfHistHTML(s) {
  var names = ['≤1.25× 预算', '≤2× 预算', '≤3× 预算', '≤6× 预算', '>6× 预算'];
  var cls = ['ok', 'ok', 'warn', 'warn', 'bad'];
  var tot = 0, i;
  for (i = 0; i < s.hist.length; i++) tot += s.hist[i];
  var out = '<div class="pf-hist">';
  for (i = 0; i < names.length; i++) {
    var p = tot ? Math.round(s.hist[i] / tot * 1000) / 10 : 0;
    out += '<div class="pf-hist__row">' +
      '<span class="pf-hist__n">' + names[i] + '</span>' +
      '<span class="pf-hist__bar"><i class="' + cls[i] + '" data-hb="' + i + '" style="width:' + p + '%"></i></span>' +
      '<b class="pf-hist__p" data-hp="' + i + '">' + p + '%</b>' +
    '</div>';
  }
  out += '<p class="pf-hist__tip">预算 ' + s.budget + 'ms/帧（' + (s.targetReal || s.target) + 'Hz）。超过 1.25 倍才算一次掉帧 —— ' +
    '人眼对 16ms 与 20ms 的差别几乎无感，但对 16ms 与 50ms 极其敏感。</p>';
  return out + '</div>';
}

function pfScenesHTML(s) {
  if (!s.scenes.length) return '<p class="pf-empty">还没采到分场景数据。把各个界面点一遍再回来。</p>';
  var out = '<div class="pf-table">';
  for (var i = 0; i < s.scenes.length; i++) {
    var r = s.scenes[i];
    var p = Math.max(2, Math.min(100, Math.round(r.fps / (s.target || 60) * 100)));
    out += '<div class="pf-row">' +
      '<b class="pf-row__n">' + escHTMLText(r.name) + '</b>' +
      '<span class="pf-row__bar"><i style="width:' + p + '%"></i></span>' +
      '<span class="pf-row__v">' + r.fps + 'fps</span>' +
      '<span class="pf-row__j">' + r.jank + '/' + r.n + ' 掉</span>' +
      '<span class="pf-row__w">最差 ' + r.worst + 'ms</span>' +
    '</div>';
  }
  out += '</div>';
  /* 只有「面板·性能中心」一行时，说明这一轮是刚打开才开始采样 —— 说清楚 */
  if (s.scenes.length === 1 && s.scenes[0].name === '面板·性能中心') {
    out += '<p class="pf-empty pf-empty--follow">现在就这一页。去标题 / 正文 / 存档各待几秒再回来，' +
      '这张表会按页分开算 —— 下次启动起会全程静默记录。</p>';
  }
  return out;
}

function pfPanelsHTML(s) {
  if (!s.panels.length) return '<p class="pf-empty">还没打开过面板。随便点开一页，这里会记下它的构建耗时。</p>';
  var out = '<div class="pf-table">';
  for (var i = s.panels.length - 1; i >= 0; i--) {
    var p = s.panels[i];
    var cls = p.block > 200 ? 'bad' : (p.block > 80 ? 'warn' : 'ok');
    out += '<div class="pf-row">' +
      '<b class="pf-row__n">' + escHTMLText(p.name) + '</b>' +
      '<span class="pf-row__v">阻塞 <i class="pf-tag pf-tag--' + cls + '">' + p.block + 'ms</i></span>' +
      '<span class="pf-row__j">首帧 +' + p.paint + 'ms</span>' +
      '<span class="pf-row__w">' + p.nodes + ' 节点' +
        (p.wait ? ' · 等 I/O ' + p.wait + 'ms' : '') +
        (p.leak ? ' · 露底 ' + p.leak + ' 帧' : '') + '</span>' +
    '</div>';
  }
  return out + '</div>';
}

function pfCapDesc(id, hz) {
  if (id === 'auto') return hz ? '跟随屏幕' : '探测中';
  var n = parseInt(id, 10) || 0;
  if (!hz) return '探测中';
  if (n > hz) return '可请求';        /* v3.6：不再写「屏幕不支持」——
                                         那是一次测量，不该拿来否定用户的硬件 */
  if (n === hz) return '满帧';
  return n <= 60 ? '省电 · 降发热' : '高刷';
}

function pfCapsHTML(s) {
  var list = [
    { id: 'auto', name: '自 动' },
    { id: '60', name: '60' },
    { id: '90', name: '90' },
    { id: '120', name: '120' }
  ];
  var out = '<div class="pf-caps">';
  for (var i = 0; i < list.length; i++) {
    var on = s.cap === list[i].id;
    var desc = pfCapDesc(list[i].id, s.hz);
    var over = !!s.hz && (parseInt(list[i].id, 10) || 0) > s.hz;
    out += '<button type="button" class="chip pf-cap' + (on ? ' is-on' : '') + (over ? ' is-over' : '') + '" ' +
      'data-act="perf-cap" data-cap="' + list[i].id + '">' +
      '<b>' + list[i].name + '</b><i>' + desc + '</i>' +
    '</button>';
  }
  out += '</div>';

  /* 刷新率诊断：把「凭什么说是 60」摊开给用户看，而不是只扔一个结论 */
  out += '<div class="pf-hz">' +
    '<div class="pf-hz__cell"><span>实测上限</span><b>' + (s.hz ? s.hz + 'Hz' : '探测中') + '</b></div>' +
    '<div class="pf-hz__cell"><span>最快帧间隔</span><b>' + (s.hzFast ? s.hzFast + 'ms' : '—') + '</b></div>' +
    '<div class="pf-hz__cell"><span>稳定簇占比</span><b>' + (s.hzConf ? Math.round(s.hzConf * 100) + '%' : '—') + '</b></div>' +
    '<div class="pf-hz__cell"><span>累计采样</span><b>' + (s.hzTotal || 0) + ' 帧 · ' + (s.hzRounds || 0) + ' 轮</b></div>' +
    '<button type="button" class="chip pf-hz__btn" data-act="perf-hz">重 新 测</button>' +
  '</div>';

  out += '<p class="pf-note">' + pfHzWhy(s) +
    '档位是<b>请求</b>不是<b>保证</b>：选 60 会给 GSAP 驱动的动画降频（省电、降发热）；' +
    '选 90/120 屏幕给得到就真跑，给不到就跟随系统。帧率上限由屏幕垂直同步决定，' +
    'JS 超不过硬件节拍；CSS 动画跑在合成线程，不受档位影响。' +
  '</p>';
  return out;
}

/* 用户选得比实测高时，给一句「可能是为什么」，而不是一句「不支持」 */
function pfHzWhy(s) {
  var want = s.cap === 'auto' ? 0 : (parseInt(s.cap, 10) || 0);
  if (!s.hz || !want || want <= s.hz) return '';

  /* App 内置浏览器（WebView 壳）普遍不向系统申请高刷：系统设置里能选 90，
     壳里的 rAF 仍然只拿 60。这是最常见的一种「屏幕明明支持却测不到」。 */
  var ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
  var wv = /;\s*wv\)/i.test(ua) || /AgentWeb/i.test(ua) || /WebCat/i.test(ua) || /; wv\b/i.test(ua);

  return '你选了 <b>' + want + '</b>，当前测到 <b>' + s.hz + 'Hz</b>。' +
    (wv ? '这个页面跑在 <b>App 内置浏览器</b>里 —— 这类壳通常不向系统申请高刷，' +
          '所以系统设置里能选 90、壳里的 rAF 仍只拿 60。这是壳的限制，不是页面代码；' +
          '同一份文件用系统浏览器（Chrome / 夸克 / 华为浏览器）打开，通常就能测到 90。'
        : '可能是探测时正赶上启动最忙的几秒（本版已改成持续测量，多待一会儿会自动升上去）。') +
    '点「重新测」并在标题页停几秒（星空在动时最容易测准）。';
}

/* ---------------- 面板 HTML ---------------- */

function perfCenterHTML() {
  var s = pfSnap();
  var v = pfVerdict(s);
  return '' +
  '<div class="panel perf-panel">' +
    '<div class="panel-inner">' +
      '<div class="panel-head">' +
        '<h2>' + ICON('gauge') + '性 能 监 测</h2>' +
        '<button class="icon-btn" data-act="close-panel">关 闭' + ICON('x') + '</button>' +
      '</div>' +

      '<div class="pf-hero pf-hero--' + v.cls + '" data-pf-hero>' +
        '<div class="pf-hero__main">' +
          '<b data-k="bigfps">' + (s.frame.fps || '--') + '</b><i>fps</i>' +
          '<em data-k="verdict">' + v.txt + '</em>' +
        '</div>' +
        '<div class="pf-hero__side">' +
          '<span>屏幕上限 <b data-k="hz">' + (s.hz ? s.hz + 'Hz' : '探测中') + '</b></span>' +
          '<span>目标档位 <b data-k="target">' + pfTargetTxt(s) + '</b></span>' +
          '<span>帧预算 <b data-k="budget">' + s.budget + 'ms</b></span>' +
        '</div>' +
      '</div>' +

      '<div class="pf-chart">' +
        '<canvas data-pf-curve></canvas>' +
        '<div class="pf-chart__lg">' +
          '<span><i class="ok"></i>在预算内</span>' +
          '<span><i class="bad"></i>超预算</span>' +
          '<span class="pf-chart__r" data-k="curveinfo">近 180 帧</span>' +
        '</div>' +
      '</div>' +

      '<h3 class="pf-sec">帧 与 主 线 程</h3>' +
      '<div data-pf-grid>' + pfGridHTML(s) + '</div>' +

      '<h3 class="pf-sec">帧 时 间 分 布</h3>' +
      '<div data-pf-hist>' + pfHistHTML(s) + '</div>' +

      '<h3 class="pf-sec">分 场 景（谁 在 拖 后 腿）</h3>' +
      '<div data-pf-scenes>' + pfScenesHTML(s) + '</div>' +

      '<h3 class="pf-sec">面 板 打 开 耗 时</h3>' +
      '<div data-pf-panels>' + pfPanelsHTML(s) + '</div>' +

      '<h3 class="pf-sec">帧 率 档 位</h3>' +
      '<div data-pf-caps>' + pfCapsHTML(s) + '</div>' +

      '<div class="pf-foot">' +
        '<button type="button" class="btn small" data-act="perf-reset">重 新 采 样</button>' +
        '<button type="button" class="btn small" data-act="perf-copy">复 制 报 告</button>' +
        '<button type="button" class="btn small ghost" data-act="perf-hud">悬 浮 窗</button>' +
      '</div>' +
      '<p class="pf-note pf-note--self">这一页本身也要占主线程：打开它时测到的帧率会略低于实际游玩时，' +
      '看「分场景」里除「面板 · 性能中心」以外的数字更接近真实体感。' +
      '打开过一次之后，以后每次启动都会在后台静默采样（不显示浮窗），分场景表才是完整的全程数据。</p>' +
    '</div>' +
  '</div>';
}

/* ---------------- 曲线 ---------------- */

function pfDrawCurve(cv, s) {
  if (!cv) return;
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var w = Math.round(cv.clientWidth || cv.parentNode.clientWidth || 300);
  var h = 96;
  if (!w) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
  }
  var g = null;
  try { g = cv.getContext('2d'); } catch (e) { return; }
  if (!g) return;

  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);

  var data = s.curve || [];
  var n = data.length;
  /* 纵轴：以「实际最长帧」为准，至少留到 1.6 倍预算。
     固定按 3 倍预算画的话，60fps 稳定时曲线会贴在底部一条直线 ——
     看不出任何起伏，也就看不出「偶尔抖一下」。 */
  var peak = 0;
  for (var q = 0; q < n; q++) if (data[q] > peak) peak = data[q];
  var maxMs = Math.max(s.budget * 1.6, peak * 1.2, 20);

  /* 预算线：画得比实际帧线更淡 —— 两者数值常常一样（满帧），
     同色同粗会糊成一条，反而看不出「达标线在哪」 */
  var by = h - (s.budget / maxMs) * h;
  g.strokeStyle = 'rgba(232,201,154,.20)';
  g.lineWidth = 1;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.moveTo(0, by);
  g.lineTo(w, by);
  g.stroke();
  g.setLineDash([]);

  if (!n) return;

  var step = n > 1 ? w / (n - 1) : w;

  /* 折线：逐段画，超预算的段用红 */
  g.lineWidth = 1.4;
  g.lineJoin = 'round';
  var prevX = 0, prevY = 0, prevBad = false;
  for (var i = 0; i < n; i++) {
    var x = i * step;
    var y = h - Math.min(1, data[i] / maxMs) * h;
    var bad = data[i] > s.budget * 1.25;
    if (i > 0) {
      g.strokeStyle = (bad || prevBad) ? 'rgba(224,138,122,.9)' : 'rgba(232,201,154,.72)';
      g.beginPath();
      g.moveTo(prevX, prevY);
      g.lineTo(x, y);
      g.stroke();
    }
    prevX = x; prevY = y; prevBad = bad;
  }

  /* 最后一帧的亮点 */
  g.fillStyle = 'rgba(242,220,179,.95)';
  g.beginPath();
  g.arc(prevX, prevY, 2.2, 0, Math.PI * 2);
  g.fill();

  /* 纵轴刻度（右对齐，两档就够，不抢视线） */
  g.fillStyle = 'rgba(232,201,154,.34)';
  g.font = '9px ui-monospace,monospace';
  g.textAlign = 'right';
  g.fillText(Math.round(maxMs) + 'ms', w - 2, 9);
  g.fillText(Math.round(s.budget) + 'ms', w - 2, by - 3);
}

/* ---------------- 局部刷新 ---------------- */

function pfSetText(root, k, v) {
  var el = root.querySelector('[data-k="' + k + '"]');
  if (!el) return;
  if (el.__v === v) return;          // 值没变就不碰 DOM（减少样式失效）
  el.__v = v;
  el.textContent = v;
}

function pfSetHint(root, k, v) {
  var el = root.querySelector('[data-h="' + k + '"]');
  if (!el) return;
  if (el.__v === v) return;
  el.__v = v;
  el.textContent = v;
}

/* 14 张卡只改数字，不重建节点 —— 性能面板自己不能成为掉帧源。
   原来每 600ms `innerHTML = pfGridHTML()` 会销毁重建约 60 个节点，
   面板开着时本身就会掉 1~2 帧，量出来的数还怎么信。 */
function pfGridUpdate(root, s) {
  var f = s.frame, lag = s.lag, mem = s.mem, dom = s.dom;
  pfSetText(root, 'fps', f.fps);
  pfSetHint(root, 'fps', '目标 ' + s.target);
  pfSetText(root, 'p50', f.p50);
  pfSetText(root, 'p95', f.p95);
  pfSetText(root, 'p99', f.p99);
  pfSetText(root, 'worst', f.worst);
  pfSetText(root, 'pass', f.pass);
  pfSetHint(root, 'pass', '≤' + Math.round(s.budget * 1.25) + 'ms');
  pfSetText(root, 'jankRate', f.jankRate);
  pfSetHint(root, 'jankRate', f.jank + '/' + f.n + ' 帧');
  pfSetText(root, 'density', f.density);
  pfSetText(root, 'streak', f.streak);
  pfSetText(root, 'long', s.long.n);
  pfSetHint(root, 'long', s.long.worst ? '最长 ' + s.long.worst + 'ms' : '无');
  pfSetText(root, 'lag', lag.cur);
  pfSetHint(root, 'lag', '平均 ' + lag.avg + ' · 最大 ' + lag.max);
  pfSetText(root, 'heap', mem.cur || '—');
  pfSetHint(root, 'heap', mem.peak ? '峰值 ' + mem.peak : '内核不支持');
  pfSetText(root, 'dom', dom.all);
  pfSetHint(root, 'dom', '#app ' + dom.app);
  pfSetText(root, 'canvas', dom.canvas);
}

function paintPerfCenter(root, s) {
  if (!root || !s) return;
  var v = pfVerdict(s);
  var f = s.frame;

  /* hero */
  var hero = root.querySelector('[data-pf-hero]');
  if (hero) hero.className = 'pf-hero pf-hero--' + v.cls;
  var big = root.querySelector('[data-k="bigfps"]');
  if (big) {
    var nv = String(f.fps || '--');
    if (big.__v !== nv) { big.__v = nv; big.textContent = nv; }
  }
  pfSetText(root, 'verdict', v.txt);
  pfSetText(root, 'hz', s.hz ? s.hz + 'Hz' : '探测中');
  pfSetText(root, 'target', pfTargetTxt(s));
  pfSetText(root, 'budget', s.budget + 'ms');

  /* 网格：只改数字，不重建 */
  pfGridUpdate(root, s);

  /* 曲线 */
  pfDrawCurve(root.querySelector('[data-pf-curve]'), s);
  pfSetText(root, 'curveinfo', '近 ' + (s.curve ? s.curve.length : 0) + ' 帧');

  /* 分布：只改宽度与数字，不重建节点 */
  var tot = 0, i;
  for (i = 0; i < s.hist.length; i++) tot += s.hist[i];
  for (i = 0; i < 5; i++) {
    var p = tot ? Math.round(s.hist[i] / tot * 1000) / 10 : 0;
    var bar = root.querySelector('[data-hb="' + i + '"]');
    var pct = root.querySelector('[data-hp="' + i + '"]');
    if (bar) bar.style.width = p + '%';
    if (pct && pct.__v !== p) { pct.__v = p; pct.textContent = p + '%'; }
  }

  /* 两张表与档位：数量少，直接换 HTML。
     档位按钮只在「档位 / 实测值 / 轮数」变了时重建 —— 每 600ms 换一次按钮，
     正好按下去的那一下会被换掉，点击就丢了。 */
  var sc = root.querySelector('[data-pf-scenes]');
  if (sc) sc.innerHTML = pfScenesHTML(s);
  var pn = root.querySelector('[data-pf-panels]');
  if (pn) pn.innerHTML = pfPanelsHTML(s);
  var cp = root.querySelector('[data-pf-caps]');
  if (cp) {
    var sig = s.cap + '|' + s.hz + '|' + s.hzFast + '|' + s.hzRounds + '|' + s.target + '|' + s.targetReal;
    if (cp.__sig !== sig) { cp.__sig = sig; cp.innerHTML = pfCapsHTML(s); }
  }
}

/* ---------------- 启动 / 生命周期 ----------------
   面板重绘（rebuildPanel 原地 patch）不会重新跑 builder，
   所以定时器不能挂在「打开」那一次上 —— 必须自己认 DOM：
   找不到 .perf-panel 或 panel 已经不是 perf，就自行退场。 */
var pfTimer = 0;
var pfHudPaused = false;

function perfCenterStart() {
  if (pfTimer) return;
  /* 浮窗压在面板上（z 320 > 100），会挡住下半屏的指标卡。
     打开就收起来，离开再还原 —— 只还原「本来开着」的那种。 */
  if (window.NGPerf && NGPerf.hudVisible && NGPerf.hudVisible()) {
    NGPerf.hud(false);
    pfHudPaused = true;
  }
  pfTimer = setInterval(function () {
    var root = document.querySelector('.perf-panel');
    if (!root || (typeof panel === 'string' && panel !== 'perf')) {
      clearInterval(pfTimer);
      pfTimer = 0;
      if (pfHudPaused && window.NGPerf && NGPerf.hud) { NGPerf.hud(true); pfHudPaused = false; }
      return;
    }
    /* 每 600ms 一次：足够跟上操作，又不会自己把帧率压下去。
       曲线每 600ms 重画一次（canvas 重绘比改文字贵，但 180 个点很便宜）。 */
    var s = pfSnap();
    paintPerfCenter(root, s);
  }, 600);
}

/* 面板里的「悬 浮 窗」按钮。
   不能只调 NGPerf.start()：start 已经在跑时它会直接 return，按钮就成了摆设。
   这里显式打开浮窗，并把「关面板时恢复」的标记清掉 —— 用户已经自己开了，
   再恢复一次会变成「关掉又冒出来」。 */
function pfHudOn() {
  if (!window.NGPerf) return false;
  if (NGPerf.start) NGPerf.start(true);
  pfHudPaused = false;
  if (NGPerf.markAuto) NGPerf.markAuto();
  if (NGPerf.hud) NGPerf.hud(true, true);   // true,true = 记住这个选择
  return true;
}

function openPerfCenter() {
  if (window.NGPerf && NGPerf.start) {
    /* silent：只启动采样，别顺手把浮窗建出来。否则 perfCenterStart 会把它
       误判成「用户本来开着」，收起来之后又在关面板时还原 —— 凭空冒一个浮窗。 */
    NGPerf.start(true);
    /* 记住「用户在意性能」：下次冷启动就静默采样，
       这样「分场景」里能看到从开屏到现在的每一页，而不是只有面板自己 */
    if (NGPerf.markAuto) NGPerf.markAuto();
  }
  if (panel === 'perf') { closePanel(); return; }
  var from = panel;
  panel = 'perf';
  /* v7.7：从设置里进性能中心，把设置自己的返回层暂存好，退回去时还给它 */
  if (from && from !== 'keys' && from !== 'menu') panelBackDeep = { panel: from, back: panelBack || null };
  panelBack = from || menuBack();
  stopSpeak();
  sfx('panelOpen');
  rebuildPanel({ animate: true });
  perfCenterStart();
  /* 开面板时补测一轮：启动那几轮可能赶上开屏最忙、或者根本没跑到。
     面板自己在持续重绘（曲线 + 数字），合成器是活跃的，这时测反而准。 */
  if (window.NGPerf && NGPerf.reprobe) NGPerf.reprobe();
}

/* 依赖 12-map-panel-keys.js 的 PANEL_BUILDERS —— 本文件在它之前加载，
   所以这里只声明函数，注册由 12 完成（见 PANEL_BUILDERS 里的 perf 项）。 */
