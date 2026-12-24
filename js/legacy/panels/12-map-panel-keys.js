/* ng-es5 bc7ecf4e08aad356 */
/* =========================================================
   夜莺 · 12-map-panel-keys.js
   夜地图 · 快捷键 · 面板构建表 · 面板核心
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 7470–8087 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* 面板开关：只增删面板 DOM，不重播打字机 */
/* =========================================================
   v1.8 · N1 夜地图（分支可视化）
   ---------------------------------------------------------
   数据全部从故事配置静态推导（零新增存储）：
     节点 = night.nodes · 边 = choices[].to · 起点 = startNode
     到访 = ns.visited[id] · 当前 = ns.node · 结局 = node.ending
   布局 = BFS 分层（层 → 列，列内按父层均值排序减少交叉）
   渲染 = 手写 SVG（viewBox 自适应；点节点出 tooltip）
   性能 = 节点 ≤120，一次构建，无订阅、无逐帧 Canvas
   ========================================================= */
function nightGraphStats(night, ns) {
  var nodes = night && night.nodes || {};
  var total = Object.keys(nodes).length;
  var visitedN = 0;
  Object.keys(ns.visited || {}).forEach(function (id) {
    if (nodes[id] && ns.visited[id] > 0) visitedN++;
  });
  return {
    total: total,
    visitedN: visitedN
  };
}
function buildNightGraph(night, ns) {
  var nodes = night && night.nodes || {};
  var adj = {},
    indeg = {};
  Object.keys(nodes).forEach(function (id) {
    adj[id] = [];
    indeg[id] = 0;
  });
  Object.keys(nodes).forEach(function (from) {
    (nodes[from].choices || []).forEach(function (c) {
      var to = c && c.to;
      if (to && nodes[to] && adj[from].indexOf(to) < 0) {
        adj[from].push(to);
        indeg[to]++;
      }
    });
  });

  /* BFS 求层（不可达节点单独放最后一列，避免丢失） */
  var depth = {};
  var start = night && night.startNode || Object.keys(nodes)[0];
  if (!start || !nodes[start]) {
    return {
      pos: {},
      adj: adj,
      cols: {},
      w: 320,
      h: 240,
      visits: {},
      current: null,
      endings: []
    };
  }
  depth[start] = 0;
  var q = [start];
  var _loop = function _loop() {
    var cur = q.shift();
    (adj[cur] || []).forEach(function (to) {
      if (depth[to] === undefined) {
        depth[to] = depth[cur] + 1;
        q.push(to);
      }
    });
  };
  while (q.length) {
    _loop();
  }
  var maxD = 0;
  Object.keys(depth).forEach(function (k) {
    maxD = Math.max(maxD, depth[k]);
  });
  Object.keys(nodes).forEach(function (id) {
    if (depth[id] === undefined) depth[id] = maxD + 1;
  });

  /* 列内排序：按父层均值 */
  var parents = {};
  Object.keys(adj).forEach(function (from) {
    return adj[from].forEach(function (to) {
      (parents[to] = parents[to] || []).push(from);
    });
  });
  var avgParentDepth = function avgParentDepth(id) {
    var ps = parents[id] || [];
    if (!ps.length) return 0;
    return ps.reduce(function (s, p) {
      return s + (depth[p] || 0);
    }, 0) / ps.length;
  };
  var cols = {};
  Object.keys(nodes).forEach(function (id) {
    (cols[depth[id]] = cols[depth[id]] || []).push(id);
  });
  Object.keys(cols).forEach(function (d) {
    cols[d].sort(function (a, b) {
      return avgParentDepth(a) - avgParentDepth(b) || String(a).localeCompare(String(b));
    });
  });

  /* 几何：列间距 78，行间距 54，边距 34 */
  var X = function X(d) {
    return 34 + d * 78;
  };
  var Y = function Y(d, i) {
    return 34 + i * 54;
  };
  var pos = {};
  Object.keys(cols).forEach(function (d) {
    cols[d].forEach(function (id, i) {
      pos[id] = {
        x: X(Number(d)),
        y: Y(Number(d), i),
        depth: Number(d),
        row: i
      };
    });
  });
  var maxRows = Math.max.apply(null, Object.keys(cols).map(function (d) {
    return cols[d].length;
  }).concat([1]));
  var w = Math.max(320, 34 + (maxD + 2) * 78);
  var h = Math.max(240, 34 + maxRows * 54);
  return {
    pos: pos,
    adj: adj,
    cols: cols,
    w: w,
    h: h,
    visits: ns.visited || {},
    current: ns.node,
    endings: Object.keys(nodes).filter(function (id) {
      return nodes[id].ending;
    })
  };
}

