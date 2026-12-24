/* ng-es5 477265dbad94c737 */
/* =========================================================
   《夜莺》· Bug 追踪层（可选文件）
   debug.js
   ---------------------------------------------------------
   作用：把「故事文件为什么没加载」这类静默失败变成看得见的信息。
     1) 事件时间线：每一次加载尝试都记一条（控制台 / 快照可查）
     2) 玩家可见：加载失败、脚本报错时直接用 showToast 提示原因
     3) 一键快照：控制台执行 nightingaleDebug()，看注册表 / 牌位 / 时间线

   用法：index.html 里一行 <script src="./debug.js"></script>（在主脚本之前）
   移除：删掉这个文件 + 那一行 script 即可，不残留任何副作用。
         主脚本里的埋点都写成 window.NGTrace && NGTrace.xxx(...)，
         没有 debug.js 时自动跳过，不会报错。

   详细开关：
     · 默认：只对「失败」做控制台输出 + toast（玩家能看见）
     · 想看全部过程：网址后加 ?debug=1（或在控制台执行 NGTrace.on = true）
   ========================================================= */
(function () {
  'use strict';

  var LOG_MAX = 600; // 时间线最多保留条数
  var TOAST_MAX = 6; // 一次会话最多弹几条错误提示，避免刷屏
  var DEDUP_MS = 5000; // 同样的提示 5 秒内只弹一次

  var logList = [];
  var reasons = {}; // 文件 → 失败原因（switchSlot 拼提示用）
  var lastText = {}; // 去重用
  var toastN = 0;
  var total = 0; // 累计写入条数（logList 会被裁剪，报告的游标用它来算）

  var on = /[?&]debug=1/.test(location.search);
  function now() {
    var d = new Date();
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + '.' + ('00' + d.getMilliseconds()).slice(-3);
  }
  function push(step, data, level) {
    total++;
    logList.push({
      时间: now(),
      类型: level || 'log',
      事件: step,
      数据: data
    });
    if (logList.length > LOG_MAX) logList.shift();
  }

  /* 玩家可见的提示（走引擎的 toast 队列，没有 toast 就只进控制台） */
  function notify(text, data) {
    push('[提示] ' + text, data, 'toast');
    if (lastText[text] && Date.now() - lastText[text] < DEDUP_MS) return;
    lastText[text] = Date.now();
    if (toastN >= TOAST_MAX) return;
    toastN++;
    if (typeof window.showToast === 'function') {
      window.showToast(text, '✕');
    } else {
      console.warn('[夜莺] ' + text, data || '');
    }
  }
  var NGTrace = {
    get on() {
      return on;
    },
    set on(v) {
      on = !!v;
      if (on) console.log('[夜莺] 追踪已开启，执行 nightingaleDebug() 查看快照');
    },
    /* 普通过程日志：默认不打（?debug=1 才打），但时间线一直记 */
    log: function log(step, data, level) {
      push(step, data, level || 'log');
      if (!on && level !== 'warn' && level !== 'error') return;
      (console[level] || console.log)('[夜莺] ' + step, data === undefined ? '' : data);
    },
    warn: function warn(step, data) {
      NGTrace.log(step, data, 'warn');
    },
    error: function error(step, data) {
      NGTrace.log(step, data, 'error');
    },
    /* 记录一次「文件加载失败」，原因留给点击时拼提示 */
    fail: function fail(file, reason) {
      reasons[NGTrace.norm(file)] = reason;
      push('fail', {
        file: file,
        reason: reason
      }, 'error');
      console.error('[夜莺] 文件加载失败：' + file + ' —— ' + reason);
      return null;
    },
    reasonOf: function reasonOf(file) {
      return reasons[NGTrace.norm(file)] || '';
    },
    /* 路径归一化：'./a.js?t=1' → 'a.js'，让 key 与文件名能对上 */
    norm: function norm(p) {
      return String(p || '').replace(/[?#].*$/, '').replace(/^\.\//, '').replace(/^\//, '');
    },
    /* 启动扫描结束：哪些文件没出牌，汇总一条给玩家 */
    reportMissing: function reportMissing(list, label) {
      if (!list || !list.length) return;
      var rows = list.map(function (f) {
        return {
          清单: label || '',
          文件: f,
          原因: NGTrace.reasonOf(f) || '未注册 / 文件不存在'
        };
      });
      console.warn('[夜莺] 有 ' + list.length + ' 个文件没能加载：', list);
      if (console.table) console.table(rows);
      push('report/missing', rows, 'error');
      var head = list.slice(0, 2).join('、');
      var more = list.length > 2 ? ' 等 ' + list.length + ' 个' : '';
      notify('有 ' + list.length + ' 个故事未加载 · ' + head + more, rows);
    },
    /* 注册表 key 与清单文件名对照（手动调用，排查「key 写错」最快） */
    audit: function audit() {
      var cfg = window.NIGHTINGALE_CONFIG || {};
      var reg = window.NIGHTINGALE_STORIES || {};
      var keys = Object.keys(reg);
      function norm(p) {
        return String(p || '').replace(/[?#].*$/, '').replace(/^\.\//, '').replace(/^\//, '');
      }
      var expect = (cfg.stories || []).concat(cfg.storyFiles || []).filter(function (f) {
        return norm(f) !== norm('./nightingale.config.js');
      });
      var rows = expect.map(function (f) {
        var hit = keys.filter(function (k) {
          return norm(k) === norm(f);
        })[0];
        return {
          清单文件: f,
          是否已注册: hit ? '✓' : '✗',
          注册key: hit || '—'
        };
      });
      console.group('[夜莺] 故事注册审计');
      if (console.table) console.table(rows);
      console.log('注册表里现有的 key：', keys);
      var mism = keys.filter(function (k) {
        return expect.every(function (f) {
          return norm(k) !== norm(f);
        });
      });
      if (mism.length) console.warn('[夜莺] 这些 key 不在任何清单里（可能 key 写错）：', mism);
      console.groupEnd();
      return rows;
    },
    /* 一键快照：当前状态 + 时间线 */
    snapshot: function snapshot() {
      try {
        console.group('[夜莺] 调试快照');
        console.log('当前故事文件：', window.__ngStoryFile || '(未记录)');
        console.log('注册表 key：', Object.keys(window.NIGHTINGALE_STORIES || {}));
        console.log('失败记录：', reasons);
        if (window.NGTrace && window.NGTrace.audit) NGTrace.audit();
        if (console.table) console.table(logList);
        console.groupEnd();
      } catch (e) {
        console.error(e);
      }
      return logList;
    },
    timeline: function timeline() {
      return logList;
    },
    /* ---------------- 给「进入游戏时的检测报告」取数据 ----------------
       打包成 APK 之后网址由外壳决定：加不上 ?debug=1，也看不到控制台。
       所以把「玩家该知道的」交给引擎，由它摆到屏幕上（见 index.html 的
       showEntryReport）。
         since：上次取走的游标（不传 / 0 = 从头开始）
         返回：{ rows 新出现的错误 / 提示, reasons 加载失败原因, next 新游标 } */
    digest: function digest(since) {
      var from = Math.max(0, Number(since) || 0);
      var base = total - logList.length; // 时间线被裁掉过多少条
      var rows = logList.slice(Math.max(0, from - base)).filter(function (r) {
        return r.类型 === 'error' || r.类型 === 'toast';
      });
      var fails = {};
      Object.keys(reasons).forEach(function (k) {
        fails[k] = reasons[k];
      });
      return {
        rows: rows,
        reasons: fails,
        next: total
      };
    },
    /* 当前游标：只想看「从此刻起」的新问题时先取一次 */
    cursor: function cursor() {
      return total;
    }
  };
  window.NGTrace = NGTrace;
  window.nightingaleDebug = function () {
    return NGTrace.snapshot();
  };

  /* ---------------- 全局兜底：脚本报错 / 资源缺失都能看见 ---------------- */
  window.addEventListener('error', function (e) {
    var t = e.target;

    // A) 资源加载失败（script / img / link 缺失），例如忘了预加载的故事文件
    if (t && t !== window && t.tagName) {
      var res = String(t.src || t.href || '').split('/').pop() || t.tagName;

      /* 可选资源（音效 / 背景音乐配置）：这些文件本来就可以不存在，
         只记一条流水，不进「检测报告」，也不弹给玩家 */
      if (t.getAttribute && t.getAttribute('data-optional') === '1') {
        push('resource/optional', {
          tag: t.tagName,
          src: res
        }, 'log');
        return;
      }
      console.error('[夜莺] 资源加载失败：', t.tagName, res);
      push('resource/error', {
        tag: t.tagName,
        src: res
      }, 'error');
      if (t.tagName === 'SCRIPT') {
        NGTrace.fail(res, '脚本文件缺失 / 加载失败'); // 交给引擎汇总提示，避免重复弹
      } else {
        notify('资源加载失败 · ' + res);
      }
      return;
    }

    // B) 运行时脚本报错
    var src = e.filename ? String(e.filename).split('/').pop() : '(inline)';
    var where = e.lineno ? '第 ' + e.lineno + ' 行' : '';
    console.error('[夜莺] 运行出错：', src + ' ' + where, e.message || e.error);
    push('error', {
      src: src,
      line: e.lineno,
      message: e.message
    }, 'error');
    notify('运行出错 · ' + src + ' ' + where);
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    var msg = e.reason && (e.reason.message || e.reason) || '';
    console.error('[夜莺] 未处理的异步错误：', e.reason);
    push('rejection', {
      message: String(msg)
    }, 'error');
    notify('运行出错 · 见控制台');
  });

  /* 启动提示：告诉开发者追踪已就位 */
  push('debug/ready', {
    on: on
  });
  if (on) console.log('[夜莺] debug.js 已加载（失败信息会直接弹给玩家；?debug=1 可看全过程）');
})();
