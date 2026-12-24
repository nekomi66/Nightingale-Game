/* ng-es5 695a726f5052a2c5 */
function _regenerator() { /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */ var e, t, r = "function" == typeof Symbol ? Symbol : {}, n = r.iterator || "@@iterator", o = r.toStringTag || "@@toStringTag"; function i(r, n, o, i) { var c = n && n.prototype instanceof Generator ? n : Generator, u = Object.create(c.prototype); return _regeneratorDefine2(u, "_invoke", function (r, n, o) { var i, c, u, f = 0, p = o || [], y = !1, G = { p: 0, n: 0, v: e, a: d, f: d.bind(e, 4), d: function d(t, r) { return i = t, c = 0, u = e, G.n = r, a; } }; function d(r, n) { for (c = r, u = n, t = 0; !y && f && !o && t < p.length; t++) { var o, i = p[t], d = G.p, l = i[2]; r > 3 ? (o = l === n) && (u = i[(c = i[4]) ? 5 : (c = 3, 3)], i[4] = i[5] = e) : i[0] <= d && ((o = r < 2 && d < i[1]) ? (c = 0, G.v = n, G.n = i[1]) : d < l && (o = r < 3 || i[0] > n || n > l) && (i[4] = r, i[5] = n, G.n = l, c = 0)); } if (o || r > 1) return a; throw y = !0, n; } return function (o, p, l) { if (f > 1) throw TypeError("Generator is already running"); for (y && 1 === p && d(p, l), c = p, u = l; (t = c < 2 ? e : u) || !y;) { i || (c ? (c > 1 && (G.n = c < 3 ? -1 : u), d(c, u)) : G.v = u); try { if (f = 2, i) { if (c || (o = "next"), t = i[o]) { if (!(t = t.call(i, u))) throw TypeError("iterator result is not an object"); if (!t.done) return t; u = t.value, c < 2 && (c = 0); } else 1 === c && (t = i.return) && t.call(i), c < 2 && (u = TypeError("The iterator does not provide a '" + o + "' method"), c = 1); i = e; } else if ((t = (y = G.n < 0) ? u : r.call(n, G)) !== a) break; } catch (t) { i = e, c = 1, u = t; } finally { f = 1; } } return { value: t, done: y }; }; }(r, o, i), !0), u; } var a = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} t = Object.getPrototypeOf; var c = [][n] ? t(t([][n]())) : (_regeneratorDefine2(t = {}, n, function () { return this; }), t), u = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(c); function f(e) { return Object.setPrototypeOf ? Object.setPrototypeOf(e, GeneratorFunctionPrototype) : (e.__proto__ = GeneratorFunctionPrototype, _regeneratorDefine2(e, o, "GeneratorFunction")), e.prototype = Object.create(u), e; } return GeneratorFunction.prototype = GeneratorFunctionPrototype, _regeneratorDefine2(u, "constructor", GeneratorFunctionPrototype), _regeneratorDefine2(GeneratorFunctionPrototype, "constructor", GeneratorFunction), GeneratorFunction.displayName = "GeneratorFunction", _regeneratorDefine2(GeneratorFunctionPrototype, o, "GeneratorFunction"), _regeneratorDefine2(u), _regeneratorDefine2(u, o, "Generator"), _regeneratorDefine2(u, n, function () { return this; }), _regeneratorDefine2(u, "toString", function () { return "[object Generator]"; }), (_regenerator = function _regenerator() { return { w: i, m: f }; })(); }
function _regeneratorDefine2(e, r, n, t) { var i = Object.defineProperty; try { i({}, "", {}); } catch (e) { i = 0; } _regeneratorDefine2 = function _regeneratorDefine(e, r, n, t) { function o(r, n) { _regeneratorDefine2(e, r, function (e) { return this._invoke(r, n, e); }); } r ? i ? i(e, r, { value: n, enumerable: !t, configurable: !t, writable: !t }) : e[r] = n : (o("next", 0), o("throw", 1), o("return", 2)); }, _regeneratorDefine2(e, r, n, t); }
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
/* =========================================================
   夜莺 · 17-llm.js
   夜莺的耳朵 · 三级回应引擎（v7.4）
   ---------------------------------------------------------
   三级，同一张脸，按可用性自动降级：

     ① 生成式（仅桌面版）：桌面壳 attachGenerator() 注入真 LLM，
        设备端生成，不联网。浏览器里不存在这条路径。
     ② 语义（网页版）：transformers.js + bge-small-zh-v1.5 量化版，
        约 24MB。不生成文字，只把你的句子放进 512 维语义空间，
        判断它落在哪一簇情绪里。
     ③ 关键词（兜底）：零下载、瞬时。网络不通 / 没加载 / 分数不够，
        都落到这里，绝不空着、绝不卡住。

   v7.4 修的四件事
     · 运行时不再从 CDN 拉：transformers.min.js 与 ort-wasm-simd.wasm
       都在 js/vendor/transformers/ 里。v7.3 的「Failed to fetch +
       wasm streaming compile failed」就是 CDN 上那个 9.6MB 的 wasm
       取不回来导致的 —— 现在它和页面同源。
     · 进度是真的：运行库 → 下载权重（按字节）→ 编译 → 建锚 → 就绪，
       每一段都有字，权重那段有 MB 与百分比。
     · 回信按当前故事说话：模板里的场景名词由 NGWorlds 填，
       不再所有人都是「夜莺落在窗台上」。
     · 能关：unload() 释放会话，forget() 连缓存一起删。

   纪律：不读剧情正文、不剧透、不改存档与结局；回应限长 60 字；
   只在玩家主动开启时下载；失败可重试，不上传任何内容。
   ========================================================= */
