/* =========================================================
   夜莺 · 03-fx-boot.js
   外部库接入 · 启动动画 · 沉浸阅读 · boot · 状态 · 提示
   ---------------------------------------------------------
   来源：原 index.html 内联脚本第 1974–2965 行（逐字搬迁，未改一行代码）
   加载：js/boot/loader.js 按 js/ng.manifest.js 的顺序注入
   ========================================================= */

/* =========================================================
   v1.9d · 外部动效库（渐进增强 · 全部本地文件 · 离线可用）
   ---------------------------------------------------------
   anime.js / Lenis / @formkit/auto-animate 三个库全部从 js/vendor/ 用普通
   <script> 引入（file:// 双击与打包 APK 都能读到），运行时绝不请求 CDN。

   核心纪律 —— **探测不到就不用**：
     · extendLib(name) 只回答「这个库现在能不能用」，拿不到就返回 null；
     · 每个调用点都写成「拿到就用它，拿不到就走现有 GSAP / CSS 路径」；
     · 库文件缺失、加载失败、形态不对、或玩家开了「减少动态」→ 一律不调用，
       不报一行错、不丢一个功能。
   三个库各自的作用（详见 docs/motion-spec.md §13）：
     anime.js     启动动画的错峰时间线（标题逐字 / 低语依次浮现）+ dock 微交互
     Lenis        正文阅读区（.text-box.viewport）的惯性平滑滚动
     autoAnimate  列表类容器（设置折叠体 / 成就 / 线索 / 回忆 / 存档）自动进出场
   ========================================================= */

/* 探测入口：库在位且形态正确才返回它，否则 null */
function extendLib(name){
  if (motionReduced()) return null;
  try {
    if (name === 'anime'){
      const a = window.anime;
      return (a && typeof a.timeline === 'function' && typeof a.stagger === 'function') ? a : null;
    }
    if (name === 'Lenis'){
      return (typeof window.Lenis === 'function') ? window.Lenis : null;
    }
    if (name === 'autoAnimate'){
      return (typeof window.autoAnimate === 'function') ? window.autoAnimate : null;
    }
  } catch (e){
    return null;
  }
  return null;
}

/* 减少动态的权威答案（v2.0 · BUG-MOT-03）
   动效层（js/motion.js）在位 → 它说的是唯一答案：`reduce` 已经把「系统偏好」和
   「玩家四档选择」一起算完了，玩家选了 full / soft 就必须盖过系统的
   prefers-reduced-motion。旧写法在 NGMotion.reduce===false 时又回退去问系统
   媒体查询，等于「手动档位被系统设置覆盖」—— 用户反馈的「视觉效果几乎都没有了」
   那条出口就是这么半失效的（启动页被掐 + anime/Lenis/autoAnimate 静默降级）。
   只有动效层整个缺失（文件没加载 / 加载失败）时才自己问一次系统，保持旧行为。 */
