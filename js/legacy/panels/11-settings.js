/* ng-es5 20d2b884dddab84b */
function _slicedToArray(r, e) { return _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, t) { var e = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { var l, n, i, a, u = [], o = !0, f = !1; try { if (i = (e = e.call(r)).next, 0 === t) { if (Object(e) !== e) return; o = !1; } else for (; !(o = (l = i.call(e)).done) && (u.push(l.value), u.length !== t); o = !0); } catch (r) { f = !0, n = r; } finally { try { if (!o && null != e.return && (a = e.return(), Object(a) !== a)) return; } finally { if (f) throw n; } } return u; } }
/* =========================================================
   夜莺 · 11-settings.js
   设置面板 · 音效分区
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 6568–7377 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   设置面板 · 音效分区（v1.6）
   ---------------------------------------------------------
   两个「只影响面板长相、不进存档」的 UI 状态：
     sfxOpenEv   当前展开「音色选择器」的事件名（null = 全收起）
     sfxShowAll  逐项音效是否列出全部事件（默认只列 10 个常用的）
   ========================================================= */
var sfxOpenEv = null;
var sfxShowAll = false;

/* 逐项音效里默认先露出来的事件（其余点「展开全部」再看） */
var SFX_MAIN_EVENTS = ['type', 'punct', 'comma', 'choice', 'clue', 'memory', 'bond', 'achievement', 'ending', 'error', 'toggle', 'tab'];

/* =========================================================
   设置面板 · v15 夜莺调音台分栏与检索状态
   —— 纯面板 UI 状态，不进存档；rebuildPanel / patchNode 后由
      applyFoldStates() 自动归位，零重建切换、零闪屏。
   ========================================================= */
var SET_TAB = 'quick';
var SET_QUERY = '';
var SET_FOLDS = {
  summary: false,
  screen: false,
  text: false,
  read: false,
  sfx: false,
  feel: false,
  exp: false,
  sys: false,
  save: false
};
var SET_FOLD_META = {
  summary: {
    icon: 'sun-moon',
    name: '常 用 设 置'
  },
  screen: {
    icon: 'palette',
    name: '画 面'
  },
  text: {
    icon: 'type',
    name: '文 字'
  },
  read: {
    icon: 'gauge',
    name: '阅 读'
  },
  sfx: {
    icon: 'volume-2',
    name: '音 效'
  },
  feel: {
    icon: 'vibrate',
    name: '触 感'
  },
  exp: {
    icon: 'sparkles',
    name: '实 验 功 能'
  },
  sys: {
    icon: 'info',
    name: '系 统'
  },
  save: {
    icon: 'bookmark',
    name: '存 档'
  }
};
function setSettingsTab(id) {
  var valid = ['quick', 'screen', 'text', 'read', 'sfx', 'feel', 'exp', 'sys'];
  if (!valid.includes(id)) id = 'quick';
  SET_TAB = id;
  SET_QUERY = '';
  var root = panelEl();
  if (!root) return;
  var inp = root.querySelector('#ngsetSearch');
  if (inp && inp.value) inp.value = '';
  root.classList.remove('is-searching');
  var empty = root.querySelector('.ngset-search-empty');
  if (empty) empty.hidden = true;
  var bar = root.querySelector('.ngset-search-bar');
  if (bar) bar.classList.remove('has-query');
  root.querySelectorAll('.ngset-nav-btn').forEach(function (b) {
    var on = b.getAttribute('data-tab') === id;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on && b.scrollIntoView) {
      try {
        b.scrollIntoView({
          block: 'nearest',
          inline: 'nearest'
        });
      } catch (e) {}
    }
  });
  root.querySelectorAll('.ngset-pane').forEach(function (p) {
    var on = p.getAttribute('data-pane') === id;
    p.classList.toggle('is-active', on);
    p.hidden = !on;
  });
  root.querySelectorAll('.ngset-pane .setting-row').forEach(function (r) {
    r.hidden = false;
  });
  var stage = root.querySelector('.ngset-stage');
  if (stage) stage.scrollTop = 0;
}
function filterSettingsCards(raw) {
  var q = String(raw || '').trim().toLowerCase();
  SET_QUERY = q;
  var root = panelEl();
  if (!root) return;
  var bar = root.querySelector('.ngset-search-bar');
  if (bar) bar.classList.toggle('has-query', !!q);
  if (!q) {
    setSettingsTab(SET_TAB);
    return;
  }
  root.classList.add('is-searching');
  var hits = 0;
  root.querySelectorAll('.ngset-pane').forEach(function (pane) {
    // 跳过快捷总览里的重复控件，避免搜出两份同项
    if (pane.getAttribute('data-pane') === 'quick') {
      pane.hidden = true;
      return;
    }
    var paneHits = 0;
    pane.querySelectorAll('.setting-row').forEach(function (row) {
      var txt = (row.textContent || '').toLowerCase();
      var match = txt.indexOf(q) !== -1;
      row.hidden = !match;
      if (match) {
        paneHits++;
        hits++;
      }
    });
    pane.hidden = paneHits === 0;
    pane.classList.toggle('is-active', paneHits > 0);
  });
  var empty = root.querySelector('.ngset-search-empty');
  if (empty) empty.hidden = hits > 0;
  var cnt = root.querySelector('.ngset-search-count');
  if (cnt) {
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    cnt.textContent = isEn ? hits + ' found' : hits + ' 项匹配';
  }
}

/* 实验功能折叠头的摘要：只说「开了几项 / 模型好没好」，
   不在这里重复一长串开关名（展开就看见了）。 */
function expSummary() {
  try {
    var ready = !!(window.NGLlm && NGLlm.mode && (NGLlm.mode() === 'semantic' || NGLlm.mode() === 'local-model'));
    if (ready) return '语 义 就 绪';
    /* v10.1 · 弃用主题还开着时，折叠头也点一句，别让人以为入口消失了 */
    if (currentThemeId === 'v10') return 'V10 弃 用 · 实 验 中';
    var n = 0;
    if (S && S.settings) {
      if (S.settings.llmOn) n++;
      if (S.settings.mindRead) n++;
      if (S.settings.paceAdapt !== false) n++;
      if (S.settings.endingEcho !== false) n++;
    }
    return n ? n + ' 项 开' : '全 关';
  } catch (e) {
    return '—';
  }
}

/* 摘要栏 / 折叠头摘要文字：滑杆即时通道（不重建面板）时手工同步这几处文本。
   rebuildPanel 路径由 HTML 重渲染自然覆盖，无需调用。 */
function syncSummaryBits() {
  var root = panelEl();
  if (!root) return;
  var pk = TYPING_PRESETS[typingPreset()];
  var raw = S.settings.baseDelay !== undefined && S.settings.baseDelay !== null ? Number(S.settings.baseDelay) : pk.baseDelay;
  var slider = Math.min(100, Math.max(15, Number.isFinite(raw) ? Math.round(raw) : 45));
  var speedPct = Math.round((1 - (slider - 15) / 85) * 100);
  var vol = Math.round(sfxVolume() * 100);
  var packName = window.NGSfx && NGSfx.currentPack ? (sfxPacks().find(function (p) {
    return p.id === NGSfx.currentPack();
  }) || {}).name || '内 置 默 认' : '内 置 默 认';
  var set = function set(sel, txt) {
    var el = root.querySelector(sel);
    if (el) el.textContent = txt;
  };
  set('[data-sum="theme"]', (resolveTheme(currentThemeId) || {}).name || currentThemeId);
  set('[data-sum="pack"]', packName);
  set('[data-sum="volume"]', S.settings.sfx === false ? '已 关 闭' : vol + '%');
  set('[data-sum="speed"]', pk.instant ? pk.name : speedPct + '%');
  set('[data-fold-val="sfx"]', (S.settings.sfx === false ? '已 关 闭' : vol + '%') + ' · ' + packName);
}