(function () {
  'use strict';

  /* 本文件在哪，vendor 就在它旁边 —— 用脚本自身的位置算，
     不依赖页面放在第几层目录（子目录里放个测试页也能跑）。 */
  var SELF = document.currentScript && document.currentScript.src || '';
  var HERE = SELF ? new URL('./', SELF).href : document.baseURI;
  var enabled = false;
  var _mode = 'offline'; // offline | loading | semantic | local-model | fail
  var generator = null; // ① 桌面版注入的生成函数
  var extractor = null; // ② 语义编码器
  var anchorCache = null;
  var loadingPromise = null;
  var loadSeq = 0; // 关闭/重试时作废上一次加载
  var lastError = '';

  /* 进度快照：UI 只读这个对象，不再各自猜状态 */
  var prog = {
    stage: 'idle',
    // idle | lib | weights | compile | anchors | ready | fail
    pct: 0,
    loaded: 0,
    total: 0,
    text: '',
    err: ''
  };

  /* js/app/ → ../vendor/transformers/ */
  var ROOT = new URL('../vendor/transformers/', HERE).href;
  var LIB_LOCAL = ROOT + 'transformers.min.js';
  /* 本地运行时缺失时的退路（老包 / 手动删了 vendor）：两个源依次试 */
  var LIB_CDN = ['https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/transformers.min.js', 'https://unpkg.com/@xenova/transformers@2.17.2/dist/transformers.min.js'];
  var MODEL = 'Xenova/bge-small-zh-v1.5';
  var MIRRORS = ['https://hf-mirror.com', 'https://huggingface.co'];

  /* 低于这个相似度 = 谁都不像，宁可给通用句也不乱猜 */
  var THRESHOLD = 0.52;
  /* neutral 必须「赢得明显」才算中性 */
  var NEUTRAL_MARGIN = 0.06;
  function nowMs() {
    return window.performance && performance.now ? performance.now() : Date.now();
  }
  function withTimeout(p, ms, tag) {
    /* 关键：先给原 promise 挂一个 catch。
       否则 race 超时先返回后，原 promise 再 reject 就成了
       unhandledrejection —— v7.3 控制台里那条「未处理的异步错误」
       就是它。 */
    var src = p && typeof p.then === 'function' ? p : Promise.resolve(p);
    src.catch(function () {});
    var timer = null;
    var timeout = new Promise(function (_, rej) {
      timer = setTimeout(function () {
        rej(new Error(tag || 'timeout'));
      }, ms);
    });
    return Promise.race([src, timeout]).then(function (v) {
      clearTimeout(timer);
      return v;
    }, function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  /* =========================================================
     情绪簇
     —— anchors 是「玩家可能怎么说」，不是「夜莺怎么答」；
        回信由 NGWorlds 按当前故事渲染。
     ========================================================= */
  var CLUSTERS = [{
    id: 'neutral',
    anchors: ['今天楼下在修路，有点吵', '明天要交房租了', '刚吃完饭，在刷手机', '下午开了个会，没什么事', '地铁上人很多', '手机快没电了', '今天天气有点冷', '随便说一句测试一下', '我在等外卖', '该睡了，明天还要早起', '今天加班到九点', '外面在下雨', '刚洗完澡', '在收拾房间', '明天要早起赶车'],
    replies: []
  }, {
    id: 'tired',
    anchors: ['我今天好累，撑不住了', '太疲惫了，什么都不想做', '最近熬夜太多，身体快垮了', '忙了一整天，喘不过气', '我好想睡一觉，睡很久很久', '上班上学把我榨干了', '我真的好困，眼睛都睁不开', '连着上了七天班，快没电了', '回到家只想躺着，一动都不想动', '心力交瘁，感觉自己被掏空']
  }, {
    id: 'sad',
    anchors: ['我很难过，想哭', '心里堵得慌，眼泪止不住', '今天特别失落，什么都提不起劲', '我觉得很委屈，没人理解我', '心好像碎了一块', '发生了很难受的事，我缓不过来', '眼泪一直掉，停不下来', '我今天哭了一下午', '心里难受得说不出话', '一整天都提不起精神，想哭']
  }, {
    id: 'miss',
    anchors: ['我很想他', '想念一个不在身边的人', '突然很怀念从前的日子', '好久没见到那个人了', '我总是想起以前的事', '我还在想那个人', '突然很想知道他现在过得好不好', '我把旧照片翻出来看了很久', '有些话还没来得及跟他说', '我梦到以前的人了']
  }, {
    id: 'happy',
    anchors: ['我今天特别开心', '有件好事发生了，我好高兴', '我笑了一整晚', '今天过得很幸福', '终于成功了，太爽了', '今天发生了很好的事', '我中奖了，开心死了', '今天一切都特别顺利', '心里美滋滋的', '我今天被夸了，好开心']
  }, {
    id: 'lost',
    anchors: ['我不知道该怎么办', '很迷茫，看不清前面的路', '一直在纠结，选不出来', '最近很焦虑，静不下来', '我好像走错方向了', '对未来完全没有头绪', '不知道该选哪一条路', '心里很慌，坐立不安', '越想越乱，睡不着', '我觉得自己卡住了，动不了']
  }, {
    id: 'lonely',
    anchors: ['我觉得很孤独', '身边一个人都没有', '好寂寞，没人陪我说话', '没有人真的在乎我', '半夜醒来，房间好空', '一个人走夜路回家，风好大', '回到家只有我自己', '周末没有人约我出去', '翻遍通讯录，不知道打给谁', '好像被所有人忘记了']
  }, {
    id: 'selfdoubt',
    anchors: ['我觉得自己一无是处', '我什么都做不好', '我很没用，配不上别人', '我是不是很失败', '我讨厌现在的自己', '我总觉得自己是个累赘', '我不知道自己算什么', '我好像没有什么价值', '都是我的错', '我不配得到好的东西']
  }, {
    id: 'angry',
    anchors: ['我真的很生气', '气死我了，凭什么这样对我', '我很愤怒，控制不住', '被人冤枉了，好憋屈', '太不公平了，我受不了', '我想发火', '凭什么总是我吃亏', '被人背后捅了一刀', '我气得手都在抖', '这事让我特别窝火']
  }, {
    id: 'numb',
    anchors: ['我什么都不想干，也说不清为什么', '感觉自己麻木了', '对什么都提不起兴趣', '心里空空的，没什么感觉', '就这样吧，无所谓了', '我好像失去了感觉', '每天都是一样的，没什么意思', '我已经不想再努力了', '什么都不想做，只想发呆', '活着好像没什么感觉']
  }, {
    id: 'thank',
    anchors: ['谢谢你', '真的很感谢你陪我', '多亏有你', '谢谢夜莺', '谢谢你听我说这些', '有你在真好', '谢谢你一直陪着我']
  }, {
    id: 'greet',
    anchors: ['你好', '在吗', '我来了', '晚上好', '我回来了', '嗨', '有人在吗']
  }];
  function clusterById(id) {
    for (var i = 0; i < CLUSTERS.length; i++) if (CLUSTERS[i].id === id) return CLUSTERS[i];
    return null;
  }
  function clamp(s) {
    s = String(s || '').trim();
    return s.length > 60 ? s.slice(0, 60) + '…' : s;
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  /* 当前故事文件：引擎全局，17-llm 一定在 01-foundation 之后加载 */
  function storyFile() {
    try {
      if (typeof currentStoryFile === 'string' && currentStoryFile) return currentStoryFile;
    } catch (e) {}
    return './nightingale.config.js';
  }
  function world() {
    if (window.NGWorlds) return NGWorlds.get(storyFile());
    return {
      place: '这儿',
      light: '灯',
      air: '夜里的风',
      thing: '这一段',
      own: [],
      name: ''
    };
  }
  function storyLine(id) {
    var w = world();
    if (window.NGWorlds) return pick(NGWorlds.pool(id, w));
    return '我在。';
  }
  function genericLine() {
    var w = world();
    var own = w && w.own && w.own.length ? w.own : null;
    /* 三成机会用这个故事的专属句 —— 让回信偶尔提到你正待着的地方 */
    if (own && Math.random() < 0.34) return pick(own);
    return storyLine('generic');
  }

  /* ---------- ③ 关键词兜底 ---------- */
  var KW = [{
    k: ['累', '疲', '困', '倦', '撑不住', '压力', '掏空', '没电'],
    id: 'tired'
  }, {
    k: ['难过', '哭', '伤心', '失落', '委屈', '心碎', '想哭', '难受'],
    id: 'sad'
  }, {
    k: ['想你', '想念', '怀念', '想他', '想她', '旧照片'],
    id: 'miss'
  }, {
    k: ['开心', '高兴', '幸福', '喜欢', '太好了', '哈哈', '笑', '顺利'],
    id: 'happy'
  }, {
    k: ['迷茫', '不知道', '困惑', '怎么办', '选不出', '纠结', '焦虑', '慌'],
    id: 'lost'
  }, {
    k: ['孤独', '一个人', '寂寞', '没人', '空', '忘记'],
    id: 'lonely'
  }, {
    k: ['没用', '一无是处', '失败', '配不上', '累赘', '讨厌自己', '我的错'],
    id: 'selfdoubt'
  }, {
    k: ['生气', '愤怒', '气死', '凭什么', '不公平', '憋屈', '窝火'],
    id: 'angry'
  }, {
    k: ['麻木', '提不起', '无所谓', '没感觉', '没意思'],
    id: 'numb'
  }, {
    k: ['谢谢', '感谢', '多谢'],
    id: 'thank'
  }, {
    k: ['你好', '嗨', '在吗'],
    id: 'greet'
  }];
  function offlineReply(text) {
    var s = String(text || '').trim();
    if (!s) return '你还没落笔。我在这里，等你写下一句。';
    for (var i = 0; i < KW.length; i++) {
      for (var j = 0; j < KW[i].k.length; j++) {
        if (s.indexOf(KW[i].k[j]) >= 0) return clamp(storyLine(KW[i].id));
      }
    }
    return clamp(genericLine());
  }

  /* =========================================================
     进度：给 UI 一个稳定的快照
     ========================================================= */
  var files = {}; // file -> {total, loaded, done}
  var t0 = 0,
    lastPaint = 0,
    lastLoaded = 0,
    lastT = 0,
    speed = 0,
    pctFloor = 0;
  function resetFiles() {
    files = {};
    t0 = 0;
    speed = 0;
    lastLoaded = 0;
    lastT = 0;
    pctFloor = 0;
  }
  function acc() {
    var total = 0,
      loaded = 0;
    for (var k in files) {
      total += files[k].total || 0;
      loaded += Math.min(files[k].loaded || 0, files[k].total || Infinity);
    }
    return {
      total: total,
      loaded: loaded
    };
  }
  function setProg(stage, pct, text, extra) {
    prog.stage = stage;
    prog.pct = Math.max(0, Math.min(100, Math.round(pct)));
    prog.text = text || prog.text;
    if (extra) {
      if (extra.loaded != null) prog.loaded = extra.loaded;
      if (extra.total != null) prog.total = extra.total;
      if (extra.err != null) prog.err = extra.err;
    }
    emit('progress', prog);
  }

  /* transformers.js 的 progress_callback：每个文件 initiate / download /
     progress / done 四种状态。
     ---------------------------------------------------------
     v7.4 修过一次「进度乱跳」：一开始是「所有文件字节之和 / 所有文件总量」，
     可 config.json、tokenizer 只有几百 KB，它们一完成总量从 0.4MB 跳到
     23.3MB，百分比就 8% → 88% → 10%。现在只认那个最大的文件（onnx 权重）
     的进度，小文件阶段最多走到 10%，并且百分比只增不减。 */
  function mainFile() {
    var best = null,
      bt = 0;
    for (var k in files) {
      var t = files[k].total || 0;
      if (t > bt) {
        bt = t;
        best = k;
      }
    }
    return best && bt > 2097152 ? files[best] : null; // > 2MB 才算「主文件」
  }
  function onProgress(e) {
    if (!e || !e.file) return;
    var f = files[e.file] || (files[e.file] = {
      total: 0,
      loaded: 0,
      done: false
    });
    if (e.status === 'progress' || e.status === 'download') {
      if (e.total) f.total = e.total;
      if (e.loaded != null) f.loaded = e.loaded;
    } else if (e.status === 'done') {
      f.done = true;
      if (f.total) f.loaded = f.total;
    } else if (e.status === 'initiate') {
      return;
    }
    var a = acc();
    var main = mainFile();
    var t = nowMs();
    if (lastT && t - lastT > 400) {
      var dt = (t - lastT) / 1000;
      var db = (a.loaded - lastLoaded) / 1048576;
      if (dt > 0) speed = Math.max(0, db / dt);
      lastT = t;
      lastLoaded = a.loaded;
    } else if (!lastT) {
      lastT = t;
      lastLoaded = a.loaded;
    }
    var pct;
    var txt;
    if (main && main.total) {
      pct = 10 + Math.min(1, main.loaded / main.total) * 76;
      txt = '正在下载语义模型 · ' + (main.loaded / 1048576).toFixed(1) + ' / ' + (main.total / 1048576).toFixed(1) + ' MB' + (speed > 0.05 ? ' · ' + speed.toFixed(1) + ' MB/s' : '');
    } else {
      /* 还在取 tokenizer / config：给一个很小的、缓慢的爬升，别让人以为卡住 */
      pct = 8 + Math.min(1, a.loaded / 500000) * 2;
      txt = '正在准备运行环境…';
    }
    if (pct < pctFloor) pct = pctFloor; // 只增不减
    pctFloor = pct;
    if (t - lastPaint < 180) return; // 别把主线程花在改字上
    lastPaint = t;
    setProg('weights', pct, txt, {
      loaded: main ? main.loaded : a.loaded,
      total: main ? main.total : a.total
    });
  }

  /* ---------- 加载运行库：本地优先，CDN 兜底 ----------
     返回 { mod, base }：base 是这份运行库所在的目录，
     wasm 必须从同一个地方取 —— 从 CDN 拿的库去本地找 wasm 会 404，
     这正是 v7.3 那个 wasm streaming compile failed 的形状之一。 */
  function importRuntime() {
    /* file:// 下 ES module 被同源策略挡住（origin 是 null），
       本地这条路走不通，直接走 CDN，少留一条必红的报错。 */
    var filePage = location.protocol === 'file:';
    var chain = [];
    if (!filePage) chain.push({
      url: LIB_LOCAL,
      base: ROOT
    });
    LIB_CDN.forEach(function (u) {
      chain.push({
        url: u,
        base: u.replace(/[^/]+$/, '')
      });
    });
    var i = 0;
    function next() {
      if (i >= chain.length) return Promise.reject(new Error('runtime'));
      var item = chain[i++];
      return withTimeout(import(/* webpackIgnore: true */item.url), 25000, 'runtime').then(function (mod) {
        return {
          mod: mod,
          base: item.base,
          local: item.base === ROOT
        };
      }).catch(function (e) {
        if (i >= chain.length) throw e;
        return next();
      });
    }
    return next();
  }
  function localWasmDir() {
    return ROOT;
  }

  /* ---------- ② 语义引擎 ---------- */
  function buildAnchors() {
    if (anchorCache) return Promise.resolve(anchorCache);
    var flat = [];
    CLUSTERS.forEach(function (c) {
      c.anchors.forEach(function (a) {
        flat.push({
          id: c.id,
          text: a
        });
      });
    });
    return extractor(flat.map(function (x) {
      return x.text;
    }), {
      pooling: 'mean',
      normalize: true
    }).then(function (o) {
      var data = o.data;
      var dim = o.dims && o.dims.length >= 2 ? o.dims[o.dims.length - 1] : 512;
      anchorCache = flat.map(function (x, i) {
        return {
          id: x.id,
          v: Array.prototype.slice.call(data, i * dim, (i + 1) * dim)
        };
      });
      return anchorCache;
    });
  }
  function embed(text) {
    return extractor([text], {
      pooling: 'mean',
      normalize: true
    }).then(function (o) {
      return Array.prototype.slice.call(o.data);
    });
  }
  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  /* 每簇取前三句的均值：单句偶然撞上不再能带偏整簇 */
  function rankOf(v, anchors) {
    var by = {};
    for (var i = 0; i < anchors.length; i++) {
      var s = dot(v, anchors[i].v),
        id = anchors[i].id;
      (by[id] || (by[id] = [])).push(s);
    }
    var rank = [];
    for (var k in by) {
      var arr = by[k].sort(function (a, b) {
        return b - a;
      });
      var n = Math.min(3, arr.length),
        sum = 0;
      for (var j = 0; j < n; j++) sum += arr[j];
      rank.push({
        id: k,
        s: sum / n,
        top: arr[0]
      });
    }
    rank.sort(function (a, b) {
      return b.s - a.s;
    });
    return rank;
  }
  function decide(rank) {
    if (!rank || !rank.length) return null;
    var top = rank[0];
    if (top.s < THRESHOLD) return null;
    if (top.id === 'neutral') {
      var second = rank[1];
      if (second && top.s - second.s < NEUTRAL_MARGIN) top = second;
      if (top.id === 'neutral') return null;
    }
    return top;
  }
  function semanticReply(text) {
    return buildAnchors().then(function (anchors) {
      return embed(text).then(function (v) {
        var top = decide(rankOf(v, anchors));
        if (!top) return clamp(genericLine());
        var c = clusterById(top.id);
        if (!c) return clamp(genericLine());
        return clamp(storyLine(top.id));
      });
    });
  }

  /* =========================================================
     加载主流程
     ========================================================= */
  function loadSemantic(force) {
    if (_mode === 'semantic' && extractor) return Promise.resolve(true);
    if (loadingPromise) return loadingPromise;
    if (_mode === 'fail' && !force) return Promise.resolve(false);
    _mode = 'loading';
    lastError = '';
    resetFiles();
    t0 = nowMs();
    var seq = ++loadSeq;
    setProg('lib', 2, '正在准备运行库…', {
      loaded: 0,
      total: 0,
      err: ''
    });
    emit('mode', _mode);
    loadingPromise = _asyncToGenerator(/*#__PURE__*/_regenerator().m(function _callee() {
      var mod, rt, pipeline, env, w, lastErr, i, a, downloaded, _t, _t2;
      return _regenerator().w(function (_context) {
        while (1) switch (_context.p = _context.n) {
          case 0:
            mod = null;
            _context.p = 1;
            _context.n = 2;
            return importRuntime();
          case 2:
            rt = _context.v;
            if (!(seq !== loadSeq)) {
              _context.n = 3;
              break;
            }
            return _context.a(2, false);
          case 3:
            // 期间被「关闭」了
            mod = rt.mod;
            pipeline = mod.pipeline, env = mod.env;
            if (pipeline) {
              _context.n = 4;
              break;
            }
            throw new Error('runtime');
          case 4:
            if (env) {
              env.allowLocalModels = false;
              try {
                env.useBrowserCache = true;
              } catch (e) {}
              /* 运行时与 wasm 同源：wasm 走本地目录，权重走镜像。
                 v7.3 的 wasm streaming compile 失败就是这一步缺失。 */
              try {
                if (env.backends && env.backends.onnx && env.backends.onnx.wasm) {
                  w = env.backends.onnx.wasm;
                  w.wasmPaths = rt.base || localWasmDir();
                  w.numThreads = 1; // 不需要 SharedArrayBuffer / 跨源隔离
                  w.simd = true;
                  w.proxy = false;
                }
              } catch (e) {}
            }
            setProg('weights', 8, '正在下载语义模型…', {
              loaded: 0,
              total: 0
            });
            /* 让浏览器先把这行字画出来，再进编译 */
            _context.n = 5;
            return new Promise(function (r) {
              setTimeout(r, 40);
            });
          case 5:
            /* ② 权重：镜像优先，失败再试官方源 */
            lastErr = null;
            i = 0;
          case 6:
            if (!(i < MIRRORS.length)) {
              _context.n = 12;
              break;
            }
            _context.p = 7;
            if (env) {
              env.remoteHost = MIRRORS[i];
              env.remotePathTemplate = '{model}/resolve/{revision}/';
            }
            _context.n = 8;
            return withTimeout(pipeline('feature-extraction', MODEL, {
              quantized: true,
              progress_callback: onProgress
            }), 300000, 'weights');
          case 8:
            extractor = _context.v;
            lastErr = null;
            return _context.a(3, 12);
          case 9:
            _context.p = 9;
            _t = _context.v;
            lastErr = _t;
            extractor = null;
            /* 权重已经下全了还失败 = 是编译/会话的问题，换源没用，
               别让玩家再干等一轮（v7.3 就是这么卡在这里的）。 */
            a = acc();
            downloaded = a.total > 0 && a.loaded >= a.total * 0.95;
            if (!(downloaded || i === MIRRORS.length - 1)) {
              _context.n = 10;
              break;
            }
            throw _t;
          case 10:
            /* v7.6：换源＝从头下，必须清空本源已累加的字节与进度下限。
               否则新源从 0 开始，却被 `if (pct < pctFloor) pct = pctFloor`
               钳在上一个源的百分比上，进度条看着卡住不动。 */
            resetFiles();
            pctFloor = 0;
            lastPaint = 0;
            setProg('weights', 8, '这个源不通，换一个再试…', {});
          case 11:
            i++;
            _context.n = 6;
            break;
          case 12:
            if (extractor) {
              _context.n = 13;
              break;
            }
            throw lastErr || new Error('weights');
          case 13:
            if (!(seq !== loadSeq)) {
              _context.n = 14;
              break;
            }
            try {
              if (extractor && typeof extractor.dispose === 'function') extractor.dispose();
            } catch (e) {}
            extractor = null;
            return _context.a(2, false);
          case 14:
            /* ③ 编译 / 建锚：24MB 的图第一次前向要几秒，必须有字 */
            setProg('compile', 90, '模型已就位，正在编译…', {});
            _context.n = 15;
            return new Promise(function (r) {
              setTimeout(r, 30);
            });
          case 15:
            setProg('anchors', 96, '正在准备语义锚点…', {});
            _context.n = 16;
            return buildAnchors();
          case 16:
            _mode = 'semantic';
            setProg('ready', 100, '语义理解已就绪', {
              loaded: prog.total,
              total: prog.total
            });
            try {
              localStorage.setItem('ng.llm.cached', '1');
            } catch (e) {}
            emit('mode', _mode);
            return _context.a(2, true);
          case 17:
            _context.p = 17;
            _t2 = _context.v;
            if (!(seq !== loadSeq)) {
              _context.n = 18;
              break;
            }
            return _context.a(2, false);
          case 18:
            // 已被关闭，别把状态改成失败
            extractor = null;
            anchorCache = null;
            _mode = 'fail';
            lastError = _t2 && (_t2.message || _t2.name) || 'unknown';
            setProg('fail', 0, errText(lastError), {
              err: lastError
            });
            emit('mode', _mode);
            return _context.a(2, false);
          case 19:
            _context.p = 19;
            if (seq === loadSeq) loadingPromise = null;
            return _context.f(19);
          case 20:
            return _context.a(2);
        }
      }, _callee, null, [[7, 9], [1, 17, 19, 20]]);
    }))();
    return loadingPromise;
  }
  function errText(code) {
    var c = String(code || '');
    if (/timeout/i.test(c)) return '下载超时了。网络慢的话，换个时间再试一次。';
    if (/fetch|network|Failed/i.test(c)) return '连不上下载源。检查一下网络，或稍后重试。';
    if (/runtime/i.test(c)) return '运行库没取到。重新打开一次页面再试。';
    if (/memory|abort/i.test(c)) return '设备内存不够，这次没加载起来。';
    return '这次没加载成功，可以重试。';
  }

  /* ---------- 释放 / 删除 ---------- */
  function unload() {
    loadSeq++;
    try {
      if (extractor && typeof extractor.dispose === 'function') extractor.dispose();
    } catch (e) {}
    extractor = null;
    anchorCache = null;
    loadingPromise = null;
    _mode = 'offline';
    prog = {
      stage: 'idle',
      pct: 0,
      loaded: 0,
      total: 0,
      text: '',
      err: ''
    };
    resetFiles();
    emit('mode', _mode);
    emit('progress', prog);
    return true;
  }
  function forget() {
    unload();
    try {
      localStorage.removeItem('ng.llm.cached');
    } catch (e) {}
    var jobs = [];
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (keys) {
          return Promise.all(keys.filter(function (k) {
            return /transformers|onnx|hf/i.test(k);
          }).map(function (k) {
            return caches.delete(k);
          }));
        }).catch(function () {}));
      }
    } catch (e) {}
    try {
      if (window.indexedDB) indexedDB.deleteDatabase('transformers-cache');
    } catch (e) {}
    setProg('idle', 0, '已删除本机模型缓存', {});
    return Promise.all(jobs);
  }

  /* ---------- 对外：三级调度 ---------- */
  function reply(text) {
    var s = String(text || '').trim();
    if (!s) return Promise.resolve(offlineReply(s));

    /* ① 桌面版注入的真 LLM */
    if (generator) {
      var w = world();
      var brief = window.NGWorlds && NGWorlds.brief ? NGWorlds.brief(storyFile()) : '';
      var P = '你是《' + (w.name || '夜莺') + '》这个故事里的叙述者，温柔、克制、像夜色一样安静。' + (brief ? '故事场景：' + brief : '') + '用一句不超过50个字的中文回信，只做情绪陪伴，不提剧情、不给建议、不剧透。\n\n' + '用户：' + s + '\n叙述者：';
      return withTimeout(generator(P), 20000, 'gen').then(function (t) {
        t = String(t || '').trim();
        return t ? clamp(t) : offlineReply(s);
      }).catch(function () {
        return offlineReply(s);
      });
    }

    /* ② 网页版语义引擎 */
    if (_mode === 'semantic' && extractor) {
      return semanticReply(s).catch(function () {
        return offlineReply(s);
      });
    }
    /* ②' 正在下载：最多等 6 秒，等不到立刻兜底 */
    if (_mode === 'loading' && loadingPromise) {
      return withTimeout(loadingPromise, 6000, 'wait').then(function () {
        if (_mode === 'semantic' && extractor) return semanticReply(s);
        return offlineReply(s);
      }).catch(function () {
        return offlineReply(s);
      });
    }

    /* ③ 关键词兜底 */
    return Promise.resolve(offlineReply(s));
  }
  var listeners = [];
  function emit(type, value) {
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](type, value, snapshot());
      } catch (e) {}
    }
  }
  function snapshot() {
    return {
      enabled: enabled,
      mode: _mode,
      hasModel: _mode === 'semantic' || !!generator,
      stage: prog.stage,
      pct: prog.pct,
      loaded: prog.loaded,
      total: prog.total,
      text: prog.text,
      err: prog.err,
      cached: function () {
        try {
          return localStorage.getItem('ng.llm.cached') === '1';
        } catch (e) {
          return false;
        }
      }()
    };
  }
  window.NGLlm = {
    reply: reply,
    offlineReply: offlineReply,
    loadSemantic: loadSemantic,
    retry: function retry() {
      return loadSemantic(true);
    },
    unload: unload,
    forget: forget,
    attachGenerator: function attachGenerator(fn) {
      generator = typeof fn === 'function' ? fn : null;
      _mode = generator ? 'local-model' : extractor ? 'semantic' : 'offline';
      emit('mode', _mode);
      return _mode;
    },
    mode: function mode() {
      return _mode;
    },
    get: snapshot,
    isEnabled: function isEnabled() {
      return enabled;
    },
    enable: function enable(v) {
      try {
        if (typeof S !== 'undefined' && S && S.settings) S.settings.llmOn = !!v;
      } catch (e) {}
      enabled = !!v;
      emit('enabled', enabled);
      return enabled;
    },
    on: function on(fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i >= 0) listeners.splice(i, 1);
      };
    },
    label: function label() {
      if (_mode === 'local-model') return '本地模型';
      if (_mode === 'semantic') return '语义理解';
      if (_mode === 'loading') return '加载中 ' + prog.pct + '%';
      return '离线引擎';
    },
    /* 故事换了：清掉重算的缓存（模板按故事渲染，本来带缓存键，这里只是保险） */
    _resetStory: function _resetStory() {},
    _debug: function _debug() {
      return {
        mode: _mode,
        semReady: !!extractor,
        anchors: anchorCache ? anchorCache.length : 0,
        err: lastError,
        prog: prog,
        files: files
      };
    },
    _classify: function _classify(text) {
      if (!extractor) return Promise.resolve(null);
      return buildAnchors().then(function (anchors) {
        return embed(String(text || '')).then(function (v) {
          var rank = rankOf(v, anchors);
          var top = decide(rank);
          return {
            id: top ? top.id : null,
            score: rank.length ? rank[0].s : 0,
            rawId: rank.length ? rank[0].id : null,
            top3: rank.slice(0, 3),
            passed: !!top
          };
        });
      });
    }
  };
  try {
    if (typeof S !== 'undefined' && S && S.settings) enabled = !!S.settings.llmOn;
  } catch (e) {}

  /* 上次开过、模型也在本机 → 空闲时静默恢复，不重新下载、不弹任何东西。
     只认 localStorage 的缓存标记：没有标记就绝不自动联网。 */
  setTimeout(function () {
    try {
      if (_mode === 'offline' && !extractor) {
        /* v7.6：静默恢复必须同时满足「想要模型」和「耳朵还开着」。
           单看 llmModel 的话，玩家关掉夜莺的耳朵后一刷新，模型仍会
           在后台加载并常驻 24MB —— 开关就形同虚设了。 */
        var want = typeof S !== 'undefined' && S && S.settings && S.settings.llmModel && S.settings.llmOn;
        var warm = false;
        try {
          warm = localStorage.getItem('ng.llm.cached') === '1';
        } catch (e) {}
        if (want && warm) loadSemantic();
      }
    } catch (e) {}
  }, 3000);
})();