/* 边的曲线：从右边缘到左边缘的水平三次贝塞尔 */
function mapEdgePath(a, b) {
  var x1 = a.x + 10,
    y1 = a.y,
    x2 = b.x - 10,
    y2 = b.y;
  var mx = (x1 + x2) / 2;
  return 'M' + x1 + ',' + y1 + 'C' + mx + ',' + y1 + ' ' + mx + ',' + y2 + ' ' + x2 + ',' + y2;
}
function mapHTML() {
  var night = currentNightCfg();
  var ns = currentNightState();
  var g = buildNightGraph(night, ns);
  var stat = nightGraphStats(night, ns);
  var nodes = night.nodes || {};
  if (!stat.total) {
    return "\n  <div class=\"panel map-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('grip-vertical'), "\u8D70 \u8FC7 \u7684 \u8DEF</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <div class=\"ng-empty\"><b>\u8FD9 \u4E00 \u591C \u8FD8 \u6CA1 \u6709 \u8DEF</b><span>\u6545 \u4E8B \u914D \u7F6E \u91CC \u6CA1 \u6709 nodes</span></div>\n    </div>\n  </div>");
  }

  /* 边：先去重，再按「两端是否都走过」上色 */
  var seen = {};
  var edges = '';
  Object.keys(g.adj).forEach(function (from) {
    g.adj[from].forEach(function (to) {
      var key = from + '>' + to;
      if (seen[key]) return;
      seen[key] = 1;
      var a = g.pos[from],
        b = g.pos[to];
      if (!a || !b) return;
      var walked = (g.visits[from] || 0) > 0 && (g.visits[to] || 0) > 0;
      edges += "<path class=\"map-edge".concat(walked ? ' is-walked' : '', "\" d=\"").concat(mapEdgePath(a, b), "\"></path>");
    });
  });

  /* 节点 */
  var dots = '';
  Object.keys(g.pos).forEach(function (id) {
    var p = g.pos[id];
    var v = g.visits[id] || 0;
    var isNow = id === g.current;
    var isEnd = g.endings.indexOf(id) >= 0;
    var cls = ['map-node', v > 0 ? 'is-visited' : 'is-unvisited', isNow ? 'is-current' : '', isEnd ? 'is-ending' : ''].filter(Boolean).join(' ');
    dots += "<g class=\"".concat(cls, "\" data-act=\"map-node\" data-id=\"").concat(id, "\" data-v=\"").concat(v, "\" data-d=\"").concat(p.depth, "\"\n      transform=\"translate(").concat(p.x, ",").concat(p.y, ")\" tabindex=\"0\" role=\"button\" aria-label=\"\u8282\u70B9 ").concat(id, "\">\n      ").concat(isNow ? '<circle class="map-node__ring" r="13"></circle>' : '', "\n      <circle r=\"8\"></circle>\n      ").concat(v > 1 ? "<text y=\"3.5\">".concat(v, "</text>") : '', "\n    </g>");
  });
  return "\n  <div class=\"panel map-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('grip-vertical'), "\u8D70 \u8FC7 \u7684 \u8DEF</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <p class=\"panel-tip\">").concat(night.name || '', " \xB7 \u5230 \u8FC7 <b>").concat(stat.visitedN, "</b> / ").concat(stat.total, " \u4E2A \u5730 \u65B9 \xB7 \u70B9 \u8282 \u70B9 \u770B \u8BE6 \u60C5</p>\n      <div class=\"map-scroll\">\n        <svg class=\"map-svg\" viewBox=\"0 0 ").concat(g.w, " ").concat(g.h, "\" width=\"").concat(g.w, "\" height=\"").concat(g.h, "\"\n          preserveAspectRatio=\"xMinYMin meet\" role=\"img\" aria-label=\"\u591C\u5730\u56FE\">\n          ").concat(edges).concat(dots, "\n        </svg>\n      </div>\n      <div class=\"map-legend\">\n        <span><i class=\"is-visited\"></i>\u8D70 \u8FC7</span>\n        <span><i class=\"is-unvisited\"></i>\u6CA1 \u8D70 \u8FC7</span>\n        <span><i class=\"is-ending\"></i>\u7ED3 \u5C40</span>\n        <span><i class=\"is-current\"></i>\u6B64 \u523B</span>\n      </div>\n      <div class=\"map-tip\" data-map-tip hidden></div>\n    </div>\n  </div>");
}