/* rebuildPanel() 两条出口统一调用：兼容旧 SET_FOLDS 跳转（如外部点 open-exp），并恢复当前分页/搜索状态 */
function applyFoldStates() {
  var root = panelEl();
  if (!root) return;
  if (SET_FOLDS.exp) {
    SET_TAB = 'exp';
    SET_FOLDS.exp = false;
  }
  root.querySelectorAll('[data-fold-body]').forEach(function (body) {
    var id = body.getAttribute('data-fold-body');
    if (!(id in SET_FOLDS)) return;
    MO.foldReset(body, !!SET_FOLDS[id]);
  });
  if (SET_QUERY) {
    var inp = root.querySelector('#ngsetSearch');
    if (inp) inp.value = SET_QUERY;
    filterSettingsCards(SET_QUERY);
  } else {
    root.querySelectorAll('.ngset-nav-btn').forEach(function (b) {
      var on = b.getAttribute('data-tab') === SET_TAB;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    root.querySelectorAll('.ngset-pane').forEach(function (p) {
      var on = p.getAttribute('data-pane') === SET_TAB;
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  }
  syncSummaryBits();
}

/* 音效层给的名单：音色（按家族分组）/ 事件目录 / 方案列表。
   —— js/sfx.js 没加载时返回空表：面板照常渲染，只是没有可选项。 */
function sfxCatalog() {
  try {
    if (window.NGSfx && NGSfx.catalog) return NGSfx.catalog();
  } catch (e) {}
  return {
    fams: [],
    events: []
  };
}
function sfxPacks() {
  try {
    if (window.NGSfx && NGSfx.packs) return NGSfx.packs();
  } catch (e) {}
  return [];
}
function sfxToneLabel(id) {
  var cat = sfxCatalog();
  for (var i = 0; i < cat.fams.length; i++) {
    var hit = cat.fams[i].tones.find(function (t) {
      return t.id === id;
    });
    if (hit) return hit.label;
  }
  return id || '—';
}

/* =========================================================
   v3.8 · 空间感（off / stereo / wide）
   —— 存 S.settings.space，音效层负责实际参数；
      面板只读状态、画三档 chip。
   ========================================================= */
var SPACE_LABEL = {
  off: {
    n: '关',
    d: '不做声场展开：所有音都在正中间，最省电。'
  },
  stereo: {
    n: '立 体 声',
    d: '低音偏左、高音偏右，有房间的早期反射；日常推荐。'
  },
  wide: {
    n: '环 绕',
    d: '反射更远、尾音在左右之间来回；像坐在音乐厅中排。'
  }
};
function spaceMode() {
  var v = S && S.settings ? S.settings.space : '';
  return v === 'off' || v === 'wide' ? v : 'stereo';
}
function spaceName() {
  return (SPACE_LABEL[spaceMode()] || SPACE_LABEL.stereo).n;
}

/* 音效方案行：摘要栏「常用」与「音效」折叠体共用（data-act 同源、状态一致）
   v3.0：按 group 分两栏 —— 新版钢琴（默认）在上，旧版 9 套在下。
   编号只给旧版（1–9，和以前一样）；钢琴标 NEW，不占数字键。 */
function packRowHTML() {
  var packs = sfxPacks();
  var curPack = window.NGSfx && NGSfx.currentPack ? NGSfx.currentPack() : '';
  var curPk = packs.find(function (p) {
    return p.id === curPack;
  }) || null;
  var label = "\n        <div class=\"setting-label\">\n          <span>".concat(ICON('layers'), "\u97F3 \u6548 \u65B9 \u6848</span>\n          <b>").concat(curPk ? curPk.name : '内 置 默 认', "</b>\n        </div>");
  if (!packs.length) return label + "\n        <p class=\"setting-note\">\u8FD8\u6CA1\u627E\u5230\u65B9\u6848\u6587\u4EF6 js/sfx-presets.js\uFF1B\u97F3\u6548\u4ECD\u6309\u5185\u7F6E\u9ED8\u8BA4\u64AD\u653E\u3002</p>";
  var card = function card(p, key) {
    return "\n            <button type=\"button\" class=\"pack-card ".concat(p.id === curPack ? 'active' : '', " ").concat(p.group === 'piano' ? 'pack-card--piano' : '', "\"\n              data-act=\"pick-pack\" data-pack=\"").concat(p.id, "\">\n              <span class=\"pack-key\">").concat(key, "</span>\n              <span class=\"pack-name\">").concat(p.name, "</span>\n              <span class=\"pack-note\">").concat(p.note || '', "</span>\n            </button>");
  };
  var piano = packs.filter(function (p) {
    return p.group === 'piano';
  });
  var legacy = packs.filter(function (p) {
    return p.group !== 'piano';
  });
  return label + "\n        ".concat(piano.length ? "\n        <div class=\"pack-group\">\n          <div class=\"pack-group__head\"><span>\u65B0 \u7248 \xB7 \u94A2 \u7434</span><em>\u9ED8\u8BA4</em></div>\n          <div class=\"pack-grid ".concat(piano.length > 1 ? 'pack-grid--duo' : 'pack-grid--one', "\">\n            ").concat(piano.map(function (p) {
    return card(p, p.id === 'piano' ? 'A' : 'B');
  }).join(''), "\n          </div>\n          <p class=\"pack-group__note\">17 \u4E2A\u771F\u5B9E\u94A2\u7434\u91C7\u6837\uFF08Salamander Grand Piano\uFF0CCC BY 3.0\uFF09\uFF0C\n            \u5206\u4E09\u7247\u9884\u52A0\u8F7D\uFF0C\u4E2D\u97F3\u533A\u5148\u5230\u5148\u7528\u3002\u6BCF\u4E2A\u6545\u4E8B\u6309\u6807\u9898\u9009\u8C03\uFF1A\u591C\u83BA\u7528\u81EA\u7136\u5C0F\u8C03\u3001\u7AF9\u4E0E\u98CE\u7528\u4E94\u58F0\u3001\n            \u58A8\u4E0E\u7EB8\u7528\u591A\u5229\u4E9A\uFF1B\u9010\u5B57\u662F\u9AD8\u9891\u533A\u7684\u788E\u6B65\uFF0C\u53E5\u672B\u843D\u56DE\u4E3B\u97F3\uFF0C\u6536\u83B7\u662F\u4E0A\u884C\u7436\u97F3\u3002<br>\n            A / B \u662F\u540C\u4E00\u67B6\u7434\u7684\u4E24\u5957\u6DF7\u97F3\uFF1AA \u8FD1\u8DDD\uFF08\u5E72\u3001\u9897\u7C92\u6E05\u695A\uFF09\uFF0CB \u5385\u5802\uFF08\u5BBD\u3001\u5C3E\u97F3\u957F\uFF09\u3002</p>\n        </div>") : '', "\n\n        <div class=\"pack-group\">\n          <div class=\"pack-group__head\"><span>\u65E7 \u7248 \xB7 \u5408 \u6210 \u97F3 \u8272</span><em>\u4FDD\u7559</em></div>\n          <div class=\"pack-grid\">\n            ").concat(legacy.map(function (p, i) {
    return card(p, i + 1);
  }).join(''), "\n          </div>\n          <p class=\"pack-group__note\">\u8FD9 ").concat(legacy.length, " \u5957\u662F v2.0 \u7684\u539F\u6837\uFF1A\u5168\u90E8\u7531\u632F\u8361\u5668\u4E0E\u566A\u58F0\u5B9E\u65F6\u5408\u6210\uFF0C\n            \u6CA1\u6709\u4E00\u4E2A\u97F3\u9891\u6587\u4EF6\u3002\u60F3\u542C\u56DE\u4EE5\u524D\u7684\u58F0\u97F3\uFF0C\u70B9\u4E00\u4E0B\u5373\u53EF\u3002</p>\n        </div>\n\n        <p class=\"setting-note\">\u70B9\u4E00\u4E0B\u6574\u5957\u6362\u6389\uFF0C\u5E76\u7ACB\u523B\u8BD5\u542C\u56DB\u8BB0\uFF08\u70B9\u51FB \u2192 \u7EBF\u7D22 \u2192 \u6210\u5C31 \u2192 \u5E55\u5E03\uFF09\u3002\n          \u5F00\u7740\u8FD9\u4E2A\u9762\u677F\u65F6\uFF0C\u952E\u76D8\u6309 1\u2013").concat(Math.min(9, legacy.length), " \u5207\u65E7\u7248\uFF0C\u6309 0 \u5728\u4E24\u5957\u94A2\u7434\u4E4B\u95F4\u5207\u6362\u3002\n          \u94A2\u7434\u65B9\u6848\u4F1A\u63A5\u7BA1\u6545\u4E8B\u81EA\u5E26\u7684\u97F3\u6548\u7D20\u6750 \u2014\u2014 \u60F3\u8BA9\u67D0\u4E2A\u6545\u4E8B\u7528\u5B83\u4F5C\u8005\u7684\u539F\u58F0\uFF0C\u5207\u56DE\u65E7\u7248\u65B9\u6848\u3002</p>");
}

/* =========================================================
   v5.1 · 环境音景（雨 / 风 / 夜）
   —— 不是 BGM，是这一间屋子自己的底噪；合成，无素材。
   ========================================================= */
function ambientRowHTML() {
  if (!window.NGSfxAmbient || !NGSfxAmbient.LEVELS) return '';
  var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var cur = NGSfxAmbient.pref();
  var vol = Math.round(NGSfxAmbient.volume() * 100);
  return "\n      <div class=\"setting-row ambient-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('music-2'), "\u73AF \u5883 \u97F3</span>\n          <b>").concat(NGSfxAmbient.label(cur, {
    en: isEn
  })).concat(cur === 'off' ? '' : ' · ' + vol + '%', "</b>\n        </div>\n        <div class=\"setting-chips ambient-chips\">\n          ").concat(NGSfxAmbient.LEVELS.map(function (l) {
    return "<button type=\"button\" class=\"chip ".concat(l.id === cur ? 'active' : '', "\"\n            data-act=\"pick-ambient\" data-ambient=\"").concat(l.id, "\">").concat(isEn ? l.en : l.name, "</button>");
  }).join(''), "\n        </div>\n        ").concat(cur === 'off' ? '' : "\n        <input type=\"range\" class=\"setting-slider\" id=\"ambientRange\"\n          min=\"0\" max=\"100\" step=\"5\" value=\"".concat(vol, "\" style=\"margin-top:16px\">"), "\n        <p class=\"setting-note\">").concat(isEn ? 'A continuous room tone under the piano — synthetic rain, wind, or a low night hum. No files, no loop seam. It stops when sound is turned off.' : '钢琴之下的一层房间底噪——合成的雨、风，或很低的夜声。不用音频文件，也没有循环接缝。关掉音效总开关时一起停。', "</p>\n      </div>");
}

/* 整个「音效」分区（总开关 / 方案 / 逐项 / 背景音乐 / 试听）——
   v1.7：开头的「音 效」小标题已去掉（折叠头即标题），整块塞进 sfx 折叠体 */
function sfxSectionHTML() {
  var on = !(S.settings.sfx === false);
  var pct = Math.round(sfxVolume() * 100);
  var bgv = bgmVolume();
  var bgPct = Math.round((bgv === null ? sfxVolume() : bgv) * 100);
  var bgmOn = S.settings.bgmOn !== false;
  var cat = sfxCatalog();
  var curPackId = window.NGSfx && NGSfx.currentPack ? NGSfx.currentPack() : '';
  var curPackObj = sfxPacks().find(function (p) {
    return p.id === curPackId;
  }) || null;
  var followTxt = curPackObj && curPackObj.group === 'piano' ? '全 部 跟 随 钢 琴' : '全 部 跟 随 方 案';
  var evList = sfxShowAll ? cat.events : cat.events.filter(function (e) {
    return SFX_MAIN_EVENTS.includes(e.id);
  });
  var custom = S.settings.sfxTone || {};
  var gMine = S.settings.sfxGain || {};
  var changed = Object.keys(custom).length + Object.keys(gMine).length;
  var toneOf = function toneOf(id) {
    try {
      return window.NGSfx && NGSfx.eventTone ? NGSfx.eventTone(id) : '';
    } catch (e) {
      return '';
    }
  };
  var gainOf = function gainOf(id) {
    try {
      return window.NGSfx && NGSfx.eventGain ? NGSfx.eventGain(id) : .7;
    } catch (e) {
      return .7;
    }
  };

  /* 音色 id → 中文名：一次建表，后面 10~23 行事件共用（不必每行都遍历一遍名单） */
  var toneName = {};
  cat.fams.forEach(function (f) {
    return f.tones.forEach(function (t) {
      toneName[t.id] = t.label;
    });
  });
  var info = null;
  try {
    if (window.NGSfx && NGSfx.info) info = NGSfx.info();
  } catch (e) {
    info = null;
  }
  var src = !info ? '音效层未加载（js/sfx.js 缺失）' : info.loaded ? '本故事音效 · ' + (info.name || info.file) + '（定制 ' + info.custom.length + ' 个事件' + (info.bgm ? ' · 带背景音乐' : '') + '）' : '内置合成音色 · 本故事没有 music/ 配置也能响';

  /* —— 方案卡片：点一下就整套换，并立刻试听（与摘要栏共用 packRowHTML）—— */

  /* —— 逐项音效：一行一个事件（音色 + 单独音量 + 试听）—— */
  var evHTML = evList.map(function (ev) {
    var tone = toneOf(ev.id);
    var name = tone === 'off' ? '已 关 闭' : tone === 'file' ? '故事素材' : toneName[tone] || sfxToneLabel(tone);
    var my = custom[ev.id];
    var gPct = Math.min(100, Math.max(0, Math.round(gainOf(ev.id) * 100)));
    var open = sfxOpenEv === ev.id;

    /* 展开时列出全部音色：跟随方案 / 关闭 / 按家族分组的音色 */
    var pick = !open ? '' : "\n          <div class=\"sfx-tone-pick\">\n            <button type=\"button\" class=\"chip sfx-chip ".concat(!my ? 'active' : '', "\"\n              data-act=\"pick-sfx-tone\" data-event=\"").concat(ev.id, "\" data-tone=\"\">\u8DDF \u968F \u65B9 \u6848</button>\n            <button type=\"button\" class=\"chip sfx-chip ").concat(my === 'off' ? 'active' : '', "\"\n              data-act=\"pick-sfx-tone\" data-event=\"").concat(ev.id, "\" data-tone=\"off\">\u5173 \u95ED</button>\n            ").concat(cat.fams.map(function (f) {
      return "\n              <div class=\"sfx-fam\">".concat(f.name, "</div>\n              ").concat(f.tones.map(function (t) {
        return "<button type=\"button\" class=\"chip sfx-chip ".concat(my === t.id ? 'active' : '', "\"\n                data-act=\"pick-sfx-tone\" data-event=\"").concat(ev.id, "\" data-tone=\"").concat(t.id, "\">").concat(t.label, "</button>");
      }).join(''), "\n            ");
    }).join(''), "\n          </div>");
    return "\n          <div class=\"sfx-ev ".concat(open ? 'open' : '', "\">\n            <div class=\"sfx-ev-head\">\n              <span class=\"sfx-ev-name\">").concat(ev.label, "</span>\n              <b class=\"sfx-ev-tone\">").concat(name, "</b>\n            </div>\n            <div class=\"sfx-ev-bar\">\n              <input type=\"range\" class=\"setting-slider\" data-sfxgain=\"").concat(ev.id, "\"\n                min=\"0\" max=\"100\" step=\"5\" value=\"").concat(gPct, "\">\n              <span class=\"sfx-ev-pct\">").concat(gPct, "%</span>\n            </div>\n            <div class=\"sfx-ev-btns\">\n              <button type=\"button\" class=\"sfx-mini\" data-act=\"sfx-tone-open\" data-event=\"").concat(ev.id, "\">").concat(open ? '收 起' : '换 音 色', "</button>\n              <button type=\"button\" class=\"sfx-mini\" data-act=\"sfx-ev-play\" data-event=\"").concat(ev.id, "\">").concat(ICON('play', {
      size: 11
    }), "\u8BD5 \u542C</button>\n            </div>\n            ").concat(pick, "\n            <p class=\"sfx-ev-hint\">").concat(ev.hint || '', "</p>\n          </div>");
  }).join('');
  return "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON(on ? 'volume-2' : 'volume-x'), "\u603B \u5F00 \u5173 \xB7 \u97F3 \u91CF</span>\n          <b>").concat(on ? pct + '%' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-sfx\"\n          style=\"width:100%;").concat(on ? '' : 'opacity:.65', "\">\n          ").concat(on ? '关 闭 音 效' : '开 启 音 效', "\n        </button>\n        ").concat(on ? "\n        <input type=\"range\" class=\"setting-slider\" id=\"sfxRange\"\n          min=\"0\" max=\"100\" step=\"5\" value=\"".concat(pct, "\" style=\"margin-top:16px\">") : '', "\n        <p class=\"setting-note\">\u97F3\u6548\u7684\u603B\u97F3\u91CF\uFF08\u4E0D\u5F71\u54CD\u80CC\u666F\u97F3\u4E50\uFF09\uFF1B\u62C9\u5230 0 = \u9759\u97F3\u3002\n          \u8FD9\u4E00\u6839\u4E58\u5728\u300C\u65B9\u6848 / \u9010\u9879\u300D\u4E4B\u4E0A\uFF0C\u6240\u4EE5\u5148\u5728\u8FD9\u91CC\u5B9A\u4E2A\u603B\u54CD\u5EA6\uFF0C\u518D\u7EC6\u8C03\u5355\u9879\u3002</p>\n        <p class=\"setting-note\">").concat(src, "\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">").concat(packRowHTML(), "</div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('volume-2'), "\u7A7A \u95F4 \u611F</span>\n          <b>").concat(spaceName(), "</b>\n        </div>\n        <div class=\"setting-chips chips-3\">\n          ").concat(['off', 'stereo', 'wide'].map(function (v) {
    return "\n            <button type=\"button\" class=\"chip ".concat(spaceMode() === v ? 'active' : '', "\"\n              data-act=\"pick-space\" data-space=\"").concat(v, "\">").concat(SPACE_LABEL[v].n, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(SPACE_LABEL[spaceMode()].d, "</p>\n        <p class=\"setting-note\">\u300C\u73AF\u7ED5\u300D\u4F1A\u628A\u65E9\u671F\u53CD\u5C04\u4E0E\u5C3E\u97F3\u644A\u5230\u4E24\u8FB9\uFF0C\u6234\u8033\u673A\u6700\u660E\u663E\uFF1B\n          \u624B\u673A\u5916\u653E\u53D7\u4E24\u4E2A\u626C\u58F0\u5668\u7684\u95F4\u8DDD\u9650\u5236\uFF0C\u4F46\u4ECD\u6709\u7A7A\u95F4\u3002\u5173\u6389 = \u5168\u90E8\u6324\u5728\u6B63\u4E2D\u95F4\uFF08\u6700\u7701\u7535\uFF09\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('grip-vertical'), "\u9010 \u9879 \u97F3 \u6548</span>\n          <b>").concat(changed ? '已 单 改 ' + changed + ' 项' : followTxt, "</b>\n        </div>\n        <div class=\"sfx-ev-list\" data-aa>").concat(evHTML, "</div>\n        <button class=\"btn small\" data-act=\"toggle-sfx-all\" style=\"width:100%;margin-top:14px;opacity:.85\">\n          ").concat(sfxShowAll ? '只 看 常 用 的 ' + SFX_MAIN_EVENTS.length + ' 项' : '展 开 全 部 ' + cat.events.length + ' 项', "\n        </button>\n        <p class=\"setting-note\">\u6BCF\u4E2A\u4E8B\u4EF6\u90FD\u80FD\u5355\u72EC\u6311\u97F3\u8272\u3001\u5355\u72EC\u8C03\u8F7B\u91CD\uFF1A\u6ED1\u6746\u662F\u8FD9\u4E00\u9879\u7684\u97F3\u91CF\u767E\u5206\u6BD4\n          \uFF08100% = \u8FD9\u4E2A\u97F3\u8272\u672C\u6765\u7684\u54CD\u5EA6\uFF09\uFF0C\u70B9\u300C\u6362\u97F3\u8272\u300D\u5217\u51FA\u5168\u90E8\u5185\u7F6E\u97F3\u8272\uFF08\u6309\u5BB6\u65CF\u5206\u7EC4\uFF09\u3002\n          \u300C\u8DDF\u968F\u65B9\u6848\u300D= \u7528\u5F53\u524D\u65B9\u6848\u6392\u597D\u7684\u90A3\u4E2A\u97F3\u8272\uFF1B\u6539\u52A8\u7ACB\u523B\u751F\u6548\uFF0C\u4E0D\u7528\u91CD\u542F\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('palette'), "\u80CC \u666F \u97F3 \u4E50</span>\n          <b>").concat(bgmOn ? bgPct + '%' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-bgm\"\n          style=\"width:100%;").concat(bgmOn ? '' : 'opacity:.65', "\">\n          ").concat(bgmOn ? '关 闭 背 景 音 乐' : '开 启 背 景 音 乐', "\n        </button>\n        ").concat(bgmOn ? "\n        <input type=\"range\" class=\"setting-slider\" id=\"bgmRange\"\n          min=\"0\" max=\"100\" step=\"5\" value=\"".concat(bgPct, "\" style=\"margin-top:16px\">") : '', "\n        <p class=\"setting-note\">\u80CC\u666F\u97F3\u4E50\u7684\u97F3\u91CF\u4E0E\u97F3\u6548\u5206\u5F00\uFF0C\u62D6\u52A8\u5373\u65F6\u751F\u6548\u3002\n          \u66F2\u76EE\u7531\u6545\u4E8B\u7684 music/storymusicN.js \u7684 bgm \u51B3\u5B9A\uFF08\u6545\u4E8B\u6CA1\u5199\u5C31\u6CA1\u6709 BGM\uFF09\uFF1B\n          \u97F3\u6548\u603B\u5F00\u5173\u5173\u6389\u65F6\uFF0C\u80CC\u666F\u97F3\u4E50\u4E00\u8D77\u505C\u3002</p>\n      </div>\n\n      ").concat(ambientRowHTML(), "\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('play'), "\u8BD5 \u542C \xB7 \u590D \u4F4D</span>\n          <b>\u7EC4\u5408</b>\n        </div>\n        <button class=\"btn small\" data-act=\"sfx-check\" style=\"width:100%;opacity:.9\">\u8BD5 \u542C \u4E00 \u4E0B</button>\n        <button class=\"btn small\" data-act=\"reset-sfx\" style=\"width:100%;margin-top:10px;opacity:.8\">\n          \u6062 \u590D \u97F3 \u6548 \u9ED8 \u8BA4\n        </button>\n        <p class=\"setting-note\">\u300C\u8BD5\u542C\u300D\u4F9D\u6B21\u54CD\u70B9\u51FB \u2192 \u7EBF\u7D22 \u2192 \u6210\u5C31 \u2192 \u5E55\u5E03\uFF1B\n          \u300C\u6062\u590D\u9ED8\u8BA4\u300D\u628A\u65B9\u6848\u3001\u9010\u9879\u97F3\u8272\u3001\u9010\u9879\u97F3\u91CF\u3001\u80CC\u666F\u97F3\u4E50\u97F3\u91CF\u5168\u90E8\u6E05\u56DE\u521D\u59CB\u503C\n          \uFF08\u4E0D\u4F1A\u52A8\u603B\u5F00\u5173\u4E0E\u603B\u97F3\u91CF\uFF09\u3002</p>\n      </div>");
}
function settingsHTML() {
  var presetId = typingPreset();
  var pk = TYPING_PRESETS[presetId];
  var rawSpeed = S.settings.baseDelay !== undefined && S.settings.baseDelay !== null ? Number(S.settings.baseDelay) : pk.baseDelay;
  var slider = Math.min(100, Math.max(15, Number.isFinite(rawSpeed) ? Math.round(rawSpeed) : 45));
  var speedPct = Math.round((1 - (slider - 15) / 85) * 100);
  var vibOn = vibrateOn();
  var vibId = vibratePreset();
  var vibPk = VIB_PRESETS[vibId];
  var ttsEnabled = ttsOn();
  var ttsOk = ttsSupported();
  var bgLayers = bgLayerList();
  var bgPct = Math.round(bgIntensity() * 100);
  /* 打字机 / 阅读（v1.4） */
  var engId = typingEngine();
  var twId = twEffect();
  var curId = cursorStyle();
  var linesId = pageLines();
  var pmId = pageMode();
  var shatterOn_ = !!(S && S.settings && S.settings.shatterEffect === true);
  var followOn = autoFollow();
  var faId = followAt();
  var fsId = followSpeed();
  var dockOn = choicesDock();
  var rsId = readScale();
  var rlId = readLine();
  /* v1.7 摘要栏 / 折叠头共用：主题名与音效方案名（各算一次） */
  var themeName = (resolveTheme(currentThemeId) || {}).name || currentThemeId;
  var curPackId = window.NGSfx && NGSfx.currentPack ? NGSfx.currentPack() : '';
  var packName = (sfxPacks().find(function (p) {
    return p.id === curPackId;
  }) || {}).name || '内 置 默 认';
  var swatchesHTML = '';
  /* v10.1 / v15 · 常规色板只列在用主题，卡片式展示色盘 + 主题名 */
  var themeIds = visibleThemeIds();
  if (CFG.themes && themeIds.length > 1) {
    swatchesHTML = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('palette'), "\u4E3B\u9898\u914D\u8272</span>\n          <b data-sum=\"theme\">").concat(themeName, "</b>\n        </div>\n        <div class=\"theme-swatches ngset-themes\">\n          ").concat(themeIds.map(function (id) {
      var th = CFG.themes[id];
      var c = th.colors || {};
      var bg = c.bg || '#04040a';
      var acc = c.accent || '#e8c99a';
      var active = id === currentThemeId ? 'active' : '';
      return "<button type=\"button\" class=\"theme-swatch ngset-theme-card ".concat(active, "\" data-act=\"pick-theme\" data-theme=\"").concat(id, "\"\n              title=\"").concat(th.name || id, "\" aria-pressed=\"").concat(active ? 'true' : 'false', "\">\n              <i class=\"ngset-theme-orb\" style=\"background:linear-gradient(135deg, ").concat(bg, " 0%, ").concat(bg, " 52%, ").concat(acc, " 52%, ").concat(acc, " 100%)\"></i>\n              <span>").concat(th.name || id, "</span>\n            </button>");
    }).join(''), "\n        </div>\n      </div>");
  }

  /* 分区结构（v1.7 折叠分栏，B4.1）：
     顶部「常用设置」摘要栏 + 7 个分区折叠头（画 面 → 文 字 → 阅 读 → 音 效 → 触 感 → 系 统 → 存 档）。
     折叠头整行可点（data-act=settings-fold），内容进 .set-fold-body，默认全部收起；
     展开/收起动效走 js/motion.js §9 foldSection，CSS 绝不给 body 写 transition（规则 1）。
     各分区内容原样搬运，只删掉 .setting-sub 小标题（折叠头即标题）。 */
  var fold = function fold(id, val, inner, valAttr) {
    return "\n    <button type=\"button\" class=\"set-fold\" data-act=\"settings-fold\" data-fold=\"".concat(id, "\"\n      aria-expanded=\"").concat(SET_FOLDS[id] ? 'true' : 'false', "\">\n      <span class=\"set-fold-ico\">").concat(ICON(SET_FOLD_META[id].icon), "</span>\n      <span class=\"set-fold-name\">").concat(SET_FOLD_META[id].name, "</span>\n      <b class=\"set-fold-val\"").concat(valAttr ? ' data-fold-val="' + valAttr + '"' : '', ">").concat(val, "</b>\n      <span class=\"set-fold-arrow\">").concat(ICON('chevron-right'), "</span>\n    </button>\n    <div class=\"set-fold-body\" data-fold-body=\"").concat(id, "\" data-aa").concat(SET_FOLDS[id] ? '' : ' hidden', ">").concat(inner, "</div>");
  };

  /* —— 摘要栏折叠体：常用四项的直接控件（复用同 data-act，状态同源）——
     两根滑杆用独立 id（sumSpeedRange / sumSfxRange）：DOM id 必须唯一，
     不能与 text / sfx 分区里的 speedRange / sfxRange 重复；
     input 监听里各加一个同源分支（B1.1-14）。 */
  var sumSpeedRow = pk.instant ? '' : "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u6587 \u5B57 \u901F \u5EA6</span>\n          <b>".concat(speedPct, "%</b>\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"sumSpeedRange\"\n          min=\"15\" max=\"100\" step=\"1\" value=\"").concat(slider, "\">\n        <p class=\"setting-note\">\u5728\u6240\u9009\u65B9\u6848\u7684\u57FA\u7840\u4E0A\uFF0C\u5FAE\u8C03\u6BCF\u4E2A\u5B57\u7684\u95F4\u9694\u3002</p>\n      </div>");
  var sfxOn = !(S.settings.sfx === false);
  var sfxPct = Math.round(sfxVolume() * 100);
  var sumSfxRow = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON(sfxOn ? 'volume-2' : 'volume-x'), "\u97F3 \u6548 \u603B \u5F00 \u5173 \xB7 \u97F3 \u91CF</span>\n          <b>").concat(sfxOn ? sfxPct + '%' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-sfx\"\n          style=\"width:100%;").concat(sfxOn ? '' : 'opacity:.65', "\">\n          ").concat(sfxOn ? '关 闭 音 效' : '开 启 音 效', "\n        </button>\n        ").concat(sfxOn ? "\n        <input type=\"range\" class=\"setting-slider\" id=\"sumSfxRange\"\n          min=\"0\" max=\"100\" step=\"5\" value=\"".concat(sfxPct, "\" style=\"margin-top:16px\">") : '', "\n        <p class=\"setting-note\">\u97F3\u6548\u7684\u603B\u97F3\u91CF\uFF08\u4E0D\u5F71\u54CD\u80CC\u666F\u97F3\u4E50\uFF09\uFF1B\u62C9\u5230 0 = \u9759\u97F3\u3002</p>\n      </div>");

  /* v2.0 · 动效强度（四档，可覆盖系统「减少动态」） */
  var mPref = window.NGMotion && NGMotion.pref || 'auto';
  var mSys = !!(window.NGMotion && NGMotion.systemReduce);
  var MOTION_OPTS = [['auto', '跟 随 系 统'], ['full', '完 整'], ['soft', '柔 和'], ['off', '关 闭']];
  var motionRow = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles'), "\u52A8 \u6548 \u5F3A \u5EA6</span>\n          <b>").concat((MOTION_OPTS.find(function (o) {
    return o[0] === mPref;
  }) || [0, '跟 随 系 统'])[1], "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(MOTION_OPTS.map(function (_ref) {
    var _ref2 = _slicedToArray(_ref, 2),
      id = _ref2[0],
      name = _ref2[1];
    return "<button type=\"button\" class=\"chip ".concat(id === mPref ? 'active' : '', "\"\n            data-act=\"pick-motion\" data-motion=\"").concat(id, "\">").concat(name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(mSys && (mPref === 'auto' || mPref === 'soft' || mPref === 'off') ? '检测到系统开启了「减少动画」，游戏正在简化动效。选「完 整」可强制播放全部动画。' : '「柔 和」保留淡入淡出、停掉循环漂移；「关 闭」直落终态。', "</p>\n      </div>");

  /* v2.0 · 沉浸阅读 + 提灯 */
  var immOn = !!(S.settings && S.settings.immersive);
  var lampOn = !(S.settings && S.settings.lamp === false);
  var immRow = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('lamp'), "\u6C89 \u6D78 \u9605 \u8BFB</span>\n          <b>").concat(immOn ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"immerse\" style=\"width:100%;").concat(immOn ? '' : 'opacity:.8', "\">\n          ").concat(immOn ? '退 出 沉 浸' : '进 入 沉 浸', "\n        </button>\n        <div class=\"setting-chips\" style=\"margin-top:12px\">\n          <button type=\"button\" class=\"chip ").concat(lampOn ? 'active' : '', "\" data-act=\"toggle-lamp\">\u63D0 \u706F</button>\n        </div>\n        <p class=\"setting-note\">\u9690\u85CF\u754C\u9762\u3001\u53EA\u7559\u6B63\u6587\uFF0C\u4E00\u76CF\u6696\u5149\u8DDF\u7740\u6307\u9488\u7167\u4EAE\u591C\u8272\uFF1B\u5FEB\u6377\u952E H\u3002").concat(view !== 'title' ? '' : '（进入正文后生效）', "</p>\n      </div>");

  /* v2.2 · 护眼暖光（关 / 暖 / 深暖）
     —— 一层纯色合成层，只改 opacity；浓度写在 css/ux.css 里 */
  var warmId = warmFilterId();
  var warmRow = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sun-moon'), "\u62A4 \u773C \u6696 \u5149</span>\n          <b>").concat(WARM_LEVELS[warmId].name, "</b>\n        </div>\n        <div class=\"setting-chips chips-3\">\n          ").concat(WARM_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === warmId ? 'active' : '', "\"\n            data-act=\"pick-warm\" data-warm=\"").concat(id, "\">").concat(WARM_LEVELS[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">\u7ED9\u6574\u5C4F\u53E0\u4E00\u5C42\u6696\u8272\uFF0C\u538B\u6389\u591C\u91CC\u53D1\u84DD\u7684\u767D\u5149\u3002\u53EA\u52A0\u4E00\u5C42\u5408\u6210\u5C42\uFF1A\u4E0D\u91CD\u6392\u3001\u4E0D\u91CD\u5EFA\u661F\u7A7A\uFF0C\n          \u4F4E\u7AEF\u673A\u4E5F\u4E0D\u6389\u5E27\uFF1B\u4E3B\u9898\u5207\u6362\u81EA\u52A8\u8DDF\u968F\uFF0C\u6C89\u6D78 / \u79FB\u52A8\u7AEF\u540C\u6837\u53EF\u7528\u3002\u9ED8\u8BA4\u300C\u5173\u300D= \u4E0E\u4E4B\u524D\u5B8C\u5168\u4E00\u81F4\u3002</p>\n      </div>");

  /* v5.3 · 背景场景（48 套 · 每次进入随机）
     ---------------------------------------------------------
     一个控件管三件事：随机 / 按族随机 / 钉死某一套。
       · 上面一行 chip：随机 + 六个族；点族 = 每次进入在该族里抽
       · 下面一条横向场景带：49 张色卡（随机 + 48 套），点哪张钉哪张
     缩略图由 NGScene 用同一份色值直接出 inline 渐变，不请求图片。 */
  function atmosRowHTML() {
    if (!window.NGScene || !NGScene.LIST) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var pref = NGScene.pref();
    var cur = NGScene.currentObj();
    var fam = NGScene.FAMILIES.find(function (f) {
      return f.id === (cur && cur.fam);
    });
    var head = pref === 'auto' ? (isEn ? 'Random' : '随 机') + ' · ' + NGScene.label(cur.id, {
      en: isEn
    }) : NGScene.label(cur.id, {
      en: isEn
    });
    var famChips = NGScene.FAMILIES.map(function (f) {
      var on = pref === 'fam:' + f.id;
      return "<button type=\"button\" class=\"chip ".concat(on ? 'active' : '', "\"\n        data-act=\"pick-bg\" data-bg=\"fam:").concat(f.id, "\">").concat(isEn ? f.en : f.name, "</button>");
    }).join('');
    var cards = NGScene.LIST.map(function (sc) {
      var on = pref === sc.id;
      return "<button type=\"button\" class=\"bg-card ".concat(on ? 'on' : '', "\"\n        data-act=\"pick-scene\" data-scene=\"").concat(sc.id, "\" title=\"").concat(isEn ? sc.en : sc.n, "\">\n        <i style=\"--thumb:").concat(NGScene.thumb(sc), "\"></i><b>").concat(isEn ? sc.en : sc.n, "</b></button>");
    }).join('');
    return "\n      <div class=\"setting-row bg-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('moon-star'), "\u80CC \u666F</span>\n          <b>").concat(head).concat(fam ? " <i class=\"bg-meta\">\xB7 ".concat(isEn ? fam.en : fam.name, "</i>") : '', "</b>\n        </div>\n        <div class=\"setting-chips bg-chips\">\n          <button type=\"button\" class=\"chip ").concat(pref === 'auto' ? 'active' : '', "\"\n            data-act=\"pick-bg\" data-bg=\"auto\">").concat(isEn ? 'Random' : '随 机', "</button>\n          ").concat(famChips, "\n          <button type=\"button\" class=\"bg-reroll\" data-act=\"reroll-bg\">").concat(isEn ? 'Shuffle' : '换 一 套', "</button>\n        </div>\n        <div class=\"bg-strip\">\n          <button type=\"button\" class=\"bg-card bg-random ").concat(pref === 'auto' ? 'on' : '', "\"\n            data-act=\"pick-bg\" data-bg=\"auto\" title=\"").concat(isEn ? 'A different night each time' : '每次进入换一套', "\">\n            <i></i><b>").concat(isEn ? 'Random' : '随 机', "</b></button>\n          ").concat(cards, "\n        </div>\n        <p class=\"setting-note\">").concat(isEn ? '48 backdrops, drawn by the same shader. Random picks a new one every time you open the game (half of them follow the mood of the story you are in). Pick a family to stay in that weather, or a single card to pin it.' : '四十八套背景，同一套着色器画出来。选「随机」每次打开游戏换一套（其中一半会跟着当前故事的气质走）；点族名只在该族里抽，点色卡则钉死这一套。', "</p>\n      </div>");
  }

  /* v4.8 · 流光三档。氛围定颜色，流光定「动不动」——
     两件事分开，低端机可以只关流光、保留喜欢的配色。 */
  function flowRowHTML() {
    if (!window.NGAtmos || !NGAtmos.FLOWS) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var cur = NGAtmos.flowPref();
    return "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles'), "\u6D41 \u5149</span>\n          <b>").concat(NGAtmos.flowLabel(cur, {
      en: isEn
    }), "</b>\n        </div>\n        <div class=\"setting-chips flow-chips\">\n          ").concat(NGAtmos.FLOWS.map(function (f) {
      return "<button type=\"button\" class=\"chip ".concat(f.id === cur ? 'active' : '', "\"\n            data-act=\"pick-flow\" data-flow-id=\"").concat(f.id, "\">").concat(isEn ? f.en : f.name, "</button>");
    }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(isEn ? 'Slowly drifting light behind the title — three soft blooms and one sweeping band. Turn it off on older phones; the colours stay.' : '标题屏上缓慢漂移的光——三团柔光加一条扫过的光带。老机型卡就关掉，配色仍然保留。', "</p>\n      </div>");
  }

  /* v4.9.4 · 渲染路线（手机版 / 电脑版）
     ---------------------------------------------------------
     不是「性能开关」，是「两套画法」：
       手机版  同一套动效（雾漂/极光游/辉光呼吸/流光各自周期/逐字/星空），
               但去掉 blur、收面积、换等价混合模式、玻璃换静态 vibrancy
       电脑版  完整分层：blur + mix-blend-mode + backdrop-filter 全开
     两边的动效清单完全一致，差别只在 GPU 怎么合成。 */
  function renderRowHTML() {
    if (!window.NGRender || !NGRender.MODES) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var cur = NGRender.pref();
    var eff = NGRender.current();
    var autoName = eff === 'mobile' ? isEn ? 'Phone' : '手机版' : isEn ? 'Desktop' : '电脑版';

    /* v4.9.5 · 从「一行三个 chip」改成「两块方案卡」
       ---------------------------------------------------------
       原来的问题：三个 chip 并排，玩家看不出两档到底差在哪，
       更不知道「我这台手机能不能开电脑版」。现在把两条路线的
       内容各自列出来，性能好的手机直接点右边那张卡。
        左边的清单是**全量**：手机版一条动效都没少，列的正是它
       完整保留的东西；右边列的是电脑版多出来的三项硬渲染。 */
    var phoneItems = isEn ? ['Every animation, all of it', 'Blur-free soft edges', 'Static vibrancy glass'] : ['动效全开，一条不少', '渐变自柔边，不含 blur', '静态霜面玻璃'];
    var deskItems = isEn ? ['Same animations, plus', 'Gaussian blur 34~46px', 'screen / overlay blending', 'backdrop-filter glass'] : ['同样的动效，另加', '高斯模糊 34~46px', 'screen / overlay 混合', 'backdrop-filter 磨砂'];
    function card(id, title, sub, items, badge) {
      var on = cur === id;
      return "\n        <button type=\"button\" class=\"render-card ".concat(on ? 'on' : '', "\"\n                data-act=\"pick-render\" data-mode=\"").concat(id, "\">\n          <span class=\"rc-head\">\n            <b>").concat(title, "</b>\n            ").concat(badge ? "<em>".concat(badge, "</em>") : '', "\n          </span>\n          <span class=\"rc-sub\">").concat(sub, "</span>\n          <span class=\"rc-list\">\n            ").concat(items.map(function (t) {
        return "<i>".concat(t, "</i>");
      }).join(''), "\n          </span>\n          <span class=\"rc-pick\">").concat(on ? isEn ? 'IN USE' : '使 用 中' : eff === id ? isEn ? 'ACTIVE NOW' : '当 前 生 效' : isEn ? 'USE' : '用 这 个', "</span>\n        </button>");
    }
    return "\n      <div class=\"setting-row render-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('gauge'), "\u6E32 \u67D3 \u65B9 \u6848</span>\n          <b>").concat(cur === 'auto' ? isEn ? 'Auto · ' + autoName : '自动 · ' + autoName : cur === 'mobile' ? isEn ? 'Phone' : '手机版' : isEn ? 'Desktop' : '电脑版', "</b>\n        </div>\n        <div class=\"render-cards\">\n          ").concat(card('mobile', isEn ? 'Phone' : '手 机 版', isEn ? 'Same picture, cheaper drawing' : '同一幅画，换一种画法', phoneItems, eff === 'mobile' ? isEn ? 'ACTIVE' : '生效中' : ''), "\n          ").concat(card('cinema', isEn ? 'Desktop' : '电 脑 版', isEn ? 'Full render, if your GPU can take it' : '完整渲染，GPU 吃得住就开', deskItems, eff === 'cinema' ? isEn ? 'ACTIVE' : '生效中' : ''), "\n        </div>\n        <div class=\"render-auto\">\n          <button type=\"button\" class=\"chip ").concat(cur === 'auto' ? 'active' : '', "\"\n                  data-act=\"pick-render\" data-mode=\"auto\">").concat(isEn ? 'Auto' : '自 动', "</button>\n          <span>").concat(isEn ? 'Auto picks by device. Both cards above play every animation — the only difference is how the GPU composites them.' : '「自动」按设备挑。两张卡的动效完全一样，差别只在 GPU 怎么合成。', "</span>\n        </div>\n      </div>");
  }

  /* v4.7 · 磨砂玻璃三档。只影响卡片类的 backdrop-filter，
     存档轮盘故意不含（3D 滑动时每帧重算会掉帧）。 */
  function glassRowHTML() {
    if (!window.NGGlass || !NGGlass.LEVELS) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var cur = NGGlass.pref();
    var lv = NGGlass.LEVELS.filter(function (l) {
      return l.id === cur;
    })[0] || NGGlass.LEVELS[1];
    return "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles'), "\u73BB \u7483</span>\n          <b>").concat(NGGlass.label(cur, {
      en: isEn
    }), "</b>\n        </div>\n        <div class=\"setting-chips glass-chips\">\n          ").concat(NGGlass.LEVELS.map(function (l) {
      return "<button type=\"button\" class=\"chip ".concat(l.id === cur ? 'active' : '', "\"\n            data-act=\"pick-glass\" data-level=\"").concat(l.id, "\">").concat(isEn ? l.en : l.name, "</button>");
    }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(isEn ? 'Blurred glass behind cards and choices — ' + (lv.descEn || lv.desc) + '. Turn it off on older phones to save GPU time.' : '卡片与选项背后的背景模糊——' + lv.desc + '。老机型掉帧就关掉，关掉后不建合成层。', "</p>\n      </div>");
  }

  /* v4.7 · 八套预制字体。
     一张卡 = 样张（用它自己的字形画「夜莺 Aa」）+ 方案名 + 构成说明。
     样张的 font-family 由 css/fonts.css 里的 [data-font] 规则接管，
     这里只负责把 data-font 写在样张上。 */
  function fontPackRow() {
    if (!window.NGFonts || !NGFonts.PACKS) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var cur = NGFonts.pref();
    var curP = NGFonts.PACKS.filter(function (p) {
      return p.id === cur;
    })[0] || NGFonts.PACKS[0];
    var cards = NGFonts.PACKS.map(function (p) {
      return "\n        <button type=\"button\" class=\"font-card".concat(p.id === cur ? ' active' : '', "\"\n          data-act=\"pick-font\" data-font=\"").concat(p.id, "\" aria-pressed=\"").concat(p.id === cur ? 'true' : 'false', "\">\n          <span class=\"font-card__sample\" data-font=\"").concat(p.id, "\">\u591C\u83BA Aa</span>\n          <span class=\"font-card__meta\">\n            <b>").concat(isEn ? p.en : p.name, "</b>\n            <em>").concat(isEn ? p.toneEn + ' · ' + p.zhEn : p.tone + ' · ' + p.zh, "</em>\n          </span>\n        </button>");
    }).join('');
    return "\n      <div class=\"setting-row font-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('type'), "\u5B57 \u4F53</span>\n          <b>").concat(NGFonts.label(cur, {
      en: isEn
    }), "</b>\n        </div>\n        <div class=\"font-grid\">").concat(cards, "</div>\n        <p class=\"setting-note\">").concat(isEn ? 'Eight built-in pairings of a Chinese face with a matching Latin one. Switching is instant and saved per slot — ' + (curP.descEn || '') + '.' : '八套内置方案，每套是一款中文 + 一款配对的西文，换上去立刻生效，按存档分别记住。当前这套：' + curP.desc + '。', "</p>\n      </div>");
  }

  /* —— 各折叠体内容（原样搬运）—— */
  /* v4.9 · 背景亮度（暗 / 标准 / 亮）—— 直接回答「为什么我的背景这么黑」：
     与其替玩家决定一个值，不如把三档摆出来，选完立刻生效。 */
  var liftId = S.settings && S.settings.bgLift || 'std';
  var liftRow = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sun-moon'), "\u80CC \u666F \u4EAE \u5EA6</span>\n          <b>").concat({
    dim: '暗',
    std: '标 准',
    bright: '亮'
  }[liftId] || '标 准', "</b>\n        </div>\n        <div class=\"setting-chips setting-chips--3\">\n          ").concat([['dim', '暗'], ['std', '标 准'], ['bright', '亮']].map(function (_ref3) {
    var _ref4 = _slicedToArray(_ref3, 2),
      id = _ref4[0],
      nm = _ref4[1];
    return "<button type=\"button\" class=\"chip ".concat(id === liftId ? 'active' : '', "\"\n              data-act=\"pick-lift\" data-lift=\"").concat(id, "\">").concat(nm, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">\u53EA\u8C03\u5E95\u8272\u4E0E\u9762\u677F\u7684\u660E\u5EA6\uFF0C\u4E0D\u6539\u6587\u5B57\u989C\u8272\u3002\u5ACC\u9ED1\u5C31\u9009\u300C\u4EAE\u300D\uFF0C\u5ACC\u7070\u5C31\u9009\u300C\u6697\u300D\u3002</p>\n      </div>");

  /* v5.1 · 背景引擎（自动 / WebGL / 兼容）
     ---------------------------------------------------------
     这是「高版本内核一个方案、低版本内核一个方案」的手动入口：
       自动  —— WebGL2 可用且不是软件渲染 → WebGL；否则 CSS
       WebGL —— 强制尝试（失败自动回到 CSS，不会白屏）
       兼容  —— 强制原来的六层 CSS 氛围（老机器 / 排查用）
     两条路线的配色、动效构图完全一致，差别只在「谁来画」。 */
  function engineRowHTML() {
    if (!window.NGGL) return '';
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var cur = NGGL.pref();
    var info = NGGL.info();
    var on = !!info.active;
    var name = cur === 'off' ? isEn ? 'Compatible' : '兼 容' : cur === 'on' ? 'WebGL' : isEn ? 'Auto · ' + (on ? 'WebGL' : 'Compatible') : '自动 · ' + (on ? 'WebGL' : '兼 容');
    var reasonMap = {
      'no-webgl2': isEn ? 'no WebGL2' : '无 WebGL2',
      'kernel-low': isEn ? 'older engine' : '内核版本较低',
      'software': isEn ? 'software renderer' : '软件渲染',
      'low-cores': isEn ? 'few CPU cores' : 'CPU 核心较少',
      'shader': isEn ? 'shader failed' : '着色器失败',
      'context-lost': isEn ? 'context lost' : '上下文丢失',
      'slow': isEn ? 'too slow' : '性能不足',
      'init': isEn ? 'not ready' : '未初始化',
      'pref': isEn ? 'turned off' : '已手动关闭',
      'route': isEn ? 'desktop route' : '电脑路线',
      'mono': isEn ? 'mono mode' : '排查档'
    };
    var why = on ? '' : reasonMap[info.reason] || '';
    return "\n      <div class=\"setting-row engine-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('layers'), "\u80CC \u666F \u5F15 \u64CE</span>\n          <b>").concat(name).concat(why ? ' · ' + why : '', "</b>\n        </div>\n        <div class=\"setting-chips chips-3\">\n          ").concat([['auto', isEn ? 'Auto' : '自 动'], ['on', 'WebGL'], ['off', isEn ? 'Compat' : '兼 容']].map(function (_ref5) {
      var _ref6 = _slicedToArray(_ref5, 2),
        id = _ref6[0],
        label = _ref6[1];
      return "<button type=\"button\" class=\"chip ".concat(cur === id ? 'active' : '', "\"\n              data-act=\"pick-bg-engine\" data-engine=\"").concat(id, "\">").concat(label, "</button>");
    }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(window.NGRender && NGRender.current() === 'cinema' ? isEn ? 'The desktop route keeps the full layered renderer. Switch to Phone in Render pipeline to let WebGL take over.' : '电脑路线固定完整分层渲染；在「渲染方案」切到手机版后，WebGL 背景才会接管。' : isEn ? 'High-version engines draw the whole backdrop in one WebGL2 canvas — fewer layers, steadier frames, no flicker. Older engines keep the CSS layers. Both look the same; this only changes who draws them.' : '高版本内核用一张 WebGL2 画布画完整背景（层数更少、帧率更稳、不闪）；低版本内核继续用 CSS 氛围层。两边的配色与动效构图完全一致，只是「谁来画」不同。', "</p>\n      </div>");
  }

  /* v15 · 防闪稳帧护航设置卡（彻底解决低性能设备闪屏与掉帧抖动） */
  function stableRowHTML() {
    var isEn = !!(window.NGI18N && NGI18N.locale === 'en-US');
    var stPref = window.NGStable && NGStable.pref ? NGStable.pref() : 'auto';
    var stOn = window.NGStable && NGStable.active ? NGStable.active() : false;
    var lowHw = window.NGStable && NGStable.isLowSpec ? NGStable.isLowSpec() : false;
    var opts = [['auto', isEn ? 'Auto Guard' : '自动护航'], ['on', isEn ? 'Max Stability' : '强力防闪'], ['off', isEn ? 'Full Visuals' : '完整画质']];
    var badge = stPref === 'on' ? isEn ? 'Active · Max Stability' : '生效中 · 强力防闪' : stPref === 'off' ? isEn ? 'Full Visuals' : '完整画质' : stOn ? isEn ? 'Auto · Guard Active' : '自动 · 已开启防闪' : isEn ? 'Auto · Smooth' : '自动 · 流畅';
    return "\n      <div class=\"setting-row ngset-stable-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('gauge')).concat(isEn ? 'Anti-Flicker & Stability' : '防闪稳帧护航', "</span>\n          <b>").concat(badge, "</b>\n        </div>\n        <div class=\"setting-chips setting-chips--3\">\n          ").concat(opts.map(function (_ref7) {
      var _ref8 = _slicedToArray(_ref7, 2),
        id = _ref8[0],
        label = _ref8[1];
      return "<button type=\"button\" class=\"chip ".concat(stPref === id ? 'active' : '', "\"\n            data-act=\"pick-stable\" data-stable=\"").concat(id, "\">").concat(label, "</button>");
    }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(isEn ? 'Stops screen flashes and frame drops on older phones, WebViews, and integrated GPUs by removing full-screen blur/mix-blend readbacks, capping background canvas to 25fps (DPR 1x), and latching low-FPS protection without oscillation.' + (lowHw ? ' (Low-spec / WebView detected)' : '') : '针对低性能手机、老旧电脑与 WebView 专项优化：移除全屏高斯模糊与混合模式读回、星空限频 25fps 与 1× 自适应分辨率、面板覆盖时暂停背后图层，并用滞回防抖锁定保护，避免低帧反复闪屏。' + (lowHw ? '（已检测到轻量/WebView 设备）' : ''), "</p>\n      </div>");
  }
  var screenInner = stableRowHTML() + renderRowHTML() + engineRowHTML() + motionRow + glassRowHTML() + liftRow + warmRow + flowRowHTML() + atmosRowHTML() + immRow + swatchesHTML + (bgLayers.length ? "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles'), "\u5149 \u5F71 \u5C42</span>\n          <b>").concat(bgPct, "%</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(bgLayers.map(function (l) {
    return "<button type=\"button\" class=\"chip ".concat(l.on ? 'active' : '', "\"\n            data-act=\"toggle-bg\" data-layer=\"").concat(l.id, "\">").concat(l.name, "</button>");
  }).join(''), "\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"bgRange\"\n          min=\"30\" max=\"140\" step=\"5\" value=\"").concat(Math.min(140, Math.max(30, bgPct)), "\" style=\"margin-top:16px\">\n        <p class=\"setting-note\">\u9010\u5C42\u5F00\u5173\u80CC\u666F\u5149\u6548\uFF1B\u6ED1\u5757\u8C03\u6574\u4F53\u6D53\u6DE1\u3002\u6BCF\u5C42\u9ED8\u8BA4\u503C\u6765\u81EA\u5F53\u524D\u4E3B\u9898\u3002</p>\n        <button class=\"btn small\" data-act=\"reset-bg\" style=\"width:100%;margin-top:12px;opacity:.85\">\n          \u6062 \u590D \u4E3B \u9898 \u9ED8 \u8BA4\n        </button>\n      </div>") : '');

  /* v4.8 · 文字区的英文分支。选项样式九套各自带 en / descEn，
     不再让英文界面读到中文说明。 */
  var isEnText = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var textInner = "\n      ".concat(fontPackRow(), "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u6253 \u5B57 \u65B9 \u6848</span>\n          <b>").concat(pk.name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(TYPING_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === presetId ? 'active' : '', "\"\n            data-act=\"pick-typing\" data-preset=\"").concat(id, "\">").concat(TYPING_PRESETS[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(pk.desc, "</p>\n      </div>\n      ").concat(pk.instant ? '' : "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u6587 \u5B57 \u901F \u5EA6</span>\n          <b>".concat(speedPct, "%</b>\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"speedRange\"\n          min=\"15\" max=\"100\" step=\"1\" value=\"").concat(slider, "\">\n        <p class=\"setting-note\">\u5728\u6240\u9009\u65B9\u6848\u7684\u57FA\u7840\u4E0A\uFF0C\u5FAE\u8C03\u6BCF\u4E2A\u5B57\u7684\u95F4\u9694\u3002</p>\n      </div>"), "\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('feather'), "\u8F93 \u51FA \u5F15 \u64CE</span>\n          <b>").concat(ENGINE_TABLE[engId].name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(ENGINE_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === engId ? 'active' : '', "\"\n            data-act=\"pick-engine\" data-engine=\"").concat(id, "\">").concat(ENGINE_TABLE[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(ENGINE_TABLE[engId].desc).concat(engId === 'typeit' && !typeitReady() ? '（ 没 找 到 js/vendor/typeit.umd.js ， 已 自 动 退 回 原 生 ）' : '', "</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u9010 \u5B57 \u52A8 \u6548</span>\n          <b>").concat(TW_EFFECTS[twId].name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(TW_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === twId ? 'active' : '', "\"\n            data-act=\"pick-tw\" data-tw=\"").concat(id, "\">").concat(TW_EFFECTS[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(TW_EFFECTS[twId].desc, "</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('layers'), "\u9009 \u9879 \u6837 \u5F0F</span>\n          <b>").concat(isEnText ? CHOICE_STYLES[choiceStyle()].en : CHOICE_STYLES[choiceStyle()].name, "</b>\n        </div>\n        <div class=\"setting-chips choice-chips\">\n          ").concat(CHOICE_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === choiceStyle() ? 'active' : '', "\"\n            data-act=\"pick-choice\" data-choice=\"").concat(id, "\">").concat(isEnText ? CHOICE_STYLES[id].en : CHOICE_STYLES[id].name, "</button>");
  }).join(''), "\n        </div>\n        <div class=\"choice-demo\">\n          <span class=\"choice-demo-label\">\u9884 \u89C8 \xB7 \u4F1A \u53D8 \u6210 \u8FD9 \u6837</span>\n          <button type=\"button\" class=\"choice\" data-cn=\"\u4E00\" data-n=\"1\">\u5728 \u7A97 \u8FB9 \u518D \u7AD9 \u4E00 \u4F1A \u513F</button>\n          <button type=\"button\" class=\"choice\" data-cn=\"\u4E8C\" data-n=\"2\">\u628A \u706F \u5173 \u6389</button>\n        </div>\n        <p class=\"setting-note\">").concat(isEnText ? CHOICE_STYLES[choiceStyle()].descEn : CHOICE_STYLES[choiceStyle()].desc, "</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('text-cursor'), "\u5149 \u6807</span>\n          <b>").concat(CURSOR_STYLES[curId].name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(CURSOR_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === curId ? 'active' : '', "\"\n            data-act=\"pick-cursor\" data-cursor=\"").concat(id, "\">").concat(CURSOR_STYLES[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(CURSOR_STYLES[curId].desc, "</p>\n      </div>");
  var readInner = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('grip-vertical'), "\u6BCF \u5C4F \u884C \u6570</span>\n          <b>").concat(linesId > 0 ? linesId + ' 行' : '不 限', "</b>\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"linesRange\"\n          min=\"0\" max=\"14\" step=\"1\" value=\"").concat(linesId, "\">\n        <p class=\"setting-note\">\u4E00\u5C4F\u6700\u591A\u663E\u793A\u51E0\u884C\u3002\u5230\u8FBE\u884C\u6570\u540E\u6B63\u6587\u81EA\u52A8\u5411\u4E0B\u6EDA\u52A8\uFF1A\n          \u8F93\u51FA\u4E00\u53E5 \u2192 \u5F80\u4E0B\u6EDA \u2192 \u518D\u8F93\u51FA\u4E00\u53E5\u3002\u62C9\u5230 0 = \u4E0D\u9650\u884C\u6570\uFF0C\u53EA\u505A\u8DDF\u968F\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('repeat'), "\u7FFB \u9875 \u65B9 \u5F0F</span>\n          <b>").concat(PAGE_MODES[pmId].name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(PAGE_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === pmId ? 'active' : '', "\"\n            data-act=\"pick-pagemode\" data-mode=\"").concat(id, "\">").concat(PAGE_MODES[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(PAGE_MODES[pmId].desc, "</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u788E \u5B57 \u6D88 \u6563</span>\n          <b>").concat(shatterOn_ ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(shatterOn_ ? '' : 'active', "\"\n            data-act=\"toggle-shatter\" data-shatter=\"off\">\u5173</button>\n          <button type=\"button\" class=\"chip ").concat(shatterOn_ ? 'active' : '', "\"\n            data-act=\"toggle-shatter\" data-shatter=\"on\">\u5F00</button>\n        </div>\n        <p class=\"setting-note\">\u9AD8\u9636\u7279\u6548\uFF0C\u9700\u624B\u52A8\u5F00\u542F\uFF1A\u884C\u5B57\u6EDA\u51FA\u89C6\u7A97\u65F6\u4F1A\u788E\u6210\u7C92\u5B50\u98DE\u6563\u6D88\u5931\uFF0C\u800C\u4E0D\u662F\u5355\u7EAF\u6DE1\u51FA\u3002\u4EC5\u5728\u8FD9\u4E00\u4E2A\u8BBE\u7F6E\u91CC\u63D0\u4F9B\uFF0C\u4E0D\u4F1A\u51FA\u73B0\u5728\u65B0\u624B\u5F15\u5BFC\u4E2D\uFF1B\u8BBE\u5907\u5403\u529B\u6216\u5F00\u542F\u4E86\u300C\u51CF\u5C11\u52A8\u6001\u300D\u65F6\u4F1A\u81EA\u52A8\u9000\u56DE\u6DE1\u51FA\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('text-cursor'), "\u81EA \u52A8 \u8DDF \u968F</span>\n          <b>").concat(followOn ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(followOn ? 'active' : '', "\"\n            data-act=\"toggle-follow\" data-follow=\"on\">\u5F00</button>\n          <button type=\"button\" class=\"chip ").concat(followOn ? '' : 'active', "\"\n            data-act=\"toggle-follow\" data-follow=\"off\">\u5173</button>\n        </div>\n        <div class=\"setting-range-pair\">\n          <div class=\"pair\"><span>\u4F4D \u7F6E ").concat(Math.round(faId * 100), "%</span>\n            <input type=\"range\" class=\"setting-slider\" id=\"followAtRange\"\n              min=\"25\" max=\"85\" step=\"1\" value=\"").concat(Math.round(faId * 100), "\"></div>\n          <div class=\"pair\"><span>\u901F \u5EA6 ").concat(fsId.toFixed(2), "s</span>\n            <input type=\"range\" class=\"setting-slider\" id=\"followSpeedRange\"\n              min=\"10\" max=\"100\" step=\"5\" value=\"").concat(Math.round(fsId * 100), "\"></div>\n        </div>\n        <p class=\"setting-note\">\u4F4D\u7F6E = \u6B63\u5728\u5199\u7684\u90A3\u4E00\u884C\u505C\u5728\u7A97\u53E3\u7684\u54EA\u91CC\uFF08\u8D8A\u5C0F\u8D8A\u9760\u4E0A\uFF0C\u80FD\u63D0\u524D\u770B\u5230\u4E0B\u6587\uFF09\uFF1B\n          \u901F\u5EA6 = \u6BCF\u6B21\u6EDA\u52A8\u7528\u591A\u4E45\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('layers'), "\u9009 \u9879 \u680F</span>\n          <b>").concat(dockOn ? '固 定 底 栏' : '文 中 流', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(dockOn ? 'active' : '', "\"\n            data-act=\"pick-dock\" data-dock=\"dock\">\u56FA \u5B9A \u5E95 \u680F</button>\n          <button type=\"button\" class=\"chip ").concat(dockOn ? '' : 'active', "\"\n            data-act=\"pick-dock\" data-dock=\"inline\">\u6587 \u4E2D \u6D41</button>\n        </div>\n        <p class=\"setting-note\">\u56FA\u5B9A\u5E95\u680F\uFF1A\u9009\u9879\u8D34\u5728\u5C4F\u5E55\u4E0B\u6CBF\uFF0C<b style=\"color:var(--gold);font-weight:400\">\u5168\u90E8\u6587\u5B57\u8F93\u51FA\u5B8C\u4E4B\u540E</b>\u624D\u6ED1\u4E0A\u6765\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('type'), "\u9605 \u8BFB \u5B57 \u53F7</span>\n          <b>").concat(Math.round(rsId * 100), "%</b>\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"readScaleRange\"\n          min=\"85\" max=\"135\" step=\"5\" value=\"").concat(Math.round(rsId * 100), "\">\n        <p class=\"setting-note\">\u5728\u4E3B\u9898\u6392\u7248\u7684\u57FA\u7840\u4E0A\u6574\u4F53\u7F29\u653E\u6B63\u6587\u5B57\u53F7\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('grip-vertical'), "\u9605 \u8BFB \u884C \u8DDD</span>\n          <b>").concat(rlId.toFixed(2), "</b>\n        </div>\n        <input type=\"range\" class=\"setting-slider\" id=\"readLineRange\"\n          min=\"160\" max=\"260\" step=\"5\" value=\"").concat(Math.round(rlId * 100), "\">\n        <p class=\"setting-note\">\u884C\u4E0E\u884C\u4E4B\u95F4\u7684\u8DDD\u79BB\uFF1B\u8D8A\u5927\u8D8A\u677E\uFF0C\u591C\u91CC\u8BFB\u5F97\u6162\u4E00\u4E9B\u3002</p>\n      </div>\n\n      <!-- v2.2 \xB7 \u81EA\u52A8\u9605\u8BFB\uFF1A\u4E09\u6863\u505C\u7559\u901F\u5EA6 + HUD \u6307\u793A + A \u952E -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON(autoAdvanceOn() ? 'pause' : 'play'), "\u81EA \u52A8 \u9605 \u8BFB</span>\n          <b>").concat(autoAdvanceOn() ? '已 开 启 · ' + AUTO_SPEED[autoSpeedId()].name + ' 速' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-auto\"\n          style=\"width:100%;").concat(autoAdvanceOn() ? '' : 'opacity:.65', "\">\n          ").concat(autoAdvanceOn() ? '关 闭 自 动 阅 读' : '开 启 自 动 阅 读', "\n        </button>\n        <div class=\"setting-chips chips-3\" style=\"margin-top:12px\">\n          ").concat(AUTO_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip has-hint ".concat(id === autoSpeedId() ? 'active' : '', "\"\n            data-act=\"pick-auto-speed\" data-speed=\"").concat(id, "\">").concat(AUTO_SPEED[id].name, "<em>").concat(AUTO_SPEED[id].hint, "</em></button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">\u53EA\u5728\u300C\u5F53\u524D\u53EA\u6709\u4E00\u4E2A\u53BB\u5904\u300D\u65F6\u81EA\u52A8\u5F80\u524D\u8D70\uFF1A\u5B57\u6253\u5B8C\u4E4B\u540E\u624D\u5F00\u59CB\u8BA1\u65F6\uFF0C\n          \u65F6\u957F\u6309\u672C\u6BB5\u5B57\u6570\u6E29\u548C\u52A0\u6743\u3002<b style=\"color:var(--gold);font-weight:400\">\u591A\u9009 / \u7ED3\u5C40 / \u9762\u677F / \u56DE\u770B / \u6C89\u6D78\u90FD\u4F1A\u81EA\u52A8\u505C\u4E0B</b>\uFF0C\n          \u56DE\u5230\u6B63\u6587\u6309\u5269\u4F59\u65F6\u95F4\u7EED\u4E0A\u3002\u5FEB\u6377\u952E A\uFF1BHUD \u53F3\u4FA7\u4E5F\u6709\u540C\u4E00\u679A\u6309\u94AE\uFF08\u64AD\u653E / \u6682\u505C\uFF09\u3002</p>\n      </div>\n\n      <!-- v1.9 \xB7 \u2461\uFF1A\u8BB0\u5FC6\u892A\u8272\uFF08\u91CD\u8BFB\u540C\u4E00\u6BB5 \u2192 \u5B57\u53D8\u91CD\u3001\u6807\u70B9\u5148\u6D88\u5931\uFF1B\u5173\u6389 = \u6C38\u8FDC\u9996\u8BFB\u6837\u5F0F\uFF09 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('repeat'), "\u8BB0 \u5FC6 \u892A \u8272</span>\n          <b>").concat(rereadFxOn() ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-reread\"\n          style=\"width:100%;").concat(rereadFxOn() ? '' : 'opacity:.65', "\">\n          ").concat(rereadFxOn() ? '关 闭 记 忆 褪 色' : '开 启 记 忆 褪 色', "\n        </button>\n        <p class=\"setting-note\">\u540C\u4E00\u6BB5\u91CD\u65B0\u8BFB\u5230\u7B2C 2 \u904D\uFF1A\u5B57\u4F1A\u53D8\u91CD\uFF0C\u6807\u70B9\u5148\u6DE1\u4E0B\u53BB\uFF1B\n          \u7B2C 3 \u904D\uFF1A\u6807\u70B9\u4E0D\u89C1\uFF0C\u6574\u6BB5\u591A\u4E00\u9053\u5F88\u6DE1\u7684\u4E0B\u5212\u7EBF\u3002\u5173\u6389\u5C31\u662F\u300C\u6C38\u8FDC\u662F\u7B2C\u4E00\u6B21\u8BFB\u7684\u6837\u5B50\u300D\u3002</p>\n      </div>\n\n      <!-- v1.9d \xB7 \u5E73\u6ED1\u6EDA\u52A8\uFF08Lenis\uFF0C\u672C\u5730 js/vendor/lenis.min.js\uFF09\n           \u5173\u6389 = \u7ACB\u523B\u56DE\u5230\u7CFB\u7EDF\u539F\u751F\u6EDA\u52A8\uFF1B\u89E6\u6478\u8BBE\u5907\u4E0E\u300C\u51CF\u5C11\u52A8\u6001\u300D\u4E0B\u672C\u6765\u5C31\u4E0D\u63A5\u7BA1 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('grip-vertical'), "\u5E73 \u6ED1 \u6EDA \u52A8</span>\n          <b>").concat(smoothScrollOn() ? lenisReady() ? '已 开 启' : '库 缺 省 · 原 生' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-smooth\"\n          style=\"width:100%;").concat(smoothScrollOn() ? '' : 'opacity:.65', "\">\n          ").concat(smoothScrollOn() ? '关 闭 平 滑 滚 动' : '开 启 平 滑 滚 动', "\n        </button>\n        <p class=\"setting-note\">\u7ED9\u6B63\u6587\u9605\u8BFB\u533A\u52A0\u4E00\u5C42\u60EF\u6027\uFF1A\u6EDA\u8F6E\u505C\u4E0B\u540E\u8FD8\u4F1A\u81EA\u5DF1\u6ED1\u4E00\u5C0F\u6BB5\uFF0C\u8BFB\u957F\u53E5\u65F6\u4E0D\u5BB9\u6613\u4E00\u987F\u4E00\u987F\u3002\n          \u6253\u5B57\u4E0E\u81EA\u52A8\u8DDF\u968F\u671F\u95F4\u5B83\u4F1A\u8BA9\u4F4D\uFF0C\u4E0D\u4F1A\u548C\u8DDF\u7740\u5B57\u8D70\u7684\u6EDA\u52A8\u6253\u67B6\uFF1B\u5173\u6389\u5C31\u662F\u7CFB\u7EDF\u81EA\u5DF1\u7684\u6EDA\u52A8\u3002</p>\n      </div>");

  /* —— 音效分区：sfxSectionHTML() 整体塞进来（v1.6 起小标题已由折叠头取代）—— */
  var sfxInner = sfxSectionHTML();
  var feelInner = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u6253 \u5B57 \u9707 \u52A8</span>\n          <b>".concat(vibOn ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-vibrate\"\n          style=\"width:100%;").concat(vibOn ? '' : 'opacity:.65', "\">\n          ").concat(vibOn ? '关 闭 震 动' : '开 启 震 动', "\n        </button>\n      </div>\n      ").concat(vibOn ? "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u9707 \u52A8 \u65B9 \u5F0F</span>\n          <b>".concat(vibPk.name, "</b>\n        </div>\n        <div class=\"setting-chips\">\n          ").concat(VIB_ORDER.map(function (id) {
    return "<button type=\"button\" class=\"chip ".concat(id === vibId ? 'active' : '', "\"\n            data-act=\"pick-vib\" data-vib=\"").concat(id, "\">").concat(VIB_PRESETS[id].name, "</button>");
  }).join(''), "\n        </div>\n        <p class=\"setting-note\">").concat(vibPk.desc, "</p>\n      </div>") : '', "\n  ");

  /* v10.1 · 已弃用的雨夜主题：只在这里留一个入口（常规色板已移除）。
     老存档选过它仍然生效；关掉就回到故事的默认主题。 */
  var v10On = currentThemeId === 'v10' && !!(CFG.themes && CFG.themes.v10);
  var v10OffId = defaultVisibleThemeId();
  var v10OffName = (resolveTheme(v10OffId) || {}).name || v10OffId;

  /* =========================================================
     v7.4 · 实 验 功 能（独立一区）
     ---------------------------------------------------------
     这些开关以前散在「触感」里，模型下载按钮还藏在信箱面板内部 ——
     玩家找不到、也不知道自己在下载什么。现在统一收到这里：
     一个区、一句人话、进度条在按钮上面。
     v10.1 · 雨夜焕新主题从常规色板移到这里，并标注「已弃用」。
     ========================================================= */
  var expInner = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles'), "\u8BED \u4E49 \u7406 \u89E3 \xB7 \u4E2D \u6587 \u6A21 \u578B</span>\n          <b data-llm-state>").concat(window.NGLlm ? NGLlm.label() : '离线引擎', "</b>\n        </div>\n        ").concat(typeof llmModelHTML === 'function' ? llmModelHTML() : '', "\n        <p class=\"setting-note\">\u7EA6 24MB\uFF0C\u53EA\u4E0B\u4E00\u6B21\uFF0C\u4E4B\u540E\u7F13\u5B58\u5728\u672C\u673A\u3002\u5B83\u4E0D\u5199\u6545\u4E8B\u3001\u4E0D\u8054\u7F51\uFF0C\u53EA\u505A\u4E00\u4EF6\u4E8B\uFF1A\u628A\u4F60\u7684\u90A3\u53E5\u8BDD\u653E\u8FDB\u8BED\u4E49\u7A7A\u95F4\uFF0C\u5224\u65AD\u5B83\u66F4\u50CF\u300C\u7D2F\u300D\u300C\u59D4\u5C48\u300D\u8FD8\u662F\u300C\u53EA\u662F\u968F\u53E3\u4E00\u8BF4\u300D\u3002\u6A21\u578B\u6309\u5F53\u524D\u6545\u4E8B\u7684\u53E3\u543B\u56DE\u4FE1\u2014\u2014\u4F60\u5728\u300A\u672B\u73ED\u8F66\u300B\u91CC\uFF0C\u5B83\u5C31\u8BF4\u7AD9\u53F0\u4E0A\u7684\u8BDD\u3002\u52A0\u8F7D\u65F6\u770B\u4E0D\u5230\u8FDB\u5EA6\u662F\u6700\u96BE\u53D7\u7684\uFF0C\u6240\u4EE5\u8FD9\u91CC\u628A\u6BCF\u4E00\u6BB5\u90FD\u5199\u51FA\u6765\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u591C \u83BA \u7684 \u8033 \u6735</span>\n          <b>").concat(S.settings.llmOn ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(S.settings.llmOn ? 'active' : '', "\"\n            data-act=\"toggle-llm\" data-llm=\"on\">\u5F00</button>\n          <button type=\"button\" class=\"chip ").concat(S.settings.llmOn ? '' : 'active', "\"\n            data-act=\"toggle-llm\" data-llm=\"off\">\u5173</button>\n          ").concat(S.settings.llmOn ? "<button type=\"button\" class=\"chip\" data-act=\"letter\">\u4FE1 \u7BB1</button>" : '', "\n        </div>\n        <p class=\"setting-note\">\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u542F\u540E\uFF0C\u8FD9\u4E00\u533A\u4F1A\u591A\u51FA\u4E00\u679A\u300C\u4FE1\u7BB1\u300D\uFF08\u4F60\u5199\u4E00\u53E5\uFF0C\u5B83\u56DE\u4E00\u53E5\uFF09\u3002\u7ED3\u5C40\u9875\u672B\u5C3E\u7684\u6CE8\u811A\u662F\u7559\u7ED9\u81EA\u5DF1\u7684\u8BDD\uFF0C\u59CB\u7EC8\u80FD\u5199\uFF1B\u8FD9\u4E2A\u5F00\u5173\u53EA\u51B3\u5B9A\u591C\u83BA\u56DE\u4E0D\u56DE\u3001\u4EE5\u53CA\u56DE\u5F97\u591A\u51C6\u3002\u6CA1\u6709\u6A21\u578B\u65F6\u7528\u5173\u952E\u8BCD\u56DE\u5E94\uFF0C\u88C5\u4E0A\u4E0A\u9762\u7684\u6A21\u578B\u624D\u771F\u7684\u6309\u610F\u601D\u56DE\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u8BFB \u5FC3 \u6A21 \u5F0F</span>\n          <b>").concat(S.settings.mindRead ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(S.settings.mindRead ? 'active' : '', "\"\n            data-act=\"toggle-mindread\" data-mindread=\"on\">\u5F00</button>\n          <button type=\"button\" class=\"chip ").concat(S.settings.mindRead ? '' : 'active', "\"\n            data-act=\"toggle-mindread\" data-mindread=\"off\">\u5173</button>\n        </div>\n        <p class=\"setting-note\">\u5B9E\u9A8C\u529F\u80FD\uFF0C\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u542F\u540E\u53EA\u8BFB\u4F60\u7684\u9F20\u6807/\u89E6\u6478\u64CD\u4F5C\u8282\u594F\uFF08\u5FEB\u6162\u3001\u6296\u52A8\u3001\u8FDE\u70B9\u3001\u6765\u56DE\u6EDA\u52A8\uFF09\uFF0C\u4E0D\u8BFB\u6587\u5B57\u3001\u4E0D\u8054\u7F51\u3001\u4EC0\u4E48\u90FD\u4E0D\u4F1A\u4E0A\u4F20\u3002\u5B83\u4F1A\u5728\u4F60\u6025\u8E81\u65F6\u6084\u6084\u52A0\u5FEB\u6253\u5B57\u3001\u5728\u9009\u62E9\u72B9\u8C6B\u65F6\u8F7B\u4EAE\u9009\u9879\u3001\u79BB\u5F00\u65F6\u81EA\u52A8\u5B58\u6863\uFF1B\u6B63\u6587\u9605\u8BFB\u65F6\u5B8C\u5168\u4E0D\u4ECB\u5165\u3002\u684C\u9762\u7AEF\u6548\u679C\u6700\u597D\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u9605 \u8BFB \u8282 \u594F</span>\n          <b>").concat(S.settings.paceAdapt !== false ? '自 适 应' : '固 定', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(S.settings.paceAdapt !== false ? 'active' : '', "\"\n            data-act=\"toggle-pace\" data-pace=\"on\">\u81EA\u9002\u5E94</button>\n          <button type=\"button\" class=\"chip ").concat(S.settings.paceAdapt === false ? 'active' : '', "\"\n            data-act=\"toggle-pace\" data-pace=\"off\">\u56FA\u5B9A</button>\n        </div>\n        <p class=\"setting-note\">\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u4E86\u4E4B\u540E\uFF0C\u5B83\u4F1A\u770B\u4F60\u8BFB\u5B57\u7684\u8282\u594F\uFF1A\u603B\u70B9\u6389\u9010\u5B57\u52A8\u753B\u5C31\u6084\u6084\u63D0\u901F\u3001\u603B\u5F80\u56DE\u7FFB\u5C31\u653E\u6162\u4E00\u70B9\uFF1B\u53EA\u5728\u6B63\u6587\u6253\u5B57\u65F6\u751F\u6548\uFF0C\u8303\u56F4\u5F88\u6E29\u548C\uFF0C\u4E0D\u4F1A\u6539\u52A8\u6545\u4E8B\u3002\u60F3\u5B8C\u5168\u6309\u81EA\u5DF1\u8BBE\u7684\u901F\u5EA6\u8BFB\uFF0C\u9009\u300C\u56FA\u5B9A\u300D\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u7ED3 \u5C40 \u56DE \u58F0</span>\n          <b>").concat(S.settings.endingEcho !== false ? '已 开 启' : '已 关 闭', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(S.settings.endingEcho !== false ? 'active' : '', "\"\n            data-act=\"toggle-echo\" data-echo=\"on\">\u5F00</button>\n          <button type=\"button\" class=\"chip ").concat(S.settings.endingEcho === false ? 'active' : '', "\"\n            data-act=\"toggle-echo\" data-echo=\"off\">\u5173</button>\n        </div>\n        <p class=\"setting-note\">\u9ED8\u8BA4\u5173\u95ED\u3002\u5F00\u4E86\u4E4B\u540E\uFF0C\u8D70\u5B8C\u4E00\u6761\u7EBF\u3001\u62B5\u8FBE\u7ED3\u5C40\u65F6\uFF0C\u591C\u83BA\u4F1A\u6309\u4F60\u8FD9\u4E00\u8D9F\u7684\u771F\u5B9E\u8DB3\u8FF9\uFF08\u8D70\u8FC7\u591A\u5C11\u8282\u70B9\u3001\u62FE\u8D77\u51E0\u6761\u7EBF\u7D22\u3001\u7F81\u7ECA\u3001\u662F\u5426\u7B2C\u4E00\u6B21\u5230\u8FD9\u91CC\uFF09\u5199\u4E00\u6BB5\u8BDD\uFF0C\u653E\u5728\u7ED3\u5C40\u9875\u91CC\u3002\u5B8C\u5168\u79BB\u7EBF\u751F\u6210\uFF0C\u96F6\u4E0B\u8F7D\u3001\u4E0D\u8054\u7F51\u3002</p>\n      </div>\n\n      <!-- v10.1 \xB7 \u96E8\u591C\u7115\u65B0\uFF1A\u5DF2\u5F03\u7528\u7684\u5B9E\u9A8C\u4E3B\u9898\uFF0C\u5E38\u89C4\u4E3B\u9898\u8272\u677F\u91CC\u4E0D\u518D\u51FA\u73B0 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('moon-star'), "\u96E8 \u591C \u7115 \u65B0 <em class=\"set-deprecated\">\u5DF2 \u5F03 \u7528</em></span>\n          <b>").concat(v10On ? '实 验 中' : '未 启 用', "</b>\n        </div>\n        <div class=\"setting-chips\">\n          <button type=\"button\" class=\"chip ").concat(v10On ? 'active' : '', "\"\n            data-act=\"pick-theme\" data-theme=\"v10\">\u542F \u7528</button>\n          <button type=\"button\" class=\"chip ").concat(v10On ? '' : 'active', "\"\n            data-act=\"pick-theme\" data-theme=\"").concat(v10OffId, "\">\u5173 \u95ED \xB7 \u56DE ").concat(v10OffName, "</button>\n        </div>\n        <p class=\"setting-note\">\u5B9E\u9A8C\u4E3B\u9898\uFF0C\u5DF2\u5F03\u7528\uFF1A\u4E00\u5957\u5E26\u96E8\u7A97\u9996\u9875\u7684\u53CC\u8272\u96E8\u591C\u5E03\u5C40\uFF0C\u66FE\u4F5C\u4E3A\u72EC\u7ACB\u4E3B\u9898\u53D1\u5E03\u3002\u5B83\u4E0D\u518D\u66F4\u65B0\uFF0C\u4E5F\u4E0D\u5728\u300C\u753B\u9762 \u203A \u4E3B\u9898\u300D\u91CC\u51FA\u73B0\uFF0C\u53EA\u7ED9\u5F53\u521D\u9009\u8FC7\u5B83\u7684\u5B58\u6863\u7559\u4E00\u4E2A\u5165\u53E3\u3002\u5173\u6389\u540E\u56DE\u5230\u300C").concat(v10OffName, "\u300D\uFF0C\u5267\u60C5\u3001\u5B58\u6863\u4E0E\u6210\u5C31\u90FD\u4E0D\u53D7\u5F71\u54CD\u3002</p>\n      </div>");
  var sysInner = "\n      <!-- v4.4 \xB7 \u8BED\u8A00\uFF1A\u653E\u5728\u300C\u7CFB\u7EDF\u300D\u7B2C\u4E00\u884C \u2014\u2014 \u6362\u8BED\u8A00\u4F1A\u6574\u5C4F\u91CD\u7ED8\uFF0C\n           \u8FD9\u4E00\u884C\u672C\u8EAB\u4E5F\u4F1A\u8DDF\u7740\u6362\u6210\u65B0\u8BED\u8A00\uFF0C\u4E0D\u4F1A\u6709\u534A\u622A\u4E2D\u6587\u534A\u622A\u82F1\u6587 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('languages'), "\u754C \u9762 \u8BED \u8A00</span>\n          <b>").concat(window.NGI18N ? NGI18N.name : '中文', "</b>\n        </div>\n        <div class=\"lang-seg\">\n          <button type=\"button\" class=\"btn small ").concat(!window.NGI18N || NGI18N.locale === 'zh-CN' ? 'on' : '', "\"\n            data-act=\"lang-set\" data-lang=\"zh-CN\" aria-pressed=\"").concat(!window.NGI18N || NGI18N.locale === 'zh-CN' ? 'true' : 'false', "\">\u4E2D \u6587</button>\n          <button type=\"button\" class=\"btn small ").concat(window.NGI18N && NGI18N.locale === 'en-US' ? 'on' : '', "\"\n            data-act=\"lang-set\" data-lang=\"en-US\" aria-pressed=\"").concat(window.NGI18N && NGI18N.locale === 'en-US' ? 'true' : 'false', "\">English</button>\n        </div>\n        <p class=\"setting-note\">\u754C\u9762\u4E0E\u6545\u4E8B\u6587\u672C\u7684\u8BED\u8A00\u3002\u5207\u6362\u4F1A\u7ACB\u523B\u91CD\u7ED8\uFF0C\u8FDB\u5EA6\u4E0E\u8BBE\u7F6E\u90FD\u4FDD\u7559\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u6717 \u8BFB</span>\n          <b>").concat(ttsOk ? ttsEnabled ? '已 开 启' : '已 关 闭' : '不 支 持', "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"toggle-tts\"\n          style=\"width:100%;").concat(ttsEnabled ? '' : 'opacity:.65', "\">\n          ").concat(ttsEnabled ? '关 闭 朗 读' : '开 启 朗 读', "\n        </button>\n\n        <!-- v1.8 \xB7 N4\uFF1A\u8BED\u901F 3 \u6863 + \u6717\u8BFB\u65F6\u9759\u97F3\u6253\u5B57\u97F3 -->\n        <div class=\"set-chips\" style=\"display:flex;gap:8px;margin-top:12px\">\n          ").concat(TTS_RATES.map(function (r) {
    return "<button type=\"button\" class=\"chip ".concat(Math.abs(ttsRate() - r) < 0.01 ? 'is-on' : '', "\"\n            data-act=\"pick-tts-rate\" data-rate=\"").concat(r, "\">").concat(r.toFixed(1), "\xD7</button>");
  }).join(''), "\n        </div>\n        <button class=\"btn small ").concat(S.settings.ttsMuteType !== false ? '' : 'ghost', "\" data-act=\"toggle-tts-mute\"\n          style=\"width:100%;margin-top:10px;").concat(S.settings.ttsMuteType !== false ? '' : 'opacity:.7', "\">\n          ").concat(S.settings.ttsMuteType !== false ? '朗 读 时 静 音 打 字 音 · 已 开' : '朗 读 时 静 音 打 字 音 · 已 关', "\n        </button>\n        <p style=\"font-size:10px;line-height:1.9;color:var(--ink-dim);opacity:.62;margin-top:12px;letter-spacing:.08em\">\n          ").concat(ttsOk ? ' 语 速 偏 慢 、 声 线 偏 低 。 一 段 字 浮 现 后 念 一 段 ， 点 屏 幕 可 打 断 。' : '这 台 设 备 没 有 可 用 的 语 音 引 擎 。', "\n        </p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u9707 \u52A8 \u81EA \u68C0</span>\n          <b>\u6392\u67E5\u7528</b>\n        </div>\n        <button class=\"btn small\" data-act=\"vibe-check\" style=\"width:100%;opacity:.8\">\u8BD5 \u4E00 \u4E0B</button>\n        <pre id=\"vibeCheckOut\" style=\"font-family:inherit;font-size:10px;line-height:1.9;color:var(--ink-dim);opacity:.75;margin-top:12px;white-space:pre-wrap;letter-spacing:.04em\">").concat(lastVibeCheck || '点上面的按钮，结果会显示在这里。', "</pre>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>\u68C0 \u6D4B \u62A5 \u544A</span>\n          <b>\u6392\u67E5\u7528</b>\n        </div>\n        <button class=\"btn small\" data-act=\"report-check\" style=\"width:100%;opacity:.8\">\u770B \u4E00 \u4E0B</button>\n        <p class=\"setting-note\">\u8FDB\u6E38\u620F\u65F6\u82E5\u6709\u62A5\u9519\u4F1A\u81EA\u52A8\u5F39\u4E00\u6B21\uFF1B\u8FD9\u91CC\u53EF\u4EE5\u628A\u6700\u8FD1\u4E00\u6B21\u7684\u7ED3\u679C\u518D\u7FFB\u51FA\u6765\u770B\uFF08\u542B\u94FE\u63A5\u3001\u6545\u4E8B\u6587\u4EF6\u3001\u8FD0\u884C\u73AF\u5883\uFF09\u3002</p>\n      </div>\n\n      <!-- v3.5 \xB7 \u6027\u80FD\u76D1\u6D4B\uFF1A\u9762\u677F\uFF08\u5E27\u7387 / \u4E3B\u7EBF\u7A0B / \u5185\u5B58 / \u5206\u573A\u666F / \u6863\u4F4D\uFF09+ \u60AC\u6D6E\u7A97 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span data-diag-tap>\u6027 \u80FD \u76D1 \u6D4B</span>\n          <b>\u5361\u987F\u6392\u67E5</b>\n        </div>\n        <button class=\"btn small\" data-act=\"perf-center\" style=\"width:100%;opacity:.9\">\u6253 \u5F00 \u6027 \u80FD \u4E2D \u5FC3</button>\n        <button class=\"btn small ghost\" data-act=\"perf-hud\" style=\"width:100%;margin-top:8px;opacity:.72\">\u53EA \u663E \u6D6E \u7A97</button>\n        <p class=\"setting-note\">\u6027\u80FD\u4E2D\u5FC3\uFF1A\u5C4F\u5E55\u5B9E\u6D4B\u5237\u65B0\u7387\uFF08\u542F\u52A8\u5373\u6301\u7EED\u6D4B\u91CF\uFF0C\u53EF\u624B\u52A8\u91CD\u6D4B\uFF09\u3001\u5E27\u7387\u6863\u4F4D\uFF0860 / 90 / 120\uFF09\u3001\u5E27\u65F6\u95F4\u66F2\u7EBF\u3001p95 / p99\u3001\u6389\u5E27\u5BC6\u5EA6\u3001\u4E3B\u7EBF\u7A0B\u5EF6\u8FDF\u3001\u5185\u5B58\u4E0E DOM\u3001\u5206\u573A\u666F\u6392\u884C\u3001\u9762\u677F\u6253\u5F00\u8017\u65F6\u3002\u6863\u4F4D\u662F\u300C\u8BF7\u6C42\u300D\u800C\u4E0D\u662F\u300C\u4FDD\u8BC1\u300D\uFF1A\u9009\u9AD8\u4E8E\u5B9E\u6D4B\u7684\u503C\u4E0D\u4F1A\u62A5\u9519\uFF0C\u5B9E\u9645\u5E27\u7387\u7531\u7CFB\u7EDF\u4E0E\u5C4F\u5E55\u51B3\u5B9A\u3002\u6D6E\u7A97\u53EA\u628A\u6700\u5173\u952E\u7684\u4E09\u884C\u6302\u5728\u53F3\u4E0B\u89D2\u3002</p>\n      </div>\n\n      <!-- v6.5 \xB7 \u8BCA\u65AD\u4E2D\u5FC3\u5165\u53E3\u5DF2\u9690\u85CF\uFF1A\u552F\u4E00\u5165\u53E3\u662F\u8FDE\u70B9\u4E0A\u65B9\u300C\u6027\u80FD\u76D1\u6D4B\u300D\u6807\u9898 10 \u4E0B \u2192 \u53E3\u4EE4\u6846 -->\n\n      <!-- v2.2 \xB7 \u5FEB\u6377\u952E\u603B\u89C8\u5165\u53E3\uFF08\u952E\u76D8\u6309 ? \u4E5F\u80FD\u76F4\u63A5\u6253\u5F00\uFF09 -->\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('keyboard'), "\u5FEB \u6377 \u952E</span>\n          <b>? \u952E \u4E5F \u80FD \u5F00</b>\n        </div>\n        <button class=\"btn small\" data-act=\"keys\" style=\"width:100%;opacity:.9\">\n          \u67E5 \u770B \u5168 \u90E8 \u5FEB \u6377 \u952E\n        </button>\n        <p class=\"setting-note\">\u7FFB\u9875 / \u8DF3\u8FC7\u3001\u6C89\u6D78\u3001\u81EA\u52A8\u9605\u8BFB\u3001\u56DE\u770B\u3001\u5173\u95ED\u9762\u677F\u2026\u2026\u4E00\u5C4F\u770B\u5B8C\uFF0C\u4EE5\u5F53\u524D\u7248\u672C\u5B9E\u9645\u7ED1\u5B9A\u7684\u952E\u4E3A\u51C6\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('route'), "\u4F5C \u54C1 \u5BFC \u89C8</span>\n          <b>").concat(function () {
    try {
      var g = window.NIGHTINGALE_LIST && window.NIGHTINGALE_LIST.groups;
      var n = 1 + (g && g.memory && g.memory.files ? g.memory.files.length : 0) + (g && g.archive && g.archive.files ? g.archive.files.length : 0);
      return n + ' 篇 · 一 条 线';
    } catch (e) {
      return '21 篇 · 一 条 线';
    }
  }(), "</b>\n        </div>\n        <button class=\"btn small\" data-act=\"gallery\" style=\"width:100%;opacity:.9\">\n          \u770B \u5168 \u90E8 \u6545 \u4E8B\n        </button>\n        <p class=\"setting-note\">\u4E3B\u6545\u4E8B\u3001\u8BB0\u5FC6\u3001\u6863\u6848\u6309\u65F6\u95F4\u6392\u6210\u4E00\u6761\u7EBF\uFF0C\u6BCF\u7BC7\u6807\u7740\u5B83\u7684\u4E3B\u9898\u8272\u548C\u90A3\u4E00\u53E5\u526F\u9898\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('info'), "\u7248 \u672C \u66F4 \u65B0 \u8BF4 \u660E</span>\n          <b>v16</b>\n        </div>\n        <button class=\"btn small\" data-act=\"whatsnew-v16\" style=\"width:100%;opacity:.9\">\n          \u67E5 \u770B v16 \u66F4 \u65B0 \u4ECB \u7ECD\n        </button>\n        <p class=\"setting-note\">\u9996\u6B21\u6253\u5F00\u65F6\u5728\u5F00\u59CB\u753B\u9762\u5C55\u793A\u4E00\u6B21\uFF1B\u4E4B\u540E\u968F\u65F6\u53EF\u5728\u8FD9\u91CC\u91CD\u65B0\u7FFB\u9605\u3002</p>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('sparkles'), "\u65B0 \u624B \u6FC0 \u6D3B \u5F15 \u5BFC</span>\n          <b>v17</b>\n        </div>\n        <button class=\"btn small\" data-act=\"open-onboard\" style=\"width:100%;opacity:.9\">\n          \u91CD \u65B0 \u4F53 \u9A8C \u65B0 \u624B \u5F15 \u5BFC\n        </button>\n        <p class=\"setting-note\">\u91CD\u65B0\u6253\u5F00\u624B\u673A\u6FC0\u6D3B\u5F0F 11 \u6B65\u65B0\u624B\u5F15\u5BFC\uFF0C\u9010\u6B65\u8C03\u6821\u8BED\u8A00\u3001\u753B\u8D28\u9632\u95EA\u3001\u591C\u8272\u3001\u5B57\u8FF9\u3001\u97F3\u6548\u3001\u591C\u83BA\u5DE5\u574A\u66F4\u65B0\u4E0E\u5B9E\u9A8C\u529F\u80FD\u3002</p>\n      </div>");
  var saveInner = "\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('moon'), "\u5F53 \u524D \u591C</span>\n          <b>").concat(currentNightCfg().name, "</b>\n        </div>\n      </div>\n\n      <div class=\"setting-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('layers'), "\u5B58 \u6863 \u7801</span>\n          <b>\u6536 / \u53D1 \u8FDB \u5EA6</b>\n        </div>\n        <button class=\"btn small\" data-act=\"open-savecode\" style=\"width:100%;opacity:.9\">\n          \u751F \u6210 / \u5BFC \u5165 \u5B58 \u6863 \u7801\n        </button>\n        <p class=\"setting-note\">\u628A\u8FD9\u4E00\u6863\u538B\u6210\u4E00\u4E32\u7801\u4EA4\u7ED9\u522B\u4EBA\uFF0C\u6216\u7C98\u5165\u522B\u4EBA\u7684\u7801\u540C\u6B65\u8FDB\u5EA6\u3002</p>\n      </div>\n\n      <div class=\"setting-row ngset-danger-row\">\n        <div class=\"setting-label\">\n          <span>").concat(ICON('x'), "\u91CD \u7F6E \u5F53 \u524D \u5B58 \u6863</span>\n          <b>\u8C28\u614E\u64CD\u4F5C</b>\n        </div>\n        <button class=\"btn small ngset-danger-btn\" data-act=\"hard-reset\" style=\"width:100%\">\n          \u5220 \u9664 \u5F53 \u524D \u5B58 \u6863\n        </button>\n      </div>");

  /* v16 · 快捷总览区（一键流畅预设 + 高频 4 项 + 静谧扩展入口） */
  var isEnUI = !!(window.NGI18N && NGI18N.locale === 'en-US');
  var stPrefNow = window.NGStable && NGStable.pref ? NGStable.pref() : 'auto';
  var stActiveNow = window.NGStable && NGStable.active ? NGStable.active() : false;
  var renNow = window.NGRender && NGRender.current ? NGRender.current() : 'cinema';
  var glassNow = window.NGGlass && NGGlass.pref ? NGGlass.pref() : 'soft';
  var presetMatch = stPrefNow === 'on' && renNow === 'mobile' && glassNow === 'off' ? 'smooth' : stPrefNow === 'off' && renNow === 'cinema' && glassNow === 'heavy' ? 'cinema' : 'balanced';
  var presetsHTML = "\n      <div class=\"setting-row ngset-presets-card\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('sparkles')).concat(isEnUI ? 'Atmosphere & Performance Presets' : '一键场景方案', "</span>\n          <b>").concat(presetMatch === 'smooth' ? isEnUI ? 'Ultra Smooth' : '极致流畅' : presetMatch === 'cinema' ? isEnUI ? 'Cinema' : '电影全效' : isEnUI ? 'Balanced' : '夜读均衡', "</b>\n        </div>\n        <div class=\"ngset-preset-grid\">\n          <button type=\"button\" class=\"ngset-preset ").concat(presetMatch === 'smooth' ? 'is-on' : '', "\" data-act=\"set-preset\" data-preset=\"smooth\">\n            <span class=\"ngset-preset-top\">\n              <span class=\"ngset-preset-ico\" aria-hidden=\"true\">\u25C8</span>\n              ").concat(presetMatch === 'smooth' ? "<span class=\"ngset-preset-tag\">".concat(isEnUI ? 'ACTIVE' : '当前', "</span>") : '', "\n            </span>\n            <strong>").concat(isEnUI ? 'Anti-Flicker' : '极致流畅 · 防闪', "</strong>\n            <em>").concat(isEnUI ? 'Zero blur, 25fps DPR-1 sky, best for older phones & low-end GPUs' : '去重模糊、低负载稳帧防闪，老机型与弱 GPU 首选', "</em>\n          </button>\n          <button type=\"button\" class=\"ngset-preset ").concat(presetMatch === 'balanced' ? 'is-on' : '', "\" data-act=\"set-preset\" data-preset=\"balanced\">\n            <span class=\"ngset-preset-top\">\n              <span class=\"ngset-preset-ico\" aria-hidden=\"true\">\u263E</span>\n              ").concat(presetMatch === 'balanced' ? "<span class=\"ngset-preset-tag\">".concat(isEnUI ? 'ACTIVE' : '当前', "</span>") : '', "\n            </span>\n            <strong>").concat(isEnUI ? 'Balanced Night' : '夜读均衡', "</strong>\n            <em>").concat(isEnUI ? 'Auto guard + soft glass + gentle flow for daily reading' : '自动护航 + 柔霜质感，兼顾夜色氛围与流畅', "</em>\n          </button>\n          <button type=\"button\" class=\"ngset-preset ").concat(presetMatch === 'cinema' ? 'is-on' : '', "\" data-act=\"set-preset\" data-preset=\"cinema\">\n            <span class=\"ngset-preset-top\">\n              <span class=\"ngset-preset-ico\" aria-hidden=\"true\">\u2726</span>\n              ").concat(presetMatch === 'cinema' ? "<span class=\"ngset-preset-tag\">".concat(isEnUI ? 'ACTIVE' : '当前', "</span>") : '', "\n            </span>\n            <strong>").concat(isEnUI ? 'Cinema Rich' : '电影全效', "</strong>\n            <em>").concat(isEnUI ? 'Full desktop blur, heavy glass & all ambient layers' : '完整桌面分层、重磨砂与全部光影氛围', "</em>\n          </button>\n        </div>\n      </div>");
  var quickShortcutsHTML = "\n      <div class=\"setting-row ngset-shortcuts-row\">\n        <div class=\"setting-label\">\n          <span>".concat(ICON('layers')).concat(isEnUI ? 'Companion Studios & Tools' : '伴读工坊与进阶功能', "</span>\n          <b>").concat(isEnUI ? 'All Preserved' : '完整保留 · 按需开启', "</b>\n        </div>\n        <div class=\"ngset-studio-grid\">\n          <button type=\"button\" class=\"ngset-studio-card ngset-studio-card--room\" data-act=\"v12-open\">\n            <span class=\"ngset-studio-ico\" aria-hidden=\"true\">\u263E</span>\n            <span class=\"ngset-studio-copy\">\n              <strong>").concat(isEnUI ? 'Reading Room' : '夜莺阅读舱', "<em>50</em></strong>\n              <span>").concat(isEnUI ? 'Quotes journal, focus mode, reading timeline & ending postcards' : '摘句手账 · 专注模式 · 阅读周报 · 结局明信片', "</span>\n            </span>\n            <i class=\"ngset-studio-go\" aria-hidden=\"true\">\u203A</i>\n          </button>\n          <button type=\"button\" class=\"ngset-studio-card ngset-studio-card--atelier\" data-act=\"ngat-open\">\n            <span class=\"ngset-studio-ico\" aria-hidden=\"true\">\u2756</span>\n            <span class=\"ngset-studio-copy\">\n              <strong>").concat(isEnUI ? 'Nocturne Atelier' : '夜莺工坊', "<em>100+</em></strong>\n              <span>").concat(isEnUI ? '21 bilingual stories atlas, offline soundscapes, wishes, 100 features & 120 motions' : '21 篇双语星图 · 离线声景 · 许愿灯 · 100 项增强与 120 动效', "</span>\n            </span>\n            <i class=\"ngset-studio-go\" aria-hidden=\"true\">\u203A</i>\n          </button>\n        </div>\n        <div class=\"ngset-util-row\">\n          <button type=\"button\" class=\"ngset-util-pill\" data-act=\"nglx-open\">\n            <span aria-hidden=\"true\">\u2726</span><b>").concat(isEnUI ? 'Lantern Tweaks (90)' : '灯影微调 · 90 项', "</b>\n          </button>\n          <button type=\"button\" class=\"ngset-util-pill\" data-act=\"lang-set\" data-lang=\"").concat(isEnUI ? 'zh-CN' : 'en-US', "\">\n            <span aria-hidden=\"true\">\u6587</span><b>").concat(isEnUI ? '切换简体中文' : 'English / 双语', "</b>\n          </button>\n          <button type=\"button\" class=\"ngset-util-pill\" data-act=\"perf-center\">\n            <span aria-hidden=\"true\">\u25C8</span><b>").concat(isEnUI ? 'Perf Center' : '性能监测中心', "</b>\n          </button>\n        </div>\n      </div>");
  var quickInner = presetsHTML + "\n      <div class=\"ngset-kpi-strip\">\n        <div class=\"ngset-kpi\"><span>".concat(isEnUI ? 'Theme' : '当前主题', "</span><b data-sum=\"theme\">").concat(themeName, "</b></div>\n        <div class=\"ngset-kpi\"><span>").concat(isEnUI ? 'Sound' : '音效方案', "</span><b data-sum=\"pack\">").concat(packName, "</b></div>\n        <div class=\"ngset-kpi\"><span>").concat(isEnUI ? 'Volume' : '总音量', "</span><b data-sum=\"volume\">").concat(S.settings.sfx === false ? isEnUI ? 'Off' : '已关闭' : sfxPct + '%', "</b></div>\n        <div class=\"ngset-kpi\"><span>").concat(isEnUI ? 'Speed' : '打字语速', "</span><b data-sum=\"speed\">").concat(pk.instant ? pk.name : speedPct + '%', "</b></div>\n      </div>") + swatchesHTML + sumSfxRow + sumSpeedRow + quickShortcutsHTML;
  var navTabs = [{
    id: 'quick',
    no: 'Ⅰ',
    ico: 'sun-moon',
    name: isEnUI ? 'Overview' : '快捷总览',
    short: isEnUI ? 'Overview' : '总览',
    val: stActiveNow ? isEnUI ? 'Stable' : '防闪中' : themeName
  }, {
    id: 'screen',
    no: 'Ⅱ',
    ico: 'palette',
    name: isEnUI ? 'Display' : '画面流畅',
    short: isEnUI ? 'Display' : '画面',
    val: (renNow === 'mobile' ? isEnUI ? 'Phone' : '轻量' : isEnUI ? 'Desktop' : '完整') + ' · ' + bgPct + '%'
  }, {
    id: 'text',
    no: 'Ⅲ',
    ico: 'type',
    name: isEnUI ? 'Typography' : '文字排版',
    short: isEnUI ? 'Type' : '文字',
    val: pk.name
  }, {
    id: 'read',
    no: 'Ⅳ',
    ico: 'gauge',
    name: isEnUI ? 'Reading' : '阅读节奏',
    short: isEnUI ? 'Read' : '阅读',
    val: Math.round(rsId * 100) + '%'
  }, {
    id: 'sfx',
    no: 'Ⅴ',
    ico: 'volume-2',
    name: isEnUI ? 'Audio' : '音效环境',
    short: isEnUI ? 'Audio' : '音效',
    val: S.settings.sfx === false ? isEnUI ? 'Off' : '静音' : sfxPct + '%',
    valAttr: 'sfx'
  }, {
    id: 'feel',
    no: 'Ⅵ',
    ico: 'vibrate',
    name: isEnUI ? 'Haptics' : '触感震动',
    short: isEnUI ? 'Feel' : '触感',
    val: vibOn ? vibPk.name : isEnUI ? 'Off' : '关闭'
  }, {
    id: 'exp',
    no: 'Ⅶ',
    ico: 'sparkles',
    name: isEnUI ? 'Labs' : '实验功能',
    short: isEnUI ? 'Labs' : '实验',
    val: expSummary(),
    valAttr: 'exp'
  }, {
    id: 'sys',
    no: 'Ⅷ',
    ico: 'bookmark',
    name: isEnUI ? 'System' : '系统存档',
    short: isEnUI ? 'System' : '系统',
    val: currentNightCfg().name
  }];
  var pane = function pane(id, no, ico, title, sub, body) {
    return "\n    <section class=\"ngset-pane".concat(SET_TAB === id ? ' is-active' : '', "\" data-pane=\"").concat(id, "\" data-cat=\"").concat(id, "\"").concat(SET_TAB === id ? '' : ' hidden', ">\n      <header class=\"ngset-pane-head\">\n        <span class=\"ngset-pane-watermark\" aria-hidden=\"true\">").concat(no, "</span>\n        <span class=\"ngset-pane-ico\">").concat(ICON(ico), "</span>\n        <div class=\"ngset-pane-copy\">\n          <div class=\"ngset-pane-kicker\"><span>").concat(no, "</span><i>\xB7</i><em>").concat(isEnUI ? 'CHAPTER' : '调音分区', "</em></div>\n          <h3>").concat(title, "</h3>\n          <p>").concat(sub, "</p>\n        </div>\n      </header>\n      <div class=\"ngset-cards\">").concat(body, "</div>\n    </section>");
  };
  var statusPill = stActiveNow ? isEnUI ? 'Anti-Flicker Active' : '防闪护航运行中' : renNow === 'mobile' ? isEnUI ? 'Lightweight Pipeline' : '轻量渲染路线' : isEnUI ? 'Full Pipeline' : '完整渲染路线';
  return "\n  <div class=\"panel ngset-panel\">\n    <div class=\"panel-inner ngset-inner\">\n      <div class=\"ngset-top-rule\" aria-hidden=\"true\"></div>\n      <div class=\"panel-head ngset-masthead\">\n        <div class=\"ngset-title-wrap\">\n          <div class=\"ngset-brand-col\">\n            <span class=\"ngset-kicker\">NIGHTINGALE \xB7 CONSOLE</span>\n            <h2>".concat(ICON('settings')).concat(isEnUI ? 'Settings' : '夜 莺 调 音 台', "</h2>\n          </div>\n          <span class=\"ngset-status-pill\">").concat(statusPill, "</span>\n        </div>\n        <button class=\"icon-btn ngset-close-btn\" data-act=\"close-panel\">").concat(panelBack ? ICON('chevron-left') + (isEnUI ? 'Back' : '返回') : (isEnUI ? 'Close' : '关闭') + ICON('x'), "</button>\n      </div>\n\n      <div class=\"ngset-search-bar\">\n        <span class=\"ngset-search-ico\">").concat(ICON('search'), "</span>\n        <input type=\"search\" id=\"ngsetSearch\" class=\"ngset-search-input\" autocomplete=\"off\" spellcheck=\"false\"\n          placeholder=\"").concat(isEnUI ? 'Search settings (e.g. font, blur, sound, anti-flicker)...' : '搜索设置项（如：防闪、字体、音量、暖光、自动阅读…）', "\"\n          value=\"").concat(SET_QUERY.replace(/"/g, '&quot;'), "\">\n        <span class=\"ngset-search-count\"></span>\n        <button type=\"button\" class=\"ngset-search-clear\" data-act=\"settings-search-clear\" aria-label=\"Clear\">\u2715</button>\n      </div>\n\n      <div class=\"ngset-shell\">\n        <aside class=\"ngset-nav-wrap\">\n          <div class=\"ngset-nav-label\">").concat(isEnUI ? 'CATEGORIES' : '分 区 导 航', "</div>\n          <nav class=\"ngset-nav\" role=\"tablist\" aria-label=\"").concat(isEnUI ? 'Settings sections' : '设置分区', "\">\n            ").concat(navTabs.map(function (t) {
    return "\n              <button type=\"button\" role=\"tab\" class=\"ngset-nav-btn".concat(SET_TAB === t.id ? ' is-active' : '', "\"\n                data-act=\"settings-tab\" data-tab=\"").concat(t.id, "\" data-cat=\"").concat(t.id, "\" aria-selected=\"").concat(SET_TAB === t.id ? 'true' : 'false', "\">\n                <span class=\"ngset-nav-ico\">").concat(ICON(t.ico), "</span>\n                <span class=\"ngset-nav-txt\">\n                  <strong><i class=\"ngset-nav-no\">").concat(t.no, "</i><b class=\"ngset-nav-full\">").concat(t.name, "</b><b class=\"ngset-nav-short\">").concat(t.short, "</b></strong>\n                  <em").concat(t.valAttr ? ' data-fold-val="' + t.valAttr + '"' : '', ">").concat(t.val, "</em>\n                </span>\n              </button>");
  }).join(''), "\n          </nav>\n        </aside>\n\n        <div class=\"ngset-stage\">\n          ").concat(pane('quick', 'Ⅰ', 'sun-moon', isEnUI ? 'Quick Overview' : '快捷总览', isEnUI ? 'Presets, theme, volume & companion studios at a glance' : '一键场景预设、高频微调与伴读工坊入口', quickInner), "\n          ").concat(pane('screen', 'Ⅱ', 'palette', isEnUI ? 'Display & Stability' : '画面与流畅', isEnUI ? 'Anti-flicker shield, render route, lighting & 48 backdrops' : '防闪稳帧护航、渲染路线、光影与四十八套夜色背景', screenInner), "\n          ").concat(pane('text', 'Ⅲ', 'type', isEnUI ? 'Typography & Choices' : '文字与排版', isEnUI ? 'Font pairings, typewriter engine, effects & choice styles' : '八套中西文字体、打字方案与九套选项样式预览', textInner), "\n          ").concat(pane('read', 'Ⅳ', 'gauge', isEnUI ? 'Reading Flow' : '阅读与节奏', isEnUI ? 'Pagination, auto-follow, scale, line-height & auto-read' : '每屏行数、自动跟随、字号行距与自动阅读', readInner), "\n          ").concat(pane('sfx', 'Ⅴ', 'volume-2', isEnUI ? 'Audio & Ambience' : '音效与环境', isEnUI ? 'Salamander piano, 9 synth packs, spatial audio & room tone' : '钢琴采样、九套复古音色、空间声场与房间白噪', sfxInner), "\n          ").concat(pane('feel', 'Ⅵ', 'vibrate', isEnUI ? 'Haptics' : '触感与震动', isEnUI ? 'Tactile feedback rhythms while typing' : '逐字微震与触感模式', feelInner), "\n          ").concat(pane('exp', 'Ⅶ', 'sparkles', isEnUI ? 'Experimental Labs' : '实验功能', isEnUI ? 'Offline semantic model, adaptive pace & ending echo' : '离线语义模型、读心节奏与结局回声', expInner), "\n          ").concat(pane('sys', 'Ⅷ', 'bookmark', isEnUI ? 'System & Saves' : '系统与存档', isEnUI ? 'Language, TTS, diagnostics, performance center & save codes' : '双语切换、朗读、性能监测、作品导览与存档码', sysInner + saveInner), "\n\n          <div class=\"ngset-search-empty\" hidden>\n            <strong>").concat(isEnUI ? 'No matching settings' : '没有找到匹配的设置项', "</strong>\n            <span>").concat(isEnUI ? 'Try searching "font", "sound", "theme", or "stability".' : '试试搜索「防闪」「字体」「音量」「暖光」或清空关键词。', "</span>\n          </div>\n        </div>\n      </div>\n    </div>\n  </div>");
}
