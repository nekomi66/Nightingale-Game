/* ng-es5 0935391d79832c85 */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? c < 3 ? (c > 1 && (G.n = -1), d(c, u)) : G.n = u : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   《夜莺》音效层 · js/sfx.js  v1.9
   ---------------------------------------------------------
   一句话：index.html 只管「什么时候该响」，这里只管「怎么响」。

   依赖：无。
     · 有 WebAudio → 内置合成音色（一个音频文件都不需要，开箱即用）
     · 故事想换成自己的 mp3 / wav → 在 music/storymusicN.js 里写路径
     · WebAudio 缺失 / 文件缺失 / 被浏览器拦 → 静默跳过，绝不卡剧情

   故事侧配置（每个故事一个，与故事文件同名）：
     ./story1.js        → ./music/storymusic1.js
     ./stoy2.js         → ./music/storymusic_stoy2.js
     ./nightingale.config.js → ./music/storymusic_main.js
   配置写法见 music/README.md 与 docs/story-spec.md §20。

   v1.7 新增（玩家侧）：
     · 音色 49 → 61 个（仍分 6 个家族；新增木石 / 金属 / 纸张 / 水声细分 12 个）
     · 事件 23 → 28 个（新增 toggle / tab / slider / wheel / save 五个界面事件）
     · previewPack 加「代次令牌」：试听窗口内用键盘 1–9 切方案，
       4 秒恢复定时器发现代次已变（my !== seq）即作废，不再把新选择覆盖回旧值
     解析优先级：玩家自选 ＞ 故事配置 ＞ 音效方案 ＞ 内置默认（见 §6）

   三条铁律：
     1) 任何异常一律吞掉：音效是"锦上添花"，不能影响文字、选项与存档；
     2) 频率高的音（打字）必须节流，宁可少响，也不能糊成一片；
     3) 移动端 AudioContext 必须先有一次用户手势才能出声 —— 这里自己等手势解锁。
   ========================================================= */