/* 点节点：浮出 tooltip（不改任何 S 字段 —— 只读） */
function mapNodeTip(el) {
  var root = panelEl();
  if (!root || !el) return;
  var id = el.dataset.id || '';
  var v = Number(el.dataset.v) || 0;
  var d = Number(el.dataset.d) || 0;
  var night = currentNightCfg();
  var node = (night.nodes || {})[id] || {};
  var isEnd = !!node.ending;
  var mem = isEnd ? (CFG.memories || []).find(function (m) {
    return m.id === node.ending;
  }) || {} : null;
  var now = currentNightState().node === id;
  var box = root.querySelector('[data-map-tip]');
  if (!box) return;
  box.hidden = false;
  box.innerHTML = "<b>\u7B2C ".concat(night.order || '?', " \u591C \xB7 \u7B2C ").concat(d + 1, " \u5C42</b>\n    <span>").concat(v > 0 ? '到 过 ' + v + ' 次' : '没 到 过', "</span>\n    ").concat(isEnd ? "<span class=\"is-end\">\u7ED3 \u5C40 \xB7 ".concat(mem ? S.seenMemories.includes(mem.id) ? mem.name : '？ ？ ？' : '？ ？ ？', "</span>") : '', "\n    ").concat(now ? '<span class="is-now">此 刻 在 这 里</span>' : '');
  sfx('click');
  var ring = el.querySelector('.map-node__ring');
  if (ring && MO.mapPulse) MO.mapPulse(ring, {
    seconds: 0.9
  });
}

/* =========================================================
   v2.2 · 快捷键总览（按 ? 或从设置 › 系统 打开）
   ---------------------------------------------------------
   这里只负责「画」：每一条都必须与文件末尾 keydown 里真正绑定的行为一致。
   改键位 → 两处一起改（绑定在 keydown，说明在这里）。
   关闭：Esc / 点遮罩 / 右上角；从哪个面板进来，关闭后退回哪个面板。
   ========================================================= */