function motionReduced(){
  if (window.NGMotion) return !!window.NGMotion.reduce;
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* 无指针（手机 / 平板）判定：提灯改自动巡游、Lenis 交还原生滚动 */
function isTouchDevice(){
  return !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
}

/* ---------------------------------------------------------
   Lenis · 正文阅读区的惯性平滑滚动
   ---------------------------------------------------------
   · 只接管 .text-box.viewport（正文那个真实的滚动容器），不碰页面其它滚动
   · 用**自己的** rAF 驱动（不挂 gsap.ticker）：两边各跑各的，谁也不拖累谁，
     且 Lenis 停摆时这一路 rAF 立刻 cancel，不留空转
   · 打架防护：打字 / 自动跟随滚动期间直接 stop()（程序写 scrollTop 照旧），
     打完字再 start()；document.hidden 时也停
   · 触摸设备与 reduced-motion 一律不接管（原生滚动手感更稳）
   --------------------------------------------------------- */
const NGLenis = (function (){
  let inst      = null;   // Lenis 实例
  let boxEl     = null;   // 绑定的滚动容器
  let rafId     = 0;      // 自己的 rAF 句柄
  let suspended = false;  // 打字 / 自动跟随期间挂起
  let idleFrames = 0;     // 静止帧计数：连续静止自动停 rAF，零空转

  function wanted(){
    if (motionReduced()) return false;
    if (isTouchDevice()) return false;
    /* S 是脚本顶层的 let 绑定（不是 window 属性），这里直接引用它 */
    try {
      if (!S || !S.settings) return false;
      return S.settings.smoothScroll !== false;        // 默认开
    } catch (e){ return false; }
  }

  function loop(t){
    if (!inst || suspended || document.hidden){ rafId = 0; return; }
    try { inst.raf(t); } catch (e) {}
    const vel = Math.abs(inst.velocity || 0);
    const diff = Math.abs((inst.targetScroll || 0) - (inst.animatedScroll || 0));
    if (vel < 0.02 && diff < 0.5 && !inst.isScrolling){
      if (++idleFrames >= 18){ rafId = 0; return; }
    } else {
      idleFrames = 0;
    }
    rafId = requestAnimationFrame(loop);
  }
  function stopLoop(){ if (rafId){ cancelAnimationFrame(rafId); rafId = 0; } }
  function startLoop(){
    idleFrames = 0;
    if (!rafId && inst && !suspended && !document.hidden) rafId = requestAnimationFrame(loop);
  }
  function onWake(){ startLoop(); }

  function mount(){
    destroy();
    if (!wanted()) return;
    const Lenis = extendLib('Lenis');
    if (!Lenis) return;
    const box  = document.querySelector('.text-box.viewport');
    const flow = box && box.querySelector('.text-flow');
    if (!box || !flow) return;
    try {
      inst = new Lenis({
        wrapper: box, content: flow,
        lerp: 0.12, smoothWheel: true, syncTouch: false,
        gestureOrientation: 'vertical', wheelMultiplier: 1, autoResize: true
      });
    } catch (e){ inst = null; return; }
    boxEl = box;
    boxEl.addEventListener('wheel', onWake, { passive: true });
    boxEl.addEventListener('scroll', onWake, { passive: true });
    boxEl.addEventListener('pointerdown', onWake, { passive: true });
    boxEl.addEventListener('keydown', onWake, { passive: true });
    startLoop();
  }

  function destroy(){
    stopLoop();
    if (boxEl){
      boxEl.removeEventListener('wheel', onWake);
      boxEl.removeEventListener('scroll', onWake);
      boxEl.removeEventListener('pointerdown', onWake);
      boxEl.removeEventListener('keydown', onWake);
      boxEl = null;
    }
    if (inst){ try { inst.destroy(); } catch (e) {} }
    inst = null; suspended = false; idleFrames = 0;
  }

  /* 打字 / 自动跟随滚动期间让位：这段时间是程序在写 scrollTop */
  function suspend(){
    if (!inst || suspended) return;
    suspended = true;
    try { inst.stop(); } catch (e) {}
    stopLoop();
  }
  function resume(){
    if (!inst || !suspended) return;
    suspended = false;
    try { inst.start(); } catch (e) {}
    startLoop();
  }
  /* 切后台：整套停下；回前台：没被打字挂起才恢复 */
  function onHidden(hidden){
    if (!inst) return;
    if (hidden){ try { inst.stop(); } catch (e) {} stopLoop(); }
    else if (!suspended){ try { inst.start(); } catch (e) {} startLoop(); }
  }

  return {
    mount: mount, destroy: destroy, suspend: suspend, resume: resume, onHidden: onHidden,
    /* 当前有没有真正接管某个滚动容器 */
    active: function (){ return !!inst; },
    /* Lenis 这个库在位吗（设置里如实标注用；不在位就走原生滚动） */
    has: function (){ return !!extendLib('Lenis'); }
  };
})();
/* 诊断中心 / 自动化自查的只读探针（与 window.NGSfx / NGSaves / NGMotion 同规格） */
window.NGLenis = NGLenis;

/* ---------------------------------------------------------
   AutoAnimate · 列表类容器的自动进出场
   ---------------------------------------------------------
   一行 autoAnimate(el) 就给这个容器加上「子项增删 / 位移自动补动画」。
   只对带 data-aa 标记的容器生效（设置折叠体 / 逐项音效列表 / 成就 / 线索 /
   回忆 / 存档），不碰面板里那些由动效层用 GSAP 编排的节点。
   WeakSet 记住已挂载的容器，重复 mount 不会叠加。
   --------------------------------------------------------- */
const NGAA = (function (){
  let cached = null, resolved = false;
  const mounted = (typeof WeakSet === 'function') ? new WeakSet() : null;

  function lib(){
    if (!resolved){ cached = extendLib('autoAnimate'); resolved = true; }
    return cached;
  }
  function mount(root){
    const fn = lib();
    if (!fn || !root) return;
    const hosts = root.querySelectorAll('[data-aa]');
    for (let i = 0; i < hosts.length; i++){
      const el = hosts[i];
      if (mounted){
        if (mounted.has(el)) continue;
        mounted.add(el);
      }
      try { fn(el); } catch (e) {}
    }
  }
  return { mount: mount, has: function (){ return !!lib(); } };
})();

/* ---------------------------------------------------------
   anime.js · 主界面 dock 的微交互（hover 弹 / 按下压）
   ---------------------------------------------------------
   全局委托一次，标题重绘不用重新绑。anime 的 spring 缓动比 CSS 过渡更有弹性；
   库缺失时这里直接 return，CSS 的 :hover 上浮照旧，行为一点不变。
   --------------------------------------------------------- */
function initExtendMicro(){
  const anime = extendLib('anime');
  if (!anime) return;
  if (isTouchDevice()) return;                 // 触摸设备没有 hover，别留下压着不放的状态
  /* anime 在位时由它独占 transform：CSS 那条 .35s transform 过渡会让两套插值互相拖 */
  document.documentElement.classList.add('ng-anime');

  const SEL = '.dock-btn';
  const pick = function (e){
    const t = e.target;
    return (t && t.closest) ? t.closest(SEL) : null;
  };
  const play = function (el, vars){
    if (!el) return;
    try { anime.remove(el); anime(Object.assign({ targets: el }, vars)); } catch (e) {}
  };

  document.addEventListener('pointerover', function (e){
    const el = pick(e);
    if (!el || el.__ngHover) return;
    el.__ngHover = 1;
    play(el, { translateY: -3, scale: 1.06, duration: 520, easing: 'spring(1, 90, 14, 0)' });
  }, true);
  document.addEventListener('pointerout', function (e){
    const el = pick(e);
    if (!el) return;
    el.__ngHover = 0;
    play(el, { translateY: 0, scale: 1, duration: 420, easing: 'spring(1, 90, 16, 0)' });
  }, true);
  document.addEventListener('pointerdown', function (e){
    const el = pick(e);
    if (!el) return;
    play(el, { translateY: 0, scale: 0.94, duration: 160, easing: 'easeOutQuad' });
  }, true);
  document.addEventListener('pointerup', function (e){
    const el = pick(e);
    if (!el) return;
    play(el, { translateY: -3, scale: 1.02, duration: 320, easing: 'spring(1, 90, 14, 0)' });
  }, true);
}


/* =========================================================
   v2.0 · 启动动画层（splash）—— 实现搬到 js/splash.js
   ---------------------------------------------------------
   这里只留「判定 / 让位 / 接线」三件事，动画本身不再塞在引擎里：

     shouldPlaySplash()   冷启动 + 不减弱动态 + 落在标题屏，才播；
                          同一次会话里返回标题不再播（sessionStorage 打标）。
     splashHold           在 boot() 里、render() 之前置 true：
                          主界面照常在底层渲染好，但标题入场时间线不跑。
     startSplash()        调 NGSplash.play()，把标题 / 副标题 / 标语 /
                          声效开关 / 退场回调接上去。
     releaseSplashHold()  退场光束亮起时摘掉让位标记 → 主界面入场动画起跑。

   开屏的灵魂部件（星尘 / 声波 / 提灯 / 低语 / 门缝透光）全部在
   js/splash.js + css/splash.css，这里一行动画都不写。
   ========================================================= */
const SPLASH_KEY = 'ng.splash';

let splashHold  = false;   // 本次冷启动由 splash 接管标题入场
let splashToken = 0;       // 防重入：只赢一次

/* 减少动态：动效层给了权威答案就用它，否则自己问一次媒体查询 */
function splashReduced(){ return motionReduced(); }

/* 冷启动 + 本次会话没播过 + 落在标题屏，才播 */
/* 用户是否已经动过手（点过 / 按过键）：公告之类的「打扰」只在没动手时弹 */
let userTouched = false;
function markTouched(){
  if (userTouched) return;
  userTouched = true;
  window.removeEventListener('pointerdown', markTouched, true);
  window.removeEventListener('keydown', markTouched, true);
}
window.addEventListener('pointerdown', markTouched, true);
window.addEventListener('keydown', markTouched, true);

function shouldPlaySplash(){
  if (splashReduced()) return false;
  try { if (sessionStorage.getItem(SPLASH_KEY)) return false; } catch (e){ return false; }
  return view === 'title';
}

/* 摘让位标记：主界面自己的入场（CSS 或 GSAP 时间线）从这一刻起才跑 */
function releaseSplashHold(){
  if (!splashHold) return;
  splashHold = false;
  document.documentElement.classList.remove('splash-hold');
}

/* 诊断中心 / 自动化自查的只读探针 */
window.NGSplashProbe = {
  active:  function (){ return !!(window.NGSplash && NGSplash.active()); },
  hold:    function (){ return splashHold; },
  words:   function (){ return (window.NGSplash && NGSplash.words) ? NGSplash.words() : 0; },
  /* v4.5：开屏两版随机，诊断中心要能看出这一屏是哪一版 */
  variant: function (){ return (window.NGSplash && NGSplash.variant) ? NGSplash.variant() : null; }
};

function startSplash(){
  const token = ++splashToken;
  const meta  = CFG.meta || {};

  if (!window.NGSplash || typeof NGSplash.play !== 'function'){
    /* 脚本没加载（被删 / 路径错）：不让用户卡在一屏黑里，直接进标题 */
    releaseSplashHold();
    MO.enterApp('title', app);
    return;
  }

  const soundOn = !(S && S.settings && S.settings.sfx === false);

  const started = NGSplash.play({
    title:     meta.title || '夜莺',
    subtitle:  meta.subtitleEn || 'N I G H T I N G A L E',
    tagline:   meta.splashTagline || '在所有人都睡着的时辰，故事才刚刚开始。',
    hint:      '移动光标 · 照亮夜色',
    cornerBL:  ['夜　莺', '一 部 文 字 游 戏'],
    cornerTR:  ['VOL. 0', 'PROLOGUE'],
    soundOn:   soundOn,

    /* 声 · 开 / 关：与设置面板同源（settings.sfx），一次改两处状态 */
    onToggleSound: function (next){
      if (!S || !S.settings) return;
      S.settings.sfx = !!next;
      save();
      syncSfx();
      if (next && typeof sfx === 'function') sfx('memory');
    },

    /* 光铺满屏幕的那一刻：摘让位 + 起主界面入场 */
    onEnter: function (){
      if (token !== splashToken) return;
      try { sessionStorage.setItem(SPLASH_KEY, '1'); } catch (e){}
      releaseSplashHold();
      MO.enterApp('title', app);
    }
  });

  if (started === false){
    /* 减少动态：splash 不播，直接落回标题 */
    releaseSplashHold();
    MO.enterApp('title', app);
  }
}

/* =========================================================
   v2.0 · 沉浸阅读 + 提灯
   ---------------------------------------------------------
   为什么做这个：
     开屏那一幕最打动人的地方，是「只有被灯照到的地方才亮」。
     进了正文，这盏灯就消失了 —— 玩家面对的是一整屏均匀的暗。
     这里把它接回来：沉浸模式下，一盏暖光跟着指针在页面上走，
     照到的地方浮现浮尘，文字仍然是最高层、始终清晰。

   约束：
     · 只改 transform / opacity，一个合成层；rAF 在关闭时立刻 cancel
     · 触摸设备 / 关闭动效：不跟手，改为一团静止的光（同样好看）
     · 状态挂在 .game-screen.is-immersive 上，退出即清空
   ========================================================= */
const NGImm = (function (){
  const state = { active: false, lamp: true, raf: 0, lastT: 0, lastMove: -1e9, moved: false };
  const cur = { x: 0, y: 0 };
  const tgt = { x: 0, y: 0 };
  let lampEl = null, veilEl = null, exitEl = null, peekT = 0;

  function ensure(){
    lampEl = lampEl || document.getElementById('ngLamp');
    veilEl = veilEl || document.getElementById('ngImmVeil');
    exitEl = exitEl || document.getElementById('ngImmExit');
    /* v4.2 · BUG-IMM-02：以前把绑定写在 DOMContentLoaded 里，但这个脚本是由
       js/boot/loader.js 动态插 <script> 注入的 —— 那时 DOMContentLoaded 早就走了，
       回调永远不会执行，于是 #ngImmExit 从头到尾没有 click 监听：
       沉浸一开，HUD 淡出（pointer-events:none），唯一的出口是一枚「点了没反应」
       的按钮，玩家就被锁死在沉浸里。改成「拿到元素就绑」，与加载时机无关。 */
    bindExit();
    return !!(lampEl && veilEl);
  }

  function bindExit(){
    if (!exitEl || exitEl.__ngExitBound) return;
    exitEl.__ngExitBound = true;
    exitEl.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); set(false);
    });
  }

  function reduced(){ return !!(window.NGMotion && NGMotion.reduce); }
  function lampWanted(){ return !!(S && S.settings && S.settings.lamp !== false); }

  /* 指针：更新目标点；顶部 64px 视为「想退出」，把退出按钮浮出来 */
  function onMove(e){
    tgt.x = e.clientX; tgt.y = e.clientY;
    state.lastMove = performance.now();
    state.moved = true;
    if (e.clientY < 64 && state.active){
      document.body.classList.add('ng-imm-peek');
      clearTimeout(peekT);
      peekT = setTimeout(function () { document.body.classList.remove('ng-imm-peek'); }, 1800);
    }
  }

  function targetAt(t){
    if (state.moved && performance.now() - state.lastMove < 2800){
      return { x: tgt.x, y: tgt.y };
    }
    /* 静止 2.8s / 触摸设备：像开屏那样自己巡游，但幅度更小，不抢注意力 */
    const w = window.innerWidth, h = window.innerHeight;
    return {
      x: w * 0.5 + Math.sin(t * 0.00017) * w * 0.17 + Math.sin(t * 0.000061 + 1.7) * w * 0.05,
      y: h * 0.46 + Math.cos(t * 0.00013 + 0.6) * h * 0.12
    };
  }

  function frame(t){
    if (!state.active) return;
    state.raf = requestAnimationFrame(frame);
    const dt = Math.min(48, t - (state.lastT || t));
    state.lastT = t;
    const g = targetAt(t);
    const k = Math.min(1 - Math.pow(0.0016, dt / 1000), 0.16);
    cur.x += (g.x - cur.x) * k;
    cur.y += (g.y - cur.y) * k;
    lampEl.style.transform = 'translate3d(' + cur.x.toFixed(1) + 'px,' + cur.y.toFixed(1) + 'px,0)';
  }

  function startLamp(){
    if (!ensure()) return;
    /* BUG-IMM-01：提灯开关已关时不能只早退 —— 必须显式收光停车，
       否则 #ngLamp 的 'on' 类（opacity:1）残留，沉浸中关开关灯一直亮着 */
    if (!lampWanted()) { stopLamp(); return; }
    lampEl.style.display = '';
    if (reduced()){
      /* 关闭动效：一团静止的光落在正文中央 */
      lampEl.style.transform = 'translate3d(' + (window.innerWidth / 2) + 'px,' + (window.innerHeight * 0.46) + 'px,0)';
      lampEl.classList.add('on');
      return;
    }
    if (state.raf) return;
    cur.x = tgt.x = window.innerWidth / 2;
    cur.y = tgt.y = window.innerHeight * 0.46;
    state.lastT = 0;
    lampEl.classList.add('on');
    state.raf = requestAnimationFrame(frame);
  }

  function stopLamp(){
    if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
    if (lampEl) lampEl.classList.remove('on');
  }

  /* 把设置同步到当前屏幕（render 之后调用） */
  function sync(){
    if (!ensure()) return;
    const scr = document.querySelector('.game-screen');
    const on = !!(S && S.settings && S.settings.immersive) && !!scr;
    state.active = on;
    if (!scr) {
      stopLamp();
      document.body.classList.remove('ng-immersive');
      if (veilEl) veilEl.classList.remove('on');
      if (exitEl) exitEl.classList.remove('on');
      return;
    }
    scr.classList.toggle('is-immersive', on);
    document.body.classList.toggle('ng-immersive', on);
    veilEl.classList.toggle('on', on);
    if (exitEl) exitEl.classList.toggle('on', on);
    /* BUG-IMM-01：灯要亮需同时满足「沉浸中」+「提灯开关未关」，
       否则走 stopLamp() 收光 —— 只判 on 会让关开关后 'on' 类残留 */
    if (on && lampWanted()) startLamp(); else stopLamp();
  }

  /* 玩家主动切换 */
  function set(on, opts){
    if (!S || !S.settings) return;
    S.settings.immersive = !!on;
    save();
    sync();
    /* v2.2：沉浸时自动阅读让位（先让玩家自己看），退出沉浸后按剩余时间续上 */
    try { NGAuto.sync(); } catch(e){}
    if (!(opts && opts.quiet)){
      showToast(on ? '沉浸阅读 · 开' : '沉浸阅读 · 关', on ? '☾' : '✕');
    }
    if (on){
      showToast('提灯照字 · H 退出', '✦');
      sfx('panelOpen');
    } else {
      sfx('panelClose');
    }
  }

  function toggle(){ set(!(S && S.settings && S.settings.immersive)); }

  document.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', function () {
    if (state.active && reduced()) startLamp();
  });
  /* v4.2：DOM 已经解析完（脚本是后注入的）就立刻绑一次；
     还在解析就等 DOMContentLoaded —— 两条路都能绑上，幂等 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensure);
  } else {
    ensure();
  }

  return { sync: sync, set: set, toggle: toggle, isOn: function () { return state.active; } };
})();
/* v4.2 · BUG-IMM-03：NGImm 是顶层 const，不会自动成为 window 属性。
   自动阅读里那句 `window.NGImm && NGImm.isOn()` 因此永远短路成 false ——
   沉浸时自动阅读**根本没让位**，玩家还在看字，它就按停留时间把剧情翻过去了
   （表现就是「点了选项没反应 / 剧情自己往前跑」）。
   这里按 window.NGLenis / window.NGSfx 的同规格补挂一个只读探针。 */
