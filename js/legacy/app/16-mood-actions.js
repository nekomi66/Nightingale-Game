/* ng-es5 df149341ec0afaaa */
/* =========================================================
   夜莺 · 16-mood-actions.js
   读心模式 · 落点（v7.0）
   ---------------------------------------------------------
   订阅 NGMood 的情绪信号，把它们翻译成「小而可逆」的界面动作。
   纪律（改动前必读）：
     · 只读交互节奏，绝不读文字 / 输入框 / 屏幕内容；
     · 不改剧情、不改结局、不改存档内容；
     · 每个动作都能自己恢复，误报也不会留下痕迹；
     · 只在 NGMood 允许的「标题 / 面板 / 选项」场景触发。
   ========================================================= */
(function () {
  'use strict';

  var lastActionAt = 0;
  var COOLDOWN = 6000; // 同类动作之间至少 6s，避免频繁打扰
  var CHOICE_TIP_SHOWN = false; // 本次选项出现时只轻亮一次

  function canAct() {
    if (!window.NGMood || !NGMood.isEnabled()) return false;
    if (Date.now() - lastActionAt < COOLDOWN) return false;
    return true;
  }

  /* ① 烦躁 → 打字机提速：连续快速点击 / 点禁用时，悄悄补齐当前段。
     只在正文打字中生效，且不改任何存档内容。 */
  function actFrustrated() {
    if (!canAct()) return;
    try {
      if (typeof typer !== 'undefined' && typer.active) {
        typer.skip = true;
        lastActionAt = Date.now();
        return;
      }
    } catch (e) {}
    /* 非打字中：比如反复点某个禁用按钮 —— 只给一次轻提示，不喧宾夺主 */
    if (typeof view !== 'undefined' && view === 'title') return;
    lastActionAt = Date.now();
    showToast('慢一点也没关系 · 点一下就能看到全部文字', '✦');
  }

  /* ② 困惑 → 选项轻亮：玩家在选项前悬停/绕圈却不点，给选项加一圈呼吸光。
     只改 CSS class，不替玩家做选择、不剧透。 */
  function actConfused(on) {
    try {
      var ch = (document.querySelector('#app') || document).querySelector('.choices.show');
      if (!ch) return;
      if (on) {
        ch.classList.add('ng-mood-nudge');
        setTimeout(function () {
          ch.classList.remove('ng-mood-nudge');
        }, 3200);
      }
    } catch (e) {}
  }

  /* ③ 迷路 → 轻引导：在标题页/面板里来回翻找不到入口时，给一次低干扰提示。 */
  function actLost() {
    if (!canAct()) return;
    var v = typeof view !== 'undefined' ? view : 'title';
    var p = typeof panel !== 'undefined' ? panel : null;
    if (v === 'title' && !p) {
      lastActionAt = Date.now();
      showToast('想看看怎么玩？标题页的「设置」里有新手引导', '✦');
    }
    /* 面板里迷路不弹提示 —— 面板本身已经一眼能看懂，避免画蛇添足 */
  }

  /* ④ 离开 → 静默存档：只在游戏正文里、确实离开时存一次。
     sfx / 计时在别处由系统自己管，这里只负责存档，且不做任何提示。 */
  function actAway(isAway) {
    if (!isAway) return;
    try {
      if (typeof view !== 'undefined' && view === 'game' && typeof save === 'function') {
        save();
      }
    } catch (e) {}
    /* 回来看见选项时重置「轻亮」标记，允许再提示一次 */
    if (!isAway) CHOICE_TIP_SHOWN = false;
  }
  function onMood(type, value, snap) {
    if (!window.NGMood || !NGMood.isEnabled()) return;
    switch (type) {
      case 'state':
        if (value === NGMood.MOOD.FRUSTRATED) actFrustrated();else if (value === NGMood.MOOD.CONFUSED) {
          if (!CHOICE_TIP_SHOWN) {
            CHOICE_TIP_SHOWN = true;
            actConfused(true);
          }
        } else if (value === NGMood.MOOD.LOST) actLost();else if (value === NGMood.MOOD.NEUTRAL) CHOICE_TIP_SHOWN = false; // 情绪平复后允许再提示一次
        break;
      case 'away':
        actAway(value);
        if (!value) CHOICE_TIP_SHOWN = false;
        break;
    }
  }
  if (window.NGMood) NGMood.on(onMood);
})();
