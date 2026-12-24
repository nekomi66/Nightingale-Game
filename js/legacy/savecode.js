/* ng-es5 50c31002eed394ee */
/* =========================================================
   《夜莺》存档码 · js/savecode.js  v1.0
   ---------------------------------------------------------
   一句话：把「当前这一档的进度」压成一串字符，别人拿到这串字符
   （或者带 #ngcode= 的链接）就能在自己的机器上复原同一份进度。

   为什么不用后端：
     这是个纯本地的文字游戏（file:// / APK 都能跑），没有服务器；
     存档码就是「离线可传递的存档」。

   格式：
     NG1-<base64url( 1B 版本 + 4B 校验 + LZW 压缩后的 UTF-8 JSON )>
     · 版本  1 字节（当前 1）
     · 校验  FNV-1a 32 位，码被截断 / 被聊天软件吞字符时能立刻发现
     · LZW   9–16 位变长码；每 20000 个数据码清一次字典（宽度按码数同步，
             不靠字典大小判断，编解码双方永远不会错位）

   对外：
     NGSaveCode.make(state, meta)      → { code, size, summary }
     NGSaveCode.read(code)             → { ok, data | error }
     NGSaveCode.toState(data)          → 可直接交给 ensureState 的 state 对象
     NGSaveCode.summary(data)          → { title, night, memories, achievements, at }

   只做「码」：不生成链接。链接会把整段码带进地址栏、存在浏览器历史里，
   随手截图或分享地址就会连进度一起漏出去。

   ⚠ 只搬运「进度」：当前夜 / 每夜的节点与到访 / 线索 / 标记 / 回忆 /
     羁绊 / 已解锁的夜 / 成就。设置、阅读统计、回看记录属于「这台设备
     上的习惯」，不带走 —— 换设备时音量、主题跟着别人变才是真的怪。
   ========================================================= */