var SHORTCUT_GROUPS = [{
  id: 'read',
  icon: 'file-text',
  name: '阅 读',
  rows: [{
    keys: ['空格', '回车'],
    name: '跳 过 打 字 / 选 第 一 个',
    desc: '正在逐字输出：一次铺完这一段；字打完之后：走第一个可用选项'
  }, {
    keys: ['A'],
    name: '自 动 阅 读 开 / 关',
    desc: '只走「唯一去处」，字打完之后才开始计时；HUD 右上角同一枚按钮可直接点'
  }, {
    keys: ['H'],
    name: '沉 浸 阅 读',
    desc: '隐藏界面、只留正文与一盏提灯；再按一次退出（触摸设备点右上角）'
  }, {
    keys: ['F'],
    name: '专 注 阅 读',
    desc: '淡化 HUD 与侧栏，保留正文和选项；右上角或再按 F 退出（v12）'
  }, {
    keys: ['Q'],
    name: '摘 句',
    desc: '收下屏幕上的最后一句，存进「回忆 › 摘句」；结局页也能用。同一句不会重复收，纯本地'
  }, {
    keys: ['L'],
    name: '回 看',
    desc: '翻读过的段落，新的在上；面板里上下滚动'
  }]
}, {
  id: 'panel',
  icon: 'layers',
  name: '面 板',
  rows: [{
    keys: ['Esc'],
    name: '关 闭 面 板 / 浮 层',
    desc: '成就详情浮层先关浮层；从「菜单」进来的子面板退回菜单一层'
  }, {
    keys: ['S'],
    name: '设 置 开 / 关',
    desc: '标题页与正文都可用；面板开着时按 S 收起设置'
  }, {
    keys: ['?'],
    name: '这 一 页',
    desc: 'Shift + / ；再按一次（或 Esc）收起'
  }, {
    keys: ['1 – 9'],
    name: '切 换 音 效 方 案',
    desc: '只在设置面板内生效：数字 = 方案卡片左上角那个编号'
  }]
}, {
  id: 'touch',
  icon: 'grip-vertical',
  name: '触 屏 / 鼠 标',
  rows: [{
    keys: ['点 正 文'],
    name: '跳 过 打 字',
    desc: '不想等逐字输出时，点一下正文空白处'
  }, {
    keys: ['HUD'],
    name: '摘 句 / 沉 浸 / 自 动 / 回 看 / 菜 单',
    desc: '「线索」旁那枚书签是摘句；右上角依次是自动、语言、沉浸、回看、菜单'
  }]
}];
function keysHTML() {
  var one = function one(g) {
    return "\n    <div class=\"keys-group\">\n      <div class=\"keys-group-name\">".concat(ICON(g.icon)).concat(g.name, "</div>\n      ").concat(g.rows.map(function (r) {
      return "\n        <div class=\"keys-row\">\n          <div class=\"keys-k\">".concat(r.keys.map(function (k) {
        return "<kbd class=\"kbd\">".concat(k, "</kbd>");
      }).join(''), "</div>\n          <div class=\"keys-txt\">\n            <div class=\"keys-name\">").concat(r.name, "</div>\n            <div class=\"keys-desc\">").concat(r.desc, "</div>\n          </div>\n        </div>");
    }).join(''), "\n    </div>");
  };
  return "\n  <div class=\"panel keys-panel\">\n    <div class=\"keys-mask\" data-act=\"close-panel\" aria-hidden=\"true\"></div>\n    <div class=\"panel-inner\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"keysPanelTitle\">\n      <div class=\"panel-head\">\n        <h2 id=\"keysPanelTitle\">".concat(ICON('keyboard'), "\u5FEB \u6377 \u952E</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">").concat(panelBack ? ICON('chevron-left') + '返 回' : '关 闭' + ICON('x'), "</button>\n      </div>\n      <p class=\"keys-lead\">\u4E0B\u9762\u6BCF\u4E00\u6761\u90FD\u5BF9\u5E94\u8FD9\u4E00\u7248\u771F\u6B63\u7ED1\u5B9A\u7684\u64CD\u4F5C\uFF1B\u70B9\u906E\u7F69\u3001\u6309 Esc \u6216\u53F3\u4E0A\u89D2\u90FD\u80FD\u5173\u6389\u3002</p>\n      ").concat(SHORTCUT_GROUPS.map(one).join(''), "\n      <p class=\"panel-note\">\u79FB \u52A8 \u7AEF \u540C \u6837 \u53EF \u7528 \xB7 \u952E \u76D8 \u53EA \u5728 \u6709 \u952E \u76D8 \u7684 \u8BBE \u5907 \u4E0A \u9700 \u8981</p>\n    </div>\n  </div>");
}
var PANEL_BUILDERS = {
  clues: cluesHTML,
  log: logHTML,
  memories: memoriesHTML,
  achievements: achievementsHTML,
  nights: nightsHTML,
  settings: settingsHTML,
  saves: savesHTML,
  menu: gameMenuHTML,
  /* v1.8 */
  diag: diagHTML,
  map: mapHTML,
  stats: statsHTML,
  /* v2.1：存档码 */
  savecode: saveCodeHTML,
  /* v2.2：快捷键总览（?） */
  keys: keysHTML,
  /* v12：阅读舱（js/app/21-living.js） */
  living: livingHTML,
  /* v3.5：性能监测中心（js/panels/14-perf-center.js）
     用包装函数而不是直接引用 —— 万一那支文件没打进包，
     这里也只是「打开性能中心报一句」，不会连累整张面板表。 */
  perf: function perf() {
    return typeof perfCenterHTML === 'function' ? perfCenterHTML() : '<div class="panel"><div class="panel-inner"><div class="panel-head"><h2>性 能 监 测</h2>' + '<button class="icon-btn" data-act="close-panel">关 闭</button></div>' + '<p class="pf-empty">性能模块没加载（js/panels/14-perf-center.js）。</p></div></div>';
  },
  /* v5.0 · 作品导览时间线（js/panels/15-gallery.js）
     同样用包装函数：万一那支文件没打进包，只是「打开导览报一句」，不连累面板表。 */
  gallery: function gallery() {
    return typeof galleryHTML === 'function' ? galleryHTML() : '<div class="panel"><div class="panel-inner"><div class="panel-head"><h2>作 品 导 览</h2>' + '<button class="icon-btn" data-act="close-panel">关 闭</button></div>' + '<p class="panel-tip">导览模块没加载（js/panels/15-gallery.js）。</p></div></div>';
  },
  /* v7.1 · 夜莺信箱（js/panels/16-letter.js）同样是包装函数 */
  letter: function letter() {
    return typeof letterHTML === 'function' ? letterHTML() : '<div class="panel"><div class="panel-inner"><div class="panel-head"><h2>夜 莺 信 箱</h2>' + '<button class="icon-btn" data-act="close-panel">关 闭</button></div>' + '<p class="panel-tip">信箱模块没加载（js/panels/16-letter.js）。</p></div></div>';
  }
};

