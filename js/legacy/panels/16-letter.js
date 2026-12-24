/* ng-es5 b9bfd028dd7a6c25 */
/* =========================================================
   夜莺 · 16-letter.js
   夜莺信箱 · 面板 + 模型状态 UI（v7.4）
   ---------------------------------------------------------
   v7.3 的病：下载按钮塞在信箱面板里。玩家只是想写句话，却发现
   要在一个角落里点「让夜莺更懂你」，点完还会卡、还没进度条。

   v7.4 的分工：
     · 设置 › 实验功能  ——  模型的唯一入口（下载 / 进度 / 关闭 /
                            删除），见 llmModelHTML() + llmPaint()；
     · 信箱            ——  只写信、只看状态，不再放下载按钮；
     · 本文件同时负责    ——  状态变化时局部刷新，不整屏重绘。

   依赖 window.NGLlm（17-llm.js）；用包装函数注册，缺模块也不连累整表。
   全程本地：不联网上传、不读剧情正文、不剧透、不改存档。
   ========================================================= */

/* ---------- 模型状态块（设置里用，唯一入口） ---------- */
function llmModelHTML() {
  var st = window.NGLlm ? NGLlm.get() : {
    mode: 'offline',
    pct: 0,
    text: '',
    cached: false
  };
  var ready = st.mode === 'semantic' || st.mode === 'local-model';
  var loading = st.mode === 'loading';
  var failed = st.mode === 'fail';
  var pct = loading || ready ? st.pct || 0 : 0;
  var label = ready ? '已 就 绪' : loading ? (st.pct || 0) + '%' : failed ? '没 连 上' : st.cached ? '已 下 载 · 未 开 启' : '未 启 用';
  return "\n    <div class=\"llm-box ".concat(ready ? 'is-ready' : '', " ").concat(failed ? 'is-fail' : '', "\" data-llm-box>\n      <div class=\"llm-bar ").concat(loading ? 'is-live' : '', "\" data-llm-bar><i style=\"width:").concat(pct, "%\"></i></div>\n      <p class=\"llm-line\" data-llm-line>").concat(llmLine(st), "</p>\n      <div class=\"setting-chips llm-acts\">\n        <button type=\"button\" class=\"chip\" data-act=\"llm-load-model\" data-llm-go\n          ").concat(loading ? 'disabled' : '', " style=\"").concat(ready || loading ? 'display:none' : '', "\">").concat(failed ? '重 试' : st.cached ? '启 用' : '下 载 并 启 用', "</button>\n        <button type=\"button\" class=\"chip\" data-act=\"llm-unload\" data-llm-off\n          style=\"").concat(ready || loading ? '' : 'display:none', "\">").concat(loading ? '停 止' : '关 闭 并 释 放', "</button>\n        <button type=\"button\" class=\"chip\" data-act=\"llm-forget\" data-llm-forget\n          style=\"").concat(ready || st.cached || failed ? '' : 'display:none', "\">\u5220 \u9664 \u672C \u673A \u6A21 \u578B</button>\n      </div>\n    </div>");
}
function llmLine(st) {
  if (st.mode === 'semantic') return '语义理解已就绪 · 回信按意思匹配，并按当前故事的口吻说。';
  if (st.mode === 'local-model') return '设备端生成模型已接入 · 完全离线。';
  if (st.mode === 'loading') {
    var t = st.text || '正在准备…';
    if (st.total && st.total > 1048576) {
      var mb = (st.loaded / 1048576).toFixed(1);
      var tot = (st.total / 1048576).toFixed(1);
      if (t.indexOf('MB') < 0) t += ' · ' + mb + ' / ' + tot + ' MB';
    }
    return t;
  }
  if (st.mode === 'fail') return (st.text || '这次没加载成功。') + ' 回信暂时用关键词，功能不受影响。';
  if (st.cached) return '模型已存在本机 · 点「启用」直接从缓存读，不再下载。';
  return '还没启用 · 回信暂时只认关键词，能给，但不如语义准。';
}

/* 局部刷新：设置面板与信箱共用。
   只改文字 / 宽度 / 按钮显隐，不重建节点 —— 重建会让进度条永远停在 0。 */