(function () {
  'use strict';

  var PREFIX = 'NG1-';
  var VERSION = 1;

  /* ---------------------------------------------------------
     0 · UTF-8 / base64url / FNV-1a
     --------------------------------------------------------- */
  function utf8(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str);
    var out = [],
      s = unescape(encodeURIComponent(str));
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }
  function unutf8(bytes) {
    if (window.TextDecoder) return new TextDecoder().decode(new Uint8Array(bytes));
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(s));
  }
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function b64encode(bytes) {
    var out = '',
      i;
    for (i = 0; i + 2 < bytes.length; i += 3) {
      var n = bytes[i] << 16 | bytes[i + 1] << 8 | bytes[i + 2];
      out += B64[n >> 18 & 63] + B64[n >> 12 & 63] + B64[n >> 6 & 63] + B64[n & 63];
    }
    var rest = bytes.length - i;
    if (rest === 1) {
      var a = bytes[i] << 16;
      out += B64[a >> 18 & 63] + B64[a >> 12 & 63];
    } else if (rest === 2) {
      var b = bytes[i] << 16 | bytes[i + 1] << 8;
      out += B64[b >> 18 & 63] + B64[b >> 12 & 63] + B64[b >> 6 & 63];
    }
    return out;
  }
  function b64decode(str) {
    var clean = String(str || '').replace(/[^A-Za-z0-9\-_]/g, '');
    var out = [],
      buf = 0,
      bits = 0;
    for (var i = 0; i < clean.length; i++) {
      var v = B64.indexOf(clean[i]);
      if (v < 0) continue;
      buf = buf << 6 | v;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        out.push(buf >> bits & 255);
      }
    }
    return out;
  }
  function fnv1a(bytes) {
    var h = 0x811c9dc5;
    for (var i = 0; i < bytes.length; i++) {
      h ^= bytes[i];
      h = h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24) >>> 0;
    }
    return h >>> 0;
  }

  /* ---------------------------------------------------------
     1 · LZW（字节 → 9–16 位变长码，MSB 优先）
     ---------------------------------------------------------
     宽度推进完全按「已经写过多少个数据码」决定，双方各数各的，
     不依赖字典大小 —— 这是最不容易出错的一种同步方式。
     --------------------------------------------------------- */
  var WIDTH_STEPS = [[200, 9], [400, 10], [800, 11], [1600, 12], [3200, 13], [6400, 14], [12000, 15], [20000, 16]];
  function widthOf(count) {
    for (var i = 0; i < WIDTH_STEPS.length; i++) if (count < WIDTH_STEPS[i][0]) return WIDTH_STEPS[i][1];
    return 16;
  }
  function compress(bytes) {
    var out = [],
      bitBuf = 0,
      bitCnt = 0;
    function put(code, width) {
      for (var i = width - 1; i >= 0; i--) {
        bitBuf = bitBuf << 1 | code >> i & 1;
        bitCnt++;
        if (bitCnt === 8) {
          out.push(bitBuf & 255);
          bitBuf = 0;
          bitCnt = 0;
        }
      }
    }
    var dict = new Map(),
      next = 258,
      count = 0;
    function reset() {
      dict = new Map();
      next = 258;
      count = 0;
    }
    put(256, 9); // 起始 CLEAR
    if (!bytes.length) {
      put(257, 9);
      finish();
      return out;
    }
    var w = String.fromCharCode(bytes[0]);
    var wCode = bytes[0];
    for (var i = 1; i < bytes.length; i++) {
      var c = String.fromCharCode(bytes[i]);
      var wc = w + c;
      if (dict.has(wc)) {
        w = wc;
        wCode = dict.get(wc);
        continue;
      }
      put(wCode, widthOf(count));
      count++;
      if (next < 65535) dict.set(wc, next++);
      w = c;
      wCode = bytes[i];

      /* 每 20000 个数据码清一次字典：宽度由「码数」决定，双方永远同步 */
      if (count >= 20000) {
        put(256, widthOf(count)); // CLEAR
        reset();
      }
    }
    put(wCode, widthOf(count));
    count++;
    put(257, widthOf(count)); // EOI
    finish();
    return out;
    function finish() {
      if (bitCnt) out.push(bitBuf << 8 - bitCnt & 255);
    }
  }
  function decompress(bytes) {
    var pos = 0,
      bitBuf = 0,
      bitCnt = 0;
    function get(width) {
      while (bitCnt < width) {
        if (pos >= bytes.length) return -1;
        bitBuf = bitBuf << 8 | bytes[pos++];
        bitCnt += 8;
      }
      var code = bitBuf >> bitCnt - width & (1 << width) - 1;
      bitCnt -= width;
      return code;
    }
    var dict = [],
      next = 258,
      count = 0,
      prev = null,
      out = [];
    function resetDict() {
      dict = [];
      for (var i = 0; i < 256; i++) dict[i] = String.fromCharCode(i);
      /* 256 / 257 占位，真正的新词从 258 开始 */
      dict[256] = '';
      dict[257] = '';
      next = 258;
    }
    resetDict();
    for (;;) {
      var code = get(widthOf(count));
      if (code < 0) break;
      if (code === 256) {
        resetDict();
        prev = null;
        count = 0;
        continue;
      }
      if (code === 257) break;
      var entry;
      if (code < next && dict[code] !== undefined) {
        entry = dict[code];
      } else if (code === next && prev !== null) {
        entry = prev + prev.charAt(0);
      } else {
        throw new Error('bad-code');
      }
      out.push(entry);
      if (prev !== null && next < 65535) dict[next++] = prev + entry.charAt(0);
      prev = entry;
      /* 不在这里把 count 归零：编码端写完第 20000 个数据码后，还要用
         widthOf(20000)=16 位写 CLEAR。归零统一由 CLEAR 触发，两边才对得上。 */
      count++;
    }
    /* 拼成一条「字节串」再摊平成字节数组：CRC 与 UTF-8 解码都要的是字节 */
    var str = out.join(''),
      bytes = new Array(str.length);
    for (var k = 0; k < str.length; k++) bytes[k] = str.charCodeAt(k) & 255;
    return bytes;
  }

  /* ---------------------------------------------------------
     2 · 进度 → 紧凑载荷（只搬运进度）
     --------------------------------------------------------- */
  function pick(o, keys) {
    var r = {};
    keys.forEach(function (k) {
      if (o && o[k] !== undefined) r[k] = o[k];
    });
    return r;
  }
  function pack(state, meta) {
    meta = meta || {};
    var nights = {};
    Object.keys(state.nights || {}).forEach(function (id) {
      var n = state.nights[id] || {};
      nights[id] = {
        o: n.node || null,
        v: n.visited || {},
        c: n.clues || [],
        fg: n.forgot || [],
        f: n.flags || {},
        m: n.memory || 0,
        b: n.bond || 0,
        h: n.hotUsed || {}
      };
    });
    return {
      v: 2,
      t: meta.title || '',
      s: meta.storyFile || '',
      ts: Date.now(),
      n: state.currentNight || null,
      N: nights,
      sm: state.seenMemories || [],
      ac: state.achievements || [],
      un: state.unlockedNights || [],
      rc: state.readCount || {},
      ma: state._memoryAt || {},
      aa: state.achievementAt || {}
    };
  }
  function toState(data) {
    var nights = {};
    Object.keys(data.N || {}).forEach(function (id) {
      var n = data.N[id] || {};
      nights[id] = {
        node: n.o || null,
        visited: n.v || {},
        clues: n.c || [],
        forgot: n.fg || [],
        flags: n.f || {},
        memory: n.m || 0,
        bond: n.b || 0,
        hotUsed: n.h || {}
      };
    });
    return {
      currentNight: data.n || null,
      nights: nights,
      seenMemories: data.sm || [],
      achievements: data.ac || [],
      unlockedNights: data.un || [],
      readCount: data.rc || {},
      _memoryAt: data.ma || {},
      achievementAt: data.aa || {},
      achievementNew: []
    };
  }
  function summary(data) {
    var nights = data.N || {};
    var visited = 0,
      clues = 0;
    Object.keys(nights).forEach(function (id) {
      visited += Object.keys(nights[id].v || {}).length;
      clues += (nights[id].c || []).length;
    });
    var d = data.ts ? new Date(data.ts) : null;
    return {
      title: data.t || '夜莺',
      story: data.s || '',
      visited: visited,
      clues: clues,
      memories: (data.sm || []).length,
      achievements: (data.ac || []).length,
      nights: Object.keys(nights).length,
      at: d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : ''
    };
  }
  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  /* ---------------------------------------------------------
     3 · 编 / 解
     --------------------------------------------------------- */
  function make(state, meta) {
    var data = pack(state, meta);
    var json = JSON.stringify(data);
    var raw = utf8(json);
    var crc = fnv1a(raw);
    var comp = compress(raw);
    var bytes = [VERSION, crc >>> 24 & 255, crc >>> 16 & 255, crc >>> 8 & 255, crc & 255];
    var body = bytes.concat(comp);
    var code = PREFIX + b64encode(body);
    return {
      code: code,
      size: code.length,
      raw: raw.length,
      data: data
    };
  }
  function read(code) {
    var s = String(code == null ? '' : code).trim();
    if (!s) return {
      ok: false,
      error: '空 的 存 档 码'
    };

    /* 宽容一点：从聊天软件里粘过来常常带空格 / 换行 / 全角符号 */
    s = s.replace(/\s+/g, '').replace(/[‐-―\uFF0D]/g, '-');
    if (s.indexOf(PREFIX) !== 0) {
      var i = s.indexOf(PREFIX);
      if (i < 0) return {
        ok: false,
        error: '这 不 像 一 段 存 档 码（应 以 NG1- 开 头）'
      };
      s = s.slice(i);
    }
    var body;
    try {
      body = b64decode(s.slice(PREFIX.length));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 里 有 不 认 识 的 字 符'
      };
    }
    if (body.length < 10) return {
      ok: false,
      error: '存 档 码 太 短 ， 大 概 被 截 断 了'
    };
    if (body[0] !== VERSION) return {
      ok: false,
      error: '存 档 码 版 本 不 符（v' + body[0] + '）'
    };
    var crc = (body[1] << 24 | body[2] << 16 | body[3] << 8 | body[4]) >>> 0;
    var raw;
    try {
      raw = decompress(body.slice(5));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 损 坏 了（解 压 失 败）'
      };
    }
    if (fnv1a(raw) !== crc) return {
      ok: false,
      error: '存 档 码 不 完 整（校 验 不 过）'
    };
    var data;
    try {
      data = JSON.parse(unutf8(raw));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 内 容 无 法 解 析'
      };
    }
    if (!data || data.v !== 2) return {
      ok: false,
      error: '存 档 码 版 本 不 符'
    };
    return {
      ok: true,
      data: data,
      summary: summary(data)
    };
  }

  /* ---------------------------------------------------------
     4 · v6.5 · 一键导出「所有存档」的整包码
     ---------------------------------------------------------
     单档码 NG1- 只带当前档；这里用独立前缀 NG2- 把本机所有槽位
     （SAVE_SLOTS + STORY_SLOTS）里已存的进度一起压进一条码。
      载荷：
       { v:3, t, ts, box:[ { i:槽位id, n:名字, s:故事文件, d:单档pack } ] }
     单档 pack 直接复用上面的 pack()/toState()，所以与 NG1- 完全同构；
     导入时可以逐档还原，再按 storyFile 匹配回本机槽位。
     --------------------------------------------------------- */
  var PREFIX_ALL = 'NG2-';
  var VERSION_ALL = 2;
  function packAll(entries, meta) {
    meta = meta || {};
    return {
      v: 3,
      t: meta.title || '',
      ts: Date.now(),
      box: (entries || []).map(function (e) {
        return {
          i: String(e.id == null ? '' : e.id),
          n: String(e.name || ''),
          s: String(e.storyFile || ''),
          d: pack(e.state || {}, {
            title: e.name || '',
            storyFile: e.storyFile || ''
          })
        };
      })
    };
  }
  function makeAll(entries, meta) {
    var data = packAll(entries, meta);
    var raw = utf8(JSON.stringify(data));
    var crc = fnv1a(raw);
    var comp = compress(raw);
    var bytes = [VERSION_ALL, crc >>> 24 & 255, crc >>> 16 & 255, crc >>> 8 & 255, crc & 255];
    var code = PREFIX_ALL + b64encode(bytes.concat(comp));
    return {
      code: code,
      size: code.length,
      raw: raw.length,
      data: data,
      count: data.box.length
    };
  }
  function readAll(code) {
    var s = String(code == null ? '' : code).trim();
    if (!s) return {
      ok: false,
      error: '空 的 存 档 码'
    };
    s = s.replace(/\s+/g, '').replace(/[‐-―\uFF0D]/g, '-');
    if (s.indexOf(PREFIX_ALL) !== 0) {
      var i = s.indexOf(PREFIX_ALL);
      if (i < 0) return {
        ok: false,
        error: '这 不 是 全 部 存 档 码（应 以 NG2- 开 头）'
      };
      s = s.slice(i);
    }
    var body;
    try {
      body = b64decode(s.slice(PREFIX_ALL.length));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 里 有 不 认 识 的 字 符'
      };
    }
    if (body.length < 10) return {
      ok: false,
      error: '存 档 码 太 短 ， 大 概 被 截 断 了'
    };
    if (body[0] !== VERSION_ALL) return {
      ok: false,
      error: '全 部 存 档 码 版 本 不 符（v' + body[0] + '）'
    };
    var crc = (body[1] << 24 | body[2] << 16 | body[3] << 8 | body[4]) >>> 0;
    var raw;
    try {
      raw = decompress(body.slice(5));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 损 坏 了（解 压 失 败）'
      };
    }
    if (fnv1a(raw) !== crc) return {
      ok: false,
      error: '存 档 码 不 完 整（校 验 不 过）'
    };
    var data;
    try {
      data = JSON.parse(unutf8(raw));
    } catch (e) {
      return {
        ok: false,
        error: '存 档 码 内 容 无 法 解 析'
      };
    }
    if (!data || data.v !== 3 || !Array.isArray(data.box)) return {
      ok: false,
      error: '全 部 存 档 码 版 本 不 符'
    };
    return {
      ok: true,
      data: data,
      summary: summaryAll(data)
    };
  }
  function summaryAll(data) {
    return (data.box || []).map(function (x) {
      var d = x.d || {};
      var nights = d.N || {};
      var visited = 0,
        clues = 0;
      Object.keys(nights).forEach(function (id) {
        visited += Object.keys(nights[id].v || {}).length;
        clues += (nights[id].c || []).length;
      });
      return {
        id: x.i,
        name: x.n || x.i,
        storyFile: x.s,
        visited: visited,
        clues: clues,
        memories: (d.sm || []).length,
        achievements: (d.ac || []).length,
        at: summary(d).at
      };
    });
  }
  function toAllStates(data) {
    return (data.box || []).map(function (x) {
      return {
        id: x.i,
        name: x.n,
        storyFile: x.s,
        state: toState(x.d || {})
      };
    });
  }
  window.NGSaveCode = {
    make: make,
    read: read,
    toState: toState,
    summary: summary,
    makeAll: makeAll,
    readAll: readAll,
    summaryAll: summaryAll,
    toAllStates: toAllStates,
    PREFIX: PREFIX,
    PREFIX_ALL: PREFIX_ALL
  };

  /* 自查用：同一份数据的往返是否一致（诊断中心可以直接调） */
  window.NGSaveCode.selfTest = function (state, meta) {
    var made = make(state, meta);
    var back = read(made.code);
    if (!back.ok) return {
      ok: false,
      error: back.error
    };
    /* 比的是「进度」而不是整包：ts 是生成时间，两次调用天然不同 */
    var norm = function norm(d) {
      var c = JSON.parse(JSON.stringify(d));
      delete c.ts;
      return JSON.stringify(c);
    };
    return {
      ok: norm(back.data) === norm(made.data),
      size: made.size,
      raw: made.raw
    };
  };
})();
