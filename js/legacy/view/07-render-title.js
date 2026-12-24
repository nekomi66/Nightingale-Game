/* ng-es5 ef9fdc2b308cfd5e */
/* =========================================================
   夜莺 · 07-render-title.js
   渲染主循环 · 标题页 · 推门
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 4176–4816 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   渲染
   ========================================================= */
var app = document.getElementById('app');
var tint = document.getElementById('tint');
var decorLayer = document.getElementById('decorLayer');
var clockWidget = document.getElementById('clockWidget');

/* v9.0 · 上一次真正画出来的视图（title / game / ending）。
   只有「换屏」才播合眼过渡；同屏重绘（开面板、改设置、重排）一律不播，
   否则每点一次面板都黑一下。 */
var lastRenderedView = null;

/* =========================================================
   v11.2 · 一镜到底
   ---------------------------------------------------------
   两片光雾在标题页 / 正文 / 面板底下是同一层，永远不重建。
   换节点时不让它「重新开始」，只让它朝反方向推一点 ——
   玩家看到的是镜头跟着文字挪，而不是一页一页切。
   ========================================================= */
var ngCamTurn = 0;
var ngTakeMounted = false;
function ngTakeBoot() {
  if (ngTakeMounted || typeof document === 'undefined') return;
  var b = document.body;
  if (!b) return;
  ["ng-take", "ng-take-2"].forEach(function (cls) {
    if (document.querySelector('.' + cls)) return;
    var d = document.createElement('div');
    d.className = cls;
    d.setAttribute('aria-hidden', 'true');
    b.insertBefore(d, b.firstChild);
  });
  ngTakeMounted = true;
}
function ngTakeStep(nightShift) {
  ngTakeBoot();
  ngCamTurn++;
  var h = document.documentElement;
  if (!h) return;
  var dir = ngCamTurn % 2 ? 1 : -1;
  var amp = nightShift ? 26 : 7;
  h.style.setProperty('--ng-cam-x', (dir * amp).toFixed(1) + 'px');
  h.style.setProperty('--ng-cam-y', (nightShift ? -4 : ngCamTurn % 2 ? 2 : -2).toFixed(1) + 'px');
  /* 换夜：整层拉远一点，1.4s 后收回 —— 和 screenDip 同一拍 */
  if (nightShift) {
    h.classList.add('ng-take-wide');
    setTimeout(function () {
      h.classList.remove('ng-take-wide');
    }, 1400);
  }
}