function llmPaint() {
  try {
    if (!window.NGLlm) return;
    var st = NGLlm.get();
    var ready = st.mode === 'semantic' || st.mode === 'local-model';
    var loading = st.mode === 'loading';
    var failed = st.mode === 'fail';
    var pct = loading || ready ? st.pct || 0 : 0;
    var boxes = document.querySelectorAll('[data-llm-box]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      box.classList.toggle('is-ready', ready);
      box.classList.toggle('is-fail', failed);
      var bar = box.querySelector('[data-llm-bar]');
      if (bar) {
        bar.classList.toggle('is-live', loading);
        var fill = bar.querySelector('i');
        if (fill) fill.style.width = pct + '%';
      }
      var line = box.querySelector('[data-llm-line]');
      if (line) line.textContent = llmLine(st);
      var go = box.querySelector('[data-llm-go]');
      var off = box.querySelector('[data-llm-off]');
      var fg = box.querySelector('[data-llm-forget]');
      if (go) {
        go.style.display = ready || loading ? 'none' : '';
        go.disabled = loading;
        go.textContent = failed ? '重 试' : st.cached ? '启 用' : '下 载 并 启 用';
      }
      if (off) {
        off.style.display = ready || loading ? '' : 'none';
        off.textContent = loading ? '停 止' : '关 闭 并 释 放';
      }
      if (fg) fg.style.display = ready || st.cached || failed ? '' : 'none';
    }

    /* 右上角那枚状态字（离线引擎 / 加载中 62% / 语义理解）——
       它和进度条不是同一个节点，漏了它就会一直显示「离线引擎」。 */
    var states = document.querySelectorAll('[data-llm-state]');
    for (var k = 0; k < states.length; k++) states[k].textContent = NGLlm.label();

    /* 折叠头摘要 + 信箱里的状态行 */
    var foldVal = document.querySelector('[data-fold-val="exp"]');
    if (foldVal && typeof expSummary === 'function') foldVal.textContent = expSummary();
    letterRefreshMode();
  } catch (e) {}
}

/* 状态变化 → 刷一次（17-llm 里 emit 的 progress / mode 都会到这里） */
try {
  if (window.NGLlm && NGLlm.on) {
    NGLlm.on(function (type) {
      if (type === 'progress' || type === 'mode') llmPaint();
    });
  }
} catch (e) {}

/* =========================================================
   信箱面板
   ========================================================= */