try { window.NGImm = NGImm; } catch (e) {}

/* =========================================================
   启动
   ========================================================= */
async function boot(){
  const loadingEl = document.getElementById('loading');
  const loadingText = document.getElementById('loadingText');

  /* v3.1：加载页开始念那几句短话（摘屏时会自己停） */
  startLoadingWhispers();

  await new Promise(r => {
    if (window.NIGHTINGALE_CONFIG) return r();
    let tries = 0;
    const t = setInterval(() => {
      tries++;
      if (window.NIGHTINGALE_CONFIG || tries > 100){ clearInterval(t); r(); }
    }, 30);
  });

  if (!window.NIGHTINGALE_CONFIG){
    loadingText.innerHTML = `
      <div class="error-box">
        <h3>故 事 文 件 未 找 到</h3>
        <p>请确认 <code>nightingale.config.js</code> 与此 HTML 文件位于同一目录。</p>
        <p style="padding-left:12px">
          ├── nightingale.html<br>
          ├── nightingale.config.js<br>
          ├── story1.js（可选）<br>
          └── story2.js（可选）
        </p>
        <p style="margin-top:18px;color:#6a6678">
          提示：请通过本地服务器打开，例如 <code>python3 -m http.server 8080</code>，
          然后访问 <code>http://localhost:8080/nightingale.html</code>。
        </p>
      </div>`;
    return;
  }

  /* v4.4：语言层先过一遍 —— 英文版在这里把 meta / nights / nodes 换成英文，
     中文版原样返回（localizeMain 内部按 __ngLocale 判重，不会重复克隆） */
  const rawMainCfg = window.NGI18N ? NGI18N.localizeMain(window.NIGHTINGALE_CONFIG) : window.NIGHTINGALE_CONFIG;
  CFG = mergeThemePack(rawMainCfg);                  // 引擎主题包对所有故事生效
  initialCFG = CFG;

  const initScript = document.querySelector('script[data-story-file]');
  currentStoryFile = (initScript && initScript.dataset.storyFile) || DEFAULT_STORY;
  CFG.__file = currentStoryFile;

  document.title = CFG.meta.title + ' · ' + (CFG.meta.tagline || '');

  /* ---------------------------------------------------------
     v1.8 三段式启动
       ① 读清单（静态已注入 → 0ms）
       ② 逐条加载 + 序号续探
       ③ 旧槽位 id 一次性迁移
     --------------------------------------------------------- */
  setLoadingText('正 在 读 取 清 单');
  const resolved = await resolveStorySlots();
  SAVE_SLOTS  = resolved.memory;
  STORY_SLOTS = resolved.archive;

  /* ③ 迁移：旧 id（含目录哈希）→ 新 id（basename 哈希）· 幂等 */
  let migrateResult = null;
  try { migrateResult = await migrateSlotIds(resolved.all); }
  catch(e){ migrateResult = { ok: false, reason: 'exception' }; }
  if (migrateResult && !migrateResult.skipped && migrateResult.mapped){
    if (window.NGTrace){
      NGTrace.log('migrate/v18', { 迁移条数: migrateResult.mapped, 失败: migrateResult.failed || [] });
    }
  }

  /* ④ 兜底：一个都没有 → 沿用 v1.7 的错误页，补一句 scan.py 提示 */
  if (!SAVE_SLOTS.some(s => s.status === 'ok')){
    loadingText.innerHTML = `
      <div class="error-box">
        <h3>没 有 可 用 的 故 事</h3>
        <p>请确认 <code>nightingale.config.js</code> 与此 HTML 位于同一目录。</p>
        <p style="margin-top:12px;color:#6a6678">
          记忆文件请放进 <code>memory/</code>，故事文件放进 <code>archive/</code>；
          或者运行 <code>python3 tools/scan.py</code> 重新生成清单。
        </p>
        ${SAVE_SLOTS.length ? '<p style="margin-top:12px;color:#8a7a5a">已发现的失败项：'
            + SAVE_SLOTS.map(s => s.entryFile || s.storyFile).join('、') + '</p>' : ''}
      </div>`;
    return;
  }

  // 决定当前槽位（迁移已把指针改成新 id；仍校验一次状态）
  let savedSlot = null;
  try { savedSlot = localStorage.getItem(CURRENT_SLOT_KEY); } catch(e){}
  const savedTarget = savedSlot ? findSlot(savedSlot) : null;
  if (savedTarget && savedTarget.status === 'ok'){
    currentSlotId = savedSlot;
  } else {
    currentSlotId = (SAVE_SLOTS.find(s => s.status === 'ok') || SAVE_SLOTS[0]).id;
  }

  await switchSlot(currentSlotId, { silent: true });

  /* v1.9c · 启动动画判定：必须在 render() 之前定 ——
     要播的话，render 里的标题入场时间线要让位给 splash（splashHold） */
  if (shouldPlaySplash()) splashHold = true;

  /* 加载屏：splash 在播时它马上会被整层盖住 → 直接摘除，别让两个淡出叠在一起；
     否则照旧淡出交给动效层（有 GSAP 时是时间线；没有则回落到 CSS 的 transition） */
  stopLoadingWhispers();
  if (splashHold){
    /* v4.9 · 这里原来是 loadingEl.remove()，紧接着才 render() + startSplash()。
       中间那一帧屏幕上是**已经画好的标题屏**（亮青底），在慢设备上能停 2~4 帧 ——
       这就是「开屏先闪一下亮色，再进开屏动画」的来源。
       现在把加载页留到开屏确实盖住之后再淡走：它 z-index 200，开屏 260，
       开屏一挂上就把它遮住了，玩家看不到这一层还在。 */
    setTimeout(function (){ loadingEl.classList.add('hide'); }, 420);
    setTimeout(function (){ if (loadingEl && loadingEl.parentNode) loadingEl.remove(); }, 1700);
  } else if (window.NGMotion && window.NGMotion.gsap){
    loadingEl.style.pointerEvents = 'none';
    MO.fadeOut(loadingEl, 0.75, () => loadingEl.remove());
  } else {
    loadingEl.classList.add('hide');
    setTimeout(() => loadingEl.remove(), 900);
  }

  checkNightUnlocks();
  checkAchievements();
  updateClock();
  setInterval(() => { updateClock(); statTimeTick(); }, 1000);   // v1.8：顺带记前台阅读时长

  /* v1.9d：三个外部动效库的接入点 ——
     · initExtendMicro() 挂 dock 微交互（anime；库不在位直接 return）
     · 切后台 / 回前台：Lenis 的惯性滚动跟着停 / 起（document.hidden 时不空转） */
  initExtendMicro();
  document.addEventListener('visibilitychange', function (){
    NGLenis.onHidden(document.hidden);
  });

  /* v3.0：面板层（js/panels/*）从 boot 一开始就在并行加载。
     画第一屏之前等它到位 —— 通常这时候它早就好了（它只有引擎的四分之一），
     所以这一步几乎不花时间；真等到了，也不会出现「标题出来了、点设置没反应」。 */
  if (window.NGLoader && NGLoader.readyPromise){
    try { await NGLoader.readyPromise('ui'); } catch (e){}
  }

  render();

  /* v1.9c：主界面已在底层渲染好，现在把启动动画盖上去；
     播完（或被跳过）→ 淡出的那一刻才调 MO.enterApp('title') */
  if (splashHold){
    startSplash();
  } else {
    /* 这次不播（同一会话已播过 / 减少动态 / 不在标题屏）：
       那一层 hidden 的 #splash 留着没有任何用，直接从 DOM 摘掉，不留死节点 */
    const sp = document.getElementById('splash');
    if (sp && sp.parentNode) sp.parentNode.removeChild(sp);
  }

  /* v5.3 · 首次打开：激活引导（只此一次）
     ---------------------------------------------------------
     等开屏让位、标题站住之后再进来 —— 顺序是「开屏 → 标题 → 引导」，
     玩家先看到这游戏长什么样，再决定要不要调它。
     引导会自己判断要不要出现：localStorage 有标记、或存档里已经有
     阅读记录的（更新上来的老玩家），都直接跳过。 */
  const obPending = !!(window.NGOnboard && NGOnboard.shouldShow());
  if (obPending){
    var obFired = false, obTimer = 0;
    const enterOnboard = function (){
      if (obFired) return;
      obFired = true;
      clearInterval(obTimer);
      /* 兜底触发时开屏可能还卡着（异常环境 / 被拦），主动跳过它，
         别让开屏与引导两个全屏层叠在一起。正常路径下 splashHold 已释放，
         这里什么也不做。 */
      if (window.NGSplashProbe && NGSplashProbe.hold() && window.NGSplash && NGSplash.skip){
        try { NGSplash.skip(); } catch (e) {}
      }
      setTimeout(function (){
        if (NGOnboard.open()) return;
        if (typeof panel !== 'undefined' && panel && typeof closePanel === 'function') {
          try { closePanel(); } catch (e) {}
        }
        NGOnboard.show();
      }, splashHold ? 650 : 350);
    };
    if (splashHold){
      obTimer = setInterval(function (){
        if (!splashHold) enterOnboard();
      }, 220);
      /* 开屏异常卡住时的兜底：最多等 10s 也要让首次引导出现 */
      setTimeout(enterOnboard, 10000);
    } else {
      setTimeout(enterOnboard, 500);
    }
  }

  // 首次打开直接弹公告（在点「开始」之前），读过一次之后不再弹
  // v1.9d：公告一律延后到启动动画结束之后 ——
  //   启动动画可能是 3s 被点掉，也可能是 9s 兜底走完，所以这里轮询等它让位，
  //   而不是押一个固定延迟（押固定值会在 9s 兜底那一路漏掉公告）
  if (!noticeSeen() && !obPending && !(window.NGOnboard && NGOnboard.open())){
    const fireNotice = function (){
      if (!noticeSeen() && !splashHold && !document.querySelector('.ngv16-whatsnew')) showNotice();
    };
    /* v2.0：公告再往后让一让 ——
       开屏退场是「推门 + 一道光」，标题屏还要 2.4s 才落定；
       原来 950ms 就弹，等于把刚揭幕的标题屏一把盖住。
       现在等标题自己站住（3.4s）再说，而且只在用户没动手时弹。 */
    if (splashHold){
      const waitT = setInterval(function (){
        if (!splashHold){
          clearInterval(waitT);
          setTimeout(function (){ if (!userTouched) fireNotice(); }, 3400);
        }
      }, 300);
    } else {
      setTimeout(function (){ if (!userTouched) fireNotice(); }, 2200);
    }
  }

  /* v16 · 内嵌于开始画面的一次性更新提示（仅首次打开显示，关闭后永久不再显示） */
  if (typeof showWhatsNewV16 === 'function' && !whatsNewV16Seen()){
    var v16Checks = 0;
    var v16Poll = setInterval(function (){
      v16Checks++;
      if (whatsNewV16Seen() || v16Checks > 600){ clearInterval(v16Poll); return; }
      if (view !== 'title' || splashHold || panel) return;
      if (window.NGOnboard && ((NGOnboard.open && NGOnboard.open()) || (NGOnboard.shouldShow && NGOnboard.shouldShow()))) return;
      if (document.querySelector('.notice-panel')) return;
      clearInterval(v16Poll);
      setTimeout(function (){
        if (view === 'title' && !splashHold && !panel && !whatsNewV16Seen()
            && !(window.NGOnboard && ((NGOnboard.open && NGOnboard.open()) || (NGOnboard.shouldShow && NGOnboard.shouldShow())))
            && !document.querySelector('.notice-panel')){
          showWhatsNewV16(false);
        }
      }, 650);
    }, 300);
  }
}

