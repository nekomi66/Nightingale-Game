/* ng-es5 286ce94c2810170a */
/* =========================================================
   夜莺 · 18-echo.js
   结局回声 · 把「这一趟真实足迹」写成一封给你的信（v7.2）
   ---------------------------------------------------------
   它不弹面板、不要你主动打开 —— 它在你走完一条线时，
   于结局页自动出现，是叙事收束的一部分。

   两条路径，同一张脸：
     · 离线引擎（默认）：读这一趟的真实数字（节点 / 线索 /
       羁绊 / 记忆 / 是否新结局 / 是否反复回到某处），
       组合出一段有信息量的话——不是「你很棒」，是「你走了
       12 个节点，只带回 3 条线索，有些岔口你绕过去了」。
     · 本地模型（可选）：把这组数字喂给设备端小模型，写得更
       自然；失败 / 未就绪一律回退离线，绝不空着结局页。

   纪律（改动前必读）：
     · 只读「这一趟的统计数据」与结局名，不读正文、不剧透；
     · 不改剧情、不改结局、不改存档内容；
     · 默认开（它是阅读收束的一部分，不涉隐私、零联网）；
       设置里可关，关掉只是结局页少一段话，别的都不动。
   ========================================================= */
(function () {
  'use strict';

  var SETTING_KEY = 'endingEcho';
  var activeToken = 0; // 防止旧结局的异步生成回填到新一屏

  function on() {
    try {
      if (typeof S !== 'undefined' && S && S.settings && S.settings[SETTING_KEY] === false) return false;
    } catch (e) {}
    return true; // 缺省 = 开
  }

  /* ---------- 这一趟的真实数据 ---------- */
  function buildContext(node, ns) {
    var cfg = typeof CFG !== 'undefined' && CFG ? CFG : {};
    var night = null;
    try {
      night = currentNightCfg();
    } catch (e) {}
    var e = (cfg.memories || []).filter(function (x) {
      return x.id === node.ending;
    })[0] || {};
    var nodes = night && night.nodes || {};
    var nodeTotal = Object.keys(nodes).length;
    var walked = Object.keys(ns.visited || {}).length;
    var clueTotal = Object.keys(cfg.clues || {}).length;
    var memTotal = (cfg.memories || []).length;

    /* 反复回到的地方：visited 里次数 > 1 且最大的节点 */
    var repeat = 0;
    Object.keys(ns.visited || {}).forEach(function (k) {
      var v = ns.visited[k] || 0;
      if (v > repeat) repeat = v;
    });
    var run = null;
    try {
      if (lastEndingInfo && lastEndingInfo.id === node.ending) run = lastEndingInfo;
    } catch (e2) {}
    var seenCount = 0;
    try {
      seenCount = (S.seenMemories || []).length;
    } catch (e3) {}
    return {
      storyName: night && night.name || '',
      endingName: e.name || '',
      endingNo: e.no || '',
      walked: walked,
      nodeTotal: nodeTotal,
      clues: (ns.clues || []).length,
      clueTotal: clueTotal,
      memory: ns.memory || 0,
      bond: ns.bond || 0,
      fresh: !!(run && run.fresh),
      seenCount: seenCount,
      memTotal: memTotal,
      repeat: repeat,
      hasRepeat: repeat > 1
    };
  }

  /* ---------- 离线引擎：按真实数字组句，不是通用夸夸 ---------- */
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function offlineEcho(c) {
    var parts = [];

    /* ① 探索度：你走得多远 */
    var ratio = c.nodeTotal > 0 ? c.walked / c.nodeTotal : 0;
    if (c.nodeTotal > 0) {
      if (ratio >= 0.72) parts.push('这一夜的路，你几乎走到了尽头。');else if (ratio >= 0.4) parts.push('你走了这一夜的大半。');else if (ratio > 0) parts.push('你只在这几处停留，像是不愿惊动什么。');
    }

    /* ② 线索：你拾起了什么 */
    if (c.clueTotal > 0) {
      if (c.clues === 0) parts.push('你什么线索也没拾起，只是走过去了。');else if (c.clues / c.clueTotal < 0.5) parts.push('你带走了几条线索，更多的留在了原处。');else if (c.clues >= c.clueTotal) parts.push('能捡的线索，你一条都没落下。');else parts.push('你把大半的线索都收进了口袋。');
    }

    /* ③ 反复回到某处 —— 这是最像「你真的在这里」的一句 */
    if (c.hasRepeat) parts.push('有一个地方，你回去了不止一次。');

    /* ④ 羁绊：和某个人之间留下了什么 */
    if (c.bond > 0) parts.push('你和某个人之间，留下了羁绊。');

    /* ⑤ 这是第几次抵达这个结局 */
    var endingLine = '';
    if (c.fresh && c.seenCount <= 1) endingLine = '这是你第一次走到这里。';else if (c.fresh && c.seenCount > 1) endingLine = '这是你点亮的第 ' + c.seenCount + ' 个结局。';else if (!c.fresh && c.seenCount > 0) endingLine = '这个结局，你来过。';
    if (endingLine) parts.push(endingLine);

    /* ⑥ 收束：夜莺的一句，呼应「读」这件事 */
    parts.push(pick(['句子会记得你来过。', '夜莺落在最后一页上，没有飞走。', '故事到这里停笔，但夜色还长。', '你读完的这些字，也在读你。']));
    var text = parts.join('');
    return text.length > 160 ? text.slice(0, 160) + '…' : text;
  }

  /* ---------- 本地模型：把数字写成一段自然的话 ---------- */
  function modelPrompt(c) {
    return '你是《夜莺》的叙述者，语气克制、诗意、不煽情。' + '玩家刚走完《' + c.storyName + '》的一条线，抵达结局「' + c.endingName + '」。' + '这一趟的真实数据：走过 ' + c.walked + '/' + c.nodeTotal + ' 个节点，' + '拾起 ' + c.clues + '/' + c.clueTotal + ' 条线索，记忆 ' + c.memory + '，羁绊 ' + c.bond + '，' + (c.fresh ? '这是第一次来到这个结局' : '这个结局他来过') + '。' + '请用第二人称"你"，写 60~110 字。不要复述剧情、不要剧透、不要说教、不要用"你很棒"这类空话，' + '只回应"这一趟他是怎么走的"。直接输出正文，不要开场白。';
  }
  function generate(c) {
    return new Promise(function (resolve) {
      /* 没模型 / 未就绪 → 立即离线 */
      var llm = window.NGLlm;
      if (!llm || llm.mode() !== 'local-model') {
        resolve(offlineEcho(c));
        return;
      }
      /* 有模型：给它一个上限，超时也回退，绝不让结局页空着 */
      var done = false;
      var timer = setTimeout(function () {
        if (!done) {
          done = true;
          resolve(offlineEcho(c));
        }
      }, 15000);
      try {
        llm.reply(modelPrompt(c)).then(function (t) {
          if (done) return;
          done = true;
          clearTimeout(timer);
          t = String(t || '').trim();
          resolve(t.length >= 12 ? t : offlineEcho(c));
        }).catch(function () {
          if (!done) {
            done = true;
            clearTimeout(timer);
            resolve(offlineEcho(c));
          }
        });
      } catch (e) {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve(offlineEcho(c));
        }
      }
    });
  }

  /* ---------- 挂到结局页：找到容器 → 异步填充 ---------- */
  function attach(node, ns) {
    var host = document.querySelector('.ending-echo');
    if (!host) return;
    if (!on() || !node || !node.ending) {
      host.remove();
      return;
    }
    var token = ++activeToken;
    var c = buildContext(node, ns);

    /* 有本地模型时才需要占位等待；离线几乎瞬时，直接填 */
    var needWait = !!(window.NGLlm && NGLlm.mode() === 'local-model');
    if (needWait) {
      host.classList.add('is-thinking');
      host.textContent = '';
      var ph = document.createElement('span');
      ph.className = 'echo-thinking';
      ph.textContent = '夜莺正在回味这一路…';
      host.appendChild(ph);
    }
    generate(c).then(function (text) {
      if (token !== activeToken) return; // 已经换屏，丢弃
      var el = document.querySelector('.ending-echo');
      if (!el) return;
      el.classList.remove('is-thinking');
      el.textContent = '';
      /* 两段：引子（谁在说） + 正文 */
      var label = document.createElement('span');
      label.className = 'echo-label';
      label.textContent = '夜莺';
      var body = document.createElement('span');
      body.className = 'echo-text';
      body.textContent = text;
      el.appendChild(label);
      el.appendChild(body);
      el.classList.add('is-ready');
    });
  }
  window.NGEcho = {
    attach: attach,
    /* 供设置面板预览用：仅生成不落 DOM */
    preview: function preview(node, ns) {
      return generate(buildContext(node || {
        ending: 'preview'
      }, ns || {
        visited: {}
      }));
    }
  };
})();