/* v11.7 · 章节扉页：进入新的一夜，先给一页只有夜名和一句 */
var ngChapterId = '';
function chapterCard() {
  var night = typeof currentNightCfg === 'function' ? currentNightCfg() : null;
  var ns = typeof currentNightState === 'function' ? currentNightState() : null;
  if (!night || !ns) return;
  if (!night.startNode || ns.node !== night.startNode) return;
  if (night.id === ngChapterId) return;
  ngChapterId = night.id;
  var el = document.createElement('div');
  el.className = 'chapter-card';
  el.innerHTML = '<div class="chapter-card__inner">' + '<div class="chapter-card__no">' + escHTML(String(night.order || '')) + ' · ' + escHTML(night.id || '') + '</div>' + '<h2 class="chapter-card__name">' + escHTML(night.name || '') + '</h2>' + '<p class="chapter-card__desc">' + escHTML(night.desc || '') + '</p>' + '</div>';
  app.appendChild(el);
  var gone = false;
  var kill = function kill() {
    if (gone) return;
    gone = true;
    el.classList.add('out');
    setTimeout(function () {
      if (el.parentNode) el.remove();
    }, 720);
  };
  el.addEventListener('click', kill);
  setTimeout(kill, 2600);
}
function render() {
  /* v9.0 · 换屏判定放在各分支里做 —— view 是在分支里才赋值的，
     在函数开头读到的还是「上一屏」，用它判断永远不成立。 */
  /* v4.3：面板状态与「声音 / 震动是否暂停」对齐一次 ——
     有些路径（回标题 / 换档）是直接 panel = null 再 render 的，
     不走 closePanel，这里兜住，免得声音一直停着回不来。 */
  try {
    if (typeof syncPanelHold === 'function') syncPanelHold();
  } catch (e) {}
  applyChoiceStyle(); // v3.1：选项外观跟着存档走（每次重绘都校一次）
  applyWarmFilter(); // v2.2：护眼暖光跟着存档走（冷启动 / 换档 / 换主题都在这里落地）
  typer.runId++;
  typer.active = false;
  typer.skip = false;
  /* 存档轮盘由 Swiper 接管了面板 DOM：整屏重绘前先销毁实例，
     否则 Swiper 会握着已经摘掉的节点继续算 transform */
  if (window.NGSaves) window.NGSaves.destroy();
  /* 换节点 / 换屏：视窗引用立即作废（否则会把 transform 写到已摘除的节点上） */
  follow.box = null;
  follow.flow = null;
  follow.cur = null;
  follow.y = 0;
  /* v1.9d：旧滚动容器马上要被整屏重绘掉，Lenis 先销毁；
     新的正文视窗渲染完会由 NGLenis.mount() 重新接手 */
  NGLenis.destroy();
  stopSpeak(); // 换节点 / 重绘：先把上一段的声音收掉
  clearAutoAdvance(); // 自动前进的定时器跟着作废，别在旧节点上跳走
  /* v4.9：结局屏的「无挂件」态每屏先复位，进结局分支再挂上
     —— 否则从结局回标题时 html.ng-ending 会跟着走，标题页的时钟被一起藏掉 */
  document.documentElement.classList.remove('ng-ending');

  // 热点：摘掉之前先把它们身上的呼吸/放大 tween 杀掉，否则会在游离节点上空转
  document.querySelectorAll('.hotspot').forEach(function (el) {
    MO.killOf(el);
    el.remove();
  });
  if (view === 'title') {
    clockWidget.style.display = 'none';
    if (lastRenderedView !== null && lastRenderedView !== 'title') screenDip();
    app.innerHTML = titleHTML();
    /* v4.1：长标题不再顶出屏幕（字号按可用宽度自动收，见 01-foundation.js） */
    fitTitle(app.querySelector('.title'), {
      min: 32
    });
    storyBgm('title');

    /* v3.3 · 底幕先回来。
       app.innerHTML 刚把 #app 里的一切清掉（含上一轮的 .ng-veil），
       面板要等下面几行才插进来。虽然同属一个任务、理论上不会出帧，
       但慢设备上一次强制同步布局就够了 —— 有底幕在，最差也只是
       一块和面板同色的实底，不会露出标题页。 */
    if (panel) app.insertAdjacentHTML('beforeend', '<div class="ng-veil" aria-hidden="true"></div>');
    if (panel === 'memories') app.insertAdjacentHTML('beforeend', memoriesHTML());
    if (panel === 'achievements') app.insertAdjacentHTML('beforeend', achievementsHTML());
    if (panel === 'nights') app.insertAdjacentHTML('beforeend', nightsHTML());
    if (panel === 'settings') app.insertAdjacentHTML('beforeend', settingsHTML());
    if (panel === 'saves') app.insertAdjacentHTML('beforeend', savesHTML());
    if (panel === 'menu') app.insertAdjacentHTML('beforeend', gameMenuHTML());
    /* v1.8：诊断中心 / 夜地图 / 手记 */
    if (panel === 'diag') app.insertAdjacentHTML('beforeend', diagHTML());
    if (panel === 'map') app.insertAdjacentHTML('beforeend', mapHTML());
    if (panel === 'stats') app.insertAdjacentHTML('beforeend', statsHTML());
    if (panel === 'keys') app.insertAdjacentHTML('beforeend', keysHTML()); // v2.2
    if (panel === 'living') app.insertAdjacentHTML('beforeend', livingHTML()); // v12
    if (panel === 'savecode') app.insertAdjacentHTML('beforeend', saveCodeHTML()); // v2.1（原来漏了：存档码面板开着时切档 → 面板消失）
    if (panel === 'perf' && typeof perfCenterHTML === 'function') app.insertAdjacentHTML('beforeend', perfCenterHTML()); // v3.5 性能监测中心（同上，漏了会消失）
    /* v3.3：说好要插的面板没插上（构建抛错 / panel 名对不上），立刻撤底幕，
       别让一块纯色盖着整个屏幕 —— 露标题页也比全黑强。 */
    if (!app.querySelector('.panel')) document.documentElement.classList.remove('ng-deck');
    try {
      if (typeof applyImmersive === 'function') applyImmersive();
    } catch (e) {}
    MO.setScene({
      tint: null,
      decor: null
    });
    /* v1.9c：冷启动 splash 在播时，标题入场让给它 ——
       无 GSAP 路线：CSS 入场动画被 splash-hold 按在起点，露出那一刻才跑；
       GSAP 路线：时间线不在 render 里调，由 startSplash 在整层淡出时补调。
       同会话返回标题（splashHold=false）走原路，行为与 v1.9b 完全一致 */
    if (splashHold) document.documentElement.classList.add('splash-hold');else MO.enterApp('title', app);
    /* v9.0 · 看门狗：开屏已经退场、但让位标记还挂着（跳过竞态 / 缓存旧脚本）
       —— 标题页会停在一屏「看得见、点不着」的状态：按钮和图标坞永远透明。
       这里 2.4 秒后强制放行，宁可早一点入场，也不留一屏死界面。 */
    if (splashHold) {
      setTimeout(function () {
        if (!splashHold) return;
        try {
          if (window.NGSplash && NGSplash.active()) return;
        } catch (e) {}
        releaseSplashHold();
        MO.enterApp('title', app);
      }, 2400);
    }
    /* v1.9b · 诊断埋点：手机 WebView「开屏动画没了」的取证入口（走 NGTrace 流水） */
    if (window.NGTrace) NGTrace.log('render:title', {
      hasGsap: document.documentElement.classList.contains('has-gsap'),
      gsap: !!(window.NGMotion && window.NGMotion.gsap),
      reduce: !!(window.NGMotion && window.NGMotion.reduce),
      panel: panel || '-'
    });
    /* v3.3 · 这里**不再重播**面板入场。
       ---------------------------------------------------------
       走到这一行只有一种情况：玩家已经在面板里，某个异步动作
       （切存档 / 换故事 / 换主题）触发了整屏重写。
       原来会再调一次 enterPanel，而它的第一件事就是把 .panel-inner
       从 opacity 0 淡进来 —— 玩家看到的是「面板内容先消失、再慢慢出现」，
       在半秒里和「闪一下」没有区别。面板此时本来就该是实心的，
       直接换内容反而干净：新内容是新的，但那一层底色从头到尾没动过。 */
    mountSaveWheel();
    mountAchExtras();
    mountDiag();
    NGAA.mount(panelEl()); // v1.9d：列表容器的自动进出场（autoAnimate）
    /* v4.4：整屏刚重建 —— 立刻过一遍语言词典（不等 MutationObserver 那一帧，
       否则切语言时会闪一下原文） */
    try {
      if (window.NGI18N) NGI18N.apply(app);
    } catch (e) {}
    /* v1.9 · ①：标题主按钮绑「按住开门」；
       v1.9 · ②：回了标题 = 离开了正文，下次再进同一节点算「又读了一遍」 */
    lastCountKey = null;
    initDoorHold();
    syncWideHome();
    lastRenderedView = view; // v9.0：记下这一屏，下次判「换屏」
    return;
  }
  var night = currentNightCfg();
  var ns = currentNightState();
  if (!ns.node) ns.node = night.startNode;

  // 时钟挂件：需在 features.clock 显式开启（updateClock 挪到节点对时之后调用）
  var clockOn = ((CFG.settings || {}).features || {}).clock === true;
  clockWidget.style.display = clockOn ? '' : 'none';
  var tintCss = (night.sceneTint || {})[ns.node];
  var decor = (night.decor || {})[ns.node];

  /* 场景层：全屏色调 + 线条装饰（描边动画由动效层负责，class 留给无 GSAP 的兜底） */
  MO.setScene({
    tint: tintCss || null,
    decor: decor || null
  });
  tint.classList.toggle('on', !!tintCss);
  decorLayer.classList.toggle('on', !!decor);
  var node = night.nodes[ns.node];
  if (!node) {
    // 存档里的节点在当前故事里不存在（故事改版 / 换过内容）→ 回到本夜开头，别静默弹回标题
    console.warn('[夜莺] 节点不存在：' + ns.node + '（' + currentStoryFile + '）→ 回到 ' + night.startNode);
    if (window.NGTrace) NGTrace.fail(currentStoryFile, '节点不存在：' + ns.node);
    noteEntryIssue('当前节点不存在：' + ns.node, '已从本夜开头 ' + night.startNode + ' 继续 · 故事 ' + currentStoryFile);
    ns.node = night.startNode;
    node = night.nodes[ns.node];
    if (!node) {
      view = 'title';
      render();
      return;
    } // 连 startNode 都没有，只能回标题
    showToast('存档与当前故事不匹配 · 已从本夜开头开始', '✕');
  }

  // 节点对时：节点写了 clockTime 就把时钟拨到剧情时刻（进入新节点才拨，同节点重复渲染不拨）
  var _nk = night.id + ':' + ns.node;
  var _nodeT = parseClockTime(node.clockTime);
  if (_nodeT !== null && clockBaseKey !== _nk) setClockBase(_nodeT);
  clockBaseKey = _nk;
  if (clockOn) updateClock(); // 先对时再看表：否则新节点会先显示上一节点的时间 1 秒

  var ctx = {
    S: ns,
    night: night
  };
  var paras = buildText(node, ctx);
  /* v1.9 · ②：重读计数 —— v4.2 起这里只「登记」不计数，
     真正的 +1 推迟到这一屏读完（appendChoices / 结局打字结束），
     所以读一半退出不会把下次变成第二遍。 */
  markNodeSeen(night.id + '/' + ns.node);
  pushLog(night, ns, paras); // 回看：记下这一段（同节点重复渲染只记一次）
  /* v1.8 · N2：这一段读了多少字（同节点重复进入重复计） */
  try {
    var _chars = paras.reduce(function (n, p) {
      return n + plainText(p.html).length;
    }, 0);
    statTick('node', _chars, night.id);
  } catch (e) {}
  var flat = paras.map(function (p) {
    return p.html;
  }).join('');
  var _fixedClock = ((CFG.settings || {}).features || {}).clockTime;
  if (_fixedClock && flat.includes(_fixedClock)) pulseClock();

  /* ---------------------------------------------------------
     v1.8 · B6：换夜 / 结局的 2s 整体转场
     ---------------------------------------------------------
     · 换夜：色调淡入 + 雾/极光 hue 偏移（前进 +4° / 回退 −4°）+ 星点压暗
     · 结局：一律向下（−6°，偏冷）
     · 只在「真的换了屏」时播一次：重复 render（面板开关 / 重绘）不重播
     --------------------------------------------------------- */
  var endKey = node.ending ? night.id + '|' + node.ending : '';
  var shifted = false;
  if (lastNightId === null) {
    lastNightId = night.id; // 首次渲染：只记基线，不播转场
  } else if (lastNightId !== night.id) {
    var ids = (CFG.nights || []).map(function (n) {
      return n.id;
    });
    var fromIdx = ids.indexOf(lastNightId);
    var toIdx = ids.indexOf(night.id);
    var dir = fromIdx >= 0 && toIdx >= 0 && toIdx < fromIdx ? -4 : 4;
    lastNightId = night.id;
    MO.sceneShift({
      tint: tintCss || null,
      seconds: 2,
      hue: dir
    });
    shifted = true;
  }
  if (endKey) {
    if (endKey !== lastEndingKey) {
      lastEndingKey = endKey;
      if (!shifted) MO.sceneShift({
        tint: tintCss || null,
        seconds: 2,
        hue: -6
      });
    }
  } else {
    lastEndingKey = '';
  }

  /* v9.0 · 换夜（跨卷）也盖一次幕。screenDip 内部会重置计时，
     同一帧里多调一次也只是把这次过渡重新对齐，不会叠两层。 */
  if (shifted) screenDip();
  /* v11.2：同一个镜头跟着往前走一步（换夜幅度大一点） */
  try {
    ngTakeStep(!!shifted);
  } catch (e) {}
  if (node.ending) {
    /* BUG-VIEW-01：结局屏是独立的视图态。原来这里不置 view，导致结局屏上
       view 仍是 'game' —— toggle-bgm（9776 行）按 view==='ending' 选场景的
       分支成了死代码，结局屏重开 BGM 会拿到 loop=true 的游戏变体。
       render() 是视图状态的唯一权威：进结局屏置 'ending'，进正文置 'game'，
       离开这两屏的路径（回标题 / 再来一夜 / 换夜 / 读档）各自都会重渲染兜底。 */
    if (lastRenderedView !== 'ending') screenDip();
    view = 'ending';
    app.innerHTML = endingHTML(node, paras);
    /* v4.9：结局屏不挂那枚 fixed 的时钟 —— 它在右侧垂直居中（距边 22px、宽 64px），
       正好压在后记那一行字上（「没事，打错了。」——你骗了她… 的末几个字）。
       正文页时钟在文字后面当氛围是设计，结局这一屏是收束，不该有东西压在字上。 */
    document.documentElement.classList.add('ng-ending');
    storyBgm('ending');
    startEndingTyping(paras);
    spawnHotspots(night, ns);
    /* v7.2 · 结局回声：DOM 已就位，交给 18-echo.js 异步生成并回填。
       放在 startEndingTyping 之后 —— 先让正文开始打字，回声稍后浮现。 */
    try {
      if (window.NGEcho) NGEcho.attach(node, ns);
    } catch (e) {}
    /* v7.3 · 结局注脚：同一屏，位置在数据之后、按钮之前 —— 读完才轮到你说。 */
    try {
      if (window.NGNote) NGNote.attach(node, ns);
    } catch (e) {}
  } else {
    if (lastRenderedView !== 'game') screenDip();
    view = 'game';
    app.innerHTML = gameHTML(node, paras, ctx);
    try {
      chapterCard();
    } catch (e) {}
    storyBgm('game');
    /* v1.9d：正文视窗刚重建完 —— Lenis 在这一刻接手（打字一开始会让位） */
    NGLenis.mount();
    startGameTyping(paras);
    spawnHotspots(night, ns);
  }

  /* v3.3 · 与标题分支同一条保险：整屏重写之后、面板插进来之前，先补底幕 */
  if (panel) app.insertAdjacentHTML('beforeend', '<div class="ng-veil" aria-hidden="true"></div>');
  if (panel === 'clues') app.insertAdjacentHTML('beforeend', cluesHTML());
  if (panel === 'log') app.insertAdjacentHTML('beforeend', logHTML());
  if (panel === 'memories') app.insertAdjacentHTML('beforeend', memoriesHTML());
  if (panel === 'achievements') app.insertAdjacentHTML('beforeend', achievementsHTML());
  if (panel === 'nights') app.insertAdjacentHTML('beforeend', nightsHTML());
  if (panel === 'settings') app.insertAdjacentHTML('beforeend', settingsHTML());
  if (panel === 'saves') app.insertAdjacentHTML('beforeend', savesHTML());
  if (panel === 'menu') app.insertAdjacentHTML('beforeend', gameMenuHTML());
  /* v1.8：诊断中心 / 夜地图 / 手记 */
  if (panel === 'diag') app.insertAdjacentHTML('beforeend', diagHTML());
  if (panel === 'map') app.insertAdjacentHTML('beforeend', mapHTML());
  if (panel === 'stats') app.insertAdjacentHTML('beforeend', statsHTML());
  if (panel === 'keys') app.insertAdjacentHTML('beforeend', keysHTML()); // v2.2
  if (panel === 'living') app.insertAdjacentHTML('beforeend', livingHTML()); // v12
  if (panel === 'savecode') app.insertAdjacentHTML('beforeend', saveCodeHTML()); // v2.1（同上）
  if (panel === 'perf' && typeof perfCenterHTML === 'function') app.insertAdjacentHTML('beforeend', perfCenterHTML()); // v3.5 同上
  /* v3.3：同标题分支 —— 面板没插上就别让底幕盖着 */
  if (panel && !app.querySelector('.panel')) document.documentElement.classList.remove('ng-deck');

  /* 整屏入场：正文 / 结局各一套时间线（打字机与朗读照常自己跑） */
  MO.enterApp(node.ending ? 'ending' : 'game', app);
  /* v9.0 · 记下这一屏画的是什么，下一次 render 靠它判断「是不是换了屏」 */
  lastRenderedView = view;
  /* v2.0：整屏重建之后，把沉浸态重新挂上（灯的位置也重置到中央） */
  try {
    NGImm.sync();
  } catch (e) {}
  /* v2.2：HUD 是刚重建的 —— 自动阅读按新屏幕重新判一次（打字中 → 暂停） */
  try {
    NGAuto.sync();
  } catch (e) {}
  /* v3.3 · 同标题分支：面板已经在，别再重播入场（理由见上面那段注释） */
  mountSaveWheel();
  mountAchExtras();
  mountDiag();
  NGAA.mount(panelEl()); // v1.9d：同上

  if (bumpMem || bumpBond) {
    var _bm = bumpMem,
      _bb = bumpBond; // 先快照：rAF 异步执行时原值已被清零
    bumpMem = false;
    bumpBond = false;
    requestAnimationFrame(function () {
      document.querySelectorAll('.stat').forEach(function (el) {
        if (el.dataset.k === 'mem' && _bm) {
          el.classList.add('bump');
          MO.bump(el);
        }
        if (el.dataset.k === 'bond' && _bb) {
          el.classList.add('bump');
          MO.bump(el);
        }
      });
      setTimeout(function () {
        return document.querySelectorAll('.stat').forEach(function (el) {
          return el.classList.remove('bump');
        });
      }, 900);
    });
  }

  /* v3.4 · 整屏重写完了，重新判一次「标题页是否被面板整个盖住」
     ---------------------------------------------------------
     ng-cover 会把背景层 visibility:hidden。render() 是 app.innerHTML 整屏
     重写（换档 / 开始游戏 / 走到结局都走这里），重写之后原来那套 .title-screen
     可能已经不存在了 —— 类要是还挂在那儿，新画出来的画面就会缺背景
     （游戏页正文是靠星空/雾透出来的，藏掉就是纯黑）。
     这里统一重判一次，代价只有一次 querySelector。 */
  if (MO && MO.syncPanelMotion) MO.syncPanelMotion();

  /* v4.4 · 正文 / 结局 / 面板都插完了，最后过一遍语言词典 */
  try {
    if (window.NGI18N) NGI18N.apply(app);
  } catch (e) {}
}
function spawnHotspots(night, ns) {
  if (!((CFG.settings || {}).features || {}).hotspots) return;
  var list = (night.hotspots || {})[ns.node];
  if (!list) return;
  list.forEach(function (h, i) {
    var key = ns.node + ':' + i;
    if (ns.hotUsed[key]) return;
    var el = document.createElement('div');
    el.className = 'hotspot';
    el.style.left = h.x;
    el.style.top = h.y;
    /* 居中交给 CSS 的负 margin（html .hotspot{margin:-10px 0 0 -10px}），
       这样 transform 完整留给动效层的呼吸 / 放大，两边不抢 */
    el.dataset.key = key;
    el.dataset.text = h.text;
    app.appendChild(el); // 挂在 #app 内，面板（z-index 100）才盖得住热点
    MO.hotspotLive(el); // 常驻呼吸 + hover 放大（无 GSAP 时退化为静态光点）
  });
}

