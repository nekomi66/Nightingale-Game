/* =========================================================
   《夜莺》动效层 · js/motion.js  v1.2
   ---------------------------------------------------------
   一句话：index.html 只管「什么时候该动」，这里只管「怎么动」。

   依赖（全部可选；缺哪个就自动降级 —— 绝不报错、绝不卡住剧情）：
     js/vendor/gsap.min.js                时间线引擎（核心）
     js/vendor/CustomEase.min.js          专属缓动（全站手感统一）
     js/vendor/SplitText.min.js           文本拆分（副标题 / 结局名 / 面板标题 / 公告诗）
     js/vendor/DrawSVGPlugin.min.js       装饰 SVG「画出来」
     js/vendor/tsparticles.bundle.min.js  粒子层（雪 / 落樱 / 萤火 / 余烬 / 浮尘 / 灰烬 / 雨丝）
                                          + 结局星尘（emitters，见 §9 endingDust）

   三条铁律：
     1) 只动 transform 与 opacity（GSAP 的 x/y/scale/rotate/opacity/filter），
        不碰 width/height/top/left —— 不触发逐帧重排，全程走合成层；
        唯一例外（v1.7 设计批准）：设置分区折叠 .set-fold-body 的
        height+opacity（0.4s 一次性容器动画，overflow:hidden，
        进入前 lockTr、结束 freeTr+clearProps，见 §9 foldSection）；
     2) 元素缺席 / 库缺席 / 抛异常 → 一律静默落到「终态」，剧情与交互不受影响；
     3) 每轮动画都能被打断：新一轮进入前先 revert 上一轮的 gsap.context。

   v1.3 变更（《夜莺》v1.9b · 开屏标题页重做）：
     · §6 enterTitle 时间线重建：月/雾 → 四角饰线 → 标题逐字 → 副标题
       → 档案条 + 门缝画开 → 按钮错峰 → hint/credits（每次进入都重放）
     · has-gsap 类改到「本层初始化完成时」才加到 <html>（防 WebView
       「CSS 被杀但 GSAP 没跑」的首屏动画真空档），并加自愈守卫
     · §0 新增 API.diag()：诊断中心「标题入场自检」的数据源
     · API.version → 1.3.0

   v1.2 变更（《夜莺》v1.8）：
     · §6 B3 主题联动派生色：deriveBgTint()（HSL 旋转 ±18°、饱和度 ×0.6）
     · §6 B3 雾改「双雾层交叉淡入」crossFadeFog()（1.2s，不重建 Canvas）
     · §6 B3 极光改 filter 过渡（避免双 blur 层同时合成）
     · §6 B4 雾噪点：给 .fog 写 --noise-shift（240s 反向 yoyo，只动 transform）
     · §6 B5 暗角升级为双渐变 + 强度下限 .62（保证正文对比度 ≥4.5:1）
     · §10 新增 pointer / crossFadeFog / sceneShift / ringFill / achFlip /
          popIn / popOut / mapPulse
     · API.version → 1.2.0

   v1.1 变更（《夜莺》v1.7）：
     · §9 新增 foldSection / foldReset / press / pressAuto / endingDust
     · 背景三层漂移周期改互质：雾 47.5s / 极光 61.5s / 辉光 7s（全周期 95/123/14）
     · 粒子 preset 新增 rain（参数见 docs/motion-spec.md §9.1）
     · API.version → 1.1.0

   降级契约（与 index.html 的 CSS 约定）：
     html.has-gsap     引擎在跑   → CSS 入场动画全部关掉（html:not(.has-gsap) 才有）
     html.no-gsap      引擎不在   → 走 CSS keyframes 老路，视觉等价
     prefers-reduced-motion: reduce → 入场动画直接落到终态，环境层静止；
                                         折叠直落显隐、press 走 class、星尘不播
   ========================================================= */