/* =========================================================
   v3.3 · 面板底幕开关
   ---------------------------------------------------------
   #ngVeil（index.html 里那块纯色层）不是装饰，是兜底：
   只要「马上要有面板」或「面板已经在」，它就必须是不透明的。
   于是面板这条链上任何一个环节出问题 —— 构建抛错、render 整屏重写、
   异步载入存档后重绘、弱 GPU 丢了一层合成 —— 屏幕上露出的都是
   和面板一模一样的一块底色，不会是标题页。
   ---------------------------------------------------------
   为什么不做成「有 .panel 就亮」：面板插入是同步的，等 MutationObserver
   或下一次样式计算再点亮，那一帧就已经画出去了。必须在动手之前点亮。
   ========================================================= */
var deckTimer = null,
  deckGuard = null;

/* 底幕节点放在 #app 里面（原因见 index.html 的注释）：
   #app 是 z-index:4 的层叠上下文，body 下的层压不过它。
   这里不用 :scope —— 旧内核（Chrome 49）不认。 */
function ensureVeil() {
  var host = document.getElementById('app');
  if (!host || host.querySelector('.ng-veil')) return;
  host.insertAdjacentHTML('afterbegin', '<div class="ng-veil" aria-hidden="true"></div>');
}
function deckUp() {
  ensureVeil();
  document.documentElement.classList.add('ng-deck');
  if (deckTimer) {
    clearTimeout(deckTimer);
    deckTimer = null;
  }
  if (deckGuard) clearTimeout(deckGuard);
  /* 兜底：面板没插进来（构建抛错 / 被别的路径摘掉）时，底幕不能一直盖着 */
  deckGuard = setTimeout(function () {
    deckGuard = null;
    if (!document.querySelector('#app > .panel')) document.documentElement.classList.remove('ng-deck');
  }, 1600);
}
function deckDown() {
  if (deckGuard) {
    clearTimeout(deckGuard);
    deckGuard = null;
  }
  if (deckTimer) clearTimeout(deckTimer);
  /* 80ms：面板退场动画跑完、DOM 已摘掉之后再熄，避免熄早了露底 */
  deckTimer = setTimeout(function () {
    deckTimer = null;
    if (!document.querySelector('#app > .panel')) document.documentElement.classList.remove('ng-deck');
  }, 80);
}

/* 当前面板元素：只认 #app 内的，不要误伤挂在 body 上的公告面板 */
/* v3.2 · 取第一个「不在退场中」的面板。
   ---------------------------------------------------------
   换页时旧面板会打上 data-ng-stale 垫在下面 220ms（见 rebuildPanel），
   这一瞬间 DOM 里有两个 .panel。原来直接 querySelector('.panel') 拿的是
   **旧的那张**，于是 enterPanel / mountSaveWheel 全作用到一张马上要被摘掉的
   节点上，新面板反而没人管 —— 表现就是换页后新面板没有入场、旧面板被
   重新点亮又瞬间消失。

   为什么不用「取最后一个」：.notice-panel（公告浮层）也是 .panel，
   它排在整个列表最后，取最后一个会把它当成当前面板。
   只跳过 stale 是最小改动，其余语义与原来完全一致。 */
function panelEl() {
  var all = app.querySelectorAll('.panel');
  for (var i = 0; i < all.length; i++) {
    if (!all[i].hasAttribute('data-ng-stale')) return all[i];
  }
  return null;
}

/* ---------------------------------------------------------
   面板「原地更新」而不是「重建」
   ---------------------------------------------------------
   原来的做法是 remove() 旧面板 + insertAdjacentHTML 新面板。
   在手机上这会有两个后果：
     ① .panel 是全屏 fixed + backdrop-filter 的图层，删掉再插回来
        必然有一帧重合成 → 每点一下设置就闪一次（就是这次的 bug）
     ② 面板内滚动位置、正在拖的滑杆、:hover 状态、输入焦点全丢

   所以改成逐节点比对：结构一致就只写「不一样的属性 / 文本」，
   只有子节点数量真的变了（某一行只在特定设置下出现）才替换那一层。
   --------------------------------------------------------- */
