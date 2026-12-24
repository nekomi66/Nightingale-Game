/* ng-es5 b241dc1239e9d26f */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 13-diag.js
   诊断中心（检查项 + 界面 + 入口）
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 8088–8903 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.8 · 诊断中心（R5）
   ---------------------------------------------------------
   三条入口：设置 › 诊断中心 / 进入前报告「查看全部」/ 灰色占位牌
   8 项自检 → 三级分层（block/warn/info）→ 人话 → 折叠技术细节 → 一键复制
   —— 全部只读：不改 S / CFG / 面板栈，重跑也不重建游戏状态。
   ========================================================= */
var DIAG_STATE = {
  last: null,
  lastMs: 0,
  issues: []
};

/* 人话映射（code → 标题 / 原因 / 建议） */
var HUMAN = {
  SCRIPT_MISSING: {
    level: 'block',
    title: '音效层没加载',
    why: 'js/sfx.js 不在包里。检查 js/ 是否齐全',
    todo: '检查 js/'
  },
  GSAP_MISSING: {
    level: 'warn',
    title: '动效库没加载',
    why: '动画会退化为无动画，剧情照常',
    todo: '检查 js/vendor/'
  },
  TITLE_MOTION_VACUUM: {
    level: 'warn',
    title: '开屏动画可能全部消失',
    why: '页面被标记为「有动画引擎」，但引擎实际不在 —— CSS 动画被关掉、时间线又没跑，首屏就什么动画都没有了',
    todo: '确认 js/vendor/gsap.min.js 与 js/motion.js 都在包里；再次进入标题页即可自愈'
  },
  LIST_ABSENT: {
    level: 'info',
    title: '没读到故事清单',
    why: '不影响游玩，已改用序号探测',
    todo: '跑 tools/scan.py'
  },
  LIST_INVALID: {
    level: 'warn',
    title: '故事清单格式不对',
    why: '已退回序号探测，请重新生成清单',
    todo: '跑 tools/scan.py'
  },
  LIST_NAMING: {
    level: 'warn',
    title: '命名不合规范',
    why: 'Story1.js 应为 story1.js，探测找不到它',
    todo: '改名'
  },
  LIST_PATH: {
    level: 'warn',
    title: '清单路径写法不对',
    why: '路径应为 ./ 开头且与文件名一致',
    todo: '重跑 scan.py'
  },
  LIST_DUP: {
    level: 'warn',
    title: '清单里有重复条目',
    why: '同一条目出现多次，只保留第一条',
    todo: '重跑 scan.py'
  },
  LIST_DIR_MISMATCH: {
    level: 'info',
    title: '文件不在约定目录',
    why: '按清单路径加载，不影响游玩',
    todo: '整理目录'
  },
  LIST_VERSION: {
    level: 'info',
    title: '清单版本不一致',
    why: '引擎只做提示，不影响加载',
    todo: '重跑 scan.py'
  },
  STORY_MISSING: {
    level: 'block',
    title: '故事没加载出来',
    why: '文件不在该路径，或第 1 行注册名写错',
    todo: '复制报告给开发者'
  },
  STORY_KEY_MISMATCH: {
    level: 'block',
    title: '注册名写错了',
    why: '第 1 行与实际路径不一致，按提示那行改',
    todo: '改第 1 行'
  },
  STORY_DUP_TITLE: {
    level: 'warn',
    title: '两个故事同名',
    why: '卡片会重名，改其中一份的 meta.title',
    todo: '改名'
  },
  STORY_UNLOADABLE: {
    level: 'block',
    title: '故事打不开',
    why: '加载失败，已保留原存档不动',
    todo: '复制报告'
  },
  SLOT_DUP_PATH: {
    level: 'info',
    title: '同一故事两个位置',
    why: '已采用目录版本，另一份忽略',
    todo: '删掉多余文件'
  },
  PROBE_MISS: {
    level: 'info',
    title: '扫描跳过空序号',
    why: '这些序号没有文件，属于正常情况',
    todo: '无需处理'
  },
  SCAN_BUDGET: {
    level: 'warn',
    title: '扫描时间用完了',
    why: '已命中的照常登记，建议改用清单',
    todo: '跑 tools/scan.py'
  },
  SCAN_LIMIT_REACHED: {
    level: 'info',
    title: '到了扫描上限',
    why: '序号超过 99 后不再续探',
    todo: '用清单声明'
  },
  MIGRATE_PARTIAL: {
    level: 'warn',
    title: '旧存档迁移没做完',
    why: '部分存档仍挂在旧名下，下次启动会再试',
    todo: '重启一次'
  },
  ORPHAN_SAVE: {
    level: 'warn',
    title: '有存档挂了空档',
    why: '存档不对应任何故事（原来的故事文件被删或改名了）',
    todo: '点下方「清 理 孤 儿 存 档」，会先备份再删'
  },
  BGM_MISSING: {
    level: 'warn',
    title: '没有背景音乐',
    why: '引用的 mp3 读不出来，该场景静音（不影响剧情）',
    todo: '确认文件已一起拷贝，或换系统浏览器对照'
  },
  PIANO_SYNTH: {
    level: 'info',
    title: '钢琴用合成音',
    why: '采样没加载成功，已自动退回合成钢琴（声音略薄，不影响剧情）',
    todo: '确认 music/piano/ 已一起拷贝'
  },
  AUDIO_SUSPENDED: {
    level: 'info',
    title: '音频等待第一次点击',
    why: '浏览器策略：点一下屏幕就会响',
    todo: '点屏幕'
  },
  AUDIO_LOCKED: {
    level: 'warn',
    title: '浏览器把声音挡住了',
    why: 'iOS 需在设置里允许自动播放，或先点屏幕',
    todo: '点屏幕'
  },
  THEME_FALLBACK: {
    level: 'info',
    title: '主题少了个颜色',
    why: '缺的字段已用默认主题补上',
    todo: '补字段'
  },
  STORAGE_UNAVAILABLE: {
    level: 'block',
    title: '进度存不下来',
    why: 'localStorage 不可用（隐私模式 / 配额满）',
    todo: '换普通窗口'
  },
  /* —— v4.6 新增：这些都不会抛异常，只会「点了没反应」 —— */
  SWITCH_BROKEN: {
    level: 'warn',
    title: '切档链路有断点',
    why: '牌位指向的故事没注册，或最近几次切档失败了',
    todo: '跑 scan.py · 把报告发开发者'
  },
  WHEEL_DEAD: {
    level: 'block',
    title: '存档卡点不动',
    why: '3D 轮盘里靠后的卡，命中位置与视觉位置错开',
    todo: '把报告发开发者'
  },
  MANIFEST_DRIFT: {
    level: 'warn',
    title: '清单与文件对不上',
    why: '清单里有的文件缺失，或新文件没写进清单',
    todo: '重跑 scan.py'
  },
  THEME_BROKEN: {
    level: 'warn',
    title: '故事主题对不上',
    why: 'defaultTheme 与 themes 的键名不一致，会退回默认配色',
    todo: '改故事文件的键名'
  },
  I18N_GAP: {
    level: 'warn',
    title: '英文有缺口',
    why: '这些故事没有英文覆盖，切英文时会留在中文',
    todo: '重跑 build-stories.mjs'
  },
  RESOURCE_404: {
    level: 'warn',
    title: '有资源 404',
    why: '对应的功能会整块消失，但页面照常打开',
    todo: '确认文件在包里'
  },
  DOM_COVER: {
    level: 'warn',
    title: '界面被盖住了',
    why: '浮层关掉时没把 pointer-events 还回来，点击被吞',
    todo: '把报告发开发者'
  },
  VERSION_DRIFT: {
    level: 'info',
    title: '版本对不上',
    why: '包里混了新旧两批文件，症状千奇百怪',
    todo: '整包重打'
  },
  RUNTIME_ERROR: {
    level: 'warn',
    title: '有未捕获异常',
    why: 'JS 抛错后没被接住，相关功能会停在那儿',
    todo: '把错误信息发开发者'
  }
};

/* 统一计数（顶部状态灯 / 复制报告 / 设置行状态灯 共用同一份口径）：
   问题条数以 issues 为基准（同一 code 只计一次），再把「检查项自身的 warn」补进来
   —— 原先只数 issues，于是出现「overall=warn 却写 0 条警告，不影响游玩」。 */
function diagCounts(rep) {
  /* 异步项还没回来时挂 pending:true —— 不能算进「通过 / 总数」，
     否则首帧会写成 17/18，等探测完又跳成 18/18，玩家以为漏了什么。 */
  var checks = (rep && rep.checks || []).filter(function (c) {
    return c && !c.pending;
  });
  var n = {
    block: 0,
    warn: 0,
    info: 0,
    ok: 0,
    pass: 0,
    total: checks.length
  };
  checks.forEach(function (c) {
    if (c && c.level === 'ok') n.ok++;
  });
  n.pass = n.ok;
  var seen = {};
  (rep && rep.issues || []).forEach(function (i) {
    var lv = i && i.level || '';
    if (!lv || lv === 'ok') return;
    var code = i.code || '';
    if (code && seen[code]) return; // 同一 code 只计一次
    if (code) seen[code] = 1;
    n[lv] = (n[lv] || 0) + 1;
  });
  /* 检查项自己是 🟡 但没带 issue 的（如性能开关）：并进警告计数，不重复计同 code */
  checks.forEach(function (c) {
    if (!c || c.level !== 'warn') return;
    var code = c.issue && c.issue.code || '';
    if (code && seen[code]) return;
    n.warn++;
  });
  return n;
}

/* 设置行里那盏小状态灯（未自检时不要假装一切正常） */
function diagStateText() {
  var rep = DIAG_STATE.last;
  if (!rep) return '未 自 检';
  var cnt = diagCounts(rep);
  if (cnt.block) return cnt.block + ' 条 阻 断';
  if (cnt.warn) return cnt.warn + ' 条 警 告';
  return '一 切 正 常';
}