/* =========================================================
   回看：把每次进入节点的段落记进存档（上限 120 条）
   ---------------------------------------------------------
    · 同一节点重复渲染（改设置 / 转屏 / 面板重建）只记一次
    · key 里带访问次数：反复回到同一节点（赖床那种）仍会逐次记下
   ========================================================= */
function pushLog(night, ns, paras) {
  if (!S || !night || !paras || !paras.length) return;
  var k = night.id + ':' + ns.node + ':' + (ns.visited[ns.node] || 0);
  if (S._logKey === k) return;
  S._logKey = k;
  if (!Array.isArray(S._log)) S._log = [];
  S._log.push({
    n: night.id,
    t: paras.map(function (p) {
      return {
        c: p.type || 'p',
        h: p.html
      };
    })
  });
  while (S._log.length > 120) S._log.shift();
  save(); // 立刻落盘：刷新 / 杀进程后最后一条也还在
}

/* 正文 → 纯文本：去掉 <span class="hl"> 这类标签，标题屏只显示素文字 */
function stripHTML(s) {
  return String(s == null ? '' : s).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

/* 插进 HTML 的纯文本一律过一遍（故事文本里可能有 & < >） */
function escHTML(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;'
    }[c];
  });
}

/* 上次停在哪里：当前夜 + 当前节点的第一句。
   只读存档，不改 state；没开始过 / 停在结局页 → 返回 null（标题屏就不显示这一行） */
