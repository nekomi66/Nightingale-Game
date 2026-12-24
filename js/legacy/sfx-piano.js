/* ng-es5 23f929a0169426a4 */
/* =========================================================
   《夜莺》钢琴音效引擎 · js/sfx-piano.js  v2.0
   ---------------------------------------------------------
   一句话：让这本书用一架真实的钢琴说话。

   ── v2.0 改了什么 ───────────────────────────────────────────
     1) 立体声：每个音按音高摆到左右（低音在左、高音在右，
        和真人坐在琴前听到的一样），不再是糊在正中间的一团。
     2) 两套混音：close（近距·干）与 hall（厅堂·宽）。
        同一份采样，换的是声像宽度、混响量、亮度、尾音、
        以及厅堂独有的「双弦叠层」（轻微失谐的第二遍）。
     3) 预加载：采样拆成三片，中音区先到就先能用；
        http 下开屏即下载，file:// 下开屏即注入第一片；
        解码后的 PCM 写进 IndexedDB，第二次打开直接还原。

   ── 为什么单独一层 ──────────────────────────────────────────
     js/sfx.js 里的 61 个音色全是「振荡器 + 噪声」合成的：
     轻、稳、零文件，但终究不是乐器。钢琴需要三样合成很难
     同时做好的东西 —— 击槌的瞬态、非谐性的泛音、制音器的
     收尾。所以这一层直接放真实采样，交给 WebAudio 变调播放。

   ── 采样从哪来 ──────────────────────────────────────────────
     Salamander Grand Piano V3（Alexander Holm，CC BY 3.0），
     见 music/piano/LICENSE.txt。17 个采样点，每八度 4 个，
     播放时按半音变调（最大 1.5 个半音，听不出「塑料感」）。

   ── 加载策略（v2.0）─────────────────────────────────────────
     · 分片：a = 中音区 8 个（先到先用），b = 低音 4 个，
       c = 高音 5 个。分片只是 base64 的切分，音质不受影响。
     · http(s)：开屏空闲就 fetch 核心 8 个 → 解码，再补其余。
     · file://：开屏空闲就注入 a 片（约 400KB），解码完即可用；
       b / c 两片在第一次解码结束后按空闲时间补。
     · IndexedDB：解码后的 Float32 PCM 存起来，下次打开跳过
        mp3 解码（这是二次启动最大的一笔时间）。
     · 采样没加载完就触发音效：用已经到的那一片顶上，一片都
       没有时用合成钢琴；绝不静音、绝不报错。

   ── 音符怎么排 ──────────────────────────────────────────────
     不是「一个事件一个固定音」，那会像门铃。这里用「音级」
     （deg）而不是绝对音高，再按故事选调式：
       夜莺 / 深井 / 雨夜 → 自然小调
       竹与风 / 山野     → 五声音阶
       墨与纸 / 书信     → 多利亚
       其它               → 按故事名哈希，四选一

   ── 三条铁律（与 js/sfx.js 相同）───────────────────────────
     1) 任何异常一律吞掉：钢琴坏了不能影响文字与存档；
     2) 逐字音必须短（90–130ms）且轻，否则几百个音糊成一片；
     3) 同时发声数封顶 48，超过就丢最新的一个，绝不爆音。
   ========================================================= */