function patchNode(oldNode, newNode) {
  if (!oldNode || !newNode) return false;
  if (oldNode.nodeType !== newNode.nodeType) return false;

  /* 文本 / 注释：直接改内容（unlocked 名字、计数、说明文字都在这里更新） */
  if (oldNode.nodeType !== 1) {
    if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
    return true;
  }
  if (oldNode.tagName !== newNode.tagName) return false;

  /* 属性：先删掉新节点没有的，再写值不同的
     —— class 变化就是 chip 的 active 态，data-* 是选项状态 */
  var oa = oldNode.attributes,
    na = newNode.attributes;
  for (var i = oa.length - 1; i >= 0; i--) {
    var n = oa[i].name;
    if (!newNode.hasAttribute(n)) oldNode.removeAttribute(n);
  }
  for (var _i = 0; _i < na.length; _i++) {
    var _n = na[_i].name,
      v = na[_i].value;
    /* 别去动正在被拖动的滑杆：写了 value 会把手指按住的滑块顶回去 */
    if (_n === 'value' && document.activeElement === oldNode) continue;
    if (oldNode.getAttribute(_n) !== v) oldNode.setAttribute(_n, v);
  }

  /* 子节点：数量相同 → 递归比对；数量不同 → 只替换这一层 */
  var oc = oldNode.childNodes,
    nc = newNode.childNodes;
  if (oc.length === nc.length) {
    var ok = true;
    for (var _i2 = 0; _i2 < nc.length && ok; _i2++) ok = patchNode(oc[_i2], nc[_i2]);
    if (ok) return true;
  }
  oldNode.replaceChildren.apply(oldNode, Array.prototype.slice.call(nc));
  return true;
}

/* 补丁期间保住焦点：万一正在聚焦的控件被换掉，补完之后找回来 */
function withPanelFocus(sel, fn) {
  fn();
  if (!sel) return;
  var root = panelEl();
  if (!root) return;
  if (root.contains(document.activeElement)) return;
  var again = root.querySelector(sel);
  if (again) {
    try {
      again.focus({
        preventScroll: true
      });
    } catch (e) {}
  }
}

/* 存档轮盘的挂载点：面板 DOM 一出现就接管（实现全在 js/saves.js） */
function mountSaveWheel() {
  try {
    /* v3.0：Swiper + saves.js 改成懒加载（空闲预取）。
       如果用户手比空闲回调快，这里先把那组文件叫来，到了再挂一次 —— 
       轮盘、3D 磨砂、翻页手感与 v2.2 完全一致，只是不在启动时解析。 */
    if (!window.NGSaves) {
      if (window.NGLoader && NGLoader.ensure) NGLoader.ensure('saves-wheel', mountSaveWheel);
      return;
    }
    window.NGSaves.mount(panelEl(), {
      /* 切换 / 载入：仍走引擎自己的 switchSlot（保存当前进度 → 读目标档 → 重绘） */
      onSwitch: function onSwitch(slotId) {
        switchSlot(slotId, {
          keepPanel: true
        }).then(function (ok) {
          /* v4.6：switchSlot 现在会返回 false（它自己已经弹过失败提示了）。
             以前不管成没成都往下走，于是失败时先弹「切换失败」再弹
             「已切换到」—— 两句互相打脸。 */
          if (ok === false) return;
          /* v1.7（BUG-02）：确认载入成功 = 一记 slot（恰好一记，不叠通用点击）。
             与 switchSlot 内部的 save 音错开时刻：先落盘、后确认。 */
          sfx('slot');
          showToast('已切换到 · ' + ((findSlot(slotId) || {}).name || slotId), '☾');
        }).catch(function (e) {
          console.error('[夜莺] 切换存档失败', e);
          showToast('切换失败 · ' + slotId, '✕');
        });
      },
      /* v1.7：轮盘「经过」一张卡 = 一记极轻的 wheel（与 vibrate('tick') 同点）；
         「确认载入」仍是 onSwitch 里的 slot，两个事件分工不合并 */
      onPass: function onPass() {
        sfx('wheel');
      },
      isCurrent: function isCurrent(slotId) {
        return slotId === currentSlotId;
      },
      /* v1.8：灰色占位牌被点 → 直达诊断中心对应条目，不切档 */
      onIssue: function onIssue(code) {
        openDiag(code);
      },
      toast: showToast,
      /* 震动：走「设置 › 震动」的开关与强度方案（轻 / 重两档）
         v4.3.1 · force：轮盘在手，反馈要跟手 —— 不被面板暂停吞掉 */
      vibrate: function vibrate(kind) {
        if (!vibrateOn()) return;
        var p = VIB_PRESETS[vibratePreset()];
        playPulse(kind === 'strong' ? p.strong : p.tick, true);
      }
    });
  } catch (e) {
    console.warn('[夜莺] 存档轮盘挂载失败', e);
  }
}

