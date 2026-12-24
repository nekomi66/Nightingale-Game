/* ng-es5 5ae1bf5165416d23 */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 10-achievements-saves.js
   成就页 · 夜晚 · 故事卡 · 存档码 · 存档列表
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 5749–6567 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.8 · 成就页（R2）
   ---------------------------------------------------------
   L1 进度环 + L2 筛选/排序 + L3 最近解锁 + L4 系列分组 + L5 卡片网格
   + 详情浮层。三条硬规则：
     1) 未解锁条目的 name / desc / symbol **绝不进 DOM**（防剧透）
     2) 筛选 / 排序只改 DOM（不整页重建、不丢滚动位置）
     3) 同屏错峰目标 ≤12（--i 一律 Math.min(i, 12)）
   ========================================================= */
var ACH_RARITY = {
  ending: 'rare',
  memoryAll: 'legend'
};
var ACH_SERIES = {
  ending: '结局',
  memoryAll: '结局',
  cluesCount: '探索',
  allClues: '探索'
};
var RARITY = {
  common: {
    pips: 1,
    name: '常 见',
    color: 'var(--ink-dim)'
  },
  rare: {
    pips: 2,
    name: '稀 有',
    color: '#b898c8'
  },
  legend: {
    pips: 3,
    name: '传 说',
    color: 'var(--gold)'
  }
};
/* 面板实例级 UI 状态：不进存档（与 SET_FOLDS / sfxOpenEv 同规格） */
var ACH_VIEW = {
  filter: 'all',
  sort: 'default',
  openId: null
};

/* 引擎侧统一写 --i：同屏 GSAP / CSS 错峰目标 ≤12 */
function vi(i) {
  return Math.min(Number(i) || 0, 12);
}
function achViewOf(a) {
  var u = a && a.unlock || {};
  return {
    rarity: a && a.rarity || ACH_RARITY[u.type] || 'common',
    series: a && a.series || ACH_SERIES[u.type] || '旅程',
    hidden: !!(a && a.hidden === true),
    hint: a && a.hint || ''
  };
}
function memNameOf(id) {
  var m = (CFG.memories || []).find(function (x) {
    return x.id === id;
  });
  return m ? m.name || id : id;
}
function nightNameOf(id) {
  var n = (CFG.nights || []).find(function (x) {
    return x.id === id;
  });
  return n ? n.name || id : id;
}