(function () {
  'use strict';

  /* =========================================================
     0 · 能力探测
     ========================================================= */
  const doc    = document;
  const rootEl = doc.documentElement;

  const G  = (window.gsap && typeof window.gsap.timeline === 'function') ? window.gsap : null;
  const TS = (window.tsParticles && typeof window.tsParticles.load === 'function') ? window.tsParticles : null;
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  /* =========================================================
     v2.0 · 动效强度：四档，玩家可覆盖系统偏好
     ---------------------------------------------------------
     玩家的反馈是「视觉效果几乎都没有了」。除了标题天光层被删（已补回），
     另一个根因是：很多 Windows / Android 设备默认开着「减少动画」，
     系统一说 reduce，我们就把开屏、入场、月雾、浮尘**全部**关掉 ——
     无障碍上没做错，但玩家既不知道发生了什么，也没有出口。

     现在给四档，存 localStorage（跨故事、跨存档全局生效）：
       auto  跟随系统（默认）—— 系统 reduce 就简化
       full  完整 —— 忽略系统 reduce，强制播全部动效
       soft  柔和 —— 保留淡入淡出，关掉循环漂移与粒子
       off   关闭 —— 等同 reduce：直落终态，不做任何动画
     ========================================================= */
  const MOTION_KEY = 'ng.motion';
  function readMotionPref(){
    try {
      const v = localStorage.getItem(MOTION_KEY);
      if (v === 'auto' || v === 'full' || v === 'soft' || v === 'off') return v;
    } catch (e) {}
    return 'auto';
  }

  let PREF  = readMotionPref();
  let REDUCE = false;
  let SOFT   = false;

  /* v4.9.4 · 双绘制路线
     ---------------------------------------------------------
     data-render 只决定「怎么画」，不决定「画多少」：
       cinema  blur + mix-blend-mode + backdrop-filter 全开
       mobile  去 blur、收面积、换等价混合 —— 动效一条不删

     这个常量留给别处查询（例如诊断面板显示当前路线），
     不再用来关任何一条动画时间线。
     --------------------------------------------------------- */
  const MOBILE_RENDER = (function(){
    try { return document.documentElement.getAttribute('data-render') === 'mobile'; }
    catch (e) { return false; }
  })();
  const API = { version: '2.0.0', gsap: !!G, particles: !!TS, busy: false };
  API.mobileRender = MOBILE_RENDER;

  function applyMotionPref(animate){
    const sys = !!(mq && mq.matches);
    REDUCE = (PREF === 'off') || (PREF === 'auto' && sys);
    SOFT   = (PREF === 'soft');
    API.reduce = REDUCE;
    API.soft   = SOFT;
    API.pref   = PREF;
    API.systemReduce = sys;
    rootEl.classList.toggle('no-motion', REDUCE);
    rootEl.classList.toggle('soft-motion', SOFT);
    /* v2.0 · BUG-MOT-03：显式选「完整」也要留一个标记。
       CSS 里的 @media (prefers-reduced-motion:reduce) 降级组只认
       「html 上没有 soft-motion / full-motion」—— 否则系统开着减少动态时，
       玩家选完整也照样被 CSS 藏掉动画（JS 这边已经决定播，CSS 那边不给看）。 */
    rootEl.classList.toggle('full-motion', PREF === 'full');
    /* v2.0 · BUG-MOT-02：切到 off / soft 先把已经在跑的循环收干净，
       再让 refreshBackground 按新档位重落静态态（顺序不能反 ——
       反了就会被「参数没变，继续跑」挡在重建门外）。 */
    if (REDUCE || SOFT) killAmbient();
    if (typeof API.refreshBackground === 'function'){
      try { API.refreshBackground({ animate: animate !== false }); } catch (e) {}
    }
  }

  /* =========================================================
     1 · 缓动曲线：全站手感统一在这里
     ========================================================= */
  let E = {
    soft:    'power2.out',
    rise:    'power3.out',
    muse:    'power2.inOut',
    pop:     'back.out(1.6)',
    curtain: 'power2.inOut',
    sine:    'sine.inOut'
  };

  if (G && window.CustomEase) {
    try {
      window.CustomEase.create('ngSoft',    'M0,0 C0.22,1 0.36,1 1,1');   // 柔和收尾
      window.CustomEase.create('ngRise',    'M0,0 C0.16,0.84 0.24,1 1,1'); // 上浮进场
      window.CustomEase.create('ngMuse',    'M0,0 C0.4,0 0.2,1 1,1');      // 结局：先迟疑，后落定
      window.CustomEase.create('ngCurtain', 'M0,0 C0.5,0 0.5,1 1,1');      // 幕布
      E = {
        soft:    'ngSoft',
        rise:    'ngRise',
        muse:    'ngMuse',
        pop:     'back.out(1.6)',
        curtain: 'ngCurtain',
        sine:    'sine.inOut'
      };
    } catch (e) { /* 曲线建不出来就用默认缓动，不影响任何功能 */ }
  }

  if (G) {
    try { if (window.SplitText)      G.registerPlugin(window.SplitText); }      catch (e) {}
    try { if (window.DrawSVGPlugin)  G.registerPlugin(window.DrawSVGPlugin); }  catch (e) {}
    try {
      G.defaults({ ease: E.soft, overwrite: 'auto' });   // 统一默认：柔和收尾 + 自动防叠
      /* v9.0 · 后台回来别一次跳一大步 —— 但门槛要按屏幕来。
         原来写死 (500, 33)：只要有一帧超过 500ms，这一帧就只推进 33ms。
         1080 屏上几乎碰不到；4K / 21:9 上首屏与换屏的单帧经常 600ms 以上，
         于是入场、面板、打字的光效全被按 1/18 速播放 ——
         玩家看到的是「点了开始，按钮迟迟不出现」。
         现在把门槛抬到 2s、兜底步长 1s：正常掉帧按真实时间走，
         只有真的切到后台再回来（>2s）才被夹住。 */
      G.ticker.lagSmoothing(2000, 1000);
    } catch (e) {}
  }

  /* v1.9b：has-gsap 的添加挪到本文件末尾（初始化完成时），见 §99 的说明。
     初始档位在「小工具」段落之后才落（applyMotionPref 会用到 byId / qsa），
     仍在同一段同步脚本里，首屏绘制前一定生效。 */

  if (mq) {
    const onReduce = function () { applyMotionPref(true); };   // 系统偏好变了：重算
    if (mq.addEventListener) mq.addEventListener('change', onReduce);
    else if (mq.addListener) mq.addListener(onReduce);
  }

  /* 玩家在设置里切档 */
  API.setPref = function (p){
    if (['auto', 'full', 'soft', 'off'].indexOf(p) === -1) p = 'auto';
    PREF = p;
    try { localStorage.setItem(MOTION_KEY, p); } catch (e) {}
    applyMotionPref(true);
    try {
      document.dispatchEvent(new CustomEvent('ng:motionchange', {
        detail: { pref: PREF, reduce: REDUCE, soft: SOFT }
      }));
    } catch (e) {}
  };
  API.set = API.setPref;

  /* =========================================================
     2 · 小工具
     ========================================================= */
  const byId = id => doc.getElementById(id);
  const qs   = (sel, ctx) => (ctx || doc).querySelector(sel);
  const qsa  = (sel, ctx) => Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  const app  = () => byId('app');
  const num  = (v, d) => { const n = Number(v); return (Number.isFinite(n) ? n : d); };

  /* 时长：减弱动态 → 趋近 0（保留一帧，避免 GSAP 空转）；柔和 → 六折 */
  const dur = s => (REDUCE ? 0.001 : (SOFT ? s * 0.6 : s));

  /* 关掉 CSS transition，避免「GSAP 逐帧写内联样式」与「CSS 过渡」互相拖拽 */
  function lockTr(els) {
    els.forEach(el => {
      if (!el || el.__ngTr !== undefined) return;
      el.__ngTr = el.style.transition || '';
      el.style.transition = 'none';
    });
  }
  function freeTr(els) {
    els.forEach(el => {
      if (!el || el.__ngTr === undefined) return;
      el.style.transition = el.__ngTr;
      delete el.__ngTr;
    });
  }

  /* v4.9.10 · 动画期间的合成层提示（will-change 挂起 / 摘除）
     ---------------------------------------------------------
     面板入场是全屏 .panel-inner 的 y+opacity 逐帧 GSAP 动画，元素没有
     独立合成层 → 每帧整屏重栅格化。实测打开设置面板 1.5s 内 RasterTask
     287 次（191/s），这就是「点开面板闪一下」的主通路。
     动画前挂 will-change:transform,opacity（层化 → transform/opacity 走
     合成器，零栅格化），动画完成立即摘掉（不留常驻层、不吃显存）。
     只改合成方式，不碰动画曲线 / 时长 / 属性 —— 动效一条没变。 */
  function lockLayer(els) {
    els.forEach(el => {
      if (!el || el.__ngLc) return;
      el.__ngLc = 1;
      el.style.willChange = 'transform, opacity';
    });
  }
  function freeLayer(els) {
    els.forEach(el => {
      if (!el || !el.__ngLc) return;
      delete el.__ngLc;
      el.style.willChange = '';
    });
  }

  /* 抹掉内联残留：让 CSS 的 hover / 状态样式重新接管 */
  function clearProps(els, props) {
    if (!G || !els.length) return;
    try { G.set(els, { clearProps: props || 'opacity,transform,filter,visibility' }); } catch (e) {}
  }

  /* gsap.context 管理：同一作用域只留最新一轮 */
  function revert(c) { if (!c) return; try { c.revert(); } catch (e) {} }

  let screenCtx = null;
  let panelCtx  = null;

  /* 记录「必须手动回收」的循环 tween（挂在 body 上的 toast / 气泡等） */
  const loose = [];
  function loosePush(t) { loose.push(t); return t; }
  function looseKill() {
    while (loose.length) { const t = loose.pop(); try { t.kill(); } catch (e) {} }
  }

  /* =========================================================
     v2.0 · BUG-MOT-02 · 运行中切档的「停车」总闸
     ---------------------------------------------------------
     毛病：applyMotionPref() 只切 html 类名 + refreshBackground()，
     已经把循环建起来的 tween 一条都不收。于是：
       · 月 / 雾 / 光晕的 repeat:-1 呼吸 —— 建在入场 tween 的 onComplete 里，
         用的是全局 G.to，晚于 gsap.context 的收集时机，screenCtx.revert() 管不到；
       · 雾 / 极光的 __ngDrift、辉光的 __ngBreathe —— refreshBackground 在
         REDUCE / SOFT 时只「跳过创建」，不 kill 旧的；
       · 热点的 __ngBreathe —— 同理。
     修法：建一条记一条（titleLoops / 元素属性），切到 off / soft 时一次收干净，
     并把缓存的目标值清掉 —— 否则切回 full 时「参数没变，让它继续跑」会直接
      return，循环就再也起不来了。
     ========================================================= */
  const titleLoops = [];
  function titleLoop(t) { if (t) titleLoops.push(t); return t; }
  function killTitleLoops() {
    while (titleLoops.length) { const t = titleLoops.pop(); try { t.kill(); } catch (e) {} }
  }

  /* 环境层（雾 / 极光 / 辉光 / 噪点）的循环寄存在元素属性上，逐个收 */
  const BG_LAYERS = ['fogLayer', 'fogLayer2', 'auroraLayer', 'glowLayer'];
  function killLayerLoops(el) {
    if (!el) return;
    ['__ngDrift', '__ngNoise', '__ngBreathe'].forEach(function (k) {
      if (el[k]) { try { el[k].kill(); } catch (e) {} el[k] = null; }
    });
    /* v4.9.10 · glow 的 CSS 呼吸（inline animation）也要摘 ——
       stylesheet 定义的 fogDrift/auroraDrift 不受影响 */
    el.style.animation = '';
    el.__ngBreatheCSS = false;
    /* 缓存一并清：__ngDur / __ngSig 留着会让切回 full 时误判「参数没变」而跳过重建 */
    el.__ngDur = undefined; el.__ngSig = undefined;
    el.__ngTarget = undefined; el.__ngShown = false;
    /* GSAP 写过 xPercent / scale，杀了 tween 元素会停在半路 —— 交还给 CSS 静态态 */
    if (G) { try { G.set(el, { clearProps: 'transform' }); } catch (e) {} }
  }
  function killAmbient() {
    killTitleLoops();
    BG_LAYERS.forEach(function (id) { killLayerLoops(byId(id)); });
    try {
      qsa('.hotspot').forEach(function (el) {
        if (el.__ngBreathe) { try { el.__ngBreathe.kill(); } catch (e) {} el.__ngBreathe = null; }
        if (REDUCE) el.style.opacity = '0.45';       // 与 hotspotLive 的 reduce 分支一致
      });
    } catch (e) {}
    looseKill();
  }

  /* 初始档位落一次：到这里 byId / qsa / BG_LAYERS 都已就位（killAmbient 不会踩 TDZ）。
     仍在同一段同步脚本里，首屏绘制前一定生效。 */
  applyMotionPref(false);

  /* 文本拆分：字体没就绪时不做（SplitText 会警告且尺寸不准） */
  const fontsReady = () => !(doc.fonts && doc.fonts.status && doc.fonts.status !== 'loaded');
  function split(el, vars) {
    if (!G || !window.SplitText || !el || !fontsReady()) return null;
    try { return window.SplitText.create(el, vars || { type: 'chars' }); } catch (e) { return null; }
  }

  /* v1.9b · 诊断埋点统一出口：debug.js 不在时静默（绝不刷 console） */
  function trace(step, data, level) {
    if (window.NGTrace) { try { window.NGTrace.log(step, data, level); } catch (e) {} }
  }
  const nowMs = () => (window.performance && typeof performance.now === 'function')
    ? performance.now() : Date.now();

  /* 上一次标题入场时间线的构建耗时（诊断中心「标题入场自检」用） */
  let titleLastMs = null;

  /* =========================================================
     3 · 整屏进场：标题 / 正文 / 结局
     ========================================================= */
  /* ---------------------------------------------------------
     enterTitle · v1.9b 重建
     ---------------------------------------------------------
     顺序（每次进入标题都重放 —— render 重建 DOM，天然无残留）：
       1. 月亮 + 地平雾亮起来（0.9s，先于一切）
       2. 四角饰线从各自角点画开（0.6s，错峰）
       3. 标题逐字：y30 / scale.86 / blur10 → 清晰（stagger 0.13）
       4. 副标题逐字（SplitText；字体没就绪 → 整段淡入兜底）
       5. 档案条淡入 + 门按钮「门缝」从中心向两侧画开（scaleX 0→1）
       6. 其余按钮错峰上浮
       7. hint / credits
     月与雾的常驻呼吸：入场 tween 的 onComplete 派生循环（沿用 halo
     的写法），整轮都挂在 gsap.context 里，revert 时一并回收。
     浮尘（.title-mote）不进 GSAP —— 纯 CSS animation，见 css/title.css。
     --------------------------------------------------------- */
  function enterTitle(scope) {
    const s = scope || app();
    if (!s) return;

    const t0 = nowMs();
    trace('enterTitle', {
      reduce: REDUCE,
      gsap: !!G,
      hasGsap: rootEl.classList.contains('has-gsap'),
      fontsReady: fontsReady()
    });

    const halo    = qs('.title-halo', s);
    const title   = qs('.title', s);
    const sub     = qs('.subtitle', s);
    const menu    = qs('.menu', s);
    const btns    = qsa('.menu .btn', s);
    const hint    = qs('.hint', s);
    const cred    = qs('.credits', s);
    /* v1.9b 新层 */
    const moon    = qs('.title-moon', s);
    const mist    = qs('.title-mist', s);
    const corners = qsa('.title-corner', s);
    const archive = qs('.title-archive', s);
    const seam    = qs('.door-seam', s);
    const dock    = qs('.title-dock', s);
    const dockBtns = qsa('.title-dock .dock-btn', s);

    if (!G) {
      /* 真空档自愈：has-gsap 在而引擎不在（理论只在脚本被破坏时发生）
         → 摘掉类，让 CSS keyframes 立刻接管，首屏不至于一片死寂 */
      if (rootEl.classList.contains('has-gsap')) {
        rootEl.classList.remove('has-gsap');
        trace('enterTitle:vacuum', { gsap: false, hasGsapWas: true }, 'warn');
      }
      trace('enterTitle:skip', { reason: 'no-gsap' });
      return;
    }
    if (REDUCE) {
      trace('enterTitle:skip', { reason: 'reduce' });
      return;                    // 降级：CSS 已直落终态（月/雾静止显示，浮尘静止）
    }

    revert(screenCtx);
    lockTr([halo, moon, mist, title, sub, menu, hint, cred, archive, seam, dock, ...corners, ...btns, ...dockBtns].filter(Boolean));
    /* v4.9.10 · mobile 档：月亮 / 雾带的常驻呼吸改走 CSS 动画（见各 onComplete），
       halo 的 GSAP 呼吸则直接不建 —— CSS 的 haloPulse 优先级高于 inline，
       那条 GSAP 每帧写入从头到尾被覆盖，是纯主线程浪费（实测 100 次/秒）。 */
    let isMobileRoute = false;
    try { isMobileRoute = rootEl.getAttribute('data-render') === 'mobile'; } catch (e) {}

    screenCtx = G.context(function () {
      const tl = G.timeline();

      /* 光晕（原有）：先亮起来，再长呼吸 */
      if (halo) {
        tl.fromTo(halo, { opacity: 0, scale: 0.7 },
          { opacity: 0.9, scale: 1, duration: 1.5, ease: E.rise,
            onComplete: function () {
              if (SOFT) return;   // 柔和档：只留一次淡入，不做无限呼吸
              /* v4.9.11 · mobile：呼吸交给 CSS（03-motion.css 的 ngHaloBreathe，
                 逐帧等价且跑合成线程、主线程零写入）。挂类而非 inline animation ——
                 后者会被 has-gsap 的 animation:none!important 压掉。 */
              if (isMobileRoute){ halo.classList.add('ng-breathing'); return; }
              titleLoop(G.to(halo, { opacity: 0.55, scale: 1.09, duration: 6.5, ease: E.sine, repeat: -1, yoyo: true }));
            } }, 0);
      }

      /* 1 · 月亮：亮起来（transform/opacity），落定后交给呼吸循环 */
      if (moon) {
        tl.fromTo(moon, { opacity: 0, y: 14, scale: 0.9 },
          { opacity: 0.92, y: 0, scale: 1, duration: 0.9, ease: E.rise, transformOrigin: '50% 50%',
            onComplete: function () {
              clearProps([moon]);
              if (SOFT) return;
              /* v4.9.11 · mobile：呼吸交给 CSS（03-motion.css 的 ngMoonBreathe，
                 逐帧等价且跑合成线程、主线程零写入）。挂类而非 inline animation ——
                 后者会被 has-gsap 的 animation:none!important 压掉。 */
              if (isMobileRoute){ moon.classList.add('ng-breathing'); return; }
              titleLoop(G.to(moon, { opacity: 0.76, scale: 1.05, duration: 7, ease: E.sine, repeat: -1, yoyo: true }));
            } }, 0);
      }
      /* 1 · 地平雾带：跟着月一起显形，之后只呼吸 opacity */
      if (mist) {
        tl.fromTo(mist, { opacity: 0 },
          { opacity: 0.8, duration: 0.9, ease: E.soft,
            onComplete: function () {
              clearProps([mist]);
              if (SOFT) return;
              /* v4.9.11 · mobile：改挂 CSS 类（03-motion.css 的 ngMistBreathe），
                 inline animation 会被 has-gsap 的 animation:none!important 压掉。 */
              if (isMobileRoute){ mist.classList.add('ng-breathing'); return; }
              titleLoop(G.to(mist, { opacity: 0.55, duration: 9, ease: E.sine, repeat: -1, yoyo: true }));
            } }, 0.1);
      }

      /* 2 · 四角饰线：从各自角点画开（scaleX/scaleY from 0，错峰） */
      corners.forEach(function (c, i) {
        tl.fromTo(c, { opacity: 0, scaleX: 0, scaleY: 0 },
          { opacity: 0.75, scaleX: 1, scaleY: 1, duration: 0.6, ease: E.rise,
            transformOrigin: c.classList.contains('br') ? '100% 100%' : '0 0',
            onComplete: function () { freeTr([c]); clearProps([c]); } },
          0.35 + i * 0.12);
      });

      /* 3 · 标题大字：逐字上浮 + 去模糊（transform/opacity/filter 三件套） */
      if (title) {
        const chars = qsa('span', title);
        if (chars.length) {
          tl.fromTo(chars,
            { opacity: 0, y: 30, scale: 0.86, filter: 'blur(10px)' },
            { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
              duration: 1.2, ease: E.rise, stagger: 0.13,
              onComplete: function () { freeTr(chars); clearProps(chars); } },
            0.55);
        }
      }

      /* 4 · 副标题：逐字浮现（SplitText），拆不动就整段淡入 */
      if (sub) {
        const st = split(sub, { type: 'chars', charsClass: 'ng-ch' });
        const targets = st && st.chars.length ? st.chars : [sub];
        tl.fromTo(targets,
          { opacity: 0, y: 9, filter: 'blur(5px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)',
            duration: 0.75, ease: E.soft, stagger: 0.028,
            onComplete: function () { if (st) { try { st.revert(); } catch (e) {} } } },
          1.35);
      }

      /* 5 · 档案条淡入 + 门缝光线从中心向两侧画开 */
      if (archive) {
        tl.fromTo(archive, { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.7, ease: E.soft,
            onComplete: function () { freeTr([archive]); clearProps([archive]); } }, 1.5);
      }
      if (seam) {
        tl.fromTo(seam, { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 0.5, duration: 0.9, ease: E.muse, transformOrigin: '50% 50%',
            onComplete: function () { freeTr([seam]); clearProps([seam]); } }, 1.62);
      }

      /* 6 · 菜单：整块与按钮两级错峰 */
      if (btns.length) {
        tl.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.55);
        tl.fromTo(btns,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8, ease: E.rise, stagger: 0.075,
            onComplete: function () { freeTr(btns); clearProps(btns); } }, 1.65);
      }

      /* 6.5 · v2.0：图标坞逐枚浮起（从左到右 40ms 错峰，像一排灯依次点着）
         —— 之前这一排是「啪」地一起出现的，标题屏最后一步显得潦草 */
      if (dockBtns.length){
        /* v3.4：提前到 1.62s、位移加到 16px、错峰 62ms ——
           原来 2.12s 才起，等玩家看完标题已经错过了；位移 12px 也太轻，
           一排图标像是「本来就在那儿」。现在像一排灯依次点着。 */
        if (dock) tl.fromTo(dock, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: E.soft }, 1.56);
        tl.fromTo(dockBtns,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7, ease: E.rise, stagger: 0.062,
            onComplete: function () { freeTr(dockBtns); clearProps(dockBtns); } }, 1.62);
      }

      /* 7 · hint / credits */
      if (hint) tl.fromTo(hint, { opacity: 0 }, { opacity: 0.5, duration: 1.4 }, 2.2);
      if (cred) tl.fromTo(cred, { opacity: 0 }, { opacity: 0.2, duration: 1.6 }, 2.35);
    }, s);

    /* 诊断：时间线「构建」的同步耗时（不等于播放时长） */
    titleLastMs = Math.round(nowMs() - t0);
    trace('enterTitle:built', { ms: titleLastMs });
  }

  function enterGame(scope) {
    const s = scope || app();
    if (!s) return;

    const hud   = qs('.hud', s);
    const box   = qs('.text-box', s);
    const stats = qsa('.stats .stat', s);

    if (!G || REDUCE) return;

    revert(screenCtx);
    lockTr([hud, box].filter(Boolean));

    screenCtx = G.context(function () {
      if (hud) {
        G.fromTo(hud, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.6, ease: E.soft,
          onComplete: function () { freeTr([hud]); clearProps([hud]); } });
      }
      if (stats.length) {
        G.fromTo(stats, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.5, ease: E.soft, stagger: 0.06, delay: 0.15,
          onComplete: function () { clearProps(stats); } });
      }
      /* 正文容器只做「轻轻浮上来」；字是打字机一个字一个字给的，别抢它的戏 */
      if (box) {
        G.fromTo(box, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, ease: E.soft, delay: 0.08,
          onComplete: function () { freeTr([box]); clearProps([box]); } });
      }
    }, s);
  }

  function enterEnding(scope) {
    const s = scope || app();
    if (!s) return;

    const sym  = qs('.ending-symbol', s);
    const tag  = qs('.ending-end-tag', s);
    const name = qs('.ending-name', s);
    const rule = qs('.ending-rule', s);
    const epi  = qs('.ending-epilogue', s);
    const prog = qs('.ending-progress', s);
    const acts = qsa('.ending-actions .btn', s);

    if (!G || REDUCE) return;

    revert(screenCtx);
    lockTr([sym, tag, name, rule, epi, prog, ...acts].filter(Boolean));

    screenCtx = G.context(function () {
      const tl = G.timeline();

      if (sym) {
        tl.fromTo(sym,
          { opacity: 0, scale: 0.42, rotate: -28, filter: 'blur(22px)' },
          { opacity: 0.88, scale: 1, rotate: 0, filter: 'blur(0px)', duration: 1.5, ease: E.muse,
            onStart: function () { G.set(sym, { transformOrigin: '50% 55%' }); } }, 0);
        tl.to(sym, { y: -8, duration: 5, ease: E.sine, repeat: -1, yoyo: true }, 1.5);
      }
      if (tag)  tl.fromTo(tag,  { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: E.soft }, 0.45);
      if (rule) tl.fromTo(rule, { opacity: 0, scaleX: 0 }, { opacity: 0.7, scaleX: 1, duration: 1.3, ease: E.rise, transformOrigin: '50% 50%' }, 0.75);

      /* 结局名：逐字落定（这是全场最重的一下，所以最慢） */
      if (name) {
        const st = split(name, { type: 'chars', charsClass: 'ng-ch' });
        const targets = st && st.chars.length ? st.chars : [name];
        tl.fromTo(targets,
          { opacity: 0, y: 26, scale: 1.12, filter: 'blur(12px)' },
          { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)',
            duration: 1.35, ease: E.muse, stagger: 0.11,
            onComplete: function () { if (st) { try { st.revert(); } catch (e) {} } } }, 0.3);
      }

      if (epi)  tl.fromTo(epi,  { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, ease: E.soft }, 2.0);
      if (prog) tl.fromTo(prog, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.9, ease: E.soft }, 2.4);
      if (acts.length) {
        tl.fromTo(acts, { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7, ease: E.rise, stagger: 0.07,
            onComplete: function () { freeTr(acts); clearProps(acts); } }, 2.6);
      }

      /* A5（P2）：落定之后一记星尘；reduced-motion 下 endingDust 内部直接返回。
         时点 2.9s（acts 2.6s 入场之后）；备选 0.9s 贴 swell 尾音，两处时点
         已在 docs/motion-spec.md §9.3 登记。 */
      tl.call(function () { API.endingDust(); }, null, 2.9);
    }, s);
  }

  /* 场景层：色调 / 线条装饰 */
  let sceneTintOn = false, sceneDecorOn = false;

  function setScene(scene) {
    scene = scene || {};
    const tintEl  = byId('tint');
    const decorEl = byId('decorLayer');

    /* 全屏色调：换一张背景 + 淡入淡出 */
    if (tintEl) {
      if (scene.tint) {
        tintEl.style.background = scene.tint;
        if (G && !REDUCE) {
          if (!sceneTintOn) G.fromTo(tintEl, { opacity: 0 }, { opacity: 0.55, duration: 1.1, ease: E.soft });
          else G.to(tintEl, { opacity: 0.55, duration: 0.9, ease: E.soft });
        } else tintEl.style.opacity = '0.55';
        sceneTintOn = true;
      } else if (sceneTintOn) {
        if (G && !REDUCE) G.to(tintEl, { opacity: 0, duration: 0.9, ease: E.soft });
        else tintEl.style.opacity = '0';
        sceneTintOn = false;
      } else {
        tintEl.style.opacity = '0';
      }
    }

    /* 线条装饰：SVG 描边一笔一笔画出来（DrawSVG） */
    if (decorEl) {
      if (scene.decor) {
        decorEl.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">' + scene.decor + '</svg>';
        const paths = qsa('path, circle, line, polyline, ellipse, rect', decorEl);
        const canDraw = G && !REDUCE && window.DrawSVGPlugin && paths.length;
        if (canDraw) {
          try {
            G.set(decorEl, { opacity: 0.14 });
            G.fromTo(paths, { drawSVG: '0%' },
              { drawSVG: '100%', duration: 1.9, ease: E.soft, stagger: 0.16, delay: 0.15 });
          } catch (e) { G.set(decorEl, { opacity: 0.14 }); }
        } else if (G) {
          G.to(decorEl, { opacity: 0.14, duration: 1.2, ease: E.soft });
        } else decorEl.style.opacity = '0.14';
        sceneDecorOn = true;
      } else if (sceneDecorOn) {
        if (G && !REDUCE) G.to(decorEl, { opacity: 0, duration: 0.8, ease: E.soft });
        else decorEl.style.opacity = '0';
        sceneDecorOn = false;
      } else {
        decorEl.style.opacity = '0';
      }
    }
  }

  /* 一次把整屏收尾（render() 里只调这一个） */
  function enterScreen(kind, scope) {
    if (kind === 'title')       enterTitle(scope);
    else if (kind === 'ending') enterEnding(scope);
    else                        enterGame(scope);
  }

  API.enterScreen = enterScreen;
  API.enterTitle  = enterTitle;
  API.enterGame   = enterGame;
  API.enterEnding = enterEnding;
  API.setScene    = setScene;

  /* =========================================================
     4 · 选项 / 列表 / 面板
     ========================================================= */
  function enterChoices(box) {
    const items = box ? qsa('.choice', box) : qsa('#choices .choice');
    if (!items.length || !G || REDUCE) return;
    lockTr(items);
    items.forEach(el => { el.style.animation = 'none'; });
    G.fromTo(items,
      { opacity: 0, y: 18, scale: 0.985, filter: 'blur(7px)' },
      { opacity: function (i, t) { return t.classList.contains('locked') ? 0.35 : 1; },
        y: 0, scale: 1, filter: 'blur(0px)',
        duration: 0.62, ease: E.rise, stagger: 0.08,
        onComplete: function () {
          freeTr(items);
          clearProps(items, 'opacity,transform,filter');   // 交还给 CSS 的 hover / .locked
        } });
  }

  /* 列表项：解锁的整项浮现，锁着的只位移（保住它的灰暗态）
     注意：这里刻意不做 blur —— 面板一次可能铺 8-20 行，逐行模糊是纯浪费 */
  function enterList(scope, sel) {
    const host = scope || panelEl();
    if (!host) return;
    const items = qsa(sel || '.clue, .end-item, .ach-item, .night-item, .setting-row', host);
    if (!items.length || !G || REDUCE) return;
    /* v3.5 · 只给「此刻真的看得见」的行做错峰。
       设置面板默认 7 个分区全收起，39 个 .setting-row 里有 31 个在 hidden 的
       .set-fold-body 里 —— 给它们建 tween，等于让 GSAP 对着 display:none 的元素
       算 39 套 transform，stagger 0.055 还会把整段入场拉成 2.1 秒。
       过滤后只剩摘要栏几行，观感完全一致（看得见的那几行照旧错峰），
       但打开面板的主线程占用从 300ms+ 降到几十毫秒。 */
    const shown = items.filter(el => el.offsetParent !== null);
    const open = shown.filter(el => !el.classList.contains('lock'));
    const shut = shown.filter(el =>  el.classList.contains('lock'));
    lockTr(items);
    /* v4.9.10 · 错峰行也层化（只挂此刻可见的行；每行一个短命层，
       完成即摘，比每帧重栅格这些行的合成开销低一个量级） */
    lockLayer(shown);
    if (open.length) {
      G.fromTo(open, { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.55, ease: E.soft, stagger: 0.055,
          onComplete: function () { freeTr(open); freeLayer(open); clearProps(open, 'opacity,transform,will-change'); } });
    }
    if (shut.length) {
      G.fromTo(shut, { y: 15 },
        { y: 0, duration: 0.55, ease: E.soft, stagger: 0.055,
          onComplete: function () { freeTr(shut); freeLayer(shut); clearProps(shut, 'transform,will-change'); } });
    }
  }

  /* 塔罗牌组：横向错峰翻开（牌面很大，同样不用模糊） */
  function enterDeck(scope) {
    const host = scope || panelEl();
    if (!host) return;
    const cards = qsa('.tarot-card', host);
    if (!cards.length || !G || REDUCE) return;
    const misses = cards.filter(c => c.classList.contains('missing'));
    lockTr(cards);
    lockLayer(cards);   /* v4.9.10 · 翻牌期间层化，完成即摘 */
    G.fromTo(cards,
      { opacity: 0, y: 24, rotateY: -14, scale: 0.96 },
      { opacity: function (i, t) { return t.classList.contains('missing') ? 0.45 : 1; },
        y: 0, rotateY: 0, scale: 1,
        duration: 0.7, ease: E.rise, stagger: 0.07,
        onComplete: function () { freeTr(cards); freeLayer(cards); clearProps(cards, 'opacity,transform,will-change'); } });
    if (misses.length) G.set(misses, { transformPerspective: 900 });
  }

  /* v3.2 · 取第一个「不在退场中」的面板。
     ---------------------------------------------------------
     面板换页时旧面板会垫在下面留 220ms（见 rebuildPanel），
     这一瞬间 DOM 里有两个 .panel。原实现 querySelector('.panel') 拿到的是
     **旧的那张**，于是 mountSaveWheel / mountAchExtras / enterPanel 全作用到
     一个马上要被摘掉的节点上，新面板反而没人管。

     这里不能简单地改成「取最后一个」：.notice-panel（公告浮层）也是 .panel，
     它排在整个列表的最后，取最后一个会把它当成当前面板。
     所以只加一条：跳过被标记为 stale 的旧面板，其余语义与原来完全一致。 */
  function panelEl() {
    const s = app();
    if (!s) return null;
    const all = s.querySelectorAll('.panel');
    for (let i = 0; i < all.length; i++) {
      if (!all[i].hasAttribute('data-ng-stale')) return all[i];
    }
    return null;
  }

  /* 面板进场：幕布 + 面板本体 + 内容错峰 */
  function enterPanel(p, kind) {
    const el = p || panelEl();
    if (!el) return;
    /* v3.3 · inner 找不到时**不再退回 el**
       ---------------------------------------------------------
       原来写的是 qs('.panel-inner', el) || el：一旦某个面板没有
       .panel-inner（或者那一刻还没解析出来），整个 .panel 就成了动画
       目标 —— G.fromTo(el, {opacity:0}) 会把**整层不透明底色**淡进来，
       底下标题页整块露出来。这正是「露底 7~9 帧、最深 100%」的来源。
       底色必须永远是实心的：inner 找不到就只做头部动画，绝不碰 el。 */
    const inner = qs('.panel-inner', el);
    const head  = qs('.panel-head', el);

    /* v3.2 · 底色**不做**淡入（把 v3.1 的 150ms WAAPI 淡入撤掉了）
       ---------------------------------------------------------
       v3.1 在这里给整层面板做了 opacity 0→1：想让「标题页 33.9 → 面板 7.1」
       的亮度落差变缓。但底下的标题页是亮的，淡入过程中面板是半透明的，
       等于**主动让标题页透出来 150ms** —— 逐帧量下来是
       opacity 0 → 0 → 0.445 → 0.889 → 1，前两帧标题页整块可见。
       手机上这就是「点开设置闪一下」，切子面板时更明显。

       现在底色第一帧就是不透明（CSS 的 .panel 已经是 background:var(--bg)），
       换页时旧面板还垫在下面（见 rebuildPanel 的 data-ng-stale），
       所以任何一帧都不会露出标题页。入场感全部交给内容：
       inner 上浮 + 头部下移 + 列表错峰（下面那段 GSAP）。
       这也和 .panel 那条注释里的结论一致：硬切底色，内容做动效。 */

    if (!G || REDUCE) { return; }

    revert(panelCtx);
    lockTr([el, inner, head].filter(Boolean));
    /* v4.9.10 · 入场期间层化：inner 是全屏面板体，不层化就是每帧全屏重栅格 */
    lockLayer([inner, head].filter(Boolean));
    /* 这里不能写 el.style.animation='none'：内联的 animation 会压掉
       上面 .ng-panel-in 的底色淡入（v3.1）。残留的 CSS fadeIn 由
       el.style.animation='' 清掉，已经够了。 */

    panelCtx = G.context(function () {
      /* v3.4 · 不再给整层面板做 opacity 0 → 1。
         这片 DOM 又大（设置面板两百多个节点），构建 + 布局要一百多毫秒，
         GSAP 的第一帧往往已经跑到 opacity 0.5 左右 —— 观众看到的就是
         「打开设置先闪一下」。面板底色本来就是不透明的，
         直接硬切上来反而干净；入场感交给内容（inner 上浮 + 文字逐个出现）。 */
      el.style.opacity = '1';
      /* v3.5 · 去掉全屏 blur(4px)。
         这块 DOM 铺满 430×932（DPR 2~3 就是 1000×2800 像素），
         filter 会让它先落到一张离屏缓冲上，再对整张位图做高斯模糊 ——
         每帧一次，持续 0.6 秒。华为 / Mali 这一类 GPU 上这是最容易
         掉帧、也最容易出现「闪一下」的操作。而 4px → 0 的模糊在 0.6 秒里
         肉眼几乎看不出来，删掉后观感只剩「淡入 + 上浮 18px」，更干净。 */
      if (inner) G.fromTo(inner, { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.5, ease: E.rise,
          onComplete: function () { freeTr([el, inner]); freeLayer([inner]); clearProps([el, inner], 'opacity,transform,will-change'); } });
      else freeTr([el]);
      if (head) G.fromTo(head, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5, ease: E.soft, delay: 0.08,
        onComplete: function () { freeLayer([head]); clearProps([head], 'opacity,transform,will-change'); } });

      if (kind === 'saves')                             enterDeck(el);
      else if (kind === 'settings' || kind === 'list')  enterList(el, kind === 'settings' ? '.setting-row' : null);
      else if (kind === 'menu')                         enterList(el, '.panel-menu .btn');
    }, el);
  }

  /* 面板退场：动画走完再真正摘掉 DOM（done 里做 panel=null + 移除） */
  function leavePanel(p, done) {
    const el = p || panelEl();
    if (!el) { if (done) done(); return; }
    const inner = qs('.panel-inner', el) || el;
    /* 入场那 150ms 的底色动画还在跑的话要先撤掉：
       动画的优先级高于内联 style，不撤会压住下面这条 opacity:0 */
    if (el.__ngIn && el.__ngIn.cancel){
      try { el.__ngIn.cancel(); } catch (e) {}
      el.__ngIn = null;
    }
    if (REDUCE) { if (done) done(); return; }

    if (!G) {
      /* v3.2 · 没有 GSAP（老内核 / 库没加载）时的退场兜底。
         原来是直接 done() → el.remove()：面板的深底一帧之内跳回标题页，
         亮度 7 → 34，这就是低配机「关面板闪一下」。用 WAAPI 补同一段淡出，
         没有 WAAPI 才退回硬切。 */
      if (el.animate) {
        try {
          const a = el.animate(
            [{ opacity: getComputedStyle(el).opacity || 1 }, { opacity: 0 }],
            { duration: 300, easing: 'ease-in', fill: 'forwards' }
          );
          let fired = false;
          const fin = function () { if (fired) return; fired = true; if (done) done(); };
          a.onfinish = fin;
          a.oncancel = fin;
          setTimeout(fin, 420);          // 动画被合成器吞掉时的兜底
          return;
        } catch (e) { /* 没有 WAAPI */ }
      }
      if (done) done();
      return;
    }

    lockTr([el, inner]);
    /* v4.9.10 · 退场同样层化：inner 的 y+opacity、el 整层的 opacity 逐帧动画，
       不层化就是每帧全屏重栅格（关面板那一下的「闪」）。
       el 摘除后层自然销毁，无需手动摘 will-change。 */
    lockLayer([el, inner]);
    /* v3.5 · 退场同样不做全屏 blur，理由见 enterPanel */
    G.to(inner, { opacity: 0, y: 14, duration: 0.26, ease: 'power2.in' });
    G.to(el, { opacity: 0, duration: 0.3, ease: 'power1.in', onComplete: function () { if (done) done(); } });
  }

  /* GSAP 那条路：雾 / 极光 / 光晕 / 月亮 / 雾面是 repeat:-1 的 tween，
     CSS 的 animation-play-state 管不到，得直接 pause()。
     只停「常驻循环」，入场时间线照跑（面板挡住时停了也看不见，
     但一旦有人提前关面板，入场不能缺帧）。 */
  let bgPaused = false;
  function setBgPaused(p) {
    if (!G || bgPaused === p) return;
    bgPaused = p;
    titleLoops.forEach(function (t) {
      if (!t || !t.pause) return;
      try { p ? t.pause() : t.resume(); } catch (e) {}
    });
    BG_LAYERS.forEach(function (id) {
      const el = byId(id);
      if (!el) return;
      ['__ngDrift', '__ngNoise', '__ngBreathe'].forEach(function (k) {
        const a = el[k];
        if (a && a.pause) { try { p ? a.pause() : a.resume(); } catch (e) {} }
      });
    });
  }

  /* v3.2 · 面板盖住屏幕时，把背景层的时间轴按停
     ---------------------------------------------------------
     面板是不透明的全屏色块，底下的雾 / 极光 / 光晕 / 浮尘一个字都看不见，
     但它们每帧还在合成：极光是一整屏 34px 高斯模糊，雾是两条 50s 长循环，
     光晕 / 月亮各占一个 will-change 图层。华为 Mali 这类 GPU 显存吃紧时，
     面板层和它们抢不过，输掉的那一帧面板就被丢掉 —— 屏幕上闪出来的正是
     这些背景所在的标题页。
     停的是动画时间轴（只停推进，不改可见性、不触发重绘），
     关掉面板后再接着跑，玩家看不出中断。 */
  function syncPanelMotion(forceOff){
    const s = app();
    const on = !forceOff && !!(s && s.querySelector('.panel'));
    const h = document.documentElement;
    if (on) h.classList.add('ng-panel-open');
    else h.classList.remove('ng-panel-open');
    /* v3.4 · ng-cover = 「屏幕被一块不透明全屏面板占住，标题页整个在它下面」
       ---------------------------------------------------------
       和 ng-panel-open 分开，是因为两者条件不同：
         · ng-panel-open 只要有面板就行 —— 只用来按停动画时间轴，安全；
         · ng-cover 会把标题页与全部背景层 visibility:hidden，必须确认
           (a) 现在确实是标题页（游戏页没有 .title-screen，它的正文
               可能靠透明背景透出星空，藏了会露黑）；
           (b) 面板真的铺满屏幕（公告浮层是不透明卡片，但它是 body 下
               的 .notice-panel，走不到这个分支）。
       遮住的层一个像素都看不见，所以这一步不改任何可见画面，
       只是让它们别再参与每帧合成 —— 65 层 → 30 层上下。 */
    const cover = on && !!s.querySelector('.title-screen');
    if (cover) h.classList.add('ng-cover');
    else h.classList.remove('ng-cover');
    setBgPaused(on);          // CSS 动画交给上面那条规则，GSAP 循环在这里停
  }

  API.enterChoices = enterChoices;
  API.enterList    = enterList;
  API.enterDeck    = enterDeck;
  API.enterPanel   = enterPanel;
  API.leavePanel   = leavePanel;
  API.panelEl      = panelEl;
  API.syncPanelMotion = syncPanelMotion;

  /* =========================================================
     5 · 微动效：数值 / 提示 / 时钟 / 热点 / 气泡
     ========================================================= */

  /* 数值跳动：放大回弹 + 一次辉光（b 元素在 has-gsap 下被声明为 inline-block，能吃 transform） */
  function bump(el) {
    if (!el || !G || REDUCE) return;
    const b = qs('b', el) || el;
    G.fromTo(b, { scale: 1 }, { scale: 1.45, duration: 0.16, ease: 'power2.out',
      onComplete: function () { G.to(b, { scale: 1, duration: 0.55, ease: E.pop }); } });
    G.fromTo(b, { textShadow: '0 0 0px transparent' },
      { textShadow: '0 0 18px currentColor', duration: 0.22, yoyo: true, repeat: 1 });
  }

  /* toast：进场 / 退场分开给，方便排队
     （toast 外面套了一层 flex 居中容器，所以这里可以放心用 y/scale） */
  function toastIn(el) {
    if (!el) return;
    if (!G || REDUCE) { el.style.opacity = '1'; return; }
    G.fromTo(el,
      { opacity: 0, y: 26, scale: 0.94, filter: 'blur(8px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.62, ease: E.rise });
  }
  function toastOut(el, done) {
    if (!el) { if (done) done(); return; }
    if (!G || REDUCE) { el.style.opacity = '0'; if (done) done(); return; }
    G.to(el, { opacity: 0, y: -14, scale: 0.97, filter: 'blur(6px)', duration: 0.5, ease: 'power2.in',
      onComplete: function () { if (done) done(); } });
  }

  /* 时钟：对时脉冲（一圈光晕） / 被点时的轻晃 */
  function clockPulse() {
    const el = byId('clockWidget');
    if (!el || !G || REDUCE) return;
    const tl = G.timeline();
    tl.fromTo(el, { scale: 1 }, { scale: 1.14, duration: 0.42, ease: 'power2.out' })
      .to(el, { scale: 1, duration: 1.5, ease: E.pop });
    tl.fromTo(el, { filter: 'drop-shadow(0 0 0px transparent)' },
      { filter: 'drop-shadow(0 0 22px currentColor)', duration: 0.5, yoyo: true, repeat: 1 }, 0);
    loosePush(tl);
  }
  function clockShake() {
    const el = byId('clockWidget');
    if (!el || !G || REDUCE) return;
    const tl = G.timeline();
    [[-3.4, 0.09], [3.4, 0.09], [-2.2, 0.09], [2.2, 0.09], [0, 0.16]].forEach(function (k) {
      tl.to(el, { rotate: k[0], duration: k[1], ease: 'power1.inOut' });
    });
    loosePush(tl);
  }

  /* 热点：常驻呼吸 + hover 放大 + 点掉后熄灭
     （居中由 CSS 的负 margin 负责，transform 完整留给这里） */
  function hotspotLive(el) {
    if (!el) return;
    /* v2.0 · 与 bgGlow 同口径：柔和档也只落静态浓度，不做 1.7s 呼吸循环
       （soft 的定义就是「保留一次性淡入，关掉循环漂移」） */
    if (!G || REDUCE || SOFT) { el.style.opacity = '0.45'; return; }
    G.set(el, { transformOrigin: '50% 50%' });
    const breathe = G.fromTo(el,
      { opacity: 0.45, scale: 1 },
      { opacity: 0.95, scale: 1.18, duration: 1.7, ease: E.sine, repeat: -1, yoyo: true,
        delay: Math.random() * 0.9 });
    el.__ngBreathe = breathe;

    el.addEventListener('pointerenter', function () {
      if (el.dataset.used) return;
      G.to(el, { scale: 1.5, duration: 0.35, ease: E.pop, overwrite: 'auto' });
    });
    el.addEventListener('pointerleave', function () {
      if (el.dataset.used) return;
      G.to(el, { scale: 1, duration: 0.45, ease: E.soft, overwrite: 'auto' });
    });
  }
  function hotspotUse(el) {
    if (!el) return;
    if (el.__ngBreathe) { try { el.__ngBreathe.kill(); } catch (e) {} el.__ngBreathe = null; }
    el.dataset.used = '1';
    if (!G || REDUCE) { el.style.opacity = '0.16'; el.style.pointerEvents = 'none'; return; }
    G.timeline()
      .to(el, { scale: 0.6, opacity: 0.85, duration: 0.16, ease: 'power2.out' })
      .to(el, { scale: 1, opacity: 0.16, duration: 0.5, ease: E.soft,
                onComplete: function () { el.style.pointerEvents = 'none'; } });
  }

  /* 热点气泡 */
  function bubbleIn(box) {
    if (!box) return;
    if (!G || REDUCE) { box.classList.add('show'); return; }
    G.fromTo(box, { opacity: 0, y: 8, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: E.rise });
  }
  function bubbleOut(box, done) {
    if (!box) { if (done) done(); return; }
    if (!G || REDUCE) { box.classList.remove('show'); if (done) done(); return; }
    G.to(box, { opacity: 0, y: -8, filter: 'blur(5px)', duration: 0.5, ease: 'power2.in',
      onComplete: function () { if (done) done(); } });
  }

  API.bump        = bump;
  API.toastIn     = toastIn;
  API.toastOut    = toastOut;
  API.clockPulse  = clockPulse;
  API.clockShake  = clockShake;
  API.hotspotLive = hotspotLive;
  API.hotspotUse  = hotspotUse;
  API.bubbleIn    = bubbleIn;
  API.bubbleOut   = bubbleOut;

  /* 通用逐字揭示：给「公告诗」这类独立文本块用
     （SplitText 只在动画期间存在，结束时 revert() 还原成原始 DOM） */
  function splitReveal(el, opts) {
    opts = opts || {};
    if (!el || !G || REDUCE) return;
    const st = split(el, { type: opts.type || 'chars', charsClass: 'ng-ch' });
    const targets = st && st.chars.length ? st.chars : [el];
    G.fromTo(targets,
      { opacity: 0, y: opts.y === undefined ? 14 : opts.y, filter: 'blur(6px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)',
        duration: dur(opts.duration || 0.85),
        ease: E.muse,
        stagger: (opts.stagger === undefined ? 0.09 : opts.stagger),
        delay: dur(opts.delay === undefined ? 0.12 : opts.delay),
        onComplete: function () { if (st) { try { st.revert(); } catch (e) {} } } });
  }
  API.splitReveal = splitReveal;

  /* =========================================================
     6 · 背景光影层（雾 / 极光 / 辉光 / 颗粒 / 暗角 / 粒子）
     ---------------------------------------------------------
     index.html 只负责算「哪层开、什么颜色」，这里负责「怎么活着」。
     ========================================================= */
  let lastBg = null;          // 上一次的归一化配置（用于 refreshBackground）
  let lastTheme = null;       // v1.8：上一次的主题对象（派生色来源）
  let lastInten = 1;
  let parallaxOn = false;

  const normOp = v => (v === undefined || v === null ? 1 : num(v, 1));

  /* 层的淡入淡出时长：换主题时慢一点（有仪式感），
     拖「浓淡」滑杆时快一点（要跟手）—— 由 setBackground / refreshBackground 切换 */
  let fadeSec = 1.2;

  function layerOpacity(el, target, animate) {
    if (!el) return;
    if (!G || !animate || REDUCE) { el.style.opacity = String(target); return; }
    G.to(el, { opacity: target, duration: dur(fadeSec), ease: E.soft, overwrite: 'auto' });
  }

  /* ---------- v1.8 · B3 派生色 / B4 雾噪点 / 双雾层交叉淡入 ---------- */

  /* hex / rgb 串 → HSL（供 deriveBgTint 用） */
  function hexToHsl(hex) {
    const rgba = toRGBA(hex || '#e8c99a') || [232, 201, 154, 1];
    const r = rgba[0] / 255, g = rgba[1] / 255, b = rgba[2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    let h = 0, sat = 0;
    if (d !== 0) {
      sat = l > .5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, sat * 100];
  }

  function hslToRgba(h, sat, l, a) {
    h = ((h % 360) + 360) % 360;
    sat = Math.max(0, Math.min(100, sat)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * sat;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const q = function (v) { return Math.round((v + m) * 255); };
    return 'rgba(' + q(r) + ',' + q(g) + ',' + q(b) + ',' + a + ')';
  }

  /* 主题主色 → 雾 / 极光 / 辉光 的派生色（主题没显式配色时才用，见 §B5.5） */
  function deriveBgTint(accentHex) {
    const hs = hexToHsl(accentHex);
    const h = hs[0];
    const S = Math.max(16, hs[1] * 0.60);
    const L = 58;
    const rgba = function (hh, ss, ll, a) { return hslToRgba(hh, ss, ll, a); };
    return {
      fog: [
        { x: '24%', y: '18%',  size: '42%', color: rgba(h - 18, S,        L,     .13) },
        { x: '76%', y: '72%',  size: '48%', color: rgba(h + 10, S * 0.90, L + 4, .11) },
        { x: '50%', y: '110%', size: '55%', color: rgba(h + 2,  S * 0.80, L - 6, .13) }
      ],
      aurora: [
        rgba(h + 18, S * 0.80, L,     .15),
        rgba(h + 34, S * 0.70, L + 6, .12),
        rgba(h - 12, S * 0.75, L + 2, .10)
      ],
      glow: rgba(h, S * 0.90, L, .20)
    };
  }
  API.deriveBgTint = deriveBgTint;

  function fogGrad(layers) {
    return (layers || []).map(function (l) {
      return 'radial-gradient(circle at ' + l.x + ' ' + l.y + ', ' + l.color + ', transparent ' + l.size + ')';
    }).join(', ');
  }

  /* 第二层雾：只在交叉淡入期间存在（按需创建，绝不进 DOM 骨架） */
  function ensureFogLayer2() {
    let el = byId('fogLayer2');
    if (el) return el;
    const base = byId('fogLayer');
    if (!base || !base.parentNode) return null;
    el = doc.createElement('div');
    el.id = 'fogLayer2';
    el.className = 'fog';
    el.setAttribute('aria-hidden', 'true');
    el.style.opacity = '0';
    el.style.animation = 'none';          // 第二层不参与 CSS 漂移，只做淡入
    el.style.display = 'none';
    base.parentNode.insertBefore(el, base.nextSibling);
    return el;
  }

  /* v4.9.10 · 雾渐变统一走这里：inline background（cinema 用）+
     --fog-grad 变量（mobile 拆层用）一起写。mobile 档的 CSS 把本体
     background 压掉、由 ::before 用变量承载并 translateZ(0) 独立栅格化，
     fogDrift 的 scale 动画就不再周期性重栅格整层雾。
     两边都写 —— 切渲染档后两边都立刻有内容，主题雾色不丢。 */
  function setFogGrad(el, grad) {
    if (!el) return;
    el.style.background = grad;
    try { el.style.setProperty('--fog-grad', grad); } catch (e) {}
  }

  /* 交叉淡入：新渐变写到 #fogLayer2，淡入的同时把 #fogLayer 淡出；
     完成后把渐变「落」回 #fogLayer 并清场 —— 观众只看到一次平滑换色，
     元素身份（#fogLayer / #bg / #fx）全程不变。 */
  function crossFadeFog(gradient, targetOpacity, seconds) {
    const front = byId('fogLayer');
    const back  = ensureFogLayer2();
    if (!front || !back) {
      if (front && gradient) setFogGrad(front, gradient);
      return false;
    }
    const secs = dur(seconds || 1.2);
    const target = num(targetOpacity, 1);

    setFogGrad(back, gradient);
    back.style.display = '';
    G.killTweensOf(back);
    G.killTweensOf(front);
    G.set(back, { opacity: 0 });
    G.to(back, { opacity: target, duration: secs, ease: E.soft, overwrite: 'auto' });
    G.to(front, {
      opacity: 0, duration: secs, ease: E.soft, overwrite: 'auto',
      onComplete: function () {
        setFogGrad(front, gradient);
        front.__ngGrad = gradient;
        G.set(front, { opacity: target });
        G.set(back, { opacity: 0 });
        back.style.display = 'none';
      }
    });
    return true;
  }
  API.crossFadeFog = function (gradient, opts) {
    opts = opts || {};
    if (!G || REDUCE) {
      const el = byId('fogLayer');
      if (el) { setFogGrad(el, gradient); el.__ngGrad = gradient; }
      return el || null;
    }
    return crossFadeFog(gradient, num(opts.opacity, 1), num(opts.seconds, 1.2)) ? byId('fogLayer2') : null;
  };

  /* 雾：慢漂移（transform-only）+ B4 噪点反向流动 */
  function bgFog(c, inten, animate) {
    const el = byId('fogLayer');
    if (!el) return;
    const on = !!(c && c.on);
    if (on) {
      el.style.display = '';
      const grad = (c.layers && c.layers.length) ? fogGrad(c.layers) : '';
      let fading = false;
      const target = normOp(c.opacity) * inten;
      if (grad && el.__ngGrad !== grad) {
        if (!el.__ngGrad || !animate || !G || REDUCE) {
          setFogGrad(el, grad);
          el.__ngGrad = grad;
        } else {
          fading = crossFadeFog(grad, target, fadeSec);   // B3 交叉淡入 1.2s
        }
      }
      if (!fading) layerOpacity(el, target, animate);

      /* B4：噪点层反向位移 —— 只写 CSS 变量，位移由 CSS 的 transform 承担 */
      /* v4.9.9 · 手机端改由 CSS 动画 fogNoiseShift 驱动（等价轨迹，跑在合成线程）。
         原来这里每帧 setProperty('--noise-shift')，实测静置时 48 次/秒样式重算
         + 581 次/秒层更新 —— 手机 WebView 上就是整屏不规则闪烁的直接来源。
         电脑端保持原 JS 驱动，一行行为都不变。 */
      let isMobileRoute = false;
      try { isMobileRoute = rootEl.getAttribute('data-render') === 'mobile'; } catch (e) {}
      if (isMobileRoute) {
        if (el.__ngNoise) { try { el.__ngNoise.kill(); } catch (e) {} el.__ngNoise = null; }
        el.style.setProperty('--noise-shift', '0%');   /* CSS 动画接管 */
      } else if (G && !REDUCE && !SOFT) {
        if (!el.__ngNoise) {
          const proxy = { v: -3 };
          el.__ngNoise = G.to(proxy, {
            v: 3, duration: 240, ease: 'none', repeat: -1, yoyo: true,
            onUpdate: function () { el.style.setProperty('--noise-shift', proxy.v.toFixed(2) + '%'); }
          });
        }
      } else {
        el.style.setProperty('--noise-shift', '0%');
      }

      if (G && !REDUCE && !SOFT) {
        /* v1.7 互质周期（B5.2）：47.5s 单程 / 95s 全周期 = 5·19，
           与极光 123s、辉光 14s 两两互质，三层漂移绝不周期性同相 */
        /* v4.9.10 · mobile 档不再建这条 JS 漂移：CSS 的 fogDrift 动画
           （transform）优先级高于 inline style，这里每帧写入的
           xPercent/yPercent/scale 全程被动画覆盖 —— 主线程每帧白忙一次
           （实测 45 次/秒样式失效），视觉效果一点没少（雾照样漂移呼吸）。
           残留的 inline transform 也清掉，让 CSS 动画干净接管。 */
        let isMobileRoute = false;
        try { isMobileRoute = rootEl.getAttribute('data-render') === 'mobile'; } catch (e) {}
        if (isMobileRoute) {
          if (el.__ngDrift) { try { el.__ngDrift.kill(); } catch (e) {} el.__ngDrift = null; el.__ngDur = undefined; }
          el.style.transform = '';
        } else {
          const d = num(c.duration, 47.5);
          if (el.__ngDrift && el.__ngDur === d) { /* 参数没变，让它继续跑 */ }
          else {
            if (el.__ngDrift) { try { el.__ngDrift.kill(); } catch (e) {} }
            G.set(el, { xPercent: 0, yPercent: 0, scale: 1 });
            el.__ngDrift = G.timeline({ repeat: -1, yoyo: true })
              .to(el, { xPercent: -2.6, yPercent: 1.8, scale: 1.12, duration: d, ease: E.sine })
              .to(el, { xPercent: 1.6, yPercent: -1.2, scale: 1.05, duration: d, ease: E.sine });
            el.__ngDur = d;
          }
        }
      }
    } else {
      layerOpacity(el, 0, animate);
      const back = byId('fogLayer2');
      if (back) layerOpacity(back, 0, animate);
    }
  }

  /* 极光：斜向光带游移（transform-only；blur 已写在 CSS 里） */
  function bgAurora(c, inten, animate) {
    const el = byId('auroraLayer');
    if (!el) return;
    const on = !!(c && c.on);
    if (on) {
      el.style.display = '';
      el.classList.add('on');
      const cols = (c.colors && c.colors.length) ? c.colors
        : ['rgba(90,150,220,.20)', 'rgba(150,110,200,.16)', 'rgba(80,200,180,.14)'];
      const gradStr = [
        'linear-gradient(115deg, transparent 28%, ' + cols[0] + ' 46%, transparent 62%)',
        'linear-gradient(105deg, transparent 40%, ' + cols[1 % cols.length] + ' 56%, transparent 72%)',
        'linear-gradient(125deg, transparent 24%, ' + cols[2 % cols.length] + ' 42%, transparent 58%)'
      ].join(', ');

      /* B3：换主题时走 filter 过渡再落新渐变 ——
         极光带 34px blur，双 blur 层同时合成太贵，所以不做双图层 */
      if (el.__ngGrad !== gradStr) {
        const first = !el.__ngGrad;
        el.__ngGrad = gradStr;
        /* v4.9.10 · 同时把渐变写进 --aurora-grad：mobile 档的拆层规则
           （glass.css）让 ::before 用这个变量承载渐变、translateZ(0)
           独立栅格化一次，auroraDrift 的 scale 动画就不再周期性重栅格
           整层极光。两个都写 —— 切渲染档后两边都立刻有内容。 */
        el.style.setProperty('--aurora-grad', gradStr);
        if (first || !animate || !G || REDUCE) {
          el.style.background = gradStr;
          try { G && G.set(el, { clearProps: 'filter' }); } catch (e) {}
        } else {
          G.to(el, {
            filter: 'blur(46px) saturate(1.02) hue-rotate(12deg)', duration: dur(0.9), ease: E.muse,
            onComplete: function () {
              el.style.background = gradStr;
              G.to(el, {
                filter: 'blur(46px) saturate(1.12) hue-rotate(0deg)', duration: dur(1.1), ease: E.soft,
                onComplete: function () { try { G.set(el, { clearProps: 'filter' }); } catch (e) {} }
              });
            }
          });
        }
      }
      if (G && !REDUCE && !SOFT) {
        /* v1.7 互质周期（B5.2）：61.5s 单程 / 123s 全周期 = 3·41 */
        /* v4.9.10 · mobile 档不建 JS 漂移：CSS 的 auroraDrift（transform）
           优先级高于 inline style，每帧写入全程被覆盖 —— 主线程白忙，
           视觉由 auroraDrift 原样承担。残留 transform 一并清掉。 */
        let isMobileRoute = false;
        try { isMobileRoute = rootEl.getAttribute('data-render') === 'mobile'; } catch (e) {}
        if (isMobileRoute) {
          if (el.__ngDrift) { try { el.__ngDrift.kill(); } catch (e) {} el.__ngDrift = null; el.__ngDur = undefined; }
          el.style.transform = '';
        } else {
          const d = num(c.duration, 61.5);
          if (el.__ngDrift && el.__ngDur === d) { /* 继续跑 */ }
          else {
            if (el.__ngDrift) { try { el.__ngDrift.kill(); } catch (e) {} }
            G.set(el, { xPercent: -4, yPercent: -2, rotate: -1, scale: 1.06 });
            el.__ngDrift = G.timeline({ repeat: -1, yoyo: true })
              .to(el, { xPercent: 4, yPercent: 3, rotate: 1, scale: 1.16, duration: d, ease: E.sine });
            el.__ngDur = d;
          }
        }
      }
      layerOpacity(el, normOp(c.opacity) * inten, animate);
    } else {
      el.classList.remove('on');
      layerOpacity(el, 0, animate);
      if (el.__ngDrift) { try { el.__ngDrift.kill(); } catch (e) {} el.__ngDrift = null; }
    }
  }

  /* 辉光：一处光源，缓慢呼吸。
     反复调用（拖浓淡滑杆）时只「改目标浓度」，不重建整条时间线 */
  function bgGlow(c, inten, animate) {
    const el = byId('glowLayer');
    if (!el) return;
    const on = !!(c && c.on);
    if (!on) {
      el.classList.remove('on');
      if (el.__ngBreathe) { try { el.__ngBreathe.kill(); } catch (e) {} el.__ngBreathe = null; }
      /* v4.9.10 · mobile 的 CSS 呼吸动画一并摘掉 */
      el.style.animation = '';
      el.__ngBreatheCSS = false;
      el.__ngShown = false;
      el.__ngTarget = undefined;        // 关键：清掉目标值，否则再打开时会被"没变化"提前 return 挡住
      layerOpacity(el, 0, animate);
      return;
    }
    el.style.display = '';
    el.classList.add('on');

    /* B3：主题没写 glow.color 时用派生色（c.derivedColor） */
    const glowColor = c.color || c.derivedColor || 'rgba(232,201,154,.22)';
    const sig = [c.x, c.y, glowColor, c.size].join('|');
    if (el.__ngSig !== sig) {
      el.__ngSig = sig;
      el.style.background = 'radial-gradient(circle at ' + (c.x || '50%') + ' ' + (c.y || '100%') + ', ' +
        glowColor + ', transparent ' + (c.size || '58%') + ')';
    }

    const target = normOp(c.opacity) * inten;
    /* 柔和档：只落一个静态浓度，不做 7s 呼吸循环 */
    if (!G || REDUCE || SOFT) { layerOpacity(el, target, animate && !SOFT); return; }

    if (el.__ngTarget !== undefined && Math.abs(el.__ngTarget - target) < 0.015) return;  // 几乎没有变化
    el.__ngTarget = target;

    /* v4.9.10 · mobile 档：呼吸循环段交给 CSS 动画（跑合成线程，主线程
       零写入）。淡入仍走 GSAP（一次性），完成后换 ngGlowBreathe ——
       呼吸区间 [target*0.72, target]、7s alternate 与 GSAP 版完全一致。 */
    let isMobileRoute = false;
    try { isMobileRoute = rootEl.getAttribute('data-render') === 'mobile'; } catch (e) {}
    if (isMobileRoute && el.__ngBreatheCSS){
      /* CSS 呼吸进行中：GSAP 淡入会被 animation 的 opacity 覆盖 ——
         先摘动画让过渡可见，落定后再挂回去 */
      el.style.animation = '';
    }

    if (el.__ngBreathe) { try { el.__ngBreathe.kill(); } catch (e) {} el.__ngBreathe = null; }
    const from = el.__ngShown ? num(G.getProperty(el, 'opacity'), target) : 0;
    el.__ngShown = true;
    el.__ngBreathe = G.fromTo(el, { opacity: from },
      { opacity: target, duration: dur(animate ? fadeSec : 0.3), ease: E.soft, overwrite: 'auto',
        onComplete: function () {
          /* v1.7 互质周期（B5.2）：辉光呼吸 7s 单程 / 14s 全周期 = 2·7 */
          if (isMobileRoute){
            el.__ngBreathe = null;
            el.__ngBreatheCSS = true;
            el.style.setProperty('--glow-op', String(target));
            el.style.animation = 'ngGlowBreathe 7s ease-in-out infinite alternate';
          } else {
            el.__ngBreathe = G.to(el, { opacity: target * 0.72, duration: 7, ease: E.sine, repeat: -1, yoyo: true });
          }
        } });
  }

  /* 颗粒 / 暗角：静态层，只调浓淡 */
  function bgStatic(id, on, opacity, animate, cls) {
    const el = byId(id);
    if (!el) return;
    if (on) {
      el.style.display = '';
      if (cls) el.classList.add(cls);
      layerOpacity(el, opacity, animate);
    } else {
      if (cls) el.classList.remove(cls);
      layerOpacity(el, 0, animate);
    }
  }

  /* ---------- 粒子层（tsParticles） ---------- */
  const PARTICLE_PRESETS = {
    /* 雪：白点缓落，带冷光 */
    snow: {
      shape: 'circle', color: ['#ffffff', '#e2ecff'], size: [1, 3.4], speed: [0.28, 0.9],
      dir: 'bottom', drift: { min: -16, max: 16 }, opacity: [0.22, 0.8], glow: 6,
      spin: false, wobble: 10, twinkle: false
    },
    /* 落樱：小方片翻滚下落 */
    petals: {
      shape: 'square', color: ['#f0a6be', '#ffd8e6', '#b0637f'], size: [2.6, 5.4], speed: [0.22, 0.72],
      dir: 'bottom', drift: { min: -26, max: 26 }, opacity: [0.3, 0.85], glow: 3,
      spin: true, wobble: 16, twinkle: false, roll: true
    },
    /* 余烬：橙点缓缓上升 */
    embers: {
      shape: 'circle', color: ['#e8a878', '#ffd9a8'], size: [0.8, 2.4], speed: [0.12, 0.46],
      dir: 'top', drift: { min: -12, max: 12 }, opacity: [0.12, 0.9], glow: 10,
      spin: false, wobble: 7, twinkle: true
    },
    /* 萤火：几乎不移动，明灭 */
    fireflies: {
      shape: 'circle', color: ['#e8e0a0', '#c8f0b8'], size: [1.2, 3], speed: [0.05, 0.3],
      dir: 'none', drift: { min: -22, max: 22 }, opacity: [0.04, 1], glow: 12,
      spin: false, wobble: 12, twinkle: true
    },
    /* 浮尘：慢、轻、几乎看不见 —— 最省电的一层 */
    motes: {
      shape: 'circle', color: ['#e8dfc8', '#cfd8ea'], size: [0.7, 2], speed: [0.05, 0.24],
      dir: 'none', drift: { min: -14, max: 14 }, opacity: [0.06, 0.42], glow: 5,
      spin: false, wobble: 9, twinkle: true
    },
    /* 灰烬 / 雨丝感：暗色小片上升 */
    ash: {
      shape: 'square', color: ['#d88a8a', '#8a4848'], size: [1.2, 3], speed: [0.18, 0.6],
      dir: 'top', drift: { min: -18, max: 18 }, opacity: [0.1, 0.55], glow: 3,
      spin: true, wobble: 12, twinkle: false, roll: true
    },
    /* 雨丝：细、快、直落（v1.7；参数即 motion-spec §9.1 示例值） */
    rain: {
      shape: 'circle', color: ['#9ac8e0', '#cfe6f5'], size: [.6, 1.6], speed: [1.2, 2.6],
      dir: 'bottom', drift: { min: -2, max: 2 }, opacity: [.2, .6], glow: 4,
      spin: false, wobble: 2, twinkle: false
    }
  };

  let pContainer = null;
  let pKey = '';
  let pFailed = '';          // 刚失败过的配置（避免反复重试 + 控制台刷屏）
  let pToken = 0;            // 加载令牌：异步 load 期间又换了主题时，丢弃过期结果

  function particleOptions(c) {
    const p = PARTICLE_PRESETS[c.preset] || PARTICLE_PRESETS.motes;
    const color = c.color || p.color;
    const size  = c.size  || p.size;
    const op    = c.opacity || p.opacity;
    const spd   = c.speed || p.speed;
    const glow  = Number.isFinite(Number(c.glow)) ? Number(c.glow) : p.glow;

    /* 说明：玩家拖「浓淡」滑杆时只改整个粒子层的 opacity（见 bgParticles），
       绝不在这里重算参数 —— 否则每拖一格都要重建一次 canvas。 */
    const count = Math.max(6, Math.round(num(c.count, 40)));

    const opts = {
      fullScreen: { enable: false },
      fpsLimit: 60,
      detectRetina: false,
      background: { color: 'transparent' },
      interactivity: {
        events: { onHover: { enable: false }, onClick: { enable: false }, resize: true }
      },
      particles: {
        number: { value: count, density: { enable: true, area: 1200 } },
        color: { value: color },
        shape: { type: c.shape || p.shape },
        size: {
          value: { min: size[0], max: size[1] },
          animation: { enable: true, speed: 1.4, sync: false }
        },
        opacity: {
          value: { min: op[0], max: op[1] },
          animation: { enable: true, speed: p.twinkle ? 1.3 : 0.45, sync: false, startValue: 'random' }
        },
        move: {
          enable: true,
          speed: { min: spd[0], max: spd[1] },
          direction: c.direction || p.dir,
          random: false,          /* ← 必须 false：开了 random 会无视 direction，雪就不往下落了 */
          straight: false,        /* 允许轻微游移，避免所有粒子完全平行 */
          outModes: { default: 'out' },
          bounce: false
        },
        /* canvas 的 shadowBlur 是逐粒子模糊，很贵；辉光半径一律封顶 6 */
        shadow: { enable: glow > 0, blur: Math.min(6, Math.max(0, glow)), color: (Array.isArray(color) ? color[0] : color) }
      }
    };

    if (p.drift)     opts.particles.move.drift = { enable: true, value: p.drift };
    if (p.wobble)    opts.particles.wobble = { enable: true, distance: p.wobble, speed: 8 };
    if (p.spin)      opts.particles.rotate = { value: { min: 0, max: 360 }, animation: { enable: true, speed: 9 } };
    if (p.roll)      opts.particles.roll  = { enable: true, speed: 12, darkness: 0 };
    return opts;
  }

  function killParticles() {
    pToken++;                                  // 让所有在飞的 load 结果作废
    if (pContainer && typeof pContainer.destroy === 'function') {
      try { pContainer.destroy(); } catch (e) {}
    }
    pContainer = null;
    pKey = '';
    const host = byId('fx');
    if (host) { host.classList.remove('on'); host.innerHTML = ''; host.style.opacity = '0'; }
  }

  function bgParticles(c, inten, animate) {
    const host = byId('fx');
    if (!host) return;
    if (!TS) return;                                   // 没装粒子库：直接跳过（不报错）

    const off = !(c && c.on) || REDUCE || inten <= 0.08;
    if (off) { if (pContainer) killParticles(); else host.style.opacity = '0'; return; }

    /* 整体浓淡：只改这一层的 opacity（滑杆拖动时零重建、零 GC） */
    const fade = Math.max(0.1, Math.min(1, inten));

    const key = [c.preset || 'motes', num(c.count, 40), (c.color || '').toString(), c.direction || ''].join('|');
    if (key === pKey && pContainer) { layerOpacity(host, fade, animate); return; }
    if (key === pFailed) return;                       // 这个配置刚失败过：别每帧重试刷屏

    if (pContainer) killParticles();
    pKey = key;

    const opts = particleOptions(c);
    const myToken = pToken;

    const ok = function (container) {
      /* 结果回来时如果已经换过主题 / 关过这一层 —— 直接销毁丢弃，别叠出一块野 canvas */
      if (myToken !== pToken){
        if (container && typeof container.destroy === 'function') { try { container.destroy(); } catch (e) {} }
        return;
      }
      if (!container) return;
      pContainer = container;
      host.classList.add('on');
      layerOpacity(host, fade, animate);
      if (doc.hidden && typeof container.pause === 'function') container.pause();
    };
    const fail = function (err) {
      console.warn('[夜莺·动效] 粒子层未启用：' + ((err && err.message) || err));
      pFailed = key;
      killParticles();
    };
    const tryLoad = function (objectForm) {
      try {
        const r = objectForm ? TS.load({ id: 'fx', options: opts }) : TS.load('fx', opts);
        return Promise.resolve(r);
      } catch (e) { return Promise.reject(e); }
    };

    /* v2 两种签名都试一遍：对象式 → 位置参数式 */
    tryLoad(true).then(ok).catch(function () {
      tryLoad(false).then(ok).catch(fail);
    });
  }

  /* ---------- 视差：只在真有指针的桌面环境跑（手机不跑，省电） ---------- */
  let parallaxHandler = null;
  let parallaxDepth = 0.6;
  /* v1.8：归一化指针坐标 {-1..1}，供 B1 星空三层视差与各层视差共用 */
  const pt = { x: 0, y: 0 };
  const PARALLAX_LAYERS = ['fogLayer', 'auroraLayer', 'glowLayer', 'fx'];

  function parallaxOff() {
    pt.x = 0; pt.y = 0;                       // v1.8：关掉后 pointer() 恒 0
    if (!parallaxHandler) return;
    window.removeEventListener('pointermove', parallaxHandler);
    parallaxHandler = null;
    if (G) {
      PARALLAX_LAYERS.forEach(function (id) {
        const el = byId(id);
        if (el) G.to(el, { x: 0, y: 0, duration: 0.7, ease: E.soft });
      });
    }
  }

  function bgParallax(c) {
    const fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    /* 兼容两种写法：parallax: 0.7（数字，index.html 用的就是这种）与 { depth: .7 }。
       v1.7 只认 c.depth，数字被当成 0 —— 视差实际从未开启，v1.8 一并修好。 */
    const depth = (typeof c === 'number') ? num(c, 0) : num(c && c.depth, 0);
    const enable = depth > 0 && !!G && !REDUCE && fine;

    if (!enable) { parallaxOff(); parallaxOn = false; return; }
    parallaxDepth = Math.max(0, Math.min(2, depth));
    if (parallaxHandler) return;                      // 已经在跑了：只更新深度

    parallaxOn = true;
    const move = PARALLAX_LAYERS.map(id => byId(id)).filter(Boolean).map(function (el) {
      return {
        x: G.quickTo(el, 'x', { duration: 1.1, ease: E.soft }),
        y: G.quickTo(el, 'y', { duration: 1.1, ease: E.soft })
      };
    });
    parallaxHandler = function (e) {
      const cl = document.documentElement.classList;
      if (cl.contains('ng-cover') || cl.contains('ng-deck') || cl.contains('ng-stable')) return;
      const dx = (e.clientX / window.innerWidth - 0.5) * -2;
      const dy = (e.clientY / window.innerHeight - 0.5) * -2;
      pt.x = dx; pt.y = dy;
      if (cl.contains('ng-gl')) return; // WebGL 已接管背景层，DOM 雾/极光层处于隐藏态
      move.forEach(function (m) {
        m.x(dx * 14 * parallaxDepth);
        m.y(dy * 10 * parallaxDepth);
      });
    };
    window.addEventListener('pointermove', parallaxHandler, { passive: true });
  }

  /* 归一化配置 → 各层落地
     theme（可选）：主题对象，只取 colors.accent 派生雾/极光/辉光配色（B3） */
  function applyBackground(bg, inten, animate, theme) {
    if (!bg) return;

    const accent = (theme && theme.colors && theme.colors.accent) || null;
    const derived = accent ? deriveBgTint(accent) : null;

    /* 只在主题「没显式给出」时派生（PRD B3 生效条件） */
    const fogCfg = Object.assign({}, bg.fog || {});
    if (derived && (!bg.fog || !bg.fog.layers || !bg.fog.layers.length)) fogCfg.layers = derived.fog;

    const auroraCfg = Object.assign({}, bg.aurora || {});
    if (derived && (!bg.aurora || !bg.aurora.colors)) auroraCfg.colors = derived.aurora;

    const glowCfg = Object.assign({}, bg.glow || {});
    if (derived && (!bg.glow || !bg.glow.color)) glowCfg.derivedColor = derived.glow;

    bgFog(fogCfg, inten, animate);
    bgAurora(auroraCfg, inten, animate);
    bgGlow(glowCfg, inten, animate);
    bgStatic('grainLayer',  !!(bg.grain && bg.grain.on),    normOp(bg.grain && bg.grain.opacity) * inten,  animate, 'on');
    bgStatic('vignetteLayer', !!(bg.vignette && bg.vignette.on), 1, animate);

    /* B4：雾的噪点浓淡跟随颗粒层与整体浓淡（grain:false → 0，降级为纯渐变） */
    const fogEl = byId('fogLayer');
    if (fogEl){
      const noise = (bg.grain && bg.grain.on) ? Math.min(1, Math.max(0, inten)) : 0;
      fogEl.style.setProperty('--fog-noise', String(noise));
    }

    /* B5：暗角双渐变（顶部微光 + 四角压暗），强度下限 .62 保正文对比度 */
    const vEl = byId('vignetteLayer');
    if (bg.vignette && bg.vignette.on && vEl) {
      const st = Math.max(.62, Math.min(.95, num(bg.vignette.strength, .82)));
      vEl.style.setProperty('--vignette-strength', String(st));
      vEl.style.background =
        'radial-gradient(ellipse 120% 60% at 50% -8%, rgba(255,255,255,.055), transparent 62%),' +
        'radial-gradient(ellipse at center, transparent 26%, rgba(0,0,0,' + st + ') 100%)';
    }

    bgParticles(bg.particles, inten, animate);
    bgParallax(bg.parallax);
    lastBg = bg; lastInten = inten; lastTheme = theme || null;
  }

  API.setBackground = function (bg, opts) {
    opts = opts || {};
    fadeSec = 1.2;                                  // 换主题：慢慢化开
    applyBackground(bg, num(opts.intensity, 1), opts.animate !== false, opts.theme);
  };

  /* 玩家拖「光影浓淡」滑杆时走这条：不动循环、不重建粒子，只刷新浓度 */
  API.refreshBackground = function (opts) {
    if (!lastBg) return;
    opts = opts || {};
    fadeSec = 0.25;                                 // 拖滑杆：要跟手
    applyBackground(lastBg, num(opts.intensity, lastInten), opts.animate !== false, opts.theme || lastTheme);
  };

  /* 通用淡出（加载屏这类一次性元素用），结束回调一定会被调用 */
  API.fadeOut = function (el, seconds, done) {
    if (!el) { if (done) done(); return; }
    if (!G || REDUCE) { el.style.opacity = '0'; if (done) done(); return; }
    G.to(el, { opacity: 0, duration: dur(seconds || 0.6), ease: E.soft,
      onComplete: function () { if (done) done(); } });
  };

  /* 主题切换：CSS 变量平滑过渡（颜色自己插值，不依赖 GSAP 的 CSS 变量支持） */
  function toRGBA(str) {
    const s = String(str == null ? '' : str).trim();
    let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      let h = m[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      const n = parseInt(h, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
    }
    m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(s);
    if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
    return null;
  }
  /* v4.9.7 · 主题切换防闪（Chromium 132 WebView 专项）
     ---------------------------------------------------------
     实测（363×751，CDP tracing，设置面板开着切主题）：
       旧实现用 JS 每帧 setProperty 把文字/accent 颜色「化」过去 →
       一次换主题 ~450~620 个 RasterTask，两百多节点的设置面板每帧
       样式失效 —— 肉眼就是「整屏闪一下」。CSS transition 逐帧插值
       实测同样是 ~620，本质一样（每帧改根变量 = 每帧重算全页）。
       颜色一次落地则降到 3 个，零闪。

     换主题真正好看的动效 —— 雾 / 极光 / 辉光 / 星空的 1.2s 淡入
     淡出、粒子重建、流光 —— 在 applyBackground 里照跑，一条没砍。
     这里只是不再让「文字颜色」逐帧重建（深色主题间本就近乎看不出）。 */
  /* v4.9.8 · 按渲染路线分流：
     - 手机端 mobile：一次落地，避免逐帧改根变量引发整屏重绘（Chromium 132 专项）。
     - 电脑端 cinema：全量原始行为，颜色逐帧「化」过去，动画一条不砍、不改电脑端。 */
  /* vars: { '--bg': '#04040a', ... } */
  API.morphVars = function (vars, seconds) {
    const keys = Object.keys(vars || {});
    if (!keys.length) return;

    /* 电脑端：恢复 v4.9.6 之前的逐帧颜色渐变 */
    let cinema = false;
    try { cinema = rootEl.getAttribute('data-render') !== 'mobile'; } catch (e) {}
    if (cinema && G && !REDUCE) {
      const cs = window.getComputedStyle(rootEl);
      const pairs = [];
      keys.forEach(k => {
        const a = toRGBA(cs.getPropertyValue(k));
        const b = toRGBA(vars[k]);
        if (a && b) pairs.push({ k, a, b });
        else rootEl.style.setProperty(k, vars[k]); // 非颜色变量：直接落地
      });
      pairs.forEach(p => {
        const box = { r: p.a[0], g: p.a[1], b: p.a[2], al: p.a[3] };
        G.to(box, {
          r: p.b[0], g: p.b[1], b: p.b[2], al: p.b[3],
          duration: dur(seconds || 0.85), ease: E.soft, overwrite: 'auto',
          onUpdate: function () {
            rootEl.style.setProperty(p.k, 'rgba(' + Math.round(box.r) + ',' + Math.round(box.g) + ',' + Math.round(box.b) + ',' + box.al.toFixed(3) + ')');
          }
        });
      });
      return;
    }

    /* 手机端（或兜底）：一次落地 */
    keys.forEach(k => rootEl.style.setProperty(k, vars[k]));
  };

  /* =========================================================
     7 · 过场幕布：硬切换（开始 / 换夜 / 换档）走它
     ========================================================= */
  function veilEl() {
    let v = byId('veil');
    if (!v) {
      v = doc.createElement('div');
      v.id = 'veil';
      v.className = 'veil';
      doc.body.appendChild(v);
    }
    return v;
  }

  API.veil = function (fn, opts) {
    opts = opts || {};
    if (typeof fn !== 'function') return;
    if (!G || REDUCE) {                 // 降级：直接切，不做幕布
      try { fn(); } catch (e) { console.warn('[夜莺·动效]', e); }
      return;
    }
    if (API.busy) return;               // 幕布跑着的时候，忽略重复点击
    API.busy = true;
    /* 兜底：万一 reveal 的 onComplete 因为任何原因没跑到（极端情况），
       2.5s 后也要把 busy 放开，否则整个界面会「点不动」 */
    setTimeout(function () { API.busy = false; }, 2500);
    const v = veilEl();
    G.timeline({ onComplete: function () {
      try { fn(); } catch (e) { console.warn('[夜莺·动效]', e); }
      G.to(v, {
        opacity: 0, duration: dur(opts.reveal || 0.55), ease: E.soft, delay: dur(opts.hold || 0.05),
        onComplete: function () { API.busy = false; }
      });
    } })
      .set(v, { opacity: 0 })
      .to(v, { opacity: 1, duration: dur(opts.cover || 0.3), ease: E.curtain });
  };

  /* =========================================================
     8 · 统一帧循环 + 可见性（全站只有一个 rAF 源）
     ---------------------------------------------------------
     注意单位：gsap.ticker 回调给的是「秒」，而引擎里（星空 canvas）
     一律按「毫秒」算 —— 这里统一换算成毫秒再交出去，两边行为一致。
     ========================================================= */
  API.ticker = function (fn) {
    if (G && G.ticker) {
      const wrapped = function (time, dt, frame) { fn(time * 1000, dt * 1000, frame); };
      G.ticker.add(wrapped);
      return function () { try { G.ticker.remove(wrapped); } catch (e) {} };
    }
    let raf = 0, dead = false;
    const loop = function (t) { if (dead) return; fn(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return function () { dead = true; cancelAnimationFrame(raf); };
  };

  /* =========================================================
     9 · 界面微动效（v1.7）：分区折叠 / 统一按下反馈
     ========================================================= */

  /* 设置分区折叠：height + opacity，0.4s ngSoft；可被反向点击立即打断；
     结束 clearProps 归还自然高度（展开态内容变化可自适应）。
     body 用 hidden 属性表达收起态（display:none，不占布局、不进 Tab 序）。 */
  API.foldSection = function (body, open, done) {
    if (!body) { if (done) done(); return; }
    lockTr([body]);                                    // 规则 1：防 CSS transition 双管
    if (!G || REDUCE) {                                // 降级：直落终态，无位移动画
      freeTr([body]);
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
      if (done) done();
      return;
    }
    if (body.__ngFold) { try { body.__ngFold.kill(); } catch (e) {} body.__ngFold = null; }
    if (open) body.removeAttribute('hidden');
    /* scrollHeight 在动画中也能量到完整内容高（overflow 内容高度不受内联 height 限制） */
    const h = body.scrollHeight;
    body.__ngFold = G.timeline({
      onComplete: function () {
        body.__ngFold = null;
        if (!open) body.setAttribute('hidden', '');
        if (G) { try { G.set(body, { clearProps: 'height,opacity' }); } catch (e) {} }
        freeTr([body]);
        if (done) done();
      }
    }).fromTo(body,
      { height: open ? 0 : h, opacity: open ? 0 : 1 },
      { height: open ? h : 0, opacity: open ? 1 : 0, duration: dur(0.4), ease: E.soft });
  };

  /* rebuildPanel 补丁后调用：杀残留折叠动画 + 清内联 + 按状态落 hidden */
  API.foldReset = function (body, open) {
    if (!body) return;
    if (body.__ngFold) { try { body.__ngFold.kill(); } catch (e) {} body.__ngFold = null; }
    if (G) { try { G.set(body, { clearProps: 'height,opacity' }); } catch (e) {} }
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
  };

  /* 统一按钮按下反馈（A2）：按下 scale .97 + brightness 1.12（= 轻微辉光，
     只用 transform/filter，守性能契约）；60ms 按下 + 110ms 回弹（≤120ms）。
     同一元素不叠加；结束 clearProps 把 transform 还给 CSS :hover。 */
  API.press = function (el) {
    if (!el || el.disabled || el.__ngPress) return;
    if (!G || REDUCE) {                                // 降级两态视觉等价：class 方案
      el.classList.add('is-press');
      setTimeout(function () { el.classList.remove('is-press'); }, 150);
      return;
    }
    el.__ngPress = true;
    lockTr([el]);                                      // .btn/.chip 自带 transform transition
    G.timeline({ onComplete: function () {
        el.__ngPress = null;
        freeTr([el]);
        clearProps([el], 'transform,filter');
      } })
      .to(el, { scale: 0.97, filter: 'brightness(1.12)', duration: 0.06, ease: E.soft })
      .to(el, { scale: 1, filter: 'brightness(1)', duration: 0.11, ease: E.pop, clearProps: 'transform,filter' });
  };

  /* pressAuto：document 级委托一次绑定，覆盖现有与未来的同类控件
     （PRD A2 点名四类 + 折叠头 + 方案卡）。pointerdown 即按，pointerup 自然回弹。 */
  (function pressAuto(){
    const SEL = '.btn, .chip, .sfx-mini, .archive-tab, .pack-card, .set-fold, .set-summary';
    doc.addEventListener('pointerdown', function (e) {
      const el = (e.target && e.target.closest) ? e.target.closest(SEL) : null;
      if (el && !el.disabled) API.press(el);
    }, { passive: true });
  })();

  /* 结局星尘（A5，P2）：结局落定时间线末尾一记金色粒子 burst，
     复用 tsParticles（emitters，本地 bundle 已含插件），2s 内自行消散；
     reduced-motion / 缺库 / 抛错 → 直接不播，绝不卡结局流程。
     宿主 #ngDust 的 CSS 见 css/panels.css（fixed;inset:0;pointer-events:none）。 */
  API.endingDust = function () {
    if (!TS || REDUCE) return;
    if (doc.getElementById('ngDust')) return;                 // 只放一次
    const host = doc.createElement('div');
    host.id = 'ngDust';
    doc.body.appendChild(host);
    const base = {
      fullScreen: { enable: false }, fpsLimit: 60, detectRetina: false,
      background: { color: 'transparent' },
      particles: {
        number: { value: 0 },                                 /* 全靠 emitter 喷 */
        color: { value: ['#e8c99a', '#f5e3c0', '#cfd8ea'] },
        shape: { type: 'circle' },
        size: { value: { min: .8, max: 2.6 } },
        opacity: { value: { min: .2, max: .9 } },
        move: { enable: true, speed: { min: .3, max: 1.1 }, direction: 'bottom', outModes: { default: 'out' } },
        shadow: { enable: true, blur: 4, color: '#e8c99a' }
      }
    };
    /* emitter 字段 v2 数组式 / v3 对象式都试（与 bgParticles 的 tryLoad 同思路） */
    const emitter = [{ position: { x: 50, y: 30 }, rate: { delay: .05, quantity: 3 },
                       size: { width: 100, height: 0 }, life: { delay: 0, duration: 1.1, count: 1 } }];
    const kill = function () {
      try { if (c && typeof c.destroy === 'function') c.destroy(); } catch (e) {}
      if (host.parentNode) host.parentNode.removeChild(host);
    };
    let c = null;
    const fade = function () {
      if (G) G.to(host, { opacity: 0, duration: 0.7, ease: E.soft, onComplete: kill });
      else { host.style.opacity = '0'; setTimeout(kill, 700); }
    };
    const load = function (opts) {
      try { return Promise.resolve(TS.load({ id: 'ngDust', options: opts })); }
      catch (e) { return Promise.reject(e); }
    };
    load(Object.assign({}, base, { emitters: emitter }))
      .then(function (container) { c = container; if (G) G.fromTo(host, { opacity: 0 }, { opacity: 1, duration: .2 }); setTimeout(fade, 1200); })
      .catch(function () {
        load(Object.assign({}, base, { emitters: emitter[0] }))
          .then(function (container) { c = container; if (G) G.fromTo(host, { opacity: 0 }, { opacity: 1, duration: .2 }); setTimeout(fade, 1200); })
          .catch(function () { if (host.parentNode) host.parentNode.removeChild(host); });
      });
  };

  API.wake = function (on) {
    const up = !!on;
    if (G) { try { up ? G.globalTimeline.resume() : G.globalTimeline.pause(); } catch (e) {} }
    if (pContainer) {
      try { up ? (pContainer.play && pContainer.play()) : (pContainer.pause && pContainer.pause()); } catch (e) {}
    }
    if (API.onWake) { try { API.onWake(up); } catch (e) {} }
  };

  doc.addEventListener('visibilitychange', function () { API.wake(!doc.hidden); }, false);
  window.addEventListener('pagehide', function () { API.wake(false); });
  window.addEventListener('pageshow', function () { API.wake(true); });

  /* 回收：切换整屏前调用（清掉挂在 body 上的零散 tween + 把时钟状态归位） */
  API.release = function () {
    looseKill();
    const c = byId('clockWidget');
    if (c && G) {
      try { G.set(c, { clearProps: 'transform,filter' }); } catch (e) {}
    }
    if (pContainer) { /* 粒子层由主题决定去留，换屏不动它 */ }
  };

  /* 摘掉某个元素身上所有 GSAP tween（元素被移除前调用，避免游离节点上空转） */
  API.killOf = function (el) {
    if (!G || !el) return;
    try { G.killTweensOf(el); } catch (e) {}
    if (el.__ngBreathe) { try { el.__ngBreathe.kill(); } catch (e) {} el.__ngBreathe = null; }
  };

  API.enterApp = function (kind, scope) {
    API.release();
    enterScreen(kind, scope);
  };

  /* =========================================================
     10 · v1.8 接口（B6 转场 / T2 成就页 / T5 夜地图）
     ---------------------------------------------------------
     统一约定：没有 GSAP / reduced-motion / 元素缺席 → 直接落到终态，
     调用侧不需要判空（与 §0 的降级契约一致）。
     ========================================================= */

  /* B1：归一化指针坐标（无指针设备 / 视差关闭 / reduced-motion → 恒 0） */
  API.pointer = function () {
    return parallaxOn ? { x: pt.x, y: pt.y } : { x: 0, y: 0 };
  };

  /* B6：换夜 / 结局的 2s 整体转场
       · tint 强度淡入淡出（.scene-tint）
       · 雾 / 极光的 filter hue-rotate（≤6°，转完 clearProps）
       · 星空整体压暗 20%（__ngStarDim，Canvas 每帧乘一次，不重建星点） */
  API.sceneShift = function (opts) {
    opts = opts || {};
    const sec = num(opts.seconds, 2);
    const tintEl = byId('tint');

    if (!G || REDUCE) {
      if (tintEl && opts.tint !== undefined) {
        tintEl.style.background = opts.tint || '';
        tintEl.classList.toggle('on', !!opts.tint);
        tintEl.style.opacity = opts.tint ? '.55' : '0';
      }
      return;
    }

    const hue = Math.max(-6, Math.min(6, num(opts.hue, 0)));
    const layers = [byId('fogLayer'), byId('auroraLayer')].filter(Boolean);

    const tl = G.timeline({
      onComplete: function () {
        layers.forEach(function (el) { try { G.set(el, { clearProps: 'filter' }); } catch (e) {} });
      }
    });

    if (tintEl && opts.tint !== undefined) {
      if (opts.tint) {
        tl.call(function () {
          tintEl.style.background = opts.tint;
          tintEl.classList.add('on');
        }, null, 0);
      }
      tl.to(tintEl, { opacity: opts.tint ? .55 : 0, duration: dur(sec), ease: E.soft }, 0);
    }

    if (hue && layers.length) {
      layers.forEach(function (el) {
        tl.to(el, { filter: 'hue-rotate(' + hue + 'deg) saturate(1.05)', duration: dur(sec), ease: E.soft }, 0);
      });
    }

    /* 近层星点压暗 20%（由 Canvas 每帧读取，不重建星点） */
    window.__ngStarDim = 0.8;
    tl.call(function () { window.__ngStarDim = 1; }, null, sec);
  };

  /* T2：进度环 filling —— 直接写 stroke-dashoffset（C = 2π·36 ≈ 226.19） */
  API.ringFill = function (el, pct, opts) {
    if (!el) return;
    opts = opts || {};
    const C  = 226.19;
    const to = C - C * Math.max(0, Math.min(100, num(pct, 0))) / 100;

    if (!G || REDUCE) {
      el.style.strokeDasharray = String(C);
      el.style.strokeDashoffset = String(to);
      if (opts.done) opts.done();
      return;
    }
    el.style.strokeDasharray = String(C);
    G.fromTo(el, { strokeDashoffset: C }, {
      strokeDashoffset: to,
      duration: dur(num(opts.seconds, 0.7)),
      delay: dur(num(opts.delay, 0)),
      ease: opts.ease || E.soft,
      onComplete: function () { if (opts.done) opts.done(); }
    });
  };

  /* T2：成就卡翻面（0 → 180deg；再调用一次翻回来） */
  API.achFlip = function (el, opts) {
    if (!el) return;
    opts = opts || {};
    const base = num(el.__ngFlip, 0);
    const to = (opts.to !== undefined) ? num(opts.to, 0) : (base ? 0 : 180);
    el.__ngFlip = to;

    if (!G || REDUCE) {
      el.style.transform = to ? 'rotateY(180deg)' : 'rotateY(0deg)';
      if (opts.done) opts.done();
      return;
    }
    G.to(el, {
      rotateY: to,
      duration: dur(num(opts.seconds, 0.62)),
      ease: E.muse,
      onComplete: function () { if (opts.done) opts.done(); }
    });
  };

  /* T2：轻量弹出（浮层 / 卡面 / 提示条） */
  API.popIn = function (el, opts) {
    if (!el) return;
    opts = opts || {};
    if (!G || REDUCE) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      if (opts.done) opts.done();
      return;
    }
    G.fromTo(el,
      { opacity: 0, y: num(opts.y, 12), scale: num(opts.scale, 0.96) },
      { opacity: 1, y: 0, scale: 1,
        duration: dur(num(opts.seconds, 0.42)),
        delay: dur(num(opts.delay, 0)),
        ease: opts.ease || E.rise,
        onComplete: function () { if (opts.done) opts.done(); } });
  };

  /* T2：轻量收起（结束时一定调用 done） */
  API.popOut = function (el, opts, done) {
    const cb = (typeof opts === 'function') ? opts : done;
    opts = (typeof opts === 'function') ? {} : (opts || {});
    if (!el) { if (cb) cb(); return; }
    if (!G || REDUCE) {
      el.style.opacity = '0';
      if (cb) cb();
      return;
    }
    G.to(el, {
      opacity: 0, y: num(opts.y, 8), scale: num(opts.scale, 0.98),
      duration: dur(num(opts.seconds, 0.26)), ease: E.soft,
      onComplete: function () { if (cb) cb(); } });
  };

  /* T5：夜地图节点脉冲（一圈扩散，一次性） */
  API.mapPulse = function (el, opts) {
    if (!el) return;
    opts = opts || {};
    if (!G || REDUCE) return;
    G.fromTo(el,
      { scale: num(opts.from, 0.9), opacity: num(opts.opacity, 0.85) },
      { scale: num(opts.to, 1.6), opacity: 0,
        duration: dur(num(opts.seconds, 0.9)),
        ease: E.soft, overwrite: 'auto',
        onComplete: function () { try { G.set(el, { clearProps: 'transform,opacity' }); } catch (e) {} } });
  };

  /* =========================================================
     99 · 初始化收尾：has-gsap 必须在这里（全部能力就绪后）才加上
     ---------------------------------------------------------
     v1.9b 结论：之前 has-gsap 是在本文件 IIFE 一开头（L101）就加的。
     经典 <script> 同步加载下它碰巧安全，但它把「CSS 入场动画全部关掉」
     的开关放到了引擎真正可用之前 —— 只要加载时序一被打乱（WebView
     拦截 / 慢盘 / 脚本被重排），就会出现「CSS 被 animation:none 杀掉、
     GSAP 时间线又没跑」的首屏动画真空档。现在：类在初始化完成时才加，
     且 enterTitle 里有自愈守卫（发现 has-gsap 在而引擎不在就摘掉）。
     ========================================================= */
  rootEl.classList.toggle('has-gsap', !!G);

  /* 诊断中心「标题入场自检」的数据源（index.html diagCheckTitle 用） */
  API.diag = function () {
    return {
      version: API.version,
      gsap: !!G,
      particles: !!TS,
      reduce: REDUCE,
      hasGsapClass: rootEl.classList.contains('has-gsap'),
      fontsReady: fontsReady(),
      lastTitleEnterMs: titleLastMs
    };
  };

  window.NGMotion = API;
})();