function resumePeek() {
  var night = currentNightCfg();
  if (!night) return null;
  var raw = S.nights[night.id];
  if (!raw || !raw.node) return null;
  var node = (night.nodes || {})[raw.node];
  if (!node || node.ending) return null;
  /* 补齐字段：evalWhen 会读 clues / flags / memory，半截存档直接传给 buildText 会抛错 */
  var ns = Object.assign(freshNight(night.id), raw);
  var lines = buildText(node, {
    S: ns,
    night: night
  }).map(function (p) {
    return stripHTML(p.html);
  }).filter(Boolean);
  if (!lines.length) return null;
  var text = lines[0];
  if (text.length > 28) text = text.slice(0, 28) + '…';
  return {
    night: night,
    text: text
  };
}

/* v4.4 · 标题 dock 上那枚语言按钮的标签：
   显示的是「按下去会切到哪种语言」—— 中文界面显示 EN，英文界面显示 中。 */
function langDockLabel() {
  try {
    if (window.NGI18N && NGI18N.nextShort) return NGI18N.nextShort();
  } catch (e) {}
  return 'EN';
}

/* =========================================================
   v9.0 · 屏幕适配：四档，按「横竖比例 + 宽度」判，不再用死像素阈值
   ---------------------------------------------------------
   旧阈值 ≥1600×900 有两个毛病：
     · 1440×900、1366×768 的笔记本明明是横屏，却被当成手机，页面永远不变；
     · 屏幕上到 4K 时 max-width 还卡在 1560，内容反而越缩越小。
   现在分四档，只往 <html> 上写 class，CSS 只认这几位：
     portrait            竖屏 / 窄窗口 —— 原来的竖排，一个像素不动
     landscape-compact   横屏但不够宽（手机横屏、小上网本）—— 标题在左、入口在右
     wide                横屏且够宽（笔记本 / 桌面 / 4K）—— 左中右三栏
     ultra               超宽（21:9 及更宽）—— 右栏拆成成就 / 结局两列
   尺寸不再写死：CSS 里有一个 --u（1u = 1920×1080 下的 1px），
   屏幕多大就乘多大，所以 4K 是「放大」而不是「留白」。

   高缩放兜底：系统缩放 175% 时 2560×1600 只剩 1463×914 的视口，
   比例仍是 1.6:1，按比例判照样进 wide —— 上一版那种「页面正常但没反应」
   不会再出现。另留 ?wide=1 / ?wide=0 两个强制开关。 */