/* =========================================================
   状态初始化
   ========================================================= */
function freshState(){
  const ids   = (CFG.nights || []).map(n => n.id);
  const first = ids[0] || null;
  return {
    currentNight: first,
    nights: {},
    seenMemories: [],
    achievements: [],
    unlockedNights: first ? [first] : [],
    settings: {
      baseDelay: (CFG.settings && CFG.settings.typewriter && CFG.settings.typewriter.baseDelay) || 45,
      typingPreset: 'standard',
      themeId: CFG.defaultTheme || 'default',
      vibrate: true,
      vibrateStyle: 'tap',
      tts: false,
      ttsRate: 1.0,          // v1.8：朗读语速（0.8 / 1.0 / 1.2）
      ttsMuteType: true,     // v1.8：朗读时静音打字音
      autoAdvance: false,   // 自动前进：只在「只有一个去处」时自动走
      /* v2.2：自动阅读三档（慢 / 中 / 快）+ 护眼暖光（关 / 暖 / 深暖） */
      autoSpeed: 'mid',     // 停留速度档位，见 AUTO_SPEED
      warmFilter: 'off',    // 护眼暖光；默认关 = 与 v2.1 观感完全一致
      sfx: true,            // 音效：默认开（音色 / 音量可在设置里调）
      sfxVolume: 0.8,       // 音效音量 0–1
      /* —— 音效 v1.6（老存档由 ensureState 补齐，这里给新存档写默认值）—— */
      sfxPack: 'piano',     // 音效方案 id（v3.0 默认「钢琴」；见 js/sfx-presets.js）
      sfxPackV: 3,          // 方案换代标记（老存档迁移一次）
      space: 'stereo',      // v3.8 · 空间感：off / stereo / wide
      sfxTone: {},          // 逐项音色覆盖：{ 事件名: 音色名 | 'off' }
      sfxGain: {},          // 逐项音量覆盖：{ 事件名: 0–1 }
      /* v7.0 · 读心模式：默认关（尊重隐私，也为低端机省电）。
         开启后只读交互行为，不读文字、不联网；落点见 14-events.js。 */
      mindRead: false,
      /* v7.7：实验功能一律默认关 —— 想用的人自己去设置里开。
         阅读节奏会改打字快慢、结局回声会往结局页多写一段，
         默认开着等于替玩家做了决定。 */
      paceAdapt: false,
      /* v7.2 · 结局回声：纯本地、不涉隐私，但同样默认关。 */
      endingEcho: false,
      llmOn: false,
      bgmOn: true,          // 背景音乐开关
      ambient: 'off',       // v5.1 · 环境音景：off / rain / wind / night
      ambientVolume: 0.45,  // v5.1 · 环境音独立音量
      /* bgmVolume 故意不写：留空 = 跟随 sfxVolume（与 v1.5 行为一致，
         玩家在设置里拖过「背景音乐」滑杆之后才会写进去） */
      bgOff: [],            // 光影：玩家关掉的光效层
      bgIntensity: 1,       // 光影：整体浓淡
      choiceStyle: 'classic', // v3.1：选项外观（见 css/choices.css）
      rereadFx: true,       // v1.9：记忆褪色（重读时字变重 / 标点先消失）默认开
      smoothScroll: true,   // v1.9d：正文平滑滚动（Lenis）；关掉即回到原生滚动
      /* v2.0：沉浸阅读 + 提灯 */
      immersive: false,     // 隐藏 HUD、只留正文与一盏灯
      lamp: true            // 沉浸模式里的提灯（跟随指针）
    },
    _log: [],               // 回看：读过的段落
    _memoryAt: {},          // 回忆：结局首次点亮的时间
    /* v1.9：重读计数 { '夜id/节点id': 次数 }（旧存档由 ensureState 补齐） */
    readCount: {},
    /* v1.8：成就时间线（只加不改 · 旧存档由 ensureState 补齐） */
    stats: freshStats(),    // v1.8：阅读统计（手记）
    achievementAt: {},      // { 成就 id: 解锁时间戳 }
    achievementNew: [],     // 本次会话新解锁的 id（打开成就页 800ms 后清空）
    _lastSave: Date.now()
  };
}

