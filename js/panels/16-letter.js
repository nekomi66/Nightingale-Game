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
  var st = (window.NGLlm ? NGLlm.get() : { mode: 'offline', pct: 0, text: '', cached: false });
  var ready = (st.mode === 'semantic' || st.mode === 'local-model');
  var loading = st.mode === 'loading';
  var failed = st.mode === 'fail';
  var pct = loading || ready ? (st.pct || 0) : 0;

  var label = ready ? '已 就 绪' : (loading ? (st.pct || 0) + '%' : (failed ? '没 连 上' : (st.cached ? '已 下 载 · 未 开 启' : '未 启 用')));

  return `
    <div class="llm-box ${ready ? 'is-ready' : ''} ${failed ? 'is-fail' : ''}" data-llm-box>
      <div class="llm-bar ${loading ? 'is-live' : ''}" data-llm-bar><i style="width:${pct}%"></i></div>
      <p class="llm-line" data-llm-line>${llmLine(st)}</p>
      <div class="setting-chips llm-acts">
        <button type="button" class="chip" data-act="llm-load-model" data-llm-go
          ${loading ? 'disabled' : ''} style="${(ready || loading) ? 'display:none' : ''}">${failed ? '重 试' : (st.cached ? '启 用' : '下 载 并 启 用')}</button>
        <button type="button" class="chip" data-act="llm-unload" data-llm-off
          style="${(ready || loading) ? '' : 'display:none'}">${loading ? '停 止' : '关 闭 并 释 放'}</button>
        <button type="button" class="chip" data-act="llm-forget" data-llm-forget
          style="${(ready || st.cached || failed) ? '' : 'display:none'}">删 除 本 机 模 型</button>
      </div>
    </div>`;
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
    var ready = (st.mode === 'semantic' || st.mode === 'local-model');
    var loading = st.mode === 'loading';
    var failed = st.mode === 'fail';
    var pct = (loading || ready) ? (st.pct || 0) : 0;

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
        go.style.display = (ready || loading) ? 'none' : '';
        go.disabled = loading;
        go.textContent = failed ? '重 试' : (st.cached ? '启 用' : '下 载 并 启 用');
      }
      if (off) {
        off.style.display = (ready || loading) ? '' : 'none';
        off.textContent = loading ? '停 止' : '关 闭 并 释 放';
      }
      if (fg) fg.style.display = (ready || st.cached || failed) ? '' : 'none';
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
  var hasLlm = !!(window.NGLlm);
  var st = hasLlm ? NGLlm.get() : { enabled: false, mode: 'offline', hasModel: false };
  var on = st.enabled;
  var ready = (st.mode === 'local-model' || st.mode === 'semantic');
  var loading = st.mode === 'loading';
  var modeLabel = hasLlm ? NGLlm.label() : '离线引擎';

  /* 当前故事：回信按这个故事的口吻说，标题上也写明白 */
  var story = '';
  try { if (window.NGWorlds && typeof currentStoryFile === 'string') story = NGWorlds.get(currentStoryFile).name || ''; } catch (e) {}

  var body = !on ? `
      <div class="letter-locked">
        <div class="letter-mark">✦</div>
        <p>夜莺信箱是一个安静的角落——<br>你可以在这里写下一句话，收到一句温柔的回信。</p>
        <p class="letter-small">默认使用离线引擎，零下载、不联网、什么都不会上传。<br>它是实验功能，默认关闭。</p>
        <div class="setting-chips" style="justify-content:center">
          <button type="button" class="chip active" data-act="toggle-llm" data-llm="on">开 启 信 箱</button>
        </div>
      </div>` : `
      <div class="letter-live">
        <div class="letter-status">
          <span class="letter-dot ${ready ? 'is-model' : ''}"></span>
          <span>当前回信：<b>${modeLabel}</b></span>
          ${ready ? '' : `<button type="button" class="letter-upgrade" data-act="open-exp">${loading ? '加载中 ' + (st.pct || 0) + '%' : '去设置里开启语义理解'}</button>`}
        </div>
        ${story ? `<p class="letter-story">这一封写给《${(typeof escHTML === 'function' ? escHTML(story) : story)}》</p>` : ''}
        <p class="letter-tip">${ready
          ? '语义理解已就绪：回信按"意思"匹配，并且说的是这个故事里的东西。'
          : '现在按关键词回应。想让它真的听懂，去「设置 › 实验功能」下载约 24MB 的模型 —— 那里有进度条，也能随时关掉。'}</p>
        <textarea id="letterInput" class="letter-input" maxlength="120" rows="3" placeholder="写给夜莺……（不必有答案，说过就够了）"></textarea>
        <div class="letter-actions">
          <button type="button" class="chip" data-act="letter-send">寄 出</button>
          <span class="letter-count"><span id="letterCount">0</span>/120</span>
        </div>
        <div id="letterReply" class="letter-reply" aria-live="polite"></div>
      </div>`;

  return `
    <div class="panel">
      <div class="panel-inner letter-panel-inner">
        <div class="panel-head">
          <h2>夜 莺 信 箱</h2>
          <button class="icon-btn" data-act="close-panel">关 闭</button>
        </div>
        ${body}
        <p class="letter-foot">所有回信都在你的设备上生成 · 不联网 · 不读剧情 · 不改写故事</p>
      </div>
    </div>`;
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
    var ready = (st.mode === 'local-model' || st.mode === 'semantic');
    var loading = st.mode === 'loading';
    var dot = wrap.querySelector('.letter-dot');
    var b = wrap.querySelector('.letter-status b');
    var btn = wrap.querySelector('.letter-upgrade');
    var tip = wrap.querySelector('.letter-tip');
    if (b) b.textContent = NGLlm.label();
    if (dot) dot.classList.toggle('is-model', ready);
    if (tip) tip.textContent = ready
      ? '语义理解已就绪：回信按"意思"匹配，并且说的是这个故事里的东西。'
      : '现在按关键词回应。想让它真的听懂，去「设置 › 实验功能」下载约 24MB 的模型 —— 那里有进度条，也能随时关掉。';
    if (btn) {
      btn.textContent = loading ? ('加载中 ' + (st.pct || 0) + '%') : (ready ? '' : '去设置里开启语义理解');
      if (ready) btn.remove();
    }
  } catch (e) {}
}