var fitBound = false;
var fitLast = '';
function layoutWanted() {
  /* URL 强制开关优先 */
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('wide') === '1') return {
      tier: 'wide',
      why: 'URL 强制 (?wide=1)'
    };
    if (q.get('wide') === '0') return {
      tier: 'portrait',
      why: 'URL 强制 (?wide=0)'
    };
    if (q.get('wide') === 'ultra') return {
      tier: 'ultra',
      why: 'URL 强制 (?wide=ultra)'
    };
  } catch (e) {}
  var vw = window.innerWidth || 0;
  var vh = window.innerHeight || 0;
  var ratio = vw / Math.max(vh, 1);
  var dpr = window.devicePixelRatio || 1;
  var sw = window.screen && screen.width || 0;
  var sh = window.screen && screen.height || 0;
  /* 物理像素：缩放把视口压小了，screen 上仍是真实分辨率 */
  var physW = Math.max(vw * dpr, sw);
  var physH = Math.max(vh * dpr, sh);
  var bigScreen = physW >= 1800 || physW >= 1300 && physW * physH >= 2100000;
  var tier = 'portrait';
  if (ratio >= 1.12 && vw >= 700) tier = 'landscape-compact';
  if (ratio >= 1.12 && (vw >= 1180 || bigScreen && vw >= 1080)) tier = 'wide';
  if (tier === 'wide' && ratio >= 1.9 && vw >= 1800) tier = 'ultra';
  return {
    tier: tier,
    why: "".concat(vw, "\xD7").concat(vh, " \xB7 ").concat(ratio.toFixed(2), ":1")
  };
}
function applyFit(tier) {
  var h = document.documentElement;
  var wide = tier === 'wide' || tier === 'ultra';
  h.classList.toggle('wide-home', wide);
  h.classList.toggle('ultra-home', tier === 'ultra');
  h.classList.toggle('landscape-compact', tier === 'landscape-compact');
  /* v11：当前档位写进 DOM，诊断中心和截图都能一眼看到，
     不用再开控制台翻 console.info */
  h.setAttribute('data-home-tier', tier || 'portrait');
}
function syncWideHome() {
  var r = layoutWanted();
  applyFit(r.tier);
  if (r.tier !== fitLast) {
    fitLast = r.tier;
    console.info('[夜莺] 屏幕适配：' + r.tier + '（' + r.why + '）');
  }
  if (!fitBound) {
    fitBound = true;
    var t = 0;
    var recheck = function recheck() {
      clearTimeout(t);
      t = setTimeout(function () {
        var nr = layoutWanted();
        applyFit(nr.tier);
        if (nr.tier !== fitLast) {
          fitLast = nr.tier;
          console.info('[夜莺] 屏幕适配：' + nr.tier + '（' + nr.why + '）');
        }
      }, 120);
    };
    window.addEventListener('resize', recheck, {
      passive: true
    });
    window.addEventListener('orientationchange', recheck, {
      passive: true
    });
    /* v11：可视视口变化（手机地址栏收放 / 桌面端缩放 / 分屏拖动）
       以前只认 resize —— Safari 上地址栏收起时 resize 不一定来，
       档位会停在收起前那一档，宽屏判定的宽高比跟着错。 */
    try {
      if (window.visualViewport && window.visualViewport.addEventListener) {
        window.visualViewport.addEventListener('resize', recheck, {
          passive: true
        });
      }
    } catch (e) {}
  }
}
function titleHTML() {
  var titleChars = CFG.meta.titleChars || CFG.meta.title.split('');

  /* v5.2 · 每字一套泛光参数（晕的相位 / 呼吸周期 / 亮度 / 模糊半径 / 涨幅）。
     全部随机掷一次，写进 span 的自定义属性 —— 同一个页面每次重进标题页
     都会重掷，所以「这一次的字」和「上一次的字」光不一样。
     data-ch 供 ::before / ::after 用 content:attr() 复写同一个字。 */
  var rnd = function rnd(a, b) {
    return a + Math.random() * (b - a);
  };
  var titleSpans = titleChars.map(function (ch, i) {
    var dur = rnd(6.4, 9.8);
    return "<span style=\"--i:".concat(i, ";--bd:").concat((-rnd(0, dur)).toFixed(2), "s;--dur:").concat(dur.toFixed(2), "s;") + "--bo:".concat(rnd(.30, .58).toFixed(2), ";--bb:").concat(rnd(13, 24).toFixed(1), "px;--bs:").concat(rnd(.04, .10).toFixed(3), "\"") + " data-ch=\"".concat(escHTML(ch), "\">").concat(ch, "</span>");
  }).join('');

  /* v7.7：与「继续」用同一个判定 —— 否则打完结局还显示继续，或显示继续却跳回旧卷 */
  var canContinue = typeof continueTarget === 'function' ? !!continueTarget() : CFG.nights.some(function (n) {
    var ns = S.nights[n.id];
    if (!ns || !ns.node) return false;
    var node = n.nodes[ns.node];
    return node && !node.ending;
  });
  var unlockedNights = CFG.nights.filter(function (n) {
    return S.unlockedNights.includes(n.id);
  }).length;
  var currentSlot = findSlot(currentSlotId) || {};
  var slotLabel = currentSlot.name || currentSlotId;
  var nightNow = (currentNightCfg() || {}).name || '';

  /* 档案条上的进度（分母取故事配置；0 项时不显示这一段） */
  var memTotal = (CFG.memories || []).length;
  var memGot = S.seenMemories.length;
  var achOn = ((CFG.settings || {}).features || {}).achievements;
  var allAch = CFG.achievements || [];
  var achTotal = allAch.length;
  var achGot = S.achievements.length;
  var pct = function pct(a, b) {
    return b > 0 ? Math.min(100, Math.round(a / b * 100)) : 0;
  };
  var peek = resumePeek();
  var lastHTML = peek ? "\n    <p class=\"title-last\">\n      <span class=\"where\">\u4E0A \u6B21 \u505C \u5728 \xB7 ".concat(escHTML(peek.night.name || ''), "</span>\n      <span class=\"quote\">").concat(escHTML(peek.text), "</span>\n    </p>") : '';

  /* v8.0 · 宽屏中栏的「上次读到」竖长条：草图里中间那块像故事内页的正文区。
     跟左栏的 .title-last 同源同文，窄屏只留左栏那份，宽屏只留这份。 */
  var lastCardHTML = peek ? "\n    <div class=\"last-card\">\n      <div class=\"lc-head\">".concat(ICON('bookmark'), "<span>\u4E0A \u6B21 \u505C \u5728</span><em>").concat(escHTML(peek.night.name || ''), "</em></div>\n      <div class=\"lc-body\"><p>").concat(escHTML(peek.text), "</p></div>\n      <div class=\"lc-foot\"><span>").concat(unlockedNights, " / ").concat(CFG.nights.length, " \u591C</span><span>").concat(memGot, " / ").concat(memTotal, " \u7ED3\u5C40</span></div>\n    </div>") : "<div class=\"last-card last-card--empty\">\n      <div class=\"lc-head\">".concat(ICON('bookmark'), "<span>\u4E0A \u6B21 \u505C \u5728</span></div>\n      <div class=\"lc-body\"><p>\u8FD8 \u6CA1 \u6709 \u5F00 \u59CB\u3002<br>\u95E8 \u5728 \u5DE6 \u8FB9\uFF0C\u968F \u65F6 \u90FD \u80FD \u63A8 \u5F00\u3002</p></div>\n    </div>");

  /* v7.9 · 宽屏首页：成就与结局直接摆在主页上。
     只在 html.wide-home 下显示（判定见下方 syncWideHome），窄屏不渲染这批节点，
     不碰存档、不抢事件委托，卡片点击走既有的 data-act。 */
  var wideAchHTML = function () {
    if (!achOn || !allAch.length) return '';
    var cards = allAch.map(function (a) {
      var got = S.achievements.includes(a.id);
      var sym = got ? a.symbol || '✦' : '·';
      var color = got && a.color ? " style=\"color:".concat(a.color, ";text-shadow:0 0 22px ").concat(a.color, "\"") : '';
      return "<span class=\"home-card ".concat(got ? 'got' : 'lock', "\" title=\"").concat(escHTML(got ? a.name || a.id : '？ ？ ？'), "\">\n        <i class=\"hc-sym\"").concat(color, ">").concat(escHTML(sym), "</i>\n        <b class=\"hc-name\">").concat(escHTML(got ? a.name || a.id : '？ ？ ？'), "</b></span>");
    }).join('');
    return "<section class=\"home-panel home-ach\">\n      <div class=\"home-panel__head\">\n        <span class=\"ttl\">".concat(ICON('award'), "\u6210 \u5C31</span>\n        <span class=\"cnt\">").concat(achGot, " / ").concat(achTotal, "</span>\n        <button class=\"more\" data-act=\"achievements\">\u5168 \u90E8").concat(ICON('chevron-right'), "</button>\n      </div>\n      <div class=\"home-cards\">").concat(cards, "</div>\n    </section>");
  }();
  var wideEndHTML = function () {
    var allMem = CFG.memories || [];
    if (!allMem.length) return '';
    var cards = allMem.map(function (m) {
      var got = S.seenMemories.includes(m.id);
      var color = m.color || 'var(--gold)';
      return "<span class=\"home-card end ".concat(got ? 'got' : 'lock', "\"\n        style=\"--mc:").concat(color, "\" title=\"").concat(escHTML(got ? m.name : '？ ？ ？'), "\">\n        <i class=\"hc-sym\">").concat(escHTML(got ? m.symbol || '◇' : '·'), "</i>\n        <b class=\"hc-name\">").concat(escHTML(got ? m.name : '？ ？ ？'), "</b>\n        <em class=\"hc-no\">").concat(escHTML(m.no || ''), "</em></span>");
    }).join('');
    return "<section class=\"home-panel home-end\">\n      <div class=\"home-panel__head\">\n        <span class=\"ttl\">".concat(ICON('moon-star'), "\u7ED3 \u5C40</span>\n        <span class=\"cnt\">").concat(memGot, " / ").concat(memTotal, "</span>\n        <button class=\"more\" data-act=\"memories\">\u56DE \u5FC6").concat(ICON('chevron-right'), "</button>\n      </div>\n      <div class=\"home-cards\">").concat(cards, "</div>\n    </section>");
  }();
  var wideHTML = "<div class=\"title-wide\">\n      ".concat(wideAchHTML, "\n      ").concat(wideEndHTML, "\n  </div>");

  /* v2.0 · 天光层回来了
     ---------------------------------------------------------
     v3.1 精简标题页时，把 .title-sky（月 / 地平雾 / 浮尘 / 四角饰线）
     整段从模板里删掉了，但 css/title.css 的样式和 motion.js 的
     enterTitle 时间线**都还在** —— 结果是这些动画每帧都在给
     null 元素写属性，标题页却只剩一片纯黑。
     这里把结构补回来：月与雾由 GSAP 驱动，浮尘走纯 CSS（不进 has-gsap
     杀名单，见 css/title.css 顶部说明）。 */
  var moteHTML = function () {
    var n = window.innerWidth < 720 ? 8 : 15;
    var out = '';
    for (var i = 0; i < n; i++) {
      /* 位置 / 周期 / 尺寸都随机：同一屏里不会看出「同一颗尘」 */
      out += "<i class=\"title-mote\" style=\"" + "--mx:".concat((4 + Math.random() * 92).toFixed(1), "%;") + "--du:".concat((12 + Math.random() * 12).toFixed(1), "s;") + "--md:".concat((-Math.random() * 22).toFixed(1), "s;") + "--ms:".concat((1.6 + Math.random() * 2.2).toFixed(2), "px;") + "--sw:".concat((5 + Math.random() * 16).toFixed(0), "px;") + "--mo:".concat((0.26 + Math.random() * 0.38).toFixed(2), "\"></i>");
    }
    return out;
  }();
  return "\n  <section class=\"screen title-screen\">\n    <div class=\"title-sky\" aria-hidden=\"true\">\n      <i class=\"atmo-flow\"><b></b><b></b><b></b><em></em></i>\n      <i class=\"title-moon\"></i>\n      <i class=\"title-mist\"></i>\n      ".concat(moteHTML, "\n    </div>\n    <i class=\"title-corner tl\" aria-hidden=\"true\"><b></b></i>\n    <i class=\"title-corner br\" aria-hidden=\"true\"><b></b></i>\n    <div class=\"title-grid\">\n      <div class=\"title-grid__left\">\n        <div class=\"title-archive\">\n          <span class=\"ta-slot\">").concat(escHTML(slotLabel || ''), "</span>\n          ").concat(nightNow ? "<span class=\"sep\"></span><span class=\"ta-night\">".concat(escHTML(nightNow), "</span>") : '', "\n          ").concat(memTotal ? "<span class=\"sep sep--stats\"></span><span class=\"ta-stat ta-stat--first\">\u7ED3 \u5C40 <b>".concat(memGot, "</b>/").concat(memTotal, "\n            <span class=\"bar\"><i style=\"width:").concat(pct(memGot, memTotal), "%\"></i></span></span>") : '', "\n          ").concat(achOn && achTotal ? "<span class=\"sep".concat(memTotal ? '' : ' sep--stats', "\"></span><span class=\"ta-stat").concat(memTotal ? '' : ' ta-stat--first', "\">\u6210 \u5C31 <b>").concat(achGot, "</b>/").concat(achTotal, "\n            <span class=\"bar\"><i style=\"width:").concat(pct(achGot, achTotal), "%\"></i></span></span>") : '', "\n        </div>\n        <div class=\"title-stage\">\n        <div class=\"title-hero\">\n        <div class=\"title-wrap\">\n          <div class=\"title-halo\"></div>\n          <h1 class=\"title\">").concat(titleSpans, "</h1>\n        </div>\n        <p class=\"subtitle\">").concat(CFG.meta.subtitle || '', "</p>\n        ").concat(lastHTML, "\n        <div class=\"menu title-actions\">\n          ").concat(primaryActionHTML(canContinue ? 'continue' : 'start', canContinue ? '继 续' : '开 始'), "\n          ").concat(canContinue ? "<button class=\"btn ghost\" data-act=\"restart-night-ask\">".concat(ICON('rotate-ccw'), "\u4ECE \u5934 \u5F00 \u59CB</button>") : '', "\n        </div>\n        </div><!-- /title-hero -->\n        <div class=\"title-tools\">\n        <nav class=\"title-dock\">\n          <button class=\"dock-btn\" data-act=\"memories\">").concat(ICON('moon-star'), "<span>\u56DE \u5FC6</span>").concat(memTotal ? "<em>".concat(memGot, "/").concat(memTotal, "</em>") : '', "</button>\n          ").concat(achOn && achTotal ? "<button class=\"dock-btn\" data-act=\"achievements\">".concat(ICON('award'), "<span>\u6210 \u5C31</span><em>").concat(achGot, "/").concat(achTotal, "</em></button>") : '', "\n          ").concat(CFG.nights.length > 1 ? "<button class=\"dock-btn\" data-act=\"nights\">".concat(ICON('moon'), "<span>\u591C</span><em>").concat(unlockedNights, "/").concat(CFG.nights.length, "</em></button>") : '', "\n          <button class=\"dock-btn\" data-act=\"saves\">").concat(ICON('layers'), "<span>\u5B58 \u6863</span></button>\n          <button class=\"dock-btn\" data-act=\"settings\">").concat(ICON('settings'), "<span>\u8BBE \u7F6E</span></button>\n          <button class=\"dock-btn\" data-act=\"notice\">").concat(ICON('info'), "<span>\u5173 \u4E8E</span></button>\n          <!-- v4.4 \xB7 \u8BED\u8A00\uFF1A\u4E00\u679A\u6309\u94AE\uFF0C\u4E24\u6B21\u5207\u6362\uFF08\u4E2D\u6587 \u21C4 English\uFF09 -->\n          <button class=\"dock-btn\" data-act=\"lang\" title=\"\u8BED\u8A00 / Language\">").concat(ICON('languages'), "<span>").concat(langDockLabel(), "</span></button>\n        </nav>\n        <p class=\"hint\">").concat(CFG.meta.hint || '', "</p>\n        </div><!-- /title-tools -->\n        </div><!-- /title-stage -->\n      </div>\n      <div class=\"title-grid__mid\">").concat(lastCardHTML, "</div>\n      <div class=\"title-grid__right\">").concat(wideHTML, "</div>\n    </div>\n\n    <!-- v10 \xB7 \u96E8\u591C\u7115\u65B0\u4E3B\u9898\u9996\u9875\uFF1A\u53EA\u5728 html[data-theme=\"v10\"] \u4E0B\u663E\u793A\u3002\n         \u5168\u90E8\u6309\u94AE\u590D\u7528\u73B0\u6709 data-act \u5165\u53E3\uFF0C\u529F\u80FD\u4E0E\u7ECF\u5178\u4E3B\u9898\u5B8C\u5168\u4E00\u81F4\u3002 -->\n    <div class=\"title-v10\" aria-label=\"\u591C\u83BA \xB7 \u89C6\u89C9\u7115\u65B0\u9996\u9875\">\n      <header class=\"v10-topbar\">\n        <span class=\"v10-brand\">").concat(ICON('moon-star'), "<b>\u591C \u83BA</b><small>NIGHTINGALE</small></span>\n        <nav class=\"v10-nav\">\n          <button data-act=\"").concat(canContinue ? 'continue' : 'start', "\">\u4ECA \u591C</button>\n          <button data-act=\"memories\">\u6545 \u4E8B \u96C6</button>\n          <button data-act=\"v12-open\">\u9605 \u8BFB \u8231</button>\n          <button data-act=\"settings\">\u8BBE \u7F6E</button>\n        </nav>\n        <span class=\"v10-clock\"><i></i> 21:14 \xB7 \u96E8</span>\n      </header>\n\n      <div class=\"v10-hero\">\n        <div class=\"v10-copy\">\n          <div class=\"v10-kicker\"><i></i>INTERACTIVE FICTION \xB7 \u4E92\u52A8\u53D9\u4E8B</div>\n          <div class=\"v10-title-wrap\">\n            <span class=\"v10-ghost\" aria-hidden=\"true\">NIGHTINGALE</span>\n            <h1 class=\"v10-title\" aria-label=\"\u591C\u83BA\"><span>\u591C</span><span>\u83BA</span></h1>\n            <span class=\"v10-edition\">\u89C6\u89C9\u7115\u65B0\u7248<br><b>V10</b></span>\n          </div>\n          <div class=\"v10-intro\">\n            <p class=\"v10-tagline\">").concat(escHTML(CFG.meta.tagline || '有 些 爱 只 能 记 住'), "</p>\n            <p class=\"v10-desc\">\u96E8\u843D\u4E0B\u7684\u7B2C\u4E03\u591C\uFF0C\u62E8\u51FA\u90A3\u901A\u4E00\u76F4\u6CA1\u6709\u62E8\u51FA\u7684\u7535\u8BDD\u3002<br>\u8BA9\u6BCF\u4E00\u4E2A\u9009\u62E9\uFF0C\u90FD\u6709\u5B83\u81EA\u5DF1\u7684\u5149\u3001\u5B57\u4F53\u4E0E\u547C\u5438\u3002</p>\n          </div>\n          <div class=\"v10-actions\">\n            <button class=\"v10-cta\" data-act=\"").concat(canContinue ? 'continue' : 'start', "\">\n              <span class=\"v10-cta-ico\">").concat(ICON('play'), "</span>\n              <span><b>").concat(canContinue ? '继 续 雨 夜' : '推 开 雨 夜', "</b><small>\u4ECE\u7B2C\u4E03\u591C\u5F00\u59CB</small></span>\n              ").concat(ICON('chevron-right'), "\n            </button>\n            <button class=\"v10-textcta\" data-act=\"memories\">").concat(ICON('route'), " \u6D4F\u89C8\u5341\u4E8C\u7BC7\u6545\u4E8B</button>\n          </div>\n          <div class=\"v10-foot\">\n            <span>").concat(ICON('music-2'), " \u5EFA\u8BAE\u5B89\u9759\u9605\u8BFB</span>\n            <span><i></i>\u672C\u5730\u4FDD\u5B58\u8FDB\u5EA6</span>\n            <button data-act=\"settings\">").concat(ICON('sparkles'), " \u9010\u53E5\u6F14\u51FA\u8BBE\u7F6E</button>\n          </div>\n        </div>\n\n        <div class=\"v10-stage\">\n          <div class=\"v10-stage-head\"><span>\u7B2C\u4E03\u591C \xB7 \u542C\u96E8</span><span>21:14 / \u96E8\u52BF\u6E10\u5F3A</span></div>\n          <div class=\"v10-window\">\n            <div class=\"v10-window-aura\"></div>\n            <div class=\"v10-window-frame\">\n              <div class=\"v10-window-sky\">\n                <span class=\"v10-moon\"></span>\n                <span class=\"v10-cloud v10-cloud--1\"></span>\n                <span class=\"v10-cloud v10-cloud--2\"></span>\n                <div class=\"v10-skyline v10-skyline--back\"></div>\n                <div class=\"v10-skyline v10-skyline--front\"></div>\n                <div class=\"v10-win-rain\">").concat(Array.from({
    length: 22
  }, function (_, i) {
    return "<i style=\"--x:".concat(i * 47 % 100, ";--len:").concat(18 + i % 5 * 8, "px;--a:").concat((0.1 + i % 4 * 0.055).toFixed(3), ";--sp:").concat((1.1 + i % 5 * 0.24).toFixed(2), "s;--d:").concat((i * -0.17).toFixed(2), "s\"></i>");
  }).join(''), "</div>\n                <svg class=\"v10-bird\" viewBox=\"0 0 160 100\" fill=\"none\" aria-hidden=\"true\">\n                  <path d=\"M33 76c24-4 28-30 53-40 17-7 31 1 28 14-3 12-17 16-29 15 8 12 1 26-14 30-18 4-35-5-38-19Z\" fill=\"currentColor\"/>\n                  <path d=\"M60 65c-3-18 9-35 28-39-6 15-1 28 9 37-14 8-27 9-37 2Z\" fill=\"#0b171d\" opacity=\".65\"/>\n                  <path d=\"m111 47 20 7-19 6\" fill=\"currentColor\"/><circle cx=\"104\" cy=\"44\" r=\"2.2\" fill=\"#e8c58e\"/>\n                </svg>\n                <div class=\"v10-window-light\"><span>21:14</span><small>\u96E8\uFF0C\u7B2C\u4E03\u591C</small></div>\n                <div class=\"v10-window-sill\"></div>\n              </div>\n              <span class=\"v10-pane v10-pane--v\"></span><span class=\"v10-pane v10-pane--h\"></span>\n              <div class=\"v10-glint\"></div>\n            </div>\n            <blockquote class=\"v10-quote\"><p>\u4F60\u5728\u96E8\u58F0\u91CC\u9192\u6765\u3002\u623F\u95F4\u662F\u6697\u7684\uFF0C\u624B\u673A\u5C31\u5728\u6795\u5934\u8FB9\u4E0A\u3002</p><footer>\u2014 \u591C\u83BA \xB7 \u5F00\u573A</footer></blockquote>\n            <div class=\"v10-chapter\"><span>CHAPTER</span><b>07</b></div>\n            <p class=\"v10-win-caption\"><span>RAIN WINDOW / 07</span><span>\u96E8\u843D\u4E0B\u7684\u7B2C\u4E03\u591C</span></p>\n          </div>\n        </div>\n      </div>\n\n      <div class=\"v10-craft\">\n        <span>").concat(ICON('layers'), "<b>\u96E8\u7A97\u821E\u53F0</b><small>\u5149\u5F71\u3001\u96E8\u4E1D\u4E0E\u6307\u9488\u89C6\u5DEE</small></span>\n        <span>").concat(ICON('sparkles'), "<b>\u9010\u53E5\u6F14\u51FA</b><small>\u8BA9\u6BCF\u53E5\u8BDD\u6709\u81EA\u5DF1\u7684\u547C\u5438</small></span>\n        <span>").concat(ICON('palette'), "<b>\u53EF\u5207\u6362\u4E3B\u9898</b><small>\u7ECF\u5178 / \u96E8\u591C\u7115\u65B0\u968F\u65F6\u6362</small></span>\n      </div>\n    </div>\n\n    <p class=\"credits\">\xA9 <b>Nekomi</b> \xB7 \u4E00\u5207\u6743\u5229\u4FDD\u7559</p>\n  </section>");
}