/* 重建当前面板：用于面板内的即时选项（主题 / 打字方案 / 震动方式 / 光影层），
   不打断正在打的正文，也不重播打字机。
   animate=false（面板内切换）→ 走原地更新，不闪屏、不跳滚动、不丢焦点 */
function rebuildPanel() {
  var _ref = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {},
    _ref$animate = _ref.animate,
    animate = _ref$animate === void 0 ? false : _ref$animate;
  if (!panel) return;
  var build = PANEL_BUILDERS[panel];
  if (!build) return;

  /* v3.3：先点底幕，再动手。这一行必须在任何 DOM 操作之前 ——
     它只有一次 class 切换（<1ms），但保证后面无论慢多久都不露底。 */
  deckUp();

  /* 轮盘实例握着面板 DOM：重建 / 打补丁前必须先销毁，
     否则补丁会把 Swiper 的克隆节点和内联 transform 一起改坏 */
  if (window.NGSaves) window.NGSaves.destroy();
  var old = panelEl();
  if (old && !animate) {
    /* 先把它记下来：正在拖的滑杆 / 刚点过的按钮 */
    var act = document.activeElement;
    var keep = act && old.contains(act) && act.id ? '#' + act.id : null;
    var tpl = document.createElement('div');
    tpl.innerHTML = build();
    var fresh = tpl.querySelector('.panel');
    if (fresh && patchNode(old, fresh)) {
      withPanelFocus(keep, function () {});
      mountSaveWheel();
      mountAchExtras();
      mountDiag();
      if (panel === 'perf' && typeof perfCenterStart === 'function') perfCenterStart();
      if (panel === 'settings') applyFoldStates(); // v1.7：折叠态按 SET_FOLDS 归位
      NGAA.mount(panelEl()); // v1.9d：原地更新后重新认一遍列表容器
      try {
        NGAuto.sync();
      } catch (e) {} // v2.2：面板开着 → 自动阅读暂停（幂等，重复调无副作用）
      return;
    }
  }
  var keepScroll = !animate && old ? old.scrollTop : 0;

  /* v3.2 · 面板之间「直接换页」时，旧面板要垫在下面留一会儿。
     ---------------------------------------------------------
     旧行为：old.remove() 立刻摘掉，紧接着新面板从 opacity 0 淡入 150ms。
     于是这 150ms 里，屏幕上是**标题页**（亮度 ~34），然后才被面板压回 ~7。
     实测帧序列 33.8 → 30.1 → 22.9 → 12.9 → 15.4，等于每次换页都闪一次白，
     而且越亮的那一页（标题 / 成就）反差越大 —— 就是「切界面闪得厉害」。
      这次改完之后新面板不再淡入（第一帧就是不透明），旧面板仍然垫到
     新面板铺好为止：两层面板底色相同（var(--bg)），任何一帧都不会
     露出标题页。摘旧的时机从「等淡入完」变成「等两帧」，见下面 220ms。 */
  /* v3.2 · 先插入新的，再处理旧的 —— 顺序不能反。
     ---------------------------------------------------------
     原来是 remove() 之后才 insertAdjacentHTML，中间隔着 build()（设置页
     两百多个节点，实测 100ms 上下）。虽然同属一个任务、理论上不会出帧，
     但慢设备上只要有一次强制同步布局（读 scrollHeight / offsetWidth 之类）
     就会把中间状态提交出去 —— 那一帧屏幕上**一个面板都没有**，标题页
     直接顶上来。先插后摘，任何时刻 DOM 里都至少有一张不透明的面板。 */
  app.insertAdjacentHTML('beforeend', build());
  var stale = null;
  if (old) {
    if (animate) {
      stale = old;
      /* data-ng-stale 是给 panelEl() 认的：这一张正在等死，别再往上挂东西 */
      old.setAttribute('data-ng-stale', '1');
      old.setAttribute('aria-hidden', 'true');
      old.style.pointerEvents = 'none';
    } else {
      old.remove();
    }
  }
  var now = panelEl();
  /* v3.2：面板已就位 → 按停背景层（雾 / 极光 / 光晕 / 浮尘），
     它们被这块不透明面板完全遮住，却还在每帧合成、抢显存。
     丢层的那一帧闪出来的就是它们所在的标题页。见 MO.syncPanelMotion。 */
  if (MO && MO.syncPanelMotion) MO.syncPanelMotion();
  if (!now) return;
  if (keepScroll) now.scrollTop = keepScroll;
  if (stale) {
    /* 220ms：足够覆盖新面板首帧 + 一两帧丢帧余量（弱机上单帧可能到 100ms）。
       即便被别的路径提前摘掉也没关系，parentNode 判断保证幂等。 */
    setTimeout(function () {
      if (stale && stale.parentNode) stale.remove();
    }, 220);
  }

  /* animate = 刚打开（或从「菜单」进入子面板）：整套入场
     （幕布淡入 → 面板本体上浮 → 内容错峰铺开，见 js/motion.js） */
  if (animate) MO.enterPanel(now, panelMotionKind(panel));else now.style.animation = 'none';
  mountSaveWheel();
  mountAchExtras();
  mountDiag();
  if (panel === 'perf' && typeof perfCenterStart === 'function') perfCenterStart();
  if (panel === 'settings') applyFoldStates(); // v1.7：折叠态按 SET_FOLDS 归位
  NGAA.mount(panelEl()); // v1.9d：同上
  try {
    NGAuto.sync();
  } catch (e) {} // v2.2：同上（面板开 / 关都走这里统一判一次）
}