function letterHTML() {
  var hasLlm = !!window.NGLlm;
  var st = hasLlm ? NGLlm.get() : {
    enabled: false,
    mode: 'offline',
    hasModel: false
  };
  var on = st.enabled;
  var ready = st.mode === 'local-model' || st.mode === 'semantic';
  var loading = st.mode === 'loading';
  var modeLabel = hasLlm ? NGLlm.label() : '离线引擎';

  /* 当前故事：回信按这个故事的口吻说，标题上也写明白 */
  var story = '';
  try {
    if (window.NGWorlds && typeof currentStoryFile === 'string') story = NGWorlds.get(currentStoryFile).name || '';
  } catch (e) {}
  var body = !on ? "\n      <div class=\"letter-locked\">\n        <div class=\"letter-mark\">\u2726</div>\n        <p>\u591C\u83BA\u4FE1\u7BB1\u662F\u4E00\u4E2A\u5B89\u9759\u7684\u89D2\u843D\u2014\u2014<br>\u4F60\u53EF\u4EE5\u5728\u8FD9\u91CC\u5199\u4E0B\u4E00\u53E5\u8BDD\uFF0C\u6536\u5230\u4E00\u53E5\u6E29\u67D4\u7684\u56DE\u4FE1\u3002</p>\n        <p class=\"letter-small\">\u9ED8\u8BA4\u4F7F\u7528\u79BB\u7EBF\u5F15\u64CE\uFF0C\u96F6\u4E0B\u8F7D\u3001\u4E0D\u8054\u7F51\u3001\u4EC0\u4E48\u90FD\u4E0D\u4F1A\u4E0A\u4F20\u3002<br>\u5B83\u662F\u5B9E\u9A8C\u529F\u80FD\uFF0C\u9ED8\u8BA4\u5173\u95ED\u3002</p>\n        <div class=\"setting-chips\" style=\"justify-content:center\">\n          <button type=\"button\" class=\"chip active\" data-act=\"toggle-llm\" data-llm=\"on\">\u5F00 \u542F \u4FE1 \u7BB1</button>\n        </div>\n      </div>" : "\n      <div class=\"letter-live\">\n        <div class=\"letter-status\">\n          <span class=\"letter-dot ".concat(ready ? 'is-model' : '', "\"></span>\n          <span>\u5F53\u524D\u56DE\u4FE1\uFF1A<b>").concat(modeLabel, "</b></span>\n          ").concat(ready ? '' : "<button type=\"button\" class=\"letter-upgrade\" data-act=\"open-exp\">".concat(loading ? '加载中 ' + (st.pct || 0) + '%' : '去设置里开启语义理解', "</button>"), "\n        </div>\n        ").concat(story ? "<p class=\"letter-story\">\u8FD9\u4E00\u5C01\u5199\u7ED9\u300A".concat(typeof escHTML === 'function' ? escHTML(story) : story, "\u300B</p>") : '', "\n        <p class=\"letter-tip\">").concat(ready ? '语义理解已就绪：回信按"意思"匹配，并且说的是这个故事里的东西。' : '现在按关键词回应。想让它真的听懂，去「设置 › 实验功能」下载约 24MB 的模型 —— 那里有进度条，也能随时关掉。', "</p>\n        <textarea id=\"letterInput\" class=\"letter-input\" maxlength=\"120\" rows=\"3\" placeholder=\"\u5199\u7ED9\u591C\u83BA\u2026\u2026\uFF08\u4E0D\u5FC5\u6709\u7B54\u6848\uFF0C\u8BF4\u8FC7\u5C31\u591F\u4E86\uFF09\"></textarea>\n        <div class=\"letter-actions\">\n          <button type=\"button\" class=\"chip\" data-act=\"letter-send\">\u5BC4 \u51FA</button>\n          <span class=\"letter-count\"><span id=\"letterCount\">0</span>/120</span>\n        </div>\n        <div id=\"letterReply\" class=\"letter-reply\" aria-live=\"polite\"></div>\n      </div>");
  return "\n    <div class=\"panel\">\n      <div class=\"panel-inner letter-panel-inner\">\n        <div class=\"panel-head\">\n          <h2>\u591C \u83BA \u4FE1 \u7BB1</h2>\n          <button class=\"icon-btn\" data-act=\"close-panel\">\u5173 \u95ED</button>\n        </div>\n        ".concat(body, "\n        <p class=\"letter-foot\">\u6240\u6709\u56DE\u4FE1\u90FD\u5728\u4F60\u7684\u8BBE\u5907\u4E0A\u751F\u6210 \xB7 \u4E0D\u8054\u7F51 \xB7 \u4E0D\u8BFB\u5267\u60C5 \xB7 \u4E0D\u6539\u5199\u6545\u4E8B</p>\n      </div>\n    </div>");
}

/* 字数实时计数（事件委托：面板重建后依旧生效） */
document.addEventListener('input', function (e) {
  try {
    if (e.target && e.target.id === 'letterInput') {
      var c = document.getElementById('letterCount');
      if (c) c.textContent = String(e.target.value.length);
    }
  } catch (err) {}
});

/* 状态变化后局部刷新（不整屏重绘，避免打断输入） */
function letterRefreshMode() {
  try {
    var host = document.querySelector('.letter-panel-inner');
    if (!host || !window.NGLlm) return;
    var wrap = host.querySelector('.letter-live');
    if (!wrap) return;
    var st = NGLlm.get();
    var ready = st.mode === 'local-model' || st.mode === 'semantic';
    var loading = st.mode === 'loading';
    var dot = wrap.querySelector('.letter-dot');
    var b = wrap.querySelector('.letter-status b');
    var btn = wrap.querySelector('.letter-upgrade');
    var tip = wrap.querySelector('.letter-tip');
    if (b) b.textContent = NGLlm.label();
    if (dot) dot.classList.toggle('is-model', ready);
    if (tip) tip.textContent = ready ? '语义理解已就绪：回信按"意思"匹配，并且说的是这个故事里的东西。' : '现在按关键词回应。想让它真的听懂，去「设置 › 实验功能」下载约 24MB 的模型 —— 那里有进度条，也能随时关掉。';
    if (btn) {
      btn.textContent = loading ? '加载中 ' + (st.pct || 0) + '%' : ready ? '' : '去设置里开启语义理解';
      if (ready) btn.remove();
    }
  } catch (e) {}
}