/* 复制用：纯文本、稳定契约（§B6.4） */
function diagTimeText(t) {
  var d = new Date(t || Date.now());
  var p = function p(n) {
    return (n < 10 ? '0' : '') + n;
  };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
function diagLevelName(lv) {
  return lv === 'block' ? '阻断' : lv === 'warn' ? '警告' : lv === 'info' ? '提示' : '通过';
}
function diagLamp(lv) {
  return lv === 'block' ? 'diag-item--block' : lv === 'warn' ? 'diag-item--warn' : lv === 'info' ? 'diag-item--info' : 'diag-item--ok';
}

/* ---------------------------------------------------------
   8 项自检
   --------------------------------------------------------- */
function diagCheckScripts() {
  var need = [['NIGHTINGALE_CONFIG', '故事配置', 'block'], ['NGMotion', '动效层', 'warn'], ['NGSfx', '音效层', 'block'],
  // 音效层缺失 → 整块交互无声，属阻断
  ['NG_SFX_PACKS', '音效方案', 'info'], ['NGSaves', '存档轮盘', 'warn'], ['gsap', '动效库（GSAP）', 'warn'], ['Swiper', '轮盘库（Swiper）', 'warn'], ['tsParticles', '粒子库', 'info']];
  var missing = need.filter(function (n) {
    return !window[n[0]];
  });
  var detail = need.map(function (n) {
    return (window[n[0]] ? '✓ ' : '✗ ') + n[1] + '（' + n[0] + '）';
  });
  if (!missing.length) {
    return {
      id: 'scripts',
      name: '脚本加载',
      level: 'ok',
      summary: '必需脚本 8/8 已加载',
      detail: detail
    };
  }
  var worst = missing.some(function (m) {
    return m[2] === 'block';
  }) ? 'block' : 'warn';
  var names = missing.map(function (m) {
    return m[1];
  }).join('、');
  return {
    id: 'scripts',
    name: '脚本加载',
    level: worst,
    summary: names + ' 没加载（' + missing.length + '/8 缺失）',
    detail: detail,
    issue: {
      code: missing.some(function (m) {
        return m[0] === 'NGSfx';
      }) ? 'SCRIPT_MISSING' : 'GSAP_MISSING',
      level: worst,
      title: names + ' 没加载',
      why: HUMAN[missing.some(function (m) {
        return m[0] === 'NGSfx';
      }) ? 'SCRIPT_MISSING' : 'GSAP_MISSING'].why,
      todo: '检查 js/ 与 js/vendor/ 是否被打进包',
      detail: detail.join('\n')
    }
  };
}
function diagCheckStories() {
  var memory = SAVE_SLOTS.filter(function (s) {
    return s.source !== 'main';
  });
  var archive = STORY_SLOTS;
  var all = SAVE_SLOTS.concat(STORY_SLOTS);
  var bad = all.filter(function (s) {
    return s.status !== 'ok';
  });
  var listIssues = LIST_ISSUES.filter(function (i) {
    return /^(LIST_|STORY_|SLOT_|PROBE_|SCAN_)/.test(i.code);
  });
  var detail = ['记忆 ' + memory.length + ' 个 · 故事 ' + archive.length + ' 个', '清单：' + (window.NIGHTINGALE_LIST ? 'v' + (window.NIGHTINGALE_LIST.version || '?') + ' · ' + (window.NIGHTINGALE_LIST.generator || 'manual') + ' · strict:' + (window.NIGHTINGALE_LIST.strict === true) : '未读到'), '注册表 key：' + Object.keys(window.NIGHTINGALE_STORIES || {}).length + ' 条', '结构性问题：' + (listIssues.length ? listIssues.map(function (i) {
    return i.code;
  }).join('、') : '无')];
  all.forEach(function (s) {
    return detail.push((s.status === 'ok' ? '✓ ' : '✗ ') + s.entryFile + ' → ' + s.storyFile);
  });
  if (bad.length) {
    return {
      id: 'stories',
      name: '故事注册',
      level: 'block',
      summary: bad.length + ' 个故事没加载出来（共 ' + (all.length - (SAVE_SLOTS.some(function (s) {
        return s.source === 'main';
      }) ? 1 : 0)) + ' 个）',
      detail: detail
    };
  }
  return {
    id: 'stories',
    name: '故事注册',
    level: 'ok',
    summary: memory.length + archive.length + ' 个故事全部注册（记忆 ' + memory.length + ' · 故事 ' + archive.length + '）',
    detail: detail
  };
}
function diagCheckSaves() {
  var detail = [];
  var broken = 0,
    total = 0;
  var keys = [];
  try {
    for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
  } catch (e) {
    return {
      id: 'saves',
      name: '存档兼容',
      level: 'block',
      summary: '读不到 localStorage',
      detail: ['localStorage 访问被拒绝'],
      issue: {
        code: 'STORAGE_UNAVAILABLE',
        level: 'block',
        title: '进度存不下来',
        why: HUMAN.STORAGE_UNAVAILABLE.why,
        todo: '换普通窗口',
        detail: ''
      }
    };
  }
  keys.filter(function (k) {
    return k && k.indexOf(SAVE_PREFIX) === 0 && k.indexOf('.migrated.v17') < 0;
  }).forEach(function (k) {
    total++;
    var st = safeParseJSON(localStorage.getItem(k));
    var okFields = st && st.nights && st.settings && Array.isArray(st.achievements);
    if (!okFields) {
      broken++;
      detail.push('✗ ' + k.replace(SAVE_PREFIX, '') + '（字段不全）');
    } else detail.push('✓ ' + k.replace(SAVE_PREFIX, '') + ' · ' + (Number(st._lastSave) ? formatTime(st._lastSave) : '无时间'));
  });
  var orphans = orphanSaves(SAVE_SLOTS.concat(STORY_SLOTS));
  var migrated = null;
  try {
    migrated = localStorage.getItem(MIGRATE_KEY);
  } catch (e) {}
  detail.push('迁移标记：' + (migrated ? String(migrated).indexOf('partial:') === 0 ? '部分完成' : '已完成' : '未执行'));
  orphans.forEach(function (o) {
    return detail.push('孤儿：' + o.id + ' · ' + Math.round(o.size / 1024) + 'KB');
  });
  if (broken) {
    return {
      id: 'saves',
      name: '存档兼容',
      level: 'warn',
      summary: broken + ' 个存档字段不全（可能属于别的故事）',
      detail: detail
    };
  }
  if (orphans.length) {
    return {
      id: 'saves',
      name: '存档兼容',
      level: 'warn',
      summary: orphans.length + ' 个孤儿存档（不对应任何故事）',
      detail: detail,
      issue: {
        code: 'ORPHAN_SAVE',
        level: 'warn',
        title: '有 ' + orphans.length + ' 个孤儿存档',
        why: HUMAN.ORPHAN_SAVE.why,
        todo: HUMAN.ORPHAN_SAVE.todo,
        detail: orphans.map(function (o) {
          return o.id + '  size=' + o.size + '  _lastSave=' + o.lastSave;
        }).join('\n')
      }
    };
  }
  return {
    id: 'saves',
    name: '存档兼容',
    level: 'ok',
    summary: total + ' 个存档，字段完整，无孤儿' + (migrated ? '，迁移已完成' : ''),
    detail: detail
  };
}
function diagCheckAudio() {
  var api = window.NGSfx;
  if (!api || typeof api.diag !== 'function') {
    return {
      id: 'audio',
      name: '音效链路',
      level: 'warn',
      summary: '音效层接口不可用（旧版 sfx.js？）',
      detail: ['NGSfx.diag 不存在']
    };
  }
  var d = api.diag();
  var detail = ['AudioContext：' + d.ctxState, '已解锁：' + (d.unlocked ? '是' : '否'), '方案：' + d.pack + ' · 事件 ' + d.events + ' 个 · 本故事定制 ' + d.customCount + ' 个', '音量：音效 ' + d.volume.toFixed(2) + ' × 配置 ' + d.cfgVolume.toFixed(2) + ' → 有效 ' + d.effectiveGain.toFixed(2), 'BGM：' + (d.bgmConfigured ? d.bgm.url || '（未起播）' : '（本故事未配置）'), 'BGM 状态：readyState=' + d.bgm.readyState + ' · paused=' + d.bgm.paused + ' · loop=' + d.bgm.loop, '播放错误：' + (d.bgm.lastError ? d.bgm.lastError.kind + ' ' + d.bgm.lastError.code + ' @ ' + d.bgm.url : '无')];
  try {
    if (window.NGSfxAmbient && NGSfxAmbient.info) {
      var a = NGSfxAmbient.info();
      detail.push('环境音：' + (a.pref === 'off' ? '关' : a.pref + ' · ' + Math.round(a.volume * 100) + '%') + ' · AudioContext ' + a.state);
    }
  } catch (e) {}
  if (d.piano) {
    detail.push('钢琴采样：' + d.piano.mode + ' · ' + d.piano.loaded + '/' + d.piano.total + (d.piano.source ? ' · ' + d.piano.source : '') + ' · 调 ' + d.piano.story + '（' + d.piano.hint + '）');
    detail.push('钢琴混音：' + (d.piano.mix || 'close') + ' · 空间 ' + (d.piano.space || d.space || 'stereo') + ' · 核心片 ' + (d.piano.took || 0) + 'ms' + ' · 缓存命中 ' + (d.piano.cached || 0) + ' · 全量 ' + (d.piano.full ? '已就绪' : '加载中'));
  }
  if (!d.unlocked) {
    return {
      id: 'audio',
      name: '音效链路',
      level: 'info',
      summary: '音频等待第一次点击',
      detail: detail,
      issue: {
        code: 'AUDIO_SUSPENDED',
        level: 'info',
        title: HUMAN.AUDIO_SUSPENDED.title,
        why: HUMAN.AUDIO_SUSPENDED.why,
        todo: HUMAN.AUDIO_SUSPENDED.todo,
        detail: detail.join('\n')
      }
    };
  }
  if (d.ctxState === 'suspended' && d.bgm.lastError && d.bgm.lastError.kind === 'reject') {
    return {
      id: 'audio',
      name: '音效链路',
      level: 'warn',
      summary: '浏览器把声音挡住了',
      detail: detail,
      issue: {
        code: 'AUDIO_LOCKED',
        level: 'warn',
        title: HUMAN.AUDIO_LOCKED.title,
        why: HUMAN.AUDIO_LOCKED.why,
        todo: HUMAN.AUDIO_LOCKED.todo,
        detail: detail.join('\n')
      }
    };
  }
  if (d.piano && d.piano.mode === 'synth') {
    return {
      id: 'audio',
      name: '音效链路',
      level: 'info',
      summary: '已解锁（' + d.ctxState + '），钢琴回退合成（采样未加载）',
      detail: detail,
      issue: {
        code: 'PIANO_SYNTH',
        level: 'info',
        title: HUMAN.PIANO_SYNTH.title,
        why: HUMAN.PIANO_SYNTH.why,
        todo: HUMAN.PIANO_SYNTH.todo,
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'audio',
    name: '音效链路',
    level: 'ok',
    summary: '已解锁（' + d.ctxState + '），增益 ' + d.effectiveGain.toFixed(2) + '，本故事定制 ' + d.customCount + ' 事件' + (d.piano && d.piano.mode === 'sample' ? '，钢琴 ' + d.piano.loaded + '/' + d.piano.total : ''),
    detail: detail
  };
}

/* 素材（异步：probeBgm 每会话每 url 只真探一次） */
function diagCheckAssets() {
  return _diagCheckAssets.apply(this, arguments);
}
function _diagCheckAssets() {
  _diagCheckAssets = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
    var sdiag, urls, detail, musicReg, results, okN, missing, MEDIA_CODE, m0, fname, _t;
    return _regenerator().w(function (_context) {
      while (1) switch (_context.p = _context.n) {
        case 0:
          /* BGM 声明在「音效配置」里（music/storymusicN.js），不在故事配置里 ——
             统一从 NGSfx.diag().bgmUrls 取，避免两处口径不一致 */
          sdiag = window.NGSfx && typeof window.NGSfx.diag === 'function' ? window.NGSfx.diag() : null;
          urls = sdiag && Array.isArray(sdiag.bgmUrls) ? sdiag.bgmUrls.map(function (x) {
            return x.url;
          }) : [];
          detail = [];
          musicReg = Object.keys(window.NIGHTINGALE_MUSIC || {});
          detail.push('音效配置注册表：' + musicReg.length + ' 份');
          musicReg.forEach(function (k) {
            return detail.push('✓ ' + k);
          });
          results = [];
          if (!(urls.length && window.NGSfx && typeof window.NGSfx.probeBgm === 'function')) {
            _context.n = 4;
            break;
          }
          _context.p = 1;
          _context.n = 2;
          return window.NGSfx.probeBgm(urls);
        case 2:
          results = _context.v;
          _context.n = 4;
          break;
        case 3:
          _context.p = 3;
          _t = _context.v;
          results = [];
        case 4:
          okN = results.filter(function (r) {
            return r.ok;
          }).length;
          results.forEach(function (r) {
            return detail.push((r.ok ? '✓ ' : '✗ ') + r.url + (r.ok ? '' : '（code ' + r.code + '）'));
          });
          missing = results.filter(function (r) {
            return !r.ok;
          });
          if (urls.length) {
            _context.n = 5;
            break;
          }
          /* 主故事本来就没配 BGM（设计如此）→ 属正常，记「通过」并说明原因。
             PRD §6.3 每项只有通过 / 警告 / 失败三态，不为它新造第四态。 */
          detail.push('BGM 声明：无（本故事设计上不带背景音乐）');
          return _context.a(2, {
            id: 'assets',
            name: '素材缺失',
            level: 'ok',
            summary: '当前故事无 BGM 配置（设计如此，不影响剧情）',
            detail: detail
          });
        case 5:
          if (!missing.length) {
            _context.n = 6;
            break;
          }
          /* v3.4 · 说清楚「读不到」和「不存在」是两回事
             ---------------------------------------------------------
             原来这里一律写「music/bgm/ 里没有这个文件」，可 code=4 的真身是
             MEDIA_ERR_SRC_NOT_SUPPORTED —— 文件在、但内核不接受这个来源。
             手机 file:// 下最常见的恰恰是这一种：文件明明拷过去了，
             AgentWeb / UC 这类定制内核就是不给 <audio> 读本地媒体。
             把 code 翻成人话，再给两条可执行的排查，玩家/作者才修得动。 */
          MEDIA_CODE = {
            1: '读取被中止',
            2: '文件没找到（网络或路径错误）',
            3: '解码失败（文件可能损坏）',
            4: '内核不接受这个来源（file:// 下最常见，也可能文件没拷过去）'
          };
          m0 = missing[0];
          fname = m0.url.split('/').pop();
          return _context.a(2, {
            id: 'assets',
            name: '素材缺失',
            level: 'warn',
            summary: 'BGM ' + okN + '/' + urls.length + ' 可播（' + missing.length + ' 个缺失）',
            detail: detail,
            issue: {
              code: 'BGM_MISSING',
              level: 'warn',
              title: '《' + ((CFG.meta || {}).title || '当前故事') + '》没有背景音乐',
              why: '故事引用了 ' + fname + '，' + (MEDIA_CODE[m0.code] || '读不出来') + ' —— 不影响剧情。',
              todo: '① 确认 music/bgm/' + fname + ' 和 index.html 一起拷进了手机；' + '② 换系统浏览器（Chrome / 华为浏览器）打开同一页对照 —— 那边能响、这里不响，就是壳的 file:// 权限问题',
              detail: 'story=' + currentStoryFile + '\n' + missing.map(function (m) {
                return 'url=' + m.url + '  code=' + m.code;
              }).join('\n')
            }
          });
        case 6:
          return _context.a(2, {
            id: 'assets',
            name: '素材缺失',
            level: 'ok',
            summary: 'BGM 引用 ' + urls.length + ' 个，全部可播（' + okN + '/' + urls.length + '）',
            detail: detail
          });
      }
    }, _callee, null, [[1, 3]]);
  }));
  return _diagCheckAssets.apply(this, arguments);
}
function diagCheckTheme() {
  var th = resolveTheme(currentThemeId) || {};
  var c = th.colors || {};
  var need = ['bg', 'ink', 'inkDim', 'accent', 'accentDeep', 'line'];
  var miss = need.filter(function (k) {
    return !c[k];
  });
  var detail = ['当前主题：' + (th.name || currentThemeId), '颜色：' + need.map(function (k) {
    return (c[k] ? '✓' : '✗') + k;
  }).join(' '), '排版：' + (th.typography && th.typography.fontFamily ? '✓ fontFamily' : '✗ fontFamily'), '背景层：' + Object.keys(th.background || {}).join('、')];
  if (miss.length) {
    return {
      id: 'theme',
      name: '主题完整性',
      level: 'info',
      summary: '主题缺 ' + miss.length + ' 个字段（已回退到默认主题）',
      detail: detail,
      issue: {
        code: 'THEME_FALLBACK',
        level: 'info',
        title: '主题成少了个颜色',
        why: '『' + (th.name || currentThemeId) + '』缺 colors.' + miss[0] + '，已用默认主题补上',
        todo: '补字段',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'theme',
    name: '主题完整性',
    level: 'ok',
    summary: '主题『' + (th.name || currentThemeId) + '』字段齐全（6 色 + 排版 + 背景）',
    detail: detail
  };
}

/* tsParticles 实际粒子数（引擎内部计数）。
   PRD §5.3 的「粒子 ≤44」只针对 tsParticles；Canvas 星点 / 尘 / 萤火 是自有绘制，不计入。
   未挂载 / 关层 / 减弱动态 → 0（此时也不该报警）。 */
function ngTspParticleCount() {
  var n = 0;
  try {
    var tp = window.tsParticles;
    if (!tp) return 0;
    var list = typeof tp.dom === 'function' && tp.dom() || tp._domArray || [];
    for (var i = 0; i < list.length; i++) {
      var ps = list[i] && list[i].particles;
      if (!ps) continue;
      if (typeof ps.count === 'number') n += ps.count; // v2：Particles.count
      else if (ps._array && typeof ps._array.length === 'number') n += ps._array.length;
    }
  } catch (e) {
    return 0;
  }
  return Math.max(0, Math.round(n));
}
function diagCheckPerf() {
  var bg = themeBackground();
  var stars = bg.stars && bg.stars.count || 0;
  var dust = bg.dust && bg.dust.count || 0;
  var cfgParts = bg.particles && bg.particles.enabled !== false ? bg.particles.count || 0 : 0;
  var dbg = window.__ngStarDebug ? window.__ngStarDebug() : null;
  var flies = dbg ? dbg.flies : 0;
  var tsp = ngTspParticleCount();
  var off = S && S.settings && Array.isArray(S.settings.bgOff) ? S.settings.bgOff : [];
  var detail = ['DPR：' + window.devicePixelRatio + '（Canvas 封顶 1.5）', 'reduced-motion：' + (MO.reduce ? '是' : '否'), '关闭的层：' + (off.length ? off.join('、') : '无'), '光影浓淡：' + bgIntensity().toFixed(2), 'tsParticles 粒子：' + tsp + ' 个（阈值 ≤44，主题配置 ' + cfgParts + '）', 'Canvas 星 ' + stars + ' + 尘 ' + dust + ' + 萤火 ' + flies + ' 个（自有绘制，不计入粒子阈值）', 'Canvas：' + document.querySelectorAll('canvas').length + ' 个'];
  /* v5.1 · 背景引擎：GL 开没开、为什么没开、用的哪条渲染器 */
  var glInfo = null;
  try {
    if (window.NGGL && NGGL.info) glInfo = NGGL.info();
  } catch (e) {}
  if (glInfo) {
    detail.push('背景引擎：' + (glInfo.active ? 'WebGL2' : 'CSS 兼容层') + '（' + glInfo.reason + '）· DPR ' + (glInfo.dpr || '—'));
    if (glInfo.renderer) detail.push('GPU：' + glInfo.renderer);
  }
  if (tsp > 44) {
    return {
      id: 'perf',
      name: '性能开关',
      level: 'warn',
      summary: 'tsParticles 粒子 ' + tsp + ' 个（超过 44），低端机可能掉帧',
      detail: detail
    };
  }
  return {
    id: 'perf',
    name: '性能开关',
    level: 'ok',
    summary: 'DPR ' + window.devicePixelRatio + '（Canvas 封顶 1.5），tsParticles 粒子 ' + tsp + ' 个，动效' + (MO.reduce ? '已减弱' : '全开'),
    detail: detail
  };
}
function diagCheckStorage() {
  var detail = [];
  var usable = false;
  try {
    localStorage.setItem('nightingale.probe.v18', '1');
    localStorage.removeItem('nightingale.probe.v18');
    usable = true;
  } catch (e) {
    usable = false;
  }
  var bytes = 0,
    keys = 0;
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      var v = localStorage.getItem(k) || '';
      bytes += (k.length + v.length) * 2;
      keys++;
    }
  } catch (e) {}
  detail.push('可用：' + (usable ? '是' : '否'));
  detail.push('键数量：' + keys);
  detail.push('占用：' + Math.round(bytes / 1024) + ' KB');
  if (!usable) {
    return {
      id: 'storage',
      name: '存储',
      level: 'block',
      summary: 'localStorage 不可用',
      detail: detail,
      issue: {
        code: 'STORAGE_UNAVAILABLE',
        level: 'block',
        title: HUMAN.STORAGE_UNAVAILABLE.title,
        why: HUMAN.STORAGE_UNAVAILABLE.why,
        todo: HUMAN.STORAGE_UNAVAILABLE.todo,
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'storage',
    name: '存储',
    level: 'ok',
    summary: '可用，占用 ' + Math.round(bytes / 1024) + ' KB，' + keys + ' 个键',
    detail: detail
  };
}

/* ---------------------------------------------------------
   v1.9b · 第 9 项：标题入场自检
   （手机「开屏第一个界面过完，动画没了」的取证入口：
     报告动画引擎走 GSAP 还是 CSS 降级、系统减弱动态开关、
     has-gsap 标记与引擎是否一致 —— 不一致即「动画真空档」）
   --------------------------------------------------------- */
function diagCheckTitle() {
  var M = window.NGMotion || null;
  var md = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  /* v2.0 · BUG-MOT-03：这里要报的是「有效档位」而不是「系统偏好」。
     旧写法是 (M.reduce || md.matches)：系统开着减少动态、玩家却选了「完整」时，
     诊断会一口咬定「系统要求减弱动态」—— 与实际播放的全部动画自相矛盾。
     动效层在位就以 API.reduce 为权威（与 motionReduced() 同一口径）。 */
  var reduce = M ? !!M.reduce : !!(md && md.matches);
  var hasGsapClass = document.documentElement.classList.contains('has-gsap');
  var gsapOn = !!(M && M.gsap && window.gsap);
  var engine = gsapOn ? 'GSAP 时间线' : 'CSS 降级（keyframes 兜底）';
  var fonts = 'FontFaceSet 不支持（视为就绪）';
  try {
    if (document.fonts && document.fonts.status) fonts = 'document.fonts: ' + document.fonts.status;
  } catch (e) {}
  var lastMs = '尚无记录';
  try {
    if (M && typeof M.diag === 'function' && M.diag().lastTitleEnterMs != null) lastMs = M.diag().lastTitleEnterMs + 'ms';
  } catch (e) {}
  var detail = ['动画引擎：' + engine + (M ? '（motion v' + (M.version || '?') + '）' : '（动效层缺失）'), '系统减弱动态：' + (reduce ? '开（入场直落终态，属正常行为）' : '关'), 'has-gsap 标记：' + (hasGsapClass ? '在' : '不在'), 'GSAP 库：' + (window.gsap ? '在' : '不在'), '字体：' + fonts, '上次标题入场时间线构建耗时：' + lastMs];

  /* 唯一会「动画全没」的故障态：CSS 被杀（has-gsap 在）而引擎不在 */
  if (hasGsapClass && !gsapOn) {
    return {
      id: 'title',
      name: '标题入场',
      level: 'warn',
      summary: '动画被标记关闭，但引擎不在（真空档）',
      detail: detail,
      issue: {
        code: 'TITLE_MOTION_VACUUM',
        level: 'warn',
        title: '开屏动画可能全部消失',
        why: HUMAN.TITLE_MOTION_VACUUM.why,
        todo: HUMAN.TITLE_MOTION_VACUUM.todo,
        detail: detail.join('\n')
      }
    };
  }
  if (!gsapOn || reduce) {
    return {
      id: 'title',
      name: '标题入场',
      level: 'info',
      summary: (reduce ? '系统要求减弱动态 · ' : '') + '走 ' + (gsapOn ? 'GSAP' : 'CSS') + ' 路线',
      detail: detail
    };
  }
  return {
    id: 'title',
    name: '标题入场',
    level: 'ok',
    summary: 'GSAP 时间线正常（月 → 饰线 → 逐字 → 门缝）',
    detail: detail
  };
}

/* ---------------------------------------------------------
   v4.6 · 从「能不能启动」扩到「能不能玩下去」
   ---------------------------------------------------------
   老九项回答的是「文件在不在、注册没注册」。玩家真正卡住的是
   另一类问题：点了没反应、新故事切不过去、主题回退、英文缺段。
   这些都不抛异常，控制台也干净 —— 必须主动去查。
   --------------------------------------------------------- */

/* ① 切档链路：每张牌到底能不能切过去 */
function diagCheckSwitch() {
  var detail = [];
  var problems = [];
  var all = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  var reg = window.NIGHTINGALE_STORIES || {};
  var regKeys = Object.keys(reg).map(normalizePath);
  var seen = {};
  all.forEach(function (s) {
    if (!s) return;
    if (s.id && seen[s.id]) problems.push('槽位 id 重复：' + s.id);
    if (s.id) seen[s.id] = 1;
    var f = s.storyFile || DEFAULT_STORY;
    var np = normalizePath(f);
    /* 主故事走 NIGHTINGALE_CONFIG，本来就不进 NIGHTINGALE_STORIES ——
       它不是漏注册，别在这里报假警（老版本诊断最招人烦的就是这个）。 */
    var isMain = s.source === 'main' || np === normalizePath(DEFAULT_STORY);
    var inReg = regKeys.indexOf(np) >= 0;
    var bad = s.status !== 'ok';
    detail.push((bad ? '✗ ' : isMain || inReg ? '✓ ' : '⚠ ') + (s.name || s.id) + '  ' + f + (isMain ? '  [主配置]' : inReg ? '' : '  [不在注册表]') + (bad ? '  [status=' + s.status + ']' : ''));
    if (!bad && !inReg && !isMain) problems.push((s.name || s.id) + ' 没进注册表：' + f);
    if (bad) problems.push((s.name || s.id) + ' 加载状态 ' + s.status);
  });
  var cur = findSlot(currentSlotId);
  detail.push('');
  detail.push('当前指针：' + currentSlotId + ' → ' + (cur ? cur.name || cur.id : '（找不到这个槽位）'));
  if (!cur) problems.push('当前指针指向不存在的槽位：' + currentSlotId);
  var logAll = window.NGSwitchLog || [];
  var log = logAll.slice(-10);
  detail.push('');
  detail.push('最近切档 ' + log.length + ' 条（共 ' + logAll.length + '）:');
  if (!log.length) detail.push('（本次会话还没切过档）');
  log.forEach(function (r) {
    var t = new Date(r.at || Date.now());
    var p2 = function p2(n) {
      return ('0' + n).slice(-2);
    };
    detail.push((r.ok ? '✓ ' : '✗ ') + p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()) + '  ' + String(r.slotId).replace('story_', '') + '  ' + (r.ms || 0) + 'ms' + (r.err ? '  ' + r.err : ''));
  });
  var fails = logAll.filter(function (r) {
    return !r.ok;
  });
  if (fails.length) problems.push('最近有 ' + fails.length + ' 次切档失败');
  if (problems.length) {
    return {
      id: 'switch',
      name: '切档链路',
      level: 'warn',
      summary: problems.length + ' 处异常' + (fails.length ? '（失败 ' + fails.length + ' 次）' : ''),
      detail: detail,
      issue: {
        code: 'SWITCH_BROKEN',
        level: 'warn',
        title: '有存档切不过去',
        why: problems.slice(0, 3).join('；'),
        todo: '把报告发给开发者。若是新加的故事，先跑 tools/scan.py，再确认它出现在 stories.list.js 里',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'switch',
    name: '切档链路',
    level: 'ok',
    summary: all.length + ' 张牌全部可解析' + (logAll.length ? '，最近切档全部成功' : ''),
    detail: detail
  };
}

/* ② 轮盘可点：看得见 ≠ 点得到 */
function diagCheckWheel() {
  var detail = [];
  var live = Array.prototype.slice.call(document.querySelectorAll('.save-card'));
  var cache = window.NGWheelHealth || null;

  /* 面板关着时没有 DOM 可测 —— 用轮盘上次停稳时留下的那份结果。
     这正是玩家反馈「切不了档」最有力的证据：他那一侧的轮盘，
     当时到底有几张卡是点不中的。 */
  if (!live.length) {
    if (!cache) {
      return {
        id: 'wheel',
        name: '轮盘可点',
        level: 'info',
        summary: '还没打开过存档面板',
        detail: ['把「存档」面板打开、停在「记忆」或「故事」页，再回来点「重新自检」。', '这一项专抓「卡片看得见、点上去没反应」：3D 轮盘 + overflow 裁剪下，', '靠后几张卡的合成层命中位置会和视觉位置错开 —— 画面、控制台全都正常。']
      };
    }
    var t = new Date(cache.at || Date.now());
    var p2 = function p2(n) {
      return ('0' + n).slice(-2);
    };
    detail.push('取自上次打开轮盘：' + p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()));
    detail.push('居中卡 ' + cache.total + ' 张 · 可点 ' + cache.ok + ' · 点不动 ' + (cache.dead || []).length + (cache.side ? ' · 侧边 ' + cache.side + ' 张（不参与判定）' : '') + (cache.flat ? ' · 压扁 ' + cache.flat : ''));
    (cache.dead || []).forEach(function (s) {
      return detail.push('✗ ' + s);
    });
    if ((cache.dead || []).length) {
      return {
        id: 'wheel',
        name: '轮盘可点',
        level: 'block',
        summary: '上次打开轮盘时，' + cache.dead.length + ' 张居中的卡点不动',
        detail: detail,
        issue: {
          code: 'WHEEL_DEAD',
          level: 'block',
          title: '有 ' + cache.dead.length + ' 张存档卡，点上去没反应',
          why: '卡片的合成层命中位置与视觉位置错开了（3D 轮盘 + overflow 裁剪的已知坑）',
          todo: '先左右滑一格再滑回来，或按上下键换一张；仍点不动就用「存档码」导入',
          detail: detail.join('\n')
        }
      };
    }
    return {
      id: 'wheel',
      name: '轮盘可点',
      level: 'ok',
      summary: '上次打开轮盘：居中的卡都点得中',
      detail: detail
    };
  }
  var cards = live;
  var dead = [],
    flat = [];
  cards.forEach(function (c) {
    var slot = c.getAttribute('data-slot') || '?';
    var r = c.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) {
      flat.push(slot);
      return;
    }
    var cx = Math.round(r.x + r.width / 2),
      cy = Math.round(r.y + r.height / 2);
    var hit = null;
    try {
      var stack = document.elementsFromPoint(cx, cy);
      for (var i = 0; i < stack.length; i++) {
        var k = stack[i] && stack[i].closest ? stack[i].closest('.save-card') : null;
        if (k) {
          hit = k;
          break;
        }
      }
    } catch (e) {}
    var slide = c.closest ? c.closest('.swiper-slide') : null;
    var active = !!(slide && slide.classList.contains('swiper-slide-active'));
    var mine = hit === c;
    detail.push((mine ? '✓ ' : '✗ ') + slot + '  ' + (active ? '居中' : '侧边') + '  ' + Math.round(r.width) + '×' + Math.round(r.height) + (mine ? '' : '  中心点命中：' + (hit ? hit.getAttribute('data-slot') || '别的卡' : '空')));
    if (active && !mine) dead.push(slot);
  });
  if (dead.length) {
    return {
      id: 'wheel',
      name: '轮盘可点',
      level: 'block',
      summary: dead.length + ' 张居中的卡点不动',
      detail: detail,
      issue: {
        code: 'WHEEL_DEAD',
        level: 'block',
        title: '有 ' + dead.length + ' 张存档卡，点上去没反应',
        why: '卡片的合成层命中位置与视觉位置错开了（3D 轮盘 + overflow 裁剪的已知坑）',
        todo: '先左右滑一格再滑回来，或按上下键换一张；仍点不动就用「存档码」导入',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'wheel',
    name: '轮盘可点',
    level: 'ok',
    summary: '居中的卡都点得中（共 ' + cards.length + ' 张，侧边 ' + flat.length + ' 张压扁忽略）',
    detail: detail
  };
}

/* ③ 清单 / 注册表 / 牌位 三方对齐 */
function diagCheckManifest() {
  var man = window.NIGHTINGALE_LIST;
  var detail = [];
  var problems = [];
  if (!man || !man.groups) {
    return {
      id: 'manifest',
      name: '清单一致',
      level: 'info',
      summary: '没有清单，靠序号探测',
      detail: ['stories.list.js 没读到。跑 tools/scan.py 生成一份，加载更快也更稳。']
    };
  }
  var reg = window.NIGHTINGALE_STORIES || {};
  var regKeys = Object.keys(reg).map(normalizePath);
  var allSlots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  var decl = [];
  ['memory', 'archive'].forEach(function (g) {
    var grp = man.groups[g];
    if (!grp || !Array.isArray(grp.files)) {
      problems.push('清单缺少 groups.' + g);
      return;
    }
    detail.push(g + '：清单 ' + grp.files.length + ' 条 · 牌位 ' + allSlots.filter(function (s) {
      return s.group === g;
    }).length + ' 张');
    grp.files.forEach(function (f) {
      return decl.push({
        g: g,
        path: f.path,
        name: f.name
      });
    });
  });
  decl.forEach(function (d) {
    var np = normalizePath(d.path);
    var inReg = regKeys.indexOf(np) >= 0;
    var hasSlot = allSlots.some(function (s) {
      return normalizePath(s.storyFile || '') === np;
    });
    detail.push((inReg && hasSlot ? '✓ ' : '✗ ') + (d.name || d.path) + '  ' + d.path + (inReg ? '' : '  [注册表没有]') + (hasSlot ? '' : '  [牌位没有]'));
    if (!inReg) problems.push('清单有、注册表没有：' + d.path);
    if (!hasSlot) problems.push('清单有、牌位没有：' + d.path);
  });
  Object.keys(reg).forEach(function (k) {
    var np = normalizePath(k);
    if (np === normalizePath(DEFAULT_STORY)) return;
    if (!/(memory|archive)\//.test(np)) return;
    if (decl.some(function (d) {
      return normalizePath(d.path) === np;
    })) return;
    detail.push('· 注册表多出（清单没写）：' + np);
  });
  if (man.version && man.version !== LIST_VERSION) {
    problems.push('清单 v' + man.version + ' ≠ 引擎期望 v' + LIST_VERSION);
    detail.push('');
    detail.push('清单版本：v' + man.version + '，引擎期望 v' + LIST_VERSION + '（generatedAt ' + (man.generatedAt || '—') + '）');
  } else {
    detail.push('清单版本：v' + (man.version || '?') + '（与引擎一致）');
  }
  detail.push('生成器：' + (man.generator || '手写') + ' · strict=' + (man.strict === true));
  if (problems.length) {
    return {
      id: 'manifest',
      name: '清单一致',
      level: 'warn',
      summary: problems.length + ' 处对不上',
      detail: detail,
      issue: {
        code: 'MANIFEST_DRIFT',
        level: 'warn',
        title: '清单和实际文件对不上',
        why: problems.slice(0, 3).join('；'),
        todo: '跑一次 python3 tools/scan.py，然后把新的 stories.list.js 一起打进包',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'manifest',
    name: '清单一致',
    level: 'ok',
    summary: '清单 ' + decl.length + ' 条 · 注册表 ' + regKeys.length + ' 条 · 牌位 ' + allSlots.length + ' 张，三方对齐',
    detail: detail
  };
}

/* ④ 主题注册：新故事最容易漏的地方 */
function diagCheckThemes() {
  var detail = [];
  var problems = [];
  var need = ['bg', 'ink', 'inkDim', 'accent', 'accentDeep', 'line'];
  var files = Object.keys(typeof STORY_CACHE !== 'undefined' ? STORY_CACHE : {});
  if (!files.length) {
    return {
      id: 'themes',
      name: '主题注册',
      level: 'info',
      summary: '故事还没加载，无法检查',
      detail: ['等标题页出来再自检']
    };
  }
  files.forEach(function (k) {
    var c = STORY_CACHE[k];
    if (!c || !c.themes) return;
    var title = c.meta && c.meta.title || k;
    var dt = c.defaultTheme;
    var ids = Object.keys(c.themes);
    var th = dt ? c.themes[dt] : null;
    var miss = th ? need.filter(function (n) {
      return !(th.colors && th.colors[n]);
    }) : [];
    detail.push((th && !miss.length ? '✓ ' : '✗ ') + title + '  default=' + (dt || '（未写）') + '  themes=' + ids.length + (th ? '' : '  [defaultTheme 不存在]') + (miss.length ? '  缺 ' + miss.join(',') : ''));
    if (!dt) problems.push(title + ' 没写 defaultTheme');else if (!th) problems.push(title + ' 的 defaultTheme「' + dt + '」不在它自己的 themes 里');else if (miss.length) problems.push(title + ' 的「' + dt + '」缺色 ' + miss.join(','));
  });
  var cur = function () {
    try {
      return resolveTheme(currentThemeId) || {};
    } catch (e) {
      return {};
    }
  }();
  detail.push('');
  detail.push('当前主题：' + (cur.name || currentThemeId) + '（' + currentThemeId + '）');
  if (problems.length) {
    return {
      id: 'themes',
      name: '主题注册',
      level: 'warn',
      summary: problems.length + ' 个故事的主题有问题',
      detail: detail,
      issue: {
        code: 'THEME_BROKEN',
        level: 'warn',
        title: '有故事的主题对不上',
        why: problems.slice(0, 3).join('；') + '（会退回默认配色，不影响读字）',
        todo: '打开那个故事文件，确认 defaultTheme 与 themes 里的键名完全一致（大小写、下划线都算）',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'themes',
    name: '主题注册',
    level: 'ok',
    summary: files.length + ' 份配置的主题全部自洽',
    detail: detail
  };
}

/* ⑤ 语言包：英文缺段不会报错，只会让人看到中文 */
function diagCheckI18n() {
  var detail = [];
  var problems = [];
  var api = window.NGI18N;
  var loc = api && api.locale || 'zh-CN';
  var htmlLang = document.documentElement.getAttribute('lang') || '—';
  detail.push('当前语言：' + loc + ' · html[lang]=' + htmlLang);
  if (!api) {
    detail.push('语言引擎：未加载（纯中文构建）');
    return {
      id: 'i18n',
      name: '语言包',
      level: 'info',
      summary: '未装入多语言层',
      detail: detail
    };
  }
  var stats = null;
  try {
    stats = api.stats ? api.stats() : null;
  } catch (e) {
    stats = null;
  }
  if (!stats) {
    detail.push('语言引擎：在，但没有 stats()（旧版 i18n.js）');
    return {
      id: 'i18n',
      name: '语言包',
      level: 'info',
      summary: '多语言层可用，缺统计接口',
      detail: detail
    };
  }
  detail.push('可用语言：' + (stats.locales || []).join(' / '));
  detail.push('当前词典：' + (stats.dict ? stats.dict + ' 条' : '0 条（中文模式不需要词典）') + ' · 规则 ' + stats.rules + ' 条');
  Object.keys(stats.packs).forEach(function (l) {
    var p = stats.packs[l];
    detail.push(l + '：故事覆盖 ' + p.stories + ' 篇 / ' + p.entries + ' 条');
    (p.keys || []).forEach(function (k) {
      return detail.push('   · ' + k);
    });
  });
  var en = stats.packs['en-US'];
  if (!en) {
    problems.push('没有 en-US 语言包');
  } else {
    var covered = {};
    (en.keys || []).forEach(function (k) {
      covered[normalizePath(k)] = 1;
    });
    Object.keys(window.NIGHTINGALE_STORIES || {}).forEach(function (k) {
      var np = normalizePath(k);
      if (np === normalizePath(DEFAULT_STORY)) return;
      if (!covered[np]) {
        problems.push('没有英文覆盖：' + np);
        detail.push('✗ 缺覆盖 ' + np);
      }
    });
  }
  if (loc.indexOf('en') === 0 && stats.dict < 50) {
    problems.push('英文模式下词典只有 ' + stats.dict + ' 条');
  }
  if (problems.length) {
    return {
      id: 'i18n',
      name: '语言包',
      level: 'warn',
      summary: problems.length + ' 处缺口',
      detail: detail,
      issue: {
        code: 'I18N_GAP',
        level: 'warn',
        title: '英文缺了 ' + problems.length + ' 处',
        why: problems.slice(0, 3).join('；') + '（切英文时这些地方会留在中文）',
        todo: '跑 tools/i18n/build-stories.mjs 重新生成；新故事要先补 tools/i18n/en/ 下的分片',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'i18n',
    name: '语言包',
    level: 'ok',
    summary: (stats.dict ? '词典 ' + stats.dict + ' 条' : '中文模式') + ' · ' + (en ? '英文覆盖 ' + en.stories + ' 篇 / ' + en.entries + ' 条' : '无英文包'),
    detail: detail
  };
}

/* ⑥ 资源加载：404 的 js / css 会让功能整块消失，但页面照样开 */
function diagCheckResources() {
  var detail = [];
  var problems = [];
  var entries = [];
  try {
    entries = performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
  } catch (e) {
    entries = [];
  }
  var byType = {};
  entries.forEach(function (e) {
    var t = e.initiatorType || 'other';
    byType[t] = (byType[t] || 0) + 1;
  });
  var parts = Object.keys(byType).map(function (k) {
    return k + ' ' + byType[k];
  });
  detail.push('已加载资源：' + entries.length + ' 个（' + (parts.join(' · ') || '无') + '）');

  /* 资源错误来自全局异常簿（type=resource）—— 404 不会进 console 的 error 里，
     只会静默缺一块功能，所以这里是唯一的观测点 */
  var bad = (window.NGErrors || []).filter(function (e) {
    return e.type === 'resource';
  });
  bad.forEach(function (e) {
    detail.push('✗ ' + e.message);
    problems.push(e.message);
  });

  /* 关键文件自检：这几样缺一个，对应的功能就是整块没有 */
  var keyFiles = [['js/i18n/i18n.js', 'NGI18N', '多语言'], ['js/saves.js', 'NGSaves', '存档轮盘'], ['js/sfx.js', 'NGSfx', '音效'], ['js/motion.js', 'NGMotion', '动效'], ['js/vendor/gsap.min.js', 'gsap', '动画库'], ['js/vendor/Swiper', 'Swiper', '轮盘库']];
  keyFiles.forEach(function (k) {
    var has = k[0].indexOf('Swiper') >= 0 ? !!window.Swiper : !!window[k[1]];
    /* 懒加载的模块（存档轮盘 / 调试层）启动时本来就不在，
       标 ✗ 会吓人；这里只陈述状态，不当作故障 */
    detail.push((has ? '✓ ' : '· ') + k[2] + '  ' + k[0] + (has ? '' : '（未加载）'));
  });
  if (problems.length) {
    return {
      id: 'resources',
      name: '资源加载',
      level: 'warn',
      summary: problems.length + ' 个资源没加载上',
      detail: detail,
      issue: {
        code: 'RESOURCE_404',
        level: 'warn',
        title: problems.length + ' 个资源加载失败',
        why: problems.slice(0, 3).join('；'),
        todo: '确认这些文件真的在包里（大小写、路径、中文名都算），重新拷一次',
        detail: detail.join('\n')
      }
    };
  }
  /* file:// 下部分内核不把 <script>/<link> 记进 resource timing ——
     这时「0 个资源」不等于「都没问题」，要如实说。 */
  if (!entries.length && location.protocol === 'file:') {
    detail.push('note：file:// 下浏览器没有暴露资源清单，这一项只能靠上面的错误记录判断');
    return {
      id: 'resources',
      name: '资源加载',
      level: 'info',
      summary: 'file:// 下拿不到资源清单，仅按错误记录判断',
      detail: detail
    };
  }
  return {
    id: 'resources',
    name: '资源加载',
    level: 'ok',
    summary: entries.length + ' 个资源，无加载失败',
    detail: detail
  };
}

/* ⑦ 界面遮挡：什么东西盖在上面，点就点不到 */
function diagCheckDom() {
  var detail = [];
  var problems = [];
  var app = document.getElementById('app');
  if (!app) {
    problems.push('#app 不存在');
  } else {
    var r = app.getBoundingClientRect();
    detail.push('#app ' + Math.round(r.width) + '×' + Math.round(r.height) + ' · 子节点 ' + app.children.length + ' · view=' + (typeof view !== 'undefined' ? view : '—'));
    if (r.width < 10 || r.height < 10) problems.push('#app 尺寸是 0');
  }
  var html = document.documentElement;
  if (html.scrollWidth > window.innerWidth + 2) {
    detail.push('! 横向溢出：scrollWidth ' + html.scrollWidth + ' > 视口 ' + window.innerWidth);
    problems.push('页面横向溢出 ' + (html.scrollWidth - window.innerWidth) + 'px');
  } else {
    detail.push('✓ 无横向溢出');
  }
  var sp = document.getElementById('splash');
  if (sp) {
    var cs = getComputedStyle(sp);
    var alive = cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.02;
    detail.push((alive ? '! ' : '✓ ') + '开屏层：' + (alive ? '仍在（display=' + cs.display + ' · opacity=' + cs.opacity + ' · pointer-events=' + cs.pointerEvents + '）' : '已移除或已隐藏'));
    if (alive && cs.pointerEvents !== 'none' && typeof view !== 'undefined' && view === 'title') {
      problems.push('开屏层还在最上层，会吃掉点击');
    }
  } else {
    detail.push('✓ 开屏层已移除');
  }

  /* 全屏浮层：只认「盖住 90% 视口、还能吃点击、且不属于游戏界面」的元素。
     上一版逐个探 .title / .dock 的中心点，误报率极高 ——
     标题屏正中本来就压着按钮，面板正中本来就可能是空的。
     真正会让人点不动的只有一类：一层没退场的全屏遮罩。 */
  var vw = window.innerWidth,
    vh = window.innerHeight;
  var cx = Math.round(vw / 2),
    cy = Math.round(vh / 2);
  var stack = [];
  try {
    stack = document.elementsFromPoint(cx, cy) || [];
  } catch (e) {
    stack = [];
  }
  var covers = [];
  stack.forEach(function (el) {
    if (!el || el === document.body || el === document.documentElement) return;
    if (el.closest && el.closest('#app')) return; // 游戏自己的界面不算遮挡
    var cs = getComputedStyle(el);
    if (cs.pointerEvents === 'none') return;
    if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
    var r = el.getBoundingClientRect();
    if (r.width >= vw * 0.9 && r.height >= vh * 0.9) covers.push(el);
  });
  if (covers.length) {
    var names = covers.map(function (e) {
      return e.id || (e.className || '').toString().split(' ')[0] || e.tagName;
    });
    detail.push('! 视口中心上方有 ' + covers.length + ' 层全屏元素：' + names.join(' / '));
    problems.push('全屏浮层压在最上层：' + names.join(' / '));
  } else {
    detail.push('✓ 没有全屏浮层压着');
  }

  /* 面板开着的时候，面板内部能不能滚动（被锁死会导致「下面的内容永远看不到」） */
  var pn = document.querySelector('.panel-inner');
  if (pn) {
    var pr = pn.getBoundingClientRect();
    detail.push('面板：' + Math.round(pr.width) + '×' + Math.round(pr.height) + ' · scrollHeight ' + pn.scrollHeight + ' · overflowY ' + getComputedStyle(pn).overflowY);
    if (pn.scrollHeight > pr.height + 4 && getComputedStyle(pn).overflowY === 'hidden') {
      problems.push('面板内容超出但滚动被关掉了');
    }
  }
  if (problems.length) {
    return {
      id: 'dom',
      name: '界面遮挡',
      level: 'warn',
      summary: problems.length + ' 处',
      detail: detail,
      issue: {
        code: 'DOM_COVER',
        level: 'warn',
        title: '有东西盖在界面上',
        why: problems.slice(0, 3).join('；'),
        todo: '把报告发给开发者。多数是浮层（开屏 / 公告 / 面板）关掉时没把 pointer-events 还回来',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'dom',
    name: '界面遮挡',
    level: 'ok',
    summary: '没有全屏浮层压着',
    detail: detail
  };
}

/* ⑧ 版本一致性：包里混了新旧文件时，症状千奇百怪 */
function diagCheckVersion() {
  var detail = [];
  var problems = [];
  var man = window.NG_MANIFEST || {};
  var list = window.NIGHTINGALE_LIST || {};
  var eng = window.NG_ENGINE_BUILD || '';
  detail.push('模块清单：' + (man.version || '缺失') + '（' + (man.groups ? Object.keys(man.groups).join('/') : '—') + '）');
  detail.push('故事清单：' + (list.version || '缺失') + '（引擎期望 ' + LIST_VERSION + '）');
  detail.push('清单生成：' + (list.generatedAt || '—'));
  detail.push('引擎构建：' + (eng || '未标记'));
  if (list.version && list.version !== LIST_VERSION) {
    problems.push('故事清单 v' + list.version + ' ≠ 引擎 v' + LIST_VERSION);
  }

  /* 同一目录里新旧两份 stories.list.js 是打包事故的高发点 */
  var slots = (SAVE_SLOTS || []).concat(STORY_SLOTS || []);
  var dup = {};
  slots.forEach(function (s) {
    var k = s.entryFile || '';
    if (k) dup[k] = (dup[k] || 0) + 1;
  });
  Object.keys(dup).forEach(function (k) {
    if (dup[k] > 1) problems.push('同名文件出现 ' + dup[k] + ' 次：' + k);
  });
  if (problems.length) {
    return {
      id: 'version',
      name: '版本一致',
      level: 'info',
      summary: problems.length + ' 处不一致',
      detail: detail,
      issue: {
        code: 'VERSION_DRIFT',
        level: 'info',
        title: '包里的版本对不上',
        why: problems.join('；'),
        todo: '重跑 scan.py 与 build-legacy，按整包重新打一次，别只替换单个文件',
        detail: detail.join('\n')
      }
    };
  }
  return {
    id: 'version',
    name: '版本一致',
    level: 'ok',
    summary: '清单 / 引擎 / 模块三方一致',
    detail: detail
  };
}

/* ⑨ 运行时异常：控制台里发生过的，玩家不会说，但会截图 */
function diagCheckRuntime() {
  var errs = (window.NGErrors || []).slice();
  var detail = [];
  if (!errs.length) {
    return {
      id: 'runtime',
      name: '运行时异常',
      level: 'ok',
      summary: '本次会话没有未捕获异常',
      detail: ['不是「没问题」，是「没炸到全局」。切档失败、点击无响应这类不会进这里 —— 见「切档链路」与「轮盘可点」。']
    };
  }
  var byType = {
    error: 0,
    reject: 0,
    resource: 0
  };
  errs.forEach(function (e) {
    if (byType[e.type] !== undefined) byType[e.type]++;
  });
  detail.push('未捕获异常 ' + byType.error + ' · Promise 拒绝 ' + byType.reject + ' · 资源失败 ' + byType.resource + '（共 ' + errs.length + ' 条）');
  errs.slice(-12).forEach(function (e) {
    var t = new Date(e.at || Date.now());
    var p2 = function p2(n) {
      return ('0' + n).slice(-2);
    };
    detail.push(p2(t.getHours()) + ':' + p2(t.getMinutes()) + ':' + p2(t.getSeconds()) + ' [' + e.type + '] ' + e.message + (e.source ? '  @' + e.source + ':' + e.line : ''));
    if (e.stack) detail.push('    ' + String(e.stack).split('\n').slice(0, 3).join('\n    '));
  });
  var hard = errs.filter(function (e) {
    return e.type === 'error' || e.type === 'reject';
  });
  return {
    id: 'runtime',
    name: '运行时异常',
    level: hard.length ? 'warn' : 'info',
    summary: hard.length ? hard.length + ' 条未捕获异常' : '只有资源失败',
    detail: detail,
    issue: hard.length ? {
      code: 'RUNTIME_ERROR',
      level: 'warn',
      title: hard.length + ' 条未捕获异常',
      why: hard[hard.length - 1].message,
      todo: '复制这条给开发者：错误信息 + 出现时间就够定位',
      detail: detail.join('\n')
    } : undefined
  };
}

/* v4.7 · 字体加载
   检查三件事：字体层在不在、html[data-font] 与存档一致不一致、
   选中的那套 woff2 到底有没有下下来。
   注意 document.fonts.check 在「没加载」时会顺手触发加载并返回 false，
   所以这里不调 check，直接看 FontFaceSet 里那条记录的 status。 */
function diagCheckFonts() {
  if (!window.NGFonts || !NGFonts.PACKS) {
    return {
      id: 'fonts',
      name: '字体加载',
      level: 'info',
      summary: '未装入字体层（用的是系统字体）',
      detail: ['js/core/07-fonts.js 没有加载，或加载失败。', '表现：正文仍是系统宋体/黑体，设置里看不到字体选择。']
    };
  }
  var cur = NGFonts.current();
  var pack = NGFonts.PACKS.filter(function (p) {
    return p.id === cur;
  })[0] || NGFonts.PACKS[0];
  var attr = document.documentElement.getAttribute('data-font');
  var used = getComputedStyle(document.body).fontFamily || '';
  var detail = ['当前方案：' + pack.name + '（' + pack.zh + ' + ' + pack.latin + '）', 'data-font：' + attr + '　存档偏好：' + NGFonts.pref(), 'body 实际字体栈：' + used.slice(0, 140)];
  var status = '';
  try {
    document.fonts.forEach(function (f) {
      var fam = String(f.family || '').replace(/["']/g, '');
      if (fam === 'NG ' + pack.id) status = f.status;
    });
  } catch (e) {
    status = 'unknown';
  }
  detail.push('中文字体状态：' + (status || '（未在 FontFaceSet 中找到）'));
  if (attr !== cur) {
    return {
      id: 'fonts',
      name: '字体加载',
      level: 'warn',
      summary: 'DOM 上的字体与存档不一致（' + attr + ' ≠ ' + cur + '）',
      detail: detail,
      issue: {
        code: 'FONT_MISMATCH',
        level: 'warn',
        title: '字体没落到 DOM 上',
        why: 'data-font=' + attr + '，期望 ' + cur,
        todo: '切一次存档或重启；仍复现请把这份报告发给开发者',
        detail: detail.join('\n')
      }
    };
  }
  if (used.indexOf('NG ' + pack.id) < 0) {
    return {
      id: 'fonts',
      name: '字体加载',
      level: 'warn',
      summary: 'CSS 变量没生效，正在用系统字体',
      detail: detail,
      issue: {
        code: 'FONT_CSS',
        level: 'warn',
        title: '字体变量未生效',
        why: 'body 的 font-family 里没有 NG ' + pack.id,
        todo: '确认 css/fonts.css 已加载；这是样式层问题，不是字体文件问题',
        detail: detail.join('\n')
      }
    };
  }
  if (status === 'error') {
    return {
      id: 'fonts',
      name: '字体加载',
      level: 'warn',
      summary: '选中的字体文件加载失败',
      detail: detail,
      issue: {
        code: 'FONT_MISSING',
        level: 'warn',
        title: 'woff2 加载失败',
        why: 'NG ' + pack.id + ' 状态为 error',
        todo: '检查包内 fonts/' + pack.id + '-zh.woff2 是否存在',
        detail: detail.join('\n')
      }
    };
  }
  if (status === 'loading' || !status) {
    return {
      id: 'fonts',
      name: '字体加载',
      level: 'info',
      summary: '字体正在加载（当前先显示系统字体）',
      detail: detail
    };
  }
  return {
    id: 'fonts',
    name: '字体加载',
    level: 'ok',
    summary: '当前字体已就绪 · ' + pack.name,
    detail: detail
  };
}

/* ---------------------------------------------------------
   v4.7 · 19 项检查表
   ---------------------------------------------------------
   原来是一个写死的 9 元数组，新增一项要同时改 diagRunSync /
   diagRun / 文案「八项自检」/ 复制报告的措辞，四处容易漏。
   现在只在下面这张表里加一行。
   每一项都单独兜底：某一项自己抛错，只把它自己标成警告，
   不许把整页自检带倒（否则玩家一点「重新自检」就白屏）。
   --------------------------------------------------------- */
var DIAG_CHECKS = [['scripts', '脚本加载', diagCheckScripts], ['stories', '故事注册', diagCheckStories], ['saves', '存档兼容', diagCheckSaves], ['audio', '音效链路', diagCheckAudio], ['assets', '素材缺失', null],
// 异步：网络探测 BGM
['theme', '主题完整', diagCheckTheme], ['perf', '性能', diagCheckPerf], ['storage', '存储', diagCheckStorage], ['title', '标题入场', diagCheckTitle], ['switch', '切档链路', diagCheckSwitch], ['wheel', '轮盘可点', diagCheckWheel], ['manifest', '清单一致', diagCheckManifest], ['themes', '主题注册', diagCheckThemes], ['i18n', '语言包', diagCheckI18n], ['fonts', '字体加载', diagCheckFonts], ['resources', '资源加载', diagCheckResources], ['dom', '界面遮挡', diagCheckDom], ['version', '版本一致', diagCheckVersion], ['runtime', '运行时异常', diagCheckRuntime]];
function diagRunCheck(id, name, fn) {
  try {
    var r = fn();
    return r || {
      id: id,
      name: name,
      level: 'info',
      summary: '这一项没有返回结果',
      detail: []
    };
  } catch (e) {
    return {
      id: id,
      name: name,
      level: 'warn',
      summary: '这一项自检自己出错了',
      detail: ['自检异常：' + String(e && e.message || e), String(e && e.stack || '').split('\n').slice(0, 4).join('\n')]
    };
  }
}
function diagRunSync() {
  var checks = DIAG_CHECKS.map(function (c) {
    if (!c[2]) return {
      id: c[0],
      name: c[1],
      level: 'info',
      pending: true,
      summary: '正在探测…',
      detail: ['探测中']
    };
    return diagRunCheck(c[0], c[1], c[2]);
  });
  return diagCompose(checks);
}
function diagRun() {
  return _diagRun.apply(this, arguments);
}
/* 合成：总状态由同一份数据算出（绝不允许「总状态绿但某项红」） */
function _diagRun() {
  _diagRun = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee2() {
    var t0, checks, ai, rep, _t2;
    return _regenerator().w(function (_context2) {
      while (1) switch (_context2.p = _context2.n) {
        case 0:
          t0 = performance.now();
          checks = DIAG_CHECKS.map(function (c) {
            return c[2] ? diagRunCheck(c[0], c[1], c[2]) : null;
          });
          ai = DIAG_CHECKS.findIndex(function (c) {
            return !c[2];
          });
          _context2.p = 1;
          _context2.n = 2;
          return diagCheckAssets();
        case 2:
          checks[ai] = _context2.v;
          _context2.n = 4;
          break;
        case 3:
          _context2.p = 3;
          _t2 = _context2.v;
          checks[ai] = {
            id: DIAG_CHECKS[ai][0],
            name: DIAG_CHECKS[ai][1],
            level: 'warn',
            summary: '探测失败',
            detail: [String(_t2 && _t2.message || _t2)]
          };
        case 4:
          rep = diagCompose(checks);
          rep.ms = Math.round(performance.now() - t0);
          return _context2.a(2, rep);
      }
    }, _callee2, null, [[1, 3]]);
  }));
  return _diagRun.apply(this, arguments);
}
function diagCompose(checks) {
  var issues = [];

  /* 清单 / 注册层面的结构化问题 */
  LIST_ISSUES.forEach(function (it) {
    var h = HUMAN[it.code] || {
      level: it.level || 'info'
    };
    issues.push({
      code: it.code,
      level: it.level || h.level || 'info',
      title: it.title || h.title || it.code,
      why: it.detail || h.why || '',
      todo: it.hint || it.fix || h.todo || '',
      detail: [it.path ? 'path=' + it.path : '', it.fix ? 'fix=' + it.fix : '', 'level=' + it.level, 'code=' + it.code].filter(Boolean).join('\n'),
      source: 'list',
      at: it.at
    });
  });

  /* 检查项自己带的问题 */
  checks.forEach(function (c) {
    if (c && c.issue) issues.push(Object.assign({
      source: 'diag',
      at: Date.now()
    }, c.issue));
  });

  /* 引擎在启动时抓到的（noteEntryIssue） */
  DIAG_STATE.issues.forEach(function (it) {
    return issues.push(Object.assign({
      source: 'engine',
      at: Date.now()
    }, it));
  });
  var rank = {
    block: 3,
    warn: 2,
    info: 1,
    ok: 0
  };
  issues.sort(function (a, b) {
    return (rank[b.level] || 0) - (rank[a.level] || 0) || (a.at || 0) - (b.at || 0);
  });
  var overall = 'ok';
  if (issues.some(function (i) {
    return i.level === 'block';
  })) overall = 'block';else if (issues.some(function (i) {
    return i.level === 'warn';
  })) overall = 'warn';else if (checks.some(function (c) {
    return c && c.level === 'block';
  })) overall = 'block';else if (checks.some(function (c) {
    return c && c.level === 'warn';
  })) overall = 'warn';

  /* v6.5 · 路径脱敏：在数据出口统一遮蔽一次，面板渲染与复制导出因此都干净。
     只改文本字段，不动 level / id / code 这些诊断逻辑依赖的结构。 */
  var okChecks = checks.filter(Boolean);
  okChecks.forEach(function (c) {
    if (c.summary) c.summary = ngMaskText(c.summary);
    if (c.detail) c.detail = Array.isArray(c.detail) ? c.detail.map(ngMaskText) : ngMaskText(c.detail);
  });
  issues.forEach(function (it) {
    if (it.title) it.title = ngMaskText(it.title);
    if (it.why) it.why = ngMaskText(it.why);
    if (it.todo) it.todo = ngMaskText(it.todo);
    if (it.detail) it.detail = ngMaskText(it.detail);
  });
  return {
    at: Date.now(),
    overall: overall,
    checks: okChecks,
    issues: issues
  };
}

/* ---------------------------------------------------------
   渲染
   --------------------------------------------------------- */
function diagHeroHTML(rep) {
  var cnt = diagCounts(rep);
  var total = cnt.total;
  var pass = cnt.pass;

  /* v4.6：数字与句子拆成不同的文本节点。
     词典是按「整段去空白」匹配的，一整句带数字的句子永远查不到；
     拆开以后「条警告，不影响游玩」「自检于」「通过」都能对上英文。 */
  var headNum = rep.overall === 'block' ? cnt.block : rep.overall === 'warn' ? cnt.warn : 0;
  var headTail = rep.overall === 'block' ? '条阻断，先修好再玩' : rep.overall === 'warn' ? '条警告，不影响游玩' : '一切正常';
  return "\n  <div class=\"diag-hero diag-hero--".concat(rep.overall, "\">\n    <span class=\"diag-lamp\"></span>\n    <div class=\"diag-hero__txt\">\n      <b>").concat(headNum ? '<span>' + headNum + '</span> ' : '', "<span>").concat(headTail, "</span></b>\n      <span class=\"ng-meta\" data-diag-at><span>\u81EA\u68C0\u4E8E</span> <span>").concat(diagTimeText(rep.at), "</span>\n        <span>\xB7</span> <span>").concat(pass, "/").concat(total, "</span> <span>\u901A\u8FC7</span>").concat(rep.ms !== undefined ? ' <span>·</span> <span>' + rep.ms + 'ms</span>' : '', "</span>\n    </div>\n    <button type=\"button\" class=\"chip\" data-act=\"diag-rerun\">\u91CD \u65B0 \u81EA \u68C0</button>\n  </div>");
}

/* 直达：把「问题 code」折回到它所属的检查项 id
   （灰牌 / 问题卡的「直达诊断中心」传进来的是 issue code，不是项 id） */
var DIAG_CODE_GROUP = {
  SCRIPT: 'scripts',
  GSAP: 'scripts',
  STORY: 'stories',
  LIST: 'stories',
  SLOT: 'stories',
  PROBE: 'stories',
  SCAN: 'stories',
  MIGRATE: 'saves',
  ORPHAN: 'saves',
  BGM: 'assets',
  AUDIO: 'audio',
  THEME: 'theme',
  STORAGE: 'storage',
  PARTICLE: 'perf',
  PERF: 'perf',
  SWITCH: 'switch',
  WHEEL: 'wheel',
  MANIFEST: 'manifest',
  I18N: 'i18n',
  RESOURCE: 'resources',
  DOM: 'dom',
  VERSION: 'version',
  RUNTIME: 'runtime',
  THEME_BROKEN: 'themes'
};
function diagCheckIdOf(code) {
  var key = String(code || '');
  if (!key) return '';
  var checks = DIAG_STATE.last && DIAG_STATE.last.checks || [];
  if (checks.some(function (c) {
    return c && c.id === key;
  })) return key; // 本身就是项 id
  var own = checks.find(function (c) {
    return c && c.issue && c.issue.code === key;
  }); // 本次自检带着这个 code
  if (own) return own.id;
  return DIAG_CODE_GROUP[key] || DIAG_CODE_GROUP[key.split('_')[0]] || '';
}
function diagListHTML(rep) {
  var items = rep.checks.map(function (c, i) {
    return "\n    <details class=\"diag-item ".concat(diagLamp(c.level), "\" data-check=\"").concat(c.id, "\" data-code=\"").concat(c.id, "\"").concat(c.level !== 'ok' || i === 0 ? ' open' : '', ">\n      <summary>\n        <span class=\"diag-lamp\"></span>\n        <b>").concat(c.name, "</b>\n        <em>").concat(escHTMLText(c.summary), "</em>\n      </summary>\n      <pre class=\"diag-detail\">").concat(escHTMLText((c.detail || []).join('\n')), "</pre>\n    </details>");
  }).join('');
  /* 直达锚点：issue code → 所属检查项（隐藏，只给 openDiag 定位用；
     渲染层与查找层同用 data-code，不再出现「查 data-code 却渲染 data-check」） */
  var anchors = Object.keys(HUMAN).map(function (code) {
    var id = diagCheckIdOf(code);
    return id && id !== code ? "<i class=\"diag-item\" data-check=\"".concat(id, "\" data-code=\"").concat(code, "\" hidden></i>") : '';
  }).join('');
  return items + anchors;
}
function diagIssuesHTML(rep) {
  if (!rep.issues.length) {
    return "<p class=\"diag-none\"><span>\u6CA1 \u6709 \u53D1 \u73B0 \u95EE \u9898</span> <span>\xB7</span> <span>".concat(rep.checks.length, "</span> <span>\u9879 \u81EA \u68C0 \u7684 \u7EC6 \u8282</span></p>");
  }
  return rep.issues.map(function (it) {
    return "\n    <article class=\"diag-issue diag-issue--".concat(it.level, "\" data-code=\"").concat(it.code, "\">\n      <h4>").concat(escHTMLText(it.title || it.code), "</h4>\n      <p>").concat(escHTMLText(it.why || ''), "</p>\n      ").concat(it.todo ? "<p class=\"diag-todo\">\u5EFA \u8BAE\uFF1A".concat(escHTMLText(it.todo), "</p>") : '', "\n      <details><summary>\u6280 \u672F \u7EC6 \u8282</summary><pre>").concat(escHTMLText(it.detail || '—'), "</pre></details>\n      <div class=\"diag-acts\">\n        <button type=\"button\" class=\"chip\" data-act=\"diag-copy-one\" data-code=\"").concat(it.code, "\">\u590D \u5236 \u8FD9 \u6761</button>\n        ").concat(it.code === 'ORPHAN_SAVE' ? "<button type=\"button\" class=\"chip chip-warn\" data-act=\"diag-purge-orphans\">\u6E05 \u7406 \u5B64 \u513F \u5B58 \u6863</button>" : '', "\n      </div>\n    </article>");
  }).join('');
}
function diagHTML() {
  if (!DIAG_STATE.last) DIAG_STATE.last = diagRunSync();
  var rep = DIAG_STATE.last;
  return "\n  <div class=\"panel diag-panel\">\n    <div class=\"panel-inner\">\n      <div class=\"panel-head\">\n        <h2>".concat(ICON('alert-circle'), "\u8BCA \u65AD \u4E2D \u5FC3</h2>\n        <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED").concat(ICON('x'), "</button>\n      </div>\n\n      <div data-diag-hero>").concat(diagHeroHTML(rep), "</div>\n\n      <h3 class=\"diag-sec\">\u81EA \u68C0 \u9879 \u76EE<span class=\"diag-cnt\">").concat(rep.checks.length, "</span></h3>\n      <div class=\"diag-list\" data-diag-list>").concat(diagListHTML(rep), "</div>\n\n      <h3 class=\"diag-sec\">\u95EE \u9898</h3>\n      <div class=\"diag-issues\" data-diag-issues>").concat(diagIssuesHTML(rep), "</div>\n\n      <div class=\"diag-foot\">\n        <button type=\"button\" class=\"btn small\" data-act=\"diag-copy-all\">\u590D \u5236 \u5168 \u90E8 \u62A5 \u544A</button>\n        <button type=\"button\" class=\"btn small ghost\" data-act=\"diag-more\">\u67E5 \u770B \u8FD0 \u884C \u73AF \u5883</button>\n      </div>\n      <div class=\"diag-env\" data-diag-env hidden><pre>").concat(escHTMLText(ngMaskText(envLines())), "</pre></div>\n    </div>\n  </div>");
}

/* 打开面板后补一次异步自检（素材探测），只换列表与总状态 */
function mountDiag() {
  return _mountDiag.apply(this, arguments);
}
/* 重新自检：不刷新、不重建状态，只换数据与三块 DOM */
function _mountDiag() {
  _mountDiag = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee3() {
    var root, next, host, issues, hero;
    return _regenerator().w(function (_context3) {
      while (1) switch (_context3.n) {
        case 0:
          if (!(panel !== 'diag')) {
            _context3.n = 1;
            break;
          }
          return _context3.a(2);
        case 1:
          root = panelEl();
          if (root) {
            _context3.n = 2;
            break;
          }
          return _context3.a(2);
        case 2:
          _context3.n = 3;
          return diagRun();
        case 3:
          next = _context3.v;
          DIAG_STATE.last = next;
          if (!(panel !== 'diag')) {
            _context3.n = 4;
            break;
          }
          return _context3.a(2);
        case 4:
          host = root.querySelector('[data-diag-list]');
          issues = root.querySelector('[data-diag-issues]');
          hero = root.querySelector('[data-diag-hero]');
          if (host) host.innerHTML = diagListHTML(next);
          if (issues) issues.innerHTML = diagIssuesHTML(next);
          if (hero) hero.innerHTML = diagHeroHTML(next);
        case 5:
          return _context3.a(2);
      }
    }, _callee3);
  }));
  return _mountDiag.apply(this, arguments);
}
function rerunDiagnostics() {
  return _rerunDiagnostics.apply(this, arguments);
}
/* ---------------------------------------------------------
   复制（纯文本契约；无 clipboard 时退回只读 textarea）
   --------------------------------------------------------- */
function _rerunDiagnostics() {
  _rerunDiagnostics = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee4() {
    var t0, next, root, host, issues, hero;
    return _regenerator().w(function (_context4) {
      while (1) switch (_context4.n) {
        case 0:
          t0 = performance.now();
          _context4.n = 1;
          return diagRun();
        case 1:
          next = _context4.v;
          DIAG_STATE.last = next;
          DIAG_STATE.lastMs = Math.round(performance.now() - t0);
          root = panelEl();
          if (root) {
            _context4.n = 2;
            break;
          }
          return _context4.a(2);
        case 2:
          host = root.querySelector('[data-diag-list]');
          issues = root.querySelector('[data-diag-issues]');
          hero = root.querySelector('[data-diag-hero]');
          if (host) host.innerHTML = diagListHTML(next);
          if (issues) issues.innerHTML = diagIssuesHTML(next);
          if (hero) hero.innerHTML = diagHeroHTML(next);
        case 3:
          return _context4.a(2);
      }
    }, _callee4);
  }));
  return _rerunDiagnostics.apply(this, arguments);
}
function diagReportText(rep) {
  rep = rep || DIAG_STATE.last || diagRunSync();
  var lines = [];
  var cnt = diagCounts(rep);
  var pass = cnt.pass;
  var nb = cnt.block,
    nw = cnt.warn,
    ni = cnt.info;
  var memory = SAVE_SLOTS.filter(function (s) {
    return s.source !== 'main';
  }).length;
  lines.push('【夜莺 · 诊断报告】');
  lines.push('时间 ' + diagTimeText(rep.at) + '   协议 ' + location.protocol + '   UA ' + (navigator.userAgent || '—'));
  lines.push('总状态 ' + diagLevelName(rep.overall) + '（' + pass + '/' + cnt.total + ' 通过，' + nw + ' 警告，' + ni + ' 提示' + (nb ? '，' + nb + ' 阻断' : '') + '）');
  lines.push('检查项 ' + cnt.total + ' 项 · 耗时 ' + (rep.ms !== undefined ? rep.ms + 'ms' : '—'));
  lines.push('故事 ' + (memory + STORY_SLOTS.length) + ' 个（记忆 ' + memory + ' · 故事 ' + STORY_SLOTS.length + '）' + ' · 清单 ' + (window.NIGHTINGALE_LIST ? 'v' + (window.NIGHTINGALE_LIST.version || '?') : '缺失'));
  lines.push('');
  rep.checks.forEach(function (c) {
    lines.push('[' + (c.level === 'ok' ? '通过' : c.level === 'warn' ? '警告' : c.level === 'block' ? '阻断' : '提示') + '] ' + c.name + ' —— ' + c.summary);
    var issue = rep.issues.find(function (i) {
      return i.code && c.issue && i.code === c.issue.code;
    });
    if (issue) {
      lines.push('  原因：' + issue.why);
      if (issue.detail) lines.push('  细节：' + String(issue.detail).split('\n').join('  '));
    }
    /* v4.6：切档 / 轮盘 / 运行时这三项的明细就是「证据本身」，
       必须进报告 —— 玩家贴给开发者时，往往只有这一段有用。 */
    if (c.id === 'switch' || c.id === 'wheel' || c.id === 'runtime') {
      (c.detail || []).slice(-14).forEach(function (d) {
        return lines.push('    ' + d);
      });
    }
  });
  var extra = rep.issues.filter(function (i) {
    return !rep.checks.some(function (c) {
      return c.issue && c.issue.code === i.code;
    });
  });
  if (extra.length) {
    lines.push('');
    lines.push('—— 其它问题 ——');
    extra.slice(0, 12).forEach(function (i) {
      lines.push('[' + diagLevelName(i.level) + '] ' + i.code + ' · ' + i.title);
      if (i.why) lines.push('  原因：' + i.why);
    });
    if (extra.length > 12) lines.push('…另有 ' + (extra.length - 12) + ' 条');
  }
  lines.push('');
  lines.push('—— 运行环境 ——');
  lines.push('链接      ' + location.href);
  lines.push('故事      ' + currentStoryFile + ' · ' + (CFG && CFG.meta && CFG.meta.title || '—'));
  lines.push('当前牌位  ' + ((findSlot(currentSlotId) || {}).name || '—'));
  var storageOk = true;
  try {
    localStorage.setItem('__ng_probe__', '1');
    localStorage.removeItem('__ng_probe__');
  } catch (e) {
    storageOk = false;
  }
  lines.push('本地存储  ' + (storageOk ? '可用' : '不可用（隐私模式 / 配额满）'));
  lines.push('运行环境  ' + (window.webcat ? 'webcat 已注入' : 'webcat 未注入') + ' · 动效 ' + (MO.gsap ? 'GSAP' : '无') + ' · 追踪 ' + (window.NGTrace ? 'debug.js' : '无'));
  lines.push('视口      ' + window.innerWidth + '×' + window.innerHeight + ' · DPR ' + window.devicePixelRatio);
  lines.push('UA        ' + (navigator.userAgent || '—'));

  /* v6.5 · 全文出口再兜一层脱敏：这里直接拼了 location.href / currentStoryFile，
     不经过 diagCompose，必须单独遮蔽，否则复制出去仍会泄露项目构造。 */
  return ngMask(lines.slice(0, 200).join('\n'));
}
function diagCopyText(text, done) {
  var finish = function finish(ok) {
    if (done) done(ok);
  };
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        return finish(true);
      }, function () {
        return diagCopyFallback(text, finish);
      });
      return;
    }
  } catch (e) {}
  diagCopyFallback(text, finish);
}

/* 无 clipboard（file:// 常见）→ 只读 textarea + 自动全选，绝不静默失败 */
function diagCopyFallback(text, done) {
  try {
    var box = document.createElement('div');
    box.className = 'diag-copybox';
    box.innerHTML = "<div class=\"diag-copybox__in\">\n        <p>\u957F \u6309 \u4E0B \u9762 \u7684 \u6587 \u5B57 \u590D \u5236\uFF08 \u5DF2 \u5168 \u9009 \uFF09</p>\n        <textarea readonly></textarea>\n        <button type=\"button\" class=\"btn small\">\u5173 \u95ED</button>\n      </div>";
    var ta = box.querySelector('textarea');
    ta.value = text;
    box.querySelector('button').addEventListener('click', function () {
      return box.remove();
    });
    document.body.appendChild(box);
    ta.focus();
    ta.select();
    if (done) done(false);
  } catch (e) {
    if (done) done(false);
  }
}
function copyDiagAll() {
  var text = diagReportText(DIAG_STATE.last);
  diagCopyText(text, function (ok) {
    return showToast(ok ? '报告已复制' : '已全选 · 长按复制', ok ? '✓' : '✎');
  });
}
function copyDiagOne(code) {
  var rep = DIAG_STATE.last || diagRunSync();
  var it = rep.issues.find(function (i) {
    return i.code === code;
  });
  if (!it) return;
  var text = ['【夜莺 · 诊断条目】', diagTimeText(it.at || Date.now()), '[' + diagLevelName(it.level) + '] ' + it.code + ' · ' + it.title, '原因 ' + (it.why || '—'), '建议 ' + (it.todo || '—'), '细节\n' + (it.detail || '—')].join('\n');
  diagCopyText(text, function (ok) {
    return showToast(ok ? '这一条已复制' : '已全选 · 长按复制', ok ? '✓' : '✎');
  });
}

/* =========================================================
   v6.5 · 路径脱敏
   ---------------------------------------------------------
   诊断中心 / 检测报告里凡是能看出项目构造的路径一律换成中性词：
   目录结构、脚本文件名、localStorage 键、页面地址都藏起来；
   只保留「有没有、几个、成没成」这些真正有用的诊断信息。
   ========================================================= */
function ngMask(s) {
  s = String(s == null ? '' : s);
  s = s.replace(/(?:file|https?):\/\/[^\s'"）)，,]+/gi, '‹地址已隐藏›');
  s = s.replace(/nightingale\.[a-zA-Z0-9_.]+/g, '‹本地键›');
  /* 先吞「目录/」与「目录/文件」：js/ · js/vendor/ · music/piano/ · tools/scan.py */
  s = s.replace(/(?:\.\/)?(?:js|css|memory|archive|music|tools|fonts|icons|docs|vendor|stories|panels|view|core|text|app|boot|legacy)\/(?:[a-zA-Z0-9_\-./]*)/gi, '‹内部文件›');
  /* 再吞裸文件名（含 .mjs / .py / .json 等构建脚本） */
  s = s.replace(/[a-zA-Z0-9_\-]+\.(?:js|mjs|json|css|py|md|html|htm|png|jpe?g|webp|mp3|ogg|wav)\b/gi, '‹内部文件›');
  /* 单个磁盘键名 __ng_xxx / _ng_xxx */
  s = s.replace(/_{1,2}ng_[a-zA-Z0-9_]+/gi, '‹本地键›');
  return s;
}
function ngMaskText(x) {
  return ngMask(Array.isArray(x) ? x.join('\n') : x);
}

/* =========================================================
   v6.5 · 诊断中心入口（隐藏式）
   ---------------------------------------------------------
   设置里的「诊断中心」按钮已移除；唯一入口是设置 › 系统里连点
   「性能监测」小标题 10 下（全程静默、无任何提示）→ 口令框。
   口令正确才真正进入；关闭后面板消失，入口随之隐藏。

   code 非空 = 从某条问题跳进来，打开后滚到对应条目。
   所有旧入口（灰牌 / 报告「查看全部」）统一走同一道口令门。
   ========================================================= */
var DIAG_PASSWORD = '诊断中心';
var diagTapCount = 0,
  diagTapAt = 0,
  diagFocusCode = '';

/* 连点检测：2.5 秒内的连击才累计，满 10 次弹口令框；全程不响、不提示 */
function diagTapTick() {
  var now = Date.now();
  if (now - diagTapAt > 2500) diagTapCount = 0;
  diagTapAt = now;
  diagTapCount++;
  if (diagTapCount >= 10) {
    diagTapCount = 0;
    diagAskPassword('');
  }
}

/* 口令框：键盘（回车 / Esc）与触摸都能用 */
function diagAskPassword(code) {
  if (document.querySelector('.ng-diag-gate')) return;
  var box = document.createElement('div');
  box.className = 'ng-diag-gate';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = "\n    <div class=\"ng-diag-gate__in\">\n      <div class=\"ng-diag-gate__mark\">\u2726</div>\n      <h3>\u9A8C \u8BC1 \u53E3 \u4EE4</h3>\n      <p>\u8BF7\u8F93\u5165\u8BBF\u95EE\u53E3\u4EE4\u4EE5\u7EE7\u7EED</p>\n      <input type=\"password\" class=\"ng-diag-gate__pw\" autocomplete=\"off\"\n        spellcheck=\"false\" placeholder=\"\u53E3 \u4EE4\" aria-label=\"\u8BBF\u95EE\u53E3\u4EE4\" />\n      <div class=\"ng-diag-gate__err\" role=\"alert\"></div>\n      <div class=\"ng-diag-gate__acts\">\n        <button type=\"button\" class=\"btn small ghost\" data-g=\"cancel\">\u53D6 \u6D88</button>\n        <button type=\"button\" class=\"btn small\" data-g=\"ok\">\u786E \u8BA4</button>\n      </div>\n    </div>";
  document.body.appendChild(box);
  var input = box.querySelector('.ng-diag-gate__pw');
  var err = box.querySelector('.ng-diag-gate__err');
  var close = function close() {
    try {
      box.remove();
    } catch (e) {}
  };
  var ok = function ok() {
    var v = String(input.value || '').trim();
    if (v === DIAG_PASSWORD) {
      close();
      try {
        sfx('memory');
      } catch (e) {}
      openDiagUnlocked(code || '');
    } else {
      err.textContent = '口 令 不 正 确';
      input.value = '';
      try {
        input.focus();
      } catch (e) {}
      box.classList.remove('is-shake');
      void box.offsetWidth;
      box.classList.add('is-shake');
      sfx('error');
    }
  };
  box.addEventListener('click', function (e) {
    if (e.target === box || e.target.closest('[data-g="cancel"]')) {
      close();
      return;
    }
    if (e.target.closest('[data-g="ok"]')) ok();
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      ok();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  });
  try {
    MO.enterPanel(box, 'settings');
  } catch (e) {}
  setTimeout(function () {
    try {
      input.focus();
    } catch (e) {}
  }, 80);
}

/* 门禁：任何入口想进诊断中心，先过口令 */
function openDiag(code) {
  diagAskPassword(String(code || ''));
}

/* 真正打开（只由口令框在验证成功后调用） */
function openDiagUnlocked(code) {
  diagFocusCode = String(code || '');
  if (!PANEL_BUILDERS || typeof PANEL_BUILDERS.diag !== 'function') {
    showToast('诊断中心暂不可用', '✕');
    return;
  }
  if (panel !== 'diag') {
    panel = 'diag';
    panelBack = menuBack();
    sfx('panelOpen');
    rebuildPanel({
      animate: true
    });
  } else {
    rebuildPanel({
      animate: false
    });
  }
  if (diagFocusCode) {
    setTimeout(function () {
      var id = diagCheckIdOf(diagFocusCode);
      /* 先按 data-check 定位真正那一项；找不到再退回 data-code（含直达锚点） */
      var hit = id && document.querySelector('details.diag-item[data-check="' + id + '"]') || document.querySelector('.diag-item[data-code="' + diagFocusCode + '"]');
      if (!hit) return; // 无匹配：静默，不报错
      hit.open = true;
      try {
        hit.scrollIntoView({
          block: 'center',
          behavior: 'smooth'
        });
      } catch (e) {}
      hit.classList.add('diag-item--hit'); // 1.2s 高亮淡出（CSS 动画，结束即无色）
      setTimeout(function () {
        hit.classList.remove('diag-item--hit');
      }, 1400);
    }, 260);
  }
}

/* 子面板的返回层：只有从「菜单」点进去时才记一层，其它入口（HUD / 标题屏）行为不变 */
function menuBack() {
  return panel === 'menu' ? 'menu' : null;
}

/* ---------------------------------------------------------
   v2.2 · 快捷键总览（?）：可以叠在任何界面上打开
   —— 只有一层记忆：从设置里按 ? 进来，关掉就退回设置（连同它自己的返回层）
   --------------------------------------------------------- */
var keysReturn = null; // { panel, back }
function openKeys() {
  if (panel === 'keys') {
    closePanel();
    return;
  }
  keysReturn = {
    panel: panel || null,
    back: panelBack || null
  };
  panel = 'keys';
  panelBack = keysReturn.panel;
  stopSpeak(); // 与其它面板一致：面板盖上来时先收声
  sfx('panelOpen');
  rebuildPanel({
    animate: true
  });
  syncPanelHold(); // v4.3：同上
}

/* v4.3 · 面板一盖上来，声音与震动都要停
   ---------------------------------------------------------
   旧版只调 stopSpeak()（停朗读），BGM 与正文的逐字音照旧输出，
   震动也还在一下一下地敲 —— 玩家在设置里调音量时背后一直有声。

   这里把三件事一起收住（都做成幂等，重复调用无副作用）：
     · js/sfx.js 的 hold()  —— BGM 暂停并记住位置，合成音挂起
     · PANEL_HOLD           —— 逐字音 / 标点 / 段落 / 选项浮现不再发声
     · stopVibrate()        —— 掐掉正在震的那一记，之后也不再震
   面板自己的试听与 UI 音不经过这三条，照常发声。 */
var panelHoldState = false;
function syncPanelHold() {
  var on = !!panel;
  if (on === panelHoldState) return;
  panelHoldState = on;
  try {
    PANEL_HOLD = on;
  } catch (e) {}
  try {
    if (window.NGSfx && typeof NGSfx.hold === 'function') NGSfx.hold(on);
  } catch (e) {}
  if (on) {
    try {
      if (typeof stopVibrate === 'function') stopVibrate();
    } catch (e) {}
  }
}
function togglePanel(name) {
  var back = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
  if (panel === name) {
    // 再点一次 = 关闭（与右上角「关闭」同一条路径）
    closePanel();
    return;
  }
  panel = name;
  panelBack = back;
  stopSpeak(); // 面板盖上来时先收声
  sfx('panelOpen');
  rebuildPanel({
    animate: true
  });
  syncPanelHold(); // v4.3：BGM / 逐字音 / 震动一起停
}