/* =========================================================
   v1.9 · ① 推门：标题页「按住开门」
   ---------------------------------------------------------
   为什么这么做：原来点一下「开始」就进去了 —— 太快、太轻，像按了一下开关。
   现在它是一扇门：按住不放，光从缝里漫出来，凑满 0.9 秒才推开。

   分工（守住单一职责，不重写标题页 / 打字机架构）：
     · 结构：primaryActionHTML() 只负责把按钮渲染成「带 data-hold 的门」，
             reduced-motion 下退化成普通按钮（单击即进，不做光效）。
     · 计时：initDoorHold() 在每次 title 渲染后绑定，rAF 单帧源 ——
             停下（p 回 0 或推开）一定 cancelAnimationFrame，不留常驻循环。
     · 拦截：全局 click 委托开头有一条守卫，带 data-hold 的按钮收到原生
             click 一律不进入（短按只回弹 + 一句提示）。因此「推开」只走
             runTitlePrimary()，不会和 pointerup 后浏览器补发的那次 click 撞车。
     · 落脚：startFromTitle() / continueFromTitle() 就是原来 case 'start' /
             case 'continue' 的两段代码原样搬过去（含 showEntryReport + MO.veil），
             行为一点没变。
   ========================================================= */
var DOOR_HOLD_MS = 900; // 按住多久算「推开了」
var DOOR_DECAY_MS = 240; // 松手后回弹到 0 的时长
var DOOR_FLASH_MS = 500; // 进度满 → 金光一闪 → 再走 veil