/* 关闭当前面板：从「菜单」点进「设置」这类子面板，关闭时退回菜单一层 */
function closePanel() {
  if (window.NGSaves) window.NGSaves.destroy();
  sfx('panelClose');
  /* v2.2：快捷键总览是「叠在当前面板上」的一层 —— 关掉它要回到原面板，
     并且把原面板自己的返回层（比如菜单）原样还回去 */
  if (panel === 'keys' && keysReturn) {
    var r = keysReturn;
    keysReturn = null;
    if (r.panel) {
      panel = r.panel;
      panelBack = r.back;
      rebuildPanel({
        animate: true
      });
      return;
    }
  }
  if (panelBack) {
    var target = panelBack;
    panel = target;
    panelBack = null;
    /* v7.7：从「设置 → 信箱」这类深层退回来时，把设置自己的返回层还给它
       —— 不然退到设置之后，设置就再也回不到菜单了。 */
    if (panelBackDeep && panelBackDeep.panel === target) {
      panelBack = panelBackDeep.back || null;
      panelBackDeep = null;
    }
    rebuildPanel({
      animate: true
    });
    return;
  }
  var el = panelEl();
  panel = null;
  panelBack = null;
  panelBackDeep = null;
  try {
    if (typeof ACH_VIEW !== 'undefined' && ACH_VIEW) ACH_VIEW.openId = null;
  } catch (e) {}
  /* v4.3：面板真的关掉了 → BGM 从原位置接回，震动 / 逐字音恢复 */
  try {
    if (typeof syncPanelHold === 'function') syncPanelHold();
  } catch (e) {}
  /* v3.2：面板要开始退场了 → 立刻放开背景层的时间轴。
     面板这 300ms 会一路淡到透明，底下的雾 / 极光得从第一帧就动起来，
     否则标题页会「先僵住 300ms 再开始飘」，比闪一下更明显。 */
  if (MO && MO.syncPanelMotion) MO.syncPanelMotion(true);else document.documentElement.classList.remove('ng-panel-open', 'ng-cover');

  /* v11.2：面板退了 —— 底下的选项重新浮一次（从回看 / 线索 / 设置退回来都算） */
  try {
    if (typeof view !== 'undefined' && view === 'game' && typeof window.ngChoicesIn === 'function') {
      setTimeout(function () {
        window.ngChoicesIn();
      }, 140);
    }
  } catch (e) {}
  /* v2.2：面板关掉 = 玩家回到正文 → 自动阅读按剩余时间续上 */
  try {
    NGAuto.sync();
  } catch (e) {}
  if (!el) {
    deckDown();
    return;
  }

  /* 退场动画走完再摘 DOM；另加 900ms 兜底 ——
     万一动效被中途回收（换屏 / 切后台），面板也必须被摘掉，
     否则这层全屏遮挡会一直盖在上面吃掉所有点击 */
  var gone = false;
  /* v3.3：面板真正从 DOM 里摘掉之后才熄底幕（deckDown 内部再等 80ms） */
  var finish = function finish() {
    if (gone) return;
    gone = true;
    el.remove();
    deckDown();
  };
  MO.leavePanel(el, finish);
  setTimeout(finish, 900);
}