function freshNight(nightId){
  return { node:null, clues:[], visited:{}, flags:{}, memory:0, bond:0, hotUsed:{} };
}

function currentNightCfg(){
  return CFG.nights.find(n => n.id === S.currentNight) || CFG.nights[0];
}
function currentNightState(){
    // 补齐旧存档缺失的字段
  const base = freshNight(S.currentNight);
  const cur  = S.nights[S.currentNight];
  S.nights[S.currentNight] = cur ? Object.assign(base, cur) : base;
  return S.nights[S.currentNight];
}

/* =========================================================
   条件求值
   ========================================================= */
function evalWhen(when, ctx){
  if (!when) return true;
  const { S: s } = ctx;
  if (when.memoryMin !== undefined && s.memory < when.memoryMin) return false;
  if (when.memoryMax !== undefined && s.memory > when.memoryMax) return false;
  if (when.bondMin   !== undefined && s.bond   < when.bondMin)   return false;
  if (when.bondMax   !== undefined && s.bond   > when.bondMax)   return false;
  if (when.hasClues  && !when.hasClues.every(c => s.clues.includes(c))) return false;
  if (when.noClues   && when.noClues.some(c => s.clues.includes(c)))   return false;
  if (when.flags     && !when.flags.every(f => s.flags[f]))  return false;
  if (when.noFlags   && when.noFlags.some(f => s.flags[f]))  return false;
  if (when.visitsMin){
    for (const [k, v] of Object.entries(when.visitsMin)){
      if ((s.visited[k] || 0) < v) return false;
    }
  }
  if (when.visitsMax){
    for (const [k, v] of Object.entries(when.visitsMax)){
      if ((s.visited[k] || 0) > v) return false;
    }
  }
  /* v11.3 · 时间在场：现在几点，故事知道。
     写法 when:{ hourIn:[23,0,1,2] } 或 when:{ hourIn:[[23,3]] }（区间，含两端） */
  if (when.hourIn){
    const hr = (NG_HOUR_OVERRIDE != null) ? NG_HOUR_OVERRIDE : new Date().getHours();
    const hit = when.hourIn.some(r => Array.isArray(r) ? (hr >= r[0] && hr <= r[1]) : hr === r);
    if (!hit) return false;
  }
  /* v11.3 · 身上带着的东西（跨篇）：S.carry 里有没有这个 id */
  if (when.carry && !when.carry.every(k => ((S && S.carry) || []).some(x => x.id === k))) return false;
  /* v11.6 · 表：还剩多少 */
  if (when.meterMin !== undefined){
    const mv = meterNow(s);
    if (mv == null || mv < when.meterMin) return false;
  }
  if (when.meterMax !== undefined){
    const mv2 = meterNow(s);
    if (mv2 == null || mv2 > when.meterMax) return false;
  }

  /* v11.3 · 已经忘掉的东西：忘掉的线索，判断和「没拿到」一样 */
  if (when.forgot && !when.forgot.every(k => ((s.forgot) || []).includes(k))) return false;

  if (when.hasMemory    && !S.seenMemories.includes(when.hasMemory)) return false;
  if (when.hasMemoryAll && !when.hasMemoryAll.every(id => S.seenMemories.includes(id))) return false;
  return true;
}

/* =========================================================
   节点解析
   ========================================================= */
/* =========================================================
   v11.0 · 逐句演出（故事里配置 动画 / 字体 / 颜色 / 节奏）
   ---------------------------------------------------------
   以前 text 只能是字符串，或 { type, content }。现在多一层 style：

     text: [
       '普通的一句',
       { type:'echo', content:'……',
         style:{ preset:'impact', animation:'zoom-in', font:'$brush',
                 color:'$rain', fontSize:'1.28rem', delay:120, duration:900 } }
     ]

   变量写在故事顶层（不改老故事，不写就用内置默认）：

     styleTokens: {
       colors: { rain:'#91c7d4', hospital:'#b8d9cf' },
       fonts:  { kai:'NG kai', brush:'NG brush' },
       presets:{ 'hospital-memory': { animation:'blur-in', font:'$fang',
                                      color:'$hospital', duration:1200 } }
     }

   查找顺序：句内 style → 指定 preset → type 默认 preset → 引擎缺省。
   任何一个值不认识就只是「这一项不生效」，绝不抛错、绝不吞掉正文。
   ========================================================= */

/* 动画白名单：全部只动 transform / opacity / filter，不触发重排 */
var NG_ANIMS = {
  /* 入场：文字「出现」的方式。只动 transform / opacity / filter */
  'none':1, 'fade-in':1, 'fade-up':1, 'blur-in':1, 'dissolve':1,
  'rise':1, 'slide-left':1, 'slide-right':1, 'slide-up':1,
  'zoom-in':1, 'zoom-out':1, 'ink':1, 'lantern':1, 'ripple':1,
  'dim-in':1, 'spin-in':1, 'float':1,
  /* typewriter 这个名字留着（老规范在用），但正文本来就是逐字打出来的，
     这里退化成一次淡入，不再重复做「一个字一个字出现」的假动作 */
  'typewriter':1
};

/* 强调：句子打完之后才播一次。用来「抖一下 / 亮一下 / 跳一下」，
   不是入场 —— 一开始就抖会打断阅读节奏 */
var NG_EMPHASIS = {
  'shake':1, 'flicker':1, 'heartbeat':1, 'glitch':1,
  'breathe':1, 'pulse':1, 'tremble':1, 'blink':1
};

/* 八套字体（css/fonts.css 里的族名）。$kai 只是别名 */
var NG_FONT_MAP = {
  song:'NG song', kai:'NG kai', hei:'NG hei', poster:'NG poster',
  fang:'NG fang', round:'NG round', brush:'NG brush', mono:'NG mono'
};

/* 颜色变量：默认全走主题变量，换主题时会跟着变 */
var NG_COLOR_MAP = {
  ink:'var(--ink)', dim:'var(--ink-dim)', accent:'var(--ec)', gold:'var(--gold)',
  rain:'#91c7d4', rose:'#d8a8c0', jade:'#9fd3c7', violet:'#b898c8',
  white:'#f4f1ea', amber:'#e0b070', cyan:'#8fd0e0', ash:'#a8a8b0',
  blood:'#c07878', mint:'#a8d8c0', mauve:'#c0a0c8', ember:'#d08a5a'
};

var NG_TYPE_PRESET = { p:'narration', whisper:'whisper', echo:'echo' };

var NG_PRESET_MAP = {
  narration:      { animation:'fade-up',  font:'$song',  color:'$ink' },
  whisper:        { animation:'blur-in',  font:'$kai',   color:'$dim',  letterSpacing:'.12em' },
  echo:           { animation:'slide-left', font:'$fang', color:'$accent', glow:'soft' },
  impact:         { animation:'zoom-in',  font:'$poster', color:'$gold', glow:'strong' },
  'rain-whisper': { animation:'blur-in',  font:'$kai',   color:'$rain' },
  'memory-flash': { animation:'flicker',  font:'$kai',   color:'$gold' },
  'warm-reply':   { animation:'heartbeat', font:'$round', color:'$rose' },
  alarm:          { animation:'shake',    font:'$mono',  color:'$rose' },
  terminal:       { animation:'typewriter', font:'$mono', color:'$jade' },
  letter:         { animation:'ink',      font:'$brush', color:'$ink', lineHeight:2.1 },
  dream:          { animation:'drift',    font:'$fang',  color:'$violet' },
  memory:         { animation:'blur-in',  font:'$song',  color:'$amber', glow:'soft' }
};

/* 调试用：?hour=2 把「现在几点」钉在 2 点，白天也能验深夜那句。
   只在地址栏里生效，不影响存档、不影响玩家。 */
var NG_HOUR_OVERRIDE = (function (){
  try {
    var m = /[?&]hour=(\d{1,2})/.exec(location.search || '');
    if (!m) return null;
    var h = parseInt(m[1], 10);
    return (h >= 0 && h <= 23) ? h : null;
  } catch (e){ return null; }
})();

/* =========================================================
   v11.6 · 表（meter）：氧气 / 电量 / 剩下的时间
   ---------------------------------------------------------
   故事顶层写一次：
     meter: { name:'氧气', unit:'%', start:100, min:0, max:100,
              warnAt:20, decay:1 }
   之后每个节点自动掉 decay，选项/节点可以单独 cost。
   条件写 when:{ meterMin: 40 } / meterMax: 10。
   不写 meter 的故事，这一层完全不参与，存档里也不会多一个字段。
   ========================================================= */
function meterCfg(){ return (CFG && CFG.meter) || null; }

function meterNow(ns){
  const m = meterCfg();
  if (!m || !ns) return null;
  if (typeof ns.meter !== 'number' || !isFinite(ns.meter)){
    ns.meter = (typeof m.start === 'number') ? m.start : 100;
  }
  return ns.meter;
}