/* 人话解锁条件（5 种 unlock.type + 4 种补充） */
function achHow(a) {
  var u = a && a.unlock || {};
  switch (u.type) {
    case 'flag':
      return '在故事里做出某个选择';
    case 'ending':
      return '抵达结局「' + memNameOf(u.id) + '」';
    case 'night':
      return '解锁「' + nightNameOf(u.id) + '」并走进去';
    case 'cluesCount':
      return '在一次旅程中收集 ' + (u.count || 0) + ' 条线索';
    case 'allClues':
      return '收齐本夜全部线索';
    case 'memoryMin':
      return '记忆累积到 ' + (u.value || 0);
    case 'bondMin':
      return '羁绊累积到 ' + (u.value || 0);
    case 'memoryAll':
      return '点亮全部 ' + (u.ids || []).length + ' 个结局';
    case 'condition':
      return '满足一组剧情条件';
    default:
      return '继续读下去 · 它会在某个时刻亮起来';
  }
}
function achPips(rarity) {
  var r = RARITY[rarity] || RARITY.common;
  var out = '';
  for (var i = 0; i < r.pips; i++) out += '<i></i>';
  return out;
}
function achievementsHTML() {
  var all = CFG.achievements || [];
  if (!all.length) {
    return "\n  <div class=\"panel ach-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('award'), "\u6210 \u5C31</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <div class=\"ng-empty\">\n        <b>\u6210 \u5C31 \u8FD8 \u6CA1 \u51C6 \u5907 \u597D</b>\n        <span>\u68C0\u67E5 nightingale.config.js \u7684 achievements \u6BB5</span>\n      </div>\n    </div>\n  </div>");
  }
  var gotIds = S.achievements;
  var total = all.length;
  var gotN = all.filter(function (a) {
    return gotIds.includes(a.id);
  }).length;
  var pct = total ? Math.round(gotN / total * 100) : 0;
  var at = S.achievementAt || {};
  var isNew = Array.isArray(S.achievementNew) ? S.achievementNew : [];

  /* —— L1 总进度 —— */
  var hero = "\n    <div class=\"ach-hero\">\n      <svg class=\"ach-ring\" viewBox=\"0 0 84 84\" aria-hidden=\"true\">\n        <circle class=\"ach-ring__bg\" cx=\"42\" cy=\"42\" r=\"36\"></circle>\n        <circle class=\"ach-ring__fg\" cx=\"42\" cy=\"42\" r=\"36\" style=\"--p:".concat(pct, "\"></circle>\n      </svg>\n      <div class=\"ach-hero__txt\">\n        <b class=\"ach-hero__num\">").concat(gotN, " / ").concat(total, "</b>\n        <span class=\"ach-hero__tip\">").concat(gotN >= total ? '全 部 收 齐' : '还 差 ' + (total - gotN) + ' 条 就 全 了', "</span>\n      </div>\n    </div>");

  /* —— L2 筛选 + 排序 —— */
  var chip = function chip(act, key, val, label) {
    var on = (key === 'f' ? ACH_VIEW.filter : ACH_VIEW.sort) === val;
    return "<button type=\"button\" class=\"chip ".concat(on ? 'is-on' : '', "\" data-act=\"").concat(act, "\"\n      data-").concat(key === 'f' ? 'f' : 's', "=\"").concat(val, "\" aria-pressed=\"").concat(on ? 'true' : 'false', "\">").concat(label, "</button>");
  };
  var tools = "\n    <div class=\"ach-tools\">\n      <div class=\"ach-chips\" role=\"group\" aria-label=\"\u7B5B\u9009\">\n        ".concat(chip('ach-filter', 'f', 'all', '全 部'), "\n        ").concat(chip('ach-filter', 'f', 'got', '已 解 锁'), "\n        ").concat(chip('ach-filter', 'f', 'locked', '未 解 锁'), "\n      </div>\n      <div class=\"ach-chips ach-chips--sort\" role=\"group\" aria-label=\"\u6392\u5E8F\">\n        ").concat(chip('ach-sort', 's', 'default', '默 认'), "\n        ").concat(chip('ach-sort', 's', 'rarity', '稀 有 度'), "\n        ").concat(chip('ach-sort', 's', 'recent', '最 近 解 锁'), "\n      </div>\n    </div>");

  /* —— L3 最近解锁（≤3 条，只列有时间戳的）—— */
  var recentIds = Object.keys(at).filter(function (id) {
    return gotIds.includes(id) && all.some(function (a) {
      return a.id === id;
    });
  }).sort(function (x, y) {
    return (at[y] || 0) - (at[x] || 0);
  }).slice(0, 3);
  var recent = recentIds.length ? "\n    <div class=\"ach-recent\">\n      ".concat(recentIds.map(function (id) {
    var a = all.find(function (x) {
      return x.id === id;
    }) || {
      name: id,
      symbol: '✦'
    };
    return "<div class=\"ach-recent__item\"><i></i><span class=\"sym\">".concat(a.symbol || '✦', "</span>\n          <b>").concat(a.name, "</b><em>").concat(formatTime(at[id]), "</em></div>");
  }).join(''), "\n    </div>") : '';

  /* —— L4/L5 系列分组 + 卡片 —— */
  var order = ['结局', '探索', '旅程'];
  var seriesOf = function seriesOf(a) {
    return achViewOf(a).series;
  };
  var seriesList = [];
  all.forEach(function (a) {
    var sName = seriesOf(a);
    if (seriesList.indexOf(sName) < 0) seriesList.push(sName);
  });
  seriesList.sort(function (x, y) {
    var ix = order.indexOf(x),
      iy = order.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });
  var cardOf = function cardOf(a, i) {
    var got = gotIds.includes(a.id);
    var v = achViewOf(a);
    var r = RARITY[v.rarity] || RARITY.common;
    var symStyle = got && a.color ? " style=\"color:".concat(a.color, ";text-shadow:0 0 20px ").concat(a.color, "\"") : '';
    if (!got) {
      /* 未解锁：剪影 + ？？？；hidden 才给谜面，普通条目连 desc 都不输出 */
      var tip = v.hidden ? v.hint || '它 藏 在 某 个 地 方' : '';
      return "<button type=\"button\" class=\"ach-card lock\" data-act=\"ach-open\" data-id=\"".concat(a.id, "\"\n        data-r=\"").concat(v.rarity, "\" data-at=\"0\" style=\"--i:").concat(vi(i), "\" aria-label=\"\u672A\u89E3\u9501\u7684\u6210\u5C31\">\n        <span class=\"ach-medal\" aria-hidden=\"true\"><i class=\"ach-medal__glow\"></i>\xB7</span>\n        <span class=\"ach-card__name\">\uFF1F \uFF1F \uFF1F</span>\n        <span class=\"ach-card__desc\">").concat(tip, "</span>\n        <span class=\"ach-card__pips\" hidden></span>\n      </button>");
    }
    return "<button type=\"button\" class=\"ach-card ".concat(isNew.includes(a.id) ? 'is-new' : '', "\"\n      data-act=\"ach-open\" data-id=\"").concat(a.id, "\" data-r=\"").concat(v.rarity, "\" data-at=\"").concat(Number(at[a.id]) || 0, "\"\n      style=\"--i:").concat(vi(i), "\">\n      <span class=\"ach-medal\" aria-hidden=\"true\"").concat(symStyle, ">\n        <i class=\"ach-medal__glow\"></i><span class=\"ach-medal__sweep\"></span>").concat(a.symbol || '✦', "\n      </span>\n      <span class=\"ach-card__name\">").concat(a.name || a.id, "</span>\n      <span class=\"ach-card__desc\">").concat(a.desc || '', "</span>\n      <span class=\"ach-card__pips\" aria-label=\"\u7A00\u6709\u5EA6 ").concat(r.name, "\">").concat(achPips(v.rarity), "</span>\n      ").concat(isNew.includes(a.id) ? '<span class="ach-card__new">新</span>' : '', "\n    </button>");
  };
  var idx = 0;
  var groups = seriesList.map(function (sName) {
    var items = all.filter(function (a) {
      return seriesOf(a) === sName;
    });
    var gN = items.filter(function (a) {
      return gotIds.includes(a.id);
    }).length;
    var cards = items.map(function (a) {
      return cardOf(a, idx++);
    }).join('');
    return "<section class=\"ach-group\" data-series=\"".concat(sName, "\">\n      <h3 class=\"ach-group__head\"><span>").concat(sName, "</span><b>").concat(gN, " / ").concat(items.length, "</b></h3>\n      <div class=\"ach-grid\">").concat(cards, "</div>\n    </section>");
  }).join('');
  var allDone = gotN >= total ? '<p class="panel-tip ach-alltip">你 把 这 个 故 事 读 完 了</p>' : '';
  return "\n  <div class=\"panel ach-panel\" data-pct=\"".concat(pct, "\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>").concat(ICON('award'), "\u6210 \u5C31</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      ").concat(hero, "\n      ").concat(tools, "\n      ").concat(recent, "\n      ").concat(allDone, "\n      <div class=\"ach-groups\" data-aa>").concat(groups, "</div>\n      <p class=\"ach-none\" hidden>\u8FD9 \u4E2A \u7B5B \u9009 \u4E0B \u6CA1 \u6709 \u6761 \u76EE \xB7 \u5207 \u56DE\u300C\u5168 \u90E8\u300D\u770B \u770B</p>\n\n      <div class=\"ach-detail\" hidden>\n        <div class=\"ach-detail__mask\" data-act=\"ach-close\"></div>\n        <div class=\"ach-detail__card\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"achDtName\">\n          <span class=\"ach-medal ach-medal--lg\"><i class=\"ach-medal__glow\"></i><span class=\"ach-dt-sym\"></span></span>\n          <h3 id=\"achDtName\"></h3>\n          <p class=\"ach-detail__desc\"></p>\n          <dl class=\"ach-detail__meta\">\n            <div><dt>\u600E \u4E48 \u89E3 \u9501</dt><dd class=\"ach-detail__how\"></dd></div>\n            <div><dt>\u7A00 \u6709 \u5EA6</dt><dd class=\"ach-detail__rarity\"></dd></div>\n            <div><dt>\u7CFB \u5217</dt><dd class=\"ach-detail__series\"></dd></div>\n            <div><dt>\u89E3 \u9501 \u65F6 \u95F4</dt><dd class=\"ach-detail__at\"></dd></div>\n          </dl>\n          <button type=\"button\" class=\"btn small\" data-act=\"ach-close\">\u5173 \u95ED</button>\n        </div>\n      </div>\n    </div>\n  </div>");
}

