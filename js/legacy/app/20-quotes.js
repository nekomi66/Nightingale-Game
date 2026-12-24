/* ng-es5 1727feeeba24c0a6 */
/* =========================================================
   夜莺 · 20-quotes.js
   摘句 · 读到喜欢的句子，随手留下（v7.5）
   ---------------------------------------------------------
   为什么做这个：
     阅读进度条回答「还要读多久」，线索回答「我发现了什么」，
     但玩家在正文里最常有的动作是「这一句我想留着」——此前没有落点。
     结局注脚是读完一整夜之后才出现的；摘句发生在阅读当下。

   纪律：
     · 只存玩家自己摘下的那一句，不自动收集任何正文；
     · 纯本地存档（S.quotes），不上传、不联网、不读输入法内容；
     · 不改剧情、不影响结局判定、不占存档槽位之外的空间（上限 60 条）；
     · 同一夜的同一句不重复收。
   ========================================================= */
(function () {
  'use strict';

  var MAX = 60;
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function list() {
    try {
      if (!S || !Array.isArray(S.quotes)) return [];
      return S.quotes;
    } catch (e) {
      return [];
    }
  }
  function nightOf(id) {
    try {
      var n = (CFG.nights || []).find(function (x) {
        return x.id === id;
      });
      return n ? n.name : '';
    } catch (e) {
      return '';
    }
  }
  function newId() {
    return 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ---------- 收下当前这一句 ----------
     取屏幕上最后一段已经写出字的正文：逐字动画跑到一半时，
     玩家看到的「最后一句」通常正是他刚读完的那句。 */
  function capture(textOverride) {
    var text = String(textOverride == null ? '' : textOverride).trim();
    if (!text) {
      try {
        var ps = document.querySelectorAll('.text-flow p');
        /* v7.7：结局页没有 .text-flow，正文在 .ending-story 里 ——
           在结局页按 Q 也该能收下一句，而不是提示「还没写出来」。 */
        if (!ps.length) ps = document.querySelectorAll('.ending-story p');
        var cand = [];
        for (var i = ps.length - 1; i >= 0; i--) {
          var t = String(ps[i].textContent || '').trim();
          if (t && t.length > 1) cand.push(t);
        }
        /* 逐字动画正跑到一半时，最后一段往往只有两三个字。
           宁可收上一句完整的，也不留半截残句。 */
        if (cand.length > 1 && cand[0].length < 6) text = cand[1];else if (cand.length) text = cand[0];
      } catch (e) {}
    }
    if (!text) {
      if (window.showToast) showToast('这一句还没写出来 · 等字出现再摘', '!');
      return null;
    }
    if (text.length > 180) text = text.slice(0, 180) + '…';
    var night = '';
    try {
      night = (currentNightCfg() || {}).id || '';
    } catch (e) {}
    try {
      if (!S.quotes || !Array.isArray(S.quotes)) S.quotes = [];
      var dup = S.quotes.some(function (q) {
        return q.text === text && q.night === night;
      });
      if (dup) {
        if (window.showToast) showToast('这一句已经在你的摘句里', '✦');
        return null;
      }
      S.quotes.unshift({
        id: newId(),
        night: night,
        text: text,
        at: Date.now()
      });
      if (S.quotes.length > MAX) S.quotes.length = MAX;
      if (typeof save === 'function') save();
    } catch (e) {
      return null;
    }
    if (window.showToast) showToast('摘 下 这 一 句 · 回忆里能找到', '✦');
    return text;
  }
  function remove(id) {
    try {
      if (!S || !Array.isArray(S.quotes)) return false;
      var before = S.quotes.length;
      S.quotes = S.quotes.filter(function (q) {
        return q.id !== id;
      });
      if (S.quotes.length === before) return false;
      if (typeof save === 'function') save();
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- 回忆面板里的那一块 ----------
     没有摘句时整块不渲染，面板保持原来的长度。 */
  function panelHTML() {
    var all = list();
    if (!all.length) return '';
    var items = all.slice(0, 12).map(function (q) {
      var when = '';
      try {
        when = typeof formatTime === 'function' ? formatTime(q.at) : '';
      } catch (e) {}
      return '<div class="quote-item">' + '<p class="quote-text">' + esc(q.text) + '</p>' + '<div class="quote-meta">' + esc(nightOf(q.night)) + (when ? ' · ' + esc(when) : '') + '<button type="button" class="quote-del" data-act="quote-del" data-id="' + esc(q.id) + '" aria-label="放下这一句" title="放下这一句">×</button>' + '</div>' + '</div>';
    }).join('');
    var more = all.length > 12 ? '<p class="quote-more">还有 ' + (all.length - 12) + ' 句 · 只显示最近 12 句</p>' : '';
    return '<div class="quote-block">' + '<div class="quote-head">' + ICON('bookmark') + '摘 句 <b>' + all.length + '</b></div>' + '<div class="quote-list">' + items + '</div>' + more + '</div>';
  }
  window.NGQuotes = {
    capture: capture,
    remove: remove,
    panelHTML: panelHTML,
    count: function count() {
      return list().length;
    }
  };
})();