function meterApply(ns, delta){
  const m = meterCfg();
  if (!m || !ns) return;
  const d = Number(delta);
  if (!isFinite(d) || !d) return;
  const cur = meterNow(ns);
  const min = (typeof m.min === 'number') ? m.min : 0;
  const max = (typeof m.max === 'number') ? m.max : Math.max((typeof m.start === 'number' ? m.start : 100), cur);
  ns.meter = Math.max(min, Math.min(max, cur + d));
}

/* 词条卡：正文里写 {{gauge}} → 悬停/点一下浮一张小卡 */
function ngEsc(s){
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ngTerm(k){
  const t = (CFG && CFG.terms && CFG.terms[k]) || null;
  if (!t) return null;
  return '<span class="ng-term" tabindex="0">' +
           '<span class="ng-term__t">' + ngEsc(t.name || k) + '</span>' +
           '<span class="ng-term__c">' + ngEsc(t.desc || '') + '</span>' +
         '</span>';
}

function ngTokens(){
  try { return (CFG && CFG.styleTokens) || {}; } catch (e){ return {}; }
}

function ngCssColor(v){
  if (typeof v !== 'string' || !v) return '';
  var tk = ngTokens().colors || {};
  if (v.charAt(0) === '$'){
    var k = v.slice(1);
    if (tk[k]) return String(tk[k]);
    return NG_COLOR_MAP[k] || '';
  }
  /* 只放行真正的颜色写法，别把任意字符串塞进 style */
  if (/^#([0-9a-f]{3,8})$/i.test(v)) return v;
  if (/^rgba?\([0-9.,%\s\/]+\)$/i.test(v)) return v;
  if (/^hsla?\([0-9.,%\s\/deg]+\)$/i.test(v)) return v;
  if (/^var\(--[a-z0-9-]+\)$/i.test(v)) return v;
  if (/^[a-z]{3,20}$/i.test(v)) return v;          /* currentColor / transparent … */
  return '';
}

function ngCssFont(v){
  if (typeof v !== 'string' || !v) return '';
  var tk = ngTokens().fonts || {};
  if (v.charAt(0) === '$'){
    var k = v.slice(1);
    var fam = tk[k] || NG_FONT_MAP[k];
    if (!fam) return '';
    /* 族名可能带空格（NG kai），必须加引号，否则 font-family 解析失败 */
    return /\s/.test(fam) ? '"' + fam + '"' : fam;
  }
  if (/^[a-z0-9 \-,"']+$/i.test(v)) return v;
  return '';
}

function ngMs(v, def, max){
  var n = Number(v);
  if (!isFinite(n) || n < 0) return def;
  return Math.min(Math.round(n), max);
}

function ngEase(v){
  if (typeof v !== 'string' || !v) return '';
  if (/^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)$/.test(v)) return v;
  if (/^cubic-bezier\([0-9.,\-\s]+\)$/.test(v)) return v;
  return '';
}

function ngCssLen(v, allowEm){
  if (typeof v === 'number' && isFinite(v)) return v + 'px';
  if (typeof v !== 'string') return '';
  if (/^[0-9.]+(px|rem|em|%|vw|vh)$/.test(v)) return v;
  if (allowEm && /^[0-9.]+$/.test(v)) return v;
  return '';
}

/* 把一句的 style 解析成 { cls, vars } —— 认不出的字段直接丢掉 */
function ngStyle(type, style, raw){
  var tk = ngTokens();
  var presets = Object.assign({}, NG_PRESET_MAP, tk.presets || {});
  var base = raw ? {} : (presets[NG_TYPE_PRESET[type] || 'narration'] || {});
  var named = (style && style.preset && presets[style.preset]) ? presets[style.preset] : null;
  var s = Object.assign({}, base, named || {}, style || {});

  var cls = [];
  var anim = (typeof s.animation === 'string' && (NG_ANIMS[s.animation] || NG_EMPHASIS[s.animation])) ? s.animation : 'fade-up';
  /* 入场和强调分两套 class：em- 的那批要等句子打完才放行（见 04-reading.css 的 ng-go） */
  cls.push((NG_EMPHASIS[anim] ? 'ng-em-' : 'ng-an-') + anim);

  var vars = [];
  var f = ngCssFont(s.font);            if (f) vars.push('--ng-f:' + f);
  var c = ngCssColor(s.color);          if (c) vars.push('--ng-c:' + c);
  var fs = ngCssLen(s.fontSize);        if (fs) vars.push('--ng-fs:' + fs);
  if (s.fontWeight != null){
    var fw = Math.max(100, Math.min(900, Math.round(Number(s.fontWeight) / 100) * 100));
    if (isFinite(fw)) vars.push('--ng-fw:' + fw);
  }
  if (s.fontStyle === 'italic' || s.fontStyle === 'normal') vars.push('--ng-fst:' + s.fontStyle);
  var ls = ngCssLen(s.letterSpacing, true); if (ls) vars.push('--ng-ls:' + ls);
  if (s.lineHeight != null){
    var lh = Number(s.lineHeight);
    if (isFinite(lh) && lh >= 1 && lh <= 3) vars.push('--ng-lh:' + lh.toFixed(2));
  }
  vars.push('--ng-d:' + ngMs(s.duration, 620, 4000) + 'ms');
  vars.push('--ng-de:' + ngMs(s.delay, 0, 3000) + 'ms');
  var ez = ngEase(s.easing); if (ez) vars.push('--ng-e:' + ez);

  if (s.glow === 'soft' || s.glow === 'strong') cls.push('ng-gl-' + s.glow);
  if (s.align === 'center' || s.align === 'right' || s.align === 'left') cls.push('ng-al-' + s.align);

  return { cls: cls.join(' '), vars: vars.join(';') };
}

/* v11.3 · 正文里的线索占位：写 [[ring]]，拿到就是「一枚戒指」，
   忘掉 / 没拿到就是一块 ███ —— 句子还在，但你读不全。 */
function ngFillTokens(html, ctx){
  if (typeof html !== 'string') return html;
  let out = html;
  if (out.indexOf('{{') >= 0){
    out = out.replace(/\{\{([A-Za-z0-9_\-]+)\}\}/g, (m, k) => {
      const card = ngTerm(k);
      return card || m;
    });
  }
  if (out.indexOf('[[') < 0) return out;
  return out.replace(/\[\[([A-Za-z0-9_\-]+)\]\]/g, (m, k) => {
    const has  = ctx && ctx.S && ctx.S.clues && ctx.S.clues.includes(k);
    const name = (CFG.clues && CFG.clues[k] && CFG.clues[k].name) || '';
    if (has) return name || m;
    return '<span class="ng-blank" title="这里本来有东西">███</span>';
  });
}

/* =========================================================
   v11.4 · 自动铺满
   ---------------------------------------------------------
   不写 style 的故事也该有该有的演出。这里只做两处，克制、统一：

     ① 每个结局的**最后一句** —— 用这个结局自己的颜色，墨迹凝成字。
        它是这一夜最后一次呼吸，值得不一样。
     ② 每一夜的**第一句** —— 淡入 + 去模糊。进新的一夜，眼睛要先对焦。

   作者写了 style 的地方一律不动；这两处只在「没写」时补上。
   ========================================================= */
function ngAutoStyle(node, ctx, index, total){
  if (!node) return null;
  if (node.ending && index === total - 1){
    var mem = (CFG.memories || []).find(function (m){ return m.id === node.ending; }) || {};
    return {
      animation: 'ink',
      color: mem.color || '$amber',
      duration: 1300,
      align: 'center',
      glow: 'soft'
    };
  }
  if (ctx && ctx.night && ctx.S && ctx.night.startNode === ctx.S.node && index === 0){
    return { animation: 'blur-in', duration: 1100 };
  }
  return null;
}

function buildText(node, ctx){
  /* v11.3 · 第二遍的偏差：同一个节点，第二次走会换一套句子。
     故事侧写 again:{ 2:[...], 3:[...] }，不写就还是原来那段。 */
  const seenId = ctx && ctx.S && ctx.S.node;
  const seen   = (ctx && ctx.S && ctx.S.visited && (ctx.S.visited[seenId] || 0)) || 1;
  let lines = node.text || [];
  if (seen >= 2 && node.again){
    const v = node.again[Math.min(seen, 3)] || node.again[2];
    if (v && v.length) lines = v;
  }

  const out = [];
  for (let i = 0; i < lines.length; i++){
    const line = lines[i];
    if (typeof line === 'string'){
      const html = ngFillTokens(line, ctx);
      const auto = ngAutoStyle(node, ctx, i, lines.length);
      if (auto){
        const st = ngStyle('p', auto, true);
        out.push({ type:'p', html, cls: st.cls, vars: st.vars });
      } else {
        out.push({ type:'p', html });
      }
    } else {
      if (!evalWhen(line.when, ctx)) continue;
      const auto = line.style ? null : ngAutoStyle(node, ctx, i, lines.length);
      const st = auto ? ngStyle(line.type || 'p', auto, true) : ngStyle(line.type || 'p', line.style);
      out.push({ type: line.type || 'p', html: ngFillTokens(line.content || '', ctx), cls: st.cls, vars: st.vars });
    }
  }
  return out;
}

function buildChoices(node, ctx){
  const out = [];
  for (const c of (node.choices || [])){
    if (!evalWhen(c.when, ctx)) continue;
    const locked = c.require && !c.require.every(k => ctx.S.clues.includes(k));
    /* v11.4 · 不用作者挨个标：句子里写着「不说 / 沉默 / 什么也没说」的短选项，
       自动当成沉默选项 —— 按下去先安静 2.5 秒。作者写 silent:false 可关掉。 */
    const SILENT_RE = /什么也不说|什么也没说|没有说话|沉默|不作声|不说话|不问/;
    const autoSilent = c.silent !== false && SILENT_RE.test(c.text || '')
                       && String(c.text || '').replace(/\s/g, '').length <= 10;
    out.push({ ...c, _locked: !!locked, _silent: !!(c.silent || autoSilent) });
  }
  return out;
}

/* =========================================================
   状态跳转
   ========================================================= */
let bumpMem = false, bumpBond = false;
/* 最近一次进入结局的收获（新结局 / 新成就数）：结局页做小结用，只存内存 */
let lastEndingInfo = null;

function go(toId, choice){
  const fromNight = currentNightCfg();

  /* v4.3 · 跨卷跳转
     ---------------------------------------------------------
     一个故事的剧情是分「卷」的（CFG.nights[]），每一卷有自己的 nodes。
     卷末的选项经常直接指向下一卷的开头 —— 例如《蓝灯匣》第一卷
     n1_find / n1_observe / n1_ask / n1_leave 的出口全是 n2_touch，
     而 n2_touch 只存在于第二卷。

     旧逻辑只在当前卷里找 toId：找不到就 console.warn 然后 return。
     玩家看到的是「选项点得下去、还有钢琴音效、但剧情一动不动」，
     等于整条主线卡死在卷末（这不是个别数据写错，是引擎不支持）。

     现在：当前卷找不到 → 去同一故事的其它卷里找，命中即切卷。 */
  let night = fromNight;
  let node  = (night && night.nodes) ? night.nodes[toId] : null;
  let crossTo = null;
  if (!node){
    const list = CFG.nights || [];
    for (let i = 0; i < list.length; i++){
      const n = list[i];
      if (!n || n === night || !n.nodes || !n.nodes[toId]) continue;
      crossTo = n;
      break;
    }
    if (!crossTo){
      console.warn('[夜莺] 节点不存在：' + toId);
      /* 以前这里静默 return：按钮看着能点、点了有音效、剧情不动，
         玩家只会以为「键坏了」。现在至少说清卡在哪一条。 */
      showToast('这一条路还没有写出来 · ' + toId, '✕');
      return;
    }
    night = crossTo;
    node  = night.nodes[toId];
  }

  let ns = currentNightState();

  /* v18.0 · 静默记录当前节点驻留时长与多选分岔快照（首通不暴露，达成结局后解锁「脚印回溯」与「这一夜的潮汐」） */
  try {
    const fromId = ns && ns.node;
    const fromNode = (fromNight && fromNight.nodes && fromId) ? fromNight.nodes[fromId] : null;
    const nowTs = Date.now();
    if (fromId) {
      if (!ns.dwell || typeof ns.dwell !== 'object') ns.dwell = {};
      const sec = Math.min(90, Math.max(1, Math.round((nowTs - (window.__ngNodeEnterAt || nowTs)) / 1000)));
      ns.dwell[fromId] = sec;
      if (fromNode && Array.isArray(fromNode.choices) && fromNode.choices.length >= 2) {
        if (!ns.snaps || typeof ns.snaps !== 'object') ns.snaps = {};
        if (Object.keys(ns.snaps).length < 18 || ns.snaps[fromId]) {
          ns.snaps[fromId] = {
            node: fromId,
            clues: (ns.clues || []).slice(),
            forgot: (ns.forgot || []).slice(),
            flags: Object.assign({}, ns.flags || {}),
            memory: ns.memory || 0,
            bond: ns.bond || 0,
            asked: ns.asked || 0,
            unasked: ns.unasked || 0,
            trail: (ns.trail || []).slice(),
            visited: Object.assign({}, ns.visited || {})
          };
        }
      }
    }
    window.__ngNodeEnterAt = nowTs;
  } catch (e) {}

  /* 结算飘字：本次跳转拿到的全部东西，render 之后在 HUD 下方浮一条 */
  const gains = [];
  const clueName = k => ((CFG.clues || {})[k] || {}).name || '线索';
  const addClue = k => {
    if (!k || ns.clues.includes(k)) return;
    ns.clues.push(k);
    gains.push('线索 · ' + clueName(k));
  };
  const addMem = n => {
    const before = ns.memory;
    ns.memory = Math.min(99, before + n);
    bumpMem = true;
    if (ns.memory > before) gains.push('记忆 +' + (ns.memory - before));
  };
  const addBond = n => {
    const before = ns.bond;
    ns.bond = Math.min(99, before + n);
    bumpBond = true;
    if (ns.bond > before) gains.push('羁绊 +' + (ns.bond - before));
  };

  if (choice){
    if (choice.setFlag)  ns.flags[choice.setFlag] = true;
    if (choice.gainClue) addClue(choice.gainClue);
    if (choice.gainMemory) addMem(choice.gainMemory);
    if (choice.gainBond)   addBond(choice.gainBond);
  }

  /* 跨卷：先把「离开这一卷时的选择」记在旧卷上，再落到目标卷。
     切换后 ns 指向目标卷自己的进度，下面 node 上的奖惩都记在新卷。 */
  if (crossTo){
    S.currentNight = crossTo.id;
    /* 剧情已经走到这里了，这一卷就必须可用 —— 否则会出现
       「人在第二卷里，夜地图上第二卷还是锁的」这种自相矛盾的状态 */
    if (S.unlockedNights.indexOf(crossTo.id) < 0) S.unlockedNights.push(crossTo.id);
    ns = currentNightState();
    resetClock();                              // 新的一卷，从头计时
    sfx('night', { at: 120 });
    showToast('进入 · ' + (crossTo.name || crossTo.id), '☾');
  }

  /* v11.6 · 表：每走一步掉多少；选项 / 节点可以额外 cost */
  const _mc = meterCfg();
  if (_mc){
    meterNow(ns);
    if (typeof _mc.decay === 'number' && _mc.decay) meterApply(ns, -Math.abs(_mc.decay));
    const _cost = (choice && choice.cost != null) ? choice.cost : node.cost;
    if (typeof _cost === 'number') meterApply(ns, -Math.abs(_cost));
    else if (_cost && typeof _cost === 'object' && _cost.meter) meterApply(ns, -Math.abs(_cost.meter));
  }

  /* v11.6 · 你有几次是真的问出口的 */
  if (choice){
    if (choice.ask === true)     ns.asked   = (ns.asked   || 0) + 1;
    if (choice.unasked === true) ns.unasked = (ns.unasked || 0) + 1;
  }

  ns.visited[toId] = (ns.visited[toId] || 0) + 1;

  /* v11.7 · 这一夜的脚印：结局页能按顺序翻回去看 */
  if (!Array.isArray(ns.trail)) ns.trail = [];
  ns.trail.push(toId);
  if (ns.trail.length > 400) ns.trail.shift();
  ns.node = toId;
  if (choice) { try { statTick('choice', 1, fromNight.id); } catch(e){} }   // v1.8 · N2

  /* v11.3 · 物件流转：这一节点会往你身上放一样东西，之后的篇目能读到它 */
  if (node.carry){
    if (!Array.isArray(S.carry)) S.carry = [];
    const c = (typeof node.carry === 'string') ? { id: node.carry } : node.carry;
    if (c && c.id && !S.carry.some(x => x.id === c.id)){
      S.carry.push({ id: c.id, name: c.name || c.id, from: c.from || '' });
      try { showToast('身上多了一样东西 · ' + (c.name || c.id), '◦'); } catch (e) {}
    }
  }

  if (node.setFlag)  ns.flags[node.setFlag] = true;
  if (node.gainClue) addClue(node.gainClue);
  if (node.gainMemory) addMem(node.gainMemory);
  if (node.gainBond)   addBond(node.gainBond);

  let freshEnding = false;
  if (node.ending){
    if (!S.seenMemories.includes(node.ending)){
      S.seenMemories.push(node.ending);
      freshEnding = true;
    }
    /* 回忆面板要显示「首次点亮」的时间 */
    if (!S._memoryAt || typeof S._memoryAt !== 'object') S._memoryAt = {};
    if (!S._memoryAt[node.ending]) S._memoryAt[node.ending] = Date.now();
  }

  const achBefore = S.achievements.length;
  checkNightUnlocks();     // 先解锁夜
  checkAchievements();     // 再检查成就（成就可能依赖刚解锁的夜）

  /* 结局小结用的本次收获（只放内存，不写进存档） */
  lastEndingInfo = node.ending
    ? { id: node.ending, fresh: freshEnding, newAch: S.achievements.length - achBefore }
    : null;

  panel = null;
  save();
  /* v1.7：自动存档落盘一记 save（切档落盘点在 switchSlot 内，两处分工）。
     不挂 save() 函数体：设置项/滑杆的 save() 是配置持久化，会随拖动机器枪般触发。 */
  sfx('save');
  render();
  floatGain(gains);

  /* 音效：本次结算的声音（线索 / 记忆 / 羁绊错开一点，别糊在一起；
     进入结局再叠一记幕布） */
  const hasClue = gains.some(g => g.indexOf('线索') === 0);
  const hasMem  = gains.some(g => g.indexOf('记忆') === 0);
  const hasBond = gains.some(g => g.indexOf('羁绊') === 0);
  if (hasClue) sfx('clue');
  if (hasMem)  sfx('memory', { at: hasClue ? 120 : 0 });
  if (hasBond) sfx('bond',   { at: (hasClue ? 120 : 0) + (hasMem ? 120 : 0) });
  if (node.ending) sfx('ending', { at: 80 });

  window.scrollTo(0, 0);
}

/* v18.0 · 脚印回溯：通后可一键回到本夜曾走过的分岔路口重新抉择 */
function rewindToNode(nodeId){
  if (!nodeId || !S || !S.seenMemories || !S.seenMemories.length) return false;
  const night = currentNightCfg();
  const ns = currentNightState();
  if (!night || !night.nodes || !night.nodes[nodeId] || !ns || !ns.snaps || !ns.snaps[nodeId]) return false;
  const snap = ns.snaps[nodeId];
  ns.node    = snap.node;
  ns.clues   = (snap.clues || []).slice();
  ns.forgot  = (snap.forgot || []).slice();
  ns.flags   = Object.assign({}, snap.flags || {});
  ns.memory  = snap.memory || 0;
  ns.bond    = snap.bond || 0;
  ns.asked   = snap.asked || 0;
  ns.unasked = snap.unasked || 0;
  ns.trail   = (snap.trail || []).slice();
  ns.visited = Object.assign({}, snap.visited || {});
  window.__ngNodeEnterAt = Date.now();
  lastEndingInfo = null;
  panel = null;
  document.documentElement.classList.remove('ng-deck');
  screen = 'game';
  save();
  sfx('page');
  render();
  showToast('已 回 到 此 处 分 岔', '↺');
  window.scrollTo(0, 0);
  return true;
}

/* 结算飘字：挂在 HUD「记忆 / 羁绊」下方，1.6s 后自己浮走。
   取不到锚点（例如结局页没有 .stats）就不飘 —— 绝不影响剧情推进 */
function floatGain(list){
  if (!list || !list.length) return;
  const anchor = app.querySelector('.stats') || app.querySelector('.hud');
  if (!anchor) return;
  const el = document.createElement('div');
  el.className = 'gain-float';
  el.innerHTML = list.map(t => `<span>${escHTML(t)}</span>`).join('');
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect();
  el.style.left = Math.max(12, Math.round(r.left)) + 'px';
  el.style.top  = Math.round(r.bottom + 4) + 'px';
  setTimeout(() => el.remove(), 1700);
}

/* =========================================================
   成就 / 夜晚解锁
   ========================================================= */
function checkAchievements(){
  if (!CFG.achievements || !((CFG.settings || {}).features || {}).achievements) return;
  const ns = currentNightState();
  const ctx = { S: ns, night: currentNightCfg() };

  for (const a of CFG.achievements){
    if (S.achievements.includes(a.id)) continue;
    const u = a.unlock || {};
    let ok = false;

    if (u.type === 'flag' && u.flag)          ok = !!ns.flags[u.flag];
    else if (u.type === 'ending')              ok = S.seenMemories.includes(u.id);
    else if (u.type === 'night')               ok = S.unlockedNights.includes(u.id);
    else if (u.type === 'allClues')            ok = Object.keys(CFG.clues || {}).every(k => ns.clues.includes(k));
    else if (u.type === 'cluesCount')          ok = ns.clues.length >= (u.count || 0);
    else if (u.type === 'memoryMin')           ok = ns.memory >= (u.value || 0);
    else if (u.type === 'bondMin')             ok = ns.bond   >= (u.value || 0);
    else if (u.type === 'memoryAll')           ok = u.ids.every(id => S.seenMemories.includes(id));
    else if (u.type === 'condition')           ok = evalWhen(u.when, ctx);

    if (ok){
      S.achievements.push(a.id);
      /* v1.8：记解锁时间与新解锁标记（成就页的时间线 / 「新」角标用） */
      if (!S.achievementAt || typeof S.achievementAt !== 'object') S.achievementAt = {};
      S.achievementAt[a.id] = Date.now();
      if (!Array.isArray(S.achievementNew)) S.achievementNew = [];
      if (S.achievementNew.indexOf(a.id) < 0) S.achievementNew.push(a.id);
      sfx('achievement');
      showToast('成就解锁 · ' + a.name, '✦', a.color);
    }
  }
}

function checkNightUnlocks(){
  for (const n of CFG.nights){
    if (S.unlockedNights.includes(n.id)) continue;
    const u = n.unlock || { type:'always' };
    let ok = false;
    if (u.type === 'always')                 ok = true;
    else if (u.type === 'ending')            ok = S.seenMemories.includes(u.id);
    else if (u.type === 'memoryAll')         ok = u.ids.every(id => S.seenMemories.includes(id));
    else if (u.type === 'achievement')       ok = S.achievements.includes(u.id);
    if (ok){
      S.unlockedNights.push(n.id);
      sfx('night');
      showToast('新的夜已解锁 · ' + n.name, '☾');
    }
  }
}

/* =========================================================
   提示 · 带队列
   —— 一次操作可能同时解锁多个成就 / 夜，前一条没走完时先排队，
      依次淡入淡出，不会几条 toast 叠在同一位置
   ========================================================= */
const TOAST_HOLD = 2400;    // 每条停留时长
const TOAST_FADE = 600;     // 淡出时长（与下面 transition 对齐）

const toastQueue = [];
let toastBusy = false;

function showToast(text, symbol, color){
  if (symbol === '✕') sfx('error');        // 红色提示（加载失败 / 存档不匹配）自带一记闷响
  toastQueue.push({ text, symbol, color });
  if (!toastBusy) runToastQueue();
}

function runToastQueue(){
  const item = toastQueue.shift();
  if (!item){ toastBusy = false; return; }
  toastBusy = true;

  /* 外层负责「水平居中」，内层让 GSAP 自由使用 transform ——
     否则 toast 自己的 translateX(-50%) 会和动画的 x/y/scale 互相打架 */
  const wrap = document.createElement('div');
  wrap.style.cssText =
    'position:fixed;left:0;right:0;bottom:48px;z-index:300;display:flex;justify-content:center;' +
    'pointer-events:none';

  const el = document.createElement('div');
  const cs = getComputedStyle(document.documentElement);
    // color 可选：不传则用主题色
  const gold = item.color || cs.getPropertyValue('--gold').trim() || '#e8c99a';
  const bg   = cs.getPropertyValue('--bg').trim()   || '#04040a';
  const font = cs.getPropertyValue('--font-family').trim();

  el.style.cssText = `
    background:${bg};border:1px solid ${gold};border-left:2px solid ${gold};
    color:${gold};padding:14px 22px;font-size:13px;letter-spacing:.16em;
    border-radius:var(--radius);opacity:0;
    font-family:${font};
    display:flex;align-items:center;
    box-shadow:0 8px 40px rgba(0,0,0,.6),0 0 30px ${gold}33;
    pointer-events:none;white-space:nowrap;will-change:transform,opacity;
  `;
  /* 符号 → 图标：旧代码传的是字形（✕ / ✦ / ☾），这里统一映射成 Lucide 图标；
     没映射到的（故事自定义符号）仍原样显示字形 */
  const iconName = window.lucideGlyphName ? window.lucideGlyphName(item.symbol || '') : null;
  if (iconName && typeof ICON === 'function'){
    el.innerHTML = ICON(iconName, { cls: 'toast-i' });
    const sp = document.createElement('span');
    sp.textContent = item.text;
    el.appendChild(sp);
  } else {
    el.textContent = (item.symbol || '') + ' ' + item.text;
  }
  wrap.appendChild(el);
  document.body.appendChild(wrap);

  MO.toastIn(el);

  setTimeout(() => {
    /* 退场走完再放下一条；另加兜底计时器 —— 中途换屏时动效会被回收，
       那时 onComplete 不会再触发，队列不能就这么卡死 */
    let gone = false;
    const finish = () => { if (gone) return; gone = true; wrap.remove(); runToastQueue(); };
    MO.toastOut(el, finish);
    setTimeout(finish, TOAST_FADE + 400);
  }, TOAST_HOLD);
}

/* =========================================================
   v9.0 · 换屏「合眼」过渡
   ---------------------------------------------------------
   标题 → 正文 → 结局是整屏重绘：旧的瞬间消失，新的从零入场，
   中间那一下没有过渡，读起来像断电。这里在切换的同一帧盖一层
   同色幕（--bg），150ms 内压到不透明，再 340ms 化开 ——
   新屏其实已经在幕后面渲染好了，露出来时正好接上它自己的入场。
   只动 opacity，一个合成层；不动任何布局，不碰打字机。
   软动效 / 系统减少动效：不盖。
   ========================================================= */
function screenDip(){
  try {
    if (document.documentElement.classList.contains('soft-motion')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch(e){ return; }
  let el = document.getElementById('ngVeil');
  if (!el){
    el = document.createElement('div');
    el.id = 'ngVeil';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
  }
  if (el._t1) clearTimeout(el._t1);
  if (el._t2) clearTimeout(el._t2);
  /* v9.2：压暗时从 scale(1.015) 收到 1（镜头合拢），化开时再微微放开 ——
     配合 CSS 里那层中心暖光，一次换屏就是一次有来有回的"眨眼"。
     只动 opacity / scale，两个合成属性，不碰布局不碰打字机。 */
  el.style.transition = 'opacity .15s ease, scale .34s cubic-bezier(.2,.9,.3,1)';
  el.style.opacity = '1';
  el.style.scale = '1';
  el._t1 = setTimeout(function(){
    el.style.transition = 'opacity .34s cubic-bezier(.2,.9,.3,1), scale .5s cubic-bezier(.2,.9,.3,1)';
    el.style.opacity = '0';
    el.style.scale = '1.015';
    el._t2 = setTimeout(function(){ el.style.opacity = '0'; el.style.scale = '1.015'; }, 520);
  }, 150);
}