var doorHold = null; // 当前这颗标题按钮的按住会话（标题重绘后重建）

/* reduced-motion：动效层给了权威答案（MO.reduce）就用它，否则自己问一次媒体查询 */
/* v1.9d：全工程统一走 motionReduced()（v1.9d 外部动效库段落里定义），
   这里保留函数名是为了不动「推门」那一块的调用点 */
function doorReduced() {
  return motionReduced();
}

/* 标题页主按钮：可按住 → 门；reduced-motion → 普通按钮（单击即进） */
function primaryActionHTML(act, label) {
  /* v3.0：回到最初的主界面 —— 一颗普通的「开始 / 继续」，不再按住开门 */
  return "<button class=\"btn primary\" data-act=\"".concat(act, "\">").concat(ICON('play')).concat(label, "</button>");
}

/* 短按提示：轻微回弹 + 一句话（不进入）。同一次松手只提示一次 */
function doorHint(btn) {
  if (!btn) return;
  var now = Date.now();
  if (btn.__hintAt && now - btn.__hintAt < 520) return;
  btn.__hintAt = now;
  btn.classList.remove('is-nudge');
  void btn.offsetWidth; // 强制回流：让动画能重播
  btn.classList.add('is-nudge');
  setTimeout(function () {
    btn.classList.remove('is-nudge');
  }, 560);
  sfx('click'); // 短按也给一记声音（不与 start 叠）
  showToast('再 按 住 一 会 儿', '☾');
}

