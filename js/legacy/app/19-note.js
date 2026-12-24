/* ng-es5 0d8a5c29577eb081 */
/* =========================================================
   夜莺 · 19-note.js
   结局注脚 · 你写一句，夜莺回一句（v7.3）
   ---------------------------------------------------------
   为什么不是「信箱」：
     v7.1 的信箱是一个独立面板 —— 玩家要主动跑去一个和故事无关
     的地方，做一件和读故事无关的事。那是摆设。
     注脚不是：它长在结局页上，是玩家读完这一夜之后，
     本来就想说点什么的那一刻。

   怎么工作：
     · 走完一条线 → 结局页出现一处空行「给这一夜写一句话」；
     · 你写下 → 夜莺回一句（三级引擎，见 17-llm.js）；
     · 这句话连同回应存进存档，下次抵达同一个结局时，
       它还在那里 —— 是你自己留下的东西，不是系统给的奖励。

   纪律：不碰剧情、不剧透、不改结局判定；注脚只是注脚。
   ========================================================= */
(function () {
  'use strict';

  var MAX = 80;
  var currentEnding = null;
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function store() {
    try {
      if (!S.notes || typeof S.notes !== 'object') S.notes = {};
      return S.notes;
    } catch (e) {
      return {};
    }
  }
  function savedOf(id) {
    var n = store()[id];
    return n && n.text ? n : null;
  }

  /* ---------- 两种形态：没写过 → 输入态；写过 → 只读态 ---------- */
  function inputHTML() {
    var enhanced = false;
    try {
      enhanced = window.NGLlm && NGLlm.mode() === 'semantic';
    } catch (e) {}
    return '' + '<div class="note-prompt">给 这 一 夜 写 一 句 话</div>' + '<textarea id="noteInput" class="note-input" maxlength="' + MAX + '" rows="2" ' + 'placeholder="不必有答案，说过就够了"></textarea>' + '<div class="note-actions">' + '<button type="button" class="chip" data-act="note-submit">写 下</button>' + '<span class="note-count"><span id="noteCount">0</span>/' + MAX + '</span>' + '</div>' + (
    /* v7.4：结局页不再放下载按钮。这里只留一句指路，
       是否下载、下到哪一步，都在「设置 › 实验功能」里看得见。 */
    enhanced ? '' : '<p class="note-hint">现在按关键词回应。想让它真的读懂，去 设置 › 实验功能 开语义模型。</p>') + '<div id="noteReply" class="note-reply" aria-live="polite"></div>';
  }
  function savedHTML(n) {
    return '' + '<div class="note-prompt">你 留 下 的 注 脚</div>' + '<p class="note-mine">' + esc(n.text) + '</p>' + (n.reply ? '<p class="note-echo">夜莺 · ' + esc(n.reply) + '</p>' : '');
  }
  function paint(el, n) {
    if (!el) return;
    el.className = 'ending-note' + (n ? ' is-saved' : '');
    el.innerHTML = n ? savedHTML(n) : inputHTML();
  }

  /* ---------- 挂到结局页 ---------- */
  function attach(node, ns) {
    var host = document.querySelector('.ending-note');
    if (!host) return;
    if (!node || !node.ending) {
      host.remove();
      return;
    }
    currentEnding = node.ending;
    paint(host, savedOf(currentEnding));

    /* v7.4：不在结局页偷偷下载。模型只有在玩家于设置里点过
       「下载并启用」之后才会加载（见 17-llm.js 的 llmModel 标志）。 */
  }

  /* ---------- 写下 / 增强 ---------- */
  var busy = false;
  function submit() {
    if (busy) return;
    var ta = document.getElementById('noteInput');
    if (!ta) return;
    var text = String(ta.value || '').trim();
    if (!text) {
      ta.focus();
      return;
    }
    var replyBox = document.getElementById('noteReply');
    busy = true;
    if (replyBox) {
      replyBox.textContent = '夜莺在听…';
      replyBox.classList.add('is-thinking');
    }
    var finish = function finish(reply) {
      reply = String(reply || '').trim();
      var id = currentEnding;
      if (id && text) {
        store()[id] = {
          text: text,
          reply: reply,
          at: Date.now()
        };
        try {
          if (typeof save === 'function') save();
        } catch (e) {}
      }
      busy = false;
      var host = document.querySelector('.ending-note');
      if (!host) return;
      /* 回应一到就直接成型（你的话 + 夜莺的话），带一次淡入。
         不做「先显示回应、再切只读」的二次切换 —— 那句话会被盖掉，读不完。 */
      paint(host, savedOf(id));
      host.classList.add('is-fresh');
    };
    var p;
    try {
      p = window.NGLlm && typeof NGLlm.reply === 'function' ? NGLlm.reply(text) : Promise.resolve('');
    } catch (e) {
      p = Promise.resolve('');
    }
    Promise.resolve(p).then(finish).catch(function () {
      finish('');
    });
  }

  /* ---------- 事件：document 级委托（结局屏整屏重建也不失效） ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'note-submit') {
      e.preventDefault();
      submit();
    }
  }, true);
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'noteInput') {
      var c = document.getElementById('noteCount');
      if (c) c.textContent = String(e.target.value.length);
    }
  });
  window.NGNote = {
    attach: attach,
    has: function has(id) {
      return !!savedOf(id);
    }
  };
})();