/* 筛选 / 排序：只改 DOM，不重建、不丢滚动 */
function applyAchView() {
  var root = panelEl();
  if (!root) return;
  root.querySelectorAll('.ach-card').forEach(function (card) {
    var got = !card.classList.contains('lock');
    var show = ACH_VIEW.filter === 'all' || ACH_VIEW.filter === 'got' === got;
    card.classList.toggle('is-hide', !show);
  });
  root.querySelectorAll('.ach-group').forEach(function (g) {
    var allCards = Array.from(g.querySelectorAll('.ach-card'));
    var vis = allCards.filter(function (c) {
      return !c.classList.contains('is-hide');
    });
    g.hidden = vis.length === 0;
    var gotN = allCards.filter(function (c) {
      return !c.classList.contains('lock');
    }).length;
    var b = g.querySelector('.ach-group__head b');
    if (b) b.textContent = gotN + ' / ' + allCards.length;
  });
  if (ACH_VIEW.sort !== 'default') reorderAchCards(root);
  var anyVis = !!root.querySelector('.ach-card:not(.is-hide)');
  var none = root.querySelector('.ach-none');
  if (none) none.hidden = anyVis;

  /* chip 选中态 */
  root.querySelectorAll('[data-act="ach-filter"]').forEach(function (b) {
    var on = b.dataset.f === ACH_VIEW.filter;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  root.querySelectorAll('[data-act="ach-sort"]').forEach(function (b) {
    var on = b.dataset.s === ACH_VIEW.sort;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

/* 排序：只移动节点（appendChild），滚动位置不变 */
function reorderAchCards(root) {
  var RANK = {
    legend: 3,
    rare: 2,
    common: 1
  };
  root.querySelectorAll('.ach-grid').forEach(function (grid) {
    var cards = Array.from(grid.querySelectorAll('.ach-card'));
    cards.sort(function (a, b) {
      if (ACH_VIEW.sort === 'rarity') {
        var ra = RANK[a.dataset.r] || 0,
          rb = RANK[b.dataset.r] || 0;
        if (ra !== rb) return rb - ra;
        return 0;
      }
      /* recent：有时间在前（降序），无时间排最后 */
      var ta = Number(a.dataset.at) || 0,
        tb = Number(b.dataset.at) || 0;
      if (ta !== tb) return tb - ta;
      return 0;
    });
    cards.forEach(function (c) {
      return grid.appendChild(c);
    });
  });
}

/* 详情浮层：内容全部现算；未解锁只给「怎么解锁」与谜面 */
function openAchDetail(id) {
  var root = panelEl();
  if (!root) return;
  var a = (CFG.achievements || []).find(function (x) {
    return x.id === id;
  });
  if (!a) return;
  var got = S.achievements.includes(id);
  var v = achViewOf(a);
  var r = RARITY[v.rarity] || RARITY.common;
  var box = root.querySelector('.ach-detail');
  if (!box) return;
  if (!got) {
    /* 未解锁：不揭示 name / desc / symbol —— 只给谜面 + 解锁方式 */
    root.querySelector('.ach-dt-sym').textContent = '·';
    root.querySelector('#achDtName').textContent = '？ ？ ？';
    root.querySelector('.ach-detail__desc').textContent = v.hidden ? v.hint || '它 藏 在 某 个 地 方' : '还 没 有 解 锁';
  } else {
    root.querySelector('.ach-dt-sym').textContent = a.symbol || '✦';
    root.querySelector('#achDtName').textContent = a.name || a.id;
    root.querySelector('.ach-detail__desc').textContent = a.desc || '';
  }
  root.querySelector('.ach-detail__how').textContent = achHow(a);
  root.querySelector('.ach-detail__rarity').textContent = r.name + '（' + '◆'.repeat(r.pips) + '）';
  root.querySelector('.ach-detail__series').textContent = v.series;
  var at = (S.achievementAt || {})[id];
  root.querySelector('.ach-detail__at').textContent = got ? at ? formatTime(at) : '时 间 未 知' : '—';
  ACH_VIEW.openId = id;
  box.hidden = false;
  var card = box.querySelector('.ach-detail__card');
  MO.popIn(card, {
    y: 8,
    scale: 0.97,
    seconds: 0.32
  });
  var medal = box.querySelector('.ach-medal--lg');
  if (medal) MO.achFlip(medal, {
    to: 180,
    seconds: 0.5
  });
  sfx('panelOpen');
}
function closeAchDetail(done) {
  var root = panelEl();
  var box = root ? root.querySelector('.ach-detail') : null;
  if (!box || box.hidden) {
    if (done) done();
    return;
  }
  sfx('panelClose');
  ACH_VIEW.openId = null;
  var card = box.querySelector('.ach-detail__card');
  MO.popOut(card, {
    y: 8
  }, function () {
    box.hidden = true;
    if (done) done();
  });
}

/* 打开成就页时的动效：环形填充一次 + 「新」角标 800ms 后清空 */
function mountAchExtras() {
  if (panel !== 'achievements') return;
  var root = panelEl();
  if (!root) return;
  var ring = root.querySelector('.ach-ring__fg');
  if (ring) {
    var pct = Number(root.dataset.pct) || 0;
    if (MO.gsap && !MO.reduce) {
      try {
        ring.style.strokeDasharray = '226.19';
        ring.style.strokeDashoffset = '226.19';
      } catch (e) {}
    }
    MO.ringFill(ring, pct, {
      seconds: 0.7
    });
  }
  var newCards = Array.from(root.querySelectorAll('.ach-card.is-new'));
  if (newCards.length) {
    setTimeout(function () {
      if (panel !== 'achievements') return;
      S.achievementNew = [];
      save();
      newCards.forEach(function (c) {
        c.classList.remove('is-new');
        var badge = c.querySelector('.ach-card__new');
        if (badge) badge.remove();
      });
    }, 800);
  }
}
function nightsHTML() {
  var gotN = CFG.nights.filter(function (n) {
    return S.unlockedNights.includes(n.id);
  }).length;
  var items = CFG.nights.map(function (n, i) {
    var unlocked = S.unlockedNights.includes(n.id);
    var desc = n.desc || '';
    return "<div class=\"night-item ng-card ng-list-item ".concat(unlocked ? '' : 'lock', "\"\n      ").concat(unlocked ? "data-act=\"pick-night\" data-night=\"".concat(n.id, "\"") : '', "\n      style=\"--i:").concat(vi(i), "\">\n      <span class=\"night-no\">\u7B2C").concat(n.order, "\u591C</span>\n      <span class=\"night-meta\">\n        <span class=\"night-name\">").concat(unlocked ? n.name : '？ ？ ？', "</span>\n        <span class=\"night-desc\">").concat(unlocked ? desc : '尚 未 解 锁', "</span>\n      </span>\n      <span class=\"night-flag\">").concat(unlocked ? ICON('chevron-right') : ICON('lock'), "</span>\n    </div>");
  }).join('');
  return "\n  <div class=\"panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('moon'), "\u591C</h2>\n        <button class=\"icon-btn\" data-act=\"map\">").concat(ICON('grip-vertical'), "\u8D70 \u8FC7 \u7684 \u8DEF</button>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      <div class=\"panel-progress\">\n        <span>\u5DF2 \u89E3 \u9501 <b>").concat(gotN, "</b> / ").concat(CFG.nights.length, "</span>\n        <span class=\"bar\"><i style=\"width:").concat(CFG.nights.length ? Math.round(gotN / CFG.nights.length * 100) : 0, "%\"></i></span>\n      </div>\n      ").concat(CFG.nights.length ? "<p class=\"panel-tip\">\u70B9 \u4E00 \u591C \u5C31 \u80FD \u8D70 \u8FDB \u53BB \xB7 \u6CA1 \u89E3 \u9501 \u7684 \u4F1A \u5728 \u67D0 \u4E2A \u7ED3 \u5C40 \u4E4B \u540E \u4EAE \u8D77 \u6765</p>" : '', "\n      ").concat(items || "<div class=\"ng-empty\"><b>\u8FD8 \u6CA1 \u6709 \u591C</b><span>\u68C0 \u67E5 nightingale.config.js \u7684 nights \u6BB5</span></div>", "\n    </div>\n  </div>");
}

/* 记忆牌：把所有已存在的故事存档 + 配置里手工编写的记忆卡，合成一叠 */
function archiveCards() {
  var cards = [];
  var manual = (CFG.archives || {}).memory || [];

  // 1) 自动：故事清单里每个存在的文件 → 一张记忆卡
  SAVE_SLOTS.forEach(function (slot, i) {
    var state = slotLoad(slot.id);
    var summary = slotSummary(state);
    var broken = slot.status !== 'ok'; // v1.8：没加载出来的文件 → 灰色占位牌
    cards.push({
      kind: 'slot',
      slotId: slot.id,
      file: slot.storyFile,
      title: slot.name || slot.id,
      tagline: broken ? '' : (slot.desc || '').replace(/^📖\s*/, ''),
      symbol: (slot.name || '·').charAt(0),
      note: '',
      summary: summary,
      active: slot.id === currentSlotId,
      missing: !state || broken,
      order: i,
      authored: false,
      broken: broken,
      issueCode: slot.issueCode || '',
      brokenReason: slot.brokenReason || ''
    });
  });

  // 2) 手工：配置 archives.memory 里写的卡（详见 docs/story-spec.md §19）
  manual.forEach(function (m, i) {
    if (!m || !m.title) return;
    var target = null;
    if (m.slot || m.file) {
      var key = normalizePath(m.slot || m.file);
      target = cards.find(function (c) {
        return normalizePath(c.file) === key;
      });
    }
    if (target) {
      // 绑定到已有存档：只覆盖卡面文案，不改进度
      target.title = m.title;
      target.tagline = m.tagline !== undefined ? m.tagline : target.tagline;
      target.symbol = m.symbol || target.symbol;
      target.note = m.note || '';
      target.authored = true;
      if (m.order !== undefined) target.order = 1000 + Number(m.order);
    } else {
      // 纯文案卡：不绑定存档，仅作陈列（不可点击切换）
      cards.push({
        kind: 'flavor',
        slotId: null,
        file: m.file || null,
        title: m.title,
        tagline: m.tagline || '',
        symbol: m.symbol || m.title.charAt(0),
        note: m.note || '',
        summary: null,
        active: false,
        missing: true,
        order: 2000 + (m.order !== undefined ? Number(m.order) : i),
        authored: true
      });
    }
  });

  // 记忆的原点：当前存档永远排最前；其余按最近保存时间倒序，再按配置顺序
  cards.sort(function (a, b) {
    if (a.active !== b.active) return a.active ? -1 : 1;
    var ta = a.summary && a.summary.time || 0;
    var tb = b.summary && b.summary.time || 0;
    if (ta !== tb) return tb - ta;
    return a.order - b.order;
  });
  return cards;
}

/* 故事牌：自动扫描配置 storyFiles 里每个存在的文件 + 手工 archives.story 卡
   （写法与「记忆」完全一致，牌可点击切换存档） */
function storyCards() {
  var cards = [];

  // 1) 自动：storyFiles 里每个存在的文件 → 一张故事牌
  STORY_SLOTS.forEach(function (slot, i) {
    var state = slotLoad(slot.id);
    var summary = slotSummary(state);
    var broken = slot.status !== 'ok';
    cards.push({
      kind: 'slot',
      slotId: slot.id,
      file: slot.storyFile,
      title: slot.name || slot.id,
      tagline: broken ? '' : (slot.desc || '').replace(/^📖\s*/, ''),
      symbol: (slot.name || '·').charAt(0),
      note: '',
      summary: summary,
      active: slot.id === currentSlotId,
      missing: !state || broken,
      order: i,
      authored: false,
      broken: broken,
      issueCode: slot.issueCode || '',
      brokenReason: slot.brokenReason || ''
    });
  });

  // 2) 手工：配置 archives.story 里写的卡（详见 docs/story-spec.md §19）
  var manual = (CFG.archives || {}).story || [];
  manual.forEach(function (m, i) {
    if (!m || !m.title) return;
    var target = null;
    if (m.slot || m.file) {
      var key = normalizePath(m.slot || m.file);
      target = cards.find(function (c) {
        return normalizePath(c.file) === key;
      });
    }
    if (target) {
      // 绑定到已有存档：只覆盖卡面文案，不改进度
      target.title = m.title;
      target.tagline = m.tagline !== undefined ? m.tagline : target.tagline;
      target.symbol = m.symbol || target.symbol;
      target.note = m.note || '';
      target.authored = true;
      if (m.order !== undefined) target.order = 1000 + Number(m.order);
    } else {
      // 纯文案卡：不绑定存档，仅作陈列（不可点击切换）
      cards.push({
        kind: 'flavor',
        slotId: null,
        file: m.file || null,
        title: m.title,
        tagline: m.tagline || '',
        symbol: m.symbol || m.title.charAt(0),
        note: m.note || '',
        summary: null,
        active: false,
        missing: true,
        order: 2000 + (m.order !== undefined ? Number(m.order) : i),
        authored: true
      });
    }
  });

  // 当前存档永远排最前；其余按最近保存时间倒序，再按配置顺序
  cards.sort(function (a, b) {
    if (a.active !== b.active) return a.active ? -1 : 1;
    var ta = a.summary && a.summary.time || 0;
    var tb = b.summary && b.summary.time || 0;
    if (ta !== tb) return tb - ta;
    return a.order - b.order;
  });
  return cards;
}

/* =========================================================
   v2.1 · 存档码（收 / 发）
   ---------------------------------------------------------
   玩法：把自己这一档压成一串 `NG1-…`，发给别人；对方粘进
   「存档 → 存 档 码 → 导入」。只发码，不生成链接（链接会把码带进地址栏）。
   实现全在 js/savecode.js（LZW + 校验 + base64url），这里只管界面。

   三个 UI 状态（不进存档，和 sfxOpenEv 同规格）：
     scCode     最近一次生成的码
     scPreview  校验通过的导入数据（{ data, summary }）
     scError    校验失败的原因
   ========================================================= */
var scCode = '';
var scPreview = null;
var scError = '';
var scArmAt = 0; // 「再点一次确认」的计时器
/* v6.5 · 全部存档码（NG2-）的 UI 状态 */
var scAllCode = '';
var scAllMeta = null; // { count, size }
var scAllError = '';
function scSummaryOf(state) {
  var nights = state && state.nights || {};
  var visited = 0,
    clues = 0;
  Object.keys(nights).forEach(function (id) {
    visited += Object.keys((nights[id] || {}).visited || {}).length;
    clues += ((nights[id] || {}).clues || []).length;
  });
  return {
    visited: visited,
    clues: clues,
    memories: (state && state.seenMemories || []).length,
    achievements: (state && state.achievements || []).length
  };
}
function scCopy(text) {
  var done = function done() {
    showToast('已 复 制', '✓');
    sfx('click');
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () {
      return scCopyFallback(text, done);
    });
  } else {
    scCopyFallback(text, done);
  }
}
function scCopyFallback(text, done) {
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    done();
  } catch (e) {
    showToast('复 制 失 败 · 请 手 动 全 选', '✕');
  }
}
function saveCodeHTML() {
  var mine = scSummaryOf(S);
  var nightName = (currentNightCfg() || {}).name || '';
  var outBlock = scCode ? "\n      <textarea class=\"sc-text\" id=\"scOut\" readonly rows=\"4\">".concat(escHTML(scCode), "</textarea>\n      <div class=\"sc-row\">\n        <button type=\"button\" class=\"btn small\" data-act=\"sc-copy\">\u590D \u5236 \u5B58 \u6863 \u7801</button>\n      </div>\n      <p class=\"sc-note\">\u5B58\u6863\u7801 ").concat(scCode.length, " \u4F4D\u3002\u76F4\u63A5\u628A\u8FD9\u6BB5\u5B57\u7B26\u53D1\u7ED9\u5BF9\u65B9\uFF0C\n        \u8BA9\u5BF9\u65B9\u7C98\u5230\u300C\u5BFC\u5165\u300D\u91CC\u5373\u53EF\u3002\u7801\u91CC\u4E0D\u542B\u8BBE\u7F6E\u4E0E\u9605\u8BFB\u7EDF\u8BA1\uFF0C\u53EA\u5E26\u8FDB\u5EA6\u3002</p>") : "\n      <p class=\"sc-note\">\u751F\u6210\u540E\u4F1A\u51FA\u73B0\u4E00\u4E32\u4EE5 <b>NG1-</b> \u5F00\u5934\u7684\u7801\uFF1B\u53D1\u5FAE\u4FE1 / \u7EB8\u6761\u90FD\u884C\u3002\n        \u540C\u4E00\u4EFD\u8FDB\u5EA6\u91CD\u590D\u751F\u6210\uFF0C\u7801\u4F1A\u4E0D\u4E00\u6837\uFF08\u591A\u4E86\u65F6\u95F4\u6233\uFF09\uFF0C\u4F46\u5BFC\u5165\u540E\u5B8C\u5168\u4E00\u81F4\u3002</p>";

  /* v6.5 · 一键导出所有存档（NG2- 整包码） */
  var allBlock = scAllCode ? "\n      <textarea class=\"sc-text\" id=\"scAllOut\" readonly rows=\"4\">".concat(escHTML(scAllCode), "</textarea>\n      <div class=\"sc-row\">\n        <button type=\"button\" class=\"btn small\" data-act=\"sc-copy-all\">\u590D \u5236 \u5168 \u90E8 \u5B58 \u6863 \u7801</button>\n      </div>\n      <p class=\"sc-note\">\u5DF2\u6253\u5305 <b>").concat(scAllMeta ? scAllMeta.count : 0, "</b> \u4EFD\u5B58\u6863\uFF0C\u5171 ").concat(scAllCode.length, " \u4F4D\u3002\n        \u53D1\u7ED9\u5BF9\u65B9\u7C98\u5230\u300C\u5BFC\u5165\u5168\u90E8\u5B58\u6863\u300D\u5373\u53EF\u4E00\u6B21\u8FD8\u539F\u6240\u6709\u6863\u3002\u7801\u91CC\u53EA\u5E26\u8FDB\u5EA6\uFF0C\u4E0D\u5E26\u8BBE\u7F6E\u3002</p>") : scAllError ? "\n      <p class=\"sc-err\">".concat(escHTML(scAllError), "</p>") : "\n      <p class=\"sc-note\">\u628A\u672C\u673A<b>\u6240\u6709\u5B58\u6863\u69FD\u4F4D</b>\u91CC\u5DF2\u4FDD\u5B58\u7684\u8FDB\u5EA6\u538B\u6210\u4E00\u4E32 <b>NG2-</b> \u5F00\u5934\u7684\u7801\uFF0C\n        \u6362\u8BBE\u5907\u65F6\u4E00\u6B21\u5E26\u8D70\uFF0C\u4E0D\u5FC5\u9010\u6863\u751F\u6210\u3002</p>";
  var pv = scPreview;
  var pvSingle = !pv ? '' : pv.all ? "\n      <div class=\"sc-pv\">\n        <div class=\"sc-pv-row\"><span>\u4EFD \u6570</span><b>".concat(pv.list.length, " \u4EFD \u5B58 \u6863</b></div>\n        ").concat(pv.list.map(function (x) {
    return "\n        <div class=\"sc-pv-row\"><span>".concat(escHTML(x.name), "</span><b>").concat(x.visited, " \u5904 \xB7 \u7EBF\u7D22 ").concat(x.clues, " \xB7 \u8BB0\u5FC6 ").concat(x.memories, "</b></div>");
  }).join(''), "\n      </div>\n      <button type=\"button\" class=\"btn small sc-apply\" data-act=\"sc-apply\">\u8F7D \u5165 \u5168 \u90E8 \u5B58 \u6863</button>\n      <p class=\"sc-note sc-warn\">\u8F7D\u5165\u4F1A\u8986\u76D6\u672C\u673A\u5BF9\u5E94\u69FD\u4F4D\u7684\u8FDB\u5EA6\uFF08\u6309\u6545\u4E8B\u5339\u914D\uFF09\uFF0C\n        \u627E\u4E0D\u5230\u7684\u6863\u4F1A\u8DF3\u8FC7\u3002\u60F3\u7559\u540E\u8DEF\uFF0C\u5148\u300C\u5BFC\u51FA\u5168\u90E8\u5B58\u6863\u7801\u300D\u3002</p>") : "\n      <div class=\"sc-pv\">\n        <div class=\"sc-pv-row\"><span>\u6765 \u81EA</span><b>".concat(escHTML(pv.summary.title), "</b></div>\n        <div class=\"sc-pv-row\"><span>\u8282 \u70B9</span><b>").concat(pv.summary.visited, " \u5904 \xB7 \u7EBF \u7D22 ").concat(pv.summary.clues, "</b></div>\n        <div class=\"sc-pv-row\"><span>\u6536 \u83B7</span><b>\u8BB0 \u5FC6 ").concat(pv.summary.memories, " \xB7 \u6210 \u5C31 ").concat(pv.summary.achievements, "</b></div>\n        <div class=\"sc-pv-row\"><span>\u65F6 \u95F4</span><b>").concat(escHTML(pv.summary.at || '未 知'), "</b></div>\n      </div>\n      <button type=\"button\" class=\"btn small sc-apply\" data-act=\"sc-apply\">\u8F7D \u5165 \u8FD9 \u4EFD \u8FDB \u5EA6</button>\n      <p class=\"sc-note sc-warn\">\u8F7D\u5165\u4F1A\u8986\u76D6\u300C").concat(escHTML(nightName), "\u300D\u8FD9\u4E00\u6863\u7684\u5F53\u524D\u8FDB\u5EA6\u3002\n        \u60F3\u7559\u4E2A\u540E\u8DEF\uFF0C\u5148\u5728\u4E0A\u9762\u751F\u6210\u4E00\u4EFD\u81EA\u5DF1\u7684\u7801\u3002</p>");
  var pvBlock = !pv ? scError ? "\n      <p class=\"sc-err\">".concat(escHTML(scError), "</p>") : "\n      <p class=\"sc-note\">\u628A\u522B\u4EBA\u7ED9\u4F60\u7684\u7801\u7C98\u5728\u4E0A\u9762\uFF0C\u5148\u300C\u6821 \u9A8C\u300D\uFF0C\u786E\u8BA4\u65E0\u8BEF\u518D\u8F7D\u5165\u3002</p>" : pvSingle;
  return "\n  <div class=\"panel savecode-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('layers'), "\u5B58 \u6863 \u7801</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">").concat(panelBack ? ICON('chevron-left') + '返 回' : '关 闭' + ICON('x'), "</button>\n      </div>\n\n      <p class=\"panel-tip\">\u628A \u4E00 \u6BB5 \u8FDB \u5EA6 \u4EA4 \u7ED9 \u522B \u4EBA \xB7 \u6216 \u8005 \u63A5 \u4F4F \u522B \u4EBA \u7684</p>\n\n      <div class=\"sc-sec\">\n        <div class=\"sc-sec-title\"><i>\u2460</i>\u6211 \u7684 \u5B58 \u6863</div>\n        <div class=\"sc-meta\">\n          <span>").concat(escHTML(nightName), "</span><span class=\"sep\"></span>\n          <span>\u5230 \u8FC7 <b>").concat(mine.visited, "</b> \u5904</span><span class=\"sep\"></span>\n          <span>\u7EBF \u7D22 <b>").concat(mine.clues, "</b></span><span class=\"sep\"></span>\n          <span>\u8BB0 \u5FC6 <b>").concat(mine.memories, "</b></span>\n        </div>\n        <button type=\"button\" class=\"btn small\" data-act=\"sc-gen\">\u751F \u6210 \u5B58 \u6863 \u7801</button>\n        ").concat(outBlock, "\n      </div>\n\n      <div class=\"sc-sec\">\n        <div class=\"sc-sec-title\"><i>\u2461</i>\u5BFC \u5165 \u522B \u4EBA \u7684 \u5B58 \u6863</div>\n        <textarea class=\"sc-text sc-in\" id=\"scIn\" rows=\"4\"\n          placeholder=\"\u628A NG1- \u5F00\u5934\u7684\u90A3\u4E32\u7801\u7C98\u5230\u8FD9\u91CC\">").concat(escHTML(scPreview ? '' : ''), "</textarea>\n        <div class=\"sc-row\">\n          <button type=\"button\" class=\"btn small ghost\" data-act=\"sc-check\">\u6821 \u9A8C</button>\n          <button type=\"button\" class=\"btn small ghost\" data-act=\"sc-clear\">\u6E05 \u7A7A</button>\n        </div>\n        ").concat(pvBlock, "\n      </div>\n\n      <div class=\"sc-sec\">\n        <div class=\"sc-sec-title\"><i>\u2462</i>\u4E00 \u952E \u5BFC \u51FA \u6240 \u6709 \u5B58 \u6863</div>\n        <button type=\"button\" class=\"btn small\" data-act=\"sc-gen-all\">\u5BFC \u51FA \u5168 \u90E8 \u5B58 \u6863 \u7801</button>\n        ").concat(allBlock, "\n      </div>\n    </div>\n  </div>");
}

/* ---- v6.5 · 导出全部存档（NG2-） ---- */
function makeAllSaveCode() {
  if (!window.NGSaveCode || !NGSaveCode.makeAll) {
    showToast('存 档 码 模 块 未 加 载', '✕');
    return;
  }
  try {
    save(); // 先把当前档的最新进度落盘
    var slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
    var entries = [];
    slots.forEach(function (s) {
      if (!s || !s.id) return;
      var st = slotLoad(s.id); // 没存过的槽位跳过
      if (!st) return;
      entries.push({
        id: s.id,
        name: s.name || s.id,
        storyFile: s.storyFile || '',
        state: st
      });
    });
    if (!entries.length) {
      scAllError = '还 没 有 任 何 存 档 可 导 出';
      scAllCode = '';
      rebuildPanel();
      return;
    }
    var r = NGSaveCode.makeAll(entries, {
      title: CFG && CFG.meta && CFG.meta.title || ''
    });
    scAllCode = r.code;
    scAllMeta = {
      count: r.count,
      size: r.size
    };
    scAllError = '';
    rebuildPanel();
    var out = document.getElementById('scAllOut');
    if (out) {
      out.focus();
      out.setSelectionRange(0, 0);
    }
    sfx('save');
    showToast('已 导 出 ' + r.count + ' 份 存 档 · ' + r.size + ' 位', '⌘');
  } catch (e) {
    scAllError = '导 出 失 败 · ' + (e && e.message || '未知错误');
    scAllCode = '';
    rebuildPanel();
  }
}

/* ---- 生成 ---- */
function makeSaveCode() {
  if (!window.NGSaveCode) {
    showToast('存 档 码 模 块 未 加 载', '✕');
    return;
  }
  if (!S || !currentSlotId) {
    showToast('还 没 有 可 导 出 的 存 档', '✕');
    return;
  }
  try {
    save(); // 先把内存里的最新进度落盘
    var r = NGSaveCode.make(S, {
      title: CFG.meta.title,
      storyFile: currentStoryFile
    });
    scCode = r.code;
    scError = '';
    rebuildPanel();
    var out = document.getElementById('scOut');
    if (out) {
      out.focus();
      out.setSelectionRange(0, 0);
    }
    sfx('save');
    showToast('存 档 码 已 生 成 · ' + scCode.length + ' 位', '⌘');
  } catch (e) {
    showToast('生 成 失 败 · ' + (e && e.message || '未知错误'), '✕');
  }
}

/* ---- 校验 ---- */
function checkSaveCode() {
  var ta = document.getElementById('scIn');
  var raw = ta ? ta.value : '';
  if (!window.NGSaveCode) return;
  if (!raw.trim()) {
    scError = '还 没 有 粘 入 存 档 码';
    scPreview = null;
    rebuildPanel();
    return;
  }
  /* v6.5：NG2- 全部存档码走 readAll；NG1- 单档码走 read */
  var rawClean = String(raw).replace(/\s+/g, '');
  if (rawClean.indexOf(NGSaveCode.PREFIX_ALL) === 0) {
    var ra = NGSaveCode.readAll(raw);
    if (!ra.ok) {
      scError = ra.error;
      scPreview = null;
      sfx('error');
      rebuildPanel();
      return;
    }
    scError = '';
    scPreview = {
      all: true,
      data: ra.data,
      list: ra.summary
    };
    sfx('memory');
    rebuildPanel();
    showToast('校 验 通 过 · ' + ra.summary.length + ' 份 存 档', '✓');
    return;
  }
  var r = NGSaveCode.read(raw);
  if (!r.ok) {
    scError = r.error;
    scPreview = null;
    sfx('error');
    rebuildPanel();
    return;
  }
  scError = '';
  scPreview = {
    data: r.data,
    summary: r.summary
  };
  sfx('memory');
  rebuildPanel();
  showToast('校 验 通 过', '✓');
}

/* ---- v6.5 · 一次载入全部存档码 ---- */
function applyAllSaveCodes() {
  return _applyAllSaveCodes.apply(this, arguments);
}
/* ---- 载入（二次确认，防手滑覆盖） ---- */
function _applyAllSaveCodes() {
  _applyAllSaveCodes = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var now, btn, entries, slots, applied, skipped, keepSettings, currentHit;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.n) {
        case 0:
          now = Date.now();
          if (!(now - scArmAt > 5000)) {
            _context.n = 1;
            break;
          }
          scArmAt = now;
          btn = document.querySelector('[data-act="sc-apply"]');
          if (btn) {
            btn.dataset.armed = '1';
            btn.textContent = '再 点 一 次 · 覆 盖 对 应 存 档';
            btn.classList.add('is-armed');
          }
          sfx('toggle');
          showToast('再 点 一 次 确 认 · 5 秒 内 有 效', '!');
          return _context.a(2);
        case 1:
          scArmAt = 0;
          entries = NGSaveCode.toAllStates(scPreview.data);
          slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
          applied = 0, skipped = 0;
          keepSettings = S.settings;
          /* 当前档若在包里，切过去再套进度，保证屏幕上立刻看到 */
          currentHit = null;
          entries.forEach(function (e) {
            var byStory = slots.find(function (s) {
              return s && s.storyFile && normalizePath(s.storyFile) === normalizePath(e.storyFile);
            });
            var byId = slots.find(function (s) {
              return s && s.id === e.id;
            });
            if (byStory || byId) {
              var slot = byStory || byId;
              /* v7.7：ensureState 会按「当前这个故事」裁剪 nights / 回忆 / 成就。
                 跨故事整包导入时这么裁一遍，别的故事的进度就被删空了。
                 只给当前故事的档做校验，其它故事原样落盘，等切过去时再验。 */
              var sameStory = !e.storyFile || !currentStoryFile || normalizePath(e.storyFile) === normalizePath(currentStoryFile);
              var next = sameStory ? ensureState(e.state) : e.state;
              next.settings = keepSettings;
              next._lastSave = Date.now();
              var nf = sameStory ? (CFG.nights || []).find(function (n) {
                return n.id === next.currentNight;
              }) : null;
              next._sum = {
                mem: (next.seenMemories || []).length,
                totalMem: sameStory ? (CFG.memories || []).length : next._sum && next._sum.totalMem || 0,
                ach: (next.achievements || []).length,
                nightName: nf ? nf.name : next._sum && next._sum.nightName || '未知'
              };
              slotSave(slot.id, next);
              applied++;
              if (slot.id === currentSlotId) currentHit = next;
            } else {
              skipped++;
            }
          });
          if (currentHit) {
            S = currentHit;
            resetClock();
          }
          scPreview = null;
          panel = null;
          render();
          sfx('memory');
          showToast('已 还 原 ' + applied + ' 份 存 档' + (skipped ? ' · 跳过 ' + skipped : ''), '✓');
        case 2:
          return _context.a(2);
      }
    }, _callee);
  }));
  return _applyAllSaveCodes.apply(this, arguments);
}
function applySaveCode() {
  return _applySaveCode.apply(this, arguments);
}
/* 轮盘 HTML 由外置模块产出（js/saves.js）；模块缺席时面板照样能开，只是没有轮盘 */
function _applySaveCode() {
  _applySaveCode = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var now, btn, data, targetStory, slot, keepSettings, next;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.n) {
        case 0:
          if (scPreview) {
            _context2.n = 1;
            break;
          }
          return _context2.a(2);
        case 1:
          if (!scPreview.all) {
            _context2.n = 3;
            break;
          }
          _context2.n = 2;
          return applyAllSaveCodes();
        case 2:
          return _context2.a(2);
        case 3:
          now = Date.now();
          if (!(now - scArmAt > 5000)) {
            _context2.n = 4;
            break;
          }
          scArmAt = now;
          btn = document.querySelector('[data-act="sc-apply"]');
          if (btn) {
            btn.dataset.armed = '1';
            btn.textContent = '再 点 一 次 · 覆 盖 当 前 进 度';
            btn.classList.add('is-armed');
          }
          sfx('toggle');
          showToast('再 点 一 次 确 认 · 5 秒 内 有 效', '!');
          return _context2.a(2);
        case 4:
          scArmAt = 0;
          data = scPreview.data;
          targetStory = data.s || DEFAULT_STORY;
          /* 存档属于另一个故事：先切到那个故事的槽位，再套进度 */
          if (!(normalizePath(targetStory) !== normalizePath(currentStoryFile))) {
            _context2.n = 6;
            break;
          }
          slot = SAVE_SLOTS.concat(STORY_SLOTS).find(function (x) {
            return x && x.storyFile && normalizePath(x.storyFile) === normalizePath(targetStory);
          });
          if (slot) {
            _context2.n = 5;
            break;
          }
          showToast('这 份 存 档 来 自 另 一 个 故 事 · 本 机 没 有 它', '✕');
          return _context2.a(2);
        case 5:
          _context2.n = 6;
          return switchSlot(slot.id, {
            silent: true
          });
        case 6:
          keepSettings = S.settings; // 声音 / 主题 / 速度留在这台设备上
          try {
            next = NGSaveCode.toState(data);
            S = ensureState(next);
            S.settings = keepSettings;
            S._lastSave = Date.now();
            S._sum = summarizeSelf();
            save();
            resetClock();
            scPreview = null;
            panel = null;
            render();
            sfx('memory');
            showToast('存 档 已 同 步 · ' + ((currentNightCfg() || {}).name || ''), '✓');
          } catch (e) {
            showToast('载 入 失 败 · ' + (e && e.message || '未知错误'), '✕');
          }
        case 7:
          return _context2.a(2);
      }
    }, _callee2);
  }));
  return _applySaveCode.apply(this, arguments);
}
function savesWheelHTML(cards, tab) {
  /* v3.0：轮盘（Swiper + saves.js）是懒加载的。
     正常路径下空闲预取早就装好了；万一没装好就先把面板画出来，
     等文件到了再原地重画一次 —— 玩家看到的仍然是有轮盘的存档页。 */
  if (!window.NGSaves && window.NGLoader && NGLoader.ensure) {
    NGLoader.ensure('saves-wheel', function () {
      try {
        if (panel === 'saves' && typeof rebuildPanel === 'function') rebuildPanel({
          animate: false
        });
      } catch (e) {}
    });
  }
  return window.NGSaves ? window.NGSaves.html(cards, tab) : '';
}
function savesHTML() {
  var memoryCards = archiveCards();
  var storyList = storyCards();
  var tab = archiveTab === 'story' ? 'story' : 'memory';
  var tabs = "\n  <div class=\"archive-tabs\">\n    <button type=\"button\" class=\"archive-tab ".concat(tab === 'memory' ? 'active' : '', "\"\n      data-act=\"archive-tab\" data-tab=\"memory\">\u8BB0 \u5FC6<span class=\"cnt\">").concat(memoryCards.length, "</span></button>\n    <button type=\"button\" class=\"archive-tab ").concat(tab === 'story' ? 'active' : '', "\"\n      data-act=\"archive-tab\" data-tab=\"story\">\u6545 \u4E8B<span class=\"cnt\">").concat(storyList.length, "</span></button>\n  </div>");
  var body;
  if (tab === 'memory') {
    body = memoryCards.length ? "<div class=\"deck-origin\">\u8BB0 \u5FC6 \u7684 \u539F \u70B9</div>".concat(savesWheelHTML(memoryCards, 'memory')) : "<div class=\"archive-empty\"><span class=\"big\">".concat(ICON('moon-star', {
      size: 38
    }), "</span>\n          \u6682 \u65E0 \u8BB0 \u5FC6 \u5B58 \u6863<br>\n          <span class=\"ng-meta\" style=\"margin-top:8px\">\u628A \u6587 \u4EF6 \u653E \u8FDB memory/ \u6216 archive/ \u5373 \u53EF \xB7 \u6216 \u8FD0 \u884C python3 tools/scan.py</span>\n        </div>");
  } else {
    body = storyList.length ? "<div class=\"deck-origin\">\u6545 \u4E8B \u7684 \u539F \u70B9</div>".concat(savesWheelHTML(storyList, 'story')) : "<div class=\"archive-empty\"><span class=\"big\">".concat(ICON('file-text', {
      size: 38
    }), "</span>\n          \u6545 \u4E8B \u5B58 \u6863 \u6682 \u65F6 \u4E3A \u7A7A<br>\n          <span class=\"ng-meta\" style=\"margin-top:8px\">\u628A \u6587 \u4EF6 \u653E \u8FDB memory/ \u6216 archive/ \u5373 \u53EF \xB7 \u6216 \u8FD0 \u884C python3 tools/scan.py</span>\n        </div>");
  }
  return "\n  <div class=\"panel saves-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('layers'), "\u5B58 \u6863</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n      ").concat(tabs, "\n            <button type=\"button\" class=\"sc-entry\" data-act=\"open-savecode\">\n        <span class=\"sc-entry-ico\">").concat(ICON('layers'), "</span>\n        <span class=\"sc-entry-main\">\n          <b>\u5B58 \u6863 \u7801</b>\n          <em>\u628A\u8FD9\u6BB5\u8FDB\u5EA6\u53D1\u7ED9\u522B\u4EBA \xB7 \u6216\u7528\u522B\u4EBA\u7684\u7801\u63A5\u4F4F\u8FDB\u5EA6</em>\n        </span>\n        <span class=\"sc-entry-arrow\">").concat(ICON('chevron-right'), "</span>\n      </button>\n<div class=\"archive-body\" data-aa>").concat(body, "</div>\n      <div class=\"save-footer\">\n        <p>\u4E0A \u4E0B \u6ED1 \u52A8 / \u6EDA \u8F6E / \u4E0A \u4E0B \u952E \u8F6C \u52A8 \u8F6E \u76D8 \uFF0C \u70B9 \u51FB \u5C45 \u4E2D \u7684 \u5361 \u7247 \u8F7D \u5165 \u5B58 \u6863 \u3002</p>\n        <p class=\"ng-meta\">\u7070 \u8272 \u724C = \u8BE5 \u6587 \u4EF6 \u6CA1 \u52A0 \u8F7D \u6210 \u529F \xB7 \u70B9 \u5B83 \u770B \u539F \u56E0</p>\n      </div>\n    </div>\n  </div>");
}