/* 推开之后：直接调原来那两个 case 的动作（不合成 click，绝不双触发） */
function runTitlePrimary(act) {
  if (motionBusy()) return; // 幕布还盖着：别连点两次
  if (act === 'continue') continueFromTitle();else startFromTitle();
}

/* 在标题屏绑定「按住开门」。每次 render（title）后调用一次 */
function initDoorHold() {
  var btn = app.querySelector('.door-btn[data-hold="1"]');
  if (!btn) {
    doorHold = null;
    return;
  }
  if (doorHold && doorHold.btn === btn) return; // 同一颗按钮不重复绑事件

  var slot = btn.closest('.door-slot');
  var bar = btn.querySelector('.door-bar > i');
  var screen = app.querySelector('.title-screen');
  var st = {
    btn: btn,
    slot: slot,
    bar: bar,
    screen: screen,
    p: 0,
    // 0–1 进度
    raf: 0,
    // 唯一的帧源
    last: 0,
    holding: false,
    phase: 'idle',
    // idle | holding | done
    flashTimer: 0,
    keyDown: false
  };
  doorHold = st;

  /* 指针状态（声明在前：complete() 也会用到，别让它们落在 TDZ 里） */
  var ptr = undefined; // 正在按住的 pointerId
  var ptrMoved = false; // 指针是否自己动过（区分「元素动」与「手指动」）
  var downX = 0,
    downY = 0;

  /* 把进度写到 CSS 变量与进度线上（transform，零 layout） */
  function paint() {
    if (st.screen) st.screen.style.setProperty('--hold', st.p.toFixed(3));
    if (st.bar) st.bar.style.transform = 'scaleX(' + st.p.toFixed(3) + ')';
  }
  function stopRaf() {
    if (st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
    st.last = 0;
  }
  function tick(t) {
    st.raf = 0;
    if (!btn.isConnected) {
      stopRaf();
      return;
    } // 已经换屏 / 重绘：立即停帧
    if (st.last) {
      var dt = Math.min(64, t - st.last); // 切后台回来别一帧跳满
      st.p = st.holding ? Math.min(1, st.p + dt / DOOR_HOLD_MS) : Math.max(0, st.p - dt / DOOR_DECAY_MS);
    }
    st.last = t;
    paint();
    if (st.holding && st.p >= 1) {
      complete();
      return;
    }
    if (st.holding && st.p < 1 || !st.holding && st.p > 0) {
      st.raf = requestAnimationFrame(tick);
    } else {
      st.last = 0;
      if (!st.holding) btn.classList.remove('is-holding');
    }
  }
  function kick() {
    if (st.raf) return;
    st.last = 0;
    st.raf = requestAnimationFrame(tick);
  }
  function complete() {
    if (st.phase === 'done') return;
    st.phase = 'done';
    st.holding = false;
    st.p = 1;
    stopRaf();
    ptr = undefined;
    bindWin(false); // 推开了：指针监听全部摘掉
    paint();
    btn.classList.remove('is-holding');
    btn.classList.add('is-done');
    btn.dataset.holdDone = '1'; // 交给 click 委托的守卫
    if (slot) slot.classList.add('is-flash'); // 0.5s 金光一闪
    st.flashTimer = setTimeout(function () {
      st.flashTimer = 0;
      if (slot) slot.classList.remove('is-flash');
      btn.classList.remove('is-done');
      if (!btn.isConnected) return; // 这 0.5s 里已经换屏了
      runTitlePrimary(btn.dataset.act);
      /* 兜底：动作走成了（换屏 / 开面板）按钮会被重绘掉；万一它还留在标题页
         （配置异常之类），就把门恢复成能再推的状态，别让按钮一直「死」着。
         延迟清 holdDone 是为了盖住 pointerup 之后那次原生 click。 */
      if (btn.isConnected) {
        st.phase = 'idle';
        st.p = 0;
        paint();
        setTimeout(function () {
          if (btn.isConnected) delete btn.dataset.holdDone;
        }, 1500);
      }
    }, DOOR_FLASH_MS);
  }
  function start() {
    if (st.phase === 'done' || st.holding) return;
    st.holding = true;
    st.phase = 'holding';
    btn.classList.add('is-holding');
    kick();
  }

  /* 松手：立刻反向衰减（回弹），要提示就顺手提示一句 */
  function release(wantHint) {
    if (st.phase === 'done') return;
    if (st.holding) {
      st.holding = false;
      st.phase = 'idle';
      kick();
    }
    if (wantHint) doorHint(btn);
  }

  /* —— 指针：down 起；up / cancel / 真的把指针拖出按钮时止 ——
     「拖出」不用 pointerleave 直接判：标题页的入场动画会把按钮从指针底下挪走，
     那种 leave 不是玩家的意思。所以改看 pointermove 的**位移**——
     指针自己动过（> 4px）并且已经出了按钮矩形，才算「按着拖走了」。 */
  function onWinMove(e) {
    if (ptr === undefined || e.pointerId !== ptr || !st.holding) return;
    if (!ptrMoved && Math.hypot(e.clientX - downX, e.clientY - downY) > 4) ptrMoved = true;
    if (!ptrMoved) return;
    var r = btn.getBoundingClientRect();
    var pad = 8;
    if (e.clientX < r.left - pad || e.clientX > r.right + pad || e.clientY < r.top - pad || e.clientY > r.bottom + pad) {
      endPointer(false);
    }
  }
  function onWinUp(e) {
    if (ptr === undefined || e.pointerId !== ptr) return;
    endPointer(false); // 松手：提示交给随后到达的 click（守卫那条路），避免两句
  }
  function bindWin(on) {
    if (on) {
      window.addEventListener('pointermove', onWinMove, {
        passive: true
      });
      window.addEventListener('pointerup', onWinUp, true);
      window.addEventListener('pointercancel', onWinUp, true);
    } else {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp, true);
      window.removeEventListener('pointercancel', onWinUp, true);
    }
  }
  function endPointer(wantHint) {
    ptr = undefined;
    bindWin(false);
    release(wantHint);
  }
  btn.addEventListener('pointerdown', function (e) {
    if (st.phase === 'done') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return; // 只认左键
    e.preventDefault(); // 别选中文字 / 弹长按菜单
    try {
      btn.focus({
        preventScroll: true
      });
    } catch (err) {}
    ptr = e.pointerId;
    ptrMoved = false;
    downX = e.clientX;
    downY = e.clientY;
    bindWin(true);
    start();
  });
  btn.addEventListener('pointerleave', function () {
    if (ptr === undefined || !st.holding || !ptrMoved) return; // 指针没动过 = 按钮自己在动
    endPointer(false); // 真拖出按钮了：算没推
  });

  /* —— 键盘：Enter / Space 按住等价；keydown 的 repeat 不重置计时 —— */
  var isHoldKey = function isHoldKey(e) {
    return e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar';
  };
  btn.addEventListener('keydown', function (e) {
    if (!isHoldKey(e)) return;
    e.preventDefault(); // 拦住原生激活（Enter 的 click / Space 的滚动）
    if (e.repeat) return; // 长按自动重复：只算一次
    st.keyDown = true;
    start();
  });
  btn.addEventListener('keyup', function (e) {
    if (!isHoldKey(e)) return;
    e.preventDefault();
    if (!st.keyDown) return;
    st.keyDown = false;
    release(true); // 键盘没有原生 click 补位，提示在这里给
  });
  btn.addEventListener('blur', function () {
    if (!st.keyDown) return;
    st.keyDown = false;
    release(false); // 焦点跑掉：悄悄松开
  });

  /* 按钮被重绘摘掉时顺手收尾（保险：tick 里也查 isConnected） */
  paint();
}