(function () {
  'use strict';

  /* =========================================================
     0 · 常量与内部状态
     ========================================================= */
  var REG = 'NIGHTINGALE_MUSIC'; // 故事音效注册表
  var DEFAULT_VOLUME = 0.8;
  var S = {
    cfg: null,
    // 当前故事的音效配置（null = 只用内置音色）
    path: '',
    // 音效配置文件路径
    dir: './music/',
    // 音效配置文件所在目录（相对素材路径的基准）
    cfgVolume: 1,
    // 配置里写的总音量（乘在玩家音量之上）
    /* 玩家设置（来自存档 settings.*，由 index.html 的 syncSfx() 灌进来）
       on        总开关            ← settings.sfx
       volume    音效总音量 0–1    ← settings.sfxVolume
       pack      音效方案 id       ← settings.sfxPack（'1' / '2' / …，见 js/sfx-presets.js）
       tones     逐项音色覆盖      ← settings.sfxTone  { 事件名: 音色名 | 'off' }
       gains     逐项音量覆盖      ← settings.sfxGain  { 事件名: 0–1 }
       bgmVolume 背景音乐音量      ← settings.bgmVolume（undefined = 跟随 volume） */
    user: {
      on: true,
      volume: DEFAULT_VOLUME,
      pack: '',
      tones: {},
      gains: {},
      bgmVolume: undefined
    },
    unlocked: false,
    // 是否已经有过一次用户手势（移动端解锁）
    tried: {} // 已经尝试加载过的路径（避免反复 404）
  };
  var clamp = function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  };
  var clamp01 = function clamp01(v) {
    return clamp(v, 0, 1);
  };
  var num = function num(v, d) {
    var n = Number(v);
    return Number.isFinite(n) ? n : d;
  };

  /* =========================================================
     1 · 素材路径：故事文件 → 音效配置文件
     ========================================================= */
  function musicFileOf(storyFile) {
    var raw = String(storyFile == null ? '' : storyFile).replace(/[?#].*$/, '');
    var base = raw.replace(/^.*\//, '').replace(/\.js$/i, '') || 'main';
    var numbered = /^story(\d+)$/i.exec(base); // story1.js → storymusic1.js
    if (numbered) return './music/storymusic' + numbered[1] + '.js';
    if (/^nightingale\.config$/i.test(base)) return './music/storymusic_main.js';
    var safe = base.toLowerCase().replace(/[^a-z0-9_\-]/g, '_');
    return './music/storymusic_' + safe + '.js';
  }

  /* 素材相对路径：写 sounds/type.wav → ./music/sounds/type.wav */
  function absUrl(p) {
    var v = String(p == null ? '' : p).trim();
    if (!v) return '';
    if (/^(https?:|data:|blob:|\/\/|\/|\.\.?\/)/i.test(v)) return v;
    return S.dir + v;
  }

  /* 目录别名：events 里写 'type' 时，去 cfg.files.type 找真路径 */
  function aliasOf(v) {
    var files = S.cfg && S.cfg.files || null;
    if (files && Object.prototype.hasOwnProperty.call(files, v)) return files[v];
    return v;
  }

  /* =========================================================
     1.5 · 音效方案（v1.6）
     ---------------------------------------------------------
     「方案」= 一整套已经排好的事件音色，玩家在
     「设置 › 音效 › 音效方案」里点一下（或按键盘 1–9）整套换掉。
      数据在 js/sfx-presets.js，写成：
       window.NG_SFX_PACKS = {
         '1': { name:'墨与纸', note:'一句话描述', events:{ type:'tick', clue:'chime', … } },
         '2': { … }
       };
       window.NG_SFX_PACK_ORDER = ['1','2','3','4'];   // 面板里的显示顺序
      ★ 加第 5 套：打开 js/sfx-presets.js，复制一份第 4 套改名字 / 换音色，
       再把 '5' 加进 NG_SFX_PACK_ORDER —— 设置面板会自动多出一格，这里不用改。
     ★ 故意不提供「方案」也可以：pack 表为空时，一切照旧走 ④ 内置默认。
     ========================================================= */
  function packTable() {
    var p = window.NG_SFX_PACKS;
    return p && typeof p === 'object' ? p : {};
  }

  /* 方案列表（给设置面板用）：[{ id, name, note, group }]，顺序按 NG_SFX_PACK_ORDER
     group：'piano' = v3.0 新版钢琴（默认）；'legacy' = 旧版合成音色（保留） */
  function packList() {
    var packs = packTable();
    var order = Array.isArray(window.NG_SFX_PACK_ORDER) ? window.NG_SFX_PACK_ORDER : Object.keys(packs);
    var out = [];
    order.forEach(function (id) {
      var p = packs[id];
      if (!p) return;
      out.push({
        id: String(id),
        name: p.name || '方案 ' + id,
        note: p.note || '',
        group: p.group === 'piano' ? 'piano' : 'legacy'
      });
    });
    /* 顺序表漏写的方案：仍然追加在末尾，不至于「文件里写了但看不见」 */
    Object.keys(packs).forEach(function (id) {
      if (out.some(function (x) {
        return x.id === id;
      })) return;
      var p = packs[id] || {};
      out.push({
        id: String(id),
        name: p.name || '方案 ' + id,
        note: p.note || '',
        group: p.group === 'piano' ? 'piano' : 'legacy'
      });
    });
    return out;
  }

  /* 当前方案的 id：玩家没选过（'' / 未知 id）时取列表第一套，'', 都没有则返回 '' */
  function currentPack() {
    var list = packList();
    if (!list.length) return '';
    var want = String(S.user.pack || '');
    if (want && list.some(function (p) {
      return p.id === want;
    })) return want;
    return list[0].id;
  }

  /* =========================================================
     2 · 内置合成音色（WebAudio）
     ---------------------------------------------------------
     kind：osc = 振荡器（f→f2 滑音）／noise = 滤波噪声
     partial：叠一个正弦泛音（铃、钟的味道都在这里）
      每条音色的字段：
       fam        分组：key 敲击 / bell 铃钟 / air 气流 / glass 玻璃 /
                        low 低频 / swell 起落（设置面板按它分组显示）
       label      设置面板里的中文名（缺了就用键名）
       osc / f / f2 / dur / gain / attack     振荡器参数（f→f2 滑音）
       noise / filter                         噪声参数（此时忽略 osc）
       partial / partialGain                  叠泛音（钟、铃、八音盒）
      ★ 想加一个音色（3 步）：
       1) 在下面找到最接近的一行，整行复制，改个名字（不要用保留字）；
       2) 改 fam / label，再按听感微调 f（音高）/ dur（长短）/ gain（轻重）；
       3) 保存即可 —— js/sfx-presets.js 里就能引用它，
          「设置 › 音效 › 逐项音效」里自动出现这个选项，index.html 一行都不用改。
       例：
         sparkle: { fam:'bell', label:'星屑', osc:'sine', f:1760, f2:2640,
                    dur:.40, gain:.08, attack:.004, partial:2.6, partialGain:.26 }
        ⚠ 改已有音色的默认参数会同时影响「所有故事」。只想给某个故事换音色，
         请写 music/storymusicN.js 的 events（见 music/README.md §3）。
       ⚠ 高频事件（type / comma）的音色请保持短促（dur < .08），否则会糊成一片。
     ========================================================= */
  var TONES = {
    /* ---- key · 敲击（打字 / 点击 / 选择） ---- */
    /* 针尖般的一记：打字 */
    tick: {
      fam: 'key',
      label: '针尖',
      osc: 'square',
      f: 1500,
      f2: 1100,
      dur: .035,
      gain: .10,
      attack: .002
    },
    /* 更轻的一点：顿逗 */
    dot: {
      fam: 'key',
      label: '轻点',
      osc: 'sine',
      f: 2200,
      f2: 1800,
      dur: .022,
      gain: .06,
      attack: .001
    },
    /* 轻叩桌面：点击 / 标点 */
    tap: {
      fam: 'key',
      label: '轻叩',
      osc: 'triangle',
      f: 720,
      f2: 520,
      dur: .075,
      gain: .13,
      attack: .003
    },
    /* 闷一点的按键：打字（低音量时更像铅笔） */
    thock: {
      fam: 'key',
      label: '闷木键',
      osc: 'triangle',
      f: 520,
      f2: 340,
      dur: .070,
      gain: .14,
      attack: .002
    },
    /* 机械咔哒：打字 / 开关 */
    clack: {
      fam: 'key',
      label: '机械咔哒',
      noise: true,
      dur: .032,
      gain: .10,
      attack: .001,
      filter: {
        type: 'highpass',
        f: 2800,
        q: .7
      }
    },
    /* 老打字机：字锤落下 */
    typebar: {
      fam: 'key',
      label: '老打字机',
      osc: 'square',
      f: 860,
      f2: 190,
      dur: .100,
      gain: .11,
      attack: .001
    },
    /* 气泡音：按钮 */
    pop: {
      fam: 'key',
      label: '气泡',
      osc: 'sine',
      f: 880,
      f2: 1600,
      dur: .060,
      gain: .12,
      attack: .002
    },
    /* 硬币：获得 / 解锁 */
    coin: {
      fam: 'key',
      label: '硬币',
      osc: 'square',
      f: 988,
      f2: 1319,
      dur: .085,
      gain: .08,
      attack: .001,
      partial: 2,
      partialGain: .18
    },
    /* 拨杆：切换档位 */
    lever: {
      fam: 'key',
      label: '拨杆',
      noise: true,
      dur: .050,
      gain: .09,
      attack: .001,
      filter: {
        type: 'bandpass',
        f: 1900,
        f2: 900,
        q: 1.1
      }
    },
    /* 木棒：选择（比 knock 更硬） */
    clave: {
      fam: 'key',
      label: '木棒',
      osc: 'sine',
      f: 1250,
      f2: 1050,
      dur: .055,
      gain: .13,
      attack: .001
    },
    /* 木块：选择 */
    woodblock: {
      fam: 'key',
      label: '木块',
      osc: 'triangle',
      f: 780,
      f2: 640,
      dur: .050,
      gain: .15,
      attack: .001
    },
    /* 木头一记：选择（默认音色之一） */
    knock: {
      fam: 'key',
      label: '木头',
      osc: 'sine',
      f: 430,
      f2: 300,
      dur: .11,
      gain: .16,
      attack: .004
    },
    /* ---- bell · 铃钟（线索 / 记忆 / 成就 / 新夜） ---- */
    /* 铃：线索 / 记忆 / 羁绊（三个不同高度） */
    chime: {
      fam: 'bell',
      label: '清铃',
      osc: 'sine',
      f: 1046,
      f2: 1568,
      dur: .34,
      gain: .10,
      attack: .006,
      partial: 1.5,
      partialGain: .28
    },
    chime2: {
      fam: 'bell',
      label: '中铃',
      osc: 'sine',
      f: 880,
      f2: 1318,
      dur: .40,
      gain: .10,
      attack: .006,
      partial: 2,
      partialGain: .26
    },
    chime3: {
      fam: 'bell',
      label: '低铃',
      osc: 'sine',
      f: 659,
      f2: 987,
      dur: .46,
      gain: .10,
      attack: .006,
      partial: 2,
      partialGain: .24
    },
    chime4: {
      fam: 'bell',
      label: '高铃',
      osc: 'sine',
      f: 1318,
      f2: 1975,
      dur: .30,
      gain: .09,
      attack: .005,
      partial: 2,
      partialGain: .24
    },
    /* 钟：成就 / 解锁新夜 */
    bell: {
      fam: 'bell',
      label: '钟',
      osc: 'sine',
      f: 523,
      f2: 523,
      dur: .9,
      gain: .11,
      attack: .004,
      partial: 2.76,
      partialGain: .35
    },
    bell2: {
      fam: 'bell',
      label: '低钟',
      osc: 'sine',
      f: 392,
      f2: 392,
      dur: 1.1,
      gain: .11,
      attack: .004,
      partial: 2.0,
      partialGain: .32
    },
    bell3: {
      fam: 'bell',
      label: '高钟',
      osc: 'sine',
      f: 659,
      f2: 659,
      dur: .8,
      gain: .10,
      attack: .004,
      partial: 2.4,
      partialGain: .30
    },
    /* 颂钵：很长的尾音，适合结局 / 顿悟 */
    bowl: {
      fam: 'bell',
      label: '颂钵',
      osc: 'sine',
      f: 294,
      f2: 294,
      dur: 1.6,
      gain: .10,
      attack: .020,
      partial: 2.7,
      partialGain: .30
    },
    /* 小锣：解锁 / 章节 */
    gong: {
      fam: 'bell',
      label: '小锣',
      osc: 'sine',
      f: 196,
      f2: 186,
      dur: 1.4,
      gain: .09,
      attack: .008,
      partial: 3.4,
      partialGain: .26
    },
    /* 碎铃：细小的收获 */
    tinkle: {
      fam: 'bell',
      label: '碎铃',
      osc: 'sine',
      f: 2093,
      f2: 2637,
      dur: .22,
      gain: .06,
      attack: .002,
      partial: 2.4,
      partialGain: .20
    },
    /* 水晶：记忆亮起 */
    crystal: {
      fam: 'bell',
      label: '水晶',
      osc: 'sine',
      f: 1568,
      f2: 2349,
      dur: .50,
      gain: .08,
      attack: .004,
      partial: 3.9,
      partialGain: .28
    },
    /* 八音盒：温暖的收获 / 结局 */
    musicbox: {
      fam: 'bell',
      label: '八音盒',
      osc: 'sine',
      f: 1046,
      f2: 1046,
      dur: .55,
      gain: .09,
      attack: .003,
      partial: 2.0,
      partialGain: .30
    },
    /* ---- air · 气流与纸页（段落 / 面板 / 选项浮现 / 环境音） ---- */
    /* 气流：段落 / 面板 / 回标题 */
    air: {
      fam: 'air',
      label: '气流',
      noise: true,
      dur: .22,
      gain: .06,
      attack: .020,
      filter: {
        type: 'bandpass',
        f: 1200,
        f2: 620,
        q: .9
      }
    },
    air2: {
      fam: 'air',
      label: '反吸气流',
      noise: true,
      dur: .18,
      gain: .055,
      attack: .012,
      filter: {
        type: 'bandpass',
        f: 820,
        f2: 1420,
        q: .9
      }
    },
    /* 纸页：选项浮现 / 切换存档 */
    paper: {
      fam: 'air',
      label: '纸页',
      noise: true,
      dur: .16,
      gain: .06,
      attack: .005,
      filter: {
        type: 'highpass',
        f: 2200,
        q: .6
      }
    },
    paper2: {
      fam: 'air',
      label: '厚纸翻页',
      noise: true,
      dur: .22,
      gain: .07,
      attack: .004,
      filter: {
        type: 'highpass',
        f: 1500,
        q: .6
      }
    },
    /* 风：段落 / 场景切换（长一点） */
    wind: {
      fam: 'air',
      label: '风',
      noise: true,
      dur: .55,
      gain: .07,
      attack: .140,
      filter: {
        type: 'bandpass',
        f: 420,
        f2: 760,
        q: .5
      }
    },
    /* 雨：极轻的底噪（打字段落时也压得住） */
    rain: {
      fam: 'air',
      label: '雨',
      noise: true,
      dur: .40,
      gain: .045,
      attack: .020,
      filter: {
        type: 'highpass',
        f: 3200,
        q: .5
      }
    },
    /* 呼吸：记忆 / 情绪 */
    breath: {
      fam: 'air',
      label: '呼吸',
      noise: true,
      dur: .42,
      gain: .05,
      attack: .120,
      filter: {
        type: 'bandpass',
        f: 700,
        f2: 340,
        q: .7
      }
    },
    /* 磁带嘶声：复古场景 */
    hiss: {
      fam: 'air',
      label: '磁带嘶声',
      noise: true,
      dur: .28,
      gain: .032,
      attack: .020,
      filter: {
        type: 'highpass',
        f: 4800,
        q: .4
      }
    },
    /* 细响：细微动静 */
    rustle: {
      fam: 'air',
      label: '细响',
      noise: true,
      dur: .18,
      gain: .05,
      attack: .006,
      filter: {
        type: 'bandpass',
        f: 2400,
        f2: 1600,
        q: .8
      }
    },
    /* ---- glass · 玻璃与水滴（热点 / 细碎收获） ---- */
    /* 玻璃：热点 */
    glass: {
      fam: 'glass',
      label: '玻璃',
      osc: 'sine',
      f: 1760,
      f2: 2100,
      dur: .18,
      gain: .08,
      attack: .002,
      partial: 3.1,
      partialGain: .22
    },
    glass2: {
      fam: 'glass',
      label: '玻璃高音',
      osc: 'sine',
      f: 2637,
      f2: 3136,
      dur: .14,
      gain: .06,
      attack: .001,
      partial: 2.8,
      partialGain: .18
    },
    /* 水滴：线索 */
    drop: {
      fam: 'glass',
      label: '水滴',
      osc: 'sine',
      f: 1200,
      f2: 2500,
      dur: .12,
      gain: .10,
      attack: .001
    },
    /* 冰棱：冷色调 */
    icicle: {
      fam: 'glass',
      label: '冰棱',
      osc: 'sine',
      f: 3136,
      f2: 2637,
      dur: .32,
      gain: .05,
      attack: .004,
      partial: 3.1,
      partialGain: .20
    },
    /* 火星：极短的亮点 */
    spark: {
      fam: 'glass',
      label: '火星',
      noise: true,
      dur: .075,
      gain: .06,
      attack: .001,
      filter: {
        type: 'bandpass',
        f: 4200,
        f2: 2600,
        q: 1.4
      }
    },
    /* ---- low · 低频（时钟 / 出错 / 心跳） ---- */
    /* 时钟脉冲 */
    pulse: {
      fam: 'low',
      label: '脉冲',
      osc: 'sine',
      f: 660,
      f2: 660,
      dur: .5,
      gain: .09,
      attack: .02
    },
    /* 低沉一记：出错 / 锁定 */
    thud: {
      fam: 'low',
      label: '闷响',
      osc: 'sine',
      f: 150,
      f2: 70,
      dur: .28,
      gain: .18,
      attack: .002
    },
    /* 心跳：紧张 / 害怕 */
    heart: {
      fam: 'low',
      label: '心跳',
      osc: 'sine',
      f: 82,
      f2: 56,
      dur: .24,
      gain: .20,
      attack: .003
    },
    /* 低频嗡：压抑的底 */
    low: {
      fam: 'low',
      label: '底嗡',
      osc: 'sine',
      f: 110,
      f2: 98,
      dur: .60,
      gain: .10,
      attack: .030
    },
    /* 闷鼓：章节收束 */
    boom: {
      fam: 'low',
      label: '闷鼓',
      osc: 'sine',
      f: 130,
      f2: 46,
      dur: .45,
      gain: .15,
      attack: .004
    },
    /* ---- swell · 起落（幕布 / 结局 / 转场） ---- */
    /* 幕布拉起：结局 / 开始 */
    swell: {
      fam: 'swell',
      label: '幕布',
      osc: 'sine',
      f: 220,
      f2: 520,
      dur: .85,
      gain: .09,
      attack: .16
    },
    swell2: {
      fam: 'swell',
      label: '起幕',
      osc: 'sine',
      f: 330,
      f2: 660,
      dur: .7,
      gain: .09,
      attack: .12
    },
    /* 上扬 / 下落：转场 */
    rise: {
      fam: 'swell',
      label: '上扬',
      osc: 'triangle',
      f: 300,
      f2: 900,
      dur: .6,
      gain: .075,
      attack: .06
    },
    fall: {
      fam: 'swell',
      label: '下落',
      osc: 'sine',
      f: 900,
      f2: 300,
      dur: .6,
      gain: .075,
      attack: .02
    },
    /* 微光：记忆 / 结局（很轻，拖得长） */
    shimmer: {
      fam: 'swell',
      label: '微光',
      osc: 'sine',
      f: 440,
      f2: 880,
      dur: 1.2,
      gain: .055,
      attack: .30,
      partial: 2.5,
      partialGain: .22
    },
    /* 帷幕：换场（噪声版幕布） */
    veil: {
      fam: 'swell',
      label: '帷幕',
      noise: true,
      dur: .85,
      gain: .06,
      attack: .240,
      filter: {
        type: 'bandpass',
        f: 600,
        f2: 1400,
        q: .6
      }
    },
    /* ---- v1.7 新增：木石细分（key）---- */
    castanet: {
      fam: 'key',
      label: '响板',
      noise: true,
      dur: .040,
      gain: .09,
      attack: .001,
      filter: {
        type: 'bandpass',
        f: 2600,
        f2: 1700,
        q: 1.7
      }
    },
    pebble: {
      fam: 'key',
      label: '卵石',
      osc: 'sine',
      f: 540,
      f2: 400,
      dur: .050,
      gain: .09,
      attack: .001
    },
    slate: {
      fam: 'key',
      label: '石板',
      osc: 'triangle',
      f: 320,
      f2: 240,
      dur: .070,
      gain: .11,
      attack: .002
    },
    muyu: {
      fam: 'key',
      label: '木鱼',
      osc: 'sine',
      f: 880,
      f2: 620,
      dur: .075,
      gain: .12,
      attack: .002
    },
    /* ---- v1.7 新增：金属细分（bell）---- */
    windbell: {
      fam: 'bell',
      label: '风铃',
      osc: 'sine',
      f: 1568,
      f2: 2093,
      dur: .50,
      gain: .055,
      attack: .004,
      partial: 2.4,
      partialGain: .20
    },
    clapper: {
      fam: 'bell',
      label: '铃舌',
      osc: 'sine',
      f: 760,
      f2: 700,
      dur: .24,
      gain: .09,
      attack: .003,
      partial: 1.5,
      partialGain: .16
    },
    brass: {
      fam: 'bell',
      label: '铜片',
      osc: 'triangle',
      f: 1318,
      f2: 1318,
      dur: .34,
      gain: .07,
      attack: .002,
      partial: 3.2,
      partialGain: .22
    },
    /* ---- v1.7 新增：纸张细分（air）---- */
    xuan: {
      fam: 'air',
      label: '宣纸',
      noise: true,
      dur: .120,
      gain: .045,
      attack: .003,
      filter: {
        type: 'highpass',
        f: 2700,
        q: .5
      }
    },
    waxpaper: {
      fam: 'air',
      label: '蜡纸',
      noise: true,
      dur: .100,
      gain: .05,
      attack: .002,
      filter: {
        type: 'bandpass',
        f: 1900,
        f2: 2500,
        q: 1.2
      }
    },
    /* ---- v1.7 新增：水声细分（glass）---- */
    stream: {
      fam: 'glass',
      label: '溪水',
      noise: true,
      dur: .550,
      gain: .04,
      attack: .060,
      filter: {
        type: 'bandpass',
        f: 900,
        f2: 1700,
        q: .8
      }
    },
    surge: {
      fam: 'glass',
      label: '潮涌',
      noise: true,
      dur: .900,
      gain: .05,
      attack: .180,
      filter: {
        type: 'bandpass',
        f: 380,
        f2: 940,
        q: .6
      }
    },
    splash: {
      fam: 'glass',
      label: '水花',
      noise: true,
      dur: .075,
      gain: .055,
      attack: .001,
      filter: {
        type: 'bandpass',
        f: 1400,
        f2: 2600,
        q: 1.0
      }
    },
    /* =======================================================
       v1.9 · 夜莺的一套音色
       -------------------------------------------------------
       目标：好听、贴题、能久听。
         · 鸟鸣  用「音序」做（四五个短音连起来，带泛音与空间），
                 不做成电子「哔」—— 它是这本书的题眼。
         · 琴    拨弦包络（前 1/5 掉到三分之一）+ 三个泛音，
                 像指甲擦过弦，而不是 MIDI 钢琴。
         · 钟    多泛音 + 长尾 + 一点空间，暖而不刺。
         · 木    短、闷、干，专门给「逐字输出」用 —— 高频事件必须
                 短于 80ms，否则几百个字会糊成一层噪音。
       ======================================================= */
    /* ---- 鸟 ---- */
    nightbird: {
      fam: 'bell',
      label: '夜莺',
      gain: .10,
      verb: .55,
      pan: .10,
      seq: [{
        f: 1760,
        d: .10,
        gap: .045
      }, {
        f: 2349,
        d: .075,
        gap: .05
      }, {
        f: 1976,
        d: .14,
        gap: .06
      }, {
        f: 1480,
        d: .24
      }]
    },
    nightbird2: {
      fam: 'bell',
      label: '夜莺·低',
      gain: .10,
      verb: .50,
      pan: -.14,
      seq: [{
        f: 1318,
        d: .12,
        gap: .05
      }, {
        f: 1760,
        d: .09,
        gap: .05
      }, {
        f: 1568,
        d: .22
      }]
    },
    nightbird3: {
      fam: 'bell',
      label: '夜莺·短',
      gain: .085,
      verb: .45,
      pan: .16,
      seq: [{
        f: 2093,
        d: .075,
        gap: .04
      }, {
        f: 1568,
        d: .13
      }]
    },
    nightbird4: {
      fam: 'bell',
      label: '夜莺·远',
      gain: .07,
      verb: .70,
      pan: -.22,
      seq: [{
        f: 1568,
        d: .13,
        gap: .07
      }, {
        f: 2093,
        d: .10,
        gap: .06
      }, {
        f: 1318,
        d: .28
      }]
    },
    /* ---- 琴（拨弦） ---- */
    guqin: {
      fam: 'bell',
      label: '古琴',
      osc: 'triangle',
      f: 392,
      dur: 1.50,
      gain: .12,
      attack: .004,
      pluck: true,
      verb: .34,
      partials: [[2, .24], [3, .11], [4.2, .05]]
    },
    guqin2: {
      fam: 'bell',
      label: '古琴·低',
      osc: 'triangle',
      f: 262,
      dur: 1.85,
      gain: .13,
      attack: .005,
      pluck: true,
      verb: .38,
      partials: [[2, .22], [3, .09], [4, .04]]
    },
    guqin3: {
      fam: 'bell',
      label: '古琴·高',
      osc: 'triangle',
      f: 523,
      dur: 1.30,
      gain: .105,
      attack: .004,
      pluck: true,
      verb: .32,
      partials: [[2, .20], [3, .08]]
    },
    /* ---- 暖钟（多泛音，长尾） ---- */
    warmbell: {
      fam: 'bell',
      label: '暖钟',
      osc: 'sine',
      f: 523,
      dur: 1.70,
      gain: .095,
      attack: .006,
      verb: .42,
      partials: [[2, .26], [2.76, .13], [5.4, .045]]
    },
    warmbell2: {
      fam: 'bell',
      label: '暖钟·低',
      osc: 'sine',
      f: 349,
      dur: 2.10,
      gain: .10,
      attack: .008,
      verb: .46,
      partials: [[2, .24], [2.9, .12], [5.2, .04]]
    },
    deepbell: {
      fam: 'bell',
      label: '深井钟',
      osc: 'sine',
      f: 196,
      dur: 2.60,
      gain: .11,
      attack: .012,
      verb: .60,
      partials: [[2, .20], [3.1, .10], [4.4, .04]]
    },
    glassbell: {
      fam: 'bell',
      label: '玻璃钟',
      osc: 'sine',
      f: 1175,
      dur: 1.10,
      gain: .07,
      attack: .003,
      verb: .30,
      partials: [[2, .22], [3.5, .10]]
    },
    /* ---- 竹与风 ---- */
    dizi: {
      fam: 'air',
      label: '竹笛',
      osc: 'sine',
      f: 587,
      dur: .85,
      gain: .065,
      attack: .075,
      verb: .42,
      partials: [[2, .10]]
    },
    dizi2: {
      fam: 'air',
      label: '竹笛·低',
      osc: 'sine',
      f: 440,
      dur: 1.00,
      gain: .07,
      attack: .090,
      verb: .45,
      partials: [[2, .09]]
    },
    reed: {
      fam: 'air',
      label: '芦管',
      osc: 'triangle',
      f: 330,
      dur: .70,
      gain: .06,
      attack: .055,
      verb: .38,
      partials: [[2, .12], [3, .05]]
    },
    /* ---- 木（逐字输出专用：短、干、不抢戏） ---- */
    woodsoft: {
      fam: 'key',
      label: '软木',
      osc: 'sine',
      f: 520,
      f2: 430,
      dur: .070,
      gain: .115,
      attack: .002,
      verb: .06,
      partials: [[2, .10]]
    },
    woodsoft2: {
      fam: 'key',
      label: '软木·高',
      osc: 'sine',
      f: 700,
      f2: 560,
      dur: .055,
      gain: .095,
      attack: .002,
      verb: .05
    },
    woodsoft3: {
      fam: 'key',
      label: '软木·低',
      osc: 'sine',
      f: 360,
      f2: 300,
      dur: .085,
      gain: .12,
      attack: .003,
      verb: .07
    },
    paper3: {
      fam: 'air',
      label: '薄纸',
      noise: true,
      dur: .13,
      gain: .05,
      attack: .004,
      filter: {
        type: 'highpass',
        f: 2400,
        q: .5
      }
    },
    ember: {
      fam: 'low',
      label: '烛芯',
      noise: true,
      dur: .18,
      gain: .045,
      attack: .020,
      filter: {
        type: 'bandpass',
        f: 1100,
        f2: 700,
        q: .8
      }
    }
  };

  /* 音色家族：设置面板按这个顺序分组（想加新分组：这里加一个 key，
     再给上面几条音色写上同名 fam 即可） */
  var TONE_FAMS = {
    key: '敲 击',
    bell: '铃 钟',
    air: '气 流',
    glass: '玻 璃',
    low: '低 频',
    swell: '起 落'
  };

  /* =========================================================
     3 · 事件默认表（故事不写 events 就用这一套）
     ---------------------------------------------------------
     gain      : 0–1，这个事件自身的音量
     throttle  : 毫秒，同一事件的最小间隔（打字必须节流）
     ========================================================= */
  var DEFAULT_EVENTS = {
    type: {
      tone: 'tick',
      gain: .55,
      throttle: 52
    },
    // 逐字
    punct: {
      tone: 'tap',
      gain: .75,
      throttle: 80
    },
    // 句末 。！？
    comma: {
      tone: 'tick',
      gain: .42,
      throttle: 70
    },
    // 顿逗 ，、；：
    para: {
      tone: 'air',
      gain: .55,
      throttle: 400
    },
    // 一段打完
    choices: {
      tone: 'paper',
      gain: .8,
      throttle: 500
    },
    // 选项浮现
    choice: {
      tone: 'knock',
      gain: .9,
      throttle: 120
    },
    // 选了一个
    clue: {
      tone: 'chime',
      gain: 1,
      throttle: 200
    },
    // 得到线索
    memory: {
      tone: 'chime2',
      gain: .9,
      throttle: 200
    },
    // 记忆 +
    bond: {
      tone: 'chime3',
      gain: .9,
      throttle: 200
    },
    // 羁绊 +
    achievement: {
      tone: 'bell',
      gain: 1,
      throttle: 400
    },
    // 成就解锁
    night: {
      tone: 'bell2',
      gain: 1,
      throttle: 400
    },
    // 新的夜解锁
    hotspot: {
      tone: 'glass',
      gain: .9,
      throttle: 180
    },
    // 点了热点
    panelOpen: {
      tone: 'air',
      gain: .7,
      throttle: 200
    },
    // 打开面板
    panelClose: {
      tone: 'air2',
      gain: .7,
      throttle: 200
    },
    // 关闭面板
    ending: {
      tone: 'swell',
      gain: 1,
      throttle: 800
    },
    // 进入结局
    start: {
      tone: 'swell2',
      gain: .9,
      throttle: 600
    },
    // 开始 / 继续 / 切夜
    title: {
      tone: 'air2',
      gain: .7,
      throttle: 400
    },
    // 回到标题
    skip: {
      tone: 'tick',
      gain: .5,
      throttle: 150
    },
    // 跳过打字
    click: {
      tone: 'tap',
      gain: .5,
      throttle: 60
    },
    // 通用按钮
    theme: {
      tone: 'chime',
      gain: .8,
      throttle: 300
    },
    // 换主题
    slot: {
      tone: 'paper',
      gain: .8,
      throttle: 300
    },
    // 切换存档
    clock: {
      tone: 'pulse',
      gain: .7,
      throttle: 900
    },
    // 时钟脉冲
    error: {
      tone: 'thud',
      gain: .9,
      throttle: 400
    },
    // 出错提示

    /* v1.7 新增：界面交互 5 件套。
       节流红线：toggle/tab/slider/save ≤ 200ms，wheel ≤ 120ms（PRD R5.1） */
    toggle: {
      tone: 'lever',
      gain: .60,
      throttle: 120
    },
    // 开关类操作（音效/BGM/震动/朗读/自动跟随/光影层/逐项展开）
    tab: {
      tone: 'paper2',
      gain: .55,
      throttle: 150
    },
    // 切 tab / 设置分区折叠头展开收起
    slider: {
      tone: 'dot',
      gain: .40,
      throttle: 200
    },
    // 滑杆落手一记（松手不补）
    wheel: {
      tone: 'dot',
      gain: .28,
      throttle: 110
    },
    // 轮盘「经过」一张卡（极轻；确认切换仍是 slot）
    save: {
      tone: 'air2',
      gain: .35,
      throttle: 200
    } // 进度落盘（切档保存 + 自动存档）
  };

  /* =========================================================
     3.5 · 事件目录（v1.6）
     ---------------------------------------------------------
     只给「设置 › 音效 › 逐项音效」用：中文名 + 分组 + 一句提示。
     顺序 = 设置面板里的显示顺序；group 相同的事件会归到同一个小标题下。
     ★ 加一个新事件：① DEFAULT_EVENTS 里加一行 ② 这里加一行 ③ index.html 里
       找个地方喊 sfx('新事件名')。别的不用动。
     ========================================================= */
  var EVENT_META = [/* —— 正文：出现频率最高，音量默认偏轻 —— */
  {
    id: 'type',
    group: '正文',
    label: '逐字输出',
    hint: '每打出一个字响一次；节流 52ms，别调太响'
  }, {
    id: 'punct',
    group: '正文',
    label: '句末标点',
    hint: '。！？ 之后'
  }, {
    id: 'comma',
    group: '正文',
    label: '顿逗标点',
    hint: '，、；：—… 之后'
  }, {
    id: 'para',
    group: '正文',
    label: '段落结束',
    hint: '一段字全部打完'
  }, {
    id: 'skip',
    group: '正文',
    label: '跳过打字',
    hint: '点屏幕立刻显示全文'
  }, /* —— 选择 —— */
  {
    id: 'choices',
    group: '选择',
    label: '选项浮现',
    hint: '选项按钮滑上来'
  }, {
    id: 'choice',
    group: '选择',
    label: '选定选项',
    hint: '玩家点中某一个选项'
  }, /* —— 收获 —— */
  {
    id: 'clue',
    group: '收获',
    label: '得到线索',
    hint: '线索 +1'
  }, {
    id: 'memory',
    group: '收获',
    label: '记忆点亮',
    hint: '回忆 +1'
  }, {
    id: 'bond',
    group: '收获',
    label: '羁绊增加',
    hint: '羁绊 +1'
  }, {
    id: 'hotspot',
    group: '收获',
    label: '点击热点',
    hint: '正文里的可点区域'
  }, {
    id: 'achievement',
    group: '收获',
    label: '成就解锁',
    hint: '成就弹出来'
  }, {
    id: 'night',
    group: '收获',
    label: '解锁新的夜',
    hint: '新的一夜可以进入'
  }, /* —— 界面 —— */
  {
    id: 'panelOpen',
    group: '界面',
    label: '打开面板',
    hint: '线索 / 设置 / 存档…'
  }, {
    id: 'panelClose',
    group: '界面',
    label: '关闭面板',
    hint: '含「返回上一层」'
  }, {
    id: 'click',
    group: '界面',
    label: '通用按钮',
    hint: '没有专属音效的按钮都走这个'
  }, {
    id: 'theme',
    group: '界面',
    label: '切换主题',
    hint: '设置里点色板'
  }, {
    id: 'slot',
    group: '界面',
    label: '切换存档',
    hint: '存档轮盘换一张'
  }, {
    id: 'title',
    group: '界面',
    label: '回到标题',
    hint: '从正文退回标题屏'
  }, /* —— 起落 —— */
  {
    id: 'start',
    group: '起落',
    label: '开始 / 继续',
    hint: '进正文、切夜、重开本夜'
  }, {
    id: 'ending',
    group: '起落',
    label: '进入结局',
    hint: '结局页拉开'
  }, {
    id: 'clock',
    group: '起落',
    label: '时钟脉冲',
    hint: '正文里出现剧情时间'
  }, {
    id: 'error',
    group: '起落',
    label: '出错提示',
    hint: '红色提示条'
  }, /* v1.7 新增：界面交互 5 件套（开关 / 分页折叠 / 滑杆 / 轮盘经过 / 落盘） */
  {
    id: 'toggle',
    group: '界面',
    label: '开关切换',
    hint: '开关类按钮：音效 / BGM / 震动 / 朗读…'
  }, {
    id: 'tab',
    group: '界面',
    label: '切换分页',
    hint: '存档分页 / 设置分区折叠头'
  }, {
    id: 'slider',
    group: '界面',
    label: '滑杆落手',
    hint: '按下滑杆时一记，松手不补'
  }, {
    id: 'wheel',
    group: '界面',
    label: '轮盘经过',
    hint: '存档轮盘转过一张（极轻，与轻震同步）'
  }, {
    id: 'save',
    group: '起落',
    label: '进度落盘',
    hint: '切换存档 / 自动存档写盘'
  }];

  /* =========================================================
     4 · WebAudio 底座（懒创建；缺 API 一律静默）
     ========================================================= */
  var AC = null; // null = 还没建；false = 这台设备没有
  var OUT = null; // 总音量节点（玩家音量 × 故事音量，0–1）
  var OUT_LEVEL = -1;
  /* v4.1 · 主输出链：OUT → MASTER（补偿）→ LIMIT（限幅）→ destination
     ---------------------------------------------------------
     为什么需要它：整条链路是「玩家音量 × 故事 volume × 事件 gain ×
     音型 gain × 音色 amp」五六层相乘，每一层都小于 1，叠起来把整盘
     声音压到了 −30 dBFS 以下（打字音实测 −52 dBFS）—— 手机上无论
     把音量拉到多少都听不见，听起来就是「没声音」。
     补偿 +15.6 dB 之后，最响的一记落在 −6…−8 dBFS（手机能听清、
     不刺耳），再串一级限幅器吃掉和弦叠加时的瞬时峰值，绝不削波。
     ⚠ 这两个常量是「整盘响度」的唯一旋钮：
       觉得整体还是小 → 调大 MASTER_LIN（每 +1 ≈ +1.7 dB）
       觉得吵 / 破音   → 调小 MASTER_LIN，或把 LIMIT_THRESHOLD 往下压 */
  var MASTER = null; // 补偿增益
  var LIMIT = null; // 限幅器
  var MASTER_LIN = 6.0; // +15.6 dB
  var LIMIT_THRESHOLD = -6; // dBFS
  var LIMIT_KNEE = 4; // dB
  var LIMIT_RATIO = 12;
  var SYNTH_LIFT = 1.35; // 合成音色相对钢琴再抬一点，两套方案响度别差太多
  var BGM_TRIM = 2.6; // BGM 走 <audio>，不经过上面的补偿，单独补
  var NOISE_BUF = null;
  var VERB_IN = null; // 混响送入口（懒建，见 audio()）
  var SPACE = null; // 立体声空间总线（v3.8：早期反射 + ping-pong 尾音）
  var SPACE_MODE = 'stereo'; // off / stereo / wide

  /* 声像节点：新内核用 StereoPanner；iOS 10 / 老 Safari 没有它，
     退到 PannerNode（equalpower，开销和立体声增益差不多）；
     两者都没有就返回 null，由调用方直连（宁可单声道，不能没声）。 */
  function makePan(ac, v) {
    try {
      if (Math.abs(v) < .01) return null;
      if (ac.createStereoPanner) {
        var p = ac.createStereoPanner();
        p.pan.value = clamp(num(v, 0), -1, 1);
        return p;
      }
      if (ac.createPanner) {
        var q = ac.createPanner();
        q.panningModel = 'equalpower';
        q.distanceModel = 'linear';
        q.refDistance = 1;
        q.rolloffFactor = 0;
        try {
          q.setPosition(clamp(num(v, 0), -1, 1), 0, .6);
        } catch (e) {}
        return q;
      }
    } catch (e) {}
    return null;
  }
  function gainTo(node, v, t, glide) {
    try {
      if (glide > 0) node.gain.setTargetAtTime(Math.max(0.00001, v), t, glide);else node.gain.value = v;
    } catch (e) {
      try {
        node.gain.value = v;
      } catch (e2) {}
    }
  }

  /* =========================================================
     空间总线（v3.8）
     ---------------------------------------------------------
     旧版是一条「单抽头 + 反馈」的延迟：有尾巴，但粘在正中间，
     听起来像浴室，不像房间。这一版做三件事：
        ① 早期反射：11ms / 17ms 两个短抽头，左右分得很开
          —— 人耳判断「房间多大」主要靠它，而不是靠尾巴；
       ② 尾音 ping-pong：左右两条延迟互相喂，声音在两边
          来回衰减，这是「环绕」感的来源；
       ③ 三条空间模式（关 / 立体声 / 环绕），只调增益与
          延迟差，不重建节点 —— 切换时没有咔哒声。
      送进来的仍然是单声道（各音色自己的 send），到这里才展开
     成立体声。干声不走这条总线，所以逐字音不会被糊掉。
     ========================================================= */
  function buildSpace(ac, out) {
    var sp = {
      er: [],
      erD: [],
      fb: []
    };
    var din = ac.createGain();
    din.gain.value = 1;

    /* ① 早期反射：两个抽头，一左一右 */
    [[0.011, -0.92], [0.017, 0.92]].forEach(function (cfg) {
      var d = ac.createDelay(0.08);
      var g = ac.createGain();
      try {
        d.delayTime.value = cfg[0];
      } catch (e) {}
      g.gain.value = 0.09;
      din.connect(d);
      d.connect(g);
      var p = makePan(ac, cfg[1]);
      if (p) {
        g.connect(p);
        p.connect(out);
      } else g.connect(out);
      sp.er.push(g);
      sp.erD.push(d);
    });

    /* ② 尾音：左右两条延迟 + 交叉反馈 */
    var dL = ac.createDelay(0.9),
      dR = ac.createDelay(0.9);
    try {
      dL.delayTime.value = 0.023;
      dR.delayTime.value = 0.031;
    } catch (e) {}
    var dampL = ac.createBiquadFilter(),
      dampR = ac.createBiquadFilter();
    dampL.type = 'lowpass';
    dampR.type = 'lowpass';
    dampL.frequency.value = 4200;
    dampR.frequency.value = 3400;
    var fL = ac.createGain(),
      fR = ac.createGain();
    fL.gain.value = 0.30;
    fR.gain.value = 0.32;
    var gL = ac.createGain(),
      gR = ac.createGain();
    gL.gain.value = 0.55;
    gR.gain.value = 0.55;
    din.connect(dL);
    dL.connect(dampL);
    dampL.connect(gL);
    var pL = makePan(ac, -1);
    if (pL) {
      gL.connect(pL);
      pL.connect(out);
    } else gL.connect(out);
    dampL.connect(fL);
    fL.connect(dR);
    din.connect(dR);
    dR.connect(dampR);
    dampR.connect(gR);
    var pR = makePan(ac, 1);
    if (pR) {
      gR.connect(pR);
      pR.connect(out);
    } else gR.connect(out);
    dampR.connect(fR);
    fR.connect(dL);
    sp.in = din;
    sp.wetL = gL;
    sp.wetR = gR;
    sp.dL = dL;
    sp.dR = dR;
    sp.fb = [fL, fR];
    sp.damp = [dampL, dampR];
    sp.mode = '';
    return sp;
  }

  /* 三种空间模式：只调参数，不重建节点 */
  var SPACE_CFG = {
    off: {
      wet: 0.00,
      er: 0.000,
      fb: 0.24,
      dl: 0.023,
      dr: 0.031,
      lp: [3600, 3000]
    },
    stereo: {
      wet: 0.55,
      er: 0.090,
      fb: 0.30,
      dl: 0.023,
      dr: 0.031,
      lp: [4200, 3400]
    },
    wide: {
      wet: 1.05,
      er: 0.200,
      fb: 0.46,
      dl: 0.015,
      dr: 0.043,
      lp: [5200, 3900]
    }
  };
  function applySpace(mode, glide) {
    var m = mode === 'off' || mode === 'wide' ? mode : 'stereo';
    SPACE_MODE = m;
    if (!SPACE || !AC) return;
    var cfg = SPACE_CFG[m];
    var t = AC.currentTime;
    var g = glide == null ? 0.05 : glide;
    gainTo(SPACE.wetL, cfg.wet, t, g);
    gainTo(SPACE.wetR, cfg.wet, t, g);
    SPACE.er.forEach(function (node) {
      gainTo(node, cfg.er, t, g);
    });
    gainTo(SPACE.fb[0], cfg.fb, t, g);
    gainTo(SPACE.fb[1], cfg.fb * 1.06, t, g);
    try {
      SPACE.dL.delayTime.setTargetAtTime(cfg.dl, t, g);
    } catch (e) {}
    try {
      SPACE.dR.delayTime.setTargetAtTime(cfg.dr, t, g);
    } catch (e) {}
    try {
      SPACE.damp[0].frequency.setTargetAtTime(cfg.lp[0], t, g);
    } catch (e) {}
    try {
      SPACE.damp[1].frequency.setTargetAtTime(cfg.lp[1], t, g);
    } catch (e) {}
    SPACE.mode = m;
  }

  /* =========================================================
     主输出链（v4.1）
     ---------------------------------------------------------
     老版本把 OUT 直接接到 destination：所有音色 / 钢琴 / 混响的
     增益全都在 1 以下层层相乘，没有任何补偿，最终峰值只有
     −25…−30 dBFS（打字音 −52 dBFS）—— 这就是「音量拉到 100%
     还是没声音」的真正原因：不是玩家音量没生效，而是天花板太低。
      现在中间串两级：
       MASTER  固定补偿（把整盘抬回手机可听区间）
       LIMIT   限幅器（阈值 −6 dB，12:1）—— 和弦 / 连击叠加时
               瞬时峰值被压住，不会削波，也就不会被手机外放的
               「大音量保护」直接掐掉
     失败（老内核没有 DynamicsCompressor）→ 退回直连 + 只用补偿，
     宁可少一层保护，也不能没声音。
     ========================================================= */
  function buildMaster(ac, out) {
    try {
      var m = ac.createGain();
      m.gain.value = MASTER_LIN;
      MASTER = m;
      out.connect(m);
      try {
        if (ac.createDynamicsCompressor) {
          var c = ac.createDynamicsCompressor();
          c.threshold.value = LIMIT_THRESHOLD;
          c.knee.value = LIMIT_KNEE;
          c.ratio.value = LIMIT_RATIO;
          c.attack.value = 0.003;
          c.release.value = 0.25;
          m.connect(c);
          c.connect(ac.destination);
          LIMIT = c;
          return;
        }
      } catch (e) {
        LIMIT = null;
      }
      m.connect(ac.destination);
    } catch (e) {
      /* 连补偿都建不出来：直接接出去（与旧版一致） */
      try {
        out.connect(ac.destination);
      } catch (e2) {}
    }
  }
  function audio() {
    if (AC === false) return null;
    if (!AC) {
      try {
        var Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) {
          AC = false;
          return null;
        }
        AC = new Ctor();
      } catch (e) {
        AC = false;
        return null;
      }
    }
    if (AC.state === 'suspended') {
      try {
        var pr = AC.resume();
        /* 没有用户手势时 resume() 会 reject；这里吞掉，避免控制台红字 */
        if (pr && typeof pr.catch === 'function') pr.catch(function () {});
      } catch (e) {}
    }
    if (!OUT) {
      try {
        OUT = AC.createGain();
        OUT.gain.value = 0.0001; // 第一次播放时再抬到实际音量，避免"啪"的一声
        buildMaster(AC, OUT);
        OUT_LEVEL = -1;

        /* v1.9 · 一条极简的「空间」：钟、琴、鸟鸣都往这里送一点，
           声音才不会贴在耳膜上；打字声一律不送（dry），否则几百个
           短音会糊成一片混响。
           v3.8 · 升级为立体声：早期反射 + 左右 ping-pong 尾音。 */
        SPACE = buildSpace(AC, OUT);
        VERB_IN = SPACE.in;
        applySpace(SPACE_MODE, 0);
      } catch (e) {
        VERB_IN = null;
      }
    }

    /* v3.7 · 钢琴层：把 AudioContext / 总音量 / 混响入口交给它。
       它自己负责加载 17 个采样（music/piano/），失败就回退合成钢琴；
       这里只交底座，不影响原有 61 个合成音色。 */
    try {
      if (window.NGPiano && window.NGPiano.init) {
        window.NGPiano.init(AC, OUT, VERB_IN, function () {
          outNode(AC);
        });
      }
    } catch (e) {}
    return AC;
  }

  /* 音效音量 = 玩家「音效」音量 × 故事配置的 volume；每次播放前同步一次（拖动滑杆即时生效） */
  function sfxGain() {
    return clamp01(S.user.volume) * clamp01(S.cfgVolume);
  }

  /* BGM 音量（v1.6 起与音效分开）：
       玩家没单独设过 bgmVolume（老存档 / 只调过音效）→ 沿用音效音量，
       保持 v1.5「一个滑杆管两个」的行为，老存档听起来完全一样；
       玩家在「设置 › 音效 › 背景音乐」里拖过 → 用那一个。 */
  function bgmUserVolume() {
    var v = S.user.bgmVolume;
    return clamp01(v === undefined || v === null ? S.user.volume : num(v, S.user.volume));
  }

  /* 某一段 BGM 该放多大：曲子自己的 volume × 玩家 BGM 音量 × 故事总音量
     × BGM_TRIM。BGM 走的是 <audio> 元素，不经过主输出链的补偿，
     所以这里单独补一次；不然 100% 音量下它只有 −34 LUFS，手机外放
     基本听不见（听感与「没声音」没有区别）。 */
  function bgmLevel(item) {
    return clamp01(num(item && item.volume, .35) * bgmUserVolume() * clamp01(S.cfgVolume) * BGM_TRIM);
  }
  function outNode(ac) {
    var v = Math.max(0.0001, sfxGain());
    if (OUT && Math.abs(v - OUT_LEVEL) > 0.001) {
      try {
        OUT.gain.setTargetAtTime(v, ac.currentTime, 0.008);
      } catch (e) {
        OUT.gain.value = v;
      }
      OUT_LEVEL = v;
    }
    return OUT;
  }
  function noiseBuffer(ac) {
    if (NOISE_BUF) return NOISE_BUF;
    try {
      var len = Math.floor(ac.sampleRate * 0.5);
      var buf = ac.createBuffer(1, len, ac.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      NOISE_BUF = buf;
    } catch (e) {
      NOISE_BUF = null;
    }
    return NOISE_BUF;
  }

  /* 合成一个音色（名字 → TONES）
     ---------------------------------------------------------
     v1.9 在原来的「一个振荡器 + 一个泛音」上加了三件事：
       partials  [[ratio, gain], …]  多泛音（钟 / 琴 / 玻璃的金属感）
       seq       [{f, d}, …]         音序（夜莺的一串啼叫；每个音自带包络）
       pan / verb                    左右位置 / 送多少进空间
     三者都是可选的，老音色的听感不变。 */
  function playTone(name, gain, rate) {
    var spec = TONES[name] || TONES.tap;
    var ac = audio();
    if (!ac || !OUT) return;
    var out = clamp01(gain) * clamp01(num(spec.gain, .12)) * SYNTH_LIFT;
    if (out <= 0.0008) return;
    var k = clamp(num(rate, 1), 0.4, 2.5);
    var t0 = ac.currentTime + 0.004;
    var bus = outNode(ac);

    /* 声像：±1，缺省居中；浏览器不支持就直连 */
    var dest = bus;
    if (spec.pan) {
      var p = makePan(ac, spec.pan);
      if (p) {
        p.connect(bus);
        dest = p;
      }
    }
    try {
      /* —— 音序：一串短音（夜莺的啼叫） —— */
      if (spec.seq && spec.seq.length) {
        var send = ac.createGain();
        send.gain.value = 1;
        send.connect(dest);
        if (VERB_IN && spec.verb) {
          var vg = ac.createGain();
          vg.gain.value = clamp01(num(spec.verb, 0)) * 0.5;
          send.connect(vg);
          vg.connect(VERB_IN);
        }
        var at = t0;
        spec.seq.forEach(function (n) {
          var d = Math.max(.04, num(n.d, .12) / k);
          var o = ac.createOscillator();
          var g = ac.createGain();
          o.type = n.type || 'sine';
          var f = Math.max(60, num(n.f, 1200) * k);
          o.frequency.setValueAtTime(f, at);
          if (n.f2) o.frequency.exponentialRampToValueAtTime(Math.max(40, n.f2 * k), at + d);
          g.gain.setValueAtTime(0.0001, at);
          g.gain.linearRampToValueAtTime(out, at + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, at + d);
          o.connect(g);
          g.connect(send);
          o.start(at);
          o.stop(at + d + 0.02);
          /* 每一声带一点泛音，像鸟的喉咙，而不是纯正弦的电子音 */
          var pg = ac.createGain();
          pg.gain.setValueAtTime(Math.max(0.0002, out * 0.16), at);
          pg.gain.exponentialRampToValueAtTime(0.0001, at + d * 0.8);
          pg.connect(send);
          var po = ac.createOscillator();
          po.type = 'sine';
          po.frequency.setValueAtTime(Math.max(40, f * 2.01), at);
          po.connect(pg);
          po.start(at);
          po.stop(at + d);
          at += d + num(n.gap, 0.045);
        });
        return;
      }
      var dur = Math.max(0.03, num(spec.dur, .1) / k);
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(out, t0 + Math.max(0.001, num(spec.attack, .004)));
      /* 拨弦（古琴 / 木）：前 1/5 就掉到三分之一，之后慢慢散 */
      if (spec.pluck) {
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, out * 0.34), t0 + dur * 0.14);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      } else {
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      }
      g.connect(dest);
      if (VERB_IN && spec.verb) {
        var _vg = ac.createGain();
        _vg.gain.value = clamp01(num(spec.verb, 0)) * 0.6;
        g.connect(_vg);
        _vg.connect(VERB_IN);
      }
      if (spec.noise) {
        var buf = noiseBuffer(ac);
        if (!buf) return;
        var src = ac.createBufferSource();
        src.buffer = buf;
        var f = spec.filter || {};
        var flt = ac.createBiquadFilter();
        flt.type = f.type || 'bandpass';
        flt.frequency.setValueAtTime(Math.max(40, num(f.f, 1000) * k), t0);
        if (f.f2) {
          flt.frequency.exponentialRampToValueAtTime(Math.max(40, num(f.f2, 1000) * k), t0 + dur);
        }
        flt.Q.value = num(f.q, 1);
        src.connect(flt);
        flt.connect(g);
        src.start(t0);
        src.stop(t0 + dur + 0.03);
        return;
      }
      var o = ac.createOscillator();
      o.type = spec.osc || 'sine';
      o.frequency.setValueAtTime(Math.max(20, num(spec.f, 600) * k), t0);
      if (spec.f2) {
        o.frequency.exponentialRampToValueAtTime(Math.max(20, num(spec.f2, 600) * k), t0 + dur);
      }
      o.connect(g);
      o.start(t0);
      o.stop(t0 + dur + 0.03);

      /* 泛音：铃声 / 琴声的金属与木头味都在这里。
         v1.9 起支持多个泛音（partials），旧的单泛音（partial）继续能用。 */
      var parts = [];
      if (Array.isArray(spec.partials)) {
        spec.partials.forEach(function (p) {
          parts.push({
            ratio: num(p[0], 2),
            gain: num(p[1], .2),
            decay: num(p[2], 1)
          });
        });
      } else if (spec.partial) {
        parts.push({
          ratio: num(spec.partial, 2),
          gain: num(spec.partialGain, .28),
          decay: 1
        });
      }
      parts.forEach(function (p, i) {
        var pg = ac.createGain();
        var pv = out * p.gain;
        if (pv < 0.0006) return;
        pg.gain.setValueAtTime(pv, t0);
        pg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * (0.55 + 0.45 * p.decay));
        pg.connect(dest);
        var po = ac.createOscillator();
        po.type = 'sine';
        po.frequency.setValueAtTime(Math.max(20, num(spec.f, 600) * p.ratio * k), t0);
        po.connect(pg);
        po.start(t0);
        po.stop(t0 + dur + 0.05);
      });
    } catch (e) {/* 合成失败 = 这个音不响，剧情照常 */}
  }

  /* =========================================================
     5 · 音频文件（可选：故事自己带的 mp3 / wav / ogg）
     ---------------------------------------------------------
     每个 url 只缓存一个 <audio>；重复播放从头开始（配合 throttle 够用）。
     ========================================================= */
  var FILE_CACHE = {};
  function fileEl(url) {
    if (!url) return null;
    if (FILE_CACHE[url]) return FILE_CACHE[url];
    try {
      var el = new Audio();
      el.src = url;
      el.preload = 'auto';
      el.__ngUrl = url;
      FILE_CACHE[url] = el;
      return el;
    } catch (e) {
      return null;
    }
  }

  /* 返回 true = 已经交给 <audio>；false = 没有可用的文件播放器
     v4.1：文件走的是 <audio>，不经过主输出链，音量用「开方」曲线补：
     线性值 0.82 → 0.90，0.5 → 0.71，0 仍然是 0 —— 滑杆照样管用，
     但不会像线性那样把整盘压到听不见。 */
  function playFile(url, gain, rate, onFail) {
    var el = fileEl(url);
    if (!el) return false;
    try {
      el.pause();
      el.currentTime = 0;
      var v = clamp01(sfxGain() * clamp01(gain));
      el.volume = clamp01(v > 0 ? Math.sqrt(v) : 0);
      el.playbackRate = clamp(num(rate, 1), 0.5, 2);
      var p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(null, function () {
          if (typeof onFail === 'function') onFail();
        });
      }
    } catch (e) {
      if (typeof onFail === 'function') onFail();
    }
    return true;
  }

  /* =========================================================
     6 · 事件 → 内部音效描述（v1.6：四级优先级）
     ---------------------------------------------------------
     同一个事件可能有四种来源，按优先级由高到低取：
        ① 玩家自选   设置 › 音效 › 逐项音效     S.user.tones[name]
                     —— 音色名 / 'off'（关掉）；玩家亲手选的永远最优先
       ② 玩家选的方案  js/sfx-presets.js      S.user.pack
                     —— 整套已经排好的音效（1、2、3、4…），只给音色名。
                        ⚠ 只覆盖「音色」这一层：故事若给这个事件指定了自己的
                        素材文件（file / url），方案绕开它、保留作者的声音。
       ③ 故事自带   music/storymusicN.js 的 events    S.cfg.events[name]
                     —— 决定 gain / throttle / rate / delay，以及方案没覆盖的音色
       ④ 内置默认   上面的 DEFAULT_EVENTS
                     —— 兜底，保证任何事件都有声音
      为什么方案排在故事前面：
       预置的 music/storymusic1.js 把 23 个事件全写满了。如果故事优先，
       玩家在设置里换方案就一个字都听不出来 —— 这个功能等于废掉。
       所以：故事写「音色」= 允许玩家换；故事写「文件」= 作者的声音，换不掉。
      另外「音量」单独一层：S.user.gains[name]（0–1）会覆盖这一事件最终的 gain，
     所以玩家可以只把「逐字输出」调轻，而保留方案里的其它音色。
      任何一层写 'off' / 'none' / false → 这个事件整个不响（返回 null）。
     ========================================================= */

  var own = function own(o, k) {
    return !!o && Object.prototype.hasOwnProperty.call(o, k);
  };

  /* ③ 方案里给这个事件排了什么音色（只认音色名，其余参数沿用默认，避免换方案把节流搞乱）
     v3.7：新增两种写法
       'piano'         → 用这个事件自己的钢琴音型
       'piano:clue'    → 借另一个事件的音型（少用，留给以后做变体） */
  function packEventOf(name) {
    var pkid = currentPack(); // 玩家没选过 → 用列表第一套（与设置面板显示一致）
    var pack = pkid ? packTable()[pkid] : null;
    var ev = pack && pack.events;
    var mix = pack && pack.mix ? String(pack.mix) : '';
    if (!own(ev, name)) return null;
    var raw = ev[name];
    if (raw === false || raw === null || raw === 'off' || raw === 'none') return {
      off: true
    };
    if (raw === 'piano') return {
      piano: name,
      mix: mix
    };
    if (typeof raw === 'string' && raw.indexOf('piano:') === 0) return {
      piano: raw.slice(6) || name,
      mix: mix
    };
    if (typeof raw === 'string') return TONES[raw] ? {
      tone: raw
    } : null;
    if (raw && typeof raw === 'object') {
      if (raw.piano) return {
        piano: String(raw.piano),
        mix: mix
      };
      if (TONES[raw.tone]) return {
        tone: raw.tone
      };
    }
    return null;
  }

  /* 当前方案用哪套钢琴混音（逐项选「钢琴」时沿用它） */
  function currentMix() {
    var pk = packTable()[currentPack()];
    return pk && pk.mix ? String(pk.mix) : 'close';
  }

  /* ② 故事配置 → 合并进 out；返回 false 表示「这条事件被故事关掉了」 */
  function mergeStoryEvent(out, raw) {
    if (raw === undefined) return true;
    if (raw === false || raw === null || raw === 'none' || raw === 'off') return false;
    if (typeof raw === 'string') {
      var t = raw.trim();
      if (!t || t === 'none' || t === 'off') return false;
      if (TONES[t]) out.tone = t;else out.url = absUrl(aliasOf(t));
      return true;
    }
    if (typeof raw !== 'object') return true;
    if (raw.tone && TONES[raw.tone]) out.tone = raw.tone;
    if (raw.tone === 'none') out.tone = '';
    var file = raw.url || raw.file || raw.src;
    if (file) out.url = absUrl(aliasOf(file));
    ['gain', 'rate', 'throttle', 'delay'].forEach(function (k) {
      if (raw[k] !== undefined) out[k] = raw[k];
    });
    if (raw.fallback === false) out.fallback = false;
    return true;
  }
  function eventSpec(name) {
    var def = DEFAULT_EVENTS[name] || {
      tone: 'tap',
      gain: .7
    };

    /* ④ 内置默认 → ③ 故事配置：先铺一层参数（gain / throttle 等），下面只覆盖音色 */
    var out = Object.assign({}, def);
    var cfg = S.cfg || {};
    var raw = own(cfg.events, name) ? cfg.events[name] : undefined;
    if (!mergeStoryEvent(out, raw)) return null;

    /* ② 方案：只覆盖「音色」；故事给了素材文件就不动它（见 §6 的说明）
       v3.7 例外：钢琴方案（piano / piano:*）是「整套重写」——
       它连故事自带的素材文件一起接管，否则「所有故事都换成钢琴」
       就做不到。旧版方案的行为一个字没改。 */
    var pk = packEventOf(name);
    if (pk && pk.off) return null;
    if (pk && pk.piano) {
      out.piano = pk.piano;
      out.mix = pk.mix || '';
      out.url = '';
      /* 采样没就绪 / 模块缺失时的兜底：保留内置合成音色，绝不静音 */
      if (!out.tone) out.tone = def.tone || 'tap';
    } else if (pk && pk.tone && !out.url) {
      out.tone = pk.tone;
    }

    /* ① 玩家自选音色（最高优先；'off' = 关掉这个事件） */
    var ut = (S.user.tones || {})[name];
    if (ut === 'off' || ut === 'none') return null;
    if (ut === 'piano') {
      out.piano = name;
      out.mix = currentMix();
      out.url = '';
      if (!out.tone) out.tone = def.tone || 'tap';
    } else if (ut && TONES[ut]) {
      out.tone = ut;
      out.url = ''; // 自选音色优先于故事里的素材文件，否则文件会盖住它
      out.piano = '';
    }

    /* ① 玩家音量：覆盖这一事件最终的 gain（0 = 静音，但仍参与节流计算） */
    if (own(S.user.gains, name)) {
      out.gain = clamp01(num(S.user.gains[name], out.gain));
    }
    if (!out.tone && !out.url) return null;
    return out;
  }

  /* =========================================================
     7 · 播放
     ========================================================= */
  var LAST = {};
  function play(name, opts) {
    opts = opts || {};
    if (!name) return;
    if (!S.user.on) return;
    if (S.cfgEnabled === false) return; // 故事在配置里写了 enabled:false
    if (S.user.volume <= 0.001) return;
    var spec;
    try {
      spec = eventSpec(name);
    } catch (e) {
      spec = null;
    }
    if (!spec) return;
    var now = Date.now();
    var th = num(spec.throttle, 0);
    if (th > 0 && now - (LAST[name] || 0) < th) return;
    LAST[name] = now;
    var gain = clamp01(num(opts.gain, 1)) * clamp01(num(spec.gain, 1));
    var rate = num(opts.rate, num(spec.rate, 1));
    var at = Math.max(0, num(opts.at, num(spec.delay, 0)));
    var fire = function fire() {
      /* v3.7 · 钢琴优先：钢琴方案 / 逐项选了「钢琴」时走这里。
         模块没加载完、采样还在路上也由它自己用合成顶上；
         只有它明确返回 false（没有 AudioContext）才继续走旧音色。 */
      if (spec.piano) {
        try {
          audio(); // 顺手建好 AC，并触发 NGPiano.init
          if (window.NGPiano && window.NGPiano.play && window.NGPiano.play(spec.piano, gain, rate, spec.mix)) return;
        } catch (e) {}
      }
      /* 有文件就放文件；文件播不了（缺失 / 被拦）再退回音色 */
      if (spec.url) {
        var fallback = spec.fallback === false ? null : function () {
          if (spec.tone) playTone(spec.tone, gain, rate);
        };
        if (playFile(spec.url, gain, rate, fallback)) return;
        if (spec.tone) playTone(spec.tone, gain, rate);
        return;
      }
      if (spec.tone) playTone(spec.tone, gain, rate);
    };
    if (at > 0) setTimeout(fire, at);else fire();
  }

  /* =========================================================
     8 · 背景音乐（可选；故事在 bgm 里写标题 / 游戏 / 结局三段）
     ========================================================= */
  var BGM = {
    scene: null,
    el: null,
    timer: 0,
    pending: null,
    level: 0,
    /* v1.8：最近一次播放失败的结构化记录（诊断中心第 4/5 项读它）
       形如 { url, code, at, kind:'error'|'reject' } */
    lastError: null
  };
  function bgmItem(scene) {
    var cfg = S.cfg && S.cfg.bgm || null;
    if (!cfg || !scene) return null;
    var raw = cfg[scene];
    if (!raw || raw === false || raw === 'none') return null;
    if (typeof raw === 'string') return {
      url: raw
    };
    if (typeof raw !== 'object') return null;
    return raw;
  }
  function fadeTo(el, target, seconds) {
    if (!el) return;
    clearInterval(BGM.timer);
    var from = el.volume;
    var steps = Math.max(1, Math.round(Math.max(0.05, seconds) * 25));
    var i = 0;
    BGM.timer = setInterval(function () {
      i++;
      var v = from + (target - from) * (i / steps);
      try {
        el.volume = clamp01(v);
      } catch (e) {}
      if (i >= steps) {
        clearInterval(BGM.timer);
        BGM.timer = 0;
        if (target <= 0.001) {
          try {
            el.pause();
          } catch (e) {}
          if (BGM.el === el) BGM.el = null;
        }
      }
    }, 40);
  }
  function stopBgm() {
    var el = BGM.el;
    BGM.el = null;
    BGM.level = 0;
    clearInterval(BGM.timer);
    BGM.timer = 0;
    if (el) {
      try {
        el.pause();
      } catch (e) {}
    }
  }

  /* 音量改动即时套到「正在播的那一首」上：拖滑杆当场就听得见，不用等换曲 */
  function applyBgmVolume() {
    var item = BGM.scene ? bgmItem(BGM.scene) : null;
    var el = BGM.el;
    if (!item || !el) return;
    var target = bgmLevel(item);
    BGM.level = target;
    try {
      el.volume = target;
    } catch (e) {}
    /* 被拖到 0 而停住的：拉回来要能自己接上 */
    if (target > 0.001 && el.paused) {
      try {
        var p = el.play();
        if (p && p.then) p.then(null, function () {});
      } catch (e) {}
    }
  }
  function startBgm(scene) {
    var item = bgmItem(scene);
    if (!item) {
      stopBgm();
      return;
    } // 这个场景没配 BGM：把上一首停掉

    var url = absUrl(typeof item === 'string' ? item : item.url || item.file || item.src);
    if (!url) {
      stopBgm();
      return;
    }

    /* 同一首已经在这个 scene 上 → 只把音量对正，别重头播 */
    if (BGM.el && BGM.scene === scene && BGM.el.src && BGM.el.src.indexOf(url) >= 0) {
      var same = bgmLevel(item);
      BGM.level = same;
      try {
        BGM.el.volume = same;
      } catch (e) {}
      return;
    }
    var target = bgmLevel(item);
    if (target <= 0.001) return;

    /* 换曲：先把上一首停干净（两个淡出定时器抢同一个计时器会叠在一起播） */
    stopBgm();
    try {
      var el = new Audio();
      el.src = url;
      var loop = item.loop !== false; // 默认循环：BGM 就该一直放
      el.loop = loop;
      el.preload = 'auto';
      el.volume = 0;
      /* 少数 WebView / 文件协议下 loop 属性不生效（播完一遍就停）：
         给循环曲再挂一道 ended 兜底，从头接上，听起来就是无缝循环 */
      if (loop) {
        el.addEventListener('ended', function () {
          if (BGM.el !== el || !BGM.scene) return;
          try {
            el.currentTime = 0;
            var q = el.play();
            if (q && q.then) q.then(null, function () {});
          } catch (e) {}
        });
      }
      /* v1.8：素材缺失 / 解码失败 → 结构化记录（诊断中心据此说人话） */
      el.addEventListener('error', function () {
        BGM.lastError = {
          url: url,
          code: el.error && el.error.code || 0,
          at: Date.now(),
          kind: 'error'
        };
      });
      BGM.el = el;
      BGM.level = target;
      var p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(null, function (err) {
          /* 被浏览器拦（自动播放策略）：等下一次手势；
             同时记一条，诊断中心可区分「没文件」与「被策略拦住」 */
          BGM.pending = scene;
          BGM.lastError = {
            url: url,
            code: err && err.name || 'NotAllowedError',
            at: Date.now(),
            kind: 'reject'
          };
        });
      }
      fadeTo(el, target, num(item.fade, 1.2));
    } catch (e) {}
  }

  /* 换场景：'title' / 'game' / 'ending' / null（停） */
  function bgm(scene) {
    scene = scene == null ? null : String(scene);
    if (!S.user.on || S.cfgEnabled === false) {
      BGM.scene = null;
      BGM.pending = null;
      stopBgm(true);
      return;
    }
    if (BGM.scene === scene && (BGM.el || !scene)) return;
    BGM.scene = scene;
    if (!scene) {
      stopBgm();
      return;
    }
    if (!S.unlocked) {
      BGM.pending = scene;
      return;
    } // 等第一次用户手势
    startBgm(scene);
  }

  /* =========================================================
     v4.3 · 面板暂停（hold）
     ---------------------------------------------------------
     面板一盖上来（设置 / 菜单 / 线索 / 回忆 / 存档…），声音就该停：
     旧版什么都不做，于是正文还在打的逐字音、BGM 一起继续输出，
     玩家在设置里调音量时背景还在响，很怪。
      这里只做「停」与「接回」两件事，不改任何音量：
       · BGM 暂停，记住播放位置
       · 正在播的文件音效停掉
     逐字音不靠这里：它在门面层（PANEL_HOLD）就拦掉了。
     AudioContext 保持 running —— 面板里的「试听」还得用它。
     关闭面板时从原位置续上，音量沿用面板里刚调好的值。
      ⚠ 面板自己的试听（previewEvent / previewTone / previewPack）
       不走这里，照常发声 —— 玩家要听的就是它。
     ========================================================= */
  var HOLD = false;
  var HOLD_BGM = null;
  function holdOn() {
    if (HOLD) return;
    HOLD = true;
    var el = BGM.el;
    if (el) {
      var at = 0;
      try {
        at = el.currentTime || 0;
      } catch (e) {}
      HOLD_BGM = {
        scene: BGM.scene,
        el: el,
        at: at,
        level: BGM.level
      };
      clearInterval(BGM.timer);
      BGM.timer = 0;
      try {
        el.pause();
      } catch (e) {}
    }

    /* 故事自带的音效文件：一记成就音 / 翻页声拖在半空也不好听 */
    try {
      Object.keys(FILE_CACHE).forEach(function (k) {
        var a = FILE_CACHE[k];
        if (a && !a.paused) {
          try {
            a.pause();
          } catch (e) {}
        }
      });
    } catch (e) {}

    /* 合成音不在这里挂起 AudioContext ——
       设置面板里的「试听」走的就是这条链，挂起就没声了。
       逐字音在门面层（01-foundation.js 的 PANEL_HOLD）已经拦住，
       这里只负责 BGM 与正在播的文件音效。 */
  }
  function holdOff() {
    if (!HOLD) return;
    HOLD = false;
    var h = HOLD_BGM;
    HOLD_BGM = null;
    if (!h || !h.el) return;

    /* 延迟一拍再续：关闭面板常常紧跟着换屏（回标题 / 换夜），
       那些动作会自己调 bgm()。先让它跑完，免得旧曲「响一下再被掐掉」。 */
    setTimeout(function () {
      if (HOLD) return; // 又开了面板
      if (BGM.scene !== h.scene) return; // 期间换了场景
      if (BGM.el && BGM.el !== h.el) return; // 期间换了曲子
      try {
        h.el.currentTime = h.at || 0;
        h.el.volume = 0;
        var p = h.el.play();
        if (p && typeof p.then === 'function') p.then(null, function () {});
        fadeTo(h.el, BGM.level || h.level || 0, 0.45); // 淡回来，别「砰」一下
      } catch (e) {}
    }, 70);
  }

  /* =========================================================
     9 · 用户手势解锁（移动端自动播放政策）
     ========================================================= */
  function unlock() {
    S.unlocked = true;
    var ac = audio(); // 顺手建好 AudioContext 并 resume
    if (ac && ac.state === 'suspended') {
      try {
        ac.resume();
      } catch (e) {}
    }
    if (BGM.pending) {
      var sc = BGM.pending;
      BGM.pending = null;
      if (sc === BGM.scene) startBgm(sc);
    }
  }
  try {
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
      return document.addEventListener(ev, unlock, {
        passive: true,
        capture: true
      });
    });
  } catch (e) {}

  /* =========================================================
     10 · 配置加载（注册表优先，其次动态 <script>）
     ========================================================= */
  var LOADED = {}; // path → cfg | null
  var loadSeq = 0;
  function fromRegistry(path) {
    var reg = window[REG];
    if (!reg) return null;
    var norm = function norm(p) {
      return String(p == null ? '' : p).replace(/[?#].*$/, '').replace(/^\.\//, '');
    };
    var key = Object.keys(reg).find(function (k) {
      return norm(k) === norm(path);
    });
    return key ? reg[key] : null;
  }
  function loadScript(path) {
    return new Promise(function (resolve) {
      var settled = false;
      var done = function done(cfg) {
        if (settled) return;
        settled = true;
        resolve(cfg || null);
      };
      var s = document.createElement('script');
      s.src = path + (path.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now();
      /* 标记成「可选资源」：调试层（debug.js）看到这个标记就只记一条流水，
         不当成资源错误上报 —— 故事没写 music/xxx.js 是正常情况，
         玩家不该看到「音乐加载失败」。 */
      s.setAttribute('data-optional', '1');
      s.onload = function () {
        return done(fromRegistry(path));
      };
      s.onerror = function () {
        return done(null);
      }; // 没有音效文件 = 正常情况，不报错
      setTimeout(function () {
        return done(null);
      }, 4000); // 兜底：网络半死时别卡住
      document.head.appendChild(s);
    });
  }
  function setConfig(cfg, path) {
    var dir = path ? path.replace(/[^/]*$/, '') : './music/';
    var changed = S.path !== path;
    S.cfg = cfg && typeof cfg === 'object' ? cfg : null;
    S.path = path || '';
    S.dir = dir || './music/';
    S.cfgVolume = S.cfg ? clamp01(num(S.cfg.volume, 1)) : 1;

    /* v3.7 · 每个故事一个调：钢琴层按故事名选主音与音阶。
       换故事 → 同一套音型整体移调，听感立刻不一样。
       （只影响钢琴方案；旧方案用的是固定合成音色，不受影响） */
    try {
      if (window.NGPiano && window.NGPiano.setStory) {
        window.NGPiano.setStory(S.cfg && S.cfg.meta && S.cfg.meta.name || path || '');
      }
    } catch (e) {}

    /* 换故事：先把上一首 BGM 停掉，别让两段旋律叠在一起 */
    if (changed) {
      stopBgm(true);
      BGM.scene = null;
      BGM.pending = null;
    }
    /* 配置里能写默认开关（玩家在设置里的选择优先） */
    if (S.cfg && S.cfg.enabled === false) S.cfgEnabled = false;else S.cfgEnabled = true;
  }

  /* =========================================================
     10.5 · 音效配置缺失告警（v2.0 · BUG-BGM-01）
     ---------------------------------------------------------
     老行为：music/storymusicN.js 缺失 → loadScript 静默失败 → 悄悄退回
     内置合成音色。问题不在「退回内置」（这是设计内的降级路径），而在
     「无声」：主故事曾因映射文件缺失，玩家全程听不到 BGM 却无任何迹象。
      新行为：同一路径每会话只提醒一次 —— console.warn 一条 + 一记 toast。
     降级本身不变（依旧不抛错、不卡剧情），只是不再沉默。
     toast 走 index.html 的 showToast（存在才用；sfx.js 不依赖引擎）。
     ========================================================= */
  var MISSING_WARNED = {}; // path → true（每路径只提醒一次）
  function notifyMissing(path) {
    if (!path || MISSING_WARNED[path]) return;
    MISSING_WARNED[path] = true;
    var base = String(path).replace(/^.*\//, '');
    try {
      console.warn('[NGSfx] 音效配置缺失：' + path + ' —— 已回退内置合成音色（该故事的 BGM 将静默）');
    } catch (e) {}
    try {
      var t = window.showToast;
      if (typeof t === 'function') t('音效配置缺失 · ' + base + ' · 已用内置音色', '♪');
    } catch (e) {}
  }
  function load(_x) {
    return _load.apply(this, arguments);
  }
  /* =========================================================
     11 · 对外接口
     ---------------------------------------------------------
     index.html 只调这几个：
       NGSfx.load(故事文件)          → 读该故事的音效配置
       NGSfx.play(事件名, opts)      → 响一下
       NGSfx.bgm(场景)               → 换 BGM
       NGSfx.setUser({...})          → 玩家设置同步（见下）
       NGSfx.catalog() / packs()     → 设置面板要用的名单
       NGSfx.previewEvent / previewTone / previewPack → 试听
     ========================================================= */
  function _load() {
    _load = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee(storyFile) {
      var path, seq, cfg;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.n) {
          case 0:
            path = musicFileOf(storyFile);
            if (!Object.prototype.hasOwnProperty.call(LOADED, path)) {
              _context.n = 1;
              break;
            }
            setConfig(LOADED[path], path);
            return _context.a(2, LOADED[path]);
          case 1:
            seq = ++loadSeq;
            cfg = fromRegistry(path);
            if (!(!cfg && !S.tried[path])) {
              _context.n = 3;
              break;
            }
            S.tried[path] = true;
            _context.n = 2;
            return loadScript(path);
          case 2:
            cfg = _context.v;
          case 3:
            if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
              cfg = null;
              notifyMissing(path); // 缺失 ≠ 错误，但必须留痕（BUG-BGM-01）
            }
            LOADED[path] = cfg;
            if (seq === loadSeq) setConfig(cfg, path); // 期间又切了别的故事：以最新的为准
            return _context.a(2, cfg);
        }
      }, _callee);
    }));
    return _load.apply(this, arguments);
  }
  function setUser(o) {
    o = o || {};
    if (o.on !== undefined) S.user.on = !!o.on;
    if (o.volume !== undefined) S.user.volume = clamp01(num(o.volume, DEFAULT_VOLUME));

    /* —— v1.6 新增：方案 / 逐项音色 / 逐项音量 / BGM 独立音量 ——
       一律先过滤非法值：存档里写坏了也只是「那一项不生效」，绝不抛错 */
    if (o.bgmVolume !== undefined) {
      S.user.bgmVolume = o.bgmVolume === null ? undefined : clamp01(num(o.bgmVolume, S.user.volume));
    }
    if (o.pack !== undefined) {
      S.user.pack = o.pack == null ? '' : String(o.pack);
      try {
        if (window.NGPiano && NGPiano.setMix) NGPiano.setMix(currentMix());
      } catch (e) {}
    }
    if (o.space !== undefined) {
      var sp = String(o.space || '');
      if (sp === 'off' || sp === 'stereo' || sp === 'wide') applySpace(sp, 0.08);
    }
    if (o.tones && typeof o.tones === 'object') {
      var t = {};
      Object.keys(o.tones).forEach(function (k) {
        var v = o.tones[k];
        if (v === 'off' || v === 'none') t[k] = 'off';else if (v === 'piano') t[k] = 'piano';else if (typeof v === 'string' && TONES[v]) t[k] = v;
      });
      S.user.tones = t;
    }
    if (o.gains && typeof o.gains === 'object') {
      var g = {};
      Object.keys(o.gains).forEach(function (k) {
        var v = Number(o.gains[k]);
        if (Number.isFinite(v)) g[k] = clamp01(v);
      });
      S.user.gains = g;
    }
    S.cfgEnabled = !(S.cfg && S.cfg.enabled === false);
    if (!S.user.on || !S.cfgEnabled || S.user.volume <= 0.001) {
      BGM.pending = null;
      stopBgm();
      return;
    }
    if (!BGM.scene) return;
    /* 背景音乐被拉到 0（或单独关掉）：直接停掉，别让它空转（省电、也免得再打开时听不见） */
    if (bgmUserVolume() <= 0.001) {
      stopBgm();
      return;
    }
    /* 正在播：直接把新音量套上去（滑杆拖动即时生效）；
       还没起来（等手势 / 被拦）：重走一遍 bgm()，该接的接上 */
    if (BGM.el) applyBgmVolume();else {
      var sc = BGM.scene;
      BGM.scene = '__';
      bgm(sc);
    }
  }
  function info() {
    var cfg = S.cfg || {};
    var events = Object.keys(DEFAULT_EVENTS);
    var custom = cfg.events && typeof cfg.events === 'object' ? Object.keys(cfg.events) : [];
    return {
      file: S.path,
      name: cfg.meta && cfg.meta.name || '',
      loaded: !!S.cfg,
      events: events,
      custom: custom,
      volume: S.cfgVolume,
      bgm: !!(cfg.bgm && Object.keys(cfg.bgm).length),
      muted: !S.user.on,
      /* v1.6 */
      pack: currentPack(),
      tones: Object.keys(S.user.tones || {}).length,
      // 玩家单独改过几个事件
      gains: Object.keys(S.user.gains || {}).length,
      // 玩家单独调过几个音量
      /* v1.8：诊断中心用的两个派生值（既有字段全部保留） */
      bgmVolume: bgmUserVolume(),
      effectiveGain: sfxGain()
    };
  }

  /* =========================================================
     v1.8 · 诊断数据源（js/sfx.js 侧）
     ---------------------------------------------------------
     diag()      → 音效链路 + BGM 现场快照（诊断第 4 项）
     probeBgm()  → 素材探测（诊断第 5 项；每会话每 url 只探一次）
     ========================================================= */
  function diag() {
    var cfg = S.cfg || {};
    var ctxState = 'unavailable';
    try {
      if (window.AudioContext || window.webkitAudioContext) {
        ctxState = AC ? AC.state : 'idle'; // 还没建过 = 尚未收到手势
      }
    } catch (e) {
      ctxState = 'unavailable';
    }
    var events = Object.keys(DEFAULT_EVENTS);
    var custom = cfg.events && typeof cfg.events === 'object' ? Object.keys(cfg.events) : [];
    var el = BGM.el;
    return {
      version: '1.8.0',
      file: S.path,
      name: cfg.meta && cfg.meta.name || '',
      loaded: !!S.cfg,
      unlocked: !!S.unlocked,
      ctxState: ctxState,
      on: !!S.user.on,
      volume: S.user.volume,
      cfgVolume: S.cfgVolume,
      effectiveGain: sfxGain(),
      pack: currentPack(),
      mix: currentMix(),
      space: SPACE_MODE,
      /* v4.1 · 主输出链（诊断中心 / 排查「没声音」时最先看这两个值） */
      master: {
        gain: MASTER_LIN,
        limiter: !!LIMIT,
        threshold: LIMIT_THRESHOLD,
        bgmTrim: BGM_TRIM
      },
      /* v4.3 · 面板暂停：held=面板盖着；bgmPlaying / bgmAt 说明暂停前后接得对不对 */
      held: HOLD,
      bgmPlaying: !!(BGM.el && !BGM.el.paused),
      bgmAt: function () {
        try {
          return BGM.el ? BGM.el.currentTime || 0 : 0;
        } catch (e) {
          return 0;
        }
      }(),
      events: events.length,
      custom: custom,
      customCount: custom.length,
      bgmVolume: bgmUserVolume(),
      bgmConfigured: !!(cfg.bgm && Object.keys(cfg.bgm).length),
      /* 当前故事声明的全部 BGM 地址（诊断第 5 项据此探测素材是否存在） */
      bgmUrls: function () {
        var out = [];
        var bgmCfg = cfg.bgm || {};
        Object.keys(bgmCfg).forEach(function (scene) {
          var item = bgmCfg[scene];
          if (!item || item === false || item === 'none' || item === 'off') return;
          var raw = typeof item === 'string' ? item : item.url || item.file || item.src || '';
          if (!raw) return;
          out.push({
            scene: scene,
            url: absUrl(raw)
          });
        });
        return out;
      }(),
      bgm: {
        scene: BGM.scene,
        url: el ? String(el.src || '') : '',
        readyState: el ? el.readyState : 0,
        paused: el ? !!el.paused : true,
        loop: el ? !!el.loop : null,
        volume: el ? el.volume : 0,
        pending: BGM.pending || null,
        lastError: BGM.lastError
      },
      /* v3.7 · 钢琴采样层：几路加载、用的是采样还是合成、当前故事的调 */
      piano: window.NGPiano && window.NGPiano.diag ? window.NGPiano.diag() : null
    };
  }

  /* 素材探测：`new Audio(); preload='metadata'`，1500ms 超时，session 级缓存。
     —— 这是全项目唯一允许「主动发一个音频请求」的地方（design B11-3）。 */
  var BGM_PROBE = {}; // url → { ok, code, at }
  function probeBgm(urls) {
    var list = (Array.isArray(urls) ? urls : [urls]).filter(Boolean);
    if (!list.length) return Promise.resolve([]);
    var tasks = list.map(function (url) {
      var key = String(url);
      if (BGM_PROBE[key]) return Promise.resolve(Object.assign({
        url: key,
        cached: true
      }, BGM_PROBE[key]));
      return new Promise(function (resolve) {
        var done = false;
        var finish = function finish(ok, code) {
          if (done) return;
          done = true;
          BGM_PROBE[key] = {
            ok: ok,
            code: code || 0,
            at: Date.now()
          };
          clearTimeout(timer);
          resolve({
            url: key,
            ok: ok,
            code: code || 0,
            cached: false
          });
        };
        var a = null;
        try {
          a = new Audio();
          a.preload = 'metadata';
          a.addEventListener('loadedmetadata', function () {
            return finish(true, 0);
          });
          a.addEventListener('error', function () {
            return finish(false, a.error && a.error.code || 4);
          });
          a.src = key;
        } catch (e) {
          finish(false, 'exception');
          return;
        }
        var timer = setTimeout(function () {
          return finish(false, 'timeout');
        }, 1500);
      });
    });
    return Promise.all(tasks);
  }

  /* 设置面板要的全部名单：音色（按家族分组）+ 事件（按分组） */
  function catalog() {
    var fams = Object.keys(TONE_FAMS).map(function (id) {
      return {
        id: id,
        name: TONE_FAMS[id],
        tones: []
      };
    });
    var byFam = {};
    fams.forEach(function (f) {
      byFam[f.id] = f;
    });
    Object.keys(TONES).forEach(function (id) {
      var t = TONES[id];
      var fam = byFam[t.fam] || fams[0];
      fam.tones.push({
        id: id,
        label: t.label || id
      });
    });

    /* v3.7 · 钢琴：不是合成音色，但「逐项音效」里也要能单独选它。
       放在最前面 —— 它是默认方案，不该让玩家滚到底才看见。 */
    fams.unshift({
      id: 'piano',
      name: '钢 琴',
      tones: [{
        id: 'piano',
        label: '钢琴（真实采样）'
      }]
    });
    return {
      fams: fams.filter(function (f) {
        return f.tones.length;
      }),
      events: EVENT_META.map(function (e) {
        return Object.assign({}, e);
      })
    };
  }

  /* 某个事件此刻实际会用哪个音色（设置面板显示「当前：针尖」用）
     返回：音色名 / 'piano'（钢琴层）/ 'file'（故事给的素材文件）/ 'off'（关掉了） */
  function eventTone(name) {
    var spec = null;
    try {
      spec = eventSpec(name);
    } catch (e) {
      spec = null;
    }
    if (!spec) return 'off';
    if (spec.piano) return 'piano';
    if (spec.tone) return spec.tone;
    return spec.url ? 'file' : 'off';
  }

  /* 某个事件此刻的最终音量（0–1）。设置面板里那根滑杆的初始位置用它，
     这样「没单独调过」的事件也能看到自己真实的轻重，而不是一律 100%。 */
  function eventGain(name) {
    var spec = null;
    try {
      spec = eventSpec(name);
    } catch (e) {
      spec = null;
    }
    return spec ? clamp01(num(spec.gain, .7)) : 0;
  }

  /* 试听一个事件（走完整链路：方案 → 故事 → 自选）。
     先把节流清零，否则连点「试听」第二声会被 throttle 吃掉。 */
  function previewEvent(name) {
    if (!name) return;
    LAST[name] = 0;
    play(name, {
      gain: 1
    });
  }

  /* 试听一个音色本身（不管它配给了哪个事件） */
  function previewTone(tone, gain) {
    if (!tone || tone === 'off') return;
    if (tone === 'piano') {
      try {
        audio();
        if (window.NGPiano && window.NGPiano.play) {
          window.NGPiano.play('clue', clamp01(num(gain, 1)), 1, currentMix());
          return;
        }
      } catch (e) {}
      return;
    }
    if (TONES[tone]) playTone(tone, clamp01(num(gain, 1)), 1);else previewEvent(tone); // 传事件名也兼容
  }

  /* 试听一整套方案：点击 → 线索 → 成就 → 幕布，四记依次落下。
     点方案卡片 / 按键盘数字键都走这里，换完立刻能听出整套的区别。
     注意：只临时切 4 秒，到点自动换回原方案 —— 试听不该改玩家的选择。
      v1.7（BUG-05）代次令牌：试听窗口内玩家又切了一套方案（键盘 1–9 / 点卡片），
     旧调用的 4 秒恢复定时器必须作废 —— 否则会把新选择覆盖回旧值
     （内存态与存档不一致，直到下次 syncSfx() 才纠正）。
     每次调用 ++packSeq；恢复前 my !== packSeq 即放弃；
     并保留「仅当当前仍等于 want 才还原」双保险（挡同步路径改包的边角情况）。 */
  var packSeq = 0;
  function previewPack(id) {
    var my = ++packSeq;
    var keep = S.user.pack;
    var want = String(id == null ? '' : id);
    S.user.pack = want;
    [['click', 0], ['clue', 240], ['achievement', 560], ['ending', 980]].forEach(function (_ref) {
      var _ref2 = _slicedToArray(_ref, 2),
        name = _ref2[0],
        at = _ref2[1];
      LAST[name] = 0;
      setTimeout(function () {
        if (my === packSeq && S.user.pack === want) play(name, {
          gain: 1
        });
      }, at);
    });
    setTimeout(function () {
      if (my === packSeq && S.user.pack === want) S.user.pack = keep;
    }, 4000);
  }
  window.NGSfx = {
    version: '1.8.0',
    load: load,
    play: play,
    bgm: bgm,
    stopBgm: stopBgm,
    /* v4.3 · 面板盖上来时收声，关闭时从原位置接回 */
    hold: function hold(on) {
      on ? holdOn() : holdOff();
    },
    isHeld: function isHeld() {
      return HOLD;
    },
    setUser: setUser,
    unlock: unlock,
    info: info,
    musicFileOf: musicFileOf,
    tones: function tones() {
      return Object.keys(TONES);
    },
    events: function events() {
      return Object.keys(DEFAULT_EVENTS);
    },
    /* —— v1.6：设置面板用的名单与试听 —— */
    catalog: catalog,
    packs: packList,
    /* v3.8 · 空间：off / stereo / wide */
    setSpace: function setSpace(m) {
      applySpace(m, 0.08);
      return SPACE_MODE;
    },
    space: function space() {
      return SPACE_MODE;
    },
    mix: function mix() {
      return currentMix();
    },
    currentPack: currentPack,
    eventTone: eventTone,
    eventGain: eventGain,
    previewEvent: previewEvent,
    previewTone: previewTone,
    previewPack: previewPack,
    /* —— v1.8：诊断中心 —— */
    diag: diag,
    probeBgm: probeBgm,
    /* 旧接口保留（等价于 previewEvent） */
    preview: function preview(name) {
      return previewEvent(name || 'achievement');
    }
  };

  /* =========================================================
     v3.7 · 开屏预热（默认方案是钢琴）
     ---------------------------------------------------------
     如果等第一次点击才建 AudioContext、才开始解码 17 个采样，
     第一声「开始」就只能是合成音 —— 用户会觉得「怎么不像钢琴」。
     这里在 DOMContentLoaded + 300ms（开屏粒子已经跑起来、
     主线程最忙的那一段刚过去）静默建好底座并开始加载：
       · 不播放、不出声
       · 移动端仍然要等手势才能 resume，不影响自动播放策略
       · 玩家选了旧版方案就跳过，不浪费流量与内存
     ========================================================= */
  function preloadPiano() {
    try {
      if (!S.user.on || S.user.volume <= 0.001) return;
      var pack = packTable()[currentPack()];
      if (!pack || pack.group !== 'piano') return;

      /* v3.8 · 顺序很重要：
         ① 先把采样数据弄进来（http 下载 / file 注入分片）——
            这一步不需要 AudioContext，可以在开屏粒子还在跑的时候就做；
         ② 再建 AC，交给钢琴层解码。
         旧版是「先建 AC 再加载」，两者串行，首声要多等一个来回。 */
      try {
        if (window.NGPiano && NGPiano.prefetch) NGPiano.prefetch();
      } catch (e) {}
      audio();
    } catch (e) {}
  }
  try {
    var kick = function kick() {
      /* 空闲时做：不抢开屏那一帧；没有 requestIdleCallback 就 120ms 后 */
      try {
        if (window.requestIdleCallback) requestIdleCallback(preloadPiano, {
          timeout: 900
        });else setTimeout(preloadPiano, 120);
      } catch (e) {
        setTimeout(preloadPiano, 160);
      }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kick);else kick();
  } catch (e) {}
})();