(function () {
  'use strict';

  var W = window;

  /* =========================================================
     0 · 采样表与运行状态
     ========================================================= */
  var DIR = './music/piano/';

  /* 每八度 4 个点：C / D# / F# / A。最大变调 1.5 个半音。
     低音区留到 C2（36），高音区到 C6（84）：再高就太尖，
     作为 UI 音效会刺耳；再低则手机扬声器放不出来。 */
  var SAMPLES = [['C2', 36], ['Ds2', 39], ['Fs2', 42], ['A2', 45], ['C3', 48], ['Ds3', 51], ['Fs3', 54], ['A3', 57], ['C4', 60], ['Ds4', 63], ['Fs4', 66], ['A4', 69], ['C5', 72], ['Ds5', 75], ['Fs5', 78], ['A5', 81], ['C6', 84]];

  /* 三片：a 片覆盖 C3–A4，是绝大多数事件真正会用的音区。
     先解这一片，第一声就不必等剩下的 9 个。 */
  var PARTS = [{
    id: 'a',
    notes: ['C3', 'Ds3', 'Fs3', 'A3', 'C4', 'Ds4', 'Fs4', 'A4']
  }, {
    id: 'b',
    notes: ['C2', 'Ds2', 'Fs2', 'A2']
  }, {
    id: 'c',
    notes: ['C5', 'Ds5', 'Fs5', 'A5', 'C6']
  }];
  var BUF = {}; // 音名 → AudioBuffer
  var RAW = {}; // 音名 → ArrayBuffer（开屏预下载，尚未解码）
  var PEND = {}; // 音名 → 'raw' | 'queued' | 'done' | 'fail'
  var LOADED = 0;
  var FAILED = 0;
  var CORE_DONE = 0; // a 片已解出的个数
  var CORE_NEED = PARTS[0].notes.length;
  var MODE = 'idle'; // idle / loading / sample / synth
  var SOURCE = ''; // file / embed / synth
  var TRIED = false;
  var FULL = false; // 17 个全到齐
  var CACHED = 0; // 本次从 IndexedDB 直接还原的个数
  var T0 = 0; // 开始加载的时刻
  var READY_MS = 0; // 核心片可用耗时（ms）
  var FULL_MS = 0; // 17 个全部到齐耗时（ms）

  var AC = null,
    OUT = null,
    VERB = null,
    NOISE = null,
    LEVEL = null;
  var ACTIVE = 0; // 同时发声数
  var CAP = 48;

  /* v4.1 · 整盘响度补偿
     ---------------------------------------------------------
     钢琴这一层原本按「录音室素材 + 后期再抬」的思路写：
     采样本身峰值 −9 dB，声部再乘 vel × 0.50，正好落在 −25 dB 以下。
     但 js/sfx.js 当时也没有任何总补偿 —— 两头都不抬，结果整盘
     只有 −30 dBFS，手机上等于没声音。
     现在由主输出链统一补偿 +15.6 dB（见 js/sfx.js buildMaster），
     这里只把「钢琴相对合成音色偏小」的那一截补回来（+6.8 dB）。 */
  var LIFT = 2.2;

  /* 发声计数自愈：某些 WebView 在切后台时不会补发 onended，
     ACTIVE 只增不减，攒满 CAP 之后就再也不出声（表现为「玩着玩着
     突然全静音，刷新才好」）。这里记一下「最近一次正常收尾」的时间：
     计数满了、但两秒半内一次 onended 都没有 → 认定计数器已经卡死，
     直接归零。宁可多算几个声部，也不能整盘哑掉。 */
  var LAST_END = 0;
  function reapVoices() {
    if (ACTIVE < CAP) return;
    if (Date.now() - LAST_END < 2500) return;
    ACTIVE = 0;
    LAST_END = Date.now();
  }

  /* 两套混音：不是两个音色库，是同一架琴的两种录音方式。
       close —— 琴盖半开、麦克风在琴旁：干、近、动态大，逐字清楚；
       hall  —— 音乐厅中排：宽、润、尾音长，适合慢慢读的故事。 */
  var MIX = {
    close: {
      width: 0.42,
      verb: 0.78,
      tone: 1.00,
      tail: 1.00,
      layer: 0,
      gain: 1.00
    },
    hall: {
      width: 0.98,
      verb: 1.42,
      tone: 0.84,
      tail: 1.30,
      layer: 1,
      gain: 0.94
    }
  };
  var MIXID = 'close'; // 当前方案的混音（js/sfx.js 每音传入，这里只做兜底）
  var SPACE = 'stereo'; // off / stereo / wide —— 由设置面板控制

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function clamp01(v) {
    return clamp(v, 0, 1);
  }
  function num(v, d) {
    var n = Number(v);
    return isFinite(n) ? n : d;
  }
  function nowMs() {
    return W.performance && W.performance.now ? W.performance.now() : Date.now();
  }

  /* =========================================================
     1 · 调式：故事 → 主音 + 音阶
     ---------------------------------------------------------
     同一套音型，换一个调式就是另一种气质。这不是随机：
     标题里出现「夜 / 井 / 雨」的故事，用小调最稳；
     「竹 / 风 / 山」用五声，留白多；「纸 / 墨 / 书」用多利亚，
     有一点旧书房的悬而未决。
     ========================================================= */
  var MODES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    penta: [0, 2, 4, 7, 9]
  };
  var STORY = {
    mode: 'minor',
    key: 0,
    name: ''
  };
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = h * 16777619 >>> 0;
    }
    return h >>> 0;
  }
  function setStory(seed) {
    var s = String(seed == null ? '' : seed);
    var h = hashStr(s || 'nightingale');
    var mode;

    /* 先看标题里的气质词；没有线索才用哈希。
       顺序很重要：「抑郁生活的一天」既含「抑」也含「一天」，
       要让它先落到小调，而不是被「一天」拉去大调。 */
    if (/夜|井|雨|深|灰|忘|烬|雪|寒|少|缺|抑|暗/.test(s)) mode = 'minor';else if (/竹|风|山|林|春|草|叶|海|水|杯|睡|梦|药/.test(s)) mode = 'penta';else if (/纸|墨|书|信|字|灯|末班|车|路|归/.test(s)) mode = 'dorian';else if (/上学|一天|日常|早|午/.test(s)) mode = 'major';else {
      var pick = h % 10;
      mode = pick < 3 ? 'minor' : pick < 6 ? 'dorian' : pick < 8 ? 'major' : 'penta';
    }

    /* 主音从 C D E F G A 里选；B 做主音太尖，跳过。
       用高位而不是低位：低位在相近的字符串上容易撞车。 */
    var key = [0, 2, 4, 5, 7, 9][(h >>> 5) % 6];
    STORY = {
      mode: mode,
      key: key,
      name: s
    };
  }

  /* 音级 → MIDI。deg 可以是负数（低八度），oct 再整体移八度。
     例：小调 deg=4 → 第 5 个音（sol），deg=7 自动进到下一个八度。 */
  function noteMidi(deg, oct) {
    var sc = MODES[STORY.mode] || MODES.minor;
    var n = sc.length;
    var o = Math.floor(deg / n);
    var i = deg % n;
    if (i < 0) i += n;
    return 60 + STORY.key + sc[i] + (o + (oct || 0)) * 12;
  }

  /* =========================================================
     2 · 音型表：28 个事件 → 钢琴上的「说法」
     ---------------------------------------------------------
     N(级数, 八度, 力度, 延迟, 时长)
       级数 0 = 主音；八度 0 = 中央 C 附近
     整条音型的 gain / verb 是相对值，最终还会乘上
     js/sfx.js 里这个事件自己的 gain（故事可以把它调轻）。
     ========================================================= */
  function N(d, o, v, at, len) {
    return {
      d: d,
      o: o || 0,
      v: v == null ? 1 : v,
      at: at || 0,
      len: len || .5
    };
  }
  var EV = {
    /* —— 正文 —— */
    /* type 特殊：不固定音高，见 typeNote() */
    type: {
      seq: true,
      gain: .90,
      verb: .05
    },
    /* 句末：低音主音 + 上方五度，像一句话落在地上 */
    punct: {
      gain: .95,
      verb: .12,
      notes: [N(0, -1, .85, 0, .55), N(4, 0, .50, .004, .50)]
    },
    /* 顿逗：单音，短，几乎只是气口 */
    comma: {
      gain: .72,
      verb: .05,
      notes: [N(2, 0, .40, 0, .20)]
    },
    /* 段落：主和弦轻轻按下，留 2 秒尾音 */
    para: {
      gain: .90,
      verb: .30,
      notes: [N(0, -1, .70, 0, 2.4), N(2, 0, .48, .012, 2.2), N(4, 0, .40, .024, 2.0)]
    },
    /* —— 选择 —— */
    /* 选项浮现：高八度上行三音，像有人把三张纸推过来 */
    choices: {
      gain: .80,
      verb: .18,
      notes: [N(0, 1, .42, 0, .45), N(2, 1, .48, .055, .45), N(4, 1, .55, .110, .60)]
    },
    /* 选定：一个完整的三和弦，站住 */
    choice: {
      gain: .95,
      verb: .22,
      notes: [N(0, 0, .72, 0, 1.3), N(2, 0, .55, .006, 1.2), N(4, 0, .60, .012, 1.2)]
    },
    /* —— 收获 —— */
    clue: {
      gain: 1.0,
      verb: .38,
      notes: [N(4, 1, .65, 0, 1.7), N(7, 1, .52, .09, 1.5)]
    },
    memory: {
      gain: .95,
      verb: .30,
      notes: [N(0, 0, .55, 0, 1.2), N(2, 0, .50, .07, 1.1), N(4, 0, .45, .14, 1.0)]
    },
    bond: {
      gain: .95,
      verb: .28,
      notes: [N(4, 0, .58, 0, 1.3), N(7, 0, .44, .08, 1.1)]
    },
    hotspot: {
      gain: .85,
      verb: .16,
      notes: [N(7, 0, .58, 0, .55)]
    },
    achievement: {
      gain: 1.0,
      verb: .42,
      notes: [N(0, 0, .62, 0, 1.8), N(2, 0, .50, .060, 1.6), N(4, 0, .56, .120, 1.5), N(7, 0, .48, .180, 1.3), N(9, 0, .38, .240, 1.1)]
    },
    night: {
      gain: 1.0,
      verb: .45,
      notes: [N(0, -2, .72, 0, 3.2), N(4, -1, .44, .020, 2.6), N(7, 0, .38, .040, 2.2)]
    },
    /* —— 界面 —— */
    panelOpen: {
      gain: .78,
      verb: .16,
      notes: [N(0, 0, .40, 0, .50), N(4, 0, .34, .05, .45)]
    },
    panelClose: {
      gain: .78,
      verb: .16,
      notes: [N(4, 0, .34, 0, .45), N(0, 0, .40, .05, .50)]
    },
    click: {
      gain: .70,
      verb: .05,
      notes: [N(2, 0, .34, 0, .16)]
    },
    theme: {
      gain: .85,
      verb: .24,
      notes: [N(0, 1, .45, 0, .70), N(2, 1, .42, .05, .65), N(4, 1, .50, .10, .80)]
    },
    slot: {
      gain: .80,
      verb: .14,
      notes: [N(0, 0, .40, 0, .40), N(3, 0, .34, .06, .40)]
    },
    title: {
      gain: .90,
      verb: .30,
      notes: [N(7, 1, .44, 0, 1.2), N(4, 0, .40, .08, 1.1), N(0, 0, .38, .16, 1.0)]
    },
    /* —— 起落 —— */
    start: {
      gain: 1.0,
      verb: .32,
      notes: [N(0, -1, .62, 0, 1.7), N(0, 0, .52, .012, 1.6), N(2, 0, .44, .050, 1.4), N(4, 0, .48, .090, 1.3), N(7, 0, .38, .130, 1.1)]
    },
    ending: {
      gain: 1.0,
      verb: .45,
      notes: [N(7, 0, .48, 0, 2.8), N(4, 0, .44, .120, 2.5), N(2, 0, .40, .240, 2.2), N(0, -1, .52, .360, 2.0)]
    },
    clock: {
      gain: .90,
      verb: .40,
      notes: [N(0, -2, .48, 0, 3.6)]
    },
    error: {
      gain: 1.0,
      verb: .10,
      notes: [N(0, -1, .68, 0, .50), N(1, 0, .52, 0, .42)]
    },
    /* —— v1.7 的界面五件套 —— */
    toggle: {
      gain: .74,
      verb: .08,
      notes: [N(4, 1, .32, 0, .18)]
    },
    // 开 / 关交替八度，见 play()
    tab: {
      gain: .74,
      verb: .10,
      notes: [N(0, 0, .34, 0, .35), N(4, 0, .28, .05, .30)]
    },
    slider: {
      gain: .68,
      verb: .05,
      notes: [N(7, 1, .28, 0, .12)]
    },
    wheel: {
      gain: .58,
      verb: .03,
      notes: [N(9, 1, .13, 0, .09)]
    },
    save: {
      gain: .80,
      verb: .14,
      notes: [N(0, -1, .44, 0, .60), N(4, 0, .27, .03, .45)]
    },
    /* skip 不是方案事件，但兜底时可能用到 */
    skip: {
      gain: .70,
      verb: .05,
      notes: [N(2, 0, .30, 0, .14)]
    }
  };

  /* =========================================================
     3 · 逐字：高音区的小碎步
     ---------------------------------------------------------
     这是整套里唯一「每次音高都不同」的事件。固定音高在
     52ms 的节流下会变成机关枪；随机游走则像雨点。
     ========================================================= */
  var WALK = 3;
  function typeNote() {
    var r = Math.random();
    if (r < .34) WALK += 1;else if (r < .68) WALK -= 1;else if (r < .76) WALK += 2;else if (r < .84) WALK -= 2;
    if (WALK < 1) WALK = 1;
    if (WALK > 6) WALK = 6;

    /* 音区：中央 C 上方一个八度（A4–G5 一带）。原来写的是 1/2，
       在 A 调的故事里会顶到 G6，逐字声会变得又尖又薄。 */
    var oct = Math.random() < .12 ? 1 : 0;
    return N(WALK, oct, .26 + Math.random() * .10, Math.random() * .006, .09 + Math.random() * .04);
  }

  /* =========================================================
     4 · 加载：分片 · 队列 · IndexedDB
     ========================================================= */
  function noiseBuf() {
    if (NOISE) return NOISE;
    try {
      var len = Math.floor(AC.sampleRate * .2);
      var b = AC.createBuffer(1, len, AC.sampleRate);
      var d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      NOISE = b;
    } catch (e) {
      NOISE = null;
    }
    return NOISE;
  }
  function decode(ab) {
    return new Promise(function (res) {
      var settled = false;
      function ok(b) {
        if (!settled) {
          settled = true;
          res(b || null);
        }
      }
      function bad() {
        if (!settled) {
          settled = true;
          res(null);
        }
      }
      try {
        var p = AC.decodeAudioData(ab, ok, bad);
        if (p && typeof p.then === 'function') p.then(ok, bad);
      } catch (e) {
        bad();
      }
    });
  }
  function fetchBuf(url) {
    return new Promise(function (res) {
      var done = false;
      function fin(v) {
        if (!done) {
          done = true;
          res(v);
        }
      }

      /* 首选 fetch：http(s) 下最省事，失败就换 XHR（老内核没有 fetch） */
      try {
        if (typeof W.fetch === 'function') {
          W.fetch(url, {
            credentials: 'same-origin'
          }).then(function (r) {
            if (!r || !r.ok) throw 0;
            return r.arrayBuffer();
          }).then(fin, function () {
            fin(null);
          });
          return;
        }
      } catch (e) {}
      try {
        var x = new XMLHttpRequest();
        x.open('GET', url, true);
        x.responseType = 'arraybuffer';
        x.onload = function () {
          /* file:// 下 status 可能是 0 但内容有效；交给 decode 判断 */
          fin(x.status === 200 || x.status === 0 ? x.response : null);
        };
        x.onerror = function () {
          fin(null);
        };
        x.send();
      } catch (e) {
        fin(null);
      }
    });
  }

  /* —— file:// 专用：把 base64 还原成 ArrayBuffer —— */
  function base64ToBuf(b64) {
    try {
      var bin = W.atob ? W.atob(b64) : '';
      if (!bin) return null;
      var len = bin.length;
      var u8 = new Uint8Array(len);
      for (var i = 0; i < len; i++) u8[i] = bin.charCodeAt(i) & 255;
      return u8.buffer;
    } catch (e) {
      return null;
    }
  }

  /* —— IndexedDB：只存「解码后的 PCM」，不存 mp3 ——
     二次启动时省掉 decodeAudioData（在低端机上这是最大的一笔）。
     任何一步失败都静默关闭缓存，绝不影响播放。 */
  var IDB_P = null,
    IDB_DB = null,
    IDB_OK = true;
  var IDB_VER = 'v1';
  function idbOpen() {
    if (IDB_P) return IDB_P;
    IDB_P = new Promise(function (res) {
      if (!W.indexedDB || !IDB_OK) {
        res(null);
        return;
      }
      var settled = false;
      function fin(v) {
        if (!settled) {
          settled = true;
          res(v);
        }
      }
      try {
        var rq = W.indexedDB.open('ng-piano', 1);
        rq.onupgradeneeded = function () {
          try {
            if (!rq.result.objectStoreNames.contains('buf')) rq.result.createObjectStore('buf');
          } catch (e) {}
        };
        rq.onsuccess = function () {
          IDB_DB = rq.result;
          fin(IDB_DB);
        };
        rq.onerror = function () {
          IDB_OK = false;
          fin(null);
        };
        rq.onblocked = function () {
          fin(null);
        };
        /* 某些 WebView 的 open 会永远不回调：1.2 秒后放行，走无缓存路径 */
        setTimeout(function () {
          fin(IDB_DB || null);
        }, 1200);
      } catch (e) {
        IDB_OK = false;
        fin(null);
      }
    });
    return IDB_P;
  }
  function idbGet(name) {
    return idbOpen().then(function (db) {
      if (!db) return null;
      return new Promise(function (res) {
        try {
          var tx = db.transaction('buf', 'readonly');
          var rq = tx.objectStore('buf').get(name + '@' + IDB_VER + '@' + AC.sampleRate);
          rq.onsuccess = function () {
            res(rq.result || null);
          };
          rq.onerror = function () {
            res(null);
          };
        } catch (e) {
          res(null);
        }
      });
    });
  }
  function idbPut(name, buf) {
    if (!IDB_OK) return;
    idbOpen().then(function (db) {
      if (!db) return;
      try {
        var ch = [];
        for (var i = 0; i < buf.numberOfChannels; i++) {
          ch.push(new Float32Array(buf.getChannelData(i)));
        }
        var rec = {
          name: name,
          sr: buf.sampleRate,
          len: buf.length,
          ch: ch,
          at: Date.now()
        };
        var tx = db.transaction('buf', 'readwrite');
        tx.objectStore('buf').put(rec, name + '@' + IDB_VER + '@' + buf.sampleRate);
      } catch (e) {
        IDB_OK = false;
      }
    });
  }
  function bufFromRec(rec) {
    try {
      if (!rec || !rec.ch || !rec.ch.length) return null;
      var b = AC.createBuffer(rec.ch.length, rec.len, rec.sr);
      for (var i = 0; i < rec.ch.length; i++) b.getChannelData(i).set(rec.ch[i]);
      return b;
    } catch (e) {
      return null;
    }
  }

  /* —— 解码队列：同时最多 4 个 ——
     17 个一起 decode 会在低端机上把音频线程堵住，首声反而更晚。 */
  var QUEUE = [],
    INFLIGHT = 0,
    CONC = 4;
  function enqueue(name, ab) {
    if (!ab || BUF[name] || PEND[name] === 'done' || PEND[name] === 'queued') return;
    PEND[name] = PEND[name] === 'raw' ? 'raw' : 'queued';
    QUEUE.push({
      n: name,
      ab: ab
    });
    pump();
  }
  function pump() {
    while (INFLIGHT < CONC && QUEUE.length) {
      var job = QUEUE.shift();
      INFLIGHT++;
      decodeJob(job).then(function (name) {
        return function () {
          INFLIGHT--;
          noteDone(name);
          pump();
        };
      }(job.n), function (name) {
        return function () {
          INFLIGHT--;
          FAILED++;
          noteDone(name);
          pump();
        };
      }(job.n));
    }
  }
  function decodeJob(job) {
    /* 先试缓存；命中就跳过 mp3 解码。
       注意：只在缓存**已经打开**时才读 —— 首次 open 在个别 WebView 上
       会卡到 1.2 秒超时，绝不能让它挡住第一声。 */
    var pre = IDB_DB ? idbGet(job.n) : Promise.resolve(null);
    return pre.then(function (rec) {
      var b = bufFromRec(rec);
      if (b) {
        BUF[job.n] = b;
        LOADED++;
        PEND[job.n] = 'done';
        CACHED++;
        return;
      }
      return decode(job.ab).then(function (buf) {
        if (!buf) {
          FAILED++;
          PEND[job.n] = 'fail';
          return;
        }
        BUF[job.n] = buf;
        LOADED++;
        PEND[job.n] = 'done';
        idbPut(job.n, buf);
      });
    });
  }
  function noteDone(name) {
    if (name && PARTS[0].notes.indexOf(name) >= 0 && (BUF[name] || PEND[name] === 'fail')) CORE_DONE++;
    if (!READY_MS && CORE_DONE >= Math.min(6, CORE_NEED)) {
      READY_MS = Math.round(nowMs() - T0);
      MODE = 'sample';
    }
    if (!FULL && LOADED + FAILED >= SAMPLES.length) finishAll();
  }
  function finishAll() {
    if (FULL) return;
    FULL = true;
    FULL_MS = Math.round(nowMs() - T0);
    if (LOADED) MODE = 'sample';else MODE = 'synth';
    if (!LOADED) SOURCE = 'synth';
    if (!READY_MS) READY_MS = Math.round(nowMs() - T0);
    /* 内嵌包用完就撒手：几 MB 的 base64 字符串没必要一直占着 */
    if (SOURCE === 'embed') {
      try {
        W.NG_PIANO_DATA = null;
      } catch (e) {}
    }
    try {
      if (W.console) {
        W.console.log('[夜莺 · 钢琴] 采样 ' + LOADED + '/' + SAMPLES.length + ' · 核心片 ' + READY_MS + 'ms · 全量 ' + FULL_MS + 'ms · 缓存命中 ' + CACHED + (LOADED ? ' · ' + (SOURCE === 'embed' ? '内嵌包' : 'mp3 文件') : ' · 回退合成钢琴'));
      }
    } catch (e) {}
  }

  /* —— 分片注入（file://）：同一片只注入一次 —— */
  var PART_STATE = ['idle', 'idle', 'idle']; // idle / loading / done / fail
  var PART_P = [null, null, null];
  var FETCH_P = {}; // 音名 → 下装中的 Promise（预取与正式加载共用）

  function isFile() {
    return String(W.location && W.location.protocol) === 'file:';
  }
  function partFile(idx) {
    /* a 片沿用原来的文件名钢琴主包；b / c 是 2.0 新增的分片 */
    return DIR + 'piano-samples' + (idx === 0 ? '' : '-' + PARTS[idx].id) + '.js';
  }
  function dataReady() {
    var d = W.NG_PIANO_DATA;
    if (!d) return false;
    for (var k in d) {
      if (Object.prototype.hasOwnProperty.call(d, k) && d[k]) return true;
    }
    return false;
  }
  function loadPartScript(idx) {
    if (PART_STATE[idx] === 'done') return Promise.resolve(true);
    if (PART_STATE[idx] === 'fail') return Promise.resolve(false);
    if (PART_P[idx]) return PART_P[idx];
    PART_STATE[idx] = 'loading';
    PART_P[idx] = new Promise(function (res) {
      try {
        if (!W.NG_PIANO_DATA) W.NG_PIANO_DATA = {};
        var sc = document.createElement('script');
        sc.src = partFile(idx);
        sc.async = false;
        sc.onload = function () {
          PART_STATE[idx] = 'done';
          res(true);
        };
        sc.onerror = function () {
          PART_STATE[idx] = 'fail';
          res(false);
        };
        document.head.appendChild(sc);
      } catch (e) {
        PART_STATE[idx] = 'fail';
        res(false);
      }
    });
    return PART_P[idx];
  }

  /* 分片整个没拿到：把这片里的音全部记为失败，让「全量到齐」能收口，
     否则计数永远差几个，界面会一直显示「正在加载」。 */
  function markPartFail(idx) {
    PARTS[idx].notes.forEach(function (n) {
      if (BUF[n] || PEND[n] === 'done' || PEND[n] === 'queued' || PEND[n] === 'fail') return;
      PEND[n] = 'fail';
      FAILED++;
    });
    noteDone();
  }

  /* —— 分片解码：吃 window.NG_PIANO_DATA 里已有的数据 —— */
  function decodePart(idx) {
    var data = W.NG_PIANO_DATA || {};
    var hits = 0,
      missed = 0;
    PARTS[idx].notes.forEach(function (n) {
      if (BUF[n] || PEND[n] === 'done' || PEND[n] === 'queued' || PEND[n] === 'raw') return;
      var ab = data[n] ? base64ToBuf(data[n]) : null;
      if (!ab) {
        PEND[n] = 'fail';
        FAILED++;
        missed++;
        return;
      }
      hits++;
      enqueue(n, ab);
    });
    if (missed) noteDone();
    return hits;
  }
  function chainPart(idx, cb) {
    loadPartScript(idx).then(function (ok) {
      if (!ok) markPartFail(idx);else decodePart(idx);
      if (cb) cb();
    });
  }

  /* 等核心片解出 6 个（或最多 1.5 秒）再动 b / c：
     先把第一声变成真钢琴，再去补那些一时半会用不到的低音与高音。 */
  function waitCore(cb) {
    var need = Math.min(6, CORE_NEED);
    if (CORE_DONE >= need) {
      cb();
      return;
    }
    var t0 = nowMs();
    var iv = setInterval(function () {
      if (CORE_DONE >= need || LOADED + FAILED >= SAMPLES.length || nowMs() - t0 > 1500) {
        clearInterval(iv);
        cb();
      }
    }, 60);
  }
  function loadEmbedParts() {
    SOURCE = 'embed';
    chainPart(0, function () {
      waitCore(function () {
        idle(function () {
          chainPart(1, function () {
            idle(function () {
              chainPart(2);
            });
          });
        });
      });
    });
  }
  function idle(fn) {
    try {
      if (W.requestIdleCallback) {
        W.requestIdleCallback(fn, {
          timeout: 1200
        });
        return;
      }
    } catch (e) {}
    setTimeout(fn, 120);
  }
  function failAll() {
    SOURCE = 'synth';
    FAILED = SAMPLES.length;
    LOADED = 0;
    finishAll();
  }

  /* —— http：核心 8 个先下载，其余的等有空 —— */
  function fetchOne(n) {
    if (RAW[n]) return Promise.resolve(RAW[n]);
    if (FETCH_P[n]) return FETCH_P[n];
    FETCH_P[n] = fetchBuf(DIR + n + '.mp3').then(function (ab) {
      if (ab) {
        RAW[n] = ab;
        PEND[n] = 'raw';
      }
      return ab;
    }, function () {
      return null;
    });
    return FETCH_P[n];
  }
  function fetchPart(idx, cb) {
    var list = PARTS[idx].notes;
    var left = list.length;
    if (!left) {
      if (cb) cb();
      return;
    }
    list.forEach(function (n) {
      if (BUF[n] || PEND[n] === 'done') {
        if (--left === 0 && cb) cb();
        return;
      }
      fetchOne(n).then(function (ab) {
        if (!ab) {
          if (PEND[n] !== 'fail') {
            PEND[n] = 'fail';
            FAILED++;
            noteDone();
          }
        } else if (!BUF[n] && PEND[n] !== 'queued') {
          PEND[n] = 'raw';
          enqueue(n, ab);
        }
        if (--left === 0 && cb) cb();
      });
    });
  }
  function loadHttpParts() {
    SOURCE = 'file';
    fetchPart(0, function () {
      /* 核心片下载完，先给解码让路；其余两片在空闲时补 */
      setTimeout(function () {
        idle(function () {
          fetchPart(1);
        });
        setTimeout(function () {
          idle(function () {
            fetchPart(2);
          });
        }, 600);
      }, 700);
    });
  }

  /* —— 对外：开屏预取（不建 AudioContext 也能先下载） ——
     这是「预加载」真正值钱的一段：等 AC 建好时，数据已经在内存里了。 */
  function prefetch() {
    try {
      if (AC) return;
      if (isFile()) {
        /* 先把中音区那片拿进来；b / c 等 loadAll 之后再补 */
        if (!dataReady() && PART_STATE[0] === 'idle') loadPartScript(0);
        return;
      }
      PARTS[0].notes.forEach(function (n) {
        if (RAW[n] || BUF[n] || FETCH_P[n]) return;
        fetchOne(n);
      });
    } catch (e) {}
  }
  function loadAll() {
    if (TRIED || !AC) return;
    TRIED = true;
    MODE = 'loading';
    T0 = nowMs();
    /* 后台打开缓存（不 await）：第二次启动时能在几个任务之内接上 */
    if (IDB_OK) idbOpen();

    /* ① 已经有人把内嵌包塞进来了（预加载 / 测试） */
    if (dataReady()) {
      loadEmbedParts();
      return;
    }

    /* ② file://：fetch / XHR 都读不了同目录 mp3，改用分片内嵌包。
       这是手机 WebView 的主路径 —— 不这么做，真机上永远只有合成钢琴。 */
    if (isFile()) {
      loadEmbedParts();
      return;
    }

    /* ③ http(s)：先核心片，能并行、能被浏览器缓存 */
    loadHttpParts();
  }

  /* =========================================================
     5 · 发声
     ---------------------------------------------------------
     采样：选最近的采样点，playbackRate 变调；力度 → 低通截止
     （轻音暗、重音亮），长度 → 制音器收尾。
     声像：低音偏左、高音偏右；厅堂混音再加一层轻微失谐的
     第二遍，左右略分开，听起来像琴弦的两组。
     ========================================================= */
  function nearest(midi) {
    var best = null,
      bd = 999;
    for (var i = 0; i < SAMPLES.length; i++) {
      var d = Math.abs(SAMPLES[i][1] - midi);
      if (d < bd) {
        bd = d;
        best = SAMPLES[i];
      }
    }
    return best;
  }

  /* 声像节点：优先 StereoPanner，老 Safari 用 PannerNode，
     都没有就直连（宁可单声道，也不能没声音）。 */
  function panNode(pan) {
    try {
      if (Math.abs(pan) < .02) return null;
      if (AC.createStereoPanner) {
        var p = AC.createStereoPanner();
        p.pan.value = clamp(pan, -1, 1);
        return p;
      }
      if (AC.createPanner) {
        var q = AC.createPanner();
        q.panningModel = 'equalpower';
        q.distanceModel = 'linear';
        q.refDistance = 1;
        q.rolloffFactor = 0;
        try {
          q.setPosition(clamp(pan, -1, 1), 0, .6);
        } catch (e) {}
        return q;
      }
    } catch (e) {}
    return null;
  }

  /* 音高 → 左右位置。真实钢琴：低音在左，高音在右。
     width 由混音决定；SPACE 再整体缩放一次。 */
  function panOf(midi, mix) {
    var w = num(mix.width, .5);
    if (SPACE === 'off') w = 0;
    if (SPACE === 'wide') w = Math.min(1.15, w * 1.32);
    if (SPACE === 'stereo') w = Math.min(1, w * 1.06);
    var p = (midi - 60) / 36 * w;
    p += (Math.random() - .5) * .05;
    return clamp(p, -1, 1);
  }
  function sendVerb(node, amount) {
    if (!VERB || amount <= .01) return;
    try {
      var g = AC.createGain();
      g.gain.value = clamp01(amount) * .55;
      node.connect(g);
      g.connect(VERB);
    } catch (e) {}
  }
  function sampleVoice(sm, midi, vel, len, t, verb, mix) {
    try {
      var buf = BUF[sm[0]];
      if (!buf) {
        synthVoice(midi, vel, len, t, verb, mix);
        return;
      }
      var src = AC.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = Math.pow(2, (midi - sm[1]) / 12);
      var lp = AC.createBiquadFilter();
      lp.type = 'lowpass';
      /* 力度越小越暗：这是钢琴最容易被忽略的一条表情；
         厅堂混音整体略暗（tone < 1），近距更亮。 */
      lp.frequency.value = clamp((900 + 8000 * Math.pow(vel, .65)) * num(mix.tone, 1), 400, 16000);
      lp.Q.value = .35;
      var g = AC.createGain();
      var amp = vel * .50 * num(mix.gain, 1) * LIFT;
      var rel = Math.max(.08, Math.min(.52, len * .35 * num(mix.tail, 1)));
      g.gain.setValueAtTime(.0001, t);
      g.gain.linearRampToValueAtTime(Math.max(.0002, amp), t + .004);
      g.gain.setValueAtTime(Math.max(.0002, amp), t + Math.max(.03, len * .55));
      g.gain.exponentialRampToValueAtTime(.0001, t + len + rel);
      src.connect(lp);
      lp.connect(g);

      /* 声像：每个音单独摆位。pan ≈ 0 时不建节点（省一半节点数） */
      var pan = panOf(midi, mix);
      var pn = panNode(pan);
      if (pn) {
        g.connect(pn);
        pn.connect(OUT);
      } else g.connect(OUT);
      sendVerb(g, verb * num(mix.verb, 1));
      src.start(t);
      src.stop(t + len + rel + .05);
      ACTIVE++;
      src.onended = function () {
        ACTIVE--;
        LAST_END = Date.now();
      };

      /* —— 厅堂的双弦：一条轻微失谐（+5 音分）、反向摆位的影子 ——
         只在长音上做；逐字那种 90ms 的短音叠上去只会变脏。 */
      if (mix.layer && len >= .28 && ACTIVE < CAP - 4) {
        var s2 = AC.createBufferSource();
        s2.buffer = buf;
        s2.playbackRate.value = src.playbackRate.value * 1.0029;
        var g2 = AC.createGain();
        var a2 = amp * .34;
        g2.gain.setValueAtTime(.0001, t + .006);
        g2.gain.linearRampToValueAtTime(Math.max(.0002, a2), t + .016);
        g2.gain.exponentialRampToValueAtTime(.0001, t + len * .92 + rel);
        var p2 = panNode(-pan * .78 + .10);
        s2.connect(g2);
        if (p2) {
          g2.connect(p2);
          p2.connect(OUT);
        } else g2.connect(OUT);
        sendVerb(g2, verb * .9);
        s2.start(t + .006);
        s2.stop(t + len * .92 + rel + .05);
        ACTIVE++;
        s2.onended = function () {
          ACTIVE--;
          LAST_END = Date.now();
        };
      }
    } catch (e) {}
  }
  function synthVoice(midi, vel, len, t, verb, mix) {
    try {
      var f = 440 * Math.pow(2, (midi - 69) / 12);
      var amp = vel * .30 * LIFT;
      var bus = AC.createGain();
      bus.gain.value = 1;
      var pan = panOf(midi, mix);
      var pn = panNode(pan);
      if (pn) {
        bus.connect(pn);
        pn.connect(OUT);
      } else bus.connect(OUT);
      sendVerb(bus, verb * num(mix.verb, .8));

      /* 钢琴弦的非谐性：高次泛音比整数倍略高。
         B 取 0.0004，是中型立式钢琴的典型值。 */
      var P = [[1, 1.00, .95], [2, .52, .78], [3, .30, .60], [4, .18, .47], [5, .11, .37], [6, .07, .29], [8, .035, .21]];
      var hi = clamp((midi - 36) / 72, 0, 1);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        var o = AC.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * p[0] * Math.sqrt(1 + .0004 * p[0] * p[0]), t);
        var g = AC.createGain();
        var a = amp * p[1];
        var dec = Math.max(.10, len * p[2] * (1.25 - hi * .45));
        g.gain.setValueAtTime(.0001, t);
        g.gain.linearRampToValueAtTime(Math.max(.0002, a), t + .003);
        g.gain.exponentialRampToValueAtTime(.0001, t + dec + .12);
        o.connect(g);
        g.connect(bus);
        o.start(t);
        o.stop(t + dec + .16);
      }

      /* 击槌：15–35ms 的带通噪声。没有它，钢琴会像风琴。 */
      var nb = noiseBuf();
      if (nb) {
        var ns = AC.createBufferSource();
        ns.buffer = nb;
        var nf = AC.createBiquadFilter();
        nf.type = 'bandpass';
        nf.frequency.value = Math.min(6000, Math.max(400, f * 4));
        nf.Q.value = .8;
        var ng = AC.createGain();
        ng.gain.setValueAtTime(Math.max(.0002, vel * .10), t);
        ng.gain.exponentialRampToValueAtTime(.0001, t + .035);
        ns.connect(nf);
        nf.connect(ng);
        ng.connect(bus);
        ns.start(t);
        ns.stop(t + .05);
      }
    } catch (e) {}
  }
  function voice(midi, vel, len, t, verb, mix) {
    reapVoices();
    if (ACTIVE >= CAP) return;
    var sm = nearest(midi);
    if (sm && BUF[sm[0]]) sampleVoice(sm, midi, vel, len, t, verb, mix);else synthVoice(midi, vel, len, t, verb, mix);
  }

  /* =========================================================
     6 · 对外：按事件播放
     ========================================================= */
  var FLIP = 0;
  function play(ev, gain, rate, mixId) {
    if (!AC || !OUT) return false;
    if (AC.state === 'suspended') {
      try {
        AC.resume();
      } catch (e) {}
    }
    /* 总音量由 js/sfx.js 的 outNode() 维护；钢琴绕过了 playTone，
       必须自己同步一次，否则 OUT 还停在初始化时的 0.0001（等于静音）。 */
    if (LEVEL) {
      try {
        LEVEL();
      } catch (e) {}
    }
    var mix = MIX[mixId] || MIX[MIXID] || MIX.close;
    var pat = EV[ev] || EV.click;
    var g = clamp01(num(gain, 1)) * num(pat.gain, 1);
    if (g <= .0008) return true;
    var notes;
    if (ev === 'type') notes = [typeNote()];else notes = pat.notes || [];
    var t0 = AC.currentTime + .003;
    var verb = num(pat.verb, .1);

    /* rate 只做轻微的音高偏移（±1 个半音），不改变音准关系；
       故事里的 rate 原本是给合成音色用的，钢琴不必照搬。 */
    var shift = 0;
    var rr = num(rate, 1);
    if (rr && rr !== 1) shift = clamp(Math.round(12 * Math.log(rr) / Math.LN2), -1, 1);
    for (var i = 0; i < notes.length; i++) {
      var n = notes[i];
      var midi = noteMidi(n.d, n.o) + shift;
      if (ev === 'toggle') midi += FLIP++ % 2 ? 0 : 12;
      /* 超过 E6 就降一个八度：采样最高到 C6，再往上变调会尖得刺耳 */
      if (midi > 90) midi -= 12;
      voice(clamp(midi, 24, 96), clamp01(num(n.v, 1) * g), Math.max(.06, num(n.len, .4)), t0 + num(n.at, 0), verb, mix);
    }
    return true;
  }

  /* =========================================================
     7 · 生命周期与对外接口
     ========================================================= */
  function init(ac, out, verb, level) {
    if (!ac || !out) return;
    AC = ac;
    OUT = out;
    VERB = verb || null;
    LEVEL = typeof level === 'function' ? level : null;
    loadAll();
  }
  function ready() {
    return {
      mode: MODE,
      total: SAMPLES.length,
      loaded: LOADED,
      failed: FAILED,
      full: FULL,
      core: CORE_DONE + '/' + CORE_NEED,
      took: READY_MS,
      fullTook: FULL_MS,
      cached: CACHED,
      source: SOURCE,
      mix: MIXID,
      space: SPACE,
      story: {
        mode: STORY.mode,
        key: STORY.key,
        name: STORY.name
      }
    };
  }

  /* 诊断中心 / 控制台用：采样没起来时能一眼看出是「没找到文件」
     还是「浏览器不让读」 */
  function diag() {
    var r = ready();
    var where = r.source === 'embed' ? '内嵌分片' : r.source === 'synth' ? '合成' : 'mp3 文件';
    return {
      ok: r.mode === 'sample',
      mode: r.mode,
      loaded: r.loaded,
      failed: r.failed,
      total: r.total,
      full: r.full,
      core: r.core,
      took: r.took,
      cached: r.cached,
      source: r.source,
      mix: r.mix,
      space: r.space,
      story: r.story.mode + ' / key ' + r.story.key,
      hint: r.mode === 'sample' ? '真实钢琴 ' + r.loaded + '/' + r.total + '（' + where + '）· 核心片 ' + r.took + 'ms' + (r.cached ? ' · 缓存 ' + r.cached : '') + ' · 混音 ' + r.mix + ' / 空间 ' + r.space : r.mode === 'synth' ? '当前为合成钢琴（采样解码失败）；钢琴方案仍可用' : '正在加载钢琴采样'
    };
  }

  /* 把总输出接到一个 MediaStream，供录音 / 可视化 / 自动化试听。 */
  function captureStream() {
    if (!AC || !OUT) return null;
    try {
      var d = AC.createMediaStreamDestination();
      OUT.connect(d);
      return d.stream;
    } catch (e) {
      return null;
    }
  }
  W.NGPiano = {
    init: init,
    play: play,
    setStory: setStory,
    ready: ready,
    diag: diag,
    prefetch: prefetch,
    captureStream: captureStream,
    /* 空间模式：off / stereo / wide */
    setSpace: function setSpace(m) {
      SPACE = m === 'off' || m === 'wide' || m === 'stereo' ? m : 'stereo';
    },
    /* 当前方案的混音：close / hall（逐项选「钢琴」时用它） */
    setMix: function setMix(m) {
      if (MIX[m]) MIXID = m;
    },
    mixes: function mixes() {
      return Object.keys(MIX);
    },
    /* 手动重试（诊断中心「重跑」时用） */
    reload: function reload() {
      BUF = {};
      RAW = {};
      PEND = {};
      LOADED = 0;
      FAILED = 0;
      CORE_DONE = 0;
      TRIED = false;
      MODE = 'idle';
      SOURCE = '';
      FULL = false;
      CACHED = 0;
      READY_MS = 0;
      FULL_MS = 0;
      loadAll();
    },
    patterns: function patterns() {
      return EV;
    }
  };
})();
